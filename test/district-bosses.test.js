import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {createDistrictHazards,createMantis,createPeacock} from "../src/district-bosses.js";

function arena(id,rage,reduced){
  const scene=new Scene(),hazard=createDistrictHazards(scene);
  const site={id,x:-1440,z:-655,r:16},boss={x:site.x+1,z:site.z-2};
  const dog={x:boss.x,z:boss.z+8},hits=[];
  hazard.launch(site,dog,boss,0,rage);
  const mark=scene.children[0];
  function beat(dx,dz){
    dog.x+=dx;dog.z+=dz;
    assert.ok(hazard.hint);
    const frames=id==="peacock"?73:52;
    for(let i=0;i<frames;i++)hazard.tick(.02001,dog,true,(...args)=>hits.push(args),reduced);
  }
  return {hits,hazard,beat,mark,boss,dog};
}

test("Opal bands stay around the landing point, then trade places below half health",()=>{
  for(const reduced of [false,true]){
    const a=arena("peacock",false,reduced),{x,z}=a.boss;
    a.boss.x+=3;
    a.beat(0,0);
    assert.deepEqual(a.hits,[[37,x,z]]);
    assert.equal(a.mark.visible,false);
    const b=arena("peacock",true,reduced);
    b.beat(0,-4);
    assert.equal(b.mark.material.uniforms.offset.value,4);
    b.beat(0,0);
    assert.deepEqual(b.hits,[[37,x,z]]);
    const c=arena("peacock",true,reduced);
    c.beat(0,-4);c.beat(0,4);
    assert.deepEqual(c.hits,[]);
    assert.equal(c.hazard.hint,"");
  }
});

test("Orchid blades lock a new cross every cut and add a third in phase II",()=>{
  for(const reduced of [false,true]){
    const a=arena("mantis",false,reduced),{x,z}=a.dog;
    a.beat(3,3); // First diagonal hits
    a.beat(2,0); // Second cross is axial, aimed at the new position
    assert.deepEqual(a.hits,[[28,x,z],[28,x+3,z+3]]);
    assert.equal(a.mark.visible,false);
    const b=arena("mantis",true,reduced);
    b.beat(3,0);b.beat(-3,-3);b.beat(0,3);
    assert.deepEqual(b.hits,[]);
    assert.equal(b.hazard.hint,"");
    const c=arena("mantis",true,reduced);
    c.beat(3,0);c.beat(-3,-3);c.beat(0,0);
    assert.deepEqual(c.hits,[[28,x,z-3]]);
  }
});

test("Leaving a fight removes projected attacks immediately",()=>{
  for(const id of ["peacock","mantis"]){
    const {hazard,mark,dog}=arena(id,true,false);
    hazard.clear();
    hazard.tick(2,dog,false,()=>assert.fail("Cancelled attack still hit"));
    assert.equal(hazard.hint,"");
    assert.equal(mark.visible,false);
  }
});

test("Both rigs pose all joints through attacks, stagger and defeat",()=>{
  const stub={link(){},ell(){},mount(){}};
  for(const create of [createPeacock,createMantis]){
    const model=create(new Scene(),stub);
    for(const state of ["idle","walk","windup","slam","sweep","peck","charge","stagger","defeat"]){
      for(const u of [0,.5,1]){
        model.pose(1,state,u,true,.3,false);
        model.root.updateMatrixWorld();
        model.root.traverse(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite),state));
      }
    }
  }
});
