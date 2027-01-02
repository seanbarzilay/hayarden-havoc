import {Ar as Standard, On as Basic, Bn as Box, fn as Cylinder, Pi as Sphere,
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
function vehicle(type){
  const [belt,roof,rear,back,front]=profiles[type];
  const rubber=0x202327,chrome=0xb7bdc0,glass=[0x253745,0x233a40,0x232d3c][type];
  const pos=[],rgb=[],index=[],mask=[],tint=new Color();
  function vertex(p,c){
    pos.push(...p);
    tint.setHex(c??0xffffff);
    rgb.push(tint.r,tint.g,tint.b);
    mask.push(c==null?1:c===glass?-1:0);
  }
  function quad(a,b,c,d,color){
    const i=pos.length/3;
    for(const p of [a,b,c,d])vertex(p,color);
    index.push(i,i+1,i+2,i,i+2,i+3);
  }
  function ring(y,w,z0,z1,r){
    return [[w-r,y,z1],[-w+r,y,z1],[-w,y,z1-r],[-w,y,z0+r],
      [-w+r,y,z0],[w-r,y,z0],[w,y,z0+r],[w,y,z1-r]];
  }
  // Cut seals, posts and quarter lights directly into each sloping panel.
  // All strips share edges so they don't flicker when seen from the kerb.
  function glazing(a,b,c,d,i){
    const mix=(p,q,t)=>p.map((n,k)=>n+(q[k]-n)*t);
    const point=(u,v)=>mix(mix(a,d,u),mix(b,c,u),v);
    function strip(u,v,l,r,color=rubber){
      quad(point(u,.055),point(l,.94),point(r,.94),point(v,.055),color);
    }
    quad(a,point(0,.055),point(1,.055),d,rubber);
    quad(point(0,.94),b,c,point(1,.94),rubber);
    strip(0,.02,0,.02);
    strip(.98,1,.98,1);
    if(i===0||i===4){
      strip(.02,.98,.02,.98,glass);
      return;
    }
    const post=(z,w)=>(-.228-z)/(w-z);
    const low=post(a[2],d[2]),high=post(b[2],c[2]);
    const width=.052/Math.abs(c[2]-b[2]);
    strip(low-.021,low+.021,high-width,high+width);
    if(i===2){
      strip(.02,low-.021,.02,high-width,glass);
      strip(low+.021,.81,high+width,.79,glass);
      strip(.81,.825,.79,.82);
      strip(.825,.98,.82,.98,glass);
    }else{
      strip(.02,.175,.02,.18,glass);
      strip(.175,.19,.18,.21);
      strip(.19,low-.021,.21,high-width,glass);
      strip(low+.021,.98,high+width,.98,glass);
    }
  }
  function link(a,b,windows=false){
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      if(windows&&i%2===0)glazing(a[i],b[i],b[j],a[j],i);
      else quad(a[i],b[i],b[j],a[j]);
    }
  }
  const bottom=ring(.17,.78,-2,2,.18),bumper=ring(.37,.837,-2.1,2.1,.17);
  const waist=ring(belt-.135,.864,-2.06,2.06,.21),hood=ring(belt,.825,-1.995,1.86,.16);
  const base=ring(belt,.813,rear,1.19,.135),top=ring(roof-.085,.678,back,front,.11);
  const cap=ring(roof,.61,back+.105,front-.09,.09);
  link(bottom,bumper);link(bumper,waist);link(waist,hood);link(base,top,true);link(top,cap);
  for(const r of [hood,cap])for(let i=1;i<7;i++){
    const k=pos.length/3;
    vertex(r[0]);vertex(r[i+1]);vertex(r[i]);index.push(k,k+1,k+2);
  }
  const box=new Box(),wheel=new Cylinder(1,1,1,12),pose=new Transform();
  function part(shape,c,x,y,z,w,h,d,roll=0){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.z=roll;pose.updateMatrix();
    const g=shape.clone().applyMatrix4(pose.matrix),p=g.attributes.position.array,k=pos.length/3;
    for(let i=0;i<p.length;i+=3)vertex([p[i],p[i+1],p[i+2]],c);
    for(const i of g.index.array)index.push(k+i);
  }
  function trim(s,x,y,z,w,h,c){
    const l=x-s*w/2,r=x+s*w/2;
    quad([r,y-h/2,z],[r,y+h/2,z],[l,y+h/2,z],[l,y-h/2,z],c);
  }
  part(box,rubber,0,.466,2.086,1.15,.195,.043);
  for(let j=0;j<4;j++)trim(1,0,.404+j*.041,2.109,1.07,.011,0x51585e);
  const grille=belt-.216;
  part(box,rubber,0,grille,2.059,.73,.158,.071);
  for(let j=-1;j<=1;j++)trim(1,0,grille+j*.044,2.096,.694,.012,type===1?chrome:0x60686e);
  trim(1,0,grille,2.098,.109,.076,chrome);
  trim(1,0,grille,2.099,.068,.042,rubber);
  part(box,rubber,0,.31,-2.065,1.41,.085,.055);
  part(box,chrome,0,.71,-2.069,.15,.055,.034);
  for(const s of sides){
    part(box,0xdee6df,s*.58,belt-.22,2.053,.439,.118,.08);
    part(box,0x9c2632,s*.58,belt-.217,-2.046,.445,.151,.086);
    part(box,0xe2b785,s*.66,belt-.253,-2.093,.168,.032,.012);
    trim(1,s*.57,belt-.218,2.096,.36,.057,0xabbfce);
    trim(1,s*.52,belt-.211,2.098,.16,.034,0xf6f5ec);
    trim(1,s*.747,belt-.235,2.098,.056,.068,0xe59137);
    trim(-1,s*.525,belt-.197,-2.094,.226,.033,0xe34b42);
    trim(-1,s*.46,belt-.25,-2.095,.13,.029,0xe9e2d1);
    trim(-1,s*.61,.353,-2.101,.163,.046,0x932323);
    part(box,rubber,s*.849,.234,0,.054,.098,2.23);
    part(box,rubber,s*.853,.563,-.228,.009,.374,.014,-s*.065);
    part(box,rubber,s*.811,belt+.043,.847,.115,.052,.071);
    part(box,null,s*.831,belt+.094,.847,.138,.114,.152);
    part(box,chrome,s*.84,belt+.094,.767,.111,.078,.009);
    if(type===2)part(box,rubber,s*.53,roof+.024,-.56,.054,.05,1.55);
    for(const end of sides){
      part(box,chrome,s*.86,belt-.206,-.57+end*.539,.031,.036,.186);
      const z=end*1.32;
      part(wheel,rubber,s*.78,.325,z,.325,.206,.325,PI/2);
      // Concentric rings avoid drawing hidden cylinder caps for every rim.
      const rim=(x,r,a)=>[s*x,.325+r*cos(a),z+s*r*sin(a)];
      for(let j=0;j<12;j++){
        const a=j*PI/6,b=(j+1)*PI/6;
        if(j<4||j>=8)quad(rim(.865,.374,a),rim(.865,.374,b),rim(.879,.318,b),rim(.879,.318,a),0x15181a);
        quad(rim(.885,.21,a),rim(.885,.21,b),rim(.887,.17,b),rim(.887,.17,a),chrome);
      }
      // Five broad machined spokes on the face of the wheel.
      for(let j=0;j<5;j++){
        const a=j*PI*.4;
        const point=(r,t)=>[s*.89,.325+r*cos(a)-t*sin(a),z+s*(r*sin(a)+t*cos(a))];
        quad(point(0,-.026),point(.18,-.037),point(.18,.037),point(0,.026),chrome);
      }
    }
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(pos,3));
  g.setAttribute("color",new Attribute(rgb,3));
  g.setAttribute("painted",new Attribute(mask,1));
  g.setIndex(index);g.computeVertexNormals();
  return g;
}

// Both bumpers sample the same registration on a shared sheet.
function registrations(scene,limit){
  const g=new Plane(.526,.119),slot=new PerInstance(new Float32Array(limit*2),1);
  g.setAttribute("slot",slot);
  const m=new Standard({color:0xf2c035});
  if(typeof document!=="undefined"){
    const sheet=document.createElement("canvas");
    sheet.width=1024;sheet.height=1024;
    const c=sheet.getContext("2d");
    c.textAlign="center";
    for(let i=0;i<64;i++){
      const x=i%4*256,y=Math.floor(i/4)*64;
      c.fillStyle="#171a19";c.fillRect(x,y,256,64);
      c.fillStyle="#f5bf26";c.fillRect(x+4,y+5,248,54);
      c.fillStyle="#194888";c.fillRect(x+4,y+5,27,54);
      c.fillStyle="white";c.font="bold 14px Arial";c.fillText("IL",x+17,y+43);
      c.fillRect(x+7,y+10,21,14);
      c.fillStyle="#194888";c.font="bold 10px Arial";c.fillText("✡",x+17,y+21);
      const n=String(Math.floor(1e7+random(i)*9e7));
      const id=i%3?n.slice(0,3)+"-"+n.slice(3,5)+"-"+n.slice(5):n.slice(0,2)+"-"+n.slice(2,5)+"-"+n.slice(5,7);
      c.fillStyle="#1e201b";c.font="bold 48px Arial";c.fillText(id,x+141,y+49,209);
    }
    m.map=new Texture(sheet);m.map.colorSpace=SRGB;m.map.needsUpdate=true;m.color.setHex(0xffffff);
    m.onBeforeCompile=shader=>{
      shader.vertexShader="attribute float slot;\n"+shader.vertexShader.replace("#include <uv_vertex>",
        "#include <uv_vertex>\nvMapUv=(vec2(mod(slot,4.),floor(slot/4.))+.02+.96*uv)/vec2(4.,16.);");
    };
  }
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
  const finish=new Standard({vertexColors:true,roughness:.37,metalness:.17});
  finish.onBeforeCompile=shader=>{
    shader.vertexShader="attribute float painted; varying float pane;\n"+shader.vertexShader.replace("#include <color_vertex>",`
      pane=max(0.,-painted);
      vColor=vec4(color*mix(vec3(1.),instanceColor,max(0.,painted)),1.);
    `);
    // Approximate the reflected skyline in view space. Modulating the
    // lit glass keeps reflections in step with dusk and street lighting.
    shader.fragmentShader="varying float pane;\n"+shader.fragmentShader
      .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.15,pane);")
      .replace("#include <opaque_fragment>",`
        if(pane>.5){
          vec3 ray=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
          float sky=smoothstep(-.04,.19,ray.y);
          float rim=pow(1.-saturate(dot(normal,geometryViewDir)),3.);
          outgoingLight+=totalDiffuse*vec3(.85,1.03,1.16)*(.28+sky*(2.1-ray.y)+rim*3.);
        }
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
    shopping:rand()<.29,chat:PI*2*rand(),gesture:0,look:0,nod:0,guard:0,run:0};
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

function footTraffic(scene,walks,compact,shade,shadow,map){
  if(!walks.length&&!map?.courts)return ()=>{};
  const limit=compact?20:40,reach=compact?72:104;
  const routes=sidewalkRoutes(walks,map);
  const cloth=new Standard({roughness:.91});
  const round=pool(scene,"walkers",new Sphere(1,8,6),cloth,limit*24);
  const limbs=pool(scene,"clothing",new Cylinder(.88,1,1,8),cloth,limit*16);
  const spots=pool(scene,"foot shadows",shade,shadow,limit,false);
  const pose=new Transform(),root=new Matrix(),mat=new Matrix(),tint=new Color();
  const body=new Matrix(),head=new Matrix();
  let parent=root;
  function part(mesh,color,x,y,z,w,h,d,pitch=0,roll=0){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(pitch,0,roll);
    pose.updateMatrix();
    mesh.setColorAt(mesh.count,tint.setHex(color));
    mesh.setMatrixAt(mesh.count++,mat.multiplyMatrices(parent,pose.matrix));
  }
  function draw(p){
    const {scale,build,shirt,pants,skin,hair,style,pack}=p;
    const close=p.d<30**2;
    const step=p.stride,cycle=p.cycle,wave=cos(cycle)*step;
    const hip=.907-(.051+.033*p.run)*wave*wave-.038*p.guard,sway=.022*sin(cycle)*step;
    root.makeRotationY(p.angle).setPosition(p.px,.225,p.pz);
    pose.position.set(0,.006,0);pose.scale.set(.53,1,.44);pose.rotation.set(0,0,0);pose.updateMatrix();
    spots.setMatrixAt(spots.count++,mat.multiplyMatrices(root,pose.matrix));
    pose.scale.set(scale*build,scale,scale);root.scale(pose.scale);
    part(round,pants,sway,hip+.023,0,.177,.123,.123);
    const lean=.19*p.run-.14*p.guard;
    pose.scale.set(1,1,1);pose.position.set(sway,hip,0);
    pose.rotation.set(lean,.24*p.look-.105*wave,0);pose.updateMatrix();
    parent=body.multiplyMatrices(root,pose.matrix);
    part(limbs,shirt,0,.257,.012,.186,.454,.132);
    part(round,shirt,0,.452,.018,.218,.103,.122);
    part(limbs,skin,0,.561,.028,.066,.136,.068);
    if(pack){
      part(round,p.trim,0,.305,-.138,.164,.224,.101);
      if(close)part(round,p.trim,0,.264,-.209,.123,.108,.055);
    }
    pose.scale.set(1,1,1);pose.position.set(0,.59,.028);
    pose.rotation.set(p.nod-lean*.65,.76*p.look,0,"YXZ");pose.updateMatrix();
    parent=head.multiplyMatrices(body,pose.matrix);
    part(round,skin,0,.107,.013,.102,.145,.114);
    part(round,hair,0,.172,-.014,.113,.102,.122);
    part(round,hair,0,.104,-.059,.108,.117,.082);
    if(style===1)part(round,hair,0,.181,-.133,.069,.067,.071);
    if(style===2)part(round,hair,0,.011,-.097,.094,.169,.081,.18);
    if(style===3){
      part(round,p.trim,0,.2,.009,.12,.095,.13);
      part(round,p.trim,0,.173,.128,.111,.016,.093);
    }
    if(close){
      part(round,skin,0,.095,.122,.018,.029,.021);
      const shades=style===0||style===4;
      for(const s of sides){
        part(round,0x282526,s*.044,.125,.116,shades?.05:.011,shades?.031:.008,.012);
        part(round,skin,s*.103,.1,-.002,.016,.032,.021);
      }
    }
    for(const s of sides){
      parent=root;
      const x=.091*s+sway;
      // The planted foot travels backwards at road speed. Bend the knee
      // from the hip/ankle distance as the other foot clears the ground.
      const phase=(cycle/(2*PI)+(s===1?0:.5))%1;
      const swing=max(0,phase*2-1);
      const foot=(.317+.085*p.run)*step*(phase<.5?1-4*phase:2*smooth(swing)-1);
      const lift=(.09+.12*p.run)*step*sin(PI*swing),dy=hip-.086-lift;
      const bend=Math.acos(min(1,hypot(dy,foot)/.83));
      const thigh=Math.atan2(foot,dy)+bend;
      const knee=.415*sin(thigh),ky=hip-.415*cos(thigh);
      part(limbs,pants,x,(hip+ky)/2,knee/2,.079,.443,.081,-thigh);
      part(limbs,p.shorts?skin:pants,x,(ky+.086+lift)/2,(knee+foot)/2,.06,.431,.063,2*bend-thigh);
      part(round,p.shoes,x,.064+lift,foot+.048,.068,.064,.137,.19*sin(PI*swing)*step);
      if(close)part(round,0xd0c9bc,x,.019+lift,foot+.05,.069,.019,.139);
      parent=body;
      const bag=!pack&&p.shopping&&s===1;
      const gesture=bag?0:max(0,s*p.gesture);
      const arm=(bag?.17:.32+.31*p.run)*wave*s+.09+.29*p.run-(.94+.13*s)*p.guard-.28*gesture;
      const elbow=-.302*sin(arm),ey=.436-.302*cos(arm);
      const wrist=arm-.31-.82*p.run-1.63*p.guard-.97*gesture,ax=s*(bag?.26:.218);
      part(limbs,shirt,ax,.436-.088*cos(arm),-.088*sin(arm),.071,.201,.075,arm);
      part(limbs,skin,ax,ey+.068*cos(arm),elbow+.068*sin(arm),.049,.164,.05,arm);
      part(limbs,skin,ax,ey-.126*cos(wrist),elbow-.126*sin(wrist),.045,.278,.048,wrist);
      const handY=ey-.297*cos(wrist),handZ=elbow-.297*sin(wrist);
      part(round,skin,ax,handY,handZ,.042,.075,.049,wrist);
      if(close&&pack)part(limbs,p.trim,s*.125,.369,.105,.022,.303,.021,.16);
      if(bag){
        part(limbs,p.trim,ax,handY-.235,handZ,.076,.264,.154,-lean);
        if(close)part(limbs,0xe2cda5,ax,handY-.067,handZ,.015,.131,.052);
      }
    }
    parent=root;
  }
  const near=[],active=[];
  let lastX=Infinity,lastZ=Infinity,lastTime;
  return ({x,z},time,reduced,player,threat)=>{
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
    for(let i=0;i<min(limit,active.length);i++)draw(active[i]);
    upload(round);upload(limbs);upload(spots);
  };
}

export function districtLife(scene,cars,walks,compact,map){
  // Soft contact patches remain under tyres and shoes between shadow-map updates.
  const shade=new Geometry(),pos=[0,0,0],rgba=[1,1,1,.62],index=[];
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    pos.push(sin(a),0,cos(a));rgba.push(1,1,1,0);index.push(0,1+i,1+(i+1)%16);
  }
  shade.setAttribute("position",new Attribute(pos,3));shade.setAttribute("color",new Attribute(rgba,4));
  shade.setIndex(index);
  const shadow=new Basic({vertexColors:true,color:0x161617,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const parked=parking(scene,cars,compact,shade,shadow),pedestrians=footTraffic(scene,walks,compact,shade,shadow,map);
  return function update(cameraPosition,night,time,reduced,player,threat=false){
    shadow.opacity=night?.61:1;
    parked(cameraPosition);
    pedestrians(cameraPosition,time,reduced,player,threat);
  };
}
