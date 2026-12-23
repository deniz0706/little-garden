import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const extract = (startToken, endToken) => {
  const start = source.indexOf(startToken);
  const end = source.indexOf(endToken, start);
  assert.notEqual(start, -1, "Missing source section: " + startToken);
  assert.notEqual(end, -1, "Missing source boundary: " + endToken);
  return source.slice(start, end).trim();
};

const state = {
  tool: "decor", plots: {}, leaves: 17,
  decorInventory: [1, 0, 0, 0, 0, 0, 0], selectedDecor: 0,
  decorations: [], pendingDecorationMove: null,
  seedInventory: [2, 2, 1, 0, 0, 0], selectedSeed: 0,
  discoveredFlowers: [], claimedMilestones: [], cat: { x: 7, y: 7 }, catName: "Minik",
  letterOpened: false
};
const notices = [];
let saves = 0, draws = 0, sounds = 0, shopRenders = 0;
const DECORATIONS = [
  { name: "Saksı" }, { name: "Ahşap bank" },
  { name: "Bahçe feneri" }, { name: "Basamak taşı" },
  { name: "Kedi yatağı" }, { name: "Yün top" }, { name: "Su kabı" }
];
const COLLECTION_MILESTONES = [
  { id: "first-bloom", required: 1 }, { id: "colorful-garden", required: 3 }, { id: "spring-keeper", required: 6 }
];
const FLOWERS = [
  { name: "Lale" }, { name: "Papatya" }, { name: "Lavanta" },
  { name: "Gül" }, { name: "Şakayık" }, { name: "Ortanca" }
];
const isReservedDecorTile = (x, y) => x === 7 && y === 9;
const HOME_GARDEN_PLOT_TILES=vm.runInNewContext("("+source.slice(source.indexOf("  const HOME_GARDEN_PLOT_TILES=")+ "  const HOME_GARDEN_PLOT_TILES=".length,source.indexOf(";\\n  const MEADOW_PLOT_TILES="))+")");
const isHomeGardenPlotTile=vm.runInNewContext("("+source.slice(source.indexOf("  function isHomeGardenPlotTile("),source.indexOf("\\n  function isMeadowPlotTile(")).trim()+")",{HOME_GARDEN_PLOT_TILES});
const isMeadowUnlocked=vm.runInNewContext("("+source.slice(source.indexOf("  function isMeadowUnlocked("),source.indexOf("\\n  function isMeadowPlotTile(")).trim()+")",{state});
const isMeadowPlotTile=vm.runInNewContext("("+source.slice(source.indexOf("  function isMeadowPlotTile("),source.indexOf("\\n  function isReservedDecorTile(")).trim()+")",{MEADOW_PLOT_TILES});
const isPlantablePlotTile=vm.runInNewContext("("+source.slice(source.indexOf("  function isPlantablePlotTile("),source.indexOf("\\n  function isReservedDecorTile(")).trim()+")",{isHomeGardenPlotTile,isMeadowPlotTile,isMeadowUnlocked});
const MEADOW_PLOT_TILES=vm.runInNewContext("("+source.slice(source.indexOf("  const MEADOW_PLOT_TILES=")+ "  const MEADOW_PLOT_TILES=".length,source.indexOf(";\n  const RESERVED_DECOR_AREAS="))+")");
const isMeadowUnlocked=vm.runInNewContext("("+source.slice(source.indexOf("  function isMeadowUnlocked("),source.indexOf("\n  function isMeadowPlotTile(")).trim()+")",{state});
const isMeadowPlotTile=vm.runInNewContext("("+source.slice(source.indexOf("  function isMeadowPlotTile("),source.indexOf("\n  function isReservedDecorTile(")).trim()+")",{MEADOW_PLOT_TILES});
const sandbox = {
  state, DECORATIONS, FLOWERS, COLLECTION_MILESTONES, HOME_GARDEN_PLOT_TILES, MEADOW_PLOT_TILES, isHomeGardenPlotTile, isMeadowUnlocked, isMeadowPlotTile, isPlantablePlotTile, MAP_W: 15, MAP_H: 15,
  key: (x, y) => String(x) + "," + String(y),
  isReservedDecorTile,
  notify: message => notices.push(message),
  playSound: () => { sounds++; },
  renderDecorShop: () => { shopRenders++; },
  openDecorShop() {}, openSeedShop() {}, renderSeedShop() {},
  updateCounts() {}, renderCollection() {}, getGrowth: () => ({ ready: false }),
  waterPlant() { return false; }, draw: () => { draws++; }, save: () => { saves++; },
  Date
};
const interact = vm.runInNewContext(
  "(" + extract("  function interact(", "  function petCat(") + ")",
  sandbox
);

interact(13, 12);
assert.deepEqual(JSON.parse(JSON.stringify(state.decorations)), [{ x: 8, y: 12, type: 0 }]);
assert.equal(state.decorInventory[0], 0, "Placing consumes exactly one item.");
assert.equal(saves, 1, "Placing is saved.");

state.tool = "move";
interact(13, 12);
assert.deepEqual(JSON.parse(JSON.stringify(state.pendingDecorationMove)), { x: 13, y: 12 });
interact(5, 10);
assert.deepEqual(JSON.parse(JSON.stringify(state.decorations[0])), original, "A designated planting bed must not accept a moved decoration.");
assert.deepEqual(JSON.parse(JSON.stringify(state.pendingDecorationMove)), { x: 13, y: 12 }, "A planting bed must be rejected without cancelling the move.");
assert.match(notices.at(-1), /boş kareye dokun/);

const original = { ...state.decorations[0] };
const savesBeforeInvalid = saves;
interact(7, 9);
assert.deepEqual(JSON.parse(JSON.stringify(state.decorations[0])), original, "Reserved destination must not move the item.");
assert.deepEqual(JSON.parse(JSON.stringify(state.pendingDecorationMove)), { x: 13, y: 12 }, "Invalid destination keeps the selection.");

state.decorations.push({ x: 9, y: 12, type: 1 });
interact(9, 12);
assert.deepEqual(JSON.parse(JSON.stringify(state.decorations[0])), original, "Occupied decoration tile must be rejected.");
state.decorations.pop();

state.plots["10,12"] = { planted: true, type: 0, plantedAt: 1 };
interact(10, 12);
assert.deepEqual(JSON.parse(JSON.stringify(state.decorations[0])), original, "Planted tile must be rejected.");
delete state.plots["10,12"];

interact(8, 13);
assert.deepEqual(JSON.parse(JSON.stringify(state.decorations[0])), { x: 8, y: 13, type: 0 });
assert.equal(state.pendingDecorationMove, null);
assert.equal(state.decorInventory[0], 0, "Moving must not change inventory.");
assert.equal(state.leaves, 17, "Moving must not change currency.");
assert.equal(saves, savesBeforeInvalid + 1, "A successful move is saved exactly once.");
assert.ok(sounds >= 2 && draws >= 3 && shopRenders === 1, "Placement and movement provide feedback.");

state.tool = "move";
interact(8, 13);
interact(8, 13);
assert.equal(state.pendingDecorationMove, null, "Tapping the selected decoration again cancels movement.");
assert.deepEqual(JSON.parse(JSON.stringify(state.decorations[0])), { x: 8, y: 13, type: 0 });

const saveSnapshot = vm.runInNewContext(
  "(" + extract("  function saveSnapshot(", "  function sanitizeSavePlots(") + ")",
  { state, Date }
);
const snapshot = saveSnapshot();
const restoredState = {
  plots: {}, leaves: 0, cat: {}, catName: "", letterOpened: false,
  seedInventory: [], selectedSeed: 0, discoveredFlowers: [], claimedMilestones: [],
  decorInventory: [], decorations: []
};
const sanitizeSavePlots = raw => raw && typeof raw === "object" ? raw : {};
const sanitizeBackupCat = cat => cat;
const applySave = vm.runInNewContext(
  "(" + extract("  function applySave(", "  function writeSave(") + ")",
  { state: restoredState, sanitizeSavePlots, sanitizeBackupCat, FLOWERS, DECORATIONS, COLLECTION_MILESTONES, MAP_W: 15, MAP_H: 15 }
);
assert.equal(applySave(snapshot), true);
assert.deepEqual(JSON.parse(JSON.stringify(restoredState.decorations)), [{ x: 8, y: 13, type: 0 }], "Moved position survives save/restore.");
console.log("Dekorasyon taşıma, iptal, geçersiz hedef ve kayıt/geri yükleme testleri başarılı.");
