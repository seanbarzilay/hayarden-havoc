import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,on as Group,fn as Cylinder,Pi as Sphere,dr as Cone} from "../src/three.js";
import {weaponUnlocked} from "../src/district-arms.js";
import {rangerArms,rangerColors,rangerHead,rangerIcons,rangerPose,rangerSkills,hornbillBonus} from "../src/ranger-arms.js";

test("Ranger weapons unlock at four levels and two distinct Safari wins",()=>{
  assert.equal(new Set(rangerArms.map(w=>w.id)).size,6);
  const bosses=[{id:"giraffe"},{id:"zebra"}];
  assert.deepEqual(rangerArms.map(w=>w.boss??w.unlock),[5,8,12,16,"giraffe","zebra"]);
  for(const w of rangerArms){
    assert.ok(rangerColors[w.id]&&rangerIcons[w.id]);
    assert.ok(w.damage>0&&w.reach>0&&w.cooldown>0&&w.cost>0&&Math.abs(w.arc)<=1);
    if(w.boss){
      const i=bosses.findIndex(b=>b.id===w.boss);
      assert.equal(weaponUnlocked(w,30,bosses,[i,1-i]),false);
      assert.equal(weaponUnlocked(w,1,bosses,[1-i,i]),true);
    }else{
      assert.equal(weaponUnlocked(w,w.unlock-1),false);
      assert.equal(weaponUnlocked(w,w.unlock),true);
    }
  }
});

test("Each head has a complete grip, finite wave and a reduced-motion pose",()=>{
  const rod=new Cylinder(),bead=new Sphere(),tip=new Cone();
  for(const w of rangerArms){
    let parts=0,waves=0;
    function check(g,color,x,y,z,sx,sy,sz,...rotation){
      assert.ok(g.index&&g.attributes.normal);
      assert.ok([color,x,y,z,sx,sy,sz,...rotation].every(Number.isFinite));
      assert.ok(sx>0&&sy>0&&sz>0);
    }
    const part=(...args)=>{parts++;check(...args);};
    const wave={part:(...args)=>{waves++;check(...args);}};
    const band=(shade,y,r,h)=>part(rod,shade,0,y,0,r,h,r);
    const profile=rows=>{
      for(const row of rows)assert.ok(row.every(Number.isFinite)&&row[1]>0&&row[2]>0);
      return rod;
    };
    rangerHead(w.id,{...w,hue:rangerColors[w.id],part,wave,band,profile,rod,tip,bead});
    assert.ok(parts>3&&waves>1,w.id);
    const held=new Group(),fx=new Group();
    function pose(t,reduced){
      rangerPose(w.id,held,fx,t,reduced);
      held.updateMatrix();fx.updateMatrix();
      const values=[...held.matrix.elements,...fx.matrix.elements];
      assert.ok(values.every(Number.isFinite));
      return values;
    }
    assert.notDeepEqual(pose(.36,false),pose(0,false));
    assert.deepEqual(pose(.36,true),pose(0,true));
  }
});

function setup(){
  const scene=new Scene(),player={x:1,y:.08,z:4},skill=rangerSkills(scene,()=>.08),hits=[],pickups=[];
  const tick=(time,reduced=false)=>skill.tick(player,time,reduced,(...args)=>hits.push(args),(...args)=>pickups.push(args));
  return {scene,player,skill,hits,pickups,tick};
}

test("Hornbill punishes only recovery and stagger",()=>{
  for(const state of ["attack","windup","wind","roar","walk","idle","hit"])assert.equal(hornbillBonus(1,.25,state),1);
  for(const state of ["recover","stagger"])assert.equal(hornbillBonus(1,1,state),2);
});

test("Spurs empower a single stomp for three seconds, even after an intervening bark",()=>{
  const skill=rangerSkills(),hit=(kind,time)=>skill.hit("impala",kind,null,time);
  assert.equal(hit("stomp",0),0);
  hit("bite",1);hit("bark",2);
  assert.ok(skill.ready("impala",3.9));
  assert.equal(hit("stomp",3.9),25);
  assert.equal(hit("stomp",3.91),0);
  hit("bite",4);
  assert.equal(hit("stomp",7),0);
  hit("bite",8);skill.clear();
  assert.equal(hit("stomp",9),0);
});

test("Nectar blooms on the third strike, stays at its origin and can only be taken once",()=>{
  const {scene,player,skill,pickups,tick}=setup();
  const hit=t=>skill.hit("honeyguide","bite",player,t);
  hit(1);hit(2);skill.hit("honeyguide","bark",player,2.1);
  assert.equal(scene.children.length,0);
  hit(3);tick(4.49);
  player.x+=2;hit(4.5);tick(4.5,true);
  assert.equal(pickups.length,0);
  assert.equal(scene.children[0].position.x,1);
  player.x=1;tick(4.51);tick(4.52);
  assert.deepEqual(pickups,[[16,20]]);
  hit(5);hit(6);hit(7);tick(13.5);
  assert.equal(scene.children.length,2);
  assert.ok(scene.children.every(m=>!m.visible));
  assert.equal(pickups.length,1);
});

test("Fever Dart snapshots both actor and wildlife locations, with one blast even across a slow frame",()=>{
  const {skill,hits,tick,scene}=setup(),target={x:7,z:8};
  skill.dart({root:{position:target}},0);target.z=18;
  tick(.79);assert.equal(hits.length,0);
  tick(.8);tick(1);
  assert.equal(hits[0][0].z,8);assert.deepEqual(hits[0].slice(1),[2.8,61]);
  skill.dart(target,2);tick(4,true);tick(5);
  assert.equal(hits.length,2);
  assert.equal(hits[1][0].z,18);
  skill.dart(target,6);skill.clear();tick(7);
  assert.equal(hits.length,2);assert.ok(scene.children.every(m=>!m.visible));
});

test("Crown only protects against the first blow in the guard window and queues thorns at the impact",()=>{
  const {skill,hits,tick,player}=setup();
  skill.hit("acacia","bite",player,0);
  assert.equal(skill.hurt("acacia",player,0,9),0);
  skill.hit("acacia","bark",player,1);
  assert.equal(skill.hurt("acacia",player,3,9),0);
  skill.hit("acacia","bark",player,4);
  assert.equal(skill.hurt("acacia",player,4.5,9),4);
  assert.equal(skill.hurt("acacia",player,4.7,19),0);
  player.x=30;tick(4.71);tick(5);
  assert.equal(hits.length,1);
  assert.equal(hits[0][0].x,1);
  assert.deepEqual(hits[0].slice(1),[4,58]);
});

test("Sabres bank three moving strikes and spend only on a stationary cut",()=>{
  const skill=rangerSkills(),hit=(speed,kind="bite")=>skill.hit("stripe",kind,null,0,speed);
  for(let i=1;i<=4;i++){
    hit(1);
    assert.equal(skill.bonus("stripe",1),0);
    assert.equal(skill.bonus("stripe",0),28*Math.min(3,i));
  }
  hit(0,"stomp");hit(0,"bark");assert.equal(skill.bonus("stripe",0),84);
  hit(0);assert.equal(skill.bonus("stripe",0),0);
  hit(2);skill.clear();assert.equal(skill.bonus("stripe",0),0);
});
