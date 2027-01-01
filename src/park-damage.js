// Park models use shared instance batches and merged blocks. Keep a small owner
// index so an attack only edits the slots belonging to the struck object.
export function createParkDamage() {
  const grid = new Map(), damaged = new Set();
  const bucket = n => Math.floor(n / 8);
  function anchor(owner, x, z, radius, obstacle) {
    const site = { owner, x, z, radius };
    for (let i = bucket(x-radius); i <= bucket(x+radius); ++i)
      for (let j = bucket(z-radius); j <= bucket(z+radius); ++j) {
        const key = i*4096+j;
        if (!grid.has(key)) grid.set(key, []);
        grid.get(key).push(site);
      }
    if (obstacle) owner.obstacles.push(obstacle);
    return owner;
  }
  function group(kind, hp = 1) {
    return { kind, hp, damage: 0, parts: [], obstacles: [] };
  }
  function item(kind, x, z, radius, hp, obstacle) {
    return anchor(group(kind,hp), x,z,radius,obstacle);
  }
  function instance(owner, mesh, index) {
    if (owner) owner.parts.push({ mesh, index });
  }
  function hide(owner, broken) {
    for (const obstacle of owner.obstacles) obstacle.razed = broken;
    for (const part of owner.parts) {
      const { mesh, index, start, end } = part;
      if (index == null && start == null) {
        mesh.visible = !broken;
        continue;
      }
      const attribute = start == null ? mesh.instanceMatrix : mesh.geometry.index;
      const first = start ?? index*16, last = end ?? first+16;
      const values = attribute.array;
      if (broken) {
        part.saved = values.slice(first,last);
        values.fill(0,first,last);
      } else {
        values.set(part.saved,first);
        part.saved = null;
      }
      attribute.needsUpdate = true;
    }
  }
  function hit(x,z,radius,force,onBreak,onChip) {
    const seen = new Set();
    for (let i=bucket(x-radius);i<=bucket(x+radius);i++)
      for (let j=bucket(z-radius);j<=bucket(z+radius);j++)
        for (const {owner,x:u,z:v,radius:r} of grid.get(i*4096+j) || []) {
          if (owner.damage >= owner.hp || seen.has(owner) || (x-u)**2+(z-v)**2 > (radius+r)**2) continue;
          seen.add(owner);
          damaged.add(owner);
          owner.damage += force;
          if (owner.damage >= owner.hp) {
            hide(owner,true);
            onBreak(u,v,owner.kind);
          } else onChip(u,v,owner.kind);
        }
    return seen.size;
  }
  function reset() {
    for (const owner of damaged) {
      if (owner.damage >= owner.hp) hide(owner,false);
      owner.damage = 0;
    }
    damaged.clear();
  }
  return { group, item, anchor, instance, hit, reset };
}
