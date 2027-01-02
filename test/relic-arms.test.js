import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {relicSkills,absorb} from "../src/relic-arms.js";

test("Tempo rewards the interval between landed strikes and clears on swap",()=>{
  const skill=relicSkills(new Scene());
  assert.equal(skill.boost("tempo",10),1);
  skill.hit("tempo",10);
  for(const [when,n] of [[10.74,1],[10.75,2],[11.25,2],[11.26,1]])assert.equal(skill.boost("tempo",when),n);
  skill.clear();
  assert.equal(skill.boost("tempo",11),1);
});

test("Buckler never spends fractional stamina or absorbs more than half",()=>{
  assert.equal(absorb(12,100),6);
  assert.equal(absorb(13,100),6);
  assert.equal(absorb(30,7.9),3);
  assert.equal(absorb(16,1.7),0);
});

test("Mastic pulses stay at the last cast, including in reduced motion",()=>{
  const scene=new Scene(),skill=relicSkills(scene),p={x:1,y:0,z:2};
  const hits=[];
  const tick=t=>skill.tick("mastic",.04,t,0,false,true,(o,r,n)=>hits.push([o.x,r,n]));
  skill.bark("mastic",p,0);p.x=8;tick(.75);
  skill.bark("mastic",p,1);p.x=19;
  for(const t of [1.5,1.75,2.5,3.25,4,4.75])tick(t);
  assert.deepEqual(hits,[[1,3,17],[8,3,17],[8,3,17],[8,3,17],[8,3,17]]);
  assert.equal(scene.getObjectByName("Mastic resin").visible,false);
  skill.bark("mastic",p,5);skill.clear();tick(6);
  assert.equal(hits.length,5);
});

test("Carbine loses focus on a shot, jump or movement",()=>{
  const skill=relicSkills(new Scene());
  const tick=(n,speed=0,up=false)=>skill.tick("carbine",n,0,speed,up,false);
  const bonus=()=>skill.boost("carbine");
  tick(.9);assert.equal(bonus(),1);
  tick(.1);assert.equal(bonus(),2);
  skill.hit("carbine");assert.equal(bonus(),1);
  tick(1);tick(.02,1);assert.equal(bonus(),1);
  tick(1);tick(.02,0,true);assert.equal(bonus(),1);
});

test("Orchard makes a biscuit on the fifth landed hit and respects capacity",()=>{
  const skill=relicSkills(new Scene());
  for(let i=0;i<5;i++)assert.equal(skill.hit("orchard",i,3),false);
  for(let i=0;i<10;i++)assert.equal(skill.hit("orchard",i,2),i%5===4);
});

test("Comet takes one jump and one bark, in either order, per triple hit",()=>{
  const skill=relicSkills(new Scene());
  const leap=(up=true)=>skill.tick("comet",.04,1,0,up,false);
  const bark=()=>skill.bark("comet",{},0);
  const bonus=()=>skill.boost("comet");
  bark();bark();assert.equal(bonus(),1);
  leap();assert.equal(bonus(),3);
  skill.hit("comet");assert.equal(bonus(),1);
  leap();bark();assert.equal(bonus(),1);
  skill.clear();leap(false);leap();bark();assert.equal(bonus(),3);
});
