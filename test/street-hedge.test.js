import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,on as Group,de as Mesh,Bn as Box,tn as Texture} from "../src/three.js";
import {streetHedges} from "../src/street-hedge.js";
import {labelTargets} from "../src/street/targets.js";

function seed(n){
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}

test("street hedges reuse one painted material and bounded, quantizable shapes",()=>{
  const world=new Scene(),plant=streetHedges(()=>new Texture(),seed);
  for(let i=0;i<13;i++)plant(world,431+i*3,.418,247+i,3.2,1.104,.76,-.32);
  for(const w of [6.79,10.28])for(const h of [.63,1.06,1.89])
    plant(world,0,.584,0,w,h,.648,0,seed(1899));
  assert.equal(new Set(world.children.map(m=>m.material)).size,1);
  const shapes=new Set(world.children.map(m=>m.geometry));
  assert.ok(shapes.size<=10);
  for(const g of shapes){
    const {position,color,normal}=g.attributes;
    for(const a of Object.values(g.attributes)){
      assert.equal(a.count,position.count);
      assert.ok(a.array.every(Number.isFinite));
    }
    assert.ok(color.array.every(n=>n>=0&&n<2));
    assert.ok(g.index.array.every(n=>n<position.count));
    assert.ok(g.index.count/3<=1300);
    for(let i=0;i<position.count;i++)
      assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99);
  }
});

test("the retaining wall and pruned body break together while rooted shoots retain their own targets",()=>{
  const world=new Scene(),wall=new Group(),plant=streetHedges(()=>new Texture(),seed);
  wall.position.set(-521.65,0,237.14);wall.rotation.y=1.85;
  world.add(wall);
  const stone=new Mesh(new Box(10.33,.642,.355));
  stone.position.y=.321;wall.add(stone);
  const layout=seed(419112),expected=seed(419112);
  const body=plant(wall,0,.584,0,10.33,1.47,.648,0,layout);
  world.updateMatrixWorld(true);
  const rows=labelTargets(world,new Set(),[],null);
  assert.equal(stone.damageId,body.damageId);
  assert.ok(body.position.y+body.geometry.boundingBox.min.y*body.scale.y<.642);
  const shoots=wall.children.filter(m=>m.userData.hedgeShoot);
  assert.equal(shoots.length,10);
  for(const shoot of shoots){
    assert.equal(rows[5*shoot.damageId-1],4);
    assert.equal(shoot.position.x,(expected()-.5)*10.33);
    for(let i=0;i<4;i++)expected();
    const {min,max}=shoot.geometry.boundingBox;
    assert.ok(shoot.position.y+min.y*shoot.scale.y<0);
    assert.ok(shoot.position.y+max.y*shoot.scale.y>.642);
  }
  assert.equal(layout(),expected());
});
