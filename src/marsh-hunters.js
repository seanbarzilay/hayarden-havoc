// Disc centres are in the attacker's local XZ frame at the end of the chase.
// Derive the moving attacks' warning circles from the same paths as the rigs.
const { PI,cos,sin,min,max,abs }=Math, sides=[-1,1];
const clamp=u=>max(0,min(1,u));
const ease=u=>clamp(u)**2*(3-2*clamp(u));
const pulse=(u,t,r)=>ease(1-abs(u-t)/r);
const slide=(u,d)=>[0,(d+1.2)*ease(u)];
const pounce=(u,d)=>[1.56*sin(2*PI*u),d*ease(u*2)];
function swoop(u,d){
  // Rise to the outside, cut through the quarry, bank at the far end and
  // cross the other diagonal on the return flight.
  const t=u<.5?2*u:2*u-1,sign=u<.5?1:-1;
  const approach=ease(u/.09),cut=ease((t-.18)/.64),exit=ease((u-.91)/.09);
  return [sign*1.67*(2*cut-approach-exit),
    d*approach+1.38*(2*cut-approach-2*ease((t-.82)/.18))];
}
const marks=(path,d,frames,pad)=>frames.map(t=>[...path(t,d),t-pad,t+pad]);
const kickAngle=t=>1.29*(1-2*t);
const cross=[[0,0],[1.64,0],[0,-1.64],[-1.64,0],[0,1.64]];
export const marshHunters=[
  {id:"otter",name:"Eurasian Otter",tip:"Jump the belly slide as it reaches you",
    hp:143,damage:26,speed:3.62,reach:5.44,tell:.88,duration:1.03,rest:1.86,r:.86,height:.24,
    color:0x60dedc,sites:[[-350,1210],[-330,1000],[-280,1175]],
    discs:d=>marks(slide,d,[.15,.27,.39,.51,.63,.75,.87],.087),
    travel:slide,sculpt:mammal},
  {id:"flamingo",name:"Greater Flamingo",tip:"Step back from the sweeping kick",
    hp:157,damage:28,speed:2.77,reach:2.35,tell:1.15,duration:1.19,rest:1.71,r:1.14,height:1.06,
    color:0xff7da6,sites:[[-450,1060],[-495,1095],[-270,995]],
    discs:()=>Array.from({length:5},(_,i)=>{
      const a=kickAngle(i/4);
      return [1.4*sin(a),1.4*cos(a),.1+i*.16,.26+i*.16];
    }),
    travel:u=>[0,.65*ease(u/.27)*ease((1-u)/.26)],sculpt:flamingo},
  {id:"fennec",name:"Fennec Fox",tip:"Back away from the pounce and flank",
    hp:132,damage:25,speed:4.8,reach:4.88,tell:.84,duration:1.38,rest:1.68,r:1,height:.78,
    color:0xffbb58,sites:[[-230,-245],[330,-35],[-270,875]],
    discs:d=>marks(pounce,d,[.49,.64,.76,.91],.08),
    travel:pounce,sculpt:mammal},
  {id:"falcon",name:"Peregrine Falcon",tip:"Move sideways past both crossing dives",
    hp:161,damage:32,speed:4.86,reach:5.73,tell:1.08,duration:1.87,rest:1.94,r:.92,height:1.26,
    color:0x8dc9ff,sites:[[-520,500],[-685,1320],[-305,-260]],
    discs:d=>marks(swoop,d,[.16,.25,.34,.66,.75,.84],.058),
    travel:swoop,sculpt:flier},
  {id:"parakeet",name:"Rose-ringed Parakeet",tip:"Run forward under the falling seeds",
    hp:117,damage:23,speed:3.74,reach:6.44,tell:.86,duration:1.48,rest:1.59,r:1.13,height:.58,
    color:0xc5ff70,sites:[[430,-25],[-165,-235],[-170,910]],
    discs:d=>[[0,d,.36,.61],[1.16,d+1.67,.55,.8],[-1.16,d+1.67,.74,1]],
    flight:.36,flightY:1.16,sculpt:flier},
  {id:"salamander",name:"Fire Salamander",tip:"Leave the venom cross diagonally",
    hp:149,damage:27,speed:2.39,reach:5.15,tell:1.16,duration:2.01,rest:1.83,r:1.12,height:.43,
    color:0xffbe29,sites:[[-265,930],[-165,1160],[-500,855]],
    discs:d=>cross.map(([x,z],j)=>[x,d+z,.29+j*.109,1]),
    flight:.29,flightY:.17,sculpt:salamander}
];

const ink=0x171921,ivory=0xffefd3,umber=0x47312a;
function eye(p,g,s,x,y,z,r,color){
  p(g,color,s*x,y,z,r,r,r);
  p(g,ink,s*x,y,z+r*.41,r*.76,r*.84,r*.7);
  p(g,ivory,s*x-r*.2,y+r*.31,z+r*1.05,r*.19,r*.19,r*.17);
}

function mammal({body,ball,bead,spike,piece},id){
  const fox=id==="fennec",fur=fox?0xe4ad63:0x684634,belly=fox?ivory:0xc79d71;
  const h=fox?.28:.156,legs=[],ears=[];
  piece(body,0,0,0,p=>{
    p(ball,fur,0,0,0,.119,.126,fox?.261:.356);
    p(ball,belly,0,-.055,.039,.1,.089,fox?.211:.269);
    p(ball,fur,0,.018,.174,.111,.125,.157);
    p(ball,belly,0,.015,.244,.095,.102,.114);
  });
  const head=piece(body,0,.062,.245,(p,line)=>{
    p(ball,fur,0,.026,.056,.131,.112,.129);
    p(ball,belly,0,-.015,.128,.114,.067,.096);
    p(ball,fur,0,.014,.159,fox?.06:.081,.051,fox?.099:.053);
    const snout=fox?.251:.218;
    p(bead,ink,0,.005,snout,.034,.024,.021);
    for(const s of sides){
      p(bead,belly,s*.045,-.012,snout-.03,.047,.039,.039);
      eye(p,bead,s,.073,.046,.15,.024,fox?umber:ink);
      for(let j=0;j<3;j++)
        line(ivory,[s*.064,-.008-j*.01,snout-.018],[s*.178,-.016-j*.016,snout-.058],.0018);
    }
  });
  const tail=piece(body,0,.014,fox?-.196:-.258,p=>{
    const n=fox?7:11;
    for(let j=0;j<n;j++){
      const k=j/(n-1),r=fox?.049+.032*sin(PI*k):.081-.069*k;
      p(bead,fox&&j>=5?umber:fur,0,fox?-.11*sin(k*2):-.055*k,-.056*j,r,r*1.12,.083);
    }
  });
  for(const s of sides){
    ears.push(piece(head,s*.087,.072,.034,p=>{
      if(fox){
        p(spike,fur,0,.114,0,.09,.254,.069);
        p(spike,0xac6255,0,.11,.019,.07,.204,.061);
        p(ball,ivory,0,.058,.047,.054,.072,.028);
        p(spike,umber,0,.217,0,.019,.051,.015);
      }else{
        p(ball,fur,s*.015,.011,0,.044,.048,.029);
        p(bead,umber,s*.016,.011,.011,.027,.033,.022);
      }
    }));
    for(const k of sides){
      const leg=piece(body,s*.077,-.005,k*.164,(p,line)=>{
        p(ball,fur,0,-.03,0,.058,.096,.075);
        line(fur,[0,-.043,0],[0,-h+.04,-k*.025],.035);
        p(ball,fox?belly:umber,0,-h+.032,.021,.042,.031,.071);
      });
      legs.push({leg,offset:s*k,front:k});
    }
  }
  return (u,brace,step,breath,look)=>{
    const cast=u>=0,leap=fox&&cast?sin(2*PI*u)**2:0,skid=fox?0:brace;
    body.position.y=h+.008*breath+(fox?.55:0)*leap-.04*brace;
    body.rotation.y=fox&&cast?.68*cos(2*PI*u):0;
    body.rotation.x=fox&&cast?-.42*sin(4*PI*u):0;
    head.rotation.set(.21*brace-.17*breath,look,look*.32);
    tail.rotation.set(.21*breath+.37*leap,.29*step+.4*breath,0);
    for(const {leg,offset,front} of legs)
      leg.rotation.x=offset*.63*step-front*(1.17*skid+.99*leap);
    for(const [j,ear] of ears.entries())ear.rotation.set(-.42*brace,look,sides[j]*(-.38-.43*brace+.06*breath));
  };
}

function flamingo({body,ball,bead,spike,piece}){
  const blush=0xffa69a,rose=0xe35d6a,shell=0xffd4be;
  piece(body,0,0,0,(p,line)=>{
    p(ball,blush,0,0,0,.163,.159,.335,-.15);
    p(ball,shell,0,-.056,.036,.145,.119,.256);
    // The two halves of the S-curve return the head over the breast.
    let last=[0,.01,.24];
    for(let j=1;j<=16;j++){
      const k=j/16,point=[0,.025+.48*k,.242+.079*sin(2*PI*k)+.075*k];
      line(shell,last,point,.038);p(bead,shell,...point,.039,.039,.039);last=point;
    }
  });
  const head=piece(body,0,.51,.318,(p,line)=>{
    p(ball,shell,0,.009,.025,.079,.082,.093);
    p(ball,blush,0,-.018,.118,.055,.047,.076,.25);
    line(ink,[0,-.028,.158],[0,-.151,.191],.048,spike);
    p(ball,ink,0,-.032,.156,.047,.04,.039);
    for(const s of sides)eye(p,bead,s,.056,.017,.081,.017,0xffd551);
  });
  const wings=[],legs=[];
  for(const s of sides){
    wings.push(piece(body,s*.109,.051,.081,p=>{
      p(ball,blush,0,0,-.123,.068,.12,.245);
      for(let i=0;i<9;i++){
        p(bead,i<4?ink:rose,s*(.051+.024*sin(i*.31)),.033-.013*i,-.392+.04*i,.028,.048,.154,.31);
        p(bead,i<3?rose:shell,s*.079,.051,-.244+.03*i,.025,.056,.087,.44);
      }
    }));
    legs.push(piece(body,s*.057,-.061,0,(p,line)=>{
      line(rose,[0,0,0],[0,-.27,-.059],.018);
      p(ball,blush,0,-.27,-.059,.029,.037,.029);
      line(rose,[0,-.27,-.059],[0,-.587,0],.016);
      for(let i=-1;i<=1;i++)line(rose,[0,-.587,0],[i*.058,-.594,.126],.013);
    }));
  }
  return (u,brace,step,breath,look)=>{
    const kick=u<0?0:ease(u/.1)*ease((1-u)/.1);
    body.position.y=.669+.003*breath;
    body.rotation.y=kick*kickAngle(clamp((u-.18)/.64));
    head.rotation.set(.31*brace+.054*breath,look,0);
    for(let j=0;j<2;j++){
      legs[j].rotation.x=.33*step*sides[j]-(j===1?1.17*kick:0);
      wings[j].rotation.z=sides[j]*(.07*breath+1.25*brace);
      wings[j].rotation.y=-sides[j]*brace;
    }
  };
}

function flier({body,piece,ball,bead,spike},id){
  const parrot=id==="parakeet",coat=parrot?0x73ae31:0x43526b,breast=parrot?0xa5cf42:0xe6cca6;
  const primary=parrot?0x127451:0x202636,bill=parrot?0xdc3526:0xf1ae24;
  const wings=[];
  piece(body,0,0,0,(p,line)=>{
    p(ball,coat,0,0,0,.132,.138,.254,-.43);
    p(ball,breast,0,-.034,.061,.121,.132,.185,-.43);
    for(let i=-2;i<=2;i++){
      const l=(parrot?.268:.14)-.027*abs(i);
      p(bead,parrot&&i===0?0x1e7692:primary,i*.035,-.108,-.134-l,.034,.025,l,.07,-.086*i);
    }
    for(const s of sides){
      if(!parrot)for(let j=0;j<5;j++)
        p(bead,coat,s*.052,-.121+j*.034,.168+j*.012,.038,.009,.014,0,s*.34,s*.17);
      line(bill,[s*.046,-.084,.012],[s*.069,-.188,.075],.02);
      for(let j=-1;j<=1;j++){
        line(bill,[s*.069,-.188,.075],[s*.069+j*.031,-.198,.145],.013);
        line(ink,[s*.069+j*.031,-.198,.145],[s*.069+j*.031,-.23,.158],.011,spike);
      }
    }
  });
  const head=piece(body,0,.081,.142,(p,line)=>{
    p(ball,coat,0,.048,.019,.118,.115,.114);
    if(parrot){
      p(ball,0xdb7896,0,-.008,.002,.111,.046,.117);
      p(ball,ink,0,-.001,.008,.112,.036,.118);
    }
    p(ball,parrot?coat:breast,0,.032,.061,.106,.077,.098);
    p(ball,bill,0,.023,.149,.053,.049,.053);
    line(parrot?bill:ink,[0,.027,.184],[0,-.057,.179],.031,spike);
    for(const s of sides){
      if(!parrot)p(ball,ink,s*.062,.021,.118,.025,.068,.028,-.34);
      eye(p,bead,s,.081,.069,.105,.029,parrot?ivory:bill);
    }
  });
  for(const s of sides)wings.push(piece(body,s*.073,.042,.095,p=>{
    p(ball,coat,s*.151,.016,-.049,.217,.046,.128);
    for(let j=0;j<10;j++){
      const t=j/9,x=.076+t*.413,z=-.144-.078*t;
      p(bead,primary,s*x,0,z,.051,.017,.144+.043*t,0,-s*.65*t);
      p(bead,j<4?breast:coat,s*x,.012,z+.077,.051,.023,.101,0,-s*.65*t);
    }
  }));
  return (u,brace,step,breath,look,clock,motion)=>{
    const dive=u<0||parrot?0:pulse(u,.25,.228)+pulse(u,.75,.228);
    const toss=parrot?pulse(u,0,.12)+pulse(u,.19,.094)+pulse(u,.38,.1):0;
    const time=u<0?0:u;
    body.position.y=(parrot?.99:1.2)+.11*breath+.18*brace-1.034*dive;
    body.rotation.x=.22*dive+.14*step+.37*toss;
    body.rotation.y=parrot?0:.87*sin(2*PI*time);
    body.rotation.z=parrot?.18*step:-.43*sin(4*PI*time);
    head.rotation.set(.16*breath+.41*toss,look,0);
    for(let j=0;j<2;j++){
      wings[j].rotation.z=sides[j]*(.29+motion*.81*sin((parrot?25:16)*clock)*(1-dive)-.37*dive);
      wings[j].rotation.y=sides[j]*(.04+.97*dive);
    }
  };
}

function salamander({body,piece,ball,bead,spike}){
  const heat=0xffb921,legs=[];
  piece(body,0,0,0,p=>{
    p(ball,ink,0,0,0,.107,.082,.242);
    for(const s of sides)for(let i=0;i<6;i++){
      const x=.063*sin(i*.49+.31),z=.069*i-.17;
      p(bead,heat,s*x,.044+.012*sin(i*3+s),z,.038,.03,.043);
    }
  });
  const tail=piece(body,0,0,-.154,p=>{
    for(let j=0;j<10;j++){
      const r=.081-.007*j;
      p(bead,j%3===1?heat:ink,.083*sin(.55*j),-.024,-j*.048,r,r*.81,.062,0,-.78*cos(.55*j));
    }
  });
  const head=piece(body,0,.021,.178,p=>{
    p(ball,ink,0,.01,.069,.149,.086,.154);
    p(ball,heat,0,-.022,.107,.13,.032,.124);
    p(ball,ink,0,-.037,.096,.131,.033,.131);
    for(const s of sides){
      p(ball,heat,s*.097,.052,.061,.058,.042,.074);
      eye(p,bead,s,.104,.064,.106,.039,0xb3742d);
    }
  });
  for(const s of sides)for(const k of sides){
    const leg=piece(body,s*.068,0,k*.134,(p,line)=>{
      const elbow=[s*.096,.026,-.034*k],foot=[s*.15,-.094,0];
      line(ink,[0,0,0],elbow,.033);
      p(bead,heat,...elbow,.039,.037,.038);
      line(ink,elbow,foot,.029);
      for(let j=-1;j<=1;j++)line(ink,foot,[s*.2,-.1,j*.04],.013,spike);
    });
    legs.push({leg,phase:k*s,z:k*.134});
  }
  return (u,brace,step,breath,look)=>{
    const spit=u<0?0:pulse(u,Math.round(min(4,u/.109))*.109,.054);
    body.position.y=.114+.005*breath;
    body.rotation.y=.14*step;
    head.rotation.set(-.44*brace+.44*spit,look+.13*step,0);
    tail.rotation.y=-.36*step-.17*breath;
    for(const {leg,phase,z} of legs)leg.position.z=z+phase*.075*step;
  };
}
