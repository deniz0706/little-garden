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

async function focusIs(selector) {
  return page.locator(selector).evaluate(element => element === document.activeElement);
}

async function assertTouchTarget(selector, minimum = 44) {
  const size = await page.locator(selector).evaluate(element => {
    const rect = element.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  });
  assert.ok(size.width >= minimum && size.height >= minimum,
    selector + " must meet the " + minimum + "px touch target; got " + JSON.stringify(size));
}
async function assertContrast(selector, backgroundSelector) {
  const result = await page.locator(selector).evaluate((element, parentSelector) => {
    const foreground = getComputedStyle(element).color.match(/[\d.]+/g).slice(0, 3).map(Number);
    const backgroundElement = parentSelector ? element.closest(parentSelector) || document.querySelector(parentSelector) : element;
    const background = getComputedStyle(backgroundElement).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number);
    const luminance = channels => {
      const linear = channels.map(value => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return { ratio: (values[0] + 0.05) / (values[1] + 0.05), foreground: getComputedStyle(element).color, background: getComputedStyle(backgroundElement).backgroundColor };
  }, backgroundSelector);
  assert.ok(result.ratio >= 4.5,
    selector + " must meet 4.5:1 text contrast; got " + JSON.stringify(result));
}

try {
  await page.addInitScript(() => {
    localStorage.setItem("little-garden-save-v1", JSON.stringify({
      schemaVersion: 2, savedAt: Date.now(), plots: {}, leaves: 0,
      cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
      catName: "Access QA", letterOpened: false,
      seedInventory: [2, 2, 1, 0, 0, 0], selectedSeed: 0,
      discoveredFlowers: [], claimedMilestones: [],
      decorInventory: [1, 0, 0, 0, 0, 0, 0], decorations: [], worldDiscoveries: []
    }));
  });

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForSelector("#garden");

  await assertTouchTarget("#shop-open");
  await assertTouchTarget("#backup-open");
  await assertTouchTarget("#collection-open");
  await assertTouchTarget("#decor-open");
  await assertTouchTarget("#sound-toggle");
  await assertTouchTarget("#motion-toggle");
  await assertTouchTarget("#camera-home");
  await assertTouchTarget('.tool[data-tool="select"]');

  await page.locator("#shop-open").tap();
  await assertContrast("#shop-open");
  await assertContrast(".name-card p", ".name-card");
  await assertContrast("#seed-modal .seed-intro", "#seed-modal .seed-card");
  await assertContrast("#seed-modal .seed-row:first-child .seed-info small", "#seed-modal .seed-row:first-child");
  await assertContrast("#seed-modal .seed-row:first-child .seed-actions button:first-child", null);
  await assertContrast("#seed-close", null);
  await assertContrast("#backup-modal .backup-card p:not(.backup-kicker)", "#backup-modal .backup-card");
  await assertContrast("#backup-export", null);
  await assertContrast("#collection-modal .collection-intro", "#collection-modal .collection-card");
  await assertContrast("#collection-close", null);
  await assertContrast("#letter-modal .letter-paper .letter-actions .letter-edit", null);
  await assertContrast("#letter-close", null);
  await assertContrast("#letter-editor-modal .letter-editor-note", "#letter-editor-modal .letter-editor-card");
  await assertContrast("#letter-editor-save", null);
  await assertContrast('.tool[data-tool="select"]', ".toolbar");


  await page.locator("#seed-modal").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.querySelector("#seed-modal")?.contains(document.activeElement));
  const firstSeedButton = page.locator("#seed-list .seed-row").first().locator("button").first();
  assert.equal(await firstSeedButton.evaluate(element => element === document.activeElement), true,
    "Opening a dialog must move focus inside it.");
  await assertTouchTarget("#seed-list .seed-row:first-child button:first-child");
  await assertTouchTarget("#seed-close");

  await page.keyboard.press("Shift+Tab");
  assert.equal(await focusIs("#seed-close"), true,
    "Shift+Tab from the first dialog control must wrap to the last.");
  await page.keyboard.press("Tab");
  assert.equal(await firstSeedButton.evaluate(element => element === document.activeElement), true,
    "Tab from the last dialog control must wrap to the first.");

  await page.keyboard.press("Escape");
  await page.locator("#seed-modal").waitFor({ state: "hidden" });
  assert.equal(await focusIs("#shop-open"), true,
    "Escape must close the topmost dialog and restore focus to its opener.");

  await page.locator("#decor-open").tap();
  await page.locator("#decor-modal").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.querySelector("#decor-modal")?.contains(document.activeElement));
  await assertTouchTarget("#decor-list .seed-row:first-child button:first-child");
  await page.locator("#decor-close").tap();
  await page.locator("#decor-modal").waitFor({ state: "hidden" });
  assert.equal(await focusIs("#decor-open"), true,
    "Closing the decoration shop must restore focus to its opener.");

  await page.locator("#backup-open").tap();
  await page.locator("#backup-modal").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.querySelector("#backup-modal")?.contains(document.activeElement));
  await assertTouchTarget("#backup-export");
  await assertTouchTarget("#backup-close");
  await page.keyboard.press("Escape");
  await page.locator("#backup-modal").waitFor({ state: "hidden" });
  assert.equal(await focusIs("#backup-open"), true);

  await page.locator("#collection-open").tap();
  await page.locator("#collection-modal").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.querySelector("#collection-modal")?.contains(document.activeElement));
  await assertTouchTarget("#collection-close");
  await page.keyboard.press("Escape");
  await page.locator("#collection-modal").waitFor({ state: "hidden" });
  assert.equal(await focusIs("#collection-open"), true);

  await page.evaluate(() => document.querySelector("#letter-modal").classList.remove("hidden"));
  await page.waitForFunction(() => document.querySelector("#letter-modal")?.contains(document.activeElement));
  await page.locator("#letter-edit").tap();
  await page.locator("#letter-editor-modal").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.querySelector("#letter-editor-modal")?.contains(document.activeElement));
  assert.equal(await focusIs("#letter-editor-text"), true,
    "Opening the nested letter editor must preserve its explicit text focus.");
  await assertTouchTarget("#letter-edit");
  await assertTouchTarget("#letter-close");
  await assertTouchTarget("#letter-editor-save");
  await page.keyboard.press("Escape");
  await page.locator("#letter-editor-modal").waitFor({ state: "hidden" });
  await page.waitForTimeout(100);
  const restoredLetterFocus = await page.evaluate(() => ({
    id: document.activeElement?.id || "",
    tag: document.activeElement?.tagName || "",
    insideLetter: document.querySelector("#letter-modal")?.contains(document.activeElement) || false,
    letterModalHidden: document.querySelector("#letter-modal")?.classList.contains("hidden"),
    editorModalHidden: document.querySelector("#letter-editor-modal")?.classList.contains("hidden"),
    dialogs: [...document.querySelectorAll('[role="dialog"]')].map(dialog => ({
      id: dialog.id, hidden: dialog.classList.contains("hidden"), zIndex: getComputedStyle(dialog).zIndex
    }))
  }));
  assert.equal(restoredLetterFocus.id, "letter-edit",
    "Closing the nested editor must restore focus to the letter action; got " + JSON.stringify(restoredLetterFocus));
  await page.keyboard.press("Escape");
  await page.locator("#letter-modal").waitFor({ state: "hidden" });

  const sound = page.locator("#sound-toggle");
  const initialSound = await sound.getAttribute("aria-pressed");
  await sound.tap();
  assert.notEqual(await sound.getAttribute("aria-pressed"), initialSound,
    "Sound toggle must expose its current state through aria-pressed.");
  const motion = page.locator("#motion-toggle");
  const initialMotion = await motion.getAttribute("aria-pressed");
  await motion.tap();
  assert.notEqual(await motion.getAttribute("aria-pressed"), initialMotion,
    "Reduced-motion toggle must expose its current state through aria-pressed.");

  await page.locator('.tool[data-tool="hoe"]').tap();
  assert.equal(await page.locator('.tool[data-tool="hoe"]').getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator('.tool[data-tool="select"]').getAttribute("aria-pressed"), "false");
  assert.deepEqual(errors, [], "Dialog focus and touch-target checks must not emit uncaught browser errors.");

  console.log("Dialog focus entry/trap/restore, Escape handling, nested dialogs, touch targets and accessible toggle states passed.");
} finally {
  await context.close();
  await browser.close();
}
