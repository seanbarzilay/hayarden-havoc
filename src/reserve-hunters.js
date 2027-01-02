// All paths use the locked cast frame (+Z towards the dog). Sample the same
// functions for the danger marks, motion and animated extremities.
const {cos,sin,min,max,abs,PI}=Math, sides=[-1,1];
const clamp=x=>min(1,max(x,0));
function ease(x){const t=clamp(x);return t*t*(3-2*t);}
const pulse=(u,t,width)=>ease(1-abs(u-t)/width);
const marks=(path,times,w)=>d=>times.map(t=>[...path(t,d),t-w,t+w]);
function rush(u,d){
  const k=ease((u-.18)/.69);
  return [.52*sin(2*PI*k),k*(d+.5)];
}
function pounce(u,d){
  const a=ease(u/.4),b=ease((u-.54)/.38);
  return [1.23*(a-b),a*(d+.95)-.95*b];
}
const hop=(u,d)=>[0,(d-.77)*ease(u/.37)];
const rake=(u,d)=>[1.67*(ease(u/.32)-2*ease((u-.32)/.57)),(d-.52)*ease(u/.32)];
const reach=(u,d)=>[0,(d-1.46)*ease(u/.39)];
const clawAngle=u=>1.17-2.34*ease((u-.36)/.59);
function paw(u,d){
  const a=clawAngle(u);
  return [1.07*sin(a),d-1.07+1.07*cos(a)];
}
function skid(u,d){
  const k=ease((u-.08)/.89);
  return [1.4*sin(2*PI*k),sin(PI*k)*d];
}

export const reserveHunters=[
  {id:"camel",name:"Dromedary Camel",tip:"Run forward under the two spit curtains",
    hp:201,damage:32,speed:3.18,reach:6.45,tell:1.12,duration:1.61,rest:2.17,r:.85,height:.85,
    color:0x94e3ba,sites:[[-754,1946],[110,1954],[-370,1970]],flight:.39,flightY:1.64,
    discs:d=>[...[-1.38,0,1.38].map(x=>[x,d,.45,.63]),...[-2.07,-.69,.69,2.07].map(x=>[x,d+1.16,.79,.99])],sculpt:camel},
  {id:"warthog",name:"Common Warthog",tip:"Sidestep the weaving tusk rush",
    hp:202,damage:38,speed:4.15,reach:5.7,tell:1.09,duration:1.21,rest:2.16,r:.88,height:1.02,
    color:0xff9e66,sites:[[-162,1754],[-490,1874],[118,1658]],
    travel:rush,discs:marks(rush,[.31,.395,.47,.54,.61,.69,.79],.067),sculpt:warthog},
  {id:"serval",name:"Serval",tip:"Move aside before the return pounce",
    hp:158,damage:31,speed:4.62,reach:4.57,tell:.87,duration:1.56,rest:1.85,r:.85,height:1.48,
    color:0xffc24a,sites:[[-18,1394],[-26,1986],[-290,2066]],
    travel:pounce,discs:marks(pounce,[.44,.925],.068),sculpt:serval},
  {id:"kangaroo",name:"Red Kangaroo",tip:"Back away from both heavy kicks",
    hp:191,damage:35,speed:4.25,reach:4.83,tell:.96,duration:1.48,rest:1.99,r:.96,height:1.26,
    color:0xff7250,sites:[[70,1234],[86,2210],[-682,1682]],
    travel:hop,discs:d=>[[0,d,.43,.58],[0,d+.49,.76,.93]],sculpt:kangaroo},
  {id:"cassowary",name:"Southern Cassowary",tip:"Retreat from the sideways claw rake",
    hp:195,damage:34,speed:4.35,reach:4.55,tell:1,duration:1.35,rest:2,r:.88,height:1.15,
    color:0x3ed4ff,sites:[[-474,1754],[-690,1842],[-18,1754]],
    travel:rake,discs:marks((u,d)=>[rake(u,d)[0],d],[.38,.48,.56,.65,.73,.83],.066),sculpt:cassowary},
  {id:"anteater",name:"Giant Anteater",tip:"Jump the sweeping foreclaw",
    hp:184,damage:30,speed:3.16,reach:3.71,tell:1.16,duration:1.42,rest:2.15,r:.74,height:.39,
    color:0xfacf90,sites:[[-178,1642],[-1018,1786],[-146,2154]],
    travel:reach,discs:marks(paw,[.43,.52,.59,.66,.73,.8,.88],.066),sculpt:anteater},
  {id:"slider",name:"Red-eared Slider",tip:"Jump the looping shell as it turns",
    hp:157,damage:27,speed:2.61,reach:4.17,tell:1.05,duration:1.57,rest:1.84,r:.68,height:.33,
    color:0x67efa6,sites:[[-892,343],[1057,-786],[-1390,26]],
    travel:skid,discs:marks(skid,[.21,.29,.35,.41,.47,.525,.58,.64,.7,.76,.84],.05),sculpt:slider},
  {id:"jay",name:"Eurasian Jay",tip:"Step diagonally between the acorns",
    hp:138,damage:24,speed:4.3,reach:6.25,tell:.93,duration:1.71,rest:1.78,r:.77,height:.95,
    color:0x83b7ff,sites:[[-1069,-298],[264,-1513],[-799,-47]],flight:.32,flightY:1.28,
    discs:d=>[[-1.39,d,.32,.54],[1.39,d,.44,.65],[0,d-1.37,.56,.75],[0,d+1.37,.68,.87],[0,d,.8,1]],sculpt:jay}
];

const ink=0x211d24, bone=0xf7e8cb, black=0x352e31;
function eyes(p,bead,x,y,z,r){
  for(const s of sides){
    p(bead,ink,s*x,y,z,r,r,r);
    p(bead,0xd38b3d,s*x,y,z+.53*r,.8*r,.8*r,.63*r);
    p(bead,ink,s*x,y,z+.94*r,.51*r,.6*r,.28*r);
    p(bead,bone,s*x-.27*r,y+.35*r,z+1.16*r,.17*r,.17*r,.14*r);
  }
}

// Fore and hind legs flex in opposite directions on the return stroke.
function walk({body,piece,ball,bead},h,x,z,w,coat,sock,foot){
  const legs=[];
  for(const s of sides)for(const f of sides){
    const knee=[0,-h*.5,-f*h*.11];
    const upper=piece(body,s*x,0,f*z,(p,line)=>{
      p(ball,coat,0,-h*.09,0,w,h*.31,w*1.27);
      line(coat,[0,-h*.19,0],knee,w*.56);
      p(bead,coat,...knee,w*.62,w*.7,w*.64);
    });
    const lower=piece(upper,...knee,(p,line)=>{
      const ankle=[0,-h*.5+w*.5,f*h*.11];
      line(sock,[0,0,0],ankle,.4*w);
      p(ball,foot,0,ankle[1],ankle[2]+w*.35,w*.74,w*.51,w);
    });
    legs.push({upper,lower,s,f});
  }
  return (stride,tuck=0,swipe=0)=>{
    for(const {upper,lower,s,f} of legs){
      if(s===1&&f===1)upper.visible=swipe===0;
      const t=s*f*stride;
      upper.rotation.x=.42*t-.6*f*tuck;
      lower.rotation.x=-.22*t+f*(.5*max(0,-t)+1.12*tuck);
    }
  };
}

function camel(parts){
  const {body,piece,ball,bead}=parts,fur=0xbd8747,light=0xdfb46f,dark=0x7a4930;
  const legs=walk(parts,1.02,.165,.47,.132,fur,light,dark);
  piece(body,0,0,0,(p,line)=>{
    p(ball,fur,0,.02,0,.327,.397,.8);
    p(ball,light,0,-.091,.034,.299,.323,.698);
    p(ball,fur,0,.305,-.112,.239,.362,.366,.24);
    for(let j=-5;j<=5;j++)p(bead,dark,0,.639-.005*j*j,-.195+.042*j,.054,.051,.064);
    line(fur,[0,.11,-.76],[0,-.394,-.86],.046);
    p(ball,dark,0,-.47,-.862,.055,.154,.069);
  });
  const neck=piece(body,0,.043,.529,(p,line)=>{
    p(ball,fur,0,.015,.175,.193,.226,.354,-.07);
    p(ball,fur,0,.309,.396,.136,.463,.179,.24);
    for(let j=0;j<8;j++)p(bead,dark,0,.2+.066*j,.195+.02*j,.066,.084,.074);
    line(light,[0,.045,.47],[0,.598,.568],.047);
  });
  const head=piece(neck,0,.675,.455,p=>{
    p(ball,fur,0,.019,.076,.132,.153,.204);
    p(ball,light,0,-.012,.238,.108,.097,.179,.13);
    for(const s of sides){
      p(ball,fur,.093*s,.141,.026,.041,.077,.049,0,0,-.52*s);
      p(bead,dark,.062*s,-.004,.382,.016,.025,.031);
      p(bead,black,.106*s,.085,.161,.04,.012,.048);
    }
    eyes(p,bead,.101,.055,.174,.032);
  });
  const lip=piece(head,0,-.066,.129,p=>p(ball,dark,0,-.038,.121,.094,.049,.141));
  return (u,brace,step,breath,look)=>{
    const spit=pulse(u,.06,.103)+pulse(u,.4,.114);
    body.position.y=1.02+.026*breath+.046*abs(step);
    neck.rotation.x=-.26*brace+.51*spit;
    head.rotation.set(.36*brace-.43*spit,look,.08*breath);
    lip.rotation.x=.036+.56*spit;
    legs(step);
  };
}

function warthog(parts){
  const {body,piece,ball,bead,spike}=parts,hide=0x806554,tuft=0x49373a;
  const legs=walk(parts,.49,.128,.313,.108,hide,hide,ink);
  piece(body,0,0,0,p=>{
    p(ball,hide,0,.012,0,.243,.261,.544);
    for(let j=-5;j<=5;j++)p(spike,tuft,0,.256-.003*j*j,.065*j,.046,.178,.073,-.46);
  });
  const head=piece(body,0,.045,.312,(p,line)=>{
    p(ball,hide,0,.014,.062,.226,.204,.269);
    p(ball,hide,0,-.082,.258,.162,.133,.228,.39);
    p(ball,0xb88174,0,-.141,.444,.139,.093,.051,.21);
    for(const s of sides){
      p(bead,hide,s*.173,-.062,.18,.084,.073,.074);
      p(ball,tuft,s*.153,.169,.014,.072,.146,.057,0,0,-s*.58);
      p(bead,black,s*.058,-.129,.481,.026,.033,.019);
      line(bone,[s*.114,-.135,.288],[s*.237,-.101,.34],.034);
      line(bone,[s*.237,-.101,.34],[s*.243,.096,.39],.038,spike);
    }
    eyes(p,bead,.149,.048,.248,.033);
  });
  const tail=piece(body,0,.093,-.48,(p,line)=>{
    line(hide,[0,0,0],[0,.284,-.122],.021);
    p(ball,tuft,0,.291,-.132,.036,.078,.052,.17);
  });
  return (u,brace,step,breath,look,time,motion)=>{
    const dash=u>.17&&u<.87?motion*sin(PI*9*(u-.17)/.7):step;
    body.position.y=.49+.043*abs(dash)+.014*breath;
    body.rotation.y=.49*brace*cos(2*PI*ease((u-.18)/.69));
    head.rotation.set(.59*brace-.76*pulse(u,.78,.15),look,0);
    tail.rotation.set(1.96*(1-brace),0,.23*sin(time*6)*motion);
    legs(dash);
  };
}

function serval(parts){
  const {body,piece,ball,bead}=parts,fur=0xdba24e;
  const legs=walk(parts,.475,.082,.238,.066,fur,fur,black);
  piece(body,0,0,0,p=>{
    p(ball,fur,0,0,0,.148,.145,.397);
    p(ball,bone,0,-.059,.011,.123,.106,.359);
    for(const s of sides)for(let i=-3;i<=3;i++){
      const z=.089*i;
      for(let j=0;j<3;j++){
        const a=.38+j*.62+.08*cos(i);
        const r=Math.sqrt(1-(z/.397)**2);
        p(bead,black,s*.146*sin(a)*r,.144*cos(a)*r,z,.023,.028,.019);
      }
    }
  });
  const head=piece(body,0,.115,.239,(p,line)=>{
    p(ball,fur,0,.029,.052,.132,.147,.149);
    for(const s of sides){
      p(ball,black,s*.102,.185,.023,.076,.121,.044,0,0,-s*.29);
      p(ball,0xd8a592,s*.104,.188,.045,.052,.087,.026,0,0,-s*.29);
      p(ball,bone,s*.042,-.013,.176,.059,.038,.049);
      line(ink,[s*.064,.088,.171],[s*.102,.113,.118],.011);
    }
    p(bead,ink,0,.011,.214,.031,.018,.021);
    eyes(p,bead,.068,.051,.175,.026);
  });
  const tail=piece(body,0,.012,-.341,p=>{
    for(let j=0;j<7;j++)p(bead,j%2?fur:black,0,-.118*sin(j*.48),-.054*j,.034,.032,.054,.73*cos(j*.48));
  });
  return (u,brace,step,breath,look,time,motion)=>{
    const air=sin(PI*clamp(u/.4))+.68*sin(PI*clamp((u-.54)/.38));
    body.position.y=.475+.012*breath+.031*abs(step)-.093*brace+.99*air;
    body.rotation.y=3.84*ease((u-.37)/.16)+(2*PI-3.84)*ease((u-.87)/.13);
    head.rotation.set(.23*brace-.44*air,look,0);
    tail.rotation.set(.42*air,.32*sin(5*time)*motion,0);
    legs(step,brace*(1-air));
  };
}

function kangaroo({piece,body,ball,bead}){
  const fur=0xb86234,light=0xe0b88d,feet=[],arms=[];
  piece(body,0,0,0,p=>{
    p(ball,fur,0,.165,.044,.211,.439,.248,.32);
    p(ball,bone,0,.18,.173,.164,.35,.163,.28);
    p(ball,fur,0,.491,.148,.127,.245,.115,.28);
  });
  const tail=piece(body,0,-.043,-.134,p=>{
    for(let j=0;j<7;j++){
      const w=.117-.014*j;
      p(ball,fur,0,-.35*sin(j*.302),-.163*j,w,w,.21,-.582*cos(j*.302));
    }
  });
  const head=piece(body,0,.612,.201,p=>{
    p(ball,fur,0,0,.029,.126,.142,.147);
    p(ball,light,0,-.047,.146,.077,.074,.125,.34);
    p(bead,black,0,-.041,.248,.057,.033,.042);
    for(const s of sides){
      p(ball,fur,s*.077,.18,-.014,.044,.148,.041,.23,0,-s*.22);
      p(ball,0xbd8174,s*.081,.186,.013,.027,.104,.019,.23,0,-s*.22);
    }
    eyes(p,bead,.073,.025,.13,.031);
  });
  for(const s of sides){
    arms.push(piece(body,s*.14,.424,.117,(p,line)=>{
      line(fur,[0,0,0],[s*.043,-.205,.024],.048);
      line(light,[s*.043,-.205,.024],[s*.009,-.259,.164],.032);
      p(bead,black,0,-.274,.192,.035,.048,.069);
    }));
    const thigh=piece(body,s*.151,.068,0,p=>p(ball,fur,0,-.092,.077,.115,.261,.159,-.66));
    const shin=piece(thigh,0,-.203,.178,(p,line)=>line(light,[0,0,0],[0,-.277,-.24],.062));
    const foot=piece(shin,0,-.277,-.24,p=>{
      p(ball,light,0,-.032,.156,.064,.064,.223);
      p(ball,black,0,-.042,.316,.06,.05,.085);
    });
    feet.push({thigh,shin,foot});
  }
  return (u,brace,step,breath,look)=>{
    const air=sin(PI*clamp(u/.37)),kick=pulse(u,.5,.147),second=pulse(u,.845,.157),strike=kick+second;
    body.position.set(0,.508+.013*breath+.113*abs(step)+.41*air+.099*strike,.48*second);
    body.rotation.x=-.42*strike;
    tail.rotation.x=.32*air+.42*strike;
    head.rotation.set(.23*brace+.19*strike,look,0);
    feet.forEach(({thigh,shin,foot},i)=>{
      thigh.rotation.x=-.23*air-.72*strike-.15*abs(step);
      shin.rotation.x=.71*air-1.32*strike;
      foot.rotation.x=1.98*strike;
      arms[i].rotation.x=-.94*brace+.61*strike+.23*step;
    });
  };
}

function cassowary({body,piece,ball,bead,spike}){
  const plume=0x23202c,blue=0x1373be,skin=0x716d65,legs=[];
  piece(body,0,0,0,p=>{
    p(ball,plume,0,.059,.01,.269,.323,.436,-.24);
    for(const s of sides)for(let i=-3;i<=3;i++){
      p(ball,i%2?ink:0x39343c,s*(.251-.013*i*i),.011,.081*i-.07,.057,.179,.113,.68);
    }
  });
  const head=piece(body,0,.143,.174,(p,line)=>{
    p(ball,plume,0,.105,.079,.16,.242,.158,.46);
    p(ball,blue,0,.32,.14,.084,.224,.095,.22);
    p(ball,blue,0,.482,.208,.108,.124,.154);
    p(ball,0x975532,0,.596,.182,.062,.146,.105,-.46);
    p(ball,0xd9ac6a,0,.646,.231,.033,.086,.047,-.59);
    line(black,[0,.461,.31],[0,.407,.513],.061,spike);
    for(const s of sides){
      p(ball,0xe5402d,s*.045,.217,.227,.032,.142,.037,.23);
      p(ball,0xe5402d,s*.067,.368,.092,.026,.148,.044,.21);
    }
    eyes(p,bead,.083,.497,.287,.027);
  });
  for(const s of sides)legs.push(piece(body,.103*s,0,0,(p,line)=>{
    p(ball,plume,0,-.109,.036,.092,.17,.095,-.25);
    line(skin,[0,-.16,.06],[0,-.317,-.11],.043);
    line(skin,[0,-.317,-.11],[0,-.601,.018],.031);
    for(let i=-1;i<=1;i++){
      line(skin,[0,-.601,.018],[i*.053,-.637,.147],.019);
      line(bone,[i*.053,-.637,.147],[i*.065,-.65,i===s?.278:.187],.023,spike);
    }
  }));
  return (u,brace,step,breath,look)=>{
    const slash=ease((u-.28)/.12)*(1-ease((u-.8)/.15));
    body.position.y=.66+.014*breath+.034*abs(step)+.161*slash;
    head.rotation.set(.52*brace-.34*slash,look,.21*slash);
    legs[0].rotation.set(.44*step-.98*slash,0,.33*slash);
    legs[1].rotation.set(-.44*step+.47*slash,0,-.17*slash);
  };
}

function anteater(parts){
  const {piece,body,ball,bead,spike}=parts,fur=0x857c75;
  const legs=walk(parts,.425,.135,.283,.095,fur,bone,black);
  piece(body,0,0,0,p=>{
    p(ball,fur,0,.015,.005,.217,.252,.527,-.19);
    for(const s of sides){
      p(ball,bone,s*.131,.02,.076,.103,.142,.331,.48);
      p(ball,ink,s*.147,.003,.091,.094,.103,.317,.48);
    }
  });
  const head=piece(body,0,.039,.352,(p,line)=>{
    p(ball,fur,0,.014,.075,.118,.142,.183);
    for(let j=0;j<7;j++){
      const r=.093-.009*j;
      p(ball,fur,0,-.027*j,.188+.056*j,r,r,.126,.39);
    }
    p(bead,ink,0,-.162,.604,.037,.035,.047);
    for(const s of sides)p(ball,black,s*.085,.116,.026,.042,.062,.021);
    eyes(p,bead,.091,.053,.163,.024);
  });
  const tail=piece(body,0,.054,-.387,p=>{
    for(let j=0;j<11;j++){
      const a=PI*j/10;
      p(ball,j%2?fur:black,.06*cos(a),-.151+.122*sin(a),-.207-.063*j,.11,.129+.174*sin(a),.147,.64);
    }
  });
  const arm=piece(body,.096,0,.389,(p,line)=>{
    p(ball,bone,0,-.148,.18,.091,.113,.302,.63);
    line(black,[0,-.262,.331],[0,-.312,.84],.063);
    for(let j=-1;j<=1;j++)line(bone,[.03*j,-.312,.84],[j*.093,-.374,1.07],.031,spike);
  });
  return (u,brace,step,breath,look)=>{
    const swing=ease((u-.31)/.092)*(1-ease((u-.89)/.11));
    body.position.y=.425+.017*abs(step)+.014*breath;
    head.rotation.set(.23*brace-.48*swing,look-.23*swing,0);
    tail.rotation.y=.31*step-.41*clawAngle(u)*swing;
    arm.visible=swing>0;arm.rotation.set(-.46*(1-swing),clawAngle(u),0);
    arm.scale.z=.21+.79*swing;
    legs(step,0,swing);
  };
}

function slider({piece,body,ball,bead}){
  const olive=0x476931,amber=0xe6b445,legs=[];
  piece(body,0,0,0,p=>{
    p(ball,amber,0,-.025,0,.231,.094,.295);
    p(ball,0x324423,0,.015,0,.235,.156,.302);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      p(bead,i%2?olive:0x658238,.153*sin(a),.087,.199*cos(a),.058,.063,.098,.23,a);
    }
    for(let j=-1;j<=1;j++)p(bead,olive,0,.138-.017*j*j,.117*j,.085,.048,.069);
  });
  const head=piece(body,0,.013,.214,p=>{
    p(ball,olive,0,.027,.073,.083,.084,.117);
    p(ball,amber,0,.001,.108,.074,.048,.09);
    for(const s of sides){
      p(ball,0xf24120,s*.077,.047,.057,.017,.021,.048,.19);
      p(ball,amber,s*.07,.029,.062,.012,.007,.066,.04);
    }
    eyes(p,bead,.051,.058,.143,.022);
  });
  for(const s of sides)for(const f of sides)legs.push(piece(body,s*.143,-.037,f*.141,p=>{
    p(ball,olive,s*.077,-.039,f*.017,.084,.054,.041,0,0,-s*.34);
    for(let j=-1;j<=1;j++)p(bead,bone,s*.146,-.078,f*.027+.019*j,.022,.011,.009);
  }));
  return (u,brace,step,breath,look,time,motion)=>{
    body.position.y=.136+.014*brace+.008*abs(step);
    body.rotation.y=(motion===1?8:2)*PI*ease((u-.08)/.89);
    head.rotation.set(-.19*breath,look,0);head.position.z=.214-.224*brace;
    legs.forEach((leg,i)=>{
      leg.rotation.y=(i%2?.42:-.42)*step;leg.scale.setScalar(1-.91*brace);
    });
  };
}

function jay({piece,body,ball,bead,spike}){
  const plumage=0xb47f68,sky=0x2f88d1,wings=[];
  piece(body,0,0,0,p=>{
    p(ball,plumage,0,0,0,.12,.118,.198,-.37);
    p(ball,bone,0,-.044,.027,.107,.092,.14,-.23);
    for(let j=-2;j<=2;j++)p(ball,ink,.026*j,-.03,-.226,.026,.014,.153,-.15,-.15*j);
  });
  const head=piece(body,0,.088,.095,(p,line)=>{
    p(ball,0xd0aa83,0,.018,.023,.091,.098,.09);
    for(let j=-2;j<=2;j++)p(spike,j%2?ink:bone,.021*j,.112,-.007,.014,.068,.014,-.53);
    line(black,[0,.004,.093],[0,-.011,.216],.034,spike);
    for(const s of sides)p(bead,black,.064*s,-.012,.072,.018,.017,.054,.53);
    eyes(p,bead,.051,.045,.083,.019);
  });
  for(const s of sides)wings.push(piece(body,s*.071,.043,.032,p=>{
    p(ball,plumage,s*.096,0,-.026,.149,.035,.11);
    for(let j=0;j<7;j++){
      const yaw=s*(1.48-.143*j);
      p(ball,j%2?black:ink,s*(.209+.008*j),0,.036-j*.034,.043,.019,.184,0,-yaw);
      p(ball,j%2?sky:bone,s*(.131+.012*j),.015,.022-j*.029,.028,.018,.091,0,-yaw);
    }
    for(let j=0;j<5;j++)p(bead,ink,s*(.111+j*.024),.034,-.074,.006,.008,.058,.02,-s*.29);
  }));
  return (u,brace,step,breath,look,time,motion)=>{
    const throwNut=[0,.12,.24,.36,.48].reduce((a,t)=>a+pulse(u,t,.06),0);
    body.position.y=1.18+.052*breath-.039*throwNut;
    head.rotation.set(-.21*brace+.66*throwNut,look,0);
    wings.forEach((wing,i)=>wing.rotation.z=sides[i]*(.91*motion*sin(17*time)+.24*throwNut));
  };
}
