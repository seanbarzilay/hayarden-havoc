// All distances are in the frame locked at the beginning of the warning.
// For moving attacks, sample the same path for the footprints and the rig.
const {PI,sin,cos,abs,max,min}=Math,sides=[-1,1];
const unit=x=>max(0,min(1,x));
const ease=x=>unit(x)**2*(3-2*unit(x));
const pulse=(u,t,w)=>ease(1-abs(u-t)/w);
const trace=(path,times,w)=>d=>times.map(t=>[...path(t,d),t-w,t+w]);
const spin=u=>2*PI*ease((u-.26)/.68);
function ram(u,d){
  const k=ease(u/.79);
  return [1.4*sin(k*PI),d*k];
}
function stamp(u,d){
  const a=ease(u/.22),b=ease((u-.29)/.22),c=ease((u-.59)/.22);
  return [.97*(2*b-a-c),d*(.68*a+.32*c)];
}
function leap(u,d){
  return [0,d*ease(u/.47)-1.64*ease((u-.63)/.35)];
}
function slither(u,d){
  const k=unit((u-.06)/.84);
  return [.92*sin(2*PI*k),d*k];
}
export const outerHunters=[
  {id:"genet",name:"Common Genet",tip:"Jump the spinning tail",
    hp:131,damage:26,speed:4.36,reach:3.65,tell:.89,duration:1.19,rest:1.71,r:.89,height:.41,
    color:0xffc77e,sites:[[-791,-979],[740,-839],[-1381,137]],
    travel:(u,d)=>[0,d*ease(u/.31)],
    discs:d=>[.39,.5,.6,.7,.81].map(t=>[-.78*sin(spin(t)),d-.78*cos(spin(t)),t-.07,t+.07]),
    sculpt:forager},
  {id:"coati",name:"South American Coati",tip:"Step back from the fork of flying dirt",
    hp:157,damage:29,speed:3.57,reach:5.65,tell:1.02,duration:1.54,rest:1.8,r:.93,height:.5,
    color:0xf09050,sites:[[-890,394],[422,-1256],[-1512,-652]],
    flight:.34,flightY:.24,
    discs:d=>[-2,-1,0,1,2].map(i=>[i*1.17,d-abs(i)*.78,.34+.19*abs(i),.62+.19*abs(i)]),
    sculpt:forager},
  {id:"aoudad",name:"Barbary Sheep",tip:"Dodge to the outside of the hook",
    hp:199,damage:34,speed:3.8,reach:5.4,tell:1.07,duration:1.06,rest:2.19,r:.97,height:1.08,
    color:0xff8441,sites:[[-1241,-1017],[736,-1158],[-1813,-367]],
    travel:ram,discs:trace(ram,[.14,.25,.35,.45,.55,.65,.79],.076),sculpt:grazer},
  {id:"giraffe",name:"Reticulated Giraffe",tip:"Back away from the swinging neck",
    hp:217,damage:37,speed:3.04,reach:3.73,tell:1.32,duration:1.68,rest:2.38,r:1.02,height:1.67,
    color:0xffd34d,sites:[[-1411,-94],[578,-839],[-1431,-580]],
    // At point-blank range, back up to fit the arc of the neck.
    travel:(u,d)=>[0,(d-1.63)*ease(u/.3)],
    discs:d=>[-2,-1,0,1,2].map(i=>[1.23*sin(.57*i),d+1.23*(cos(.57*i)-1),.51+.12*i,.65+.12*i]),
    sculpt:grazer},
  {id:"secretary",name:"Secretarybird",tip:"Step sideways after the two flanking stamps",
    hp:166,damage:31,speed:3.95,reach:3.97,tell:1.04,duration:1.58,rest:1.93,r:.91,height:.68,
    color:0xff6452,sites:[[345,-921],[-1049,133],[-1720,-1037]],
    travel:stamp,discs:trace(stamp,[.24,.54,.84],.072),sculpt:bird},
  {id:"toucan",name:"Keel-billed Toucan",tip:"Cut diagonally past the fruit volley",
    hp:135,damage:25,speed:3.54,reach:5.9,tell:.98,duration:1.6,rest:1.86,r:.93,height:.67,
    color:0xbded3a,sites:[[-846,-50],[996,-698],[197,-1355]],
    flight:.38,flightY:1.01,
    discs:d=>[[0,d-1.58,.38,.7],[0,d+1.58,.38,.7],[-1.58,d,.59,.89],[1.58,d,.59,.89],[0,d,.79,1]],
    sculpt:bird},
  {id:"locust",name:"Desert Locust",tip:"Move sideways to miss the landing and recoil",
    hp:129,damage:24,speed:4.29,reach:5.35,tell:.86,duration:1.32,rest:1.66,r:1.08,height:.45,
    color:0xe9dc56,sites:[[-905,-573],[741,-385],[-504,-1546]],
    travel:leap,discs:trace(leap,[.51,.93],.065),sculpt:locust},
  {id:"millipede",name:"Giant African Millipede",tip:"Jump over the winding rush",
    hp:184,damage:30,speed:2.98,reach:4.8,tell:1.17,duration:1.43,rest:1.85,r:.93,height:.33,
    color:0xff526d,sites:[[-1269,-736],[-1098,-201],[779,-1070]],
    travel:slither,discs:trace(slither,[.16,.26,.36,.46,.56,.66,.76,.89],.068),sculpt:millipede}
];

const ink=0x211b23,ivory=0xffedd1,gold=0xf6ad36,red=0xe24926;
function eyes(p,g,x,y,z,r){
  for(const s of sides){
    p(g,ink,s*x,y,z,r,r,r);
    p(g,gold,s*x,y,z+r*.52,r*.78,r*.78,r*.54);
    p(g,ink,s*x,y,z+r*.87,r*.45,r*.56,r*.29);
    p(g,ivory,s*x-.26*r,y+.29*r,z+1.11*r,.2*r,.2*r,.2*r);
  }
}

function forager({body,piece,ball,bead,spike},id){
  const coati=id==="coati",coat=coati?0xc16d31:0xbaa784,brown=0x512e20;
  const legs=[];
  piece(body,0,0,0,p=>{
    p(ball,coat,0,0,0,.18,.173,.415);
    p(ball,ivory,0,-.086,.063,.153,.116,.323);
    p(ball,coati?brown:ink,0,.144,0,.049,.041,.253);
    if(!coati)for(const s of sides)for(let j=-3;j<=3;j++){
      const z=.087*j;
      p(bead,ink,s*(.113-.003*j*j),.123-.005*j*j,z,.031,.021,.045);
      p(bead,brown,s*(.174-.005*j*j),.036,z+.028,.026,.039,.041);
    }
  });
  const head=piece(body,0,.048,.289,(p,line)=>{
    p(ball,coat,0,.052,.064,.152,.154,.161);
    const end=coati?.386:.277;
    p(ball,ivory,0,-.011,.167,.084,.069,.117);
    if(coati)line(brown,[0,.024,.16],[0,-.05,end],.075,spike);
    p(bead,ink,0,coati?-.04:.004,end,.039,.03,.031);
    for(const s of sides){
      p(coati?ball:spike,brown,s*.106,.183,-.006,.061,coati?.077:.194,.047,0,0,-s*.34);
      p(ball,ink,s*.096,.071,.171,.068,.056,.057);
      p(bead,ivory,s*.1,.115,.173,.066,.018,.048,0,0,s*.27);
      for(let j=-1;j<=1;j++)line(ivory,[s*.065,0,.188],[s*.224,j*.035,.244],.003);
    }
    eyes(p,bead,.084,.071,.208,.027);
  });
  const tail=piece(body,0,.034,-.298,p=>{
    for(let i=0;i<13;i++){
      const w=.047+.023*sin(i*PI/12);
      p(bead,i%2?ivory:coati?brown:ink,0,.067*sin(i*.51),-.071*i,w,w,.069);
    }
  });
  for(const s of sides)for(const f of sides)legs.push(piece(body,s*.107,0,f*.208,(p,line)=>{
    p(ball,coat,0,-.045,0,.084,.14,.096);
    line(brown,[0,-.106,0],[0,-.257,.017],.048);
    p(ball,ink,0,-.264,.047,.052,.037,.081);
  }));
  return (u,brace,step,breath,look)=>{
    const dig=coati?pulse(u,0,.095)+pulse(u,.19,.095)+pulse(u,.38,.095):0;
    body.position.y=.298+.011*breath+.022*abs(step)-.043*brace;
    if(!coati)body.rotation.y=spin(u);
    tail.rotation.set((coati?1.27:.46)*(1-brace)+.091*breath,look,0);
    head.rotation.set(.32*brace-.68*dig,look,0);
    legs.forEach((leg,i)=>leg.rotation.x=.55*step*(i===1||i===2?1:-1)+(i%2?.66*brace-1.51*dig:0));
  };
}

function grazer({body,piece,ball,bead,spike},id){
  const tall=id==="giraffe",fur=tall?0xffda8f:0xb77842,rust=0x95451c;
  const h=tall?1.18:.66,n=tall?1.23:.36,legs=[];
  piece(body,0,0,0,(p,line)=>{
    p(ball,fur,0,0,0,.249,.297,.636,-.094);
    p(ball,fur,0,.052,.328,.221,.287,.326);
    line(rust,[0,0,-.56],[0,-.435,-.717],.024);
    p(ball,ink,0,-.474,-.725,.054,.112,.054,.17);
    for(const s of sides){
      if(tall){
        for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++){
          const z=.15*j+.051*(k%2),y=.153*k;
          p(bead,rust,s*.24*Math.sqrt(1-(z/.64)**2-(y/.3)**2),y+.094*z,z,.043,.078,.079,0,s*z,-s*y*2);
        }
      }else for(let j=0;j<9;j++)
        p(spike,0x8a4b2c,s*.09,-.27,.068+j*.061,.073,.43,.068,3.29);
    }
  });
  const neck=piece(body,0,.047,.402,(p,line)=>{
    p(ball,fur,0,n*.48,0,.162,n*.61,.164);
    for(let i=0;i<10;i++){
      p(bead,rust,0,n*.093*i,-.134,.041,.094,.072);
      if(tall)for(const s of sides)
        p(bead,rust,s*(.159-.0025*(i-4)**2),.11*i,.024*sin(i*2),.036,.056,.091);
    }
    const muzzle=tall?0xcd9558:fur;
    p(ball,fur,0,n,.08,.162,.171,.234);
    p(ball,muzzle,0,n-.047,.298,.124,.098,.167,.14);
    for(const s of sides){
      p(ball,ink,s*.059,n-.048,.448,.024,.015,.019);
      p(ball,fur,s*.174,n+.074,-.012,.085,.158,.046,0,0,-s*1.18);
      if(tall){
        line(rust,[s*.083,n+.107,0],[s*.103,n+.267,0],.029);
        p(ball,ink,s*.103,n+.273,0,.043,.045,.043);
      }else{
        // Ridged horns curl out around the ears and back under the cheeks.
        for(let j=0;j<=15;j++){
          const a=j*.281,w=.087-.0039*j;
          p(bead,j%2?0x755238:0x916745,s*(.094+.012*j),n+.193*cos(a-.48),-.178*sin(a),w,w,.069,-a);
        }
      }
    }
    eyes(p,bead,.132,n+.023,.173,.036);
  });
  neck.rotation.order="YXZ";
  for(const s of sides)for(const f of sides)legs.push(piece(body,s*.135,0,f*.372,(p,line)=>{
    p(ball,fur,0,-.102,0,.119,.25,.148);
    const knee=[0,-h*.51,-f*.052],foot=[0,.061-h,0];
    line(fur,[0,-.183,0],knee,.067);
    line(0xe5ba8b,knee,foot,.044);
    p(bead,ink,0,.048-h,.021,.062,.053,.095);
    if(tall)for(let j=0;j<4;j++)p(bead,rust,0,-.134-j*.104,-f*.014*j,.075,.041,.078);
  }));
  return (u,brace,step,breath,look)=>{
    const running=!tall&&u>=0&&u<.79?sin(6*PI*u/.79):step;
    const swing=unit((u-.34)/.48),sweep=ease((u-.08)/.23)-ease((u-.85)/.15);
    body.position.y=h+.012*breath+.042*abs(running);
    if(tall){
      neck.rotation.y=look+ease(u/.19)*(swing*2-1)*(1-ease((u-.82)/.18))*1.14;
      neck.rotation.x=.19+.11*brace+1.31*sweep+.025*breath;
    }else{
      body.rotation.y=.78*(pulse(u,.18,.21)-pulse(u,.63,.2));
      neck.rotation.y=look;
      neck.rotation.x=.17+.69*brace+.27*pulse(u,.75,.17);
    }
    legs.forEach((leg,i)=>leg.rotation.x=.48*running*(i===0||i===3?1:-1));
  };
}

function bird({body,piece,ball,bead,spike},id){
  const toucan=id==="toucan",gray=0xafb8c3,coat=toucan?ink:gray,legs=[],wings=[];
  const h=toucan?.88:.735,n=toucan?.151:.396;
  piece(body,0,0,0,p=>{
    p(ball,coat,0,0,0,.191,.201,.356,-.19);
    p(ball,toucan?gold:ivory,0,.022,.185,.15,.178,.193);
    for(let j=-2;j<=2;j++)
      p(bead,ink,j*.048,0,-.396,.044,.027,toucan?.251:.403,-.15,-.11*j);
    if(toucan)p(ball,red,0,-.091,-.24,.123,.095,.09);
  });
  const head=piece(body,0,.066,.174,(p,line)=>{
    p(ball,coat,0,n*.44,.046,.092,n*.76,.101,.24);
    p(ball,coat,0,n,.099,.154,.151,.159);
    if(toucan){
      p(ball,gold,0,n-.045,.161,.141,.129,.131);
      p(ball,0x92cd36,0,n+.008,.402,.112,.127,.306);
      p(ball,0xff851b,0,n+.012,.398,.121,.074,.158);
      p(ball,red,0,n-.017,.623,.087,.091,.107,.48);
      p(ball,0x208182,0,n-.059,.392,.105,.054,.273);
    }else{
      for(let j=-3;j<=3;j++){
        const tip=[.043*j,n+.219-.011*j*j,-.218];
        line(ink,[0,n+.04,.024],tip,.013);
        p(bead,ink,...tip,.018,.036,.078,.46);
      }
      p(ball,gold,0,n-.018,.274,.071,.061,.107,.34);
      p(spike,ink,0,n-.074,.353,.031,.087,.024,PI-.21);
    }
    for(const s of sides)p(ball,toucan?0x5fcf9b:red,s*.103,n+.017,.187,.06,.064,.052);
    eyes(p,bead,.127,n+.027,.213,.028);
  });
  for(const s of sides){
    wings.push(piece(body,s*.138,.092,.068,p=>{
      p(ball,coat,s*.158,0,-.115,.238,.076,.192);
      for(let j=0;j<8;j++){
        p(ball,ink,s*(.192+.062*j),0,-.314+.045*j,.275,.032,.058,0,s*(.99-.118*j));
        p(bead,toucan?0x303148:gray,s*(.169+.043*j),.021,-.207+.032*j,.168,.032,.059,0,s*.61);
      }
    }));
    legs.push(piece(body,s*.076,-.043,0,(p,line)=>{
      const length=toucan?.181:h-.064,foot=[0,-length,.047],joint=[0,-length*.5,-.079];
      p(ball,ink,0,-.072,0,.062,.137,.082);
      line(gold,[0,-.103,0],joint,.025);
      line(gold,joint,foot,.018);
      for(let j=-1;j<=1;j++)line(ink,foot,[j*.068,-length,.191],.019,spike);
    }));
  }
  return (u,brace,step,breath,look,time,motion)=>{
    const spit=pulse(u,0,.1)+pulse(u,.21,.1)+pulse(u,.41,.1);
    const kicks=[pulse(u,.24,.13)+pulse(u,.84,.13),pulse(u,.54,.13)];
    const thrust=toucan?spit:kicks[0]+kicks[1];
    body.position.y=h+.042*abs(step)+.021*breath-(toucan?.091:.049)*thrust;
    head.rotation.set(-.23*brace+.63*thrust,look,0);
    wings.forEach((wing,i)=>{
      wing.rotation.order="YZX";
      wing.rotation.y=sides[i]*(toucan?.11:1.15-.95*brace);
      wing.rotation.z=sides[i]*(toucan?.49*motion*sin(19*time):.71*brace-.68*thrust);
      legs[i].rotation.x=sides[i]*.38*step+(toucan?.61:-.77*brace+.83*kicks[i]);
    });
  };
}

function locust({body,piece,ball,bead,spike}){
  const ochre=0xca7723,leaf=0x84872b,legs=[],wings=[];
  piece(body,0,0,0,(p,line)=>{
    p(ball,ochre,0,0,-.121,.099,.095,.337);
    for(let j=0;j<6;j++)p(bead,ink,0,0,-.062*j,.105-.004*j,.101-.004*j,.019);
    p(ball,leaf,0,.019,.089,.127,.131,.167);
    p(ball,gold,0,.023,.232,.12,.147,.102);
    for(const s of sides){
      line(ink,[s*.052,.139,.247],[s*.156,.338,.443],.009,spike);
      p(bead,ochre,s*.046,-.057,.296,.048,.054,.046);
      for(let j=0;j<2;j++){
        const knee=[s*.182,.016,.052+j*.126];
        line(leaf,[s*.091,0,.03+j*.076],knee,.019);
        line(ochre,knee,[s*.224,-.178,.061+j*.196],.017);
      }
    }
    eyes(p,bead,.093,.068,.288,.048);
  });
  for(const s of sides){
    legs.push(piece(body,s*.081,0,-.046,(p,line)=>{
      p(ball,leaf,s*.058,.113,-.122,.054,.064,.217,.73,-s*.28);
      const knee=[s*.113,.238,-.274];
      line(ink,knee,[s*.137,-.172,-.131],.022);
      for(let j=0;j<6;j++){
        const z=-.264+j*.022,y=.183-.059*j;
        line(red,[s*.13,y,z],[s*.132,y-.027,z-.062],.015,spike);
      }
      p(ball,ochre,s*.139,-.167,-.094,.027,.023,.092);
    }));
    wings.push(piece(body,s*.052,.097,.076,(p,line)=>{
      p(ball,leaf,0,0,-.284,.112,.032,.322);
      for(let j=-2;j<=2;j++)line(gold,[0,.022,-.038],[.033*j,.024,-.543],.006);
      for(let j=0;j<5;j++)p(bead,ink,.045*sin(j*3.7),.026,-.185-.066*j,.023,.011,.049);
    }));
  }
  return (u,brace,step,breath,look,time,motion)=>{
    const jump=sin(PI*unit(u/.47)),recoil=sin(PI*unit((u-.63)/.35)),air=jump+recoil;
    body.position.y=.179+.006*breath+.053*abs(step)+1.23*jump+.56*recoil;
    body.rotation.x+=-.34*jump+.36*recoil;
    body.rotation.y=look;
    wings.forEach((wing,i)=>{
      wing.rotation.y=-sides[i]*(.24*brace+1.14*air);
      wing.rotation.z=sides[i]*air*.39*motion*sin(36*time);
      legs[i].rotation.x=.29*sides[i]*step-.28*brace+1.04*air;
    });
  };
}

function millipede({body,piece,ball,bead,spike}){
  // Each pair of rings carries its own moving feet. Delay the turn along
  // the chain so the rear follows the head through each change of direction.
  const rings=[];
  for(let j=0;j<10;j++){
    rings.push(piece(body,0,0,0,(p,line)=>{
      const w=.147-.002*(j-4)**2;
      for(const z of [-.035,.035]){
        p(ball,0x492a33,0,0,z,w,.128,.067);
        p(bead,red,0,0,z-.031,w,.126,.024);
        for(const s of sides){
          const knee=[s*(w+.046),-.046,z];
          line(0xca7723,[s*w*.67,-.028,z],knee,.018);
          line(gold,knee,[s*(w+.068),-.15,z-.028],.019,spike);
        }
      }
      if(!j){
        p(ball,ink,0,0,.081,.147,.137,.121);
        eyes(p,bead,.089,.021,.159,.031);
        for(const s of sides){
          const tip=[s*.123,.191,.24];
          line(red,[s*.047,.08,.093],tip,.012);
          p(ball,gold,...tip,.022,.026,.024);
        }
      }
    }));
  }
  return (u,brace,step,breath,look,time,motion)=>{
    const attacking=u>=0;
    const wave=motion*(attacking||step ? .34 : .08);
    let x=0,z=0;
    for(const [j,ring] of rings.entries()){
      const phase=unit((u-.06-.017*j)/.84);
      const turn=look+brace*.73*cos(phase*2*PI);
      const yaw=turn+wave*sin(time*8-j*.64);
      if(!j){x=.21*sin(yaw);z=.21*cos(yaw);}
      ring.rotation.set(.073*breath,yaw,.086*motion*sin(time*17-j*1.32));
      ring.position.set(x,.152+.18*brace*max(0,1-j*.33)*(attacking?1-ease(u/.2):1),z);
      x-=.119*sin(yaw);z-=.119*cos(yaw);
    }
  };
}
