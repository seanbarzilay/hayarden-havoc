import { Sr as Ring, de as Mesh, On as Basic, en as DoubleSide } from "./three.js";

export const sunsetArms=[
  {id:"glaive",name:"Sunrise Glaive",unlock:3,style:"Sweep a wide arc. Double damage against each enemy above 75% life.",damage:36,reach:3.15,cost:17,cooldown:.82,arc:-.53},
  {id:"bellows",name:"Bellows Blaster",unlock:5,style:"Scatter wildlife with a piercing cone. Triple damage within 2 m.",damage:24,reach:6.5,cost:19,cooldown:.87,arc:.83},
  {id:"tonfa",name:"Copper Tonfa",unlock:7,style:"Bank up to three hits. Taking damage releases a 4 m shockwave for 23 damage per charge.",damage:21,reach:1.98,cost:10,cooldown:.46,arc:.12},
  {id:"jackal",name:"Jackal Dirk",unlock:10,style:"Heal with a biscuit to make your next three hits free and twice as strong.",damage:20,reach:1.83,cost:9,cooldown:.4,arc:.29},
  {id:"reel",name:"Thunder Reel",unlock:13,style:"Dodge to set a trap. Bark to detonate it for 78 damage within 4 m. Dodging moves the trap.",damage:31,reach:3.25,cost:16,cooldown:.8,arc:-1},
  {id:"solstice",name:"Solstice Staff",unlock:17,style:"Changes every 4 s. Sun strikes deal double damage. Moon strikes restore 9 life.",damage:32,reach:3.68,cost:19,cooldown:.93,arc:-1}
];

export const sunsetColors={glaive:0xffaf45,bellows:0x61e8ce,tonfa:0xff8753,jackal:0xc2f359,reel:0x96caff,solstice:0xffdc75};
export const sunsetIcons={
  glaive:'<path stroke="#c18245" stroke-width="4" d="m5 36 21-23"/><path fill="#ffa539" d="M12 15Q18 3 38 2 27 10 23 24Z"/><path fill="#fff2bf" d="M12 15Q18 3 38 2 24 6 16 18Z"/><path stroke="#ffda68" stroke-width="3" d="m10 13 15 14"/>',
  bellows:'<path fill="#bc693c" d="M2 32 18 16l6 6L8 38Z"/><path fill="#61e8ce" d="M12 19Q24 8 19 2l19 19q-8-4-17 7Z"/><path stroke="#f9bb69" stroke-width="4" d="m17 3 20 20M9 20l11 11"/><path stroke="#318893" stroke-width="3" d="m16 15 9 9"/>',
  tonfa:'<path stroke="#ea7945" stroke-width="8" d="M6 34 34 6M13 27 3 17"/><path stroke="#ffdd97" stroke-width="4" d="m5 29 6 6m6-18 6 6m0-12 6 6m0-12 6 6"/>',
  jackal:'<path stroke="#e0a760" stroke-width="5" d="m5 35 12-12m-9-5 14 14"/><path fill="#c2f359" d="M13 22 19 9 37 3 30 21 18 27Z"/><path fill="#48786e" d="M16 24 37 3 24 23Z"/><circle cx="15" cy="25" r="3" fill="#fff6be"/>',
  reel:'<circle cx="19" cy="21" r="15" fill="#2c4375" stroke="#96caff" stroke-width="4"/><circle cx="19" cy="21" r="9" fill="none" stroke="#68a8d7" stroke-width="2"/><path fill="#ffe06a" d="m23 1-14 22h9l-4 16 16-24h-9Z"/>',
  solstice:'<path stroke="#e7af70" stroke-width="4" d="m4 36 15-15"/><path fill="#a7bcff" d="M32 4A14 14 0 1 0 37 24 13 13 0 0 1 32 4Z"/><path fill="#ffdb70" d="m28 3 3 7 8 2-7 4-1 7-5-6-8 2 4-7-3-6 7 2Z"/>'
};

const {PI,sin,cos}=Math,half=PI/2,brass=0xe9ac58,steel=0x304359,bone=0xfff1d1,moon=0x97c6ff;
const sunlight=time=>time%8<4;

// Local Y follows the mouth grip. Traces expand in the horizontal plane with +Z forward.
export function sunsetHead(id,{part,wave,band,profile,rod,bead,tip,hue,arc,reach}){
  const sweep=Math.acos(arc);
  const trace=(radius,color=hue,height=.31,width=.024)=>
    wave.part(new Ring(radius-width,radius,48,1,half-sweep,2*sweep),color,0,height,0,1,1,1,half);
  if(id==="glaive"){
    band(steel,.37,.036,.42);
    for(const y of [.24,.43,.49])band(brass,y,.043,.029);
    const blade=[[.47,.029,.038],[.53,.036,.119,.027],[.64,.034,.137,.072],[.79,.025,.092,.126],[.97,.002,.002,.131]];
    part(profile(blade,8,false),hue,0,0,0,1,1,1);
    part(profile(blade.map(([y,x,z,d=0])=>[y,x*.9,z*.24,d+.83*z]),6,false),bone,0,0,0,1,1,1);
    part(rod,brass,0,.496,.017,.026,.34,.026,half);
    for(const s of [-1,1])part(bead,steel,s*.036,.565,.06,.012,.047,.047);
    trace(1);trace(.93,bone,.33,.013);
    for(let j=-6;j<=6;j++){
      const a=j*sweep/6;
      wave.part(tip,hue,.83*sin(a),.31,.83*cos(a),.016,j%2?.1:.19,.016,half,a);
    }
  }else if(id==="bellows"){
    band(steel,.358,.084,.35);
    for(let j=0;j<5;j++)band(j%2?steel:brass,.24+j*.055,.103,.034);
    part(profile([[.47,.071,.071],[.58,.09,.09],[.69,.159,.159],[.72,.179,.179],[.72,.146,.146],[.5,.046,.046]],18,false),hue,0,0,0,1,1,1);
    part(new Ring(.144,.19,24),brass,0,.723,0,1,1,1,half);
    band(steel,.54,.064,.01);
    trace(1);trace(2/reach,bone,.32,.032);
    for(let j=-4;j<=4;j++){
      const a=j*sweep/4;
      wave.part(rod,j%2?hue:bone,.64*sin(a),.33,.64*cos(a),.004,j%2?.48:.69,.004,half,a);
    }
  }else if(id==="tonfa"){
    band(steel,.255,.033,.19);
    part(rod,hue,0,.322,.112,.068,.787,.068,half);
    for(const z of [-.251,-.143,.08,.21,.338,.474]){
      part(rod,brass,0,.322,z,.079,.034,.079,half);
      part(rod,steel,0,.322,z+.021,.072,.014,.072,half);
    }
    part(bead,bone,0,.322,.506,.052,.052,.038);
    for(const y of [.23,.34,.45])trace(.96,y===.34?bone:hue,y);
  }else if(id==="jackal"){
    const edge=[[.18,.022,.052],[.26,.041,.103],[.41,.029,.083],[.64,.002,.002]];
    part(profile(edge,4,false),hue,0,0,0,1,1,1);
    part(profile(edge,4,false),bone,0,0,0,1.14,1,.27);
    for(const s of [-1,1]){
      part(tip,brass,0,.236,s*.128,.046,.22,.046,.87*s);
      part(bead,steel,s*.04,.246,0,.02,.045,.045);
    }
    trace(.9);trace(.99,bone,.38,.018);
    for(const s of [-1,0,1])wave.part(tip,hue,s*.14,.3,.65,.023,.66,.022,half,s*.32);
  }else if(id==="reel"){
    band(steel,.39,.045,.43);
    for(const s of [-1,1]){
      part(rod,brass,s*.085,.51,0,.174,.028,.174,0,0,half);
      part(rod,steel,s*.11,.51,0,.09,.031,.09,0,0,half);
      part(bead,hue,s*.135,.51,0,.027,.052,.052);
    }
    for(let j=-2;j<=2;j++)part(rod,hue,j*.029,.51,0,.135,.025,.135,0,0,half);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      part(bead,steel,.103,.51+.133*sin(a),.133*cos(a),.018,.018,.018);
      wave.part(new Ring(.46,.49,20,1,0,PI*.83),j%2?hue:bone,.5*sin(a),.27,.5*cos(a),1,1,1,half,a);
    }
    trace(1);
  }else if(id==="solstice"){
    band(steel,.405,.032,.482);
    for(const y of [.25,.32,.53,.6])band(brass,y,.046,.029);
    part(new Ring(.72,1,36,1,-.43,PI*1.47),moon,0,.791,0,.19,.19,1,0,half);
    part(bead,hue,0,.826,-.058,.084,.084,.084);
    for(let j=0;j<10;j++){
      const a=j*PI/5;
      part(tip,brass,0,.826+.096*cos(a),-.058+.096*sin(a),.019,.072,.019,a);
      wave.part(tip,j%2?bone:moon,.79*sin(a),.31,.79*cos(a),.034,.32,.03,half,a);
    }
    trace(1,bone);trace(.61,bone,.24);
  }
}

export function sunsetPose(id,held,fx,u,reduced,time){
  const motion=reduced?0:sin(PI*u);
  if(id==="glaive")held.rotation.y=-1.05+motion*.91;
  if(id==="bellows")held.rotation.x=-.31*motion;
  if(id==="tonfa")held.rotation.y=motion*PI;
  if(id==="jackal")held.rotation.y=motion*1.21;
  if(id==="reel")fx.rotation.y=motion*1.87;
  if(id==="solstice"){
    fx.rotation.y=motion*(sunlight(time)?1:-1);
    fx.material.color.set(sunlight(time)?sunsetColors.solstice:moon);
  }
}

export const sunriseBonus=(d,life)=>life>.75?2:1;
export const bellowsBonus=d=>d<=2?3:1;

export function sunsetSkills(scene,ground){
  let coil,feast,trap,pending,flashUntil,marker,flash;
  function clear(){
    coil=feast=flashUntil=0;
    pending=trap=null;
    if(marker)marker.visible=false;
    if(flash)flash.visible=false;
  }
  clear();
  // Reuse two ground rings. A new dodge may place a marker while the
  // previous detonation is still fading out.
  function ring(name,inner){
    const mesh=new Mesh(new Ring(inner,1,64).rotateX(-half),new Basic({
      side:DoubleSide,transparent:true,toneMapped:false,depthWrite:false
    }));
    mesh.material.forceSinglePass=true;
    mesh.name=name;
    scene.add(mesh);
    return mesh;
  }
  function place(mesh,p,color){
    mesh.position.set(p.x,Math.max(.106,(ground?.(p.x,p.z)??p.y)+.059),p.z);
    mesh.material.color.set(color);mesh.scale.setScalar(4);mesh.visible=true;
  }
  const snapshot=({x,y,z})=>({x,y,z});
  function dodge(p){
    trap=snapshot(p);
    marker??=ring("Thunder trap",.978);
    place(marker,p,sunsetColors.reel);
  }
  function bark(){
    if(!trap)return;
    pending={origin:trap,damage:78,color:sunsetColors.reel};
    marker.visible=false;trap=null;
  }
  function hurt(p){
    if(!coil)return;
    pending={origin:snapshot(p),damage:23*coil,color:sunsetColors.tonfa};
    coil=0;
  }
  function tick(time,reduced,strike){
    if(marker&&marker.visible)marker.material.opacity=reduced?.71:.72+.22*sin(5*time);
    if(pending){
      const {origin,damage,color}=pending;
      pending=null;
      flash??=ring("Sunset shockwave",.83);
      place(flash,origin,color);
      flashUntil=time+.37;
      strike(origin,4,damage);
    }
    if(flash&&flash.visible){
      const t=(flashUntil-time)/.37;
      flash.visible=t>0;
      flash.material.opacity=Math.max(0,t*.77);
      flash.scale.setScalar(reduced?4:4*(1-.62*t*t));
    }
  }
  function boost(id,time){
    return (id==="jackal"&&feast||id==="solstice"&&sunlight(time))?2:1;
  }
  function hit(id,time){
    if(id==="tonfa")coil=Math.min(3,coil+1);
    if(id==="jackal"&&feast)feast--;
    return id==="solstice"&&!sunlight(time)?9:0;
  }
  function label(id,time){
    if(id==="tonfa")return "Counter "+coil+"/3";
    if(id==="jackal")return feast?"Free ×2 cuts · "+feast:"Heal for ×2 cuts";
    if(id==="reel")return trap?"Bark to detonate":"Dodge to plant";
    if(id==="solstice")return (sunlight(time)?"Sun ×2":"Moon +9")+" · "+Math.ceil(4-time%4)+"s";
  }
  return {clear,dodge,bark,hurt,tick,hit,boost,label,heal(){feast=3;}};
}
