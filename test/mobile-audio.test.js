import test from "node:test";
import assert from "node:assert/strict";
import { gameAudioSession } from "../src/audio-session.js";
import { barkReturns } from "../src/street-acoustics.js";

function setup(){
  const host=new EventTarget(),page=new EventTarget(),context=new EventTarget();
  host.navigator={maxTouchPoints:5,audioSession:{type:"auto"}};
  page.hidden=false;
  const events=[];
  context.state="suspended";
  context.sampleRate=48000;
  context.resume=()=>{events.push("resume");context.state="running";return Promise.resolve();};
  context.createBuffer=(channels,length,rate)=>({channels,length,rate});
  context.createBufferSource=()=>({connect(){},start(){events.push("start");}});
  const session=gameAudioSession(context,silent=>events.push(silent?"silent":"audible"),page,host);
  return {host,page,context,session,events};
}

test("an interrupted context recovers on touch without a compatibility click",()=>{
  const {page,context,session,events}=setup();
  session.mute(false);
  assert.equal(context.state,"running");
  context.state="suspended";
  context.resume=()=>{events.push("pending");return new Promise(()=>{});};
  page.dispatchEvent(new Event("pointerdown"));
  context.resume=()=>{events.push("retried");context.state="running";return Promise.resolve();};
  page.dispatchEvent(new Event("touchend"));
  assert.equal(context.state,"running");
  assert.ok(events.includes("pending")&&events.includes("retried"));
  const count=events.length;
  page.dispatchEvent(new Event("click"));
  assert.equal(events.length,count);
  context.state="interrupted";
  context.dispatchEvent(new Event("statechange"));
  assert.equal(context.state,"running");
});

test("foreground recovery restores audio without overriding mute or taking over other routes",()=>{
  const {host,page,context,session,events}=setup();
  const route=host.navigator.audioSession;
  session.mute(false);
  assert.equal(route.type,"playback");
  page.hidden=true;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(events.at(-1),"silent");
  assert.equal(route.type,"auto");
  context.state="suspended";
  page.hidden=false;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(context.state,"running");
  assert.equal(route.type,"playback");
  session.mute(true);
  context.state="suspended";
  host.dispatchEvent(new Event("pageshow"));
  page.dispatchEvent(new Event("pointerup"));
  assert.equal(context.state,"suspended");
  assert.equal(route.type,"auto");
  session.mute(false);
  route.type="play-and-record";
  host.dispatchEvent(new Event("pagehide"));
  assert.equal(route.type,"play-and-record");
});

test("a browser without audio session selection can still play",()=>{
  const {host,session,context}=setup();
  Object.defineProperty(host.navigator.audioSession,"type",{get(){return "auto";},set(){throw Error("unsupported");}});
  session.mute(false);
  assert.equal(context.state,"running");
});

test("barks reflect off the closest standing walls with stereo delay and distance loss",()=>{
  const wall=x=>({points:[[x,-20],[x,20],[x,20],[x,-20]]});
  const echoes=barkReturns([wall(-12),wall(52),wall(4),{...wall(2),razed:true}],{x:0,z:0},{x:1,z:0});
  assert.equal(echoes.length,2);
  assert.equal(echoes[0].delay,8/343);
  assert.equal(echoes[1].delay,24/343);
  assert.ok(echoes[0].pan>0 && echoes[1].pan<0 && echoes[0].level>echoes[1].level);
});
