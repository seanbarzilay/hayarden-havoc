// Project a vertical body onto the finite sightline, once per person. All the
// clothes, hands and props of a walker must use the same screen door pattern.
export function walkerSight(eye, dog, yaw, photo=false) {
  const dx=dog.x-eye.x, dz=dog.z-eye.z, dy=dog.y+.34-eye.y;
  const distance=Math.hypot(dx,dz);
  const ux=dx/(distance||1), uz=dz/(distance||1);
  const width=.23+.26*Math.abs(ux*Math.cos(yaw)-uz*Math.sin(yaw));
  return (x,y,z,height=1.81)=>{
    x-=eye.x;z-=eye.z;
    const along=x*ux+z*uz;
    if (along<-.36 || along>distance+.22) return 1;
    const t=distance>0 ? Math.max(0,Math.min(1,along/distance)) : .5;
    const h=eye.y+t*dy-y;
    if(h>height+.36 || h<-.28)return 1;
    const clear=Math.hypot(x-t*dx,z-t*dz)-width*t;
    if (photo) return clear<.42?0:1;
    // Leave a soft transition at both ends. A person beyond the muzzle stays
    // visible and a person below a rooftop camera never disappears.
    const edge=Math.max(clear-.27,h-height-.08,-h-.06,along-distance+.08);
    const amount=Math.max(0,Math.min(1,edge/.24));
    return amount*amount*(3-2*amount);
  };
}

export function walkerDither(shader, instanced=false) {
  if(instanced){
    shader.vertexShader="attribute float visibilityMask; varying float walkerMask;\n"+
      shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nwalkerMask = visibilityMask;");
    shader.fragmentShader="varying float walkerMask;\n"+shader.fragmentShader;
  }
  shader.fragmentShader=shader.fragmentShader.replace("#include <alphatest_fragment>",
    `#include <alphatest_fragment>
    float coverageMask = ${instanced ? "walkerMask" : "opacity"};
    if (coverageMask < 1.0 && coverageMask <= fract(52.9829189 * fract(
      dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;`);
}

// Keep the common opaque material for every unobstructed actor. A small pool
// of temporary materials shares one shader and needs no alpha sorting.
export function walkerFader(fabric, people) {
  const variants=[], changed=[];
  function variant(){
    const mat=fabric.clone();
    mat.onBeforeCompile=shader=>walkerDither(shader);
    return mat;
  }
  return {
    apply(sight,culled) {
      for (const person of people) {
        const mesh=person.rig.mesh;
        if(!mesh.visible)continue;
        const {x,y,z}=mesh.position;
        const weight=sight(x,y,z,person.rig.style.height);
        if(weight===1)continue;
        if(weight===0){
          mesh.visible=false;
          culled.push(mesh);
          continue;
        }
        const mat=variants[changed.length]??=variant();
        mat.opacity=weight;
        mesh.material=mat;
        if(person.held)person.held.material=mat;
        changed.push(person);
      }
    },
    restore(){
      for (const person of changed){
        person.rig.mesh.material=fabric;
        if(person.held)person.held.material=fabric;
      }
      changed.length=0;
    }
  };
}
