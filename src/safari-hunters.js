// Safari escapees. Positions are local to the locked wind-up. Derive the
// warning circles from the same paths and timing as the moving rigs.
const {PI,sin,cos,max,min,abs}=Math, sides=[-1,1];
const unit=x=>max(0,min(1,x));
const ease=x=>unit(x)**2*(3-2*unit(x));
const pulse=(u,peak,width)=>ease(1-abs(u-peak)/width);
function trail(path,d,times,span){
  return times.map(t=>[...path(t,d),t-span,t+span]);
}
function weave(u,d){
  const t=ease(u/.32),k=unit((u-.32)/.56);
  return [-.77*t*cos(PI*2*k),d*t+.37*sin(k*PI)];
}
function bound(u,d){
  const first=ease(u/.42),second=ease((u-.51)/.4);
  return [.54*(first-second),d*first+1.56*second];
}
function kick(u,d){
  return [0,max(0,d-1.28)*ease(u/.36)];
}
function sweep(u,d){
  const t=ease(u/.29);
  return [2.04*(t-2*unit((u-.29)/.6)),d*t];
}
function roll(u,d){
  const t=unit((u-.08)/.84);
  return [.69*sin(t*PI*2),(d+.8)*t];
}
export const safariHunters=[
  {id:"panda",name:"Red Panda",tip:"Back away from the weaving claws",
    hp:146,damage:28,speed:4.1,reach:3.3,tell:.88,duration:1.29,rest:1.7,r:.83,height:1.06,
    color:0xff7941,sites:[[-340,-320],[-405,810],[-410,1250]],
    discs:d=>trail(weave,d,[.32,.46,.6,.74,.88],.076),travel:weave,sculpt:climber},
  {id:"lemur",name:"Ring-tailed Lemur",tip:"Sidestep both pounces",
    hp:128,damage:26,speed:4.6,reach:4.8,tell:.78,duration:1.44,rest:1.56,r:.98,height:1.15,
    color:0xffcd59,sites:[[-70,875],[-325,1230],[-745,1325]],
    discs:d=>trail(bound,d,[.43,.92],.074),travel:bound,sculpt:climber},
  {id:"zebra",name:"Plains Zebra",tip:"Step to the side of the double kick",
    hp:207,damage:36,speed:3.95,reach:3.8,tell:1.09,duration:1.52,rest:2.1,r:.97,height:1.4,
    color:0xff9061,sites:[[-295,905],[-25,1075],[-315,1360]],
    discs:d=>[[-.36,d,.43,.57],[.36,d,.74,.88]],travel:kick,sculpt:grazer},
  {id:"crownedCrane",name:"Grey Crowned Crane",tip:"Jump the low wing sweep",
    hp:153,damage:29,speed:3.21,reach:4.47,tell:.95,duration:1.37,rest:1.94,r:.91,height:.36,
    color:0xfbd05f,sites:[[-125,935],[-535,1145],[-230,1365]],
    discs:d=>trail(sweep,d,[.29,.44,.59,.74,.89],.08),travel:sweep,sculpt:crane},
  {id:"armadillo",name:"Nine-banded Armadillo",tip:"Sidestep the rolling charge",
    hp:188,damage:32,speed:3.18,reach:5.15,tell:.98,duration:1.23,rest:1.9,r:.89,height:.62,
    color:0xfb915b,sites:[[-185,995],[110,1085],[-590,1430]],
    discs:d=>trail(roll,d,[.14,.26,.38,.5,.62,.74,.86],.068),travel:roll,sculpt:armadillo},
  {id:"tapir",name:"Malayan Tapir",tip:"Move in under the fan of water jets",
    hp:195,damage:31,speed:2.87,reach:6.2,tell:1.09,duration:1.58,rest:2.16,r:1,height:1.18,
    color:0x56dbff,sites:[[-150,860],[-460,1095],[-650,1320]],flight:.36,flightY:.79,
    discs:d=>[[-2.8,d+.46,.36,.69],[-1.4,d+.15,.43,.76],[0,d,.5,.83],[1.4,d+.15,.57,.9],[2.8,d+.46,.64,.97]],
    sculpt:grazer}
];

const ink=0x19191e,coal=0x312c30,vanilla=0xfff3dc,silver=0x958e89,amber=0xe49028;
function eye(p,g,s,x,y,z,r,color=amber){
  p(g,ink,x*s,y,z,r,r,r);
  p(g,color,x*s,y,z+r*.52,r*.78,r*.78,r*.54);
  p(g,ink,x*s,y,z+r*.88,r*.43,r*.48,r*.3);
  p(g,0xffffff,x*s-r*.24,y+r*.33,z+r*1.12,r*.18,r*.18,r*.16);
}

// Separate forefeet for the paired swipes, with the striped tails acting
// as counterweights during the climb into a leap.
function climber({piece,body,ball,bead,spike},id){
  const panda=id==="panda",fur=panda?0xbb491f:silver,mask=panda?0x702d20:ink;
  piece(body,0,0,0,p=>{
    p(ball,coal,0,-.052,0,.17,.136,.299);
    p(ball,fur,0,.027,0,.192,.174,.307);
    p(ball,panda?0xe1672e:vanilla,0,.032,.173,.16,.173,.134);
  });
  const head=piece(body,0,.115,.248,p=>{
    p(ball,fur,0,.023,.027,.177,.153,.149);
    for(const s of sides){
      p(ball,vanilla,s*.129,.147,0,.065,panda?.089:.061,.036,0,0,-s*.48);
      p(ball,mask,s*.129,.15,.022,.045,panda?.061:.04,.021,0,0,-s*.48);
      p(ball,vanilla,s*.089,-.009,.107,.086,.086,.059);
      p(ball,mask,s*.077,.024,.143,.05,.063,.033,0,0,-s*.32);
      eye(p,bead,s,.074,.031,.169,.031,panda?0x84401b:0xffc73e);
      p(bead,vanilla,s*.068,.092,.132,.045,.029,.022,0,0,-s*.26);
    }
    p(ball,panda?vanilla:coal,0,-.035,.16,.075,.053,panda?.061:.097);
    p(bead,ink,0,-.017,panda?.214:.251,.034,.023,.02);
  });
  const tail=piece(body,0,.028,-.241,p=>{
    for(let i=0;i<13;i++){
      const t=i/12,r=(panda?.095:.043)*(1-.24*t**5);
      const color=panda?(i%2?0x9e371b:0xe67638):(i%2?vanilla:ink);
      p(bead,color,0,panda?.08*sin(t*PI):.82*t,panda?-.58*t:-.31*sin(t*2.5),r,panda?r:.058,panda?.064:r);
    }
  });
  const legs=[];
  for(const s of sides)for(const f of sides){
    const leg=piece(body,s*.117,-.036,f*.18,p=>{
      p(ball,panda?coal:fur,0,-.078,0,.069,.139,.077);
      p(bead,panda?ink:vanilla,0,-.211,.021,.055,.043,.081);
      for(const i of [-1,0,1])p(spike,panda?vanilla:ink,.026*i,-.214,.097,.009,.041,.01,1.52);
    });
    legs.push({s,f,leg});
  }
  return (u,brace,step,breath,look,time,motion)=>{
    const air=!panda&&u>=0?sin(PI*unit(u/.42))+sin(PI*unit((u-.51)/.4)):0;
    const swipe=panda?pulse(u,.46,.15)-pulse(u,.74,.15):0;
    body.position.y=.293+.008*breath-.039*brace+.76*air;
    body.rotation.x+=-.23*air-.14*brace;
    body.rotation.y=.57*swipe;
    head.rotation.set(.12*brace,look,.1*breath);
    tail.rotation.set(.29*brace,.31*motion*sin(time*3)-swipe*.47,look);
    for(const {s,f,leg} of legs){
      leg.rotation.x=s*f*.51*step-.93*f*air-(f===1?1.48*max(0,s*swipe):0);
    }
  };
}

function grazer({piece,body,ball,bead,spike},id){
  const zebra=id==="zebra",fur=zebra?vanilla:coal,h=zebra?.87:.598;
  piece(body,0,0,0,(p,line)=>{
    p(ball,fur,0,0,0,.309,.326,.644);
    if(zebra){
      // Follow the curvature around the rib cage, tapering down the flank.
      for(let i=-5;i<=5;i++){
        const z=.099*i,k=Math.sqrt(1-(z/.644)**2);
        const pt=a=>[.306*k*sin(a),.324*k*cos(a),z+.049*sin(i+a*a)];
        for(let j=-4;j<4;j++)line(ink,pt(.54*j),pt(.54*(j+1)),.03);
      }
      p(ball,fur,0,.209,.413,.192,.394,.196,.53);
      for(let i=0;i<7;i++){
        p(bead,ink,0,.092+i*.068,.232+i*.037,.058,.112,.091,-.19);
        if(i<6)p(ball,ink,0,.088+i*.071,.343+i*.04,.194,.026,.195,-.47);
      }
    }else{
      p(ball,0xe2e0d5,0,.012,-.161,.321,.327,.455);
      p(ball,coal,0,.029,.31,.284,.312,.316);
    }
  });
  const head=piece(body,0,zebra?.49:.107,zebra?.563:.51,p=>{
    p(ball,fur,0,.015,.067,.174,.196,.216);
    for(const s of sides){
      p(ball,vanilla,s*.124,.191,.014,.057,zebra?.129:.077,.04,-.17,0,-s*.42);
      p(bead,ink,s*.124,.19,.034,.041,zebra?.106:.061,.033,-.17,0,-s*.42);
      eye(p,bead,s,.131,.053,.184,.033,0x774529);
      if(zebra)for(let j=0;j<3;j++){
        p(ball,ink,s*(.043+j*.039),.113-j*.025,.227-j*.025,.015,.105,.029,-.54,0,-s*.29);
      }
    }
    if(zebra){
      p(ball,vanilla,0,-.076,.219,.117,.137,.184,.63);
      p(ball,coal,0,-.163,.323,.124,.105,.104);
      for(const s of sides)p(bead,ink,s*.064,-.145,.404,.025,.029,.015);
    }
  });
  const snout=zebra?null:piece(head,0,-.017,.173,p=>{
    p(ball,coal,0,-.012,.085,.115,.112,.177,.27);
    p(ball,0x514644,0,-.07,.223,.086,.086,.114,.66);
    for(const s of sides)p(bead,ink,s*.033,-.093,.319,.021,.028,.017);
  });
  const tail=piece(body,0,.113,-.561,(p,line)=>{
    line(fur,[0,0,0],[0,-.28,-.129],.026);
    p(ball,ink,0,-.346,-.126,.047,.137,.051);
  });
  const legs=[];
  for(const f of sides)for(const s of sides){
    const leg=piece(body,.167*s,-.08,.374*f,(p,line)=>{
      p(ball,fur,0,-.083,0,.113,.234,.135);
      line(fur,[0,-.139,0],[0,-h+.161,0],zebra?.061:.08);
      if(zebra)for(let i=0;i<5;i++)p(bead,ink,0,-.292-i*.081,0,.075,.026,.076);
      p(bead,ink,0,-h+.139,.019,.079,.062,.097);
    });
    legs.push({leg,s,f});
  }
  return (u,brace,step,breath,look,time,motion)=>{
    const turn=zebra?ease(u/.36)*ease((1-u)/.12):0;
    const spray=zebra?0:ease(u/.08)*ease((.53-u)/.22);
    body.position.y=h+.012*breath-.042*brace;
    body.rotation.y=PI*turn;
    head.rotation.set(.27*turn-.39*spray,look,.048*breath);
    tail.rotation.z=.22*breath+.81*turn;
    if(snout)snout.rotation.set(-.5*spray,spray*1.48*(unit(u/.28)-.5),0);
    for(const {leg,s,f} of legs){
      const kick=zebra&&f<0?pulse(u,s>0?.5:.81,.147):0;
      leg.rotation.set(.39*s*f*step+1.53*kick,0,s*kick*.235);
    }
  };
}

function armadillo({piece,body,ball,bead,spike}){
  const leather=0x7d594b,bronze=0xc08454;
  piece(body,0,0,0,p=>{
    p(ball,leather,0,.013,0,.214,.207,.363);
    for(let i=-4;i<=4;i++){
      const k=1-.009*i*i;
      p(ball,i%2?bronze:0xb67349,0,.021,.039*i,.232*k,.218*k,.038);
      for(const s of sides)for(let j=1;j<4;j++){
        p(bead,0xe6b17d,s*.23*k*sin(j*.43),.021+.215*k*cos(j*.43),.039*i,.014,.014,.014);
      }
    }
  });
  const head=piece(body,0,-.024,.265,(p,line)=>{
    p(ball,leather,0,0,.059,.127,.108,.145);
    line(0xbc8971,[0,0,.101],[0,-.074,.308],.097,spike);
    p(bead,ink,0,-.064,.286,.033,.029,.036);
    for(const s of sides){
      p(ball,leather,s*.061,.101,.038,.037,.078,.026,-.33,0,-s*.23);
      eye(p,bead,s,.085,.007,.155,.021);
    }
  });
  const tail=piece(body,0,-.026,-.291,p=>{
    for(let i=0;i<9;i++){
      const w=.069-i*.006;
      p(bead,i%2?leather:bronze,0,-.014*i,-.041*i,w,w,.039);
    }
  });
  const feet=[];
  for(const s of sides)for(const f of sides){
    const leg=piece(body,s*.121,-.091,f*.186,p=>{
      p(ball,leather,0,-.062,0,.064,.093,.072);
      for(const j of [-1,0,1])p(spike,vanilla,.027*j,-.132,.069,.013,.082,.013,1.72);
    });
    feet.push({leg,f,s});
  }
  return (u,brace,step,breath,look)=>{
    const k=unit((u-.08)/.84),curl=brace*(1-ease((u-.92)/.08));
    body.position.y=.259+.008*breath+.047*curl;
    body.rotation.x+=4*PI*k;
    body.scale.set(1+.2*curl,1+.23*curl,1-.17*curl);
    head.rotation.set(1.94*curl,look,0);
    tail.rotation.x=-2.22*curl;
    for(const {leg,s,f} of feet)leg.rotation.x=f*(.46*s*step+curl*1.35);
  };
}

function crane({piece,body,ball,bead,spike}){
  const slate=0x595766,red=0xc73122,gold=0xeeb952;
  piece(body,0,0,0,p=>{
    p(ball,slate,0,0,0,.17,.17,.317);
    for(let j=-2;j<=2;j++)p(bead,coal,j*.036,-.009,-.279,.042,.047,.2,-.26,j*.12);
  });
  const neck=piece(body,0,.031,.192,(p,line)=>{
    line(slate,[0,0,0],[0,.253,.146],.071);
    line(slate,[0,.236,.139],[0,.44,.131],.057);
    p(ball,slate,0,.248,.14,.071,.084,.071);
    p(ball,red,0,.375,.201,.037,.084,.038,.1);
    p(ball,ink,0,.467,.151,.087,.09,.106);
    for(const s of sides){
      p(ball,vanilla,s*.059,.454,.153,.04,.057,.074);
      p(bead,red,s*.074,.493,.13,.028,.025,.052);
      eye(p,bead,s,.074,.479,.203,.022,0xa7ced1);
    }
    line(ink,[0,.461,.221],[0,.433,.417],.035,spike);
    for(let i=0;i<22;i++){
      const a=i*PI*2/22,r=i%2?.126:.078;
      line(i%2?gold:0xffdc7e,[0,.516,.133],[r*cos(a),.657-r*.46,.066+r*sin(a)],.009,spike);
    }
  });
  const limbs=sides.map(s=>{
    const wing=piece(body,.113*s,.058,.039,p=>{
      p(ball,vanilla,.126*s,0,-.034,.177,.073,.199);
      p(ball,0xbd6333,.254*s,0,-.077,.152,.052,.16);
      for(let i=0;i<8;i++){
        p(ball,i<3?ink:slate,s*(.381-i*.012),-.003,.053-i*.045,.254,.031,.045,0,s*i*.126);
      }
    });
    const leg=piece(body,.07*s,-.075,0,(p,line)=>{
      line(ink,[0,0,0],[0,-.243,-.067],.024);
      line(ink,[0,-.243,-.067],[0,-.509,0],.018);
      for(let j=-1;j<=1;j++)line(ink,[0,-.509,0],[j*.063,-.516,.109],.012);
    });
    return {wing,leg,s};
  });
  return (u,brace,step,breath,look)=>{
    const pass=ease(u/.28)*ease((1-u)/.11);
    body.position.y=.603+.008*breath+.19*pulse(u,.15,.14)-.255*pass;
    body.rotation.y=-1.39*pass;
    neck.rotation.set(.74*brace,look,0);
    for(const {wing,leg,s} of limbs){
      wing.rotation.set(0,s*1.34*(1-brace),s*(-.38+.19*breath+.91*brace-1.03*pass));
      leg.rotation.x=s*.36*step+1.4*pass;
    }
  };
}
