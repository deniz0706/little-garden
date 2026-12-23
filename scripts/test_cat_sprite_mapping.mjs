import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";

const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");
const manifest=JSON.parse(readFileSync(new URL("../assets/asset-manifest.json",import.meta.url),"utf8"));
const ids=new Set(manifest.assets.map(asset=>asset.id));
for(let i=1;i<=6;i++){
  const path=new URL(`../assets/cat/cat_variant_${String(i).padStart(2,"0")}.png`,import.meta.url);
  assert.ok(existsSync(path),`Kedi varyantı ${i} dosyası üretilmeli.`);
  const png=readFileSync(path);
  assert.equal(png.readUInt32BE(16),132,`Kedi varyantı ${i} genişliği 132 olmalı.`);
  assert.equal(png.readUInt32BE(20),111,`Kedi varyantı ${i} yüksekliği 111 olmalı.`);
}
for(const id of ["cat_idle","cat_walk","cat_sit","cat_sleep","cat_meow","cat_stretch","cat_leap","cat_pose_sit","cat_pose_leap","cat_variant_01","cat_variant_02","cat_variant_03","cat_variant_04","cat_variant_05","cat_variant_06","cottage"]){
  assert.ok(ids.has(id),`Manifestte ${id} sprite'ı bulunmalı.`);
}
assert.ok(!ids.has("cat_pose_sheet")&&!ids.has("cat_pose_variants"),
  "Kullanılmayan pose sheet atlasları manifestte tutulmamalı.");
assert.ok(app.includes('function house(x,y){if(drawWorldSprite("cottage",x,y,1,false))return;'),
  "Ev çizimi yeni cottage sprite'ını kullanmalı.");
const sources=readFileSync(new URL("./prepare_cat_sprites.py",import.meta.url),"utf8");
for(const suffix of ["eaed85c1.png","475383de.png","a754406d.png","1dc5695d.png","2448133d.png","8566cb89.png","b9cba12d.png","8170fc2b.png"]){
  assert.ok(sources.includes(suffix),`Kaynak sheet ${suffix} üretim betiğinde kullanılmalı.`);
}
const start=app.indexOf("  function cat(){");
const end=app.indexOf("\n  const DECOR_ASSET_IDS",start);
assert.notEqual(start,-1);
assert.notEqual(end,-1);
const state={cat:{x:8.1,y:6.25,mood:"idle",moving:false},weather:"sunny"};
const calls=[];
const cat=vm.runInNewContext("("+app.slice(start,end).trim()+")",{
  state,
  drawWorldSprite:(id)=>{calls.push(id);return true;},
  drawProceduralCat:()=>{throw new Error("Sprite yokken prosedürel çizime düşmemeli.");},
  Math
});
for(const [mood,expected] of [["idle","cat_idle"],["sit","cat_sit"],["sleep","cat_sleep"],["meow","cat_meow"],["stretch","cat_stretch"],["leap","cat_leap"]]){
  state.cat.mood=mood;state.cat.moving=false;state.weather="sunny";calls.length=0;cat();
  assert.equal(calls[0],expected,`${mood} durumunda doğru sprite seçilmeli.`);
}
state.cat.mood="sit";state.weather="rainy";calls.length=0;cat();
assert.equal(calls[0],"cat_pose_sit","Yağmurda kulübeye sığınan kedi ayrı oturma pozunu kullanmalı.");
state.cat.mood="idle";state.cat.moving=true;state.weather="sunny";calls.length=0;cat();
assert.equal(calls[0],"cat_walk","Hareket ederken yürüme döngüsü kullanılmalı.");
const fallbackCases=[
  ["idle",false,"cat_variant_01"],
  ["sit",false,"cat_variant_03"],
  ["sleep",false,"cat_variant_04"],
  ["meow",false,"cat_variant_06"],
  ["stretch",false,"cat_variant_05"],
  ["leap",false,"cat_pose_leap"],
  ["idle",true,"cat_variant_02"]
];
for(const [mood,moving,expected] of fallbackCases){
  state.cat.mood=mood;state.cat.moving=moving;state.weather="sunny";calls.length=0;
  const fallbackCat=vm.runInNewContext("("+app.slice(start,end).trim()+")",{
    state,
    drawWorldSprite:(id)=>{calls.push(id);return id===expected;},
    drawProceduralCat:()=>{throw new Error("Statik kedi yedeği varken prosedürel çizim kullanılmamalı.");},
    Math
  });
  fallbackCat();
  assert.equal(calls[1],expected,` ${mood} durumunda doğru statik yedek kullanılmalı.`);
}
state.cat.mood="sit";state.cat.moving=false;state.cat.x=8.1;state.cat.y=6.25;state.weather="rainy";calls.length=0;
let rainyCalls=0;
const rainyFallbackCat=vm.runInNewContext("("+app.slice(start,end).trim()+")",{
  state,
  drawWorldSprite:(id)=>{calls.push(id);rainyCalls++;return rainyCalls===2;},
  drawProceduralCat:()=>{throw new Error("Yağmur sığınağı pozunun statik yedeği bulunmalı.");},
  Math
});
rainyFallbackCat();
assert.equal(calls[1],"cat_pose_sit","Yağmur sığınağındaki oturma pozu statik yedekte de korunmalı.");
assert.ok(sources.includes('split_grid(loaded["pose"], columns=3, rows=1)'),"Pose sheet üç tam yükseklikte sütun olarak kesilmeli.");
assert.ok(sources.includes('save(normalized_pose[0], CAT_OUT / "cat_pose_leap.png")'),"Kelebekli sıçrama pozu ayrı sprite olarak üretilmeli.");
assert.ok(sources.includes('split_grid(loaded["variants"], columns=3, rows=2)'),"Altı varyantın tamamı 3x2 kaynaktan çıkarılmalı.");
console.log("Kedi kaynak düzenleri, altı varyant sprite'ı, animasyon durumları ve kulübe pozu doğrulandı.");
