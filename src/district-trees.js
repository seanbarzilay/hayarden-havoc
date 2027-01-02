import { Le as Geometry, se as Attribute, P as Vector, Zt as Color, Be as Transform,
  lr as Instances, Ar as Standard, On as Basic, en as DoubleSide, tn as Texture,
  Je as SRGB } from "./three.js";

const {sin,cos,PI}=Math;

function randomStream(seed){
  return ()=>{
    seed=(seed+0x6d2b79f5)|0;
    let h=Math.imul(seed^(seed>>>15),seed|1);
    h^=h+Math.imul(h^(h>>>7),h|61);
    return ((h^(h>>>14))>>>0)/4294967296;
  };
}

// Both atlases keep their existing tiles. Paint connected shoots with gaps
// between them so that sunlight can pass through several overlapping sprays.
export function paintSpray(c,[left,top,width,height],kind){
  const gum=kind==="gum",thorn=kind==="acacia",rand=randomStream(gum?842:thorn?261:437);
  const palette=gum?["#233a32","#344f40","#49664e","#608262","#82a077","#acb98a"]:
    thorn?["#28331c","#3c5127","#566d32","#748d43","#94a657","#b2bc70"]:
    ["#1e3424","#2c4829","#405f31","#59803b","#7f994b","#a7b867"];
  c.save();
  c.translate(left,top);c.scale(width/448,height/448);
  c.lineCap="round";
  function twig(x,y,u,v,w){
    c.strokeStyle=w>1.5?"#66553b":"#72723e";c.lineWidth=w;
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  // Two surfaces meet along a bowed midrib. Fold long eucalypt leaves
  // into sickles and alternate the short acacia leaflets along the stem.
  function leaf(x,y,a,light){
    const l=gum?23+rand()*24:thorn?10+rand()*9:14+rand()*15;
    const w=l*(gum?.165:thorn?.42:.45)*(.73+.54*rand());
    const bend=(rand()-.5)*w*(gum?2.4:.76);
    const tone=Math.max(0,Math.min(5,Math.floor(light+rand()*2.55)));
    const dx=l*cos(a),dy=l*sin(a),nx=-sin(a),ny=cos(a);
    const u=x+.47*dx+nx*bend,v=y+.47*dy+ny*bend;
    c.fillStyle=palette[tone];
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(u+w*nx,v+w*ny,x+dx,y+dy);
    c.quadraticCurveTo(u-w*nx,v-w*ny,x,y);c.fill();
    const side=rand()<.5?1:-1;
    c.fillStyle=side>0?"#f6f4a931":"#0d202643";
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(u+side*w*nx,v+side*w*ny,x+dx,y+dy);
    c.quadraticCurveTo(u,v,x,y);c.fill();
  }
  for(let i=0;i<17;i++){
    const a=i*2.4+rand()*.35,r=i<13?90+rand()*63:26+rand()*34;
    const dx=cos(a)*r,dy=sin(a)*r*(gum?.84:thorn?.76:1);
    const x=224+.49*dx,y=(gum?147:229)+.47*dy;
    const endX=224+dx,endY=(gum?192:219)+dy;
    twig(224,gum?116:262,x,y,2.7);
    twig(x,y,endX,endY,1.7);
    for(let j=0;j<7;j++){
      const t=(j+rand())/7;
      let u=x+(endX-x)*t,v=y+(endY-y)*t;
      const side=j%2?1:-1;
      let b=gum?PI*.5+side*rand()*.9-.004*dx:a+side*(.54+rand()*1.12);
      const count=thorn?11:8,step=(42+rand()*20)/count;
      const light=.24+rand()*1.85+.71*t+(230-v)*.004;
      for(let k=0;k<count;k++){
        const p=u+cos(b)*step,q=v+sin(b)*step;
        twig(u,v,p,q,1.4-.75*k/count);
        const angle=gum?PI*.5+.62*cos(b):b;
        for(const s of [-1,1]){
          const delta=gum?.15+.46*rand():thorn?1.13+.25*rand():.52+.81*rand();
          leaf(s>0?p:u,s>0?q:v,angle+s*delta,light+.54*k/count);
        }
        u=p;v=q;b+=(rand()-.5)*.39;
      }
    }
  }
  c.restore();
}

// Confine bark to its own tile, including strokes extending above the top.
// Wide peeling plates, recessed seams, sun-bleached edges and fine fibres
// are baked at creation time and need no second texture or bump lookup.
export function paintBark(c,[x,y,w,h]){
  const rand=randomStream(6539);
  c.save();c.translate(x,y);c.scale(w/160,h/512);
  c.beginPath();c.rect(0,0,160,512);c.clip();
  c.fillStyle="#aa9e8e";c.fillRect(0,0,160,512);
  for(let i=0;i<760;i++){
    const x=rand()*170-5,y=rand()*627-115;
    const width=1+rand()**3*13,length=13+rand()**2*119;
    const slope=rand()*15-7;
    c.fillStyle=["#493f3359","#60564766","#ddc9a970","#f2e5d075","#7e655748"][i%5];
    c.beginPath();c.moveTo(x,y);
    for(let j=1;j<8;j++)c.lineTo(x+slope*j/8+width*(.31+rand()*.69),y+length*j/8);
    c.lineTo(x+slope,y+length);c.fill();
  }
  for(let i=0;i<370;i++){
    let x=rand()*160,y=rand()*540-28;
    const width=.36+rand()**3*2.3;
    c.beginPath();c.moveTo(x,y);
    for(let j=0;j<5;j++)c.lineTo(x+=rand()*4-2,y+=2+rand()*7);
    c.lineWidth=width*1.6;c.strokeStyle="#f2e7cc87";c.stroke();
    c.lineWidth=width;c.strokeStyle="#35292292";c.stroke();
  }
  // Old branch scars break up the longer vertical fissures.
  for(let i=0;i<13;i++){
    const x=rand()*160,y=rand()*512,r=1.1+rand()*3;
    c.beginPath();c.ellipse(x,y,r,r*1.46,rand()-.5,0,2*PI);
    c.fillStyle="#382d2366";c.fill();
    c.lineWidth=.8;c.strokeStyle="#e8d7ad8a";c.stroke();
  }
  c.restore();
}

export const broadLeaf=[2,0,444,512],gumLeaf=[450,0,428,512];
const barkStrip=[907,12,106,488];
let foliage;
export function treeAtlas(){
  if(foliage)return foliage;
  if(typeof document==="undefined")return null;
  const canvas=document.createElement("canvas");
  canvas.width=1024;canvas.height=512;
  const c=canvas.getContext("2d");
  paintSpray(c,broadLeaf,"broad");
  paintSpray(c,gumLeaf,"gum");
  paintBark(c,[896,0,128,512]);
  const map=new Texture(canvas);
  map.colorSpace=SRGB;map.needsUpdate=true;
  foliage=map;
  return map;
}

// Keep transmission inside Three's direct-light pass. Sunlight reaching a
// leaf has already passed through the near and cached scenery shadow maps.
export function shadeCanopy(shader,safari){
  const leaf=safari?"(vMapUv.y > .25 || vMapUv.x < .3)":"(vMapUv.x < .875)";
  shader.fragmentShader=shader.fragmentShader
    .replace("#include <map_fragment>",`
      #include <map_fragment>
      // A nearly edge-on spray can sample an entire neighbouring tile in
      // the last mips. Fade that sliver out before the alpha test.
      vec2 footprint = fwidth(vMapUv);
      if (${leaf}) diffuseColor.a *= 1. - smoothstep(.17, .39, max(footprint.x, footprint.y));`)
    .replace("#include <normal_fragment_begin>",`
      #include <normal_fragment_begin>
      normal *= faceDirection;
      if (${leaf}) {
        // Partly covered mip texels have been filtered against transparent black.
        diffuseColor.rgb *= 1. + .56 * (1. - diffuseColor.a);
        roughnessFactor -= .07;
      }`)
    .replace("#include <lights_physical_pars_fragment>",`
      #include <lights_physical_pars_fragment>
      void canopyDirect(const in IncidentLight light, const in vec3 pos, const in vec3 N,
                        const in vec3 V, const in vec3 coat, const in PhysicalMaterial mat,
                        inout ReflectedLight sum) {
        if (${leaf}) {
          // A spray contains many small blades. Wrap diffuse light around
          // the volume and keep the highlight much softer than a single sheet.
          float nl = dot(N, light.direction);
          float front = saturate(.09 + .86 * nl);
          float back = saturate(.39 - .66 * nl);
          float forward = saturate(-dot(V, light.direction));
          forward *= forward;
          float shine = saturate(dot(reflect(-light.direction, N), V));
          shine *= shine;
          sum.directSpecular += light.color * (.008 * front * shine * shine);
          sum.directDiffuse += light.color * BRDF_Lambert(mat.diffuseContribution)
            * (front + vec3(.94, 1., .61) * back * (.19 + .63 * forward * forward));
        } else RE_Direct_Physical(light, pos, N, V, coat, mat, sum);
      }
      #undef RE_Direct
      #define RE_Direct canopyDirect
    `);
}

const turn=2*PI;
const radial=(a,r,y)=>new Vector(cos(a)*r,y,sin(a)*r);

// One indexed mesh per form, regardless of the number of limbs. The safari
// also supplies flexibility in metres for its wind shader.
export function plantModel({height=512,bark=barkStrip,scales,plain,umbel,wind=false}={}){
  const pos=[],norm=[],rgb=[],uv=[],bend=[],index=[],color=new Color();
  function point(p,n,hex,light,flex=0,tile=plain,u=0,v=0){
    pos.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);
    color.setHex(hex).multiplyScalar(light);
    rgb.push(color.r,color.g,color.b);
    uv.push((tile[0]+tile[2]*u)/1024,1-(tile[1]+tile[3]*v)/height);
    if(wind)bend.push(flex);
    return pos.length/3-1;
  }
  function join(k,stride){
    index.push(k-stride-1,k-stride,k-1,k-1,k-stride,k);
  }
  // Transport the cross-section along the grain. Use distance for the
  // bark UVs so the texture doesn't stretch at a short root or elbow.
  function stem(path,sides,hex,tile=bark){
    const u=new Vector(1,0,0),v=new Vector(),n=new Vector(),axis=new Vector();
    const wood=tile===bark,base=path[0][0],phase=base.y*3.2+base.z;
    const distances=[0];
    for(let i=1;i<path.length;i++)distances.push(distances[i-1]+path[i][0].distanceTo(path[i-1][0]));
    const span=Math.max(wood?1.6:0,distances.at(-1));
    for(let i=0;i<path.length;i++){
      const [p,r,flex]=path[i];
      axis.subVectors(path[Math.min(i+1,path.length-1)][0],path[Math.max(0,i-1)][0]).normalize();
      if(!r){
        // Twigs and distant limbs taper to a single vertex inside the spray.
        const k=point(p,axis,hex,.82,flex,tile,.5,0);
        for(let j=k-sides-1;j<k-1;j++)index.push(j,j+1,k);
        break;
      }
      v.crossVectors(axis,u).normalize();u.crossVectors(v,axis);
      for(let j=0;j<=sides;j++){
        const a=turn*j/sides,rib=cos(4*a+phase+.46*i);
        n.copy(u).multiplyScalar(cos(a)).addScaledVector(v,sin(a));
        const flare=wood&&p.y<0&&r>.25;
        const q=p.clone().addScaledVector(n,r*(1+(flare?.26:.066)*rib));
        if(wood&&!i&&p.y>.5)q.addScaledVector(axis,-r*.65);
        const light=(p.y<0?.36:wood&&p.y<.5?.76:.95)+.085*rib+.052*cos(3*a);
        const texY=tile===scales?i%2:1-distances[i]/span;
        const k=point(q,n,hex,light,flex,tile,j/sides,texY);
        if(i&&j)join(k,sides+1);
      }
    }
  }
  // Use the same normals on both sides. A lobe's exposed rim faces out
  // from the crown, while its shaded underside faces toward the ground.
  function spray(p,a,w,h,tilt,tile,tint,light,flex,fold,rows=fold?2:1){
    const cols=fold?2:1,tree=p.y>2.5,flip=sin(p.x*3+a)<0;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const x=i/cols-.5,y=.5-j/rows,bow=fold?.16-.45*(x*x+y*y):0;
      const roll=tree?.43*sin(3*a+p.y):0;
      const q=p.clone().add(radial(a,w*x*(1+.32*y*sin(a)),h*(y*cos(tilt)+bow*sin(tilt))+roll*x))
        .add(radial(a+PI/2,h*(y*sin(tilt)-bow*cos(tilt)),0));
      const n=radial(a,x,.52+y*.84).add(radial(a+PI/2,.17+y*sin(tilt),0));
      if(tree){
        n.x+=.24*q.x;n.z+=.24*q.z;
        n.y+=.12*(q.y-p.y);
      }
      const shade=light*(.84+.55*y+bow);
      const k=point(q,n.normalize(),tint,shade,flex*(1+(tile===umbel?.26:.55)*y),tile,
        flip?1-i/cols:i/cols,j/rows);
      if(i&&j)join(k,cols+1);
    }
  }
  function blade(p,a,length,height,width,hex,flex,baseFlex=0){
    const n=radial(a,.72,.69),across=radial(a+PI/2,width,0);
    for(const t of [0,.55]){
      const m=p.clone().add(radial(a,length*t*t,height*t*(1.46-.46*t)));
      for(const side of [-1,1]){
        const k=point(m.clone().addScaledVector(across,side*(1-t*.6)),n,hex,.54+t,baseFlex+(flex-baseFlex)*t);
        if(t&&side===1)join(k,2);
      }
    }
    const k=point(p.clone().add(radial(a,length,height)),n,hex,1.35,flex);
    index.push(k-2,k-1,k);
  }
  function finish(){
    const g=new Geometry();
    for(const [key,data,size] of [["position",pos,3],["normal",norm,3],["color",rgb,3],["uv",uv,2]])
      g.setAttribute(key,new Attribute(data,size));
    if(wind)g.setAttribute("flex",new Attribute(bend,1));
    g.setIndex(index);
    return g;
  }
  return {point,join,stem,spray,blade,finish};
}

// Three unequal scaffold limbs carry the outer branches. Both detail
// levels share the tips of these limbs so a tree keeps its silhouette.
export function treeCrown(m,kind,close,tile,safari){
  const gum=kind==="gum",thorn=kind==="acacia",rand=randomStream(gum?(safari?934:24):thorn?218:51);
  const wood=gum?0xfff8eb:thorn?0xa5988b:0xb7aea2;
  const root=radial(0,0,-.12),foot=radial(.8,.047,.45);
  const knee=radial(2.3,.12,gum?2.38:1.54),fork=radial(4,.28,gum?4.14:thorn?2.56:2.93);
  const trunk=close?[[root,.36],[foot,.232],[knee,.19],[fork,.133]]:
    [[root,.29],[knee,.19],[fork,.133]];
  m.stem(trunk,close?9:safari?4:3,wood);
  if(close)for(let i=0;i<(safari?5:3);i++){
    const a=i*2.4,r=.46+.17*cos(5*a);
    m.stem([[radial(a,.137,.38),.083],[radial(a,.3,.068),.093],[radial(a,r,-.076),.021]],3,wood);
  }
  const leaders=[];
  for(let i=0;i<3;i++){
    const a=turn*i/3+rand()*.61,r=(thorn?1.46:gum?.79:1.04)*(.78+rand()*.42);
    const base=knee.clone().lerp(fork,[.19,.54,1][i]);
    const end=radial(a,r,(gum?4.37+i*.93:thorn?2.81+.28*i:3.11+.43*i)+rand()*.44);
    const bend=base.clone().lerp(end,.49);
    if(close)bend.add(radial(a+PI/2,.29*cos(4*i),-.15));
    const path=close?[[base,.143],[bend,.113],[end,.085]]:[[base,.131],[end,.084]];
    if(close||safari)m.stem(path,close?5:3,wood);
    leaders.push({a,base,bend,end});
  }
  const branches=safari?9:8;
  for(let i=0;i<branches;i++){
    const {a:heading,base:origin,bend,end}=leaders[i%3],tier=Math.floor(i/3);
    const a=heading+(tier-1)*.78+(rand()-.5)*.52;
    const r=(i===branches-1?.4:.8+.46*rand())*(thorn?3.34:gum?1.81:2.06);
    const h=(gum?5.48+i*(safari?.65:.6):thorn?4.1+tier*.53:4.24+tier*.81)+rand()*.73;
    const base=tier===0?bend:end;
    const tip=radial(a,r,h),wrist=base.clone().lerp(tip,.53).add(radial(a+PI/2,.34*sin(i*5+1),-.18));
    const side=tip.clone().add(radial(a+1.78,.67+.35*rand(),-.19-.6*rand()));
    const w=(gum?2.41:thorn?3.13:2.53)+.75*rand(),l=(gum?3.48:thorn?2.27:2.24)+.6*rand();
    const tilt=gum?.21+.19*sin(i):thorn?.91+.31*cos(i*4):.65+.27*sin(i*4);
    const tone=(.78+.28*rand()+.107*tier)*(i>=7?.96:1);
    if(close||safari){
      m.stem([[base,.084],[wrist,.056],[tip,.014,.034]],close&&safari?5:3,wood);
      if(close&&safari){
        const kink=wrist.clone().lerp(side,.58).add(radial(a,.14,-.23));
        m.stem([[wrist,.045],[kink,.028],[side,.009,.039]],4,wood);
        const spur=kink.clone().add(radial(a-.93,.67,.47));
        m.stem([[kink,.026],[spur,.008,.041]],3,wood);
        m.spray(spur,a+.34,w*.72,l*.7,-.44,tile,0xedf8d9,tone*.81,.064,true,1);
      }else if(close||tier===0)m.stem([[wrist,.04],[side,0,.036]],3,wood);
    }else m.stem([[origin,.106],[tip,0]],3,wood);
    if(close||safari)m.spray(side,a-.64,w*.81,l*.79,tilt,tile,0xe9f4df,tone*.82,.079,close&&safari,1);
    if(close){
      const veil=wrist.clone().lerp(tip,gum?.33:.42).add(radial(a-.85,.48,gum?-.39:.15));
      m.spray(veil,a+.49,w*.81,l*.83,gum?.18:-.92,tile,0xe4efd8,tone*.79,.046,safari,1);
      if(!safari){
        const tuft=tip.clone().add(radial(a-.94,.6,gum?-.56:-.05));
        m.spray(tuft,a-.84,w*.69,l*.73,gum?-.14:.36,tile,0xedf7df,tone*.91,.09,false);
      }
      if(gum&&safari){
        const fringe=side.clone().add(radial(a+.2,.28,-.87));
        m.spray(fringe,a+.74,w*.6,l*.75,.09,tile,0xedf7ec,tone*.83,.114,true,1);
      }
    }
    m.spray(tip,a+PI/2,w,l,tilt,tile,0xffffff,tone,.08,close,close&&safari?2:1);
    m.spray(tip,a-.26,w*.94,l,gum?-.36:-.55,tile,0xf4ffe7,tone*.96,.09,close,close&&safari?2:1);
  }
  return m.finish();
}

function treeForm(gum,close){
  return treeCrown(plantModel(),gum?"gum":"broad",close,gum?gumLeaf:broadLeaf,false);
}

function contactShadow(){
  const g=new Geometry(),pos=[0,0,0],colors=[1,1,1,.92],idx=[];
  for(const [r,alpha] of [[.21,.64],[.64,.26],[1.6,.13],[2.63,0]]){
    for(let i=0;i<12;i++){
      const a=i*PI/6,k=pos.length/3,b=k+(i===11?-11:1);
      pos.push(r*sin(a),0,r*cos(a));colors.push(1,1,1,alpha);
      if(k<=12)idx.push(0,k,b);
      else idx.push(k-12,k,b,k-12,b,b-12);
    }
  }
  g.setAttribute("position",new Attribute(pos,3));g.setAttribute("color",new Attribute(colors,4));
  g.setIndex(idx);
  return g;
}

export function districtTrees(scene,trees,compact){
  if(!trees.length)return ()=>{};
  const forms=[false,true].map(gum=>[treeForm(gum,false),treeForm(gum,true)]);
  const material=new Standard({map:treeAtlas(),roughness:.95,alphaTest:.31,vertexColors:true,side:DoubleSide});
  if(material.map)material.onBeforeCompile=shader=>shadeCanopy(shader,false);
  const shade=contactShadow(),shadow=new Basic({color:0x101909,transparent:true,vertexColors:true,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const cells=new Map(),size=128,pose=new Transform(),tint=new Color();
  for(const site of trees){
    const [x,z]=site,u=Math.floor(x/size),v=Math.floor(z/size),key=u+":"+v;
    if(!cells.has(key))cells.set(key,{x:(u+.5)*size,z:(v+.5)*size,sites:[],level:0});
    cells.get(key).sites.push(site);
  }
  function populate(cell){
    const sites=[[],[]];
    for(const site of cell.sites){
      const rand=randomStream(site[2]);
      sites[rand()<.24?1:0].push([site,rand]);
    }
    cell.shadows=new Instances(shade,shadow,cell.sites.length);
    cell.meshes=[];
    let index=0;
    sites.forEach((list,type)=>{
      if(!list.length)return;
      const mesh=new Instances(forms[type][1],material,list.length);
      mesh.receiveShadow=true;
      mesh.layers.enable(1); // Also visible to the static world shadow camera.
      list.forEach(([[x,z],rand],i)=>{
        const olive=!type&&rand()<.26,s=.78+.57*rand();
        const width=s*(.84+.34*rand()),height=s*(olive?.82:1)*(.9+.23*rand());
        const yaw=rand()*PI*2;
        pose.position.set(x,.08,z);pose.scale.set(width,height,width*(.82+.38*rand()));
        tint.setHex(olive?0xc9d6ff:rand()<.5?0xfff6c7:0xe3f3ed).multiplyScalar(.78+rand()*.39);
        mesh.setColorAt(i,tint);
        pose.rotation.set((rand()-.5)*.115,yaw,(rand()-.5)*.092);
        pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
        pose.rotation.set(0,yaw,0);
        pose.position.y=.087;pose.updateMatrix();cell.shadows.setMatrixAt(index++,pose.matrix);
      });
      mesh.computeBoundingSphere();
      cell.meshes.push({mesh,type});
    });
    cell.sites=null;
  }
  let lastX=Infinity,lastZ=Infinity,lastNight;
  return function update(cameraPosition,night){
    if(lastNight===night&&(cameraPosition.x-lastX)**2+(cameraPosition.z-lastZ)**2<4)return;
    lastX=cameraPosition.x;lastZ=cameraPosition.z;lastNight=night;
    const near=compact?62:106,far=night?(compact?170:245):(compact?225:335);
    shadow.opacity=night?.54:.82;
    for(const cell of cells.values()){
      const dx=Math.max(0,Math.abs(cell.x-cameraPosition.x)-size/2);
      const dz=Math.max(0,Math.abs(cell.z-cameraPosition.z)-size/2);
      const d2=dx*dx+dz*dz;
      const level=d2>far*far?0:d2>near*near?1:2;
      if(level===cell.level)continue;
      if(!cell.meshes)populate(cell);
      // Cache the instance buffers, but keep distant blocks out of scene
      // traversal even after a long drive across the district.
      if(level===2)scene.add(cell.shadows);
      else if(cell.level===2)scene.remove(cell.shadows);
      for(const {mesh,type} of cell.meshes){
        if(!cell.level)scene.add(mesh);
        else if(!level)scene.remove(mesh);
        mesh.castShadow=level===2;
        mesh.geometry=forms[type][level===2?1:0];
      }
      cell.level=level;
    }
  };
}
