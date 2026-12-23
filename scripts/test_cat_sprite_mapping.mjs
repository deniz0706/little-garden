import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");
const manifest=JSON.parse(readFileSync(new URL("../assets/asset-manifest.json",import.meta.url),"utf8"));
const ids=new Set(manifest.assets.map(asset=>asset.id));
for(const id of ["cat_idle","cat_walk","cat_sit","cat_sleep","cat_meow","cat_stretch","cat_leap","cat_pose_sit","cottage"]){
  assert.ok(ids.has(id),`Manifestte ${id} sprite'ı bulunmalı.`);
}
const sources=readFileSync(new URL("./prepare_cat_sprites.py",import.meta.url),"utf8");
for(const suffix of ["eaed85c1.png","475383de.png","a754406d.png","1dc5695d.png","2448133d.png","8566cb89.png","b9cba12d.png","8170fc2b.png"]){
  assert.ok(sources.includes(suffix),`Kaynak sheet ${suffix} üretim betiğinde kullanılmalı.`);
}
const start=app.indexOf("  function cat(){");
const end=app.indexOf("\n  const DECOR_ASSET_IDS",start);
assert.notEqual(start,-1);
assert.notEqual(end,-1);
const calls=[];
const cat=vm.runInNewContext("("+app.slice(start,end).trim()+")",{
  state:{cat:{x:4,y:5,mood:"idle",moving:false},weather:"sunny"},
  drawWorldSprite:(id)=>{calls.push(id);return true;},
  drawProceduralCat:()=>{throw new Error("Sprite yokken prosedürel çizime düşmemeli.");},
  Math
});
for(const [mood,expected] of [["idle","cat_idle"],["sit","cat_sit"],["sleep","cat_sleep"],["meow","cat_meow"],["stretch","cat_stretch"],["leap","cat_leap"]]){
  calls.length=0;
  const c=vm.runInNewContext("({x:4,y:5,mood,moving:false})",{mood});
  // The production function closes over state, so update its shared state.
  vm.runInNewContext("state.cat.mood = mood",{state:vm.runInNewContext("state",{state:{cat:{},weather:"sunny"}}),mood});
}
console.log("Kedi sprite manifest ve animasyon kaynakları kontrol edildi.");
