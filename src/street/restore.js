import { P, Zt, on, de, or, tn, Le, Qe, Ar, On, _s, dt } from "../three.js";
import { openPack } from "./pack.js";

const textureFields = ["wrapS", "wrapT", "magFilter", "minFilter", "anisotropy", "colorSpace", "generateMipmaps", "mapping"];
const materialClasses = { MeshStandardMaterial: Ar, MeshBasicMaterial: On, SpriteMaterial: _s };
const empty = new Le();
empty.setAttribute("position", new Qe(new Float32Array(0), 3));

function build({ position, normal, uv, color, palette, index }) {
  const geometry = new Le();
  geometry.setAttribute("position", new Qe(position, 3));
  geometry.setAttribute("normal", new Qe(normal, 4, true));
  if (uv) geometry.setAttribute("uv", new Qe(uv, 2));
  if (color) geometry.setAttribute("color", new Qe(color, 3));
  if (palette) geometry.setAttribute("palette", new Qe(palette, 1));
  geometry.setIndex(new Qe(index, 1));
  return geometry;
}

// Rebuilds the recorded street and streams its geometry and textures around the camera.
export async function restoreStreet({ base, shared, materials: { weatherStreet, setPalette, environment }, onProgress }) {
  const ground = openPack(base + "ground.bin.gz").then(({ head, view }) => view(head.field));
  const { head, view } = await openPack(base + "street.bin.gz");
  const { nodes } = head, built = new Array(nodes.length), images = [], waiting = new Map();
  const worker = new Worker(base + "worker.js");
  const replies = new Map();
  let serial = 0;
  worker.onmessage = ({ data: { id, result } }) => { replies.get(id)(result); replies.delete(id); };
  const ask = request => new Promise(resolve => { replies.set(++serial, resolve); worker.postMessage({ id: serial, ...request }); });

  setPalette(view(head.palette));
  function decode(value) {
    if (!Array.isArray(value)) return value;
    const id = value[0];
    return built[id] ??= make(nodes[id], id);
  }
  function make(node, id) {
    if (node.s !== undefined) return shared[node.s];
    if (node.b) return view(node.b);
    if (node.a) return node.a.map(decode);
    if (node.rows) {
      const data = view(node.rows), width = node.keys.length, rows = [];
      for (let j = 0; j < data.length; j += width) rows.push(Object.fromEntries(node.keys.map((key, k) => [key, data[j + k]])));
      return rows;
    }
    if (node.m) return new Map(node.m.map(([k, v]) => [decode(k), decode(v)]));
    if (node.v) return new P(...node.v);
    if (node.c) return new Zt().fromArray(node.c);
    if (node.t !== undefined) {
      const texture = new tn();
      textureFields.forEach((key, j) => { texture[key] = node.f[j]; });
      if (node.r) { texture.repeat.fromArray(node.r); texture.offset.fromArray(node.r, 2); }
      useImage(texture, node.t);
      return texture;
    }
    if (node.k) {
      const material = new materialClasses[node.k]();
      for (const key in node.p) {
        const value = node.p[key]?.xy ? new dt(...node.p[key].xy) : decode(node.p[key]);
        if (material[key]?.copy) material[key].copy(value); else material[key] = value;
      }
      if (node.sky) material.envMap = environment;
      const { weather } = material.userData;
      if (weather) weatherStreet(material, weather.wall, weather.wearScale);
      return material;
    }
    if (node.o !== undefined) {
      const object = node.o === 2 ? new or(decode(node.mat)) : node.o ? new de(empty, decode(node.mat)) : new on();
      built[id] = object;
      if (node.p) object.position.fromArray(node.p);
      if (node.q) object.rotation.set(...node.q);
      if (node.z) object.scale.fromArray(node.z);
      if (node.h) object.visible = false;
      object.castShadow = !!node.cs;
      object.receiveShadow = !!node.rs;
      if (node.ro) object.renderOrder = node.ro;
      if (node.u) object.userData = decode(node.u);
      if (node.g) {
        const [cell, pack, shape] = node.g;
        if (!waiting.has(cell)) waiting.set(cell, []);
        waiting.get(cell).push({ object, pack, shape });
      }
      if (node.ch) object.add(...node.ch.map(decode));
      return object;
    }
    const result = built[id] = {};
    for (const key in node.d) result[key] = decode(node.d[key]);
    return result;
  }

  // Images are packed back to back, nearest to the start first.
  const sheets = new Map();
  function useImage(texture, id) { (images[id] ??= { textures: [] }).textures.push(texture); }
  async function loadImage(id) {
    const image = images[id];
    return image.ready ??= (async () => {
      const [sheet, start, size, flip] = head.images[id];
      if (!sheets.has(sheet)) sheets.set(sheet, fetch(`${base}images-${sheet}.bin`).then(r => r.blob()));
      const blob = (await sheets.get(sheet)).slice(start, start + size, "image/webp");
      const bitmap = await createImageBitmap(blob, { imageOrientation: flip ? "flipY" : "none", premultiplyAlpha: "none", colorSpaceConversion: "none" });
      for (const texture of image.textures) { texture.image = bitmap; texture.needsUpdate = true; }
    })();
  }
  const imagesOf = material => {
    const ids = new Set();
    for (const key in material) if (material[key]?.isTexture) images.forEach((image, id) => { if (image.textures.some(t => t.source === material[key].source)) ids.add(id); });
    return [...ids];
  };
  for (const [path, id] of head.sharedImages) useImage(shared[path], id);
  const graph = decode(head.graph);
  const imageLists = new Map();
  function dress(material) {
    if (!imageLists.has(material)) imageLists.set(material, Promise.all(imagesOf(material).map(loadImage)));
    return imageLists.get(material);
  }

  const { world } = graph.street;
  const chunks = head.chunks.map(([pack, run, group, x, y, z, radius, limit]) => ({ pack, run, group: head.groups[group], x, z, radius, limit, mesh: null, state: 0 }));
  async function addChunk(chunk) {
    chunk.state = 1;
    const material = decode(chunk.group.material);
    const [[buffers]] = await Promise.all([
      ask({ pack: new URL(base + chunk.pack, document.baseURI).href, run: chunk.run, group: { uv: chunk.group.uv, blended: chunk.group.blended } }), dress(material)]);
    const mesh = chunk.mesh = new de(build(buffers), material);
    mesh.castShadow = !!chunk.group.cast;
    mesh.receiveShadow = !!chunk.group.receive;
    mesh.matrixAutoUpdate = false;
    world.add(mesh);
    chunk.state = 2;
  }
  const models = [];
  const loadModels = pack => models[pack] ??=
    ask({ pack: new URL(base + head.packs[pack], document.baseURI).href }).then(shapes => shapes.map(build));
  const cells = head.props.map((name, id) => {
    const [i, j] = name.split("_").map(Number);
    return { id, x: i * 96, z: j * 96, always: name === "always", state: 0 };
  });
  async function addProps(cell) {
    cell.state = 1;
    const list = waiting.get(cell.id);
    await Promise.all([...list.map(async ({ object, pack, shape }) => { object.geometry = (await loadModels(pack))[shape]; }),
      ...[...new Set(list.map(({ object }) => object.material))].map(dress)]);
  }

  let active = 0;
  const gap = (item, x, z) => Math.hypot(item.x - x, item.z - z) - (item.radius ?? 68);
  // Keep detail a little past its draw range. Release it once it is well behind the camera.
  function stream(x, z, room = 6) {
    const jobs = [];
    for (const cell of cells) if (!cell.state && (cell.always || gap(cell, x, z) < 120)) jobs.push([cell.always ? -1e3 : gap(cell, x, z), () => addProps(cell)]);
    for (const chunk of chunks) {
      const away = gap(chunk, x, z);
      if (chunk.state === 2 && chunk.limit && away > chunk.limit + 90) {
        chunk.mesh.removeFromParent();
        chunk.mesh.geometry.dispose();
        chunk.mesh = null;
        chunk.state = 0;
      } else if (!chunk.state && (!chunk.limit || away < chunk.limit + 30)) jobs.push([away, () => addChunk(chunk)]);
    }
    jobs.sort((a, b) => a[0] - b[0]);
    return jobs.slice(0, Math.max(0, room - active)).map(([, job]) => { active++; return job().finally(() => active--); });
  }
  function cull(x, z) {
    for (const { mesh, limit, x: cx, z: cz, radius } of chunks)
      if (mesh && limit) mesh.visible = (cx - x) ** 2 + (cz - z) ** 2 <= (limit + radius) ** 2;
  }
  // Everything close enough to read on the title screen arrives before play.
  async function surround(x, z, reach) {
    const first = [...cells.filter(cell => cell.always || gap(cell, x, z) < reach).map(cell => () => addProps(cell)),
      ...chunks.filter(chunk => gap(chunk, x, z) < reach).map(chunk => () => addChunk(chunk))];
    // The dog and other moving characters use these, so no street cell asks for them.
    for (const id of head.castImages) first.push(() => loadImage(id));
    let done = 0;
    await Promise.all(first.map(job => job().then(() => onProgress(++done / first.length))));
    for (const [, id] of head.sharedImages) loadImage(id);
  }
  const materials = head.groups.map(group => decode(group.material));
  return { ...graph, materials, ground, dress, surround, stream, cull };
}
