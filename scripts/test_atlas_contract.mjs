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

// The actual pilot uses a 7x2 grid and keeps absent clips on the procedural path.
const pilot=vm.runInNewContext(readFileSync("garden-atlas.js","utf8")+"\nGardenAtlas",{
  Image:class {constructor(){this.width=672;this.height=192}async decode(){assert.equal(this.src,"./assets/cat-pilot.webp")}}
});
assert.ok(await pilot.loadPilot());
assert.ok(pilot.has("cat.walk.1"));
assert.ok(pilot.has("cat.walk.3"));
assert.equal(pilot.has("cat.walk.2"),false);
assert.equal(pilot.has("cat.sleep.1"),false);
const painted={...ctx,beginPath(){},ellipse(){},fill(){}};
assert.ok(pilot.paint(painted,"cat.walk.1",p,2,0,.99));
assert.equal(args[1],576);
assert.ok(pilot.paint(painted,"cat.idle.3",p,2,0));
assert.equal(args[2],96);
assert.equal(depth,0);
const webp=readFileSync("assets/cat-pilot.webp");
assert.equal(webp.toString("ascii",0,4),"RIFF");
assert.equal(webp.toString("ascii",8,12),"WEBP");
assert.ok(webp.length<100000);
