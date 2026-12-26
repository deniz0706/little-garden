import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const life=vm.runInNewContext(readFileSync(new URL("../garden-life.js",import.meta.url),"utf8")+"\nGardenLife");
assert.equal(life.profiles.length,6);
assert.equal(new Set(life.profiles.map(p=>p.shape)).size,6);
for(const [type,{partner}] of life.profiles.entries()){
  const plots={"5,10":{planted:true,type},"6,10":{planted:true,type:partner}};
  assert.ok(life.paired(plots,5,10,type));
  assert.ok(life.paired(plots,6,10,partner));
  assert.deepEqual([...life.pollinator({"8,12":{planted:true,type:0},...plots})],[5,10]);
  plots["6,10"].planted=false;
  assert.equal(life.paired(plots,5,10,type),false);
}
assert.equal(life.habitat(5,10),"bank");
assert.equal(life.habitat(7,10),"sun");
assert.equal(life.habitat(8,12),"shade");

for(const type of [0,2]){
  const garden={decorations:[{type:1,x:1,y:2},{type,x:2,y:3}],plots:{},discoveredFlowers:[]};
  const note=life.projects(garden)[0];
  assert.match(note,/Sessiz köşe/);
  assert.equal(life.projects(JSON.parse(JSON.stringify(garden)))[0],note);
  garden.decorations[1].x=12;
  assert.equal(life.projects(garden).length,0);
}

for(const [name,first,second] of [
  ["Ev yolu",[{x:10,y:7,type:0},{x:9,y:8,type:2}],[{x:10,y:7,type:3},{x:9,y:8,type:0}]],
  ["Gölet kıyısı",[{x:1,y:7,type:3},{x:1,y:6,type:0}],[{x:2,y:5,type:2},{x:3,y:5,type:0}]]
]){
  for(const decorations of [first,second]){
    const state={decorations,plots:{},discoveredFlowers:[]};
    assert.ok(life.projects(state).some(note=>note.startsWith(name)));
    state.decorations.pop();
    assert.ok(!life.projects(state).some(note=>note.startsWith(name)));
  }
}
for(const x of [6,8]){
  const state={plots:{"7,3":{planted:true},[x+",3"]:{planted:true}},decorations:[],discoveredFlowers:[0,1,2,3,4]};
  assert.equal(life.projects(state).length,0);
  state.discoveredFlowers.push(5);
  assert.match(life.projects(state)[0],/Çayır/);
  delete state.plots["7,3"];
  state.decorations.push({x:7,y:2,type:0});
  assert.match(life.projects(state)[0],/Çayır/);
}
assert.match(life.projects({decorations:[{x:4,y:10,type:0}],plots:{"5,10":{planted:true}},discoveredFlowers:[]})[0],/Gölet kıyısı/);
