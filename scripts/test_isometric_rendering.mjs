import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../app.js", import.meta.url), "utf8");
function extract(name, nextName) {
  const start = source.indexOf(`  function ${name}(`);
  assert.notEqual(start, -1, `Missing ${name} helper.`);
  const end = nextName
    ? source.indexOf(`  function ${nextName}(`, start + 1)
    : source.indexOf("\n  function ", start + 1);
  assert.notEqual(end, -1, `Could not find end of ${name} helper.`);
  return source.slice(start, end).trim();
}

const worldDepth = vm.runInNewContext(`(${extract("worldDepth", "sortWorldRenderQueue")})`);
const sortWorldRenderQueue = vm.runInNewContext(`(${extract("sortWorldRenderQueue", "tile")})`);
assert.ok(Math.abs(worldDepth(8.1, 5.3) - 13.4) < 1e-9, "Depth must use the ground-contact world cell x+y.");
assert.equal(worldDepth(3, 7), worldDepth(5, 5), "Cells on the same isometric depth diagonal must share depth.");

const queue = [
  { id: "cat", depth: 14, secondary: 7, order: 40 },
  { id: "right", depth: 10, secondary: 6, order: 9 },
  { id: "left", depth: 10, secondary: 5, order: 9 },
  { id: "same-cell-late", depth: 10, secondary: 5, order: 30 },
  { id: "same-cell-early", depth: 10, secondary: 5, order: 10 }
];
const sorted = sortWorldRenderQueue(queue);
assert.deepEqual(sorted.map(item => item.id), [
  "left", "same-cell-early", "same-cell-late", "right", "cat"
], "Render order must be deterministic: depth, then X, then explicit tie-break order.");

const isoMatch = source.match(/const iso=(\\([^;]+);/);\nassert.ok(isoMatch, "Missing isometric projection formula.");\nconst iso = vm.runInNewContext(isoMatch[1], { TILE_W: 76, TILE_H: 38 });
const worldToScreen = vm.runInNewContext(`(${extract("worldToScreen", "screenToWorld")})`, {
  iso, canvas: { clientWidth: 390, clientHeight: 844 },
  state: { camera: { x: 23, y: -41, zoom: 1.35 } },
});
const screenToWorld = vm.runInNewContext(`(${extract("screenToWorld", "cameraForPinch")})`, {
  TILE_W: 76, TILE_H: 38,
  canvas: { clientWidth: 390, clientHeight: 844 },
  state: { camera: { x: 23, y: -41, zoom: 1.35 } },
});
for (const [x, y] of [[0, 0], [8.1, 5.3], [6, 10], [14, 14], [2.25, 9.2]]) {
  const screen = worldToScreen(x, y);
  const world = screenToWorld(screen.x, screen.y);
  assert.ok(Math.abs(world.x - x) < 1e-9, `World X round-trip failed at ${x},${y}.`);
  assert.ok(Math.abs(world.y - y) < 1e-9, `World Y round-trip failed at ${x},${y}.`);
}

console.log("Isometric depth ordering, ground anchors and camera coordinate round-trips passed.");
