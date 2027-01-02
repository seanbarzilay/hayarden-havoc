import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {createGiraffe,createZebra,createPlainsHazards,plainsCourt} from "../src/plains-bosses.js";

function attack(id,rage,bearing=0){
  const scene=new Scene(),hazard=createPlainsHazards(scene);
  const target={x:198,z:1280},hits=[];
  hazard.launch({id,x:195,z:1280,r:16},target,{x:195,z:1274},bearing,rage);
  const tick=dt=>hazard.tick(dt,target,true,(...args)=>hits.push(args),true);
  return {hazard,target,hits,tick,mark:scene.children[0]};
}

test("Briar Crown targets the dog at cast time, then inverts the first bloom in phase two",()=>{
  const a=attack("giraffe",true);
  a.tick(1.31);
  assert.equal(a.hits.length,0);
  a.tick(.02);
  assert.deepEqual(a.hits,[[38,198,1280]]);
  assert.match(a.hazard.hint,/Return/);
  a.target.x+=4;
  a.tick(1.33);
  assert.equal(a.hits.length,2);
  assert.equal(a.mark.visible,false);

  for(const rage of [false,true]){
    const b=attack("giraffe",rage);
    b.target.z-=3.3;
    b.tick(rage?1.34:1.65);
    assert.equal(b.mark.visible,rage);
    b.target.z+=3.3;
    b.tick(1.34);
    assert.equal(b.hits.length,0);
  }
});

test("Thunder Run respects perpendicular strafes, including a lane switch on the return",()=>{
  for(const bearing of [0,.66,Math.PI/2,Math.PI]){
    const a=attack("zebra",true,bearing);
    a.target.x+=2.9*Math.cos(bearing);
    a.target.z-=2.9*Math.sin(bearing);
    for(let j=0;j<73;j++)a.tick(.04);
    assert.equal(a.hits.length,0);
    assert.match(a.hazard.hint,/Switch/);
    a.target.x=198;a.target.z=1280;
    for(let j=0;j<73;j++)a.tick(.04);
    assert.equal(a.hits.length,0);
    assert.equal(a.mark.visible,false);

    const b=attack("zebra",true,bearing);
    b.tick(3);
    assert.deepEqual(b.hits,[[36,198,1280]]);
    b.target.x+=2.9*Math.cos(bearing);
    b.target.z-=2.9*Math.sin(bearing);
    b.tick(3);
    assert.equal(b.hits.length,2);
  }
});

test("Lightning only connects once per front, with no return in phase one",()=>{
  const a=attack("zebra",false);
  a.tick(1.82);
  assert.equal(a.hits.length,0);
  for(let i=0;i<500;i++)a.tick(.007);
  assert.equal(a.hits.length,1);
  assert.equal(a.mark.visible,false);
});

test("Leaving either arena immediately clears pending hits and labels",()=>{
  for(const id of ["giraffe","zebra"]){
    const a=attack(id,true);
    a.hazard.clear();a.tick(10);
    assert.equal(a.hits.length,0);
    assert.equal(a.hazard.hint,"");
    assert.equal(a.mark.visible,false);
  }
});

test("Both rigs keep all limbs attached with finite transforms in each attack",()=>{
  const art={
    ell(c,...args){assert.ok(args.every(Number.isFinite));},
    link(c,a,b,r,end=r){assert.ok([...a,...b,r,end].every(Number.isFinite));},
    mount(){}
  };
  for(const [id,create] of [["giraffe",createGiraffe],["zebra",createZebra]]){
    const scene=new Scene();
    plainsCourt(scene,{id,r:16},art);
    const model=create(scene,art);
    for(const state of ["idle","walk","windup","peck","sweep","charge","slam","stagger","defeat"]){
      for(const u of [0,.27,.6,1])for(const reduced of [false,true]){
        model.pose(6,state,u,true,.25,reduced,"slam");
        model.root.updateMatrixWorld();
        let instances=0;
        model.root.traverse(node=>{
          assert.ok(node.matrixWorld.elements.every(Number.isFinite));
          if(node.isInstancedMesh){
            assert.ok(node.visible&&node.instanceMatrix.array.every(Number.isFinite));
            instances+=node.count;
          }
        });
        assert.equal(instances,18);
      }
    }
  }
});
