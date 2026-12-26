/** For motion that JavaScript waits on. CSS animations handle this themselves. */
export const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
