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

async function readIndexedSave() {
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

function comparableSave(snapshot) {
  if (!snapshot) return snapshot;
  const { savedAt, ...stableState } = snapshot;
  return stableState;
}


try {
  await page.addInitScript(() => {
    if (!localStorage.getItem("little-garden-save-v1")) {
      localStorage.setItem("little-garden-save-v1", JSON.stringify({
      schemaVersion: 1,
      savedAt: Date.now(),
      plots: {},
      leaves: 0,
      cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
      catName: "Transaction QA",
      letterOpened: false,
      seedInventory: [0, 0, 0, 0, 0, 0],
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

  const beforePurchases = await readIndexedSave();

  await page.locator("#shop-open").tap();
  const seedRows = page.locator("#seed-list .seed-row");
  assert.equal(await seedRows.count(), 6, "All six seed products must be listed.");
  for (let i = 0; i < await seedRows.count(); i++) {
    const row = seedRows.nth(i);
    assert.equal(await row.locator("button").nth(1).isDisabled(), true,
      "Seed purchase must be disabled when the balance is below its price.");
  }
  const firstSeedBuy = seedRows.nth(0).locator("button").nth(1);
  await firstSeedBuy.evaluate(button => button.disabled = false);
  await firstSeedBuy.tap();
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("0 yaprak"));
  assert.match(await seedRows.nth(0).textContent(), /0 tohum/,
    "Rejected seed purchase must leave the visible seed inventory unchanged.");
  assert.deepEqual(comparableSave(await readIndexedSave()), comparableSave(beforePurchases),
    "The seed purchase handler must reject an insufficient balance even if the UI disabled state is bypassed.");
  await page.locator("#seed-close").tap();

  await page.locator("#decor-open").tap();
  const decorRows = page.locator("#decor-list .seed-row");
  assert.equal(await decorRows.count(), 7, "All seven decoration products must be listed.");
  let paidDecorationCount = 0;
  for (let i = 0; i < await decorRows.count(); i++) {
    const row = decorRows.nth(i);
    const buy = row.locator("button").nth(1);
    const label = await buy.textContent();
    if (label.includes("🍃")) {
      paidDecorationCount++;
      assert.equal(await buy.isDisabled(), true,
        "Paid decoration purchase must be disabled with zero Yaprak.");
    }
  }
  assert.ok(paidDecorationCount >= 1, "At least one paid decoration must be available for the rejection test.");
  const paidDecorBuy = decorRows.locator("button").filter({ hasText: "🍃" }).first();
  await paidDecorBuy.evaluate(button => button.disabled = false);
  const paidDecorName = await paidDecorBuy.evaluate(button => button.parentElement.parentElement.querySelector(".seed-info strong").textContent);
  await paidDecorBuy.tap();
  await page.waitForFunction(() => document.querySelector("#decor-balance")?.textContent.includes("0 yaprak"));
  const rejectedDecorRow = decorRows.filter({ hasText: paidDecorName }).first();
  assert.match(await rejectedDecorRow.textContent(), /0 adet/,
    "Rejected decoration purchase must leave the visible decoration inventory unchanged.");
  assert.deepEqual(comparableSave(await readIndexedSave()), comparableSave(beforePurchases),
    "The decoration purchase handler must reject an insufficient balance even if the UI disabled state is bypassed.");
  await page.locator("#decor-close").tap();

  assert.deepEqual(comparableSave(await readIndexedSave()), comparableSave(beforePurchases),
    "Opening shops with insufficient funds must not mutate the save.");
  await page.reload({ waitUntil: "networkidle" });
  assert.deepEqual(comparableSave(await readIndexedSave()), comparableSave(beforePurchases),
    "Rejected/disabled purchases must remain unchanged after reload.");

  await page.locator("#shop-open").tap();
  await page.locator("#recover-seed").tap();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("little-garden-save-v1")).seedInventory[0]===1);
  await page.reload({waitUntil:"networkidle"});
  await page.locator("#shop-open").tap();
  assert.equal(await page.isVisible("#recover-seed"),false);
  assert.equal((await readIndexedSave()).seedInventory[0],1);
  await page.locator("#seed-close").tap();
  const beforeInvalidBackup = await readIndexedSave();
  const invalidSeedBackup = {
    ...beforeInvalidBackup,
    seedInventory: [-1, 0, 0, 0, 0, 0]
  };
  await page.locator("#backup-open").tap();
  await page.locator("#backup-import").setInputFiles({
    name: "invalid-seed-inventory.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(invalidSeedBackup))
  });
  await page.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("Tohum stoğu geçersiz"),
    undefined,
    { timeout: 5000 }
  );
  assert.deepEqual(comparableSave(await readIndexedSave()), comparableSave(beforeInvalidBackup),
    "Invalid imported seed inventory must be rejected without changing the current save.");

  const sanitizedBackup = {
    ...beforeInvalidBackup,
    decorInventory: [-1, 100000, 2, 3, 4, 5, 6, 7, 999],
    decorations: [
      { x: 2, y: 2, type: 1 },
      { x: 3, y: 3, type: 999 },
      { x: 99, y: 3, type: 1 }
    ]
  };
  const confirm = page.waitForEvent("dialog");
  await page.locator("#backup-import").setInputFiles({
    name: "sanitized-decoration-inventory.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(sanitizedBackup))
  });
  const dialog = await confirm;
  assert.equal(dialog.type(), "confirm");
  await dialog.accept();
  await page.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("geri yüklendi"),
    undefined,
    { timeout: 10000 }
  );

  const sanitized = await readIndexedSave();
  assert.deepEqual(Array.from(sanitized.decorInventory), [0, 9999, 2, 3, 4, 5, 6],
    "Imported decoration inventory must clamp negative/oversized counts and discard unknown extra slots.");
  assert.deepEqual(sanitized.decorations, [{ x: 2, y: 2, type: 1 }],
    "Unknown decoration IDs and out-of-bounds placements must be discarded.");
  await page.reload({ waitUntil: "networkidle" });
  const afterReload = await readIndexedSave();
  assert.deepEqual(Array.from(afterReload.decorInventory), [0, 9999, 2, 3, 4, 5, 6],
    "Sanitized inventory must persist exactly after reload.");
  assert.deepEqual(afterReload.decorations, [{ x: 2, y: 2, type: 1 }],
    "Sanitized world items must persist exactly after reload.");
  assert.deepEqual(errors, [], "Negative-path inventory tests must not emit uncaught browser errors.");

  console.log("Insufficient-funds purchase rejection, backup inventory validation, unknown decoration filtering and reload persistence passed.");
} finally {
  await context.close();
  await browser.close();
}
