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
  await bothUnavailable.context.close();

  assert.deepEqual(errors, [], "Storage failures must be handled without uncaught browser errors.");
  console.log("Real-browser IndexedDB fallback, localStorage quota failure and total storage-unavailable warnings passed.");
} finally {
  await browser.close();
}
