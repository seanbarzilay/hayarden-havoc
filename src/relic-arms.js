import { Sr as Ring, de as Mesh, On as Basic, en as DoubleSide, se as Attribute } from "./three.js";

export const relicArms=[
  {id:"tempo",name:"Tempo Cutlass",unlock:2,style:"Land cuts 0.75–1.25 seconds apart for double damage. Watch for the beat.",damage:25,reach:2.34,cost:12,cooldown:.53,arc:-.19},
  {id:"cobalt",name:"Cobalt Buckler",unlock:4,style:"Automatically absorb up to half each blow. Costs 2 stamina per damage blocked.",damage:30,reach:2.16,cost:13,cooldown:.73,arc:.02},
  {id:"mastic",name:"Mastic Flask",unlock:6,style:"Bark to leave a 3 m resin pool. Four pulses over 3 seconds. Recasting moves the pool.",damage:24,reach:2.82,cost:14,cooldown:.74,arc:-1},
  {id:"carbine",name:"Watchtower Carbine",unlock:9,style:"Stand still for 1 second to double the next piercing shot. Moving breaks your aim.",damage:42,reach:10.6,cost:21,cooldown:.94,arc:.965},
  {id:"orchard",name:"Orchard Crook",unlock:12,style:"Land five hits to grow one biscuit. Carry up to three.",damage:32,reach:3.12,cost:17,cooldown:.84,arc:-.44},
  {id:"comet",name:"Comet Pick",unlock:16,style:"Bark and jump in either order for a triple hit. A paddle counts as a jump.",damage:45,reach:2.66,cost:24,cooldown:1.14,arc:.12}
];
export const relicColors={tempo:0x62e3f6,cobalt:0x608aff,mastic:0xffb536,carbine:0x95ffd8,orchard:0x8be247,comet:0xfb75cf};
export const relicIcons={
  tempo:'<path stroke="#ffa746" stroke-width="5" d="m4 37 11-13m-7-4 13 10"/><path fill="#62e3f6" d="M12 23Q30 15 35 2q4 18-17 26Z"/><path stroke="#eaffff" stroke-width="2" fill="none" d="M2 12h5l3-8 3 13 3-5h5"/>',
  cobalt:'<path fill="#3955bc" stroke="#ffda84" stroke-width="3" d="m20 3 16 6v10q-1 10-16 18Q5 29 4 19V9Z"/><path fill="#82defe" d="m20 8 4 9 8 2-9 3-3 9-3-9-9-3 9-2Z"/>',
  mastic:'<path fill="#ffdb99" d="M11 3h18v5H11Zm3 6h12v5a13 13 0 1 1-12 0Z"/><path fill="#ed8720" d="M10 23q6-5 11-1t9 0a10 10 0 1 1-20 1Z"/><circle fill="#fffece" cx="16" cy="26" r="3"/>',
  carbine:'<path stroke="#ffc757" stroke-width="4" d="M20 21 37 4M12 16 23 5"/><path fill="#95ffd8" d="M2 32 20 14l7 7-8 7-1 7-5-6-6 9Z"/><path stroke="#235952" stroke-width="2" d="m7 31 14-13"/>',
  orchard:'<path fill="none" stroke="#e39c53" stroke-width="5" d="M6 37 21 9q7-10 14 0t-8 14"/><path fill="#8be247" d="M19 16Q1 19 3 4q15-2 16 12Z"/><circle cx="25" cy="23" r="7" fill="#f15237"/><path stroke="#fff" stroke-width="2" d="m21 22 2-3"/>',
  comet:'<path stroke="#ffca5c" stroke-width="5" d="m6 36 18-24"/><path fill="#fb75cf" d="M3 9q28-13 34 23L19 15Z"/><path fill="#fff" d="m27 1 3 6 8 2-7 2-3 6-2-6-7-2 7-2Z"/>'
};

const {PI,cos,sin}=Math,half=PI/2,brass=0xffb744,dark=0x233553,ivory=0xfff1ca;
export function relicHead(id,{part,wave,band,profile,rod,bead,tip,hue,arc}){
  const ripple=(r,c=hue,y=.27,n=48,a=Math.acos(arc))=>
    wave.part(new Ring(r-.027,r,n,1,half-a,2*a),c,0,y,0,1,1,1,half);
  if(id==="tempo"){
    const edge=[[.167,.03,.04,0],[.36,.026,.06,0],[.64,.023,.074,.035],[.8,.017,.056,.108],[.937,.002,.002,.228]];
    part(profile(edge,6,false),hue,0,0,0,1,1,1);
    part(profile(edge.map(([y,x,z,d])=>[y,x*1.12,z*.19,d-.73*z]),6,false),ivory,0,0,0,1,1,1);
    part(new Ring(.84,1,20,1,0,PI),brass,0,0,0,.158,.188,1,half,half);
    part(rod,brass,0,.186,0,.025,.283,.025,half);
    for(let i=0;i<4;i++)part(bead,dark,0,.31+i*.075,0,.032,.009,.013);
    ripple(1);ripple(.87,ivory);
    for(let j=-4;j<=4;j++)wave.part(rod,ivory,.945*sin(.4*j),.28,.945*cos(.4*j),.01,j%2?.096:.18,.01,half,j*.4);
  }else if(id==="cobalt"){
    band(dark,.25,.04,.16);
    for(const [y,r,c] of [[.352,.23,brass],[.38,.21,dark],[.408,.189,hue],[.435,.08,brass]])band(c,y,r,.034);
    part(bead,ivory,0,.457,0,.055,.04,.055);
    for(let j=0;j<10;j++){
      const a=j*PI/5;
      part(bead,brass,.17*sin(a),.43,.17*cos(a),.011,.015,.011);
      part(bead,dark,.121*sin(a),.43,.121*cos(a),.012,.012,.033,0,a);
    }
    for(const z of [.5,.76,.92])wave.part(new Ring(.91,1,8),z===.76?ivory:hue,0,.41,z,.29,.34,1);
  }else if(id==="mastic"){
    band(brass,.254,.075,.15);
    part(bead,0x9b460f,0,.454,0,.176,.2,.176);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      part(bead,hue,.14*sin(a),.454,.14*cos(a),.076,.174,.059,0,a);
      wave.part(bead,hue,.81*sin(a),.26+.1*sin(i*4),.81*cos(a),.04,.091,.04);
    }
    for(const s of [-1,1])band(brass,.45+s*.115,.151,.024);
    band(dark,.454,.206,.026);
    ripple(.99);ripple(.76,ivory);
  }else if(id==="carbine"){
    band(0x96533d,.366,.068,.39);band(dark,.675,.041,.48);
    for(const y of [.203,.509,.88,.928])band(brass,y,.079,.034);
    part(rod,dark,0,.377,.086,.026,.132,.026,half);
    part(rod,dark,0,.408,.137,.057,.318,.057);
    for(const s of [-1,1])part(rod,hue,0,.408+s*.158,.137,.058,.021,.058);
    wave.part(rod,ivory,0,.41,.52,.022,.96,.022,half);
    for(const z of [.17,.43,.94])wave.part(new Ring(.85,1,24),hue,0,.41,z,.193,.193,1);
  }else if(id==="orchard"){
    const wood=0xb97535;
    band(wood,.39,.036,.47);
    part(new Ring(.64,1,28,1,-.43,PI+.43),wood,0,.62,.155,.17,.17,1,0,half);
    part(bead,0xe94e2c,0,.465,.282,.09,.092,.09);
    part(rod,wood,0,.56,.286,.018,.155,.018);
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      part(bead,hue,.07*sin(a),.53,.07*cos(a),.041,.145,.024,.74,a);
      wave.part(bead,hue,.8*sin(a*.71-1.85),.36,.8*cos(a*.71-1.85),.03,.072,.062,0,a*.71-1.85);
    }
    ripple(.96);ripple(.63,ivory,.34);
  }else if(id==="comet"){
    band(dark,.4,.042,.48);
    for(const y of [.26,.33,.55,.64])band(brass,y,.054,.044);
    for(const s of [-1,1]){
      part(tip,s>0?hue:ivory,0,.55,.218*s,.112,.468,.082,2.08*s);
      part(bead,brass,0,.656,.116*s,.049,.049,.049);
    }
    part(bead,hue,0,.658,0,.132,.12,.132);
    for(let j=-3;j<=3;j++){
      const a=j*.42;
      wave.part(tip,j?ivory:hue,.83*sin(a),.46,.83*cos(a),.035,j?.51:.91,.035,PI);
    }
    ripple(.96);ripple(.77,ivory,.18);
  }
}

export const absorb=(damage,energy)=>Math.floor(Math.min(damage,energy)/2);

// One translucent surface for the resin and its boundary. The outer rim
// remains legible on grass without hiding hostile warnings under the pool.
function resin(){
  const disc=new Ring(0,1,64,22).rotateX(-half);
  const {position}=disc.attributes,colors=[];
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i),radius=Math.hypot(x,z);
    const band=.5+.5*sin(radius*31+sin(14*x)*cos(13*z));
    colors.push(1,.39+.24*band,.1+.14*band,radius>.95?.91:.12+.19*band);
  }
  disc.setAttribute("color",new Attribute(colors,4));
  const ring=new Mesh(disc,new Basic({
    transparent:true,side:DoubleSide,vertexColors:true,depthWrite:false,toneMapped:false
  }));
  ring.material.forceSinglePass=true;
  ring.name="Mastic resin";
  return ring;
}

export function relicSkills(scene,ground){
  let beat,focus,harvest,charge,pool,ring,wasUp;
  function clear(){
    beat=-Infinity;focus=harvest=charge=0;pool=null;wasUp=false;
    if(ring)ring.visible=false;
  }
  clear();
  const onBeat=time=>time-beat>=.75&&time-beat<=1.25;
  function boost(id,time){
    if(id==="tempo"&&onBeat(time)||id==="carbine"&&focus>=1)return 2;
    if(id==="comet"&&charge===3)return 3;
    return 1;
  }
  function hit(id,time,food){
    if(id==="tempo")beat=time;
    if(id==="carbine")focus=0;
    if(id==="comet"&&charge===3)charge=0;
    if(id==="orchard"&&food<3&&++harvest===5){
      harvest=0;
      return true;
    }
    return false;
  }
  function bark(id,p,time){
    if(id==="comet")charge|=1;
    if(id!=="mastic")return;
    if(!ring){ring=resin();scene.add(ring);}
    ring.visible=true;
    const level=ground?.(p.x,p.z)??p.y;
    ring.position.set(p.x,Math.max(.103,level+.045),p.z);
    ring.scale.setScalar(3);ring.material.opacity=.72;
    pool={origin:{x:p.x,y:level,z:p.z},next:time+.75,left:4};
  }
  function tick(id,dt,time,speed,up,reduced,strike){
    if(id==="comet"){
      if(up&&!wasUp)charge|=2;
      wasUp=up;
    }
    if(id==="carbine")focus=speed>.22||up?0:Math.min(1,focus+dt);
    if(!pool)return;
    if(time>=pool.next){
      const q=pool;
      if(!--q.left){pool=null;ring.visible=false;}
      q.next+=.75;
      strike(q.origin,3,17);
    }
    if(pool){
      const phase=(pool.next-time)/.75;
      ring.scale.setScalar(reduced?3:3-.19*phase);
      ring.material.opacity=reduced?.63:.8-.48*phase;
    }
  }
  function label(id,time,food){
    if(id==="tempo"&&time-beat<=1.25)return onBeat(time)?"Beat · ×2":"Wait for beat";
    if(id==="orchard")return food>=3?"Biscuits full":"Orchard "+harvest+"/5";
    if(id==="comet")return ["Jump + bark","Jump to charge","Bark to charge","Comet · ×3"][charge];
    if(id==="carbine")return focus>=1?"Focused · ×2":"Aim "+Math.floor(focus*100)+"%";
    if(id==="mastic"&&pool)return "Resin ×"+pool.left;
  }
  return {hit,boost,clear,bark,tick,label};
}
