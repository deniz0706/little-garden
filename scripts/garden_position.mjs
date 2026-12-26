import assert from "node:assert/strict";

// Observe the live projection. Independently test its math in test_projection
// and test_gestures. A drag can be partially or entirely consumed by a bound.
export async function gardenPosition(canvas, x, y, offsetY = 0) {
  const point = await canvas.evaluate((el, args) => el.projectGardenPoint(...args), [x, y, offsetY]);
  const box = await canvas.boundingBox();
  assert.ok(box && point.x > 0 && point.x < box.width && point.y > 0 && point.y < box.height,
    `World point ${x},${y} must be visible before tapping`);
  return point;
}
