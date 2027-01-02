import {on as Group,de as Mesh,Ar as Standard,zn as Shader,ti as Plane,
  Le as Geometry,se as Attribute,Zt as Color,en as DoubleSide} from "./three.js";

const {PI,sin,cos,abs,min,max,sqrt,hypot,floor}=Math,tau=PI*2;
function pivot(parent,x=0,y=0,z=0){
  const node=new Group();
  parent.add(node);node.position.set(x,y,z);return node;
}

// A massive high shoulder with segmented basalt armour and molten seams.
export function createBasalt(scene,{link,ell,mount}){
  const root=pivot(scene),body=pivot(root,0,1.34,0),head=pivot(body,0,.16,.91),legs=[];
  const ink=0x241e2a,skin=0x766475,stone=0x494353,ash=0x978598,ember=0xff6b21,gold=0xffc658;
  ell(skin,0,.04,-.22,1.02,.89,1.48);
  ell(stone,0,.29,.41,1.08,1.01,.84);
  ell(ink,0,.21,-.86,.97,.94,.93);
  for(let j=0;j<4;j++){
    const z=.69-j*.58,h=1.23-.096*j;
    link(j===1?ember:stone,[0,.71,z],[0,h+.51,z-.18],.255,.03);
    for(const s of [-1,1]){
      const x=s*(.86-.061*j);
      ell(ember,x,.35,z,.364,h*.61,.47,.17,0,-s*.23);
      ell(j%2?stone:skin,x,.37,z+.06,.394,h*.58,.442,.17,0,-s*.23);
      link(ink,[x,.62,z],[1.44*x,h+.11,z-.11],.232,.016);
    }
  }
  link(ink,[0,.33,-1.58],[0,-.53,-1.83],.08,.044);
  ell(skin,0,-.62,-1.84,.088,.19,.09);
  mount(body);
  ell(stone,0,.18,.42,.815,.77,.79);
  ell(skin,0,-.03,.89,.637,.545,.756,.19);
  ell(ink,0,-.43,1.18,.586,.239,.432);
  ell(ash,0,-.254,1.36,.595,.281,.458);
  for(const s of [-1,1]){
    ell(stone,s*.558,.792,.283,.186,.342,.146,.06,.19*s,-s*.54);
    ell(ink,s*.577,.833,.369,.123,.219,.098,.06,.19*s,-s*.54);
    ell(ink,s*.36,-.207,1.704,.128,.081,.071,0,0,.39*s);
    ell(ink,s*.55,.294,.98,.18,.154,.118);
    ell(ember,s*.56,.306,1.07,.122,.094,.073);
    ell(gold,s*.56,.296,1.118,.066,.049,.037);
    link(ash,[s*.285,.349,1.11],[s*.746,.594,.736],.097,.172);
    link(ember,[s*.53,.068,1.239],[s*.799,.17,.562],.037,.056);
  }
  for(const rear of [false,true]){
    const curve=t=>[0,rear?.592+.667*t:.167+1.29*t,(rear?.822:1.366)+.62*t-.92*t*t];
    for(let j=0;j<9;j++){
      const r=rear?.216:.335;
      link(j===1||j===4?ember:j<4?0xd5aa81:0xffe5ac,curve(j/9),curve((j+1)/9),r*(9-j)/9,r*(8-j)/9);
    }
  }
  mount(head);
  for(const s of [-1,1])for(const front of [true,false]){
    const leg=pivot(body,s*.62,-.09,front?.63:-.96);
    ell(stone,0,-.35,0,.392,.634,.41);
    link(skin,[0,-.44,0],[0,-1.1,.034],.328,.295);
    link(ember,[0,-.86,0],[0,-.945,0],.339);
    ell(ink,0,-1.119,.083,.367,.164,.377);
    for(let i=-1;i<=1;i++)ell(ash,.181*i,-1.14,.352-.044*i*i,.106,.117,.133);
    mount(leg);legs.push({leg,s,front});
  }
  return {root,pose(t,state,u,rage,hit,reduced){
    const m=reduced?.12:1,rush=state==="charge",wind=state==="windup"?u:0;
    const down=state==="defeat"?u:0,stride=rush||state==="walk"?sin(t*(rush?19:10))*m:0;
    const slam=state==="slam"?max(0,sin(PI*u/.61)):0;
    const gore=state==="peck"?sin(PI*u):0,spin=state==="sweep"?u:0;
    body.position.y=1.34+.046*sin(t*2.44)*m+.46*slam-.09*wind-.54*down;
    body.rotation.set(-.48*slam,spin*tau,.053*stride+.177*hit+down*1.52);
    head.rotation.x=.44*wind-.51*gore+.19*rush+.55*(state==="stagger")+.074*stride;
    head.position.z=.91+.42*gore;
    head.rotation.y=.097*sin(t*(rage?5:2))*m;
    for(const {leg,s,front} of legs)leg.rotation.x=s*(front?1:-1)*stride*.54+(front?-.86:.4)*slam;
  }};
}

// An elliptical head sweeps back into a broad delta. The lateral wave
// reaches each wingtip a little later than it passes through the shoulder.
function fin(side){
  const p=[],rgb=[],ix=[],c=new Color();
  for(let i=0;i<=36;i++){
    const a=i/36;
    for(let j=0;j<=24;j++){
      const v=j/24;
      const z=1.34-1.89*a-(2.54-.51*a)*(1-a)**1.12*v;
      p.push(side*(.36+3.26*a),.24*sin(PI*v)+a*.42-.19*sin(PI*a),z);
      const spots=sin(a*66+v*23)*cos(v*49-a*19);
      const ridge=v+.09*sin(a*5.7);
      const ink=v<.06||v>.94||a>.969?0x8affef:spots>.71?0xffdf98:
        abs(ridge-.71)<.057?0xc17bfd:ridge<.34?0x1f93ac:0x433b9e;
      c.setHex(ink);rgb.push(c.r,c.g,c.b);
      const k=p.length/3-1;
      if(i&&j)ix.push(k-26,k-25,k,k-26,k,k-1);
    }
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(p,3));
  g.setAttribute("color",new Attribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();
  const phase={value:0},depth={value:0};
  const mat=new Standard({side:DoubleSide,vertexColors:true,roughness:.32});
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{phase,depth});
    shader.vertexShader="uniform float phase,depth;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      float spread=max(0.,abs(position.x)-.36);
      transformed.y+=spread*.36*depth*sin(phase-spread*.64+position.z*.53);
    `);
  };
  return {mesh:new Mesh(g,mat),phase,depth};
}

export function createAurora(scene,{ell,link,mount}){
  const root=pivot(scene),body=pivot(root,0,1.95,0),fins=[],tail=[];
  const dark=0x211a52,blue=0x235792,aqua=0x58fae9,milk=0xffefd1;
  ell(blue,0,0,0,.97,.475,1.61);
  ell(milk,0,-.191,.26,.926,.338,1.349);
  ell(dark,0,-.126,1.523,.445,.142,.104);
  ell(aqua,0,.171,-.89,.36,.318,.744);
  link(blue,[0,.36,-.78],[0,.994,-1.39],.21,.012);
  for(const s of [-1,1]){
    ell(dark,s*.702,.157,.98,.26,.22,.315);
    ell(aqua,s*.713,.158,1.192,.185,.161,.153);
    ell(dark,s*.696,.155,1.291,.084,.099,.09);
    ell(milk,s*.685,.199,1.365,.034,.031,.023);
    // Cephalic lobes curl back into the current.
    const point=t=>[s*(.49+.37*t+.237*sin(t*PI)),.21-.44*cos(t*PI),1.18+.778*sin(t*2.06)];
    for(let i=0;i<9;i++)link(i>6?aqua:blue,point(i/9),point((i+1)/9),.2-.017*i,.183-.017*i);
    for(let i=0;i<5;i++)ell(dark,s*.385,-.475,.93-.19*i,.223,.024,.047,0,-s*.25);
    const wing=fin(s);body.add(wing.mesh);fins.push(wing);
  }
  mount(body);
  for(let i=0;i<8;i++){
    const section=pivot(i?tail[i-1]:body,0,0,i?-.335:-1.21);
    link(i%2?aqua:dark,[0,0,0],[0,0,-.34],.14-.014*i,.126-.014*i);
    if(i===7)ell(aqua,0,0,-.32,.112,.09,.184);
    mount(section);tail.push(section);
  }
  body.traverse(part=>{
    if(!part.isMesh)return;
    const mat=part.material;
    if(mat.userData.glowing)return;
    mat.userData.glowing=true;
    const prepare=mat.onBeforeCompile;
    mat.onBeforeCompile=shader=>{
      prepare(shader);
      shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.57;");
    };
    mat.customProgramCacheKey=()=>mat.side===DoubleSide?"aurora-wing":"aurora-skin";
  });
  return {root,pose(t,state,u,rage,hit,reduced){
    const m=reduced?.08:1,rush=state==="charge",wind=state==="windup"?u:0;
    const down=state==="defeat"?u:0,strike=state==="slam"||state==="peck"?sin(PI*u):0;
    body.position.y=1.95+.26*sin(t*3)*m+.63*wind-.83*strike-.52*rush-1.32*down-.72*(state==="stagger");
    body.position.z=1.1*strike;
    body.rotation.set(.42*strike-.44*wind+.22*rush,state==="sweep"?tau*u:0,.21*sin(t*1.62)*m+hit*.22+down*PI);
    for(const {phase,depth} of fins){phase.value=t*(rush?9:rage?6:4);depth.value=m;}
    tail.forEach((node,i)=>node.rotation.set(.094*sin(t*4-i*.4)*m,.136*cos(t*3-i*.51)*m,0));
  }};
}

// Anchor one tile at the player's feet when the slam lands. The same grid is
// used for the markings and the hit test, including negative local coordinates.
export function createAuroraHazards(scene){
  const uniforms={origin:{value:[0,0]},radius:{value:16},stone:{value:true},
    phase:{value:0},power:{value:0},stride:{value:4},clock:{value:0}};
  const mat=new Shader({uniforms,transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 local;
      void main(){
        local=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec2 origin;
      uniform bool stone;
      uniform float phase,power,stride,clock,radius;
      varying vec2 local;
      void main(){
        if(length(local)>radius)discard;
        vec2 p=(local-origin)/stride+.5;
        vec2 cell=floor(p);
        bool hot=mod(phase+cell.x+(stone?cell.y:0.),2.)<1.;
        vec2 d=abs(fract(p)-.5);
        float edge=stone?max(d.x,d.y):d.x;
        float rim=smoothstep(.46,.49,edge);
        float tracer=1.-smoothstep(.01,.028,abs(edge-.5*(1.-power)));
        float vein=stone?abs(sin(p.x*12.+sin(p.y*19.)+sin(p.y*4.))):
          abs(sin(p.y*6.+clock+sin(p.x*23.)));
        vec3 danger=stone?vec3(1.,.165,.024):vec3(.88,.067,.63);
        vec3 color=hot?mix(danger,vec3(1.,.83,.38),.7*tracer+.44*rim):vec3(.09,1.,.75);
        float alpha=hot?.28+.22*power+.27*rim+.29*tracer+.15*(1.-vein):.088+.31*rim;
        gl_FragColor=vec4(color,alpha);
        #include <colorspace_fragment>
      }`});
  const grid=new Mesh(new Plane(32,32).rotateX(-PI/2),mat);
  grid.visible=false;scene.add(grid);
  let stone,site,heading,age,beat,count,interval;
  function local(p){
    const dx=p.x-site.x,dz=p.z-site.z;
    return [dx*cos(heading)-dz*sin(heading),dx*sin(heading)+dz*cos(heading)];
  }
  function launch(arena,player,boss,bearing,rage){
    site=arena;heading=bearing;age=beat=0;
    stone=uniforms.stone.value=arena.id==="rhino";
    count=(stone?1:2)+Number(rage);
    interval=stone?1.15:1.03;
    uniforms.origin.value=local(player);
    uniforms.stride.value=stone?4.6:3.8;
    uniforms.radius.value=site.r;
    uniforms.phase.value=uniforms.power.value=uniforms.clock.value=0;
    grid.position.set(site.x,.133,site.z);
    grid.rotation.y=heading;grid.visible=true;
  }
  function tick(dt,player,airborne,hurt,reduced){
    if(!grid.visible)return;
    age+=dt;
    if(age>=interval){
      const [u,v]=local(player),[x,z]=uniforms.origin.value,w=uniforms.stride.value;
      const lane=floor((u-x)/w+.5),row=stone?floor((v-z)/w+.5):0;
      const dangerous=(lane+row+beat)%2===0;
      age-=interval;
      if(++beat>=count)grid.visible=false;
      if(dangerous&&!(airborne&&stone))hurt(stone?35:26,site.x,site.z);
    }
    uniforms.phase.value=beat;
    uniforms.power.value=reduced?.48:age/interval;
    uniforms.clock.value=reduced?0:age*4.4;
  }
  return {launch,tick,clear(){grid.visible=false;},
    get hint(){return !grid.visible?"":stone?"Quake · Jump or find a green tile":"Aurora · Follow the green lanes";}};
}
