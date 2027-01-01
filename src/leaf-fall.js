import { Le as Geometry, se as Attribute, Ar as Standard, lr as Instances,
  Be as Transform, Zt as Color, en as DoubleSide } from "./three.js";

const {sin,cos,hypot,max,min,PI,floor}=Math;

// The folded midrib catches light as a leaf rolls over in a gust.
function leaf() {
  const g=new Geometry(),points=[],indices=[],colors=[];
  for(let row=0;row<=6;row++){
    const t=row/6;
    for(let edge=-1;edge<=1;edge++){
      const lobe=sin(PI*t);
      points.push(.032*edge*lobe+.008*t*t,.009*edge**2*lobe+.025*(t-.5)**2,.15*(t-.5));
      const k=row*3+edge+1, shade=edge===0?1:.71+t*.17;
      colors.push(shade,shade,shade);
      if(row && edge>-1)indices.push(k-4,k-1,k,k-4,k,k-3);
    }
  }
  g.setAttribute("position",new Attribute(points,3));
  g.setAttribute("color",new Attribute(colors,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Only nearby crowns contribute to the moving litter. Generate each tree's
// resting leaves from its coordinates, so visiting it again gives the same
// drift regardless of the order in which the street was streamed.
export function createLeafFall(scene,crowns,ground,water,seededRandom,compact) {
  const grid=new Map(),side=12,capacity=compact?132:260;
  const key=(x,z)=>x*4096+z;
  for(const tree of crowns){
    const {x,y,z}=tree.center;
    if(y<2)continue;
    const id=key(floor(x/side),floor(z/side));
    if(!grid.has(id))grid.set(id,[]);
    grid.get(id).push(tree);
  }
  const batch=new Instances(leaf(),new Standard({vertexColors:true,side:DoubleSide,roughness:.86}),capacity);
  batch.name="Windblown leaves";
  batch.receiveShadow=true;
  batch.frustumCulled=batch.visible=false;
  scene.add(batch);
  const pose=new Transform(),palette=[0x986636,0xc3944c,0x7a8134,0xdab964,0x995d27,0x838534].map(c=>new Color(c));
  const drifts=new Map();
  function seed(tree) {
    const {x,y,z}=tree.center;
    const rand=seededRandom(1+Math.round(x*13958+z*241));
    const leaves=[];
    for(let i=0;i<(compact?7:11);i++){
      const a=rand()*PI*2,r=.5+rand()*2.9;
      const u=x+r*cos(a),v=z+r*sin(a);
      if(water(u,v))continue;
      leaves.push({x:u,z:v,y:ground(u,v)+.008,angle:rand()*6.28,
        size:.59+.51*rand(),tint:palette[floor(rand()*palette.length)],
        vx:0,vy:0,vz:0,spin:0,bank:0,rest:true});
    }
    drifts.set(tree,{rand,leaves,delay:rand()*5,seen:0});
  }
  let frame=0,time=0;
  function tick(dt,dog,speed,wave,rain,reduced,airborne) {
    batch.visible=false;
    if(reduced)return;
    frame++;time+=dt;
    const cx=floor(dog.x/side),cz=floor(dog.z/side);
    for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){
      const cell=grid.get(key(i,j));
      if(!cell)continue;
      for(const tree of cell){
        const {x,z}=tree.center;
        if(tree.razed||hypot(x-dog.x,z-dog.z)>12)continue;
        if(!drifts.has(tree))seed(tree);
        drifts.get(tree).seen=frame;
      }
    }
    const gust=.63+.25*sin(.93*time)+.16*sin(time*2.4);
    let n=0;
    for(const [tree,drift] of drifts){
      if(drift.seen!==frame){drifts.delete(tree);continue;}
      const {rand,leaves}=drift;
      drift.delay-=dt;
      if(drift.delay<=0 && leaves.length) {
        drift.delay=3+rand()*7;
        const p=leaves[floor(rand()*leaves.length)];
        if(p.rest){
          p.x=tree.center.x+(rand()-.5)*2.3;p.z=tree.center.z+(rand()-.5)*2.3;
          p.y=tree.center.y-.42;p.rest=false;
          p.vx=gust;p.vy=-.3;p.vz=rand()-.5;
        }
      }
      for(const p of leaves) {
        if(n===capacity)break;
        const dx=p.x-dog.x,dz=p.z-dog.z;
        const dist=hypot(dx,dz);
        if(p.rest){
          const bark=wave && wave!==p.wave && hypot(p.x-wave.x,p.z-wave.z)<wave.radius;
          if(bark || (!airborne && speed>2 && dist<.43 && Math.abs(p.y-dog.y)<.2)){
            const u=bark?p.x-wave.x:dx,v=bark?p.z-wave.z:dz;
            const force=(bark?4.9:1.1+speed*.21)*(rain?.44:1);
            const impulse=force/max(.08,hypot(u,v));
            p.vx=u*impulse;p.vz=v*impulse;p.vy=force*(.43+.4*rand());
            p.rest=false;p.wave=wave;
          }
        }
        if(!p.rest){
          const wobble=sin(7*time+p.angle);
          p.vx+=(gust+.53*wobble-p.vx)*dt*1.65;
          p.vz+=(.33*gust+.41*cos(5*time+p.angle)-p.vz)*dt*1.65;
          p.vy=max(rain?-2.4:-1.16-.27*wobble,p.vy-dt*6.3);
          p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;
          p.angle+=dt*2.6;p.spin+=dt*6.7;p.bank=.76*wobble;
          const floorY=ground(p.x,p.z)+.008;
          if(p.y<=floorY){
            p.rest=true;p.y=floorY;p.spin=p.bank=0;
            if(water(p.x,p.z))p.y=-1;
          }
        }
        const scale=p.size*min(1,max(0,(12-dist)*.6));
        pose.position.set(p.x,p.y,p.z);
        pose.rotation.set(p.bank,p.angle,p.spin,"YXZ");
        pose.scale.setScalar(scale);
        pose.updateMatrix();
        batch.setMatrixAt(n,pose.matrix);
        batch.setColorAt(n++,p.tint);
      }
    }
    batch.visible=n>0;
    batch.count=n;
    if(n)batch.instanceMatrix.needsUpdate=batch.instanceColor.needsUpdate=true;
  }
  return tick;
}
