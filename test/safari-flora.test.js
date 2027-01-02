import {test} from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {safariFlora} from "../src/safari-flora.js";

const eye={x:0,z:0};
const sites=Array.from({length:2000},(_,i)=>[i%20-10,i%17-8,
  ["acacia","palm","gum","scrub","reed"][i%5],i]);

test("Safari plants share batches and stay rooted through detail changes",()=>{
  const scene=new Scene(),tick=safariFlora(scene,sites,true);
  tick(eye,0,false,false);
  const plants=scene.children.filter(m=>m.instanceColor);
  assert.equal(plants.length,7); // Three tree species, papyrus and three scrub forms.
  assert.equal(plants.reduce((sum,m)=>sum+m.count,0),sites.length);
  const contacts=scene.children.find(m=>!m.instanceColor);
  assert.equal(contacts.count,sites.length);
  for(const m of plants){
    assert.ok(m.isInstancedMesh&&m.castShadow);
    const {attributes,index}=m.geometry;
    for(const a of Object.values(attributes)){
      assert.equal(a.count,attributes.position.count);
      assert.ok(a.array.every(Number.isFinite));
    }
    assert.ok(index.array.every(i=>i<attributes.position.count));
    assert.ok(attributes.flex.array.some(n=>n>0));
    assert.ok(Math.abs(m.instanceMatrix.array[13]-.08)<1e-6);
  }
  tick({x:65,z:0},1,false,false);
  assert.equal(scene.children.length,plants.length);
  for(const far of scene.children){
    const near=plants.find(m=>m.name===far.name.replace(/ far$/," near"));
    assert.ok(far.geometry.index.count<near.geometry.index.count);
    assert.deepEqual(far.instanceMatrix.array,near.instanceMatrix.array);
    assert.deepEqual(far.instanceColor.array,near.instanceColor.array);
  }
  tick({x:900,z:0},2,false,false);
  assert.equal(scene.children.length,0);
  tick(eye,3,false,false);
  assert.ok(scene.children.includes(contacts));
  assert.ok(plants.every(m=>scene.children.includes(m)));
});

test("wind freezes independently of streaming and night shortens the draw distance",()=>{
  const scene=new Scene(),tick=safariFlora(scene,[[0,0,"palm",12],[200,0,"gum",39]],true);
  tick(eye,1,false,false);
  assert.equal(scene.children.length,3);
  const mesh=scene.children.find(m=>m.castShadow);
  const shader={uniforms:{},vertexShader:"#include <begin_vertex>",fragmentShader:""};
  mesh.material.onBeforeCompile(shader);
  const wind=shader.uniforms.safariTime,version=mesh.instanceMatrix.version;
  tick(eye,2,false,false);
  assert.equal(wind.value,2);
  assert.equal(mesh.instanceMatrix.version,version);
  tick(eye,3,true,true);
  assert.equal(wind.value,2);
  assert.equal(scene.children.length,2);
  tick(eye,4,false,false);
  assert.equal(wind.value,4);
  assert.equal(scene.children.length,3);
});

test("forage stays low, clears arenas and disappears beyond the sandy paddocks",async()=>{
  const {paddockSites,safariBlocked,safariWater,safariHeight}=await import("../src/safari-map.js");
  const court={x:-349,z:1760,r:16};
  const plots=paddockSites([court]);
  assert.deepEqual(plots,paddockSites([court]));
  assert.ok(plots.length>1200);
  for(const [x,z] of plots) {
    assert.ok(Math.hypot(x-court.x,z-court.z)>=17);
    assert.ok(!safariBlocked(x,z,.23) && !safariWater(x,z));
    assert.ok(safariHeight(x,z)<.099);
  }
  for(const compact of [false,true]) {
    const ground=new Scene();
    const draw=safariFlora(ground,plots,compact);
    draw({x:-346,z:1808},1,false,false);
    const batches=ground.children.filter(mesh=>mesh.instanceColor);
    assert.equal(batches.length,2);
    for(const mesh of batches) {
      assert.ok(mesh.receiveShadow && !mesh.castShadow);
      mesh.geometry.computeBoundingBox();
      assert.ok(mesh.geometry.boundingBox.max.y<.25);
      assert.equal(mesh.geometry.attributes.position.count,mesh.geometry.attributes.normal.count);
    }
    draw({x:0,z:0},2,false,false);
    assert.equal(ground.children.length,0);
  }
});
