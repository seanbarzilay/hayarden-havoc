import {test} from "node:test";
import assert from "node:assert/strict";
import {busGap,shelterStops,crossingChecks,crossingGap,drivingRoute,streamTraffic,trafficDepot} from "../src/stream-traffic.js";

const place=v=>v.route.pose(v.distance,v.pose);
const dog=(x,z=10)=>({x,z});
const street={points:[[0,0],[1000,0]],speed:10,spacing:147};
const block={...street,points:[[0,0],[100,0]],spacing:200};

function fixture(lane=street,types=[false,false]){
  const depot=trafficDepot();
  const vehicles=types.map((bus,voice)=>({
    bus,voice,route:depot,pose:{},object:{visible:false},streamed:true,idle:true,
    halfLength:bus?4.7:2,halfWidth:bus?1.2:1,stage:0,wear:0,distance:0
  }));
  depot.vehicles.push(...vehicles);
  vehicles.forEach(place);
  return {depot,vehicles,...streamTraffic([lane],depot,vehicles,place)};
}

test("distance follows the road through uneven segments and outgoing turns",()=>{
  const route=drivingRoute({points:[[0,0],[3,4],[3,6],[-17,6]]});
  assert.equal(route.length,27);
  const p={};
  route.pose(2.5,p);
  assert.deepEqual(p,{x:1.5,z:2,dx:.6,dz:.8});
  route.pose(5,p);
  assert.deepEqual(p,{x:3,z:4,dx:0,dz:1});
  route.pose(16,p);
  assert.deepEqual(p,{x:-6,z:6,dx:-1,dz:0});
  route.pose(route.length,p);
  assert.equal(p.x,-17);
});

test("fast travel immediately reuses the same actors and restores delayed traffic on return",()=>{
  const {vehicles,tick}=fixture();
  tick(0,dog(50));
  const [a,b]=vehicles,route=a.route;
  assert.deepEqual(vehicles.map(v=>v.pose.x),[37,137]);
  // Simulate the local driver moving, then waiting for a crossing.
  a.distance=61.25;
  place(a);
  a.speed=0;
  a.lead=b;
  a.blocked=a.dogAhead=true;
  tick(0,dog(550));
  assert.deepEqual(vehicles.map(v=>v.pose.x),[537,637]);
  assert.equal(a.speed,street.speed);
  assert.equal(a.lead,null);
  assert.equal(a.blocked,false);
  assert.equal(a.dogAhead,false);
  tick(2,dog(85));
  assert.deepEqual(vehicles.map(v=>v.pose.x),[81.25,157]);
  assert.equal(route.vehicles.length,2);
  for(const v of vehicles){
    assert.ok(route.vehicles.includes(v));
    assert.equal(v.slot.car,v);
    assert.equal(v.object.visible,true);
    assert.equal(v.distance,v.nextDistance);
  }
});

test("reset clears lane membership, hides the pool and rewinds its clock",()=>{
  const {vehicles,depot,tick,reset}=fixture();
  tick(1,dog(50));
  const {route}=vehicles[0];
  const slots=vehicles.map(v=>v.slot);
  reset();
  reset();
  assert.equal(route.vehicles.length,0);
  assert.ok(slots.every(s=>s.car===null));
  for(const v of vehicles){
    assert.equal(v.route,depot);
    assert.equal(v.idle,true);
    assert.equal(v.object.visible,false);
    assert.equal(v.speed,0);
  }
  tick(0,dog(50));
  assert.deepEqual(vehicles.map(v=>v.pose.x),[37,137]);
});

test("damaged cars and buses stay bound to their original slots outside streaming range",()=>{
  for(const bus of [false,true]){
    const {vehicles,tick}=fixture({...block,bus},[!bus,bus]);
    tick(0,dog(40));
    const [spare,v]=vehicles;
    assert.ok(spare.idle);
    assert.ok(!v.idle);
    const slot=v.slot;
    v[bus?"wear":"stage"]=1;
    tick(0,dog(500));
    assert.equal(slot.car,v);
    assert.equal(v.route.vehicles[0],v);
    assert.equal(v.object.visible,true);
    v[bus?"wear":"stage"]=0;
    tick(.25,dog(500));
    assert.equal(slot.car,null);
    assert.ok(v.idle);
  }
});

test("a blocked spawn stays offscreen when the dog takes a small step away",()=>{
  const {vehicles,tick}=fixture({...block,points:[[0,0],[0,100]]});
  tick(0,dog(1,40));
  assert.ok(vehicles.every(v=>v.idle));
  tick(.3,dog(10,40));
  assert.ok(vehicles.every(v=>v.idle));
  tick(0,dog(50,40));
  assert.equal(vehicles[0].pose.z,40);
});

test("the dog and traffic on other routes block both spawning and wrapping",()=>{
  const {vehicles,tick,canWrap}=fixture(block,[false]);
  const [v]=vehicles;
  const other={route:{},halfLength:4.7,halfWidth:1.2,pose:{x:37,z:4,dx:0,dz:1}};
  vehicles.push(other);
  tick(0,dog(50));
  assert.ok(v.idle);
  other.pose.x=0;
  tick(0,dog(10));
  assert.ok(!v.idle);
  assert.equal(canWrap(v,dog(10)),false);
  other.idle=true;
  assert.equal(canWrap(v,dog(2,1)),false);
  assert.equal(canWrap(v,dog(10)),true);
});

test("crossing priority follows arrival time, breaks ties and protects a stopped vehicle in the junction",()=>{
  const a={route:{},streamed:true,halfLength:2,halfWidth:1,speed:5,voice:2,pose:{x:0,z:0,dx:1,dz:0}};
  const b={...a,route:{},voice:1,pose:{x:10,z:-10,dx:0,dz:1}};
  const traffic=[a,b];
  assert.equal(crossingGap(a,traffic),6.15);
  assert.equal(crossingGap(b,traffic),Infinity);
  b.speed=2;
  assert.equal(crossingGap(a,traffic),Infinity);
  assert.equal(crossingGap(b,traffic),6.15);
  b.speed=0;
  b.pose.z=0;
  assert.equal(crossingGap(a,traffic),6.15);
  a.pose.x=6.5;
  assert.equal(crossingGap(a,traffic),0);
  b.pose.z=4;
  assert.equal(crossingGap(a,traffic),Infinity);
});

test("buses pause once per right-hand shelter, aligning the door through a bend",()=>{
  const points=[[0,0],[0,120],[140,120]];
  const shelters=shelterStops(points,[
    {x:-5,z:60},{x:5,z:80},{x:-5,z:64},{x:15,z:124},{x:80,z:114},{x:133,z:124}
  ]);
  assert.deepEqual(shelters,[56.65,131.65]);
  const bus={route:{shelters},distance:50};
  assert.ok(Math.abs(busGap(bus,.04)-6.65)<1e-6);
  bus.distance=shelters[0];
  for(let i=0;i<65;i++)assert.equal(busGap(bus,.04),0);
  assert.equal(busGap(bus,.04),75);
  bus.distance=150;
  assert.equal(busGap(bus,.04),Infinity);
});

test("the crossing shortlist matches a full scan after pooling and fast travel",()=>{
  const cars=Array.from({length:80},(_,i)=>({
    route:{},voice:i,speed:i%7+2,streamed:i%3===0,
    halfLength:2,halfWidth:1,pose:{x:10*(i%10),z:10*Math.floor(i/10),dx:i%2,dz:1-i%2}
  }));
  const checks=crossingChecks(cars);
  function compare(){
    checks.refresh();
    const streamed=cars.filter(v=>v.streamed&&!v.idle);
    for(const v of cars)if(!v.idle)
      assert.equal(checks.gap(v),crossingGap(v,v.streamed?cars:streamed));
  }
  compare();
  assert.ok(cars.some(v=>Number.isFinite(checks.gap(v))));
  for(const v of cars)if(v.streamed)v.idle=true;
  compare();
  cars[0].idle=false;
  cars[0].pose.x=700;
  compare();
  cars[0].pose.x=10;
  compare();
});
