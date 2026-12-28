import { gardenPosition } from "./garden_position.mjs";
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
const privateLetterText = crypto.randomUUID();
onlinePage.on("pageerror", error => errors.push(error.message));
await onlinePage.addInitScript(({ privateLetterText }) => {
  if (!localStorage.getItem("little-garden-save-v1")) {
    localStorage.setItem("little-garden-save-v1", JSON.stringify({
      schemaVersion: 2, savedAt: Date.now(), plots: {}, leaves: 0,
      cat: { x: 7.3, y: 7.2, phase: 0, targetX: 7.3, targetY: 7.2, moving: false, pets: 0 },
      catName: "Offline QA", letterOpened: false,
      seedInventory: [2, 2, 1, 0, 0, 0], selectedSeed: 0,
      discoveredFlowers: [], claimedMilestones: [],
      decorInventory: [1, 0, 0, 0, 0, 0, 0], decorations: [], worldDiscoveries: []
    }));
  }
  if (!localStorage.getItem("little-garden-private-letter-v1")) {
    localStorage.setItem("little-garden-private-letter-v1", privateLetterText);
  }
}, { privateLetterText });

async function openMailbox(page) {
  await page.locator("#cat-name-modal").waitFor({ state: "hidden" });
  const canvas = page.locator("#garden");
  const rect = await canvas.boundingBox();
  const point = await gardenPosition(canvas, 6.1, 7.7, -22);
  const target = { x: rect.x + point.x, y: rect.y + point.y };
  // Use a mouse click at the exact centre of the mailbox's hit region. This
  // avoids touch-coordinate rounding at the edge on mobile emulation.
  await page.mouse.click(target.x, target.y);
  try {
    await page.locator("#letter-modal").waitFor({ state: "visible", timeout: 5000 });
  } catch {
    const debug = await page.evaluate(() => ({
      catModalHidden: document.querySelector("#cat-name-modal")?.classList.contains("hidden"),
      canvas: (() => { const r = document.querySelector("#garden").getBoundingClientRect(); return { left:r.left,top:r.top,width:r.width,height:r.height }; })(),
      toast: document.querySelector("#toast")?.textContent || "",
      catName: JSON.parse(localStorage.getItem("little-garden-save-v1") || "null")?.catName
    }));
    throw new Error("Mailbox tap did not open the letter: " + JSON.stringify({ target, debug }));
  }
}
try {
  const origin = "http://127.0.0.1:4173/";
  await onlinePage.goto(origin, { waitUntil: "networkidle" });
  await onlinePage.waitForSelector("#garden");
  await onlinePage.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return Boolean(registration?.active);
  }, undefined, { timeout: 15000 });
  await onlinePage.reload({ waitUntil: "networkidle" });
  await onlinePage.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 10000 });
  await onlinePage.waitForFunction(()=>GardenAtlas.has("terrain.grass")&&GardenAtlas.has("cat.walk.6"),undefined,{timeout:10000});
  const catBounds=await onlinePage.evaluate(()=>{
    const c=document.createElement("canvas");c.width=c.height=96;const context=c.getContext("2d");const bounds=[];
    for(let d=0;d<8;d++)for(const phase of [0,.25,.5,.75]){
      context.clearRect(0,0,96,96);GardenAtlas.paint(context,"cat.walk."+d,{x:48,y:76},2,0,phase);
      const data=context.getImageData(0,0,96,96).data;let top=96,bottom=-1;
      for(let y=0;y<96;y++)for(let x=0;x<96;x++)if(data[(y*96+x)*4+3]>105){top=Math.min(top,y);bottom=Math.max(bottom,y)}
      bounds.push({height:bottom-top+1,bottom});
    }
    return bounds;
  });
  assert.ok(catBounds.every(b=>b.height>=60&&b.height<=73&&b.bottom>=78&&b.bottom<=81),"Painted walk frames must stay aligned in size and ground contact: "+JSON.stringify(catBounds));

  const cacheAudit = await onlinePage.evaluate(async () => {
    const names = await caches.keys();
    const cacheName = names.find(name => /^little-garden-v\d+$/.test(name));
    if (!cacheName) return { cacheName: null, missing: ["versioned cache"] };
    const cache = await caches.open(cacheName);
    const required = [
      "./", "./index.html", "./styles.css", "./garden-life.js", "./garden-design.js", "./garden-render.js", "./garden-economy.js", "./garden-letters.js", "./cat-motion.js", "./garden-atlas.js", "./garden-feedback.js", "./cat-behavior.js", "./app.js", "./manifest.webmanifest",
      "./assets/garden-art.webp", "./assets/garden-tools.webp", "./assets/icon.svg", "./assets/icon-maskable.svg",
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
  const cachedLetterAudit = await onlinePage.evaluate(async () => {
    const names = await caches.keys();
    const cache = await caches.open(names.find(name => /^little-garden-v\d+$/.test(name)));
    const requests = await cache.keys();
    const bodies = await Promise.all(requests.map(async request => (await cache.match(request)).text()));
    return bodies.join("\n");
  });
  assert.equal(cachedLetterAudit.includes(privateLetterText), false,
    "Custom letter wording must never enter the service-worker app-shell cache.");
  await openMailbox(onlinePage);
  assert.ok(await onlinePage.evaluate(()=>document.querySelector("#letter-state").textContent===GardenLetters.welcome &&
    !document.body.textContent.includes(GardenLetters.meadow)));
  await onlinePage.locator("#letter-close").tap();

  await onlinePage.evaluate(async()=>{
    await fetch("./README.md?uncached");
    await fetch("./app.js?revision-test");
  });
  assert.ok(await onlinePage.evaluate(async()=>{
    const cache=await caches.open((await caches.keys()).find(name=>/^little-garden-v\d+$/.test(name)));
    return (await cache.keys()).every(request=>!request.url.includes("?")&&!request.url.includes("README"));
  }),"Only the shell can be cached.");
  await onlinePage.close();
  await context.setOffline(true);
  const offlinePage = await context.newPage();
  offlinePage.on("pageerror", error => errors.push(error.message));
  await offlinePage.goto(origin, { waitUntil: "domcontentloaded", timeout: 15000 });
  await offlinePage.waitForSelector("#garden", { timeout: 10000 });
  await offlinePage.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 10000 });
  await offlinePage.waitForFunction(()=>GardenAtlas.has("house.front")&&GardenAtlas.has("cat.sleep.2"),undefined,{timeout:10000});
  assert.equal(await offlinePage.evaluate(() => navigator.onLine), false, "The cold launch must happen while the browser is offline.");
  assert.ok(await offlinePage.locator("#leaf-count").isVisible(), "The game HUD must render offline.");
  assert.ok(await offlinePage.locator("#install-toggle").isVisible(), "The PWA shell must remain interactive offline.");
  await openMailbox(offlinePage);
  assert.ok(await offlinePage.evaluate(()=>document.querySelector("#letter-state").textContent===GardenLetters.welcome &&
    !document.body.textContent.includes(GardenLetters.meadow)));
  await offlinePage.locator("#letter-close").tap();
  assert.equal(await offlinePage.evaluate(async()=>{
    try{return (await fetch("./missing.js")).ok}catch{return false}
  }),false,"An offline missing script must not receive the index page.");
  await offlinePage.goto(origin+"?home", {waitUntil:"domcontentloaded",timeout:15000});
  await offlinePage.waitForFunction(()=>typeof document.querySelector("#garden")?.projectGardenPoint==="function");
  await offlinePage.reload({ waitUntil: "domcontentloaded", timeout: 15000 });
  await offlinePage.waitForSelector("#garden", { timeout: 10000 });
  assert.equal(await offlinePage.evaluate(() => navigator.onLine), false, "Offline reload must remain offline.");
  await openMailbox(offlinePage);
  assert.ok(await offlinePage.evaluate(()=>document.querySelector("#letter-state").textContent===GardenLetters.welcome &&
    !document.body.textContent.includes(GardenLetters.meadow)));
  assert.equal(await offlinePage.evaluate(() => localStorage.getItem("little-garden-private-letter-v1")), privateLetterText,
    "Private letter text must remain in local browser storage, not the app-shell cache.");
  await offlinePage.evaluate(()=>{
    const key="little-garden-save-v1", save=JSON.parse(localStorage.getItem(key));
    save.discoveredFlowers=[0,1,2,3,4,5];
    save.savedAt=Date.now()+1000;
    localStorage.setItem(key,JSON.stringify(save));
  });
  await offlinePage.reload({waitUntil:"domcontentloaded"});
  await offlinePage.locator("#mailbox-open").tap();
  assert.ok(await offlinePage.evaluate(()=>document.querySelector("#meadow-note").textContent===GardenLetters.meadow));
  assert.equal(await offlinePage.isVisible("#meadow-note"),true);
  assert.deepEqual(errors, [], "Offline cold launch and reload must not produce uncaught page errors.");

  console.log("PWA versioned cache, offline cold launch and offline reload passed.");
} finally {
  await context.close();
  await browser.close();
}
