import { P as Vector, Zt as Color, ne as Matrix, Le as Geometry, se as Attribute,
  de as Mesh, zn as ShaderMaterial } from "./three.js";
import { rain } from "./rain.js";

export const moon = new Vector(.31,.38,-.88).normalize();
export const nightSky = wet => ({
  night:true, overcast:wet, direction:moon.toArray(),
  low: new Color(wet ? 0x394660 : 0x24395a).toArray(),
  high: new Color(0x040b21).toArray(),
  glow: new Color(0x465378).toArray(),
  limestone: new Color(0x151923).toArray(),
  sunTint:[.86,.95,1], cloudBase:wet ? [.023,.031,.054] : [.012,.018,.045],
  cloudLight:[.099,.134,.204]
});

// A depth-tested halo at each fitting. Separate from the pavement light so
// even lights just beyond the road are visible across dark water.
function makeHalos(count) {
  const geometry=new Geometry(), verts=new Attribute(new Float32Array(count*12),3);
  const corners=new Attribute(new Float32Array(count*8),2), indices=[];
  for(let i=0;i<count;i++) {
    const j=i*4;
    corners.array.set([-1,-1,1,-1,1,1,-1,1],8*i);
    indices.push(j,j+1,j+2,j,j+2,j+3);
  }
  geometry.setAttribute("position",verts);
  geometry.setAttribute("uv",corners);
  geometry.setIndex(indices);
  const halos=new Mesh(geometry,new ShaderMaterial({
    uniforms:{ wetAir:rain },
    transparent:true,depthWrite:false,
    vertexShader:`
      uniform bool wetAir;
      varying vec2 offset;
      varying float fade;
      void main() {
        vec4 v=viewMatrix*vec4(position,1.);
        fade=smoothstep(.32,.95,-v.z)*(1.-smoothstep(39.,65.,-v.z));
        v.xy+=uv*(.64-.006*v.z)*(wetAir?1.37:1.);
        v.z+=.18;
        gl_Position=projectionMatrix*v;
        offset=uv;
      }`,
    fragmentShader:`
      uniform bool wetAir;
      varying vec2 offset;
      varying float fade;
      void main(){
        float r=length(offset);
        float core=1.-smoothstep(.044,.16,r*(wetAir?1.37:1.));
        float mist=exp2(-6.*r)*(1.-smoothstep(.61,1.,r));
        vec3 tint=mix(vec3(1.,.54,.22),vec3(3.7,2.78,1.65),core);
        gl_FragColor=vec4(tint,fade*(core*.78+mist*(wetAir?.29:.19)));
      }`
  }));
  halos.visible=halos.frustumCulled=false;
  return { mesh:halos, set(points,n) {
    halos.visible=n>0;
    if(!n)return;
    for(let i=0;i<n;i++)for(let k=0;k<4;k++)
      verts.setXYZ(i*4+k,points[3*i],points[3*i+1],points[3*i+2]);
    geometry.setDrawRange(0,n*6);
    verts.needsUpdate=true;
  }};
}

// One deferred pass for lamps and low beams. Work in world space from the
// depth buffer so the light falls across the dog, cars and curbs as they move.
// Fixed budgets keep the number of scene shaders independent of traffic.
export function streetLights(compact, sites, demolition, vehicles, stores=[]) {
  const bulbs = new Float32Array((compact ? 6 : 12)*3);
  const cars = new Float32Array((compact ? 3 : 6)*4);
  const panes = new Float32Array((compact ? 3 : 6)*4);
  const glow = new Float32Array(panes.length/2);
  const halos=makeHalos(bulbs.length/3);
  const traffic=vehicles.map(vehicle=>({vehicle, distance:0}));
  const uniforms = {
    moonlit:{value:false}, streetBulbs:{value:bulbs}, lowBeams:{value:cars},
    toWorld:{value:new Matrix()}, lampCount:{value:0}, carCount:{value:0},
    shopPanes:{value:panes}, shopGlow:{value:glow}, shopCount:{value:0}
  };
  const candidates = [], nearest = (a,b) => a.distance-b.distance;
  function update(camera, night) {
    uniforms.moonlit.value=night;
    if (!night) {halos.mesh.visible=false;uniforms.shopCount.value=0;return;}
    camera.updateMatrixWorld();
    uniforms.toWorld.value.copy(camera.matrixWorld);
    const {x,z}=camera.position;
    for (const site of sites) {
      const distance = (site.x-x)**2+(site.z-z)**2;
      if (distance>65*65 || site.post?.razed || (site.id && demolition.destroyed(site.id))) continue;
      site.distance=distance;
      candidates.push(site);
    }
    candidates.sort(nearest);
    const lamps = uniforms.lampCount.value = Math.min(candidates.length,bulbs.length/3);
    for (let j=0;j<lamps;j++) {
      const site=candidates[j];
      bulbs[j*3]=site.x;bulbs[j*3+1]=site.y;bulbs[j*3+2]=site.z;
    }
    halos.set(bulbs,lamps);
    candidates.length=0;
    // A storefront is a strip, not a bulb. Rank by the distance to the
    // nearest point on the display, including the ends of a wide canopy.
    for (const pane of stores) {
      const u=x-pane.x,v=z-pane.z;
      if(Math.abs(u)>48 || Math.abs(v)>48 || (pane.id && demolition.destroyed(pane.id))) continue;
      const along=Math.max(-pane.width/2,Math.min(pane.width/2,u*pane.dx+v*pane.dz));
      const distance=(u-along*pane.dx)**2+(v-along*pane.dz)**2;
      if (distance>30**2) continue;
      pane.distance=distance;
      candidates.push(pane);
    }
    candidates.sort(nearest);
    const windows = uniforms.shopCount.value = Math.min(candidates.length,panes.length/4);
    for(let j=0;j<windows;j++) {
      const pane=candidates[j];
      panes[j*4]=pane.x;panes[j*4+1]=pane.z;
      panes[j*4+2]=pane.dx*pane.width*.5;panes[j*4+3]=pane.dz*pane.width*.5;
      glow[j*2]=pane.warm?1:0;
      glow[j*2+1]=Math.min(1,(900-pane.distance)/520);
    }
    candidates.length=0;
    for (const entry of traffic) {
      const v=entry.vehicle;
      if (v.wrecked || !v.object.visible || v.coverage?.value<.4) continue;
      const distance = (v.pose.x-x)**2+(v.pose.z-z)**2;
      if (distance>48*48) continue;
      entry.distance=distance;
      candidates.push(entry);
    }
    candidates.sort(nearest);
    const count = uniforms.carCount.value = Math.min(candidates.length,cars.length/4);
    for (let j=0;j<count;j++) {
      const {pose:p,halfLength}=candidates[j].vehicle;
      cars[j*4]=p.x+p.dx*halfLength;cars[j*4+1]=p.z+p.dz*halfLength;
      cars[j*4+2]=p.dx;cars[j*4+3]=p.dz;
    }
    candidates.length=0;
  }
  const shader = `
    uniform bool moonlit;
    uniform mat4 toWorld;
    uniform vec3 streetBulbs[${bulbs.length/3}];
    uniform vec4 lowBeams[${cars.length/4}];
    uniform vec4 shopPanes[${panes.length/4}];
    uniform vec2 shopGlow[${panes.length/4}];
    uniform int lampCount, carCount, shopCount;
    // The ray march cannot see light sources just outside the frame. Model
    // their reflection on a horizontal film with a rough half-vector lobe.
    float wetGlint(vec3 L, vec3 V, float film) {
      vec3 h=L+V;
      float spread=(.215-.14*film)*max(h.y,0.);
      float a2=spread*spread;
      float lobe=a2/max(.00001,a2+dot(h.xz,h.xz));
      return lobe*lobe*film*(.35+.65*film);
    }
    vec3 nightSpill(vec3 color, vec3 point) {
      // Preserve some skylight in the first block's shadows, even away
      // from the street grid. Let the existing fog own the horizon.
      float visibility=1.-smoothstep(38.,68.,-point.z);
      color+=min(color,vec3(.032))*vec3(.11,.19,.24)*visibility;
      if(lampCount+carCount+shopCount==0) return color;
      vec3 p=(toWorld*vec4(point,1.)).xyz;
      vec3 V=mat3(toWorld)*normalize(-point);
      vec3 n=cross(dFdx(point),dFdy(point));
      n=mat3(toWorld)*n*inversesqrt(max(1.e-15,dot(n,n)));
      vec4 surface=texture2D(photo,at);
      float film=surface.a<2. ? max(0.,surface.a-1.) : 0.;
      if(film>0.) n=vec3(0.,1.,0.);
      // Use the original diffuse colour so neither an already bright dog
      // nor a reflected shop window gets lit a second time as white paint.
      vec3 dye=surface.rgb*vec3(1.,.82,.59);
      float peak=max(dye.r,max(dye.g,dye.b));
      vec3 response=.014+.46*dye/(.081+peak);
      vec3 light=vec3(0.);
      vec3 specular=vec3(0.);
      if (p.y<3.4) for(int j=0;j<shopCount;j++) {
        vec4 pane=shopPanes[j];
        vec2 delta=p.xz-pane.xy;
        float halfWidth=max(.05,length(pane.zw));
        vec2 tangent=pane.zw/halfWidth;
        vec2 front=vec2(-tangent.y,tangent.x);
        float outwards=dot(delta,front);
        if (outwards<.025 || outwards>9.) continue;
        // Project onto the luminous strip. Keep the source behind the
        // display so its falloff stays soft at the glass.
        float along=dot(delta,tangent);
        vec2 line=tangent*clamp(along,-halfWidth,halfWidth)-delta-.55*front;
        vec3 L=vec3(line.x,1.67-p.y,line.y);
        float d2=dot(L,L);
        if(d2>96.)continue;
        L*=inversesqrt(max(.01,d2));
        vec3 tint=mix(vec3(1.,.78,.52),vec3(1.,.53,.24),shopGlow[j].x);
        float spill=(1.-smoothstep(2.15,3.4,p.y))*smoothstep(.025,.55,outwards)
                  *(1.-smoothstep(36.,96.,d2))*shopGlow[j].y;
        float power=spill*min(1.,halfWidth*.68)/(1.+.25*d2);
        light+=tint*power*(.31+.83*max(0.,dot(n,L)));
        if(film>0.) {
          // The reflected point can fall at either end of the window.
          float aim=along-dot(V.xz,tangent)*max(0.,1.67-p.y)/max(.08,V.y);
          vec2 hit=tangent*clamp(aim,-halfWidth,halfWidth)-delta;
          vec3 R=normalize(vec3(hit.x,1.67-p.y,hit.y));
          specular+=tint*spill*wetGlint(R,V,film)*.52;
        }
      }
      for(int j=0;j<lampCount;j++){
        vec3 bulb=streetBulbs[j];
        vec3 delta=bulb-p;
        float d2=dot(delta,delta);
        float scale=d2/max(1.,bulb.y*bulb.y);
        if(delta.y<=0. || (scale>=6.25 && (film<=0. || d2>=1444.))) continue;
        vec3 L=delta*inversesqrt(max(.001,d2));
        vec3 tint=mix(vec3(1.,.51,.22),vec3(1.,.71,.43),smoothstep(4.,7.3,bulb.y));
        // A distant fixture is still visible in a puddle well beyond its
        // pool of diffuse light. Fade its smaller apparent size separately.
        if(film>0.) {
          float reflected=.78*(1.-smoothstep(625.,1444.,d2))/(1.+.009*d2);
          specular+=tint*reflected*wetGlint(L,V,film);
        }
        if(scale>=6.25) continue;
        // Shield above the fitting, inverse-square falloff below it. A tall
        // road fixture has a wider throw than a footpath lantern.
        float edge=1.-.16*scale;
        float power=1.86*edge*edge*smoothstep(.09,.66,L.y)/(.32+scale);
        light+=tint*power*(.13+.87*max(0.,dot(n,L)));
      }
      if(p.y < 1.15){
        for(int j=0;j<carCount;j++){
          vec4 v=lowBeams[j];
          vec2 delta=p.xz-v.xy;
          float d=dot(delta,v.zw);
          if(d<=0. || d>=19.) continue;
          vec2 right=vec2(v.w,-v.z);
          float lateral=dot(delta,right);
          float spread=abs(abs(lateral)-.68);
          // The pair merges down the road. Keep the top of the beam below
          // the driver's eye line and soften the brighter strip at its base.
          float cone=1.-smoothstep(.16+.055*d,.54+.245*d,spread);
          float cutoff=1.-smoothstep(.49,1.03,p.y+.017*d);
          float power=cone*cutoff*smoothstep(0.,1.35,d)
                    *(1.-smoothstep(10.,19.,d))/(1.+.015*d*d);
          vec3 tint=vec3(.93,.97,1.);
          float facing=max(n.y*.76,-dot(n.xz,v.zw));
          light+=tint*power*(.14+.86*max(0.,facing));
          if(film>0. && power>0.) {
            vec2 lens=.68*sign(lateral)*right-delta;
            vec3 L=normalize(vec3(lens.x,.72-p.y,lens.y));
            specular+=tint*power*wetGlint(L,V,film)*.86;
          }
        }
      }
      return color + (response*light+specular)*visibility;
    }
  `;
  return { uniforms, shader, update, halos:halos.mesh };
}
