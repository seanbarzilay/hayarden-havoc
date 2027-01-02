import {Ci as DataTexture, yi as RGFormat, Oe as LinearFilter, Ar as Standard,
  en as DoubleSide, P as Vector, Be as Pose, Zt as Color, lr as Instances} from "./three.js";
import {treeAtlas, plantModel, broadLeaf, gumLeaf, shadeCanopy} from "./district-trees.js";
import {rain} from "./rain.js";

// Distances to the wall and the outer edge of the pavement, in metres.
// The field follows mapped outlines, so a narrow alley keeps its paving
// while a wide setback can sustain a garden. Only the surface needs it.
// The game continues to use the exact footprints for movement and hits.
const pitch=1.6, range=14;
export function courtyardField({tiles,roads,blocks}) {
  const x0=Math.min(...tiles.map(t=>t[0])),z0=Math.min(...tiles.map(t=>t[1]));
  const width=Math.ceil((Math.max(...tiles.map(t=>t[2]))-x0)/pitch);
  const height=Math.ceil((Math.max(...tiles.map(t=>t[3]))-z0)/pitch);
  const data=new Uint8Array(width*height*2).fill(255);
  function line([x,z],[u,v],radius,channel) {
    const dx=u-x,dz=v-z,inv=1/(dx*dx+dz*dz||1);
    const r=radius+range;
    const first=Math.max(0,Math.floor((Math.min(x,u)-r-x0)/pitch));
    const last=Math.min(width-1,Math.floor((Math.max(x,u)+r-x0)/pitch));
    const top=Math.max(0,Math.floor((Math.min(z,v)-r-z0)/pitch));
    const bottom=Math.min(height-1,Math.floor((Math.max(z,v)+r-z0)/pitch));
    for(let j=top;j<=bottom;j++) {
      const b=z0+(j+.5)*pitch-z;
      for(let i=first;i<=last;i++) {
        const a=x0+(i+.5)*pitch-x;
        const t=Math.max(0,Math.min(1,(a*dx+b*dz)*inv));
        const d2=(a-t*dx)**2+(b-t*dz)**2;
        if(d2>=r*r)continue;
        const key=2*(j*width+i)+channel;
        const value=(Math.sqrt(d2)-radius)*(255/range);
        if(value<data[key])data[key]=Math.max(0,value);
      }
    }
  }
  for(const {points} of blocks)
    for(let j=0;j<points.length;j++)line(points[j],points[(j+1)%points.length],0,0);
  for(const {points,kind,width} of roads) {
    const foot=["path","footway","steps","cycleway"].includes(kind);
    const radius=width*.5+(foot?0:width>=7.5?2.3:1.75);
    for(let j=1;j<points.length;j++)line(points[j-1],points[j],radius,1);
  }
  const texture=new DataTexture(data,width,height,RGFormat);
  texture.magFilter=texture.minFilter=LinearFilter;
  texture.needsUpdate=true;
  return {texture,projection:[x0,z0,1/(width*pitch),1/(height*pitch)],
    distance(x,z,channel) {
      const i=Math.floor((x-x0)/pitch),j=Math.floor((z-z0)/pitch);
      if(i<0||j<0||i>=width||j>=height)return 0;
      return data[2*(j*width+i)+channel]*(range/255);
    }};
}

export function courtyardSurface(field,yard,grass,noise) {
  const material=new Standard({map:yard.map,normalMap:grass.normalMap,roughness:.95});
  material.customProgramCacheKey=()=>"courtyard";
  material.onBeforeCompile=shader=>{
    shader.uniforms.courtField={value:field.texture};
    shader.uniforms.courtUV={value:field.projection};
    shader.uniforms.growth={value:grass.map};
    shader.uniforms.stones={value:noise};
    shader.uniforms.wetYard=rain;
    shader.fragmentShader=`
      uniform sampler2D courtField, growth, stones;
      uniform vec4 courtUV;
      uniform bool wetYard;
    `+shader.fragmentShader.replace("#include <map_fragment>",`
      vec2 p=vMapUv*vec2(3.7,-3.7);
      vec2 dist=texture2D(courtField,(p-courtUV.xy)*courtUV.zw).rg*${range}.;
      vec4 macro=texture2D(stones,(p*.116+.5)/256.)-.5;
      vec4 meso=texture2D(stones,(p*1.28+macro.rg)/256.)-.5;
      float grain=texture2D(stones,p*.23).r-.5;
      vec2 tu=vMapUv*1.54+macro.gr*.75;
      vec3 old=texture2D(map,vMapUv*.71+macro.rg*.6).rgb;
      vec3 bed=texture2D(growth,tu).rgb;
      float blade=dot(bed,vec3(.28,.65,.07));
      float clearance=min(dist.x*.91,dist.y);
      float encroach=smoothstep(.74,3.3,clearance+macro.g*2.+meso.b*.94+grain*.42);
      float watering=smoothstep(-.47,.42,macro.b+meso.g*.58+(blade-.25)*.8);
      vec3 leaf=blade*mix(vec3(.96,.73,.28),vec3(.28,.61,.155),watering);
      vec3 earth=old*vec3(.88,.75,.58)*(.94+meso.r*.33+macro.r*.5);
      float density=clamp(.66+macro.a*.7+meso.r*.33+grain*.45,0.,1.);
      vec3 soil=mix(earth,leaf,density);
      // Larger poured concrete aprons immediately behind storefronts.
      vec2 joints=abs(fract(p*vec2(.56,.41)+.5)-.5);
      vec2 aa=max(fwidth(p)*.24,vec2(.002));
      float joint=min(smoothstep(.004-aa.x,.004+aa.x,joints.x),
                      smoothstep(.003-aa.y,.003+aa.y,joints.y));
      vec3 apron=mix(old,vec3(old.g),.52)*(.93+.36*macro.a+.16*meso.b);
      apron*=1.-.27*(1.-joint)*(1.-smoothstep(.016,.12,aa.x+aa.y));
      diffuseColor.rgb=mix(apron,soil,encroach)*(.97+.23*grain);
      diffuseColor.rgb*=1.-.4*exp(-.82*dist.x)-.22*exp(-1.45*dist.y);
      if(wetYard)diffuseColor.rgb*=vec3(.61,.68,.73);
    `).replace("#include <normal_fragment_maps>",`
      vec3 detail=texture2D(normalMap,tu).xyz*2.-1.;
      detail.xy*=.13+.39*encroach;
      normal=normalize(tbn*detail);
    `);
  };
  return material;
}

function plantingSeed(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

// Keep full trunks in the inaccessible land behind the playable verge.
// Close to the pavement only low, soft ground cover is added. Both stay
// outside entrance paths, jump destinations and encounter boundaries.
export function gardenTrees(map,field) {
  const result=[],random=plantingSeed(31122);
  for(const [x0,z0,x1,z1] of map.tiles) {
    for(let z=z0+12;z<z1-12;z+=16)for(let x=x0+12;x<x1-12;x+=16) {
      if(random()<.49)continue;
      const a=x+random()*13-6.5,b=z+random()*13-6.5;
      if(field.distance(a,b,1)<9 || field.distance(a,b,0)<3.4 ||
         map.height(a,b) || map.built(a,b,3) || map.obstacle(a,b,3) ||
         map.courts.some(c=>(a-c.x)**2+(b-c.z)**2<(c.r+8)**2))continue;
      result.push([a,b,Math.floor(random()*0x7fffffff)]);
    }
  }
  return result;
}

function shrub() {
  const model=plantModel({height:512,wind:false});
  for(let i=0;i<16;i++) {
    const angle=i*2.399963, outer=i/16, spread=.67*Math.sqrt(outer);
    const height=(1.08-.58*outer)*(.93+.16*Math.sin(3*angle));
    const point=new Vector(-Math.sin(angle)*spread,height*.42,Math.cos(angle)*spread);
    model.spray(point,angle,.85-.16*outer,height*1.15,outer*.69,
      i%3===1?gumLeaf:broadLeaf,i%4?0xbdce9f:0xf7edab,.87+.17*Math.cos(angle),0,true,1);
  }
  return model.finish();
}

// Lazily populate only the surrounding courtyards. By deriving each cell's
// pattern from its address we can discard and reconstruct it in any order.
export function plantedBeds(scene,map,field,compact) {
  const plants=new Standard({map:treeAtlas(),alphaTest:.29,vertexColors:true,side:DoubleSide,roughness:.95});
  plants.onBeforeCompile=shader=>shadeCanopy(shader,false);
  const geometry=shrub(),size=72,cache=new Map(),pose=new Pose(),color=new Color();
  const radius=compact?72:113;
  function populate(i,j) {
    const random=plantingSeed(192312 ^ Math.imul(i,105839) ^ Math.imul(j,563871));
    const beds=[];
    for(let k=0;k<160;k++) {
      const x=(i+random())*size,z=(j+random())*size;
      if(!map.tiles.some(([a,b,c,d])=>x>a+2&&x<c-2&&z>b+2&&z<d-2) ||
          field.distance(x,z,1)<2.7 || field.distance(x,z,0)<2.4 ||
          map.built(x,z,1.8) || map.obstacle(x,z,2.1) ||
          map.courts.some(c=>(x-c.x)**2+(z-c.z)**2<(c.r+7)**2))continue;
      const h=map.height(x,z);
      if(h!==0 && h!==.08)continue;
      const count=1+Math.floor(random()*4),tint=random()<.25?0xd6c86d:random()<.5?0xa5d8aa:0xe9edaf;
      for(let b=0;b<count;b++){
        const a=x+(random()-.5)*2.3,c=z+(random()-.5)*2.3;
        const s=(h===0?.72:.34)*(.71+.75*random());
        beds.push([a,c,s,random()*Math.PI*2,tint]);
      }
    }
    if(!beds.length)return null;
    const mesh=new Instances(geometry,plants,beds.length);
    mesh.name="Courtyard plantings";
    mesh.receiveShadow=mesh.castShadow=true;
    mesh.layers.enable(1);
    beds.forEach(([x,z,s,yaw,tint],k)=>{
      pose.position.set(x,.075,z);
      pose.rotation.y=yaw;
      pose.scale.set(s*1.22,s,s*1.54);
      pose.updateMatrix();
      mesh.setMatrixAt(k,pose.matrix);
      mesh.setColorAt(k,color.setHex(tint).multiplyScalar(.82+.42*random()));
    });
    mesh.computeBoundingSphere();
    scene.add(mesh);
    return mesh;
  }
  let lastX=Infinity,lastZ=Infinity;
  return ({x,z})=>{
    if((lastX-x)**2+(lastZ-z)**2<36)return;
    lastX=x;lastZ=z;
    const keep=new Set();
    for(let i=Math.floor((x-radius)/size);i<=Math.floor((x+radius)/size);i++)
      for(let j=Math.floor((z-radius)/size);j<=Math.floor((z+radius)/size);j++) {
        const key=i*4096+j;
        keep.add(key);
        if(!cache.has(key))cache.set(key,populate(i,j));
      }
    for(const [key,mesh] of cache)if(!keep.has(key)){
      if(mesh) {scene.remove(mesh);mesh.dispose();}
      cache.delete(key);
    }
  };
}
