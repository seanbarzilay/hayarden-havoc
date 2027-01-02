import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {sunsetArms,sunsetColors,sunsetIcons,sunsetSkills,sunriseBonus,bellowsBonus} from "../src/sunset-arms.js";

test("Sunset gear has distinct loadout entries, icons and effect colors",()=>{
  assert.equal(new Set(sunsetArms.map(w=>w.id)).size,6);
  for(const {id,unlock,damage,reach,cost,cooldown,arc} of sunsetArms){
    assert.ok(sunsetColors[id]&&sunsetIcons[id]);
    assert.ok(unlock<=30&&damage>0&&reach>0&&cost>0&&cooldown>0&&Math.abs(arc)<=1);
  }
});

test("Glaive and bellows evaluate health and range separately for each target",()=>{
  assert.equal(sunriseBonus(1,.75),1);
  assert.equal(sunriseBonus(3,.751),2);
  assert.equal(bellowsBonus(2),3);
  assert.equal(bellowsBonus(2.001),1);
});

test("Tonfa banks only three hits and discharges once from the point of impact",()=>{
  const scene=new Scene(),skill=sunsetSkills(scene),p={x:2,y:0,z:4},hits=[];
  const tick=time=>skill.tick(time,false,(origin,radius,damage)=>hits.push([origin.x,radius,damage]));
  skill.hurt(p);tick(1);
  for(let i=0;i<5;i++)skill.hit("tonfa",i);
  skill.hurt(p);p.x=5;tick(2);tick(2.1);
  skill.hurt(p);tick(2.5);
  assert.deepEqual(hits,[[2,4,69]]);
  assert.equal(scene.getObjectByName("Sunset shockwave").visible,false);
  skill.hit("tonfa");skill.hurt(p);skill.clear();tick(3);
  assert.equal(hits.length,1);
});

test("Jackal only consumes its three free critical cuts when a hit lands",()=>{
  const skill=sunsetSkills(new Scene());
  const boost=()=>skill.boost("jackal",0);
  assert.equal(boost(),1);
  skill.heal();
  for(let i=0;i<3;i++){
    assert.equal(boost(),2);
    assert.equal(boost(),2);
    skill.hit("jackal");
  }
  assert.equal(boost(),1);
  skill.heal();skill.clear();
  assert.equal(boost(),1);
});

test("Reel relocates on dodge and detonates at the last marker even after moving away",()=>{
  const scene=new Scene(),skill=sunsetSkills(scene,()=>.15),p={x:1,y:0,z:2},hits=[];
  const tick=time=>skill.tick(time,true,(origin,radius,damage)=>hits.push([origin.z,radius,damage]));
  skill.bark();tick(0);
  skill.dodge(p);p.z=9;skill.dodge(p);p.z=20;
  const marker=scene.getObjectByName("Thunder trap");
  assert.equal(marker.position.z,9);
  skill.bark();assert.equal(marker.visible,false);
  skill.dodge(p);tick(1);tick(1.1);
  assert.equal(marker.visible,true);
  assert.equal(scene.getObjectByName("Sunset shockwave").scale.x,4);
  skill.clear();skill.bark();tick(1.2);
  assert.deepEqual(hits,[[9,4,78]]);
  assert.ok(scene.children.every(mesh=>!mesh.visible));
  assert.equal(scene.children.length,2);
});

test("Solstice changes from power to healing on exact four-second boundaries",()=>{
  const skill=sunsetSkills(new Scene());
  for(const [time,power,life] of [[0,2,0],[3.999,2,0],[4,1,9],[7.999,1,9],[8,2,0]]){
    assert.equal(skill.boost("solstice",time),power);
    assert.equal(skill.hit("solstice",time),life);
  }
});
