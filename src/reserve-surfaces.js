import {Ar as Standard, en as DoubleSide, On as Basic, ti as Plane, lr as Instances, ne as Matrix} from "./three.js";
import {asphaltScan, asphaltNormal, roadField} from "./pavement.js";
import {rain} from "./rain.js";

// A few uneven trails of paired hoof impressions through the fine dust.
// This is material relief, independent of the live herd simulation.
const tracks=`
  float hoof(vec2 p) {
    p.x = abs(p.x)-.023;
    p.y += .16*p.x;
    float sole = length((p+vec2(.006*p.y,.0))*vec2(47.,17.));
    return smoothstep(.66,.98,sole)-.7*smoothstep(.98,1.29,sole)-.30;
  }
  float trail(vec2 p) {
    vec2 q=mat2(.84,.54,-.54,.84)*p;
    float stepNo=floor(q.y/.83);
    float offset=mod(stepNo,2.)-.5;
    q.x+=.4*sin(.58*q.y)+.28*offset;
    vec2 cell=floor(q/vec2(3.8,.83));
    vec2 stride=(fract(q/vec2(3.8,.83))-.5)*vec2(3.8,.83);
    vec3 seed=texture2D(streetNoise,(cell+.5)/256.).rgb-.5;
    stride+=seed.rg*vec2(.085,.28);
    stride.x+=.38*offset*stride.y;
    return hoof(stride)*smoothstep(-.33,.24,seed.b);
  }
`;

export function reserveGround({turf,asphalt,yard,noise},mode,compact) {
  const paved=mode==="drive", trail=mode==="shoulder";
  const material=new Standard({
    map:paved?asphalt.map:yard.map,
    normalMap:compact?null:asphalt.normalMap,
    color:paved?0xcfc9bb:0xf8d7a9,roughness:paved?.86:.98,
    ...(paved||trail ? {side:DoubleSide} : {})
  });
  material.customProgramCacheKey=()=>"reserve-"+mode;
  material.onBeforeCompile=shader=>{
    const ribbon=paved||trail;
    shader.uniforms.streetNoise={value:noise};
    shader.uniforms.reserveGrass={value:turf.map};
    shader.uniforms.reserveRain=rain;
    shader.vertexShader=(ribbon?"attribute vec2 crossRoad; varying vec2 shoulder;\n":"")+
      shader.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vMapUv = position.xz * vec2(.22727273,-.22727273);
        ${ribbon?"shoulder = crossRoad;":""}
      `);
    shader.fragmentShader=`
      uniform sampler2D streetNoise, reserveGrass;
      uniform bool reserveRain;
      ${ribbon?"varying vec2 shoulder;":""}
      ${ribbon||compact?"":tracks}
    `+shader.fragmentShader.replace("#include <map_fragment>",`
      vec2 p=vMapUv*vec2(4.4,-4.4);
      ${roadField}
      vec4 grains=texture2D(streetNoise,p*.22+district.rg*.36)-.5;
      vec2 sandUV=mat2(1.22,.65,-.65,1.22)*vMapUv+district.rg*.6;
      float wash=0.;
      ${ribbon?`
        float r=shoulder.y, lane=abs(shoulder.x);
        float edge=r-lane + .16*mottling.g+.076*grains.r;
        float tyres=abs(lane-min(r*.48,.83))+.11*district.g;
        wash=1.-smoothstep(.07,.34,abs(tyres));
        if(edge<0.)discard;
      `:""}
      ${paved?`
        ${asphaltScan}
        float drift=1.-smoothstep(.04,.39,edge+.22*district.a);
        diffuseColor.rgb*=mix(aggregate*(.96+grains.b*.26-.215*wash),
                              vec3(.262,.175,.101)*(.85+grains.r*.64),drift*.78);
      `:`
        vec3 clay=texture2D(map,sandUV).rgb;
        vec3 gravel=texture2D(map,vMapUv*3.4+district.bg).rgb;
        vec3 straw=texture2D(reserveGrass,vMapUv*2.-district.ga).rgb;
        float salt=grains.r*.28+grains.g*.16;
        float thatch=smoothstep(.035,.42,district.b+mottling.a*.41+salt);
        vec3 dirt=mix(clay,gravel,.39)*vec3(1.095,1.02,.94);
        float soil=.95+.27*district.a+.31*mottling.b+salt;
        ${ribbon?"soil*=1.-.13*wash-.17*smoothstep(.04,.38,-edge+.45);":
          compact?"":`float resolution=length(fwidth(p));
            if(resolution<.052)soil+=trail(p)*.9*(1.-smoothstep(.009,.052,resolution));`}
        diffuseColor.rgb*=mix(dirt,straw*vec3(.93,1.,.86),thatch*.62)*soil;
      `}
      if(reserveRain) diffuseColor.rgb*=vec3(.55,.61,.68)+mottling.g*.12;
    `).replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      if(reserveRain)roughnessFactor-=.22+.21*district.r;
      roughnessFactor-=wash*.09;
    `).replace("#include <normal_fragment_maps>",`
      #ifdef USE_NORMALMAP
        ${paved?asphaltNormal:"vec3 grain=texture2D(normalMap,sandUV).xyz*2.-1.;"}
        grain.xy*=${paved?".53":".32"};
        normal=normalize(tbn*grain);
      #endif
    `);
  };
  return material;
}

// Stretch the same timber grain along each rail or post rather than across
// its end. Sun-bleached tops and darkened feet survive in distant mip levels.
export function weatherRails(material,noise) {
  material.customProgramCacheKey=()=>"safari-rails";
  material.onBeforeCompile=shader=>{
    shader.uniforms.railNoise={value:noise};
    shader.uniforms.railRain=rain;
    shader.vertexShader="varying vec3 timber;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec3 pt=position*size;
      vec2 local=size.z>size.y ? vec2(pt.z,pt.x+pt.y) : vec2(pt.y,pt.z+pt.x);
      timber=vec3(local+instanceMatrix[3].xz,pt.y+instanceMatrix[3].y);
    `);
    shader.fragmentShader="varying vec3 timber; uniform sampler2D railNoise; uniform bool railRain;\n"+
      shader.fragmentShader.replace("#include <map_fragment>",`
        vec2 uv=timber.xy;
        vec3 coarse=texture2D(railNoise,uv*vec2(.008,.08)).rgb-.5;
        float fibre=texture2D(railNoise,uv*vec2(.044,.55)+coarse.r*.003).b-.5;
        float damp=1.-smoothstep(.08,.39,timber.z);
        diffuseColor.rgb*=.94+coarse.g*.38+.37*fibre-.36*damp;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.49,.40,.29),.22*smoothstep(.2,.48,coarse.b+fibre*.23));
        if(railRain)diffuseColor.rgb*=.65;
      `);
  };
}

// The cached sun map cannot follow the herd. A single instanced pass anchors
// their bellies and hooves beyond the moving sun map and in overcast light.
export function herdContact(parent,capacity) {
  const g=new Plane(2,2).rotateX(-Math.PI/2);
  const material=new Basic({color:0x0f100d,transparent:true,depthWrite:false});
  material.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec3 stamp;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      stamp=vec3(position.xz,instanceMatrix[1].y);
    `);
    shader.fragmentShader="varying vec3 stamp;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      float falloff=max(0.,1.-dot(stamp.xy,stamp.xy));
      diffuseColor.a*=stamp.z*falloff*falloff;
    `);
  };
  const shadow=new Instances(g,material,capacity*5),pose=new Matrix();
  shadow.name="Herd contact";
  shadow.frustumCulled=false;
  parent.add(shadow);
  return {
    begin(){shadow.count=0;},
    add(x,z,a,w,l,opacity) {
      const c=Math.cos(a),s=Math.sin(a);
      pose.set(c*w,0,s*l,x, 0,opacity,0,.092, -s*w,0,c*l,z, 0,0,0,1);
      shadow.setMatrixAt(shadow.count++,pose);
    },
    finish(){
      shadow.visible=shadow.count>0;
      if(shadow.visible)shadow.instanceMatrix.needsUpdate=true;
    }
  };
}
