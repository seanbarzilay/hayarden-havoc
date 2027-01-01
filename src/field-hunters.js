// Attack coordinates are locked to the line from the caster to the dog at
// wind-up. Each disc describes [lateral, forward, first live frame, last live
// frame] in metres and fractions of the strike. The same discs drive both
// telegraphs and hit tests, including the closing claws and the hooked dive.
const { sin, cos, PI, abs, min, max } = Math;
const clamp = t => max(0,min(1,t));
const smooth = t => clamp(t)**2 * (3 - 2*clamp(t));
const bell = (t,mid,width) => max(0,1-abs(t-mid)/width);
const sides = [-1,1];

export const fieldHunters = [
  { id:"caracal", name:"Caracal", tip:"Run under the leap before the claws close",
    hp:144, damage:29, speed:4.4, reach:5.9, tell:.93, duration:.96, rest:1.7, r:1.08, height:1.48,
    color:0xff9e65, sites:[[-380,-365],[-535,470],[-430,790]],
    // Both forepaws spread on touchdown, then rake inward.
    discs:d=>[[-1.24,d,.53,.68],[1.24,d,.53,.68],[0,d,.68,.94]],
    travel:(u,d)=>[0,d*smooth(u/.55)] },
  { id:"badger", name:"Eurasian Badger", tip:"Jump the advancing line of earth",
    hp:166, damage:27, speed:2.62, reach:4.35, tell:1.1, duration:1.13, rest:1.91, r:1.04, height:.32,
    color:0xffb16b, sites:[[-270,-250],[-180,-35],[-600,1360]],
    discs:()=>Array.from({length:5},(_,i)=>[0,.61+i*.98,.1+i*.17,.29+i*.17]) },
  { id:"gazelle", name:"Mountain Gazelle", tip:"Sidestep the kick, chase the retreat",
    hp:152, damage:31, speed:4.62, reach:2.38, tell:.84, duration:.94, rest:1.92, r:1.21, height:1.12,
    color:0xffdc7c, sites:[[-255,845],[-715,1305],[25,900]],
    discs:()=>[[-.48,1.37,.08,.3],[.48,1.37,.08,.3]],
    travel:u=>[0,-3.1*smooth((u-.32)/.68)] },
  { id:"lapwing", name:"Spur-winged Lapwing", tip:"Back out of the hooked dive",
    hp:121, damage:24, speed:3.96, reach:5.5, tell:1.06, duration:1.37, rest:1.62, r:1.17, height:1.36,
    color:0x91dfff, sites:[[-275,1125],[-485,1270],[-145,1100]],
    discs:d=>[[-1.66,d,.31,.46],[0,d,.46,.6],[1.66,d,.6,.75]],
    travel:(u,d)=>[-1.72*sin(2*PI*(u-.05))*sin(PI*u),d*smooth(u/.34)] },
  { id:"polecat", name:"Marbled Polecat", tip:"Move in close to avoid the spray",
    hp:124, damage:22, speed:3.12, reach:5.85, tell:1.03, duration:1.73, rest:1.32, r:1.26, height:.72,
    color:0xcaff69, sites:[[300,-5],[-375,-100],[-525,890]],
    discs:d=>[[0,d,.2,1],[-1.88,d-.64,.39,1],[1.88,d-.64,.57,1]] },
  { id:"agama", name:"Starred Agama", tip:"Jump the spinning tail or stay at range",
    hp:139, damage:26, speed:3.61, reach:2.38, tell:.86, duration:1.1, rest:1.64, r:1.32, height:.23,
    color:0x7bffcb, sites:[[405,-45],[-135,-290],[-90,985]],
    discs:()=>Array.from({length:8},(_,i)=>[1.25*sin(i*PI/4),1.25*cos(i*PI/4),i/8,i/8+.125]) }
];

export function createFieldHunter(parts,id){
  const {root,body,piece,paint,ball,bead,spike,dispose}=parts;
  root.name=fieldHunters.find(t=>t.id===id).name;
  const charcoal=0x221e1b, ivory=0xffefd5, honey=0xffbf44;
  const cat=id==="caracal", deer=id==="gazelle", polecat=id==="polecat";
  const bird=id==="lapwing", lizard=id==="agama", badger=id==="badger";
  const paws=[], wings=[];
  let head,tail;
  function eye(p,s,x,y,z,r){
    p(bead,charcoal,s*x,y,z,r,r,r);
    p(bead,honey,s*(x+.38*r),y,z+.42*r,r*.7,r*.7,r*.7);
    p(bead,charcoal,s*(x+.5*r),y,z+.61*r,r*.49,r*.55,r*.48);
    p(bead,ivory,s*(x+.65*r),y+.33*r,z+.95*r,r*.18,r*.18,r*.18);
  }
  if(bird){
    const bronze=0x8d7559, slate=0x433d37;
    piece(body,0,0,0,(p,line)=>{
      p(ball,ivory,0,0,0,.134,.152,.269,-.28);
      p(ball,charcoal,0,-.015,.127,.139,.157,.161);
      p(ball,bronze,0,.055,-.058,.139,.113,.258,-.13);
      for(let k=-2;k<=2;k++){
        p(bead,ivory,k*.029,.016,-.255,.034,.023,.14,.12,-k*.08);
        p(bead,charcoal,k*.038,.028,-.372,.034,.022,.052,.12,-k*.08);
      }
      for(const s of sides){
        line(charcoal,[s*.06,-.092,0],[s*.078,-.16,-.26],.011);
        for(let j=-1;j<=1;j++)line(charcoal,[s*.078,-.16,-.26],[s*.078+j*.023,-.183,-.33],.007);
      }
    });
    head=piece(body,0,.108,.121,(p,line)=>{
      p(ball,ivory,0,.042,.06,.096,.121,.107,-.42);
      p(ball,charcoal,0,.115,.072,.097,.066,.11);
      line(charcoal,[0,.055,.142],[0,.032,.324],.028,spike);
      for(const s of sides){
        p(bead,charcoal,s*.053,.05,.035,.054,.066,.07);
        eye(p,s,.082,.074,.119,.021);
      }
    });
    for(const s of sides)wings.push(piece(body,s*.092,.062,0,(p,line)=>{
      p(ball,bronze,s*.142,0,-.025,.207,.048,.167,0,s*.15);
      for(let k=0;k<8;k++){
        const x=.22+.038*k,z=-.19+.049*k;
        p(bead,k<3?slate:charcoal,s*x,0,z,.246,.023,.051,0,s*(.81-.087*k));
        p(bead,k<5?ivory:bronze,s*x*.79,.012,z+.046,.115,.025,.043,0,s*.53);
      }
      line(charcoal,[s*.273,0,.09],[s*.323,.018,.18],.024,spike);
    }));
  }else if(lizard){
    const ochre=0xc29459, umber=0x5b4e3b, moss=0x887a56;
    piece(body,0,0,0,p=>{
      p(ball,moss,0,0,0,.192,.124,.346);
      for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
        const h=Math.sqrt(max(0,1-(i/4)**2-(j/3)**2));
        p(bead,(i+j)%2?ochre:umber,j*.057,.116*h,i*.079,.035,.021,.041);
      }
    });
    head=piece(body,0,.031,.247,p=>{
      p(ball,ochre,0,0,.074,.159,.118,.181);
      p(ball,ivory,0,-.049,.099,.144,.072,.156);
      for(const s of sides){
        for(let k=0;k<4;k++)p(spike,umber,s*(.151-.01*k),.04,.063-.041*k,.02,.096,.022,-.78,0,-s*.85);
        p(ball,moss,s*.102,.051,.137,.059,.064,.079);
        eye(p,s,.137,.064,.167,.032);
      }
    });
    tail=piece(body,0,0,-.224,(p,line)=>{
      for(let i=0;i<15;i++){
        const r=.105-.0058*i;
        p(ball,i%3?moss:umber,0,-.011-min(.088,i*.015),-.069*i,r,r,.084);
        for(const s of sides)p(spike,ochre,s*r*.8,r*.53-min(.088,i*.015),-.069*i,.017,.064,.014,-.6,0,-s*.97);
      }
      line(umber,[0,-.096,-1],[0,-.096,-1.17],.025,spike);
    });
    for(const s of sides)paws.push(piece(body,0,0,0,(p,line)=>{
      for(const k of sides){
        const toe=[k*s*.258,-.124,k*.235];
        line(moss,[k*s*.083,0,k*.186],[k*s*.257,-.016,k*.116],.048);
        line(ochre,[k*s*.257,-.016,k*.116],toe,.037);
        for(let i=-2;i<=2;i++)line(umber,toe,[toe[0]+i*.028,-.134,toe[2]+.068],.01,spike);
      }
    }));
  }else{
    const coat=cat?0xc98045:deer?0xb67540:badger?0x676159:0x754126;
    const w=cat?.174:deer?.165:badger?.219:.133;
    const len=deer?.492:cat?.427:badger?.398:.339;
    const tall=deer?.647:cat?.414:badger?.254:.202;
    const thick=deer?.223:polecat?.122:.184;
    piece(body,0,0,0,p=>{
      p(ball,coat,0,0,0,w,thick,len);
      p(ball,polecat||badger?charcoal:ivory,0,-thick*.37,.014,w*.93,thick*.71,len*.85);
      p(ball,coat,0,.014,-len*.56,w*.98,thick,len*.54);
      if(deer){
        p(ball,ivory,0,.012,-.429,.144,.18,.122);
        p(ball,coat,0,.157,.368,.114,.283,.129,-.4);
        for(const s of sides)p(ball,charcoal,s*w*.94,-.026,0,.018,.04,.338,-.09);
      }
      if(polecat||badger)for(let i=0;i<8;i++)for(let j=-2;j<=2;j++){
        const a=(j+.18*sin(i*6+j))*.48,z=(i-3.6)*.064;
        const scale=Math.sqrt(1-.67*(z/len)**2);
        const shade=badger?(i%2?0x827e73:0x746f6a):[0xefc678,0x572816,0xc68236][(i*7+j*j+i*j)%3];
        p(bead,shade,sin(a)*w*scale,cos(a)*thick*scale,z,.037,.023,.049,0,j*.25,-a);
      }
    });
    head=piece(body,0,deer?.364:cat?.126:.048,len*.84,(p,line)=>{
      const face=badger?ivory:coat;
      p(ball,face,0,0,.054,.145,.138,cat?.136:.168);
      p(ball,face,0,-.049,.146,.102,.092,cat?.081:.151);
      p(ball,ivory,0,-.088,.153,.094,.054,cat?.081:.125);
      p(bead,charcoal,0,-.052,cat?.226:.287,.045,.033,.032);
      for(const s of sides){
        if(cat){
          line(charcoal,[s*.065,.075,.047],[s*.164,.282,-.012],.067,spike);
          line(0xe0ab80,[s*.066,.086,.087],[s*.149,.245,.02],.049,spike);
          line(charcoal,[s*.144,.231,.003],[s*.193,.374,-.053],.017,spike);
          p(bead,ivory,s*.045,-.054,.17,.061,.047,.05);
          p(bead,charcoal,s*.082,-.012,.162,.012,.048,.012,-.23,0,-s*.33);
        }else if(deer){
          p(ball,coat,s*.154,.075,.016,.054,.126,.042,-.34,0,-s*.87);
          p(bead,ivory,s*.165,.087,.04,.036,.098,.025,-.34,0,-s*.87);
          let last=[s*.066,.065,.04];
          for(let i=1;i<=8;i++){
            const next=[s*(.066+.058*sin(i*.43)),.065+.047*i,.04-.129*sin(i*.33)];
            line(charcoal,last,next,.035-.003*i,i===8?spike:undefined);
            p(bead,0x584735,...last,.04-.0033*i,.013,.04-.0033*i);
            last=next;
          }
          p(bead,ivory,s*.089,.015,.159,.021,.034,.088,.76);
        }else{
          p(ball,ivory,s*.112,.094,-.018,.056,.065,.031,0,s*.44);
          p(bead,charcoal,s*.112,.084,.004,.046,.049,.026,0,s*.44);
          p(ball,charcoal,s*.091,.023,.106,.055,.066,.153,.53,-s*.296);
          if(polecat)p(bead,ivory,s*.078,.092,.127,.067,.026,.054,.41);
        }
        eye(p,s,.098,.019,.154,.026);
      }
    });
    tail=piece(body,0,.072,-len*.85,(p,line)=>{
      if(polecat){
        for(let k=0;k<9;k++)p(bead,k<2||k>6?charcoal:k%2?0xe3b473:0xa65b32,0,.04*k,-.044*k,.082,.092,.084);
      }else{
        const tip=[0,deer?-.18:badger?-.116:-.28,deer?-.127:badger?-.19:-.32];
        line(coat,[0,0,0],tip,.047);
        p(bead,charcoal,...tip,.046,.052,.055);
      }
    });
    for(const s of sides)for(const k of sides){
      const color=badger||polecat?charcoal:coat,z=k*len*.61;
      paws.push(piece(body,s*w*.656,0,z,(p,line)=>{
        const knee=[0,-tall*.52,k>0?-.046:.056],joint=[0,-tall*.74,k>0?.01:-.043];
        const r=deer?.031:cat?.046:.053;
        p(ball,color,0,-.059,0,w*.426,thick*.92,.114);
        line(color,[0,-.08,0],knee,r*1.21);
        line(color,knee,joint,r);
        line(deer?ivory:color,joint,[0,-tall+.032,0],r*.87);
        p(bead,deer?charcoal:color,0,-tall+.038,.024,r*1.24,.039,r*1.78);
        if(badger)for(let i=-1;i<=1;i++)line(ivory,[i*.027,-tall+.026,.076],[i*.028,-tall+.006,.129],.012,spike);
      }));
    }
  }
  dispose();
  function pose(time,state,u,reduced){
    const attacking=state==="attack", wind=state==="wind"?u:0;
    const brace=wind+(attacking?1:state==="recover"?1-smooth(u*3):0);
    const motion=reduced?.18:1, breath=motion*sin(time*3.8);
    const walk=state==="chase"||state==="flee"?motion*sin(time*16):0;
    const hit=state==="hit"?sin(PI*u):0;
    paint.emissive.setHex(hit?0xf36841:0xffac68);
    paint.emissiveIntensity=.35*hit+.11*wind;
    body.rotation.set(-.16*hit*motion,0,.047*walk);
    head.rotation.y=state==="idle"?.29*sin(time*1.8)*motion:0;
    head.rotation.x=.035*breath-.2*wind;
    if(bird){
      const dive=attacking?smooth(u/.33)*(1-smooth((u-.71)/.29)):0;
      body.position.y=.66+.06*breath-.09*wind-.4*dive;
      body.rotation.y=1.41*dive;
      body.rotation.z=-.38*dive;
      head.rotation.x+=.94*dive;
      for(let i=0;i<2;i++)wings[i].rotation.z=sides[i]*(.33+motion*.71*sin(18*time)-.47*dive);
      return;
    }
    if(lizard){
      body.position.y=.141+.006*breath;
      body.rotation.y=attacking&&!reduced?PI*(1+2*u):PI*brace;
      tail.rotation.y=.25*walk+.14*breath;
      for(let i=0;i<2;i++)paws[i].position.z=sides[i]*walk*.066;
      return;
    }
    const jump=cat&&attacking?sin(PI*clamp(u/.55)):0;
    const kick=deer&&attacking?bell(u,.19,.19):0;
    const spring=deer&&attacking?sin(PI*clamp((u-.32)/.68)):0;
    const dig=badger&&attacking?bell(u,.11,.11):0;
    const rake=cat&&attacking?bell(u,.56,.24):0;
    body.position.y=(deer?.647:cat?.414:badger?.254:.202)+.008*breath+.022*abs(walk)
      -.048*wind+1.24*jump+.19*kick+.36*spring;
    if(polecat||deer)body.rotation.y=PI*brace;
    body.rotation.x+=.54*kick+.21*dig-.21*jump;
    tail.rotation.set(polecat?.39*brace:.18*wind,.19*breath+.27*walk,0);
    head.rotation.x+=.28*dig+.24*kick;
    for(const [j,paw] of paws.entries()){
      const fore=j%2===1,s=j<2?-1:1;
      const step=walk*s*(fore?1:-1);
      paw.rotation.x=.48*step+(fore?-.74*jump-.94*rake-.92*dig:1.26*kick+.55*jump)
        +(fore?-.66:.6)*spring;
      paw.rotation.z=fore?s*.81*rake:0;
      paw.position.y=.035*max(0,step);
    }
  }
  return {root,pose};
}
