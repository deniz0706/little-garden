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

async function tapTile(x, y) {
  const canvas = page.locator("#garden");
  const box = await canvas.boundingBox();
  assert.ok(box, "Garden canvas must be visible.");
  await canvas.tap({
    position: await gardenPosition(canvas, x, y)
  });
}

try {
  await page.addInitScript(() => {
    localStorage.setItem("little-garden-save-v1", JSON.stringify({
      schemaVersion: 2,
      savedAt: Date.now(),
      plots: {},
      leaves: 0,
      cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
      catName: "Reward QA",
      letterOpened: false,
      seedInventory: [2, 2, 1, 0, 0, 0],
      selectedSeed: 0,
      discoveredFlowers: [],
      claimedMilestones: [],
      decorInventory: [1, 0, 0, 0, 0, 0, 0],
      decorations: [],
      worldDiscoveries: []
    }));
  });
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForSelector("#garden");

  // Simulate a valid older backup whose discovery list is present but whose
  // claimedMilestones array predates the current derived-claim safeguard.
  const olderBackup = {
    schemaVersion: 2,
    savedAt: Date.now(),
    plots: {
      "6,10": {
        planted: true,
        type: 3,
        plantedAt: Date.now() - 25 * 60 * 60 * 1000,
        wateredAt: null
      }
    },
    leaves: 7,
    cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
    catName: "Reward QA",
    letterOpened: false,
    seedInventory: [2, 2, 1, 0, 0, 0],
    selectedSeed: 0,
    discoveredFlowers: [0, 1, 2],
    claimedMilestones: [],
    decorInventory: [1, 0, 0, 0, 0, 0, 0],
    decorations: [],
    worldDiscoveries: []
  };

  await page.locator("#backup-open").tap();
  const confirm = page.waitForEvent("dialog");
  await page.locator("#backup-import").setInputFiles({
    name: "older-milestone-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(olderBackup))
  });
  const dialog = await confirm;
  assert.equal(dialog.type(), "confirm");
  await dialog.accept();

  await page.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("geri yüklendi"),
    undefined,
    { timeout: 10000 }
  );
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("7 yaprak"));
  await page.locator("#backup-close").tap();

  let saved = await readSave();
  assert.equal(saved.leaves, 7, "Importing an older backup must not award collection rewards again.");
  assert.deepEqual(saved.claimedMilestones, ["first-bloom", "colorful-garden"],
    "Milestone claims must be reconstructed from already discovered flower progress.");

  await page.locator('.tool[data-tool="select"]').tap();
  await tapTile(6, 10);
  await page.waitForFunction(() => document.querySelector("#toast")?.textContent.includes("Gül keşfedildi"));
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("11 yaprak"));

  saved = await readSave();
  assert.equal(saved.leaves, 11,
    "Harvesting a fourth species after restoring an older backup must award only the normal first-discovery reward (+4), not replay prior milestones.");
  assert.deepEqual(saved.discoveredFlowers, [0, 1, 2, 3]);
  assert.deepEqual(saved.claimedMilestones, ["first-bloom", "colorful-garden"],
    "Previously earned milestones must remain claimed after another discovery.");
  assert.deepEqual(errors, [], "Old-backup reward replay test must not emit uncaught browser errors.");

  console.log("Older backup milestone reconciliation and reward replay protection passed.");
} finally {
  await context.close();
  await browser.close();
}
