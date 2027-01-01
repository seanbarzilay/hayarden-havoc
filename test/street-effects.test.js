import {test} from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {coatShake,createStreetWater} from "../src/street-water.js";
import {createLeafFall} from "../src/leaf-fall.js";

test("the dog shakes once on dry land and yields to movement or an attack",()=>{
  const tick=coatShake();
  assert.equal(tick(.04,{swim:1}),0);
  assert.equal(tick(.04,{swim:.2}),0);
  assert.equal(tick(.04,{speed:3}),0);
  assert.ok(tick(.04,{speed:0})>0);
  assert.equal(tick(.04,{bite:.4}),0);
  assert.equal(tick(.04,{}),0);
  for(const mode of ["reduced","resetCoat"]){
    tick(.04,{swim:1});
    assert.equal(tick(.04,{[mode]:true}),0);
    assert.equal(tick(.04,{}),0);
  }
  tick(.04,{swim:1});
  assert.ok(tick(.1,{})>0);
  for(let i=0;i<12;i++)tick(.1,{});
  assert.equal(tick(.1,{}),0);
});

test("wet paws stamp once per touchdown even on a busy road",()=>{
  const scene=new Scene(),dog={position:{x:0,y:0,z:0},rotation:{y:0},scale:{x:.45}};
  const paw={position:{x:.1,z:.1},rotation:{y:0},userData:{planted:false}};
  const cars=Array.from({length:4},(_,i)=>({pose:{x:i*3,z:-5,dx:0,dz:1},
    speed:10,halfWidth:.9,halfLength:2,object:{visible:true}}));
  const tick=createStreetWater(scene,dog,[{paw}],cars,()=>0,()=>.4,true);
  const batch=scene.getObjectByName("Wet paw prints and tire spray");
  const types=()=>Array.from({length:batch.geometry.drawRange.count/6},(_,i)=>batch.geometry.attributes.style.getX(4*i));
  const moving={moisture:.85,speed:3};
  tick(.03,moving,true,true);
  assert.equal(batch.visible,false);
  paw.userData.planted=true;
  for(let i=0;i<22;i++){
    for(const car of cars)car.pose.z+=.3;
    tick(.03,moving,true,true);
  }
  assert.equal(types().filter(type=>type===0).length,1);
  for(const type of [1,2,3])assert.ok(types().includes(type));
  dog.position.z=22;
  tick(.03,moving,true,true);
  assert.equal(batch.visible,false);
  tick(.03,{shake:.5,moisture:.6},false,true);
  assert.ok(batch.visible);
  tick(.03,{reduced:true},false,true);
  assert.equal(batch.visible,false);
});

test("leaves react to barks and paw contact, avoid water and follow tree removal",()=>{
  const scene=new Scene(),tree={center:{x:0,y:4,z:0}},dog={x:0,y:0,z:0};
  const tick=createLeafFall(scene,[tree,{center:{x:9,y:4,z:0}}],()=>0,x=>x>5,()=>()=>.5,true);
  const batch=scene.getObjectByName("Windblown leaves");
  const step=(speed=0,wave=null,reduced=false,airborne=false)=>tick(.04,dog,speed,wave,false,reduced,airborne);
  step();
  assert.equal(batch.count,7);
  const m=batch.instanceMatrix.array,rest=m[13];
  dog.x=m[12];dog.z=m[14];
  step(4,null,false,true);
  assert.equal(m[13],rest);
  step(4);
  assert.ok(m[13]>rest);
  dog.x=30;step();assert.equal(batch.visible,false);
  dog.x=0;step(0,{x:0,z:0,radius:4});
  assert.ok(m[13]>rest);
  step(0,null,true);assert.equal(batch.visible,false);
  tree.razed=true;step();assert.equal(batch.visible,false);
});
