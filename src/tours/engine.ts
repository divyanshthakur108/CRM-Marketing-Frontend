import { driver, type Driver, type DriveStep, type PopoverDOM } from 'driver.js';
import 'driver.js/dist/driver.css';
import './tour.css';
import { allowedSteps, findVisible, MOBILE_BREAKPOINT, selectorFor, waitForElement } from './steps';
import type { TourContext, TourDefinition, TourStatus, TourStep } from './types';

export interface TourRunOptions {
  definition: TourDefinition;
  /** Fresh session info, read every time it is needed (screen size can change). */
  getContext: () => Omit<TourContext, 'isMobile'>;
  navigate: (path: string) => void;
  getPath: () => string;
  /** Called once when the tour ends. 'completed' = Finish pressed, 'skipped' = closed early. */
  onEnd: (status: TourStatus) => void;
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
  const { definition, getContext, navigate, getPath, onEnd } = options;
  const steps: TourStep[] = allowedSteps(definition.steps, currentContext(getContext()));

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
    document.body.classList.remove('rc-tour-busy');
    try {
      drv?.destroy();
    } catch {
      // already gone
    }
    onEnd(status);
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
      const changesPage = Boolean(step.route && getPath() !== step.route);
      if (changesPage && step.route) navigate(step.route);
      const selector = selectorFor(step, ctx);
      if (!selector) break;
      let el = await waitForElement(selector, changesPage ? PAGE_CHANGE_TIMEOUT_MS : SAME_PAGE_TIMEOUT_MS);
      if (destroyed || finished || mine !== requestId) return;
      if (el) {
        // let a page that is still drawing (loading skeleton -> real content) settle, then take the final element
        await new Promise((resolve) => window.setTimeout(resolve, 250));
        if (destroyed || finished || mine !== requestId) return;
        el = findVisible(selector) ?? el;
        resolved.set(index, el);
        skipped.delete(index);
        break;
      }
      skipped.add(index);
      index += direction;
    }

    if (destroyed || finished || mine !== requestId) return;
    document.body.classList.remove('rc-tour-busy');
    if (index >= steps.length) return end('completed');
    if (index < 0) index = 0;
    if (!steps.length) return end('completed');

    activeIndex = index;
    if (drv?.isActive()) drv.moveTo(index);
    else drv?.drive(index);
  };

  const decorate = (popover: PopoverDOM) => {
    const index = Math.max(activeIndex, 0);
    const step = steps[index];
    // count only the steps that could be shown
    const applicable = steps.filter((_, i) => !skipped.has(i));
    const total = applicable.length;
    const position = Math.max(applicable.indexOf(step), 0) + 1;
    if (popover.progress) popover.progress.textContent = `Step ${position} of ${total}`;
    popover.nextButton.textContent = position >= total ? 'Finish' : 'Next';
    const wrapper = popover.wrapper;

    wrapper.setAttribute('role', 'dialog');
    wrapper.setAttribute('aria-modal', 'false');
    wrapper.setAttribute('aria-label', `${definition.title}: step ${position} of ${total}`);
    popover.title.id = 'rc-tour-title';
    popover.description.id = 'rc-tour-desc';
    wrapper.setAttribute('aria-labelledby', 'rc-tour-title');
    wrapper.setAttribute('aria-describedby', 'rc-tour-desc');

    // header: icon badge + tour name (what you are learning) + step counter chip
    const isLast = position >= total;
    const header = document.createElement('div');
    header.className = 'rc-tour-header';
    const badge = document.createElement('span');
    badge.className = `rc-tour-badge${isLast ? ' rc-tour-badge-done' : ''}`;
    badge.setAttribute('aria-hidden', 'true');
    badge.innerHTML = isLast
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
      : position === 1
        ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.7 1.8L21.5 17.5l-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/></svg>'
        : `<span>${position}</span>`;
    const eyebrow = document.createElement('span');
    eyebrow.className = 'rc-tour-eyebrow';
    eyebrow.textContent = isLast ? 'All done' : definition.title;
    header.append(badge, eyebrow);
    wrapper.insertBefore(header, popover.title);
    if (isLast) {
      wrapper.classList.add('rc-tour-celebrate');
      const sparkles = document.createElement('div');
      sparkles.className = 'rc-tour-sparkles';
      sparkles.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 10; i += 1) sparkles.appendChild(document.createElement('i'));
      wrapper.appendChild(sparkles);
    }

    // step dots (one per step, current one stretched)
    const dots = document.createElement('div');
    dots.className = 'rc-tour-dots';
    dots.setAttribute('aria-hidden', 'true');
    for (let i = 1; i <= total; i += 1) {
      const dot = document.createElement('i');
      if (i < position) dot.className = 'done';
      if (i === position) dot.className = 'current';
      dots.appendChild(dot);
    }

    // progress bar
    const bar = document.createElement('div');
    bar.className = 'rc-tour-progress';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(total));
    bar.setAttribute('aria-valuenow', String(position));
    const fill = document.createElement('div');
    fill.className = 'rc-tour-progress-fill';
    fill.style.width = `${(position / total) * 100}%`;
    bar.appendChild(fill);
    wrapper.insertBefore(bar, header);
    popover.footer.before(dots);

    // what to do next
    if (step?.nextHint) {
      const hint = document.createElement('p');
      hint.className = 'rc-tour-hint';
      hint.textContent = step.nextHint;
      popover.description.after(hint);
    }

    if (window.innerWidth >= MOBILE_BREAKPOINT) {
      const keys = document.createElement('p');
      keys.className = 'rc-tour-keys';
      keys.innerHTML = '<kbd>←</kbd><kbd>→</kbd> navigate <span>·</span> <kbd>Esc</kbd> close';
      popover.footer.after(keys);
    }

    // Skip button (not on the last step, where Finish is shown)
    if (position < total) {
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'rc-tour-skip';
      skip.textContent = 'Skip tour';
      skip.addEventListener('click', () => end('skipped'));
      popover.footer.prepend(skip);
    }
  };

  const onResize = (() => {
    let wasMobile = window.innerWidth < MOBILE_BREAKPOINT;
    return () => {
      const nowMobile = window.innerWidth < MOBILE_BREAKPOINT;
      if (nowMobile !== wasMobile && activeIndex >= 0 && !finished) {
        wasMobile = nowMobile;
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
    overlayOpacity: 0.62,
    smoothScroll: true,
    animate: !prefersReducedMotion(),
    allowClose: true,
    allowKeyboardControl: true,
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
      try {
        drv?.destroy();
      } catch {
        // ignore
      }
      drv = null;
    },
  };
}
