export type DeviceViewportKind =
  | 'mobile-portrait'
  | 'mobile-landscape'
  | 'tablet'
  | 'desktop';

export interface CanvasSize {
  width: number;
  height: number;
  scale: number;
}

export interface CanvasRectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type SwipeDirection = 'up' | 'down' | 'left' | 'right' | null;

/**
 * Classifies the active viewport into ergonomic device buckets so games and
 * layouts can tune canvas height caps, control clusters, and touch targets.
 */
export function classifyDeviceViewport(width: number, height: number): DeviceViewportKind {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);

  if (safeW < 640) {
    return 'mobile-portrait';
  }
  if (safeH <= 500 && safeW < 1024) {
    return 'mobile-landscape';
  }
  if (safeW < 1024) {
    return 'tablet';
  }
  return 'desktop';
}

/**
 * Computes the largest aspect-ratio-preserving CSS size that fits a logical
 * 2D game canvas inside available container bounds without distortion or clipping.
 */
export function computeFittedCanvasSize(
  logicalWidth: number,
  logicalHeight: number,
  availableWidth: number,
  availableHeight: number
): CanvasSize {
  const safeLogicalW = Math.max(1, logicalWidth);
  const safeLogicalH = Math.max(1, logicalHeight);
  const safeAvailW = Math.max(1, availableWidth);
  const safeAvailH = Math.max(1, availableHeight);

  const scale = Math.min(safeAvailW / safeLogicalW, safeAvailH / safeLogicalH);
  return {
    width: Math.max(1, Math.round(safeLogicalW * scale)),
    height: Math.max(1, Math.round(safeLogicalH * scale)),
    scale,
  };
}

/**
 * Maps browser Pointer/Mouse client coordinates into logical canvas pixels
 * regardless of responsive CSS scaling or device pixel ratio.
 */
export function mapPointerToCanvasCoords(
  clientX: number,
  clientY: number,
  rect: CanvasRectLike,
  logicalWidth: number,
  logicalHeight: number
): { x: number; y: number } | null {
  if (rect.width <= 0 || rect.height <= 0) return null;
  const x = ((clientX - rect.left) * logicalWidth) / rect.width;
  const y = ((clientY - rect.top) * logicalHeight) / rect.height;
  if (x < 0 || y < 0 || x > logicalWidth || y > logicalHeight) {
    return null;
  }
  return { x, y };
}

/**
 * Resolves a touch drag delta into a cardinal swipe direction once movement
 * exceeds the minimum gesture threshold (preventing accidental tap-swipes).
 */
export function detectSwipeDirection(
  dx: number,
  dy: number,
  thresholdPx = 28
): SwipeDirection {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (Math.max(absX, absY) < thresholdPx) {
    return null;
  }
  if (absX >= absY) {
    return dx > 0 ? 'right' : 'left';
  }
  return dy > 0 ? 'down' : 'up';
}
