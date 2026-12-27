import {CatMotion,CatBehavior} from "./motion_fixture.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const decorStart = source.indexOf("  const DECORATIONS=");
const decorEnd = source.indexOf(";\n  const FLOWERS", decorStart);
assert.notEqual(decorStart, -1, "Dekorasyon listesi bulunamadı.");
assert.notEqual(decorEnd, -1, "Dekorasyon listesi sonu bulunamadı.");
const DECORATIONS = vm.runInNewContext(
  "(" + source.slice(decorStart + "  const DECORATIONS=".length, decorEnd) + ")"
);
const bowlIndex = DECORATIONS.findIndex(item => item.catAction === "drink");
assert.notEqual(bowlIndex, -1, "Su kabı etkileşimi bulunamadı.");
assert.equal(DECORATIONS[bowlIndex].name, "Su kabı");
assert.equal(DECORATIONS[bowlIndex].cost, 8, "Su kabı 8 Yaprak olmalı.");
assert.equal(DECORATIONS.length, 7, "Yeni eşya yedinci dekorasyon yuvasını kullanmalı.");

const state = { discoveredFlowers: [0, 1] };
const hasButterflyVisitor = vm.runInNewContext(
  "(" + source.slice(source.indexOf("  function hasButterflyVisitor("), source.indexOf("\n  function butterflyPosition(")).trim() + ")",
  { state }
);
assert.equal(hasButterflyVisitor(), false, "Kelebek üç benzersiz keşiften önce görünmemeli.");
state.discoveredFlowers = [0, 0, 1, 1];
assert.equal(hasButterflyVisitor(), false, "Tekrarlanan keşifler kelebek eşiğini geçmemeli.");
state.discoveredFlowers = [0, 1, 2];
assert.equal(hasButterflyVisitor(), true, "Üç benzersiz türden sonra kelebek görünmeli.");

const butterflyPosition = vm.runInNewContext(
  "(" + source.slice(source.indexOf("  function butterflyPosition("), source.indexOf("\n  function drawButterfly(")).trim() + ")"
);
const moveStart = source.indexOf("  function moveCat(){");
const moveEnd = source.indexOf("\n  function sanitizeBackupCat", moveStart);
assert.notEqual(moveStart, -1, "Kedi hareket fonksiyonu bulunamadı.");
assert.notEqual(moveEnd, -1, "Kedi hareket fonksiyonunun sonu bulunamadı.");

function createCat(itemType, weather = "cloudy", discoveries = [], itemX = 9, itemY = 11) {
  const state = {
    weather,
    worldDiscoveries: [],
    plots: {},
    discoveredFlowers: discoveries,
    decorations: itemType === null ? [] : [{ x: itemX, y: itemY, type: itemType }],
    cat: { x: 7.3, y: 7.2, targetX: 7.3, targetY: 7.2, moving: false, phase: 0 }
  };
  const fixedMath = Object.create(Math);
  fixedMath.random = () => 0;
  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [1000])); }
    static now() { return 1000; }
    getHours() { return 14; }
  }
  const catHasButterflyVisitor = vm.runInNewContext(
    "(" + source.slice(source.indexOf("  function hasButterflyVisitor("), source.indexOf("\n  function butterflyPosition(")).trim() + ")",
    { state }
  );
  const catButterflyPosition = vm.runInNewContext(
    "(" + source.slice(source.indexOf("  function butterflyPosition("), source.indexOf("\n  function drawButterfly(")).trim() + ")"
  );
  const moveCat = vm.runInNewContext(
    "(" + source.slice(moveStart, moveEnd).trim() + ")",
    { state, DECORATIONS, catVisitorReaction: null, catVisitorTarget: null, getAmbientMoment: () => null, getAmbientCatVisitorTarget: () => null, recordWorldDiscovery: (id) => { if (state.worldDiscoveries.includes(id)) return false; state.worldDiscoveries.push(id); return true; }, MAP_W: 15, MAP_H: 15, Math: fixedMath, Date: TestDate, hasButterflyVisitor: catHasButterflyVisitor, butterflyPosition: catButterflyPosition, CatMotion,CatBehavior,isCatWalkableAt:()=>true }
  );
  return { state, moveCat };
}

const bowl = createCat(bowlIndex);
bowl.moveCat();
assert.equal(bowl.state.cat.targetX, 9.25, "Kedi yerleştirilmiş su kabını hedeflemeli.");
assert.equal(bowl.state.cat.targetY, 11.25);
bowl.state.cat.x = bowl.state.cat.targetX;
bowl.state.cat.y = bowl.state.cat.targetY;
bowl.moveCat();
assert.equal(bowl.state.cat.mood, "drink", "Su kabına ulaşınca kısa içme/dinlenme tepkisi vermeli.");
assert.equal(bowl.state.cat.moodUntil, 4200);
assert.deepEqual(Array.from(bowl.state.worldDiscoveries), ["water-bowl"], "Su kabı anısı ilk kullanımda kaydedilmeli.");

const rainyBowl = createCat(bowlIndex, "rainy", [], 8.1, 6.25);
rainyBowl.moveCat();
assert.equal(rainyBowl.state.cat.targetX, 8.1, "Yağmurda sığınak hedefi su kabından önce gelmeli.");
assert.equal(rainyBowl.state.cat.targetY, 6.25);
rainyBowl.state.cat.x = 8.1;
rainyBowl.state.cat.y = 6.25;
rainyBowl.moveCat();
assert.equal(rainyBowl.state.cat.mood, "sit", "Yağmur sığınağı, aynı noktadaki su kabından öncelikli olmalı.");

const butterfly = createCat(null, "cloudy", [0, 1, 2]);
const expectedButterfly = butterflyPosition(1000);
butterfly.moveCat();
assert.ok(Math.abs(butterfly.state.cat.targetX - (expectedButterfly.x + .45)) < 0.0001, "Kedi ağacın içindeki kelebeğe değil, yanındaki açık alana yaklaşmalı.");
assert.ok(Math.abs(butterfly.state.cat.targetY - (expectedButterfly.y + .35)) < 0.0001);
butterfly.state.cat.x = butterfly.state.cat.targetX;
butterfly.state.cat.y = butterfly.state.cat.targetY;
butterfly.moveCat();
assert.equal(butterfly.state.cat.mood, "leap", "Kedi kelebeğe ulaşınca kısa oyun tepkisi vermeli.");
assert.equal(butterfly.state.cat.heartUntil, 2700);
assert.deepEqual(Array.from(butterfly.state.worldDiscoveries), ["butterfly-play"], "Kelebek oyunu anısı ilk karşılaşmada kaydedilmeli.");

assert.ok(source.includes('if(hasButterflyVisitor()){const butterfly=butterflyPosition();'), "Butterfly should be rendered only after its discovery threshold.");
assert.ok(!source.includes("thirst:") && !source.includes("hunger:"), "No hunger or thirst meters may be introduced.");

console.log("Kelebek keşif eşiği, kedi kelebek ziyareti, su kabı davranışı ve yağmur önceliği başarılı.");
