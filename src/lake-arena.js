import {
  Le as Geometry, Qe as Attribute, Zt as Color, P as Vector, ne as Matrix,
  on as Group, de as Mesh, lr as Instances, Ar as Standard, On as Basic
} from "./three.js";

const { sin, cos, PI } = Math, tau = PI*2, surface = .035;

// Profile a buoy or a piece of rope around its own axis. The same quarter
// circle is repeated four times, including its length of floating boom.
function batch() {
  const positions=[], colours=[], indices=[];
  const normal=new Vector(), side=new Vector(), axis=new Vector(), tint=new Color();
  function tube(a,b,profile,sides=8) {
    axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    normal.set(0,1,0);
    if(Math.abs(axis.y)>.95*axis.length())normal.set(1,0,0);
    side.crossVectors(normal,axis).normalize();
    normal.crossVectors(axis,side).normalize();
    for(let i=0;i<profile.length;i++){
      const [t,r,c]=profile[i];
      tint.setHex(c);
      const base=positions.length/3;
      for(let j=0;j<sides;j++){
        const u=r*cos(tau*j/sides),v=r*sin(tau*j/sides);
        positions.push(a[0]+axis.x*t+side.x*u+normal.x*v,
          a[1]+axis.y*t+side.y*u+normal.y*v,
          a[2]+axis.z*t+side.z*u+normal.z*v);
        colours.push(tint.r,tint.g,tint.b);
        if(!i)continue;
        const k=base+j,l=base+(j+1)%sides;
        indices.push(k-sides,l-sides,k,k,l-sides,l);
      }
    }
  }
  function rod(a,b,r,c,sides=5) {
    tube(a,b,[[0,r,c],[1,r,c]],sides);
  }
  function cloth(a,b,c,d,color) {
    const start=positions.length/3;
    tint.setHex(color);
    for(const p of [a,b,c,d,d,c,b,a]){
      positions.push(...p);colours.push(tint.r,tint.g,tint.b);
    }
    for(const i of [start,start+4])indices.push(i,i+1,i+2,i+2,i+3,i);
  }
  function finish() {
    const g=new Geometry();
    g.setAttribute("position",new Attribute(new Float32Array(positions),3));
    g.setAttribute("color",new Attribute(new Float32Array(colours),3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }
  return {tube,rod,cloth,finish};
}

function perimeter(group,radius) {
  const gear=batch(),lamps=batch(),clock={value:0};
  const zinc=0x4a575a,iron=0x192e34,red=0xcf3c18,ivory=0xffefd1,rope=0x967448;
  const step=PI/8;
  for(let i=0;i<4;i++){
    const angle=i*step, tall=i===0;
    const at=(f,y,d=0)=>[(radius+d)*sin(angle+step*f),y,(radius+d)*cos(angle+step*f)];
    const mast=(x,y,z=0)=>at(x/(step*radius),y,z);
    // Worn rubber skirt, enamel cones, reflective band and steel lifting cage.
    gear.tube(at(0,0),at(0,1),[
      [-.17,.19,iron],[.035,.29,iron],[.093,.29,zinc],[.104,.251,red],
      [.174,.241,red],[.183,.236,ivory],[.275,.195,ivory],[.284,.19,red],
      [.39,.143,red],[.42,.137,iron],[.42,.005,iron]
    ],14);
    const h=tall?1.14:.64;
    for(const s of [-1,1]){
      gear.rod(mast(.108*s,.405),mast(.072*s,h),.018,zinc);
      gear.rod(mast(s*.066,h-.09),mast(-s*.083,.416),.011,iron);
    }
    gear.tube(at(0,0),at(0,1),[
      [h-.022,.097,iron],[h+.022,.097,zinc],[h+.024,.076,red],
      [h+.131,.076,red],[h+.154,.093,iron],[h+.204,.005,zinc]
    ],10);
    lamps.tube(at(0,0),at(0,1),[[h+.024,.081,ivory],[h+.127,.081,ivory]],10);
    if(tall){
      gear.rod(mast(0,.38,.137),mast(0,1.56,.137),.014,zinc);
      // A short, folded pennant marks the four cardinal stations.
      const flag=(k,edge)=>mast(.072*k,1.415-.012*k+edge*(.13-.016*k),.137+.052*sin(k*.86));
      for(let j=0;j<8;j++)gear.cloth(flag(j,-1),flag(j,1),flag(j+1,1),flag(j+1,-1),j===2?ivory:red);
      // A waterlogged spar outside the play area, with two turns of old rope.
      const timber=[[0,.004,rope],[.008,.088,0x67412b],[.14,.091,rope],[.15,.105,iron],
        [.185,.104,rope],[.19,.088,0x835732],[.78,.091,0x573823],[.79,.104,iron],
        [.83,.105,rope],[.84,.09,0x65452f],[.99,.071,rope],[1,.003,0x996643]];
      gear.tube(at(.08,.031,.48),at(.39,.048,.82),timber);
      gear.rod(at(.13,.046,.49),at(.18,.12),.019,iron);
    }
    // The rope follows the actual radius, including between adjacent stations.
    const line=f=>at(f,.15-.091*sin(PI*f));
    for(let j=0;j<12;j++){
      gear.rod(line(j/12),line((j+1)/12),.019,rope);
      if(j%2===0||j===11)continue;
      const f=(j+.5)/12;
      const buoy=[[0,.022,iron],[.14,.079,ivory],[.4,.084,ivory],[.44,.085,red],
        [.66,.085,red],[.7,.083,ivory],[.91,.068,ivory],[1,.022,iron]];
      gear.tube(line(f-.029),line(f+.029),buoy);
      lamps.tube(line(f-.029),line(f+.029),[[.39,.088,ivory],[.68,.088,ivory]]);
    }
  }
  function install(builder,material){
    material.onBeforeCompile=shader=>{
      shader.uniforms.buoyTime=clock;
      shader.vertexShader="uniform float buoyTime;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec2 p=(instanceMatrix*vec4(position,1.)).xz;
        transformed.y+=.025*sin(dot(p,vec2(1.36,.58))+buoyTime*2.1)
                      +.017*cos(dot(p,vec2(.51,1.44))-buoyTime*2.85);
      `);
    };
    const mesh=new Instances(builder.finish(),material,4);
    for(let i=0;i<4;i++)mesh.setMatrixAt(i,new Matrix().makeRotationY(i*PI/2));
    group.add(mesh);
    return mesh;
  }
  const markers=install(gear,new Standard({vertexColors:true,roughness:.58,metalness:.14}));
  markers.receiveShadow=true;
  const beacons=install(lamps,new Basic({toneMapped:false}));
  return (time,live,rage,reduced)=>{
    clock.value=reduced?0:time;
    beacons.visible=live;
    if(live)beacons.material.color.setHex(rage?0xff6524:0x60ffeb)
      .multiplyScalar(reduced?1.6:1.85+.7*sin(time*(rage?5:2.6)));
  };
}

// A single transparent batch for broken spiral crests and airborne spray.
// No collision geometry or opaque surface lies beneath the swimmers.
function boil(group){
  const geometry=new Geometry(),capacity=2048;
  const points=new Attribute(new Float32Array(capacity*3),3);
  const colours=new Attribute(new Float32Array(capacity*4),4);
  const faces=new Attribute(new Uint16Array(capacity*6),1);
  geometry.setAttribute("position",points);geometry.setAttribute("color",colours);
  geometry.setIndex(faces);
  const material=new Basic({vertexColors:true,transparent:true,depthWrite:false,side:2});
  material.forceSinglePass=true;
  const foam=new Mesh(geometry,material);
  foam.frustumCulled=false;
  foam.renderOrder=-1; // keep the boss attack indicators legible
  group.add(foam);
  let v,n;
  const ice=[.78,.96,1],blue=[.16,.57,.64],trough=[.005,.036,.054];
  function point(x,y,z,c,a){
    points.setXYZ(v,x,y,z);
    colours.setXYZW(v++,c[0],c[1],c[2],a);
  }
  function quad(a,b,c,d){
    const f=faces.array;
    f[n++]=a;f[n++]=b;f[n++]=c;f[n++]=a;f[n++]=c;f[n++]=d;
  }
  return function update(t,live,reduced,rage,action,u){
    const wind=action==="windup"||action==="wind";
    const whirl=action==="dive"||action==="sweep"||action==="slam"||action==="defeat";
    const breaking=action==="charge"||action==="peck"||action==="roar";
    const surge=whirl?sin(PI*u):wind?u*.79:breaking?.78:action==="walk"?.24:0;
    const strength=(live?.53+.37*surge+(rage?.1:0):.29)*(action==="defeat"?1-u:1);
    const spread=1.37+surge*(whirl?2.12:.75);
    v=n=0;
    for(let j=0;j<20;j++){
      const seed=j*2.39996,phase=(j*.731+t*.29)%1;
      const reach=whirl?1-phase:phase;
      const radius=.42+reach*spread;
      const extent=(whirl?1.73:.72)+.27*cos(seed);
      const start=seed+t*(whirl?1.89:.48);
      // Taper each crest both along its length and across its width.
      for(let k=0;k<=16;k++){
        const f=k/16,a=start+f*extent,dx=sin(a),dz=cos(a);
        const chop=.5+.31*cos(31*a+t*2.4)+.19*sin(53*a+t*5.7);
        const r=radius+(.5-f)*(whirl?.91:.29)+.043*sin(8*a+t*4.9+seed);
        const alpha=strength*sin(PI*f)*sin(PI*phase)*(.43+.57*chop);
        const width=(.061+.15*chop)*(1+.78*surge);
        point(dx*(r-width),.009,dz*(r-width),trough,0);
        point(dx*(r-width*.36),.016,dz*(r-width*.36),trough,.84*alpha);
        point(dx*r,.024+alpha*.084,dz*r,ice,alpha);
        point(dx*(r+width),.009,dz*(r+width),blue,0);
        if(k)for(let q=v-4;q<v-1;q++)quad(q-4,q-3,q+1,q);
      }
    }
    if(!reduced&&live&&surge>0)for(let j=0;j<68;j++){
      const age=(j*.741+t*(1.38+.35*sin(j)))%1;
      const a=j*2.4+t,dx=sin(a),dz=cos(a),r=.89+age*(.8+.65*surge);
      const y=.06+age*(1-age)*surge*(2.6+1.65*cos(7*j));
      const w=(.019+.011*sin(j*3))*surge;
      const x=r*dx,z=r*dz,alpha=(1-age)*strength;
      point(x-w,y,z-w,blue,alpha);
      point(x+w,y,z-w,ice,alpha);
      point(x,y,z+w,blue,alpha);
      point(x+dx*w,y+w*2.5,z+dz*w,ice,alpha);
      quad(v-4,v-3,v-1,v-2);
    }
    geometry.setDrawRange(0,n);
    points.needsUpdate=colours.needsUpdate=faces.needsUpdate=true;
  };
}

export function createLakeArena(scene,x,z,radius){
  const group=new Group();
  group.name="Catfish fishing grounds";
  group.position.set(x,surface,z);
  group.visible=false;
  scene.add(group);
  const lights=perimeter(group,radius);
  const swirl=new Group();
  group.add(swirl);
  const churn=boil(swirl);
  return function tick(time,live,rage,reduced,player,boss,action,progress=0){
    const distanceSq=(player.x-x)**2+(player.z-z)**2;
    group.visible=distanceSq<=120*120;
    if(!group.visible)return;
    lights(time,live,rage,reduced);
    swirl.visible=live||distanceSq<48*48;
    if(!swirl.visible)return;
    swirl.position.set(boss.x-x,0,boss.z-z);
    churn(reduced?0:time,live,reduced,rage,live?action:"idle",progress);
  };
}
