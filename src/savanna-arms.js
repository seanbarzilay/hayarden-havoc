import { Sr as Ring, de as Mesh, On as Basic, en as DoubleSide } from "./three.js";

export const savannaArms=[
  {id:"oxpecker",name:"Oxpecker Pike",unlock:4,style:"Pierce a line. Deal double damage to each target at 25–75% life.",damage:30,reach:3.7,cost:15,cooldown:.73,arc:.81},
  {id:"weaver",name:"Weaver Shuttle",unlock:7,style:"A hit marks a 2 m circle. Hit again from outside it within 3.5 s for double damage.",damage:24,reach:4.3,cost:12,cooldown:.54,arc:.47},
  {id:"baobab",name:"Baobab Pod",unlock:11,style:"Land three pulses, then bark to spend the seeds and restore 20 life.",damage:34,reach:3.2,cost:21,cooldown:.86,arc:-1},
  {id:"mamba",name:"Mamba Blowpipe",unlock:16,style:"Hit the same target within 2 s to raise damage by ×0.5 each time, up to ×2.5.",damage:19,reach:8.8,cost:12,cooldown:.57,arc:.958},
  {id:"mane",name:"Mane Cleaver",boss:"lion",style:"Bark to double damage for 3 s or until hurt. Recharges in 8 s.",damage:49,reach:3.15,cost:21,cooldown:.89,arc:-.48},
  {id:"rampart",name:"Ivory Rampart",boss:"elephant",style:"Hit with a landing stomp to block 65% of the next blow. Add the amount blocked to your next bash.",damage:45,reach:2.8,cost:19,cooldown:.84,arc:.06}
];
export const savannaColors={oxpecker:0xff5451,weaver:0x7cdbff,baobab:0xace667,mamba:0x24eb9c,mane:0xff8834,rampart:0xffe5b2};
export const savannaIcons={
  oxpecker:'<path stroke="#deb263" stroke-width="4" d="M4 36 25 15"/><path fill="#ff5451" d="M15 17Q22 3 38 2L25 23 20 20 10 25Z"/><path fill="#ffe1a1" d="M15 17 38 2 21 18Z"/><circle cx="23" cy="16" r="2"/>',
  weaver:'<path stroke="#b66f37" stroke-width="4" d="m5 35 10-10"/><path fill="none" stroke="#7cdbff" stroke-width="4" d="M12 28Q6 13 36 4 27 34 12 28Z"/><path stroke="#eac365" stroke-width="2" d="m14 16 10 10m-7-14 11 11m-7-14 10 10"/>',
  baobab:'<path stroke="#a3673a" stroke-width="5" d="m6 35 19-20"/><ellipse cx="23" cy="16" rx="16" ry="12" transform="rotate(-40 23 16)" fill="#be7a3e" stroke="#f9d87c" stroke-width="2"/><path fill="#ace667" d="M28 7Q37 7 38 18L28 14Q16 12 17 2Z"/><path stroke="#fff2b7" stroke-width="3" d="m14 22 12-10"/>',
  mamba:'<path stroke="#24eb9c" stroke-width="7" d="m4 36 28-28"/><path stroke="#f3c479" stroke-width="3" d="m4 26 10 10M9 21l10 10m2-22 10 10M26 4l10 10"/><path fill="#eaffc1" d="M25 6 39 1 34 15Z"/>',
  mane:'<path stroke="#ce7d32" stroke-width="5" d="m6 35 15-15"/><path fill="#ff8834" d="M3 8 14 9 12 2 23 6 36 4 37 17 31 33 17 35 22 22 11 22Z"/><path fill="#ffe49a" d="m36 4-3 12-6 13-10 6 14-2 7-16Z"/><circle fill="#57202a" cx="21" cy="14" r="4"/>',
  rampart:'<path fill="#47789d" stroke="#d8ab5e" stroke-width="2" d="M8 9 20 4 32 9 29 27 20 36 11 27Z"/><path fill="#ffe5b2" d="M2 2Q2 28 18 34L15 24Q5 18 2 2M38 2Q38 28 22 34L25 24Q35 18 38 2"/><path fill="#ffc566" d="m20 9 5 9-5 7-5-7Z"/>'
};

const {sin,cos,PI}=Math,half=PI/2,gold=0xe5ad54,ink=0x28354a,ivory=0xfff0cf,wood=0x945128;
const ringRadius=2;
export function savannaHead(id,{part,wave,band,profile,rod,bead,tip,hue,arc,reach}){
  const angle=Math.acos(arc),sides=[-1,1];
  function edge(radius,color=hue){
    wave.part(new Ring(radius-.019,radius,48,1,half-angle,2*angle),color,0,.24,0,1,1,1,half);
  }
  edge(1);
  if(id==="oxpecker"){
    band(wood,.39,.033,.49);
    for(const y of [.27,.54,.62])band(gold,y,.041,.032);
    part(profile([[.53,.014,.019],[.64,.06,.089],[.74,.044,.074,.014],[.96,.002,.003,.092]],6,false),hue,0,0,0,1,1,1);
    for(const s of sides){
      part(bead,ink,s*.047,.662,.014,.027,.035,.035);
      part(bead,ivory,s*.067,.662,.015,.01,.021,.021);
      part(tip,gold,0,.544,s*.079,.046,.25,.025,PI-.68*s);
      wave.part(tip,ivory,s*.26,.26,.62,.043,.69,.043,half,s*.39);
    }
    wave.part(tip,hue,0,.28,.53,.056,.94,.056,half);
  }else if(id==="weaver"){
    for(const s of sides){
      part(profile([[.16,.032,.028],[.34,.031,.033,s*.109],[.57,.029,.032,s*.11],[.83,.006,.004]],7,false),hue,0,0,0,1,1,1);
      wave.part(new Ring(.54,.57,32,1,.23,2.68),hue,s*.37,.3,.23,1,1,1,half);
    }
    band(ink,.458,.044,.52);
    for(let i=0;i<9;i++)part(rod,i%2?gold:ivory,0,.316+.036*i,0,.019,.23,.019,half+.16);
    edge(ringRadius/reach,ivory);
  }else if(id==="baobab"){
    band(wood,.29,.033,.27);
    for(let j=0;j<8;j++){
      const a=j*PI/4,x=sin(a),z=cos(a);
      part(bead,j%2?gold:wood,.085*x,.538,.085*z,.079,.226,.079);
      part(bead,hue,.08*x,.74,.08*z,.05,.115,.05,.65*z,0,-.65*x);
      wave.part(bead,j%2?gold:hue,.77*x,.3,.77*z,.042,.048,.12,0,a);
    }
    band(gold,.743,.06,.079);
    edge(.62,ivory);edge(.37);
  }else if(id==="mamba"){
    band(ink,.469,.05,.596);
    for(let j=0;j<14;j++){
      const a=j*.83;
      part(bead,hue,.049*sin(a),.22+.034*j,.049*cos(a),.024,.048,.024);
    }
    for(const y of [.23,.64,.71])band(gold,y,.066,.024);
    band(hue,.749,.078,.061);
    band(ink,.783,.053,.013);
    for(const s of sides)part(tip,ivory,0,.796,.056*s,.016,.113,.016);
    wave.part(rod,hue,0,.32,.5,.007,.99,.007,half);
    for(const z of [.52,.66,.8,.94])wave.part(tip,ivory,0,.32,z,.017,.105,.017,half);
  }else if(id==="mane"){
    band(wood,.38,.044,.42);band(gold,.39,.057,.045);
    const blade=[[.33,.027,.021,-.035],[.49,.059,.15,.023],[.65,.058,.216,.045],[.773,.026,.176,.02],[.85,.002,.003,-.131]];
    part(profile(blade,8,false),hue,0,0,0,1,1,1);
    part(profile(blade.map(([y,w,d,o])=>[y,w*.56,d*.16,o+d*.9]),8,false),ivory,0,0,0,1,1,1);
    for(const s of sides){
      part(bead,ink,.052*s,.61,-.031,.024,.08,.08);
      part(bead,gold,.071*s,.61,-.031,.018,.049,.049);
    }
    for(let j=0;j<4;j++)part(tip,gold,0,.443+j*.09,-.147-j*.019,.041,.23,.044,-1.1);
    for(let j=-4;j<=4;j++){
      const a=angle*j/5;
      wave.part(tip,j%2?gold:hue,.77*sin(a),.29,.77*cos(a),.059,.38,.052,half,a);
    }
    edge(.69,ivory);
  }else if(id==="rampart"){
    band(ink,.292,.047,.254);
    part(bead,0x47789d,0,.51,0,.078,.24,.222);
    for(const s of sides){
      part(new Ring(.184,.204,32),gold,s*.039,.51,0,1,1,1,0,half);
      part(bead,gold,s*.078,.51,0,.031,.1,.061);
      part(profile([[.286,.032,.031,.09*s],[.4,.066,.063,.187*s],[.58,.055,.051,.236*s],[.73,.035,.035,.204*s],[.885,.001,.002,.104*s]],9,false),hue,0,0,0,1,1,1);
      wave.part(new Ring(.56,.61,36,1,.21,2.72),hue,s*.344,.26,.25,1,1,1,half);
    }
    edge(.79,gold);
  }
}

export function savannaPose(id,held,fx,u,reduced){
  const swing=reduced?0:sin(PI*u);
  if(id==="oxpecker")held.rotation.y=-1.08+.93*swing;
  if(id==="weaver")held.rotation.y=-.54+2.4*swing;
  if(id==="baobab")fx.rotation.y=swing*half;
  if(id==="mamba")held.rotation.x=-.24*swing;
  if(id==="mane")held.rotation.y=-.72+1.4*swing;
  if(id==="rampart")held.rotation.y=-.91+.86*swing;
}

export const oxpeckerBonus=(distance,life)=>life>=.25&&life<=.75?2:1;

// A single set of counters belongs to the equipped weapon. Switching gear,
// dying, or leaving a duel clears the counters and any ground marker.
export function savannaSkills(scene,ground){
  let ring,origin,expires,seeds,victim,venom,fury,ready,braced,stored;
  function clear(){
    if(ring)ring.visible=false;
    victim=origin=null;
    expires=seeds=venom=fury=ready=stored=0;
    braced=false;
  }
  clear();
  const outside=(player,time)=>origin&&time<expires&&(player.x-origin.x)**2+(player.z-origin.z)**2>=ringRadius**2;
  function boost(id,player,time){
    if(id==="weaver"&&outside(player,time)||id==="mane"&&time<fury)return 2;
    return 1;
  }
  function mark(player,time){
    if(!ring){
      ring=new Mesh(new Ring(ringRadius-.062,ringRadius,56).rotateX(-half),new Basic({
        color:savannaColors.weaver,transparent:true,opacity:.75,depthWrite:false,side:DoubleSide,toneMapped:false
      }));
      ring.name="Weaver mark";ring.material.forceSinglePass=true;
      scene.add(ring);
    }
    const {x,y,z}=player;
    origin={x,z};expires=time+3.5;
    ring.position.set(x,Math.max(.106,(ground(x,z)??y)+.052),z);
    ring.visible=true;
  }
  function tick(player,time){
    if(!origin)return;
    if(time>=expires){origin=null;ring.visible=false;return;}
    ring.material.color.setHex(outside(player,time)?0xffca54:savannaColors.weaver);
    ring.material.opacity=Math.min(.75,(expires-time)*2);
  }
  // Called once for the chosen target only, after reach and stamina checks.
  function dart(target,time){
    venom=target===victim&&time<=expires?Math.min(4,venom+1):1;
    victim=target;expires=time+2;
    return 1+(venom-1)*.5;
  }
  function bark(id,time,missing){
    if(id==="mane"&&time>=ready){fury=time+3;ready=time+8;}
    if(id==="baobab"&&seeds===3&&missing>0){
      seeds=0;
      return Math.min(20,missing);
    }
    return 0;
  }
  function hit(id,kind,player,time){
    if(id==="rampart"){
      if(kind==="stomp")braced=true;
      if(kind==="bite")stored=0;
    }
    if(kind!=="bite")return;
    if(id==="baobab")seeds=Math.min(3,seeds+1);
    if(id==="weaver")mark(player,time);
  }
  function hurt(id,amount){
    if(amount<=0)return 0;
    if(id==="mane")fury=0;
    if(id!=="rampart"||!braced)return 0;
    braced=false;
    const saved=Math.floor(amount*.65);
    stored+=saved;
    return saved;
  }
  function label(id,player,time){
    if(id==="oxpecker")return "25–75% life · ×2";
    if(id==="weaver")return origin?(outside(player,time)?"Weave ×2":"Leave ring")+" · "+(expires-time).toFixed(1)+"s":"Hit to mark";
    if(id==="baobab")return seeds===3?"Bark · +20 life":"Seeds · "+seeds+"/3";
    if(id==="mamba")return time<=expires&&venom?"Venom "+venom+"/4 · "+(expires-time).toFixed(1)+"s":"Stack venom";
    if(id==="mane")return time<fury?"Fury ×2 · "+(fury-time).toFixed(1)+"s":time<ready?"Fury in "+Math.ceil(ready-time)+"s":"Bark for fury";
    if(id==="rampart")return stored?"Bash +"+stored+(braced?" · Braced":""):braced?"Braced · 65%":"Stomp to brace";
  }
  return {clear,tick,boost,dart,bark,hit,hurt,label,get stored(){return stored;}};
}
