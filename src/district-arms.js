import { Sr as Ring, de as Mesh, On as Basic, en as DoubleSide } from "./three.js";

export const districtArms=[
  {id:"shears",name:"Hedge Shears",unlock:3,style:"Alternate a wide sweep with a single-target snip for double damage.",damage:23,reach:2.32,cost:12,cooldown:.57,arc:-.25},
  {id:"tram",name:"Tram Coil",unlock:6,style:"Pierce a line. Targets between 3 and 5 m take triple damage.",damage:26,reach:8,cost:16,cooldown:.82,arc:.94},
  {id:"citrus",name:"Citrus Press",unlock:9,style:"Start a hit below 25% stamina to recover 24 stamina.",damage:37,reach:2.5,cost:13,cooldown:.72,arc:.08},
  {id:"clocktower",name:"Clocktower Hammer",unlock:14,style:"Hit enemies with both a bark and a landing stomp to triple your next smash.",damage:55,reach:2.9,cost:25,cooldown:1.17,arc:-1},
  {id:"plume",name:"Opal Plume",boss:"peacock",style:"Land a hit to leave two more pulses of 21 damage where you stood.",damage:31,reach:3.6,cost:24,cooldown:1.12,arc:-1},
  {id:"orchid",name:"Orchid Sickles",boss:"mantis",style:"Bank up to three hits. Dodge to turn each into a free double-damage cut.",damage:22,reach:2.25,cost:11,cooldown:.47,arc:.26}
];
export const districtColors={shears:0xaedb7a,tram:0x79daff,citrus:0xffc643,clocktower:0xff9055,plume:0x46edcd,orchid:0xff9aca};
export const districtIcons={
  shears:'<path stroke="#aedb7a" stroke-width="4" fill="none" d="M18 23 9 36 3 30 14 19m12 0 11 11-6 6-9-13"/><path fill="#d5f6ec" d="M10 2 28 21l-5 4L13 14ZM30 2 12 21l5 4 10-11Z"/><circle fill="#e48735" cx="20" cy="18" r="3"/>',
  tram:'<path stroke="#6795a9" stroke-width="7" d="M4 36 31 9"/><path stroke="#e4a566" stroke-width="4" d="m5 21 14 14M10 16l14 14M15 11l14 14M20 6l14 14"/><path fill="#79daff" d="m37 1-13 7 5 4-5 6 14-8-6-3Z"/>',
  citrus:'<path fill="#8bdc76" d="M21 12Q4 14 5 2Q17 1 21 12Z"/><circle fill="#ffb229" stroke="#fff1b8" stroke-width="3" cx="22" cy="22" r="14"/><path stroke="#fff1b8" stroke-width="2" d="M22 9v26M9 22h26M13 13l18 18m0-18L13 31"/>',
  clocktower:'<path stroke="#e4ac6e" stroke-width="6" d="M5 35 21 19"/><path fill="#ff9055" d="M7 14 20 1l19 19-13 13Z"/><circle cx="23" cy="17" r="10" fill="#493157" stroke="#ffd274" stroke-width="2"/><path fill="none" stroke="#fff5da" stroke-width="3" d="M23 10v7l6 3"/>',
  plume:'<path fill="#46edcd" d="M11 30Q6 1 32 3q12 25-21 27Z"/><path stroke="#e7ae53" stroke-width="3" d="M4 37 26 14"/><ellipse fill="#ffcd63" cx="24" cy="15" rx="9" ry="10"/><circle fill="#22648e" cx="24" cy="15" r="6"/><circle fill="#95fff1" cx="26" cy="13" r="2"/>',
  orchid:'<path fill="#ff9aca" d="M16 2Q-4 10 16 24l-5 4Q-11 6 16 2ZM24 2q20 8 0 22l5 4Q51 6 24 2Z"/><path stroke="#d55787" stroke-width="5" d="M6 37 31 19M34 37 9 19"/><circle fill="#fff1ba" cx="20" cy="27" r="4"/>'
};

// Boss records are saved by id and exposed in roster order by the hunt journal.
export function weaponUnlocked(w,level,bosses,best){
  return w.boss ? best[bosses.findIndex(b=>b.id===w.boss)]>0 : level>=w.unlock;
}
export const bossPrize=id=>districtArms.find(w=>w.boss===id);
export const tramBonus=d=>d>=3&&d<=5?3:1;

const {PI,sin,cos}=Math,half=PI/2,steel=0x26405a,gold=0xedaa4a,cream=0xfff4cd;

// The shaft runs up local Y. Draw the reach and the coil's power band in the aim plane.
export function districtHead(id,{part,wave,band,profile,rod,bead,tip,hue,arc,reach}){
  const angle=Math.acos(arc);
  function stroke(radius,color=hue,height=.27){
    wave.part(new Ring(radius-.022,radius,48,1,half-angle,2*angle),color,0,height,0,1,1,1,half);
  }
  stroke(1);
  const sides=[-1,1];
  if(id==="shears"||id==="orchid"){
    const hooked=id==="orchid";
    band(steel,.23,.042,.13);
    for(const s of sides){
      const edge=hooked?
        [[.24,.024,.02],[.42,.038,.062,s*.115],[.56,.027,.061,s*.149],[.68,.017,.042,s*.119],[.76,.001,.001,s*.034]]:
        [[.22,.02,.053],[.38,.024,.052,s*.036],[.68,.016,.032,s*.138],[.795,.001,.001,s*.211]];
      part(profile(edge,6,false),hue,s*.017,0,0,1,1,1);
      part(profile(edge.map(([y,x,z,d=0])=>[y,x,z*.22,d-s*.83*z]),6,false),cream,s*.017,0,0,1,1,1);
      part(bead,hooked?0xab2454:gold,s*.042,.26,0,.022,.058,.058);
      if(hooked){
        for(let j=0;j<3;j++)part(tip,0xc64574,0,.41+j*.06,s*.078,.027,.114,.027,-s*1.15);
      }else part(new Ring(.056,.08,16),0x4b9042,0,.225,s*.106,1,1,1,0,half);
      wave.part(new Ring(.73,.76,32,1,.23,2.68),s>0?hue:cream,s*.34,.28,.19,1,1,1,half);
    }
  }else if(id==="tram"){
    band(steel,.451,.072,.548);
    for(let j=0;j<7;j++){
      band(gold,.244+j*.061,.121,.033);
      band(hue,.276+j*.061,.088,.022);
    }
    part(tip,hue,0,.788,0,.081,.219,.081);
    stroke(3/reach,cream);stroke(5/reach,cream);
    for(const s of [-1,0,1]){
      const a=angle*s;
      wave.part(rod,hue,.5*sin(a),.26,.5*cos(a),.006,1,.006,half,a);
      wave.part(tip,cream,.5*sin(a),.26,.5*cos(a),.018,.22,.018,half,a);
    }
  }else if(id==="citrus"){
    band(steel,.295,.034,.24);
    part(rod,gold,0,.514,0,.184,.193,.184,0,0,half);
    for(const s of sides){
      part(rod,cream,s*.096,.514,0,.174,.015,.174,0,0,half);
      part(rod,hue,s*.104,.514,0,.152,.014,.152,0,0,half);
      part(bead,0x6ca940,0,.711,.075*s,.031,.05,.111,.36*s);
      for(let j=0;j<4;j++)part(rod,cream,s*.112,.514,0,.009,.307,.009,j*PI/4);
    }
    for(let j=-5;j<=5;j++){
      const a=j*angle/5;
      wave.part(bead,j%2?hue:cream,.81*sin(a),.28,.81*cos(a),.025,.052,.096,0,a);
    }
  }else if(id==="clocktower"){
    band(steel,.392,.041,.461);
    for(const y of [.224,.278,.421])band(gold,y,.05,.025);
    part(rod,steel,0,.63,0,.144,.45,.144,half);
    for(const s of sides){
      part(rod,hue,0,.63,s*.214,.17,.085,.17,half);
      part(rod,gold,s*.128,.63,0,.154,.042,.154,0,0,half);
      part(rod,steel,s*.15,.63,0,.132,.012,.132,0,0,half);
      part(rod,cream,s*.162,.687,0,.013,.114,.013);
      part(rod,cream,s*.162,.619,s*.038,.012,.079,.012,1.85*s);
      part(bead,gold,s*.177,.63,0,.02,.02,.02);
    }
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      wave.part(rod,j%3?hue:cream,.87*sin(a),.29,.87*cos(a),.016,j%3?.09:.19,.016,half,a);
    }
    stroke(.72,cream);
  }else if(id==="plume"){
    for(let j=-2;j<=2;j++){
      const a=j*.315,r=.62-Math.abs(j)*.054;
      part(rod,gold,0,.167+r*.5*cos(a),r*.5*sin(a),.014,r,.014,a);
      for(const [x,y,w,c] of [[0,0,.087,hue],[.013,.032,.068,gold],[.024,.047,.047,steel],[.032,.061,.024,hue]]){
        part(bead,c,0,.167+(r+y)*cos(a),(r+y)*sin(a),.027+x,w*1.56,w,a);
      }
      for(const s of sides)wave.part(bead,j%2?gold:hue,.84*sin(a+half*s),.33,.84*cos(a+half*s),.035,.049,.089,0,a+half*s);
    }
    stroke(.64,cream);stroke(.36);
  }
}

export function districtPose(id,held,fx,u,reduced){
  const motion=reduced?0:sin(PI*u);
  if(id==="shears")held.rotation.y=-.94+motion*1.09;
  if(id==="tram")held.rotation.x=-.25*motion;
  if(id==="citrus")held.rotation.y=motion*PI;
  if(id==="clocktower")fx.rotation.y=motion*half;
  if(id==="plume")fx.rotation.y=motion*PI;
  if(id==="orchid")held.rotation.y=-.81+motion*1.75;
}

const plume=districtArms.find(w=>w.id==="plume");
export function districtSkills(scene,ground){
  let snip,barked,stomped,bank,cuts,origin,started,pulses,ripple;
  function clear(){
    snip=barked=stomped=false;
    bank=cuts=pulses=0;
    origin=null;
    if(ripple)ripple.visible=false;
  }
  clear();
  function boost(id){
    if(id==="shears"&&snip||id==="orchid"&&cuts)return 2;
    if(id==="clocktower"&&barked&&stomped)return 3;
    return 1;
  }
  function dodge(){
    cuts+=bank;bank=0;
  }
  function hit(id,kind,p,time,energy,max){
    if(id==="clocktower"){
      if(kind==="bark")barked=true;
      if(kind==="stomp")stomped=true;
      if(kind==="bite"&&barked&&stomped)barked=stomped=false;
    }
    if(kind!=="bite")return 0;
    if(id==="shears")snip=!snip;
    if(id==="orchid"){
      if(cuts)cuts--;
      else bank=Math.min(3,bank+1);
    }
    if(id==="plume"){
      origin={x:p.x,y:p.y,z:p.z};
      started=time;pulses=0;
      if(!ripple){
        ripple=new Mesh(new Ring(.925,1,48).rotateX(-half),new Basic({
          color:districtColors.plume,side:DoubleSide,transparent:true,toneMapped:false,depthWrite:false
        }));
        ripple.material.forceSinglePass=true;
        ripple.name="Opal ripple";
        scene.add(ripple);
      }
      ripple.position.set(p.x,Math.max(.106,(ground?.(p.x,p.z)??p.y)+.057),p.z);
    }
    return id==="citrus"&&energy<max/4?24:0;
  }
  function tick(time,reduced,strike){
    if(!origin)return;
    const age=time-started;
    while(origin&&pulses<2&&age>=(pulses+1)*.31){
      pulses++;
      strike(origin,plume.reach,21);
    }
    if(!origin)return;
    const t=Math.min(1,age/.31-pulses);
    ripple.visible=age<.8;
    ripple.scale.setScalar(plume.reach*(reduced||pulses===2?1:.2+.8*t));
    ripple.material.opacity=pulses===2?Math.max(0,.8-age)*3:.35+.38*t;
    if(!ripple.visible)origin=null;
  }
  function label(id,energy,max){
    if(id==="shears")return snip?"Snip ×2":"Wide sweep";
    if(id==="tram")return "3–5 m · ×3";
    if(id==="citrus")return energy<max/4?"Hit for +24 stamina":"Below 25% · +24";
    if(id==="clocktower")return barked&&stomped?"Smash ×3":barked?"Land a stomp":stomped?"Hit with bark":"Bark + stomp";
    if(id==="plume")return origin&&pulses<2?"Pulses left · "+(2-pulses):plume.name;
    if(id==="orchid")return cuts?"Free ×2 cuts · "+cuts:bank?"Dodge · "+bank+"/3":"Bank cuts · 0/3";
  }
  return {clear,boost,dodge,hit,tick,label};
}
