import test from "node:test";
import assert from "node:assert/strict";
import { trafficView, parkingView, carGap } from "../src/traffic-view.js";

function compile(view, axis, bounds, coverage) {
  const shader = {
    uniforms: {},
    vertexShader: "#include <common>\n#include <begin_vertex>",
    fragmentShader: "#include <common>\n#include <alphatest_fragment>"
  };
  view.apply(shader, axis, bounds, coverage);
  return shader;
}

const eye = Object.freeze({x:11, y:1.3, z:8});
const dog = Object.freeze({x:14, y:1, z:12});

test("the Plaza at #73 camera clears the parked SUV, including when it has been hit", () => {
  const car={start:{x:28.23342,y:.035,z:-223.822789},dx:-.03215655,dz:.99948284,
    halfLength:2.2575,halfWidth:.9325,profile:{height:1.65},hit:true};
  const plaza={x:25,y:.164,z:-222.5};
  const park=parkingView([car]);
  const blocked=park(plaza,null);
  assert.equal(blocked(28.81459,-223.52537,.13),true);
  assert.equal(blocked(26.9,-223,.25),false);
  assert.equal(blocked(28.8,-221,.25),false);
  assert.equal(park(plaza,car),null);
  assert.equal(park({...plaza,y:1.68},null),null);
  assert.equal(park(dog,null),null);
});

test("camera and movement use the same rotated bumper and mirror margins", () => {
  const van={start:{x:10,y:0,z:7},dx:1,dz:0,halfLength:2.5,halfWidth:1,profile:{height:1.9}};
  const check=parkingView([van])({x:10,y:0,z:4},null);
  assert.equal(carGap(van,12.75,7),.25);
  assert.equal(carGap(van,10,5.75),.25);
  assert.equal(check(12.75,7,.3),true);
  assert.equal(check(12.75,7,.13),false);
});

function car(x,z,dx=0,dz=1) {
  return {dx,dz,object:{position:{x,y:0,z},visible:true},visibility:{value:1},
    halfWidth:.9,halfLength:2.2,profile:{height:1.6}};
}

test("only a foreground car fades, including with a shared shader and a diagonal view", () => {
  const crossing=car(12.5,10), other=car(18,15), view=trafficView([crossing,other]);
  const ends=new Float32Array([-50,50]);
  const body=compile(view,"x",ends,crossing.visibility);
  const glass=compile(view,"x",ends,crossing.visibility);
  const van=compile(view,"z",ends,other.visibility);
  assert.equal(body.uniforms.routeEnds.value,ends);
  assert.equal(body.uniforms.trafficCoverage,glass.uniforms.trafficCoverage);
  assert.match(body.vertexShader,/trafficCoord=.*\.x;/);
  assert.match(van.vertexShader,/trafficCoord=.*\.z;/);
  view.frameView(eye,dog,true);
  assert.equal(body.uniforms.trafficCoverage.value,0);
  assert.equal(van.uniforms.trafficCoverage.value,1);
  view.frameView(eye,dog,false);
  assert.equal(body.uniforms.trafficCoverage.value,1);
  view.frameView({x:14,y:1.3,z:12},dog,true);
  assert.equal(body.uniforms.trafficCoverage.value,1);
});

const camera={x:0,y:1.4,z:-4}, target={x:0,y:0,z:0};
test("the whole supporting vehicle stays solid, while other traffic still fades",()=>{
  const roof=car(0,0),bus=car(0,-3,1,0);
  Object.assign(bus,{halfWidth:1.22,halfLength:4.69,profile:null,bus:true});
  const view=trafficView([roof,bus]);
  view.frameView(camera,target,true,roof);
  assert.equal(roof.visibility.value,1);
  assert.equal(bus.visibility.value,0);
  view.frameView(camera,target,true,null);
  assert.equal(roof.visibility.value,0);
  const high={x:0,y:2.8,z:-4},rider={x:0,y:1.6,z:0};
  view.frameView(high,rider,true,roof);
  assert.equal(bus.visibility.value,0);
  Object.assign(bus.object.position,{x:6,z:-4});
  view.frameView(high,rider,true,roof);
  assert.equal(bus.visibility.value,1);
});

test("bumpers ahead, neighbouring lanes and cars well below the boom remain visible",()=>{
  const ahead=car(0,2.42),side=car(-1.65,-2),below=car(0,-5.9),behind=car(0,-7.6);
  const cars=[ahead,side,below,behind],view=trafficView(cars);
  view.frameView({...camera,y:3.8},target,true);
  assert.deepEqual(cars.map(v=>v.visibility.value),[1,1,1,1]);
  view.frameView(camera,target,true);
  assert.deepEqual(cars.map(v=>v.visibility.value),[1,1,0,1]);
});

test("a car leaving the lens fades smoothly without overwriting route or wreck cleanup",()=>{
  const v=car(0,-2), view=trafficView([v]);
  const walk=(x,photo=false)=>{
    v.object.position.x=x;
    view.frameView(camera,target,true,null,photo);
    return v.visibility.value;
  };
  const sequence=Array.from({length:51},(_,j)=>walk(.9+j*.012));
  assert.equal(sequence[0],0);
  assert.equal(sequence.at(-1),1);
  assert.ok(sequence.every((v,i)=>!i||(v>=sequence[i-1]&&v-sequence[i-1]<.05)));
  assert.equal(walk(1.2,true),0);
  assert.equal(walk(1.3,true),1);
  v.fade={value:.35};
  assert.equal(walk(0),0);
  assert.equal(walk(3),.35);
  delete v.fade;
  v.coverage={value:.14};
  assert.equal(walk(0),0);
  assert.equal(walk(3),.14);
  assert.equal(v.coverage.value,.14);
});

test("corner separation spares a diagonal near miss in the same enclosing rectangle",()=>{
  const v=car(0,0,1,0);
  const view=trafficView([v]);
  // The bounding boxes overlap, but the segment passes beside the corner.
  view.frameView({x:-1,y:1,z:5.4},{x:5.4,y:.7,z:-1},true);
  assert.equal(v.visibility.value,1);
  view.frameView({x:-1,y:1,z:3.5},{x:5,y:.7,z:-2.5},true);
  assert.equal(v.visibility.value,0);
});
