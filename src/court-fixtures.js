import {
  Le as Geometry, se as Attribute, Zt as Color, ti as Plane, Ar as Standard,
  On as Basic, en as DoubleSide, tc as Additive
} from "./three.js";

const stone=[.88,0],cast=[.57,.37],brass=[.34,.65],iron=[.49,.58],oak=[.64,0];
const {PI,sin,cos}=Math;

// Rows are radius, height, albedo, finish and local firelight. Share vertices
// along the turned profiles so the rolled lips catch a continuous highlight.
function pedestal(far,litBowl=false){
  const xyz=[],rgb=[],surface=[],indices=[],tint=new Color();
  function turn(sides,rows,place){
    const start=xyz.length/3;
    for(let i=0;i<rows.length;i++){
      const [r,y,ink,finish=brass,heat=0]=rows[i];
      const bounce=litBowl?.011*Math.max(0,y)**2:0;
      for(let j=0;j<sides;j++){
        const a=j*2*PI/sides,x=r*sin(a),z=r*cos(a);
        if(place)xyz.push(...place(x,y,z,j,i));
        else xyz.push(x,y,z);
        tint.setHex(ink);
        rgb.push(tint.r,tint.g,tint.b);
        surface.push(...finish,heat+bounce);
        if(i){
          const k=start+i*sides+j,l=start+i*sides+(j+1)%sides;
          indices.push(k-sides,l-sides,k,l-sides,l,k);
        }
      }
    }
    if(rows.at(-1)[0]<.01){
      const end=xyz.length/3-sides;
      for(let j=1;j<sides-1;j++)indices.push(end,end+j,end+j+1);
    }
  }
  function finish(){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(xyz,3));
    g.setAttribute("color",new Attribute(rgb,3));
    g.setAttribute("alloy",new Attribute(surface,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  // Keep the broad colour breaks at distance. The mortar, flutes and
  // narrow rolled lips fall below a pixel from the next venue.
  if(far)turn(8,[
    [.648,-.036,0x494639,stone],[.61,.146,0x9a8c75,stone],[.5,.173,0x50483c,stone],
    [.536,.222,0xc5b79f,stone],[.413,.365,0xa29175,stone],[.371,.373,0x6e4d2b],
    [.375,.417,0xd6b56f],[.314,.456,0x443c2a],[.303,.52,0x40615e,cast],
    [.262,1.196,0x2d4b52,cast],[.308,1.251,0xc99d55],[.223,1.35,0x65442b]
  ]);
  else {
    // Two courses of limestone, a recessed mortar joint and a darker foot.
    turn(8,[
      [.652,-.036,0x423e32,stone],[.642,.105,0x766c54,stone],[.599,.152,0xb2a387,stone],
      [.501,.159,0x675643,stone],[.498,.177,0x50483c,stone],[.537,.19,0x99896f,stone],
      [.534,.234,0xc5b79f,stone],[.452,.334,0xa8987e,stone],[.432,.36,0xd5c5ae,stone],
      [.323,.368,0x71634b,stone]
    ]);
    // Flutes die away underneath the polished shoulders and foot ring.
    turn(16,[
      [.378,.36,0x5a4730],[.377,.398,0xb18547],[.359,.424,0xe7c57d],
      [.32,.438,0x473e2d],[.316,.488,0x364749,cast],[.302,.55,0x4e6966,cast],
      [.264,1.151,0x31565a,cast],[.275,1.216,0x253331,cast],
      [.303,1.226,0x947039],[.312,1.257,0xe1b678],[.297,1.277,0x78502b],
      [.229,1.323,0x36352c],[.212,1.353,0xae773d]
    ],(x,y,z,j)=>{
      const flute=(y===.55||y===1.151)&&j%2 ? .874 : 1;
      return [x*flute,y,z*flute];
    });
  }
  // Raised lozenges lock into the eight ribs instead of hovering over them.
  for(let i=0;i<8;i++){
    const a=i*PI/4,s=sin(a),c=cos(a);
    turn(4,far?[[.081,.274,0xb17d38],[.002,.316,0xd4a969]]:
      [[.087,.241,0x56371c],[.067,.292,0xe2b973],[.006,.319,0xaf7635]],
      (x,y,z)=>[c*x+s*(y+.085*z),.862-z*1.32,c*(y+.085*z)-s*x]);
  }
  return {turn,finish};
}

function brazier(far=false){
  const {turn,finish}=pedestal(far,true);
  turn(far?8:16,far?[
    [.209,1.321,0x5a4126],[.405,1.477,0x56402d,iron],[.49,1.625,0x473328,iron],
    [.506,1.697,0xd79c4c,brass,.23],[.001,1.644,0x1f1c1a,iron,2.3]
  ]:[
    [.186,1.321,0x412d22],[.269,1.361,0x826043],[.347,1.411,0x4f392d,iron],
    [.439,1.518,0x544632,iron],[.466,1.616,0x302c28,iron],
    [.507,1.631,0x9b6638,brass,.05],[.514,1.678,0xd29c59,brass,.1],
    [.497,1.701,0xe4bd7a,brass,.28],[.451,1.698,0x4f3b2d,iron,.55],
    [.413,1.645,0x251e1c,iron,.97],[.001,1.646,0x1f1c1a,iron,2.3]
  ]);
  // Tapered copper straps follow the bowl and curl in over the coals.
  const curve=far?[.493,.506,.451]:[.286,.451,.513,.494,.451];
  for(let i=0;i<8;i++){
    const a=i*PI/4,s=sin(a),c=cos(a);
    turn(3,far?[
      [.028,1.651,0x8b552d],[.05,1.775,0xc38f45,brass,.2],[.002,1.913,0xffda93,brass,.26]
    ]:[
      [.031,1.367,0x815128],[.039,1.511,0xb6894a],[.033,1.692,0xd6a45f,brass,.07],
      [.051,1.771,0xb78043,brass,.16],[.002,1.913,0xffda93,brass,.26]
    ],(x,y,z,j,row)=>{
      const d=curve[row]+.65*z;
      return [x*c+d*s,y,d*c-x*s];
    });
  }
  return finish();
}

function standard(far=false){
  const {turn,finish}=pedestal(far);
  turn(6,far?[
    [.214,1.336,0xba8c53],[.091,1.484,0x4e3828,iron],[.076,1.651,0x9c6738],
    [.074,4.755,0x493022,oak],[.106,4.802,0xc39850],[.065,4.915,0x664522],
    [.132,5.036,0xcd9954],[.002,5.5,0xffe4a9]
  ]:[
    [.231,1.335,0x936336],[.207,1.38,0xddbb77],[.128,1.403,0x6a4222],
    [.108,1.473,0x493928,iron],[.102,1.588,0x544233,iron],[.117,1.61,0xc99a50],
    [.103,1.65,0xeac97d],[.079,1.662,0x462b1c,oak],[.074,4.45,0x6b4933,oak],
    [.096,4.464,0xd4a660],[.096,4.51,0x906330],[.081,4.537,0x503521,oak],
    [.079,4.759,0x493022,oak],[.107,4.797,0xd9a657],[.1,4.86,0x6c4529],
    [.062,4.921,0xd9a657],[.136,5.016,0xc79242],[.101,5.147,0xd2a867],
    [.002,5.5,0xffe4a9]
  ]);
  turn(far?4:6,far?[
    [.012,-.929,0x8b5b2a],[.073,-.837,0xd5a767],[.046,-.764,0x875326],
    [.046,.764,0x875326],[.073,.837,0xd5a767],[.012,.929,0x8b5b2a]
  ]:[
    [.002,-.938,0x805526],[.082,-.86,0xfad589],[.065,-.777,0x6a482b],
    [.045,-.755,0xd6a759],[.045,.755,0xd6a759],[.065,.777,0x6a482b],
    [.082,.86,0xfad589],[.002,.938,0x805526]
  ],(x,y,z)=>[y,4.66-x,z]);
  return finish();
}

function nearFade(shader){
  shader.fragmentShader=shader.fragmentShader.replace("#include <clipping_planes_fragment>",
    `#include <clipping_planes_fragment>
    float stipple=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    if(smoothstep(2.6,4.4,length(vViewPosition))<=stipple)discard;`);
}

function postFinish(noise,light){
  const mat=new Standard({vertexColors:true});
  mat.customProgramCacheKey=()=>"court-casting";
  mat.onBeforeCompile=shader=>{
    nearFade(shader);
    shader.uniforms.courtNoise={value:noise};
    shader.uniforms.coalLight={value:light};
    const vary="varying vec3 vAlloy; varying vec3 vCast;\n";
    shader.vertexShader=vary+"attribute vec3 alloy;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>",`#include <begin_vertex>
      vAlloy=alloy;
      vCast=position+instanceMatrix[3].xyz;`);
    shader.fragmentShader=vary+"uniform sampler2D courtNoise; uniform vec3 coalLight;\n"+
      shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
        float patina=texture2D(courtNoise,(vCast.xy-.72*vCast.z)*.034).r;
        float grit=texture2D(courtNoise,(vCast.xy-.71*vCast.z)*.68).r+
          texture2D(courtNoise,(vCast.zy+.56*vCast.x)*.49).g-1.;
        float wear=patina-.5+.28*grit;
        float mottling=smoothstep(.13,.46,wear);
        float stone=smoothstep(.77,.86,vAlloy.x);
        float oxide=mottling*smoothstep(.1,.3,vAlloy.y);
        diffuseColor.rgb*=.96+(.28+.29*stone)*wear+(.25+.31*stone)*grit;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.033,.124,.106),oxide*.47);
        float relief=(.00039+.00165*stone)*grit+.00062*wear;`)
      .replace("#include <roughnessmap_fragment>",`
        float roughnessFactor=clamp(vAlloy.x+.174*grit+.16*oxide,.22,.96);`)
      .replace("#include <metalnessmap_fragment>",`
        float metalnessFactor=vAlloy.y*(1.-oxide*.65);`)
      .replace("#include <normal_fragment_maps>",`
        vec3 tx=dFdx(-vViewPosition),ty=dFdy(-vViewPosition);
        vec3 nx=cross(ty,normal),ny=cross(normal,tx);
        float det=dot(tx,nx);
        normal=normalize(normal-sign(det)*(dFdx(relief)*nx+dFdy(relief)*ny)/max(abs(det),1e-9));
        totalEmissiveRadiance+=coalLight*vAlloy.z*(.94+.56*wear+grit*.47);`);
  };
  return mat;
}

// Keep the existing five independently swaying tongues and hot centre.
// Face each narrow strip toward the camera while retaining its tilted axis.
function flame(noise,clock,halo){
  const mat=new Basic({toneMapped:false,transparent:true,depthWrite:false});
  if(halo)mat.blending=Additive;
  mat.customProgramCacheKey=()=>halo?"court-embers":"court-flames";
  mat.onBeforeCompile=shader=>{
    const vary="varying vec4 vTongue;\n";
    shader.uniforms.courtNoise={value:noise};
    shader.uniforms.drift=clock;
    shader.vertexShader=vary+shader.vertexShader.replace("#include <project_vertex>",`
      vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,position.y,0.,1.);
      mvPosition.x+=position.x*length(instanceMatrix[0].xyz);
      gl_Position=projectionMatrix*mvPosition;
      vTongue=vec4(uv.x*2.-1.,uv.y,dot(instanceMatrix[3].xz,vec2(.32,-.51)),length(mvPosition.xyz));`);
    shader.fragmentShader=vary+"uniform float drift; uniform sampler2D courtNoise;\n"+
      shader.fragmentShader.replace("#include <color_fragment>",`
        float x=vTongue.x,h=vTongue.y;
        float fade=smoothstep(2.6,4.4,vTongue.w);
        ${halo?`
          float radius=length(vec2(x,(h-.391)*1.76));
          float falloff=max(0.,1.-radius);
          diffuseColor.a=fade*falloff*falloff*.53;
        `:`
          vec2 point=vec2(x*.012,h*.014-drift*.019)+vTongue.z;
          vec3 roll=texture2D(courtNoise,point).rgb-.5;
          vec3 curl=texture2D(courtNoise,point*vec2(3.7,2.45)).rgb-.5;
          float side=abs(x+(.27+.66*h)*roll.x+.16*curl.z);
          float width=.69-.75*h+.32*roll.y+.19*curl.x;
          float hot=width-side;
          diffuseColor.a=fade*smoothstep(-.09,.132,hot)*(1.-smoothstep(.77,1.,h));
          vec3 rim=diffuse*diffuse*1.13,body=diffuse*1.78;
          diffuseColor.rgb=mix(rim,body,smoothstep(-.02,.41,hot));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.97,.84),smoothstep(.33,.69,hot+.08*roll.z));
        `}`);
  };
  return mat;
}

// Only the solid shapes are common. Flame colour, drift and light follow
// the fight in this particular arena, independently of its neighbours.
let shapes;
export function courtFixtures(noise,cloth){
  shapes??={lantern:brazier(),standard:standard(),farLantern:brazier(true),farStandard:standard(true),
    tongue:new Plane(2.63,1.17),halo:new Plane(3.85,1.85)};
  const clock={value:0},light=new Color();
  const solid=postFinish(noise,light),silk=new Standard({map:cloth,side:DoubleSide,alphaTest:.4,roughness:.87});
  silk.onBeforeCompile=nearFade;
  silk.customProgramCacheKey=()=>"court-silk";
  const fire=flame(noise,clock,false),cores=flame(noise,clock,true);
  cores.color=fire.color;
  function update(t,lit){
    clock.value=t;
    if(lit)light.copy(fire.color).multiplyScalar(.92+.08*sin(12*t));
    else light.setHex(0);
  }
  return {...shapes,solid,silk,fire,cores,update};
}
