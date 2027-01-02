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
  const rubber=0x202327,chrome=0xb7bdc0,glass=0x324855;
  const pos=[],rgb=[],index=[],mask=[],tint=new Color();
  function vertex(p,c){
    pos.push(...p);
    tint.setHex(c??0xffffff);
    rgb.push(tint.r,tint.g,tint.b);
    mask.push(c==null?1:0);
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
  function link(a,b,windows=false){
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      quad(a[i],b[i],b[j],a[j],windows&&i%2===0?(i===0?0x496275:glass):null);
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
  part(box,rubber,0,.466,2.086,1.15,.195,.043);
  part(box,chrome,0,.69,2.074,.87,.036,.039);
  part(box,rubber,0,.31,-2.065,1.41,.085,.055);
  part(box,chrome,0,.71,-2.069,.15,.055,.034);
  for(const s of sides){
    part(box,0xdee6df,s*.58,belt-.22,2.053,.439,.118,.08);
    part(box,0x9c2632,s*.58,belt-.217,-2.046,.445,.151,.086);
    part(box,0xe2b785,s*.66,belt-.253,-2.093,.168,.032,.012);
    part(box,rubber,s*.849,.234,0,.054,.098,2.23);
    part(box,rubber,s*.853,.563,-.228,.009,.374,.014,-s*.065);
    part(box,rubber,s*.75,(belt+roof-.085)/2,-.228,.039,roof-belt-.065,.104,s*.135/(roof-belt-.085));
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

function parking(scene,cars,compact,shade,shadow){
  if(!cars.length)return ()=>{};
  const limit=compact?54:104,range=compact?116:172;
  const finish=new Standard({vertexColors:true,roughness:.37,metalness:.17});
  finish.onBeforeCompile=shader=>{
    shader.vertexShader="attribute float painted;\n"+shader.vertexShader.replace("#include <color_vertex>",
      "vColor=vec4(color*mix(vec3(1.),instanceColor,painted),1.);");
  };
  const bodies=[0,1,2].map(i=>pool(scene,"parked cars "+i,vehicle(i),finish,limit));
  const plates=registrations(scene,limit),spots=pool(scene,"car shadows",shade,shadow,limit,false);
  const data=cars.map(({x,z,yaw,seed})=>({
    x,z,d:0,type:carModel(seed),id:Math.floor(random(seed+43)*64),
    color:paint[Math.floor(random(seed+19)*paint.length)],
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

const shirts=[0xe4e4da,0x455764,0x9bb7c6,0x914d3c,0x365e58,0x292a31,0xd6a95d,0xf0e4d4];
const trousers=[0x253546,0x646c70,0xad9978,0x496580,0x27262b];
const skin=[0xa87254,0xbc8d6c,0xd2a381,0x885539,0xc09174];
const hair=[0x292221,0x403128,0x271f1d,0x876448,0x797472];
function walker([x,z,u,v,seed]){
  const length=hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
  let n=seed;
  const rand=()=>random(n++),pick=list=>list[Math.floor(rand()*list.length)];
  const speed=1.08+.47*rand(),duration=length/speed,rest=.97+2.6*rand();
  return {x,z,dx,dz,length,yaw:Math.atan2(dx,dz),speed,duration,rest,
    phase:rand()*2*(duration+rest),offset:0,sign:0,d:0,scale:.925+.14*rand(),build:.92+.2*rand(),
    shirt:pick(shirts),pants:pick(trousers),skin:pick(skin),hair:pick(hair),shorts:rand()<.39,
    shoes:rand()<.55?0xe4e1d9:0x303033,style:Math.floor(rand()*6),pack:rand()<.28};
}

function footTraffic(scene,walks,compact,shade,shadow){
  if(!walks.length)return ()=>{};
  const limit=compact?18:36,reach=compact?61:92;
  const people=walks.filter(([x,z,u,v])=>x!==u||z!==v).map(walker);
  const cloth=new Standard({roughness:.91});
  const round=pool(scene,"walkers",new Sphere(1,8,6),cloth,limit*24);
  const limbs=pool(scene,"clothing",new Cylinder(.88,1,1,8),cloth,limit*16);
  const spots=pool(scene,"foot shadows",shade,shadow,limit,false);
  const pose=new Transform(),root=new Matrix(),mat=new Matrix(),tint=new Color();
  function part(mesh,color,x,y,z,w,h,d,pitch=0,roll=0){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(pitch,0,roll);
    pose.updateMatrix();
    mesh.setColorAt(mesh.count,tint.setHex(color));
    mesh.setMatrixAt(mesh.count++,mat.multiplyMatrices(root,pose.matrix));
  }
  function draw(p){
    const {scale,build,shirt,pants,skin,hair,style,pack}=p;
    const close=p.d<30**2;
    const step=p.stride,cycle=p.cycle,wave=cos(cycle)*step;
    const hip=.907-.051*wave*wave,sway=.022*sin(cycle)*step;
    root.makeRotationY(p.angle).setPosition(p.px,.225,p.pz);
    pose.position.set(0,.006,0);pose.scale.set(.53,1,.44);pose.rotation.set(0,0,0);pose.updateMatrix();
    spots.setMatrixAt(spots.count++,mat.multiplyMatrices(root,pose.matrix));
    pose.scale.set(scale*build,scale,scale);root.scale(pose.scale);
    part(round,pants,sway,hip+.023,0,.177,.123,.123);
    part(limbs,shirt,sway,hip+.257,.012,.186,.454,.132);
    part(round,shirt,sway,hip+.452,.018,.218,.103,.122);
    part(limbs,skin,sway,hip+.561,.028,.066,.136,.068);
    part(round,skin,sway,hip+.697,.041,.102,.145,.114);
    part(round,hair,sway,hip+.762,.014,.113,.102,.122);
    part(round,hair,sway,hip+.694,-.031,.108,.117,.082);
    if(style===1)part(round,hair,sway,hip+.771,-.105,.069,.067,.071);
    if(style===2)part(round,hair,sway,hip+.601,-.069,.094,.169,.081,.18);
    if(style===3){
      part(round,0x344355,sway,hip+.79,.037,.12,.095,.13);
      part(round,0x344355,sway,hip+.763,.156,.111,.016,.093);
    }
    if(pack)part(round,0x35434a,sway,hip+.305,-.138,.164,.224,.101);
    if(close)part(round,skin,sway,hip+.685,.15,.018,.029,.021);
    for(const s of sides){
      const x=.091*s+sway;
      // The planted foot travels backwards at road speed. Bend the knee
      // from the hip/ankle distance as the other foot clears the ground.
      const phase=(cycle/(2*PI)+(s===1?0:.5))%1;
      const swing=max(0,phase*2-1);
      const foot=.317*step*(phase<.5?1-4*phase:2*smooth(swing)-1);
      const lift=.09*step*sin(PI*swing),dy=hip-.086-lift;
      const bend=Math.acos(min(1,hypot(dy,foot)/.83));
      const thigh=Math.atan2(foot,dy)+bend;
      const knee=.415*sin(thigh),ky=hip-.415*cos(thigh);
      part(limbs,pants,x,(hip+ky)/2,knee/2,.079,.443,.081,-thigh);
      part(limbs,p.shorts?skin:pants,x,(ky+.086+lift)/2,(knee+foot)/2,.06,.431,.063,2*bend-thigh);
      part(round,p.shoes,x,.064+lift,foot+.048,.068,.064,.137,.19*sin(PI*swing)*step);
      const arm=.32*wave*s+.09,elbow=-.302*sin(arm),ey=hip+.436-.302*cos(arm);
      const wrist=arm-.31,ax=s*.218+sway;
      part(limbs,shirt,ax,hip+.436-.088*cos(arm),-.088*sin(arm),.071,.201,.075,arm);
      part(limbs,skin,ax,ey+.068*cos(arm),elbow+.068*sin(arm),.049,.164,.05,arm);
      part(limbs,skin,ax,ey-.126*cos(wrist),elbow-.126*sin(wrist),.045,.278,.048,wrist);
      part(round,skin,ax,ey-.297*cos(wrist),elbow-.297*sin(wrist),.042,.075,.049,wrist);
      if(close){
        const shades=style===0||style===4;
        part(round,0x282526,sway+s*.044,hip+.715,.144,shades?.05:.011,shades?.031:.008,.012);
        part(round,skin,sway+s*.103,hip+.69,.026,.016,.032,.021);
        part(round,0xd0c9bc,x,.019+lift,foot+.05,.069,.019,.139);
        if(pack)part(limbs,0x35434a,sway+s*.125,hip+.369,.105,.022,.303,.021,.16);
      }
    }
  }
  const near=[],active=[];
  let lastX=Infinity,lastZ=Infinity,lastTime;
  return ({x,z},time,reduced,player)=>{
    const dt=lastTime===undefined?0:min(.2,max(0,time-lastTime));
    lastTime=time;
    if((x-lastX)**2+(z-lastZ)**2>16){
      lastX=x;lastZ=z;near.length=0;
      for(const p of people){
        const along=max(0,min(p.length,(x-p.x)*p.dx+(z-p.z)*p.dz));
        if((p.x+p.dx*along-x)**2+(p.z+p.dz*along-z)**2<(reach+6)**2)near.push(p);
      }
    }
    active.length=0;
    for(const p of near){
      const half=p.duration+p.rest;
      if(!reduced)p.phase=(p.phase+dt)%(2*half);
      const reverse=p.phase>=half,t=p.phase%half;
      const progress=min(t,p.duration)*p.speed,along=reverse?p.length-progress:progress;
      p.px=p.x+p.dx*along;p.pz=p.z+p.dz*along;
      p.d=(p.px-x)**2+(p.pz-z)**2;
      if(p.d>reach**2)continue;
      p.angle=p.yaw+(reverse?PI:0)+PI*smooth((t-p.duration)/p.rest);
      p.stride=reduced?0:smooth(min(t,p.duration-t)/.32);
      p.cycle=progress*PI/.634;
      let target=0;
      if(player){
        const a=p.px-player.x,b=p.pz-player.z,dist=hypot(a,b);
        if(dist<2.7){
          if(!p.sign)p.sign=a*p.dz-b*p.dx<0?-1:1;
          target=p.sign*.85*smooth((2.7-dist)/1.75);
        }else p.sign=0;
      }
      p.offset=reduced?target:p.offset+(target-p.offset)*(1-Math.exp(-dt*10));
      p.px+=p.dz*p.offset;p.pz-=p.dx*p.offset;
      if(player&&(p.px-player.x)**2+(p.pz-player.z)**2<.49**2)continue;
      active.push(p);
    }
    if(active.length>limit)active.sort((a,b)=>a.d-b.d);
    round.count=limbs.count=spots.count=0;
    for(let i=0;i<min(limit,active.length);i++)draw(active[i]);
    upload(round);upload(limbs);upload(spots);
  };
}

export function districtLife(scene,cars,walks,compact){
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
  const parked=parking(scene,cars,compact,shade,shadow),pedestrians=footTraffic(scene,walks,compact,shade,shadow);
  return function update(cameraPosition,night,time,reduced,player){
    shadow.opacity=night?.61:1;
    parked(cameraPosition);
    pedestrians(cameraPosition,time,reduced,player);
  };
}
