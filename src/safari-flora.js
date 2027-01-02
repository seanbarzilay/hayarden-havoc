import { Le as Geometry, se as Attribute, P as Vector, Zt as Color, Be as Transform,
  lr as Instances, Ar as Standard, On as Basic, en as DoubleSide, tn as Texture,
  Je as SRGB } from "./three.js";
import {paintSpray,paintBark,plantModel,treeCrown,shadeCanopy} from "./district-trees.js";

const {cos,sin,PI,sqrt}=Math;
const turn=PI*2, spiral=PI*(3-sqrt(5));
const radial=(a,r,y)=>new Vector(r*cos(a),y,r*sin(a));

function stream(seed){
  return ()=>{
    seed=(seed+0x6d2b79f5)|0;
    let h=Math.imul(seed^(seed>>>15),seed|1);
    h^=h+Math.imul(h^(h>>>7),h|61);
    return ((h^(h>>>14))>>>0)/4294967296;
  };
}

// Atlas coordinates in canvas pixels. Keep padding around each silhouette
// so the smaller mip levels preserve the spaces between branches.
const thorn=[10,12,492,412], gum=[522,12,492,412], frond=[0,472,1024,272];
const umbel=[12,788,280,227], bark=[332,780,220,232], scales=[576,780,240,232];
const stone=[841,779,170,164],plain=[920,990,0,0];
function atlas(){
  if(typeof document==="undefined")return null;
  const canvas=document.createElement("canvas"),rand=stream(786);
  canvas.width=canvas.height=1024;
  const c=canvas.getContext("2d");
  function stroke(x,y,m,n,u,v,width,color){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,u,v);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function leaf(x,y,dx,dy,w,color){
    const length=Math.hypot(dx,dy),a=w*dy/length,b=-w*dx/length;
    c.fillStyle=color;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+dx*.54+a,y+dy*.54+b,x+dx,y+dy);
    c.quadraticCurveTo(x+dx*.4-a*.65,y+dy*.4-b*.65,x,y);c.fill();
    stroke(x,y,x+dx*.42+a*.23,y+dy*.42+b*.23,x+dx*.87,y+dy*.87,w*.14,"#fcf7ba61");
  }
  paintSpray(c,thorn,"acacia");
  paintSpray(c,gum,"gum");
  // Opposite pinnae leave a broken, translucent fringe on the rachis.
  stroke(3,608,470,608,1016,608,9,"#a6ab57");
  for(const side of [-1,1])for(let j=0;j<78;j++){
    const t=j/78,x=60+880*t;
    const dy=side*(.75+.25*rand())*124*sin(PI*t)**.52;
    const dx=55+(1-t)*65*rand();
    leaf(x,608,dx,dy,8+rand()*7,["#567036","#678745","#779847","#93aa58"][Math.floor(rand()*4)]);
  }
  for(let j=0;j<105;j++){
    const x=152+(rand()-.5)*246,y=819+rand()*110;
    stroke(160,1006,x,799+rand()*70,x,y,1+rand()*3,j%3?"#869839":"#c1b955");
    leaf(x,y,rand()*9-4,-9,4,"#c3a753");
  }
  c.fillStyle="#ffffff";c.fillRect(828,768,196,256);
  c.fillStyle="#decec0";c.fillRect(828,768,196,190);
  for(let i=0;i<3600;i++){
    const x=831+rand()*188,y=775+rand()*175,size=rand()**6*8+.6;
    c.fillStyle=["#6356473d","#fffde880","#9c805142"][i%3];
    c.fillRect(x,y,size*1.65,size);
  }
  for(let i=0;i<26;i++){
    const x=831+rand()*155,y=781+rand()*158;
    stroke(x,y,x+12,y+6,x+25,y-2,.5+rand(),"#675b4844");
  }
  paintBark(c,[320,768,248,256]);
  c.fillStyle="#62503d";c.fillRect(568,768,260,256);
  // Diamond leaf scars wrap around the stock in staggered rows.
  for(let j=0;j<12;j++)for(let i=0;i<8;i++){
    const x=578+i*32+(j%2)*16+rand()*4,y=776+20*j+rand()*5;
    const lip=10+rand()*8;
    c.fillStyle=["#87715a","#75634d","#958062","#796046"][Math.floor(rand()*4)];
    c.beginPath();c.moveTo(x-15,y);c.lineTo(x,y-9);c.lineTo(x+15,y);c.lineTo(x,y+lip);c.fill();
    stroke(x-13,y,x,y+lip,x+13,y,1.8+rand(),"#c3a780");
    stroke(x-11,y+4,x,y+lip+6,x+11,y+4,3,"#3b2f24");
    for(let k=0;k<7;k++){
      const u=x+rand()*18-9;
      stroke(u,y-4,u+1,y,u-2,y+rand()*10,.9,k%2?"#32261c88":"#d7c2978a");
    }
  }
  const map=new Texture(canvas);
  map.anisotropy=2;
  map.colorSpace=SRGB;map.needsUpdate=true;
  return map;
}

function model(){
  return plantModel({height:1024,bark,scales,plain,umbel,wind:true});
}

function datePalm(close){
  const m=model(),rand=stream(397),top=radial(.6,.45,6.6);
  m.stem([[radial(0,0,-.09),.31],[radial(0,0,.56),.226],[radial(.9,.09,2.61),.213],
    [radial(.7,.31,4.77),.183],[radial(.6,.42,6.04),.262],[top,.37]],close?11:6,0xfff6e5,scales);
  // Golden-angle phyllotaxis. Inclination and droop change with age,
  // from the upright central spears to the dry skirt below the fruit.
  for(let i=0;i<41;i++){
    const a=i*spiral+.27*rand(),age=i/40,dry=i>34;
    const reach=(dry?1.26:.92+2.81*sin(age*2.59))*(.87+.25*rand());
    const lift=2.59-1.85*age+rand()*.78,drop=(dry?3.14:3.34*age*age+.42)*(1+.09*cos(5*i));
    if(!close&&i%3===1)continue;
    const tint=dry?0xffbb69:i>23?0xe7d685:i<8?0xe9ffb7:0xc8ecd9;
    const segments=close?7:3,across=close?2:1;
    for(let j=0;j<=segments;j++){
      const t=j/segments;
      const center=top.clone().add(radial(a,reach*t*(1.36-.36*t),.22-.52*age+lift*t-drop*t*t));
      const twist=.41*sin(i*17+2*t);
      for(let k=0;k<=across;k++){
        const s=k/across-.5,width=(close?1.06:1.23)*(1+.13*cos(4*i)-.18*t*t);
        const p=center.clone().add(radial(a+PI/2,s*width,twist*s-(close?.32*Math.abs(s):0)));
        const n=radial(a,2*drop*t-lift,reach).add(radial(a+PI/2,s*2.4,0)).normalize();
        const id=m.point(p,n,tint,(.75+.46*t)*(1-.32*age),t*t*.14,frond,t,k/across);
        if(j&&k)m.join(id,across+1);
      }
    }
  }
  if(close)for(let i=0;i<8;i++){
    const a=spiral*i,h=5.24+.42*rand();
    m.stem([[top,.038],[radial(a,.49,6.23).add(radial(.6,.45,0)),.046],
      [radial(a,.61,h+.33).add(radial(.6,.45,0)),.151,.027],
      [radial(a,.56,h).add(radial(.6,.45,0)),.008,.044]],5,0xce7024);
  }
  return m.finish();
}

function marsh(close){
  const m=model(),rand=stream(327);
  for(let i=0;i<11;i++){
    const a=spiral*i,r=.36*sqrt(i/11),h=1.13+rand()*1.24;
    const p=radial(a,r,-.16),tip=radial(a,r+.08+.45*rand(),h);
    if(!close&&i%2)continue;
    m.stem([[p,.022],[tip,.012,.094]],3,0x839442,plain);
    const center=tip.clone();center.y+=.12;
    for(let j=0;j<(close?4:2);j++)
      m.spray(center,a+j*PI/2,.57,.43,j%2?.38:-.69,umbel,0xf6ffcb,.95,.11,false);
    if(close)for(let j=0;j<5;j++)m.blade(tip,j*spiral+a,.28,-.12,.016,0x678235,.12,.094);
  }
  for(let i=0;i<(close?42:14);i++){
    const a=i*spiral;
    m.blade(radial(a,.34*rand(),-.08),a,.19+.42*rand(),.42+.74*rand(),.037,
      i%4?0x68822d:0xb4aa53,.067);
  }
  return m.finish();
}

function scrub(kind,close){
  const m=model(),rand=stream(146);
  if(kind==="bush"){
    for(let j=0;j<8;j++){
      const a=j*spiral,p=radial(a,.58*rand(),.31+.47*rand());
      if(close)m.stem([[radial(0,0,-.056),.042],[p,.011,.026]],3,0x957054);
      for(let i=0;i<(close?3:2);i++)
        m.spray(p,a+i*1.49,1.36,1.17,i===1?.96:-.45,thorn,j%3?0xcde6bf:0xffd886,.96,.046,close);
    }
  }
  if(kind==="stone"){
    for(let i=0;i<(close?6:3);i++){
      const a=i*spiral,p=radial(a,i===0?0:.5+.28*rand(),-.083);
      const size=i===0?.84:.23+.19*rand(),sides=close?8:5;
      for(const [height,radius] of [[0,1],[.47,.85],[.71,.49],[.8,.006]]){
        for(let j=0;j<=sides;j++){
          const b=turn*j/sides,t=.91+.13*sin(3*b+a+height),r=size*radius*t;
          const q=p.clone().add(radial(b,r,size*height*(1+radius*(t-1))));
          q.z=p.z+(q.z-p.z)*.73+.16*height;
          const n=radial(b,radius,1.78*height).normalize();
          const k=m.point(q,n,i%2?0xd2bfab:0xccbfae,(.36+height)*t,0,stone,j/sides,1-height);
          if(j&&height)m.join(k,sides+1);
        }
      }
    }
  }
  const tuft=kind==="tuft",base=radial(1,tuft?0:.57,0);
  const blades=tuft?(close?84:23):(close?28:9);
  for(let i=0;i<blades;i++){
    const a=i*spiral,p=radial(a,.26*rand(),-.04).add(base);
    m.blade(p,a,.2+.54*rand(),(.23+.56*rand())*(tuft?1:.66),.019,
      [0x99903a,0xcdad5b,0x918b38,0xd5be74][i%4],.075);
    if(tuft&&i<(close?18:8)){
      const h=.78+.54*rand();
      m.stem([[p,.009],[p.clone().add(radial(a,.29,h)),.007,.11],
        [p.clone().add(radial(a,.34,h+.08)),.034,.124],
        [p.clone().add(radial(a,.46,h+.26)),.002,.15]],3,0xefcd83,plain);
    }
  }
  return m.finish();
}

function material(wind){
  const mat=new Standard({map:atlas(),side:DoubleSide,vertexColors:true,roughness:.91,alphaTest:.29});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.safariTime=wind;
    shader.vertexShader="uniform float safariTime; attribute float flex;\n"+shader.vertexShader
      .replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec3 site=instanceMatrix[3].xyz;
        vec3 branch=mat3(instanceMatrix)*position;
        float phase=dot(site.xz+branch.xz,vec2(.61,.27));
        float wave=sin(phase-safariTime*1.67)+.32*sin(phase*2.3+safariTime*3.1);
        // Rotate the prevailing breeze into the instance's local frame.
        transformed+=flex*wave*(vec3(.86,0.,.36)*mat3(instanceMatrix));`);
    if(mat.map)shadeCanopy(shader,true);
  };
  return mat;
}

function contact(){
  const g=new Geometry(),pos=[0,0,0],colors=[1,1,1,.96],indices=[];
  for(const [r,opacity] of [[.23,.64],[.55,.29],[1,0]]){
    for(let j=0;j<12;j++){
      const a=j*turn/12,k=pos.length/3,next=j===11?k-11:k+1;
      pos.push(r*cos(a),0,r*sin(a));colors.push(1,1,1,opacity);
      if(k<=12)indices.push(0,next,k);
      else indices.push(k-12,next,k,k-12,next-12,next);
    }
  }
  g.setIndex(indices);
  g.setAttribute("position",new Attribute(pos,3));
  g.setAttribute("color",new Attribute(colors,4));
  return g;
}

// Low cropped grasses around the rails. Loose straw, seed husks and
// small limestone chips break up the fine, hoof-marked dust between tufts.
function forage(tuft){
  const m=model(),rand=stream(tuft?336:116);
  const dry=[0xc8a460,0x977038,0x977848,0xe7c989,0xa49257];
  if(tuft) for(let j=0;j<3;j++){
    const root=radial(spiral*j,rand()*.21,-.008);
    const height=.045+rand()*.14;
    for(let i=0;i<10;i++){
      const a=i*spiral+j;
      m.blade(root.clone().add(radial(a,rand()*.052,0)),a,.032+rand()*.095,height*(.54+rand()*.6),
        .0058,i<3?0x8a883c:dry[i%5],.012);
    }
  }
  for(let i=0;i<(tuft?6:11);i++){
    const a=turn*rand(),along=a+.81*rand(),p=radial(a,.49*sqrt(rand()),.003);
    const length=.042+rand()*.15;
    for(let j=0;j<=2;j++)for(const s of [-1,1]){
      const q=p.clone().add(radial(along,j*length/2,j===1?.006:0)).add(radial(along+PI/2,s*.0038,0));
      const k=m.point(q,radial(along,.14,.99),dry[i%5],j===1?1.07:.65);
      if(j && s===1)m.join(k,2);
    }
  }
  if(!tuft)for(let j=0;j<3;j++){
    const p=radial(j*spiral,.026+rand()*.33,0);
    const size=.012+rand()**3*.062,tint=[0xd6b489,0x8c7155,0xb0a38e][j];
    for(const [y,r] of [[-.24,1],[.39,.75],[.63,.02]]){
      for(let i=0;i<=5;i++){
        const a=i*turn/5,q=p.clone().add(radial(a,r*size*(1+.19*sin(3*a)),size*y));
        q.x=p.x+.73*(q.x-p.x)+size*.23*y;
        const k=m.point(q,radial(a,r,y+.29).normalize(),tint,.58+.74*y,0,stone,i/5,.7-y);
        if(i && y>0)m.join(k,6);
      }
    }
  }
  return m.finish();
}

function shape(kind,close){
  switch(kind){
    case "stubble":case "chaff":return forage(kind==="stubble");
    case "acacia":return treeCrown(model(),kind,close,thorn,true);
    case "gum":return treeCrown(model(),kind,close,gum,true);
    case "palm":return datePalm(close);
    case "reed":return marsh(close);
    default:return scrub(kind,close);
  }
}

export function safariFlora(scene,sites,compact){
  if(!sites.length)return ()=>{};
  const groups=new Map(),wind={value:0},pose=new Transform(),color=new Color();
  const shade=new Basic({color:0x211b0c,transparent:true,depthWrite:false,vertexColors:true,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  let foliage,shadows;
  for(const [x,z,type,seed] of sites){
    const rand=stream(seed);
    const kind=type==="scrub"?["bush","stone","tuft"][Math.floor(rand()*3)]:type;
    const tree=kind==="acacia"||kind==="gum"||kind==="palm";
    const small=kind==="chaff" || kind==="stubble";
    if(!groups.has(kind))groups.set(kind,{kind,tree,small,plants:[]});
    const size=.8+.42*rand(),width=size*(.9+.22*rand());
    const radius=small?.246:kind==="acacia"?2.12:tree?1.74:kind==="tuft"?.75:1.14;
    const yaw=turn*rand();
    pose.position.set(x,small?.088:.08,z);
    pose.scale.set(width,size*(.87+.28*rand()),width*(.84+.32*rand()));
    color.setHex([0xf4ffdc,0xffedbd,0xe1f2ff,0xfff8ea][Math.floor(rand()*4)]).multiplyScalar(.84+.35*rand());
    pose.rotation.set(tree?(rand()-.5)*.15:0,yaw,tree?(rand()-.5)*.12:0);
    pose.updateMatrix();
    const matrix=pose.matrix.clone();
    pose.rotation.set(0,yaw,0);
    pose.position.y=small?.089:.086;pose.scale.multiplyScalar(radius);pose.updateMatrix();
    groups.get(kind).plants.push({x,z,matrix,tint:color.clone(),shadow:pose.matrix.clone()});
  }
  // Pack only visible sites into two persistent buffers per species.
  // Defer creating the atlas and models until the safari comes into view.
  function batch(group,close){
    const mesh=new Instances(shape(group.kind,close),foliage??=material(wind),group.plants.length);
    mesh.name="Safari "+group.kind+(close?" near":" far");
    mesh.receiveShadow=close;mesh.castShadow=close&&!group.small;
    if(close&&group.tree)mesh.layers.enable(1);
    return mesh;
  }
  function display(mesh,count){
    if(!mesh)return;
    mesh.count=count;
    if(count){
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      mesh.computeBoundingSphere();
      mesh.boundingSphere.radius+=.4;
      if(!mesh.parent)scene.add(mesh);
    }else if(mesh.parent)scene.remove(mesh);
  }
  let lastX=Infinity,lastZ=Infinity,lastNight;
  return (eye,time,reduced,night)=>{
    if(!reduced)wind.value=time;
    if(lastNight===night&&(eye.x-lastX)**2+(eye.z-lastZ)**2<4)return;
    lastX=eye.x;lastZ=eye.z;lastNight=night;
    shade.opacity=night?.48:.74;
    let shadowCount=0;
    for(const group of groups.values()){
      const near=group.small?(compact?14:24):group.tree?(compact?48:78):(compact?26:44);
      const far=group.small?near:(group.tree?(compact?238:345):(compact?91:143))*(night?.74:1);
      let detailed=0,distant=0;
      for(const plant of group.plants){
        const d2=(plant.x-eye.x)**2+(plant.z-eye.z)**2;
        if(d2>far*far)continue;
        const close=d2<=near*near;
        const mesh=close?(group.near??=batch(group,true)):(group.far??=batch(group,false));
        const i=close?detailed++:distant++;
        mesh.setMatrixAt(i,plant.matrix);mesh.setColorAt(i,plant.tint);
        if(close && group.kind!=="chaff"){
          if(!shadows){
            shadows=new Instances(contact(),shade,sites.length);
            shadows.name="Safari contact shadows";
          }
          shadows.setMatrixAt(shadowCount++,plant.shadow);
        }
      }
      display(group.near,detailed);display(group.far,distant);
    }
    display(shadows,shadowCount);
  };
}
