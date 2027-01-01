import { P as Vector, Zt as Color, ne as Matrix, Le as Geometry, se as Attribute,
  de as Mesh, zn as ShaderMaterial } from "./three.js";

export const moon = new Vector(.31,.38,-.88).normalize();
export const nightSky = wet => ({
  night:true, overcast:wet, direction:moon.toArray(),
  low: new Color(wet ? 0x394660 : 0x24395a).toArray(),
  high: new Color(0x040b21).toArray(),
  glow: new Color(0x465378).toArray(),
  limestone: new Color(0x151923).toArray(),
  sunTint:[.86,.95,1], cloudBase:[.012,.018,.045], cloudLight:[.099,.134,.204]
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
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 offset;
      varying float fade;
      void main() {
        vec4 v=viewMatrix*vec4(position,1.);
        fade=1.-smoothstep(36.,65.,-v.z);
        v.xy+=uv*(.73-.006*v.z);
        v.z+=.22;
        gl_Position=projectionMatrix*v;
        offset=uv;
      }`,
    fragmentShader:`
      varying vec2 offset;
      varying float fade;
      void main(){
        float r=length(offset);
        float core=1.-smoothstep(.04,.2,r);
        float scatter=exp(-5.*r)*(1.-smoothstep(.68,1.,r));
        gl_FragColor=vec4(vec3(1.,.57,.22)*(1.+core*3.),fade*(core*.8+scatter*.62));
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
export function streetLights(compact, sites, demolition, vehicles) {
  const bulbs = new Float32Array((compact ? 6 : 12)*3);
  const cars = new Float32Array((compact ? 3 : 6)*4);
  const halos=makeHalos(bulbs.length/3);
  const traffic=vehicles.map(vehicle=>({vehicle, distance:0}));
  const uniforms = {
    moonlit:{value:false}, streetBulbs:{value:bulbs}, lowBeams:{value:cars},
    toWorld:{value:new Matrix()}, lampCount:{value:0}, carCount:{value:0}
  };
  const candidates = [], nearest = (a,b) => a.distance-b.distance;
  function update(camera, night) {
    uniforms.moonlit.value=night;
    if (!night) {halos.mesh.visible=false;return;}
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
    uniform int lampCount, carCount;
    vec3 nightSpill(vec3 color, vec3 point) {
      vec3 p=(toWorld*vec4(point,1.)).xyz;
      vec3 light=vec3(0.);
      for(int j=0;j<lampCount;j++){
        vec3 delta=streetBulbs[j]-p;
        float r2=dot(delta.xz,delta.xz);
        float spread=max(1.,delta.y*delta.y);
        float pool = 1.-smoothstep(0.,1.76*spread,r2);
        float energy=pool*pool*smoothstep(-.2,1.,delta.y);
        light+=vec3(1.,.49,.17)*energy;
      }
      if(p.y < 1.4){
        for(int j=0;j<carCount;j++){
          vec4 v=lowBeams[j];
          vec2 delta=p.xz-v.xy;
          float d=dot(delta,v.zw);
          float lateral=abs(dot(delta,vec2(v.w,-v.z)));
          float beam=1.-smoothstep(.1,.54+.24*max(0.,d),abs(lateral-.68));
          float power=beam*smoothstep(-.1,.61,d)*(1.-smoothstep(1.8,13.,d));
          light+=vec3(.89,.91,1.)*power*(1.-smoothstep(.33,1.1,p.y+.019*d));
        }
      }
      return color + (min(color,vec3(.19))*vec3(5.9,4.6,3.)+.04)*light;
    }
  `;
  return { uniforms, shader, update, halos:halos.mesh };
}
