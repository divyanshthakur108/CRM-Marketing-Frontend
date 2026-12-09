/** True when the user asked the OS/browser to reduce motion. Used for JS-driven animations (e.g. recharts). */
export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
