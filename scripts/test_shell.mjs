import vm from "node:vm";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html=readFileSync("index.html","utf8");
const scope="https://example.org/little-garden/";
const handlers={};
let batch;
const cache={addAll(requests){assert.equal(batch,undefined);batch=requests}};
vm.runInNewContext(readFileSync("sw.js","utf8"),{
  URL, Request, caches:{open:async()=>cache},
  self:{registration:{scope},skipWaiting(){},addEventListener(k,f){handlers[k]=f}}
});
let installed;
handlers.install({waitUntil(p){installed=p}});
await installed;
const expected=["./","./index.html","./styles.css","./manifest.webmanifest",
  ...Array.from(html.matchAll(/<script[^>]+src="([^"]+)"/g),m=>m[1]),
  ...["garden-art.webp","garden-tools.webp","icon.svg","icon-maskable.svg","icon-192.png","icon-512.png","icon-maskable-192.png","icon-maskable-512.png"].map(f=>"assets/"+f)];
assert.deepEqual(Array.from(batch,r=>r.url).sort(),expected.map(path=>new URL(path,scope).href).sort());
assert.ok(batch.every(r=>r.cache==="reload"&&r.method==="GET"));
