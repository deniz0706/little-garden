import { gardenPosition } from "./garden_position.mjs";
import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
  serviceWorkers: "block"
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", error => errors.push(error.message));

async function tapTile(x, y) {
  const canvas = page.locator("#garden");
  const box = await canvas.boundingBox();
  assert.ok(box, "Garden canvas must be visible.");
  const position = await gardenPosition(canvas, x, y);
  await canvas.tap({ position });
}

async function readSave() {
  return page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("little-garden");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const value = await new Promise((resolve, reject) => {
      const tx = db.transaction("state", "readonly");
      const request = tx.objectStore("state").get("current");
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return value;
  });
}

try {
  await page.addInitScript(() => {
    const key = "little-garden-save-v1";
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({
        schemaVersion: 1,
        savedAt: Date.now(),
        plots: {},
        leaves: 0,
        cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
        catName: "Decoration QA",
        letterOpened: false,
        seedInventory: [2, 2, 1, 0, 0, 0],
        selectedSeed: 0,
        discoveredFlowers: [],
        claimedMilestones: [],
        decorInventory: [1, 0, 0, 0, 0, 0, 0],
        decorations: [],
        worldDiscoveries: []
      }));
    }
  });

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForSelector("#garden");
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("0 yaprak"));

  await page.locator('.tool[data-tool="decor"]').tap();
  await tapTile(3, 3);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("little-garden-save-v1")).decorations.length === 1);
  let saved = await readSave();
  assert.deepEqual(saved.decorations, [{ x: 3, y: 3, type: 0 }]);
  assert.equal(saved.decorInventory[0], 0, "Placement must consume exactly one item.");

  await page.locator('.tool[data-tool="move"]').tap();
  await tapTile(3, 3);
  await page.waitForFunction(() => document.querySelector("#toast")?.textContent.includes("Dekorasyon seçildi"));
  await tapTile(8, 5);
  await page.waitForFunction(() => document.querySelector("#toast")?.textContent.includes("Bu kare uygun değil"));
  saved = await readSave();
  assert.deepEqual(saved.decorations, [{ x: 3, y: 3, type: 0 }],
    "An invalid destination must leave the original object in place.");
  assert.equal(saved.decorInventory[0], 0,
    "An invalid move must not create or consume inventory.");

  await tapTile(3, 3);
  await page.waitForFunction(() => document.querySelector("#toast")?.textContent.includes("Taşıma iptal edildi"));
  saved = await readSave();
  assert.deepEqual(saved.decorations, [{ x: 3, y: 3, type: 0 }],
    "Tapping the selected object again must cancel without moving or duplicating it.");
  assert.equal(saved.decorInventory[0], 0);

  if (await page.locator("#decor-modal").isVisible()) {
    await page.locator("#decor-close").click({ force: true });
  }
  if (await page.locator("#decor-modal").isVisible()) {
    await page.locator("#decor-close").click({ force: true });
  }
  await page.locator('.tool[data-tool="select"]').tap();
  await tapTile(3, 3);
  await page.waitForFunction(() => document.querySelector("#toast")?.textContent.includes("Stoğuna döndü"));
  saved = await readSave();
  assert.deepEqual(saved.decorations, [], "Removing an object must remove exactly one world instance.");
  assert.equal(saved.decorInventory[0], 1, "Removing an object must return exactly one item.");

  await tapTile(3, 3);
  await page.waitForTimeout(100);
  saved = await readSave();
  assert.deepEqual(saved.decorations, [], "Repeated taps on an empty cell must not duplicate removal.");
  assert.equal(saved.decorInventory[0], 1, "Repeated empty-cell taps must not refund extra items.");

  await page.locator('.tool[data-tool="decor"]').tap();
  await tapTile(3, 3);
  await tapTile(3, 3);
  // The second tap correctly opens the shop because the only item was consumed.
  // Dismiss it before continuing the rapid-removal scenario.
  if (await page.locator("#decor-modal").isVisible()) {
    await page.locator("#decor-close").click({ force: true });
    await page.locator("#decor-modal").waitFor({ state: "hidden" });
  }
  saved = await readSave();
  assert.deepEqual(saved.decorations, [{ x: 3, y: 3, type: 0 }],
    "Rapid repeated placement taps must not duplicate a world object.");
  assert.equal(saved.decorInventory[0], 0,
    "Rapid repeated placement taps must consume at most one item.");

  await page.locator('.tool[data-tool="select"]').tap();
  await tapTile(3, 3);
  await tapTile(3, 3);
  saved = await readSave();
  assert.deepEqual(saved.decorations, [],
    "Rapid repeated removal taps must remove only the existing world object.");
  assert.equal(saved.decorInventory[0], 1,
    "Rapid repeated removal taps must return exactly one item.");

  await page.reload({ waitUntil: "networkidle" });
  saved = await readSave();
  assert.deepEqual(saved.decorations, [], "Removed objects must remain absent after reload.");
  assert.equal(saved.decorInventory[0], 1, "The exact returned inventory count must survive reload.");
  assert.deepEqual(errors, [], "Decoration transaction tests must not emit uncaught browser errors.");

  console.log("Decoration placement, invalid move, move cancellation, single-item removal, repeated taps and reload persistence passed.");
} finally {
  await context.close();
  await browser.close();
}
