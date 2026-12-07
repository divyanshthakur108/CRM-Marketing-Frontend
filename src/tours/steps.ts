import { roleCan } from './roles';
import type { TourContext, TourStep } from './types';

export const MOBILE_BREAKPOINT = 1024;

/** Steps this user may see (role, platform admin, feature check). Elements are checked later, on screen. */
export function allowedSteps(steps: TourStep[], ctx: TourContext): TourStep[] {
  return steps.filter((step) => {
    if (step.platformAdminOnly && !ctx.isPlatformAdmin) return false;
    if (step.permission && !roleCan(ctx.role, step.permission)) return false;
    if (step.when && !step.when(ctx)) return false;
    return true;
  });
}

export function selectorFor(step: TourStep, ctx: TourContext): string | undefined {
  return ctx.isMobile ? (step.mobileSelector ?? step.selector) : step.selector;
}

const isShown = (el: Element): el is HTMLElement => {
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
};

/**
 * Selector forms:
 *  - any CSS selector, e.g. `[data-tour="x"]`
 *  - `base::text(Label)`: the smallest visible element inside the page content that matches `base`
 *    (default any element) and contains the text. A match inside a button, link or tab highlights that control.
 *    This lets tours point at buttons and headings by name without editing the page they belong to.
 */
function queryAll(selector: string): HTMLElement[] {
  const match = selector.match(/^(.*?)::text\(([\s\S]*)\)$/);
  if (!match) return Array.from(document.querySelectorAll<HTMLElement>(selector));

  const base = match[1].trim() || '*';
  const label = match[2].trim().toLowerCase();
  const scope = document.querySelector('#main-content') ?? document.body;
  const matches = Array.from(scope.querySelectorAll<HTMLElement>(base)).filter(
    (el) => isShown(el) && (el.textContent ?? '').toLowerCase().includes(label)
  );
  // keep only the deepest matches (no matching child), then lift to the control around them
  const deepest = matches.filter((el) => !matches.some((other) => other !== el && el.contains(other)));
  return deepest.map((el) => (el.closest('button, a, [role="tab"]') as HTMLElement | null) ?? el);
}

/** The element must exist and take up space (hidden desktop sidebar on a phone does not count). */
export function findVisible(selector: string | undefined): HTMLElement | null {
  if (!selector) return null;
  try {
    return queryAll(selector).find(isShown) ?? null;
  } catch {
    return null;
  }
}

/** Wait for an element that is still loading (page change, data fetch). Resolves null on timeout. */
export function waitForElement(selector: string | undefined, timeoutMs = 4000): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const first = findVisible(selector);
    if (first || !selector) return resolve(first);
    const started = Date.now();
    const timer = window.setInterval(() => {
      const el = findVisible(selector);
      if (el || Date.now() - started >= timeoutMs) {
        window.clearInterval(timer);
        resolve(el);
      }
    }, 120);
  });
}
