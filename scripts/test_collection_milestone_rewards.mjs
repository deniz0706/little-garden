import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
function extract(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(start, -1, `Kod bulunamadı: ${startMarker}`);
  assert.notEqual(end, -1, `Kod sonu bulunamadı: ${endMarker}`);
  return source.slice(start, end).trim();
}

const milestoneStart = source.indexOf("  const COLLECTION_MILESTONES=");
const milestoneEnd = source.indexOf(";\n  const WORLD_DISCOVERIES=", milestoneStart);
assert.notEqual(milestoneStart, -1, "Koleksiyon ödül tanımları bulunamadı.");
assert.notEqual(milestoneEnd, -1, "Koleksiyon ödül tanımlarının sonu bulunamadı.");
const COLLECTION_MILESTONES = vm.runInNewContext(
  "(" + source.slice(milestoneStart + "  const COLLECTION_MILESTONES=".length, milestoneEnd) + ")"
);
assert.deepEqual(
  Array.from(COLLECTION_MILESTONES, item => [item.required, item.reward]),
  [[1, 2], [3, 8], [6, 16]],
  "Milestone thresholds and rewards must remain explicit and balanced."
);

const state = { discoveredFlowers: [0], claimedMilestones: [], leaves: 4 };
const awardCollectionMilestones = vm.runInNewContext(
  "(" + extract("  function awardCollectionMilestones(", "\n  function renderCollection(") + ")",
  { state, COLLECTION_MILESTONES }
);
let awarded = awardCollectionMilestones();
assert.deepEqual(Array.from(awarded, item => item.id), ["first-bloom"]);
assert.equal(state.leaves, 6, "First unique discovery grants +2 leaves on top of harvest reward.");
assert.deepEqual(Array.from(state.claimedMilestones), ["first-bloom"]);
assert.deepEqual(Array.from(awardCollectionMilestones()), [], "Calling the reward function twice must not pay twice.");
assert.equal(state.leaves, 6);

state.discoveredFlowers = [0, 2, 1];
awarded = awardCollectionMilestones();
assert.deepEqual(Array.from(awarded, item => item.id), ["colorful-garden"]);
assert.equal(state.leaves, 14, "Third unique species grants +8 leaves.");
state.discoveredFlowers = [0, 0, 2, 1, 2];
assert.deepEqual(Array.from(awardCollectionMilestones()), [], "Duplicate flower IDs must not unlock another milestone.");
assert.equal(state.leaves, 14);
state.discoveredFlowers = [0, 1, 2, 3, 4, 5];
awarded = awardCollectionMilestones();
assert.deepEqual(Array.from(awarded, item => item.id), ["spring-keeper"]);
assert.equal(state.leaves, 30, "Sixth unique species grants +16 leaves.");
assert.deepEqual(Array.from(state.claimedMilestones), ["first-bloom", "colorful-garden", "spring-keeper"]);

const reconcileClaimedMilestones = vm.runInNewContext(
  "(" + extract("  function reconcileClaimedMilestones(", "\n  function awardCollectionMilestones(") + ")",
  { COLLECTION_MILESTONES }
);
const FLOWERS = Array.from({ length: 6 }, () => ({}));
const DECORATIONS = Array.from({ length: 7 }, () => ({}));
const WORLD_DISCOVERIES = [{id:"first-purr"},{id:"flower-visit"},{id:"butterfly-play"},{id:"bed-nap"},{id:"yarn-play"},{id:"water-bowl"},{id:"rain-shelter"}];
const sanitizeBackupCat = cat => ({ ...cat });
const validateBackup = vm.runInNewContext(
  "(" + extract("  function validateBackup(", "\n  async function exportBackup(") + ")",
  { FLOWERS, DECORATIONS, WORLD_DISCOVERIES, COLLECTION_MILESTONES, reconcileClaimedMilestones, MAP_W: 15, MAP_H: 15, sanitizeBackupCat }
);
const legacyBackup = {
  schemaVersion: 1,
  plots: {},
  leaves: 9,
  seedInventory: [2, 2, 1, 0, 0, 0],
  selectedSeed: 0,
  discoveredFlowers: [0, 2],
  decorInventory: [1, 0, 0, 0],
  decorations: [],
  cat: { x: 7, y: 7 }
};
const migrated = validateBackup(legacyBackup);
assert.deepEqual(Array.from(migrated.claimedMilestones), ["first-bloom"], "Legacy backup should mark already-reached rewards as claimed.");
assert.deepEqual(Array.from(migrated.decorInventory), [1, 0, 0, 0, 0, 0, 0], "Legacy decoration inventory should remain compatible.");
assert.equal(migrated.leaves, 9, "Legacy import must not receive retroactive rewards.");

const currentBackup = validateBackup({
  ...legacyBackup,
  claimedMilestones: ["first-bloom", "unknown-milestone"]
});
assert.deepEqual(Array.from(currentBackup.claimedMilestones), ["first-bloom"], "Unknown reward IDs must be discarded.");
const strippedClaimsBackup = validateBackup({
  ...legacyBackup,
  claimedMilestones: [],
  discoveredFlowers: [0]
});
assert.deepEqual(Array.from(strippedClaimsBackup.claimedMilestones), ["first-bloom"],
  "An explicit empty claim list must not let an already-earned reward be claimed again.");
const forgedClaimsBackup = validateBackup({
  ...legacyBackup,
  claimedMilestones: ["spring-keeper"],
  discoveredFlowers: [0]
});
assert.deepEqual(Array.from(forgedClaimsBackup.claimedMilestones), ["first-bloom"],
  "A save cannot pre-claim an unearned milestone to block its future reward.");
assert.throws(
  () => validateBackup({ ...legacyBackup, claimedMilestones: "corrupt" }),
  /Koleksiyon ödül kaydı geçersiz/,
  "Malformed milestone claim data must reject the backup."
);

const isValidSaveSnapshot = vm.runInNewContext(
  "(" + extract("  function isValidSaveSnapshot(", "\n  function chooseNewestSave(") + ")"
);
assert.equal(isValidSaveSnapshot({ schemaVersion: 1, plots: {}, claimedMilestones: [] }), true);
assert.equal(isValidSaveSnapshot({ schemaVersion: 2, plots: {}, worldDiscoveries: ["first-purr"] }), true, "Current schema v2 saves must be accepted.");
assert.equal(isValidSaveSnapshot({ schemaVersion: 2, plots: {}, worldDiscoveries: "bad" }), false, "Malformed world discovery data must be rejected.");
assert.equal(isValidSaveSnapshot({ schemaVersion: 1, plots: {}, claimedMilestones: "bad" }), false);

console.log("Koleksiyon ödülleri, tek seferlik ödeme, duplicate koruması ve eski yedek uyumluluğu başarılı.");

const currentV2Backup = validateBackup({ ...legacyBackup, schemaVersion: 2, worldDiscoveries: ["first-purr", "unknown", "first-purr"] });
assert.equal(currentV2Backup.schemaVersion, 2, "Current backups should normalize to schema v2.");
assert.deepEqual(Array.from(currentV2Backup.worldDiscoveries), ["first-purr"], "Known world discoveries should survive backup restore, with duplicates and unknown IDs removed.");
assert.deepEqual(Array.from(validateBackup(legacyBackup).worldDiscoveries), [], "Legacy v1 backups should migrate without invented discoveries.");
