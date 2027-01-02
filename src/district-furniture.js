import {Ar as Standard, Bn as Box, ti as Plane, Le as Geometry,
  se as Attribute, lr as Instances, Zt as Color, ne as Matrix, tn as Texture,
  Je as SRGB, en as DoubleSide} from "./three.js";
import {districtIronwork} from "./district-ironwork.js";

const iron=0x3d494c, steel=0xafb6b6, black=0x1e2629, cream=0xf1e6d0, white=0xffffff;
const paints={
  bench:[0xc89b6c,0xb68358,0xc5a679,0x9f785b],
  bin:[0x356761,0x455a66,0x47635b,0x656e57],
  kiosk:[0x197e7a,0xaa4739,0x3b698e,0xd49346]
};

// One sheet for printed matter. Each rectangle is in canvas pixels, top down.
const header=[8,8,1008,128], routes=[8,152,500,128], timetable=[528,152,224,344],
  paper=[768,152,224,300], poster=[8,296,304,416],
  secondPaper=[328,620,86,119],prices=[422,620,86,119],
  perforations=[528,646,360,106],litter=[906,646,98,106];
const packets=Array.from({length:12},(_,i)=>[328+i%3*61,296+Math.floor(i/3)*80,55,74]);
const timber=Array.from({length:3},(_,i)=>[528,510+44*i,484,39]);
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
  rect("#fff",0,0,1024,768);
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

  // Use the gaps between the signs for the materials that benefit most
  // from close inspection at pavement height. All artwork is deterministic.
  let seed=78531;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [i,[x,y,w,h]] of timber.entries()){
    rect(["#f8f3ef","#e6ded4","#fff8f2"][i],x,y,w,h);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    const knot=x+120+rand()*240;
    for(let k=0;k<62;k++){
      const v=rand()*h,stretch=rand()*14+17;
      c.beginPath();
      for(let u=0;u<=w+4;u+=4){
        const twist=Math.exp(-((x+u-knot)**2)/1250)*(v-19)*.36;
        c.lineTo(x+u,y+v+twist+1.4*Math.sin(u/stretch+i)+rand()*.8);
      }
      c.strokeStyle=k%4?"#70493226":"#fff8eb63";c.lineWidth=.41+rand();c.stroke();
    }
    for(const r of [12,6,2]){
      c.fillStyle="#68492e2e";c.beginPath();c.ellipse(knot,y+19,r,r*.32,0,0,Math.PI*2);c.fill();
    }
    for(const u of [x+56,x+w-56]){
      rect("#735641",u-3,y+16,6,7);rect("#cec7b6",u-2,y+17,4,4);
      rect("#736c61",u-2,y+19,4,1);
    }
    c.restore();
  }
  const [bx,by,bw,bh]=perforations;
  rect("#f9faf9",...perforations);
  for(let i=0;i<12;i++){
    const u=bx+i*30;
    rect("#999fa3",u,by,2,bh);rect("#fff",u+2,by,1,bh);
    for(let j=0;j<13;j++)for(let k=0;k<3;k++)
      rect("#4e575d",u+6+k*7,by+9+j*7,3,3);
  }
  rect("#606969",bx,by,bw,4);
  rect("#32645b",...litter);
  c.fillStyle=ivory;c.beginPath();c.arc(976,667,9,0,Math.PI*2);c.fill();
  rect(ivory,970,680,12,37);rect(ivory,968,714,6,27);rect(ivory,979,714,6,27);
  rect(ivory,940,682,35,6);rect(ivory,934,692,7,7);
  rect(ivory,918,705,39,34);rect("#32645b",923,705,29,29);
  for(const [i,[x,y,w,h]] of packets.entries()){
    const pigment=[red,"#387d78",yellow,"#396494","#f5dfb0","#885132","#8a4361","#8fb05e",
      "#ee803d","#5d7784","#c5523b","#bea75f"][i];
    const ink=i===2||i===4||i===11?navy:ivory;
    rect(pigment,x,y,w,h);rect("#0003",x,y+h-6,w,6);
    rect("#ffffff63",x,y,w,3);rect("#fff3",x+2,y,3,h);
    c.fillStyle=i%2?"#ffffff53":"#142c384d";c.beginPath();
    c.arc(x+28,y+39,16,0,Math.PI*2);c.fill();
    text(ink,["קפה","תה","מיץ","מים","חלב","קקאו"][i%6],x+27,y+37,18);
    for(let j=0;j<3;j++)rect(ink,x+10,y+54+4*j,26+7*rand(),2);
  }
  rect("#eee8dc",...secondPaper);rect("#344e65",328,620,86,25);
  text(ivory,"הבוקר",371,640,21);rect("#728a83",333,650,77,33);
  for(let i=0;i<10;i++)for(let j=0;j<2;j++)rect("#475053",333+j*40,687+i*5,35,2);
  rect("#24332f",...prices);text(ivory,"תפריט",465,643,21);
  for(const [i,label] of ["קפה","מיץ","כריך","מים"].entries()){
    text(ivory,label,481,666+19*i,15);text(yellow,[8,12,19,6][i],439,666+19*i,14);
  }
  const map=new Texture(canvas);
  map.colorSpace=SRGB;map.needsUpdate=true;
  return map;
}

// Bake once in local metres. Only the exposed faces need geometry, and
// light falloff at the base and in the cabinet survives distant shadow LOD.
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
      if(layer==="body"||layer==="paint"){
        const h=a.position.getY(i),depth=a.position.getZ(i),ny=a.normal.getY(i);
        const foot=.55+.45*Math.min(1,h/.23),underside=1+.37*Math.min(0,ny);
        const recess=draw===kiosk&&h>1&&h<2.4&&depth<-.3?.71:1;
        const shade=foot*underside*recess*(a.tone?.getX(i)??1);
        c.push(color.r*shade,color.g*shade,color.b*shade);
      }
      if(print){
        const [u,v,w,h]=print;
        uv.push((u+1+(w-2)*a.uv.getX(i))/1024,1-(v+1+(h-2)*(1-a.uv.getY(i)))/768);
      }else if(layer==="glass")uv.push(a.uv.getX(i)*g.parameters.width,a.uv.getY(i));
      else if(layer!=="light")uv.push(.989,.55);
    }
    for(const i of g.index.array)index.push(base+i);
  }
  function box(f,x,y,z,w,h,d,rx,ry,packet){
    const g=new Box(w,h,d);
    if(packet){
      // Goods sit on shelves against a solid wall. Omit their bases and
      // backs, retaining both printed sides for oblique street views.
      const n=g.attributes.normal;
      g.setIndex([...g.index.array].filter(i=>n.getY(i)>=0&&n.getZ(i)>=0));
    }
    add(f,g,x,y,z,rx,ry,packet);
  }
  function panel(art,x,y,z,w,h,ry=0,rx=0,f=art?"print":"glass"){
    add(f,new Plane(w,h),x,y,z,rx,ry,art);
  }
  function surface(pos,uv,tone,index){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(pos,3));
    g.setAttribute("uv",new Attribute(uv,2));
    g.setAttribute("tone",new Attribute(tone,1));
    g.setIndex(index);g.computeVertexNormals();
    return g;
  }
  // Turn one continuous section per material. The rolled lips, collars
  // and shoulders replace stacks of cylinders and their hidden end caps.
  function turned(f,x,z,rows,sides=10,art){
    const p=[],uv=[],tone=[],index=[];
    for(let j=0;j<rows.length;j++){
      const [y,r,t=1]=rows[j];
      for(let i=0;i<=sides;i++){
        const u=i/sides,a=2*Math.PI*(u-.5),k=p.length/3;
        p.push(Math.sin(a)*r,y,Math.cos(a)*r);uv.push(u,j/(rows.length-1));tone.push(t);
        if(i&&j){
          if(rows[j-1][1])index.push(k-sides-2,k-sides-1,k);
          if(r)index.push(k-sides-2,k,k-1);
        }
      }
    }
    const g=surface(p,uv,tone,index),n=g.attributes.normal;
    for(let j=0;j<rows.length;j++){
      const a=j*(sides+1),b=a+sides;
      const ny=n.getY(a)+n.getY(b),nz=n.getZ(a)+n.getZ(b);
      const length=Math.hypot(ny,nz)||1;
      n.setXYZ(a,0,ny/length,nz/length);n.setXYZ(b,0,ny/length,nz/length);
    }
    add(f,g,x,0,z,0,0,art);
  }
  // The narrow bevel catches the sky along the worn edges of the slats.
  function slat(f,x,y,z,width,depth,thickness,rx,i){
    const a=depth/2,b=thickness/2,e=.008;
    const shape=[[-b,-a],[-b,a],[b-e,a],[b,a-e],[b,-a+e],[b-e,-a]];
    const p=[],uv=[],tone=[],index=[];
    function point(j,s,t,u,v){
      p.push(s*width/2,...shape[j]);uv.push(u,v);tone.push(t);
    }
    for(let j=0;j<6;j++){
      const next=(j+1)%6,k=p.length/3,t=[.57,.81,1.12,1,.94,.75][j];
      const edge=j===3?1:0;
      point(j,-1,t,0,0);point(j,1,t,1,0);point(next,1,t,1,edge);point(next,-1,t,0,edge);
      index.push(k,k+1,k+2,k,k+2,k+3);
    }
    for(const s of [-1,1]){
      const k=p.length/3;
      for(let j=0;j<6;j++)point(j,s,.79,0,0);
      for(let j=1;j<5;j++)s<0?index.push(k,k+j,k+j+1):index.push(k,k+j+1,k+j);
    }
    add(f,surface(p,uv,tone,index),x,y,z,rx,0,timber[i%3]);
  }
  function awning(){
    const curve=[[2.511,.377],[2.46,.747],[2.377,.965],[2.283,1.098],[2.245,1.112],[2.132,1.112]];
    for(let j=0;j<17;j++){
      const pos=[],uv=[],tone=[],index=[];
      for(const side of [-1,1]){
        for(let i=0;i<curve.length;i++){
          const [y,z]=curve[i],k=pos.length/3;
          for(let s=0;s<2;s++){
            pos.push((j+s-8.5)*.202,y,z);
            uv.push(0,0);tone.push((side>0?1:.72)*(s?.88:1));
          }
          if(i)side>0?index.push(k-2,k,k+1,k-2,k+1,k-1):index.push(k-2,k+1,k,k-2,k-1,k+1);
        }
      }
      add(j%2?cream:"paint",surface(pos,uv,tone,index),0,0,0);
    }
  }
  draw(box,turned,panel,slat,awning);
  const parts=[];
  for(const [layer,{p,n,c,uv,index}] of layers){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(p,3));
    g.setAttribute("normal",new Attribute(n,3));
    if(c.length)g.setAttribute("color",new Attribute(c,3));
    if(uv.length)g.setAttribute("uv",new Attribute(uv,2));
    g.setIndex(index);
    parts.push({layer,g});
  }
  return parts;
}

function lamp(box,turned){
  turned(iron,0,0,[[0,.165,.56],[.057,.164],[.085,.136],[.12,.109],
    [.699,.085],[.77,.073],[.829,.065],[4.454,.042],[4.538,.048],
    [4.585,.069],[4.645,.127],[4.669,.133,.73]],8);
  turned(steel,0,0,[[.698,.086],[.71,.091],[.744,.087],[.762,.075]],8);
  box(black,0,.403,.098,.082,.282,.013,-.042);
  box(steel,0,.518,.103,.021,.014,.008);
  // Keep the diffuser centred at world y=4.85 for the street lighting pass.
  turned("light",0,0,[[4.661,.121],[4.702,.14],[4.863,.151],[4.886,.152]],10);
  turned(iron,0,0,[[4.879,.152,.7],[4.887,.169],[4.921,.167],
    [4.977,.116],[4.998,.051],[5.002,0]],10);
  for(const s of [-1,1])box(iron,s*.141,4.777,0,.015,.229,.019);
}

function bench(box,turned,panel,slat){
  for(const s of [-1,1]){
    const x=s*.704;
    box(iron,x,.024,0,.126,.048,.486);
    box(iron,x,.216,.016,.074,.37,.116,.171);
    box(iron,x,.398,.019,.076,.052,.514);
    box(iron,x,.625,-.246,.052,.529,.046,-.212);
    box(iron,x,.563,.193,.036,.219,.041,-.108);
    box(iron,x,.682,.011,.055,.041,.428);
    box(0x9f7351,x,.71,.015,.067,.023,.408);
  }
  for(let j=0;j<5;j++)slat("paint",0,.447,-.165+j*.104,1.824,.094,.05,0,j);
  for(let j=0;j<3;j++)slat("paint",0,.556+j*.131,-.175-j*.028,1.824,.114,.043,Math.PI/2-.212,j+1);
}

function bin(box,turned,panel){
  turned(black,0,0,[[0,.223],[.047,.231],[.072,.243],[.104,.247]],12);
  turned("paint",0,0,[[.091,.24,.75],[.37,.261],[.664,.28]],16,perforations);
  // The inner wall drops below the rolled rim, leaving a recessed opening.
  turned(iron,0,0,[[.647,.278],[.667,.292],[.698,.293],[.714,.277],[.712,.242],[.698,.233,.48]],12);
  turned(black,0,0,[[.7,.233,.47],[.613,.227,.21],[.57,0,.11]],12);
  for(const s of [-1,1])box(iron,s*.255,.782,0,.032,.186,.096);
  turned(steel,0,0,[[.853,.289,.59],[.867,.302],[.887,.297]],12);
  turned("paint",0,0,[[.881,.297],[.921,.261],[.945,.156],[.948,0]],12);
  panel(litter,0,.46,.269,.106,.119,0,.068,white);
}

function stop(box,turned,panel,slat){
  box(iron,0,2.389,0,3.175,.096,1.264);
  box(0xbac7c6,0,2.453,0,3.124,.044,1.219,-.018);
  box(0xf0bb3d,0,2.392,.634,3.158,.028,.012);
  box("light",-.35,2.316,.19,1.65,.034,.074);
  for(const x of [-1.466,-.46,.536,1.466]){
    box(steel,x,1.175,-.547,.057,2.35,.071);
    box(iron,x,.083,-.547,.116,.166,.11);
    box(iron,x,2.313,-.019,.061,.063,1.136);
  }
  panel(null,0,1.235,-.547,2.93,2.12);
  for(const s of [-1,1]){
    const x=1.466*s;
    box(iron,x,1.17,.422,.068,2.34,.07);
    box(steel,x,.085,.422,.101,.17,.117);
    panel(null,x,1.235,-.057,.963,2.12,s*Math.PI/2);
    box(steel,x,.18,-.055,.038,.043,.98);
  }
  box(steel,0,.183,-.547,2.93,.043,.045);
  for(const x of [-1.062,.21]){
    box(iron,x,.211,-.203,.075,.422,.22);
    box(iron,x,.413,-.192,.068,.048,.442);
  }
  for(let j=0;j<4;j++)slat(0xbb8759,-.426,.457,-.352+.108*j,1.876,.098,.048,0,j);
  box(steel,1,1.44,-.495,.638,.945,.077);
  panel(timetable,1,1.44,-.453,.573,.876);
  box(iron,1,1.926,-.466,.658,.038,.124);
  box(iron,-1.469,1.221,-.059,.074,1.339,.975);
  for(const s of [-1,1])panel(poster,-1.469+s*.04,1.221,-.059,.909,1.255,s*Math.PI/2);
  box(iron,.776,2.656,.467,1.386,.397,.075);
  panel(routes,.776,2.656,.508,1.34,.35);
}

function kiosk(box,turned,panel,slat,awning){
  box(iron,0,.067,-.19,3.18,.134,1.807);
  box("paint",0,.538,-.19,3.142,.816,1.778);
  box(0x503c32,0,1.688,-1.021,3.102,1.574,.109);
  for(const s of [-1,1]){
    const x=s*1.51;
    box("paint",x,1.672,-.187,.124,1.533,1.774);
    box(cream,x,1.682,.692,.14,1.563,.094);
    panel(poster,s*1.576,1.522,-.121,.94,1.302,s*Math.PI/2);
  }
  for(let i=0;i<11;i++)box(iron,.765,.231+i*.056,.706,1.119,.013,.022,.19);
  box(0xbb9569,0,.99,.635,3.206,.097,.753);
  box(iron,0,.932,.99,3.208,.03,.056);
  box(cream,0,2.446,-.104,3.36,.17,2.005);
  box(iron,0,2.562,-.104,3.43,.093,2.066);
  box("paint",0,2.803,.742,3.293,.409,.138);
  panel(header,0,2.803,.815,3.213,.373);
  awning();
  box("light",0,2.324,.303,2.757,.044,.087);
  const goods=[0xa34534,0xd99f32,0x40625f,0x9cc1c9,0x687740,0xd9d4bd];
  for(let j=0;j<3;j++){
    const y=1.05+j*.402;
    box(0x906c4b,0,y,-.732,2.905,.041,.47);
    box(0xc5bda8,0,y,-.49,2.899,.022,.023);
    for(let i=0;i<14;i++){
      const id=(Math.floor((i+j%2)/2)*5+j*7)%packets.length;
      const h=.173+((id*3+j)%5)*.026,w=.14+(id%3)*.016;
      box(white,(i-6.5)*.199,y+.022+h*.5,-.624+.025*Math.sin(i*5+j),
        w,h,.158,0,.065*Math.cos(i+j),packets[id]);
    }
  }
  // Tilted newspaper rack and a row of capped drinks on the serving ledge.
  box(iron,-.631,.521,.926,1.341,.832,.059,-.285);
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const x=-1.139+i*.254,y=.341+j*.355,z=1.024-j*.104;
    panel((i+j)%3?paper:secondPaper,x,y,z,.243,.337,0,-.285);
  }
  for(const y of [.174,.529])box(iron,-.631,y,1.091-(y-.174)*.294,1.331,.031,.037,-.285);
  box(black,-.95,1.289,.368,.393,.509,.033,-.162);
  panel(prices,-.95,1.289,.387,.364,.48,0,-.162);
  for(let i=0;i<6;i++){
    const x=.592+i*.132,z=.684+.021*Math.cos(2*i);
    turned(goods[i],x,z,[[1.039,.04,.62],[1.056,.049],[1.197,.048],[1.229,.043],
      [1.262,.023],[1.28,.021]],7);
    turned(i%2?iron:cream,x,z,[[1.276,.025],[1.299,.025],[1.299,0]],7);
    turned(white,x,z,[[1.086,.049],[1.188,.049]],7,packets[i]);
  }
}

function shelterGlass(){
  const glass=new Standard({color:0x7aabaa,roughness:.185,transparent:true,opacity:.265,
    side:DoubleSide,depthWrite:false});
  glass.forceSinglePass=true;
  glass.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec2 pane;\n"+shader.vertexShader.replace("#include <uv_vertex>",
      "#include <uv_vertex>\npane=uv;");
    shader.fragmentShader="varying vec2 pane;\n"+shader.fragmentShader
      .replace("#include <color_fragment>",`
        #include <color_fragment>
        // Two rows of screen-printed safety dots in metres on the glass.
        vec2 mark=vec2((fract(pane.x*12.)-.5)/12.,abs((pane.y-.453)*2.12)-.042);
        float blur=clamp(fwidth(pane.y),.001,.045);
        float print=1.-smoothstep(.016-blur,.016+blur,length(mark));
        float topShade=1.-.37*smoothstep(.82,1.,pane.y);
        diffuseColor.rgb=mix(diffuseColor.rgb*topShade,vec3(.85,.9,.88),print);
        diffuseColor.a+=.48*print+.14*(1.-smoothstep(.0,.22,pane.y));
      `)
      .replace("#include <opaque_fragment>",`
        float grazing=F_Schlick(.04,1.,saturate(dot(normal,geometryViewDir)));
        diffuseColor.a=mix(diffuseColor.a,1.,grazing);
        outgoingLight=totalDiffuse*(1.-grazing)+totalSpecular/diffuseColor.a;
        #include <opaque_fragment>
      `);
  };
  return glass;
}

export function districtFurniture(scene,props,compact,district){
  const map=props.some(p=>p.type!=="lamp")?artwork():null;
  const materials={
    body:new Standard({map,vertexColors:true,roughness:.55,metalness:.21}),
    paint:new Standard({map,vertexColors:true,roughness:.64}),
    glass:shelterGlass(),
    light:new Standard({color:0xfff6da,emissive:0xffc782,emissiveIntensity:0}),
    print:new Standard({map,emissiveMap:map,emissive:0xffefce,emissiveIntensity:0})
  };
  const batches=[],cells=new Map(),size=64;
  const reach=compact?145:220;
  function register(sites,batch,palette){
    batches.push(batch);
    for(const {x,z,yaw,seed,y=.08} of sites){
      const key=Math.floor(x/size)+":"+Math.floor(z/size);
      if(!cells.has(key))cells.set(key,[]);
      const pose=new Matrix().makeRotationY(yaw).setPosition(x,y,z);
      const shade=palette?Math.abs(Math.sin(seed*12.9898)*43758.5453):0;
      const tint=palette?.[Math.floor((shade%1)*palette.length)];
      cells.get(key).push({x,z,batch,pose,tint});
    }
  }
  for(const [type,draw] of Object.entries({lamp,bench,bin,stop,kiosk})){
    const sites=props.filter(p=>p.type===type);
    if(!sites.length)continue;
    const radius=reach*({lamp:1,bench:.56,bin:.46,stop:.84,kiosk:.84}[type]);
    const batch={range:radius*radius,meshes:[],count:0};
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
    register(sites,batch,palette);
  }
  let weather;
  if(district){
    const surfaces=districtIronwork(district,compact);
    weather=surfaces.weather;
    for(const {sites,mesh} of surfaces.models){
      register(sites,{range:(compact?42:62)**2,meshes:[mesh],matrix:mesh.instanceMatrix,count:0});
      scene.add(mesh);
    }
  }
  let lastX=Infinity,lastZ=Infinity;
  return function update({x,z},night){
    weather?.();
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
      // Upload only the nearby prefix, even when a type spans the whole city.
      b.matrix.clearUpdateRanges();
      b.matrix.addUpdateRange(0,b.count*16);
      b.matrix.needsUpdate=true;
      if(b.paint)b.paint.instanceColor.needsUpdate=true;
    }
  };
}
