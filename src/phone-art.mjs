/* يولّد رسومات نسخة الهاتف (assets/img/lite و assets/js/lite-map.js) من الخريطة ثلاثية الأبعاد والأجهزة نفسها.
   أعد تشغيله بعد أي تعديل في الخريطة أو في شاشات ui.js:
     node serve.js            (في نافذة)
     node src/phone-art.mjs   (في نافذة أخرى) */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'assets/img/lite'), PORT = 9555;
fs.mkdirSync(OUT, { recursive: true });
const wait = (t) => new Promise((r) => setTimeout(r, t));
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'art-'))}`, '--no-first-run', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
let tab; for (let i = 0; i < 80 && !tab; i++) { await wait(150); try { tab = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const cb = {}; ws.onmessage = (e) => { const d = JSON.parse(e.data); cb[d.id]?.(d.result || d); };
const send = (method, params = {}) => new Promise((r) => { cb[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const run = async (fn, ...a) => { const r = await send('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(a)})`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result?.value; };
const save = (name, b64) => { const b = Buffer.from(b64, 'base64'); fs.writeFileSync(path.join(OUT, name), b); console.log(name, (b.length / 1024).toFixed(1) + ' KB'); };
await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 950, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:5178/#plans' }); await wait(5000);

/* ───── الخريطة ───── */
const mapArt = async () => {
  const W = 1080, AR = 1.13, H = Math.round(W / AR), out = {}, cv = document.createElement('canvas');
  const M = Map3D.make(cv, { small: false }); M.repaint(); M.reveal(1);
  const { runs, cam, rd, world, T, pins, tiles } = M.dbg, TOP = 0.3, C = new T.Vector3(0.16, TOP, 0.04);
  const floor = world.children.find((o) => o.material?.isShadowMaterial), roads = world.children.filter((o) => o.isMesh && o.material.polygonOffset);
  const b64 = (c, q) => new Promise((ok) => c.toBlob((b) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.readAsDataURL(b); }, 'image/webp', q));
  const only = (list) => world.children.forEach((o) => (o.visible = list.includes(o)));
  const solid = (v) => tiles.forEach((t) => t.mesh.material.forEach((m) => (m.colorWrite = v)));
  const grab = async (q) => { M.render(); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, W, H); return b64(c, q); };
  M.size(W * 2, H * 2, 1);
  const all = tiles.map((t) => t.mesh), far = Math.max(...tiles.map((t) => t.d)), cut = [0, 0.2, 0.42, 0.68, 1.01];
  solid(false); only([...all, floor]); out['shade.webp'] = await grab(0.7);
  only([...all, ...roads]); out['roads.webp'] = await grab(0.86);
  solid(true); for (let i = 0; i < 4; i++) { only(tiles.filter((t) => t.d / far >= cut[i] && t.d / far < cut[i + 1]).map((t) => t.mesh)); out[`land${i}.webp`] = await grab(0.84); }
  /* نقطة على الخريطة ← مكانها في الصورة، وبُعدها عن العين */
  cam.updateMatrixWorld(); const D0 = cam.position.distanceTo(C), A0 = Math.atan2(cam.position.x - C.x, cam.position.z - C.z);
  const at = (p) => { const v = p.clone().project(cam); return [+((v.x + 1) / 2).toFixed(4), +((1 - v.y) / 2).toFixed(4), +(D0 / cam.position.distanceTo(p)).toFixed(3)]; };
  const unit = at(C.clone().add(new T.Vector3(0.5, 0, 0)))[0] - at(C.clone().add(new T.Vector3(-0.5, 0, 0)))[0];
  /* الدبابيس والشاحنات: صور صغيرة مع ظلّها */
  const ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.3, color: '#12301a' })); ground.rotation.x = -Math.PI / 2; ground.position.y = TOP + 0.002; ground.receiveShadow = true; world.add(ground);
  const cell = (px, units, ax, ay) => { cam.clearViewOffset(); cam.aspect = AR; cam.updateProjectionMatrix(); const S = 2, F = (px * S) / (units * unit), c = at(C); M.size(px * S, px * S, 1); cam.aspect = AR; cam.setViewOffset(F, F / AR, c[0] * F - px * S * ax, (c[1] * F) / AR - px * S * ay, px * S, px * S); cam.updateProjectionMatrix(); };
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
  { const px = 80, o = pins[0]; cell(px, 0.8, 0.5, 0.8); const [c, x] = sheet(px * 2, px); only([ground, o.g]); o.g.position.copy(C); o.g.scale.setScalar(1);
    ['#e8392f', '#12a424'].forEach((col, i) => { o.m.color.set(col); M.render(); x.drawImage(cv, i * px, 0, px, px); }); out['pins.webp'] = await b64(c, 0.9); }
  const DIR = 48, px = 80; cell(px, 1.25, 0.45, 0.54);
  { const [c, x] = sheet(px * 16, px * 9); [0, 2, 4].forEach((ri, li) => { const r = runs[ri].tr; only([ground, r.root]); r.brakeM.opacity = 0; r.root.scale.setScalar(0.11); r.root.position.copy(C); r.body.rotation.set(0, 0, 0); r.steer.forEach((s) => (s.rotation.y = 0));
    for (let i = 0; i < DIR; i++) { r.root.rotation.y = (i / DIR) * Math.PI * 2; M.render(); x.drawImage(cv, (i % 16) * px, (li * 3 + (i >> 4)) * px, px, px); } }); out['trucks.webp'] = await b64(c, 0.66); }
  /* مسارات الجولات الثلاث */
  cam.clearViewOffset(); cam.aspect = AR; cam.updateProjectionMatrix(); M.reveal(0.5);
  const N = 240, loops = [0, 2, 4].map((ri) => { const r = runs[ri], p = [], hs = [];
    for (let i = 0; i < N; i++) { r.s = (i / N) * r.len; M.step(0); const q = r.tr.root.position.clone(), h = r.tr.root.rotation.y; q.y = TOP; hs.push(h); p.push([...at(q), +(h - (Math.atan2(cam.position.x - q.x, cam.position.z - q.z) - A0)).toFixed(3)]); }
    const ds = r.len / N; p.forEach((a, i) => { const d = hs[(i + 3) % N] - hs[(i - 3 + N) % N], k = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) / (6 * ds); a.push(+Math.min(r.L.v, Math.sqrt(0.42 / (k + 0.05))).toFixed(2)); });
    return { len: +r.len.toFixed(3), p, stops: r.stops.map((s) => [+s.s.toFixed(3), pins.indexOf(s.pin)]) }; });
  const spots = pins.map((o) => [...at(new T.Vector3(o.ring.position.x, TOP, o.ring.position.z)), o.on ? 1 : 0]);
  return { out, data: { ar: AR, unit: +unit.toFixed(5), dir: DIR, truck: { px, u: 1.25, ax: 0.45, ay: 0.54 }, pin: { px: 80, u: 0.8, ax: 0.5, ay: 0.8 }, loops, pins: spots } };
};
const { out, data } = await run(mapArt); for (const k in out) save(k, out[k]);
fs.writeFileSync(path.join(ROOT, 'assets/js/lite-map.js'), '/* مولَّد آلياً من src/phone-art.mjs، لا تعدّله يدوياً */\nwindow.LITEMAP=' + JSON.stringify(data) + ';\n');

/* ───── الأجهزة وشاشاتها ───── */
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
const shoot = async (name, html, w, h, width, css = '') => {
  await run((html, css) => { document.documentElement.style.cssText = 'background:none'; document.body.style.cssText = 'background:none;margin:0'; document.body.innerHTML = `<style>*{animation:none!important;transition:none!important}${css}</style><div style="position:absolute;left:0;top:0;direction:ltr">${html.replace(/UI\.(\w+)\((.*?)\)$/, '')}</div>`; }, html, css);
  await wait(150);
  const png = (await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: (width / w) * 2 } })).data;
  save(name, await run(async (d, w, h) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, w, h); return new Promise((ok) => c.toBlob((b) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.readAsDataURL(b); }, 'image/webp', 0.86)); }, png, width, Math.round((width * h) / w)));
};
const ui = (code) => run((c) => new Function('return ' + c)(), code);
const flat = '.iph,.ph3,.mon{transform:none!important;transform-style:flat!important}.edge,.wall,.key{display:none}.front,.back{transform:none!important;backface-visibility:visible!important}.mbody,.foot{box-shadow:inset 0 0 0 2px #4b515c,inset 0 0 0 3px #0b0d10}.foot{box-shadow:none}.rt,.ln2{stroke-dashoffset:0}';
const mon = await ui('UI.monitor()'), ph = async (c, s) => `<div class="ph3">${await ui(`UI.phone('${c}',[UI.${s}()])`)}</div>`;
const orgF = await ph('org', 'mHome'), blueF = await ph('blue', 'mMap'), steps = []; for (const s of ['mLoad', 'mMap', 'mInv', 'mDay']) steps.push(await ph('', s));
await shoot('monitor.webp', `<div class="mon">${mon}</div>`, 910, 690, 1000, flat);
const F = flat + '.back{display:none}', B = flat + '.front{display:none}';
await shoot('org-front.webp', orgF, 430, 902, 330, F); await shoot('org-back.webp', orgF, 430, 902, 330, B);
await shoot('blue-front.webp', blueF, 430, 902, 330, F); await shoot('blue-back.webp', blueF, 430, 902, 330, B);
for (let i = 0; i < 4; i++) await shoot(`step${i + 1}.webp`, steps[i], 430, 902, 600, F);
await Promise.race([send('Browser.close'), wait(800)]); chrome.kill(); process.exit();
