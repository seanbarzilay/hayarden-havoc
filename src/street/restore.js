import { P, ui, Zt, on, de, or, tn, Le, Qe, Ar, On, _s, dt } from "../three.js";
import { createDemolition } from "./demolition.js";
import { download, openPack } from "./pack.js";
import { textureDetail } from "./detail.js";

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
export async function restoreStreet({ base, ask, sky, shared, scene, weatherStreet, setPalette, setGround, onProgress, buildings, refreshShade }) {
  const [{ head, view }] = await Promise.all([openPack(base + "street.pack"), sky]);
  const { nodes } = head, built = new Array(nodes.length), images = [], clouds = [];
  setPalette(view(head.palette));
  // Models exist at once, so clones share them. Their vertices follow with the pack.
  const packs = head.packs.map(([name, opening]) => ({ name, opening, models: [], materials: new Set(), loading: null }));
  const cells = head.props.map(name => {
    const [x, z] = name.split("_").map(part => part * 96);
    return { x, z, packs: new Set(), state: 0 };
  });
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
      clouds.push([points, node.mm]);
      return points;
    }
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
      if (node.sky) material.envMap = scene.environment;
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

  // Every image arrives as a small preview first. Full ones are packed back to back, nearest to the start first.
  const sheets = new Map();
  function useImage(texture, id) { (images[id] ??= { textures: [] }).textures.push(texture); }
  async function readImage([sheet, start, size]) {
    if (!sheets.has(sheet)) sheets.set(sheet, download(base + sheet + ".bin").then(r => r.blob()));
    return (await sheets.get(sheet)).slice(start, start + size, "image/webp");
  }
  async function showImage(id, blob) {
    const bitmap = await createImageBitmap(blob, { imageOrientation: head.images[id].flip ? "flipY" : "none", premultiplyAlpha: "none", colorSpaceConversion: "none" });
    for (const texture of images[id].textures) {
      texture.dispose();
      texture.image = bitmap;
      texture.needsUpdate = true;
    }
  }
  const detail = textureDetail(
    async id => showImage(id, await readImage(head.images[id].small)),
    id => readImage(head.images[id].full), showImage,
    error => console.warn("Keeping street texture preview", error)
  );
  const imagesOf = material => {
    const ids = new Set();
    for (const key in material) if (material[key]?.isTexture) images.forEach((image, id) => { if (image.textures.some(t => t.source === material[key].source)) ids.add(id); });
    return [...ids];
  };
  for (const [path, id] of head.sharedImages) useImage(shared[path], id);
  const graph = decode(head.graph);
  let shadowRevision = 0;
  const demolition = createDemolition(view(head.targets), graph, buildings, () => {
    shadowRevision++;
    refreshShade();
  });
  const imageLists = new Map();
  function dress(material) {
    if (!imageLists.has(material)) imageLists.set(material, Promise.all(imagesOf(material).map(detail.request)));
    return imageLists.get(material);
  }

  const { world } = graph.street, address = pack => new URL(base + pack, document.baseURI).href;
  const chunks = head.chunks.map(([pack, run, group, x, y, z, radius, limit, opening]) => ({ pack, run, group: head.groups[group], x, z, radius, limit, opening, mesh: null, state: 0 }));
  async function addChunk(chunk, compile) {
    chunk.state = 1;
    const { group } = chunk, material = decode(group.material);
    const [[buffers]] = await Promise.all([ask({ pack: address(chunk.pack), run: chunk.run, group: { uv: group.uv, blended: group.blended } }), dress(material)]);
    const mesh = chunk.mesh = new de(fill(new Le(), buffers), material);
    // A row of balconies or a strip of road can have a bounding sphere
    // several blocks wide. Use its actual world-space extents for culling.
    mesh.geometry.computeBoundingBox();
    mesh.castShadow = !!group.cast;
    mesh.receiveShadow = !!group.receive;
    mesh.matrixAutoUpdate = false;
    await compile?.([mesh]);
    demolition.attach(mesh.geometry.index,buffers.spans);
    if (mesh.castShadow) {
      mesh.layers.enable(1);
      shadowRevision++;
    }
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
    const jobs = [];
    for (const cell of cells) if (!cell.state && gap(cell, x, z) < 120) jobs.push([gap(cell, x, z), () => addProps(cell)]);
    for (const chunk of chunks) {
      const away = gap(chunk, x, z);
      if (chunk.state === 2 && chunk.limit && away > chunk.limit + 90) {
        demolition.detach(chunk.mesh.geometry.index);
        chunk.mesh.removeFromParent();
        chunk.mesh.geometry.dispose();
        chunk.mesh = null;
        chunk.state = 0;
      } else if (!chunk.state && (!chunk.limit || away < chunk.limit + 30)) {
        // A large batch of trim can span several blocks. Its bounding sphere
        // used to outrank even the building the player was standing beside.
        // Load nearby masonry and paving first when jumping across the map.
        const surface = decode(chunk.group.material).userData.weather;
        const priority = Math.max(-24,away) - (surface && !chunk.limit ? 88 : 0);
        jobs.push([priority, () => addChunk(chunk, compile)]);
      }
    }
    jobs.sort((a, b) => a[0] - b[0]);
    for (const [, job] of jobs.slice(0, 12 - active)) { active++; job().finally(() => active--); }
    return jobs.length > 0 || active > 0;
  }
  function cull(x, z, view, shadows) {
    for (const { mesh, limit } of chunks) {
      if (!mesh) continue;
      const box = mesh.geometry.boundingBox;
      const dx = Math.max(box.min.x - x, 0, x - box.max.x);
      const dz = Math.max(box.min.z - z, 0, z - box.max.z);
      // Even the large permanent batches disappear into exponential
      // street fog beyond 540 m (less than 0.1% contrast).
      const range = limit || 540;
      mesh.visible = dx*dx + dz*dz <= range*range &&
        (!view || (shadows && mesh.castShadow) || view.intersectsBox(box));
    }
  }
  // Wrecked props rest on these points, so play cannot start without them.
  async function loadContacts() {
    const contacts = await openPack(base + "contacts.pack");
    for (const [points, source] of clouds) {
      const columns = contacts.view(source), n = columns.length / 3;
      for (let j = 0; j < points.length; j++) points[j] = columns[j % 3 * n + Math.floor(j / 3)] / 1e3;
    }
  }
  // Loads what stands around the title. The rest streams in while it is on screen.
  async function open() {
    const first = [loadContacts, ...packs.filter(pack => pack.opening).map(pack => () => loadPack(pack)),
      ...chunks.filter(chunk => chunk.opening).map(chunk => () => addChunk(chunk))];
    // The dog and other moving characters use these, so no street cell asks for them.
    for (const id of head.castImages) first.push(() => detail.request(id));
    let done = 0;
    await Promise.all(first.map(job => job().then(() => onProgress(++done / first.length))));
  }
  // What play can start without: full textures and baked ground shade.
  function finish() {
    return Promise.all([
      openPack(base + "ground.pack").then(ground => setGround(ground.view(ground.head.field))),
      detail.start(head.sharedImages.map(([, id]) => id))
    ]);
  }
  const materials = head.groups.map(group => decode(group.material));
  function releaseImages() {
    images.forEach(image => { for (const texture of image.textures) texture.dispose(); });
  }
  return { ...graph, demolition, materials, open, finish, stream, cull, releaseImages,
    get shadowRevision() { return shadowRevision; } };
}
