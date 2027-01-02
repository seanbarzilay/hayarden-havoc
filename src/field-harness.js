import {
  Bn as Box, fn as Cylinder, Le as Geometry, se as Attribute, de as Mesh, P as Vector
} from "./three.js";
import {forgedBlade} from "./weapon-finish.js";

// Sizes in metres, relative to the animated rib cage. The y coordinate is
// the centre of the swivel below the firing line. Leave room for the inner
// crossbow limb to pass the ear and for the lower bow tip to clear the ground.
const fittings = {
  bow:      { x:-.202, y:.410, z:.126, lift:.035, scale:.50 },
  sling:    { x:-.197, y:.393, z:.128, lift:.050, scale:.47 },
  crossbow: { x:-.331, y:.412, z:.109, lift:.031, scale:.49 }
};

// A rolled leather edge catches the sun even at the grazing angle of the
// chase camera. Follow the taper of the chest under both the pad and girth.
function band(z, width, arc, depth) {
  const points=[], uv=[], indices=[], sides=40;
  const profile=[[-1,-.004],[-1,-.001],[-.91,.001],[.91,.001],[1,-.001],[1,-.004],
    [.9,-.007],[-.9,-.007],[-1,-.004]];
  for(let i=0;i<=sides;i++){
    const t=i/sides, angle=(t*2-1)*arc;
    for(const [edge,d] of profile){
      const at=z+width*.5*edge, front=Math.max(0, Math.min(1,(at+.084)/.143));
      const rx=.098+.019*front+depth+d, ry=.100+.024*front+depth+d;
      const j=points.length/3, k=j-profile.length;
      points.push(rx*Math.sin(angle),.345-.009*front+ry*Math.cos(angle),at);
      uv.push(t,edge);
      if(i && j%profile.length)indices.push(k-1,k,j-1,k,j,j-1);
    }
  }
  const shape=new Geometry();
  shape.setAttribute("position",new Attribute(points,3));
  shape.setAttribute("uv",new Attribute(uv,2));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  return shape;
}

function saddle(batch, fit){
  const {part,grip}=batch, box=new Box(), pin=new Cylinder(1,1,1,12);
  const brass=0xe3ab58, steel=0x363d45, saddle=0x5b3022;
  const strap=(color,...shape)=>{
    const g=band(...shape);
    grip(g,color,0,0,0,1,1,1);
    g.dispose();
  };
  strap(0x332325,-.013,.128,1.54,.005);
  strap(saddle,-.013,.12,1.49,.009);
  for(const z of [-.057,.026]){
    strap(0x402127,z,.026,Math.PI,.014);
    for(const offset of [-.010,.010])strap(0xb9824d,z+offset,.0018,1.45,.015);
    const h=z>0?.473:.464;
    for(const x of [-.014,.014])part(box,brass,x,h,z,.004,.005,.034,0,0,-x*6);
    for(const dz of [-.015,.015])part(box,brass,0,h+.001,z+dz,.029,.005,.004);
    part(box,brass,0,h+.003,z-.006,.003,.003,.023);
  }
  // Twin articulated rails run from a reinforced plate to the pivot. The
  // weapon can aim independently of the dog's rolling shoulders.
  const {x,y,z}=fit;
  const ax=-.110, ay=.397, az=.006;
  part(box,steel,ax,ay,az,.024,.045,.094,0,0,.48);
  for(const side of [-1,1]){
    const a=az+side*.033, dz=z-a;
    const length=Math.hypot(x-ax,y-ay,dz);
    part(pin,steel,(x+ax)/2,(y+ay)/2,(a+z)/2,.008,length,.008,
      Math.atan2(dz,y-ay),0,Math.asin((ax-x)/length));
    part(pin,brass,ax,ay,a,.012,.038,.012,0,0,Math.PI/2+.48);
  }
  part(pin,brass,x,y,z,.023,.013,.023);
  part(pin,steel,x,y+.007,z,.017,.020,.017);
  box.dispose();
  pin.dispose();
  return batch.finish();
}

// Build the rig only for a physical launcher. One merged mesh follows the
// back through jumps, rolls and swimming. Project its pin into the attack
// frame after animation so recoil and ammunition start at the actual grip.
export function fieldHarness(dog, makeBatch, finish) {
  const cache=new Map(), point=new Vector();
  let mount;
  function equip(id) {
    const fit=fittings[id];
    if((mount?.name??null)===(fit?id:null))return;
    if(mount)mount.visible=false;
    dog.userData.shoulderMount=!!fit;
    mount=null;
    if(!fit)return;
    mount=cache.get(id);
    if(!mount){
      mount=new Mesh(saddle(makeBatch(),fit),finish());
      mount.scale.setScalar(1/dog.scale.x);
      mount.name=id;
      mount.castShadow=true;
      dog.userData.weaponTorso.add(mount);
      cache.set(id,mount);
    }
    mount.visible=true;
  }
  function align(weapon, frame) {
    const {x,y,z,lift,scale}=fittings[mount.name];
    mount.localToWorld(point.set(x,y,z));
    frame.worldToLocal(point);
    weapon.position.copy(point);
    weapon.position.y+=lift;
    weapon.scale.setScalar(scale);
    return scale;
  }
  return {equip,align};
}

// Bend a single laminated strip from the handle through the string notch
// and back out at the tip. The two narrow inlays follow the curved surface.
export function recurveLimb(){
  const rows=[
    [.077,.0,.030,.027],[.111,.005,.027,.025],[.146,.004,.025,.024],
    [.186,-.009,.021,.023],[.230,-.033,.017,.022],[.28,-.068,.014,.021],
    [.337,-.111,.011,.019],[.381,-.147,.010,.017],[.411,-.162,.010,.015],
    [.439,-.163,.009,.014],[.466,-.152,.009,.012],[.49,-.132,.008,.010],
    [.510,-.114,.007,.008],[.516,-.109,.001,.001]
  ];
  const half=[[-1,0,.72],[-.91,.72,.9],[-.7,.96,1.1],[-.5,1,.98],
    [.1,1,1],[.36,1,1],[.68,.96,1.2],[.84,.87,.92],[1,0,.79]];
  const outline=half.concat(half.slice(0,-1).reverse().map(([x,z,c])=>[x,-z,c]));
  const points=[], uv=[], indices=[], tint=[];
  for(const [y,cx,rx,rz] of rows){
    for(const [x,z,shade] of outline){
      const j=points.length/3,k=j-outline.length;
      points.push(cx+x*rx,y,z*rz);
      uv.push(.04*x,y);
      tint.push(shade);
      if(k>=0&&j%outline.length)indices.push(k-1,k,j-1,j-1,k,j);
    }
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(points,3));
  g.setAttribute("uv",new Attribute(uv,2));
  g.setAttribute("edgeTint",new Attribute(tint,1));
  g.userData.inserts=outline.map(([x])=>x>=.68?0xe0ab63:x>0?0x367658:undefined);
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Shared broadhead, stained shaft and vanes for the arrow and shorter bolt.
// The local shaft runs up +Y. The crossbow carries its bolt along +Z.
export function featheredArrow(batch, bolt=false){
  const {part,wood}=batch, rod=new Cylinder(1,1,1,10), steel=0x8b979e;
  const head=forgedBlade([[0,.6,.35],[.08,.86,1],[.32,1,.71],[.83,.55,.24],[1,.03,.01]],
    {bevel:0xe8eff3,inlay:0x465560});
  const angle=bolt?Math.PI/2:0;
  function place(draw,g,color,y,w,h,d,turn=0){
    draw(g,color,0,bolt?0:y,bolt?y:0,w,h,d,angle,turn,0);
  }
  const start=bolt?-.278:-.303;
  place(wood,rod,0xb0763c,(.25+start)*.5,.011,.25-start,.011);
  place(part,head,steel,.239,.053,.14,.012);
  for(const h of [start+.012,start+.139,.207,.236]){
    place(part,rod,0xe3b56e,h,.014,.013,.014);
  }
  const vane=forgedBlade([[0,.1,.13],[.16,.95,.87],[.42,1,.73],[.84,.75,.39],[1,.01,.12]]);
  for(let j=0;j<3;j++){
    place(part,vane,j===0?0xf0e3bb:bolt?0xbc4733:0x429771,start+.017,.051,.117,.003,j*Math.PI/3);
  }
  rod.dispose();
  head.dispose();
  vane.dispose();
}
