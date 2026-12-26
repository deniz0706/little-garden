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
const pageErrors = [];
let freshContext = null;
page.on("pageerror", error => pageErrors.push(error.message));

async function waitForToast(text,targetPage=page) {
  try {
    await targetPage.waitForFunction(
      expected => document.querySelector("#toast")?.textContent.includes(expected),
      text,
      { timeout: 5000 }
    );
  } catch (error) {
    const actual = await targetPage.locator("#toast").textContent();
    throw new Error("Beklenen bildirim bulunamadı: " + text + ". Görülen: " + actual);
  }
}
function initialCameraOffset(width, height) {
  const minWorldX = -(15 - 1) * 76 / 2 - 76 / 2;
  const maxWorldX = (15 - 1) * 76 / 2 + 76 / 2;
  const minWorldY = -38 / 2;
  const maxWorldY = ((15 - 1) + (15 - 1)) * 38 / 2 + 38 / 2;
  const mapWidth = maxWorldX - minWorldX;
  const mapHeight = maxWorldY - minWorldY;
  let minX, maxX, minY, maxY;
  if (mapWidth <= width) {
    minX = -width / 2 - minWorldX;
    maxX = width / 2 - maxWorldX;
  } else {
    minX = width / 2 - maxWorldX;
    maxX = -width / 2 - minWorldX;
  }
  const verticalOrigin = height * 0.43;
  if (mapHeight <= height) {
    minY = -verticalOrigin - minWorldY;
    maxY = height - verticalOrigin - maxWorldY;
  } else {
    minY = height - verticalOrigin - maxWorldY;
    maxY = -verticalOrigin - minWorldY;
  }
  return {
    x: Math.max(minX, Math.min(maxX, 0)),
    y: Math.max(minY, Math.min(maxY, 0))
  };
}
async function tapTile(x, y,targetPage=page) {
  const canvas = targetPage.locator("#garden");
  const box = await canvas.boundingBox();
  assert.ok(box, "Garden canvas must be visible.");
  const camera = initialCameraOffset(box.width, box.height);
  const position = {
    x: box.width / 2 + (x - y) * 38 + camera.x,
    y: box.height * 0.43 + (x + y) * 19 + camera.y
  };
  assert.ok(position.x > 0 && position.x < box.width, "Tile X must be inside the canvas.");
  assert.ok(position.y > 0 && position.y < box.height, "Tile Y must be inside the canvas.");
  await canvas.tap({ position });
}
async function cancelPointerAtTile(x, y) {
  const canvas = page.locator("#garden");
  const box = await canvas.boundingBox();
  assert.ok(box, "Garden canvas must be visible.");
  const camera = initialCameraOffset(box.width, box.height);
  const position = {
    x: box.x + box.width / 2 + (x - y) * 38 + camera.x,
    y: box.y + box.height * 0.43 + (x + y) * 19 + camera.y
  };
  await page.evaluate(({ x, y }) => {
    const canvas = document.querySelector("#garden");
    const options = { bubbles: true, pointerId: 77, pointerType: "touch", isPrimary: true, clientX: x, clientY: y };
    canvas.dispatchEvent(new PointerEvent("pointerdown", options));
    canvas.dispatchEvent(new PointerEvent("pointercancel", options));
  }, position);
}
async function readSavedState(targetPage = page) {
  return targetPage.evaluate(async () => {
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

try {
  await page.addInitScript(() => {
    const key = "little-garden-save-v1";
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({
        schemaVersion: 1, savedAt: Date.now(), plots: {}, leaves: 0,
        cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
        catName: "Garden QA", letterOpened: false,
        seedInventory: [2, 2, 1, 0, 0, 0], selectedSeed: 0,
        discoveredFlowers: [], decorInventory: [1, 0, 0, 0], decorations: []
      }));
    }
  });
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForSelector("#garden");
  await page.waitForFunction(() => document.querySelector("#plant-count")?.textContent.includes("0 çiçek"));

  await page.locator('.tool[data-tool="hoe"]').tap();
  await tapTile(6, 10);
  await waitForToast("Toprak hazırlandı");

  await page.locator('.tool[data-tool="seed"]').tap();
  await tapTile(6, 10);
  await waitForToast("ektin");

  await page.locator('.tool[data-tool="water"]').tap();
  await tapTile(6, 10);
  await page.waitForFunction(() => /sulandı|zaten aktif/.test(document.querySelector("#toast")?.textContent || ""));
  const watered = await page.evaluate(() => JSON.parse(localStorage.getItem("little-garden-save-v1")));
  assert.ok(Number.isFinite(watered.plots["6,10"].wateredAt), "Watering or daily rain must be recorded.");

  await page.waitForFunction(async () => {
    const raw = localStorage.getItem("little-garden-save-v1");
    if (!raw) return false;
    const save = JSON.parse(raw);
    return save.plots?.["6,10"]?.planted === true && save.seedInventory?.[0] === 1;
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector("#plant-count")?.textContent.includes("1 çiçek"));

  await page.evaluate(async () => {
    const key = "little-garden-save-v1";
    const snapshot = JSON.parse(localStorage.getItem(key));
    snapshot.savedAt = Date.now() + 5000;
    snapshot.plots["6,10"].plantedAt = Date.now() - 6 * 60 * 60 * 1000;
    snapshot.plots["6,10"].wateredAt = null;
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
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector("#plant-count")?.textContent.includes("1 çiçek"));

  await page.locator('.tool[data-tool="select"]').tap();
  await tapTile(6, 10);
  await waitForToast("keşfedildi");
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("6 yaprak"));
  await page.locator("#collection-open").tap();
  await page.waitForSelector("#milestone-list .milestone-row");
  assert.equal(await page.locator("#milestone-list .milestone-row.unlocked").count(), 1, "One discovered species should unlock exactly one milestone.");
  assert.match(await page.locator("#milestone-list").textContent(), /İlk keşif/);
  assert.match(await page.locator("#milestone-list").textContent(), /Renkli bahçe/);
  await page.locator("#collection-close").tap();
  await tapTile(6, 10);
  await tapTile(6, 10);
  await page.waitForTimeout(250);
  assert.match(await page.locator("#leaf-count").textContent(), /6 yaprak/, "Repeated harvest taps must not duplicate rewards.");

  await page.locator('.tool[data-tool="decor"]').tap();
  await cancelPointerAtTile(3, 3);
  await page.waitForTimeout(100);
  const afterCancelledPlacement = await page.evaluate(() => JSON.parse(localStorage.getItem("little-garden-save-v1")));
  assert.equal(afterCancelledPlacement.decorInventory[0], 1, "Pointer cancellation must not consume placement inventory.");
  assert.equal(afterCancelledPlacement.decorations.length, 0, "Pointer cancellation must not place a decoration.");
  await tapTile(3, 3);
  await waitForToast("yerleştirildi");
  await page.locator('.tool[data-tool="move"]').tap();
  await tapTile(3, 3);
  await waitForToast("Dekorasyon seçildi");
  await cancelPointerAtTile(4, 3);
  await page.waitForTimeout(100);
  const afterCancelledMove = await page.evaluate(() => JSON.parse(localStorage.getItem("little-garden-save-v1")));
  assert.ok(afterCancelledMove.decorations.some(item => item.x === 3 && item.y === 3), "Pointer cancellation must not commit a decoration move.");
  assert.ok(!afterCancelledMove.decorations.some(item => item.x === 4 && item.y === 3), "Pointer cancellation must leave the item at its original cell.");
  await tapTile(4, 3);
  await waitForToast("taşındı");

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("6 yaprak"));

  await page.evaluate(() => {
    const key = "little-garden-save-v1";
    const snapshot = JSON.parse(localStorage.getItem(key));
    snapshot.leaves = 30;
    snapshot.savedAt = Date.now() + 10000;
    localStorage.setItem(key, JSON.stringify(snapshot));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("30 yaprak"));

  await page.locator("#decor-open").tap();
  let bedRow = page.locator("#decor-list .seed-row").filter({ hasText: "Kedi yatağı" });
  assert.match(await bedRow.textContent(), /12 🍃/, "Cat bed must cost 12 leaves.");
  await bedRow.locator("button").nth(1).tap();
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("18 yaprak"));
  bedRow = page.locator("#decor-list .seed-row").filter({ hasText: "Kedi yatağı" });
  assert.match(await bedRow.textContent(), /1 adet/, "Buying the cat bed must add exactly one to inventory.");
  await bedRow.locator("button").nth(0).tap();
  await tapTile(2, 5);
  await waitForToast("yerleştirildi");

  await page.locator("#decor-open").tap();
  let toyRow = page.locator("#decor-list .seed-row").filter({ hasText: "Yün top" });
  assert.match(await toyRow.textContent(), /10 🍃/, "Yarn toy must cost 10 leaves.");
  await toyRow.locator("button").nth(1).tap();
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("8 yaprak"));
  toyRow = page.locator("#decor-list .seed-row").filter({ hasText: "Yün top" });
  assert.match(await toyRow.textContent(), /1 adet/, "Buying the yarn toy must add exactly one to inventory.");
  await toyRow.locator("button").nth(0).tap();
  await tapTile(4, 4);
  await waitForToast("yerleştirildi");

  await page.locator("#decor-open").tap();
  let bowlRow = page.locator("#decor-list .seed-row").filter({ hasText: "Su kabı" });
  assert.match(await bowlRow.textContent(), /8 🍃/, "Water bowl must cost 8 leaves.");
  await bowlRow.locator("button").nth(1).tap();
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("0 yaprak"));
  bowlRow = page.locator("#decor-list .seed-row").filter({ hasText: "Su kabı" });
  assert.match(await bowlRow.textContent(), /1 adet/, "Buying the water bowl must add exactly one to inventory.");
  await bowlRow.locator("button").nth(0).tap();
  await tapTile(2, 2);
  await waitForToast("yerleştirildi");

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector("#leaf-count")?.textContent.includes("0 yaprak"));
  const saved = await readSavedState();
  assert.equal(saved.leaves, 0, "Purchasing the cat bed, yarn toy and water bowl must deduct exactly 30 leaves and persist.");

  assert.equal(saved.seedInventory[0], 1, "Seed balance must survive reload.");
  assert.ok(saved.decorations.some(item => item.x === 4 && item.y === 3 && item.type === 0), "Moved decoration position must survive reload.");
  assert.equal(saved.decorInventory[0], 0, "Moving must not change decoration inventory.");
  assert.equal(saved.decorInventory[4], 0, "Placed cat bed must leave no extra inventory item.");
  assert.equal(saved.decorInventory[5], 0, "Placed yarn toy must leave no extra inventory item.");
  assert.equal(saved.decorInventory[6], 0, "Placed water bowl must leave no extra inventory item.");
  assert.deepEqual(saved.decorations, [{ x: 4, y: 3, type: 0 }, { x: 2, y: 5, type: 4 }, { x: 4, y: 4, type: 5 }, { x: 2, y: 2, type: 6 }], "Cat objects and moved decoration must persist after reload.");
  assert.equal(Object.keys(saved.plots).length, 0, "Harvested plot must remain empty after reload.");

  const privateLetter = "PRIVATE_LETTER_TEST_SENTINEL_7F3A {kedi}";
  await page.locator("#letter-modal").evaluate(element => element.classList.remove("hidden"));
  await page.locator("#letter-edit").tap();
  await page.locator("#letter-editor-text").fill(privateLetter);
  await page.locator("#letter-editor-save").tap();
  await page.waitForFunction(() => localStorage.getItem("little-garden-private-letter-v1")?.startsWith("PRIVATE_LETTER_TEST_SENTINEL_7F3A"));
  assert.match(await page.locator("#letter-state").textContent(), /Garden QA/, "The private letter should replace the cat-name token.");
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("#letter-modal").evaluate(element => element.classList.remove("hidden"));
  await page.locator("#letter-edit").tap();
  assert.equal(await page.locator("#letter-editor-text").inputValue(), privateLetter, "The private letter must remain on this device after reload.");
  await page.locator("#letter-editor-cancel").tap();
  const savedAfterLetter = await readSavedState();
  assert.equal(Object.hasOwn(savedAfterLetter, "privateLetter"), false, "Private letter must not enter the game save.");
  await page.locator("#letter-close").tap();

  await page.locator("#backup-open").tap();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#backup-export").tap()
  ]);
  const backupPath = await download.path();
  assert.ok(backupPath, "Backup export must produce a downloadable JSON file.");
  const backupJson = await readFile(backupPath, "utf8");
  const backupData = JSON.parse(backupJson);
  assert.equal(backupData.catName, "Garden QA");
  assert.deepEqual(backupData.discoveredFlowers, [0]);
  assert.deepEqual(backupData.claimedMilestones, ["first-bloom"]);
  assert.equal(Object.hasOwn(backupData, "privateLetter"), false, "Exported JSON must not contain the private letter.");
  assert.equal(backupJson.includes("PRIVATE_LETTER_TEST_SENTINEL_7F3A"), false, "Exported JSON must not contain the private-letter test sentinel.");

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
  await freshPage.locator("#cat-name-input").fill("Temporary");
  await freshPage.locator("#cat-name-save").tap();
  await freshPage.waitForFunction(() => {
    const raw = localStorage.getItem("little-garden-save-v1");
    return raw && JSON.parse(raw).catName === "Temporary";
  });
  assert.match(await freshPage.locator("#hint-text").textContent(), /Toprak aracını seç/,
    "A first-time player should receive the first soil-preparation hint after naming the cat.");
  assert.equal(await freshPage.locator("#hint-dismiss").isVisible(), true,
    "The first-visit hint must be dismissible.");
  await freshPage.locator("#shop-open").tap();
  await freshPage.locator("#seed-list .seed-row .seed-actions button:first-child").first().tap();
  assert.match(await freshPage.locator("#hint-text").textContent(), /Toprak aracını seç/,
    "Choosing a seed before preparing soil must not skip the first onboarding step.");
  await freshPage.locator('.tool[data-tool="hoe"]').tap();
  assert.match(await freshPage.locator("#hint-text").textContent(), /1\/2/,
    "Selecting Hoe should clarify the first onboarding action.");
  await tapTile(6, 10, freshPage);
  await waitForToast("Toprak hazırlandı", freshPage);
  assert.match(await freshPage.locator("#hint-text").textContent(), /Tohum aracını seç/,
    "Preparing soil should advance the guide to seed selection.");
  await freshPage.locator('.tool[data-tool="seed"]').tap();
  assert.match(await freshPage.locator("#hint-text").textContent(), /2\/2/,
    "Selecting Seed after soil preparation should show the planting step.");
  await tapTile(6, 10, freshPage);
  await waitForToast("ektin", freshPage);
  assert.match(await freshPage.locator("#hint-text").textContent(), /posta kutusunda mektubunu keşfedebilirsin/,
    "Completing the first planting should point out optional garden discoveries.");
  await freshPage.locator("#hint-dismiss").tap();
  assert.equal(await freshPage.evaluate(() => localStorage.getItem("little-garden-onboarding-v1")), "done",
    "Dismissing the guide must persist completion outside the game save.");
  await freshPage.reload({ waitUntil: "networkidle" });
  assert.equal(await freshPage.locator(".scene-hint.onboarding").count(), 0,
    "A returning player must not see the onboarding overlay again.");
  await freshPage.waitForTimeout(100);
  const beforeInvalidImport = await readSavedState(freshPage);
  await freshPage.locator("#backup-open").tap();
  const invalidBackup = { ...backupData, worldDiscoveries: "corrupt" };
  await freshPage.locator("#backup-import").setInputFiles({
    name: "little-garden-invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(invalidBackup))
  });
  await freshPage.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("Dünya keşif kaydı geçersiz"),
    undefined,
    { timeout: 5000 }
  );
  assert.deepEqual(await readSavedState(freshPage), beforeInvalidImport,
    "Malformed backup import must leave the current IndexedDB save untouched.");

  const beforeCancelledImport = await readSavedState(freshPage);
  const cancelledDialog = freshPage.waitForEvent("dialog");
  await freshPage.locator("#backup-import").setInputFiles({
    name: "little-garden-cancelled.json",
    mimeType: "application/json",
    buffer: Buffer.from(backupJson)
  });
  const importConfirmation = await cancelledDialog;
  assert.equal(importConfirmation.type(), "confirm");
  await importConfirmation.dismiss();
  await freshPage.waitForTimeout(100);
  assert.deepEqual(await readSavedState(freshPage), beforeCancelledImport,
    "Dismissing backup replacement confirmation must preserve the current save.");

  freshPage.once("dialog", dialog => dialog.accept());
  await freshPage.locator("#backup-import").setInputFiles({
    name: "little-garden-roundtrip.json",
    mimeType: "application/json",
    buffer: Buffer.from(backupJson)
  });
  await freshPage.waitForFunction(
    () => document.querySelector("#toast")?.textContent.includes("geri yüklendi"),
    undefined,
    { timeout: 10000 }
  );
  const restored = await readSavedState(freshPage);
  for (const key of ["plots", "leaves", "seedInventory", "selectedSeed", "discoveredFlowers", "claimedMilestones", "decorInventory", "decorations", "catName", "letterOpened", "worldDiscoveries"]) {
    assert.deepEqual(restored[key], backupData[key], "Fresh-profile backup round-trip must preserve " + key + ".");
  }
  assert.equal(restored.cat.x, backupData.cat.x, "Cat X position must survive backup restore.");
  assert.equal(restored.cat.y, backupData.cat.y, "Cat Y position must survive backup restore.");
  assert.equal(await freshPage.evaluate(() => localStorage.getItem("little-garden-private-letter-v1")), null, "Private letter text must not transfer through a game backup.");
  assert.deepEqual(freshErrors, [], "Fresh-profile backup import must not produce uncaught browser errors.");
  assert.deepEqual(pageErrors, [], "The browser must not emit uncaught page errors.");

  console.log("Mobile browser gameplay, cat interactions, private letter editing and fresh-profile backup round-trip passed.");
} finally {
  if (freshContext) await freshContext.close();
  await context.close();
  await browser.close();
}
