// These attacks use the elite pack's fixed wind-up frame. In each disc the
// first two coordinates are metres right and forward, the last two are the
// fractional start and end of its damage window.
const {sin,cos,PI,max,min,abs}=Math;
const clamp=x=>min(1,max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const pulse=(u,t,width)=>ease(1-abs(t-u)/width);
const sides=[-1,1];
const featherAngles=[-.66,-.33,0,.33,.66];
export const scrubHunters=[
  {id:"hyena",name:"Striped Hyena",tip:"Back away from the double jaw snap",
    hp:172,damage:31,speed:3.95,reach:3.1,tell:.91,duration:1.15,rest:1.84,r:1.08,height:.94,
    color:0xff9159,sites:[[-380,-295],[-530,1320],[-40,895]],
    discs:d=>[[-.67,d*.68,.16,.33],[.67,d,.63,.81]],
    travel:(u,d)=>[0,max(0,d-.83)*(.61*ease(u/.23)+.39*ease((u-.38)/.31))],
    sculpt:quadruped},
  {id:"oryx",name:"Arabian Oryx",tip:"Sidestep the horns before the charge",
    hp:187,damage:34,speed:3.12,reach:6,tell:1.24,duration:.95,rest:2.34,r:.94,height:1.02,
    color:0xffdc90,sites:[[-475,830],[-485,1465],[-240,-180]],
    discs:d=>Array.from({length:5},(_,i)=>[0,d*(i+1)/5,i*.15,.19+i*.15]),
    travel:(u,d)=>[0,max(0,d-.83)*clamp(u/.72)],
    sculpt:quadruped},
  {id:"hare",name:"Cape Hare",tip:"Jump the zigzag kicks",
    hp:126,damage:23,speed:4.12,reach:5,tell:.8,duration:1.28,rest:1.55,r:.99,height:.32,
    color:0xffbe8b,sites:[[-345,-85],[-500,1030],[385,-15]],
    discs:d=>[[-1.12,d/3,.23,.34],[1.12,2*d/3,.56,.67],[0,d,.89,1]],
    travel:(u,d)=>[-1.12*ease(3*u)+2.24*ease(3*u-1)-1.12*ease(3*u-2),d*u],
    sculpt:quadruped},
  {id:"stork",name:"White Stork",tip:"Step back beyond all three beak strikes",
    hp:151,damage:28,speed:3.37,reach:2.36,tell:1.03,duration:1.39,rest:1.77,r:.94,height:1.38,
    color:0xff6277,sites:[[-170,1025],[-440,1235],[-400,1040]],
    discs:d=>[[-1.31,d*.66,.12,.24],[1.31,d*.66,.44,.56],[0,d,.75,.91]],
    travel:(u,d)=>[0,max(0,d-1.26)*ease(u/.66)],sculpt:bird},
  {id:"peacock",name:"Indian Peafowl",tip:"Close in under the fan of feathers",
    hp:139,damage:25,speed:2.73,reach:5.6,tell:1.17,duration:1.08,rest:2.1,r:.94,height:.65,
    color:0x38f7e8,sites:[[430,165],[-110,-235],[-15,-220]],
    discs:d=>featherAngles.map(a=>[sin(a)*d,cos(a)*d,.66,.88]),
    flight:.66,sculpt:bird},
  {id:"deathstalker",name:"Deathstalker",tip:"Move sideways past the venom drops",
    hp:154,damage:27,speed:3.45,reach:5.15,tell:1.04,duration:1.79,rest:1.47,r:1.03,height:.34,
    color:0xb2ee3d,sites:[[-335,-355],[-80,-290],[-385,-40]],
    discs:d=>[[0,d,.26,1],[0,d+1.84,.52,1],[0,max(0,d-1.84),.78,1]],
    flight:.26,sculpt:scorpion}
];

const ink=0x211b20,cream=0xffefdb,rust=0xad5f30,coal=0x362927;
function eye(p,g,s,x,y,z,r){
  p(g,ink,s*x,y,z,r,r*.95,r);
  p(g,0xdf9344,s*x,y,z+r*.48,r*.78,r*.8,r*.52);
  p(g,0x171214,s*x,y,z+r*.82,r*.45,r*.59,r*.35);
  p(g,0xfff3d1,s*x-r*.18,y+r*.29,z+r*1.11,r*.2,r*.2,r*.2);
}

// Rig parts share a vertex-painted material. Only the first nearby animal
// of a species bakes a set of meshes, including its moving joints.
export function createScrubHunter(parts,spec){
  const {root,body,paint}=parts;
  root.name=spec.name;
  const animate=spec.sculpt(parts,spec.id);
  parts.dispose();
  return {root,pose(time,state,u,reduced){
    const moving=state==="chase"||state==="flee";
    const motion=reduced?.18:1;
    const hit=state==="hit"?sin(PI*u):0;
    const breath=motion*sin(3.4*time),step=moving?motion*sin(15*time):0;
    const wind=state==="wind"?ease(u):0;
    const strike=state==="attack"?u:-1;
    const brace=wind+(strike>=0?1:state==="recover"?1-ease(u*3):0);
    paint.emissive.setHex(hit?0xff5130:spec.color);
    paint.emissiveIntensity=.43*hit+.13*wind;
    body.rotation.set(-.27*hit*motion,0,.029*step);
    animate(strike,brace,step,breath,state==="idle"?.32*motion*sin(1.63*time):0,time,motion);
  }};
}

function quadruped({body,piece,ball,bead,spike},id){
  const buck=id==="oryx",hare=id==="hare",dog=id==="hyena";
  const fur=buck?0xeee1cc:hare?0xae8054:0xb39470;
  const back=hare?0x836147:0x635245;
  const height=buck?.771:hare?.222:.546;
  const length=buck?.616:hare?.279:.514;
  const w=buck?.203:hare?.135:.191;
  const depth=buck?.261:hare?.138:.211;
  const legs=[],ears=[];
  piece(body,0,0,0,(p,line)=>{
    p(ball,fur,0,0,0,w,depth,length,dog?-.139:0);
    p(ball,fur,0,hare?.048:-.032,-length*.53,w*.93,depth*1.02,length*.65);
    p(ball,buck?fur:cream,0,-depth*.5,0,w*.84,depth*.59,length*.82);
    if(dog){
      p(ball,fur,0,.087,.316,.184,.225,.259);
      // The mane tapers from high shoulders to the low rump.
      for(let i=0;i<16;i++)
        p(spike,i%3?coal:back,0,.318-.016*i,.419-i*.052,.043,.202-.005*i,.085,-.61);
      for(const s of sides)for(let j=-3;j<=3;j++){
        const z=j*.101;
        p(bead,coal,s*w*(.93-.019*j*j),.029+j*.013,z,.025,.128,.026,.54*j/3,0,s*.08);
      }
    }
    if(buck){
      for(const s of sides)p(ball,coal,s*.176,-.099,-.027,.021,.033,.294);
    }
    if(hare){
      p(ball,cream,0,.054,-.291,.062,.081,.058,-.5);
      p(ball,back,0,.098,-.076,.097,.058,.197);
    }
    if(!hare) {
      line(fur,[0,.038,-length],[0,-.152,-length-.145],.043);
      p(ball,dog?coal:ink,0,-.194,-length-.149,dog?.079:.045,dog?.167:.214,.068,.33);
    }
  });
  // Drop the entire neck over the brisket to line the horns up with the
  // charge. The skull has its own joint to keep the muzzle clear of the ground.
  const neck=buck&&piece(body,0,.016,.363,p=>p(ball,fur,0,.167,.09,.157,.328,.159,.49));
  const head=piece(neck||body,0,buck?.333:hare?.109:.131,buck?.159:hare?.178:.395,(p,line)=>{
    const r=hare?.099:.142;
    p(ball,fur,0,.009,.063,r*1.07,r,r*1.24);
    p(ball,hare?cream:fur,0,-.044,.148,r*.88,r*.68,r*1.06,.21);
    p(ball,buck?coal:hare?fur:0x544237,0,-.044,.18,r*.68,r*.54,r*1.18,.27);
    p(bead,ink,0,-.062,hare?.232:.318,hare?.018:.058,hare?.017:.034,hare?.016:.035);
    for(const s of sides){
      if(!hare){
        p(ball,fur,s*.126,.116,.007,.059,.121,.046,-.18,0,-s*(buck?.99:.46));
        p(ball,coal,s*.134,.128,.035,.035,.089,.024,-.18,0,-s*(buck?.99:.46));
      }
      if(buck){
        p(ball,coal,s*.089,.012,.153,.055,.029,.102,.34,-s*.24);
        line(0x47372d,[s*.079,.103,.054],[s*.145,.45,-.142],.031);
        for(let j=0;j<10;j++)
          p(bead,ink,s*(.082+j*.0066),.126+j*.031,.041-j*.017,.036,.015,.036,-.54);
        line(ink,[s*.145,.448,-.142],[s*.187,.909,-.438],.031,spike);
      }
      if(dog)p(bead,coal,s*.094,.005,.171,.043,.054,.037,.49);
      eye(p,bead,s,hare?.082:.102,.024,hare?.116:.167,hare?.024:.022);
    }
  });
  if(hare)for(const s of sides)ears.push(piece(head,s*.043,.071,.046,p=>{
    p(ball,fur,0,.13,0,.042,.146,.029);
    p(ball,0xe7af94,0,.127,.013,.03,.11,.02);
    p(bead,coal,0,.238,0,.031,.052,.024);
  }));
  const jaw=dog&&piece(head,0,-.069,.107,p=>{
    p(ball,coal,0,-.036,.086,.078,.036,.121);
    p(ball,0xbc615e,0,-.017,.102,.055,.021,.088);
    for(const s of sides)p(spike,cream,s*.048,-.005,.15,.015,.063,.014,.2);
  });
  for(const s of sides)for(const f of sides){
    const front=f>0,legColor=buck?0x49312b:fur;
    const r=buck?.033:hare?.024:.04;
    legs.push(piece(body,s*w*.601,0,length*f*.603,(p,line)=>{
      const knee=[0,-height*.53,front?-.035:.105],heel=[0,-height*.763,front?.012:-.06];
      const toe=[0,-height+.029,.01];
      p(ball,fur,0,-.045,0,w*.46,depth*.89,length*.287);
      line(fur,[0,-.05,0],knee,r*1.53);
      line(legColor,knee,heel,r*1.1);
      line(legColor,heel,toe,r*.86);
      p(bead,buck?ink:hare?cream:coal,0,toe[1],.033,r*1.33,.032,hare?.091:r*1.72);
      if(dog)for(let j=0;j<4;j++)
        p(bead,coal,0,-.181-j*.072,(front?-.029:.095)*(1-.41*j),.055,.019,.057,.14);
    }));
  }
  return (u,brace,step,breath,look)=>{
    const snap=dog?pulse(u,.24,.19)+pulse(u,.71,.19):0;
    const hop=hare&&u>=0?sin(PI*(3*u%1)):0;
    const run=buck&&u>=0&&u<.72?sin(6*PI*u/.72):step;
    body.position.y=height+.008*breath+.026*abs(run)+.48*hop;
    if(neck)neck.rotation.x=1.19*brace;
    head.rotation.x=hare?.16*hop:buck?.94*brace:.13*brace+.24*snap;
    head.rotation.y=look+(dog?.81*(pulse(u,.71,.28)-pulse(u,.24,.23)):0);
    if(jaw)jaw.rotation.x=.6*brace-.59*snap;
    for(const [j,ear] of ears.entries())ear.rotation.set(-.26-.9*hop+.11*breath,0,sides[j]*.22);
    if(hare&&u>=0)body.rotation.y=.88*(pulse(u,.47,.16)-pulse(u,.14,.16)-pulse(u,.8,.16));
    for(let j=0;j<4;j++){
      const front=j%2===1;
      const stride=hare?step*(front?1:-1):run*(j===1||j===2?1:-1);
      legs[j].rotation.x=.48*stride+(front?-.83:.96)*hop;
    }
  };
}

function bird({body,piece,ball,bead,spike},id){
  const stork=id==="stork",height=stork?.657:.427;
  const white=0xf1ebdf,blue=0x116dc5,green=0x048573,gold=0xd4ae58,red=0xdd4b2c;
  const coat=stork?white:blue;
  const wings=[],legs=[],fan=[];
  piece(body,0,0,0,p=>{
    p(ball,coat,0,0,0,.181,.183,.359,-.14);
    p(ball,stork?ink:green,0,.066,-.04,.174,.135,.305);
    for(let k=-3;k<=3;k++)
      p(bead,stork?white:green,k*.036,.018,-.289,.044,.033,.231,.11,-k*.11);
  });
  const neck=piece(body,0,.027,.225,(p,line)=>{
    p(ball,coat,0,.101,.072,.119,.184,.124,.46);
    line(coat,[0,.159,.115],[0,.331,.087],.071);
    line(coat,[0,.329,.085],[0,.48,.153],.058);
    p(ball,coat,0,.47,.177,.096,.095,.139);
    for(const s of sides){
      p(ball,stork?ink:white,s*.079,.487,.199,.021,.034,.093);
      eye(p,bead,s,.087,.491,.224,.023);
    }
    if(stork){
      line(red,[0,.452,.254],[0,.428,.633],.039,spike);
      line(0x953321,[0,.439,.262],[0,.418,.622],.027,spike);
    }else{
      line(0x9c896c,[0,.456,.24],[0,.419,.366],.041,spike);
      for(let k=-3;k<=3;k++){
        const end=[k*.029,.66,.126-.006*k*k];
        line(ink,[0,.54,.158],end,.004);
        p(bead,k%2?green:blue,...end,.024,.036,.012);
      }
    }
  });
  for(const s of sides){
    legs.push(piece(body,s*.074,-.04,0,(p,line)=>{
      const joint=[0,-height*.45,-.081],toe=[0,-height+.055,.027];
      const shade=stork?red:0xb6926a;
      p(ball,coat,0,-.097,-.012,.064,.121,.081);
      line(shade,[0,-.09,0],joint,.021);
      line(shade,joint,toe,.016);
      for(let j=-1;j<=1;j++)line(shade,toe,[j*.057,-height+.044,.162],.014,spike);
    }));
    wings.push(piece(body,s*.137,.087,.069,p=>{
      p(ball,stork?white:0x935132,.095*s,0,-.114,.228,.072,.207);
      for(let j=0;j<9;j++){
        const long=stork?.305:.175;
        p(bead,j<7?ink:coat,s*(.147+.056*j),0,-.266+j*.044,long,.029,.058,0,s*(.95-j*.086));
        p(bead,stork?white:gold,s*(.118+.038*j),.021,-.204+j*.037,long*.64,.031,.066,0,s*.66);
      }
    }));
    if(!stork)fan.push(piece(body,0,.019,-.205,(p,line)=>{
      // Iridescent eye spots, on independently opening halves of the train.
      for(let j=0;j<13;j++){
        const a=(j+.5)*.101,x=s*sin(a),y=cos(a),z=-.014*j;
        line(0x587d43,[0,0,0],[x*1.06,y*1.06,z],.015);
        const leaf=(color,r,front,w,h)=>p(bead,color,r*x,r*y,z+front,w,h,.021,0,0,-s*a);
        leaf(j%2?0x217651:0x308751,.774,0,.087,.391);
        leaf(gold,1.034,.012,.065,.112);
        leaf(0x0cafce,1.052,.026,.055,.076);
        leaf(0x172958,1.063,.04,.036,.048);
        leaf(0x80ae51,.703,.024,.013,.248);
      }
    }));
  }
  return (u,brace,step,breath,look)=>{
    const a=pulse(u,.18,.15),b=pulse(u,.5,.15),c=pulse(u,.83,.15);
    const strike=stork?a+b+c:pulse(u,.14,.14);
    body.position.y=height+.009*breath+.024*abs(step)-.071*strike;
    neck.rotation.order="YXZ";
    neck.rotation.x=.089+.055*breath-.42*brace+(stork?1.73:.8)*strike;
    neck.rotation.y=look+(stork?(b-a)*.88:0);
    for(let j=0;j<2;j++){
      legs[j].rotation.x=.4*sides[j]*step;
      wings[j].rotation.order="YZX";
      wings[j].rotation.y=sides[j]*(1.08-.82*brace);
      wings[j].rotation.z=sides[j]*(-.22+.04*breath+brace*.57-.34*strike);
      if(!stork) {
        const spread=.69+.31*brace+.013*breath;
        fan[j].scale.x=spread;
        fan[j].rotation.x=-.44+.34*brace+.063*strike;
      }
    }
  };
}

function scorpion({body,piece,ball,bead,spike}){
  const amber=0xea9e32,sand=0xffce5c,brown=0x82412b;
  const claws=[],legs=[];
  piece(body,0,0,0,p=>{
    p(ball,brown,0,.011,0,.151,.093,.248);
    for(let j=0;j<6;j++){
      const z=-.204+j*.065;
      p(bead,j%2?amber:sand,0,.03,z,.141-.004*(3-j)**2,.094,.06);
      p(bead,brown,0,.116,z,.023,.018,.037);
    }
    p(ball,amber,0,.032,.165,.143,.091,.113);
    for(const s of sides)eye(p,bead,s,.04,.108,.218,.018);
  });
  for(const s of sides){
    claws.push(piece(body,s*.119,.055,.126,(p,line)=>{
      line(amber,[0,0,0],[s*.164,.018,.117],.037);
      p(ball,sand,s*.176,.02,.166,.078,.066,.118,0,-s*.21);
      for(const k of sides)line(brown,[s*.17+k*.052,.026,.232],[s*.129+k*.022,.028,.351],.028,spike);
    }));
    // Alternating tetrapods, each foot opposite the one across the body.
    legs.push(piece(body,0,0,0,(p,line)=>{
      for(let j=0;j<4;j++){
        const k=j%2?s:-s,z=-.146+j*.081;
        const knee=[k*(.246+.027*sin(j)),.047,z*1.33];
        line(amber,[k*.081,0,z],knee,.024);
        line(sand,knee,[k*.357,-.083,z*1.73],.027,spike);
      }
    }));
  }
  const tail=piece(body,0,.017,-.193,(p,line)=>{
    for(let j=0;j<9;j++){
      const a=PI*j/8;
      p(ball,j===6?brown:amber,0,.246*(1-cos(a)),-.224*sin(a),.066-j*.003,.061,.082,-a);
    }
    p(ball,brown,0,.472,.092,.062,.071,.092,.35);
    line(ink,[0,.467,.128],[0,.374,.224],.043,spike);
  });
  return (u,brace,step,breath,look)=>{
    const spit=pulse(u,0,.1)+pulse(u,.26,.11)+pulse(u,.52,.11);
    body.position.y=.092+.005*breath;
    tail.rotation.x=.082*breath-.29*brace+.84*spit;
    tail.rotation.z=.32*look;
    for(let j=0;j<2;j++){
      legs[j].position.z=.047*step*sides[j];
      claws[j].rotation.set(-.38*brace,sides[j]*(.45*brace-.69*spit),0);
    }
  };
}
