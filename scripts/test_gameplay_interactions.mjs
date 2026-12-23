import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  function interact(");
const end = source.indexOf("  function updateCounts(", start);
assert.notEqual(start, -1, "Etkileşim fonksiyonu bulunamadı.");
assert.notEqual(end, -1, "Etkileşim fonksiyonunun sonu bulunamadı.");

const hour = 60 * 60 * 1000;
const now = 10 * hour;
class TestDate extends Date { static now() { return now; } }
const FLOWERS = [
  { name: "Lale", hours: 4 }, { name: "Papatya", hours: 6 },
  { name: "Lavanta", hours: 8 }, { name: "Gül", hours: 12 },
  { name: "Şakayık", hours: 18 }, { name: "Ortanca", hours: 24 }
];
const state = {
  tool: "hoe", plots: {}, leaves: 0, selectedSeed: 0,
  seedInventory: [2, 2, 1, 0, 0, 0], discoveredFlowers: [],
  weather: "sunny", decorations: [], decorInventory: [1, 0, 0, 0],
  selectedDecor: 0, cat: { x: 7, y: 7 }, catName: "Minik"
};
const notices = [];
let sounds = 0, saves = 0, countUpdates = 0, collectionRenders = 0, ready = false;
const key = (x, y) => x + "," + y;
const waterPlant = (plant, at = now) => {
  if (!plant?.planted || !Number.isFinite(plant.plantedAt) || at < plant.plantedAt) return false;
  if (Number.isFinite(plant.wateredAt) && plant.wateredAt >= plant.plantedAt) return false;
  plant.wateredAt = at;
  return true;
};
const sandbox = {
  state, FLOWERS,
  DECORATIONS: [{ name: "Saksı" }, { name: "Bank" }, { name: "Fener" }, { name: "Taş" }],
  RESERVED_DECOR_AREAS: [], key, waterPlant, getGrowth: () => ({ ready }),
  notify: message => notices.push(message), openDecorShop() {}, openSeedShop() {},
  renderSeedShop() {}, isReservedDecorTile: () => false,
  updateCounts: () => { countUpdates++; }, playSound: () => { sounds++; },
  renderCollection: () => { collectionRenders++; }, draw() {}, save: () => { saves++; },
  Date: TestDate
};
const interact = vm.runInNewContext("(" + source.slice(start, end).trim() + ")", sandbox);

interact(2, 3);
assert.deepEqual(JSON.parse(JSON.stringify(state.plots["2,3"])), { planted: false, tilled: true },
  "Çapa aracı boş kareyi ekime hazırlamalı.");

state.tool = "seed";
interact(2, 3);
assert.equal(state.plots["2,3"].planted, true, "Tohum hazırlanmış toprağa ekilmeli.");
assert.equal(state.plots["2,3"].type, 0, "Seçili tohum türü korunmalı.");
assert.equal(state.plots["2,3"].plantedAt, now, "Ekim zamanı kaydedilmeli.");
assert.equal(state.seedInventory[0], 1, "Ekimde stoktan tam bir tohum düşmeli.");

state.tool = "water";
interact(2, 3);
assert.equal(state.plots["2,3"].wateredAt, now, "Sulama zamanı kaydedilmeli.");
interact(2, 3);
assert.match(notices.at(-1), /zaten aktif/, "İkinci sulama yeni bonus vermemeli.");

state.tool = "select";
ready = false;
interact(2, 3);
assert.equal(state.plots["2,3"].planted, true, "Olgunlaşmamış çiçek hasat edilmemeli.");

ready = true;
interact(2, 3);
assert.equal(state.plots["2,3"], undefined, "Olgun çiçek hasatta kaldırılmalı.");
assert.equal(state.leaves, 4, "İlk keşif hasadı dört yaprak vermeli.");
assert.deepEqual(Array.from(state.discoveredFlowers), [0], "İlk hasat türü koleksiyona eklemeli.");
assert.equal(collectionRenders, 1, "İlk keşif koleksiyon görünümünü yenilemeli.");

state.tool = "hoe";
interact(4, 4);
state.tool = "seed";
interact(4, 4);
assert.equal(state.seedInventory[0], 0, "İkinci ekim kalan tohumu tüketmeli.");
state.tool = "select";
interact(4, 4);
assert.equal(state.leaves, 6, "Keşfedilmiş türün sonraki hasadı iki yaprak vermeli.");
assert.deepEqual(Array.from(state.discoveredFlowers), [0], "Aynı tür ikinci kez keşfedilmemeli.");

state.tool = "seed";
interact(5, 5);
assert.equal(state.plots["5,5"], undefined, "Hazırlanmamış kareye tohum ekilmemeli.");
assert.ok(notices.some(message => message.includes("Önce toprağı")), "Geçersiz ekim açıklayıcı geri bildirim vermeli.");

state.tool = "water";
interact(5, 5);
assert.ok(notices.some(message => message.includes("Önce buraya bir tohum")), "Boş kareyi sulamak açıklayıcı geri bildirim vermeli.");

assert.ok(sounds >= 5, "Başarılı etkileşimler ses geri bildirimi üretmeli.");
assert.ok(saves >= 5, "Durum değiştiren etkileşimler kaydedilmeli.");
assert.ok(countUpdates >= 2, "Tohum ve hasat sayaçları yenilemeli.");

console.log("Çapa → ekim → sulama → büyüme → hasat etkileşim testleri başarılı.");
