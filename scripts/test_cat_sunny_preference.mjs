import {CatMotion,CatBehavior} from "./motion_fixture.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  function moveCat(){");
const end = source.indexOf("\n  function sanitizeBackupCat", start);
assert.notEqual(start, -1, "Kedi hareket fonksiyonu bulunamadı.");
assert.notEqual(end, -1, "Kedi hareket fonksiyonunun sonu bulunamadı.");

function createCat(weather, hour) {
  const state = {
    weather,
    plots: {},
    discoveredFlowers: [],
    decorations: [],
    cat: { x: 7.3, y: 7.2, targetX: 7.3, targetY: 7.2, moving: false, phase: 0 }
  };
  const hasButterflyVisitor=vm.runInNewContext("("+source.slice(source.indexOf("  function hasButterflyVisitor("),source.indexOf("\n  function butterflyPosition(")).trim()+")",{state});
  const butterflyPosition=vm.runInNewContext("("+source.slice(source.indexOf("  function butterflyPosition("),source.indexOf("\n  function drawButterfly(")).trim()+")");
  const fixedMath = Object.create(Math);
  fixedMath.random = () => 0;
  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [1000])); }
    static now() { return 1000; }
    getHours() { return hour; }
  }
  const moveCat = vm.runInNewContext(
    "(" + source.slice(start, end).trim() + ")",
    { state, catVisitorReaction: null, catVisitorTarget: null, getAmbientMoment: () => null, getAmbientCatVisitorTarget: () => null, MAP_W: 15, MAP_H: 15, Math: fixedMath, Date: TestDate, hasButterflyVisitor, butterflyPosition, CatMotion,CatBehavior,isCatWalkableAt:()=>true }
  );
  return { state, moveCat };
}

const sunny = createCat("sunny", 12);
sunny.moveCat();
assert.equal(sunny.state.cat.targetX, 10.4, "Sunny daytime should sometimes select the warm cottage-side spot.");
assert.equal(sunny.state.cat.targetY, 6.7);
sunny.state.cat.x = 10.4;
sunny.state.cat.y = 6.7;
sunny.moveCat();
assert.equal(sunny.state.cat.moving, false, "Cat should settle after reaching the sunny spot.");
assert.equal(sunny.state.cat.mood, "sit", "Cat should rest at the sunny spot.");
assert.equal(sunny.state.cat.moodUntil, 10000, "Sunny rest should last briefly.");

const rainy = createCat("rainy", 12);
rainy.moveCat();
assert.equal(rainy.state.cat.targetX, 8.1, "Rain shelter must take priority over sunny resting.");
assert.equal(rainy.state.cat.targetY, 6.25);

const night = createCat("sunny", 23);
night.moveCat();
assert.notDeepEqual(
  [night.state.cat.targetX, night.state.cat.targetY],
  [10.4, 6.7],
  "The sunny resting spot must not be selected at night."
);

console.log("Güneşli gündüz dinlenmesi, yağmur sığınağı önceliği ve gece davranışı başarılı.");
