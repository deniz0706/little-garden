import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");

function extractFunction(name, nextName) {
  const start = source.indexOf("  function " + name + "(");
  const end = source.indexOf("\n  function " + nextName + "(", start);
  assert.notEqual(start, -1, name + " bulunamadı.");
  assert.notEqual(end, -1, name + " sonu bulunamadı.");
  return source.slice(start, end).trim();
}

const getAmbientMoment = vm.runInNewContext(
  "(" + extractFunction("getAmbientMoment", "getAmbientCatReaction") + ")"
);
const getAmbientCatReaction = vm.runInNewContext(
  "(" + extractFunction("getAmbientCatReaction", "drawAmbientMoment") + ")"
);

assert.equal(getAmbientMoment(8, "sunny", 1000, 1), "pond-birds");
assert.equal(getAmbientMoment(13, "sunny", 1000, 1), "flower-pollinator");
assert.equal(getAmbientMoment(20, "sunny", 1000, 1), "fireflies");
assert.equal(getAmbientMoment(8, "rainy", 1000, 1), null,
  "Yağmurda ambient ziyaretçi ve kedi tepkisi oluşmamalı.");
assert.equal(getAmbientCatReaction(null, 3.55, 7.05, {}), null);
assert.equal(getAmbientCatReaction("pond-birds", 3.55, 7.05, {}), "pond-birds");
assert.equal(getAmbientCatReaction("pond-birds", 8, 8, {}), null,
  "Kedi uzaktaki kuşlara tepki vermemeli.");
assert.equal(getAmbientCatReaction("flower-pollinator", 7.2, 7.1, {
  "7,7": { planted: true, type: 0 }
}), "flower-pollinator");
assert.equal(getAmbientCatReaction("flower-pollinator", 3, 3, {
  "7,7": { planted: true, type: 0 }
}), null);
assert.equal(getAmbientCatReaction("fireflies", 5.2, 8.1, {}), "fireflies");
assert.equal(getAmbientCatReaction("fireflies", 1, 1, {}), null);

const moveCatSource = extractFunction("moveCat", "sanitizeBackupCat");
const now = 1801000;

function createDate(hour) {
  return class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
    getHours() { return hour; }
  };
}

function exerciseReaction({ moment, hour, weather = "sunny", x, y, plots = {}, mood }) {
  const state = {
    weather,
    plots,
    discoveredFlowers: [],
    decorations: [],
    worldDiscoveries: [],
    leaves: 17,
    cat: {
      x, y, targetX: x, targetY: y,
      moving: false, phase: 0, mood: "idle",
      moodUntil: 0, heartUntil: 0, nextMoodAt: 1
    }
  };
  const sandbox = {
    state,
    ambientCatReactionCooldownUntil: 0,
    getAmbientMoment,
    getAmbientCatReaction,
    MAP_W: 15,
    MAP_H: 15,
    DECORATIONS: [],
    Math: Object.assign(Object.create(Math), { random: () => 0 }),
    Date: createDate(hour),
    hasButterflyVisitor: () => false,
    butterflyPosition: () => ({ x: 0, y: 0 }),
    isCatWalkableAt: () => true,
    findCatRoute: () => null,
    recordWorldDiscovery: id => {
      if (!state.worldDiscoveries.includes(id)) state.worldDiscoveries.push(id);
      return true;
    }
  };
  const moveCat = vm.runInNewContext("(" + moveCatSource + ")", sandbox);
  moveCat();

  assert.equal(state.cat.mood, mood, moment + " için doğru kısa tepki verilmeli.");
  assert.equal(state.cat.moving, false, "Ambient tepki kedi hareketini kısa süre durdurmalı.");
  assert.equal(state.cat.moodUntil, now + (moment === "fireflies" ? 1300 : 2600));
  assert.equal(sandbox.ambientCatReactionCooldownUntil, now + 45000,
    "Aynı ambient pencere içinde tepkiler seyrek kalmalı.");
  assert.deepEqual(Array.from(state.worldDiscoveries), [],
    "Ambient tepkiler yeni koleksiyon keşfi oluşturmamalı.");
  assert.equal(state.leaves, 17, "Ambient tepkiler Yaprak vermemeli.");
  assert.equal(Object.hasOwn(state.cat, "ambientReactionAt"), false,
    "Yeni kalıcı kedi durumu eklenmemeli.");

  const cooldown = sandbox.ambientCatReactionCooldownUntil;
  moveCat();
  assert.equal(sandbox.ambientCatReactionCooldownUntil, cooldown,
    "Tepki süresi içinde ikinci bir tepki başlatılmamalı.");
  assert.deepEqual(Array.from(state.worldDiscoveries), []);
}

exerciseReaction({
  moment: "pond-birds", hour: 8, x: 3.55, y: 7.05, mood: "sit"
});
exerciseReaction({
  moment: "flower-pollinator", hour: 13, x: 7.2, y: 7.1,
  plots: { "7,7": { planted: true, type: 0 } }, mood: "sit"
});
exerciseReaction({
  moment: "fireflies", hour: 20, x: 5.2, y: 8.1, mood: "leap"
});
exerciseReaction({
  moment: "pond-birds", hour: 8, weather: "rainy",
  x: 3.55, y: 7.05, mood: "sleep"
});

assert.ok(source.includes("let ambientCatReactionCooldownUntil=0;"),
  "Ambient tepki bekleme süresi oturum içi olmalı.");
assert.ok(!source.includes("ambientCatReactionAt:"),
  "Ambient tepkiler için yeni kalıcı kayıt alanı eklenmemeli.");
console.log("Kedinin kuş, tozlaştırıcı ve ateş böceği tepkileri; yağmur engeli ve seyrek tepki testi başarılı.");
