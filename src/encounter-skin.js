import {
  Qe as Attribute, Zt as Color, os as Repeat, En as LinearData,
  Le as Geometry, se as FloatAttribute, P as Vector, ne as Matrix, Tc as DynamicDraw
} from "./three.js";

// A closed, bowed vane with an off-centre keel. The same sections can follow
// a long primary, a short covert or a striped crest without splitting a draw.
const section=[[1,-.14],[.42,.44],[.067,.65],[0,1],[-.081,.62],[-.61,.28],
  [-1,-.16],[-.18,-.37],[0,-.62],[.24,-.31]];
const vane=[[0,.04],[.14,.61],[.34,.92],[.53,1],[.72,.87],[.78,.81],[.81,.78],
  [.84,.75],[.92,.56],[.975,.27],[1,.012]];
const primary=[[0,.41],[.18,.87],[.19,.88],[.35,1],[.36,1],[.45,1],[.46,1],
  [.66,.98],[.67,.98],[.77,.96],[.78,.94],[.86,.86],[.937,.62],[.982,.32],[1,.018]];
const shortVane=[[0,.13],[.28,.84],[.57,1],[.78,.85],[.93,.5],[1,.03]];
export function flightFeather(part,at,facing,width,depth,tint,shape="vane"){
  const points=[],indices=[],rgb=[],g=new Geometry(),color=new Color();
  const tangent=new Vector(...at(1)).sub(new Vector(...at(0))).normalize();
  const side=new Vector().crossVectors(tangent,new Vector(...facing)).normalize();
  const up=new Vector().crossVectors(side,tangent),p=new Vector();
  const profile=shape==="primary"?primary:shape==="short"?shortVane:vane;
  for(const [t,w] of profile){
    const center=new Vector(...at(t)),start=points.length/3;
    color.set(typeof tint==="function"?tint(t):tint);
    for(let j=0;j<section.length;j++){
      const [x,z]=section[j],split=t===.81&&j===6?.64:1;
      p.copy(center).addScaledVector(side,width*(x*w*split+.105*t*t))
        .addScaledVector(up,depth*(z*w+.39*t*(1-t)));
      points.push(p.x,p.y,p.z);
      const level=(.72+.34*t+.16*z)*(j===3?1.29:1);
      rgb.push(color.r*level,color.g*level,color.b*level);
      if(start){
        const a=start+j,b=start+(j+1)%section.length,n=section.length;
        indices.push(a-n,a,b,a-n,b,b-n);
      }
    }
  }
  const n=section.length,last=points.length/3-n;
  for(let j=1;j<n-1;j++)indices.push(0,j,j+1,last,last+j+1,last+j);
  g.setAttribute("position",new FloatAttribute(points,3));
  g.setAttribute("uv",new Attribute(new Float32Array(points.length/3*2),2));
  g.setIndex(indices);g.computeVertexNormals();
  part(g,0xffffff,0,0,0,1,1,1).setAttribute("color",new FloatAttribute(rgb,3));
  g.dispose();
}

// Use the existing latitude edges as roots. Adding only the tips gets a
// broken, swept silhouette without alpha cards, duplicate shells or overdraw
// from hundreds of separate meshes. The template is shared by all the rigs.
export function brushedOval(oval,random,length){
  const {widthSegments:w,heightSegments:h}=oval.parameters;
  const {position,normal,uv}=oval.attributes;
  const p=Array.from(position.array),n=Array.from(normal.array),tex=Array.from(uv.array);
  const idx=Array.from(oval.index.array);
  const tip=new Vector(),v=new Vector();
  for(let j=1;j<h-1;j++)for(let k=0;k<w;k++){
    const i=j*(w+1)+k,m=.24+.52*random(),sweep=length*(.57+.6*random());
    v.fromBufferAttribute(normal,i).lerp(tip.fromBufferAttribute(normal,i+1),m).normalize();
    const reach=sweep*(.16+.16*random());
    tip.set((random()-.5)*.39,-.82,-.64).projectOnPlane(v).multiplyScalar(sweep);
    tip.addScaledVector(v,1+reach).normalize().multiplyScalar(1+reach);
    idx.push(i+1,i,p.length/3);
    p.push(tip.x,tip.y,tip.z);
    v.lerp(tip,.57).normalize();
    n.push(v.x,v.y,v.z);
    tex.push((k+m)/w,1-j/h);
  }
  oval.setAttribute("position",new FloatAttribute(p,3));
  oval.setAttribute("normal",new FloatAttribute(n,3));
  oval.setAttribute("uv",new FloatAttribute(tex,2));
  oval.setIndex(idx);
  return oval;
}

// Each of these tiles goes through the same offline paint/stream path as the
// dog coat. Store relief in luminance and its slope in chroma. Both survive
// mip filtering, so distant hair and scales settle into a smooth surface.
export function paintEncounterSkin(paint, seeded) {
  const tiles = {};
  for (const kind of ["fur","feather","scale","hide","metal"]) {
    const map = paint(256,256,(ctx,n) => {
      const random=seeded(740251);
      const height=new Float32Array(n*n), output=ctx.createImageData(n,n);
      const index=(x,y)=>(x&255)+((y&255)<<8);
      const {sin,cos,abs,min,max,floor,sqrt,PI}=Math, tau=2*PI;
      const fract=x=>x-floor(x);
      const field=Float32Array.from(height,()=>random()-.5);
      function noise(x,y,w,h=w) {
        const a=floor(x),b=floor(y),u=x-a,v=y-b;
        const l=u*u*(3-2*u),t=v*v*(3-2*v);
        const at=(i,j)=>field[index(i&(w-1),j&(h-1))];
        return (at(a,b)*(1-l)+at(a+1,b)*l)*(1-t)+(at(a,b+1)*(1-l)+at(a+1,b+1)*l)*t;
      }
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const x=i/n,y=j/n;
        const broad=noise(4*x,4*y,4),mid=noise(16*x,16*y,16),grain=field[index(i,j)];
        let h=.25*broad+.17*mid+.10*grain;
        if(kind==="fur"){
          // Flow around locks rather than laying identical parallel strands.
          const u=x+.018*sin(tau*(2*y+x))+.016*broad+.008*mid;
          h+=.39*noise(u*32,y*8,32,8)+.27*noise(u*128,y*16,128,16);
        }else if(kind==="feather"||kind==="scale"){
          const plume=kind==="feather",rows=plume?6:12;
          const v=y*rows+.21*broad+.09*mid,u=x*(plume?8:12)+.24*broad+.10*mid;
          // Two offset courses meet under the bowed lip of each covert.
          let a=0,d=1;
          for(let k=floor(v)-1;k<=floor(v);k++){
            const p=fract(u+.5*k)-.5;
            const depth=v-k-(plume?2.24:1.74)*p*p;
            if(depth>=0){a=abs(p);d=depth;}
          }
          h+=.10-.18*d-.37*max(0,1-d*9)+.17*max(0,1-abs(d-.12)*12);
          if(plume)h+=.18*max(0,1-a*25)+.076*cos(tau*(d*.83+a*.41)*13+2*mid);
          else h+=.15*(.5-a)-.14*max(0,a*13-5);
        }else if(kind==="hide"){
          // Irregular creases between pads of thick skin.
          const u=x*16+.58*broad,v=y*16+.41*mid;
          let nearest=9,next=9;
          for(let a=floor(u)-1;a<=floor(u)+1;a++)for(let b=floor(v)-1;b<=floor(v)+1;b++){
            const dx=a+.5+.86*field[index(a&15,b&15)]-u;
            const dy=b+.5+.86*field[index((a&15)+19,b&15)]-v;
            const q=dx*dx+dy*dy;
            next=min(next,max(nearest,q));nearest=min(nearest,q);
          }
          h+=.056-.25*max(0,1-7*(sqrt(next)-sqrt(nearest)))+.11*grain;
        }else{
          h=.23*broad+.19*mid+.13*grain+.08*noise(x*8,y*128,8,128);
        }
        height[index(i,j)]=h;
      }
      if(kind==="fur"||kind==="metal"){
        // Fine guard hairs or interrupted tool marks in the hammered rims.
        const fur=kind==="fur";
        for(let k=0;k<(fur?6100:270);k++){
          const x=random()*n,y=random()*n,l=4+random()*(fur?23:32);
          const lean=(random()-.5)*(fur?.37:.08)+.17*sin(tau*(2*y+x)/n);
          const tint=(random()-.5)*.58;
          for(let i=0;i<l;i++){
            const drift=lean*i+(fur?.74*sin(PI*i/l):0);
            const a=x+(fur?drift:i),b=y+(fur?i:drift);
            const value=tint*sin(PI*i/l);
            height[index(a,b)]+=value*(1-fract(fur?a:b));
            height[index(a+(fur?1:0),b+(fur?0:1))]+=value*fract(fur?a:b);
          }
        }
      }
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const k=index(i,j),v=128+height[k]*188;
        const dx=height[index(i-1,j)]-height[index(i+1,j)];
        const dy=height[index(i,j+1)]-height[index(i,j-1)];
        output.data.set([v+144*dx,v,v+144*dy,255],4*k);
      }
      ctx.putImageData(output,0,0);
    });
    map.wrapS=map.wrapT=Repeat;
    // UVs use normalized shorts so the finish and UV together fit in the
    // original two floats. Even on the largest boss the tile repeats <16x.
    map.repeat.set(16,16);
    map.colorSpace=LinearData;
    tiles[kind]=map;
  }
  return tiles;
}

const plumage=new Set(["goose","crow","owl","hoopoe","kingfisher","lapwing","stork","peacock","crane",
  "crownedCrane","flamingo","falcon","parakeet","pelican","roller","secretary","toucan","ostrich","cassowary","jay"]);
const scaled=new Set(["cobra","viper","chameleon","agama","monitor","crocodile","slider","turtle","armadillo"]);
const hard=new Set(["scorpion","queen","beetle","mantis","deathstalker","wasp","crab","locust","millipede","spider","dragonfly"]);
const bare=new Set(["hippo","rhino","elephant","ray","catfish","toad","salamander","golem","tapir"]);
// Only long coats need projecting tufts. Keep the flat pigment overlays on
// short coats (notably the zebra's stripes) clear of the underlying surface.
const longCoats=new Set(["mongoose","caracal","badger","polecat","hyena","hare","fennec","panda",
  "lemur","genet","coati","aoudad","baboon","camel","serval","kangaroo","anteater"]);
export const hasPelt=id=>longCoats.has(id);

// Sample the planted parts once in the rest pose. Keep the contact point in
// the joint's local space, including the individual feet of instanced rigs.
// One dynamic quad per foot shares the broad belly shadow's existing draw.
export function footContacts(root,shade,merge,span,limbs){
  const contacts=[],point=new Vector(),frame=new Matrix(),link=new Matrix();
  function project(mesh,instance){
    if(instance>=0)mesh.getMatrixAt(instance,frame);
    else frame.identity();
    for(let n=mesh;n!==root;n=n.parent)
      frame.premultiply(link.compose(n.position,n.quaternion,n.scale));
  }
  function add(mesh){
    if(!mesh.material?.isMeshStandardMaterial||!mesh.visible)return;
    const pos=mesh.geometry.attributes.position;
    const sphere=mesh.geometry.boundingSphere;
    const copies=mesh.isInstancedMesh?mesh.count:1;
    for(let copy=0;copy<copies;copy++){
      const instance=mesh.isInstancedMesh?copy:-1;
      project(mesh,instance);
      const m=frame.elements;
      if(sphere&&point.copy(sphere.center).applyMatrix4(frame).y>
        sphere.radius*Math.hypot(m[1],m[5],m[9])+span*.14)continue;
      const foot=new Vector();
      let count=0,x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        const ground=m[1]*x+m[5]*y+m[9]*z+m[13];
        if(Math.abs(ground)>span*.14)continue;
        point.set(x,y,z);foot.add(point);count++;
        point.applyMatrix4(frame);
        x0=Math.min(x0,point.x);x1=Math.max(x1,point.x);
        z0=Math.min(z0,point.z);z1=Math.max(z1,point.z);
      }
      if(!count||x1-x0>span*1.5||z1-z0>span*1.6)continue;
      const width=Math.max(span*.5,(x1-x0)*1.7),depth=Math.max(span*.61,(z1-z0)*1.7);
      contacts.push({mesh,instance,foot:foot.multiplyScalar(1/count),width,depth});
    }
  }
  if(limbs)limbs.forEach(add);
  else root.traverseVisible(add);
  if(!contacts.length)return ()=>{};
  const plane=shade.geometry;
  const geometry=shade.geometry=merge(Array(contacts.length+1).fill(plane));
  const pos=geometry.attributes.position.setUsage(DynamicDraw);
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius*=2.5;
  return ()=>{
    const c=Math.cos(shade.rotation.y),s=Math.sin(shade.rotation.y);
    for(let i=0;i<contacts.length;i++){
      const {mesh,instance,foot,width,depth}=contacts[i];
      project(mesh,instance);
      point.copy(foot).applyMatrix4(frame);
      const support=Math.max(0,1-Math.max(0,point.y/span-.075)*3.6);
      point.sub(shade.position);
      const x=c*point.x-s*point.z,z=s*point.x+c*point.z;
      for(let j=0;j<4;j++){
        const u=plane.attributes.position.getX(j),v=plane.attributes.position.getZ(j);
        pos.setXYZ(4*(i+1)+j,(x+u*width*support)/shade.scale.x,0,(z+v*depth*support)/shade.scale.z);
      }
    }
    pos.needsUpdate=true;
  };
}

// Match the actual paint swatches baked into mixed batches. A hue threshold
// would turn tawny coats and orange plumage into gold in direct sunlight.
const trimColors=new Set([
  0xf6b442,0xb36324,0xe47e46,0xffc084,0xffc334,0xffbf47,0xffbf39,0xbc6b27,0xfbb842,
  0xffb842,0xffb526,0xf2b750,0xe49a31,0x353d47,0xe29b41,0xffab33,0xc3e7ff,0xffcf6a,
  0xffc351,0xde8127,0xffbe36,0xffc74c,0xe0a038,0x73627a
]);
const skinColors=new Set([
  0xf29587,0xd0867d,0xc88165,0xb1685e,0xffab81,0xa44446,0xf07566,0xac4a52,0xff7896,
  0xe6894f,0xc65837,0xcf653f,0xe47c48,0xc36844,0xef8232,0x272337,0x562a31,0x261821,0xad5c50
]);
const eyeColors=new Set([
  0xffb428,0x140f24,0xffb636,0x201624,0xffbb42,0x180f1b,0xbbe539,0x23132c,0x14101c
]);

// Texture and per-part finish are independent. Gilt on a pelt can catch a
// sharp reflection without turning the entire animated joint into brass.
function skinShader(shader) {
  const varying="varying vec4 vAnimalSurface;\n";
  shader.vertexShader="attribute vec4 animalSurface;\n"+varying+shader.vertexShader
    .replace("#include <begin_vertex>",`#include <begin_vertex>
      vAnimalSurface = animalSurface;`);
  shader.fragmentShader=varying+shader.fragmentShader
    .replace("#include <roughnessmap_fragment>",`
      vec3 skinTexel = texture2D(normalMap,vNormalMapUv).rgb;
      float grain = (skinTexel.g-.502)*vAnimalSurface.z;
      diffuseColor.rgb *= 1. + 1.45*grain;
      float roughnessFactor = clamp(vAnimalSurface.x-grain*.28,.16,.98);`)
    .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vAnimalSurface.y;")
    .replace("#include <normal_fragment_maps>",`
      vec2 slope = (skinTexel.rb-skinTexel.gg)*vAnimalSurface.z;
      normal = normalize(normal + tbn[0]*slope.x + tbn[1]*slope.y);`)
    .replace("#include <opaque_fragment>",`
      float nap = 1.-abs(dot(normal,geometryViewDir));
      outgoingLight += (outgoingLight*.34 + vec3(.026,.024,.023))*nap*nap*vAnimalSurface.w;
      #include <opaque_fragment>`);
}

function detailGeometry(geometry,kind,roughness,metalness,boss){
  const {position,normal,color}=geometry.attributes;
  const finish=new Uint8Array(position.count*4);
  const uv=new Attribute(new Int16Array(position.count*2),2,true);
  const fiber=kind==="fur"||kind==="feather",metal=kind==="metal";
  const scale=(boss?1.3:3.4)*(metal?1.65:1)/16;
  const swatch=new Color(),wrap=(boss?.105:.044)*scale;
  let trim=false,skin=false,eye=false;
  for(let i=0;i<position.count;i++){
    // Venom, silk and other cues may share a material with their caster.
    // Use a neutral finish without splitting those animated batches.
    if(!kind){
      const source=geometry.attributes.uv;
      uv.setXY(i,source.getX(i),source.getY(i));
      finish[i*4]=255*roughness;
      finish[i*4+1]=255*metalness;
      continue;
    }
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    const r=color.getX(i),g=color.getY(i),b=color.getZ(i);
    if(i===0||r!==swatch.r||g!==swatch.g||b!==swatch.b){
      const paint=swatch.setRGB(r,g,b).getHex();
      trim=metal||trimColors.has(paint);
      skin=fiber&&skinColors.has(paint);
      eye=!trim&&eyeColors.has(paint);
    }
    // Project onto the joint itself. No seams across the many intersecting
    // shells and no swimming as a limb turns, stretches or is mirrored.
    uv.setXY(i,(x-.93*z)*scale+normal.getX(i)*wrap,(y+.68*z+.17*x)*scale+normal.getY(i)*wrap);
    const back=Math.max(0,-normal.getY(i));
    const value=1-.245*back*back;
    color.setXYZ(i,r*value,g*value,b*value);
    finish[i*4]=255*(trim?.32:eye?.21:skin?.46:roughness);
    finish[i*4+1]=255*(trim?.52:metalness);
    finish[i*4+2]=eye?5:trim&&!metal||skin?42:kind==="fur"?213:248;
    finish[i*4+3]=fiber&&!trim&&!skin&&!eye?255:0;
  }
  geometry.setAttribute("uv",uv);
  geometry.setAttribute("animalSurface",new Attribute(finish,4,true));
}

// Run after the rigs have installed their own night glow and fin deformation.
// Cached geometry is shaded once. Emissive eyes, silk and attack markers
// remain independent, including when a pooled animal is brought back.
export function finishEncounter(root,id,tiles,{boss=false,cue}={}){
  const shell=hard.has(id);
  const kind=plumage.has(id)?"feather":scaled.has(id)?"scale":bare.has(id)||shell?"hide":"fur";
  const wet=id==="ray"||id==="catfish"||id==="toad"||id==="salamander";
  const roughness=id==="scorpion"?.24:wet?.32:shell?.405:kind==="fur"?.81:kind==="feather"?.68:kind==="scale"?.54:.79;
  const painted=new Map();
  root.traverse(({material,geometry})=>{
    // The safari runners already have UV-painted hides and share the herd
    // renderer. Only their separate regalia needs the encounter material.
    if(!material?.isMeshStandardMaterial||!material.vertexColors||material.map||material.normalMap)return;
    const metal=material.metalness>=.3&&!material.flatShading;
    const tile=metal?"metal":kind;
    if(!geometry.hasAttribute("animalSurface")){
      if(geometry===cue)detailGeometry(geometry,null,material.roughness,material.metalness,boss);
      else detailGeometry(geometry,tile,roughness,shell?material.metalness:0,boss);
    }
    painted.set(material,tiles[tile]);
  });
  for(const [material,map] of painted){
    material.normalMap=map;
    const prepare=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.onBeforeCompile=(shader,renderer)=>{
      prepare.call(material,shader,renderer);
      skinShader(shader);
    };
    material.customProgramCacheKey=()=>"encounter-skin:"+key;
  }
}
