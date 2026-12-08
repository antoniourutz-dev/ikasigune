/**
 * Scroll behaviour that respects the user's "reduce motion" setting.
 * CSS `scroll-behavior` does not apply to scroll calls that pass `behavior: 'smooth'`.
 */
export function scrollBehavior(): ScrollBehavior {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'smooth';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}
