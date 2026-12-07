/**
 * Shared HiDPI / Retina Canvas 2D helper.
 * Scales backing store by devicePixelRatio (capped at 2x for steady 60fps on
 * mobile/tablet GPUs) and normalizes the 2D transform so logical drawing coordinates
 * stay unchanged while rendering crisp vector/text graphics.
 */
export function prepareHiDpiCanvas(
  canvas: HTMLCanvasElement,
  logicalWidth: number,
  logicalHeight: number
): CanvasRenderingContext2D | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const dpr =
    typeof window !== 'undefined' ? Math.min(2, Math.max(1, window.devicePixelRatio || 1)) : 1;
  const targetW = Math.round(logicalWidth * dpr);
  const targetH = Math.round(logicalHeight * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
