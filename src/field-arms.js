import { Sr as Ring, de as Mesh, On as Basic, en as DoubleSide } from "./three.js";

export const fieldArms = [
  {id:"kite",name:"Kite Saber",unlock:2,style:"Strike in midair for double damage and a full stamina refund.",damage:29,reach:2.6,cost:15,cooldown:.69,arc:-.2},
  {id:"maul",name:"Bloodstone Maul",unlock:4,style:"Hit back within 2 s to recover half the last wound.",damage:56,reach:2.45,cost:25,cooldown:1.04,arc:.1},
  {id:"mine",name:"Briar Mine",unlock:6,style:"Plant a seed underfoot. Step away as it erupts after 0.9 s.",damage:91,reach:3.25,cost:27,cooldown:1.54,arc:-1},
  {id:"conch",name:"Echo Conch",unlock:8,style:"Store up to 3 echoes on hit. Bark to release them in a 7 m wave.",damage:25,reach:3.6,cost:14,cooldown:.63,arc:.05},
  {id:"prism",name:"Prism Fork",unlock:11,style:"Pierce a line. Spend up to 40 stamina for +2 damage per point above 10.",damage:25,reach:8,cost:10,cooldown:.92,arc:.88},
  {id:"dial",name:"Eclipse Dial",unlock:13,style:"Cast a ring of shadow. Enemies inside 2 m escape the ring.",damage:67,reach:5.8,minReach:2,cost:27,cooldown:1.19,arc:-1}
];

export const fieldIcons = {
  kite:'<path fill="#99ecd4" d="M10 29Q14 12 37 2L21 22l-6 1 3 2-4 6Z"/><path fill="#eefdf9" d="M12 28Q19 12 37 2L22 15Z"/><path d="m4 37 10-10M6 22l14 11" stroke="#ffcb79" stroke-width="4"/>',
  maul:'<path stroke="#d79a65" stroke-width="5" d="M5 36 23 17"/><path fill="#ea5479" d="M12 5l11-3 15 15-4 11-10-1L11 14Z"/><path fill="#913752" d="M14 15 24 10l7 8-4 10Z"/><path fill="none" stroke="#ffca7a" stroke-width="3" d="m10 10 20 20M20 2l18 17"/>',
  mine:'<path stroke="#e5b871" stroke-width="4" d="m6 36 16-17"/><path fill="#68d690" d="m9 23-6-7 9-1-3-9 10 3 6-8 4 10 10 2-6 8 4 9-10-1-5 8-4-10Z"/><circle cx="22" cy="19" r="9" fill="#327666"/><circle cx="21" cy="17" r="5" fill="#fce384"/>',
  conch:'<path fill="#ffac89" d="M4 36 9 17 6 9l8 2 1-9 7 6 7-6 1 9 8 1-5 6 4 7-14 5-8-3Z"/><path fill="none" stroke="#fff0bf" stroke-width="3" d="M9 18c7-16 30-5 20 6-7 7-17-4-9-8q6-2 4 5"/>',
  prism:'<path stroke="#cf8ffa" fill="none" stroke-width="5" d="m23 2-12 14 12 12 15-14"/><path stroke="#ffc67c" stroke-width="5" d="M4 36 17 23"/><path fill="#c1ffff" d="m22 19 1-8 12-6-6 12Z"/>',
  dial:'<circle cx="20" cy="17" r="14" fill="#483984" stroke="#ffd375" stroke-width="3"/><path fill="#c6a2ff" d="M25 6C8 7 9 28 25 27Q14 18 25 6Z"/><path stroke="#ffd375" stroke-width="4" d="M20 31v8M33 17h7M0 17h7"/><path fill="#ffefbd" d="m25 10 2 5 4 2-4 2-2 5-2-5-4-2 4-2Z"/>'
};

export const fieldColors = {kite:0x7debd2,maul:0xff5261,mine:0x8ffa98,conch:0xffae85,prism:0xbf92ff,dial:0xc5a2ff};

// These six heads share the workshop's wrapped grip and batched vertex colours.
// Geometry along local Y follows the jaw, while the attack trace points down +Z.
export function fieldHead(id, {part, wave, band, profile, rod, bead, tip, hue, arc, reach, minReach}) {
  const {sin,cos,PI,acos}=Math,half=PI/2;
  const gold=0xe7a044,pale=0xffe8b2,dark=0x27263c;
  const sweep=(inner,outer,y,angle=acos(arc),color=hue)=>
    wave.part(new Ring(inner,outer,56,1,half-angle,angle*2),color,0,y,0,1,1,1,half);
  if(id==="kite"){
    // A backswept blade with a split quillon and silver cutting edge.
    for(const s of [-1,1]){
      part(rod,gold,0,.21,s*.085,.022,.2,.022,half+s*.24);
      part(bead,pale,0,.185,s*.179,.03,.03,.03);
    }
    const edge=[[.2,.024,.04,0],[.49,.019,.074,.009],[.72,.013,.085,.064],[.88,.008,.059,.154],[1,.001,.001,.25]];
    part(profile(edge,6,false),hue,0,0,0,1,1,1);
    part(profile(edge.map(([y,x,z,d])=>[y,x*.61,z*.28,d-z*.82]),6,false),0xedffff,0,0,0,1,1,1);
    for(let j=0;j<3;j++)sweep(.94-j*.14,.99-j*.13,.22+j*.14,acos(arc)-j*.18,j===1?pale:hue);
  }else if(id==="maul"){
    band(dark,.358,.041,.37);
    part(bead,0x9d2440,0,.599,0,.165,.176,.177);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      part(bead,j%2?hue:0x6b1e3f,sin(a)*.14,.597,cos(a)*.14,.047,.138,.054,0,a);
      wave.part(tip,hue,.84*sin(a*.35-1.24),.28,.84*cos(a*.35-1.24),.063,.48,.059);
    }
    for(const s of [-1,1])band(gold,.6+s*.11,.15,.039);
    band(pale,.75,.087,.046);
    sweep(.88,1,.12);
  }else if(id==="mine"){
    band(gold,.232,.068,.114);
    part(bead,0x277560,0,.448,0,.143,.189,.143);
    for(let j=0;j<16;j++){
      const a=j*PI/4,r=j<8?.135:.116;
      part(tip,j%2?0x3bb377:hue,r*sin(a),j<8?.403:.535,r*cos(a),.045,.172,.043,j<8?.93:.57,a);
    }
    part(bead,pale,0,.628,0,.062,.068,.062);
    // Only the small planting flash travels with the mouth. The seed stays put.
    sweep(.07,.11,.12);
  }else if(id==="conch"){
    band(gold,.25,.064,.17);
    for(let j=0;j<26;j++){
      const a=j*.367,r=.023+j*.0065,w=.021+.0033*j;
      part(bead,j%3?hue:pale,r*cos(a),.506+r*sin(a),0,w,w,w*1.12);
      if(j>13&&j%2===0)part(tip,pale,(r+w)*cos(a),.506+(r+w)*sin(a),0,.039,.116,.038,0,0,a-half);
    }
    for(let j=0;j<3;j++)sweep(.934-.24*j,.972-.24*j,.17+j*.1);
  }else if(id==="prism"){
    band(gold,.274,.055,.213);
    part(rod,dark,0,.362,0,.033,.334,.033,0,0,half);
    for(const s of [-1,1]){
      part(rod,hue,s*.146,.547,0,.032,.398,.032);
      part(tip,pale,s*.146,.77,0,.049,.153,.05);
      part(tip,0x89ffff,0,.498+s*.088,0,.075,.177,.058,s<0?PI:0);
      wave.part(rod,s<0?hue:0x90ffff,.064*s,.48,.51,.025,.973,.025,half);
    }
    for(let j=1;j<6;j++)wave.part(new Ring(.79,1,6),pale,0,.48,j*.18,.216,.216,1);
  }else if(id==="dial"){
    band(gold,.264,.031,.173);
    part(new Ring(.855,1,36),gold,0,.51,0,.219,.219,1);
    part(bead,0x302953,0,.51,0,.152,.152,.083);
    for(const s of [-1,1])part(new Ring(.71,1,32,1,1.29,3.7),hue,0,.51,s*.073,.123,.123,1);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      part(tip,j%3?gold:pale,.23*sin(a),.51+.23*cos(a),0,.018,j%3?.054:.128,.018,0,0,-a);
    }
    sweep(minReach/reach,minReach/reach+.018,.15);
    sweep(.975,1,.15);
    for(let j=0;j<24;j++){
      const a=j*PI/12;
      wave.part(tip,j%3?hue:pale,.94*sin(a),.22,.94*cos(a),.012,.32,.012,half,a);
    }
  }
}

export const seedFuse=.9, echoReach=7;

// The blast stays in world space even if the dog retreats during the fuse.
// Reuse a single batched mesh for the duration of the encounter.
export function fieldBurst(scene, parts, cone){
  let mesh, start, fuse, radius;
  function show(position,time,seed,reach){
    if(!mesh){
      const {part,finish}=parts();
      part(new Ring(.97,1,64),0xffffff,0,.066,0,1,1,1,Math.PI/2);
      for(let j=0;j<20;j++){
        const a=j*Math.PI/10;
        part(cone,0xffffff,.86*Math.sin(a),.193,.86*Math.cos(a),.014,.351,.014,.29,a);
      }
      mesh=new Mesh(finish(),new Basic({side:DoubleSide,transparent:true,depthWrite:false,toneMapped:false}));
      mesh.name="Field burst";mesh.material.forceSinglePass=true;
      scene.add(mesh);
    }
    mesh.position.set(position.x,Math.max(.062,position.y),position.z);
    mesh.material.color.setHex(seed?fieldColors.mine:fieldColors.conch);
    start=time;radius=reach;fuse=seed?seedFuse:0;
    mesh.visible=true;
  }
  function hide(){if(mesh)mesh.visible=false;}
  function tick(time,active,reduced){
    if(!mesh?.visible)return;
    const t=time-start-fuse;
    if(!active||t>.36)return hide();
    const wave=Math.min(1,Math.max(0,t/.12));
    const scale=reduced?1:t<0?.1+.9*(1+t/fuse)**2:1;
    mesh.scale.set(radius*scale,reduced?.27:t<0?.44:1+wave,radius*scale);
    mesh.material.opacity=(reduced?.32:.76)*(t<0?.72:1-Math.max(0,(t-.12)/.24));
  }
  return {show,tick,hide};
}
