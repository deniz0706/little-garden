import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
  serviceWorkers: "allow"
});
const onlinePage = await context.newPage();
const errors = [];
onlinePage.on("pageerror", error => errors.push(error.message));

try {
  const origin = "http://127.0.0.1:4173/";
  await onlinePage.goto(origin, { waitUntil: "networkidle" });
  await onlinePage.waitForSelector("#garden");
  await onlinePage.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return Boolean(registration?.active);
  }, undefined, { timeout: 15000 });
  await onlinePage.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 10000 });
  await onlinePage.reload({ waitUntil: "networkidle" });
  await onlinePage.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 10000 });

  const cacheAudit = await onlinePage.evaluate(async () => {
    const names = await caches.keys();
    const cacheName = names.find(name => /^little-garden-v\d+$/.test(name));
    if (!cacheName) return { cacheName: null, missing: ["versioned cache"] };
    const cache = await caches.open(cacheName);
    const required = [
      "./", "./index.html", "./styles.css", "./app.js", "./manifest.webmanifest",
      "./assets/icon.svg", "./assets/icon-maskable.svg",
      "./assets/icon-192.png", "./assets/icon-512.png",
      "./assets/icon-maskable-192.png", "./assets/icon-maskable-512.png"
    ];
    const missing = [];
    for (const path of required) {
      const response = await cache.match(new URL(path, location.href).href);
      if (!response) missing.push(path);
    }
    return { cacheName, missing };
  });
  assert.ok(cacheAudit.cacheName, "A versioned Little Garden service-worker cache must exist.");
  assert.deepEqual(cacheAudit.missing, [], "The complete PWA app shell and install icons must be cached.");

  await context.setOffline(true);
  const offlinePage = await context.newPage();
  offlinePage.on("pageerror", error => errors.push(error.message));
  await offlinePage.goto(origin, { waitUntil: "domcontentloaded", timeout: 15000 });
  await offlinePage.waitForSelector("#garden", { timeout: 10000 });
  await offlinePage.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 10000 });
  assert.equal(await offlinePage.evaluate(() => navigator.onLine), false, "The cold launch must happen while the browser is offline.");
  assert.ok(await offlinePage.locator("#leaf-count").isVisible(), "The game HUD must render offline.");
  assert.ok(await offlinePage.locator("#install-toggle").isVisible(), "The PWA shell must remain interactive offline.");
  await offlinePage.reload({ waitUntil: "domcontentloaded", timeout: 15000 });
  await offlinePage.waitForSelector("#garden", { timeout: 10000 });
  assert.equal(await offlinePage.evaluate(() => navigator.onLine), false, "Offline reload must remain offline.");
  assert.deepEqual(errors, [], "Offline cold launch and reload must not produce uncaught page errors.");

  console.log("PWA versioned cache, offline cold launch and offline reload passed.");
} finally {
  await context.close();
  await browser.close();
}
