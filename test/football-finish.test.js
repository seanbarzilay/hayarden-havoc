import test from "node:test";
import assert from "node:assert/strict";
import {tn as Texture, de as Mesh, ti as Plane} from "../src/three.js";
import {recordStreet} from "../src/street/record.js";
import {footballMaterials} from "../src/football-finish.js";

const pitch={width:19.358,length:34.535,touch:9.05,end:15.92};

test("the packed court and nets retain their UVs and shared shader materials",()=>{
  const tex=()=>new Texture(), road={};
  const {court,net}=footballMaterials(pitch,tex,tex(),road,tex(),{value:0});
  const root={start:{x:0,z:0},street:{props:[]},graph:{state:{carTemplates:{}}},
    paletteMaterials:[],environment:tex(),distinct:new Set(),targets:new Float32Array(0),
    groundField:{image:{data:new Uint8Array(4)}}};
  const {paths,index}=recordStreet([court,net].map(m=>({mesh:new Mesh(new Plane(3,2),m)})),
    root,[{value:court,path:"court"},{value:net,path:"net"}]);
  assert.deepEqual(paths,["court","net"]);
  assert.deepEqual(index.groups.map(g=>g.uv),[1,1]);
  assert.ok(net.transparent && !net.depthWrite && net.forceSinglePass);

  // The street loader attaches the scans after the materials are created.
  road.map=tex();
  road.normalMap=tex();
  const shader={uniforms:{},fragmentShader:"#include <map_fragment>"};
  court.onBeforeCompile(shader);
  assert.equal(shader.uniforms.aggregateMap.value,road.map);
  assert.equal(shader.uniforms.aggregateNormal.value,road.normalMap);
});

test("football panels and recessed seams align on the same spherical projection",()=>{
  // Run the two real ball painters with in-memory image buffers.
  function paint(w,h,draw){
    const t=new Texture();
    if(w===512 && h===256) draw({
      createImageData:()=>({data:new Uint8ClampedArray(4*w*h),width:w,height:h}),
      putImageData:image=>t.image=image
    },w,h);
    return t;
  }
  const {ball}=footballMaterials(pitch,paint,new Texture(),{},new Texture(),{value:0});
  const {width:w,height:h,data:color}=ball.map.image;
  const depth=ball.bumpMap.image.data;
  const pixel=(x,y,z)=>{
    const u=(Math.atan2(z,-x)/(2*Math.PI)+1)%1, v=Math.acos(y/Math.hypot(x,y,z))/Math.PI;
    return 4*(Math.floor(v*h)*w+Math.floor(u*w));
  };
  // Faces centered on the icosahedron vertices are dark pentagons.
  for(const a of [-1,1])for(const b of [-1,1]){
    const p=b*(1+Math.sqrt(5))/2;
    for(const i of [pixel(a,p,0),pixel(0,a,p),pixel(p,0,a)]) {
      assert.ok(color[i]<50 && depth[i]>180);
    }
  }
  // Two white hexagons meet at the positive X axis.
  for(const i of [pixel(1,1,1),pixel(1,-1,1)]) assert.ok(color[i]>225 && depth[i]>180);
  const seam=pixel(1,0,0);
  assert.ok(depth[seam]<125 && color[seam]<180);
});
