import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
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
    source.indexOf("\n  function interact(", source.indexOf("  function recordWorldDiscovery("))
  ).trim() + ")",
  {
    state,
    WORLD_DISCOVERIES,
    notify: message => notices.push(message),
    renderCollection: () => { renders++; },
    save: () => { saves++; }
  }
);

assert.equal(WORLD_DISCOVERIES.length, 8, "Sekiz anlamlı companion keşfi tanımlı olmalı.");
for (const item of WORLD_DISCOVERIES) {
  const first = recordWorldDiscovery(item.id);
  assert.equal(first, true, item.id + " ilk kez kaydedilmeli.");
  assert.equal(state.worldDiscoveries.includes(item.id), true);
}
assert.equal(state.worldDiscoveries.length, 8, "Her keşif yalnızca bir kez listelenmeli.");
assert.equal(saves, 8, "Her yeni keşif tek bir kayıt oluşturmalı.");
assert.equal(renders, 8, "Her yeni keşif koleksiyon ekranını yenilemeli.");
assert.equal(notices.length, 8, "Her yeni keşif bir kez duyurulmalı.");

assert.equal(recordWorldDiscovery("first-purr"), false, "Tekrarlanan keşif yeni kayıt oluşturmamalı.");
assert.equal(recordWorldDiscovery("not-a-real-discovery"), false, "Bilinmeyen keşif reddedilmeli.");
assert.equal(saves, 8, "Tekrar veya bilinmeyen kimlikler yeni kayıt oluşturmamalı.");
assert.equal(renders, 8);
assert.equal(notices.length, 8);
assert.equal(state.leaves, 12, "Companion anıları ekonomi ödülü veya para üretmemeli.");

const firstPurrCall = 'recordWorldDiscovery("first-purr",false,false)';
assert.ok(source.includes(firstPurrCall), "İlk sevgi etkileşimi pet akışına bağlanmalı; mevcut pet kaydı ikinci kez yazılmamalı.");
for (const id of ["flower-visit", "butterfly-play", "bed-nap", "yarn-play", "water-bowl", "rain-shelter", "lantern-rest"]) {
  assert.ok(source.includes('recordWorldDiscovery("' + id + '")'), id + " gerçek companion etkileşimine bağlanmalı.");
}
assert.ok(html.includes('id="world-discovery-list"'), "Bahçe anıları koleksiyon ekranında görünmeli.");


const saveSnapshotStart = source.indexOf("  function saveSnapshot(");
const saveSnapshotEnd = source.indexOf("\n  function sanitizeSavePlots(", saveSnapshotStart);
assert.notEqual(saveSnapshotStart, -1, "Kayıt anlık görüntüsü işlevi bulunamadı.");
assert.notEqual(saveSnapshotEnd, -1, "Kayıt anlık görüntüsü sonu bulunamadı.");
const persistentState = {
  plots: { "6,10": { planted: true, type: 0, plantedAt: 1000, wateredAt: null } },
  leaves: 12,
  cat: { x: 7.3, y: 7.2, pets: 1 },
  catName: "Garden QA",
  letterOpened: false,
  seedInventory: [2, 2, 1, 0, 0, 0],
  selectedSeed: 0,
  discoveredFlowers: [0, 2],
  claimedMilestones: ["first-bloom"],
  decorInventory: [1, 0, 0, 0, 0, 0, 0],
  decorations: [],
  worldDiscoveries: ["first-purr", "flower-visit", "first-purr", "unknown-id"]
};
const saveSnapshot = vm.runInNewContext(
  "(" + source.slice(saveSnapshotStart, saveSnapshotEnd).trim() + ")",
  { state: persistentState, Date: { now: () => 123456 } }
);
const snapshot = saveSnapshot();
assert.equal(snapshot.schemaVersion, 2);
assert.deepEqual(Array.from(snapshot.worldDiscoveries), persistentState.worldDiscoveries,
  "Save snapshot must include the current world-discovery list without mutating live state.");

const applyStart = source.indexOf("  function applySave(");
const applyEnd = source.indexOf("\n  function writeSave(", applyStart);
const WORLD_DISCOVERIES_IDS = WORLD_DISCOVERIES.map(item => item.id);
const FLOWERS = Array.from({ length: 6 }, () => ({}));
const DECORATIONS = Array.from({ length: 7 }, () => ({}));
const COLLECTION_MILESTONES = [
  { id: "first-bloom", required: 1 },
  { id: "colorful-garden", required: 3 },
  { id: "spring-keeper", required: 6 }
];
const reconcileClaimedMilestones = vm.runInNewContext(
  "(" + source.slice(source.indexOf("  function reconcileClaimedMilestones("), source.indexOf("\n  function awardCollectionMilestones(")).trim() + ")",
  { COLLECTION_MILESTONES }
);
const sanitizeSavePlots = vm.runInNewContext(
  "(" + source.slice(source.indexOf("  function sanitizeSavePlots("), source.indexOf("\n  function isValidSaveSnapshot(")).trim() + ")",
  { MAP_W: 15, MAP_H: 15, FLOWERS }
);
const sanitizeBackupCat = cat => ({ ...cat });
const restoredState = {
  plots: {}, leaves: 0, cat: {}, catName: "", letterOpened: false,
  seedInventory: [2, 2, 1, 0, 0, 0], selectedSeed: 0,
  discoveredFlowers: [], claimedMilestones: [], decorInventory: [1, 0, 0, 0, 0, 0, 0],
  decorations: [], worldDiscoveries: []
};
const applySave = vm.runInNewContext(
  "(" + source.slice(applyStart, applyEnd).trim() + ")",
  {
    state: restoredState, FLOWERS, DECORATIONS, WORLD_DISCOVERIES,
    COLLECTION_MILESTONES, MAP_W: 15, MAP_H: 15,
    sanitizeSavePlots, sanitizeBackupCat, reconcileClaimedMilestones
  }
);
assert.equal(applySave(snapshot), true, "Current save snapshot must restore.");
assert.deepEqual(Array.from(restoredState.worldDiscoveries), ["first-purr", "flower-visit"],
  "Loading must deduplicate known discoveries and discard unknown IDs.");
assert.equal(restoredState.leaves, 12, "Restoring memories must not alter Yaprak.");
assert.equal(applySave({ schemaVersion: 1, plots: {}, leaves: 0 }), true,
  "Legacy v1 saves without world discoveries remain compatible.");
assert.deepEqual(Array.from(restoredState.worldDiscoveries), [],
  "A legacy save without world discoveries starts with an empty memory collection.");

const validateStart = source.indexOf("  function validateBackup(");
const validateEnd = source.indexOf("\n  async function exportBackup(", validateStart);
const validateBackup = vm.runInNewContext(
  "(" + source.slice(validateStart, validateEnd).trim() + ")",
  { MAP_W: 15, MAP_H: 15, FLOWERS, DECORATIONS, WORLD_DISCOVERIES, reconcileClaimedMilestones, sanitizeBackupCat }
);
const backup = validateBackup({
  ...snapshot,
  cat: { x: 7.3, y: 7.2 },
  worldDiscoveries: ["first-purr", "butterfly-play", "first-purr", "unknown-id"]
});
assert.deepEqual(Array.from(backup.worldDiscoveries), ["first-purr", "butterfly-play"],
  "JSON backup validation must preserve unique known memories only.");
assert.throws(
  () => validateBackup({ ...snapshot, cat: { x: 7, y: 7 }, worldDiscoveries: "corrupt" }),
  /Dünya keşif kaydı geçersiz/,
  "Malformed discovery collection must reject the entire backup rather than partially import it."
);
assert.equal(backup.leaves, 12, "World-discovery import must not grant currency.");

console.log("Kedi anıları, tek seferlik keşifler, koleksiyon gösterimi ve kayıt davranışı başarılı.");
