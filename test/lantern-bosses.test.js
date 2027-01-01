import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {createLanternHazards} from "../src/lantern-bosses.js";

function encounter(id,{rage=false,jump=false,cancel=false,reduced=false,run=false}={}){
  const hazard=createLanternHazards(new Scene()),site={x:-301,z:712,r:16,id};
  const player={x:site.x,z:site.z+3},hits=[];
  hazard.launch(site,player,site,0,rage);
  assert.ok(hazard.hint);
  for(let i=0;i<115;i++){
    if(run)player.x=site.x+Math.min(13,i*.19);
    if(cancel&&i===6)hazard.clear();
    hazard.tick(.04,player,jump,hp=>hits.push(hp),reduced);
  }
  assert.equal(hazard.hint,"");
  return hits;
}

test("timber lanes can be jumped or sidestepped, with two passes in rage",()=>{
  for(const reduced of [false,true]){
    assert.deepEqual(encounter("boar",{reduced}),[32]);
    assert.deepEqual(encounter("boar",{rage:true,reduced}),[32,32]);
    for(const mode of ["jump","run","cancel"])assert.deepEqual(encounter("boar",{rage:true,[mode]:true,reduced}),[]);
  }
});
test("night blooms lock onto footprints and burst after the dog has time to move",()=>{
  for(const reduced of [false,true]){
    assert.deepEqual(encounter("moth",{reduced}),[24,24,24]);
    assert.deepEqual(encounter("moth",{rage:true,reduced}),[24,24,24,24]);
    for(const mode of ["run","cancel"])assert.deepEqual(encounter("moth",{rage:true,[mode]:true,reduced}),[]);
  }
});
