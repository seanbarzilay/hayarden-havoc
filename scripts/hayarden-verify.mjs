import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const command = process.argv[2];
if (!['discover', 'desktop', 'portrait'].includes(command)) {
  console.error('Usage: node scripts/hayarden-verify.mjs <discover|desktop|portrait>');
  process.exit(1);
}
const root = fileURLToPath(new URL('../index.html', import.meta.url));
const out = resolve(process.env.VERIFY_OUT || join(homedir(), 'verify_shots'));
const port = process.env.CHROME_DEBUG_PORT || '9227';
assert(/^\d{1,5}$/.test(port) && Number(port) > 0 && Number(port) <= 65535, 'Invalid CHROME_DEBUG_PORT');
const original = readFileSync(root, 'utf8');
function replaceOnce(html, from, to) {
  assert.equal(html.split(from).length, 2, from);
  return html.replace(from, to);
}
let html = replaceOnce(original, '  r.settings(U, N);\n  function W()', `  r.settings(U, N);
  window.verify = {
    state: a, props: l, dog: e, camera: t,
    place(x,z,heading) {
      e.position.set(x, Xn(x,z), z);
      e.rotation.y = S = heading;
      v = p = 0;
      M.set(0,0);
      _t(1,0,true);
    },
    canPlace(x,z) { return ri(x,z,0.38); },
    covers() {
      const out=[];
      i.traverse(o=>{
        if (!o.userData.chaseCover) return;
        const wp=o.getWorldPosition(new P());
        let opacity=1;
        o.traverse(m=>{if(m.isMesh) opacity=Math.min(opacity,m.material.opacity)});
        out.push({x:wp.x,z:wp.z,opacity,kind:o.userData.chaseCover});
      });
      return out;
    },
    hit(prop, strength, type = 'bark') {
      if (type === 'pedDrop') dropPedestrianItem(prop, prop.start.x - 1, prop.start.z);
      else at(prop,strength,prop.start.x + 1,prop.start.z,type);
    },
    takeout() { dropTakeout({x:e.position.x,z:e.position.z,dx:1,dz:0},3); }
  };
  function W()`);
html = replaceOnce(html, '  function o(c, h, d, u, f, m = "triangle", M = 0, p = 0) {',
  '  window.verifyAudio = () => [i?.state, t?.gain.value];\n  function o(c, h, d, u, f, m = "triangle", M = 0, p = 0) {');
const fixtureDir = mkdtempSync(join(tmpdir(), 'hayarden-verify-'));
process.once('exit', () => rmSync(fixtureDir, { recursive: true, force: true }));
const probePath = join(fixtureDir, 'probe.html');
writeFileSync(probePath, html);
const pages = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
const page = pages.find(p => p.type === 'page');
assert(page, 'No Chrome page available for verification');
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let seq = 0;
const pending = new Map(), consoleErrors = [], pageErrors = [], external = [], requests = [];
socket.onmessage = event => {
  const { id, result, error, method, params } = JSON.parse(event.data);
  if (id) {
    const { resolve, reject } = pending.get(id);
    pending.delete(id);
    if (error) reject(new Error(JSON.stringify(error)));
    else resolve(result);
  }
  if (method === 'Runtime.consoleAPICalled' && ['error','assert'].includes(params.type))
    consoleErrors.push(params.args.map(arg => arg.value || arg.description));
  if (method === 'Runtime.exceptionThrown')
    pageErrors.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
  if (method === 'Log.entryAdded' && params.entry.level === 'error') consoleErrors.push(params.entry.text);
  if (method === 'Network.requestWillBeSent') {
    requests.push(params.request.url);
    if (/^(https?|wss?):/i.test(params.request.url)) external.push(params.request.url);
  }
};
function send(method, params = {}) {
  const id = ++seq;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
const evaluate = async expression => {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise:true, returnByValue:true });
  if (exceptionDetails) throw new Error(exceptionDetails.exception.description);
  return result.value;
};
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(expression, ms = 30000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (await evaluate(expression)) return;
    await wait(75);
  }
  throw new Error('Timed out: ' + expression);
}
async function ready(path, width, height, touch) {
  await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:touch});
  await send('Emulation.setTouchEmulationEnabled', {enabled:touch,maxTouchPoints:touch?5:1});
  const url = pathToFileURL(path).href;
  await send('Page.navigate',{url});
  await until(`location.href === ${JSON.stringify(url)} && document.querySelector('canvas')?.dataset.ready === 'true'`,60000);
  return evaluate(`(() => {
    const gl=document.querySelector('canvas').getContext('webgl2');
    return {width:innerWidth,height:innerHeight,framesVisible:!document.hidden,touch:navigator.maxTouchPoints,
      renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)};
  })()`);
}
async function press(code, key, duration=45) {
  await send('Input.dispatchKeyEvent',{type:'keyDown',code,key});
  await wait(duration);
  await send('Input.dispatchKeyEvent',{type:'keyUp',code,key});
}
const bark = () => press('Space',' ');
async function tap(selector) {
  const {x,y} = await evaluate(`(() => {
    const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    return {x:r.x+r.width/2,y:r.y+r.height/2};
  })()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await wait(65);
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}
async function shot(name) {
  const {data} = await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,fromSurface:true});
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, name + '.png'),Buffer.from(data,'base64'));
}
function result() {
  console.log(JSON.stringify({ consoleErrorCount: consoleErrors.length, pageErrorCount: pageErrors.length,
    externalCount: external.length, consoleErrors, pageErrors, external, requests }));
}
const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
const popup = () => evaluate(`(() => {
  const score=document.querySelector('#score-popup');
  const pet=document.querySelector('#pet-popup');
  return {score:score.textContent,scoreHidden:score.hidden,petHidden:pet.hidden,
    state:{...verify.state},n:document.querySelectorAll('.popups b:not([hidden])').length};
})()`);
const setup = xy => evaluate(`verify.place(${xy.join(',')})`);
const flowers = [13.85,0.4,-1.78];
const nuts = [15.3,-15.6,-1.48];
const seats = [12.3,15.4,-1.8];
const poc = `(() => {
  const dog=verify.dog.position;
  return [dog.x,dog.z,verify.dog.rotation.y,verify.camera.position.x,verify.camera.position.z];
})()`;
async function play(place) {
  await click("#play:not([hidden]), #restart");
  await setup(place);
  await wait(350);
}
async function scoreShot(touch, name) {
  await play(flowers);
  if (touch) await tap('#bark');
  else await bark();
  await until("!document.querySelector('#score-popup').hidden && /[4-9]|[1-9][0-9]/.test(document.querySelector('#score-popup small').textContent)",1800);
  await shot(name);
  console.log(name, JSON.stringify(await popup()), await evaluate(poc));
}
async function profile(touch) {
  const samples = [];
  for (const spot of [flowers, nuts, seats, flowers, nuts, seats]) {
    await play(spot);
    await evaluate(`(() => {
      const t=[];
      window.sample = t;
      const loop = now => {
        t.push(now);
        if(now-t[0] < 3400) requestAnimationFrame(loop);
        else window.sampleDone = true;
      };
      window.sampleDone=false;
      requestAnimationFrame(loop);
    })()`);
    if (touch) await tap('#bark');
    else await bark();
    await wait(3500);
    assert.equal(await evaluate('window.sampleDone'), true);
    const times = await evaluate('window.sample');
    const score = await evaluate('verify.state.score');
    assert(score > 0, 'bark caused no chaos');
    samples.push({score,times});
  }
  const intervals = samples.flatMap(({times}) => times.slice(1).map((n,i) => n-times[i]));
  const sorted = [...intervals].sort((a,b)=>a-b);
  const percentile = q=>sorted[Math.ceil(sorted.length*q)-1];
  console.log('FPS', JSON.stringify({
    viewport: touch?'390×844':'1280×720', mean:+(1000*intervals.length/intervals.reduce((a,b)=>a+b,0)).toFixed(2),
    p95:+percentile(0.95).toFixed(2),p99:+percentile(0.99).toFixed(2),max:+sorted.at(-1).toFixed(2),
    frames:intervals.length, scores:samples.map(s=>s.score), outliers:intervals.filter(t=>t>40)
  }));
}
async function cameraShot() {
  await play([10,5.35,1.1]);
  const candidates = await evaluate(`(() => {
    const choices=[];
    for(let z=4.9;z<=10.4;z+=0.42) for(let x=9.75;x<13;x+=0.52) {
      if(!verify.canPlace(x,z)) continue;
      for(const dir of [0,.75,1.57,2.35,3.14,-2.35,-1.57,-.75]){
        verify.place(x,z,dir);
        const active=verify.covers().filter(c=>c.kind==='movable'&&c.opacity<.2);
        if(active.length) choices.push({x,z,dir,cameraX:verify.camera.position.x,cameraZ:verify.camera.position.z,active});
      }
    }
    return choices;
  })()`);
  assert(candidates.length, 'No occluding umbrella state');
  console.log('Camera candidate examples', JSON.stringify(candidates.slice(0,6)));
  const idx = +(process.env.CAM_INDEX || 2);
  const pick = candidates[idx];
  await setup([pick.x,pick.z,pick.dir]);
  await wait(300);
  console.log('Camera before move', await evaluate(poc), JSON.stringify(pick));
  await press('KeyS','s',165);
  await press('KeyD','d',55);
  await wait(70);
  const active = await evaluate('verify.covers().filter(c=>c.opacity<0.8&&c.z>3&&c.z<12)');
  assert(active.length, 'No canopy faded after backing and turning');
  console.log('Camera faded after backing and turning', await evaluate(poc), JSON.stringify(active));
  await shot('umbrellas-camera-1280x720');
}
async function controlsAndFinish() {
  await play(flowers);
  await press('KeyP','p');
  await until("window.verifyAudio?.()[0]==='running'");
  assert.equal((await popup()).petHidden,false);
  const state = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).getAttribute('aria-pressed')`);
  for (const selector of ['#mute','#reduce']) {
    const before = await state(selector);
    await click(selector);
    assert.notEqual(await state(selector),before);
    if (selector==='#reduce') assert.equal(await evaluate("document.body.classList.contains('reduced')"), before==='false');
    if (selector==='#mute') assert.equal(await evaluate('window.verifyAudio()[1]'),0);
    await click(selector);
    assert.equal(await state(selector),before);
    if (selector==='#mute') await until('window.verifyAudio()[1]>0.4',1000);
  }
  console.log('Keyboard P + Mute (master gain 0/restored) and Reduce motion press/unpress: PASS');
  const stages = await evaluate(`(() => {
    const p=verify.props.find(p=>p.kind==='table'&&p.storefront==='bakery');
    const car=verify.props.find(p=>p.kind==='car');
    const dropped=verify.props.find(p=>p.kind==='pedCup');
    const before=verify.state.wrecked;
    verify.hit(p,3); const first=[p.stage,verify.state.wrecked-before];
    verify.hit(p,3); const second=[p.stage,verify.state.wrecked-before];
    verify.hit(p,3); const repeat=verify.state.wrecked-before;
    verify.hit(car,3); verify.hit(dropped,3,'pedDrop'); verify.hit(dropped,3,'pedDrop'); verify.takeout();
    return {first,second,repeat,afterExclusions:verify.state.wrecked-before};
  })()`);
  assert.deepEqual(stages,{first:[1,0],second:[2,1],repeat:1,afterExclusions:1});
  console.log('Distinct wrecked stat controlled stages + car / pedestrian / takeout exclusions:', stages);
  await play(flowers);
  await bark();
  await until("!document.querySelector('#score-popup').hidden && document.querySelector('#score-popup small').textContent.endsWith(' HITS')",1800);
  await press('KeyP','p');
  const before = await popup();
  assert(!before.scoreHidden && !before.petHidden);
  await evaluate('verify.state.time=0.27');
  await until("document.body.dataset.phase === 'ended'");
  const after = await popup();
  const count=await evaluate("Number(document.querySelector('#final-hits').textContent)");
  const distinct=await evaluate("verify.props.filter(p=>p.kind!=='car'&&p.kind!=='pedCup'&&p.kind!=='pedBag'&&(p.stage===2||p.kind==='hydrant'&&p.stage>0)).length");
  assert(count>0 && count===after.state.wrecked && count===distinct);
  assert(after.scoreHidden && after.petHidden && after.n===0);
  console.log('Finish overlay', JSON.stringify({beforeVisible:before.n,afterVisible:after.n,count,distinct,score:after.state.score}));
  await shot('finish-overlay-1280x720');
}

try {
  await Promise.all(['Page.enable','Runtime.enable','Network.enable','Log.enable'].map(x=>send(x)));
  await send('Page.bringToFront');
  if (command === 'discover') {
    console.log('Exact offline file:', await ready(root,1280,720,false));
    console.log('Test fixture:', await ready(probePath,1280,720,false));
    await evaluate("document.querySelector('#play').click()");
    console.log(await evaluate(`JSON.stringify({dog:verify.dog.position,
      props:verify.props.filter(p=>p.storefront || p.kind==='hydrant' || p.kind==='scooter').filter(p=>Math.abs(p.start.z)<25).map(p=>[p.kind,+p.start.x.toFixed(2),+p.start.z.toFixed(2),p.storefront]),
      covers:verify.covers().filter(c=>Math.abs(c.z)<28&&c.x<10&&c.x>-25)})`));
  } else if (command === 'desktop' || command === 'portrait') {
    const touch = command === 'portrait';
    const width=touch?390:1280, height=touch?844:720;
    console.log('Exact offline file:', await ready(root,width,height,touch));
    console.log('Test fixture:', await ready(probePath,width,height,touch));
    if (process.env.PROFILE !== '0') await profile(touch);
    if (touch) {
      await play(flowers);
      await evaluate(`window.touchCheck=[]; for(const event of ['touchstart','touchend','click'])
        document.addEventListener(event,e=>window.touchCheck.push([event,e.target.id,e.isTrusted]),{capture:true})`);
      await tap('#pet');
      await until("!document.querySelector('#pet-popup').hidden",1000).catch(async err=>{
        console.log('Touch diagnosis:',await evaluate('window.touchCheck')); throw err;
      });
      console.log('Touch #pet: PASS', await evaluate('window.touchCheck'));
      await scoreShot(true,'portrait-chaos-390x844');
    } else {
      await scoreShot(false,'peak-chaos-1280x720');
      if (process.env.CAMERA !== '0') await cameraShot();
      await controlsAndFinish();
    }
  }
} finally {
  result();
  socket.close();
}
