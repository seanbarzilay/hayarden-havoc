import {Le as Geometry,se as Attribute,Ar as Standard,en as DoubleSide,
  Ci as DataTexture,Oe as LinearFilter,ni as LinearMipmapLinearFilter,
  lr as Instances,Be as Transform,Zt as Color,P as Vector} from "./three.js";

const {PI,cos,sin,hypot}=Math;

// Branching veins rise slightly above the waxy leaf. Use one mipmapped
// relief and colour map for both batches. The petals sample a white corner.
function leafSurface(){
  const size=128,pixels=new Uint8ClampedArray(size*size*4);
  pixels.fill(255);
  let seed=12376;
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5)/size-.5,z=(j+.5)/size-.5;
    const r=hypot(x,z)*2.4;
    if(r>1.2)continue;
    const a=Math.atan2(x,z),p=4*(j*size+i);
    const fan=a*7/PI+.085*sin(5*a+3*r)+.034*sin(8*a-6*r);
    const side=Math.abs(fan-Math.round(fan));
    const rib=Math.max(0,1-side*(19+21*r));
    const branch=r*7.8-side*1.32+.16*sin(14*a+r*6);
    const vein=Math.max(0,1-Math.abs(branch-Math.round(branch))*9);
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const speck=(seed>>>24)/255;
    const mottled=sin(38*x+sin(z*29))*sin(31*z-2*x)+.6*sin(17*x+38*z);
    const pigment=16*mottled+27*speck+(speck<.023?-66:0);
    pixels[p]=147+pigment+99*rib+35*vein;
    pixels[p+1]=171+pigment+61*rib+19*vein;
    pixels[p+2]=158+pigment+37*rib+12*vein;
  }
  const map=new DataTexture(new Uint8Array(pixels.buffer),size,size);
  map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  return map;
}

// A shallow dish, split at the petiole. Radial folds catch the light.
function lily(open){
  const pos=[],rgb=[],index=[],uv=[],tint=new Color();
  let leaf=true;
  function vertex(x,y,z,color,brightness=1) {
    pos.push(x,y,z);
    if(leaf)uv.push(.5+2.35*x,.5+2.35*z);
    else uv.push(0,0);
    tint.setHex(color).multiplyScalar(brightness);
    rgb.push(tint.r,tint.g,tint.b);
    return pos.length/3-1;
  }
  const center=vertex(0,0,0,0x547539);
  for(let i=0;i<=28;i++){
    const a=.17+(PI*2-.34)*i/28;
    const r=.177+.009*sin(a*5)-.014*cos(a);
    const x=sin(a)*r,z=cos(a)*r;
    const k=vertex(x*.6,.004,z*.6,0x639144,i%2?1:1.1);
    vertex(x,.012+.007*sin(a*3),z,0x92a74c);
    if(i)index.push(center,k,k-2,k-2,k,k+1,k-2,k+1,k-1);
  }
  if(open){
    leaf=false;
    for(let j=0;j<21;j++){
      const a=j*2.4,s=sin(a),c=cos(a),length=.105-j*.0036,h=.045+j*.0023;
      const color=j<11?0xed97a5:0xffede4;
      const b=vertex(0,.012,0,0xe88870);
      for(const side of [-1,1])vertex(length*.5*s+side*.019*c,h*.42,length*.5*c-side*.019*s,color);
      vertex(length*s,h,length*c,0xfff3df);
      vertex(length*.6*s,h*.29,length*.6*c,color,1.3);
      index.push(b,b+1,b+4,b+4,b+1,b+3,b,b+4,b+2,b+4,b+3,b+2);
    }
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      const k=vertex(.018*sin(a),.065,.018*cos(a),0xf1a119);
      vertex(.018*sin(a+.53),.065,.018*cos(a+.53),0xf1a119);
      vertex(0,.095,0,0xffdd46);
      index.push(k,k+1,k+2);
    }
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(pos,3));
  g.setAttribute("color",new Attribute(rgb,3));
  g.setAttribute("uv",new Attribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();
  return g;
}

// Follow the actual shoreline on both banks. Reject docks, bridges and
// the buoy arena. No collision geometry, so the dog can always climb out.
export function lilyBeds(rings,water,arena,random){
  const beds=[[],[]];
  for(const ring of rings){
    for(let j=1;j<ring.length;j++){
      const [x,z]=ring[j-1],[u,v]=ring[j],length=hypot(u-x,v-z);
      if(!length)continue;
      const dx=(u-x)/length,dz=(v-z)/length;
      for(let along=random()*8;along<length;along+=7+random()*11){
        const a=x+dx*along,b=z+dz*along;
        const side=water(a-dz*1.3,b+dx*1.3)?1:-1;
        const count=6+Math.floor(random()*8);
        for(let k=0;k<count;k++){
          const depth=side*(1.55+.24*Math.sqrt(k)*sin(k*2.4));
          const spread=.48*Math.sqrt(k)*cos(k*2.4);
          const px=a-dz*depth+dx*spread,pz=b+dx*depth+dz*spread;
          if(hypot(px-arena.x,pz-arena.z)<arena.r+2||!water(px,pz))continue;
          beds[k===0||k===5?1:0].push([px,pz,random()*2*PI,.62+.65*random()]);
        }
      }
    }
  }
  return beds;
}

export function plantLilies(park,beds,damage,time) {
  const pose=new Transform(),tint=new Color(),swimmer={value:new Vector()};
  const map=leafSurface();
  const material=new Standard({vertexColors:true,roughness:.39,side:DoubleSide,
    map,bumpMap:map,bumpScale:.0018});
  material.addEventListener("dispose",()=>map.dispose());
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{lakeClock:time,swimmer});
    shader.vertexShader="uniform float lakeClock; uniform vec3 swimmer;\n"+shader.vertexShader
      .replace("#include <project_vertex>",`
        vec2 base=instanceMatrix[3].xz;
        float wave=sin(2.73*lakeClock+dot(base,vec2(1.7,2.3)));
        vec2 away=base-swimmer.xz;
        float dist=length(away);
        vec2 displacement=away/max(.055,dist)*(.64-min(.64,dist))*swimmer.y;
        // Transform the displacement into each leaf's rotated local frame.
        mat3 axes=mat3(instanceMatrix);
        vec3 shift=vec3(displacement.x,.004*wave,displacement.y);
        transformed+=(shift*axes)/max(.01,dot(axes[0],axes[0]));
        transformed.y+=.036*wave*transformed.x;
        #include <project_vertex>`);
  };
  const patches=[];
  for(const [open,items] of beds.entries()){
    if(!items.length)continue;
    const mesh=new Instances(lily(!!open),material,items.length);
    mesh.name=open?"Lake blossoms":"Lily pads";
    items.forEach(([x,z,a,s],j)=>{
      pose.position.set(x,.051+.004*sin(a),z);
      pose.scale.setScalar(s);pose.rotation.y=a;pose.updateMatrix();
      mesh.setMatrixAt(j,pose.matrix);
      const light=.78+.18*sin(13*a);
      mesh.setColorAt(j,tint.setRGB(light*(1+.14*cos(5*a)),light,light*(1+.11*sin(3*a))));
      damage.instance(damage.item("shrub",x,z,.16),mesh,j);
    });
    mesh.receiveShadow=true;
    park.add(mesh);patches.push(mesh);
  }
  return (dog,reduced)=>{
    swimmer.value.set(dog.x,reduced||dog.y>.11?0:1,dog.z);
    for(const mesh of patches)mesh.visible=dog.z>830&&dog.z<1310&&dog.x< -100&&dog.x> -580;
  };
}
