import {Ar as Standard,Le as Geometry,se as Attribute,lr as Instances,
  Be as Transform,Zt as Color,P as Vector} from "./three.js";
import {safariMap} from "./safari-map.js";

const {PI,sin,cos,min,max,abs,atan2,hypot,floor}=Math;
const sides=[-1,1],tau=2*PI;
const clamp=t=>max(0,min(1,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t));
const cream=0xeadac1,dark=0x392a25,black=0x171315,ochre=0xb3835e;
const exhibits={kangaroo:"Little Australia",goat:"Petting Zoo",monkey:"Monkeys"};

// Each five-metre disc faces a nearby walkway. Keep +Z towards visitors
// so the little ones are in front and the higher perches are at the back.
const colonies=[
  ["kangaroo",-580,1726,-.95],["kangaroo",-559,1728,2.64],["kangaroo",-522,1738,2.94],
  ["goat",-394,1658,-.60],["goat",-371,1663,.20],
  ["monkey",-630,1760,2.27],["monkey",-600,1803,2.20],
  ["monkey",-565,1835,-1.55],["monkey",-528,1854,2.59]
];
export const zooSites=colonies.map(([kind,x,z])=>({kind,x,z}));

// Join elliptical sections into a coloured surface, merging all the
// details rigidly attached to one joint. Rows are [x,y,z,radius,depth,tint].
function sculpture(compact,animal){
  const positions=[],colors=[],indices=[],color=new Color(),under=new Color();
  const tangent=new Vector(),right=new Vector(),up=new Vector();
  function loft(tint,rows,sides=10,axis,belly){
    // Spend the rings on the outline. Four sides suffice for the fingers
    // and the small facial markings on the compact models.
    const detail=animal?max(5,sides-2):sides;
    const n=compact?max(animal?4:5,detail-4):detail,base=positions.length/3;
    if(belly)under.setHex(belly);
    for(let i=0;i<rows.length;i++){
      const [x,y,z,w,h=w,c=tint]=rows[i];
      const a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)];
      if(axis==="y"||axis==="rock")tangent.set(0,1,0);
      else if(axis==="z")tangent.set(0,0,1);
      else tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      if(!i)right.set(abs(tangent.x)>.92?0:1,abs(tangent.x)>.92?1:0,0);
      up.crossVectors(tangent,right).normalize();
      right.crossVectors(up,tangent);
      for(let j=0;j<n;j++){
        const rock=axis==="rock",a=tau*j/n,seed=rows[0][0]*18+rows[0][2]*9;
        const r=rock?1+.105*sin(3*a+seed)+.06*sin(5*a+i):1;
        const u=cos(a)*w*r,v=sin(a)*h*r;
        const chip=rock&&i>0&&i<rows.length-2?.071*cos(2*a+seed+i):0;
        let tone=rock?.92+.08*sin(seed+4*a+i):1;
        color.setHex(c);
        if(animal){
          // Keep the light breast flush with the fur as the torso bends.
          // In both fixed planes -sin(a) points towards the underside.
          if(belly)color.lerp(under,smooth((-sin(a)-.41+.068*sin(i*4+a*3))*2.14));
          const down=right.y*cos(a)+up.y*sin(a);
          tone=1-.281*max(0,-down)-.059*max(0,down)+.051*sin(a*5.1+seed+i*4.73);
          if(axis==="y")tone-=.092*(1-smooth(i/2));
        }
        positions.push(x+u*right.x+v*up.x,y+u*right.y+v*up.y+chip,z+u*right.z+v*up.z);
        colors.push(color.r*tone,color.g*tone,color.b*tone);
        const p=base+i*n+j,q=base+i*n+(j+1)%n;
        if(i)indices.push(p-n,q-n,p,p,q-n,q);
        if(j>0&&j<n-1){
          if(!i)indices.push(base,q,p);
          if(i===rows.length-1)indices.push(base+i*n,p,q);
        }
      }
    }
  }
  function oval(tint,x,y,z,w,h,d,n=8){
    const rows=[],steps=compact?(n>=12?4:3):(n>=12?6:n<=6?3:4);
    for(let j=0;j<=steps;j++){
      const a=(j/steps-.5)*3.06;
      rows.push([x,y,z+d*sin(a),w*cos(a),h*cos(a)]);
    }
    loft(tint,rows,n,"z");
  }
  function eye(s,x,y,z,r,forward=false){
    oval(0x593727,s*x,y,z,r*(forward?1.31:.8),r,r*(forward?.78:1.33),10);
    oval(black,s*(x+(forward?0:r*.25)),y,z+r*(forward?.39:.23),
      r*(forward?.94:.753),r*.81,r*(forward?.64:.987));
    oval(0xfff0d9,s*(x+(forward?.166:.914)*r),y+r*.289,z+r*(forward?.926:.542),r*.15,r*.15,r*.15,6);
  }
  function finish(){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(positions,3));
    g.setAttribute("color",new Attribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();
    return g;
  }
  return {loft,oval,eye,finish};
}

function kangaroo(part){
  const body=part("body");
  body.loft(ochre,[[0,-.21,0,.09,.11],[0,-.16,-.038,.178,.193],
    [0,-.087,-.021,.232,.278],[0,.034,.007,.248,.303],[0,.165,.057,.229,.261],
    [0,.276,.113,.196,.236],[0,.384,.179,.183,.202],[0,.471,.214,.173,.177],
    [0,.553,.232,.143,.146],[0,.65,.258,.109,.121],[0,.743,.291,.092,.105],
    [0,.819,.315,.09,.097]],16,"y",0xe7d0ae);
  for(const s of sides){
    const wrist=.149+s*.022;
    body.loft(ochre,[[s*.13,.495,.227,.045],[s*.158,.429,.251,.071],
      [s*.182,.334,.253,.052],[s*.193,.271,.241,.047],[s*.181,.245,.29,.048],
      [s*.151,.217,.382,.034],[s*.122,wrist+.039,.432,.026,.031,0x795237],
      [s*.12,wrist,.441,.031,.041,dark]]);
    for(let j=-1;j<=1;j++)body.loft(dark,[[s*(.12+j*.017),wrist,.438,.014],
      [s*(.112+j*.016),wrist-.042,.442,.012],[s*(.108+j*.018),wrist-.077+.012*abs(j),.428,.005]],6);
  }
  const head=part("head");
  head.loft(ochre,[[0,.01,-.122,.039,.051],[0,.016,-.084,.087,.099],
    [0,.018,-.034,.114,.124],[0,.017,.027,.117,.126],[0,.002,.079,.103,.103],
    [0,-.013,.119,.088,.082],[0,-.023,.167,.066,.064,0x916549],
    [0,-.034,.211,.066,.061,0x6a4937],[0,-.039,.246,.047,.047,dark]],16,"z",cream);
  head.oval(cream,0,-.078,.144,.064,.031,.098);
  head.oval(dark,0,-.032,.235,.055,.036,.035);
  for(const s of sides){
    head.eye(s,.098,.03,.078,.019);
    head.oval(black,s*.032,-.026,.261,.011,.008,.008,6);
    head.loft(cream,[[s*.107,-.021,.016,.012],[s*.102,-.011,.071,.014],
      [s*.084,-.018,.123,.012],[s*.062,-.045,.188,.006]],6);
    head.loft(0x5a3e31,[[s*.103,.006,.057,.01],[s*.092,.008,.108,.01],
      [s*.068,-.019,.159,.003]],6);
  }
  const ear=part("ear",2);
  ear.loft(ochre,[[0,0,0,.031,.025],[0,.062,-.012,.05,.032],
    [0,.132,-.021,.058,.031],[0,.191,-.034,.046,.026],
    [0,.232,-.046,.023,.017,0x6f4e3c],[0,.257,-.054,.007,.006,dark]],10,"y");
  ear.loft(0xb67d65,[[0,.026,.019,.012],[0,.114,.013,.041,.011],
    [0,.179,-.005,.031,.007],[0,.224,-.025,.006]],8,"y");
  const leg=part("leg",2);
  // A bulging haunch above a long shin folded back towards the heel.
  leg.loft(ochre,[[0,-.313,.224,.045,.063],[0,-.274,.192,.089,.136],
    [0,-.195,.166,.127,.192],[0,-.093,.108,.154,.237],
    [0,.027,.045,.133,.226],[0,.121,.023,.097,.154],[0,.191,.034,.039,.058]],14,"y",0xd3ab80);
  leg.loft(0xa27654,[[0,-.2,.264,.083],[0,-.272,.25,.094],
    [0,-.332,.199,.085],[0,-.4,.098,.063],[0,-.483,-.024,.041],
    [0,-.541,-.108,.04],[0,-.574,-.129,.032,.036,0x71523c]]);
  const foot=part("foot",2);
  foot.loft(0x815a3d,[[0,-.003,-.044,.026,.027],[0,-.011,.012,.047,.054],
    [0,-.018,.134,.043,.047],[0,-.023,.235,.051,.042],
    [0,-.029,.32,.048,.036,dark],[0,-.035,.398,.024,.029,dark],[0,-.042,.448,.007,.011,black]],10,"z");
  foot.oval(dark,.038,-.041,.315,.021,.023,.077,6);
  const tail=part("tail");
  tail.loft(ochre,[[0,.017,.042,.179],[0,-.061,-.127,.17],[0,-.182,-.271,.148],
    [0,-.338,-.424,.123],[0,-.457,-.566,.096],[0,-.532,-.764,.081],
    [0,-.568,-1.03,.054],[0,-.589,-1.267,.036,.036,0x926448],
    [0,-.593,-1.422,.022,.022,0x734c33],[0,-.582,-1.536,.007,.007,dark]],12);
}

function goat(part){
  const body=part("body"),rust=0x8e593b;
  body.loft(cream,[[0,.594,-.526,.071,.083,rust],[0,.593,-.49,.14,.157,rust],
    [0,.582,-.409,.188,.212,rust],[0,.569,-.306,.199,.222,rust],
    [0,.557,-.239,.201,.216,rust],[0,.551,-.197,.205,.221],
    [0,.53,-.073,.223,.246],[0,.526,.069,.226,.264],[0,.551,.197,.211,.256],
    [0,.573,.284,.189,.245],[0,.594,.359,.16,.222,rust],
    [0,.595,.414,.131,.176,rust],[0,.596,.46,.068,.107,rust]],16,"z",0xf1e7d8);
  for(const s of sides){
    for(const front of [true,false]){
      const x=s*.128,z=front?.301:-.341,knee=z+(front?.016:-.084);
      const step=z+s*(front?.05:-.058);
      body.loft(front?cream:rust,[[x,.712,z,.038,.067],[x,.608,z,.083,front?.093:.133],
        [x,.508,z+.014,.089,front?.103:.15],[x,.391,z+(front?-.012:.047),.066,front?.064:.1],
        [x,.284,knee,.043,.053],[x,.244,knee,.047,.052,front?cream:0x654836],
        [x,.185,(knee+step)/2,.031,.033,cream],[x,.096,step-.017,.039,.043,cream],
        [x,.061,step,.03,.031,0x927157]].reverse(),10,"y");
      for(const u of [-.018,.018])body.loft(dark,[[x+u,0,step+.021,.022,.057],
        [x+u,.036,step+.017,.022,.051],[x+u,.073,step,.018,.029]],7,"y");
    }
  }
  const neck=part("neck");
  neck.loft(rust,[[0,0,-.12,.155,.174],[0,.014,.04,.149,.176],[0,.027,.147,.124,.153],
    [0,.017,.243,.102,.129],[0,-.009,.337,.088,.109],[0,0,.408,.079,.087]],12,"z",0xb98e67);
  const head=part("head");
  head.loft(rust,[[0,.007,-.106,.046,.055],[0,.012,-.056,.102,.116],
    [0,.015,.005,.12,.134],[0,.007,.086,.116,.122],[0,-.007,.139,.104,.104],
    [0,-.018,.204,.081,.085],[0,-.032,.261,.071,.065,0xb88760],
    [0,-.039,.303,.061,.051,cream]],14,"z",0xcbaa85);
  head.oval(0x523b32,0,-.035,.302,.056,.031,.029);
  head.oval(cream,0,-.081,.245,.062,.031,.074);
  head.loft(cream,[[0,.134,-.005,.019,.018],[0,.124,.071,.044,.019],
    [0,.102,.118,.038,.015],[0,.055,.209,.019,.014],[0,.009,.302,.031,.013]],8,"z");
  for(const s of sides){
    head.eye(s,.109,.026,.088,.018);
    head.oval(black,s*.031,-.029,.323,.009,.006,.008,6);
    head.loft(0xab9576,[[s*.057,.093,0,.046,.046,0x605044],[s*.063,.151,-.022,.041],
      [s*.072,.191,-.045,.036,.036,0x8c765b],[s*.08,.232,-.083,.031],
      [s*.095,.269,-.137,.021],[s*.097,.289,-.198,.013,.013,0x725947],
      [s*.094,.295,-.263,.003,.003,dark]],8);
    head.loft(rust,[[s*.079,.054,0,.03],[s*.142,.067,-.016,.048,.026],
      [s*.198,.046,-.015,.052,.031],[s*.242,.003,.009,.037,.024],
      [s*.26,-.055,.019,.012,.011,dark]],8);
    head.loft(0xb78669,[[s*.118,.059,.009,.009],[s*.186,.04,.014,.031,.012],
      [s*.246,-.012,.026,.012,.006]],6);
    for(let j=0;j<3;j++)head.loft(j===1?0x87654b:0x654534,[[s*(j+.35)*.016,-.076,.217,.024],
      [s*(j+.21)*.018,-.138,.206,.021],[s*(j+.55)*.019,-.208+.018*j,.155-.013*j,.002]],5);
  }
  part("tail").loft(cream,[[0,0,0,.035,.035,rust],[0,.061,-.069,.057],
    [0,.111,-.099,.055],[0,.159,-.135,.034],[0,.179,-.17,.006]]);
}

function monkey(part){
  // Pale cheek ruff, black cap and darker extremities.
  const body=part("body"),fur=0x78583e,cap=0x352a24,skin=0xbf9176;
  body.loft(fur,[[0,.01,-.03,.093,.077],[0,.068,-.036,.147,.143],
    [0,.145,-.023,.156,.161],[0,.23,0,.139,.154],[0,.31,.019,.149,.148],
    [0,.37,.038,.159,.134],[0,.417,.043,.123,.104],[0,.465,.064,.087,.089]],14,"y",0xd9bc94);
  for(const s of sides){
    body.loft(fur,[[s*.085,.077,-.072,.069],[s*.127,.097,.017,.086],
      [s*.154,.15,.11,.073],[s*.155,.128,.143,.061],
      [s*.139,.063,.186,.038],[s*.122,.035,.237,.033,.03,cap]],9);
    body.oval(cap,s*.12,.029,.241,.043,.028,.059);
    for(let j=-1;j<=1;j++)body.loft(cap,[[s*(.119+.019*j),.028,.264,.014],
      [s*(.118+.022*j),.023,.307-.009*abs(j),.013],[s*(.116+.023*j),.014,.322-.012*abs(j),.006]],5);
  }
  const head=part("head");
  head.loft(0xe1c69f,[[0,-.117,.008,.057,.053],[0,-.082,.007,.114,.104],
    [0,-.039,-.004,.139,.124],[0,.009,-.013,.143,.131],
    [0,.058,-.017,.131,.119],[0,.098,-.027,.104,.09],[0,.112,-.014,.046,.044]],14,"y",cream);
  head.loft(cap,[[0,.006,-.059,.102,.074],[0,.058,-.038,.127,.118],
    [0,.092,-.026,.123,.124],[0,.128,-.029,.093,.097],
    [0,.147,-.033,.051,.061],[0,.151,-.039,.011,.01]],14,"y");
  head.oval(skin,0,-.01,.102,.096,.089,.052,12);
  head.oval(0xac795a,0,-.049,.139,.063,.044,.043,10);
  head.oval(dark,0,-.064,.175,.035,.003,.006,6);
  for(const s of sides){
    head.oval(cap,s*.133,.005,-.016,.036,.048,.027);
    head.oval(skin,s*.141,.005,.003,.026,.033,.014);
    head.oval(black,s*.013,-.032,.177,.008,.005,.005,6);
    head.oval(0x805942,s*.043,.012,.133,.041,.03,.018,8);
    head.eye(s,.043,.014,.149,.019,true);
    head.loft(0x855b41,[[s*.009,.036,.144,.006],[s*.032,.044,.138,.011],
      [s*.054,.042,.131,.012],[s*.081,.031,.111,.005]],6);
    for(let j=0;j<3;j++)head.loft(0xd6b894,[[s*(.097+j*.012),.032,.071-j*.018,.021],
      [s*(.107+j*.012),-.022,.067-j*.018,.028],[s*(.119+j*.009),-.081+.012*j,.044-j*.016,.005]],5);
  }
  const arm=part("arm",2);
  arm.loft(fur,[[0,.042,0,.036],[0,-.011,0,.056],[0,-.083,-.014,.054],
    [0,-.17,-.049,.041],[0,-.205,-.049,.038],[0,-.258,-.033,.043,.043,cap],
    [0,-.348,-.012,.025,.027,cap],[0,-.395,-.02,.034,.027,cap]],9);
  // The knuckles hook over the swing bar with the thumb on the other side.
  for(let j=-1;j<=1;j++)arm.loft(cap,[[j*.018,-.377,-.018,.015],
    [j*.019,-.416,-.028,.014],[j*.018,-.444,-.005,.013],[j*.017,-.432,.025,.008]],5);
  arm.loft(cap,[[.018,-.37,-.013,.016],[.031,-.369,.021,.014],[.028,-.397,.039,.007]],6);
  const tail=part("tail");
  tail.loft(fur,[[0,0,0,.041],[0,.022,-.13,.038],[0,.06,-.219,.036],
    [0,.124,-.311,.034],[0,.206,-.378,.032],[0,.314,-.412,.031],
    [0,.405,-.401,.029],[0,.483,-.365,.028,.028,cap],[0,.53,-.314,.027,.027,cap],
    [0,.547,-.251,.026,.026,cap],[0,.531,-.205,.025,.025,cap],
    [0,.496,-.183,.023,.023,cap],[0,.451,-.199,.02,.02,cap],[0,.429,-.237,.014,.014,cap]],8);
  const swing=part("swing");
  for(const s of sides)swing.loft(0xc5a36e,[[s*.34,0,0,.021],[s*.34,-1.78,0,.021]],8);
  swing.loft(0xb67942,[[-.415,-1.75,0,.035],[.415,-1.75,0,.035]]);
}

function habitat(g,kind){
  function rock(x,z,h,w,d,tint){
    g.loft(tint,[[x,-.02,z,w*.88,d*.96,0x766350],[x-.04,h*.32,z,w,d],
      [x+.045,h*.68,z-.04,w*.89,d*.91],[x,h,z,w*.76,d*.79,0xd9b690],
      [x,h,z,w*.63,d*.66,0xd9b690]],11,"rock");
  }
  function log(a,b,r,c=0x855233){
    const [x,y,z]=a,[u,v,w]=b;
    const row=(t,d,color)=>[x+t*(u-x),y+t*(v-y),z+t*(w-z),d,d,color];
    g.loft(c,[row(0,.86*r,0xd8ad74),row(.012,r,c),row(.988,r,c),row(1,.86*r,0xd8ad74)],12);
  }
  if(kind==="goat"){
    for(const s of sides){
      rock(s*2.1,-1.3,s===1?.85:1.13,1.26,1.06,0xa08569);
      rock(s*1.15,-1.65,.5,.91,.93,0xaf8e71);
      rock(s*3.14,-.88,.36,.55,.64,0x95775c);
    }
    rock(0,1.1,.4,.81,.81,0xaa8866);
  }else if(kind==="kangaroo"){
    rock(0,-2.93,.77,1.16,.76,0xbc7850);
    rock(-.87,-2.66,.41,.67,.61,0xae724c);
    rock(.94,-2.83,.29,.61,.49,0xcd8f60);
    log([-2.76,.13,-3.27],[-.43,.46,-3.22],.151);
    log([-2.15,.23,-3.26],[-2.44,.71,-3.19],.063);
  }else{
    // The top beam doubles as a balance run above a rope swing.
    for(const s of sides){
      const x=s*2.58,h=s===1?1.83:2.52;
      log([x,0,-.6],[x,3.85,-.6],.146);
      log([x*.61,0,-1.12],[x,1.53,-.6],.098);
      log([x,h-.22,-.6],[x,h-.22,.55],.111);
      for(let i=-2;i<=2;i++)log([x-.71,h-.107,.15+i*.198],[x+.71,h-.107,.15+i*.198],.107);
      for(const y of [h-.18,3.59])for(let j=0;j<4;j++)
        log([x,y+j*.036,-.6],[x,y+j*.036+.035,-.6],.16,0xd1aa70);
    }
    log([-3,3.8,-.6],[3,3.8,-.6],.138);
    for(const x of [2.34,2.82])log([x,.03,2.11],[x,1.8,.55],.047);
    for(let j=1;j<=6;j++)log([2.27,j*.25,2.11-j*.22],[2.9,j*.25,2.11-j*.22],.035);
    rock(-2.01,1.75,.73,.88,.77,0x987660);
    rock(-2.63,2.06,.32,.53,.45,0xa48c74);
  }
}

// A short flurry of bounds, a pause to look around, then turn through
// the front of the enclosure. The whole family follows one clock.
function bounds(time,period,range,steps,duration,rest){
  const cycle=floor(time/period),t=time-cycle*period,sign=cycle%2?-1:1;
  const progress=clamp(t/duration)*steps,step=floor(progress),f=progress-step;
  const u=rest?0:clamp((f-.14)/.79);
  const x=sign*range*(2*(step+u)/steps-1);
  return {x,yaw:sign*PI*(.5-smooth((t-period+1.65)/1.45)),lift:4*u*(1-u),u,step};
}

export function createSafariZoo(scene,compact){
  const batches=[],groups=[],material=new Standard({vertexColors:true,roughness:.89});
  const tint=new Color();
  for(const [kind,model,count] of [["kangaroo",kangaroo,4],["goat",goat,5],["monkey",monkey,5]]){
    const sites=colonies.filter(c=>c[0]===kind),parts={};
    function part(name,copies=1){
      const g=sculpture(compact,name!=="habitat"&&name!=="swing");
      parts[name]={g,node:new Transform(),capacity:sites.length*count*copies};
      return g;
    }
    model(part);
    habitat(part("habitat"),kind);
    const exhibit=safariMap.exhibits.find(e=>e.name===exhibits[kind]);
    for(const [name,p] of Object.entries(parts)){
      const mesh=p.mesh=new Instances(p.g.finish(),material,p.capacity);
      mesh.name="Zoo "+kind+" "+name;
      mesh.count=0;
      mesh.visible=mesh.frustumCulled=false;
      mesh.castShadow=mesh.receiveShadow=true;
      scene.add(mesh);batches.push(mesh);
      delete p.g;
    }
    for(const [,x,z,yaw] of sites){
      const root=new Transform();
      root.position.set(x,exhibit.sand?.088:.082,z);root.rotation.y=yaw;root.updateMatrixWorld();
      groups.push({x,z,root,parts,count,kind,phase:abs(x*.39+z*.71)%9});
    }
  }
  const animal=new Transform();
  function move(node,parent,x,y,z,pitch=0,yaw=0,roll=0){
    node.position.set(x,y,z);node.rotation.set(pitch,yaw,roll,"YXZ");node.updateMatrix();
    node.matrixWorld.multiplyMatrices(parent.matrixWorld,node.matrix);
    return node;
  }
  function put({mesh,node},...args){
    move(node,...args);
    mesh.setMatrixAt(mesh.count,node.matrixWorld);
    mesh.setColorAt(mesh.count++,tint);
    return node;
  }
  let look,alert;
  function start(root,x,y,z,yaw,scale,color,dog,pitch=0){
    tint.setHex(color);
    animal.scale.setScalar(scale);
    move(animal,root,x,y,z,pitch,yaw);
    const m=animal.matrixWorld.elements,dx=dog?dog.x-m[12]:0,dz=dog?dog.z-m[14]:0;
    alert=dog?smooth((16-hypot(dx,dz))/9):0;
    look=alert*max(-1,min(1,atan2(dx*m[0]+dz*m[2],dx*m[8]+dz*m[10])));
  }
  function roos({root,parts:p},i,time,t,dog,still){
    const moving=i<2,scale=[1.04,.74,.91,1.1][i];
    const run=bounds(time-i*.36,6.4,i===1?.85:1.66,i===1?2:3,2.31,still);
    const hop=moving?run.lift:0;
    start(root,moving?run.x:i===2?-2.64:2.58,hop*.46,moving?1.61-i*1.89:-1.3,
      moving?run.yaw:i===2?.91:-.76,scale,[0xfff2dd,0xd7c6be,0xd4d9e1,0xffdec1][i],dog);
    // The bounders lean into the jump, gathering their feet on the rise
    // and swinging them ahead of the body again before touchdown.
    const gather=hop*(1-2*run.u);
    const lean=(moving?.127:i===2?.27:.076)+.073*sin(t*.9)+hop*.51-.135*alert;
    const body=put(p.body,animal,0,.63,0,lean);
    const head=put(p.head,body,0,.804,.319,.168-lean*.69+.13*sin(t*1.23)-.18*alert,
      .29*sin(t*.97)+look*.91,.064*sin(t*.78)*(1-hop));
    for(const s of sides){
      const flick=max(0,sin(t*2.1+s))**18;
      put(p.ear,head,s*.061,.109,-.022,-.32*hop-.47*flick,s*.33-.34*look,
        -s*(.41+.39*flick-.21*alert+.078*sin(t+s)));
      const leg=put(p.leg,animal,s*.173,.63,0,-.51*hop+.46*gather);
      put(p.foot,leg,0,-.565,-.12,hop*.76+.35*gather,s*.064);
    }
    put(p.tail,animal,0,.63,-.15,.37*hop,.085*sin(t*1.3));
  }
  function goats({root,parts:p},i,time,t,dog,still){
    const s=i%2?1:-1;
    if(i===4){
      const jump=bounds(time,6,1.64,2,2.84,still);
      const rise=jump.step===0?jump.u:jump.step===1?1-jump.u:0;
      start(root,jump.x,.4*rise+.49*jump.lift,1.1,jump.yaw,.69,0xfff8ed,dog,
        -.29*jump.lift*(1-2*jump.u));
    }else{
      const high=i<2;
      start(root,s*(high?2.1:2.86),high?(s===1?.85:1.13):0,high?-1.3:2.02,
        -s*(high?.69:.96),[1.05,.86,.78,.98][i],[0xfff5dd,0xae9482,0xf0d6a5,0xffffff][i],dog);
    }
    put(p.body,animal,0,0,0);
    const graze=(i===4?0:1-alert)*smooth((sin(t*.8)-.08)*1.7);
    const pitch=-1.03+1.97*graze+.036*sin(2*t)-.12*alert+(1-graze)*s*.089;
    const neck=put(p.neck,animal,0,.677,.316,pitch,.38*look+.1*sin(t));
    put(p.head,neck,0,0,.397,.51+.62*graze-pitch+.057*sin(t*3.1),.53*look+.19*sin(t*.81),.09*sin(t*1.3));
    put(p.tail,animal,0,.676,-.445,0,.23*sin(t*2)+.63*sin(t*13)*max(0,cos(t))**6);
  }
  function monkeys({root,parts:p},i,time,t,dog,still){
    const scale=[1,.88,.91,.77,1.05][i];
    let bound=0;
    if(i===0){
      tint.setHex(0xffffff);
      const swing=put(p.swing,root,0,3.8,-.6,.69*sin(time*2.28));
      start(swing,0,-1.75-.77,-.04,0,scale,0xe6d3bb,dog);
    }else if(i===1){
      const run=bounds(time,5,2.02,4,2.56,still);
      bound=run.lift;
      start(root,run.x,3.938+.27*run.lift,-.6,run.yaw,scale,0xffebc9,dog);
    }else if(i===2)start(root,-2.01,.73,1.75,.44,scale,0xffdab6,dog);
    else start(root,i===3?2.58:-2.58,i===3?1.83:2.52,.15,i===3?-.79:.61,scale,i===3?0xfff5ed:0xd5c6b7,dog);
    const bob=i===0?0:.055*sin(t*2.3)+.31*bound;
    const body=put(p.body,animal,0,0,0,bob);
    put(p.head,body,0,.496,.082,.19*sin(t*2.3)-.14*alert-.26*bound,
      .58*sin(t*1.51)*(1-bound)+look,.15*sin(t));
    for(const s of sides){
      const groom=s===1&&i>1?smooth((cos(t*1.22)-.25)*2):0;
      put(p.arm,body,s*.137,.37,.04,i===0?PI:
        -.59-.34*sin(t*2.3+s)-groom*(1.51+.21*sin(t*12))-(.42+s*.83)*bound);
    }
    put(p.tail,body,0,.089,-.122,.18*sin(t*2)-.39*bound,.58*sin(t*1.75));
  }
  const poses={kangaroo:roos,monkey:monkeys,goat:goats},reach=compact?84:140;
  return (eye,time,reduced,dog)=>{
    for(const mesh of batches)mesh.count=0;
    for(const group of groups){
      if((eye.x-group.x)**2+(eye.z-group.z)**2>reach*reach)continue;
      tint.setHex(0xffffff);
      put(group.parts.habitat,group.root,0,0,0);
      const clock=reduced?0:time+group.phase;
      for(let i=0;i<group.count;i++){
        const t=clock+group.phase+i*2.1;
        poses[group.kind](group,i,clock,t,reduced?null:dog,reduced);
      }
    }
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
    }
  };
}
