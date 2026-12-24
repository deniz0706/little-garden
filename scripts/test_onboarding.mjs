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
  const position = {
    x: box.width / 2 + (x - y) * 38,
    y: box.height * 0.43 + (x + y) * 19
  };
  assert.ok(position.x > 0 && position.x < box.width, "Tile X must be visible.");
  assert.ok(position.y > 0 && position.y < box.height, "Tile Y must be visible.");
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
    if (!localStorage.getItem("little-garden-save-v1")) {
      localStorage.setItem("little-garden-save-v1", JSON.stringify({
        schemaVersion: 2,
        savedAt: Date.now(),
        plots: {},
        leaves: 0,
        cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
        catName: "",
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
  await page.locator("#cat-name-modal").waitFor({ state: "visible" });
  assert.equal(await page.locator("#hint").isVisible(), false,
    "The planting hint must wait until the cat-naming introduction is complete.");

  await page.locator("#cat-name-input").fill("Misket");
  await page.locator("#cat-name-save").tap();
  await page.locator("#cat-name-modal").waitFor({ state: "hidden" });
  await page.waitForFunction(() => document.querySelector("#hint")?.classList.contains("hide") === false);
  assert.match(await page.locator("#hint-text").textContent(), /Toprak aracını seç/,
    "A first-time player should receive a clear first action.");

  await page.locator('.tool[data-tool="hoe"]').tap();
  assert.match(await page.locator("#hint-text").textContent(), /ekim yatağına dokun/,
    "Selecting the hoe should turn the hint into the next small action.");
  await tapTile(6, 10);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("little-garden-save-v1")).plots["6,10"]?.tilled === true);
  assert.match(await page.locator("#hint-text").textContent(), /Tohum aracını seç/,
    "Preparing the bed should advance the hint to seed selection.");

  await page.locator('.tool[data-tool="seed"]').tap();
  assert.match(await page.locator("#hint-text").textContent(), /Hazır toprağa dokun/,
    "Selecting a seed should explain the next action.");
  await tapTile(6, 10);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("little-garden-save-v1")).plots["6,10"]?.planted === true);
  await page.waitForFunction(() => document.querySelector("#hint")?.classList.contains("hide"));
  let saved = await readSave();
  assert.equal(saved.catName, "Misket");
  assert.equal(saved.plots["6,10"].planted, true);
  assert.equal(saved.seedInventory[0], 1);
  assert.ok(!Object.keys(saved).some(key => /onboard|hintDismiss/i.test(key)),
    "Onboarding must not add persistent save fields or require a schema migration.");

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("#garden");
  await page.waitForTimeout(500);
  const returningState = await page.evaluate(() => ({
    count: document.querySelector("#plant-count")?.textContent || null,
    nameModalHidden: document.querySelector("#cat-name-modal")?.classList.contains("hidden"),
    fallback: JSON.parse(localStorage.getItem("little-garden-save-v1") || "null")
  }));
  assert.match(returningState.count || "", /1 çiçek/,
    "Returning visit must restore the planted flower; diagnostic state: " + JSON.stringify(returningState));
  assert.equal(returningState.nameModalHidden, true,
    "Returning players must not see the cat-naming introduction again.");
  assert.equal(await page.locator("#hint").isVisible(), false,
    "A completed first-plant hint must not replay on a returning visit.");

  const dismissContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    serviceWorkers: "block"
  });
  const dismissPage = await dismissContext.newPage();
  await dismissPage.addInitScript(() => {
    localStorage.setItem("little-garden-save-v1", JSON.stringify({
      schemaVersion: 2, savedAt: Date.now(), plots: {}, leaves: 0,
      cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
      catName: "Luna", letterOpened: false, seedInventory: [2, 2, 1, 0, 0, 0],
      selectedSeed: 0, discoveredFlowers: [], claimedMilestones: [],
      decorInventory: [1, 0, 0, 0, 0, 0, 0], decorations: [], worldDiscoveries: []
    }));
  });
  await dismissPage.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await dismissPage.waitForFunction(() => document.querySelector("#hint")?.classList.contains("hide") === false);
  await dismissPage.locator("#hint-dismiss").tap();
  assert.equal(await dismissPage.locator("#hint").isVisible(), false,
    "The first-visit hint must be dismissible without blocking the garden.");
  await dismissContext.close();

  assert.deepEqual(errors, [], "Onboarding must not emit uncaught browser errors.");
  console.log("First visit, cat naming, dismissible step-by-step planting hints and returning-player suppression passed.");
} finally {
  await context.close();
  await browser.close();
}
