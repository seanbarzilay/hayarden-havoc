import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {createAuroraHazards} from "../src/aurora-bosses.js";

function fight(id,{across=[],along=0,jump=false,cancel=false,rage=true,reduced=false}={}){
  const scene=new Scene(),hazard=createAuroraHazards(scene),hits=[];
  const site={x:542,z:-55,r:16,id};
  const player={x:site.x+3,z:site.z-1};
  const origin={...player};
  const heading=2.16,s=Math.sin(heading),c=Math.cos(heading);
  const period=id==="rhino"?1.15:1.03;
  hazard.launch(site,player,site,heading,rage);
  assert.ok(hazard.hint);
  for(let j=0;j<95;j++){
    if(cancel&&j===3)hazard.clear();
    const lateral=across[Math.floor(j*.04/period)]||0;
    player.x=origin.x+c*lateral+s*along;
    player.z=origin.z-s*lateral+c*along;
    hazard.tick(.04,player,jump,hp=>hits.push(hp),reduced);
  }
  assert.equal(hazard.hint,"");
  assert.equal(scene.children[0].visible,false);
  return hits;
}

test("Basalt Yard alternates tiles in rage and jumping clears a quake",()=>{
  for(const reduced of [false,true]){
    assert.deepEqual(fight("rhino",{reduced}),[35]);
    assert.deepEqual(fight("rhino",{across:[0,-4.6],reduced}),[35,35]);
    assert.deepEqual(fight("rhino",{across:[4.6,0],reduced}),[]);
    assert.deepEqual(fight("rhino",{along:-4.6,rage:false,reduced}),[]);
    assert.deepEqual(fight("rhino",{jump:true,reduced}),[]);
    assert.deepEqual(fight("rhino",{cancel:true,reduced}),[]);
  }
});

test("Aurora lanes track the strike axis and require strafing on every beat",()=>{
  for(const reduced of [false,true]){
    assert.deepEqual(fight("ray",{along:5,jump:true,reduced}),[26,26]);
    assert.deepEqual(fight("ray",{across:[0,3.8,0],reduced}),[26,26,26]);
    assert.deepEqual(fight("ray",{across:[0,3.8,0],rage:false,reduced}),[26,26]);
    assert.deepEqual(fight("ray",{across:[-3.8,0,3.8],reduced}),[]);
    assert.deepEqual(fight("ray",{cancel:true,reduced}),[]);
  }
});
