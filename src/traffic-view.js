// Use the same oriented footprint for movement and the camera boom.
export function carGap(car, x, z) {
  const dx=x-car.start.x, dz=z-car.start.z;
  return Math.max(Math.abs(dx*car.dx+dz*car.dz)-car.halfLength,
    Math.abs(dx*car.dz-dz*car.dx)-car.halfWidth);
}

// Short-list the stationary cars once per camera frame. The boom can try a
// dozen alternate angles in an alley, each with multiple collision probes.
export function parkingView(cars) {
  const near=[];
  function blocked(x,z,margin) {
    for(const car of near) if(carGap(car,x,z)<margin)return true;
    return false;
  }
  return (dog,support)=>{
    near.length=0;
    for(const car of cars){
      if(Math.abs(car.start.z-dog.z)>9 || Math.abs(car.start.x-dog.x)>9 ||
        car===support || dog.y+.2>=car.start.y+car.profile.height)continue;
      near.push(car);
    }
    return near.length ? blocked : null;
  };
}

// Separation along the normal to the sightline in one plane of the car.
// Normalize by its L1 length so a metre of padding on each box face also
// closes a metre of corner clearance. A parallel axis adds no constraint.
function cornerGap(x,z,hx,hz,w,l) {
  const a=Math.abs(hx), b=Math.abs(hz);
  return a+b<1e-7 ? -Infinity : (Math.abs(x*hz-z*hx)-w*b-l*a)/(a+b);
}

// Test the *finite* camera boom against the oriented cabin. Its three faces
// and the three segment/edge cross products are the separating axes. This
// catches a mirror passing the lens or a bus crossing diagonally without
// sampling the line, or punching a hole through each panel of the car.
function visibility(v,eye,hx,hy,hz,photo) {
  const {position}=v.object, {dx,dz,halfWidth:w,halfLength:l}=v;
  const px=eye.x+hx-position.x, pz=eye.z+hz-position.z;
  const reach=w+l+.55;
  if(Math.abs(px)>Math.abs(hx)+reach || Math.abs(pz)>Math.abs(hz)+reach)return 1;
  const h=(v.profile?.height ?? (v.bus?3.3:1.85))*.5;
  const x=px*dz-pz*dx, y=eye.y+hy-position.y-h, z=px*dx+pz*dz;
  const u=hx*dz-hz*dx, t=hx*dx+hz*dz;
  const gap=Math.max(Math.abs(x)-Math.abs(u)-w,Math.abs(y)-Math.abs(hy)-h,
    Math.abs(z)-Math.abs(t)-l,cornerGap(x,z,u,t,w,l),
    cornerGap(x,y,u,hy,w,h),cornerGap(y,z,hy,t,h,l));
  if(photo)return gap<.34?0:1;
  const f=Math.max(0,Math.min(1,(gap-.05)/.46));
  return f*f*(3-2*f);
}

export function trafficView(vehicles) {
  function frameView(eye,dog,playing,support,photo) {
    const x=dog.x-eye.x, y=dog.y+.30-eye.y, z=dog.z-eye.z;
    const length=Math.hypot(x,y,z);
    // Stop just short of the dog. A bumper in front of the muzzle must
    // remain visible when attacking it or lining up the next rooftop jump.
    const half=playing && length>.1 ? Math.max(.25,.5-.2/length) : 0;
    for(const v of vehicles) {
      const fade=v.fade?.value ?? v.coverage?.value ?? 1;
      const sight=half && v!==support && v.object.visible ?
        visibility(v,eye,x*half,y*half,z*half,photo) : 1;
      v.visibility.value=Math.min(fade,sight);
    }
  }

  function apply(shader,axis,ends,coverage) {
    shader.uniforms.routeEnds={value:ends};
    shader.uniforms.trafficCoverage=coverage;
    shader.vertexShader=shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float trafficCoord;")
      .replace("#include <begin_vertex>",
        `#include <begin_vertex>\ntrafficCoord=(modelMatrix*vec4(transformed,1.)).${axis};`);
    shader.fragmentShader=shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying float trafficCoord;
        uniform vec2 routeEnds;
        uniform float trafficCoverage;`)
      .replace("#include <alphatest_fragment>", `#include <alphatest_fragment>
        float edge = min(trafficCoord - routeEnds.x, routeEnds.y - trafficCoord);
        float kept = min(trafficCoverage, smoothstep(0.0, 9.0, edge));
        float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        if (kept <= dither) discard;`);
  }
  return {frameView,apply};
}
