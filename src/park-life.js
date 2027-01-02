import {Le as Geometry, se as Attribute, de as Mesh, On as Basic, en as DoubleSide,
  zn as Shader, ti as Plane, lr as Instances, Be as Transform} from "./three.js";

const {sin,cos,max,min,hypot}=Math;

// Hunting runs over open water. The inside wing drops as each bird turns.
// The upper arm leads the long, swept-back tips out of each downstroke.
const pools=[[-376,1169,16,12],[-434,1050,19,13],[-262,1005,28,19],[-386,961,17,11]];
export function lakeSwifts(scene,compact) {
  const size=compact?6:10, triangles=[], stride=15;
  for(let i=0;i<size*pools.length;i++){
    const k=i*stride;
    for(const start of [1,8]){
      for(let j=0;j<7;j++)triangles.push(k,k+start+j,k+start+(j+1)%7);
    }
  }
  const g=new Geometry(),pos=new Attribute(new Float32Array(stride*3*size*pools.length),3);
  g.setAttribute("position",pos);
  g.setIndex(triangles);
  const flock=new Mesh(g,new Basic({color:0x292731,side:DoubleSide}));
  flock.name="Lake swifts";
  flock.frustumCulled=flock.visible=false;
  scene.add(flock);
  return (time,eye,active)=>{
    flock.visible=false;
    if(!active||scene.userData.night)return;
    let n=0;
    for(const [cx,cz,rx,rz] of pools){
      const dist=hypot(cx-eye.x,cz-eye.z);
      if(dist>=90)continue;
      const scale=min(1,(90-dist)/20);
      for(let i=0;i<size;i++){
        const seed=i*43.7+cx;
        const a=time*(9.3+.48*sin(seed))/rx+seed*.01+.07*sin(time*.85+seed);
        const x=cx+(rx+2.8*sin(seed))*cos(a),z=cz+(rz+2.4*cos(seed))*sin(a);
        const dive=sin(time*1.18+seed);
        const y=1.15+i*.43+2.8*(1+sin(a*2+seed))+.46*dive;
        const dx=-rx*sin(a),dz=rz*cos(a),speed=hypot(dx,dz);
        const fx=dx/speed,fz=dz/speed;
        const roll=-.45-.32*cos(2*a)+.21*dive;
        const beat=time*(34+cos(seed)*3)+seed;
        const effort=min(1,max(0,cos(a*2+seed)*2+.55));
        const arm=.13+.62*effort*sin(beat);
        const tip=-.19+.8*effort*sin(beat-.72);
        const point=(side,lift,forward)=>pos.setXYZ(n++,
          x+scale*(side*fz+forward*fx),y+scale*(lift+forward*.48*cos(2*a+seed)),
          z+scale*(forward*fz-side*fx));
        point(0,0,0);
        for(const s of [-1,1]){
          const u=arm+roll*s,v=tip+roll*s;
          point(0,0,.09);
          point(.026*s,.005,.045);
          point(.114*s*cos(u),.114*sin(u),.063);
          point(s*(.114*cos(u)+.126*cos(v)),.114*sin(u)+.126*sin(v),-.07);
          point(.092*s*cos(u),.092*sin(u),-.012);
          point(.03*s,0,-.033);
          point(.041*s,.006,-.128);
        }
      }
    }
    g.setDrawRange(0,n/stride*42);
    if(n){
      flock.visible=true;
      pos.needsUpdate=true;
    }
  };
}

// Anchor the lights in taller grass. Animate in the vertex shader so moving
// between tiles doesn't reset an insect's flight path or pulse.
export function fireflies(scene,wind,dog,range,compact){
  const material=new Shader({
    transparent:true,depthWrite:false,
    uniforms:{time:wind,paws:{value:dog},range:{value:range},brightness:{value:1}},
    vertexShader:`
      uniform float time,range,brightness;
      uniform vec3 paws;
      varying vec2 p;
      varying float glow;
      void main(){
        p=position.xy;
        vec3 root=instanceMatrix[3].xyz;
        float phase=dot(root.xz,vec2(25.6,13.8));
        float t=time*(1.+.25*cos(phase))+phase;
        vec3 drift=vec3(.43*cos(t),.49+.23*sin(1.32*t),.37*sin(t*1.6));
        float scatter=1.-smoothstep(.22,1.25,distance(root,paws));
        drift.y+=.65*scatter;
        vec4 v=viewMatrix*vec4(root+drift,1.);
        float pulse=smoothstep(-.14,.97,sin(t*2.33));
        glow=brightness*(.08+.92*pulse)*(1.-smoothstep(range*.66,range,length(root.xz-cameraPosition.xz)))*smoothstep(.35,1.8,-v.z);
        v.xy+=p*(.092-.009*v.z);
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec2 p;
      varying float glow;
      void main(){
        float r=length(p);
        float core=1.-smoothstep(.027,.113,r);
        float halo=exp(-4.8*r)*(1.-smoothstep(.6,1.,r));
        gl_FragColor=vec4(vec3(.9,1.,.19)+core*vec3(.8,.8,.49),glow*(.46*halo+.85*core));
      }`
  });
  const cap=compact?52:104,lights=new Instances(new Plane(2,2),material,cap);
  lights.name="Meadow fireflies";
  lights.frustumCulled=lights.visible=false;
  scene.add(lights);
  const pose=new Transform();
  let dirty=true;
  return (tiles,changed,active)=>{
    dirty ||= changed;
    lights.visible=false;
    if(!active||!(scene.userData.night||scene.userData.sunset))return;
    if(dirty){
      let n=0;
      for(const tile of tiles){
        if(!tile?.visible||n===cap)continue;
        const a=tile.instanceMatrix.array;
        for(let i=0;i<tile.bands[0]&&n<cap;i++){
          if(tile.instanceColor.array[3*i+1]>.025||a[i*16+5]<.96)continue;
          pose.position.fromArray(a,i*16+12);
          pose.updateMatrix();
          lights.setMatrixAt(n++,pose.matrix);
        }
      }
      lights.count=n;
      if(n)lights.instanceMatrix.needsUpdate=true;
      dirty=false;
    }
    material.uniforms.brightness.value=scene.userData.night?1:.73;
    lights.visible=lights.count>0;
  };
}
