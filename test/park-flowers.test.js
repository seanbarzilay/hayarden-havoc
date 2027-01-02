import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {createParkDamage} from "../src/park-damage.js";
import {parkFlowers} from "../src/park-flowers.js";

function garden(){
  let seed=391603385;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const scene=new Scene(),damage=createParkDamage(),post={};
  const trough=damage.item("planter",0,0,.55,1,post),bed=damage.item("shrub",6,0,.38);
  const flowers=parkFlowers(scene,damage,rand,()=>{});
  flowers.trough(trough,(u,v)=>[v,u],5,true);
  flowers.mound(bed,6,0,1);
  const mesh=flowers.finish();
  assert.equal(scene.children.length,1);
  return {mesh,damage,post,trough,bed};
}

test("park flowers stay rooted in the planter and keep the original per-bed triangle budget",()=>{
  const {mesh,trough,bed}=garden(),copy=garden().mesh;
  assert.deepEqual(mesh.instanceMatrix.array,copy.instanceMatrix.array);
  assert.deepEqual(mesh.instanceColor.array,copy.instanceColor.array);
  assert.ok(trough.parts.length>0&&bed.parts.length>0);
  assert.equal(mesh.count,trough.parts.length+bed.parts.length);
  for(const {index} of trough.parts){
    const pose=mesh.instanceMatrix.array.subarray(index*16);
    assert.ok(Math.abs(pose[12])<.427&&Math.abs(pose[14])<2.407);
    assert.ok(Math.abs(pose[13]-.53)<1e-6);
  }
  const {attributes,index}=mesh.geometry;
  assert.ok(index.count/3*bed.parts.length<=2400);
  for(const attr of Object.values(attributes))assert.ok(attr.array.every(Number.isFinite));
  assert.ok(index.array.every(i=>i<attributes.position.count));
  const {normal,uv}=attributes;
  assert.ok(uv.array.some((v,i)=>i%2&&v>1));
  assert.ok(uv.array.some((v,i)=>i%2&&v< -1));
  for(let i=0;i<normal.count;i++)
    assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99);
});

test("breaking a planter or shrub hides only its own flowers and reset restores every stem",()=>{
  const {mesh,damage,post,trough,bed}=garden();
  const transforms=mesh.instanceMatrix.array,original=transforms.slice();
  for(const [x,target,other] of [[0,trough,bed],[6,bed,trough]]){
    const destroyed=[];
    assert.equal(damage.hit(x,0,.01,1,(u,v,kind)=>destroyed.push(kind),assert.fail),1);
    assert.deepEqual(destroyed,[target.kind]);
    assert.equal(post.razed,target===trough);
    for(const {index} of target.parts)
      assert.ok(transforms.subarray(index*16,index*16+16).every(n=>n===0));
    for(const {index} of other.parts)assert.equal(transforms[index*16+15],1);
    damage.reset();
    assert.equal(post.razed,false);
    assert.deepEqual(transforms,original);
  }
});
