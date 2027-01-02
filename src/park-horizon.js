import {Le as Geometry, se as Attribute, de as Mesh, zn as ShaderMaterial} from "./three.js";

// Staged residential clusters beyond the park.
// Bearings are measured from south towards east. Leave more open sky across
// the Safari than in the northwestern view back towards the city.
const groups=[
  // bearing, number of apartment blocks, tallest roof in storeys
  [354,5,22],[13,4,29],[35,7,20],[56,3,23],[77,6,27],[101,6,21],
  [130,6,28],[149,8,32],[172,5,33],[193,9,43],[217,8,41],[236,6,28],
  [257,9,35],[281,6,30],[308,6,22],[331,4,26]
];

function silhouette(){
  const positions=[],facade=[],index=[];
  let seed=3824212;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function block(angle,distance,width,floors){
    const c=Math.cos(angle),s=Math.sin(angle),x=distance*s-390,z=distance*c+1450;
    const bays=Math.round(width/3.1),id=1+random()*301;
    function panel(left,right,y,h,bays){
      const first=positions.length/3;
      for(let i=0;i<4;i++){
        const edge=i===1||i===2?right:left;
        positions.push(x+edge*c,i>=2?y+h:y,z-edge*s);
        facade.push(edge===right?bays:0,i>=2?floors:0,bays,id);
      }
      index.push(first,first+2,first+1,first,first+3,first+2);
    }
    panel(-width/2,width/2,0,3.2*floors,bays);
    if(floors>10){
      const side=(random()-.5)*.49*width;
      panel(side-width*.18,side+width*.18,3.2*floors,2.8+3.2*random(),0);
    }
  }
  // Paint the lower, farther blocks first. A narrow, broken band of roofs
  // between the taller groups gives the skyline a second plane of depth.
  for(let i=0;i<255;i++){
    if(random()<.26)continue;
    block(Math.PI*2*(i+.4*random())/255,2040+random()*220,
      26+random()*26,6+Math.floor(random()*12));
  }
  for(const [bearing,count,peak] of groups){
    const distance=1570+random()*170;
    for(let i=0;i<count;i++){
      const offset=(i-(count-1)/2)*.029+.0025*Math.sin(17*i+bearing);
      const floors=i===Math.floor(count/2)?peak:Math.round(peak*(.32+random()*.58));
      block(bearing*Math.PI/180+offset,distance,21+random()*17,floors);
    }
  }
  const geometry=new Geometry();
  geometry.setAttribute("position",new Attribute(positions,3));
  geometry.setAttribute("facade",new Attribute(facade,4));
  geometry.setIndex(index);
  return geometry;
}

export function parkHorizon(sky,night,wet){
  const material=new ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{afterDark:night,wetAir:wet,dusk:{get value(){return !!sky.sunset;}}},
    vertexShader:`
      attribute vec4 facade;
      varying vec4 block;
      varying vec3 haze;
      void main(){
        // Keep real parallax but project to sky depth, beyond even the far
        // clip plane. The street, trees and terrain always win the depth test.
        vec3 delta=position-cameraPosition;
        float path=max(1.,length(delta.xz));
        float region=smoothstep(495.,875.,cameraPosition.z);
        float distanceFade=smoothstep(620.,1130.,path)*(1.-smoothstep(1480.,2870.,path)*.75);
        float city=1.-smoothstep(-.67,-.26,delta.z/path);
        haze=vec3(delta.y/path,region*distanceFade,city);
        block=facade;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*delta,1.);
        gl_Position.z=gl_Position.w;
        if(region==0.) gl_Position=vec4(2.,0.,0.,1.);
      }`,
    fragmentShader:`
      uniform bool dusk,afterDark,wetAir;
      varying vec4 block;
      varying vec3 haze;
      void main(){
        float seed=fract(block.w), bays=block.z;
        float side=step(block.x,floor(bays*(.22+.23*seed)));
        vec2 cell=floor(block.xy), size=fwidth(block.xy);
        vec2 edge=abs(fract(block.xy)-.5);
        vec2 coverage=1.-smoothstep(vec2(.31,.255)-.5*size-.01,vec2(.31,.255)+.5*size+.01,edge);
        float room=fract(52.982*fract(dot(cell+block.ww,vec2(.06711,.00584))));
        float pane=step(1.,bays)*coverage.x*coverage.y;
        float tone=(.72+.43*seed)*(1.-.38*side)*(1.-.41*pane);
        vec3 color=(dusk?vec3(.34,.221,.214):vec3(.197,.266,.329))*tone;
        if(afterDark){
          vec3 lamp=mix(vec3(.26,.142,.061),vec3(.119,.155,.247),step(.97,room));
          color=vec3(.003,.008,.022)*tone+lamp*step(.81,room)*pane*(.54+.46*fract(room*43.));
        }
        // Transmit the actual sky, including its directional sunset and
        // overcast gradients. Disappear into the veil at the water line.
        // The intervening city to the north disappears into denser haze
        // than the low savanna roofs. Soften the base above those rooftops.
        vec2 band=mix(vec2(.001,.039),vec2(.041,.084),haze.z);
        float veil=smoothstep(band.x,band.y,haze.x)*haze.y;
        gl_FragColor=vec4(color,veil*(afterDark?.55:.38)*(wetAir?.37:1.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=new Mesh(silhouette(),material);
  mesh.name="Park horizon";
  mesh.frustumCulled=false;
  mesh.renderOrder=-100;
  return mesh;
}
