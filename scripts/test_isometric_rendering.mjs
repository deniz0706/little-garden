import {CatMotion} from "./motion_fixture.mjs";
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

const worldDepth = vm.runInNewContext(`(${extract("worldDepth", "createWorldRenderItem")})`);
const renderLayer = { WORLD: 10, FOREGROUND: 20, UI: 30 };
assert.ok(source.includes("const RENDER_LAYER=Object.freeze({WORLD:10,FOREGROUND:20,UI:30});"), "Renderer layer contract must be explicit.");
const createWorldRenderItem = vm.runInNewContext(`(${extract("createWorldRenderItem", "sortWorldRenderQueue")})`, { worldDepth, RENDER_LAYER: renderLayer });
const sortWorldRenderQueue = vm.runInNewContext(`(${extract("sortWorldRenderQueue", "catGroundDepthAnchor")})`, { RENDER_LAYER: renderLayer });
assert.ok(Math.abs(worldDepth(8.1, 5.3) - 13.4) < 1e-9, "Depth must use the ground-contact world cell x+y.");
assert.equal(worldDepth(3, 7), worldDepth(5, 5), "Cells on the same isometric depth diagonal must share depth.");
const catGroundDepthAnchor = vm.runInNewContext(`(${extract("catGroundDepthAnchor", "tile")})`, { TILE_H: 38 });
const catAnchor = catGroundDepthAnchor({ x: 7, y: 8 });
assert.equal(catAnchor.x, 7, "Cat depth anchor must preserve its horizontal ground position.");
assert.ok(Math.abs(catAnchor.y - (8 + 4 / 19)) < 1e-9, "Cat depth anchor must include its visible ground-contact offset.");

const renderA = createWorldRenderItem(3, 7, 2, () => {}, 0);
assert.equal(renderA.anchor.x, 3, "The render item must retain its logical ground X anchor.");
assert.equal(renderA.anchor.y, 7, "The render item must retain its logical ground Y anchor.");
assert.equal(renderA.depth, 10, "The depth key must come from the logical ground anchor.");
assert.equal(renderA.secondary, -4, "The tie-break must use projected horizontal position.");
const splitRear = createWorldRenderItem(5, 5, 1, () => {}, 0, { depthOffset: -0.45 });
const splitFront = createWorldRenderItem(5, 5, 1, () => {}, 1, { depthOffset: 0.45 });
const betweenParts = createWorldRenderItem(5, 5, 2, () => {}, 2);
assert.ok(splitRear.depth < betweenParts.depth, "Rear pass must render before an entity on the object's ground-depth band.");
assert.ok(splitFront.depth > betweenParts.depth, "Front pass must render after an entity on the object's ground-depth band.");
assert.deepEqual([splitRear.anchor.x, splitRear.anchor.y], [splitFront.anchor.x, splitFront.anchor.y], "Split parts must preserve the same logical ground anchor.");
assert.ok(source.includes("function enqueueSplitTree"), "Trees must use split rear/front rendering.");
assert.ok(source.includes("function enqueueSplitHouse"), "The cottage must use split rear/front rendering.");
assert.ok(source.includes("function enqueueSplitMailbox"), "Mailbox must use split rear/front rendering.");
assert.ok(source.includes("function enqueueSplitBirdhouse"), "Birdhouse must use split rear/front rendering.");
assert.ok(source.includes("function enqueueSplitGardenSign"), "Garden sign must use split rear/front rendering.");
assert.ok(source.includes("function enqueueSplitGardenArch"), "Garden arch must use split rear/front rendering.");
for (const call of ["enqueueSplitGardenSign(enqueue,8,1,1)","enqueueSplitBirdhouse(enqueue,13.2,4.7,4)","enqueueSplitMailbox(enqueue,6.1,7.7,1)","enqueueSplitGardenArch(enqueue,7.2,9.7,6)"]) {
  assert.ok(source.includes(call), `Expected depth-split world prop call: ${call}`);
}
const splitProp = vm.runInNewContext(`(${extract("enqueueSplitProp", "enqueueSplitTree")})`);
const propItems = [];
const capture = (x,y,order,render,options) => propItems.push(createWorldRenderItem(x,y,order,render,propItems.length,options));
const rearDraw = () => "rear", frontDraw = () => "front";
splitProp(capture,6.1,7.7,1,rearDraw,frontDraw);
assert.equal(propItems.length,2,"A split prop must enqueue exactly rear and front passes.");
assert.ok(Math.abs(propItems[0].depth-13.35)<1e-9,"Rear prop part must render behind an entity on its ground-depth band.");
assert.ok(Math.abs(propItems[1].depth-14.25)<1e-9,"Front prop part must render in front of an entity on its ground-depth band.");
assert.deepEqual([propItems[0].anchor.x,propItems[0].anchor.y],[propItems[1].anchor.x,propItems[1].anchor.y],"Split prop parts must keep one logical ground anchor.");


const soilPass = source.indexOf("// Soil beds are ground surfaces");
const worldQueue = source.indexOf("const queue=[],enqueue=");
assert.ok(soilPass !== -1 && soilPass < worldQueue, "Planting beds must render in the ground/background pass before depth-sorted entities.");
const plotRenderStart = source.indexOf("for(const [k,v] of Object.entries(state.plots)){if(!v.planted)continue;");
assert.ok(plotRenderStart > worldQueue, "Only planted flowers should enter the depth-sorted entity queue.");
const plotRenderEnd = source.indexOf("\\n", plotRenderStart);
const plotRenderBlock = source.slice(plotRenderStart, plotRenderEnd === -1 ? source.length : plotRenderEnd);
assert.ok(!plotRenderBlock.includes("drawPlotGround"), "Soil beds must not be drawn as depth-sorted entities that can cover the cat.");
assert.ok(source.includes("if(!state.plots[key(x,y)])drawPlotGround(x,y,false)"), "Unlocked meadow beds must use the same background ground pass.");

assert.equal(renderA.layer, renderLayer.WORLD, "The default render layer must be world.");
assert.throws(() => createWorldRenderItem(NaN, 2, 0, () => {}), /finite world coordinates/);
assert.throws(() => createWorldRenderItem(1, 2, 0, null), /draw callback/);
const layered = [
  createWorldRenderItem(4, 6, 0, () => {}, 0, { layer: renderLayer.FOREGROUND }),
  createWorldRenderItem(4, 6, 0, () => {}, 1, { layer: renderLayer.WORLD })
];
assert.deepEqual(sortWorldRenderQueue(layered).map(item => item.layer), [renderLayer.WORLD, renderLayer.FOREGROUND]);
const shadowItem = createWorldRenderItem(2, 3, 0, () => {}, 0, { renderShadow: () => {} });
assert.equal(typeof shadowItem.renderShadow, "function");

const queue = [
  { id: "cat", depth: 14, secondary: 0, order: 40 },
  { id: "right", depth: 10, secondary: 1, order: 9 },
  { id: "left", depth: 10, secondary: -1, order: 9 },
  { id: "same-cell-late", depth: 10, secondary: -1, order: 30 },
  { id: "same-cell-early", depth: 10, secondary: -1, order: 10 }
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

console.log("2.5D render contract, depth/layer ordering, ground anchors, resized camera transforms and tile hit-testing passed.");

assert.equal(splitRear.occlusion,"rear");
assert.equal(splitFront.occlusion,"front");
assert.equal(renderA.hitBounds,null);
const boundsItem=createWorldRenderItem(3,7,0,()=>{},0,{visualBounds:{top:-150},hitBounds:{x:3,y:7}});
assert.equal(boundsItem.depth,renderA.depth);
assert.equal(boundsItem.visualBounds.top,-150);
assert.deepEqual(boundsItem.hitBounds,{x:3,y:7});
const renderer=vm.runInNewContext(await readFile(new URL("../garden-render.js",import.meta.url),"utf8")+"\nGardenRender");
const directions=new Set();
for(let direction=0;direction<8;direction++){
  const cat=CatMotion.still("walk");cat.angle=direction*Math.PI/4;
  const a=renderer.pose({...cat,phase:Math.PI/2},false),b=renderer.pose({...cat,phase:3*Math.PI/2},false);
  directions.add([a.dx.toFixed(1),a.dy.toFixed(1)].join());
  assert.equal(a.step,-b.step);
  assert.equal(renderer.pose({...cat,phase:Math.PI/2},true).step,0);
}
assert.equal(directions.size,8);
assert.deepEqual([0,5,11,17,21].map(h=>renderer.light(h)[0]),["night","morning","day","evening","night"]);
