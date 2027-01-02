import { test } from "node:test";
import assert from "node:assert/strict";
import { textureDetail } from "../src/street/detail.js";

function deferred() {
  let resolve;
  const promise=new Promise(done=>{resolve=done;});
  return {resolve,promise};
}

test("the opening and shared textures sharpen before distant props are requested", async () => {
  const shown=[], sharp=[];
  const queue=textureDetail(async id=>shown.push(id), async id=>id, async id=>sharp.push(id),assert.fail);
  await Promise.all([queue.request(1),queue.request(3),queue.request(1)]);
  assert.deepEqual(shown,[1,3]);
  assert.deepEqual(sharp,[]);
  await queue.start([3,4,4]);
  assert.deepEqual(shown,[1,3,4]);
  assert.deepEqual(sharp,[1,3,4]);
  await queue.request(6);
  await queue.start([]);
  assert.deepEqual(sharp,[1,3,4,6]);
});

test("a slow detail download does not delay a new destination's geometry", async () => {
  const initial=deferred(), detail=deferred(), started=deferred(), order=[];
  const queue=textureDetail(
    async id=>{ if(id===1)await initial.promise; order.push("preview"+id); },
    async id=>id,
    async id=>{ order.push("start"+id); started.resolve(); if(id===1)await detail.promise; order.push("full"+id); },
    assert.fail,1
  );
  const first=queue.request(1);
  const ready=queue.start([]);
  assert.deepEqual(order,[]);
  initial.resolve();
  await first;
  await started.promise;
  await queue.request(2);
  assert.deepEqual(order,["preview1","start1","preview2"]);
  detail.resolve();
  await ready;
  await queue.start([]);
  assert.deepEqual(order,["preview1","start1","preview2","full1","start2","full2"]);
});

test("a stalled sheet does not consume a decode slot",async()=>{
  const delayed=deferred(), next=deferred(), done=[];
  const queue=textureDetail(async id=>id, async id=>id===1?delayed.promise:"B", async (id,data)=>{
    done.push([id,data]);
    next.resolve();
  },assert.fail,1);
  const all=queue.start([1,2]);
  await next.promise;
  assert.deepEqual(done,[[2,"B"]]);
  delayed.resolve("A");
  await all;
  assert.deepEqual(done,[[2,"B"],[1,"A"]]);
});

test("failed upgrades keep the preview and free their decode slot",async()=>{
  const failures=[], done=[];
  const queue=textureDetail(async id=>id, async id=>id, async id=>{
    if(id===2)throw new Error("unavailable sheet");
    done.push(id);
  },e=>failures.push(e.message),1);
  await queue.start([1,2,3]);
  assert.deepEqual(done,[1,3]);
  assert.deepEqual(failures,["unavailable sheet"]);
  assert.equal(await queue.request(2),2);
});
