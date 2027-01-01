const arrays = { Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array };

// Packs are stored gzipped because GitHub Pages does not compress binary files.
export async function openPack(url) {
  const response = await fetch(url);
  if (!response.ok) throw Error(`${url}: ${response.status}`);
  const buffer = await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const length = new DataView(buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, length)));
  const start = 8 + length + (-length & 7);
  return { head, view: ([type, at, count]) => new arrays[type](buffer, start + at, count) };
}

// Components per vertex in each geometry stream.
export const strides = { wide: 3, position: 3, normal: 3, uv: 2, color: 3, palette: 1, joint: 4, weight: 4, index: 1, index32: 1 };
// Bits of the third number stored per shape.
export const flags = ["wide", "p", "uv", "c", "palette", "sphere", "long"];
