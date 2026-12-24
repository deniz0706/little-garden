import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const errors = [];

async function openScenario(mode) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    serviceWorkers: "block"
  });
  const page = await context.newPage();
  page.on("pageerror", error => errors.push(mode + ": " + error.message));
  await page.addInitScript(storageMode => {
    if (storageMode === "local" || storageMode === "both") {
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        if (key === "little-garden-save-v1") {
          throw new DOMException("Simulated quota exceeded", "QuotaExceededError");
        }
        return originalSetItem.call(this, key, value);
      };
    }
    if (storageMode === "idb" || storageMode === "both") {
      const factoryPrototype = Object.getPrototypeOf(indexedDB);
      factoryPrototype.open = function() {
        throw new DOMException("Simulated IndexedDB unavailable", "InvalidStateError");
      };
    }
    if (storageMode === "abort") {
      const storePrototype = IDBObjectStore.prototype;
      const originalPut = storePrototype.put;
      storePrototype.put = function(...args) {
        const transaction = this.transaction;
        const result = originalPut.apply(this, args);
        if (!sessionStorage.getItem("little-garden-abort-once")) {
          sessionStorage.setItem("little-garden-abort-once", "yes");
          queueMicrotask(() => {
            try { transaction.abort(); } catch {}
          });
        }
        return result;
      };
    }
  }, mode);
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForSelector("#cat-name-modal:not(.hidden)");
  await page.locator("#cat-name-input").fill("QA-" + mode);
  await page.locator("#cat-name-save").tap();
  return { context, page };
}

try {
  // IndexedDB unavailable: localStorage remains a usable fallback and the player is informed.
  const idbUnavailable = await openScenario("idb");
  await idbUnavailable.page.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("IndexedDB kullanılamıyor"),
    undefined,
    { timeout: 5000 }
  );
  const localFallback = await idbUnavailable.page.evaluate(
    () => JSON.parse(localStorage.getItem("little-garden-save-v1"))
  );
  assert.equal(localFallback.catName, "QA-idb");
  await idbUnavailable.context.close();

  // localStorage quota failure: IndexedDB alone must still persist the save.
  const localUnavailable = await openScenario("local");
  const indexedSnapshotHandle = await localUnavailable.page.waitForFunction(async () => {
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
    return snapshot?.catName === "QA-local" ? snapshot : false;
  }, undefined, { timeout: 5000 });
  const indexedSnapshot = await indexedSnapshotHandle.jsonValue();
  assert.equal(indexedSnapshot.catName, "QA-local");
  assert.ok(!/güvenle kaydedilemedi/.test(await localUnavailable.page.locator("#toast").textContent()));
  await localUnavailable.context.close();

  // Both stores unavailable: the game must clearly warn that the save did not persist.
  const bothUnavailable = await openScenario("both");
  await bothUnavailable.page.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("güvenle kaydedilemedi"),
    undefined,
    { timeout: 5000 }
  );
  assert.equal(await bothUnavailable.page.evaluate(() => localStorage.getItem("little-garden-save-v1")), null);

  // A backup import must not claim success or leave imported state in memory when both stores fail.
  await bothUnavailable.page.locator("#backup-open").tap();
  const unpersistableBackup = {
    schemaVersion: 2,
    plots: {},
    leaves: 42,
    seedInventory: [1, 1, 1, 1, 1, 1],
    selectedSeed: 0,
    cat: { x: 7, y: 7, targetX: 7, targetY: 7, phase: 0, moving: false, pets: 0 },
    catName: "Imported-but-not-saved",
    letterOpened: false,
    discoveredFlowers: [],
    claimedMilestones: [],
    decorInventory: [1, 0, 0, 0, 0, 0, 0],
    decorations: [],
    worldDiscoveries: []
  };
  const importConfirm = bothUnavailable.page.waitForEvent("dialog");
  await bothUnavailable.page.locator("#backup-import").setInputFiles({
    name: "unpersistable-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(unpersistableBackup))
  });
  await (await importConfirm).accept();
  await bothUnavailable.page.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("Yedek kaydedilemedi"),
    undefined,
    { timeout: 5000 }
  );
  assert.match(await bothUnavailable.page.locator("#leaf-count").textContent(), /0 yaprak/,
    "A failed backup save must roll the imported state back in memory.");
  assert.equal(await bothUnavailable.page.evaluate(() => localStorage.getItem("little-garden-save-v1")), null,
    "A failed backup import must not leave a false localStorage success.");
  await bothUnavailable.context.close();

  // Abort the first real IndexedDB write, reload, and verify recovery from the immediate localStorage snapshot.
  const interrupted = await openScenario("abort");
  await interrupted.page.waitForFunction(() => {
    const raw = localStorage.getItem("little-garden-save-v1");
    return raw && JSON.parse(raw).catName === "QA-abort";
  }, undefined, { timeout: 5000 });
  await interrupted.page.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("yerel yedek korunuyor"),
    undefined,
    { timeout: 5000 }
  );
  await interrupted.page.reload({ waitUntil: "networkidle" });
  const recoveredSnapshot = await interrupted.page.waitForFunction(async () => {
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
    return snapshot?.catName === "QA-abort" ? snapshot : false;
  }, undefined, { timeout: 5000 });
  assert.equal((await recoveredSnapshot.jsonValue()).catName, "QA-abort",
    "An aborted IndexedDB transaction must recover from the immediate localStorage snapshot.");
  assert.equal(await interrupted.page.evaluate(() => JSON.parse(localStorage.getItem("little-garden-save-v1")).catName), "QA-abort");
  await interrupted.context.close();

  assert.deepEqual(errors, [], "Storage failures must be handled without uncaught browser errors.");
  console.log("Real-browser IndexedDB fallback, localStorage quota failure, total storage failure and aborted-write recovery passed.");
} finally {
  await browser.close();
}
