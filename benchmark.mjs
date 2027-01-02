// Compare compatible production bundles against the same local assets.
import { chromium } from "playwright-core";
import { resolve, sep } from "node:path";
import { existsSync } from "node:fs";
import { strict as assert } from "node:assert";

const root = process.cwd();
const site = "https://benchmark.invalid/";
const bundle = resolve(process.argv[2] ?? "assets/game.js");
assert.ok(existsSync(bundle), "Build the game or pass a game.js bundle");
const browser = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" }),
  args: ["--disable-frame-rate-limit", "--disable-gpu-vsync"]
});
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    const path = resolve(root, "." + (url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname)));
    if (url.origin !== site.slice(0, -1) || !path.startsWith(root + sep)) return route.abort();
    return route.fulfill({ path: url.pathname === "/assets/game.js" ? bundle : path });
  });
  await page.goto(site);
  await page.waitForSelector("canvas[data-ready]", { timeout: 60000 });
  console.log(bundle, browser.version(), await page.evaluate(() => {
    const gl = document.querySelector("canvas[data-ready]").getContext("webgl2");
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    return [info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL), gl.drawingBufferWidth, gl.drawingBufferHeight];
  }));
  await page.click("#explore");
  const frames = 240;
  let total = 0, count = 0;
  async function sample(label, warmup = 2000) {
    await page.waitForTimeout(warmup);
    const { elapsed, median, p90 } = await page.evaluate(async n => {
      const intervals = [];
      await new Promise(requestAnimationFrame);
      const start = performance.now();
      let previous = start;
      for (let j = 0; j < n; j++) {
        await new Promise(requestAnimationFrame);
        const now = performance.now();
        intervals.push(now - previous);
        previous = now;
      }
      intervals.sort((a, b) => a - b);
      return { elapsed: previous - start, median: intervals[n / 2], p90: intervals[Math.floor(.9 * n)] };
    }, frames);
    assert.deepEqual(errors, []);
    total += elapsed;
    count += frames;
    console.log(label, (1000 * frames / elapsed).toFixed(1), "FPS, median", median.toFixed(2), "ms, p90", p90.toFixed(2), "ms");
  }

  await sample("HaYarden", 4500);
  for (const label of ["Ben Gurion", "Oryx ridge"]) {
    await page.selectOption("#destination", { label });
    await sample(label);
  }
  await page.click("#guide-open");
  await page.click("#goose-menu");
  await page.locator("#hunt-lineup button").filter({ hasText: "Thorn Monarch" }).click();
  await sample("Thorn Monarch");
  console.log(count, "frames,", (1000 * count / total).toFixed(1), "FPS overall");
  await page.close();
} finally {
  await browser.close();
}
