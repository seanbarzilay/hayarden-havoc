import {Ar as Standard, Le as Geometry, se as Attribute, lr as Instances,
  Be as Transform, Zt as Color, zn as Shader, ti as Plane} from "./three.js";
import {waterDetail,waterOverlay} from "./lake.js";

const {sin,cos,PI,max,min,hypot,atan2}=Math;
const sides=[-1,1],water=.035;
const clamp=t=>min(1,max(0,t)),ease=t=>clamp(t)**2*(3-2*clamp(t));

// Metres and headings from +Z. Keep the two foreground families in the gaps
// between reed beds as seen from the Watering hole and Kofer pond landings.
const hippos=[
  [-139,1450.2,2.18,1.09],[-134.6,1451.3,3.91,.65],[-141,1455,4.24,.97],
  [-177,1517,4.08,1.04],[-171,1520,5.42,.94],
  [-467,1791,2.63,1],[-470,1794,2.12,.68],[-484,1820,4.48,1.07],
  [-533.7,2069.6,2.36,1.03],[-537.1,2071,1.7,.61],[-527.1,2074.8,3.85,1.09]
];
const flocks=[
  [-143.6,1446.5,.12],[-130,1448.6,.38],[-180,1508,1.55],[-125,1565,2.67],
  [-463,1811,1.55],[-495,1817,-.65],
  [-532.3,2064.7,.06],[-518.6,2074.6,-.36]
];
const birds=[];
for(const [x,z,a] of flocks){
  for(const [u,v,yaw] of [[-3,.5,1.26],[-1.8,-.86,2],[-1.46,1.31,2.26],
    [.11,.37,-1.87],[1.46,-.83,-2.36],[2.73,.57,-1.51],
    [-.22,2.23,.87],[1.75,1.83,1.26],[3.74,2.35,2.42]]){
    birds.push([x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),yaw-a+.24*sin(x+v),.96+.1*cos(z+u)]);
  }
}

// Loft a sequence of elliptical sections [y,z,width,height,colour] in the
// sagittal plane. A curved tube follows the local tangent instead of +Z.
function sculpt(compact){
  const pos=[],rgb=[],indices=[],tint=new Color();
  function loft(color,rows,x=0,sides=12,curved=false){
    const n=compact?max(5,sides-4):sides,base=pos.length/3;
    for(let i=0;i<rows.length;i++){
      const [y,z,w,h=w,c=color]=rows[i];
      const a=rows[max(0,i-1)],b=rows[min(i+1,rows.length-1)];
      const angle=curved?atan2(b[0]-a[0],b[1]-a[1]):0;
      tint.setHex(c);
      for(let j=0;j<n;j++){
        const t=2*PI*j/n,r=h*cos(t);
        pos.push(x+w*sin(t),y+r*cos(angle),z-r*sin(angle));
        rgb.push(tint.r,tint.g,tint.b);
        const p=base+i*n+j,q=base+i*n+(j+1)%n;
        if(i)indices.push(p-n,p,q-n,q-n,p,q);
        if(j&&j<n-1){
          if(!i)indices.push(base,p,q);
          if(i===rows.length-1)indices.push(base+i*n,q,p);
        }
      }
    }
  }
  function oval(c,x,y,z,w,h,d,n=8){
    const rows=[],steps=compact?4:6;
    for(let i=0;i<=steps;i++){
      const a=PI*(i/steps-.5);
      rows.push([y,z+d*sin(a),w*cos(a),h*cos(a)]);
    }
    loft(c,rows,x,n);
  }
  function finish(){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(pos,3));
    g.setAttribute("color",new Attribute(rgb,3));
    g.setIndex(indices);g.computeVertexNormals();
    return g;
  }
  return {loft,oval,finish};
}

const black=0x1c1923,ivory=0xffedc6;
function hippoModel(compact){
  const body=sculpt(compact),head=sculpt(compact),jaw=sculpt(compact),ear=sculpt(compact);
  const hide=0x786566,fold=0x58494e,cheek=0x976e69,lip=0xbb8077,gum=0xa94551;
  body.loft(hide,[[0,-1.46,.1,.12],[0,-1.39,.35,.36],[0,-1.22,.56,.57],
    [-.02,-.9,.71,.72],[-.03,-.4,.78,.78],[0,.16,.76,.75],[.01,.47,.71,.705],
    [.01,.61,.66,.65,fold],[.03,.66,.68,.65],[.035,.8,.62,.57],
    [.04,.86,.55,.53,fold],[.04,.93,.55,.52],[.05,1.17,.3,.35]],0,24);
  // Upper and lower jaws hinge independently. The mouth seam lies at y=0.
  head.loft(hide,[[.03,-.42,.21,.23],[.08,-.24,.41,.33],[.13,.01,.49,.34],
    [.16,.18,.445,.29],[.13,.36,.36,.206,cheek],[.13,.5,.39,.184,cheek],
    [.145,.67,.484,.2,cheek],[.14,.83,.475,.18,lip],[.116,.944,.382,.129,lip],
    [.105,1.003,.2,.08,lip]],0,20);
  head.oval(gum,0,-.021,.52,.395,.067,.47,16);
  head.oval(0x622e3a,0,-.054,.46,.288,.054,.398,16);
  jaw.loft(cheek,[[-.04,-.23,.28,.18],[-.065,.03,.454,.234],[-.14,.31,.36,.145],
    [-.154,.64,.406,.141],[-.137,.824,.417,.122,lip],[-.115,.94,.256,.084,lip]],0,16);
  jaw.oval(gum,0,-.047,.551,.377,.054,.392,14);
  jaw.oval(0x592737,0,.072,.147,.297,.208,.136,14);
  jaw.oval(0xe68286,0,-.024,.485,.273,.059,.341,12);
  for(const s of sides){
    head.oval(cheek,s*.35,.077,.145,.142,.215,.284,12);
    head.oval(hide,s*.311,.366,.112,.139,.15,.163,12);
    head.oval(fold,s*.364,.411,.196,.079,.074,.071);
    head.oval(0x452c22,s*.378,.419,.212,.063,.055,.065);
    head.oval(black,s*.389,.422,.23,.048,.042,.053);
    head.oval(ivory,s*.404,.44,.269,.011,.011,.01);
    head.oval(cheek,s*.254,.293,.78,.133,.11,.143,12);
    head.oval(fold,s*.262,.338,.84,.093,.067,.094,10);
    head.oval(black,s*.267,.347,.861,.066,.054,.077);
    if(!compact)for(let i=0;i<10;i++){
      const a=.27+i*.111;
      head.oval(0x825453,s*.465*sin(a),.098+.036*sin(i*8),.756+.258*cos(a),.01,.012,.01,6);
    }
    jaw.loft(ivory,[[-.092,.71,.059],[.032,.755,.058],[.121,.754,.044],
      [.204,.71,.026],[.229,.673,.005]],s*.307,9,true);
    head.loft(ivory,[[.037,.689,.054],[-.083,.71,.043],[-.145,.742,.011]],s*.368,8,true);
    jaw.oval(ivory,s*.107,.004,.884,.057,.061,.037);
  }
  ear.loft(hide,[[0,0,.054],[.107,-.025,.112,.069],[.173,-.01,.093,.052],
    [.21,.029,.036,.023]],0,10,true);
  ear.oval(0xc88786,0,.131,.031,.076,.064,.025);
  return {body:body.finish(),head:head.finish(),jaw:jaw.finish(),ear:ear.finish()};
}

const pink=0xff9baf;
function flamingoModel(compact){
  const body=sculpt(compact),legs=sculpt(compact),tucked=sculpt(compact),head=sculpt(compact);
  body.loft(0xffb8c4,[[.03,-.406,.024,.018],[.045,-.234,.138,.113],
    [0,-.076,.173,.162],[0,.119,.175,.172],[.014,.212,.128,.126],[.04,.29,.043,.059]],0,16);
  for(const s of sides){
    body.loft(0xf95875,[[.028,-.386,.01,.016,black],[.036,-.246,.044,.071,black],
      [.014,-.176,.071,.119],[.012,.008,.087,.147],[.016,.147,.051,.083,0xff91a0],
      [.004,.189,.016,.036,pink]],s*.115);
    // Overlapping pink coverts leave a flash of black flight feathers.
    for(let i=0;i<(compact?3:6);i++){
      const f=i/(compact?2:5);
      body.loft(i%2?0xff899b:0xffa0ae,[[.026-.136*f,-.301+.203*f,.006,.005],
        [.085-.121*f,-.15+.12*f,.044,.04],[.084-.069*f,.038+.058*f,.043,.04],
        [.026,.16,.008,.012]],s*(.142+.028*sin(PI*f)),8);
    }
    head.oval(0xfff0d0,.067*s,.012,.031,.012,.023,.024);
    head.oval(0xe69926,.075*s,.013,.035,.009,.014,.014);
    head.oval(black,.081*s,.014,.036,.007,.01,.009);
  }
  head.oval(0xffc5c7,0,0,0,.08,.084,.099,12);
  head.loft(0xffd5c4,[[.006,.046,.051,.043],[-.007,.104,.046,.036],
    [-.027,.151,.04,.044,0xff9198],[-.047,.169,.039,.041,black],
    [-.095,.18,.027,.029,black],[-.132,.186,.012,.007,black]],0,10,true);
  function leg(g,x,lift){
    const rows=lift?[[.66,0,.022],[.441,-.175,.014],[.419,-.191,.024],
      [.421,-.156,.014],[.476,.176,.012],[.502,.25,.021]]:
      [[.66,0,.022],[.392,-.065,.014],[.36,-.072,.024],[.33,-.071,.014],[-.13,.041,.012]];
    g.loft(0xe86b79,rows,x,8,true);
  }
  leg(legs,-.067,false);leg(legs,.067,false);
  leg(tucked,-.067,false);leg(tucked,.067,true);
  return {body:body.finish(),legs:legs.finish(),tucked:tucked.finish(),head:head.finish()};
}

// Equal-length vertebral runs from breast to skull. Blend adjacent poses so
// the S uncoils before the flamingo turns its bill upside down to filter feed.
function neckModel(compact){
  const tips=[],keys=[
    [.5,.85,1.32,1.84,2.2,2.31,2.22,1.89,1.53,1,.37,-.06],
    [.3,.47,.82,1.27,1.65,1.8,1.7,1.28,.83,.27,-.21,-.76],
    [.21,.14,.32,.52,.67,.6,.26,-.12,-.53,-.88,-1.27,-1.71],
    [-.1,-.35,-.65,-.95,-1,-1,-1,-1,-.95,-.84,-.76,-.58]
  ];
  const [geometry,...poses]=keys.map(angles=>{
    const g=sculpt(compact),rows=[[0,0,.083]];
    let y=0,z=0;
    for(const a of angles){
      y+=.081*sin(a);z+=.081*cos(a);
      rows.push([y,z,.037+.032/rows.length]);
    }
    tips.push({y,z});
    g.loft(pink,rows,0,10,true);
    return g.finish();
  });
  for(const attr of ["position","normal"])geometry.morphAttributes[attr]=poses.map(g=>g.attributes[attr]);
  return {geometry,tips};
}

// Let the wake expand across the same ripples as the rest of the pond.
// The dark trough sits just behind the bright shoulder of each outgoing ring.
function rippleMaterial(){
  const material=new Shader({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 p, pondPoint;
      varying vec3 wave;
      void main(){
        p=uv*2.-1.;
        wave=instanceColor;
        vec4 vertex=instanceMatrix*vec4(position,1.);
        pondPoint=vertex.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vertex;
      }`,
    fragmentShader:`
      varying vec2 p, pondPoint;
      varying vec3 wave;
      uniform vec3 foamTint;
      uniform sampler2D foamMap;
      void main(){
        vec4 water=texture2D(foamMap,pondPoint*.61-wave.x*vec2(.024,.015));
        float r=length(p);
        float rim=sin(24.*r-wave.x+dot(water.rg-.5,vec2(3.6,2.4)));
        float ring=smoothstep(.14,.39,r)*(1.-smoothstep(.56,1.,r))
                   *(1.-smoothstep(.06,.24,fwidth(r)));
        float crest=smoothstep(.45,1.,rim)*(.24+.52*water.a+.24*water.b);
        float trough=smoothstep(.12,.94,-rim);
        float shade=wave.z*(1.-smoothstep(.17,.68,r));
        vec3 color=mix(vec3(.005,.026,.031),foamTint,crest);
        gl_FragColor=vec4(color,wave.y*(shade+ring*(.46*crest+.25*trough)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.uniforms=waterOverlay(material);
  return material;
}

// Map the shared relief to each joint in its rest pose. Stretch the grain
// along the plumage, keeping it compact on the thicker, mottled hide.
function wadingMaterial(feathers){
  const material=new Standard({vertexColors:true,roughness:feathers ? .78 : .43});
  material.bumpMap=waterDetail(material);
  material.bumpScale=feathers ? .001 : .0024;
  material.onBeforeCompile=shader=>{
    shader.uniforms.pondGrain={value:feathers ? [3.4,1.23] : [1.31,1.07]};
    shader.vertexShader="uniform vec2 pondGrain;\n"+shader.vertexShader
      .replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vBumpMapUv=pondGrain*vec2(position.y+.62*position.x+.19*position.z,
                                  position.z-.78*position.x);
      `);
    shader.fragmentShader=shader.fragmentShader.replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      vec4 detail=texture2D(bumpMap,vBumpMapUv);
      float patches=texture2D(bumpMap,vBumpMapUv*vec2(.13,.115)).a-.5;
      float grain=.18*(detail.r-.5)+.25*(detail.a-.5)+.25*patches;
      // The wet margin tracks the actual waterline as a hippo surfaces
      // or a bird dips its bill. Break the edge where water beads up.
      float heightAbovePond=cameraPosition.y-(vViewPosition*mat3(viewMatrix)).y-.035;
      float wet=1.-smoothstep(.018,.21,heightAbovePond+.07*grain);
      diffuseColor.rgb*=(.93+grain-.066*detail.b)*(1.-.41*wet);
      roughnessFactor=mix(roughnessFactor-.27*grain,.17,wet);
    `);
  };
  return material;
}

export function createSafariPonds(scene,compact){
  const batches=[],reach=compact?74:116;
  const neck=neckModel(compact),weights={morphTargetInfluences:[0,0,0]};
  function batch(name,g,material,count){
    const mesh=new Instances(g,material,count);
    mesh.name="Safari "+name;
    if(g.morphAttributes.position)mesh.setMorphAt(0,weights);
    mesh.castShadow=mesh.receiveShadow=!material.transparent;
    mesh.visible=mesh.frustumCulled=false;
    mesh.count=0;scene.add(mesh);batches.push(mesh);
    return mesh;
  }
  function model(species,parts,count){
    const material=wadingMaterial(species==="flamingo");
    const meshes={};
    for(const [name,g] of Object.entries(parts)){
      meshes[name]=batch(species+" "+name,g,material,name==="ear"?count*2:count);
    }
    return meshes;
  }
  const hippo=model("hippo",hippoModel(compact),hippos.length);
  const flamingo=model("flamingo",{...flamingoModel(compact),neck:neck.geometry},birds.length);
  const ripples=batch("pond ripples",new Plane(2,2).rotateX(-PI/2),rippleMaterial(),2*(birds.length+hippos.length));
  const root=new Transform(),joint=new Transform(),skull=new Transform(),throat=new Transform(),wave=new Color();
  function place(mesh,parent,x,y,z,pitch=0,yaw=0,roll=0,node=joint){
    node.position.set(x,y,z);node.rotation.set(pitch,yaw,roll,"YXZ");node.updateMatrix();
    node.matrixWorld.multiplyMatrices(parent.matrixWorld,node.matrix);
    mesh.setMatrixAt(mesh.count++,node.matrixWorld);
  }
  function ripple(x,z,yaw,w,d,phase,power,shade){
    joint.position.set(x,water+.008,z);joint.rotation.set(0,yaw,0);joint.scale.set(w,1,d);
    joint.updateMatrix();joint.scale.setScalar(1);
    ripples.setColorAt(ripples.count,wave.setRGB(phase,power,shade));
    ripples.setMatrixAt(ripples.count++,joint.matrix);
  }
  function swim(i,t,alert){
    const [x,z,a,s]=hippos[i],phase=2.41*i;
    const idle=t*(.91+.14*cos(phase))+phase;
    const glide=.72*sin(idle*.32),yaw=a+.22*sin(.44*idle);
    const px=x+sin(a)*glide,pz=z+cos(a)*glide;
    const yawn=ease((cos(idle*.27-.67)-.86)/.14);
    const sink=(1-alert)*(1-yawn)*ease((sin(idle*.38)-.52)/.48);
    const bob=.036*sin(1.65*idle)-.31*sink;
    root.position.set(px,water,pz);root.scale.setScalar(s);root.rotation.y=yaw;root.updateMatrixWorld();
    place(hippo.body,root,0,-.39+bob,0,-.04-.065*yawn);
    const hinge=.135+bob+.259*yawn+.06*alert,look=.13*sin(.83*idle);
    place(hippo.head,root,0,hinge,.94,.04+.043*sin(idle)-1.04*yawn-.1*alert,look,0,skull);
    place(hippo.jaw,root,0,hinge,.94,.07+.043*sin(idle)+.19*yawn-.1*alert,look);
    for(const side of sides){
      const twitch=max(0,cos(1.93*idle+side))**26;
      place(hippo.ear,skull,.364*side,.31,-.12,-.51*twitch,.54*side,-side*(.53+.76*twitch));
    }
    ripple(px,pz,yaw,1.55*s,2.48*s,idle*3,.91,.65);
    ripple(px+sin(yaw)*1.52*s,pz+cos(yaw)*1.52*s,yaw,1.03*s,1.21*s,idle*4,.78,.52);
  }
  function wade(i,t,alert){
    const [x,z,a,s]=birds[i],phase=2.4*i+.58;
    const idle=t*(1+.15*sin(phase))+phase,tucked=i%5===2;
    const feed=tucked?0:ease((sin(.58*idle)-.23)/.52)*(1-alert);
    const sway=.008*sin(idle*2),turn=.24*sin(idle*.89)+feed*.23*cos(idle*3.4);
    root.position.set(x,water,z);root.scale.setScalar(s);root.rotation.y=a;root.updateMatrixWorld();
    place(tucked?flamingo.tucked:flamingo.legs,root,0,0,0);
    place(flamingo.body,root,0,.65+sway,0,.047*sin(idle)+feed*.14);
    const k=feed*3;
    for(let j=0;j<3;j++)weights.morphTargetInfluences[j]=max(0,1-Math.abs(k-j-1));
    flamingo.neck.setMorphAt(flamingo.neck.count,weights);
    place(flamingo.neck,root,0,.7+sway,.2,0,turn,0,throat);
    const n=min(2,Math.floor(k)),f=k-n,lo=neck.tips[n],hi=neck.tips[n+1];
    const y=lo.y+(hi.y-lo.y)*f,d=lo.z+(hi.z-lo.z)*f;
    place(flamingo.head,throat,0,y,d,.13+2.01*feed+.14*sin(idle*2.6)-alert*.28,
      (1-feed)*(.42*sin(idle*1.17)+alert*.54),0,skull);
    ripple(x,z,a,.54*s,.58*s,idle*3,.62,.54);
    if(feed>.89){
      const e=skull.matrixWorld.elements;
      ripple(e[12],e[14],a,.39*s,.39*s,idle*5,ease((feed-.89)/.11),.24);
    }
  }
  function update(sites,pose,eye,t,dog){
    for(let i=0;i<sites.length;i++){
      const [x,z]=sites[i];
      if((x-eye.x)**2+(z-eye.z)**2>reach*reach)continue;
      const alert=dog?ease((7-hypot(x-dog.x,z-dog.z))/4):0;
      pose(i,t,alert);
    }
  }
  return (eye,time,reduced,dog)=>{
    for(const mesh of batches)mesh.count=0;
    update(hippos,swim,eye,reduced?0:time,dog);
    update(birds,wade,eye,reduced?0:time,dog);
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      if(mesh.morphTexture)mesh.morphTexture.needsUpdate=true;
    }
  };
}
