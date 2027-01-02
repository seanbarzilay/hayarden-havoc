import test from "node:test";
import assert from "node:assert/strict";
import {
  Bn as Box, fn as Cylinder, Sr as Ring, se as FloatAttribute, Zt as Color, $t as chunks,
  on as Group, P as Vector
} from "../src/three.js";
import {crescentHead,forgedBlade,weaponFinish,weaponParts} from "../src/weapon-finish.js";
import {fieldHarness,recurveLimb,featheredArrow} from "../src/field-harness.js";

// Inspect the local meshes before the game places them in the shared batch.
function parts(){
  const pieces=[];
  return weaponParts({
    part(source,color){
      const g=source.clone(),tint=new Color(color);
      const rgb=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i);
      g.setAttribute("color",new FloatAttribute(rgb,3));
      pieces.push(g);
      return g;
    },
    finish:()=>pieces
  });
}

test("grips retain the original bite radius and length with raised wraps",()=>{
  const rod=new Cylinder(1,1,1,10),before=rod.attributes.position.array.slice();
  const {grip,wood,part}=parts();
  const leather=grip(rod,0x572a32,0,0,0,.034,.36,.034);
  const shaft=wood(rod,0x88502c,0,0,0,.03,.8,.03);
  const band=part(rod,0xefa94d,0,0,0,.045,.032,.045);
  assert.deepEqual(rod.attributes.position.array,before);
  assert.equal(rod.attributes.toolFinish,undefined);
  const {position:p,toolFinish:f}=leather.attributes;
  const radii=Array.from({length:p.count},(_,i)=>Math.hypot(p.getX(i),p.getZ(i)));
  assert.ok(Math.min(...radii)<.96 && Math.min(...radii)>.9);
  assert.ok(Math.abs(Math.max(...radii)-1)<1e-6);
  leather.computeBoundingBox();
  assert.equal(leather.boundingBox.min.y,-.5);
  assert.equal(leather.boundingBox.max.y,.5);
  assert.ok(f.getX(0)>shaft.attributes.toolFinish.getX(0));
  assert.ok(band.attributes.toolFinish.getY(0)>.5);
  assert.ok(shaft.attributes.toolFinish.getY(0)<.1 && f.getY(0)<.1);
});

test("blade inlays, axe faces, rolled rims and hammer bevels remain mergeable",()=>{
  const {part,finish}=parts();
  const blade=forgedBlade([[.2,.05,.12],[.75,.045,.14],[1.02,.002,.001,.034]],
    {bevel:0xe6f7ff,inlay:0xff659b});
  const g=part(blade,0x283257,0,0,0,1,1,1);
  const {toolFinish:f}=g.attributes;
  assert.ok(Array.from({length:f.count},(_,i)=>f.getY(i)).some(m=>m<.2));
  assert.ok(Array.from({length:f.count},(_,i)=>f.getY(i)).some(m=>m>.5));
  crescentHead(part,0x223350,0xccefff,0xff5026);
  const rim=part(new Ring(.84,1,32),0xe9a940,0,0,0,.353,.353,1);
  rim.computeBoundingBox();
  assert.ok(rim.boundingBox.max.z>0 && rim.boundingBox.min.z<0);
  const block=part(new Box(),0x223350,0,.49,0,.485,.255,.247);
  block.computeBoundingBox();
  assert.deepEqual(block.boundingBox.getSize(block.boundingBox.max.clone()).toArray(),[1,1,1]);
  for(const piece of finish()){
    const {position}=piece.attributes;
    assert.deepEqual(Object.keys(piece.attributes).sort(),["color","normal","position","toolFinish","uv"]);
    for(const attr of Object.values(piece.attributes)){
      assert.equal(attr.count,position.count);
      assert.ok(attr.array.every(Number.isFinite));
    }
    assert.ok(piece.index.array.every(i=>i<position.count));
  }
});

test("all carried pieces share the finish and reuse the street noise sampler",()=>{
  const noise={};
  const material=weaponFinish(noise);
  assert.equal(weaponFinish(noise),material);
  const shader={uniforms:{},vertexShader:chunks.meshphysical_vert,fragmentShader:chunks.meshphysical_frag};
  material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.toolNoise.value,noise);
  assert.match(shader.vertexShader,/vFinish=toolFinish/);
  assert.match(shader.fragmentShader,/metalnessFactor=vFinish\.y/);
  assert.match(shader.fragmentShader,/roughnessFactor=clamp\(vFinish\.x/);
});

test("the two bows and sling follow the shoulder and detach when changing weapons",()=>{
  const dog=new Group(),body=new Group(),weapon=new Group(),aim=new Group();
  dog.add(body);
  dog.userData.weaponTorso=body;
  dog.scale.setScalar(.45);
  dog.position.set(485,.19,1208);
  dog.rotation.y=1.42;
  aim.position.copy(dog.position);
  aim.rotation.y=dog.rotation.y;
  aim.add(weapon);
  const harness=fieldHarness(dog,()=>{
    const batch=parts();
    return {...batch,finish:()=>batch.finish()[0]};
  },()=>weaponFinish({}));
  harness.equip("fangs");
  assert.equal(body.children.length,0);
  for(const [id,lift] of [["bow",.035],["sling",.05],["crossbow",.031],["bow",.035]]){
    harness.equip(id);
    assert.equal(dog.userData.shoulderMount,true);
    assert.deepEqual(body.children.filter(c=>c.visible).map(c=>c.name),[id]);
    body.position.set(0,0,0);
    body.rotation.set(0,0,0);
    body.scale.setScalar(1);
    const scale=harness.align(weapon,aim);
    const local=body.worldToLocal(weapon.getWorldPosition(new Vector()).sub(new Vector(0,lift,0)));
    assert.ok(weapon.position.x<-.16 && weapon.position.y>.4);
    body.position.set(.02,1.72,-.031);
    body.rotation.set(-.26,.15,-.21);
    body.scale.set(1.02,.95,1.06);
    harness.align(weapon,aim);
    const pin=body.localToWorld(local).add(new Vector(0,lift,0));
    assert.ok(weapon.getWorldPosition(new Vector()).distanceTo(pin)<1e-8);
    assert.deepEqual(weapon.scale.toArray(),[scale,scale,scale]);
  }
  assert.equal(body.children.length,3,"re-equipping a bow reuses its fittings");
  for(const id of ["sword","orb","chakram",null]){
    harness.equip(id);
    assert.equal(dog.userData.shoulderMount,false);
    assert.ok(!body.children.some(c=>c.visible));
  }
});

test("the recurve, arrow and bolt carry finite normals, grain and material coordinates",()=>{
  const batch=parts();
  batch.wood(recurveLimb(),0x7b3f21,0,0,0,1,1,1);
  featheredArrow(batch);
  featheredArrow(batch,true);
  for(const piece of batch.finish()){
    assert.deepEqual(Object.keys(piece.attributes).sort(),["color","normal","position","toolFinish","uv"]);
    assert.ok(piece.index.array.every(i=>i<piece.attributes.position.count));
    for(const attr of Object.values(piece.attributes))assert.ok(attr.array.every(Number.isFinite));
  }
});
