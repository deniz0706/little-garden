import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const atlas=vm.runInNewContext(readFileSync("garden-atlas.js","utf8")+"\nGardenAtlas");
const image={width:192,height:96};
const clip={frames:[[0,0,96,96,48,76],[96,0,96,96,48,76]],scale:2,ms:100};
const p={x:40,y:80};
let depth=0,args;
const ctx={save(){depth++},restore(){depth--},drawImage(...values){args=values}};
assert.equal(atlas.paint(ctx,"cat",p,2,0),false);
atlas.install(image,{cat:clip,"tree.front":clip,"tree.rear":clip});
assert.throws(()=>atlas.install(image,{"tree.rear":clip}),/Incomplete/);
assert.throws(()=>atlas.install(image,{bad:{...clip,frames:[[0,1,96,96,48,76]]}}),/Outside/);
assert.ok(atlas.paint(ctx,"cat",p,2,120));
assert.deepEqual(args,[image,96,0,96,96,-8,4,96,96]);
assert.ok(atlas.paint(ctx,"cat",p,2,120,.1));assert.equal(args[1],0);
assert.equal(atlas.direction(-Math.PI/4),7);
assert.equal(await atlas.load("https://example.org/a.png",{}),false);
assert.equal(atlas.paint({...ctx,drawImage(){throw Error()}}, "cat",p,2,0),false);
assert.equal(depth,0);

// All cat states and eight direction keys must be present, with one scale and anchor.
const actual=vm.runInNewContext(readFileSync("garden-atlas.js","utf8")+"\nGardenAtlas",{
 Image:class{constructor(){this.width=1536;this.height=1108}async decode(){assert.equal(this.src,"./assets/garden-art.webp")}}
});
assert.ok(await actual.loadArt());
const painted={...ctx,beginPath(){},ellipse(){},fill(){}};
for(const clip of ["idle","walk","sit","sleep","stretch","drink","play","sniff","pet","watch"])for(let d=0;d<8;d++){
 const key="cat."+clip+"."+d;
 assert.ok(actual.has(key),key);
 for(const phase of [0,.25,.5,.75,.99]){
  assert.ok(actual.paint(painted,key,p,2,0,clip==="walk"?phase:null));
  assert.deepEqual(args.slice(5),[-8,4,96,96],key+" same destination rectangle");
 }
}
for(const key of ["terrain.grass","terrain.path","soil.bare","soil.prepared","soil.wet","house.rear","house.front","tree.rear","tree.front","gate.closed","gate.open","seed","lily","reeds"])assert.ok(actual.has(key),key);
for(let species=0;species<6;species++)for(let stage=1;stage<=4;stage++)assert.ok(actual.has("flower."+species+"."+stage));
for(let i=0;i<7;i++)assert.ok(actual.has("decor."+i));
assert.equal(depth,0);
for(const path of ["assets/garden-art.webp","assets/garden-tools.webp"]){const webp=readFileSync(path);assert.equal(webp.toString("ascii",0,4),"RIFF");assert.equal(webp.toString("ascii",8,12),"WEBP");assert.ok(webp.length<350000)}
