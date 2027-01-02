import {walkerDither} from "./walker-view.js";
import {Ar as Standard, On as Basic,
  ti as Plane, Le as Geometry, se as Attribute, lr as Instances, Zt as Color,
  ne as Matrix, Be as Transform, tn as Texture, Je as SRGB, xs as PerInstance} from "./three.js";

const {sin,cos,PI,min,max,hypot}=Math;
const sides=[-1,1],clamp=t=>max(0,min(t,1)),smooth=t=>clamp(t)**2*(3-2*clamp(t));
const paint=[0xf1f3f2,0xbec3c7,0xf1f3f2,0x696b70,0x1d3049,0x918c83,0xeaecea,
  0x70252e,0x1a1c20,0xbec3c7,0xf1f3f2,0x1a1c20].map(c=>new Color(c));
function random(seed){
  const x=sin(seed*87.137+13.51)*43758.5453;
  return x-Math.floor(x);
}

function pool(scene,name,g,m,limit,shadow=true){
  const mesh=new Instances(g,m,limit);
  mesh.name="District "+name;
  mesh.visible=mesh.frustumCulled=false;
  mesh.receiveShadow=mesh.castShadow=shadow;
  mesh.count=0;
  scene.add(mesh);
  return mesh;
}
function upload(mesh){
  mesh.visible=mesh.count>0;
  if(!mesh.visible)return;
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
}

// Cross sections along the belt line, the glazing and the crown. The
// painted panels take the instance colour, the glass and trim keep theirs.
const profiles=[
    [.89,1.44,-1.72,-.81,.24], [.87,1.49,-1.92,-1.34,.31], [.98,1.63,-2,-1.53,.41]
];
const carModel=seed=>Math.floor(random(seed)*profiles.length);
export function parkedSurface(seed,longitudinal){
  const [belt,roof,rear,back,front]=profiles[carModel(seed)];
  const rise=clamp((longitudinal-rear)/(back-rear));
  const fall=clamp((1.19-longitudinal)/(1.19-front));
  return .103+belt+(roof-belt)*Math.min(rise,fall);
}
// Pack the 64 registrations, wheels, lights and cabin into a single sheet.
// The opaque window images suggest the opposite windows and seats without a
// second, transparent car pass. Highlights still come from the moving camera.
const rimArt=[[776,8,224,224],[776,240,224,224]], grilleArt=[776,478,232,76],
  headArt=[776,564,232,70],tailArt=[776,644,232,72],ventArt=[776,726,232,36],badge=[872,494,40,40],
  paneArt=[[6,776,338,166],[356,776,312,166],[680,776,336,166]],
  doorArt=[8,952,512,64], tyre=0x1a1d21, metal=0xa6afb5, lens=0xffffff;
let carMap=null;
function carArtwork(){
  if(carMap||typeof document==="undefined")return carMap;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=1024;
  const c=canvas.getContext("2d");
  function rect(color,...bounds){c.fillStyle=color;c.fillRect(...bounds)}
  function disk(color,x,y,r){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
  }
  function gradient(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  rect("#fff",0,0,1024,1024);
  c.save();c.scale(.75,.75);c.textAlign="center";
  for(let i=0;i<64;i++){
    const x=i%4*256,y=Math.floor(i/4)*64;
    rect("#171a19",x,y,256,64);
    rect("#f5bf26",x+4,y+5,248,54);
    rect("#194888",x+4,y+5,27,54);
    c.fillStyle="white";c.font="bold 14px Arial";c.fillText("IL",x+17,y+43);
    rect("#fff",x+7,y+10,21,14);
    c.fillStyle="#194888";c.font="bold 10px Arial";c.fillText("✡",x+17,y+21);
    const n=String(Math.floor(1e7+random(i)*9e7));
    const id=i%3?n.slice(0,3)+"-"+n.slice(3,5)+"-"+n.slice(5):n.slice(0,2)+"-"+n.slice(2,5)+"-"+n.slice(5,7);
    c.fillStyle="#1e201b";c.font="bold 48px Arial";c.fillText(id,x+141,y+49,209);
  }
  c.restore();
  for(const [i,[x,y,w,h]] of rimArt.entries()){
    c.save();c.translate(x+w/2,y+h/2);
    const alloy=gradient(-78,145,"#f4f5f6","#929da7","#d2d7db","#757c81");
    rect("#15171a",-112,-112,w,h);
    for(const [r,color] of [[109,"#222427"],[102,"#1b1d20"],[98,"#24272b"],[96,"#202225"],
      [83,"#2b2c30"],[80,"#131517"],[75,alloy],[71,"#575c62"],[68,"#16191c"],[58,"#3d3f40"],[51,"#303237"]])disk(color,0,0,r);
    const n=i?7:5;
    for(let j=0;j<n;j++){
      c.save();c.rotate(2*PI*j/n);
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(s*3,-13);c.lineTo(s*(i?6:17),-71);c.lineTo(s*(i?13:25),-71);c.lineTo(s*12,-12);
        c.closePath();c.fillStyle=alloy;c.fill();
      }
      disk("#777f86",0,-14,4);c.restore();
    }
    disk(alloy,0,0,20);
    for(let j=0;j<5;j++)disk("#34383b",13*sin(j*PI*.4),13*cos(j*PI*.4),3.6);
    disk("#606973",0,0,8);disk(alloy,0,0,5);
    c.restore();
  }
  for(const [x,y,w,h] of [grilleArt,ventArt]){
    rect("#101215",x,y,w,h);
    for(let j=6;j<h;j+=11)rect("#43484b",x,y+j,w,2);
  }
  rect(gradient(478,76,"#aab0b2","#353c40","#d6d8d9"),776,480,232,6);
  disk("#bdc7cc",892,514,19);disk("#273136",892,514,15);
  rect("#b7bec0",876,511,32,6);rect("#ebe6dd",880,510,24,2);
  for(const [i,[x,y,w,h]] of [headArt,tailArt].entries()){
    rect("#26282a",x,y,w,h);
    rect(i?gradient(y,h,"#75212a","#ed3e32","#851824","#5f1722"):
      gradient(y,h,"#32383d","#a9bdc8","#f9f9eb","#5f717d"),x+3,y+4,w-6,h-8);
    if(!i){
      c.fillStyle=gradient(y+20,32,"#465660","#eff3ec","#aab9c1");
      c.beginPath();c.ellipse(x+69,y+36,51,21,-.068,0,PI*2);c.fill();
      disk("#ccd2d5",x+145,y+34,24);disk("#5d727e",x+145,y+33,17);
      disk("#adc1ca",x+145,y+34,12);disk("#eff5f5",x+141,y+29,7);
      rect("#cd802c",x+198,y+15,15,32);
      rect("#e3eff2",x+13,y+51,w-34,6);
    }else{
      rect("#f6e3c7",x+18,y+39,99,11);
      rect("#f06759",x+10,y+25,w-20,4);
    }
    rect(i?"#ff9584":"#e9f4f6",x+10,y+12,w-20,4);
    for(let j=8;j<w-5;j+=6)rect("#ffffff27",x+j,y+6,2,h-12);
  }
  for(const [i,[x,y,w,h]] of paneArt.entries()){
    c.save();c.translate(x,y);
    rect("#14191d",0,0,w,h);
    rect(gradient(0,h,"#15202a","#364754","#647d88","#27353e"),6,7,w-12,h-14);
    // Glimpses of the far side of the cabin, two headrests, mirror and wipers.
    if(i===2)rect("#172126",w*.48,8,13,104);
    for(const f of [.25,.75]){
      const u=w*f;
      rect("#1e282f",u-10,99,20,45);
      c.fillStyle=gradient(59,54,"#3c4953","#1c252c");c.beginPath();
      c.roundRect(u-34,59,68,54,12);c.fill();
      c.fillStyle="#20282e";c.beginPath();c.roundRect(u-55,117,110,57,20);c.fill();
    }
    rect(gradient(126,33,"#2e3d46","#131c22"),5,126,w-10,34);
    if(i===0){
      rect("#171e24",w/2-6,4,12,22);rect("#171e24",w/2-36,22,72,15);
      for(const u of [18,142]){
        c.save();c.translate(u,146);c.rotate(-.058);rect("#101315",0,0,144,4);c.restore();
      }
    }
    if(i===1)for(let j=20;j<150;j+=12)rect("#14181b80",8,j,w-16,1);
    c.restore();
  }
  // Pressed sill and the shadow under the raised shoulder of the doors.
  rect(gradient(952,64,"#e2e3e4","#fff","#f6f7f7","#dadce0","#f4f5f6","#767981"),...doorArt);
  for(const u of [34,224,487])rect("#3c424b",u,953,3,61);
  for(const u of [70,273]){
    rect("#67696b",u,961,44,5);rect("#fff",u+2,961,40,2);
  }
  // A low-contrast strip of rooflines breaks up the otherwise uninterrupted
  // sky probe. The glass shader looks it up along the reflected world ray.
  rect("#eff5ff",528,952,484,66);
  for(let x=528;x<979;){
    const w=22+Math.floor(27*random(x)),y=963+Math.floor(27*random(x+1));
    rect(random(x+2)<.5?"#8b9195":"#666f75",x,y,w,1017-y);
    for(let u=x+3;u<x+w-4;u+=8)for(let v=y+5;v<1003;v+=7)
      rect("#44535f",u,v,5,4);
    x+=w+Math.floor(random(x)*12);
  }
  rect("#49545d",528,1007,496,12);
  carMap=new Texture(canvas);carMap.colorSpace=SRGB;carMap.needsUpdate=true;
  return carMap;
}

function vehicle(type){
  const [belt,roof,rear,back,front]=profiles[type];
  const hatch=type===1,cross=type===2;
  const wheelbase=hatch?1.29:1.32,radius=cross?.345:hatch?.314:.327;
  const deckEnd=max(rear,-1.81),end=1.85,glass=0xdee6e8;
  const pos=[],rgb=[],index=[],mask=[],uv=[],tint=new Color();
  const lerp=(a,b,t)=>a+(b-a)*t,linear=[0,1];
  function vertex([x,y,z,shade=1],color,print,u,v){
    pos.push(x,y,z);
    tint.setHex(color??0xffffff);
    rgb.push(tint.r*shade,tint.g*shade,tint.b*shade);
    mask.push(color==null?1:color===glass?-1:color===tyre?-2:0);
    if(print)uv.push((print[0]+1.5+u*(print[2]-3))/1024,1-(print[1]+1.5+(1-v)*(print[3]-3))/1024);
    else uv.push(.992,.75);
  }
  // Share the grid vertices within each curved panel so the highlight
  // rolls across the metal. Duplicate only the creases and material seams.
  function grid(cols,rows,point,color,flip=false,print,tex){
    const n=cols.length;
    for(const v of rows)for(const u of cols){
      const k=pos.length/3;
      const [a,b]=tex?tex(u,v):[u,v];
      vertex(point(u,v),color,print,a,b);
      if(u!==cols[0]&&v!==rows[0]){
        const i=k-n-1;
        if(flip)index.push(i,k-1,k,i,k,i+1);
        else index.push(i,k,k-1,i,i+1,k);
      }
    }
  }
  const panel=(point,color,flip,print)=>grid(linear,linear,point,color,flip,print);
  const bonnet=z=>clamp((z-1.19)/(end-1.19)),trunk=z=>clamp((deckEnd-z)/(deckEnd+end));
  const width=z=>.798-.039*bonnet(z)-.019*trunk(z);
  const sill=z=>belt-.043-.027*z-.083*bonnet(z)-.046*trunk(z);
  const section=[-1,-.91,-.7,-.445,0,.445,.7,.91,1];
  const lip=cross?.124:.087,faceRows=[lip,.36,.65,1];
  function sideWidth(z,v){
    if(Math.abs(z)===end)return v<.65?lerp(.785,.826,v/.65):lerp(.826,width(z),(v-.65)/.35);
    const flare=.024*(1-smooth(Math.abs(Math.abs(z)-wheelbase)/.69));
    return lerp(.785,width(z),v)+(.061+flare)*sin(v*PI)+.018*sin(v*v*PI);
  }
  function fascia(s,u,v,d=0){
    const z=s*end,crown=1-u*u;
    const depth=v<.36?lerp(.155,.25,v/.36):lerp(.25,.188,(v-.36)/.64);
    return [u*sideWidth(z,v),lerp(.18,sill(z)+.049*crown,v),
      s*(end+depth*(1-u**4)+d),.59+.41*smooth(v/.37)];
  }
  function deck(u,z){
    const sweep=(1-u*u)*(.08*smooth(z)-.024*smooth(-z));
    return [u*width(z),sill(z)+.049*(1-u*u),z+sweep];
  }
  for(const s of sides){
    grid(section,[0,lip],(u,v)=>fascia(s,u,v),tyre,s<0);
    grid(section,faceRows,(u,v)=>fascia(s,u,v),null,s<0);
    const z=s>0?1.19:deckEnd;
    grid(section,linear,(u,v)=>v?fascia(s,u,1):deck(u,z),null,s>0);
    // Vary the grille size and lamp rake with the body style. Wrap the
    // corners of the outer lenses onto the fenders.
    function inset(a,b,lo,hi,art,color,offset=.011){
      const cols=[a,...section.filter(u=>u>a&&u<b),b];
      const rows=[lo,...faceRows.filter(v=>v>lo&&v<hi),hi];
      grid(cols,rows,(u,v)=>fascia(s,u,v,offset),color,s<0,art,
        (u,v)=>[(u-a)/(b-a),(v-lo)/(hi-lo)]);
    }
    const g=cross?.492:hatch?.352:.445;
    if(s>0){
      inset(-g,g,cross?.457:.579,.867,grilleArt,lens);
      inset(-.607,.607,.125,cross?.417:.462,ventArt,lens);
    }else{
      const k=pos.length/3;
      vertex(fascia(s,0,.748,.01),lens,badge,.5,.5);
      for(let j=0;j<8;j++){
        const x=sin(j*PI/4),y=cos(j*PI/4);
        vertex(fascia(s,.052*x,.748+.055*y,.01),lens,badge,.5+.5*x,.5+.5*y);
        index.push(k,k+1+j,k+1+(j+1)%8);
      }
    }
    panel((u,v)=>[(u-.5)*.515,.426+v*.108,s*2.108],0xd09c34,s<0);
    for(const side of sides){
      const low=s>0?.585:.548;
      grid([0,.34,.68,1],linear,(u,v)=>{
        const x=lerp(s>0?g:.382,.987,u);
        return fascia(s,side*x,low+.107*u+v*(.246-.08*u),.017);
      },lens,side!==s,s>0?headArt:tailArt);
      panel((u,v)=>fascia(s,side*(.7+.156*u),s<0?.159+.057*v:.221+.112*v,.008),
        s<0?0x9c1d24:tyre,side!==s);
      // The gap between the bonnet or boot lid and the wing follows
      // the same grid edge as both adjacent painted surfaces.
      panel((u,v)=>{
        const w=side*(.7+.007*u),p=v?fascia(s,w,1):deck(w,z);
        p[1]+=.002;
        return p;
      },0x4f5354,side===s);
    }
  }
  // Leave actual openings in the body. The short dark returns behind the
  // lips close the gaps between the cut metal and the recessed tyre faces.
  const arch=radius+.041,profile=[[-end,.18]],arches=[];
  for(const s of sides){
    const centre=s*wheelbase;
    arches.push({centre,first:profile.length});
    // Keep the two glass/deck joins on the same vertices as the body sides.
    profile.push([s<0?deckEnd:centre-arch-.026,.18]);
    for(let j=0;j<=6;j++){
      const dz=s>0&&j===2?1.19-centre:-arch*cos(j*PI/6);
      profile.push([centre+dz,radius+Math.sqrt(max(0,arch*arch-dz*dz))]);
    }
    profile.push([centre+arch+.026,.18]);
    if(s<0)profile.push([-.135,.18]);
  }
  profile.push([end,.18]);
  const steps=profile.map((_,i)=>i);
  const from=arches[0].first+8,to=arches[1].first;
  panel((u,v)=>[(2*u-1)*.775,.18,(2*v-1)*1.985],tyre);
  for(const s of sides){
    const rev=s>0;
    function side(i,v){
      const [z,low]=profile[i],top=sill(z),y=lerp(low,top,v);
      const f=(y-.18)/(top-.18);
      return [s*sideWidth(z,f),y,z,.57+.43*smooth(f/.36)];
    }
    const rows=[0,.65,1];
    grid(steps.slice(0,from+1),rows,side,null,rev);
    grid(steps.slice(to),rows,side,null,rev);
    const inner=wheelbase-arch;
    grid(steps.slice(from,to+1),rows,side,null,rev,doorArt,(i,v)=>[(profile[i][0]+inner)/(2*inner),v]);
    panel((u,v)=>[s*(.795+v*.02),.152+.08*v,(2*u-1)*inner],tyre,rev);
    for(const {centre,first} of arches){
      grid(steps.slice(first,first+9),linear,(i,v)=>{
        const [x,y,z]=side(i,0);
        return v?[s*.697,y-.026,z]:[x,y,z];
      },tyre,s<0);
      panel((u,v)=>[s*.691,lerp(.18,radius+arch,v),centre+(2*u-1)*.39],tyre,rev);
      const n=16,k=pos.length/3,art=rimArt[hatch?1:0];
      vertex([s*.86,radius,centre],lens,art,.5,.5);
      for(let j=0;j<n;j++){
        const a=j*PI*2/n,y=cos(a),z=s*sin(a),h=max(.001,radius*(1+y));
        vertex([s*.851,h,centre+z*radius,.8-.2*y],lens,art,.5+.5*sin(a),.5+.5*y);
        const i=k+1+j;
        index.push(k,i,k+1+(j+1)%n);
      }
      grid(Array.from({length:n+1},(_,i)=>i*2*PI/n),linear,
        (a,v)=>[s*(.851-.19*v),max(.001,radius*(1+cos(a))),centre+s*radius*sin(a)],tyre,true);
    }
  }
  // One continuous curved roof, with a slight crown and swept screen edges.
  function roofAt(u,z){
    const t=(z-back)/(front-back),bow=1-Math.abs(2*t-1);
    return [u*((cross?.684:.646)+.021*bow),
      roof-.067*u*u-.052*(1-bow),z+(1-u*u)*(.122*t-.06)];
  }
  grid(section,[back,(back+front)/2,front],roofAt,null,true);
  for(const s of sides){
    const bottom=s>0?1.19:deckEnd,top=s>0?front:back;
    function screen(u,v){
      const a=deck(u,bottom),b=roofAt(u,top);
      return [lerp(a[0],b[0],v),lerp(a[1],b[1],v)+.044*sin(PI*v),lerp(a[2],b[2],v)];
    }
    const bands=[0,.5,1];
    grid(section.slice(1,-1),bands,screen,glass,s<0,paneArt[s>0?0:1],(u,v)=>[.5+u/1.82,v]);
    for(const sign of sides)grid([.91*sign,sign],bands,screen,null,s!==sign);
    const posts=[[deckEnd,back],[deckEnd+(type?.23:.42),back+.12],
      [-.29,-.34],[-.19,-.24],[1.101,front-.06],[1.19,front]];
    for(let i=0;i<posts.length-1;i++){
      const pane=i===1||i===3;
      grid(linear,bands,(u,v)=>{
        const a=posts[i+u],z=lerp(a[0],a[1],v);
        const b=deck(s,a[0]),t=roofAt(s,a[1]);
        return [lerp(b[0],t[0],v),lerp(b[1],t[1],v)+.044*sin(PI*v),z];
      },pane?glass:i===2?tyre:null,s>0,pane?paneArt[2]:null,(u,v)=>[(u+(i>1?1:0))*.5,v]);
    }
    // Teardrop door mirrors, rubber stalks and the crossover's roof runners.
    const rev=s>0;
    panel((u,v)=>[s*lerp(.741,.844,u),belt-.021+.043*v+.055*u,.813-u*.03],tyre,s<0);
    const mirror=(u,v)=>[s*(.823+.077*u),belt+.079+v*(.056-.032*u*u),.757+.103*(1-u*u)*(1-v*v)];
    grid([-1,-.5,.5,1],[-1,0,1],mirror,null,s<0);
    grid([-1,-.5,.5,1],[-1,1],mirror,metal,rev);
    if(cross){
      grid([-.8,-.36,.36,.8],[-1,0,1],(u,v)=>[s*(.519+.031*v),
        roof-.047+.054*(1-v*v)-.085*u*u,u-.546],tyre,rev);
    }
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(pos,3));
  g.setAttribute("color",new Attribute(rgb,3));
  g.setAttribute("painted",new Attribute(mask,1));
  g.setAttribute("uv",new Attribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();
  return g;
}

// Both bumpers use the same plate slot as the car passes the camera.
function registrations(scene,limit){
  const g=new Plane(.526,.119),slot=new PerInstance(new Float32Array(limit*2),1);
  g.setAttribute("slot",slot);
  const map=carArtwork();
  const m=new Standard({map,color:map?0xffffff:0xf2c035});
  if(map)m.onBeforeCompile=shader=>{
    shader.vertexShader="attribute float slot;\n"+shader.vertexShader.replace("#include <uv_vertex>",
      "#include <uv_vertex>\nvMapUv=vec2(0.,.25)+.75*(vec2(mod(slot,4.),floor(slot/4.))+.02+.96*uv)/vec2(4.,16.);");
  };
  const mesh=pool(scene,"plates",g,m,limit*2,false);
  const offsets=sides.map(s=>new Matrix().makeRotationY(s<0?PI:0).setPosition(0,.48,s*2.115));
  const mat=new Matrix();
  return {mesh,place(car){
    for(const offset of offsets){
      slot.setX(mesh.count,car.id);
      mesh.setMatrixAt(mesh.count++,mat.multiplyMatrices(car.pose,offset));
    }
    slot.needsUpdate=true;
  }};
}

function carFinish(){
  const finish=new Standard({map:carArtwork(),vertexColors:true,roughness:.295,metalness:.19});
  finish.onBeforeCompile=shader=>{
    shader.vertexShader="attribute float painted; varying vec2 finishMask;\n"+shader.vertexShader.replace("#include <color_vertex>",`
      finishMask=vec2(1.-abs(painted+1.),-painted-1.);
      vColor=vec4(color*mix(vec3(1.),instanceColor,max(0.,painted)),1.);
    `);
    // Let the existing sky probe track the camera on the glass. Its
    // angular falloff leaves the cabin visible through the centre.
    shader.fragmentShader="varying vec2 finishMask;\n"+shader.fragmentShader
      .replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        float pane=max(0.,finishMask.x);
        float rubber=max(0.,finishMask.y);
        roughnessFactor+=rubber*.47-pane*.16;
      `)
      .replace("#include <metalnessmap_fragment>",`
        #include <metalnessmap_fragment>
        metalnessFactor*=1.-rubber-pane;
      `)
      .replace("#include <opaque_fragment>",`
        #ifdef USE_MAP
          if(pane>.5){
            vec3 ray=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
            vec2 street=vec2(.749+.211*dot(ray.xz,vec2(.74,-.67)),.023+.039*clamp(ray.y,-.32,1.));
            vec3 skyline=texture2D(map,street,1.).rgb;
            outgoingLight=totalDiffuse*(.9+.15*skyline)+totalSpecular*(.77+1.04*skyline);
          }
        #endif
        #include <opaque_fragment>
      `);
  };
  return finish;
}

// Reuse the district silhouettes beyond the main street's detail radius.
// Only the render pass uses these batches. The actual cars still own the
// physics, route, damage, and platform state.
export function distantCars(scene,limit,shadow){
  const finish=carFinish(),pose=new Transform();
  const bodies=profiles.map((_,i)=>pool(scene,"distant cars "+i,vehicle(i),finish,limit));
  const spots=pool(scene,"distant shadows",new Plane(1,1).rotateX(-PI/2),shadow,limit,false);
  const batches=[...bodies,spots];
  return {
    add({object,profile:p},color){
      const type=p.crossover?2:p.kind==="sedan"?0:1;
      const mesh=bodies[type],length=p.front-p.back;
      pose.position.copy(object.position);
      pose.rotation.y=object.rotation.y;
      pose.translateZ((p.front+p.back)/2);
      pose.scale.set(p.width/.864,p.height/profiles[type][1],length/4.2);
      pose.updateMatrix();
      mesh.setColorAt(mesh.count,color);
      mesh.setMatrixAt(mesh.count++,pose.matrix);
      pose.position.y-=.009;
      pose.scale.set(p.width*2.68,1,length+.55);
      pose.updateMatrix();
      spots.setMatrixAt(spots.count++,pose.matrix);
    },
    show(){for(const mesh of batches)upload(mesh)},
    clear(){for(const mesh of batches){mesh.count=0;mesh.visible=false}}
  };
}

function parking(scene,cars,compact,shade,shadow){
  if(!cars.length)return ()=>{};
  const limit=compact?54:104,range=compact?116:172;
  const finish=carFinish();
  const bodies=[0,1,2].map(i=>pool(scene,"parked cars "+i,vehicle(i),finish,limit));
  const plates=registrations(scene,limit),spots=pool(scene,"car shadows",shade,shadow,limit,false);
  const data=cars.map(({x,z,yaw,seed})=>({
    x,z,d:0,type:carModel(seed),id:Math.floor(random(seed+43)*64),
    color:paint[Math.floor(random(seed+19)*paint.length)].clone().multiplyScalar(.87+.16*random(seed+32)),
    pose:new Matrix().makeRotationY(yaw).setPosition(x,.103,z)
  }));
  const near=[],mat=new Matrix(),footprint=new Matrix().makeScale(1.29,1,2.61).setPosition(0,.006,0);
  let lastX=Infinity,lastZ=Infinity;
  return ({x,z})=>{
    if((lastX-x)**2+(lastZ-z)**2<4)return;
    lastX=x;lastZ=z;near.length=0;
    for(const car of data){
      car.d=(car.x-x)**2+(car.z-z)**2;
      if(car.d<range*range)near.push(car);
    }
    if(near.length>limit)near.sort((a,b)=>a.d-b.d);
    for(const mesh of bodies)mesh.count=0;
    spots.count=plates.mesh.count=0;
    for(let i=0;i<min(limit,near.length);i++){
      const car=near[i],mesh=bodies[car.type];
      mesh.setColorAt(mesh.count,car.color);mesh.setMatrixAt(mesh.count++,car.pose);
      spots.setMatrixAt(spots.count++,mat.multiplyMatrices(car.pose,footprint));
      if(car.d<42**2)plates.place(car);
    }
    for(const mesh of bodies)upload(mesh);
    upload(spots);upload(plates.mesh);
  };
}

// Store routes by midpoint and check their full widths only when visited.
// This keeps the work of finding clear pavement local to the camera.
function sidewalkRoutes(walks,map){
  const cells=new Map(),cell=x=>Math.floor(x/32),key=(i,j)=>i+j*4096;
  function reserve(x,z,dx,dz,length,seed,extra){
    const i=cell(x),j=cell(z);
    // Leave a gap between neighbouring turnarounds, including enough
    // space to step back from the dog without crossing into another group.
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const bin=cells.get(key(a,b));
      if(!bin)continue;
      for(const q of bin){
        const u=x-q.x,v=z-q.z;
        if(extra){
          if(u*u+v*v<16**2)return;
        }else if(Math.abs(u*dz-v*dx)<2&&Math.abs(u*dx+v*dz)<(length+q.length)*.5+1.6)return;
      }
    }
    const id=key(i,j);
    if(!cells.has(id))cells.set(id,[]);
    cells.get(id).push({x,z,dx,dz,length,seed,extra});
  }
  for(const [x,z,u,v,seed] of walks){
    const d=hypot(u-x,v-z);
    if(d>0)reserve((x+u)/2,(z+v)/2,(u-x)/d,(v-z)/d,min(10,d),seed,false);
  }
  // Long stretches between the imported walks can accommodate another
  // group. Stay on straight sections, away from junctions and duel gates.
  if(map?.courts)for(const {width,points} of map.roads){
    if(width<5)continue;
    const offset=width/2+(width>=7.5?1.15:.875);
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[u,v]=points[i],d=hypot(u-a,v-b);
      const n=Math.floor(d/26);
      if(!n)continue;
      const dx=(u-a)/d,dz=(v-b)/d;
      for(let k=0;k<n;k++)for(const side of sides){
        const t=(k+.5)*d/n,x=a+t*dx+side*offset*dz,z=b+t*dz-side*offset*dx;
        if(map.courts.some(c=>(x-c.x)**2+(z-c.z)**2<(c.r+14)**2))continue;
        reserve(x,z,dx,dz,10,Math.round(x*3719+z*537),true);
      }
    }
  }
  return (x,z,r,near)=>{
    for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
      const bin=cells.get(key(i,j));
      if(!bin)continue;
      for(const route of bin){
        if((route.x-x)**2+(route.z-z)**2>r*r)continue;
        route.people??=group(route,map);
        for(const p of route.people)near.push(p);
      }
    }
  };
}

function group(route,map){
  const {x,z,dx,dz,length,seed,extra}=route;
  if(map){
    const half=length/2;
    for(let t=-half;t<=half;t+=.5){
      const a=x+dx*t,b=z+dz*t;
      for(const s of sides){
        const u=a+s*.61*dz,v=b-s*.61*dx;
        if(map.height(u,v)!==.225||map.obstacle(u,v,.24)||map.built(u,v,.24))return [];
      }
      if(extra&&(map.height(a,b)!==.225||map.obstacle(a,b,.35)||map.built(a,b,.35)))return [];
    }
  }
  const first=walker(route,seed);
  const type=random(seed+103);
  if(type<.34)return [first];
  const second=walker(route,seed+491);
  first.lane=first.offset=-.387;second.lane=second.offset=.387;
  if(type<.78){
    // Shared pace, independent footfalls. A stagger keeps the silhouettes
    // readable from the dog's height. A scare can separate the pair.
    second.speed=first.speed;second.duration=first.duration;second.rest=first.rest;
    second.phase=(first.phase+.28)%(2*(first.duration+first.rest));
    first.friend=second;second.friend=first;
  }else if((first.phase<first.duration+first.rest)===(second.phase<second.duration+second.rest)){
    second.phase=(second.phase+second.duration+second.rest)%(2*(second.duration+second.rest));
  }
  return [first,second];
}

const shirts=[0xe4e4da,0x455764,0x9bb7c6,0x914d3c,0x365e58,0x292a31,0xd6a95d,0xf0e4d4,
  0x2f688a,0xd27a65,0x80738d,0x6d865f,0xa8c8bd,0xefece6];
const trousers=[0x253546,0x646c70,0xad9978,0x496580,0x27262b,0x423b39,0x353b58];
const skin=[0xa87254,0xbc8d6c,0xd2a381,0x885539,0xc09174];
const hair=[0x292221,0x403128,0x271f1d,0x876448,0x797472];
function walker({x,z,dx,dz,length},seed){
  x-=dx*length/2;z-=dz*length/2;
  let n=seed;
  const rand=()=>random(n++),pick=list=>list[Math.floor(rand()*list.length)];
  const speed=.98+.67*rand(),duration=length/speed,rest=.91+2.9*rand();
  const phase=rand()*2*(duration+rest);
  return {x,z,dx,dz,length,yaw:Math.atan2(dx,dz),speed,duration,rest,
    phase,lane:0,offset:0,sign:0,d:0,scale:.89+.19*rand(),build:.89+.23*rand(),
    shirt:pick(shirts),pants:pick(trousers),skin:pick(skin),hair:pick(hair),shorts:rand()<.39,
    shoes:rand()<.55?0xe4e1d9:0x303033,style:Math.floor(rand()*6),pack:rand()<.28,
    cycle:phase*speed*PI/.634,alarm:0,startle:.38+.17*rand(),flight:2.1+rand(),
    trim:pick([0x303e51,0x88473d,0x2b6161,0x565343,0xc08645]),
    shopping:rand()<.29,chat:PI*2*rand(),outfit:Math.floor(rand()*4),gesture:0,look:0,nod:0,guard:0,run:0};
}

const wrap=a=>Math.atan2(sin(a),cos(a));
function advance(p,dt,reduced,player,threat){
  const half=p.duration+p.rest;
  let reverse=p.phase>=half,t=p.phase%half;
  const along=reverse?max(0,p.length-t*p.speed):min(p.length,t*p.speed);
  // Resolve the dog into along-path and lateral distances. Reverse by
  // mirroring the patrol clock at the same point, even during a rest.
  const x=player?p.x-player.x:0,z=player?p.z-player.z:0;
  const gap=player?along+x*p.dx+z*p.dz:Infinity,side=x*p.dz-z*p.dx;
  const dist2=gap*gap+(side+p.offset)**2;
  p.angle??=p.yaw+(reverse?PI:0)+PI*smooth((t-p.duration)/p.rest);
  p.alarm=reduced?0:max(0,p.alarm-dt);
  if(!reduced&&threat&&dist2<8**2&&p.alarm===0){
    p.alarm=p.flight;
    reverse=Math.abs(gap)<.35?along>p.length/2:gap<0;
    t=(reverse?p.length-along:along)/p.speed;
  }
  const age=p.flight-p.alarm,room=smooth((p.duration-t)*p.speed/1.3);
  p.guard=smooth(age/.14)*max(smooth((p.startle+.14-age)/.28),(1-room)*smooth(p.alarm/.55)*.68);
  p.run=smooth((age-p.startle+.09)/.32)*smooth(p.alarm/.73)*room;
  const heading=p.yaw+(reverse?PI:0)+(p.alarm?0:PI*smooth((t-p.duration)/p.rest));
  const turn=wrap(heading-p.angle);
  if(!reduced&&age>.12)p.angle+=max(-8*dt,min(8*dt,turn));
  const pace=p.alarm?smooth((age-p.startle+.12)/.23)*max(0,cos(turn))*(1+1.23*p.run):1;
  const next=reduced?t:min(p.alarm?p.duration:half,t+dt*pace);
  const distance=max(0,min(next,p.duration)-t)*p.speed;
  p.phase=((reverse?half:0)+next)%(2*half);
  p.cycle+=distance*PI/(.634+.17*p.run);
  p.stride=reduced?0:smooth(min(next,p.duration-next)/.32)*min(1,pace);

  let at=along+(reverse?-distance:distance);
  const ahead=gap+at-along;
  let target=p.lane;
  if(ahead*ahead+side*side<2.8**2){
    if(!p.sign)p.sign=Math.sign(p.lane)||(side<0?-1:1);
    target+=(p.sign*.61-p.lane)*smooth((2.8-hypot(ahead,side))/1.9);
  }else p.sign=0;
  p.offset=reduced?target:p.offset+(target-p.offset)*(1-Math.exp(-dt*10));
  // A dash can outrun the eased sidestep. Enforce clearance even at dt=0.
  if(ahead*ahead+(side+p.offset)**2<.61**2){
    // Yield along the sidewalk if the dog blocks a companion's lane.
    // Never let a sidestep spill out into traffic or through a companion.
    if(!p.lane)p.sign=(Math.abs(side)>.28?side:side+p.offset)<0?-1:1;
    const offset=p.sign*Math.sqrt(.61**2-ahead*ahead)-side;
    p.offset=p.sign*max(p.lane?.345:0,min(.61,p.sign*offset));
    const delta=Math.sqrt(max(0,.61**2-(side+p.offset)**2));
    if(Math.abs(ahead)<delta){
      const away=at-ahead+(ahead<0?-delta:delta);
      at=away<0||away>p.length?at-ahead+(ahead<0?delta:-delta):away;
      at=min(p.length,max(0,at));
    }
  }
  p.px=p.x+p.dx*at+p.dz*p.offset;
  p.pz=p.z+p.dz*at-p.dx*p.offset;
  let look=0,nod=0;
  p.gesture=0;
  if(!reduced&&dist2<8**2){
    const dist=Math.sqrt(dist2),attention=max(p.guard,smooth((5.8-dist)/3.7));
    const bearing=wrap(Math.atan2(player.x-p.px,player.z-p.pz)-p.angle);
    look=attention*max(-1.08,min(1.08,bearing))*(1-smooth((Math.abs(bearing)-2.2)/.92));
    nod=attention*(.13+.34*smooth((4-dist)/3));
  }else if(!reduced&&p.friend&&!p.alarm&&!p.friend.alarm&&Math.abs(p.phase-p.friend.phase)<.6){
    const chat=smooth((sin(p.chat+p.phase*1.35)+.36)/1.28);
    p.gesture=chat*(reverse?1:-1)*Math.sign(p.lane)*p.stride;
    look=.82*p.gesture;
    nod=.083*chat*sin(6*p.phase);
  }
  const ease=reduced?1:1-Math.exp(-dt*9);
  p.look+=(look-p.look)*ease;p.nod+=(nod-p.nod)*ease;
}

// Loft a handful of rings from ankle to cuff or chin to crown. The seam
// runs down the back, with the front of every face at u=.5. Matching ring
// counts let Three select the shirt and shoe profiles in the same batch as
// the head, including in the shadow pass.
function form(rows,n){
  const pos=[],uv=[],colors=[],indices=[],g=new Geometry();
  const last=rows.length-1;
  for(let j=0;j<=last;j++){
    const [y,w,d,z=0]=rows[j],shade=[.54,.73,.93,1,1,.94,.89][j];
    for(let i=0;i<=n;i++){
      const u=i/n,a=(u-.5)*PI*2,k=pos.length/3;
      pos.push(w*sin(a),y,z+d*cos(a));uv.push(u,j/last);colors.push(shade,shade,shade);
      if(i&&j){
        if(j>1)indices.push(k-n-2,k-n-1,k);
        if(j<last)indices.push(k-n-2,k,k-1);
      }
    }
  }
  g.setAttribute("position",new Attribute(pos,3));
  g.setAttribute("uv",new Attribute(uv,2));
  g.setAttribute("color",new Attribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  // Join the normals across the UV seam, including the cap poles.
  const normals=g.attributes.normal;
  for(let j=0;j<=last;j++){
    const a=j*(n+1),b=a+n;
    if(!j||j===last){
      for(let i=a;i<=b;i++)normals.setXYZ(i,0,j?1:-1,0);
    }else{
      const y=(normals.getY(a)+normals.getY(b))*.5,z=-Math.sqrt(1-y*y);
      normals.setXYZ(a,0,y,z);normals.setXYZ(b,0,y,z);
    }
  }
  return g;
}
const generic={morphTargetInfluences:[0,0]},shirtShape={morphTargetInfluences:[1,0]},
  trainer={morphTargetInfluences:[0,1]};
function walkerForms(){
  const head=form([[-1,0,0,.35],[-.86,.589,.585,.24],[-.34,.89,.888,.079],[.08,1,1],
    [.49,.98,.95,-.025],[.82,.73,.76,-.06],[1,0,0,-.07]],8);
  const shirt=form([[-1,0,0],[-.98,.89,.994],[-.64,.835,.97],[-.046,.79,.89],
    [.43,.94,1,.04],[.79,.982,.81],[1,0,0]],8);
  const shoe=form([[-1,0,0],[-.96,.941,.94],[-.63,1,1],[-.06,.96,.964],
    [.58,.803,.638,-.259],[.91,.606,.425,-.368],[1,0,0,-.407]],8);
  for(const attr of ["position","normal"])head.morphAttributes[attr]=[shirt.attributes[attr],shoe.attributes[attr]];
  return head;
}

// Small, mipmapped cloth and face details replace the separate eye and
// shoe-sole pieces. Pigment and skin tones still come from each instance.
function wardrobe(){
  if(typeof document==="undefined")return null;
  const canvas=document.createElement("canvas");
  canvas.width=512;canvas.height=256;
  const c=canvas.getContext("2d");
  function oval(color,x,y,w,h,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fill();
  }
  function line(color,w,x,y,u,v){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  c.fillStyle="#fff";c.fillRect(0,0,512,256);
  for(let i=1;i<=7;i++){
    c.save();c.translate(i%4*128,Math.floor(i/4)*128);
    if(i<=3){
      if(i===3){
        oval("#54464994",64,101,25,27);
        oval("#ece6e5",64,86,21,12);
      }
      for(const s of sides){
        const x=64+s*8;
        oval("#e1c7bc39",x,76,8,7);
        oval("#765c52",x,55,5,1.52,s*.114);
        oval("#e9d8cd",x,62,6,4);
        oval("#584b49",x,61,4.1,2.3);
        oval("#171c21",x,61,1.75,2.27);
        oval("#fffcf3",x-.65,60,.72,.7);
        if(i===2){
          line("#312e31",2.5,64,60,64+32*s,58);
          oval("#192129",x+1.8*s,63,8.7,7.3,s*.13);
          oval("#798a94",x+2*s,60,6,1.25,-s*.19);
        }
      }
      oval("#aa756c",64,75,2.9,1.27);
      oval("#c7867b",64,85,6.8,2.3);oval("#83504d",64,84.6,6.7,.86);
      oval("#a5796024",64,94,4.6,1.6);
    }else if(i!==6){
      const fade=c.createLinearGradient(0,0,0,128);
      for(const [t,col] of [[0,"#b4b2b3"],[.18,"#f5f3f2"],[.42,"#fff"],[.77,"#e5e3df"],[.805,"#fff"],[1,"#bdbab8"]])fade.addColorStop(t,col);
      c.fillStyle=fade;c.fillRect(0,0,128,128);
      for(let j=0;j<12;j++){
        const x=j*11,y=62+random(j)*35;
        line("#392e3211",2,x,y,x+(j%2?13:-11),y+9);
      }
      oval("#67676a",64,-1,21,19);oval("#9b9ea3",64,-1,21,16);
      if(i===5){
        line("#a5a5ac",1,64,12,64,38);
        for(let j=0;j<2;j++)oval("#fff",64,22+j*9,1.2,2);
        for(let j=0;j<4;j++)line("#504e552a",3,0,48+j*9,128,48+j*9);
      }
      if(i===7)for(const s of sides){
        // Sew the straps onto the same curved surface as the shirt so
        // they follow the chest through the full range of gestures.
        const x=64+14*s;
        line("#373c47",6,x+s*5,0,x,37);line("#373c47",6,x,37,x+s*3,74);
        line("#76787a",4,x,47,x+s,57);line("#202833",3,x+3*s,70,x+17*s,89);
        line("#3f4247",6,64+46*s,0,64+46*s,38);
      }
      line("#726f7144",2,0,101,128,101);
    }else{
      for(let j=0;j<6;j++)line("#858084",2,58,28+j*6,70,29+j*6);
      for(const s of sides)line("#584f4d",6,64+s*16,68,64+s*36,48);
      line("#6d6865",4,0,80,128,80);line("#ece8de",12,0,88,128,88);
    }
    c.restore();
  }
  const map=new Texture(canvas);map.colorSpace=SRGB;map.needsUpdate=true;
  return map;
}

function footTraffic(scene,walks,compact,shade,shadow,map){
  if(!walks.length&&!map?.courts)return ()=>{};
  const limit=compact?20:40,reach=compact?72:104;
  const routes=sidewalkRoutes(walks,map);
  const detail=new Standard({roughness:.84,vertexColors:true,map:wardrobe()});
  const cloth=new Standard({roughness:.91,vertexColors:true});
  const slot=new PerInstance(new Float32Array(limit*24),1);
  cloth.onBeforeCompile=shader=>walkerDither(shader,true);
  detail.onBeforeCompile=shader=>{
    walkerDither(shader,true);
    if(!detail.map)return;
    shader.vertexShader="attribute float costume;\n"+shader.vertexShader.replace("#include <uv_vertex>",
      "#include <uv_vertex>\nvMapUv=(vec2(mod(costume,4.),1.-floor(costume/4.))+.02+.96*uv)/vec2(4.,2.);");
  };
  const round=pool(scene,"walkers",walkerForms(),detail,limit*24);
  round.geometry.setAttribute("costume",slot);
  // Three allocates the morph texture from the current instance count.
  round.count=round.instanceMatrix.count;
  round.setMorphAt(0,generic);
  round.count=0;
  const limb=form([[-.5,0,0],[-.451,.72,.76],[.15,1,1],[.419,.882,.901],[.5,0,0]],6);
  const limbs=pool(scene,"clothing",limb,cloth,limit*16);
  for (const mesh of [round,limbs]) {
    mesh.geometry.setAttribute("visibilityMask",new PerInstance(new Uint8Array(mesh.instanceMatrix.count),1,true));
  }
  const spots=pool(scene,"foot shadows",shade,shadow,limit,false);
  const pose=new Transform(),root=new Matrix(),mat=new Matrix(),tint=new Color();
  const body=new Matrix(),head=new Matrix();
  let parent=root;
  function part(mesh,color,x,y,z,w,h,d,pitch=0,roll=0,art=0,shape=generic){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(pitch,0,roll);
    pose.updateMatrix();
    if(mesh===round){
      slot.setX(mesh.count,art);
      mesh.setMorphAt(mesh.count,shape);
    }
    mesh.setColorAt(mesh.count,tint.setHex(color));
    mesh.setMatrixAt(mesh.count++,mat.multiplyMatrices(parent,pose.matrix));
  }
  function draw(p){
    const {scale,build,shirt,pants,skin,hair,style,pack,outfit}=p;
    const close=p.d<30**2;
    const step=p.stride,cycle=p.cycle,wave=cos(cycle)*step;
    const stance=(1-step)*(1-p.guard)*sin(p.chat);
    const hip=.907-(.051+.033*p.run)*wave*wave-.038*p.guard,sway=.022*sin(cycle)*step+.014*stance;
    root.makeRotationY(p.angle).setPosition(p.px,.225,p.pz);
    pose.position.set(0,.006,0);pose.scale.set(.53,1,.44);pose.rotation.set(0,0,0);pose.updateMatrix();
    spots.setMatrixAt(spots.count++,mat.multiplyMatrices(root,pose.matrix));
    pose.scale.set(scale*build,scale,scale);root.scale(pose.scale);
    part(round,pants,sway,hip-.012,-.006,.171,.091,.116,PI);
    const lean=.036+.19*p.run-.14*p.guard;
    pose.scale.set(1,1,1);pose.position.set(sway,hip,0);
    pose.rotation.set(lean,.24*p.look-.105*wave+.067*stance,.021*sin(cycle)*step-.036*stance);pose.updateMatrix();
    parent=body.multiplyMatrices(root,pose.matrix);
    part(round,shirt,0,.265,.002,outfit===1?.216:.204,.277,outfit===1?.142:.137,0,0,
      pack?7:outfit===2?5:4,shirtShape);
    part(limbs,skin,0,.55,.026,.057,.176,.064);
    if(pack){
      part(round,p.trim,0,.292,-.136,.148,.216,.097,-.1);
      if(close)part(round,p.trim,0,.239,-.197,.122,.106,.049,-.1);
    }
    pose.scale.set(1,1,1);pose.position.set(0,.58,.028);
    pose.rotation.set(p.nod-lean*.65,.76*p.look,0,"YXZ");pose.updateMatrix();
    parent=head.multiplyMatrices(body,pose.matrix);
    const shades=style===0||style===4;
    part(round,skin,0,.097,.014,.089,.124,.101,0,0,shades?2:style===5?3:1);
    part(round,hair,0,.162,-.004,.098,style===4?.065:.078,.113,-.39);
    if(close)part(round,hair,0,.112,-.053,.092,.093,.059,-.25);
    if(style===1)part(round,hair,0,.154,-.116,.054,.057,.053);
    if(style===2)part(round,hair,0,.026,-.089,.091,.15,.064,.18);
    if(style===3){
      part(round,p.trim,0,.187,.008,.103,.075,.117);
      part(round,p.trim,0,.164,.122,.094,.011,.081,.065);
    }
    if(close){
      part(round,skin,0,.079,.107,.013,.023,.017,-.24);
      for(const s of sides)part(round,skin,s*.088,.092,-.002,.014,.028,.019);
    }
    for(const s of sides){
      parent=root;
      const x=.087*s+sway;
      // The planted foot travels backwards at road speed. Bend the knee
      // from the hip/ankle distance as the other foot clears the ground.
      const phase=(cycle/(2*PI)+(s===1?0:.5))%1;
      const swing=max(0,phase*2-1);
      const foot=(.317+.085*p.run)*step*(phase<.5?1-4*phase:2*smooth(swing)-1)+.052*s*stance;
      const lift=(.09+.12*p.run)*step*sin(PI*swing),dy=hip-.086-lift;
      const bend=Math.acos(min(1,hypot(dy,foot)/.83));
      const thigh=Math.atan2(foot,dy)+bend;
      const knee=.415*sin(thigh),ky=hip-.415*cos(thigh);
      part(limbs,pants,x,hip-.222*cos(thigh),.222*sin(thigh),.086,.478,.088,-thigh);
      part(limbs,p.shorts?skin:pants,x,(ky+.086+lift)/2,(knee+foot)/2,
        p.shorts?.055:.064,.49,p.shorts?.06:.071,2*bend-thigh);
      part(round,p.shoes,x,.062+lift,foot+.047,.059,.062,.138,.31*sin(PI*swing)*step,0,6,trainer);
      parent=body;
      const bag=!pack&&p.shopping&&s===1;
      const gesture=bag?0:max(0,s*p.gesture);
      const arm=(bag?.17:.32+.31*p.run)*wave*s+.09+.29*p.run-(.94+.13*s)*p.guard-.28*gesture+.087*stance*s;
      // Keep the sleeve attached at the shoulder when a carried bag pushes
      // the elbow out. Forearm, hand and handles share that elbow position.
      const roll=s*(bag?.234:.087+.055*gesture),dx=sin(roll),dyArm=cos(arm)*cos(roll),dz=sin(arm)*cos(roll);
      const ax=s*.18,elbowX=ax+.302*dx,elbow=-.302*dz,ey=.436-.302*dyArm;
      const wrist=arm-.31-.82*p.run-1.63*p.guard-.97*gesture;
      const long=outfit===1,armColor=long?shirt:skin;
      part(limbs,shirt,ax+.067*dx,.436-.067*dyArm,-.067*dz,.071,.248,.075,arm,roll);
      part(limbs,armColor,elbowX-.07*dx,ey+.07*dyArm,elbow+.07*dz,
        long?.059:.05,.204,long?.059:.052,arm,roll);
      part(limbs,armColor,elbowX,ey-.126*cos(wrist),elbow-.126*sin(wrist),
        long?.054:.043,.327,long?.056:.047,wrist);
      const handY=ey-.299*cos(wrist),handZ=elbow-.299*sin(wrist);
      part(round,skin,elbowX,handY,handZ,.033,.078,.046,wrist);
      if(bag){
        part(limbs,p.trim,elbowX,handY-.226,handZ,.077,.291,.145,-lean);
        if(close)part(limbs,0xd9c2a2,elbowX,handY-.075,handZ,.014,.15,.051,-lean);
      }
    }
    parent=root;
  }
  const near=[],active=[];
  let lastX=Infinity,lastZ=Infinity,lastTime;
  return ({x,z},time,reduced,player,threat,sight)=>{
    const dt=lastTime===undefined?0:min(.2,max(0,time-lastTime));
    lastTime=time;
    if((x-lastX)**2+(z-lastZ)**2>16){
      lastX=x;lastZ=z;near.length=0;
      routes(x,z,reach+11,near);
    }
    active.length=0;
    for(const p of near){
      advance(p,dt,reduced,player,threat);
      p.d=(p.px-x)**2+(p.pz-z)**2;
      if(p.d>reach**2)continue;
      active.push(p);
    }
    if(active.length>limit)active.sort((a,b)=>a.d-b.d);
    round.count=limbs.count=spots.count=0;
    for(let i=0;i<min(limit,active.length);i++){
      const p=active[i],mask=sight?Math.round(255*sight(p.px,.225,p.pz,p.scale*1.71)):255;
      if(!mask)continue;
      const start=round.count,first=limbs.count;
      draw(p);
      round.geometry.attributes.visibilityMask.array.fill(mask,start,round.count);
      limbs.geometry.attributes.visibilityMask.array.fill(mask,first,limbs.count);
    }
    if(round.count)round.geometry.attributes.visibilityMask.needsUpdate=true;
    if(limbs.count)limbs.geometry.attributes.visibilityMask.needsUpdate=true;
    if(round.count)slot.needsUpdate=round.morphTexture.needsUpdate=true;
    upload(round);upload(limbs);upload(spots);
  };
}

// Hold a darker core across the whole wheelbase. The softer, rounder patch
// under a pair of feet needs only a single fan.
function contactPatch(car){
  const shade=new Geometry(),pos=[0,0,0],rgba=[1,1,1,car?.82:.61],index=[];
  const count=car?8:16;
  for(let i=0;i<count;i++){
    const a=(i+(car?.5:0))*2*PI/count,x=sin(a),z=cos(a);
    const j=1+(i+1)%count,k=i+1;
    pos.push(x,0,z);rgba.push(1,1,1,0);index.push(0,k,j);
  }
  if(car)for(let i=0;i<count;i++){
    const j=1+(i+1)%count,k=i+1;
    const edge=v=>Math.sign(v)*Math.abs(v)**.38;
    const x=edge(pos[3*k]),z=edge(pos[3*k+2]);
    pos[3*k]=x*.67;pos[3*k+2]=z*.716;rgba[4*k+3]=.59;
    pos.push(x,0,z);rgba.push(1,1,1,0);
    index.push(k,k+count,j+count,k,j+count,j);
  }
  shade.setAttribute("position",new Attribute(pos,3));shade.setAttribute("color",new Attribute(rgba,4));
  shade.setIndex(index);
  return shade;
}

export function districtLife(scene,cars,walks,compact,map){
  const shadow=new Basic({vertexColors:true,color:0x161617,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const parked=parking(scene,cars,compact,contactPatch(true),shadow);
  const pedestrians=footTraffic(scene,walks,compact,contactPatch(false),shadow,map);
  return function update(cameraPosition,night,time,reduced,player,threat=false,sight){
    shadow.opacity=night?.61:1;
    parked(cameraPosition);
    pedestrians(cameraPosition,time,reduced,player,threat,sight);
  };
}
