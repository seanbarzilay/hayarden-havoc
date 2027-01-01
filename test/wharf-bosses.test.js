import test from "node:test";
import assert from "node:assert/strict";
import { rr as Scene } from "../src/three.js";
import { createWharfHazards } from "../src/wharf-bosses.js";

function attack(id,{rage=false,airborne=false,reduced=false,range=5,cancel=false}={}){
  const hazard=createWharfHazards(new Scene());
  const site={x:-241,z:779,r:16,id}, angle=.67;
  const player={x:site.x+range*Math.sin(angle),z:site.z+range*Math.cos(angle)};
  const boss={x:site.x,z:site.z};
  hazard.launch(site,player,boss,angle,rage);
  const hits=[];
  for(let i=0;i<240;i++){
    if(i===5&&cancel)hazard.clear();
    hazard.tick(1/50,player,airborne,hp=>hits.push(hp),reduced);
    if(i===1)assert.ok(hazard.hint);
  }
  assert.equal(hazard.hint,"");
  return hits;
}

test("each crest hits once, the second is phase two only and a jump clears the wave",()=>{
  for (const reduced of [true,false]) {
    assert.deepEqual(attack("crab",{reduced}),[29]);
    assert.deepEqual(attack("crab",{rage:true,reduced}),[29,29]);
    assert.deepEqual(attack("crab",{rage:true,reduced,airborne:true}),[]);
    assert.deepEqual(attack("crab",{cancel:true}),[]);
  }
});

test("Night watch spares the eye, hits once outside and stops on leaving the court",()=>{
  for(const rage of [true,false])for(const reduced of [true,false]){
    assert.deepEqual(attack("owl",{range:2.49,rage,reduced}),[]);
    assert.deepEqual(attack("owl",{range:3.5,rage,reduced}),[31]);
    assert.deepEqual(attack("owl",{cancel:true,rage,reduced}),[]);
  }
});
