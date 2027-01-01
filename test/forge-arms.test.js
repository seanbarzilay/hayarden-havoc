import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {forgeSkills,reefBonus} from "../src/forge-arms.js";

const dog=(x=0,z=0)=>({x,y:0,z});
test("Wayfarer charges on travel, ignores teleports and consumes one charged cut",()=>{
  const forge=forgeSkills(new Scene());
  for(const x of [0,100,101,102,103,104,105,106])forge.tick("khopesh",dog(x),1,false,false);
  assert.equal(forge.charged,false);
  forge.tick("khopesh",dog(107),2,false,false);
  assert.equal(forge.charged,true);
  forge.hit("khopesh",dog(),2);
  assert.equal(forge.charged,false);
});

test("Reef Pike recognizes both families of windup and Jade Rattle blocks exactly once",()=>{
  assert.equal(reefBonus(2,1,"wind"),3);
  assert.equal(reefBonus(2,1,"windup"),3);
  assert.equal(reefBonus(2,1,"attack"),1);
  const forge=forgeSkills(new Scene());
  for(let i=0;i<3;i++)forge.hit("rattle",dog(),i);
  assert.equal(forge.block(dog(),3),false);
  forge.hit("rattle",dog(),4);
  assert.equal(forge.block(dog(),5),true);
  assert.equal(forge.block(dog(),6),false);
});

test("Sunstroke heats up, vents on a fresh jump or cools after two seconds",()=>{
  const forge=forgeSkills(new Scene());
  const tick=(time,flight)=>forge.tick("sunshot",dog(),time,flight,false);
  for(let i=0;i<4;i++)assert.equal(forge.fire(i),1+i*.33);
  assert.equal(forge.hot,true);
  tick(4.9,false);
  assert.equal(forge.hot,true);
  tick(5,false);
  assert.equal(forge.hot,false);
  for(let i=0;i<4;i++)forge.fire(6);
  tick(6.2,true);
  assert.equal(forge.hot,false);
});

test("Firefly tracks the player, Fault follows the original strike and stops on obstructions",()=>{
  const scene=new Scene(),forge=forgeSkills(scene),hits=[];
  const tick=(id,t,x)=>forge.tick(id,dog(x),t,false,true,x=>x<6,(p,r,n)=>hits.push([p.x,r,n]));
  forge.dodge(0);
  for(const x of [1,2,3,4])tick("firefly",x*.4,x);
  assert.deepEqual(hits,[[1,4,13],[2,4,13],[3,4,13]]);
  hits.length=0;
  forge.erupt(dog(),1,0,2);
  for(const x of [1,2,3,4])tick("fault",2+x*.2,-x);
  assert.deepEqual(hits.map(([x,r,n])=>[Math.round(x),r,n]),[[2,1.6,28],[4,1.6,28]]);
  forge.dodge(4);
  forge.clear();
  tick("firefly",5,1);
  assert.equal(hits.length,2);
  assert.equal(scene.getObjectByName("Forge pulse").visible,false);
});
