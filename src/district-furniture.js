import {Ar as Standard, Bn as Box, fn as Cylinder, ti as Plane, Le as Geometry,
  se as Attribute, lr as Instances, Zt as Color, ne as Matrix, tn as Texture,
  Je as SRGB, en as DoubleSide} from "./three.js";

const iron=0x33434a, steel=0x9ba9ac, black=0x19252a, cream=0xfff1cf, white=0xffffff;
const paints={
  bench:[0xc48a54,0xa66139,0xce985c,0x996848],
  bin:[0x2b6961,0x39536b,0x457770,0x597749],
  kiosk:[0x008680,0xc5402e,0x2666a5,0xe59324]
};

// One sheet for printed matter. Each rectangle is in canvas pixels, top down.
const header=[8,8,1008,128], routes=[8,152,500,128], timetable=[528,152,224,344],
  paper=[768,152,224,300], poster=[8,296,304,416];
function artwork(){
  if(typeof document==="undefined")return null;
  const canvas=document.createElement("canvas");
  canvas.width=1024;canvas.height=768;
  const c=canvas.getContext("2d");
  function rect(color,...bounds){c.fillStyle=color;c.fillRect(...bounds);}
  function text(color,word,x,y,size){
    c.font="bold "+size+"px Arial, sans-serif";c.textAlign="center";
    c.fillStyle=color;c.fillText(word,x,y);
  }
  const navy="#122d42",ivory="#fff5da",red="#cd4130",yellow="#ffc82c";
  rect(navy,...header);
  text(ivory,"הקיוסק של רמת גן",512,102,95);
  for(const x of [71,953]){
    rect(yellow,x-32,41,64,62);rect(navy,x-23,50,46,8);
    for(let i=0;i<4;i++)rect(navy,x-22,65+i*8,44,4);
  }
  rect(yellow,...routes);
  rect(navy,30,173,82,75);rect(yellow,38,182,66,35);
  for(const x of [40,86]){rect(ivory,x,227,15,10);rect(navy,x,246,14,10);}
  text(navy,"33   61   67",316,245,70);
  rect(ivory,...timetable);rect(navy,528,152,224,54);
  text(ivory,"רמת גן",640,191,38);
  for(let j=0;j<3;j++){
    const x=568+j*70;
    rect([red,"#21849a","#6f9446"][j],x-26,220,52,32);
    text(ivory,[33,61,67][j],x,245,24);
    for(let i=0;i<12;i++){
      rect(navy,x-23,266+i*18,5,16);
      rect(navy,x-11,267+i*18,22+(j*17+i*7)%14,4);
    }
  }
  rect(ivory,...paper);rect(red,768,152,224,57);
  text(ivory,"חדשות",880,196,48);text(navy,"העיר שלנו",880,251,37);
  rect("#8dcbd4",780,262,200,98);
  for(let i=0;i<9;i++){
    const h=22+i*31%64;
    rect(i%2?navy:"#64798a",780+i*22,360-h,23,h);
  }
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)rect(navy,780+69*j,370+i*8,59,3);
  rect("#157e89",...poster);text(ivory,"קיץ בפארק",160,365,52);
  c.fillStyle=yellow;c.beginPath();c.arc(158,505,106,0,Math.PI*2);c.fill();
  for(let i=0;i<8;i++)rect(i%2?"#29aeb0":"#117886",8,528+i*14,304,6+i);
  rect(navy,8,635,304,77);text(ivory,"רמת גן",160,691,52);
  const map=new Texture(canvas);
  map.colorSpace=SRGB;map.needsUpdate=true;
  return map;
}

// Bake each model once in local metres. All pieces using the same finish
// share an indexed mesh, including the small fittings and shelf contents.
function model(draw){
  const layers=new Map(),color=new Color();
  function add(finish,g,x,y,z,rx=0,ry=0,print){
    const layer=typeof finish==="number"?"body":finish;
    if(!layers.has(layer))layers.set(layer,{p:[],n:[],c:[],uv:[],index:[]});
    const {p,n,c,uv,index}=layers.get(layer),base=p.length/3;
    g.rotateX(rx).rotateY(ry).translate(x,y,z);
    const a=g.attributes;
    p.push(...a.position.array);n.push(...a.normal.array);
    color.setHex(layer==="body"?finish:white);
    for(let i=0;i<a.position.count;i++){
      c.push(color.r,color.g,color.b);
      if(print){
        const [u,v,w,h]=print;
        uv.push((u+1+(w-2)*a.uv.getX(i))/1024,1-(v+1+(h-2)*(1-a.uv.getY(i)))/768);
      }
    }
    for(const i of g.index.array)index.push(base+i);
  }
  const box=(f,x,y,z,w,h,d,rx,ry)=>add(f,new Box(w,h,d),x,y,z,rx,ry);
  const round=(f,x,y,z,r,h,top=r,sides=10)=>add(f,new Cylinder(top,r,h,sides),x,y,z);
  const panel=(art,x,y,z,w,h,ry=0,rx=0)=>add(art?"print":"glass",new Plane(w,h),x,y,z,rx,ry,art);
  draw(box,round,panel);
  const parts=[];
  for(const [layer,{p,n,c,uv,index}] of layers){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(p,3));
    g.setAttribute("normal",new Attribute(n,3));
    if(layer==="body")g.setAttribute("color",new Attribute(c,3));
    if(uv.length)g.setAttribute("uv",new Attribute(uv,2));
    g.setIndex(index);
    parts.push({layer,g});
  }
  return parts;
}

function lamp(box,round){
  round(iron,0,.045,0,.166,.09);
  round(0x53636a,0,.42,0,.123,.68,.091);
  round(steel,0,.78,0,.109,.06,.083);
  round(iron,0,2.68,0,.079,3.78,.049,8);
  box(black,0,.41,.105,.093,.32,.019);
  box(steel,0,.535,.117,.023,.017,.009);
  round(steel,0,4.55,0,.065,.068);
  round(iron,0,4.614,0,.062,.086,.124);
  // Post-top diffuser centred at world y=4.85 for the street lighting pass.
  round("light",0,4.77,0,.119,.23,.155,12);
  round(black,0,4.906,0,.169,.052,.169,12);
  round(iron,0,4.963,0,.164,.065,.056,12);
  for(const s of [-1,1])box(iron,s*.137,4.77,0,.021,.234,.027);
}

function bench(box){
  for(const s of [-1,1]){
    const x=s*.704;
    box(iron,x,.032,0,.139,.064,.521);
    box(iron,x,.227,.016,.082,.36,.148,.17);
    box(iron,x,.395,.019,.074,.057,.522);
    box(iron,x,.631,-.247,.061,.542,.055,-.212);
    box(iron,x,.563,.192,.047,.219,.051);
    box(iron,x,.682,.011,.065,.047,.419);
    box(0x815237,x,.711,.015,.077,.023,.404);
  }
  for(let j=0;j<5;j++)box("paint",0,.45,-.165+j*.104,1.832,.055,.094);
  for(let j=0;j<3;j++){
    const y=.559+j*.132,z=-.175-j*.028;
    box("paint",0,y,z,1.832,.115,.045,-.212);
    for(const s of [-1,1])box(steel,s*.704,y,z+.024,.019,.019,.008,-.212);
  }
}

function bin(box,round){
  round(black,0,.05,0,.227,.1,.25);
  round("paint",0,.375,0,.245,.59,.282,12);
  round(iron,0,.684,0,.294,.057,.294,12);
  round(black,0,.714,0,.248,.01,.248,12);
  for(const s of [-1,1])box(iron,s*.245,.799,0,.049,.18,.142);
  round("paint",0,.914,0,.306,.075,.224,12);
  round(steel,0,.874,0,.303,.022,.303,12);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    box(iron,Math.sin(a)*.263,.376,Math.cos(a)*.263,.022,.556,.019,.062,a);
  }
  box(cream,0,.505,.274,.12,.103,.019);
  box(0x267765,0,.502,.286,.051,.053,.009);
}

function stop(box,round,panel){
  box(iron,0,2.389,0,3.175,.109,1.274);
  box(0xbac7c6,0,2.46,0,3.125,.05,1.219);
  box(0xeab537,0,2.392,.641,3.158,.048,.012);
  box("light",-.35,2.316,.19,1.65,.045,.09);
  for(const x of [-1.466,-.46,.536,1.466]){
    box(steel,x,1.175,-.547,.071,2.35,.079);
    box(iron,x,.083,-.547,.116,.166,.11);
    box(iron,x,2.313,-.019,.061,.063,1.136);
  }
  panel(null,0,1.235,-.547,2.93,2.12);
  for(const s of [-1,1]){
    const x=1.466*s;
    box(iron,x,1.17,.422,.074,2.34,.078);
    panel(null,x,1.235,-.057,.963,2.12,s*Math.PI/2);
    for(const y of [.18,1.067,1.159])box(steel,x,y,-.055,.038,.027,.98);
  }
  for(const y of [.183,1.067,1.159])box(steel,0,y,-.547,2.93,.027,.045);
  for(const x of [-1.062,.21]){
    box(iron,x,.211,-.203,.075,.422,.22);
    box(iron,x,.413,-.192,.068,.048,.442);
  }
  for(let j=0;j<4;j++)box(0xab7440,-.426,.465,-.352+.108*j,1.876,.059,.098);
  box(iron,1,1.44,-.495,.638,.945,.077);
  panel(timetable,1,1.44,-.453,.573,.876);
  box(iron,-1.469,1.221,-.059,.074,1.339,.975);
  for(const s of [-1,1])panel(poster,-1.469+s*.04,1.221,-.059,.909,1.255,s*Math.PI/2);
  box(iron,.776,2.656,.467,1.386,.397,.075);
  panel(routes,.776,2.656,.508,1.34,.35);
}

function kiosk(box,round,panel){
  box(iron,0,.067,-.19,3.18,.134,1.807);
  box("paint",0,.538,-.19,3.142,.816,1.778);
  box(0x503c32,0,1.688,-1.021,3.102,1.574,.109);
  for(const s of [-1,1]){
    const x=s*1.51;
    box("paint",x,1.672,-.187,.124,1.533,1.774);
    box(cream,x,1.682,.692,.14,1.563,.094);
    panel(poster,s*1.576,1.522,-.121,.94,1.302,s*Math.PI/2);
  }
  for(let i=0;i<15;i++)box(iron,0,.192+i*.05,.706,2.65,.012,.022);
  box(0xc89965,0,.99,.635,3.206,.097,.753);
  box(iron,0,.932,.99,3.208,.03,.056);
  box(cream,0,2.446,-.104,3.36,.17,2.005);
  box(iron,0,2.562,-.104,3.43,.093,2.066);
  box("paint",0,2.803,.742,3.293,.409,.138);
  panel(header,0,2.803,.815,3.213,.373);
  for(let j=0;j<17;j++){
    const x=(j-8)*.202,f=j%2?cream:"paint";
    box(f,x,2.381,.726,.202,.042,.817,.286);
    box(f,x,2.201,1.109,.202,.157,.042);
  }
  box("light",0,2.324,.303,2.757,.044,.087);
  const goods=[0xd44032,0xe8b234,0x447672,0x9dc6c8,0x60943c,0xf6e4c5];
  for(let j=0;j<3;j++){
    const y=1.05+j*.402;
    box(0x916a45,0,y,-.732,2.905,.046,.47);
    for(let i=0;i<15;i++){
      const h=.17+((i*3+j)%5)*.029;
      box(goods[(i+2*j)%6],(i-7)*.185,y+.023+h*.5,-.621,.155,h,.181);
    }
  }
  // Tilted newspaper rack and a row of capped drinks on the serving ledge.
  box(iron,-.631,.521,.926,1.341,.832,.059,-.285);
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const x=-1.139+i*.254,y=.341+j*.355,z=1.024-j*.104;
    panel(paper,x,y,z,.243,.337,0,-.285);
  }
  for(let i=0;i<6;i++){
    const x=.592+i*.132;
    round(goods[i],x,1.158,.691,.049,.234,.047,7);
    round(cream,x,1.207,.691,.05,.058,.05,7);
    round(black,x,1.297,.691,.027,.046,.027,7);
  }
}

export function districtFurniture(scene,props,compact){
  const map=props.some(p=>p.type==="stop"||p.type==="kiosk")?artwork():null;
  const materials={
    body:new Standard({vertexColors:true,roughness:.68}),
    paint:new Standard({roughness:.58}),
    glass:new Standard({color:0x77b7bb,roughness:.18,transparent:true,opacity:.29,
      side:DoubleSide,depthWrite:false}),
    light:new Standard({color:0xfff6da,emissive:0xffc782,emissiveIntensity:0}),
    print:new Standard({map,emissiveMap:map,emissive:0xffefce,emissiveIntensity:0})
  };
  materials.glass.forceSinglePass=true;
  const batches=[],cells=new Map(),size=64;
  const reach=compact?145:220;
  for(const [type,draw] of Object.entries({lamp,bench,bin,stop,kiosk})){
    const sites=props.filter(p=>p.type===type);
    if(!sites.length)continue;
    const radius=reach*({lamp:1,bench:.56,bin:.46,stop:.84,kiosk:.84}[type]);
    const batch={range:radius*radius,meshes:[],count:0};
    batches.push(batch);
    for(const {layer,g} of model(draw)){
      const mesh=new Instances(g,materials[layer],sites.length);
      mesh.name="District "+type+" "+layer;
      mesh.castShadow=mesh.receiveShadow=layer==="body"||layer==="paint";
      mesh.visible=mesh.frustumCulled=false;
      // Every finish uses the exact same dense prefix of world transforms.
      if(batch.matrix)mesh.instanceMatrix=batch.matrix;
      else batch.matrix=mesh.instanceMatrix;
      if(layer==="paint")batch.paint=mesh;
      batch.meshes.push(mesh);
      scene.add(mesh);
    }
    const palette=paints[type]?.map(value=>new Color(value));
    for(const {x,z,yaw,seed} of sites){
      const key=Math.floor(x/size)+":"+Math.floor(z/size);
      if(!cells.has(key))cells.set(key,[]);
      const pose=new Matrix().makeRotationY(yaw).setPosition(x,.08,z);
      const shade=Math.abs(Math.sin(seed*12.9898)*43758.5453);
      const tint=palette?.[Math.floor((shade%1)*palette.length)];
      cells.get(key).push({x,z,batch,pose,tint});
    }
  }
  let lastX=Infinity,lastZ=Infinity;
  return function update({x,z},night){
    materials.light.emissiveIntensity=night?4.8:0;
    materials.print.emissiveIntensity=night?.54:0;
    if((x-lastX)**2+(z-lastZ)**2<4)return;
    lastX=x;lastZ=z;
    for(const batch of batches)batch.count=0;
    for(let u=Math.floor((x-reach)/size);u<=Math.floor((x+reach)/size);u++){
      for(let v=Math.floor((z-reach)/size);v<=Math.floor((z+reach)/size);v++){
        const cell=cells.get(u+":"+v);
        if(!cell)continue;
        for(const site of cell){
          const b=site.batch;
          if((site.x-x)**2+(site.z-z)**2>b.range)continue;
          b.meshes[0].setMatrixAt(b.count,site.pose);
          if(b.paint)b.paint.setColorAt(b.count,site.tint);
          b.count++;
        }
      }
    }
    for(const b of batches){
      for(const mesh of b.meshes){
        mesh.count=b.count;
        mesh.visible=b.count>0;
      }
      if(!b.count)continue;
      b.matrix.needsUpdate=true;
      if(b.paint)b.paint.instanceColor.needsUpdate=true;
    }
  };
}
