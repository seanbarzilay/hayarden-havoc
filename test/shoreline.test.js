import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {createParkDamage} from "../src/park-damage.js";
import {lilyBeds,plantLilies} from "../src/water-lilies.js";
import {cityBlock} from "../src/city-light.js";

test("lily beds grow on the water side, leaving the swimming arena clear",()=>{
  const water=(x,z)=>z>0 && x>10 && x<84;
  const ring=[[0,0],[100,0]];
  for(const shore of [ring,ring.slice().reverse()]){
    const arena={x:31,z:1,r:12};
    const beds=lilyBeds([shore],water,arena,()=>.5);
    for(const bed of beds){
      assert.ok(bed.length);
      for(const [x,z] of bed){
        assert.ok(water(x,z));
        assert.ok(Math.hypot(x-arena.x,z-arena.z)>=arena.r+2);
      }
    }
  }
});

test("lake vegetation hides off site and each damaged clump resets",()=>{
  const scene=new Scene(),damage=createParkDamage();
  const tick=plantLilies(scene,[[[-310,1050,0,1]],[[-312,1050,2,1]]],damage,{value:0});
  const bloom=scene.getObjectByName("Lake blossoms");
  tick({x:2,z:3,y:0},false);
  assert.equal(bloom.visible,false);
  tick({x:-311,z:1050,y:0},true);
  assert.equal(bloom.visible,true);
  const original=bloom.instanceMatrix.array.slice();
  assert.equal(damage.hit(-312,1050,.45,1,()=>{},()=>{}),1);
  assert.ok(bloom.instanceMatrix.array.every(n=>n===0));
  assert.equal(scene.getObjectByName("Lily pads").instanceMatrix.array[12],-310);
  damage.reset();
  assert.deepEqual(bloom.instanceMatrix.array,original);
});

test("building sides use whole floors and roof structures stay windowless",()=>{
  for(const roof of [false,true]){
    const g=cityBlock(12.4,16.7,13.1,27,roof);
    const {normal,facade}=g.attributes;
    for(let j=0;j<facade.count;j++){
      assert.ok(Number.isInteger(facade.getX(j)) && Number.isInteger(facade.getY(j)));
      assert.equal(facade.getZ(j)<0,roof||normal.getY(j)!==0);
    }
    g.dispose();
  }
});
