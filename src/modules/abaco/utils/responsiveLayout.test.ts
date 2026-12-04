import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyDeviceViewport,
  computeFittedCanvasSize,
  detectSwipeDirection,
  mapPointerToCanvasCoords,
} from './responsiveLayout';

test('classifyDeviceViewport distinguishes phone portrait, phone landscape, tablet, and desktop', () => {
  assert.equal(classifyDeviceViewport(390, 844), 'mobile-portrait');
  assert.equal(classifyDeviceViewport(360, 740), 'mobile-portrait');
  assert.equal(classifyDeviceViewport(844, 390), 'mobile-landscape');
  assert.equal(classifyDeviceViewport(768, 1024), 'tablet');
  assert.equal(classifyDeviceViewport(1024, 768), 'desktop');
  assert.equal(classifyDeviceViewport(1440, 900), 'desktop');
});

test('computeFittedCanvasSize preserves aspect ratio inside narrow and short bounds', () => {
  const mobileWide = computeFittedCanvasSize(880, 360, 358, 300);
  assert.equal(mobileWide.width, 358);
  assert.equal(mobileWide.height, Math.round(360 * (358 / 880)));

  const landscapeShort = computeFittedCanvasSize(410, 410, 700, 260);
  assert.equal(landscapeShort.width, 260);
  assert.equal(landscapeShort.height, 260);
});

test('mapPointerToCanvasCoords accurately maps scaled CSS coordinates to logical canvas space', () => {
  const rect = { left: 20, top: 100, width: 440, height: 180 };
  const center = mapPointerToCanvasCoords(240, 190, rect, 880, 360);
  assert.deepEqual(center, { x: 440, y: 180 });

  const outside = mapPointerToCanvasCoords(10, 190, rect, 880, 360);
  assert.equal(outside, null);
});

test('detectSwipeDirection resolves cardinal touch swipes and ignores tiny jitter', () => {
  assert.equal(detectSwipeDirection(10, -12, 28), null);
  assert.equal(detectSwipeDirection(45, 10, 28), 'right');
  assert.equal(detectSwipeDirection(-48, 8, 28), 'left');
  assert.equal(detectSwipeDirection(6, -36, 28), 'up');
  assert.equal(detectSwipeDirection(-9, 42, 28), 'down');
});
