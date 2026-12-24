const CACHE_NAME="little-garden-v30";
const APP_SHELL=["./","./index.html","./styles.css","./app.js","./action-fx.js","./manifest.webmanifest","./assets/icon.svg","./assets/icon-maskable.svg","./assets/icon-192.png","./assets/icon-512.png","./assets/icon-maskable-192.png","./assets/icon-maskable-512.png"];
async function precacheApp(){
  const cache=await caches.open(CACHE_NAME);
  await cache.addAll(APP_SHELL);
}
self.addEventListener("install",event=>{event.waitUntil(precacheApp().then(()=>self.skipWaiting()))});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("little-garden-")&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",event=>{if(event.request.method!=="GET")return;const url=new URL(event.request.url);if(url.origin!==self.location.origin)return;event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy))}return response}).catch(()=>caches.match("./index.html"))))});
