import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
  serviceWorkers: "block",
  acceptDownloads: true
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
    const snapshot = await new Promise((resolve, reject) => {
      const tx = db.transaction("state", "readonly");
      const request = tx.objectStore("state").get("current");
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return snapshot;
  });
}

function comparable(snapshot) {
  const keys = [
    "schemaVersion", "plots", "leaves", "cat", "catName", "letterOpened",
    "seedInventory", "selectedSeed", "discoveredFlowers", "claimedMilestones",
    "worldDiscoveries", "decorInventory", "decorations"
  ];
  return Object.fromEntries(keys.map(key => [key, snapshot[key]]));
}

async function importBackup(name, data) {
  const confirmation = page.waitForEvent("dialog");
  await page.locator("#backup-import").setInputFiles({
    name,
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(data))
  });
  const dialog = await confirmation;
  assert.equal(dialog.type(), "confirm", "Valid backup replacement must ask for confirmation.");
  await dialog.accept();
  await page.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("geri yüklendi"),
    undefined,
    { timeout: 10000 }
  );
  return readSave();
}

async function exportBackup() {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#backup-export").tap()
  ]);
  const path = await download.path();
  assert.ok(path, "Export must create a downloadable file.");
  return JSON.parse(await readFile(path, "utf8"));
}

try {
  await page.addInitScript(() => {
    localStorage.setItem("little-garden-motion", "reduce");
    localStorage.setItem("little-garden-save-v1", JSON.stringify({
      schemaVersion: 2,
      savedAt: Date.now(),
      plots: {},
      leaves: 3,
      cat: { x: 7.3, y: 7.2, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
      catName: "Backup QA",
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
  await page.locator("#backup-open").tap();

  const legacyV1 = {
    schemaVersion: 1,
    savedAt: Date.now(),
    plots: {
      "6,10": {
        planted: true,
        type: 1,
        plantedAt: Date.now() - 60 * 60 * 1000,
        wateredAt: null
      }
    },
    leaves: 17,
    cat: { x: 7, y: 7 },
    catName: "Legacy Garden",
    letterOpened: false,
    seedInventory: [1, 2, 0, 0, 0, 0],
    selectedSeed: 1,
    discoveredFlowers: [0]
  };

  let saved = await importBackup("legacy-v1.json", legacyV1);
  assert.equal(saved.schemaVersion, 2, "Legacy v1 backup must migrate to the current save schema.");
  assert.equal(saved.leaves, 17);
  assert.equal(saved.catName, "Legacy Garden");
  assert.equal(saved.plots["6,10"].plantedAt, legacyV1.plots["6,10"].plantedAt);
  assert.deepEqual(saved.claimedMilestones, ["first-bloom"]);
  assert.deepEqual(saved.worldDiscoveries, []);
  assert.deepEqual(saved.decorInventory, [1, 0, 0, 0, 0, 0, 0],
    "Missing legacy decoration inventory must receive safe defaults.");
  assert.deepEqual(saved.decorations, []);

  const firstExport = await exportBackup();
  assert.equal(firstExport.schemaVersion, 2);
  assert.equal(Object.hasOwn(firstExport, "privateLetter"), false,
    "Private letter content must never enter JSON backup export.");
  assert.deepEqual(comparable(firstExport), comparable(saved),
    "First export must preserve every supported persistent system.");

  saved = await importBackup("roundtrip-1.json", firstExport);
  assert.deepEqual(comparable(saved), comparable(firstExport),
    "Importing the first export must preserve all persistent fields.");
  const secondExport = await exportBackup();
  assert.deepEqual(comparable(secondExport), comparable(firstExport),
    "A repeated import/export roundtrip must be idempotent.");

  saved = await importBackup("roundtrip-2.json", secondExport);
  const thirdExport = await exportBackup();
  assert.deepEqual(comparable(thirdExport), comparable(secondExport),
    "A second repeated import/export roundtrip must remain stable.");

  const beforeOversized = await readSave();
  const oversized = { ...legacyV1, padding: "x".repeat(2 * 1024 * 1024) };
  const oversizedBuffer = Buffer.from(JSON.stringify(oversized));
  assert.ok(oversizedBuffer.length > 2 * 1024 * 1024);
  await page.locator("#backup-import").setInputFiles({
    name: "oversized-backup.json",
    mimeType: "application/json",
    buffer: oversizedBuffer
  });
  await page.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("2 MB sınırını aşıyor"),
    undefined,
    { timeout: 5000 }
  );
  assert.deepEqual(await readSave(), beforeOversized,
    "Oversized backup rejection must not alter the current save.");

  const nearLimit = { ...legacyV1, padding: "y".repeat(1800 * 1024) };
  const nearLimitBuffer = Buffer.from(JSON.stringify(nearLimit));
  assert.ok(nearLimitBuffer.length < 2 * 1024 * 1024,
    "The large valid backup fixture must remain under the documented size limit.");
  const nearLimitConfirmation = page.waitForEvent("dialog");
  await page.locator("#backup-import").setInputFiles({
    name: "large-valid-backup.json",
    mimeType: "application/json",
    buffer: nearLimitBuffer
  });
  const largeDialog = await nearLimitConfirmation;
  assert.equal(largeDialog.type(), "confirm");
  await largeDialog.accept();
  await page.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("geri yüklendi"),
    undefined,
    { timeout: 10000 }
  );
  saved = await readSave();
  assert.equal(saved.catName, "Legacy Garden");
  assert.equal(saved.leaves, 17);
  assert.deepEqual(saved.claimedMilestones, ["first-bloom"]);
  const compactExport = await exportBackup();
  assert.ok(JSON.stringify(compactExport).length < 10000,
    "Unknown large extension data must not bloat the sanitized game backup.");
  assert.equal(Object.hasOwn(compactExport, "padding"), false);

  assert.deepEqual(errors, [], "Backup compatibility tests must not emit uncaught browser errors.");
  console.log("Legacy v1 migration, repeated import/export idempotency, 2 MB boundary and large backup recovery passed.");
} finally {
  await context.close();
  await browser.close();
}
