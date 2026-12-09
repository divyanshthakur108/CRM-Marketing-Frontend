import { driver, type Driver, type DriveStep, type PopoverDOM } from 'driver.js';
import 'driver.js/dist/driver.css';
import './tour.css';
import { allowedSteps, findVisible, MOBILE_BREAKPOINT, selectorFor, waitForElement } from './steps';
import { FIRST_PROJECT_ROUTE, type TourContext, type TourDefinition, type TourStatus, type TourStep } from './types';

export interface TourRunOptions {
  definition: TourDefinition;
  /** Fresh session info, read every time it is needed (screen size can change). */
  getContext: () => Omit<TourContext, 'isMobile'>;
  navigate: (path: string) => void;
  getPath: () => string;
  /** Called once when the tour ends. 'completed' = Finish pressed, 'skipped' = closed early. */
  onEnd: (status: TourStatus) => void;
  /** A step's second button asked to continue in another tour. Called after this tour has ended. */
  onSwitch?: (tourId: string) => void;
}

export interface TourHandle {
  /** Stop the tour without saving progress (page change, logout, switching client). */
  destroy: () => void;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const currentContext = (base: Omit<TourContext, 'isMobile'>): TourContext => ({
  ...base,
  isMobile: window.innerWidth < MOBILE_BREAKPOINT,
});

/** How long to wait for a page or its data before skipping a step whose element never shows up. */
const PAGE_CHANGE_TIMEOUT_MS = 4500;
/** On a page that is already open, a missing element is skipped quickly. */
const SAME_PAGE_TIMEOUT_MS = 1200;

export function runTour(options: TourRunOptions): TourHandle {
  const { definition, getContext, navigate, getPath, onEnd, onSwitch } = options;
  const startContext = currentContext(getContext());
  const steps: TourStep[] = allowedSteps(definition.buildSteps ? definition.buildSteps(startContext) : definition.steps, startContext);

  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  let finished = false;
  let destroyed = false;
  let activeIndex = -1;
  let drv: Driver | null = null;
  // a newer request cancels an older one that is still waiting for a page
  let requestId = 0;
  // steps that cannot be shown on this screen or page; they are left out of the step counter
  const skipped = new Set<number>();

  // the element found just before a step is shown; used again if it is still on the page
  const resolved = new Map<number, HTMLElement>();

  // pages whose remaining steps were already checked (see prescan)
  const scannedRoutes = new Set<string>();

  // steps left out because the client has no project yet (they show a note on the next step)
  const noProject = new Set<number>();
  let firstProject: string | null = null;

  /**
   * Details page of the first project, read from the catalog page (it marks the first project on its count
   * badge). Remembered once found, because the catalog is no longer on screen when the details steps run.
   */
  const firstProjectPath = (): string | null => {
    if (firstProject) return firstProject;
    const id = document.querySelector<HTMLElement>('[data-tour="projects-count"]')?.dataset.firstProject;
    if (id && /^[\w-]+$/.test(id) && id !== 'new' && id !== 'media') firstProject = `/projects/${id}`;
    return firstProject;
  };
  const routeOf = (step: TourStep): string | undefined => (step.route === FIRST_PROJECT_ROUTE ? (firstProjectPath() ?? undefined) : step.route);

  /**
   * When the tour lands on a page, check right away which of that page's later steps have no target
   * (hidden by the app's current state, or still loading), so "Step X of Y" starts with the right total
   * instead of dropping later. A step wrongly counted out stays reachable: show() un-skips it if its
   * target appears by the time the tour gets there.
   */
  const prescan = async (from: number, route: string | undefined, ctx: TourContext) => {
    if (!route || scannedRoutes.has(route)) return;
    scannedRoutes.add(route);
    // no projects yet: the steps that need one are left out from the start, so the step counter stays right
    if (route === '/projects' && !firstProjectPath()) {
      steps.forEach((step, j) => {
        if (j > from && step.needsProject) {
          skipped.add(j);
          noProject.add(j);
        }
      });
    }
    await Promise.all(
      steps.map(async (step, j) => {
        if (j <= from || skipped.has(j) || routeOf(step) !== route) return;
        if (step.desktopOnly && ctx.isMobile) {
          skipped.add(j);
          return;
        }
        const selector = selectorFor(step, ctx);
        if (!selector) return;
        if (!(await waitForElement(selector, SAME_PAGE_TIMEOUT_MS))) skipped.add(j);
      })
    );
  };

  const driveSteps: DriveStep[] = steps.map((step, i) => ({
    element: () => {
      const known = resolved.get(i);
      if (known?.isConnected) return known;
      return findVisible(selectorFor(step, currentContext(getContext()))) ?? document.body;
    },
    popover: {
      title: step.title,
      description: step.description,
      side: step.side,
      align: step.align,
    },
  }));
  // steps without a target are shown in the middle of the screen
  steps.forEach((step, i) => {
    if (!step.selector && !step.mobileSelector) {
      driveSteps[i] = {
        popover: { title: step.title, description: step.description },
      };
    }
  });

  const end = (status: TourStatus) => {
    if (finished || destroyed) return;
    finished = true;
    window.removeEventListener('keydown', onKeyDown, true);
    cleanup();
    // give focus back to whatever had it when the tour started (for example the Help button)
    // (a menu item is gone by now, so fall back to the Help button that opened the menu)
    if (opener && opener !== document.body) {
      const back = opener.isConnected ? opener : document.querySelector<HTMLElement>('[data-tour="help-button"]');
      back?.focus({ preventScroll: true });
    }
    onEnd(status);
  };

  /**
   * Take the tour off the page at once: overlay, popover and highlight marks. The page's own elements are
   * never touched, so anything typed in a form stays exactly as it was.
   */
  let closeHookRan = false;
  const cleanup = () => {
    document.body.classList.remove('rc-tour-busy');
    if (!closeHookRan) {
      closeHookRan = true;
      try {
        definition.onClose?.();
      } catch {
        // the page is already gone
      }
    }
    try {
      drv?.destroy();
    } catch {
      // already gone
    }
    document.querySelectorAll('.driver-overlay, .driver-popover, .driver-stage, .rc-tour-pulse').forEach((node) => node.remove());
    document.querySelectorAll('.driver-active-element').forEach((node) => node.classList.remove('driver-active-element'));
    document.body.classList.remove('driver-active', 'driver-fade', 'driver-simple');
  };

  const scrollTargetIntoView = async (el: HTMLElement) => {
    const height = window.innerHeight;
    // a page can still shift while it scrolls (images, animated sections), so check again a few times
    for (let round = 0; round < 3; round += 1) {
      const box = el.getBoundingClientRect();
      if (box.top >= 0 && box.bottom <= height) return;
      el.scrollIntoView({
        block: box.height > height * 0.7 ? 'start' : 'center',
        behavior: round === 0 && !prefersReducedMotion() ? 'smooth' : 'auto',
      });
      // wait until the position stops changing (at most about 2 seconds)
      let last = Number.NaN;
      let still = 0;
      for (let i = 0; i < 40 && still < 3; i += 1) {
        await new Promise((resolve) => window.setTimeout(resolve, 50));
        const top = el.getBoundingClientRect().top;
        still = Math.abs(top - last) < 0.5 ? still + 1 : 0;
        last = top;
      }
    }
  };

  /** Go to a step. Skips steps whose element cannot be found, in the direction of travel. */
  const show = async (target: number, direction: 1 | -1) => {
    const mine = ++requestId;
    let index = target;
    document.body.classList.add('rc-tour-busy');
    const ctx = currentContext(getContext());

    while (index >= 0 && index < steps.length) {
      const step = steps[index];
      if (step.desktopOnly && ctx.isMobile) {
        skipped.add(index);
        index += direction;
        continue;
      }
      if (step.needsProject && noProject.has(index)) {
        index += direction;
        continue;
      }
      const stepRoute = routeOf(step);
      if (step.needsProject && !stepRoute && step.route === FIRST_PROJECT_ROUTE) {
        // no project to open: leave the step out and explain on the next one
        skipped.add(index);
        noProject.add(index);
        index += direction;
        continue;
      }
      const changesPage = Boolean(stepRoute && getPath() !== stepRoute);
      if (changesPage && stepRoute) navigate(stepRoute);
      await step.prepare?.();
      if (destroyed || finished || mine !== requestId) return;
      const selector = selectorFor(step, ctx);
      if (!selector) break;
      let el = await waitForElement(selector, changesPage ? PAGE_CHANGE_TIMEOUT_MS : SAME_PAGE_TIMEOUT_MS);
      if (destroyed || finished || mine !== requestId) return;
      if (el) {
        // let a page that is still drawing (loading skeleton -> real content) settle, then take the final element
        await new Promise((resolve) => window.setTimeout(resolve, 250));
        if (destroyed || finished || mine !== requestId) return;
        el = findVisible(selector) ?? el;
        // e.g. scroll a menu item into view; the step is only shown after this has finished
        await step.reveal?.(el);
        if (destroyed || finished || mine !== requestId) return;
        el = findVisible(selector) ?? el;
        // scroll the target into view first and wait for the scroll to stop, then show the step
        await scrollTargetIntoView(el);
        if (destroyed || finished || mine !== requestId) return;
        el = findVisible(selector) ?? el;
        resolved.set(index, el);
        skipped.delete(index);
        // facts only the page knows (for example the number of properties) are read now
        const text = step.describe?.();
        const popover = driveSteps[index].popover;
        if (text && popover) popover.description = text;
        break;
      }
      skipped.add(index);
      if (import.meta.env.DEV) {
        console.info(`[tour:${definition.id}] step "${step.id}" skipped: no visible element for "${selector}" on ${getPath()}`);
      }
      index += direction;
    }

    if (destroyed || finished || mine !== requestId) return;
    if (index >= 0 && index < steps.length) {
      await prescan(index, routeOf(steps[index]), ctx);
      if (destroyed || finished || mine !== requestId) return;
    }
    document.body.classList.remove('rc-tour-busy');
    if (index >= steps.length) return end('completed');
    if (index < 0) index = 0;
    if (!steps.length) return end('completed');

    activeIndex = index;
    if (drv?.isActive()) drv.moveTo(index);
    else drv?.drive(index);
  };

  let pulsed = false;
  /** One soft ring around the first highlighted target. Transform and opacity only; never with reduced motion. */
  const pulse = (el: HTMLElement) => {
    if (pulsed || prefersReducedMotion()) return;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return;
    pulsed = true;
    const ring = document.createElement('div');
    ring.className = 'rc-tour-pulse';
    ring.setAttribute('aria-hidden', 'true');
    ring.style.left = `${box.left - 8}px`;
    ring.style.top = `${box.top - 8}px`;
    ring.style.width = `${box.width + 16}px`;
    ring.style.height = `${box.height + 16}px`;
    document.body.appendChild(ring);
    ring.addEventListener('animationend', () => ring.remove());
    window.setTimeout(() => ring.remove(), 1500);
  };

  const decorate = (popover: PopoverDOM) => {
    const index = Math.max(activeIndex, 0);
    const step = steps[index];
    // count only the steps that could be shown
    const applicable = steps.filter((_, i) => !skipped.has(i));
    const total = applicable.length;
    const position = Math.max(applicable.indexOf(step), 0) + 1;
    const isLast = position >= total;
    if (popover.progress) popover.progress.textContent = `${position} / ${total}`;
    popover.nextButton.textContent = isLast ? 'Done' : 'Next';
    // nothing to go back to on the first step
    popover.previousButton.style.display = position <= 1 ? 'none' : '';
    const wrapper = popover.wrapper;

    wrapper.setAttribute('role', 'dialog');
    wrapper.setAttribute('aria-modal', 'false');
    wrapper.setAttribute('aria-label', `${definition.title}: step ${position} of ${total}`);
    popover.title.id = 'rc-tour-title';
    popover.description.id = 'rc-tour-desc';
    wrapper.setAttribute('aria-labelledby', 'rc-tour-title');
    wrapper.setAttribute('aria-describedby', 'rc-tour-desc');

    // thin progress bar along the top edge (scaleX, so only a transform animates)
    const bar = document.createElement('div');
    bar.className = 'rc-tour-progress';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(total));
    bar.setAttribute('aria-valuenow', String(position));
    const fill = document.createElement('div');
    fill.className = 'rc-tour-progress-fill';
    fill.style.transform = `scaleX(${Math.max((position - 1) / total, 0.04)})`;
    bar.appendChild(fill);
    wrapper.prepend(bar);
    window.requestAnimationFrame(() => {
      fill.style.transform = `scaleX(${position / total})`;
    });

    if (step?.eyebrow) {
      const eyebrow = document.createElement('span');
      eyebrow.className = 'rc-tour-eyebrow';
      eyebrow.textContent = step.eyebrow;
      wrapper.insertBefore(eyebrow, popover.title);
    }

    // small chips under the text (for example the items of a menu group)
    let after: HTMLElement = popover.description;
    if (step?.chips?.length) {
      const list = document.createElement('ul');
      list.className = 'rc-tour-chips';
      step.chips.forEach((chip) => {
        const item = document.createElement('li');
        const [name, ...rest] = chip.split(' · ');
        const strong = document.createElement('b');
        strong.textContent = name;
        item.appendChild(strong);
        if (rest.length) item.append(` · ${rest.join(' · ')}`);
        list.appendChild(item);
      });
      after.after(list);
      after = list;
    }

    // tips: one on every step that has one; the phone tip only below 1024 px
    const tip = [step?.nextHint, window.innerWidth < MOBILE_BREAKPOINT ? step?.mobileHint : undefined].filter(Boolean).join(' ');
    if (tip) {
      const hint = document.createElement('p');
      hint.className = 'rc-tour-hint';
      hint.textContent = tip;
      after.after(hint);
      after = hint;
    }

    // steps left out because there is no project yet: say so on the step that follows them
    const firstGap = [...noProject].sort((a, b) => a - b)[0];
    if (firstGap !== undefined && steps.findIndex((_, i) => i > firstGap && !skipped.has(i)) === index) {
      const note = document.createElement('p');
      note.className = 'rc-tour-hint';
      note.textContent = steps[firstGap].noteIfSkipped ?? 'Add your first property to see this part of the guide.';
      after.after(note);
      after = note;
    }

    // optional second button: leave this tour and start another (the person can also just press Next)
    if (step?.secondaryAction) {
      const { label, tourId } = step.secondaryAction;
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'rc-tour-more';
      more.textContent = label;
      more.addEventListener('click', () => {
        end('skipped');
        onSwitch?.(tourId);
      });
      after.after(more);
    }

    // small "Skip tour" link next to the counter: closes the whole tour (so do the x and Esc)
    if (!isLast) {
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'rc-tour-skip';
      skip.textContent = 'Skip tour';
      skip.addEventListener('click', () => end('skipped'));
      popover.progress.after(skip);
    }

    // keyboard hint: desktop only
    if (window.innerWidth >= MOBILE_BREAKPOINT) {
      const keys = document.createElement('p');
      keys.className = 'rc-tour-keys';
      keys.innerHTML = '<kbd>←</kbd><kbd>→</kbd> navigate <span>·</span> <kbd>Esc</kbd> close';
      popover.footer.after(keys);
    }

    // Move keyboard focus into the tooltip on every step so Enter goes to the next step and a screen reader
    // reads it. preventScroll keeps the page where the highlighted element was just scrolled to.
    window.requestAnimationFrame(() => {
      if (finished || destroyed || !popover.nextButton.isConnected) return;
      popover.nextButton.focus({ preventScroll: true });
      const target = resolved.get(index);
      if (target?.isConnected) pulse(target);
    });
  };

  // Keyboard: Esc closes, arrows move between steps. Arrows are left alone while someone is typing in a field,
  // so the tour never takes the cursor keys away from a form.
  const onKeyDown = (event: KeyboardEvent) => {
    if (finished || destroyed) return;
    if (event.key === 'Escape') {
      end('skipped');
      return;
    }
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (target?.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
    if (document.body.classList.contains('rc-tour-busy')) return;
    const applicable = steps.map((_, i) => i).filter((i) => !skipped.has(i));
    const at = applicable.indexOf(activeIndex);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (at >= applicable.length - 1) end('completed');
      else void show(activeIndex + 1, 1);
    } else if (at > 0) {
      event.preventDefault();
      void show(activeIndex - 1, -1);
    }
  };

  const onResize = (() => {
    let wasMobile = window.innerWidth < MOBILE_BREAKPOINT;
    return () => {
      const nowMobile = window.innerWidth < MOBILE_BREAKPOINT;
      if (nowMobile !== wasMobile && activeIndex >= 0 && !finished) {
        wasMobile = nowMobile;
        // targets differ between desktop and phone layouts: check the page's steps again
        scannedRoutes.clear();
        void show(activeIndex, 1);
      }
    };
  })();

  drv = driver({
    steps: driveSteps,
    showProgress: true,
    progressText: 'Step {{current}} of {{total}}',
    nextBtnText: 'Next',
    prevBtnText: 'Back',
    doneBtnText: 'Finish',
    showButtons: ['next', 'previous', 'close'],
    popoverClass: 'rc-tour',
    stagePadding: 8,
    stageRadius: 12,
    overlayColor: '#0B1220',
    overlayOpacity: 0.55,
    // the highlighted element is scrolled into view; people who prefer reduced motion get an instant jump
    // the engine scrolls the target into view itself before it shows a step
    smoothScroll: false,
    animate: !prefersReducedMotion(),
    allowClose: true,
    // keys are handled above (Esc and arrows) so arrows never act inside a form field
    allowKeyboardControl: false,
    // a stray click on the dark area must not end the tour
    overlayClickBehavior: () => undefined,
    onPopoverRender: decorate,
    onNextClick: () => void show(activeIndex + 1, 1),
    onPrevClick: () => void show(activeIndex - 1, -1),
    onCloseClick: () => end('skipped'),
    // Esc and any other way of closing end the tour too (no-op when we closed it ourselves)
    onDestroyed: () => end('skipped'),
  });

  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKeyDown, true);

  // start: go to the first page, then the first step
  if (definition.startRoute && getPath() !== definition.startRoute) navigate(definition.startRoute);
  void show(0, 1);

  return {
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      requestId += 1;
      document.body.classList.remove('rc-tour-busy');
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown, true);
      cleanup();
      drv = null;
    },
  };
}
