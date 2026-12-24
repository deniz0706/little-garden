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
  await canvas.tap({
    position: {
      x: box.width / 2 + (x - y) * 38,
      y: box.height * 0.43 + (x + y) * 19
    }
  });
}

async function tapCat() {
  const canvas = page.locator("#garden");
  const box = await canvas.boundingBox();
  assert.ok(box, "Garden canvas must be visible.");
  await canvas.tap({
    position: {
      x: box.width / 2 + (7.3 - 7.2) * 38,
      y: box.height * 0.43 + (7.3 + 7.2) * 19 - 9
    }
  });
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
    localStorage.setItem("little-garden-motion", "reduce");
    const key = "little-garden-save-v1";
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({
        schemaVersion: 2,
        savedAt: Date.now(),
        plots: {},
        leaves: 0,
        cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
        catName: "Cat QA",
        letterOpened: false,
        seedInventory: [2, 2, 1, 0, 0, 0],
        selectedSeed: 0,
        discoveredFlowers: [],
        claimedMilestones: [],
        decorInventory: [1, 0, 0, 0, 0, 0, 0],
        decorations: [{ x: 5, y: 5, type: 5 }],
        worldDiscoveries: []
      }));
    }
  });

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForSelector("#garden");
  await tapCat();
  await page.waitForFunction(() => document.querySelector("#toast")?.textContent.includes("ilk mırlama"));
  let saved = await readSave();
  assert.equal(saved.cat.pets, 1, "A player tap on the cat must count one interaction.");
  assert.deepEqual(saved.worldDiscoveries, ["first-purr"],
    "The first pet must record exactly one first-purr discovery.");

  await tapCat();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("little-garden-save-v1")).cat.pets === 2);
  saved = await readSave();
  assert.equal(saved.cat.pets, 2, "A second pet must remain responsive.");
  assert.deepEqual(saved.worldDiscoveries, ["first-purr"],
    "Repeated petting must not duplicate the first-purr discovery.");

  await page.reload({ waitUntil: "networkidle" });
  saved = await readSave();
  assert.equal(saved.cat.pets, 2, "Pet count must survive reload.");
  assert.deepEqual(saved.worldDiscoveries, ["first-purr"],
    "The first-purr discovery must survive reload.");

  await page.locator('.tool[data-tool="cat"]').tap();
  await tapTile(4, 4);
  await page.waitForFunction(() => document.querySelector("#toast")?.textContent.includes("sana doğru geliyor"));
  saved = await readSave();
  assert.equal(saved.cat.moving, true,
    "Selecting the cat tool and tapping a safe garden tile must start player-directed movement.");
  assert.equal(saved.cat.targetX, 4);
  assert.equal(saved.cat.targetY, 4);
  assert.match(await page.locator("#toast").textContent(), /Cat QA sana doğru geliyor/,
    "The player must receive clear, non-blocking feedback that the cat is coming.");

  await tapTile(5, 5);
  await page.waitForFunction(() => document.querySelector("#toast")?.textContent.includes("sana doğru geliyor"));
  saved = await readSave();
  assert.equal(saved.cat.targetX, 5,
    "The player must be able to direct the cat to the placed yarn toy to initiate play.");
  assert.equal(saved.cat.targetY, 5);
  assert.equal(saved.cat.moving, true,
    "Directing the cat to the yarn toy must not block the garden interaction.");
  assert.ok(saved.decorations.some(item => item.x === 5 && item.y === 5 && item.type === 5),
    "The player-directed play target must be the placed yarn toy.");
  assert.deepEqual(errors, [], "Cat interaction must not emit uncaught browser errors.");

  console.log("Player petting, first-purr discovery deduplication and reload persistence passed.");
} finally {
  await context.close();
  await browser.close();
}
