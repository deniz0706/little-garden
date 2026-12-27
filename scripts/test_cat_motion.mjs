import assert from "node:assert/strict";
import {CatMotion as motion} from "./motion_fixture.mjs";

function simulate(hz){
  const clock=motion.timeline(),a=motion.create(),route={route:[]};
  const c={x:0,y:0,targetX:8,targetY:2};
  clock.resume(0);
  for(let i=1;i<=hz*4;i++)clock.frame(i*1000/hz,()=>{
    const {x,y}=c;
    motion.travel(c,route,()=>true,()=>null,0);
    motion.advance(a,(c.x-x-c.y+y)*38,(c.x-x+c.y-y)*19,"walk",.033);
  });
  return {c,a};
}
const run=simulate(60);
for(const hz of [10,24,30,90,120])assert.deepEqual(simulate(hz),run);
assert.ok(Math.abs(Math.hypot(run.c.x,run.c.y)-121*.018)<1e-7);
assert.ok(Math.abs(run.a.angle-Math.atan2(5,6))<1e-6);
const a=motion.create();
a.angle=Math.PI-.05;
motion.advance(a,-1,-.1,"walk",.033);
assert.ok(a.angle>Math.PI-.05&&a.angle<Math.PI+.1);
const phase=a.phase;
for(const name of [...motion.clips.slice(2),"idle","walk","sleep","stretch","idle"]){
  motion.advance(a,0,0,name,.033);
  assert.ok(a.weights[name]<.5);
  for(let i=0;i<60;i++)motion.advance(a,0,0,name,.033);
  assert.ok(a.weights[name]>.999);
  assert.equal(a.phase,phase);
}
assert.equal(motion.state({mood:"sit"},null,0,1),"sniff");
assert.equal(motion.state({mood:"sit"},{until:1},0),"watch");
assert.equal(motion.state({mood:"meow"},null,0),"pet");
assert.equal(motion.state({mood:"leap"},null,0),"play");
const clock=motion.timeline();
let count=0;
clock.resume(0);clock.frame(600000,()=>count++);
assert.equal(count,6);
clock.resume(800000);clock.frame(800010,()=>count++);
assert.equal(count,6);
import {CatBehavior} from "./motion_fixture.mjs";
const sleeper={mood:"sleep",moodUntil:100,nextMoodAt:6000};
assert.ok(CatBehavior.resting(sleeper,100,4,()=>0));
assert.equal(sleeper.mood,"stretch");
assert.ok(!CatBehavior.resting(sleeper,1701,4,()=>0));
assert.equal(sleeper.mood,"idle");
const seat={x:4,y:5,type:1},pot={type:0,bloom:2};
assert.equal(CatBehavior.chooseSeat([seat,{type:2,lit:true,x:3,y:5}],19,null),seat);
assert.equal(CatBehavior.favoriteBed([["6,10",{type:1}],["7,10",{type:2}]],[pot],()=>0),"7,10");
