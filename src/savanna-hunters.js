// Distances in metres from the cast origin, along the locked attack frame.
// Moving warnings sample the same path as the rig. Casts use normalized time.
const {sin,cos,abs,min,max,PI}=Math,sides=[-1,1];
const clamp=t=>min(1,max(0,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const beat=(u,t,w)=>ease(1-abs(u-t)/w);
const trail=(path,times,w)=>d=>times.map(t=>[...path(t,d),t-w,t+w]);
const sprint=(u,d)=>[0,(d+.52)*clamp((u-.08)/.7)**2];
function flank(u,d){
  const k=ease(u/.72);
  return [-1.58*sin(k*PI),d*k-.82*ease((u-.78)/.22)];
}
function hook(u,d){
  const k=ease((u-.08)/.78);
  return [1.55*sin(PI*k),d*k];
}
function bound(u,d){
  const a=ease(u/.36),b=ease((u-.47)/.37);
  return [-1.08*(a-b),d*(.47*a+.53*b)];
}
const kick=(u,d)=>[0,(d-.82)*ease(u/.35)];
const pivot=(u,d)=>[0,(d-1.04)*ease(u/.34)];
const rotate=u=>2*PI*ease((u-.15)/.85);

export const savannaHunters=[
  {id:"cheetah",name:"Cheetah",tip:"Sidestep the accelerating sprint",
    hp:161,damage:33,speed:4.81,reach:6.15,tell:.99,duration:.97,rest:1.91,r:.85,height:1.04,
    color:0xffbb36,sites:[[187,1163],[-981,1656],[-162,2049]],
    travel:sprint,discs:trail(sprint,[.26,.39,.49,.57,.64,.7,.76],.065),sculpt:predator},
  {id:"paintedDog",name:"African Wild Dog",tip:"Back away from the flanking bite",
    hp:149,damage:28,speed:4.45,reach:4.31,tell:.94,duration:1.28,rest:1.63,r:.85,height:.97,
    color:0xff9748,sites:[[-776,1757],[107,1353],[-243,2203]],
    travel:flank,discs:trail(flank,[.45,.54,.65,.75],.063),sculpt:predator},
  {id:"buffalo",name:"Cape Buffalo",tip:"Dodge outside the curved horn charge",
    hp:236,damage:41,speed:3.15,reach:5.85,tell:1.27,duration:1.26,rest:2.4,r:1.12,height:1.33,
    color:0xff6541,sites:[[-992,1524],[-60,1648],[-570,1985]],
    travel:hook,discs:trail(hook,[.26,.36,.46,.56,.66,.76,.86],.082),sculpt:bovid},
  {id:"kudu",name:"Greater Kudu",tip:"Step sideways clear of both bounds",
    hp:192,damage:35,speed:4.16,reach:5.48,tell:1.03,duration:1.53,rest:2.05,r:1.06,height:1.31,
    color:0xffd768,sites:[[162,1427],[-931,1725],[-54,2209]],
    travel:bound,discs:trail(bound,[.4,.89],.063),sculpt:bovid},
  {id:"baboon",name:"Olive Baboon",tip:"Run forward under the fruit barrage",
    hp:163,damage:27,speed:3.94,reach:6.22,tell:1.01,duration:1.82,rest:1.86,r:.91,height:.73,
    color:0xff8639,sites:[[-589,1781],[-212,1924],[89,1791]],flight:.31,flightY:.89,
    discs:d=>[[-1.42,d,.31,.54],[1.42,d,.47,.7],[-.71,d+1.43,.63,.86],[.71,d+1.43,.63,.86],[0,d,.79,1]],
    sculpt:baboon},
  {id:"ostrich",name:"Common Ostrich",tip:"Retreat before the scissor kicks",
    hp:181,damage:34,speed:4.38,reach:3.92,tell:.98,duration:1.44,rest:1.94,r:.94,height:1.26,
    color:0xffad88,sites:[[-915,1519],[88,1530],[-359,2172]],
    travel:kick,discs:d=>[[-.64,d-.14,.37,.51],[.64,d-.14,.59,.73],[0,d,.81,.95]],sculpt:ostrich},
  {id:"hippo",name:"Hippopotamus",tip:"Move diagonally between the splashes",
    hp:249,damage:39,speed:2.78,reach:4.95,tell:1.32,duration:1.66,rest:2.37,r:1.09,height:1.1,
    color:0x51d9ff,sites:[[-212,1532],[-517,2046],[-1035,1681]],flight:.38,flightY:.95,
    discs:d=>[[0,d,.38,.64],[-1.6,d,.53,.8],[1.6,d,.53,.8],[0,d-1.6,.69,.96],[0,d+1.6,.69,.96]],
    sculpt:hippo},
  {id:"crocodile",name:"Nile Crocodile",tip:"Jump the low tail sweep",
    hp:213,damage:36,speed:3.35,reach:3.52,tell:1.11,duration:1.51,rest:2.13,r:.86,height:.46,
    color:0xa4dc51,sites:[[-88,1501],[-472,2108],[-64,1863]],
    travel:pivot,discs:d=>[.4,.49,.575,.66,.75].map(t=>[
      -1.04*sin(rotate(t)),d-1.04-1.04*cos(rotate(t)),t-.064,t+.064
    ]),sculpt:crocodile}
];

const ink=0x201d22,ivory=0xfff2db,gold=0xf2ac35,tan=0xc18e5c,black=0x383039;
function eyes(p,bead,x,y,z,r){
  for(const s of sides){
    p(bead,ink,s*x,y,z,r,r,r);
    p(bead,gold,s*x,y,z+.57*r,.76*r,.77*r,.51*r);
    p(bead,ink,s*x,y,z+.9*r,.49*r,.54*r,.28*r);
    p(bead,ivory,s*x-.24*r,y+.33*r,z+1.1*r,.18*r,.18*r,.17*r);
  }
}

// Paired upper and lower limbs. A flexed knee shortens the lifted leg
// on the return stroke, and forelegs extend together during a bound.
function gait({piece,body,ball,bead},h,x,z,w,fur,shin,hoof){
  const legs=[];
  for(const side of sides)for(const end of sides){
    const joint=[0,-h*.51,-end*.056];
    const upper=piece(body,x*side,0,z*end,(p,line)=>{
      p(ball,fur,0,-h*.14,0,w,h*.34,w*1.35);
      line(fur,[0,-h*.21,0],joint,w*.58);
    });
    const lower=piece(upper,...joint,(p,line)=>{
      const foot=[0,-h*.49+w*.43,end*.056];
      line(shin,[0,0,0],foot,w*.39);
      p(bead,hoof,0,foot[1],foot[2]+.032,w*.64,w*.44,w*.92);
    });
    legs.push({upper,lower,side,end});
  }
  return (step,bound=0)=>{
    for(const {upper,lower,side,end} of legs){
      const t=side*end*step;
      upper.rotation.x=.53*t-.68*end*bound;
      lower.rotation.x=.61*max(0,-t)+.86*bound;
    }
  };
}
function predator(parts,id){
  const {piece,body,ball,bead}=parts,dog=id==="paintedDog",fur=dog?0x9f5727:0xeaaa4a;
  const h=dog?.49:.56,run=gait(parts,h,.105,.276,.086,fur,ivory,ink);
  piece(body,0,0,0,p=>{
    p(ball,fur,0,0,0,.177,.19,.488);
    p(ball,ivory,0,-.087,.089,.148,.137,.331);
    p(ball,fur,0,.019,.24,.183,.227,.23);
    for(const s of sides)for(let i=-3;i<=3;i++){
      const z=i*.107;
      if(dog){
        p(bead,(i+s)%3?ink:ivory,s*(.151-.005*i*i),.055*sin(i*5+s),z,.048,.108,.092,i*.76);
      }else for(let j=-1;j<=1;j++){
        const y=.101*j+.018*sin(i*4);
        const x=max(.173*Math.sqrt(1-(y/.19)**2-(z/.49)**2),
          .18*Math.sqrt(max(0,1-((y-.019)/.227)**2-((z-.24)/.23)**2)));
        p(bead,ink,s*x,y,z+.018*j,.031,.022,.025);
        if(j===1){
          const top=max(.19*Math.sqrt(1-(z/.488)**2),
            .019+.227*Math.sqrt(max(0,1-((z-.24)/.23)**2)));
          p(bead,ink,s*.047,top-.011,z+.014*s,.025,.018,.024);
        }
      }
    }
  });
  const head=piece(body,0,.078,.348,(p,line)=>{
    p(ball,fur,0,.07,.073,.151,.157,.178);
    p(ball,dog?black:ivory,0,.025,.231,.095,.08,dog?.14:.101);
    p(bead,ink,0,.046,dog?.35:.306,.055,.039,.036);
    for(const s of sides){
      p(ball,ink,s*.117,.195,.012,dog?.103:.066,dog?.14:.075,.054,0,0,-s*.35);
      p(ball,tan,s*.124,.205,.055,dog?.071:.044,dog?.094:.05,.024,0,0,-s*.35);
      if(dog)p(ball,ink,s*.086,.113,.182,.062,.06,.05);
      else line(ink,[s*.077,.104,.207],[s*.094,.011,.233],.013);
      for(let j=0;j<3;j++)p(bead,ink,s*.081,.024-.014*j,.255,.007,.007,.007);
    }
    eyes(p,bead,.085,.114,dog?.225:.219,.032);
  });
  const jaw=piece(head,0,-.021,.103,p=>{
    p(ball,ivory,0,-.014,.086,.089,.043,dog?.153:.121);
    p(ball,0x922536,0,.006,.083,.078,.032,.121);
  });
  const tail=piece(body,0,.037,-.371,p=>{
    for(let i=0;i<10;i++){
      const r=(dog?.053:.042)-.0018*i;
      p(bead,i<6?fur:dog?ivory:i%2?ink:ivory,0,-.178*sin(.35*i),-.077*i,r,r,.091,.64*cos(.35*i));
    }
  });
  return (u,brace,step,breath,look,time,motion)=>{
    const active=u>=0&&u<.8,running=active?motion*sin((dog?6:8)*PI*u/.8):step;
    const snap=beat(u,dog?.63:.71,.17),stride=active?abs(running):0;
    body.position.y=h+.054*abs(running)+.014*breath-.045*brace;
    body.rotation.y=dog?.94*(beat(u,.52,.22)-beat(u,.21,.22)):0;
    head.rotation.set(.34*brace-.51*snap,look,0);
    jaw.rotation.x=.063+.77*beat(u,dog?.48:.56,.18);
    tail.rotation.y=.29*motion*sin(5*time)-body.rotation.y*.67;
    run(running,stride*.48);
  };
}

function bovid(parts,id){
  const {piece,body,ball,bead}=parts,kudu=id==="kudu",fur=kudu?0xb5794e:0x473c36;
  const h=kudu?.91:.74,w=kudu?.204:.358;
  const run=gait(parts,h,w*.68,.422,kudu?.11:.159,fur,kudu?tan:black,ink);
  piece(body,0,0,0,(p,line)=>{
    p(ball,fur,0,0,0,w,w+.033,.706);
    p(ball,fur,0,.039,.327,w,w+.044,.382);
    line(fur,[0,.017,-.642],[0,-.41,-.79],.034);
    p(ball,ink,0,-.453,-.795,.054,.115,.047,.21);
    if(kudu)for(let j=-3;j<=3;j++){
      const z=.137*j;
      for(const s of sides)p(bead,ivory,s*w*Math.sqrt(1-(z/.706)**2),.034,z,.025,.157,.017,.19);
    }
  });
  const head=piece(body,0,.088,.41,(p,line)=>{
    const n=kudu?.46:.15;
    p(ball,fur,0,n*.48,.13,w*.79,n*.74+.11,.227,.37);
    p(ball,fur,0,n,.27,w*.73,.198,.233);
    p(ball,kudu?tan:black,0,n-.074,.431,w*.57,.134,.16);
    p(ball,ink,0,n-.106,.558,w*.49,.076,.062);
    for(const s of sides){
      p(ball,fur,s*w*.78,n+.097,.192,.074,.187,.061,.1,0,-s*1.06);
      p(ball,0xc68e79,s*w*.86,n+.117,.228,.043,.121,.035,.1,0,-s*1.06);
      // Corkscrew horns versus the buffalo's joined boss and rising tips.
      let from=[s*.078,n+.121,.24];
      for(let j=1;j<=15;j++){
        const t=j/15;
        const to=kudu?[s*(.079+.181*t+.055*sin(t*PI*3)),n+.124+.69*t,.21-.26*t+.056*cos(t*PI*3)]:
          [s*(.059+.422*sin(t*1.89)),n+.18-.103*sin(PI*t)+.21*t**5,.22+.12*t];
        const r=(kudu?.054:.12)*(1-.96*t);
        line(kudu?black:0xa59076,from,to,r);
        if(!kudu)p(bead,0x927c62,...from,r*1.04,r*1.04,r*1.04);
        from=to;
      }
      if(kudu)line(ivory,[0,n+.033,.485],[s*.103,n+.104,.39],.016);
    }
    eyes(p,bead,w*.58,n+.041,.414,.036);
  });
  return (u,brace,step,breath,look,time,motion)=>{
    const air=kudu?sin(PI*clamp(u/.36))+sin(PI*clamp((u-.47)/.37)):0;
    const running=!kudu&&u>=0&&u<.86?motion*sin(6*PI*u/.86):step;
    body.position.y=h+.023*breath+.48*air+.049*abs(running);
    body.rotation.y=kudu?0:.73*(beat(u,.24,.23)-beat(u,.69,.25));
    head.rotation.set(.19*brace+(kudu?-.36*air:.52*brace-.64*beat(u,.86,.15)),look,0);
    run(running,air);
  };
}

function baboon(parts){
  const {piece,body,ball,bead,spike}=parts,fur=0x786339,mane=0x54422f,arms=[],legs=[];
  piece(body,0,0,0,(p,line)=>{
    p(ball,fur,0,0,0,.172,.23,.31,-.32);
    p(ball,mane,0,.091,.153,.214,.234,.219);
    line(fur,[0,0,-.218],[0,.242,-.403],.035);
    line(fur,[0,.242,-.403],[0,-.08,-.596],.027);
    for(let j=0;j<13;j++){
      const a=j*2*PI/13;
      p(spike,j%2?fur:mane,.197*sin(a),.087+.214*cos(a),.178,.055,.152,.046,.09,0,-a);
    }
  });
  const head=piece(body,0,.131,.233,p=>{
    p(ball,black,0,.031,.048,.14,.152,.128);
    p(ball,ink,0,-.033,.181,.094,.093,.169,.33);
    p(ball,0x85504a,0,-.118,.218,.084,.029,.09);
    for(const s of sides){
      p(ball,0xba846f,s*.131,.05,.031,.054,.059,.026);
      p(bead,ink,s*.036,-.037,.314,.021,.017,.014);
      p(ball,0x978159,s*.067,.111,.138,.071,.027,.024,0,0,s*.12);
    }
    eyes(p,bead,.067,.072,.147,.027);
  });
  for(const s of sides){
    arms.push(piece(body,s*.151,.105,.145,(p,line)=>{
      p(ball,mane,s*.043,-.113,0,.083,.163,.078,0,0,s*.24);
      line(fur,[s*.063,-.189,.018],[s*.042,-.427,.102],.049);
      p(ball,ink,s*.042,-.447,.121,.062,.049,.071);
      for(let j=-1;j<=1;j++)p(bead,ink,s*.045+.029*j,-.483,.166,.015,.035,.04);
    }));
    legs.push(piece(body,s*.114,-.02,-.161,(p,line)=>{
      p(ball,fur,0,-.09,.041,.079,.154,.09,-.47);
      line(mane,[0,-.173,.092],[0,-.344,-.037],.044);
      p(ball,ink,0,-.365,0,.061,.037,.1);
    }));
  }
  return (u,brace,step,breath,look)=>{
    // Release at the top of each arm stroke and follow through.
    const toss=[beat(u,.07,.093)+beat(u,.39,.083),beat(u,.23,.083)+beat(u,.39,.083)+beat(u,.55,.083)];
    body.position.y=.421+.018*breath+.031*abs(step);
    head.rotation.set(.25*brace,-.21*(toss[0]-toss[1])+look,0);
    for(let i=0;i<2;i++){
      const s=sides[i];
      arms[i].rotation.x=s*.51*step-2.47*brace+1.56*toss[i];
      legs[i].rotation.x=-s*.57*step;
    }
  };
}

function ostrich({piece,body,ball,bead}){
  const wings=[],legs=[],plume=0x292733,skin=0xca8f7b;
  piece(body,0,0,0,p=>{
    p(ball,plume,0,0,0,.292,.344,.472,-.17);
    for(let j=-3;j<=3;j++)
      p(ball,j%2?ivory:ink,.065*j,.164,-.391,.074,.071,.241,.29,-.22*j);
  });
  const head=piece(body,0,.12,.266,(p,line)=>{
    const bend=[0,.286,.174];
    line(skin,[0,0,0],bend,.082);
    line(skin,bend,[0,.79,.126],.057);
    p(ball,0xdbc4a5,0,.8,.166,.119,.124,.156);
    p(ball,0xf4a95a,0,.768,.337,.076,.039,.127,.15);
    p(ball,ink,0,.751,.327,.079,.01,.127,.15);
    eyes(p,bead,.081,.829,.241,.043);
  });
  for(const s of sides){
    wings.push(piece(body,s*.21,.106,.14,p=>{
      for(let j=0;j<9;j++){
        const yaw=s*(.43+.124*j);
        p(ball,ivory,s*(.202+.047*j),-.068,-.337+.028*j,.082,.038,.381,-.03,-yaw);
        p(ball,j%2?ink:black,s*(.102+.037*j),0,-.213+.031*j,.102,.066,.276,-.09,-yaw);
      }
    }));
    legs.push(piece(body,s*.119,-.131,.038,(p,line)=>{
      p(ball,plume,0,-.087,.059,.108,.228,.123,-.28);
      line(skin,[0,-.162,.108],[0,-.444,-.069],.052);
      line(skin,[0,-.444,-.069],[0,-.793,.013],.039);
      for(const j of sides){
        line(skin,[0,-.793,.013],[.046*j,-.827,.216],.043);
        p(ball,ink,j*.046,-.833,.235,.032,.022,.055);
      }
    }));
  }
  return (u,brace,step,breath,look)=>{
    const kicks=[beat(u,.44,.13)+beat(u,.88,.11),beat(u,.66,.13)];
    const thrust=kicks[0]+kicks[1];
    body.position.y=1+.019*breath+.043*abs(step)+.017*thrust;
    head.rotation.set(.26*brace-.46*thrust,look,0);
    for(let i=0;i<2;i++){
      const s=sides[i];
      wings[i].rotation.set(.13,s*(.61-.53*brace),s*(-.43+.34*brace+.08*breath+.44*thrust));
      legs[i].rotation.set(s*.56*step-1.13*kicks[i],0,s*.64*kicks[i]*(1-ease((u-.7)/.12)));
    }
  };
}

function hippo(parts){
  const {piece,body,ball,bead,spike}=parts,skin=0x82747a,pink=0xba807f;
  const run=gait(parts,.642,.221,.384,.182,skin,skin,black);
  piece(body,0,0,0,p=>{
    p(ball,skin,0,0,0,.452,.45,.837);
    p(ball,pink,0,-.161,0,.399,.322,.671);
    p(ball,skin,0,-.099,-.792,.05,.194,.041,.41);
  });
  const head=piece(body,0,.044,.413,p=>{
    p(ball,skin,0,.047,.186,.313,.271,.331);
    p(ball,pink,0,-.028,.46,.346,.16,.28);
    p(ball,skin,0,.023,.452,.338,.128,.271);
    for(const s of sides){
      p(ball,skin,s*.23,.189,.294,.085,.098,.101);
      p(ball,skin,s*.234,.287,.047,.085,.094,.048,0,0,-s*.4);
      p(ball,pink,s*.244,.29,.084,.055,.07,.025,0,0,-s*.4);
      p(ball,skin,s*.164,.111,.593,.083,.07,.091);
      p(ball,black,s*.164,.156,.628,.046,.019,.047,.38);
      p(spike,ivory,s*.231,-.151,.547,.062,.198,.062,PI+.23);
    }
    eyes(p,bead,.242,.208,.353,.042);
  });
  const jaw=piece(head,0,-.089,.147,p=>{
    p(ball,pink,0,-.081,.25,.319,.117,.314);
    p(ball,0x852742,0,.011,.258,.267,.051,.281);
    for(const s of sides){
      p(spike,ivory,s*.199,.061,.448,.054,.173,.054,.18);
      p(ball,ivory,s*.047,.027,.511,.038,.069,.036);
    }
  });
  return (u,brace,step,breath,look)=>{
    const spray=beat(u,0,.12)+beat(u,.15,.115)+beat(u,.31,.109);
    body.position.y=.642+.044*abs(step)+.017*breath;
    head.rotation.set(-.41*brace+.29*spray,look,0);
    jaw.rotation.x=.06+.88*brace-.41*spray;
    run(step);
  };
}

function crocodile({piece,body,ball,bead,spike}){
  const olive=0x69743f,scute=0x38492c,belly=0xc1ae71,legs=[];
  piece(body,0,0,0,p=>{
    p(ball,olive,0,0,0,.241,.176,.59);
    p(ball,belly,0,-.086,0,.206,.118,.478);
    p(ball,olive,0,.011,.632,.158,.096,.359);
    p(ball,belly,0,-.069,.633,.15,.051,.332);
    for(const s of sides){
      p(ball,olive,s*.098,.097,.543,.081,.085,.129);
      p(bead,ink,s*.047,.066,.903,.027,.02,.032);
      for(let i=0;i<10;i++){
        const z=.501+i*.043;
        p(spike,ivory,s*(.153-.0006*i*i),-.026,z,.019,.064,.019,i%2?0:PI);
      }
    }
    eyes(p,bead,.129,.131,.604,.032);
    for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++)
      p(bead,scute,k*.103,.17-.003*j*j-.014*k*k,j*.11,.048,.041,.084);
  });
  const tail=piece(body,0,0,-.371,p=>{
    for(let i=0;i<10;i++){
      const w=.163-.014*i,z=-.093*i;
      p(ball,olive,0,0,z,w,w*.85,.148);
      for(const s of sides)p(spike,scute,s*w*.47,w*.75,z,.036,.11,.043,-.42);
    }
  });
  for(const s of sides)for(const f of sides)legs.push(piece(body,s*.176,0,f*.26,(p,line)=>{
    const knee=[s*.159,.004,-.063],foot=[s*.196,-.198,.013];
    line(olive,[0,0,0],knee,.074);
    line(olive,knee,foot,.048);
    for(let j=-1;j<=1;j++)line(belly,foot,[s*.207+j*.043,-.21,.116],.019,spike);
  }));
  return (u,brace,step,breath,look,time,motion)=>{
    body.position.y=.222+.011*breath;
    body.rotation.y=rotate(u)+.093*step+look*.54;
    tail.rotation.y=(1-brace)*motion*.35*sin(time*5);
    legs.forEach((leg,i)=>leg.rotation.y=step*(i%2?.43:-.43));
  };
}
