import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../app.js",import.meta.url),"utf8");
const start=source.indexOf("  function clampCamera(");
const end=source.indexOf("\n  // Shared 2.5D contract",start);
assert.notEqual(start,-1,"Kamera sınır fonksiyonu bulunamadı.");
assert.notEqual(end,-1,"Kamera sınır fonksiyonu sonu bulunamadı.");
const clampCamera=vm.runInNewContext("("+source.slice(start,end).trim()+")",{
  MAP_W:15,MAP_H:15,TILE_W:76,TILE_H:38,
  canvas:{clientWidth:900,clientHeight:700}
});

const bounds={minX:-570,maxX:570,minY:-19,maxY:551};
for(const [width,height] of [[360,640],[390,844],[900,700],[1180,820]]){
  for(const zoom of [.65,.8,1,1.25,1.5]){
    for(const pan of [
      {x:-100000,y:-100000},
      {x:100000,y:100000},
      {x:0,y:0}
    ]){
      const camera=clampCamera({...pan,zoom},width,height);
      assert.ok(camera.x>-10000&&camera.x<10000);
      assert.ok(camera.y>-10000&&camera.y<10000);
      const left=bounds.minX*zoom+camera.x+width/2;
      const right=bounds.maxX*zoom+camera.x+width/2;
      const top=bounds.minY*zoom+camera.y+height*.43;
      const bottom=bounds.maxY*zoom+camera.y+height*.43;
      if((bounds.maxX-bounds.minX)*zoom<=width){
        assert.ok(left>=-1e-8&&right<=width+1e-8,`Map X must stay fully visible at ${width}x${height}, zoom ${zoom}.`);
      }else{
        assert.ok(left<=1e-8&&right>=width-1e-8,`Viewport X must stay over the map at ${width}x${height}, zoom ${zoom}.`);
      }
      if((bounds.maxY-bounds.minY)*zoom<=height){
        assert.ok(top>=-1e-8&&bottom<=height+1e-8,`Map Y must stay fully visible at ${width}x${height}, zoom ${zoom}.`);
      }else{
        assert.ok(top<=1e-8&&bottom>=height-1e-8,`Viewport Y must stay over the map at ${width}x${height}, zoom ${zoom}.`);
      }
    }
  }
}
const bounded=clampCamera({x:1e6,y:-1e6,zoom:9},390,844);
assert.equal(bounded.zoom,1.5,"Zoom must remain inside the existing supported range.");
assert.ok(source.includes("clampCamera(state.camera);draw()"),"Pan/zoom and resize must apply camera bounds.");
console.log("Kamera sınırları: 4 viewport, 5 zoom seviyesi ve iki pan ucu başarılı.");
