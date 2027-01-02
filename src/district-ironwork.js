import {Ar as Standard, Le as Geometry, se as Attribute, lr as Instances,
  tn as Texture, Je as SRGB} from "./three.js";
import {rain} from "./rain.js";

const paths=new Set(["path","footway","cycleway","steps"]);
const cell=x=>Math.floor(x/32);
const key=(a,b)=>4096*a+b;
const clamp=(t,max)=>Math.max(0,Math.min(max,t));
const halfX=.655, halfZ=.745;

// Short local queries keep the long ways cheap. Distances are measured from
// the surveyed centre line, including at the rounded ends of a segment.
function distance(s,x,z){
  const a=x-s.x,b=z-s.z,d=clamp(a*s.dx+b*s.dz,s.length);
  return Math.sqrt((a-s.dx*d)**2+(b-s.dz*d)**2);
}

export function surfaceSites(map){
  const cells=new Map(),roads=[],nodes=new Map(),pits=[],covers=[],grates=[];
  // Use the same decimetre snap as the painted road junctions.
  function link(x,z,radius){
    const k=Math.round(x*10)*1000000+Math.round(z*10);
    if(!nodes.has(k))nodes.set(k,{count:0,radius:0});
    const node=nodes.get(k);
    node.count++;
    node.radius=Math.max(node.radius,radius);
    return node;
  }
  for(const {points,width,kind} of map.roads){
    const path=paths.has(kind),radius=width*.5,reach=radius+7;
    let along=0;
    const road=[];
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],length=Math.hypot(u-x,v-z);
      if(length<.01)continue;
      const seg={road,x,z,dx:(u-x)/length,dz:(v-z)/length,length,radius,along,path};
      if(!path){seg.a=link(x,z,radius);seg.b=link(u,v,radius);}
      road.push(seg);
      for(let a=cell(Math.min(x,u)-reach);a<=cell(Math.max(x,u)+reach);a++)
        for(let b=cell(Math.min(z,v)-reach);b<=cell(Math.max(z,v)+reach);b++){
          const k=key(a,b);
          if(!cells.has(k))cells.set(k,[]);
          cells.get(k).push(seg);
        }
      along+=length;
    }
    if(!path&&width>=5&&along>12)roads.push(road);
  }
  const near=(x,z)=>cells.get(key(cell(x),cell(z)))||[];

  // The imported row is 77 cm beyond the back of the raised sidewalk, on
  // the lower concrete apron. Trees in parks and private gardens stay bare.
  for(const [x,z,seed] of map.trees){
    const y=map.height(x,z);
    if(y!==.08&&y!==.225)continue;
    let front,error=.2;
    for(const s of near(x,z)){
      if(s.path)continue;
      const fromCurb=distance(s,x,z)-s.radius,walk=s.radius>=3.75?2.3:1.75;
      const delta=Math.abs(fromCurb-(y===.08?walk+.77:walk*.5));
      if(delta<error){front=s;error=delta;}
    }
    if(!front||map.built(x,z,1.08))continue;
    const {dx,dz}=front;
    let clear=true;
    for(let i=-1;i<=1&&clear;i++)for(let j=-1;j<=1;j++){
      if(!i&&!j)continue;
      const a=x+i*halfX*dz+j*halfZ*dx,b=z-i*halfX*dx+j*halfZ*dz;
      if(map.height(a,b)!==y||map.obstacle(a,b,.19)){clear=false;break;}
    }
    if(clear)pits.push({x,z,y,yaw:Math.atan2(dx,dz)+(seed%2)*Math.PI,seed});
  }

  // Keep fittings off the crown paint, the junction arrows, crosswalks
  // and stop bars. Carry the spacing across short sections of a bend.
  for(const road of roads){
    const first=road[0],last=road.at(-1),end=last.along+last.length;
    const phase=Math.sin(first.x*.37+first.z*.29);
    const junctions=[];
    for(const s of road)if(s.a.count>=3)junctions.push({at:s.along,r:s.a.radius});
    if(last.b.count>=3)junctions.push({at:end,r:last.b.radius});
    for(const drain of [true,false]){
      const step=drain?20.6:26.5,offset=(drain?8:12)+phase*1.5;
      let i=0;
      for(let n=0;offset+n*step<end-1;n++){
        const at=offset+n*step+Math.sin(n*47+phase);
        while(i+1<road.length&&road[i+1].along<at)i++;
        const s=road[i],d=at-s.along;
        if(Math.min(d,s.length-d)<.85)continue;
        if(junctions.some(j=>Math.abs(j.at-at)<j.r+(s.radius>=4.4?14:8.25)))continue;
        const side=drain?(n%2?1:-1):phase<0?-1:1;
        const across=side*(drain?s.radius-.285:.87);
        const x=s.x+d*s.dx+across*s.dz,z=s.z+d*s.dz-across*s.dx;
        if(map.height(x,z)!==.103||map.built(x,z,.6)||map.obstacle(x,z,.44))continue;
        if(near(x,z).some(q=>q.road!==road&&distance(q,x,z)<q.radius+(q.path?.56:2.5)))continue;
        const yaw=Math.atan2(s.dx,s.dz)+(drain?0:Math.sin(n+phase)*1.2);
        (drain?grates:covers).push({x,z,y:.1055,yaw});
      }
    }
  }
  return {pits,covers,grates};
}

// Soil, four concrete curbs, a cast lid and a slotted inlet share one
// mipmapped sheet. The raised edges double as a height field on the iron.
const width=768,height=384;
function surfaceAtlas(){
  if(typeof document==="undefined")return null;
  const canvas=document.createElement("canvas");
  canvas.width=width;canvas.height=height;
  const c=canvas.getContext("2d");
  let seed=77473;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function box(fill,x,y,w,h){c.fillStyle=fill;c.fillRect(x,y,w,h);}
  function disk(fill,x,y,r){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  box("#322d27",0,0,width,height);
  box("#a99d88",0,0,348,height);
  // Recessed soil with bits of bark, pale gravel and dry olive leaves.
  c.save();c.beginPath();c.rect(33,33,270,318);c.clip();
  box("#584334",24,24,290,336);
  const litter=["#392619","#74604c","#8c7154","#634f38","#49352b","#90734b"];
  for(let i=0;i<2400;i++){
    const x=33+rand()*270,y=33+rand()*318,r=1+rand()**3*7;
    c.fillStyle=litter[i%litter.length];
    c.beginPath();c.ellipse(x,y,r,r*(.22+rand()*.51),rand()*3.14,0,6.29);c.fill();
  }
  for(let i=0;i<40;i++){
    const x=33+rand()*270,y=33+rand()*318;
    c.save();c.translate(x,y);c.rotate(rand()*6.28);
    for(const [h,tone] of [[1,"#1e140f"],[0,i%2?"#9b873f":"#bd8d44"]]){
      c.fillStyle=tone;c.beginPath();c.moveTo(-12,h);
      c.quadraticCurveTo(-1,-5+h,10,h);c.quadraticCurveTo(2,6+h,-12,h);c.fill();
    }
    box("#e1c17d",-8,0,15,.67);c.restore();
  }
  const shade=c.createRadialGradient(168,192,45,168,192,138);
  shade.addColorStop(0,"#150c09e8");shade.addColorStop(1,"#261b0e00");
  box(shade,0,0,340,height);
  c.restore();
  // Mortar joints and a weathered edge around the soil.
  for(const [x,y,w,h] of [[8,8,320,368],[33,33,270,318]]){
    c.lineWidth=4;c.strokeStyle="#4f4437";c.strokeRect(x,y,w,h);
    c.lineWidth=2;c.strokeStyle="#d4c9b5";c.strokeRect(x+3,y+3,w-6,h-6);
  }
  for(const x of [32,302])for(const y of [8,350])box("#4a4136",x,y,3,26);
  for(const x of [8,302])box("#4a4136",x,191,26,3);
  // Give each vertical face its own strip, with seams matching the rim.
  box("#aaa396",360,290,400,85);
  box("#524a3c",549,290,3,41);
  for(const x of [414,684])box("#524a3c",x,331,3,44);

  // Cast concentric rings, alternating ribs, lifting eyes and a foundry mark.
  const cx=492,cy=148;
  for(const [r,tone] of [[132,"#29251f"],[124,"#847c6d"],[119,"#595349"],
    [113,"#211f1e"],[108,"#999282"],[105,"#56534e"],[84,"#736e65"],
    [80,"#45433f"],[39,"#24221f"],[36,"#898272"],[33,"#595550"]])disk(tone,cx,cy,r);
  for(let j=0;j<3;j++){
    const count=[22,30,42][j];
    for(let i=0;i<count;i++){
      c.save();c.translate(cx,cy);c.rotate((i+j*.5)*Math.PI*2/count);
      c.translate(51+j*22,0);c.rotate(j%2?-.47:.47);
      box("#2a2926",-9,-2,18,8);box("#938d7e",-9,-4,18,6);box("#696660",-8,-2,16,5);
      c.restore();
    }
  }
  for(const x of [cx-70,cx+70]){
    disk("#998d7b",x,cy,11);disk("#222220",x,cy,9);
    box("#100f0e",x-4,cy-5,8,9);
  }
  c.font="bold 15px Arial";c.textAlign="center";
  for(const y of [cy+6,cy+4]){
    c.fillStyle=y===cy+6?"#282421":"#b0a68f";c.fillText("ניקוז",cx,y);
  }
  for(const [inset,tone] of [[0,"#322c26"],[3,"#938575"],[6,"#514b43"],
    [11,"#2a2825"],[15,"#797468"],[17,"#56534c"]])
    box(tone,638+inset,28+inset,112-inset*2,208-inset*2);
  for(let j=0;j<10;j++)for(const x of [657,697]){
    const y=47+j*17;
    box("#948974",x,y+2,34,11);box("#171818",x,y,34,11);box("#302e29",x+1,y,32,3);
  }
  for(const x of [646,742])for(const y of [36,228]){
    disk("#24211d",x,y,4);disk("#918571",x,y,2.5);
  }
  const pixels=c.getImageData(0,0,width,height),p=pixels.data;
  for(let i=0;i<p.length;i+=4){
    const grain=24*(rand()+rand()-1);
    p[i]+=grain;p[i+1]+=grain;p[i+2]+=grain;
  }
  c.putImageData(pixels,0,0);
  const map=new Texture(canvas);
  map.colorSpace=SRGB;map.anisotropy=4;map.needsUpdate=true;
  return map;
}

function fitting(kind){
  const positions=[],uv=[],colors=[],indices=[];
  function vertex(x,y,z,u,v,tone=1){
    positions.push(x,y,z);uv.push(u/width,1-v/height);colors.push(tone,tone,tone);
  }
  function quad(){
    const k=positions.length/3-4;
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  const signs=[[-1,-1],[-1,1],[1,1],[1,-1]];
  if(kind==="pit"){
    // Separate normals at each bevel. Keep the soil just beneath the
    // existing contact shadow and the lip below the raised sidewalk.
    function corner(i,[inset,y,tone],side){
      const [sx,sz]=signs[i];
      const x=sx*(halfX-inset),z=sz*(halfZ-inset);
      if(side===undefined)vertex(x,y,z,168+x*160/halfX,192+z*184/halfZ,tone);
      else vertex(x,y,z,550+(side?x*160/halfX:z*184/halfZ),(side?366:326)-y*240,tone);
    }
    const rows=[[0,0,.38],[.004,.095,.84],[.014,.106,1.08],
      [.086,.106,1],[.098,.096,.75],[.104,.003,.45]];
    for(let j=1;j<rows.length;j++)for(let i=0;i<4;i++){
      const k=(i+1)%4,side=j===1||j===5?i%2:undefined;
      corner(i,rows[j-1],side);corner(k,rows[j-1],side);
      corner(k,rows[j],side);corner(i,rows[j],side);quad();
    }
    for(let i=0;i<4;i++)corner(i,[.104,.003,1]);
    quad();
  }else if(kind==="cover"){
    vertex(0,0,0,492,148);
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,x=Math.sin(a),z=Math.cos(a);
      vertex(x*.342,0,z*.342,492+x*132,148+z*132);
      indices.push(0,i+1,(i+1)%32+1);
    }
  }else{
    for(const [x,z] of signs)vertex(x*.19,0,z*.353,694+x*56,132+z*104);
    quad();
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(positions,3));
  g.setAttribute("uv",new Attribute(uv,2));
  g.setAttribute("color",new Attribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

export function districtIronwork(map,compact){
  const {pits,covers,grates}=surfaceSites(map);
  const atlas=surfaceAtlas(),models=[];
  const stone=new Standard({map:atlas,vertexColors:true,roughness:.93});
  const iron=new Standard({map:atlas,roughness:.68,metalness:.44,bumpMap:compact?null:atlas,
    bumpScale:.003,polygonOffset:true,polygonOffsetUnits:-4});
  for(const [sites,kind] of [[pits,"pit"],[covers,"cover"],[grates,"grate"]]){
    if(!sites.length)continue;
    const mesh=new Instances(fitting(kind),kind==="pit"?stone:iron,sites.length);
    mesh.name="District "+kind;
    mesh.receiveShadow=true;
    mesh.frustumCulled=mesh.visible=false;
    models.push({sites,mesh});
  }
  return {models,weather(){
    stone.color.setScalar(rain.value?.66:1);
    iron.roughness=rain.value?.34:.68;
    iron.color.setScalar(rain.value?.72:1);
  }};
}
