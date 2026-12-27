import {CatMotion,CatBehavior} from "./motion_fixture.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const GardenLife=vm.runInNewContext(readFileSync(new URL("../garden-life.js",import.meta.url),"utf8")+"\nGardenLife");
const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const decorStart = source.indexOf("  const DECORATIONS=");
const decorEnd = source.indexOf(";\n  const FLOWERS", decorStart);
assert.notEqual(decorStart, -1, "Dekorasyon tanımları bulunamadı.");
assert.notEqual(decorEnd, -1, "Dekorasyon tanımlarının sonu bulunamadı.");
const DECORATIONS = vm.runInNewContext(
  "(" + source.slice(decorStart + "  const DECORATIONS=".length, decorEnd) + ")"
);
const ambientTargetStart = source.indexOf("  function getAmbientCatVisitorTarget(");
const ambientTargetEnd = source.indexOf("\n  function drawAmbientMoment", ambientTargetStart);
assert.notEqual(ambientTargetStart, -1, "Ambient ziyaretçi hedef seçicisi bulunamadı.");
assert.notEqual(ambientTargetEnd, -1, "Ambient ziyaretçi hedef seçicisinin sonu bulunamadı.");
const getAmbientCatVisitorTarget = vm.runInNewContext(
  "(" + source.slice(ambientTargetStart, ambientTargetEnd).trim() + ")",{GardenLife,fireflySpots:vm.runInNewContext(source.match(/const fireflySpots=(.*);/)[1])}
);
const bedIndex = DECORATIONS.findIndex(item => item.catAction === "sleep");
const toyIndex = DECORATIONS.findIndex(item => item.catAction === "play");
assert.notEqual(bedIndex, -1, "Kedi yatağı bulunamadı.");
assert.notEqual(toyIndex, -1, "Yün top bulunamadı.");
assert.equal(DECORATIONS[bedIndex].cost, 12, "Kedi yatağının fiyatı 12 yaprak olmalı.");
assert.equal(DECORATIONS[toyIndex].cost, 10, "Yün topun fiyatı 10 yaprak olmalı.");

const moveStart = source.indexOf("  function moveCat(){");
const moveEnd = source.indexOf("\n  function sanitizeBackupCat", moveStart);
assert.notEqual(moveStart, -1, "Kedi hareket işlevi bulunamadı.");
assert.notEqual(moveEnd, -1, "Kedi hareket işlevinin sonu bulunamadı.");

function createCat(itemType, weather = "cloudy", itemX = 9, itemY = 11, moment = null) {
  const item = { x: itemX, y: itemY, type: itemType };
  const state = {
    weather,
    worldDiscoveries: [],
    plots: {},
    discoveredFlowers: [],
    decorations: [item],
    cat: { x: 7.3, y: 7.2, targetX: 7.3, targetY: 7.2, moving: false, phase: 0 }
  };
  const hasButterflyVisitor=vm.runInNewContext("("+source.slice(source.indexOf("  function hasButterflyVisitor("),source.indexOf("\n  function butterflyPosition(")).trim()+")",{state});
  const butterflyPosition=vm.runInNewContext("("+source.slice(source.indexOf("  function butterflyPosition("),source.indexOf("\n  function drawButterfly(")).trim()+")");
  const fixedMath = Object.create(Math);
  fixedMath.random = () => 0;
  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [1000])); }
    static now() { return 1000; }
    getHours() { return 14; }
  }
  const moveCat = vm.runInNewContext(
    "(" + source.slice(moveStart, moveEnd).trim() + ")",
    { state, GardenLife, DECORATIONS, catVisitorTarget: null, catVisitorReaction: null, getAmbientMoment: () => moment, getAmbientCatVisitorTarget, recordWorldDiscovery: (id) => { if (state.worldDiscoveries.includes(id)) return false; state.worldDiscoveries.push(id); return true; }, MAP_W: 15, MAP_H: 15, Math: fixedMath, Date: TestDate, hasButterflyVisitor, butterflyPosition, CatMotion,CatBehavior,isCatWalkableAt:()=>true }
  );
  return { state, moveCat };
}

const bed = createCat(bedIndex);
bed.moveCat();
assert.equal(bed.state.cat.targetX, 9.25, "Kedi yatağını hedeflemeli.");
assert.equal(bed.state.cat.targetY, 11.25);
bed.state.cat.x = bed.state.cat.targetX;
bed.state.cat.y = bed.state.cat.targetY;
bed.moveCat();
assert.equal(bed.state.cat.moving, false);
assert.equal(bed.state.cat.mood, "sleep", "Yatağa ulaşınca kedi uyumalı.");
assert.equal(bed.state.cat.moodUntil, 15000, "Yatakta kısa süre uyumalı.");
assert.deepEqual(Array.from(bed.state.worldDiscoveries), ["bed-nap"], "Yatak keşfi ilk kullanımda kaydedilmeli.");

const toy = createCat(toyIndex);
toy.moveCat();
assert.equal(toy.state.cat.targetX, 9.25, "Kedi yün topu hedeflemeli.");
toy.state.cat.x = toy.state.cat.targetX;
toy.state.cat.y = toy.state.cat.targetY;
toy.moveCat();
assert.equal(toy.state.cat.moving, false);
assert.equal(toy.state.cat.mood, "leap", "Yün topa ulaşınca kısa oyun tepkisi vermeli.");
assert.equal(toy.state.cat.heartUntil, 2700, "Oyun tepkisi kısa kalp geri bildirimi göstermeli.");
assert.deepEqual(Array.from(toy.state.worldDiscoveries), ["yarn-play"], "Yün top keşfi ilk oyunda kaydedilmeli.");

const rain = createCat(bedIndex, "rainy", 8.1, 6.25);
rain.moveCat();
assert.equal(rain.state.cat.targetX, 8.1, "Yağmurda kulübe hedefi kedi eşyasından önce gelmeli.");
assert.equal(rain.state.cat.targetY, 6.25);
rain.state.cat.x = 8.1;
rain.state.cat.y = 6.25;
rain.moveCat();
assert.equal(rain.state.cat.mood, "sit", "Rain shelter must win over a colocated cat bed.");
assert.equal(rain.state.cat.moodUntil, 10000);

for (const moment of ["pond-birds", "flower-pollinator", "fireflies"]) {
  const visitor = createCat(-1, "sunny", 9, 11, moment);
  visitor.moveCat();
  const target = getAmbientCatVisitorTarget(moment, visitor.state.plots, 7.3, 7.2);
  assert.equal(visitor.state.cat.targetX, target.x, `${moment}: kedi ziyaretçiye yaklaşmalı.`);
  assert.equal(visitor.state.cat.targetY, target.y);
  visitor.state.cat.x = target.x;
  visitor.state.cat.y = target.y;
  visitor.moveCat();
  assert.equal(visitor.state.cat.moving, false, `${moment}: ziyaretçiye ulaşınca durmalı.`);
  assert.equal(visitor.state.cat.mood, "sit", `${moment}: ziyaretçiyi kısa süre izlemeli.`);
  assert.deepEqual(Array.from(visitor.state.worldDiscoveries), [], `${moment}: yeni keşif/ödül üretmemeli.`);
  const persistedCatKeys = new Set(["x","y","targetX","targetY","phase","moving","pets","heartUntil","mood","moodUntil","nextMoodAt"]);
  assert.ok(Object.keys(visitor.state.cat).every(key => persistedCatKeys.has(key)), `${moment}: geçici ziyaretçi tepkisi kalıcı kedi kaydına alan eklememeli.`);
  assert.equal("visitorReaction" in visitor.state.cat, false);
  assert.equal("visitorTarget" in visitor.state.cat, false);
}

const applyStart = source.indexOf("  function applySave(");
const applyEnd = source.indexOf("\n  function writeSave(", applyStart);
assert.notEqual(applyStart, -1, "Kayıt uygulama işlevi bulunamadı.");
assert.notEqual(applyEnd, -1, "Kayıt uygulama işlevinin sonu bulunamadı.");
const saveState = {
  plots: {}, leaves: 0, cat: {}, catName: "", letterOpened: false,
  seedInventory: [2, 2, 1, 0, 0, 0], selectedSeed: 0,
  discoveredFlowers: [], decorInventory: [1, 0, 0, 0], decorations: []
};
const COLLECTION_MILESTONES = [{id:"first-bloom",required:1},{id:"colorful-garden",required:3},{id:"spring-keeper",required:6}];
const reconcileClaimedMilestones = vm.runInNewContext(
  "(" + source.slice(source.indexOf("  function reconcileClaimedMilestones("), source.indexOf("\n  function awardCollectionMilestones(")).trim() + ")",
  { COLLECTION_MILESTONES }
);
const applySave = vm.runInNewContext(
  "(" + source.slice(applyStart, applyEnd).trim() + ")",
  {
    state: saveState,
    FLOWERS: Array(6).fill({}),
    DECORATIONS,
    COLLECTION_MILESTONES,
    MAP_W: 15,
    MAP_H: 15,
    sanitizeSavePlots: plots => plots || {},
    sanitizeBackupCat: cat => cat,
    reconcileClaimedMilestones
  }
);
assert.equal(applySave({
  schemaVersion: 1, plots: {}, leaves: 7, cat: { x: 7, y: 7 },
  decorInventory: [1, 0, 0, 0]
}), true);
assert.deepEqual(
  Array.from(saveState.decorInventory),
  [1, 0, 0, 0, 0, 0, 0],
  "Eski kayıtlar yeni kedi eşyalarını sıfırdan başlatmalı."
);

console.log("Kedi yatağı, yün topu, yağmur önceliği ve eski kayıt uyumluluğu başarılı.");

const corner=createCat(1,"cloudy",5,4);
corner.state.decorations.push({type:2,x:5,y:3,lit:true});
corner.moveCat();
assert.deepEqual([corner.state.cat.targetX,corner.state.cat.targetY],[5,4]);
Object.assign(corner.state.cat,{x:5,y:4});
corner.moveCat();
assert.equal(corner.state.cat.mood,"sit");
assert.deepEqual(corner.state.worldDiscoveries,["lantern-rest"]);
