// Bakes the street in Chrome, then bundles the game without its generators.
// CHROME=/path/to/chrome npm run build
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import http from "node:http";
import { gzipSync } from "node:zlib";
import * as acorn from "acorn";
import * as walk from "acorn-walk";
import * as esbuild from "esbuild";
import { chromium } from "playwright-core";
import sharp from "sharp";

const source = fs.readFileSync("src/game.js", "utf8");
const parse = code => acorn.parse(code, { ecmaVersion: 2023, sourceType: "module" });

// The generators and the objects only they use are reachable from bakeStreet() alone.
function shake(code) {
  const statements = [], owners = new Map();
  const bind = (pattern, item) => {
    if (pattern.type === "Identifier") owners.set(pattern.name, item);
    else if (pattern.type === "ObjectPattern") pattern.properties.forEach(p => bind(p.value, item));
    else pattern.elements.forEach(p => p && bind(p, item));
  };
  for (const node of parse(code).body) {
    if (node.type === "ImportDeclaration") { statements.push({ node, keep: true, text: code.slice(node.start, node.end) }); continue; }
    for (const part of node.type === "VariableDeclaration" ? node.declarations : [node]) {
      const item = { node: part, variable: node.type === "VariableDeclaration",
        text: node.type === "VariableDeclaration" ? `${node.kind} ${code.slice(part.start, part.end)};` : code.slice(part.start, part.end) };
      if (part.id) bind(part.id, item);
      statements.push(item);
    }
  }
  for (const item of statements) {
    item.uses = new Set();
    walk.full(item.node, node => { if (node.type === "Identifier" && owners.has(node.name)) item.uses.add(node.name); });
  }
  const queue = [];
  const keep = item => { if (!item.keep) { item.keep = true; queue.push(item); } };
  keep(statements.at(-1));
  for (;;) {
    while (queue.length) for (const name of queue.pop().uses) keep(owners.get(name));
    for (const item of statements) if (!item.keep && !item.node.id)
      if ([...item.uses].some(name => owners.get(name).variable && owners.get(name).keep)) keep(item);
    if (!queue.length) break;
  }
  return { code: statements.filter(item => item.keep).map(item => item.text).join("\n"),
    names: [...owners].filter(([, item]) => item.keep && item.variable).map(([name]) => name) };
}
async function bundle(contents, outfile, define, minify) {
  await esbuild.build({ stdin: { contents, resolveDir: "src" }, bundle: true, format: "iife", target: "chrome109", outfile, define, minify, legalComments: "eof", logLevel: "warning" });
}

const release = shake((await esbuild.transform(source, { define: { BAKE: "false" }, minifySyntax: true, target: "es2022" })).code);

fs.rmSync("assets", { recursive: true, force: true });
fs.mkdirSync("assets");
for (const file of fs.readdirSync("src/textures")) {
  fs.copyFileSync(`src/textures/${file}`, `assets/${file}`);
  await sharp(`src/textures/${file}`).resize(256).webp({ quality: 72 }).toFile(`assets/${file.replace(".", "-small.")}`);
}

await bundle(source + `\nglobalThis.scope = { ${release.names.map(name => `${name}: () => ${name}`).join(", ")} };`, "assets/bake.js", { BAKE: "true" }, false);
const received = new Map();
// Only the page opened below knows this path, so nothing else can read files or post packs.
const root = `/${randomUUID()}/`;
const server = http.createServer(async (request, response) => {
  if (!request.url.startsWith(root)) { response.writeHead(404); return response.end(); }
  const path = request.url.slice(root.length).split("?")[0];
  if (request.method === "POST") {
    const parts = [];
    for await (const part of request) parts.push(part);
    received.set(path, Buffer.concat(parts));
    return response.end();
  }
  const page = !path;
  if (!page && !fs.existsSync(path)) { response.writeHead(404); return response.end(); }
  response.setHeader("content-type", page ? "text/html" : path.endsWith(".js") ? "text/javascript" : "image/webp");
  response.end(page ? fs.readFileSync("index.html", "utf8").replaceAll("assets/game.js", "assets/bake.js") : fs.readFileSync(path));
}).listen(0, "127.0.0.1");
const browser = await chromium.launch({ executablePath: process.env.CHROME, channel: process.env.CHROME ? undefined : "chrome" });
const page = await browser.newPage();
page.on("pageerror", error => { console.error(error); process.exit(1); });
await page.goto(`http://127.0.0.1:${server.address().port}${root}`);
await page.waitForFunction(() => globalThis.bakeStreet);
const { index, paths, images } = await page.evaluate(async () => {
  await dressed;
  const shared = [], seen = new Set();
  function visit(value, path, depth) {
    if (!value || typeof value !== "object" || seen.has(value) || ArrayBuffer.isView(value)) return;
    seen.add(value);
    if (value.isMaterial || value.isTexture || value.isBufferGeometry) shared.push({ value, path });
    if (value.isBufferGeometry || value.isTexture || depth > 4) return;
    if (value instanceof Map || value instanceof Set) [...value.values()].forEach((child, j) => visit(child, `[...${path}.values()][${j}]`, depth + 1));
    else for (const key of Object.keys(value)) visit(value[key], Array.isArray(value) ? `${path}[${key}]` : `${path}[${JSON.stringify(key)}]`, depth + 1);
  }
  for (const name in scope) visit(scope[name](), name, 0);
  const result = bakeStreet(shared), castImages = [];
  const post = (name, body) => fetch(name, { method: "POST", body });
  // Painted canvases are the only data textures with mipmaps, apart from the noise the game still computes.
  const slots = new Map(result.images.map(({ source }, id) => [source, id])), sharedImages = [];
  for (const { value, path } of shared) {
    if (!value.isDataTexture || !value.generateMipmaps || value === scope.streetNoise()) continue;
    if (!slots.has(value.source)) { castImages.push(result.images.length); slots.set(value.source, result.images.length); result.images.push({ source: value.source, flipY: value.flipY, near: 0 }); }
    if (!result.paths.includes(path)) result.paths.push(path);
    sharedImages.push([result.paths.indexOf(path), slots.get(value.source)]);
  }
  Object.assign(result.index, { sharedImages, castImages });
  for (const name in result.files) await post(name, result.files[name]);
  const images = [];
  for (const [id, { source, flipY, near }] of result.images.entries()) {
    const { data, width, height } = source.data;
    await post("image" + id, data);
    images.push({ width, height, flipY, near });
  }
  await post("main", result.main.finish({}));
  return { index: result.index, paths: result.paths, images };
});
await browser.close();
server.close();
fs.rmSync("assets/bake.js");

// Nearest images first, in sheets small enough to stream.
const sheets = [], previews = { name: "previews", size: 0, parts: [] };
function file(sheet, bytes) {
  const place = [sheet.name, sheet.size, bytes.length];
  sheet.parts.push(bytes);
  sheet.size += bytes.length;
  return place;
}
index.images = [];
for (const [id, { width, height, flipY }] of [...images.entries()].sort((a, b) => a[1].near - b[1].near)) {
  const pixels = received.get("image" + id), opaque = pixels.every((value, j) => j % 4 !== 3 || value === 255);
  const image = sharp(pixels, { raw: { width, height, channels: 4 } });
  const encode = (picture, quality) => picture.webp(opaque ? { quality, smartSubsample: true } : { quality: quality + 6, alphaQuality: 100, exact: true }).toBuffer();
  if (!sheets.length || sheets.at(-1).size > 250000) sheets.push({ name: "images-" + sheets.length, size: 0, parts: [] });
  index.images[id] = { flip: +flipY, full: file(sheets.at(-1), await encode(image, 84)),
    small: file(previews, await encode(image.clone().resize(Math.ceil(width / 4), Math.ceil(height / 4), { fit: "fill" }), 70)) };
}
for (const { name, parts } of [previews, ...sheets]) fs.writeFileSync(`assets/${name}.bin`, Buffer.concat(parts));

const main = received.get("main"), body = main.subarray(8 + main.readUInt32LE(0) + (-main.readUInt32LE(0) & 7));
const json = Buffer.from(JSON.stringify(index)), head = Buffer.alloc(8);
head.writeUInt32LE(json.length);
const write = (name, data) => fs.writeFileSync(`assets/${name}.pack`, gzipSync(data, { level: 9 }));
write("street", Buffer.concat([head, json, Buffer.alloc(-json.length & 7), body]));
for (const [name, data] of received) if (!/^(image\d+|main)$/.test(name)) write(name, data);

await bundle(release.code + `\nfunction bakedObjects() { return [${paths.join(", ")}]; }`, "assets/game.js", {}, true);
await esbuild.build({ entryPoints: ["src/street/worker.js"], bundle: true, format: "iife", target: "chrome109", minify: true, outfile: "assets/worker.js" });
