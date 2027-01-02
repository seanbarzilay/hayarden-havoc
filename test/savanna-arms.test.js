import test from "node:test";
import assert from "node:assert/strict";
import { rr as Scene } from "../src/three.js";
import { weaponUnlocked } from "../src/district-arms.js";
import { savannaArms, savannaColors, savannaIcons, savannaSkills, oxpeckerBonus } from "../src/savanna-arms.js";

test("Savanna weapons are unlocked by four level milestones and two specific hunt victories",()=>{
  assert.equal(new Set(savannaArms.map(w=>w.id)).size,6);
  const bosses=[{id:"lion"},{id:"elephant"}];
  for(const w of savannaArms){
    assert.ok(savannaColors[w.id]&&savannaIcons[w.id]);
    assert.ok(w.reach>0&&w.cost>0&&w.damage>0&&w.cooldown>0&&Math.abs(w.arc)<=1);
    if(w.boss){
      const index=bosses.findIndex(b=>b.id===w.boss);
      assert.ok(index>=0);
      const best=[82,71];best[index]=0;
      assert.equal(weaponUnlocked(w,30,bosses,best),false);
      best[index]=57;
      assert.equal(weaponUnlocked(w,1,bosses,best),true);
    }else{
      assert.equal(weaponUnlocked(w,w.unlock-1),false);
      assert.equal(weaponUnlocked(w,w.unlock),true);
    }
  }
  assert.deepEqual(savannaArms.filter(w=>!w.boss).map(w=>w.unlock),[4,7,11,16]);
});

test("Oxpecker applies a per-enemy multiplier within the middle half of each life bar",()=>{
  assert.deepEqual([.249,.25,.51,.75,.751].map(h=>oxpeckerBonus(2,h)),[1,2,2,2,1]);
});

test("Weaver tracks displacement since the last hit, moves the ring and cancels on timeout or swap",()=>{
  const scene=new Scene(),skill=savannaSkills(scene,()=>.1),p={x:4,y:0,z:7};
  skill.hit("weaver","bite",p,1);
  p.x+=1.99;
  assert.equal(skill.boost("weaver",p,2),1);
  p.x=6;
  assert.equal(skill.boost("weaver",p,2),2);
  skill.hit("weaver","bite",p,2);
  assert.equal(scene.children.length,1);
  const marker=scene.children[0];
  assert.equal(marker.position.x,6);
  assert.equal(skill.boost("weaver",p,2),1);
  p.z-=3;
  skill.tick(p,5.4);
  assert.equal(skill.boost("weaver",p,5.4),2);
  assert.ok(marker.visible);
  skill.tick(p,5.5);
  assert.equal(skill.boost("weaver",p,5.5),1);
  assert.ok(!marker.visible);
  skill.hit("weaver","bite",p,6);
  skill.clear();
  assert.ok(!marker.visible);
});

test("Baobab requires three strikes and retains full seeds until hurt",()=>{
  const skill=savannaSkills();
  const hit=()=>skill.hit("baobab","bite");
  hit();hit();skill.hit("baobab","stomp");
  assert.equal(skill.bark("baobab",2,80),0);
  hit();hit();
  assert.equal(skill.bark("baobab",4,0),0);
  assert.equal(skill.bark("baobab",6,32),20);
  assert.equal(skill.bark("baobab",7,12),0);
  hit();hit();hit();
  assert.equal(skill.bark("baobab",9,6),6);
});

test("Mamba stacks on one target only and drops stacks after a gap or reset",()=>{
  const skill=savannaSkills(),a={},b={};
  assert.deepEqual([0,1,2,4,5].map(t=>skill.dart(a,t)),[1,1.5,2,2.5,2.5]);
  assert.equal(skill.dart(b,6),1);
  assert.equal(skill.dart(b,8.01),1);
  skill.clear();assert.equal(skill.dart(b,9),1);
});

test("Mane fury ends on damage and cannot restart during the eight second lockout",()=>{
  const skill=savannaSkills(),boost=t=>skill.boost("mane",null,t);
  skill.bark("mane",0);
  assert.equal(boost(2),2);
  assert.equal(boost(3),1);
  skill.bark("mane",8);
  assert.equal(boost(9),2);
  skill.hurt("mane",5);
  assert.equal(boost(9.1),1);
  skill.bark("mane",10);
  assert.equal(boost(10),1);
  skill.clear();skill.bark("mane",11);
  assert.equal(boost(11),2);
});

test("Rampart spends one brace per blow and returns only the amount actually saved",()=>{
  const skill=savannaSkills(),hit=kind=>skill.hit("rampart",kind);
  assert.equal(skill.hurt("rampart",20),0);
  hit("stomp");hit("stomp");
  assert.equal(skill.hurt("rampart",20),13);
  assert.equal(skill.hurt("rampart",20),0);
  hit("bark");assert.equal(skill.stored,13);
  hit("bite");assert.equal(skill.stored,0);
  hit("stomp");skill.clear();assert.equal(skill.hurt("rampart",20),0);
});
