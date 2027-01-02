import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {neighborhoodLanes} from "../src/neighborhood-lanes.js";

// Read the map literals without starting the game or loading a renderer.
const source=readFileSync(new URL("../src/game.js",import.meta.url),"utf8");
function roads(name){
  const literal=source.match(new RegExp(`const ${name}\\s*=\\s*(\\[[^]*?\\n\\])`))[1];
  return JSON.parse(literal.replace(/,\s*\]/g,"]"));
}
const core=roads("cl"),park=roads("nationalRoads");
const lanes=neighborhoodLanes([...core,...park]);

test("offsets follow the right side through bends and leave junctions open",()=>{
  const points=[[0,0],[50,0],[50,0],[50,60]];
  const [out,back]=neighborhoodLanes([{id:189510895,points}]);
  assert.deepEqual(out.points[0],[9,1.35]);
  assert.deepEqual(out.points.at(-1),[48.65,51]);
  assert.deepEqual(back.points[0],[51.35,51]);
  assert.deepEqual(back.points.at(-1),[9,-1.35]);
  assert.ok(out.points.length>3);
  assert.ok(out.points.every(([x,z])=>x<=48.65&&z>=1.35));
  assert.deepEqual(points,[[0,0],[50,0],[50,0],[50,60]]);
});

test("only adds the unused arms of roads shared with existing traffic",()=>{
  const forId=id=>neighborhoodLanes([...core,...park].filter(r=>r.id===id));
  for(const id of [503136365,59327061,59327090,221453124,59327087,1009999313])
    assert.deepEqual(forId(id),[]);
  for(const [id,clear] of [
    [157512669,([x])=>x< -310], // Dayan
    [40052357,([x])=>x> -62], // Sarah Aaronsohn
    [45668055,([,z])=>z<222] // Aluf David
  ]){
    const pair=forId(id);
    assert.equal(pair.length,2);
    for(const lane of pair)assert.ok(lane.points.every(clear));
  }
  assert.deepEqual(neighborhoodLanes(park.filter(r=>r.id===45668055)),[]);
});

test("both neighborhoods and park approaches have usable through routes",()=>{
  assert.ok(neighborhoodLanes(core).length>=25);
  assert.ok(neighborhoodLanes(park).length>=18);
  for(const {points,speed,spacing,loop} of lanes){
    assert.equal(loop,false);
    assert.ok(speed>=4&&speed<=9);
    assert.ok(spacing>=40&&spacing<=75);
    let length=0;
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],span=Math.hypot(u-x,v-z);
      assert.ok(Number.isFinite(span)&&span>.1);
      length+=span;
    }
    assert.ok(length>spacing);
  }
});

// Sweep a van over each segment. Test separation on the length and width
// axes of both rectangles, including the overhang at each end of a bend.
function sweep({points}){
  return points.slice(1).map(([u,v],i)=>{
    const [x,z]=points[i],length=Math.hypot(u-x,v-z);
    return {x:(x+u)/2,z:(z+v)/2,dx:(u-x)/length,dz:(v-z)/length,
      halfLength:length/2+2.55,halfWidth:1.05};
  });
}
function separated(a,b){
  const x=b.x-a.x,z=b.z-a.z;
  const dot=Math.abs(a.dx*b.dx+a.dz*b.dz),cross=Math.abs(a.dx*b.dz-a.dz*b.dx);
  return Math.abs(x*a.dx+z*a.dz)>a.halfLength+dot*b.halfLength+cross*b.halfWidth ||
    Math.abs(x*a.dz-z*a.dx)>a.halfWidth+cross*b.halfLength+dot*b.halfWidth;
}

test("van swept paths clear other lanes and the baked curbside cars",()=>{
  const pack=gunzipSync(readFileSync(new URL("../assets/street.pack",import.meta.url)));
  const {nodes}=JSON.parse(pack.subarray(8,8+pack.readUInt32LE(0)));
  const occupied=nodes.filter(n=>n.d?.kind==="car").map(({d})=>{
    const [x,,z]=nodes[d.object[0]].p;
    return {...d,x,z};
  });
  assert.ok(occupied.length>0);
  for(const lane of lanes){
    const path=sweep(lane);
    for(const a of path)for(const b of occupied)
      assert.ok(separated(a,b)||separated(b,a),`overlap near ${a.x}, ${a.z}`);
    occupied.push(...path);
  }
});
