// Assign owners before meshes lose their parents. IDs start at 1. Buildings
// occupy the first slots in the same order as the runtime footprint table.
import { Fn } from "../three.js";

export function labelTargets(world, moving, buildings, leaf) {
  const rows = [], centers = new Map(), box = new Fn();
  const sprays = [], wires = [], masts = [];
  function add(x,z,dx,dz,type) {
    rows.push(x,z,dx,dz,type);
    return rows.length/5;
  }
  for (const { points } of buildings) {
    const x = points.map(p=>p[0]), z = points.map(p=>p[1]);
    const l = Math.min(...x), r = Math.max(...x), a = Math.min(...z), b = Math.max(...z);
    add((l+r)/2,(a+b)/2,(r-l)/2,(b-a)/2,3);
  }
  function label(object, id) {
    object.traverse(child => {
      child.damageId = id;
      // Camera covers and moving shop fittings bypass static merging.
      if (child.userData.chaseCover || child.userData.animatedStorefront) child.userData.damageId = id;
    });
  }
  function visit(object) {
    if (moving.has(object)) return;
    if (object.buildingId) return label(object, object.buildingId);
    const m = object.matrixWorld.elements;
    if (object.trunkRadius) return label(object,add(m[12],m[14],object.trunkRadius,object.trunkRadius,2));
    // A few groups contain a whole block of independent structures.
    if (!object.isMesh && (object.children.length>120 || object.children.some(c=>moving.has(c)||c.trunkRadius))) {
      object.children.forEach(visit);
      return;
    }
    box.setFromObject(object);
    const {min,max} = box;
    if (max.y < .205) return; // terrain, paving, road paint and contact shadows
    const dx = (max.x-min.x)/2, dz = (max.z-min.z)/2;
    if (Math.max(dx,dz)>5 && object.children.length) {
      object.children.forEach(visit);
      return;
    }
    if (Math.max(dx,dz)>64 || max.y-min.y<.035 && max.y<.3) return;
    const x = (max.x+min.x)/2, z = (max.z+min.z)/2;
    if (object.geometry === leaf || object.userData.hedgeShoot) {
      sprays.push({ object,x,z,dx,dz });
      return;
    }
    if (min.y>3 && object.isMesh && object.scale.x<.035 && object.scale.z<.035 && Math.max(dx,dz)>.55) {
      wires.push({ object,x,z,dx,dz });
      return;
    }
    // Loose rings, reflectors and caps built directly into the world can
    // still form a single post.
    const key = Math.round(x*5)+","+Math.round(z*5);
    const type = max.y>.75 && Math.max(dx,dz)<.55 ? 1 : 0;
    let id = centers.get(key);
    if (id) {
      const k = (id-1)*5;
      rows[k+2] = Math.max(dx,rows[k+2]);
      rows[k+3] = Math.max(dz,rows[k+3]);
      rows[k+4] = Math.max(type,rows[k+4]);
    } else {
      id = add(x,z,dx,dz,type);
      centers.set(key,id);
    }
    if (max.y>4 && min.y<1 && dx<2 && dz<2) masts.push({x,z,id});
    label(object,id);
  }
  world.children.forEach(visit);
  // Ungrouped shrubs are built from many overlapping cards. Break a
  // coherent patch rather than paying out a separate reward for each leaf.
  const patches = new Map();
  for (const {object,x,z,dx,dz} of sprays) {
    const key = Math.floor(x/1.4)+","+Math.floor(z/1.4);
    let id = patches.get(key);
    if (!id) {
      id=add(x,z,dx,dz,4);
      patches.set(key,id);
    } else {
      const k=(id-1)*5;
      rows[k+2]=Math.max(rows[k+2],Math.abs(rows[k]-x)+dx);
      rows[k+3]=Math.max(rows[k+3],Math.abs(rows[k+1]-z)+dz);
    }
    label(object,id);
  }
  // Don't reward a ground attack for hitting a power line six metres
  // overhead. Drop the wire segments with their supporting mast.
  for (const {object,x,z,dx,dz} of wires) {
    let best=32*32, owner;
    for (const mast of masts) {
      const gap=(x-mast.x)**2+(z-mast.z)**2;
      if (gap<best) { owner=mast.id; best=gap; }
    }
    label(object,owner ?? add(x,z,dx,dz,0));
  }
  return Float32Array.from(rows);
}
