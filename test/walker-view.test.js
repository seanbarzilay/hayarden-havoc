import test from "node:test";
import assert from "node:assert/strict";
import {Ar as Fabric} from "../src/three.js";
import {walkerFader,walkerSight} from "../src/walker-view.js";

const eye={x:2,y:1.4,z:1},dog={x:2,y:.12,z:5};

test("only walkers between camera and dog fade, including raised and side views",()=>{
  const weight=walkerSight(eye,dog,0);
  assert.equal(weight(2,0,2),0);
  assert.equal(weight(2,0,5.5),1);
  assert.equal(weight(2,0,.5),1);
  assert.equal(weight(2,2.4,2),1);
  assert.equal(weight(2,-3.5,2),1);
  assert.equal(weight(2.8,.15,2),1);
  const partial=weight(2.5,.15,3);
  assert.ok(partial>0 && partial<1);
  assert.equal(walkerSight(eye,dog,Math.PI/2)(2.5,.15,3),0);
  assert.equal(walkerSight(eye,dog,0,true)(2.5,.15,3),0);
  assert.equal(walkerSight({...eye,y:4},dog,0)(2,0,1.2),1);
});

test("a carried prop uses its owner's mask only for the exposure",()=>{
  const fabric=new Fabric();
  const actor=x=>({rig:{mesh:{position:{x,y:0,z:3},visible:true,material:fabric},style:{height:1.7}},held:{material:fabric}});
  const [a,b,c,d]=[2,2.5,2.6,4].map(actor);
  const fader=walkerFader(fabric,[a,b,c,d]), culled=[];
  fader.apply(walkerSight(eye,dog,0),culled);
  assert.deepEqual(culled,[a.rig.mesh]);
  assert.equal(a.rig.mesh.visible,false);
  assert.equal(d.rig.mesh.material,fabric);
  assert.equal(b.rig.mesh.material,b.held.material);
  assert.ok(b.held.material.opacity<c.held.material.opacity);
  const shader={fragmentShader:"#include <alphatest_fragment>"};
  b.held.material.onBeforeCompile(shader,{});
  assert.match(shader.fragmentShader,/coverageMask = opacity/);
  fader.restore();
  for(const actor of [a,b,c,d]){
    assert.equal(actor.rig.mesh.material,fabric);
    assert.equal(actor.held.material,fabric);
  }
  assert.equal(fabric.opacity,1);
});
