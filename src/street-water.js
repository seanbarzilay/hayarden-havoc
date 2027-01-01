import { Le as Geometry, se as Attribute, de as Mesh, zn as ShaderMaterial, en as DoubleSide } from "./three.js";

const {sin, cos, abs, min, max, PI} = Math;

// Finish a swim with one shake if the dog pauses on the bank. The shake is
// entirely cosmetic: steering, jumping and attacks take priority at all times.
export function coatShake() {
  let pending=0, phase=0, active=false;
  return (dt, motion) => {
    if (motion.reduced || motion.resetCoat) { pending=0; active=false; return 0; }
    if (motion.swim>.7) { pending=6; active=false; return 0; }
    pending=max(0,pending-dt);
    if (motion.swim>.05 || motion.jump!=null || motion.bite>0 || motion.evade ||
        motion.flinch || motion.speed>1.3 || motion.pet>0) {
      active=false;
      return 0;
    }
    if (pending && !active) { active=true; pending=phase=0; }
    if (!active) return 0;
    phase+=dt/.92;
    if (phase>=1) { active=false; return 0; }
    return phase;
  };
}

// All the short-lived wet effects share one depth-tested draw. Floor quads
// use the actual street elevation. Droplets and fine mist face the lens.
function wetBatch(capacity) {
  const geometry=new Geometry();
  const position=new Attribute(new Float32Array(capacity*12),3);
  const corner=new Attribute(new Float32Array(capacity*8),2);
  const style=new Attribute(new Float32Array(capacity*16),4);
  const indices=[];
  for(let i=0;i<capacity;i++) {
    const k=i*4;
    corner.array.set([-1,-1,1,-1,1,1,-1,1],i*8);
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  geometry.setAttribute("position",position);
  geometry.setAttribute("uv",corner);
  geometry.setAttribute("style",style);
  geometry.setIndex(indices);
  const material=new ShaderMaterial({
    transparent:true,depthWrite:false,side:DoubleSide,
    uniforms:{tint:{value:1}},
    vertexShader:`
      attribute vec4 style;
      varying vec2 p;
      varying vec2 kind;
      void main() {
        p=uv;
        kind=style.xy;
        vec4 v=modelViewMatrix*vec4(position,1.);
        if(kind.x>1.5) v.xy+=uv*style.zw;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec2 p, kind;
      uniform float tint;
      void main() {
        float alpha=kind.y;
        vec3 color=vec3(.008,.014,.021);
        if(kind.x<.5) {
          // Pads and four distinct, slightly splayed toes. Antialias the
          // outline to keep oblique prints quiet on a low-resolution phone.
          vec2 q=vec2(abs(p.x),p.y);
          float pad=length((q-vec2(.165,-.29)) * vec2(1.,1.22))-.328;
          float toe=length((q-vec2(.17,.452))*vec2(1.,.71))-.143;
          float outer=length((q-vec2(.464,.231))*vec2(1.,.79))-.126;
          float d=min(min(pad,toe),outer);
          float edge=clamp(fwidth(d),.025,.17);
          alpha*=1.-smoothstep(-edge,edge,d);
          color+=vec3(.086,.111,.146)*smoothstep(-.08,0.,d)*tint;
        } else if(kind.x<1.5) {
          float groove=abs(fract(p.x*2.35)-.5);
          alpha*=(1.-smoothstep(.68,1.,abs(p.x)))*(.74+.26*smoothstep(.02,.21,groove));
        } else {
          float r2=dot(p,p);
          float droplet=1.-smoothstep(.18,1.,r2);
          if(kind.x<2.5) {
            color=vec3(.66,.85,1.)*tint;
            alpha*=droplet;
          } else {
            color=vec3(.39,.46,.51)*tint;
            alpha*=pow(max(0.,1.-r2),3.);
          }
        }
        gl_FragColor=vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const mesh=new Mesh(geometry,material);
  mesh.name="Wet paw prints and tire spray";
  mesh.visible=mesh.frustumCulled=false;
  let n=0;
  function quad(type,x,y,z,w,h,dx,dz,opacity) {
    for(let k=0;k<4;k++){
      const a=type>=2?0:(k===1||k===2?w:-w),b=type>=2?0:(k>=2?h:-h);
      position.setXYZ(n,x+a*dz+b*dx,y,z-a*dx+b*dz);
      style.setXYZW(n++,type,opacity,w,h);
    }
  }
  function flush(night) {
    material.uniforms.tint.value=night?.27:1;
    mesh.visible=n>0;
    geometry.setDrawRange(0,n/4*6);
    if(n) position.needsUpdate=style.needsUpdate=true;
    n=0;
  }
  return {mesh,quad,flush};
}

export function createStreetWater(scene,dog,legs,vehicles,ground,random,compact,onShake) {
  const marks=Array.from({length:compact?140:240},()=>({life:0}));
  const spray=Array.from({length:compact?172:336},()=>({life:0}));
  const {mesh,quad,flush}=wetBatch(marks.length+spray.length);
  scene.add(mesh);
  const tires=vehicles.map(car=>({car,tracking:false}));
  const feet=legs.map(({paw,hind})=>({paw,hind,down:true}));
  const printSlots=48;
  let print=0,mark=0,drop=0,remaining=0,lastX,lastZ,wasShaking=false;
  function stamp(type,x,y,z,w,h,dx,dz,opacity,duration) {
    // A busy intersection must not erase the dog's entire trail.
    const p=type===0 ? marks[print++%printSlots] : marks[printSlots+mark++%(marks.length-printSlots)];
    p.type=type;p.x=x;p.y=y;p.z=z;p.w=w;p.h=h;p.dx=dx;p.dz=dz;
    p.opacity=opacity;p.life=p.total=duration;
  }
  function bead(x,y,z,vx,vy,vz,size,mist=false) {
    const p=spray[drop++%spray.length];
    p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.size=size;p.mist=mist;
    p.life=p.total=mist?.39:.23+.21*random();
  }
  function clear() {
    for(const pool of [marks,spray])for(const p of pool)p.life=0;
    for(const t of tires)t.tracking=false;
    for(const f of feet)f.down=true;
    remaining=0;
    wasShaking=false;
    flush(false);
  }
  return function tick(dt,motion,raining,playing) {
    const {x,y,z}=dog.position;
    const jumped=(x-lastX)**2+(z-lastZ)**2>9;
    lastX=x;lastZ=z;
    if(jumped||!playing||motion.reduced) {
      if(remaining)clear();
      if(!playing||motion.reduced)return;
    }
    const wet=motion.moisture||0;
    if (!raining && wet<.09 && !remaining) return;
    remaining=raining||wet>=.09 ? 6 : max(0,remaining-dt);
    const yaw=dog.rotation.y,s=sin(yaw),c=cos(yaw),scale=dog.scale.x;
    for (const foot of feet) {
      const paw=foot.paw;
      const down=paw.userData.planted;
      if(down && !foot.down && !jumped && (raining||wet>.09) && motion.speed>.3) {
        const px=x+scale*(paw.position.x*c+paw.position.z*s);
        const pz=z+scale*(paw.position.z*c-paw.position.x*s);
        const py=ground(px,pz);
        if(abs(py-y)<.08){
          const angle=yaw+paw.rotation.y;
          const size=foot.hind?.061:.069;
          stamp(0,px,py+.008,pz,size,size*1.18,sin(angle),cos(angle),
            min(.74,.12+.77*wet),raining?1.6:5);
          const speed=min(1,motion.speed/6);
          for(let j=0;j<2+speed*5;j++){
            const a=random()*2*PI,r=.27+.78*random();
            bead(px,py+.015,pz,r*sin(a)-s*speed,.5+random()*(.55+speed),r*cos(a)-c*speed,.004+random()*.007);
          }
        }
      }
      foot.down=down;
    }
    if(motion.shake && !wasShaking) onShake?.();
    wasShaking=!!motion.shake;
    if(wasShaking) {
      const phase=motion.shake*PI,force=sin(phase);
      const count=dt*force*(compact?120:230);
      for(let j=0;j<count;j++){
        const length=random()*.63-.29,side=sin(phase*9+length*4)>0?1:-1;
        const across=side*(.8+random()*2.7)*force,along=random()-.5;
        bead(x+s*length,y+.31+random()*.17,z+c*length,
          across*c+along*s,random()*1.9,along*c-across*s,.004+random()*.008);
      }
    }
    for(const track of tires) {
      const {pose:p,speed,halfWidth,halfLength,scooter,wrecked,object,coverage}=track.car;
      if(!raining || speed<1 || wrecked || !object.visible || coverage?.value<.8 ||
          (x-p.x)**2+(z-p.z)**2>(compact?16:25)**2) {
        track.tracking=false;
        continue;
      }
      const ax=p.x-.65*halfLength*p.dx,az=p.z-.65*halfLength*p.dz;
      const dx=ax-track.x,dz=az-track.z,len=Math.hypot(dx,dz);
      if(track.tracking && len<.26)continue;
      if(track.tracking && len<1.1){
        const power=min(1,speed/10);
        for(let i=scooter?0:-1;i<=1;i+=2) {
          const off=i*halfWidth*.81,px=ax+off*p.dz,pz=az-off*p.dx;
          const py=ground(px,pz);
          stamp(1,px-dx*.5,py+.009,pz-dz*.5,scooter?.073:.116,len*.51,dx/len,dz/len,.25*power,.98);
          if(speed<2.5)continue;
          for(let j=0;j<5;j++){
            const spread=i*(.21+random()*1.41)*power;
            const back=power*(.56+random()*2.2);
            bead(px,py+.06,pz,spread*p.dz-back*p.dx,.4+random()*1.5*power,
              -spread*p.dx-back*p.dz,j===0?.14:.006+.012*random(),j===0);
          }
        }
      }
      track.x=ax;track.z=az;track.tracking=true;
    }
    for(const p of marks)if(p.life>0 && (p.life-=dt)>0){
      quad(p.type,p.x,p.y,p.z,p.w,p.h,p.dx,p.dz,p.opacity*min(1,1.6*p.life/p.total));
    }
    for(const p of spray)if(p.life>0 && (p.life-=dt)>0){
      const t=p.total-p.life,k=p.life/p.total;
      const rise=t*(p.vy-(p.mist?.83:4.9)*t);
      if(rise<-.03)continue;
      const w=p.size*(p.mist?1+3*t:1);
      quad(p.mist?3:2,p.x+p.vx*t,p.y+rise,p.z+p.vz*t,w,w*(p.mist?.59:1.23),0,0,k*(p.mist?.23:.82));
    }
    flush(scene.userData.night);
  };
}
