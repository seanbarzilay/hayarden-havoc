import test from "node:test";
import assert from "node:assert/strict";
import {safariLanes} from "../src/safari-lanes.js";
import {safariMap,safariPlaces,safariLookouts,safariBlocked,safariWater,populateSafari} from "../src/safari-map.js";
import {reserveHunters} from "../src/reserve-hunters.js";
import {savannaHunters} from "../src/savanna-hunters.js";
import {zooSites} from "../src/safari-zoo.js";

const [drive]=safariLanes();
const roads=safariMap.paths.filter(p=>p.width===6.6).flatMap(({points})=>
  points.slice(1).map(([x,z],i)=>{
    const [a,b]=points[i],dx=x-a,dz=z-b;
    return {a,b,dx,dz,length2:dx*dx+dz*dz};
  }));
function pavement(x,z){
  return roads.some(({a,b,dx,dz,length2})=>{
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/length2));
    return (x-a-dx*t)**2+(z-b-dz*t)**2<3.3**2;
  });
}

test("Safari cars take the ticket gate, roundabout, western drive and Lion Range in order",()=>{
  const {points,speed,spacing,loop}=drive;
  assert.equal(loop,false);
  assert.ok(speed>=4&&speed<=6);
  assert.ok(spacing>=45&&spacing<=65);
  const checkpoints=[[90,895],[97.5,1026.65],[-663,1639],[-1044,1579],
    [-253,2251],[89,2103],[275,1115],[126,899]];
  let length=0,prev;
  let next=0;
  for(const [i,[x,z]] of points.entries()){
    if(next<checkpoints.length){
      const [u,v]=checkpoints[next];
      if(Math.hypot(u-x,v-z)<6)next++;
    }
    if(!i)continue;
    const [a,b]=points[i-1],d=Math.hypot(x-a,z-b);
    assert.ok(d>.1&&Number.isFinite(d));
    const direction=Math.atan2(x-a,z-b);
    if(prev!==undefined)assert.ok(Math.cos(direction-prev)>.98,"abrupt steering change");
    prev=direction;
    length+=d;
  }
  assert.equal(next,checkpoints.length);
  assert.ok(length>5800&&length<6100);
});

test("Touring cars stay on the drive and clear of stops, barriers and wildlife sites",()=>{
  const posts=[...reserveHunters,...savannaHunters].flatMap(t=>t.sites).filter(([,z])=>z>900);
  const courts=[[24,2102],[-349,1760],[195,1280],[-760,1585]].map(([x,z])=>({x,z,r:16}));
  const {herds,pride}=populateSafari(courts,posts,zooSites);
  const animals=[...herds,...pride,...zooSites];
  const stops=[...safariPlaces,...safariLookouts];
  const {points}=drive;
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i],d=Math.hypot(u-a,v-b);
    const dx=(u-a)/d,dz=(v-b)/d;
    for(let t=0;t<d;t+=.8){
      const x=a+t*dx,z=b+t*dz;
      assert.ok(!safariBlocked(x,z,1.4)&&!safariWater(x,z,2));
      assert.ok(stops.every(([,p,q])=>(p-x)**2+(q-z)**2>1.5**2));
      assert.ok(courts.every(c=>(c.x-x)**2+(c.z-z)**2>(c.r+10)**2));
      assert.ok(posts.every(([p,q])=>(p-x)**2+(q-z)**2>10**2));
      assert.ok(animals.every(h=>(h.x-x)**2+(h.z-z)**2>6**2));
      // Check all four corners of a 4.6 m family car on the actual segment heading.
      for(const end of [-2.3,2.3])for(const side of [-1.01,1.01]){
        const p=x+dx*end-dz*side,q=z+dz*end+dx*side;
        assert.ok(pavement(p,q)&&!safariBlocked(p,q,.38),`wheel clearance at ${p},${q}`);
      }
    }
  }
});
