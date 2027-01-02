import test from "node:test";
import assert from "node:assert/strict";
import { $t as chunks } from "../src/three.js";
import { courtFixtures } from "../src/court-fixtures.js";

test("land courts reuse the same fixture silhouettes at both distances",()=>{
  const fixtures=courtFixtures({},null),next=courtFixtures({},null);
  for(const [a,b] of [["lantern","farLantern"],["standard","farStandard"]]){
    const near=fixtures[a],far=fixtures[b];
    for(const id of [a,b]){
      const g=fixtures[id],{position,alloy}=g.attributes;
      assert.equal(g,next[id]);
      assert.equal(position.count,alloy.count);
      for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
      assert.ok(g.index.array.every(i=>i<position.count));
      g.computeBoundingBox();
    }
    assert.equal(near.boundingBox.min.y,far.boundingBox.min.y);
    assert.equal(near.boundingBox.max.y,far.boundingBox.max.y);
    assert.ok(far.index.count<near.index.count/2);
  }
});

test("fire, local reflections and reduced motion stay independent across courts",()=>{
  const noise={},a=courtFixtures(noise,null),b=courtFixtures(noise,null);
  const compile=(mat,program)=>{
    const shader={uniforms:{},vertexShader:chunks[program+"_vert"],fragmentShader:chunks[program+"_frag"]};
    mat.onBeforeCompile(shader);
    assert.equal(shader.uniforms.courtNoise.value,noise);
    return shader.uniforms;
  };
  const {coalLight}=compile(a.solid,"meshphysical");
  const {drift}=compile(a.fire,"meshbasic");
  const other=compile(b.solid,"meshphysical");
  a.fire.color.setHex(0x28ffd9);
  a.update(4,true);
  b.update(0,false);
  assert.equal(a.cores.color.getHex(),0x28ffd9);
  assert.equal(drift.value,4);
  assert.ok(coalLight.value.g>coalLight.value.r);
  assert.equal(other.coalLight.value.getHex(),0);
  a.update(0,true);
  assert.equal(drift.value,0);
  a.update(0,false);
  assert.equal(coalLight.value.getHex(),0);
});
