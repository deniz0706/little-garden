const CACHE_NAME="little-garden-v21";
const ASSET_MANIFEST="./assets/asset-manifest.json";
const APP_SHELL=["./","./index.html","./styles.css","./app.js","./manifest.webmanifest",ASSET_MANIFEST,"./assets/icon.svg","./assets/icon-maskable.svg","./assets/icon-192.png","./assets/icon-512.png","./assets/icon-maskable-192.png","./assets/icon-maskable-512.png"];
async function precacheApp(){
  const cache=await caches.open(CACHE_NAME);
  await cache.addAll(APP_SHELL);
  const response=await cache.match(ASSET_MANIFEST);
  if(!response)throw new Error("Asset manifest önbellekte bulunamadı.");
  const manifest=await response.json();
  if(manifest.schemaVersion!==1||!Array.isArray(manifest.assets))throw new Error("Asset manifest şeması geçersiz.");
  const urls=[...new Set(manifest.assets.map(asset=>{
    if(!asset||typeof asset.src!=="string"||!asset.src.startsWith("assets/")||asset.src.includes(".."))throw new Error("Geçersiz yerel asset yolu.");
    const url=new URL("./"+asset.src,self.location.href);
    if(url.origin!==self.location.origin)throw new Error("Uzak asset kaynağına izin verilmiyor.");
    return url.href;
  }))];
  if(urls.length)await cache.addAll(urls);
}
self.addEventListener("install",event=>{event.waitUntil(precacheApp().then(()=>self.skipWaiting()))});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("little-garden-")&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",event=>{if(event.request.method!=="GET")return;const url=new URL(event.request.url);if(url.origin!==self.location.origin)return;event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy))}return response}).catch(()=>caches.match("./index.html"))))});
