const CACHE_NAME="little-garden-v46";
const APP_SHELL=["./","./index.html","./styles.css","./garden-render.js","./garden-life.js","./garden-design.js","./garden-economy.js","./garden-letters.js","./cat-motion.js","./garden-atlas.js","./garden-feedback.js","./cat-behavior.js","./app.js","./manifest.webmanifest","./assets/garden-art.webp","./assets/garden-tools.webp","./assets/icon.svg","./assets/icon-maskable.svg","./assets/icon-192.png","./assets/icon-512.png","./assets/icon-maskable-192.png","./assets/icon-maskable-512.png"];
async function precacheApp(){
  const cache=await caches.open(CACHE_NAME);
  await cache.addAll(APP_SHELL.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})));
}
self.addEventListener("install",event=>{event.waitUntil(precacheApp().then(()=>self.skipWaiting()))});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(/^little-garden-v\d+$/.test(key)&&key!==CACHE_NAME)await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

// Never put arbitrary same-origin requests, private files or query strings in
// the shell. An offline asset miss must never return a successful HTML page.
const shellURLs=new Set(APP_SHELL.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  url.search="";
  if(!shellURLs.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const cached=await cache.match(url.href);
    if(cached)return cached;
    try{return await fetch(request)}
    catch{
      if(request.mode==="navigate")return await cache.match("./index.html")||Response.error();
      return Response.error();
    }
  })());
});
