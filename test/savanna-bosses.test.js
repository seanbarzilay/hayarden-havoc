import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {createLion,createElephant,createSavannaHazards} from "../src/savanna-bosses.js";

function encounter(id,rage=false,yaw=0){
  const scene=new Scene(),hazard=createSavannaHazards(scene);
  const site={id,x:-349,z:1760,r:16},boss={x:-347,z:1761},dog={x:-349,z:1760};
  const hits=[];
  hazard.launch(site,dog,boss,yaw,rage);
  const tick=(dt,air=false,reduced=false)=>hazard.tick(dt,dog,air,(...args)=>hits.push(args),reduced);
  return {dog,hit:hits,mark:scene.children[0],hazard,tick};
}

test("Solar Roar can only be silenced during the countdown",()=>{
  const a=encounter("lion");
  a.dog.z+=8;
  a.tick(1.89);
  assert.match(a.hazard.hint,/Bark/);
  assert.ok(a.hazard.interrupt());
  assert.ok(!a.hazard.interrupt());
  assert.equal(a.mark.visible,false);
  a.tick(.5);
  assert.deepEqual(a.hit,[]);
  assert.equal(a.hazard.hint,"");
});

test("The lion's safe wedge rotates with the roar and narrows below half life",()=>{
  for(const rage of [false,true]){
    const a=encounter("lion",rage,Math.PI/2);
    a.dog.z+=5;
    a.tick(1.48,true,true);
    assert.equal(a.mark.visible,!rage);
    a.tick(.5);
    assert.deepEqual(a.hit,rage?[[43,-347,1761]]:[]);
    const b=encounter("lion",rage,Math.PI/2);
    b.dog.x+=4;
    b.tick(2,true);
    assert.deepEqual(b.hit,[[43,-347,1761]]);
  }
});

test("Rift Roll hits once per pass, respects a jump and returns only in phase II",()=>{
  for(const airborne of [true,false])for(const rage of [true,false]){
    const a=encounter("elephant",rage);
    assert.ok(!a.hazard.interrupt());
    for(let i=0;i<100;i++)a.tick(.02,airborne,true);
    assert.equal(a.hit.length,airborne?0:1);
    if(rage)assert.match(a.hazard.hint,/returning/);
    assert.equal(a.mark.visible,rage);
    a.tick(1.2);
    a.tick(1.2);
    assert.equal(a.hit.length,Number(!airborne)+Number(rage));
    assert.ok(a.hit.every(([damage])=>damage===35));
    assert.equal(a.mark.visible,false);
  }
});

test("Clearing an encounter cancels all damage and removes the hint",()=>{
  for(const id of ["lion","elephant"]){
    const a=encounter(id,true);
    a.hazard.clear();
    a.tick(5);
    assert.equal(a.mark.visible,false);
    assert.equal(a.hazard.hint,"");
    assert.deepEqual(a.hit,[]);
  }
});

test("Both Safari rigs support every action and reduced motion",()=>{
  const stub={ell(){},link(){},mount(){}};
  for(const make of [createLion,createElephant]){
    const model=make(new Scene(),stub);
    for(const state of ["idle","walk","windup","peck","sweep","charge","slam","stagger","defeat"]){
      for(const u of [0,.5,1])for(const reduced of [true,false]){
        model.pose(6,state,u,true,.42,reduced);
        model.root.updateMatrixWorld();
        model.root.traverse(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
      }
    }
  }
});
