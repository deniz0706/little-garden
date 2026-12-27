import {CatMotion,CatBehavior} from "./motion_fixture.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../app.js",import.meta.url),"utf8");
const start=source.indexOf("  function moveCat(){");
const end=source.indexOf("\n  function sanitizeBackupCat",start);
assert.notEqual(start,-1,"Kedi hareket işlevi bulunamadı.");
assert.notEqual(end,-1,"Kedi hareket işlevinin sonu bulunamadı.");
const state={worldDiscoveries:[],cat:{x:7.3,y:7.2,targetX:7.3,targetY:7.2,moving:false,phase:0},plots:{"7,7":{planted:true}},discoveredFlowers:[]};
const hasButterflyVisitor=vm.runInNewContext("("+source.slice(source.indexOf("  function hasButterflyVisitor("),source.indexOf("\n  function butterflyPosition(")).trim()+")",{state});
  const butterflyPosition=vm.runInNewContext("("+source.slice(source.indexOf("  function butterflyPosition("),source.indexOf("\n  function drawButterfly(")).trim()+")");
const fixedMath=Object.create(Math);fixedMath.random=()=>0;
class TestDate extends Date {static now(){return 1000}}
const recordWorldDiscovery=(id)=>{if(state.worldDiscoveries.includes(id))return false;state.worldDiscoveries.push(id);return true};
  const moveCat=vm.runInNewContext("("+source.slice(start,end).trim()+")",{state,recordWorldDiscovery,catVisitorReaction:null,catVisitorTarget:null,getAmbientMoment:()=>null,getAmbientCatVisitorTarget:()=>null,MAP_W:18,MAP_H:18,Math:fixedMath,Date:TestDate,hasButterflyVisitor,butterflyPosition,CatMotion,CatBehavior,isCatWalkableAt:()=>true});

moveCat();
assert.equal(state.cat.moving,true,"Kedi ekili bir çiçeğe doğru yola çıkmalı.");
assert.equal(state.cat.targetX,7.45,"Hedef çiçeğin yanındaki güvenli kare olmalı.");
assert.equal(state.cat.targetY,7.25);
state.cat.x=state.cat.targetX;
state.cat.y=state.cat.targetY;
moveCat();
assert.equal(state.cat.moving,false,"Kedi çiçeğin yanına vardığında durmalı.");
assert.equal(state.cat.mood,"sit","Kedi çiçeğin yanında oturmalı.");
assert.equal(state.cat.heartUntil,2800,"Çiçeği ziyaret ettiğinde kısa kalp efekti göstermeli.");
assert.equal(state.cat.moodUntil,6000,"Kedi ziyaret sırasında kısa süre dinlenmeli.");
console.log("Kedinin ekili çiçekleri ziyaret etmesi ve yanında oturması başarılı.");
