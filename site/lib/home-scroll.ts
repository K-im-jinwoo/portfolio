// Native smooth scrolling can be disabled even when CSS reports "smooth".
export function animateHomeScroll(top: number, duration: number, done?: () => void) {
  const from = window.scrollY;
  const start = performance.now();
  let frame = requestAnimationFrame(step);
  function step(now: number) {
    const t = Math.max(0, Math.min(1, (now - start) / duration));
    window.scrollTo({
      top: from + (top - from) * t * t * (3 - 2 * t),
      behavior: 'instant',
    });
    if (t < 1) frame = requestAnimationFrame(step);
    else done?.();
  }
  return () => cancelAnimationFrame(frame);
}
