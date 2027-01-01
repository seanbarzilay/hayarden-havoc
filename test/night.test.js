import test from "node:test";
import assert from "node:assert/strict";
import { $e as Camera } from "../src/three.js";
import { streetLights } from "../src/night.js";

test("a destroyed streetlamp loses its glow and light pool until reset", () => {
  const camera=new Camera(), post={razed:false};
  const gone=new Set();
  const sites=[{x:1,y:6,z:4,id:19},{x:5,y:4,z:0,post},{x:2,y:4,z:140}];
  const {update,uniforms,halos}=streetLights(true,sites,{destroyed:id=>gone.has(id)},[]);
  update(camera,true);
  assert.equal(uniforms.lampCount.value,2);
  assert.equal(halos.geometry.drawRange.count,12);
  gone.add(19);
  update(camera,true);
  assert.deepEqual([...uniforms.streetBulbs.value.slice(0,3)],[5,4,0]);
  assert.equal(halos.geometry.drawRange.count,6);
  post.razed=true;
  update(camera,true);
  assert.equal(uniforms.lampCount.value,0);
  assert.equal(halos.visible,false);
  gone.clear();
  update(camera,true);
  assert.equal(halos.visible,true);
  update(camera,false);
  assert.equal(halos.visible,false);
});

test("low beams follow front bumpers and leave wrecks and hidden vehicles dark", () => {
  const camera=new Camera(), vehicle={
    pose:{x:2,z:3,dx:0,dz:1}, halfLength:2, object:{visible:true}
  };
  const {update,uniforms}=streetLights(false,[],{},[vehicle]);
  const beam=()=>[...uniforms.lowBeams.value.slice(0,4)];
  update(camera,true);
  assert.deepEqual(beam(),[2,5,0,1]);
  Object.assign(vehicle.pose,{dx:-1,dz:0});
  update(camera,true);
  assert.deepEqual(beam(),[0,3,-1,0]);
  vehicle.object.visible=false;
  update(camera,true);
  assert.equal(uniforms.carCount.value,0);
  vehicle.object.visible=true;
  vehicle.wrecked=true;
  update(camera,true);
  assert.equal(uniforms.carCount.value,0);
});
