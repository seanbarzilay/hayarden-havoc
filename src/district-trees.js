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

// Two leaf sprays and a strip of bark let each stand use one material for
// everything from the root flare to the outermost twigs, including shadows.
let foliage;
export function treeAtlas(){
  if(foliage)return foliage;
  if(typeof document==="undefined")return null;
  const canvas=document.createElement("canvas"),rand=randomStream(1987);
  canvas.width=1024;canvas.height=512;
  const c=canvas.getContext("2d");
  for(const gum of [false,true]){
    const cx=gum?672:224;
    const greens=gum?["#314638","#445a42","#5b7555","#788e60","#a8b980"]:
      ["#223a22","#395326","#507334","#77973f","#a7ba60"];
    for(let i=0;i<51;i++){
      const a=i*2.4,d=Math.sqrt(rand()),x=cx+sin(a)*d*150,y=225+cos(a)*d*163;
      c.strokeStyle="#61513a";c.lineWidth=1.8;
      c.beginPath();c.moveTo(cx,gum?116:276);c.quadraticCurveTo(x,y-42,x,y);c.stroke();
      const light=.96*d+rand()*1.63;
      for(let j=0;j<32;j++){
        const b=rand()*2*PI,r=rand()*44,angle=gum?.46*sin(b)+rand()-.5:b;
        const length=gum?27+rand()*29:15+rand()*18,width=gum?4+rand()*3:7+rand()*6;
        c.setTransform(cos(angle),sin(angle),-sin(angle),cos(angle),x+r*cos(b),y+r*sin(b));
        c.fillStyle=greens[Math.floor(light+rand()*2.4)];
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-width,length*.42,0,length);
        c.quadraticCurveTo(width,length*.56,0,0);c.fill();
        c.fillStyle="#e7f3ac38";c.beginPath();c.moveTo(0,0);
        c.quadraticCurveTo(-width,length*.42,0,length);c.fill();
      }
      c.resetTransform();
    }
  }
  c.fillStyle="#958574";c.fillRect(896,0,128,512);
  for(let i=0;i<920;i++){
    const x=899+rand()*122,y=rand()*570-58;
    c.strokeStyle=["#fff7d744","#46333258","#53453350","#e3d5bd88"][i%4];
    c.lineWidth=.5+rand()**3*5;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-5,y+21,x+rand()*5,y+38+rand()*76);c.stroke();
  }
  const map=new Texture(canvas);
  map.colorSpace=SRGB;map.needsUpdate=true;
  foliage=map;
  return map;
}

function treeForm(gum,close){
  const pos=[],normal=[],uv=[],rgb=[],indices=[],rand=randomStream(gum?24:51);
  const bark=new Color(gum?0xfffaff:0xc9bfaf);
  // Carry a continuous ring around the bends. Bury the first and last
  // rings in the ground, parent limb or leaf spray.
  function stem(sides,points){
    const u=new Vector(0,0,1),v=new Vector(),axis=new Vector(),n=new Vector();
    for(let i=0;i<points.length;i++){
      const [p,r]=points[i],a=points[Math.max(0,i-1)][0],b=points[Math.min(i+1,points.length-1)][0];
      axis.subVectors(b,a).normalize();
      v.crossVectors(axis,u).normalize();u.crossVectors(v,axis);
      for(let j=0;j<=sides;j++){
        const t=2*PI*j/sides,k=pos.length/3,f=r*(1+.075*cos(3*t+.6*i));
        n.copy(u).multiplyScalar(cos(t)).addScaledVector(v,sin(t));
        pos.push(p.x+n.x*f,p.y+n.y*f,p.z+n.z*f);
        normal.push(n.x,n.y,n.z);uv.push(.89+.10*j/sides,.03+.94*i/(points.length-1));
        const shade=p.y<0?.42:.92+.08*sin(5*t);
        rgb.push(bark.r*shade,bark.g*shade,bark.b*shade);
        if(i&&j<sides)indices.push(k-sides-1,k-sides,k,k,k-sides,k+1);
      }
    }
  }
  function spray(tip,a,w,h,tilt,tone){
    const k=pos.length/3,n=new Vector();
    const steps=close?2:1;
    for(let i=0;i<=1;i++)for(let j=0;j<=steps;j++){
      const x=j/steps-.5,y=i-.5;
      const reach=h*y*sin(tilt)+(j===1&&close?.18*w:0);
      pos.push(tip.x+w*x*cos(a)+reach*sin(a),tip.y+y*h*cos(tilt),
        tip.z-w*x*sin(a)+reach*cos(a));
      n.set(.23*tip.x+x*cos(a)+.34*sin(a),.5+y,.23*tip.z-x*sin(a)+.34*cos(a)).normalize();
      normal.push(n.x,n.y,n.z);uv.push((gum?.4375:0)+.4375*j/steps,i);
      const shade=tone*(.72+.44*i);
      rgb.push(shade,shade,shade);
      if(i&&j){
        const b=k+j;
        indices.push(b-1,b,b+steps,b,b+steps+1,b+steps);
      }
    }
  }
  const foot=new Vector(0,-.11,0),knee=new Vector(.07,.52,-.04);
  const fork=new Vector(gum?-.27:.18,gum?4.1:2.98,.16);
  stem(close?10:5,[[foot,.36],[knee,.225],[fork,.16]]);
  // Use the same branch tips for both levels. The distant crown keeps its
  // outline when the smaller forks and folded sprays come into view.
  for(let i=0;i<8;i++){
    const a=i*2.4+.38*rand(),r=(i===7?.32:1.48+rand()*.93)*(gum?.78:1);
    const y=(gum?5.35+i*.62:4.31+i*.32)+rand()*.52;
    const tip=new Vector(r*sin(a),y,r*cos(a));
    const base=knee.clone().lerp(fork,Math.min(1,.71+.062*i));
    const elbow=base.clone().lerp(tip,.52);
    elbow.x+=.24*cos(a);elbow.z-=.24*sin(a);elbow.y-=.23;
    const w=(gum?2.36:2.8)+.56*rand(),h=(gum?3.63:2.58)+.44*rand();
    const tone=.72+.26*rand()+.033*i;
    if(close){
      stem(5,[[base,.105],[elbow,.072],[tip,.021]]);
      const twig=tip.clone().add(new Vector(.84*cos(a),-.34,-.84*sin(a)));
      stem(4,[[elbow,.046],[twig,.012]]);
      spray(twig,a+.41,w*.79,h*.79,-.48,tone*.87);
      spray(tip,a-.69,w,h,gum?.38:1.12,tone);
    }else if(i<3)stem(3,[[base,.096],[tip,.02]]);
    spray(tip,a,w,h,-.26,tone);
    spray(tip,a+1.52,w,h,.23,tone);
  }
  const g=new Geometry();
  for(const [key,data,size] of [["position",pos,3],["normal",normal,3],["uv",uv,2],["color",rgb,3]])
    g.setAttribute(key,new Attribute(data,size));
  g.setIndex(indices);
  return g;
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
  // The normals follow the whole crown. Do not flip them on card backs.
  if(material.map)material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_begin>",
      "#include <normal_fragment_begin>\nif(vMapUv.x < .875) normal *= faceDirection;");
  };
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
      list.forEach(([[x,z],rand],i)=>{
        const olive=!type&&rand()<.26,s=.78+.57*rand();
        const width=s*(.84+.34*rand()),height=s*(olive?.82:1)*(.9+.23*rand());
        pose.rotation.y=rand()*PI*2;
        pose.position.set(x,.08,z);pose.scale.set(width,height,width*(.82+.38*rand()));
        pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
        tint.setHex(olive?0xc9d6ff:rand()<.5?0xfff6c7:0xe3f3ed).multiplyScalar(.78+rand()*.39);
        mesh.setColorAt(i,tint);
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
