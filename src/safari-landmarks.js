import { Ar as Standard, Bn as Box, fn as Cylinder, Pi as Sphere, ti as Plane,
  Ms as Shape, br as ShapeGeometry, dt as Point, Le as Geometry, se as Attribute,
  Zt as Color, tn as Texture, Je as SRGB, de as Mesh, on as Group } from "./three.js";

const {PI,sin,cos}=Math, sides=[-1,1];
const timber=0x805039, cedar=0xae7450, dark=0x382b26, steel=0x41534c, green=0x335c50,
  sand=0xcdb78e, brass=0x9d8e6e, white=0xffffff, ivory=0xfff0ca, charcoal=0x252f30;

// One shared sheet. The unprinted pieces sample the white swatch at bottom right.
const welcome=[8,8,1264,184], tickets=[8,204,480,104], cafe=[500,204,480,104],
  lookout=[992,204,480,104], zoo=[8,320,384,104], picnic=[404,320,384,104],
  exit=[800,320,384,104], menu=[1290,8,224,184], glass=[1196,320,328,184],
  grain=[8,436,1168,68], plaza=[8,516,992,496], earth=[1016,516,504,252],
  yellow=[1016,780,440,128];

function artwork(){
  if(typeof document==="undefined")return null;
  const canvas=document.createElement("canvas");
  canvas.width=1536;canvas.height=1024;
  const c=canvas.getContext("2d");
  let seed=771;
  const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
  function rect(color,...r){c.fillStyle=color;c.fillRect(...r);}
  function text(color,str,x,y,size,width){
    c.fillStyle=color;c.font="bold "+size+"px Arial, sans-serif";
    c.textAlign="center";c.fillText(str,x,y,width);
  }
  const cream="#fff9e9",brown="#532c1e",gold="#ffbc37";
  rect("#fff",0,0,1536,1024);
  rect("#948567",...welcome);
  for(let i=0;i<500;i++)rect(i%2?"#ffedcc12":"#382b220e",8+random()*1256,8,random()*6,184);
  c.shadowColor="#35291ec9";c.shadowOffsetY=4;c.shadowBlur=4;
  text(cream,"ספארי",805,117,161,505);
  text(cream,"سفاري",430,68,79,330);
  text(cream,"SAFARI",458,122,64,300);
  text(cream,"WELCOME   •   RAMAT GAN",370,171,35,505);
  text(cream,"ברוכים הבאים   •   רמת גן",906,171,40,495);
  c.shadowColor="transparent";
  function board([x,y,w,h],bg,he,en,color=cream,direction=false){
    rect(bg,x,y,w,h);
    const mid=x+w/2-(direction?43:0),top=y+(h-104)/2;
    text(color,he,mid,top+54,58,w-(direction?119:30));
    text(color,en,mid,top+91,32,w-(direction?110:24));
  }
  board(tickets,"#294939","ספארי  •  כרטיסים","SAFARI   /   TICKETS","#ff9639");
  board(cafe,"#984629","קפה ספארי","SAFARI CAFÉ");
  board(lookout,"#3a5445","תצפית","OBSERVATION DECK");
  board(zoo,"#264e40","גן החיות","ZOO",cream,true);
  board(picnic,"#a65031","פיקניק","PICNIC",cream,true);
  board(exit,"#56412f","יציאה","EXIT",cream,true);
  board(yellow,gold,"ספארי רמת גן","RAMAT GAN SAFARI",brown);
  rect("#243936",...menu);
  text(gold,"תפריט",1402,47,38,180);
  for(const [i,line] of ["קפה    Coffee","גלידה    Ice cream","מים    Water","מיץ    Juice"].entries())
    text(cream,line,1402,82+i*32,23,190);
  const reflection=c.createLinearGradient(0,320,0,504);
  reflection.addColorStop(0,"#283637");reflection.addColorStop(.42,"#729192");
  reflection.addColorStop(.51,"#425b56");reflection.addColorStop(1,"#1c302f");
  rect(reflection,...glass);
  for(let i=0;i<17;i++)rect("#132b3038",1196+random()*300,337,random()*19,162);
  c.fillStyle="#d7f9ff24";c.fill(new Path2D("M1334 320H1382L1270 504H1222Z M1391 320H1406L1294 504H1279Z"));
  rect("#f7e8d2",...grain);
  for(let i=0;i<480;i++){
    rect(i%3?"#5428111c":"#fffdf933",8+random()*868,436+random()*66,random()*300,random()*1.8);
  }
  paintPlaza(c,rect,random);
  paintGlobe(c,rect);
  const map=new Texture(canvas);
  map.colorSpace=SRGB;map.needsUpdate=true;map.anisotropy=4;
  return map;
}

function paintPlaza(c,rect,random){
  const [x,y,w,h]=plaza;
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect("#826f60",0,0,w,h);
  for(let row=0;row<48;row++)for(let i=-1;i<48;i++){
    const tint=143+Math.floor(random()*28);
    rect("rgb("+tint+","+(tint-8)+","+(tint-19)+")",(i+row%2*.5)*w/48,row*h/48,w/48-.7,h/48-.7);
  }
  // Soft shade stays under the roof even on the mobile shadow setting.
  const shade=c.createLinearGradient(0,55,0,463);
  shade.addColorStop(0,"#27182400");shade.addColorStop(.35,"#2718246e");
  shade.addColorStop(.8,"#27182457");shade.addColorStop(1,"#27182400");
  rect(shade,0,55,w,408);
  c.translate(w*(.5+7.5/24),h*(.5-3.65/12));
  c.strokeStyle="#fff8da";c.lineWidth=2;
  for(const r of [44,66,72]){
    c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke();
  }
  for(let i=0;i<32;i++){
    c.rotate(PI/16);rect("#fff8da",-1,52,2,i%4?12:26);
    if(i%4===0){c.beginPath();c.moveTo(-10,37);c.lineTo(0,i%8?68:88);c.lineTo(10,37);c.stroke();}
  }
  c.restore();
}

function paintGlobe(c,rect){
  const [x,y,w,h]=earth;
  c.save();c.translate(x,y);c.scale(w/360,h/180);rect("#62b4d3",0,0,360,180);
  c.translate(180,90);c.fillStyle="#829549";c.strokeStyle="#455e37";c.lineWidth=1.4;
  for(const path of [
    "M-17 -14L-5 -36 13 -37 32 -31 44 -12 51 -12 42 1 40 14 33 21 28 33 18 35 11 17 8 2 0 -5 -11 -5Z",
    "M-10 -36L-8 -44 1 -44 -5 -49 12 -54 6 -60 26 -71 41 -67 60 -71 100 -75 128 -70 176 -65 164 -56 142 -50 120 -25 108 -18 105 4 96 -14 87 -20 77 -8 68 -24 56 -26 52 -14 42 -12 33 -30 29 -40 21 -38 13 -45 5 -43Z",
    "M-167 -65L-145 -71 -106 -70 -74 -62 -53 -53 -65 -44 -80 -32 -81 -25 -96 -19 -79 -7 -86 -9 -106 -19 -122 -40 -133 -55 -155 -58Z",
    "M-80 -8L-61 -10 -49 0 -35 6 -48 25 -55 33 -67 55 -74 43 -71 21 -81 4Z",
    "M113 22L132 12 138 17 144 11 154 25 146 38 130 32 114 35Z",
    "M-73 -78L-42 -83 -19 -76 -45 -60Z M46 25L50 14 45 20Z M95 -5L105 6 116 8Z"
  ]){const land=new Path2D(path);c.fill(land);c.stroke(land);}
  for(let i=-180;i<180;i+=15)rect("#fffddd40",i,-90,.48,180);
  for(let i=-75;i<90;i+=15)rect("#fffddd40",-180,i,360,.48);
  c.restore();
}

// Bake just once per kind. The roof, posts, sculpture faces and fittings share
// one indexed geometry. Printed signs and lamp diffusers share the second.
function model(draw,compact){
  const layers=new Map(),color=new Color();
  function add(g,tint,x,y,z,print,lit=false){
    if(!layers.has(lit))layers.set(lit,{position:[],normal:[],uv:[],rgb:[],index:[]});
    const {position,normal,uv,rgb,index}=layers.get(lit),base=position.length/3;
    g.translate(x,y,z);
    const a=g.attributes;
    color.setHex(tint);
    position.push(...a.position.array);normal.push(...a.normal.array);
    for(let i=0;i<a.position.count;i++){
      rgb.push(color.r,color.g,color.b);
      if(print){
        const [u,v,w,h]=print;
        uv.push((u+2+(w-4)*a.uv.getX(i))/1536,1-(v+2+(h-4)*(1-a.uv.getY(i)))/1024);
      }else uv.push(.972,.064);
    }
    for(const i of g.index.array)index.push(base+i);
  }
  function box(color,x,y,z,w,h,d,rx=0,rz=0,print){
    add(new Box(w,h,d).rotateX(rx).rotateZ(rz),color,x,y,z,print);
  }
  function plank(color,x,y,z,w,h,d,rx=0,rz=0){box(color,x,y,z,w,h,d,rx,rz,grain);}
  function post(color,x,y,z,r,h,top=r){
    add(new Cylinder(top,r,h,compact?7:10),color,x,y,z);
  }
  function panel(art,x,y,z,w,h,yaw=PI,rx=0){
    add(new Plane(w,h).rotateX(rx).rotateY(yaw),white,x,y,z,art,art!==glass&&art!==plaza);
  }
  function lamp(x,y,z,w=.48){
    box(charcoal,x,y,z,w+.08,.105,.24);
    add(new Box(w,.072,.19),ivory,x,y-.067,z,null,true);
  }
  draw({add,box,plank,post,panel,lamp,compact});
  const parts=[];
  for(const [lit,{position,normal,rgb,uv,index}] of layers){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(position,3));
    g.setAttribute("normal",new Attribute(normal,3));
    g.setAttribute("color",new Attribute(rgb,3));
    g.setAttribute("uv",new Attribute(uv,2));
    g.setIndex(index);g.computeBoundingSphere();
    parts.push({g,lit});
  }
  return parts;
}

// Thin metal cut-outs stand above the fascia on either side of the welcome board.
function animals({add}){
  function cutout(x,outline){
    const shape=new Shape(outline.map(([u,v])=>new Point(u,v)));
    add(new ShapeGeometry(shape).rotateY(PI),brass,x,5.03,-1.345);
    const back=new Shape(outline.map(([u,v])=>new Point(-u,v)));
    add(new ShapeGeometry(back),brass,x,5.03,-1.31);
  }
  // Elephant with a curled trunk, tusk and a sloping back.
  cutout(-8.55,[[-1.35,0],[-1.49,.21],[-1.55,.67],[-1.5,1.13],[-1.66,.94],
    [-1.85,.89],[-1.51,1.27],[-1.6,1.53],[-1.48,1.9],[-1.22,2.07],[-.71,2.1],
    [-.42,2.02],[.37,2.04],[.93,1.95],[1.24,1.72],[1.4,1.17],[1.44,.5],
    [1.55,.03],[1.17,0],[.94,.65],[.84,.68],[.89,.02],[.53,0],[.39,.66],
    [-.17,.73],[-.52,.86],[-.56,.03],[-.96,0],[-.92,.91],[-1.12,.94],
    [-1.26,.46],[-1.2,.25],[-1.09,.39],[-1.06,.13],[-1.13,.02]]);
  cutout(7.25,[[-.94,0],[-.83,.32],[-.5,.46],[-.13,.57],[.01,.77],[.08,1.99],
    [-.06,2.23],[.13,2.16],[.13,2.34],[.21,2.35],[.25,2.2],[.36,2.32],
    [.43,2.28],[.4,2.12],[.69,1.85],[.64,1.73],[.47,1.72],[.28,1.8],
    [.38,.8],[.54,.56],[.58,0]]);
  cutout(9.28,[[-.56,0],[-.61,.34],[-.88,.56],[-.77,.68],[-.55,.67],
    [-.46,.56],[-.22,.59],[.03,.55],[.27,.34],[.48,.4],[.46,.7],
    [.24,1.08],[.22,1.37],[.4,1.58],[.65,1.55],[.77,1.41],[.71,1.18],
    [.59,1.36],[.46,1.34],[.43,1.19],[.67,.74],[.7,.4],[.54,.17],[.32,0]]);
}

function globe({add,post,box,compact}){
  const x=7.5,z=-3.65;
  post(steel,x,.106,z,.38,.18,.3);
  post(steel,x,.23,z,.105,.3);
  add(new Sphere(.86,compact?20:36,compact?12:24).rotateY(1.24).rotateZ(-.34),
    white,x,1.23,z,earth);
  // Meridian cradle and axle.
  const count=compact?18:32;
  for(let i=0;i<count;i++){
    const a=(i+.5)*PI*2/count;
    box(steel,x+.966*sin(a),1.23-.966*cos(a),z,6.12/count,.05,.093,0,a);
  }
  box(steel,x,1.23,z,.055,2.02,.055,0,-.34);
}

function booth({box,post,panel,plank,lamp,compact},x){
  box(dark,x,.53,0,3.64,1.06,3.42);
  box(steel,x,.16,0,3.8,.24,3.6);
  for(let i=0;i<6;i++)plank(i%3?timber:cedar,x,.35+i*.125,0,3.7,.116,3.48);
  box(charcoal,x,1.65,0,3.53,1.26,3.35);
  for(const s of sides){
    panel(glass,x,1.65,s*1.69,3.53,1.21,s===1?0:PI);
    panel(glass,x+s*1.78,1.65,0,3.36,1.21,s*PI/2);
    box(steel,x+s*1.82,1.65,0,.14,1.3,.079);
    for(const dx of [-1.78,-.64,.64,1.78])box(dark,x+dx,1.66,s*1.715,.092,1.38,.095);
    box(sand,x,1.065,s*1.79,3.79,.082,.4);
    box(dark,x,2.26,s*1.78,3.86,.115,.13);
    if(!compact){
      post(steel,x+s*1.85,1.23,-1.8,.055,2.43);
      for(let i=0;i<3;i++)box(0xce4e38,x+s*(.37+.58*i),.113,-1.894,.47,.13,.026);
    }
  }
  plank(timber,x,2.49,0,3.93,.43,3.85);
  box(steel,x,2.79,0,4.32,.18,4.24);
  for(const s of sides){
    box(green,x,3.07,s*1.12,4.4,.085,2.37,s*.22);
    if(!compact)for(let i=-7;i<=7;i++)box(0x58766a,x+i*.299,3.12,s*1.12,.029,.038,2.37,s*.22);
  }
  box(dark,x,2.77,-2.22,3.71,.85,.12);
  panel(tickets,x,2.77,-2.293,3.61,.77);
  lamp(x,2.28,-2.06,.89);
  box(charcoal,x+.3,1.22,-1.86,.22,.22,.15);
  box(0x72b4ae,x+.3,1.25,-1.94,.16,.102,.019);
}

function gate(kit){
  const {box,plank,panel,lamp,compact}=kit;
  panel(plaza,0,.027,0,24,12,0,-PI/2);
  for(const s of sides){
    const x=s*5.25;
    box(dark,x,2.29,0,1.12,4.55,1.93);
    box(steel,x,.14,0,1.2,.25,2);
    const rows=compact?17:33;
    for(let i=0;i<rows;i++)
      plank([timber,0x906045,0x855339,0x774831][i%4],x,.26+4.26*(i+.5)/rows,0,
        1.2,4.26/rows-.014,2);
    booth(kit,s*8.6);
    // Cantilever the shade past the booths, keeping the arrival lanes open.
    for(const z of [-2.8,2.8])box(steel,x,3.96,z*.5,.15,.15,2.97,-z*.085);
    lamp(x,4.15,-2.8,.8);
    lamp(x,4.15,2.8,1.2);
  }
  for(const z of [-2.8,0,2.8])plank(dark,0,4.32,z,22.15,.22,.21);
  for(let i=0;i<5;i++)plank(i%2?timber:0x71402e,0,4.51+i*.117,-1.29,22.2,.103,.2);
  // Slatted soffit beneath a broad, shallow standing-seam canopy.
  const slats=compact?49:91;
  for(let i=0;i<slats;i++)
    box(i%3?timber:0x9a6746,22*(i+.5)/slats-11,4.5,.12,22/slats-.026,.14,6.78);
  for(const s of sides){
    box(green,0,4.7,.12+s*1.7,22.5,.11,3.48,s*.091);
    plank(timber,0,4.57,.12+s*3.4,22.57,.28,.14);
    if(!compact)for(let i=-20;i<=20;i++)
      box(0x527569,i*.55,4.78,.12+s*1.7,.038,.05,3.48,s*.091);
  }
  box(steel,0,4.92,.12,22.6,.097,.26);
  box(brass,0,5.88,-1.29,11.45,1.76,.18);
  panel(welcome,0,5.88,-1.392,11.36,1.68);
  panel(welcome,0,5.88,-1.19,11.36,1.68,0);
  animals(kit);
  globe(kit);
}

function shelter({box,plank,post,panel,lamp,compact}){
  // Open sides and a low rail on the habitat side.
  for(const s of sides)for(const t of sides){
    const x=2.4*s,z=1.45*t;
    post(timber,x,1.37,z,.123,2.74,.11);
    post(steel,x,.195,z,.148,.39);
    box(cedar,x-.305*s,2.34,z,.12,.96,.12,0,s*.79);
    box(timber,x,2.34,z-.31*t,.12,.96,.12,-t*.79);
  }
  for(const s of sides){
    plank(timber,0,2.71,1.45*s,5.88,.18,.2);
    box(dark,2.4*s,2.58,0,.14,.15,3.87);
    lamp(1.47*s,2.58,-1.45);
    // Overlapping dried reed courses following the pitch.
    for(let i=0;i<9;i++)
      plank([0xb3935c,0xbda06b,0xd4b780][i%3],0,3.48-i*.085,s*(.12+i*.236),6.08,.115,.31,s*.389);
    for(let i=-3;i<=3;i++)
      box(cedar,i*.88,3.03,s*1.04,.11,.15,2.32,s*.38);
    if(!compact)for(let i=-39;i<=39;i++)
      box(i%3?sand:0xab895d,i*.077,2.71,s*2.105,.063,.09+(i*i%7)*.022,.053,s*.21);
    for(const z of [-1.1,-.8])post(steel,s*.98,.238,z,.05,.46);
    plank(timber,s*.98,.42,-.95,.13,.082,.54);
  }
  box(steel,0,3.535,0,6.19,.1,.19);
  for(let i=-1;i<=1;i++)plank(cedar,0,.502,-.95+i*.168,2.6,.086,.149);
  for(const x of [-.8,.8])post(timber,x,.53,1.45,.072,1.06);
  for(const y of [.23,.5,.77])box(steel,0,y,1.45,4.8,.036,.036);
  plank(cedar,0,1.06,1.45,4.8,.114,.17);
  for(const s of sides)box(steel,s,2.59,-1.61,.043,.36,.043,.92);
  plank(timber,0,2.267,-1.75,2.64,.58,.105);
  panel(lookout,0,2.267,-1.814,2.53,.524);
}

function picnicTable({box,plank}){
  const x=3.65;
  for(const s of sides){
    for(const t of sides)box(timber,x+s*.705,.398,t*.37,.111,.914,.11,t*.52);
    box(steel,x+s*.705,.387,0,.105,.096,1.65);
    for(const z of [.58,.762])plank(cedar,x,.474,z*s,2.1,.086,.168);
  }
  for(let i=-2;i<=2;i++)plank(i%2?cedar:0xb88459,x,.812,.161*i,2.1,.086,.144);
}

function kiosk(kit){
  const {box,plank,post,panel,lamp,compact}=kit;
  box(dark,0,1.37,.17,3.89,2.74,2.99);
  for(let i=0;i<19;i++){
    const finish=[0x79513a,0x906144,0x845338,0x76523b][i%4];
    plank(finish,0,.105+i*.143,.17,3.97,.136,3.05);
  }
  box(charcoal,0,1.64,-1.38,3.53,1.34,.086);
  for(const s of sides){
    box(dark,s*1.78,1.64,-1.427,.104,1.46,.13);
    box(steel,s*1.852,2.15,-1.902,.067,.066,1.24,.435);
    lamp(s*.84,2.31,-1.7);
    for(const t of sides)box(timber,s*1.94,1.38,.17+t*1.474,.118,2.76,.118);
  }
  plank(cedar,0,1.005,-1.51,3.84,.116,.38);
  for(const y of [1.4,1.816]){
    plank(timber,-.92,y,-1.47,1.47,.046,.19);
    for(let i=0;i<8;i++){
      const x=-1.512+i*.17;
      post([0xc36237,0x6d9c88,0xd6a231,0x5689a1][i%4],x,y+.143,-1.465,.051,.24,.046);
      post(ivory,x,y+.19,-1.465,.053,.062);
      post(steel,x,y+.284,-1.465,.029,.042);
    }
  }
  panel(menu,1.03,1.747,-1.436,1.16,.94);
  box(steel,.42,1.18,-1.56,.35,.229,.235);
  box(0x95cebc,.42,1.21,-1.691,.278,.117,.033);
  box(steel,0,2.77,.17,4.43,.18,3.67);
  for(const s of sides){
    box(green,0,3.1,.17+s*.955,4.59,.104,2.03,s*.307);
    if(!compact)for(let i=-8;i<=8;i++)box(0x587468,i*.276,3.174,.17+s*.955,.035,.055,2.03,s*.307);
  }
  box(steel,0,3.47,.17,4.62,.107,.165);
  for(let i=-8;i<=8;i++){
    const color=i%2?0xf7deb1:0xbb5333;
    box(color,i*.25,2.567,-1.94,.25,.057,1.34,-.303);
    box(color,i*.25,2.291,-2.574,.249,.18,.045);
  }
  box(dark,0,3.025,-1.775,3.15,.75,.129);
  panel(cafe,0,3.025,-1.85,3.04,.66);
  picnicTable(kit);
}

// From the approach side, canvas right is local -X and straight on is +Z.
// Give each board a bearing to its destination, including the nearest café.
function sign({post,box,panel,add},{x,z,yaw=0},sites){
  const gates=sites.filter(p=>p.kind==="gate").sort((a,b)=>a.z-b.z);
  const distance=p=>(p.x-x)**2+(p.z-z)**2;
  const cafe=sites.filter(p=>p.kind==="kiosk").sort((a,b)=>distance(a)-distance(b))[0];
  post(steel,0,.12,0,.23,.24,.204);
  post(timber,0,1.565,0,.108,3.13,.091);
  post(brass,0,3.15,0,.124,.125,.024);
  box(dark,0,2.8,-.125,1.81,.536,.085);
  panel(yellow,0,2.8,-.178,1.75,.497);
  const arrow=new Shape([[-.145,-.036],[.012,-.036],[.012,-.11],[.145,0],
    [.012,.11],[.012,.036],[-.145,.036]].map(([u,v])=>new Point(u,v)));
  for(const [art,y,target] of [[zoo,2.26,gates.at(-1)],[picnic,1.766,cafe],[exit,1.272,gates[0]]]){
    const angle=target?Math.atan2(target.z-z,x-target.x)-yaw:PI/2;
    const offset=-.25*cos(angle);
    box(dark,offset,y,-.125,1.61,.46,.085);
    panel(art,offset,y,-.178,1.55,.413);
    add(new ShapeGeometry(arrow).rotateZ(angle).rotateY(PI),ivory,offset-.56,y,-.185,null,true);
  }
}

export function addSafariLandmarks(scene,sites,compact){
  const map=sites.length?artwork():null;
  const body=new Standard({map,vertexColors:true,roughness:.83});
  const lights=new Standard({map,vertexColors:true,roughness:.59,
    emissiveMap:map,emissive:0xffe2af,emissiveIntensity:0});
  const models=new Map(),landmarks=[];
  const builders={gate,shelter,kiosk,sign};
  const reach={gate:320,shelter:175,kiosk:185,sign:112};
  for(const site of sites){
    const {kind,x,z,yaw=0}=site;
    const key=kind==="sign"?site:kind;
    if(!models.has(key))models.set(key,model(kit=>builders[kind](kit,site,sites),compact));
    const group=new Group();
    group.name="Safari "+kind;
    group.position.set(x,.08,z);group.rotation.y=yaw;
    for(const {g,lit} of models.get(key)){
      const mesh=new Mesh(g,lit?lights:body);
      mesh.castShadow=mesh.receiveShadow=!lit;
      if(!lit)mesh.layers.enable(1);
      group.add(mesh);
    }
    group.visible=false;
    scene.add(group);
    landmarks.push({x,z,group,range:(reach[kind]*(compact?.7:1))**2});
  }
  return (eye,night)=>{
    lights.emissiveIntensity=night?.79:0;
    for(const {x,z,group,range} of landmarks)
      group.visible=(eye.x-x)**2+(eye.z-z)**2<range;
  };
}
