import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  const WORLD_DISCOVERIES=");
const end = source.indexOf(";\n  const HOME_GARDEN_PLOT_TILES=", start);
assert.notEqual(start, -1, "Dünya keşif kayıtları bulunamadı.");
assert.notEqual(end, -1, "Dünya keşif kayıtlarının sonu bulunamadı.");
const WORLD_DISCOVERIES = vm.runInNewContext(
  "(" + source.slice(start + "  const WORLD_DISCOVERIES=".length, end) + ")"
);

const state = { worldDiscoveries: [], leaves: 12 };
let saves = 0, renders = 0;
const notices = [];
const recordWorldDiscovery = vm.runInNewContext(
  "(" + source.slice(
    source.indexOf("  function recordWorldDiscovery("),
    source.indexOf("\n  function renderCollection()", source.indexOf("  function recordWorldDiscovery("))
  ).trim() + ")",
  {
    state,
    WORLD_DISCOVERIES,
    notify: message => notices.push(message),
    renderCollection: () => { renders++; },
    save: () => { saves++; }
  }
);

assert.equal(WORLD_DISCOVERIES.length, 7, "Yedi anlamlı companion keşfi tanımlı olmalı.");
for (const item of WORLD_DISCOVERIES) {
  const first = recordWorldDiscovery(item.id);
  assert.equal(first, true, item.id + " ilk kez kaydedilmeli.");
  assert.equal(state.worldDiscoveries.includes(item.id), true);
}
assert.equal(state.worldDiscoveries.length, 7, "Her keşif yalnızca bir kez listelenmeli.");
assert.equal(saves, 7, "Her yeni keşif tek bir kayıt oluşturmalı.");
assert.equal(renders, 7, "Her yeni keşif koleksiyon ekranını yenilemeli.");
assert.equal(notices.length, 7, "Her yeni keşif bir kez duyurulmalı.");

assert.equal(recordWorldDiscovery("first-purr"), false, "Tekrarlanan keşif yeni kayıt oluşturmamalı.");
assert.equal(recordWorldDiscovery("not-a-real-discovery"), false, "Bilinmeyen keşif reddedilmeli.");
assert.equal(saves, 7, "Tekrar veya bilinmeyen kimlikler yeni kayıt oluşturmamalı.");
assert.equal(renders, 7);
assert.equal(notices.length, 7);
assert.equal(state.leaves, 12, "Companion anıları ekonomi ödülü veya para üretmemeli.");

const firstPurrCall = 'recordWorldDiscovery("first-purr",false,false)';
assert.ok(source.includes(firstPurrCall), "İlk sevgi etkileşimi pet akışına bağlanmalı; mevcut pet kaydı ikinci kez yazılmamalı.");
for (const id of ["flower-visit", "butterfly-play", "bed-nap", "yarn-play", "water-bowl", "rain-shelter"]) {
  assert.ok(source.includes('recordWorldDiscovery("' + id + '")'), id + " gerçek companion etkileşimine bağlanmalı.");
}
assert.ok(source.includes('id="world-discovery-list"'), "Bahçe anıları koleksiyon ekranında görünmeli.");

console.log("Kedi anıları, tek seferlik keşifler, koleksiyon gösterimi ve kayıt davranışı başarılı.");
