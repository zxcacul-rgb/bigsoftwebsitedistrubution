/* يولّد صور أقسام صفحة «عن BIGSOFT» (assets/img/home): هواتف الموزّعين، وهاتف تطبيق المتجر، ومتصفّح الموقع، وغلاف فيديو الشرح.
   أعد تشغيله بعد تعديل ui.js أو store-view.js أو system.html:
     node serve.js            (في نافذة)
     node src/home-art.mjs    (في نافذة أخرى) */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'assets/img/home'), PORT = 9556, SITE = 'http://localhost:5178/';
fs.mkdirSync(OUT, { recursive: true });
const wait = (t) => new Promise((r) => setTimeout(r, t));
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'home-'))}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let tab; for (let i = 0; i < 80 && !tab; i++) { await wait(150); try { tab = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const cb = {}; ws.onmessage = (e) => { const d = JSON.parse(e.data); cb[d.id]?.(d.result || d); };
const send = (method, params = {}) => new Promise((r) => { cb[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const run = async (fn, ...a) => { const r = await send('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(a)})`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result?.value; };
const open = async (url, w, h, t) => { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await send('Page.navigate', { url: SITE + url }); await wait(t); };
const shot = async (name, clip, scale, quality = 86) => {
  const { data } = await send('Page.captureScreenshot', { format: 'webp', quality, clip: { ...clip, scale } }), b = Buffer.from(data, 'base64');
  fs.writeFileSync(path.join(OUT, name), b); console.log(name, Math.round(clip.width * scale) + '×' + Math.round(clip.height * scale), (b.length / 1024).toFixed(1) + ' KB');
};
await send('Page.enable');

/* ───── هواتف الموزّعين الأربعة: شاشات ui.js، لكل هاتف اسم صاحبه كما في جدول الحاسوب ───── */
await open('about.html', 1400, 1100, 2000);
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
await run(async () => {
  /* يومية نذير بأرقامه هو في جدول الحاسوب */
  const DAY = [['186,400', '71,550'], ['150,000', '61,550'], ['36,400', '10,000'], ['38', '17'], ['34', '15']];
  const fix = (h, n) => { h = h.replaceAll('كريم', n); if (n === 'نذير') DAY.forEach(([x, y]) => (h = h.replace(new RegExp(`(>)${x}(?=[ <])`), `$1${y}`))); return h; };
  const P = [['org', 'mLoad', 'كريم'], ['', 'mInv', 'سمير'], ['blue', 'mMap', 'ياسين'], ['', 'mDay', 'نذير']];
  document.documentElement.style.cssText = document.body.style.cssText = 'background:none;margin:0';
  document.body.innerHTML = `<style>*{animation:none!important;transition:none!important}.iph,.ph3{transform:none!important;transform-style:flat!important}.edge,.wall,.key,.back{display:none}.front{transform:none!important;backface-visibility:visible!important}.rt{stroke-dashoffset:0}</style><div style="position:absolute;left:0;top:0;display:flex;direction:ltr">${P.map(([c, s, n]) => `<div class="ph3" style="flex:none">${UI.phone(c, [fix(UI[s](), n)])}</div>`).join('')}</div>`;
  await document.fonts.ready; await new Promise((r) => setTimeout(r, 400));
});
await send('Emulation.setDeviceMetricsOverride', { width: 1800, height: 1000, deviceScaleFactor: 1, mobile: false });
for (let i = 0; i < 4; i++) await shot(`sys${i + 1}.webp`, { x: 430 * i, y: 0, width: 430, height: 902 }, 300 / 430);

/* ───── الهاتف والمتصفّح: من store-view.js نفسه وصور السلعة نفسها ───── */
await send('Emulation.setDefaultBackgroundColorOverride', {});
await open('create.html', 1400, 1100, 2500);
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
await run(async () => {
  const V = StoreView, d = { ...V.DEFAULTS, say: 'توصيل كل يوم' }, name = 'متجر النور';
  const logo = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#fff"/><path d="M14 27c0 22 36 22 36 0" fill="none" stroke="#1f9d74" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="21" r="5" fill="#f0a020"/></svg>');
  const vars = Object.entries(V.vars(d)).map(([k, v]) => `${k}:${v}`).join(';'), I = 'assets/img/store/';
  const FAM = [['drinks', 'مشروبات'], ['dairy', 'ألبان'], ['sweets', 'حلويات'], ['food', 'مواد غذائية'], ['clean', 'منظفات'], ['care', 'عناية']];
  const PRO = [['juice', 'عصير برتقال 1 لتر', 160], ['chocolate', 'شوكولاطة بالحليب', 130], ['milk', 'حليب 1 لتر', 110], ['powder', 'مسحوق الغسيل 3 كغ', 720], ['oil', 'زيت المائدة 5 لتر', 650]];
  document.body.innerHTML = `<style>
    html,body{background:none!important;margin:0;height:auto;overflow:visible}
    #ph{--k:1;position:absolute;left:10px;top:10px;width:431px;padding:10px;border-radius:54px;background:#15181d;box-shadow:inset 0 0 0 2px #4b515c}
    #ph>div{height:830px;border-radius:44px;overflow:hidden}#ph .sv{height:830px}
    #ph .bar0{flex:none;height:34px;background:var(--c);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:5px 28px 0;font-size:13px;direction:ltr;margin-bottom:-1px}#ph .bar0 i{width:24px;height:11px;border-radius:4px;background:#fff}
    #web{position:absolute;left:470px;top:10px;width:900px;height:640px;border-radius:22px;overflow:hidden;background:#fff;font:500 14px/1.4 Plex,sans-serif;color:#1c1f1d;display:flex;flex-direction:column;border:8px solid #15181d;box-sizing:border-box}
    #web .top{flex:none;height:42px;background:#e6e9e3;display:flex;align-items:center;gap:8px;padding:0 16px;direction:ltr}#web .top i{width:11px;height:11px;border-radius:50%;background:#b4bab0}
    #web .top b{margin-inline:auto;height:26px;width:330px;border-radius:13px;background:#fff;font:500 13px/26px Plex;text-align:center;color:#4b5361}
    #web header{flex:none;height:66px;background:${d.c};color:#fff;display:flex;align-items:center;gap:26px;padding:0 28px}#web header img{width:36px;border-radius:9px}#web header strong{font-size:20px;margin-inline-end:auto;margin-inline-start:-14px}#web header em{font-style:normal;font-weight:600;background:#ffffff2b;border-radius:18px;padding:7px 16px}
    #web .ban{flex:none;margin:20px 28px 0;height:150px;border-radius:18px;background:linear-gradient(250deg,${d.c},#187a5a);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 34px;overflow:hidden}#web .ban b{font:700 31px/1.4 Readex}#web .ban img{height:146px;align-self:flex-end}
    #web .fa{flex:none;display:flex;gap:10px;margin:16px 28px 0}#web .fa span{display:flex;align-items:center;gap:8px;padding:0 6px 0 16px;height:44px;border-radius:22px;background:#f0f2ed;font-weight:600;flex-direction:row-reverse}#web .fa img{width:34px;height:34px;border-radius:50%}
    #web .pg{flex:1;display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin:18px 28px 0;height:auto;background:none;border-radius:0;overflow:visible}#web .pg div{border-radius:16px;box-shadow:inset 0 0 0 1px #e8ebe4;overflow:hidden;background:#fff}#web .pg img{display:block;width:100%;height:124px;object-fit:cover}#web .pg p{margin:9px 12px 0;font-size:13.5px}#web .pg strong{display:block;margin:2px 12px;font-size:17px;color:#187a5a}
  </style>
  <div id="ph" style="${vars}"><div><div class="sv"><div class="bar0"><b>9:41</b><i></i></div>${V.home(d, { name, logo, photos: {} }, 6)}</div></div></div>
  <div id="web" dir="rtl"><div class="top"><i></i><i></i><i></i><b>متجر النور</b></div><header><img src="${logo}"><strong>${name}</strong><span>الرئيسية</span><span>التصنيفات</span><span>اتصل بنا</span><em>السلة</em></header>
    <div class="ban"><b>كل ما تحتاجه لبيتك<br>في مكان واحد</b><img src="${I}basket.webp"></div>
    <div class="fa">${FAM.map(([k, t]) => `<span>${t}<img src="${I}f-${k}.webp"></span>`).join('')}</div>
    <div class="pg">${PRO.map(([k, t, p]) => `<div><img src="${I}p-${k}.webp"><p>${t}</p><strong>${p}.00 دج</strong></div>`).join('')}</div></div>`;
  await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); await document.fonts.ready;
});
await shot('app.webp', { x: 10, y: 10, width: 431, height: 850 }, 1.5);
await shot('site.webp', { x: 470, y: 10, width: 900, height: 640 }, 1.6);

/* ───── غلاف الفيديو: أول صورة في الشرح نفسه ───── */
await send('Emulation.setDefaultBackgroundColorOverride', {});
for (const [name, w, h, k] of [['film.webp', 1600, 1090, 0.775], ['film-m.webp', 780, 1150, 1]]) {
  await open('system.html?in', w, h, 3500);
  await run(async () => { const s = document.createElement('style'); s.textContent = '.say,.say *,.bigp,.ctl{visibility:hidden!important}'; document.head.append(s); await new Promise((r) => setTimeout(r, 500)); });
  await shot(name, { x: 0, y: 190, width: w, height: h - 190 }, k, 84);
}
chrome.kill(); process.exit(0);
