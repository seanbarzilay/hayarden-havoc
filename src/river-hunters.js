// Each moving warning follows the same frozen local frame as its attack.
// Distances are measured from the position at the start of the wind-up.
const {sin,cos,PI,min,max,abs}=Math, sides=[-1,1];
const clamp=t=>min(1,max(0,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const pulse=(t,peak,width)=>ease(1-abs(t-peak)/width);
function rush(u,d){
  const t=clamp((u-.12)/.8);
  return [.46*sin(t*2*PI), (d+.72)*t];
}
// The pelican's bill extends nearly a metre ahead of its feet. Hold at
// full extension until the pouch fills, then drag the bill back.
function scoop(u,d){
  return [0,max(0,d-.92)*ease(u/.35)*ease((.82-u)/.38)];
}
function bound(u,d){
  const k=u*3;
  return [0,d*ease(k)*.46+d*.54*ease(k-1)+1.65*ease(k-2)];
}
function dive(u,d){
  // Climb out to the left, then cut across the target at the low point.
  const k=clamp((u-.25)*2);
  return [2.32*(2*k-ease(u*4)-ease((u-.75)*4)),d*ease(u*4)+.73*(1-sin(PI*k))*ease(u*4)];
}
function spiral(u,d){
  const approach=ease(u/.23),t=clamp((u-.23)/.77);
  const angle=t*2*PI,r=1.85*(1-t);
  return [r*cos(angle)*approach,(d+r*sin(angle))*approach];
}
function tracks(path,d,frames,width){
  return frames.map(t=>[...path(t,d),t-width,t+width]);
}
export const riverHunters=[
  {id:"coypu",name:"Coypu",tip:"Jump the low rush",
    hp:154,damage:28,speed:3.67,reach:5.04,tell:.92,duration:1.25,rest:1.75,r:.83,height:.31,
    color:0xff985d,sites:[[-320,1180],[-500,1155],[-210,1070]],
    discs:d=>tracks(rush,d,[.14,.27,.4,.53,.66,.79,.89],.075),travel:rush,sculpt:rodent},
  {id:"pelican",name:"Great White Pelican",tip:"Back up before the bill scoops",
    hp:179,damage:33,speed:2.98,reach:3.48,tell:1.12,duration:1.41,rest:2.05,r:1.17,height:1.18,
    color:0xffbf56,sites:[[-485,1060],[-295,975],[-230,1160]],
    discs:d=>[[0,d,.35,.54],[0,d*.66,.54,.67],[0,d*.33,.67,.82]],
    travel:scoop,sculpt:pelican},
  {id:"jerboa",name:"Greater Egyptian Jerboa",tip:"Sidestep the three landings",
    hp:117,damage:24,speed:4.54,reach:4.77,tell:.8,duration:1.61,rest:1.46,r:.91,height:.44,
    color:0xffd589,sites:[[435,200],[-375,-330],[15,130]],
    discs:d=>tracks(bound,d,[.32,.65,.95],.05),travel:bound,sculpt:rodent},
  {id:"roller",name:"European Roller",tip:"Run forward under the diving arc",
    hp:136,damage:28,speed:4.24,reach:5.55,tell:.94,duration:1.48,rest:1.7,r:.92,height:1.22,
    color:0x59deef,sites:[[25,940],[-190,855],[-860,1365]],
    discs:d=>tracks(dive,d,[.28,.39,.5,.61,.72],.064),travel:dive,sculpt:roller},
  {id:"dragonfly",name:"Emperor Dragonfly",tip:"Back away from the closing spiral",
    hp:122,damage:26,speed:4.33,reach:4.94,tell:.96,duration:1.83,rest:1.68,r:.86,height:1.12,
    color:0x63f2ba,sites:[[-375,1230],[-235,880],[-185,1185]],
    discs:d=>tracks(spiral,d,[.23,.35,.47,.59,.72,.91],.072),travel:spiral,sculpt:dragonfly},
  {id:"monitor",name:"Desert Monitor",tip:"Cut diagonally through the forked spray",
    hp:172,damage:30,speed:3.56,reach:5.73,tell:1.14,duration:1.64,rest:1.87,r:.99,height:.55,
    color:0xebcd59,sites:[[-560,1190],[450,140],[-775,1425]],
    discs:d=>[[0,d,.32,1],[0,max(0,d-1.45),.47,1],[-1.36,d+1.15,.6,1],[1.36,d+1.15,.6,1]],
    flight:.32,flightY:.29,sculpt:monitor}
];
const ink=0x171820,shell=0xffefd0;
function eye(p,g,s,x,y,z,r,iris){
  p(g,iris,s*x,y,z,r,r,r);
  p(g,ink,s*x,y,z+r*.52,r*.71,r*.74,r*.61);
  p(g,0xfffbef,s*x-r*.17,y+r*.32,z+r*1.05,r*.19,r*.19,r*.19);
}

function rodent({piece,body,ball,bead},id){
  const hop=id==="jerboa",h=hop?.162:.191,coat=hop?0xd69854:0x72462d;
  const paws=[],ears=[];
  piece(body,0,0,0,p=>{
    p(ball,coat,0,0,0,.173,.179,.316);
    p(ball,hop?shell:0xad8364,0,-.063,.03,.152,.13,.272);
    p(ball,coat,0,.025,-.12,.174,.172,.235);
  });
  const head=piece(body,0,.076,.239,(p,line)=>{
    p(ball,coat,0,.013,.053,.153,.139,.162);
    p(ball,0xb46d42,0,.003,.18,.109,.084,.109);
    p(bead,ink,0,.003,.277,.054,.034,.028);
    for(const s of sides){
      p(bead,shell,.058*s,-.037,.222,.068,.054,.057);
      eye(p,bead,s,.099,.056,.159,hop?.04:.027,0x613321);
      if(!hop)p(bead,0xff8a39,.013*s,-.086,.25,.014,.034,.012);
      for(let j=0;j<4;j++)
        line(shell,[s*.061,-.024,.257],[s*.219,-.037+.018*j,.216-.03*j],.0022);
    }
  });
  const tail=piece(body,0,.001,-.305,p=>{
    for(let j=0;j<=12;j++){
      const k=j/12,r=(hop?.016:.034)*(1-.65*k);
      p(bead,hop?coat:0x56392d,.079*sin(4*k),.116*k*(hop?1:-1),-k*.52,r,r,.048);
    }
    if(hop){
      p(ball,ink,-.064,.116,-.532,.034,.031,.083);
      p(bead,shell,-.064,.12,-.607,.025,.025,.039);
    }
  });
  for(const s of sides){
    const len=hop?.151:.041;
    ears.push(piece(head,s*.088,.112,-.012,p=>{
      p(ball,coat,0,len*.55,0,.052,len,.033);
      p(bead,0xb97366,0,len*.56,.015,.037,len*.87,.02);
    }));
    for(const front of sides){
      const leg=piece(body,s*.119,-.031,front*.186,(p,line)=>{
        p(ball,coat,0,0,0,.067,.099,.084);
        line(coat,[0,0,0],[0,-.132,-.032],.03);
        p(bead,hop?shell:0x462925,0,-.14,.029,.045,.03,hop?.115:.081);
      });
      paws.push({leg,front,s});
    }
  }
  if(hop)body.scale.setScalar(.68);
  return (u,brace,step,breath,look)=>{
    const leap=hop&&u>=0?abs(sin(3*PI*u)):0;
    body.position.y=h+.008*breath+(hop?.71*leap:-.026*brace);
    body.rotation.x=hop?-.51+.48*leap:.12*brace;
    head.rotation.set(hop?.37:-.19*brace,look,.28*look);
    tail.rotation.set(hop?.58+.22*sin(max(u,0)*PI*6):0,breath*.41+step*.22,0);
    for(const [j,ear] of ears.entries())ear.rotation.set(-brace*.76,0,sides[j]*(-.31+.08*breath));
    for(const {leg,s,front} of paws)
      leg.rotation.x=.66*s*front*step+(hop&&front===1?-1.36:0)+front*leap*.98;
  };
}

// Primary feathers articulate with the wing instead of sliding across the back.
function wings({body,piece,ball},span,tone,primary,secondary){
  return sides.map(s=>piece(body,s*span*.145,.064,.031,(p,line)=>{
    p(ball,tone,.29*span*s,0,0,.36*span,.079*span,.19*span);
    line(tone,[0,0,.079*span],[.59*span*s,.03,.115*span],.042*span);
    for(let i=0;i<10;i++){
      const t=i/9,r=span*(.062+.008*t);
      p(ball,i<5?tone:i===5?secondary:primary,s*span*(.094+t*.603),-.013,span*(-.18+.17*t),
        r,.026*span,span*(.18+.099*t),0,-s*(.08+t*.97),-.14*s);
    }
  }));
}

function pelican(parts){
  const {piece,bead,body,ball}=parts;
  const wingset=wings(parts,1.25,0xfff4e1,ink,0x695a5d),feet=[];
  piece(body,0,0,0,(p,line)=>{
    p(ball,shell,0,0,0,.239,.235,.53);
    p(ball,0xecc9ad,0,-.085,.03,.212,.171,.41);
    p(ball,0xe2d5bc,0,.06,-.41,.155,.083,.239,-.19);
    // Fold the neck back over the breast and curl it up behind the pouch.
    let start=[0,.053,.27];
    for(let j=1;j<=11;j++){
      const t=j/11,point=[0,.053+.35*t,.27+.142*sin(PI*2*t)+.06*t];
      const r=.126-.058*t;
      line(shell,start,point,r);p(bead,shell,...point,r,r,r);start=point;
    }
  });
  const head=piece(body,0,.403,.33,(p,line)=>{
    p(ball,shell,0,.027,.058,.128,.131,.168);
    for(const s of sides){
      p(ball,0xe69889,s*.091,.044,.095,.044,.061,.078);
      eye(p,bead,s,.113,.053,.125,.028,0xffc458);
      line(0xe4ba74,[s*.067,.136,.02],[s*.074,.095,-.127],.025);
    }
    p(ball,0xf4bd4d,0,.024,.347,.085,.045,.322);
    p(ball,0xdf6f47,0,-.001,.645,.031,.035,.046,.44);
  });
  const bill=piece(head,0,-.009,.081,p=>{
    p(ball,0xec9435,0,-.071,.237,.093,.104,.261,.157);
    p(ball,0xfad350,0,-.018,.274,.087,.054,.302);
    p(ball,0x963a2a,0,.004,.262,.074,.031,.271);
  });
  for(const s of sides)feet.push(piece(body,s*.127,-.086,-.041,(p,line)=>{
    line(0xde7751,[0,0,0],[0,-.25,-.018],.042);
    for(const toe of [-1,0,1])p(bead,0xff904f,toe*.035,-.253,.059,.036,.021,.108,0,toe*.24);
  }));
  return (u,brace,step,breath,look,time,motion)=>{
    const scoop=pulse(u,.42,.38);
    body.position.y=.357+.011*breath-.068*scoop;
    body.rotation.x=.28*scoop;
    head.rotation.set(.08+.47*scoop-.23*brace,look,look*.24);
    bill.rotation.x=brace*(.1+.44*pulse(u,.29,.33));
    for(let i=0;i<2;i++){
      const s=sides[i];
      wingset[i].rotation.set(0,s*(1.39-.76*brace-.47*scoop),s*(-.28+.56*brace+.23*motion*sin(time*10)*brace));
      feet[i].rotation.x=s*step*.52;
    }
  };
}

function roller(parts){
  const {body,piece,bead,ball}=parts;
  const blue=0x169eca,aqua=0x63ded6;
  const wingset=wings(parts,.531,blue,0x20274e,0x3164a5);
  piece(body,0,0,0,p=>{
    p(ball,aqua,0,0,0,.102,.1,.192,-.21);
    p(ball,0xcd6c2e,0,.059,-.04,.096,.071,.143,-.2);
    for(const s of sides){
      p(ball,blue,s*.033,-.01,-.224,.046,.018,.134,.16,s*.15);
      p(bead,ink,s*.049,-.001,-.317,.032,.017,.039);
      p(bead,0x9d7143,s*.037,-.084,-.021,.015,.033,.063);
    }
  });
  const head=piece(body,0,.073,.125,(p,line)=>{
    p(ball,aqua,0,.02,.02,.094,.087,.099);
    line(ink,[0,.019,.095],[0,-.003,.19],.021);
    for(const s of sides){
      eye(p,bead,s,.071,.037,.081,.018,0x5d4326);
      p(bead,blue,s*.063,-.002,.059,.028,.027,.047);
    }
  });
  return (u,brace,step,breath,look,time,motion)=>{
    const strike=u>=0,bank=sin(2*PI*max(0,u)),swoop=pulse(u,.5,.32);
    body.position.y=1.04+.086*breath+.55*brace-1.21*swoop;
    body.rotation.set(.57*bank,1.35*swoop-.37*bank,-.76*bank);
    head.rotation.set(-.27*bank,look,0);
    for(let j=0;j<2;j++)
      wingset[j].rotation.z=sides[j]*(.17+motion*(1-(strike?.84:0))*sin(time*19));
  };
}

function dragonfly({piece,bead,body,ball}){
  const blue=0x258def,lime=0x74c457;
  const wingset=[];
  piece(body,0,0,0,(p,line)=>{
    p(ball,lime,0,0,.017,.068,.062,.139);
    p(bead,0x5db93b,0,.015,.155,.103,.072,.068);
    for(const s of sides){
      p(ball,0x168a82,s*.048,.031,.162,.061,.062,.06);
      p(bead,0x243343,s*.042,.031,.204,.031,.038,.022);
      p(bead,0xc2ffff,s*.034,.056,.221,.011,.009,.009);
      for(let j=0;j<3;j++){
        line(ink,[0,0,.078-j*.05],[s*.088,-.098,.128-j*.063],.006);
        line(ink,[s*.088,-.098,.128-j*.063],[s*.031,-.106,.165-j*.083],.005);
      }
    }
  });
  const tail=piece(body,0,0,-.071,p=>{
    for(let j=0;j<9;j++){
      const z=-.054*j,w=.033-.00145*j;
      p(bead,blue,0,0,z,w,w,.045);
      p(bead,ink,0,.004,z-.023,w*1.02,w*1.02,.01);
      p(bead,ink,0,w,z,w*.28,.004,.037);
    }
  });
  for(const s of sides)for(const k of sides){
    const wing=piece(body,s*.031,.039,k*.067,(p,line)=>{
      const span=k===1?.43:.414;
      p(ball,k===1?0x89dce8:0x6dacc2,s*span*.53,0,0,span*.51,.006,.061);
      line(0x195b68,[0,.001,.015],[s*span,.001,.016],.006);
      for(let j=1;j<=5;j++)
        line(0x396d79,[s*.05*j,.007,.01],[s*.05*j+s*.087,.007,-.047],.002);
      p(bead,0x372b28,s*.344,.004,.032,.034,.006,.013);
    });
    wingset.push({wing,s,k});
  }
  return (u,brace,step,breath,look,time,motion)=>{
    const turn=clamp((u-.23)/.77);
    body.position.y=.89+.098*breath+.33*brace-.79*pulse(u,.75,.6);
    body.rotation.set(.14*breath,look-2*PI*turn,-.58*sin(PI*turn));
    tail.rotation.x=.12*breath-.26*brace;
    for(const {wing,s,k} of wingset)
      wing.rotation.set(.057,s*(.063-.25*k),s*(.11+motion*.48*sin(32*time+k*.57)));
  };
}

function monitor({body,piece,ball,bead}){
  const sand=0xc9974e,stripe=0x5a3823;
  const feet=[];
  piece(body,0,0,0,p=>{
    p(ball,sand,0,0,0,.142,.11,.393);
    p(ball,0xffdc93,0,-.047,.018,.129,.079,.317);
    for(let j=0;j<6;j++){
      const t=j/5,z=.46*t-.225,r=1-.16*(t*2-1)**2;
      p(ball,stripe,0,.062*r,z,.119*r,.056*r,.023);
      for(const s of sides)p(bead,shell,s*.086*r,.098*r,z,.013,.009,.01);
    }
  });
  const head=piece(body,0,.018,.282,(p,line)=>{
    p(ball,sand,0,.049,.119,.085,.086,.199,-.35);
    p(ball,sand,0,.106,.271,.095,.073,.142);
    p(ball,0xf1ca89,0,.074,.323,.079,.048,.134);
    for(const s of sides){
      line(stripe,[s*.07,.093,.158],[s*.077,.122,.295],.021);
      eye(p,bead,s,.079,.136,.29,.024,0xffcc44);
      p(bead,ink,s*.039,.106,.417,.012,.009,.011);
    }
  });
  const tongue=piece(head,0,.062,.43,(p,line)=>{
    line(0x662661,[0,0,0],[0,0,.111],.009);
    for(const s of sides)line(0x904692,[0,0,.11],[s*.03,0,.176],.006);
  });
  const tail=piece(body,0,.004,-.28,p=>{
    for(let j=0;j<=17;j++){
      const t=j/17,w=.091-.082*t;
      p(bead,j%3? sand:stripe,-.106*sin(t*PI*1.37),-.089*t,-.047*j,w,w*.85,.086-.042*t);
    }
  });
  for(const s of sides)for(const k of sides){
    const leg=piece(body,.091*s,0,.2*k,(p,line)=>{
      line(sand,[0,0,0],[s*.128,-.012,-.083*k],.043);
      line(sand,[s*.128,-.012,-.083*k],[s*.155,-.114,0],.03);
      for(let j=-2;j<=2;j++)
        line(stripe,[s*.155,-.114,0],[s*(.19+j*.017),-.121,.069-j*.012],.006);
    });
    feet.push({leg,s,k});
  }
  return (u,brace,step,breath,look)=>{
    const spit=[0,.15,.28,.41].reduce((k,t)=>max(k,pulse(u,t,.073)),0);
    body.position.y=.136+.007*breath;
    body.rotation.y=.14*step;
    head.rotation.set(-.27*brace+.45*spit,look,.08*breath);
    tongue.scale.z=.03+spit;
    tail.rotation.y=-.69*step+.17*breath;
    for(const {leg,s,k} of feet)leg.rotation.y=.58*step*s*k;
  };
}
