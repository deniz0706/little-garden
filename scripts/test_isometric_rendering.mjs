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

const worldDepth = vm.runInNewContext(`(${extract("worldDepth", "catGroundDepthAnchor")})`);
const sortWorldRenderQueue = vm.runInNewContext(`(${extract("sortWorldRenderQueue", "tile")})`);
assert.ok(Math.abs(worldDepth(8.1, 5.3) - 13.4) < 1e-9, "Depth must use the ground-contact world cell x+y.");
assert.equal(worldDepth(3, 7), worldDepth(5, 5), "Cells on the same isometric depth diagonal must share depth.");

const catGroundDepthAnchor = vm.runInNewContext(`(${extract("catGroundDepthAnchor", "sortWorldRenderQueue")})`, { TILE_H: 38 });
const catAnchor = catGroundDepthAnchor({ x: 7, y: 8 });
assert.equal(catAnchor.x, 7, "Cat depth anchor must preserve its horizontal ground position.");
assert.ok(Math.abs(catAnchor.y - (8 + 4 / 19)) < 1e-9,
  "Cat depth anchor must include the visible shadow's 4px ground-contact offset.");
assert.ok(worldDepth(catAnchor.x, catAnchor.y) > worldDepth(7, 8),
  "At the same logical cell, the cat's visible ground contact must sort after the soil diamond.");
assert.ok(worldDepth(catAnchor.x, catAnchor.y) < worldDepth(7, 9),
  "The cat must still sort behind a plot that is one full isometric depth row in front.");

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

const isoMatch = source.match(/const iso=(\([^;]+);/);
assert.ok(isoMatch, "Missing isometric projection formula.");
const iso = vm.runInNewContext(isoMatch[1], { TILE_W: 76, TILE_H: 38 });
const viewport = { clientWidth: 390, clientHeight: 844 };
const cameraState = { camera: { x: 23, y: -41, zoom: 1.35 } };
const projectionContext = {
  TILE_W: 76, TILE_H: 38, MAP_W: 15, MAP_H: 15,
  iso, canvas: viewport, state: cameraState,
};
const worldToScreen = vm.runInNewContext(`(${extract("worldToScreen", "screenToWorld")})`, projectionContext);
const screenToWorld = vm.runInNewContext(`(${extract("screenToWorld", "cameraForPinch")})`, projectionContext);
projectionContext.worldToScreen = worldToScreen;
const nearestTile = vm.runInNewContext(`(${extract("nearestTile", "isMeadowUnlocked")})`, projectionContext);
for (const [x, y] of [[0, 0], [8.1, 5.3], [6, 10], [14, 14], [2.25, 9.2]]) {
  const screen = worldToScreen(x, y);
  const world = screenToWorld(screen.x, screen.y);
  assert.ok(Math.abs(world.x - x) < 1e-9, `World X round-trip failed at ${x},${y}.`);
  assert.ok(Math.abs(world.y - y) < 1e-9, `World Y round-trip failed at ${x},${y}.`);
}


// A viewport resize must preserve the same world/screen inverse mapping.
viewport.clientWidth = 768;
viewport.clientHeight = 1024;
for (const [x, y] of [[1, 13], [6, 10], [8.1, 5.3], [13, 2]]) {
  const screen = worldToScreen(x, y);
  const world = screenToWorld(screen.x, screen.y);
  assert.ok(Math.abs(world.x - x) < 1e-9, `Resized viewport world X failed at ${x},${y}.`);
  assert.ok(Math.abs(world.y - y) < 1e-9, `Resized viewport world Y failed at ${x},${y}.`);
}

// Hit-testing must choose the closest ground tile and resolve exact overlap ties consistently.
const target = worldToScreen(6, 10);
const exactHit = nearestTile(target.x, target.y);
assert.equal(exactHit?.x, 6, "A tile's ground anchor must hit that exact tile (X).");
assert.equal(exactHit?.y, 10, "A tile's ground anchor must hit that exact tile (Y).");
const neighbor = worldToScreen(7, 10);
const midpoint = { x: (target.x + neighbor.x) / 2, y: (target.y + neighbor.y) / 2 };
const tiedHit = nearestTile(midpoint.x, midpoint.y);
assert.equal(tiedHit?.x, 6, "An exact overlap tie must resolve to the first tile in map scan order (X).");
assert.equal(tiedHit?.y, 10, "An exact overlap tie must resolve to the first tile in map scan order (Y).");

// Plot soil is ground, not an occluding prop. Only the plant is depth-sorted.
const drawBody = source.slice(source.indexOf("  function draw(){"), source.indexOf("\n  function getAmbientMoment", source.indexOf("  function draw(){")));
const groundPass = drawBody.indexOf("drawPlotGround(x,y,v.planted)");
const queueExecution = drawBody.indexOf("queue.sort(");
const plantQueue = drawBody.indexOf("enqueue(x,y,10,()=>{const growth=getGrowth(v);flower");
assert.ok(groundPass >= 0 && groundPass < queueExecution, "All plot soil must be painted before depth-sorted props and the cat are rendered.");
assert.ok(plantQueue > groundPass, "Only planted flowers are added to the depth queue after the soil pass.");
assert.doesNotMatch(drawBody,/enqueue\(x,y,10,\(\)=>\{drawPlotGround/, "Plot soil must never be queued as an occluding object.");
console.log("Isometric depth ordering, ground anchors, resized camera transforms and tile hit-testing passed.");
