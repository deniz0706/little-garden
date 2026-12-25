import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  serviceWorkers: "block"
});
const page = await context.newPage();
let mainFrameNavigations = 0;
page.on("framenavigated", frame => {
  if (frame === page.mainFrame()) mainFrameNavigations++;
});

try {
  await page.addInitScript(() => {
    window.__canvasClears = [];
    const originalClearRect = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function(x, y, width, height) {
      const transform = this.getTransform();
      window.__canvasClears.push({
        x, y, width, height,
        a: transform.a, b: transform.b, c: transform.c, d: transform.d,
        e: transform.e, f: transform.f,
        canvasWidth: this.canvas.width,
        canvasHeight: this.canvas.height
      });
      return originalClearRect.call(this, x, y, width, height);
    };
    const key = "little-garden-save-v1";
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({
        schemaVersion: 1, savedAt: Date.now(), plots: {}, leaves: 0,
        cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
        catName: "Canvas QA", letterOpened: false,
        seedInventory: [2, 2, 1, 0, 0, 0], selectedSeed: 0,
        discoveredFlowers: [], decorInventory: [1, 0, 0, 0], decorations: []
      }));
    }
  });
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForSelector("#garden");
  const bootTime = await page.evaluate(() => performance.timeOrigin);
  const initialNavigationCount = mainFrameNavigations;

  for (const tool of ["select", "hoe", "seed", "water", "cat", "decor", "move", "select"]) {
    await page.locator('.tool[data-tool="' + tool + '"]').click();
    assert.equal(await page.evaluate(() => performance.timeOrigin), bootTime,
      "Selecting a toolbar tool must not reload/reinitialize the page.");
    assert.equal(mainFrameNavigations, initialNavigationCount,
      "Toolbar selection must not navigate the main frame.");
  }

  const canvas = page.locator("#garden");
  const box = await canvas.boundingBox();
  assert.ok(box, "Garden canvas must be visible.");
  await page.mouse.move(box.x + box.width * .48, box.y + box.height * .55);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .58, box.y + box.height * .62, { steps: 5 });
  await page.mouse.up();

  const clears = await page.evaluate(() => window.__canvasClears);
  assert.ok(clears.length >= 3, "Initial render, toolbar changes and camera pan must clear frames.");
  for (const frame of clears) {
    assert.deepEqual(
      [frame.a, frame.b, frame.c, frame.d, frame.e, frame.f],
      [1, 0, 0, 1, 0, 0],
      "Canvas must be cleared under the identity transform."
    );
    assert.deepEqual(
      [frame.x, frame.y, frame.width, frame.height],
      [0, 0, frame.canvasWidth, frame.canvasHeight],
      "Every frame clear must cover the entire backing store, not only CSS-pixel dimensions."
    );
  }
  assert.equal(await page.evaluate(() => performance.timeOrigin), bootTime,
    "Panning after toolbar selection must not reload the page.");
  assert.equal(mainFrameNavigations, initialNavigationCount,
    "Panning after toolbar selection must not navigate the main frame.");
  console.log("Toolbar stability and full-backing-store Canvas clearing passed.");
} finally {
  await browser.close();
}
