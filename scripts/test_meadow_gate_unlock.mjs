import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
function expression(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(start, -1, `Tanım bulunamadı: ${startMarker}`);
  assert.notEqual(end, -1, `Tanım sonu bulunamadı: ${endMarker}`);
  return source.slice(start + startMarker.length, end);
}

const HOME_GARDEN_PLOT_TILES = vm.runInNewContext(
  "("+expression("  const HOME_GARDEN_PLOT_TILES=", ";\n  const MEADOW_PLOT_TILES=")+")"
);
const MEADOW_PLOT_TILES = vm.runInNewContext(
  "(" + expression("  const MEADOW_PLOT_TILES=", ";\n  const RESERVED_DECOR_AREAS=") + ")"
);
const RESERVED_DECOR_AREAS = vm.runInNewContext(
  "(" + expression("  const RESERVED_DECOR_AREAS=", ";\n  // Artwork") + ")"
);
assert.equal(HOME_GARDEN_PLOT_TILES.length, 12, "The home garden should have twelve explicitly designated planting beds.");
assert.ok(source.includes("function isHomeGardenPlotTile(x,y){return HOME_GARDEN_PLOT_TILES.some"), "Home-bed membership must be implemented from the explicit tile list.");
assert.ok(source.includes("function isPlantablePlotTile(x,y){return isHomeGardenPlotTile(x,y)||(isMeadowPlotTile(x,y)&&isMeadowUnlocked())}"), "Planting eligibility must combine home beds and unlocked meadow beds only.");
assert.equal(MEADOW_PLOT_TILES.length, 3, "The small meadow corner should add exactly three planting beds.");
assert.deepEqual(Array.from(MEADOW_PLOT_TILES, tile => Array.from(tile)), [[6, 3], [7, 3], [8, 3]]);

const state = { discoveredFlowers: [0, 1, 2, 3, 4], plots: {}, decorations: [] };
const isMeadowUnlocked = vm.runInNewContext(
  "(" + source.slice(source.indexOf("  function isMeadowUnlocked("), source.indexOf("\n  function isHomeGardenPlotTile(")).trim() + ")",
  { state }
);
const isHomeGardenPlotTile = (x,y) => HOME_GARDEN_PLOT_TILES.some(([px,py])=>px===x&&py===y);
const isMeadowPlotTile = (x,y) => MEADOW_PLOT_TILES.some(([px,py])=>px===x&&py===y);
const isPlantablePlotTile = (x,y) => isHomeGardenPlotTile(x,y)||(isMeadowPlotTile(x,y)&&isMeadowUnlocked());
const isReservedDecorTile = vm.runInNewContext(
  "(" + source.slice(source.indexOf("  function isReservedDecorTile("), source.indexOf("\n  let selectedPlotTile=")).trim() + ")",
  { state, MEADOW_PLOT_TILES, RESERVED_DECOR_AREAS, isMeadowUnlocked, isMeadowPlotTile }
);

assert.equal(isMeadowUnlocked(), false, "Five unique species must leave the gate closed.");
for (const [x, y] of HOME_GARDEN_PLOT_TILES) {
  assert.equal(isHomeGardenPlotTile(x, y), true, "Every home bed must be explicitly recognized.");
  assert.equal(isPlantablePlotTile(x, y), true, "Home beds are always plantable.");
  assert.equal(isReservedDecorTile(x, y), false, "Planting beds must not be marked as fixed landmarks; placement rejects them via plantable-tile validation.");
}
assert.equal(isPlantablePlotTile(2, 3), false, "Unassigned map tiles must not become planting beds.");
state.discoveredFlowers = [0, 1, 2, 3, 4, 4];
assert.equal(isMeadowUnlocked(), false, "Duplicate discovery IDs must not unlock the meadow.");
for (const [x, y] of MEADOW_PLOT_TILES) {
  assert.equal(isMeadowPlotTile(x, y), true);
  assert.equal(isReservedDecorTile(x, y), true, "Locked meadow beds must reject decoration placement.");
}

state.discoveredFlowers = [0, 1, 2, 3, 4, 5];
assert.equal(isMeadowUnlocked(), true, "All six unique flower species must unlock the meadow.");
for (const [x, y] of MEADOW_PLOT_TILES) assert.equal(isPlantablePlotTile(x, y), true, "Unlocked meadow beds become plantable.");
for (const [x, y] of MEADOW_PLOT_TILES) {
  assert.equal(isReservedDecorTile(x, y), false, "Unlocked meadow beds must become usable.");
}
assert.equal(isReservedDecorTile(2, 6), true, "Existing reserved world areas must stay reserved.");

assert.ok(source.includes("open=isMeadowUnlocked()"), "The gate drawing must switch to its open state.");
assert.ok(source.includes("if(isMeadowUnlocked())for(const [x,y] of MEADOW_PLOT_TILES)"), "Three new beds must be rendered after unlock.");
assert.ok(source.includes("Çayır kapısı açıldı! Üç yeni ekim alanı seni bekliyor."), "The sixth discovery should provide clear unlock feedback.");
assert.ok(source.includes("if(isMeadowPlotTile(x,y)&&!isMeadowUnlocked()&&!state.plots[k]&&!state.decorations.some"), "Locked tiles must be blocked while preserving legacy items already placed there.");
assert.equal((source.match(/!canPlaceDecorationAt\(x,y(?:,item)?\)/g)||[]).length, 2, "Both initial placement and move destinations must use the same shared placement validator.");
assert.ok(!source.includes("meadowUnlocked:"), "Unlock state should be derived from discoveredFlowers, not duplicated in saves.");

console.log("Altı tür keşfinde çayır kapısı, üç ekim yatağı ve eski kayıt uyumluluğu başarılı.");
