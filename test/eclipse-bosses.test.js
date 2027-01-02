import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {createEclipseHazards} from "../src/eclipse-bosses.js";

function simulate(id,{rage=false,reduced=false,jump=[],gaps=[],run=false,cancel=false}={}){
  const scene=new Scene(),hazard=createEclipseHazards(scene),hits=[];
  const site={x:-197,z:-648,id,r:16},boss={x:site.x+3,z:site.z-2};
  const bearing=-3.02,period=id==="crane"?1.22:1.32;
  const player={x:boss.x,z:boss.z};
  hazard.launch(site,player,boss,bearing,rage);
  assert.ok(hazard.hint);
  for(let j=0;j<100;j++){
    if(cancel&&j===2)hazard.clear();
    const beat=Math.floor(j*.04/period);
    const angle=bearing+(gaps[beat]||0)*Math.PI/6;
    player.x=boss.x+6*Math.sin(angle)+(run?j*.05:0);
    player.z=boss.z+6*Math.cos(angle);
    hazard.tick(.04,player,!!jump[beat],damage=>hits.push(damage),reduced);
  }
  assert.equal(hazard.hint,"");
  assert.equal(scene.children[0].visible,false);
  return hits;
}

test("Bell rite requires jumping on red, landing and stopping for blue, then jumping again in rage",()=>{
  for(const reduced of [false,true]){
    assert.deepEqual(simulate("crane",{reduced}),[27]);
    assert.deepEqual(simulate("crane",{reduced,jump:[true,true]}),[27]);
    assert.deepEqual(simulate("crane",{reduced,jump:[true],run:true}),[27]);
    assert.deepEqual(simulate("crane",{reduced,jump:[true]}),[]);
    assert.deepEqual(simulate("crane",{reduced,rage:true,jump:[true]}),[27]);
    assert.deepEqual(simulate("crane",{reduced,rage:true,jump:[true,false,true]}),[]);
    assert.deepEqual(simulate("crane",{reduced,cancel:true}),[]);
  }
});

test("Eclipse claws face the strike bearing and invert all six safe sectors in rage",()=>{
  for(const reduced of [false,true]){
    assert.deepEqual(simulate("lynx",{reduced,jump:[true]}),[38]);
    assert.deepEqual(simulate("lynx",{reduced,gaps:[-1]}),[]);
    assert.deepEqual(simulate("lynx",{reduced,rage:true,gaps:[-1,-1]}),[38]);
    assert.deepEqual(simulate("lynx",{reduced,rage:true,gaps:[0,1]}),[38,38]);
    assert.deepEqual(simulate("lynx",{reduced,rage:true,gaps:[1,2]}),[]);
    assert.deepEqual(simulate("lynx",{reduced,cancel:true}),[]);
  }
});
