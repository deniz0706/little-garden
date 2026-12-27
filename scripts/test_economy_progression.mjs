import { gardenPosition } from "./garden_position.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { readFile as readBackup } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../app.js", import.meta.url), "utf8");
const GardenEconomy=vm.runInNewContext(await readFile("garden-economy.js","utf8")+"\nGardenEconomy");
function extract(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(start, -1, `Missing source marker: ${startMarker}`);
  assert.notEqual(end, -1, `Missing source end marker: ${endMarker}`);
  return source.slice(start, end).trim();
}
const flowersStart = source.indexOf("  const FLOWERS=");
const flowersEnd = source.indexOf(";\n  const COLLECTION_MILESTONES=", flowersStart);
assert.notEqual(flowersStart, -1);
assert.notEqual(flowersEnd, -1);
const FLOWERS = vm.runInNewContext("(" + source.slice(flowersStart + "  const FLOWERS=".length, flowersEnd) + ")");
const milestonesStart = source.indexOf("  const COLLECTION_MILESTONES=");
const milestonesEnd = source.indexOf(";\n  const WORLD_DISCOVERIES=", milestonesStart);
assert.notEqual(milestonesStart, -1);
assert.notEqual(milestonesEnd, -1);
const COLLECTION_MILESTONES = vm.runInNewContext("(" + source.slice(milestonesStart + "  const COLLECTION_MILESTONES=".length, milestonesEnd) + ")");
const initialSeedsMatch = source.match(/seedInventory:\[([^\]]+)\]/);
assert.ok(initialSeedsMatch, "Fresh-save starter seed inventory must be explicit.");
const starterSeeds = initialSeedsMatch[1].split(",").map(Number);
assert.deepEqual(starterSeeds, [2, 2, 1, 0, 0, 0]);
assert.equal(FLOWERS.length, 6);
assert.deepEqual(Array.from(FLOWERS, flower => flower.cost), [2, 3, 4, 5, 7, 8]);
assert.deepEqual(Array.from(COLLECTION_MILESTONES, item => [item.required, item.reward]), [[1, 2], [3, 8], [6, 16]]);

const simulation = { leaves: 0, seedInventory: [...starterSeeds], discoveredFlowers: [], claimedMilestones: [] };
const awardCollectionMilestones = vm.runInNewContext(
  "(" + extract("  function awardCollectionMilestones(", "\n  function renderCollection(") + ")",
  { state: simulation, COLLECTION_MILESTONES }
);
const isMeadowUnlocked = vm.runInNewContext(
  "(" + extract("  function isMeadowUnlocked(", "\n  function isHomeGardenPlotTile(") + ")",
  { state: simulation }
);
for (const type of [0, 1, 2]) {
  assert.ok(simulation.seedInventory[type] > 0);
  simulation.seedInventory[type]--;
  simulation.discoveredFlowers.push(type);
  simulation.leaves += GardenEconomy.income(FLOWERS[type]);
  awardCollectionMilestones();
}
assert.equal(simulation.leaves, 25, "The first three starter flowers should fund all remaining flower species.");
for (const type of [3, 4, 5]) {
  const cost = FLOWERS[type].cost;
  assert.ok(simulation.leaves >= cost, FLOWERS[type].name + " must be affordable without repeat-harvest grinding.");
  simulation.leaves -= cost;
  simulation.seedInventory[type]++;
  simulation.seedInventory[type]--;
  simulation.discoveredFlowers.push(type);
  simulation.leaves += GardenEconomy.income(FLOWERS[type]);
  awardCollectionMilestones();
}
assert.equal(simulation.leaves, 49, "All six unique discoveries should leave a positive, understandable balance.");
assert.equal(isMeadowUnlocked(), true, "Six unique flower discoveries must unlock the meadow.");
assert.deepEqual(Array.from(simulation.claimedMilestones), ["first-bloom", "colorful-garden", "spring-keeper"]);
assert.deepEqual(simulation.seedInventory, [1, 1, 0, 0, 0, 0], "The fresh-save route should retain two starter seeds for continued play.");
assert.deepEqual(Array.from(awardCollectionMilestones()), [], "Re-evaluating milestones must never pay twice.");
assert.equal(simulation.leaves, 49);

const economyState = { leaves: 4, seedInventory: [0, 0, 0, 0, 0, 0], plots: {} };
const canBuyDecoration = vm.runInNewContext(
  "(" + extract("  function canBuyDecoration(", "\n  function renderDecorShop(") + ")",
  { state: economyState, FLOWERS, GardenEconomy }
);
assert.equal(canBuyDecoration(3), false, "Decoration purchase must preserve enough Yaprak to buy a seed when the garden is empty.");
economyState.leaves = 4;
economyState.seedInventory[0] = 1;
assert.equal(canBuyDecoration(4), true, "An existing seed is a valid path to future harvest income.");
economyState.seedInventory.fill(0);
economyState.plots["6,10"] = { planted: true, type: 0, plantedAt: Date.now() };
assert.equal(canBuyDecoration(4), true, "A growing flower is a valid path to future harvest income.");
economyState.plots = {};
economyState.leaves = 34;
assert.equal(canBuyDecoration(33), false, "A player with no seeds or growing flowers must not spend down to an unbuyable balance.");

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
  serviceWorkers: "block",
  acceptDownloads: true
});
let freshContext = null;
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", error => pageErrors.push(error.message));

async function waitForToast(text) {
  await page.waitForFunction(
    expected => document.querySelector("#toast")?.textContent.includes(expected),
    text,
    { timeout: 5000 }
  );
}
async function panGardenUp() {
  const canvas = page.locator("#garden");
  const box = await canvas.boundingBox();
  assert.ok(box, "Garden canvas must be visible before camera pan.");
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height * 0.72;
  const deltaY = -Math.min(170, box.height * 0.35);
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX, startY + deltaY, { steps: 6 });
  await page.mouse.up();
}
async function tapTile(x, y) {
  const canvas = page.locator("#garden");
  const box = await canvas.boundingBox();
  assert.ok(box, "Garden canvas must be visible.");
  const position = await gardenPosition(canvas, x, y);
  assert.ok(position.x > 0 && position.x < box.width, `Tile ${x},${y} must be inside the canvas.`);
  assert.ok(position.y > 0 && position.y < box.height, `Tile ${x},${y} must be inside the canvas.`);
  await canvas.tap({ position });
}
async function chooseSeed(type, buy) {
  await page.locator("#shop-open").tap();
  let row = page.locator("#seed-list .seed-row").filter({ hasText: FLOWERS[type].name });
  if (buy) {
    const before = await page.locator("#leaf-count").textContent();
    await row.locator("button").nth(1).tap();
    await page.waitForFunction(previous => document.querySelector("#leaf-count")?.textContent !== previous, before);
    row = page.locator("#seed-list .seed-row").filter({ hasText: FLOWERS[type].name });
  }
  await row.locator("button").nth(0).tap();
}
async function setPlantReady(x, y, hours) {
  await page.evaluate(async ({ x, y, hours }) => {
    const key = "little-garden-save-v1";
    const snapshot = JSON.parse(localStorage.getItem(key));
    const plotKey = x + "," + y;
    if (!snapshot?.plots?.[plotKey]?.planted) throw new Error("Expected planted crop is missing: " + plotKey);
    snapshot.savedAt = Date.now() + 5000;
    snapshot.plots[plotKey].plantedAt = Date.now() - (hours + 1) * 60 * 60 * 1000;
    snapshot.plots[plotKey].wateredAt = null;
    localStorage.setItem(key, JSON.stringify(snapshot));
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("little-garden");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction("state", "readwrite");
      tx.objectStore("state").put(snapshot, "current");
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  }, { x, y, hours });
}
async function readSave(targetPage) {
  return targetPage.evaluate(() => JSON.parse(localStorage.getItem("little-garden-save-v1")));
}

try {
  await page.addInitScript(() => {
    const key = "little-garden-save-v1";
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({
        schemaVersion: 1, savedAt: Date.now(), plots: {}, leaves: 0,
        cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
        catName: "Economy QA", letterOpened: false,
        seedInventory: [2, 2, 1, 0, 0, 0], selectedSeed: 0,
        discoveredFlowers: [], claimedMilestones: [],
        decorInventory: [1, 0, 0, 0, 0, 0, 0], decorations: []
      }));
    }
  });
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForSelector("#garden");
  await panGardenUp();

  const beds = [[6,10],[7,10],[8,10],[7,11],[8,11],[8,12]];
  for (let type = 0; type < FLOWERS.length; type++) {
    const [x, y] = beds[type];
    await page.locator('.tool[data-tool="hoe"]').tap();
    await tapTile(x, y);
    await waitForToast("Toprak hazırlandı");

    await chooseSeed(type, type >= 3);
    await tapTile(x, y);
    await waitForToast("ektin");
    await page.waitForFunction(({ x, y }) => {
      const save = JSON.parse(localStorage.getItem("little-garden-save-v1") || "null");
      return Boolean(save?.plots?.[x + "," + y]?.planted);
    }, { x, y });

    await setPlantReady(x, y, FLOWERS[type].hours);
    await page.reload({ waitUntil: "networkidle" });
    await panGardenUp();
    await page.locator('.tool[data-tool="select"]').tap();
    await tapTile(x, y);
    await waitForToast("keşfedildi");

    const expectedLeaves = [6, 11, 25, 27, 30, 49][type];
    await page.waitForFunction(expected => document.querySelector("#leaf-count")?.textContent.includes(expected + " yaprak"), expectedLeaves);
    const save = await readSave(page);
    assert.deepEqual(Array.from(save.discoveredFlowers), Array.from({ length: type + 1 }, (_, i) => i),
      "Discovery state must remain unique and ordered after each harvest.");
    assert.ok(save.claimedMilestones.includes("first-bloom"));
    if (type >= 2) assert.ok(save.claimedMilestones.includes("colorful-garden"));
    if (type === 5) assert.ok(save.claimedMilestones.includes("spring-keeper"));
    await page.reload({ waitUntil: "networkidle" });
    await panGardenUp();
    await page.waitForFunction(expected => document.querySelector("#leaf-count")?.textContent.includes(expected + " yaprak"), expectedLeaves);
  }

  await page.locator("#collection-open").tap();
  await page.waitForFunction(() => document.querySelectorAll("#collection-list .collection-row.found").length === 6);
  assert.equal(await page.locator("#milestone-list .milestone-row.unlocked").count(), 3);
  await page.locator("#collection-close").tap();

  await page.locator('.tool[data-tool="hoe"]').tap();
  await tapTile(6, 3);
  await waitForToast("Toprak hazırlandı");
  let finalSave = await readSave(page);
  assert.equal(new Set(finalSave.discoveredFlowers).size, 6);
  assert.equal(finalSave.leaves, 49);
  assert.deepEqual(Array.from(finalSave.claimedMilestones), ["first-bloom", "colorful-garden", "spring-keeper"]);
  assert.equal(finalSave.plots["6,3"].tilled, true, "A meadow bed must become usable after the six-species unlock.");
  assert.deepEqual(pageErrors, [], "Fresh-save progression must not emit uncaught browser errors.");

  await page.locator("#backup-open").tap();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#backup-export").tap()
  ]);
  const backupPath = await download.path();
  assert.ok(backupPath, "Progression backup must be downloadable.");
  const backupJson = await readBackup(backupPath, "utf8");
  const backup = JSON.parse(backupJson);
  assert.deepEqual(backup.discoveredFlowers, [0,1,2,3,4,5]);
  assert.deepEqual(backup.claimedMilestones, ["first-bloom","colorful-garden","spring-keeper"]);
  assert.equal(backup.leaves, 49);

  freshContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    serviceWorkers: "block",
    acceptDownloads: true
  });
  const freshPage = await freshContext.newPage();
  const freshErrors = [];
  freshPage.on("pageerror", error => freshErrors.push(error.message));
  await freshPage.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await freshPage.locator("#cat-name-input").fill("Restore QA");
  await freshPage.locator("#cat-name-save").tap();
  await freshPage.locator("#backup-open").tap();
  freshPage.once("dialog", dialog => dialog.accept());
  await freshPage.locator("#backup-import").setInputFiles({
    name: "little-garden-economy-roundtrip.json",
    mimeType: "application/json",
    buffer: Buffer.from(backupJson)
  });
  await freshPage.waitForFunction(() => document.querySelector("#toast")?.textContent.includes("geri yüklendi"), undefined, { timeout: 10000 });
  const restored = await readSave(freshPage);
  assert.deepEqual(restored.discoveredFlowers, backup.discoveredFlowers);
  assert.deepEqual(restored.claimedMilestones, backup.claimedMilestones);
  assert.equal(restored.leaves, 49);
  assert.deepEqual(restored.seedInventory, backup.seedInventory);
  assert.equal(restored.plots["6,3"].tilled, true);
  assert.deepEqual(freshErrors, [], "Fresh-profile backup restore must not emit uncaught browser errors.");

  console.log("Fresh-save economy progression, six flower discoveries, meadow unlock, seed reserve and backup round-trip passed.");
} finally {
  if (freshContext) await freshContext.close();
  await context.close();
  await browser.close();
}
