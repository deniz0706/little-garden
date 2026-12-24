import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  function getCollectionMilestoneProgress(");
const end = source.indexOf("\n  function reconcileClaimedMilestones(", start);
assert.notEqual(start, -1, "Koleksiyon kilometre taşı fonksiyonu bulunamadı.");
assert.notEqual(end, -1, "Koleksiyon kilometre taşı fonksiyonunun sonu bulunamadı.");

const state = { discoveredFlowers: [] };
const COLLECTION_MILESTONES = [
  { id: "first-bloom", title: "İlk keşif", description: "Bir çiçek türünü keşfet.", required: 1, reward: 2 },
  { id: "colorful-garden", title: "Renkli bahçe", description: "Üç farklı çiçek türü keşfet.", required: 3, reward: 8 },
  { id: "spring-keeper", title: "Bahar koleksiyoncusu", description: "Altı türün tamamını keşfet.", required: 6, reward: 16 }
];
const getProgress = vm.runInNewContext(
  "(" + source.slice(start, end).trim() + ")",
  { state, COLLECTION_MILESTONES }
);
const check = (ids, expectedProgress, expectedUnlocked) => {
  state.discoveredFlowers = ids;
  const result = getProgress();
  assert.deepEqual(result.map(item => item.progress), expectedProgress);
  assert.deepEqual(result.map(item => item.unlocked), expectedUnlocked);
};

check([], [0, 0, 0], [false, false, false]);
check([0], [1, 1, 1], [true, false, false]);
check([0, 1], [1, 2, 2], [true, false, false]);
check([0, 1, 2], [1, 3, 3], [true, true, false]);
check([0, 1, 2, 3, 4], [1, 3, 5], [true, true, false]);
check([0, 1, 2, 3, 4, 5], [1, 3, 6], [true, true, true]);
check([0, 0, 1, 1, 2], [1, 3, 3], [true, true, false]);

console.log("Çiçek koleksiyonu kilometre taşları ve yinelenen keşif koruması başarılı.");
