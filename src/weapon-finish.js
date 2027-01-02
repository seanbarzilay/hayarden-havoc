import {
  Le as Geometry, se as FloatAttribute, Bn as Box, Ar as Standard,
  en as DoubleSide, Zt as Color
} from "./three.js";

// All parts of a carried model use one standard material. Encode roughness,
// metalness and surface type per vertex, before the existing geometry merge.
// Adjacent values for metal and enamel keep their interpolated border
// free of wood grain on narrow blade inlays.
const steel=[.33,.57,0], brass=[.275,.63,0], enamel=[.205,.12,1];
const timber=[.51,.035,2], hide=[.66,.015,3];
const materials=new WeakMap();
export function weaponFinish(noise) {
  if(materials.has(noise))return materials.get(noise);
  const material=new Standard({vertexColors:true,side:DoubleSide,envMapIntensity:1.18});
  material.customProgramCacheKey=()=>"carried-weapon";
  material.onBeforeCompile=shader=>{
    shader.uniforms.toolNoise={value:noise};
    const vary="varying vec3 vFinish;\nvarying vec2 vTool;\n";
    shader.vertexShader=vary+"attribute vec3 toolFinish;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>","#include <begin_vertex>\nvFinish=toolFinish; vTool=uv;");
    shader.fragmentShader=vary+"uniform sampler2D toolNoise;\n"+shader.fragmentShader
      .replace("#include <color_fragment>",`#include <color_fragment>
        // The same filtered noise already used by the street. Coordinates
        // are in part space so highlights follow an individual moving tool.
        vec3 fleck=texture2D(toolNoise,vTool*.275).rgb;
        vec3 brush=texture2D(toolNoise,vTool*vec2(1.14,.048)).rgb;
        float pores=fleck.x-.5, grain=brush.x-.5;
        float relief=0.;
        if(vFinish.z<.5){
          float scuff=smoothstep(.61,.87,brush.b*.74+fleck.g*.26);
          diffuseColor.rgb*=.957+.26*grain+.19*pores;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.65,.614,.553),.075*scuff);
          relief=.000075*grain+.000108*scuff;
        }else if(vFinish.z<1.5){
          diffuseColor.rgb*=1.+.065*pores;
        }else if(vFinish.z<2.5){
          float phase=269.*vTool.x+2.4*sin(31.*vTool.x+15.*vTool.y)+.84*grain;
          float rings=sin(phase)*(1.-smoothstep(.8,4.,fwidth(phase)));
          diffuseColor.rgb*=.92+.29*rings+.45*grain+.21*pores;
          relief=.00032*rings+.00039*grain;
        }else{
          diffuseColor.rgb*=.91+.45*pores+.18*grain;
          relief=.00056*pores;
        }`)
      .replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor=clamp(vFinish.x+.122*pores+.089*grain,.15,.92);`)
      .replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
        metalnessFactor=vFinish.y;`)
      .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        vec3 toolX=dFdx(-vViewPosition),toolY=dFdy(-vViewPosition);
        vec3 dxNormal=cross(toolY,normal),dyNormal=cross(normal,toolX);
        float divisor=dot(toolX,dxNormal);
        vec3 slope=dFdx(relief)*dxNormal+dFdy(relief)*dyNormal;
        normal=normalize(normal-sign(divisor)*slope/max(abs(divisor),1e-9));`);
  };
  materials.set(noise,material);
  return material;
}

// Vertices carry a temporary edge tint. The assembler bakes it into the
// colour array, so the shader needs only one additional attribute.
function grid(cols,rows,at) {
  const points=[],uv=[],indices=[],tints=[];
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    const [x,y,z,s,t,tint]=at(j/(cols-1),i,j);
    points.push(x,y,z);uv.push(s,t);tints.push(tint);
    if(i && j<cols-1){
      const k=i*cols+j;
      indices.push(k-cols,k-cols+1,k,k-cols+1,k+1,k);
    }
  }
  const g=new Geometry();
  g.setAttribute("position",new FloatAttribute(points,3));
  g.setAttribute("uv",new FloatAttribute(uv,2));
  g.setAttribute("edgeTint",new FloatAttribute(tints,1));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// A sharpened edge, two broad planes and a shallow central fuller. Rows
// are height, half-thickness, half-width, lateral offset along the curve.
export function forgedBlade(rows,{bevel,inlay,single=false}={}) {
  const face=[[-1,0,1.28],[-.77,.64,1.17],[-.746,.668,.71],[-.18,.97,.97],
    [-.14,1,1.06],[-.105,.83,.57],[.105,.83,.59],[.14,1,1.04],[.18,.97,.97],
    [.746,.668,.8],[.77,.64,1.21],[1,0,1.29]];
  const edge=face.concat(face.slice(0,-1).reverse().map(([x,z,c])=>[x,-z,c]));
  const g=grid(edge.length,rows.length,(_,i,j)=>{
    const [y,d,w,offset=0]=rows[i], [x,z,c]=edge[j];
    return [offset+x*w,y,z*d,x*w,y,c*(i===0 ? .72 : 1)];
  });
  // Use the same metal surface for all three finishes. A second, narrower
  // blade would intersect the curved faces, particularly at the point.
  if(bevel!==undefined || inlay!==undefined){
    const inserts=edge.map(([t])=>{
      if(Math.abs(t)<.13)return inlay;
      if(t>.76 || (!single && t<-.76))return bevel;
    });
    g.userData.inserts=inserts;
  }
  return g;
}

// Follow the outside edge and the socket separately. A narrow inlay runs
// through both cheeks of the axe without intersecting nested metal shells.
export function crescentHead(part,steelColor,edgeColor,accent) {
  const rows=[[-.215,.264,.265,.001],[-.182,.217,.284,.017],[-.127,.136,.297,.029],
    [-.092,.071,.303,.038],[-.062,.012,.305,.046],[0,.008,.306,.049],
    [.062,.011,.305,.046],[.092,.067,.302,.037],[.129,.143,.295,.028],
    [.176,.208,.277,.015],[.206,.25,.251,.001]];
  const section=[[0,0,0,.51],[.014,.88,0,.56],[.12,1,0,1.18],[.24,.96,0,.94],
    [.25,.96,2,.59],[.291,.978,2,1.13],[.3,.972,0,.81],[.704,.702,0,1.26],
    [.722,.692,1,.55],[.744,.65,1,1.15],[.962,.149,1,.91],[1,0,1,1.28]];
  const face=section.concat(section.slice(0,-1).reverse().map(([x,z,c,k])=>[x,-z,c,k]));
  const g=grid(face.length,rows.length,(_,i,j)=>{
    const [y,inner,outer,d]=rows[i],[f,z]=face[j],x=inner+(outer-inner)*f;
    return [x,y,d*z,x,y,1];
  }).rotateY(-Math.PI/2);
  const palette=[steelColor,edgeColor,accent].map(c=>new Color(c));
  for(const side of [-1,1]){
    const {color,toolFinish}=part(g,steelColor,0,.514,0,1,1,1,0,Math.PI/2*side).attributes;
    for(let i=0;i<color.count;i++){
      const [,,zone,k]=face[i%face.length], c=palette[zone];
      color.setXYZ(i,c.r*k,c.g*k,c.b*k);
      if(zone===1)toolFinish.setXYZ(i,.22,.66,0);
      if(zone===2)toolFinish.setXYZ(i,...enamel);
    }
  }
  g.dispose();
}

// Rolled rims replace flat decoration on the shield and the hanging loops.
function rim(source,radius,depth) {
  const {innerRadius,outerRadius,thetaSegments,thetaStart,thetaLength}=source.parameters;
  const width=outerRadius-innerRadius, h=Math.min(.015,width*radius*.31)/depth;
  const profile=[[1,0,.66],[.93,.79,.95],[.82,1,1.23],[.24,1,.91],[.08,.77,.79],
    [0,0,.59],[.08,-.77,.79],[.24,-1,.91],[.82,-1,1.23],[.93,-.79,.95],[1,0,.66]];
  return grid(thetaSegments+1,profile.length,(u,i)=>{
    const a=thetaStart+u*thetaLength,[t,z,c]=profile[i],r=innerRadius+t*width;
    const x=r*Math.cos(a),y=r*Math.sin(a);
    return [x,y,h*z,x,y,c];
  });
}

function shieldFace() {
  const rows=[[0,-.5,.85],[.38,-.487,.72],[.65,-.462,.97],[.85,-.406,.94],
    [.97,-.373,.6],[1,-.31,.85],[1,.31,.85],[.97,.373,.6],[.85,.406,.94],
    [.65,.462,.97],[.38,.487,.72],[0,.5,.85]];
  return grid(33,rows.length,(u,i)=>{
    const a=u*2*Math.PI,[r,y,c]=rows[i],x=r*Math.sin(a),z=r*Math.cos(a);
    return [x,y,z,x,z,c];
  });
}

// The grip is one wound strip with overlapping, raised lips. The two ends
// stop at the original bite bar limits, including the horizontal handles.
function turned(radius,height,wrap) {
  const end=Math.min(.21,.004/height), k=Math.min(.21,.004/radius);
  const rings=[[0,-.5,.61],[1-k,-.5,.77],[1,-.5+end,1.12],
    [1,.5-end,1.05],[1-k,.5,.85],[0,.5,.61]];
  const turns=Math.max(4,Math.round(height/.038));
  const columns=wrap?17:13;
  const g=grid(columns,wrap ? (turns+1)*4+1 : rings.length,(u,i)=>{
    const a=u*2*Math.PI;
    let r,y,c;
    if(wrap){
      const f=i%4, v=Math.max(0,Math.min(1,(i*.25+u-1)/turns));
      y=v-.5;
      r=[.914,.988,1,.981][f];
      c=[.46,.91,1.14,.89][f]*(.85+.15*Math.sin(v*Math.PI));
      if(v===0 || v===1)r=.916;
    }else [r,y,c]=rings[i];
    return [r*Math.sin(a),y,r*Math.cos(a),u*2*Math.PI,y,c];
  });
  // Match the smooth normal across the split in texture coordinates.
  const n=g.attributes.normal;
  for(let i=0;i<n.count-columns*(wrap?4:0);i+=columns){
    const j=i+columns-1, k=i+(wrap?4*columns:0);
    const x=n.getX(k)+n.getX(j),y=n.getY(k)+n.getY(j),z=n.getZ(k)+n.getZ(j);
    const len=Math.hypot(x,y,z)||1;
    n.setXYZ(k,x/len,y/len,z/len);n.setXYZ(j,x/len,y/len,z/len);
  }
  return g;
}

// Clip the corners in physical dimensions. A narrow ferrule and the face
// of a mallet should pick up a similarly sized band of reflected sky.
function chamferedBox(sizes) {
  const g=new Box(1,1,1,3,3,3),{position:p,normal:n,uv}=g.attributes;
  const r=Math.min(.017,Math.min(...sizes)*.198);
  const tint=new Float32Array(p.count);
  const alongZ=sizes[2]>Math.max(sizes[0],sizes[1]);
  for(let j=0;j<p.count;j++){
    const xyz=[p.getX(j),p.getY(j),p.getZ(j)];
    const count=xyz.reduce((s,t)=>s+Number(Math.abs(t)>.49),0);
    for(let axis=0;axis<3;axis++){
      const t=xyz[axis], offset=Math.abs(t)>.49 ? 1/Math.sqrt(count) : 0;
      p.setComponent(j,axis,Math.sign(t)*(.5-r*(1-offset)/sizes[axis]));
      n.setComponent(j,axis,Math.sign(t)*offset*sizes[axis]);
    }
    uv.setXY(j,p.getX(j)+p.getZ(j)*.3,alongZ ? p.getZ(j) : p.getY(j));
    tint[j]=count===1 ? .89+.11*p.getY(j) : 1.22;
  }
  g.setAttribute("edgeTint",new FloatAttribute(tint,1));
  return g;
}

function finishFor(color) {
  const red=color>>16,green=(color>>8)&255,blue=color&255;
  if(color===0xb56324 || (red>=220 && green>128 && green<red && blue<green*.82))return brass;
  if(red>110 && red<195 && green<red*.7 && blue<green*.9)return timber;
  return Math.max(red,green,blue)-Math.min(red,green,blue)>81 ? enamel : steel;
}

export function weaponParts(batch) {
  const tint=new Color();
  function place(kind,source,color,x,y,z,sx,sy,sz,...rotation) {
    const size=[sx,sy,sz].map(Math.abs);
    const cylinder=source.type==="CylinderGeometry" && source.parameters.radiusTop===1 &&
      source.parameters.radiusBottom===1 && source.parameters.height===1;
    let shape=source;
    const disc=cylinder && size[0]>.25 && size[1]<size[0]*.5;
    if(disc)shape=shieldFace();
    else if(source.type==="RingGeometry" && size[0]>.06 && size[2]>0)
      shape=rim(source,size[0],size[2]);
    else if(cylinder && (kind===hide || (size[0]>.018 && size[1]>.015)))
      shape=turned(size[0],size[1],kind===hide);
    else if(source.type==="BoxGeometry" && Math.min(...size)>.012)
      shape=chamferedBox(size);
    const g=batch.part(shape,color,x,y,z,sx,sy,sz,...rotation);
    const {position,uv,edgeTint,color:rgb}=g.attributes;
    const finish=new Float32Array(position.count*3);
    const inserts=source.userData.inserts;
    const alongZ=disc || (shape.type==="BoxGeometry" && size[2]>Math.max(size[0],size[1]));
    for(let i=0;i<position.count;i++){
      const k=i*3,t=edgeTint ? edgeTint.getX(i) : .87+.17*uv.getY(i);
      const wear=Math.max(0,t-1);
      const insert=inserts?.[i%inserts.length];
      const surface=insert===undefined ? kind : finishFor(insert);
      if(insert!==undefined)tint.setHex(insert).toArray(rgb.array,k);
      for(let j=0;j<3;j++)rgb.array[k+j]=rgb.array[k+j]*t+(surface===steel ? .19*wear : 0);
      finish[k]=surface[0]-.32*wear;
      finish[k+1]=surface[1];
      finish[k+2]=surface[2];
      uv.setXY(i,uv.getX(i)*size[0]+x,uv.getY(i)*(alongZ ? size[2] : size[1])+y);
    }
    g.deleteAttribute("edgeTint");
    g.setAttribute("toolFinish",new FloatAttribute(finish,3));
    if(shape!==source)shape.dispose();
    return g;
  }
  return {
    part:(shape,color,...args)=>place(finishFor(color),shape,color,...args),
    grip:(...args)=>place(hide,...args),
    wood:(...args)=>place(timber,...args),
    finish:batch.finish
  };
}
