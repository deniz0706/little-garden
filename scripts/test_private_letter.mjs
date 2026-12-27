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

const personalText=crypto.randomUUID();
const stateForSnapshot = {
  plots: {}, leaves: 0, cat: { x: 7, y: 7 }, catName: "Pofuduk",
  letterOpened: true, seedInventory: [2, 2, 1, 0, 0, 0], selectedSeed: 0,
  discoveredFlowers: [], claimedMilestones: [], decorInventory: [1, 0, 0, 0, 0, 0], decorations: []
};
const saveSnapshot = vm.runInNewContext(
  "(" + extract("  function saveSnapshot(", "\n  function sanitizeSavePlots(") + ")",
  { state: stateForSnapshot, Date: { now: () => 1000 } }
);
const snapshot = saveSnapshot();
assert.equal(Object.hasOwn(snapshot, "privateLetter"), false, "Private letter text must not enter the regular game save.");
assert.equal(Object.hasOwn(snapshot, "letterText"), false);

const FLOWERS = Array.from({ length: 6 }, () => ({}));
const DECORATIONS = Array.from({ length: 7 }, () => ({}));
const COLLECTION_MILESTONES = [{ id: "first-bloom", required: 1 }, { id: "colorful-garden", required: 3 }, { id: "spring-keeper", required: 6 }];
const reconcileClaimedMilestones = vm.runInNewContext(
  "(" + extract("  function reconcileClaimedMilestones(", "\n  function awardCollectionMilestones(") + ")",
  { COLLECTION_MILESTONES }
);
const validateBackup = vm.runInNewContext(
  "(" + extract("  function validateBackup(", "\n  async function exportBackup(") + ")",
  { FLOWERS, DECORATIONS, COLLECTION_MILESTONES, reconcileClaimedMilestones, MAP_W: 15, MAP_H: 15, sanitizeBackupCat: cat => cat }
);
const backup = validateBackup({
  schemaVersion: 1, plots: {}, leaves: 0, seedInventory: [2, 2, 1, 0, 0, 0],
  selectedSeed: 0, cat: { x: 7, y: 7 }, privateLetter: personalText
});
assert.equal(Object.hasOwn(backup, "privateLetter"), false, "JSON backup must exclude personal letter content.");

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
assert.doesNotMatch(html,/letter-edit|note-editor|note-save|letter-reset/);
assert.doesNotMatch(source,/little-garden-private-|readPrivateLetter|savePrivateLetter/);
assert.ok(!JSON.stringify(backup).includes(personalText));
assert.ok(!JSON.stringify(snapshot).includes(personalText));
