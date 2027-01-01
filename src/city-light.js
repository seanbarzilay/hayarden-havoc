import {Bn as Box, se as Attribute, On as Basic} from "./three.js";

// Each facade has a whole number of floors and bays. Keep them in local
// coordinates so corner windows stay aligned when the blocks are rotated.
export function cityBlock(width,height,depth,id,roof=false) {
  const block=new Box(width,height,depth);
  const {normal,uv}=block.attributes;
  const profile=[];
  for(let i=0;i<normal.count;i++){
    const span=normal.getX(i)?depth:width;
    const solid=roof||!!normal.getY(i);
    profile.push(uv.getX(i)*Math.max(2,Math.round(span/2.85)),
      uv.getY(i)*Math.max(1,Math.round(height/3.05)),
      solid ? -1 : id+1, normal.getX(i)?1:0);
  }
  block.setAttribute("facade",new Attribute(profile,4));
  return block;
}

export function cityMaterial(night) {
  const material=new Basic();
  material.onBeforeCompile=shader=>{
    shader.uniforms.afterDark=night;
    shader.vertexShader="attribute vec4 facade; varying vec4 bay;\n"+shader.vertexShader
      .replace("#include <begin_vertex>","#include <begin_vertex>\n bay=facade;");
    shader.fragmentShader="varying vec4 bay; uniform bool afterDark;\n"+shader.fragmentShader
      .replace("#include <color_fragment>",`
        #include <color_fragment>
        float id=bay.z;
        float tone=fract(id*.618034);
        float shade=.74+.31*tone-.23*bay.w;
        vec3 wall=mix(vec3(.32,.28,.24),vec3(.56,.52,.42),tone);
        vec3 glass=vec3(.096,.149,.187);
        vec2 cell=floor(bay.xy);
        vec2 edge=abs(fract(bay.xy)-.5);
        vec2 softness=clamp(fwidth(bay.xy)*.58,.007,.46);
        vec2 size=tone>.76 ? vec2(.45,.39) : vec2(.30,.258);
        vec2 mask=1.-smoothstep(size-softness,size+softness,edge);
        float pane=mask.x*mask.y*step(.0,id);
        float ledge=smoothstep(.38-softness.y,.38+softness.y,edge.y);
        float room=fract(52.982*fract(dot(cell+vec2(id,bay.w),vec2(.06711,.00584))));
        float frame=1.-smoothstep(.012,.021+softness.x,edge.x);
        float blind=step(.56,room)*smoothstep(.42+.49*fract(11.*room),.98,fract(bay.y));
        float sill=1.-smoothstep(.015,.022+softness.y,abs(fract(bay.y)-.23));
        vec3 glazing=mix(glass*(.45+room),wall*.68,blind);
        glazing=mix(glazing,wall*.42,frame*.66);
        vec3 face=mix(wall*(1.-ledge*.19),glazing,pane);
        face+=sill*mask.x*step(0.,id)*.069;
        if(afterDark){
          face*=vec3(.052,.068,.14);
          vec3 lamp=mix(vec3(1.18,.61,.19),vec3(.51,.73,1.),step(.89,room));
          face+=lamp*pane*smoothstep(.66,.72,room)*(.62+.34*tone)*(1.-.57*frame)*(1.-.47*blind);
        }
        diffuseColor.rgb=face*shade;
      `);
  };
  return material;
}

// Scatter skylight through gaps in the canopy. Reuse the quarter-resolution
// highlight target's alpha, with no additional framebuffer or render pass.
export function sunlightScatter(compact) {
  return `
    uniform vec3 sunView;
    uniform bool raining,moonlit;
    float shafts(){
      if(raining || moonlit || sunView.z>-.32)return 0.;
      vec2 sun=.5-.5*sunView.xy/(sunView.z*slope);
      vec2 delta=sun-at;
      float radius=length(delta*slope);
      float strength=1.-smoothstep(.15,.72,radius);
      if(strength<.001)return 0.;
      const int taps=${compact?10:18};
      float offset=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      float sum=0.;
      for(int i=0;i<taps;i++){
        float t=(float(i)+offset)/float(taps);
        vec2 p=at+delta*t;
        vec2 edge=min(p,1.-p);
        float fade=smoothstep(0.,.042,min(edge.x,edge.y));
        sum+=fade*smoothstep(90.,410.,distanceAt(p))*(1.-t*.6);
      }
      return strength*sum/float(taps);
    }
  `;
}
