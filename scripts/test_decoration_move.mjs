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
  letterOpened: false, worldDiscoveries: ["first-purr","bed-nap"]
};
const notices = [];
let saves = 0, draws = 0, sounds = 0, shopRenders = 0;
const DECORATIONS = [
  { name: "Saksı" }, { name: "Ahşap bank" },
  { name: "Bahçe feneri" }, { name: "Basamak taşı" },
  { name: "Kedi yatağı" }, { name: "Yün top" }, { name: "Su kabı" }
];
const WORLD_DISCOVERIES = [{id:"first-purr"},{id:"flower-visit"},{id:"butterfly-play"},{id:"bed-nap"},{id:"yarn-play"},{id:"water-bowl"},{id:"rain-shelter"}];
const COLLECTION_MILESTONES = [
  { id: "first-bloom", required: 1 }, { id: "colorful-garden", required: 3 }, { id: "spring-keeper", required: 6 }
];
const FLOWERS = [
  { name: "Lale" }, { name: "Papatya" }, { name: "Lavanta" },
  { name: "Gül" }, { name: "Şakayık" }, { name: "Ortanca" }
];
const isReservedDecorTile = (x, y) => x === 7 && y === 9;
const HOME_GARDEN_PLOT_TILES = [[5,10],[6,10],[7,10],[8,10],[5,11],[6,11],[7,11],[8,11],[5,12],[6,12],[7,12],[8,12]];
const MEADOW_PLOT_TILES = [[6,3],[7,3],[8,3]];
const isHomeGardenPlotTile = (x,y) => HOME_GARDEN_PLOT_TILES.some(([px,py])=>px===x&&py===y);
const isMeadowUnlocked = () => new Set(state.discoveredFlowers||[]).size>=6;
const isMeadowPlotTile = (x,y) => MEADOW_PLOT_TILES.some(([px,py])=>px===x&&py===y);
const isPlantablePlotTile = (x,y) => isHomeGardenPlotTile(x,y)||(isMeadowPlotTile(x,y)&&isMeadowUnlocked());
const RESERVED_DECOR_AREAS = [[2,5,6,9],[6,10,4,6],[10,13,2,4],[5,7,7,8],[11,13,7,9],[2,3,10,12],[4,4,11,12],[9,11,10,12],[5,9,9,9],[10,10,8,9]];
const sandbox = {
  state, DECORATIONS, FLOWERS, WORLD_DISCOVERIES, COLLECTION_MILESTONES, HOME_GARDEN_PLOT_TILES, MEADOW_PLOT_TILES, isHomeGardenPlotTile, isMeadowUnlocked, isMeadowPlotTile, isPlantablePlotTile, MAP_W: 15, MAP_H: 15,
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
const occupancyStart = source.indexOf("  function classifyWorldTile(");
const occupancyEnd = source.indexOf("\n  function updatePlotStatus(", occupancyStart);
const occupancy = vm.runInNewContext(
  "(()=>{" + source.slice(source.indexOf("  function isReservedDecorTile("),source.indexOf("  let selectedPlotTile=")) + source.slice(occupancyStart, occupancyEnd) + ";return {classifyWorldTile,canPlaceDecorationAt}})()",
  {state,MAP_W:15,MAP_H:15,key:sandbox.key,isPlantablePlotTile,isMeadowPlotTile,isMeadowUnlocked,RESERVED_DECOR_AREAS,DECORATIONS}
);
Object.assign(sandbox, occupancy);
const interact = vm.runInNewContext(
  "(" + extract("  function interact(", "  function petCat(") + ")",
  sandbox
);

interact(13, 12);
assert.deepEqual(JSON.parse(JSON.stringify(state.decorations)), [{ x: 13, y: 12, type: 0 }]);
assert.equal(state.decorInventory[0], 0, "Placing consumes exactly one item.");
assert.equal(saves, 1, "Placing is saved.");
const afterFirstPlacement = saves;
interact(13, 12);
assert.equal(state.decorations.length, 1, "A rapid second activation cannot duplicate a placed item.");
assert.equal(state.decorInventory[0], 0, "An unavailable second placement cannot consume extra inventory.");
assert.equal(saves, afterFirstPlacement, "Rejected repeated placement must not create another save.");
state.decorInventory[0] = 1;
interact(5, 10);
assert.equal(state.decorations.length, 1, "Initial placement must reject a designated planting bed.");
assert.equal(state.decorInventory[0], 1, "Rejected placement must not consume inventory.");
state.decorInventory[0] = 0;

state.tool = "move";
interact(13, 12);
assert.deepEqual(JSON.parse(JSON.stringify(state.pendingDecorationMove)), { x: 13, y: 12 });
assert.match(notices.at(-1), /boş kareye dokun/);
const original = { ...state.decorations[0] };
const savesBeforeInvalid = saves;

interact(5, 10);
assert.deepEqual(JSON.parse(JSON.stringify(state.decorations[0])), original, "A designated planting bed must not accept a moved decoration.");
assert.deepEqual(JSON.parse(JSON.stringify(state.pendingDecorationMove)), { x: 13, y: 12 }, "A planting bed must be rejected without cancelling the move.");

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
  plots: {}, leaves: 0, cat: {}, catName: "", letterOpened: false, worldDiscoveries: [],
  seedInventory: [], selectedSeed: 0, discoveredFlowers: [], claimedMilestones: [],
  decorInventory: [], decorations: []
};
const sanitizeSavePlots = raw => raw && typeof raw === "object" ? raw : {};
const sanitizeBackupCat = cat => cat;
const reconcileClaimedMilestones = vm.runInNewContext(
  "(" + extract("  function reconcileClaimedMilestones(", "\n  function awardCollectionMilestones(") + ")",
  { COLLECTION_MILESTONES }
);
const applySave = vm.runInNewContext(
  "(" + extract("  function applySave(", "  function writeSave(") + ")",
  { state: restoredState, sanitizeSavePlots, sanitizeBackupCat, FLOWERS, DECORATIONS, WORLD_DISCOVERIES, COLLECTION_MILESTONES, reconcileClaimedMilestones, MAP_W: 15, MAP_H: 15 }
);
assert.equal(applySave(snapshot), true);
assert.deepEqual(JSON.parse(JSON.stringify(restoredState.decorations)), [{ x: 8, y: 13, type: 0 }], "Moved position survives save/restore.");
assert.deepEqual(Array.from(restoredState.worldDiscoveries), ["first-purr","bed-nap"], "World discoveries survive schema v2 save/restore.");

state.tool = "select";
const beforeRemoveSave = saves;
interact(8, 13);
assert.equal(state.decorations.length, 0, "Removing a decoration must remove exactly one world item.");
assert.equal(state.decorInventory[0], 1, "Removing returns exactly one item to inventory.");
assert.equal(saves, beforeRemoveSave + 1, "Removing is persisted exactly once.");
const afterRemoveSave = saves;
interact(8, 13);
assert.equal(state.decorations.length, 0, "A repeated removal tap cannot remove a second item.");
assert.equal(state.decorInventory[0], 1, "A repeated removal tap cannot duplicate inventory.");
assert.equal(saves, afterRemoveSave, "A repeated empty-cell tap must not create another save.");
console.log("Dekorasyon yerleştirme, hızlı tekrar, taşıma, iptal, kaldırma ve kayıt/geri yükleme testleri başarılı.");
