import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,P as Vector} from "../src/three.js";
import {fireflies,lakeSwifts} from "../src/park-life.js";

test("swifts bank over the lake by day and clear the sky at night or away from water",()=>{
  for(const compact of [false,true]){
    const scene=new Scene(),tick=lakeSwifts(scene,compact),eye={x:-357,z:1195};
    const flock=scene.getObjectByName("Lake swifts");
    tick(1,eye,true);
    assert.equal(flock.visible,true);
    const g=flock.geometry;
    assert.equal(g.drawRange.count,(compact?6:10)*42);
    const pose=g.attributes.position.array.slice();
    tick(1.5,eye,true);
    assert.notDeepEqual(g.attributes.position.array,pose);
    for(let j=0;j<g.drawRange.count;j++){
      const index=g.index.array[j];
      assert.ok(g.attributes.position.getY(index)>.1);
    }
    tick(2,eye,false);
    assert.equal(flock.visible,false);
    scene.userData.night=true;
    tick(3,eye,true);
    assert.equal(flock.visible,false);
    scene.userData.night=false;
    tick(4,{x:0,z:0},true);
    assert.equal(flock.visible,false);
  }
});

test("fireflies follow streamed tall grass even after travelling in daylight or rain",()=>{
  const scene=new Scene(),tick=fireflies(scene,{value:1},new Vector(),8,true);
  const lights=scene.getObjectByName("Meadow fireflies");
  const transforms=new Float32Array(16*3);
  transforms[5]=1;transforms[21]=.35;transforms[37]=1;
  transforms[12]=32;
  const tiles=[{visible:true,bands:[3],instanceMatrix:{array:transforms},
    instanceColor:{array:[1,.01,0,1,.01,0,1,.95,0]}}];
  tick(tiles,true,true);
  assert.equal(lights.visible,false);
  scene.userData.sunset=true;
  tick(tiles,false,true);
  assert.equal(lights.count,1);
  assert.equal(lights.instanceMatrix.array[12],32);
  transforms[12]=50;
  tick(tiles,true,false);
  assert.equal(lights.visible,false);
  scene.userData.sunset=false;
  scene.userData.night=true;
  tick(tiles,false,true);
  assert.equal(lights.visible,true);
  assert.equal(lights.instanceMatrix.array[12],50);
  tiles[0].visible=false;
  tick(tiles,true,true);
  assert.equal(lights.visible,false);
});
