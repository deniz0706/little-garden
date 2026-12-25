import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
assert.ok(source.includes('moveCat.navigation={route:[],targetX:null,targetY:null};'), "A manual target must discard any stale route before the cat moves.");
const start = source.indexOf("  function moveCat(");
const end = source.indexOf("\n  function sanitizeBackupCat", start);
assert.notEqual(start, -1, "moveCat must exist.");
assert.notEqual(end, -1, "moveCat must have a detectable end.");
const moveCatSource = source.slice(start, end).trim();
const state = {
  cat: { x: 1, y: 3, targetX: 0, targetY: 3, moving: true, phase: 0, mood: "idle", pets: 0 },
  weather: "cloudy",
  plots: {},
  decorations: [],
  discoveredFlowers: [],
  worldDiscoveries: []
};
const fixedMath = Object.create(Math);
fixedMath.random = () => 0.5;
const moveCat = vm.runInNewContext("(" + moveCatSource + ")", {
  state,
  MAP_W: 15,
  MAP_H: 15,
  Math: fixedMath,
  Date: class extends Date { static now() { return 1000; } },
  catScreenFacingAngle: () => 0,
  isCatWalkableAt: () => true,
  findCatRoute: () => null,
  hasButterflyVisitor: () => false,
  butterflyPosition: () => ({ x: 0, y: 0 }),
  recordWorldDiscovery: () => false
});
moveCat();
assert.equal(state.cat.targetX, 0, "A valid target on the leftmost column must not be mistaken for a missing target.");
assert.ok(state.cat.x < 1, "The cat must begin walking toward a target whose X coordinate is zero.");
assert.equal(state.cat.moving, true, "The cat must remain in its moving state while approaching x=0.");
console.log("Cat navigation accepts valid zero-coordinate targets.");
