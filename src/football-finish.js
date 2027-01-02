import {Ar as Standard,en as DoubleSide,En as Linear,os as Repeat} from "./three.js";
import {roadField} from "./pavement.js";
import {wetPavement} from "./rain.js";

// Only the irregular shoe marks and old surface repairs need a painted map.
// All of the linework below stays in metres, even during the preview stream.
function wearMap(c,w,h){
  let seed=348394147;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  c.fillStyle="#fff";c.fillRect(0,0,w,h);
  c.lineCap="round";
  for(let i=0;i<780;i++){
    const goal=random()<.42;
    const x=w*(goal?.25+.50*random():random());
    const y=h*(goal?(i%2?.11:.89)+.15*(random()-.5):random());
    c.save();c.translate(x,y);c.rotate(random()*Math.PI*2);
    c.strokeStyle=i%4?"#392d231d":"#27251f36";
    for(let j=0;j<3;j++){
      c.lineWidth=.3+random()*1.1;
      c.beginPath();c.arc(0,0,3+j+random()*8,0,.2+random()*1.4);c.stroke();
    }
    c.restore();
  }
  for(let i=0;i<19;i++){
    let x=w*random(),y=h*random(),angle=random()*6.28;
    c.beginPath();c.moveTo(x,y);
    for(let j=0;j<23;j++){
      angle+=random()-.5;
      x+=Math.cos(angle)*5;y+=Math.sin(angle)*5;
      c.lineTo(x+random()*3,y+random()*3);
    }
    c.strokeStyle="#49453c14";c.lineWidth=2.5;c.stroke();
    c.strokeStyle="#39353251";c.lineWidth=.72;c.stroke();
  }
}

function courtMaterial(pitch,paint,noise,asphalt,clock){
  const map=paint(768,1344,wearMap);
  map.colorSpace=Linear;
  const floor=new Standard({map,roughness:.82});
  floor.customProgramCacheKey=()=>"park-hardcourt";
  floor.onBeforeCompile=shader=>{
    shader.uniforms.streetNoise={value:noise};
    // The street loader replaces the image in each texture when it sharpens.
    shader.uniforms.aggregateMap={value:asphalt.map};
    shader.uniforms.aggregateNormal={value:asphalt.normalMap};
    shader.fragmentShader=`
      uniform sampler2D streetNoise, aggregateMap, aggregateNormal;
      float courtBand(float distanceToLine,float halfWidth) {
        // Integrate a finite-width stripe over the projected pixel.
        float aa=max(.001,.55*fwidth(distanceToLine));
        return clamp((halfWidth + aa - abs(distanceToLine))/(2.*aa),0.,min(1.,halfWidth/aa));
      }
    `+shader.fragmentShader.replace("#include <map_fragment>",`
      vec2 p=(vMapUv-.5)*vec2(${pitch.width},${pitch.length});
      ${roadField}
      vec2 bound=vec2(${pitch.touch},${pitch.end});
      vec2 inset=bound-abs(p);
      float border=min(inset.x,inset.y);
      float inside=smoothstep(-.018,.018,border);
      float goalArc=length(vec2(max(abs(p.x)-1.5,0.),inset.y))-5.;
      float centre=length(p), spot=length(vec2(p.x,inset.y-5.));
      float lines=max(courtBand(centre-3.,.0475),courtBand(p.y,.0475));
      lines=max(lines,max(courtBand(goalArc,.0475),courtBand(length(inset)-.45,.0475)));
      lines=max(lines,max(courtBand(centre,.14),courtBand(spot,.135)));
      lines=max(courtBand(border,.0475),lines*inside);

      vec2 grainUV=p*.47+vec2(.21,.08);
      float mineral=texture2D(aggregateMap,grainUV).g;
      float grit=texture2D(streetNoise,p*.49).r-.5;
      float dust=texture2D(streetNoise,p*.061+district.bg*.14).g-.5;
      float shoe=texture2D(map,vMapUv).r;
      float edgeDirt=1.-smoothstep(-.63,.16,border+.18*mottling.a);
      float mouth=1.-smoothstep(.7,3.7,length(vec2(p.x,inset.y-1.2)));
      float polish=max(mouth,1.-smoothstep(.15,2.9,centre))*.72;
      float wear=clamp((mineral-.13)*1.38+grit*.33+dust*.18+mottling.g*.17+district.a*.18,-.47,.39);
      float flakes=smoothstep(.16,.48,dust*.54+grit*.83+.33*mottling.b+.145*polish);
      vec3 acrylic=mix(vec3(.054,.159,.167),vec3(.031,.092,.12),step(goalArc,0.));
      vec3 base=mix(vec3(.31,.288,.238),acrylic,inside);
      base=mix(base,vec3(.26,.254,.216),inside*clamp(.05+polish*.28+.15*district.r+.3*flakes,0.,.7));
      vec2 grooves=abs(fract(p/vec2(3.7,3.9)+.5)-.5)*vec2(3.7,3.9);
      float joint=max(courtBand(grooves.x,.008),courtBand(grooves.y,.008));
      vec3 rolled=mix(base,vec3(.83,.805,.71),lines*(.94-.68*flakes));
      diffuseColor.rgb=rolled*(1.+wear)*(1.-joint*(.34-.23*lines))*(1.-edgeDirt*.29)*shoe;
    `).replace("#include <normal_fragment_maps>",`
      vec2 pebble=texture2D(aggregateNormal,grainUV).xy*2.-1.;
      normal=normalize(normal+mat3(viewMatrix)*vec3(pebble.x,0.,-pebble.y)*(.27-.09*lines));
    `);
    wetPavement(shader,clock,false);
  };
  return floor;
}

function goalNet(masonry){
  const net=new Standard({map:masonry,roughness:.96,transparent:true,side:DoubleSide,
    depthWrite:false});
  net.forceSinglePass=true;
  net.customProgramCacheKey=()=>"park-goal-net";
  net.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`
      vec2 grid=vMapUv;
      vec2 span=max(fwidth(grid),vec2(.001));
      vec2 strand=abs(fract(grid+.5)-.5);
      vec2 fiber=clamp((.042+.5*span-strand)/span,vec2(0.),min(vec2(1.),.084/span));
      // A distant square contains a fixed amount of cord. Converge to
      // that coverage instead of dropping an entire net below alphaTest.
      fiber=mix(fiber,vec2(.084),smoothstep(vec2(.4),vec2(1.),span));
      float mesh=fiber.x+fiber.y-fiber.x*fiber.y;
      float stain=texture2D(map,grid*.0625).g;
      diffuseColor=vec4(vec3(.82,.806,.712)*(.74+.69*stain),mesh);
    `);
  };
  return net;
}

// A truncated icosahedron has twelve pentagons and twenty hexagons. Store
// each face normal divided by its plane distance. The two highest dot
// products give the visible panel and its distance from the nearest seam.
function ballPlanes(){
  const nodes=[],phi=(1+Math.sqrt(5))/2;
  for(const a of [-1,1])for(const b of [-phi,phi])nodes.push([0,a,b],[a,b,0],[b,0,a]);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const faces=nodes.map(n=>n.map(v=>3*v/(2*dot(n,n)+phi)));
  for(let i=0;i<12;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){
    const a=nodes[i],b=nodes[j],c=nodes[k];
    if(dot(a,b)<1||dot(a,c)<1||dot(b,c)<1)continue;
    const n=a.map((v,m)=>v+b[m]+c[m]),d=dot(n,a);
    faces.push(n.map(v=>v/d));
  }
  return faces;
}

function leather(paint){
  let relief;
  const map=paint(512,256,(ctx,w,h)=>{
    const faces=ballPlanes(),image=ctx.createImageData(w,h);
    relief=ctx.createImageData(w,h);
    let seed=17249;
    for(let i=0;i<h;i++)for(let j=0;j<w;j++){
      const lat=Math.PI*(i+.5)/h,lon=2*Math.PI*(j+.5)/w;
      const x=-Math.cos(lon)*Math.sin(lat),y=Math.cos(lat),z=Math.sin(lon)*Math.sin(lat);
      let best=-2,next=-2,id=0;
      for(let m=0;m<faces.length;m++){
        const n=faces[m],d=x*n[0]+y*n[1]+z*n[2];
        if(d>best){next=best;best=d;id=m;}else if(d>next)next=d;
      }
      const gap=best-next,joint=Math.min(1,gap/.006),edge=Math.min(1,gap/.017);
      const tint=id>=12?0xfff5dc:gap<.012?0xce6629:0x15253a;
      const at=(i*w+j)*4,grain=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5;
      for(let c=0;c<3;c++){
        const tone=(tint>>(16-c*8))&255;
        image.data[at+c]=tone*(.4+.6*joint)+grain*13;
        relief.data[at+c]=34+edge*104+joint*72+grain*19;
      }
      image.data[at+3]=relief.data[at+3]=255;
    }
    ctx.putImageData(image,0,0);
  });
  const bumpMap=paint(512,256,ctx=>ctx.putImageData(relief,0,0));
  map.wrapS=bumpMap.wrapS=Repeat;
  bumpMap.colorSpace=Linear;
  return new Standard({map,bumpMap,bumpScale:.0013,roughness:.51});
}

// Referenced from both the street bake and the live ball. The shader hooks
// stay on these shared materials while the worker streams the static meshes.
export function footballMaterials(pitch,paint,noise,asphalt,masonry,clock){
  return {court:courtMaterial(pitch,paint,noise,asphalt,clock),net:goalNet(masonry),ball:leather(paint)};
}
