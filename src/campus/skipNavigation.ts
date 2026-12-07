/** The URL fragment is reserved for routing. Move focus without changing it. */
export function skipToCampusContent(
  event: { preventDefault(): void },
  target: Pick<HTMLElement, 'focus' | 'scrollIntoView'> | null,
): void {
  event.preventDefault();
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: 'start' });
}
