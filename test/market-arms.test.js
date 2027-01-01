import test from "node:test";
import assert from "node:assert/strict";
import { rr as Scene } from "../src/three.js";
import { marketSkills } from "../src/market-arms.js";

test("Saffron Censer heals only on beats spent in the original circle", () => {
  const scene=new Scene(), skills=marketSkills(scene);
  const dog={x:8,y:.1,z:-3}, pulses=[];
  skills.healCircle(dog,10);
  for(const [time,x] of [[10.75,8],[11.5,11],[12.25,6],[13,8],[13.75,8]]){
    dog.x=x;
    skills.tick(dog,time,false,n=>pulses.push([time,n]));
  }
  assert.deepEqual(pulses,[[10.75,5],[12.25,5],[13,5]]);
  assert.equal(scene.getObjectByName("censer pulse").visible,false);
  assert.equal(skills.state.ready,18);
});

test("Thistle Cannon reloads at the deadline and discards timers on weapon changes", () => {
  const skills=marketSkills(new Scene()), dog={x:0,y:0,z:0};
  const state=skills.state;
  state.shots=0;
  state.reload=1.8;
  skills.tick(dog,1.79,false);
  assert.equal(state.shots,0);
  skills.tick(dog,1.8,false);
  assert.equal(state.shots,3);
  assert.equal(state.reload,0);
  state.reload=4.8;
  skills.clear();
  assert.equal(state.reload,0);
});

test("Gyro Axe follows the player and stops spinning immediately on swap", () => {
  const scene=new Scene(), skills=marketSkills(scene), dog={x:1,y:.1,z:0};
  let hits=0;
  Object.assign(skills.state,{nextSpin:.22,interval:.22,spins:3});
  const tick=t=>skills.tick(dog,t,true,()=>{},()=>hits++);
  tick(.22);
  const pulse=scene.getObjectByName("gyro pulse");
  dog.x=3;
  tick(.3);
  assert.equal(pulse.position.x,3);
  assert.equal(hits,1);
  skills.clear();
  tick(.45);
  assert.equal(hits,1);
  assert.equal(pulse.visible,false);
});

test("Frost Mirror resolves a stored counter once and resets on cancellation", () => {
  const skills=marketSkills(new Scene()), hits=[];
  const tick=t=>skills.tick({x:0,y:0,z:0},t,false,()=>{},n=>hits.push(n));
  skills.state.counter=42;
  tick(.1);
  tick(.2);
  skills.state.counter=60;
  skills.clear();
  tick(.3);
  assert.deepEqual(hits,[42]);
});
