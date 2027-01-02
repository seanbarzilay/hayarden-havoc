import test from "node:test";
import assert from "node:assert/strict";
import {parkHorizon} from "../src/park-horizon.js";
import {safariLookouts,safariPlaces} from "../src/safari-map.js";

test("the park skyline stays beyond the view limit at the lake and every Safari stop",()=>{
  const mesh=parkHorizon({},{value:false},{value:false});
  const {position,facade}=mesh.geometry.attributes;
  assert.equal(position.count,facade.count);
  assert.equal(mesh.geometry.groups.length,0);
  assert.ok(mesh.geometry.index.count/3<=1100);
  assert.ok(mesh.material.depthTest && !mesh.material.depthWrite);
  assert.ok(!mesh.castShadow && !mesh.receiveShadow);
  const stops=[["Lake swim",-357,1196],["National Park",-526,1045],...safariPlaces,...safariLookouts];
  for(const [name,x,z] of stops){
    let highest=0,nearest=Infinity;
    for(let i=0;i<position.count;i++){
      const range=Math.hypot(position.getX(i)-x,position.getZ(i)-z);
      highest=Math.max(highest,Math.atan2(position.getY(i),range));
      nearest=Math.min(nearest,range);
    }
    assert.ok(nearest>850,name);
    assert.ok(highest>0 && highest<7*Math.PI/180,name);
  }
});

test("the same silhouette follows weather, sunset and moonlight without rebuilding",()=>{
  const sky={},night={value:false},wet={value:false};
  const {material,geometry}=parkHorizon(sky,night,wet);
  const {afterDark,wetAir,dusk}=material.uniforms;
  assert.equal(dusk.value,false);
  sky.sunset=true;
  assert.equal(dusk.value,true);
  sky.sunset=false;
  night.value=wet.value=true;
  assert.ok(afterDark.value && wetAir.value && !dusk.value);
  const replay=parkHorizon(sky,night,wet);
  for(const key of ["position","facade"]){
    assert.deepEqual(geometry.attributes[key].array,replay.geometry.attributes[key].array);
  }
});
