import { Le as Geometry, Qe as Attribute, de as Mesh, On as Basic } from "./three.js";
import { waterOverlay } from "./lake.js";

// World-space displacement from the dog's shoulders. The crests travel out
// from where each stroke happened, even after the dog turns or comes ashore.
export function createWake(scene, isWater) {
  const water = .035, tau = Math.PI * 2;
  const geometry = new Geometry();
  const positions = new Attribute(new Float32Array(1280*3),3);
  const colours = new Attribute(new Float32Array(1280*4),4);
  geometry.setAttribute("position",positions);
  geometry.setAttribute("color",colours);
  geometry.setIndex(new Attribute(new Uint16Array(4608),1));
  const material = new Basic({vertexColors:true,transparent:true,depthWrite:false,side:2});
  material.forceSinglePass = true;
  const foam=waterOverlay(material);
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,foam);
    shader.vertexShader="varying vec3 wakePoint;\n"+shader.vertexShader
      .replace("#include <begin_vertex>","#include <begin_vertex>\nwakePoint=position;");
    shader.fragmentShader="varying vec3 wakePoint; uniform vec3 foamTint; uniform sampler2D foamMap;\n"+shader.fragmentShader
      .replace("#include <color_fragment>",`
        #include <color_fragment>
        // The crest sweeps through the water. Leave irregular pockets of
        // foam on the surface while the ballistic spray stays clear.
        vec4 grain = texture2D(foamMap,wakePoint.xz*.47);
        float beads = smoothstep(.45,.86,grain.a+.3*grain.b);
        float spray = smoothstep(.05,.074,wakePoint.y);
        diffuseColor.a *= mix(.26+.46*grain.r+.62*beads,1.,spray);
        diffuseColor.rgb *= foamTint*(.82+.65*beads);
      `);
  };
  const mesh = new Mesh(geometry,material);
  mesh.name = "Lake wake";
  mesh.visible = mesh.frustumCulled = false;
  scene.add(mesh);

  const trail = Array.from({length:24},()=>({age:2}));
  const ripples = Array.from({length:3},()=>({age:2}));
  const drops = Array.from({length:48},()=>({age:2}));
  let head=0, ripple=0, drop=0, now=0, stroke=0, tread=0;
  let wet=false, remaining=0, lastX=0, lastZ=0, vertices, indices, previous;
  const ice=[.94,.98,1], sky=[.39,.63,.72], trough=[.008,.045,.054];
  function point(x,y,z,tint,alpha) {
    positions.setXYZ(vertices,x,y,z);
    colours.setXYZW(vertices++,tint[0],tint[1],tint[2],alpha);
  }
  function quad(a,b,c,d) {
    const dst=geometry.index.array;
    dst[indices++]=a;dst[indices++]=b;dst[indices++]=c;
    dst[indices++]=a;dst[indices++]=c;dst[indices++]=d;
  }
  // Cross section of a crest. The dark trough and pale lip together read
  // against both sky reflections and tree shadows. Break strips at the bank.
  function crest(x,z,nx,nz,w,alpha) {
    const chop=.5+.3*Math.sin(x*36+z*41+now*5)+.2*Math.cos(x*56-z*16-now*6);
    w*=.57+chop*.8;
    if (!isWater(x,z) || !isWater(x+nx*w,z+nz*w) || !isWater(x-nx*w,z-nz*w)) {
      previous=-1;
      return;
    }
    const i=vertices;
    alpha*=.33+.78*chop;
    point(x-nx*w,water+.004,z-nz*w,sky,0);
    point(x-nx*w*.46,water+.006,z-nz*w*.46,trough,alpha*.93);
    point(x,water+.009+alpha*.014,z,ice,alpha);
    point(x+nx*w,water+.004,z+nz*w,sky,0);
    if(previous>=0)for(let j=0;j<3;j++)quad(previous+j,i+j,i+j+1,previous+j+1);
    previous=i;
  }
  function splash(x,z,angle,out,up,radius) {
    const p=drops[drop++%drops.length];
    p.x=x;p.z=z;p.vx=Math.sin(angle)*out;p.vz=Math.cos(angle)*out;
    p.up=up;p.radius=radius;p.age=0;
  }

  return function update(dt,position,yaw,swim,speed,reduced) {
    const {x,z}=position;
    const active=swim>.04 && isWater(x,z);
    if(!active && remaining<=0){wet=false;mesh.visible=false;return;}
    const jumped=(x-lastX)**2+(z-lastZ)**2>9;
    if(jumped || reduced) {
      for(const p of trail)p.age=2;
      for(const p of ripples)p.age=2;
      for(const p of drops)p.age=2;
      remaining=0;
    }
    lastX=x;lastZ=z;
    mesh.visible=false;
    if(reduced){wet=active;return;}
    now+=dt;vertices=indices=0;
    const dx=Math.sin(yaw),dz=Math.cos(yaw),power=Math.min(1,Math.abs(speed)/2.5);
    const ax=x+dx*.13,az=z+dz*.13;
    for(const p of trail)p.age+=dt;
    if(active) {
      remaining=1.6;
      if(!wet){
        stroke=tread=0;
        for(let j=0;j<23;j++){
          splash(x,z,tau*j/23,.66+.63*Math.random(),1.15+1.3*Math.random(),.008+.012*Math.random());
        }
      }
      tread-=dt;
      if(tread<=0){
        const pulse=ripples[ripple++%ripples.length];
        pulse.x=ax;pulse.z=az;pulse.age=0;
        pulse.strength=wet?.23*(1-power)*swim:.76;
        tread=.72;
      }
      // Short bow wave at the chest, opening into a pair of trailing arms.
      previous=-1;
      for(let i=-10;i<=10;i++){
        const a=yaw+i*.167,nx=Math.sin(a),nz=Math.cos(a),r=.185+.009*Math.sin(i+now*11);
        crest(ax+r*nx,az+r*nz,nx,nz,.039+.032*power,swim*(.14+.57*power));
      }
      stroke-=dt;
      if(power>.07 && stroke<=0){
        head=(head+1)%trail.length;
        const p=trail[head];
        p.age=0;p.x=ax;p.z=az;p.dx=dx;p.dz=dz;p.amplitude=power*swim;
        stroke=.064;
        for(let side=-1;side<=1;side+=2){
          const f=Math.random(),offset=side*(.137+.048*f);
          splash(ax+dz*offset,az-dx*offset,yaw+side*(1.66+Math.random()),
            .16+.37*power,.34+.76*power*Math.random(),.005+.011*power*f);
          // Entrained air streams back past the dog's flanks.
          splash(x+dz*offset,z-dx*offset,yaw+side*(2.45+.36*f),
            .34+.23*power,.07,.006+.015*Math.random());
        }
      }
    }else remaining-=dt;
    wet=active;

    for(let side=-1;side<=1;side+=2){
      previous=-1;
      let last;
      for(let j=0;j<trail.length;j++){
        const p=trail[(head-j+trail.length)%trail.length],t=p.age;
        if(t>1.4)break;
        // A stop or reversal leaves the old trail to disperse independently.
        if(last && (t-last.age>.17 || last.dx*p.dx+last.dz*p.dz<.7))previous=-1;
        const r=.18+t*.83+.025*Math.sin(now*9-t*23+side),nx=side*p.dz,nz=-side*p.dx;
        crest(p.x+nx*r,p.z+nz*r,nx,nz,.058+t*.072,
          (.48+.24*Math.sin(24*t+side))*p.amplitude*(1-t/1.4));
        last=p;
      }
    }
    for(const p of ripples){
      if(p.age>=1.35 || p.strength<.01)continue;
      const t=p.age/1.35;
      previous=-1;
      for(let j=0;j<=32;j++){
        const a=tau*j/32,nx=Math.sin(a),nz=Math.cos(a);
        const r=.18+t*(.58+p.strength)+.015*Math.sin(5*a+now*4);
        crest(p.x+nx*r,p.z+nz*r,nx,nz,.042+.045*t,p.strength*(1-t)**2);
      }
      p.age+=dt;
    }
    for(const p of drops){
      if(p.age>.64)continue;
      const t=p.age,px=p.x+p.vx*t,pz=p.z+p.vz*t,h=t*(p.up-4.9*t);
      if(!isWater(px,pz)){p.age=2;continue;}
      const y=water+.012+Math.max(h,0),i=vertices;
      // Ballistic drops collapse into drifting foam upon hitting the water.
      const landed=h<0,r=p.radius*(landed?1.25:.86),opacity=(landed?.62:.89)*(1-t/.64);
      point(px,y+(landed?0:r*.38),pz,ice,opacity);
      // A translucent edge on each spray droplet avoids flat square flecks.
      for(let k=0;k<6;k++){
        const a=tau*k/6;
        point(px+r*Math.cos(a),landed?y:y+1.27*r*Math.sin(a),pz+r*Math.sin(a),sky,0);
        const dst=geometry.index.array;
        dst[indices++]=i;dst[indices++]=i+1+k;dst[indices++]=i+1+(k+1)%6;
      }
      p.age+=dt;
    }
    if(!indices)return;
    geometry.setDrawRange(0,indices);
    positions.needsUpdate=colours.needsUpdate=geometry.index.needsUpdate=true;
    mesh.visible=true;
  };
}
