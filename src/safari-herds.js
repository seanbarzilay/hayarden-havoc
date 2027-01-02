import {Ar as Standard, Le as Geometry, se as Attribute, lr as Instances,
  Be as Transform, Zt as Color, P as Vector, Ci as DataTexture, Je as SRGB,
  Oe as LinearFilter, ni as MipFilter} from "./three.js";

const {sin,cos,PI,atan2,hypot,abs,min,max,floor}=Math;
const sides=[-1,1],tau=PI*2;
const clamp=t=>min(1,max(0,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t));
function hash(x){
  const h=sin(x*12.9898+17.71)*43758.5453;
  return h-floor(h);
}

// Metres, facing +Z. Barrel rings run from dock to breast [z, centre, width,
// depth]. Neck starts at the withers [z, height, reach, girth, resting pitch].
// Legs [hip height, hind z, fore z, track half-width, cannon radius].
const species={
  giraffe:{
    coat:0xdcb17b,hair:0x432f25,nose:0x715345,
    barrel:[[-1.02,2.06,.07,.13],[-.93,2.06,.3,.34],[-.7,2.06,.43,.45],
      [-.4,2.08,.46,.48],[0,2.14,.48,.57],[.4,2.24,.47,.65],[.69,2.31,.4,.63],
      [.88,2.29,.29,.49],[.99,2.25,.08,.23]],
    neck:[.65,2.54,2.35,.297,-1.21],legs:[2.09,-.69,.65,.28,.06],
    head:[.62,.165,.185,.21],ear:.24,tail:1.04
  },
  zebra:{
    coat:0xeeeadd,hair:0x211f21,nose:0x383638,
    barrel:[[-.89,1.14,.06,.1],[-.83,1.14,.25,.27],[-.63,1.14,.36,.37],
      [-.37,1.12,.35,.34],[-.09,1.065,.38,.385],[.24,1.07,.365,.4],
      [.51,1.11,.32,.405],[.7,1.1,.25,.325],[.8,1.1,.06,.14]],
    neck:[.5,1.24,.84,.237,-.87],legs:[1.13,-.56,.515,.218,.044],
    head:[.505,.123,.165,.64],ear:.195,tail:.91
  },
  rhino:{
    coat:0x8f8982,hair:0x48403b,nose:0x605651,
    barrel:[[-1.36,1.03,.13,.24],[-1.24,1.04,.42,.48],[-.97,1.07,.575,.62],
      [-.63,1.03,.63,.595],[-.19,1,.69,.64],[.23,1.05,.7,.695],
      [.56,1.13,.65,.76],[.81,1.13,.58,.71],[1,1.05,.45,.56],[1.13,1,.25,.32]],
    neck:[.79,1.21,.64,.485,.32],legs:[1.04,-.84,.76,.39,.125],
    head:[.845,.29,.307,.52],ear:.24,tail:.67
  },
  gazelle:{
    coat:0xc28b51,hair:0x382721,nose:0x2f2522,
    barrel:[[-.51,.705,.032,.065],[-.46,.71,.135,.165],[-.32,.71,.188,.204],
      [-.15,.69,.173,.18],[.08,.675,.19,.211],[.275,.69,.172,.224],
      [.39,.69,.133,.175],[.456,.69,.039,.091]],
    neck:[.316,.747,.53,.128,-1.08],legs:[.693,-.319,.298,.113,.021],
    head:[.298,.079,.091,.37],ear:.15,tail:.225
  },
  wildebeest:{
    coat:0x756c61,hair:0x272223,nose:0x3c3432,
    barrel:[[-.99,1.025,.04,.1],[-.9,1.02,.245,.27],[-.693,1.02,.318,.359],
      [-.4,1.01,.33,.32],[-.03,1.018,.385,.403],[.3,1.058,.41,.49],
      [.54,1.135,.393,.55],[.745,1.14,.323,.461],[.915,1.11,.144,.265]],
    neck:[.63,1.264,.66,.322,-.188],legs:[1.05,-.661,.563,.23,.048],
    head:[.555,.152,.199,.859],ear:.197,tail:1.02
  },
  ostrich:{
    coat:0x26232b,hair:0xfff5d9,nose:0xe5a070,
    barrel:[[-.56,1.21,.05,.067],[-.45,1.19,.22,.202],[-.27,1.156,.309,.313],
      [-.067,1.118,.354,.372],[.14,1.119,.329,.363],[.304,1.15,.277,.309],
      [.433,1.178,.164,.2],[.485,1.203,.063,.098]],
    neck:[.321,1.276,1.091,.072,-1.33],legs:[.998,-.045,0,.143,.037],
    head:[.198,.077,.084,.09],tail:.34
  },
  oryx:{
    coat:0xb7a18a,hair:0x281f20,nose:0x302828,
    barrel:[[-.813,1.026,.07,.095],[-.752,1.03,.21,.245],[-.548,1.025,.286,.319],
      [-.285,.98,.284,.299],[-.013,.969,.321,.342],[.3,.99,.313,.37],
      [.52,1.031,.282,.37],[.697,1.021,.21,.31],[.767,1.015,.071,.15]],
    neck:[.525,1.13,.686,.207,-.714],legs:[1.01,-.538,.487,.183,.037],
    head:[.438,.115,.138,.423],ear:.193,tail:.848
  },
  buffalo:{
    coat:0x50463f,hair:0x211c1b,nose:0x292424,
    barrel:[[-1.16,1.14,.119,.18],[-1.062,1.14,.341,.409],[-.81,1.133,.458,.521],
      [-.52,1.089,.48,.492],[-.19,1.049,.531,.526],[.16,1.06,.565,.595],
      [.48,1.126,.539,.654],[.74,1.159,.503,.629],[.956,1.088,.39,.489],[1.086,1.06,.157,.263]],
    neck:[.771,1.224,.711,.424,.084],legs:[1.12,-.765,.704,.315,.075],
    head:[.617,.232,.247,.676],ear:.285,tail:.927
  },
  eland:{
    coat:0xb58a61,hair:0x492d21,nose:0x433326,
    barrel:[[-1.093,1.285,.071,.118],[-.99,1.289,.312,.361],[-.754,1.28,.406,.479],
      [-.386,1.22,.404,.422],[-.13,1.18,.459,.477],[.215,1.207,.472,.566],
      [.49,1.296,.428,.643],[.655,1.357,.372,.628],[.852,1.306,.301,.482],[.961,1.26,.122,.277]],
    neck:[.674,1.414,.849,.296,-.504],legs:[1.263,-.724,.641,.258,.054],
    head:[.523,.148,.169,.482],ear:.263,tail:.865
  }
};

// Four strips on one hide. u runs from rump to chest (base to tip on
// appendages), v from the dorsal seam around either flank to the belly.
const strips=[[0,184],[184,144],[328,88],[416,64]];
// Cache the irregular centres once, rather than hashing nine neighbours
// for every texel. The light channels widen where three patches meet.
function patches(x,y,spots){
  let near=10,next=10,tone;
  for(let i=floor(x)-1;i<=floor(x)+1;i++)for(let j=floor(y)-1;j<=floor(y)+1;j++){
    const spot=spots[(i+37*j)&255],dx=x-i-spot.x,dy=y-j-spot.y;
    const d=dx*dx+dy*dy;
    if(d<near){next=near;near=d;tone=spot.tone;}
    else next=min(next,d);
  }
  const edge=Math.sqrt(next)-Math.sqrt(near)-.073-.066*near;
  if(edge<0)return 0xf2d6a1;
  if(edge<.045)return 0xbb8451;
  return tone<.3?0x73391f:tone<.73?0x8e4827:0xa65a2c;
}
function pigment(kind,part,u,v,spots){
  const {coat,hair}=species[kind],body=part===0,neck=part===1,face=part===2,leg=part===3;
  if(kind==="giraffe"){
    if(face){
      if(u>.77)return 0xb48c69;
      if(v>.56+.12*cos(9*u)||abs(v-.41+.09*cos(8*u))<.108&&u>.3&&u<.58)return 0xf0d5a5;
      if(u>.55+.045*sin(v*17))return coat;
    }
    if(leg&&u>.615+.066*sin(9*v)+.028*cos(33*v)||body&&v>.796+.044*sin(16*u))return 0xeed3a4;
    return patches(u*(face?6.4:leg?12:neck?10:7.6)+.063*sin(24*v)+.022*cos(71*v+u*26),
      v*(body?5.6:neck?3.1:2.21)+.07*cos(30*u)+.026*sin(65*u+v*31),spots);
  }
  if(kind==="zebra"){
    if(body&&v>.763+.047*cos(u*30)||leg&&u>.89)return coat;
    if(body&&v<.036||face&&u>.78+.035*sin(9*v))return hair;
    // The bands fan out over the haunch into horizontal bars, then
    // narrow again on the shins. Fine facial stripes radiate from the eye.
    const stripe=body?9.8*Math.sqrt(u*u+.32*v*v)-.87*v*u+.37*sin(7*u+3*v)*v:
      neck?6.7*u-1.22*v+.39*sin(5*v+u*2):
      face?6.6*v+2.8*u+1.53*sin(4.4*u-2.9*v):
      8.7*u+.37*sin(5*v)+.23*sin(12*u);
    const wave=.092*sin(14*u+v*8)+.061*cos(29*u-13*v)+.023*sin(56*u+v*34);
    const band=cos(tau*(stripe+wave))+.29*sin(19*u+v*4);
    if(band>0)return hair;
    if(body&&u<.48&&band<-.82)return 0xb1a08c;
    return band>-.14?0x807673:coat;
  }
  if(kind==="gazelle"){
    if(face)return v<.34?0xbd753a:v<.49?0xfff3dc:v<.6?hair:0xffeed3;
    if(body){
      if(u<.14+.06*sin(v*6))return 0xfff4dd;
      const band=v+.06*cos(5*u);
      if(band>.63)return 0xfff5df;
      if(band>.51&&u>.15&&u<.86)return hair;
      if(band>.43&&u>.18&&u<.82)return 0xa36735;
    }
    return v>.72?0xfce7c7:coat;
  }
  if(kind==="wildebeest"){
    if(face||leg&&u>.37)return 0x433b39;
    const ridge=u+.025*sin(7*v)+.006*sin(23*v+u*7);
    if((body&&u>.38||neck)&&v<.55+.116*cos(42*u)&&sin(ridge*(body?79:36))>.47)return 0x504a44;
    return v>.71?0x615246:coat;
  }
  if(kind==="ostrich"){
    if(neck)return u<.12+.018*sin(v*37)?coat:u<.17?hair:0xd4a28d;
    if(leg)return u<.24?coat:u<.5?0x926957:0xc48971;
    return sin(58*u+4*sin(8*v))>.55?0x2e2b34:coat;
  }
  if(kind==="oryx"){
    if(face)return u>.762||v<.116||abs(v-.266-.408*u)<.079?hair:0xfff9e8;
    if(leg)return u<.35||u<.68&&v<.42?hair:0xfff4db;
    if(neck)return v<.085||v>.83?hair:coat;
    const edge=v+.045*cos(5.5*u);
    if(edge>.719)return 0xfff7e2;
    return edge>.612||v<.051||abs(u-.845+.072*v)<.05*smooth((v-.26)*5)?hair:coat;
  }
  if(kind==="buffalo"){
    if(face)return u>.65||v>.63?hair:v<.16?0x685749:coat;
    if(leg)return u>.435?0x2e2725:coat;
    if(neck&&sin(37*u+2*sin(7*v))>.59)return 0x453a31;
    return v<.21+.041*sin(9*u)?0x5a5046:coat;
  }
  if(kind==="eland"){
    if(leg)return u<.54?coat:u<.71?0x70482f:0xecd1a4;
    if(face)return abs(u-.53+.339*v)<.052&&v<.45?0xfff2d5:v<.14?hair:coat;
    if(neck)return v>.6?0xaf794e:coat;
    const stripe=u+.064*sin(5*v+u*3);
    if(stripe>.16&&stripe<.87&&v<.54+.046*sin(u*26)&&abs(sin(stripe*PI*8))<.167)return 0xffedc9;
    return v>.722?0xf0d6ad:coat;
  }
  const fold=body?min(abs(u-.276+.065*sin(5*v)),abs(u-.736-.09*cos(4*v)),abs(u-.837-.07*cos(4*v))):
    neck?abs(sin(19*u+2*v+sin(8*v)))*.052:abs(sin(22*u+sin(6*v)))*.1;
  return fold<.008&&v>.29?0x675e57:fold<.016&&v>.265?0xa09386:coat;
}
function hide(kind,compact){
  // Only the dense, high-contrast markings need the largest atlas.
  // All widths keep the four strip boundaries on whole texels.
  const width=kind==="giraffe"||kind==="zebra"?256:kind==="rhino"||kind==="eland"?192:128;
  const w=compact?width/2:width,h=2*w,data=new Uint8Array(w*h*4).fill(255);
  const spots=kind==="giraffe"&&Array.from({length:256},(_,i)=>({
    x:.21+.58*hash(i),y:.21+.58*hash(i+71),tone:hash(i+29)
  }));
  let seed=811;
  for(const [part,[start,size]] of strips.entries()){
    for(let y=0;y<size*h/512;y++)for(let x=0;x<w;x++){
      const u=x/(w-1),v=clamp((512*y/h-4)/(size-8));
      const i=4*((start*h/512+y)*w+x);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const grain=seed/4294967296-.5;
      const c=pigment(kind,part,u+.004*grain,v+.006*grain,spots);
      let shade=1.02-.18*v*v+grain*.095;
      if(kind==="rhino"){
        const crease=sin(145*u+4*sin(11*v)+1.9*sin(31*v+17*u));
        shade+=grain*.091+.035*crease+.026*sin(61*v+3*cos(16*u));
      }else if(kind!=="zebra")shade+=.022*sin(14*u+3*cos(7*v));
      data[i]=min(255,(c>>16)*shade);
      data[i+1]=min(255,((c>>8)&255)*shade);
      data[i+2]=min(255,(c&255)*shade);
    }
  }
  const map=new DataTexture(data,w,h);
  map.colorSpace=SRGB;map.generateMipmaps=true;
  map.magFilter=LinearFilter;map.minFilter=MipFilter;map.needsUpdate=true;
  return new Standard({vertexColors:true,map,roughness:.9});
}

const white=0xffffff,black=0x191516,bone=0xcbb598;
// Merge the lofts, curved horns and soft tissue attached to a joint.
// Closed rings share vertices across the spine to keep the normals smooth.
function sculpt(compact,distant=false){
  const pos=[],rgb=[],uv=[],indices=[],tint=new Color();
  const axis=new Vector(),up=new Vector(),across=new Vector();
  function sweep(color,rows,n=10,strip=-1,from=0,to=1){
    if(distant){
      n=n>=16?6:4;
      if(rows.length>5)rows=rows.filter((_,i)=>i%2===0||i===rows.length-1);
    }else if(compact)n=max(6,n-4);
    // Round the long silhouette between measured sections without
    // changing the contact points, end caps or distant mesh.
    if(!distant&&!compact&&(strip===0||strip===1)){
      const sections=[];
      for(let i=0;i<rows.length-1;i++){
        const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(rows.length-1,i+2)];
        sections.push(b,b.map((v,j)=>(9*(v+c[j])-a[j]-d[j])/16));
      }
      sections.push(rows.at(-1));
      rows=sections;
    }
    const base=pos.length/3;
    for(let i=0;i<rows.length;i++){
      const [x,y,z,w,h=w,c=color]=rows[i];
      tint.setHex(c);
      const prev=rows[max(0,i-1)],next=rows[min(i+1,rows.length-1)];
      axis.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize();
      if(strip==="sole")axis.set(0,-1,0);
      else if(strip>=0)axis.set(0,0,1);
      if(i===0)across.set(abs(axis.x)>.9?0:1,abs(axis.x)>.9?1:0,0);
      up.crossVectors(axis,across).normalize();
      across.crossVectors(up,axis);
      const u=from+(to-from)*(z-rows[0][2])/(rows.at(-1)[2]-rows[0][2]||1);
      for(let j=0;j<n;j++){
        const a=tau*j/n,side=sin(a),top=cos(a);
        // A ridge over the blades, a tuck behind the ribs and fuller
        // haunches. Shade the undercuts where the limbs join the barrel.
        const tuck=strip===0?max(0,1-abs(u-.327)*7):0;
        const muscle=strip===0?max(0,1-min(abs(u-.187),abs(u-.785))*7):0;
        const b=w*side*(1+(.059*muscle-.044*tuck)*side*side);
        const d=h*top*(1+(.042*muscle-.083*tuck)*(top<0?1:.32));
        pos.push(x+across.x*b+up.x*d,y+across.y*b+up.y*d,z+across.z*b+up.z*d);
        const ao=strip===0?1-.31*max(0,-top)*(.6+muscle)-.13*tuck*side*side:
          strip===1?1-.22*(1-smooth(4*u))-.14*max(0,-top):
          strip===2?1-.25*max(0,-top)-.17*(1-smooth(u*4)):
          strip===3?.78+.22*smooth(u*4)-.19*smooth((u-.82)*6):1;
        rgb.push(tint.r*ao,tint.g*ao,tint.b*ao);
        if(strip<0||strip==="sole")uv.push(.5,.972);
        else{
          const [start,size]=strips[strip];
          uv.push(u,(start+4+(size-8)*(1-abs(1-2*j/n)))/512);
        }
        const p=base+i*n+j,q=base+i*n+(j+1)%n;
        if(i)indices.push(p-n,p,q-n,q-n,p,q);
        if(j>0&&j<n-1){
          if(!i)indices.push(base,p,q);
          if(i===rows.length-1)indices.push(base+i*n,q,p);
        }
      }
    }
  }
  function oval(c,x,y,z,w,h,d,n=8){
    const rows=[],steps=n>=12?6:compact||distant||n<=6?3:4;
    for(let i=0;i<=steps;i++){
      const a=3.04*(i/steps-.5);
      rows.push([x,y,z+d*sin(a),w*cos(a),h*cos(a)]);
    }
    sweep(c,rows,n);
  }
  function geometry(){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(pos,3));
    g.setAttribute("color",new Attribute(rgb,3));
    g.setAttribute("uv",new Attribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();
    return g;
  }
  return {sweep,oval,geometry};
}

function horns(g,kind,s,distant){
  if(kind==="buffalo"){
    // Heavy paired bosses meet over the brow, drop below the ears and curl up.
    g.sweep(0x8a7964,[[0,.222,.033,.123,.092],[s*.115,.24,.026,.135,.119],
      [s*.216,.208,.013,.122,.107],[s*.347,.11,-.014,.09,.085],
      [s*.474,.037,-.022,.067],[s*.551,.056,.013,.054],
      [s*.59,.131,.069,.042,.042,0x5b4e42],[s*.586,.248,.11,.026,.026,0x3a3330],
      [s*.531,.373,.139,.003,.003,black]],12);
    return;
  }
  const spiral=kind==="eland",horn=[],ridge=[],steps=distant?4:24;
  for(let i=0;i<=steps;i++){
    const t=i/steps,r=(spiral?.061:.036)*(1-.958*t**1.42);
    const x=s*(spiral?.069+.101*t:.048+.149*t),y=spiral?.115+.619*t:.097+.938*t;
    const z=spiral?.018-.475*t:.023-.644*t-.055*sin(PI*t);
    const band=!spiral&&i%2&&t<.73&&!distant;
    horn.push([x,y,z,band?r*.84:r,r,band?0x645446:0x322c28]);
    if(spiral&&!distant&&t<.82){
      const a=t*tau*2.6;
      ridge.push([x+s*r*cos(a),y+.61*r*sin(a),z+.79*r*sin(a),r*.32]);
    }
  }
  g.sweep(black,horn,10);
  if(ridge.length)g.sweep(0x90775d,ridge,6);
}

function face(g,kind,p,distant=false){
  const [l,w,h]=p.head,rhino=kind==="rhino",gnu=kind==="wildebeest";
  const equine=kind==="zebra",giraffe=kind==="giraffe";
  const broad=rhino?1.04:kind==="buffalo"?.926:gnu?.84:equine?.8:giraffe?.76:.69;
  const rows=[[-.285,.07,.16,.21],[-.195,.02,.78,.81],[0,0,.98,1],
    [.18,-.04,1,1.06],[.36,-.088,.877,.89],[.55,-.105,broad*.87,.643],
    [.755,-.167,broad,.599],[.93,-.199,broad*.89,.533]];
  g.sweep(white,rows.map(([z,y,a,b])=>[0,y*h,z*l,a*w,b*h]),16,2);
  const lip=rhino?1.14:broad;
  if(distant){
    g.sweep(p.nose,[[0,-.23*h,.78*l,lip*w,h*.58],[0,-.23*h,1.062*l,lip*w*.87,h*.45]]);
  }else{
    // Full upper lip, recessed mouth and chin. The jaw sits behind
    // the nostrils so the profile stays distinct even on a grazing animal.
    g.sweep(p.nose,[[0,-.17*h,.772*l,.88*lip*w,.457*h],
      [0,-.124*h,.906*l,lip*w,.481*h],[0,-.147*h,1.007*l,.97*lip*w,.384*h],
      [0,-.197*h,1.056*l,.76*lip*w,.293*h],[0,-.234*h,1.071*l,.37*lip*w,.153*h]],12);
    g.oval(black,0,-.454*h,.929*l,lip*w*.907,.106*h,.127*l);
    g.sweep(giraffe?0xc39970:p.nose,[[0,-.545*h,.717*l,.72*lip*w,.214*h],
      [0,-.589*h,.894*l,.868*lip*w,.257*h],[0,-.567*h,1.023*l,.739*lip*w,.176*h],
      [0,-.498*h,1.051*l,.476*lip*w,.08*h]],10);
  }
  for(const s of sides){
    const x=w*s;
    if(kind==="buffalo"||kind==="eland"||kind==="oryx")horns(g,kind,s,distant);
    if(distant){
      const tip=kind==="buffalo"?-.044:h*.63+.72*p.ear;
      g.sweep(p.coat,[[x*.7,h*.64,0,.28*p.ear],[x+s*p.ear*.61,tip,0,.03*p.ear]]);
      if(kind==="gazelle"||gnu||kind==="giraffe"){
        const wide=gnu?.417:kind==="giraffe"?.096:.09;
        g.sweep(p.hair,[[x*.48,h*.53,0,w*.29],[s*wide,.197,-.05,w*.21],[s*wide,.37,-.07,.009]]);
      }
      continue;
    }
    g.oval(black,x*lip*.78,-.063*h,1.014*l,lip*w*.178,h*(equine?.206:.15),l*.037);
    const eye=rhino?.118:giraffe?.19:.162;
    g.oval(p.hair,x*.928,h*.208,l*.216,w*eye,h*eye*1.128,l*eye*.506,10);
    g.oval(0x1a1413,x*.987,h*.192,l*.221,w*eye*.72,h*eye*.808,l*eye*.379);
    g.oval(0xfff2da,x*(.992+eye*.66),h*(.202+.27*eye),l*.231,w*.023,h*.027,l*.009,6);
    g.sweep(equine?0x3d3734:p.coat,[[x*.795,h*.299,l*.104,w*.034],
      [x*.936,h*.36,l*.195,w*.096],[x*.909,h*.317,l*.266,w*.064],
      [x*.812,h*.192,l*.339,w*.024]],8);
    if(kind==="giraffe"){
      g.sweep(p.coat,[[x*.42,h*.5,-.025,.063],[x*.48,.219,-.042,.048],
        [x*.615,.313,-.073,.031,.031,0x885732],[x*.615,.342,-.079,.043,.043,p.hair],
        [x*.615,.377,-.085,.026,.026,p.hair]]);
    }
    if(kind==="gazelle"){
      // Ridged, lyre-shaped horns curve back towards the poll at the tips.
      const horn=[];
      for(let i=0;i<=18;i++){
        const t=i/18,r=.023*(1-.94*t**1.7)*(i%2?.82:1);
        horn.push([s*(.042+.052*sin(2.66*t)),.052+.34*t,.036-.11*sin(t*2.6),r,r,i%2?black:0x584838]);
      }
      g.sweep(black,horn,8);
    }
    if(gnu){
      g.sweep(0x57483e,[[.034*s,.148,.03,.077],[.132*s,.179,.015,.089],
        [.236*s,.163,.013,.066],[.343*s,.144,.016,.045],[.406*s,.2,.016,.034],
        [.418*s,.282,.008,.021],[.391*s,.376,-.02,.002,.002,black]],12);
    }
  }
  if(rhino){
    for(const [z,y,r,rise] of [[.333,.199,.127,.25],[.677,.105,.156,.55]]){
      g.sweep(bone,[[0,y-.083,z,r,r,0x55483f],[0,y,z,r,r,0x907c69],
        [0,y+rise*.34,z+.017,r*.65],[0,y+rise*.7,z-.006,r*.3],
        [0,y+rise,z-.067,.007,.007,0x635242]],14);
    }
    if(!distant)g.oval(p.coat,0,.094,.471,.248,.117,.202);
  }
  if(gnu&&!distant){
    for(let i=-4;i<=4;i++){
      const x=i*.022;
      g.sweep(p.hair,[[x,-.14,.069,.044],[x,-.23,.018,.037],
        [x*1.34,-.333-.083*hash(i),-.088,.002]],6);
      g.sweep(black,[[x,.116,.122,.033],[x,.206,.166,.029],[x*1.31,.222,.256+.057*hash(i),.002]],6);
    }
  }
}

function mane(g,kind,p,distant=false){
  const [,,l,w]=p.neck,giraffe=kind==="giraffe",rhino=kind==="rhino";
  const narrow=giraffe?.445:rhino?.807:.57;
  const arch=giraffe?.32:kind==="zebra"?.42:rhino?-.34:.18;
  const curve=t=>w*arch*sin(t*PI);
  const profile=[[-.18,.27,.26],[-.11,.83,.92],[-.019,1,1.17],[.154,.94,1.19],[.392,.798,1.034],
    [.673,.641,.837],[.88,narrow,.671],[1.049,narrow*.78,.516]];
  g.sweep(white,profile.map(([t,a,b])=>[0,curve(t),l*t,w*a,w*b]),16,1);
  if(kind==="eland"){
    // Loose fold of skin from the chest to the throat.
    g.sweep(0xa66d44,[[0,-.216,-.072,.091,.13],[0,-.377,.118,.083,.214],
      [0,-.412,.268,.057,.219],[0,-.315,.468,.052,.153],
      [0,-.194,.661,.046,.118],[0,-.109,.803,.027,.068]]);
  }
  if(rhino||kind==="gazelle"||kind==="buffalo"||distant)return;
  // A continuous crest, striped in register with the neck. A staggered
  // fringe breaks the outline without a separate mesh for each lock.
  const gnu=kind==="wildebeest",zebra=kind==="zebra";
  const length=giraffe?.087:gnu?.127:zebra?.11:.06;
  const crest=[],steps=zebra?28:20;
  for(let i=0;i<=steps;i++){
    const t=i/steps,z=t*l,y=w*(1.216-.659*t)+curve(t);
    const c=zebra&&cos(tau*6.7*(t+.18)/1.229)<-.38?0xd6c9ad:p.hair;
    const height=length*(.85+.21*hash(i))*min(1,t*6+.24,(1-t)*8+.19);
    crest.push([0,y+.16*height,z,.046,.872*height,c]);
    if(gnu||giraffe||zebra&&i%3===0){
      g.sweep(c,[[0,y,z,.029,l*.034],[0,y+height*.77,z-.026,.019,l*.032],
        [0,y+height*(1+.26*hash(i+24)),z-.042,.003]],5);
    }
    if(gnu)g.sweep(c,[[0,2*curve(t)-y+.065,z,.052],[0,2*curve(t)-y,z,.041],
      [0,2*curve(t)-y-height*1.4,z-.078,.003]],6);
  }
  g.sweep(p.hair,crest,8);
}

function limbs(upper,lower,foot,kind,p){
  const [height,,,,r]=p.legs,rhino=kind==="rhino";
  const length=(height-r*1.93)*.51;
  const bulk=rhino?1.8:kind==="giraffe"?2.59:3;
  upper.sweep(white,[[-.234,.34,0],[-.08,.89,0],[.135,1,.14],[.33,.956,.39],[.53,rhino?.889:.742,.61],
    [.756,rhino?.788:.487,.24],[.94,1.26/bulk,0],[1.042,1.044/bulk,0]]
    .map(([t,k,b])=>[0,r*b*(rhino?.21:1),t*length,k*r*bulk,k*r*bulk*1.286]),12,3,0,.52);
  lower.sweep(white,[[-.069,1.033],[.015,1.315],[.168,1.05],[.54,.802],[.823,.93],[.946,1.23],[1.04,.98]]
    .map(([t,k])=>[0,0,t*length,r*(rhino?1.05+.272*k:k),r*(rhino?1.14+.29*k:k*1.14)]),10,3,.48,1);
  if(rhino){
    foot.sweep(0x7f766c,[[0,.52*r,0,1.14*r,1.23*r],[0,-.43*r,.09*r,1.36*r,1.47*r],
      [0,-1.31*r,.26*r,1.53*r,1.69*r],[0,-1.93*r,.33*r,1.49*r,1.62*r,0x645951]],12,"sole");
    for(const i of [-1,0,1])foot.oval(0xb1a493,i*.81*r,-1.502*r,(1.894-.295*abs(i))*r,.45*r,.408*r,.318*r,6);
    return;
  }
  const hoof=kind==="zebra"?0x393334:0x51443c;
  foot.oval(kind==="buffalo"||kind==="wildebeest"||kind==="zebra"?p.hair:0x90745b,0,-r*.34,r*.26,r*1.12,r*1.17,r*1.32);
  const toes=kind==="zebra"?1:2;
  for(let i=0;i<toes;i++){
    const x=(i-(toes-1)/2)*r*2.52/toes,b=r*1.29/toes;
    foot.sweep(hoof,[[x,-.69*r,r*.419,b*.815,r*1.04],[x,-1.31*r,r*.64,b,1.52*r],
      [x,-1.93*r,r*.811,b*1.08,r*1.6,0x302925]],8,"sole");
  }
}

function ostrich({neck,head,wing,tail,upper,lower,foot},p,distant){
  const skin=0xd3a18a,down=0xe4c9a6;
  neck.sweep(white,[[0,0,-.09,.14],[0,0,.042,.153],[0,-.044,.172,.102],
    [0,-.042,.345,.069],[0,0,.524,.061],[0,.047,.749,.055],
    [0,.042,.918,.052],[0,0,p.neck[2],.057]],14,1);
  head.oval(down,0,0,.014,.078,.084,.106,14);
  head.sweep(p.nose,[[0,-.016,.066,.062,.031],[0,-.023,.121,.057,.025],
    [0,-.029,.186,.034,.014],[0,-.034,.209,.008,.006]],10);
  if(distant)return;
  head.oval(black,0,-.036,.133,.055,.005,.061);
  head.oval(0xc47c57,0,-.046,.126,.051,.012,.061);
  for(const s of sides){
    head.oval(0x774b32,s*.065,.014,.052,.024,.037,.034);
    head.oval(black,s*.072,.015,.054,.022,.029,.028);
    head.oval(white,s*.092,.025,.061,.004,.007,.006);
    head.oval(0x773e34,s*.032,-.005,.123,.009,.004,.012);
    head.sweep(0x594337,[[s*.073,.036,.024,.004],[s*.085,.046,.051,.01],[s*.068,.036,.084,.004]]);
  }
  // Layer white flight feathers below the dark coverts on each folded wing.
  wing.oval(p.coat,0,-.057,-.263,.129,.228,.371,12);
  for(let i=0;i<9;i++){
    const t=i/8,y=.113-.332*t,z=-.757+.23*t*t+.049*hash(i);
    wing.sweep(i%2?0xdbcdb7:p.hair,[[0,.016,-.173,.03],[0,y*.63,-.402,.116,.071],
      [0,y-.044,z+.105,.124,.062],[0,y-.081-.045*hash(i+13),z,.051,.017]],8);
    wing.sweep(i%2?0x373440:p.coat,[[0,.012,0,.029],[0,y*.65,-.258,.148,.078],
      [0,y*.96,z+.235,.139,.067],[0,y-.011,z+.14,.094,.021]],8);
  }
  for(let i=-4;i<=4;i++){
    const x=i*.047,h=.152-.013*abs(i)+.066*hash(i+9);
    tail.sweep(i%3?p.hair:0x403942,[[0,0,.165,.079],[x*.63,.086,0,.092],
      [x,h,-.163,.069],[x*1.15,h-.057,-.303+.085*hash(i),.026]],8);
  }
  const [hip,,,,r]=p.legs,len=(hip-1.93*r)*.51;
  upper.sweep(white,[[0,0,-.099,.101],[0,0,.038,.121],[0,0,.154,.087],
    [0,0,.348,.049],[0,0,len,.057]],12,3,0,.52);
  lower.sweep(white,[[0,0,-.029,.051],[0,0,.069,.044],[0,0,len*.82,.032],
    [0,0,len,.039]],10,3,.48,1);
  foot.oval(skin,0,-.021,.02,.044,.044,.069);
  for(const s of sides){
    const z=s<0?.231:.168,y=.026-1.93*r;
    foot.sweep(skin,[[0,y,0,.028,.026],[s*.031,y,.082,.03,.026],
      [s*.058,y,z-.036,.022,.02],[s*.061,y,z,.006,.009,black]]);
  }
}

function mammal({ear,tail,upper,lower,foot},kind,p){
  limbs(upper,lower,foot,kind,p);
  const e=p.ear;
  const broad=kind==="giraffe"||kind==="buffalo"?1.23:1;
  ear.sweep(p.coat,[[0,0,0,.134*e],[0,.28*e,0,.227*e*broad,.15*e],
    [0,.59*e,-.035*e,.28*e*broad,.139*e],[0,.833*e,-.095*e,.186*e*broad,.091*e],
    [0,e,-.177*e,.037*e,.039*e,p.hair]],10);
  ear.sweep(kind==="zebra"?0x514440:0x8c5e4b,[[0,.15*e,.119*e,.045*e],
    [0,.49*e,.098*e,.199*e*broad,.049*e],[0,.773*e,.006*e,.118*e,.027*e],
    [0,.89*e,-.059*e,.016*e]],8);
  const t=p.tail,k=kind==="wildebeest"||kind==="oryx"?.26:.62;
  tail.sweep(p.coat,[[0,0,0,t*.062],[0,-t*.117,-t*.107,t*.045],
    [0,-t*.24,-t*.146,t*.031],[0,-t*k,-t*.179,t*.024]]);
  for(let i=-2;i<=2;i++){
    const x=t*i*.014;
    tail.sweep(i%2?p.hair:0x372a23,[[0,-t*k+.023*t,-t*.18,t*.023],[x,-t*(k+.143),-t*.19,t*.038],
      [x*1.61,-t*(.939-.181*hash(i)),-t*.226,t*.023],
      [x*1.87,-t*(1.044-.137*hash(i)),-t*(.263+.057*hash(i+3)),t*.002]],6);
  }
}

function model(scene,kind,count,compact,farMaterial){
  const p=species[kind],bird=kind==="ostrich",distant=!!farMaterial;
  const material=farMaterial||hide(kind,compact);
  const names=distant?["body","neck","head","leg"]:
    ["body","neck","head",bird?"wing":"ear","tail","upper","lower","foot"];
  const shapes=Object.fromEntries(names.map(name=>[name,sculpt(compact,distant)]));
  const {body,neck,head,leg}=shapes;
  body.sweep(white,p.barrel.map(([z,y,w,h])=>[0,y,z,w,h]),20,0);
  if(bird)ostrich(shapes,p,distant);
  else{
    mane(neck,kind,p,distant);
    face(head,kind,p,distant);
    if(!distant)mammal(shapes,kind,p);
  }
  if(distant){
    // Keep the silhouette and markings. Bake the tail into the rump and
    // swing a single tapered leg from hip to sole in place of each IK chain.
    const [hip,,,,r]=p.legs,[z,y]=p.barrel[0];
    leg.sweep(white,[[0,0,0,r*2.6],[0,0,hip*.34,r*2.1],[0,0,hip*.53,r*1.25],
      [0,0,hip,r*1.15]],4,3);
    if(bird){
      body.sweep(p.hair,[[0,y+.15,z-.263,.166,.09],[0,y,z+.094,.22,.098]]);
      for(const s of sides)body.oval(p.hair,s*.301,1.096,-.364,.067,.093,.225);
    }else{
      body.sweep(p.hair,[[0,y,z+.045,.051],[0,y-p.tail*.6,z-p.tail*.16,.027],[0,y-p.tail,z-p.tail*.23,.043]]);
    }
  }
  const parts={};
  for(const [name,shape] of Object.entries(shapes)){
    const copies=name==="ear"||name==="wing"?2:["upper","lower","foot","leg"].includes(name)?(bird?2:4):1;
    const mesh=new Instances(shape.geometry(),material,count*copies);
    mesh.name="Safari "+kind+(distant?" far ":" ")+name;
    mesh.visible=mesh.frustumCulled=false;
    mesh.receiveShadow=mesh.castShadow=!distant;
    mesh.count=0;
    scene.add(mesh);
    parts[name]=mesh;
  }
  return parts;
}

const radius=1.42,biped=[false],quadruped=[false,true];
// A quarter circle per bout, with time to feed and look around in between.
// The smoothed distance doubles as the phase of the four-beat walk.
function travel(cycle){
  return floor(cycle)+smooth((cycle-floor(cycle))/.385);
}
export function createSafariHerds(scene,sites,compact,ground){
  const batches=[],herd=[];
  for(const kind of Object.keys(species)){
    const group=sites.filter(site=>site.kind===kind);
    if(!group.length)continue;
    const parts=model(scene,kind,group.length,compact);
    batches.push(...Object.values(parts));
    const groupModel={kind,count:group.length,parts,far:null,nearCoats:[],farCoats:[]};
    for(const {x,z,y=.086} of group){
      // Nearby animals share a broad heading so the centres of their
      // grazing circles keep roughly the spacing of the original sites.
      const seed=x*7.14+z*3.97;
      const heading=2.2*sin(x*.021)+2.4*cos(z*.018)+.45*hash(seed);
      // Stagger the switch and the horizon so a whole herd never pops at once.
      const near=(compact?49:76)+hash(seed+9)*12,far=(compact?173:253)+hash(seed+21)*44;
      const dusty=hash(seed+81),tone=(kind==="zebra"?.89:.74)+dusty*.23;
      herd.push({x,y,z,groupModel,near2:near*near,far2:far*far,
        coat:new Color(tone+.067,tone,tone*(.91+.134*hash(seed+67))),
        stance:hash(seed+17)*2-1,
        p:species[kind],heading,scale:.89+.17*hash(seed+7),
        offset:hash(seed+29),rate:1/(14+5*hash(seed+37)),phase:tau*hash(seed+51)});
    }
  }

  const root=new Transform(),neck=new Transform(),head=new Transform(),joint=new Transform();
  let coat;
  function place(mesh,parent,node,x,y,z,pitch,yaw=0,roll=0,order="YXZ"){
    node.position.set(x,y,z);
    node.rotation.set(pitch,yaw,roll,order);
    node.updateMatrix();
    node.matrixWorld.multiplyMatrices(parent.matrixWorld,node.matrix);
    if(coat){
      mesh.setColorAt(mesh.count,coat);
      mesh.instanceColor.needsUpdate=true;
    }
    mesh.setMatrixAt(mesh.count++,node.matrixWorld);
  }
  function pose(animal,parts,time,dog){
    const {x,y,z,p,scale,rate,offset,phase,heading,stance}=animal;
    const bird=p===species.ostrich,giraffe=p===species.giraffe,distant=!!parts.leg;
    // Parts are emitted in lockstep. Re-assign a tint only if culling or
    // a detail switch put a different animal in this batch slot.
    const colors=distant?animal.groupModel.farCoats:animal.groupModel.nearCoats;
    const slot=parts.body.count;
    coat=colors[slot]===animal.coat?null:animal.coat;
    if(coat)colors[slot]=coat;
    const cycle=time*rate+offset,u=cycle-floor(cycle),walk=clamp(u/.385);
    const turn=(travel(cycle)-travel(offset))*PI/2,a=heading+turn;
    const px=x+radius*(cos(heading)-cos(a)),pz=z+radius*(sin(a)-sin(heading));
    const dx=dog?dog.x-px:0,dz=dog?dog.z-pz:0;
    const alert=dog?smooth((10-hypot(dx,dz))/6):0;
    const bearing=alert?atan2(dx*cos(a)-dz*sin(a),dz*cos(a)+dx*sin(a)):0;
    const attention=alert*max(-1,min(1,bearing));
    const stride=smooth(7*walk)*smooth(7*(1-walk));
    const feed=(1-alert)*smooth((u-.416)/.095)*smooth((.913-u)/.1);
    const browse=giraffe?feed:0;
    const idle=time+phase,pace=turn*radius/(p.legs[0]*.69);
    const bob=.008*sin(idle*1.94)+.012*stride*sin(tau*pace*2);
    root.position.set(px,y,pz);root.scale.setScalar(scale);root.rotation.y=a;
    root.updateMatrixWorld();
    place(parts.body,root,joint,0,bob,0,0);
    if(!distant){
      const [dock,back,,depth]=p.barrel[0];
      place(parts.tail,root,joint,0,back+depth*.47+bob,dock+.01,.08+.067*sin(idle*2),0,
        .13*sin(idle*1.46)+.39*sin(idle*6)*max(0,cos(idle*.97))**8);
    }

    const [base,height,reach,,rest]=p.neck,[length,width,depthHead,pitch]=p.head;
    const facePitch=pitch+feed*(1.12-pitch)-.114*alert+.032*sin(2.6*idle)+.079*stance*(1-feed);
    const shoulder=height-.135*browse;
    const bite=Math.asin(clamp((shoulder-.96*length*sin(facePitch)-depthHead*.67-.039)/reach));
    const peck=bird?.17*feed*max(0,sin(idle*5.4)):0;
    const nod=rest+(bite-rest)*feed-.096*alert+.019*sin(idle*1.7)+feed*.009*cos(idle*5.4)-peck+
      (1-feed)*((p===species.zebra?.1:0)+.126*stance+.034*stride*sin(tau*pace*2-.93));
    const scan=(1-alert)*(.324*stance+.179*sin(idle*.67)+.102*sin(idle*.31));
    const look=.36*attention+scan*(.61-.32*feed);
    place(parts.neck,root,neck,0,shoulder+bob,base,nod,look);
    place(parts.head,neck,head,0,0,reach,facePitch-nod,.51*attention+scan*(1-.72*feed),
      .061*sin(idle*.85)*(1-feed),"XYZ");
    if(!distant)for(const s of sides){
      if(bird){
        const fluff=.052*sin(idle*2.3)+.23*alert+.14*stride*sin(tau*pace);
        place(parts.wing,root,joint,s*.269,1.237+bob,.184,.067+fluff,-s*(.075+fluff),s*.129);
        continue;
      }
      const flick=max(0,cos(idle*1.62+s*1.39))**28;
      const buffalo=p===species.buffalo;
      const cant=buffalo?1.92:giraffe?1.147:p===species.zebra?.416:.869;
      place(parts.ear,head,joint,s*width*.693,depthHead*(buffalo?.28:.738),length*.025,
        -.1-.33*flick+.105*sin(idle+s),s*(.44+.57*flick)-scan*.6,
        -s*(cant-.28*alert+.26*flick+.109*sin(idle*1.32+s*4)));
    }

    // Each planted foot follows the inverse circular path of the shoulder
    // or hip above it. Solve the knee and hock in the tilted leg plane.
    const [hip,hind,fore,track,r]=p.legs,ankle=1.93*r,bone=(hip-ankle)*.51;
    ground?.add(px,pz,a,(.55+track*2.1)*scale,(.69+fore-hind)*scale,distant?.25:.29);
    for(const s of sides)for(const front of bird?biped:quadruped){
      const step=pace+(s===1?.5:0)+(front?.25:0),f=step-floor(step),swing=clamp((f-.6)/.4);
      const arc=(.3-f+smooth(swing))*.69*hip*stride/radius;
      const x=s*track,z=front?fore:hind;
      // Brace the forelegs while browsing. The giraffe lowers the point
      // of the shoulder and plants one hoof ahead of the other.
      const brace=front?browse:0;
      const turnX=1-cos(arc),turnZ=sin(arc);
      const lateral=(radius/scale-x)*turnX+z*turnZ+s*(feed*track*(front?.33:.09)+.477*brace);
      const along=(radius/scale-x)*turnZ-z*turnX+s*.341*brace+
        s*stance*hip*(1-stride)*(front?.097:-.123);
      const pivot=hip+bob-.123*brace;
      const stepHeight=sin(PI*swing)*stride,lift=hip*.109*stepHeight,dy=pivot-lift-(distant?0:ankle);
      const roll=atan2(lateral,dy),down=Math.sqrt(lateral*lateral+dy*dy);
      const span=Math.sqrt(down*down+along*along);
      const angle=PI/2-atan2(along,down);
      if(distant){
        joint.scale.z=span/hip;
        place(parts.leg,root,joint,x,pivot,z,angle,0,roll,"ZXY");
        joint.scale.z=1;
        continue;
      }
      const bend=(front?.38:-1)*Math.acos(min(1,span/(2*bone)));
      const segment=span/(2*cos(bend));
      const thigh=angle-bend;
      joint.scale.z=segment/bone;
      joint.scale.y=bird||p===species.rhino?1:front?.932:1.164;
      place(parts.upper,root,joint,x,pivot,z,thigh,0,roll,"ZXY");
      joint.scale.y=1;
      const drop=segment*sin(thigh);
      place(parts.lower,root,joint,x+drop*sin(roll),pivot-drop*cos(roll),z+segment*cos(thigh),
        angle+bend,0,roll,"ZXY");
      joint.scale.z=1;
      place(parts.foot,root,joint,x+lateral,ankle+lift,z+along,.21*stepHeight,arc+s*(.064+.29*brace));
      if(ground){
        const foot=joint.matrixWorld.elements,k=(.066+2.6*r)*scale;
        ground.add(foot[12],foot[14],a,k,k*1.28,.47*(1.-stepHeight));
      }
    }
  }

  return (eye,time,reduced,dog)=>{
    ground?.begin();
    for(const mesh of batches)mesh.count=0;
    for(const animal of herd){
      const d2=(eye.x-animal.x)**2+(eye.z-animal.z)**2;
      if(d2>animal.far2)continue;
      const group=animal.groupModel;
      if(d2>animal.near2&&!group.far){
        group.far=model(scene,group.kind,group.count,compact,group.parts.body.material);
        batches.push(...Object.values(group.far));
      }
      pose(animal,d2>animal.near2?group.far:group.parts,reduced?0:time,dog);
    }
    ground?.finish();
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
    }
  };
}

// The Safari bosses use the herd silhouettes and patterned hides under their armour.
export {model as safariAnimal,species as safariSpecies};
