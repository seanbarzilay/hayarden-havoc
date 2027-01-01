import { P, ui, Zt, on, de, or, tn, Le, Qe, Ar, On, _s, dt } from "../three.js";
import { assetUrl, download, openPack } from "./pack.js";

const textureFields = ["wrapS", "wrapT", "magFilter", "minFilter", "anisotropy", "colorSpace", "generateMipmaps", "mapping"];
const materialClasses = { MeshStandardMaterial: Ar, MeshBasicMaterial: On, SpriteMaterial: _s };

function fill(geometry, { position, normal, uv, color, palette, joint, weight, sphere, index }) {
  geometry.setAttribute("position", new Qe(position, 3));
  geometry.setAttribute("normal", new Qe(normal, 4, true));
  if (uv) geometry.setAttribute("uv", new Qe(uv, 2));
  if (color) geometry.setAttribute("color", new Qe(color, 3));
  if (palette) geometry.setAttribute("palette", new Qe(palette, 1));
  if (joint) {
    geometry.setAttribute("skinIndex", new Qe(joint, 4));
    geometry.setAttribute("skinWeight", new Qe(weight, 4, true));
  }
  geometry.setIndex(new Qe(index, 1));
  geometry.boundingSphere = sphere ? new ui(new P(...sphere), sphere[3]) : null;
  return geometry;
}

const fetchSheet = sheet => download(assetUrl(sheet + ".bin")).then(response => response.blob());

export function startWorker(url) {
  const worker = new Worker(url), replies = new Map();
  let serial = 0;
  worker.onmessage = ({ data: { id, error, result } }) => {
    const { resolve, reject } = replies.get(id);
    replies.delete(id);
    if (error) reject(error); else resolve(result);
  };
  return request => new Promise((resolve, reject) => {
    replies.set(++serial, { resolve, reject });
    worker.postMessage({ id: serial, ...request });
  });
}

// Rebuilds the recorded street and streams its geometry and textures around the camera.
export async function restoreStreet({ ask, shared, weatherStreet, setPalette, setGround, onProgress }) {
  const address = pack => assetUrl(pack + ".pack");
  // Everything the first view needs is on its way before the index has been read.
  const sheets = new Map([["previews", fetchSheet("previews")]]), contacts = openPack(address("contacts"));
  ask({ warm: address("start") });
  const { head, view } = await openPack(address("street"));
  const { nodes } = head, built = new Array(nodes.length), images = [], clouds = [[], []], skyLit = [];
  setPalette(view(head.palette));
  // Models exist at once, so clones share them. Their vertices follow with the pack.
  const packs = head.packs.map(([name, opening]) => ({ name, opening, models: [], materials: new Set(), loading: null }));
  const place = name => {
    const [x, z] = name.split("_").map(part => part * 96);
    return { x, z };
  };
  const cells = head.props.map(name => ({ ...place(name), packs: new Set(), state: 0 }));
  function model([cell, pack, shape]) {
    cells[cell].packs.add(packs[pack]);
    return packs[pack].models[shape] ??= new Le();
  }
  function decode(value) {
    if (!Array.isArray(value)) return value;
    const id = value[0];
    return built[id] ??= make(nodes[id], id);
  }
  function make(node, id) {
    if (node.s !== undefined) return shared[node.s];
    if (node.b) return view(node.b);
    if (node.mm) {
      const points = new Float32Array(node.mm[2]);
      clouds[node.far].push([points, node.mm]);
      return points;
    }
    if (node.a) return node.a.map(decode);
    if (node.rows) {
      const data = view(node.rows), unit = data instanceof Int32Array ? 1e3 : 1, width = node.keys.length, rows = [];
      for (let j = 0; j < data.length; j += width) rows.push(Object.fromEntries(node.keys.map((key, k) => [key, data[j + k] / unit])));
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
      if (node.sky) skyLit.push(material);
      const { weather } = material.userData;
      if (weather) weatherStreet(material, weather.wall, weather.wearScale);
      return material;
    }
    if (node.g && node.o === undefined) return model(node.g);
    if (node.o !== undefined) {
      const material = node.o && decode(node.mat);
      const object = node.o === 2 ? new or(material) : node.o ? new de(model(node.g), material) : new on();
      if (node.g) packs[node.g[1]].materials.add(material);
      built[id] = object;
      if (node.p) object.position.fromArray(node.p);
      if (node.q) object.rotation.set(...node.q);
      if (node.z) object.scale.fromArray(node.z);
      if (node.h) object.visible = false;
      object.castShadow = !!node.cs;
      object.receiveShadow = !!node.rs;
      if (node.ro) object.renderOrder = node.ro;
      if (node.u) object.userData = decode(node.u);
      if (node.ch) object.add(...node.ch.map(decode));
      return object;
    }
    const result = built[id] = {};
    for (const key in node.d) result[key] = decode(node.d[key]);
    return result;
  }

  // Every image arrives as a small preview first. Files hold them back to back, nearest to the start first.
  function useImage(texture, id) { (images[id] ??= { textures: [] }).textures.push(texture); }
  async function showImage(id, sheet, start, size) {
    if (!sheets.has(sheet)) sheets.set(sheet, fetchSheet(sheet));
    const blob = (await sheets.get(sheet)).slice(start, start + size, "image/webp");
    const bitmap = await createImageBitmap(blob, { imageOrientation: head.images[id].flip ? "flipY" : "none", premultiplyAlpha: "none", colorSpaceConversion: "none" });
    for (const texture of images[id].textures) {
      texture.dispose();
      texture.image = bitmap;
      texture.needsUpdate = true;
    }
  }
  const loadImage = id => images[id].small ??= showImage(id, ...head.images[id].small);
  const imagesOf = material => {
    const sources = new Set(Object.values(material).filter(value => value?.isTexture).map(({ source }) => source));
    return [...images.keys()].filter(id => images[id].textures.some(({ source }) => sources.has(source)));
  };
  for (const [path, id] of head.sharedImages) useImage(shared[path], id);
  const graph = decode(head.graph);
  const imageLists = new Map();
  let settled = false;
  function dress(material) {
    if (!imageLists.has(material)) imageLists.set(material, imagesOf(material));
    return Promise.all(imageLists.get(material).filter(id => settled || head.images[id].early).map(loadImage));
  }

  const { world } = graph.street;
  const chunks = [];
  function listChunks(rows) {
    for (const [pack, run, group, x, y, z, radius, limit] of rows) chunks.push({ pack, run, group: head.groups[group], x, z, radius, limit, mesh: null, state: 0 });
  }
  listChunks(head.chunks);
  async function addChunk(chunk, compile) {
    chunk.state = 1;
    const { group } = chunk, material = decode(group.material);
    const [[buffers]] = await Promise.all([ask({ pack: address(chunk.pack), run: chunk.run, group: { uv: group.uv, blended: group.blended } }), dress(material)]);
    const mesh = chunk.mesh = new de(fill(new Le(), buffers), material);
    mesh.castShadow = !!group.cast;
    mesh.receiveShadow = !!group.receive;
    mesh.matrixAutoUpdate = false;
    await compile?.([mesh]);
    world.add(mesh);
    chunk.state = 2;
  }
  function loadPack(pack) {
    return pack.loading ??= Promise.all([ask({ pack: address(pack.name) }), ...[...pack.materials].map(dress)]).then(([shapes]) => {
      pack.models.forEach((geometry, j) => fill(geometry, shapes[j]));
    });
  }
  function addProps(cell) {
    cell.state = 1;
    return Promise.all([...cell.packs].map(loadPack));
  }

  let active = 0;
  // Cells without a place, such as the cast, are always wanted.
  const gap = (item, x, z) => Number.isNaN(item.x) ? -Infinity : Math.hypot(item.x - x, item.z - z) - (item.radius ?? 68);
  // Starts the nearest missing pieces. Detail is released once it is well behind the camera.
  function stream(x, z, compile) {
    const jobs = [], wanted = new Map();
    images.forEach((image, id) => {
      if (!image.small || image.sharp) return;
      const away = Math.min(...head.images[id].cells.map(cell => gap(place(cell), x, z)));
      if (away < 30 || !head.images[id].cells.length) jobs.push([away, () => image.sharp = image.small.then(() => showImage(id, ...head.images[id].full))]);
    });
    for (const cell of cells) if (!cell.state && gap(cell, x, z) < 120) jobs.push([gap(cell, x, z), () => addProps(cell)]);
    for (const chunk of chunks) {
      const away = gap(chunk, x, z);
      if (chunk.state === 2 && away > chunk.limit + 90) {
        chunk.mesh.removeFromParent();
        chunk.mesh.geometry.dispose();
        chunk.mesh = null;
        chunk.state = 0;
      } else if (!chunk.state && away < chunk.limit + 30) {
        if (!wanted.has(chunk.pack)) wanted.set(chunk.pack, { away, list: [] });
        const pack = wanted.get(chunk.pack);
        pack.away = Math.min(pack.away, away);
        pack.list.push(chunk);
      }
    }
    // The worker soon forgets a pack, so take everything needed from it at once.
    for (const { away, list } of wanted.values()) jobs.push([away, () => Promise.all(list.map(chunk => addChunk(chunk, compile)))]);
    jobs.sort((a, b) => a[0] - b[0]);
    for (const [, job] of jobs.slice(0, 6 - active)) { active++; job().finally(() => active--); }
    return jobs.length > 0 || active > 0;
  }
  function cull(x, z) {
    for (const { mesh, limit, x: cx, z: cz, radius } of chunks)
      if (mesh) mesh.visible = (cx - x) ** 2 + (cz - z) ** 2 <= (limit + radius) ** 2;
  }
  // Wrecked props rest on these points, so play cannot start without the near ones.
  async function loadContacts(far) {
    const pack = await (far ? openPack(address("later")) : contacts);
    for (const [points, source] of clouds[far]) {
      const columns = pack.view(source), n = columns.length / 3;
      for (let j = 0; j < points.length; j++) points[j] = columns[j % 3 * n + Math.floor(j / 3)] / 1e3;
    }
    return pack;
  }
  // Loads what stands around the title. The rest streams in while it is on screen.
  async function open() {
    const first = [() => loadContacts(0), ...packs.filter(pack => pack.opening).map(pack => () => loadPack(pack)),
      ...chunks.map(chunk => () => addChunk(chunk))];
    // The dog and other moving characters use these, so no street cell asks for them.
    for (const id of head.castImages) first.push(() => loadImage(id));
    let done = 0;
    await Promise.all(first.map(job => job().then(() => onProgress(++done / first.length))));
  }
  // What the opening left out. Nothing may ask for more before this.
  async function settle() {
    settled = true;
    const [{ head: { chunks, surfaces }, view }] = await Promise.all([loadContacts(1), ...packs.filter(pack => pack.loading).flatMap(pack => [...pack.materials].map(dress))]);
    listChunks(chunks);
    return view(surfaces);
  }
  const loadGround = async () => setGround(await ask({ ground: assetUrl("ground.webp") }));
  for (const { material } of head.groups) decode(material);
  return { ...graph, skyLit, open, settle, loadGround, stream, cull };
}
