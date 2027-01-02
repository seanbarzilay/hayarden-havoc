import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {districtArms,districtColors,districtIcons,districtSkills,tramBonus,weaponUnlocked,bossPrize} from "../src/district-arms.js";

test("Four level rewards and two hunt rewards use distinct gear and unlock conditions",()=>{
  assert.equal(new Set(districtArms.map(w=>w.id)).size,6);
  const levels=districtArms.filter(w=>!w.boss);
  assert.deepEqual(levels.map(w=>w.unlock),[3,6,9,14]);
  for(const w of districtArms){
    assert.ok(districtIcons[w.id]&&districtColors[w.id]);
    assert.ok(w.damage>0&&w.cost>0&&w.cooldown>0&&w.reach>0&&Math.abs(w.arc)<=1);
    if(w.boss)continue;
    assert.equal(weaponUnlocked(w,w.unlock-1),false);
    assert.equal(weaponUnlocked(w,w.unlock),true);
  }
  const bosses=[{id:"goose"},{id:"mantis"},{id:"peacock"}];
  const plume=bossPrize("peacock"),sickles=bossPrize("mantis");
  assert.equal(plume.id,"plume");
  assert.equal(sickles.id,"orchid");
  assert.equal(bossPrize("goose"),undefined);
  assert.equal(weaponUnlocked(plume,30,bosses,[10]),false);
  assert.equal(weaponUnlocked(plume,1,bosses,[10,0,64]),true);
  assert.equal(weaponUnlocked(sickles,30,bosses,[10,0,64]),false);
  assert.equal(weaponUnlocked(sickles,1,bosses,[0,41,0]),true);
});

test("Hedge Shears switch on landed attacks only, and reset when unequipped",()=>{
  const skill=districtSkills();
  assert.equal(skill.boost("shears"),1);
  skill.hit("shears","bite");
  skill.hit("shears","bark");
  assert.equal(skill.boost("shears"),2);
  skill.hit("shears","bite");
  assert.equal(skill.boost("shears"),1);
  skill.hit("shears","bite");
  skill.clear();
  assert.equal(skill.boost("shears"),1);
});

test("Tram Coil checks each target against the inclusive power band",()=>{
  assert.deepEqual([2.99,3,4,5,5.01].map(tramBonus),[1,3,3,3,1]);
});

test("Citrus Press uses current capacity and the stamina before payment",()=>{
  const skill=districtSkills();
  assert.equal(skill.hit("citrus","bite",null,0,25,100),0);
  assert.equal(skill.hit("citrus","bite",null,0,25,104),24);
  assert.equal(skill.hit("citrus","bark",null,0,20,104),0);
});

test("Clocktower accepts either order, preserves partial progress and spends both charges once",()=>{
  const skill=districtSkills();
  for(const [a,b] of [["bark","stomp"],["stomp","bark"]]){
    const hit=kind=>skill.hit("clocktower",kind);
    hit(a);hit(a);
    assert.equal(skill.boost("clocktower"),1);
    hit("bite");hit(b);
    assert.equal(skill.boost("clocktower"),3);
    hit("bite");
    assert.equal(skill.boost("clocktower"),1);
  }
});

test("Opal Plume pulses twice at the original position, catches up and clears with a weapon swap",()=>{
  const scene=new Scene(),skill=districtSkills(scene),dog={x:3,y:0,z:2},hits=[];
  const tick=t=>skill.tick(t,true,(p,r,n)=>hits.push([p.x,r,n]));
  skill.hit("plume","bite",dog,0);
  dog.x=9;tick(.3);
  assert.equal(hits.length,0);
  assert.equal(scene.getObjectByName("Opal ripple").scale.x,3.6);
  tick(.7);tick(.8);
  assert.deepEqual(hits,[[3,3.6,21],[3,3.6,21]]);
  assert.equal(scene.children[0].visible,false);
  skill.hit("plume","bite",dog,1);tick(1.4);
  skill.clear();tick(2);
  assert.deepEqual(hits.slice(2),[[9,3.6,21]]);
  assert.equal(scene.children.length,1);
  assert.equal(scene.children[0].visible,false);
});

test("Orchid banks three hits at most and free hits do not recharge the next dodge",()=>{
  const skill=districtSkills(),hit=()=>skill.hit("orchid","bite");
  for(let j=0;j<5;j++)hit();
  assert.equal(skill.boost("orchid"),1);
  skill.dodge();
  for(let j=0;j<3;j++){
    assert.equal(skill.boost("orchid"),2);
    hit();skill.dodge();
  }
  assert.equal(skill.boost("orchid"),1);
  hit();skill.clear();skill.dodge();
  assert.equal(skill.boost("orchid"),1);
});
