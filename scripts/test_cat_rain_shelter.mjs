import {CatMotion,CatBehavior} from "./motion_fixture.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../app.js",import.meta.url),"utf8");
const start=source.indexOf("  function moveCat(){");
const end=source.indexOf("\n  function sanitizeBackupCat",start);
assert.notEqual(start,-1,"Kedi hareket işlevi bulunamadı.");
assert.notEqual(end,-1,"Kedi hareket işlevinin sonu bulunamadı.");

function createMoveCat(weather){
  const state={worldDiscoveries:[],weather,plots:{"7,7":{planted:true}},discoveredFlowers:[],decorations:[],cat:{x:7.3,y:7.2,targetX:7.3,targetY:7.2,moving:false,phase:0}};
  const hasButterflyVisitor=vm.runInNewContext("("+source.slice(source.indexOf("  function hasButterflyVisitor("),source.indexOf("\n  function butterflyPosition(")).trim()+")",{state});
  const butterflyPosition=vm.runInNewContext("("+source.slice(source.indexOf("  function butterflyPosition("),source.indexOf("\n  function drawButterfly(")).trim()+")");
  const fixedMath=Object.create(Math);fixedMath.random=()=>0;
  class TestDate extends Date {static now(){return 1000}}
  const recordWorldDiscovery=(id)=>{if(state.worldDiscoveries.includes(id))return false;state.worldDiscoveries.push(id);return true};
  const moveCat=vm.runInNewContext("("+source.slice(start,end).trim()+")",{state,recordWorldDiscovery,catVisitorReaction:null,catVisitorTarget:null,getAmbientMoment:()=>null,getAmbientCatVisitorTarget:()=>null,MAP_W:18,MAP_H:18,Math:fixedMath,Date:TestDate,hasButterflyVisitor,butterflyPosition,CatMotion,CatBehavior,isCatWalkableAt:()=>true});
  return {state,moveCat};
}

const rainy=createMoveCat("rainy");
rainy.moveCat();
assert.equal(rainy.state.cat.targetX,8.1,"Yağmurda kedi kulübe önünü hedeflemeli.");
assert.equal(rainy.state.cat.targetY,6.25);
rainy.state.cat.x=8.1;
rainy.state.cat.y=6.25;
rainy.moveCat();
assert.equal(rainy.state.cat.moving,false,"Kedi korunaklı alana vardığında durmalı.");
assert.equal(rainy.state.cat.mood,"sit","Kedi yağmurda kulübe önünde oturmalı.");
assert.equal(rainy.state.cat.moodUntil,10000,"Kedi burada kısa süre dinlenmeli.");

const sunny=createMoveCat("sunny");
sunny.moveCat();
assert.notEqual(sunny.state.cat.targetX,8.1,"Güneşli havada yağmur sığınağına gitmemeli.");
console.log("Kedinin yağmurda kulübe önüne sığınması ve normal havada dolaşması başarılı.");
