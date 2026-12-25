/* ─────────────────────────────────────────────
   خادم «إنشاء متجري (نسخة تجريبية)» — Cloudflare Worker + D1 + KV
   POST  /demo-app/new             اسم + شعار ← تطبيق جاهز {id, name, size}
   GET   /demo-app/get/ID/*.apk    تنزيل التطبيق (يدعم الاستئناف بعد انقطاع الشبكة)
   GET   /demo-app/info/ID         اسم التطبيق ولونه وحجمه
   GET   /demo-app/icon/ID         شعاره
   POST  /demo-app/trial           {a, d} ← {now, exp}: عدّاد 7 أيام لكل هاتف
   ───────────────────────────────────────────── */
import { buildTail } from './apk.mjs';

const DAY = 86_400_000, TRIAL = 7 * DAY, KEEP = 30 * 86_400; // نحتفظ بكل تطبيق منشأ 30 يوماً
const PER_IP = 40; // تطبيقات في اليوم لكل عنوان إنترنت (عناوين الهاتف في الجزائر مشتركة)
const NAME = 30, PNG_MAX = 900_000;
const enc = new TextEncoder();

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hash = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('bs-demo:' + s)))].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');

let ready = false;
const tables = async (db) => {
  if (ready) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS trials (a TEXT PRIMARY KEY, d TEXT, start INTEGER NOT NULL, app TEXT, ip TEXT)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS trials_d ON trials (d)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS demos (id TEXT PRIMARY KEY, name TEXT NOT NULL, ip TEXT, at INTEGER NOT NULL)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS demos_ip ON demos (ip, at)').run();
  ready = true;
};

/* ───── الأساس والمفتاح: يُحمَّلان مرّة لكل نسخة من الخادم ───── */
let kit;
const loadKit = (env) => (kit ??= (async () => {
  const asset = async (f) => { const r = await env.ASSETS.fetch(new Request('https://base/' + f)); if (!r.ok) throw new Error('asset ' + f); return r; };
  const [base, arsc] = await Promise.all([asset('base.json').then((r) => r.json()), asset('arsc.bin').then((r) => r.arrayBuffer())]);
  base.digests = bytes(base.digests); base.central = bytes(base.central); base.arsc = new Uint8Array(arsc);
  const key = await crypto.subtle.importKey('pkcs8', bytes(env.SIGN_KEY), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  return { base, sign: { key, cert: bytes(env.SIGN_CERT), spki: bytes(env.SIGN_SPKI) } };
})().catch((e) => { kit = undefined; throw e; }));

/* ───── الإنشاء ───── */
/* اسم صالح تحت أيقونة هاتف: بلا رموز تحكّم أو اتجاه أو إيموجي */
export const cleanName = (s) => String(s ?? '').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Cn}\u{10000}-\u{10ffff}]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, NAME).trim();

/* PNG سليم بالمقاس المطلوب بالضبط، ولا شيء بعد نهايته */
const isPng = (b, side) => {
  const sig = [137, 80, 78, 71, 13, 10, 26, 10]; if (b.length < 57 || b.length > PNG_MAX || sig.some((x, i) => b[i] !== x)) return false;
  const v = new DataView(b.buffer, b.byteOffset, b.length); if (v.getUint32(12) !== 0x49484452 || v.getUint32(16) !== side || v.getUint32(20) !== side) return false;
  let p = 8; while (p + 12 <= b.length) { const n = v.getUint32(p), t = v.getUint32(p + 4); p += 12 + n; if (t === 0x49454e44) return p === b.length; }
  return false;
};

/* يلفّ الشعار والاسم حول الأساس الحالي ويحفظ الذيل */
const pack = async (env, id, name, color, img) => {
  const { base, sign } = await loadKit(env), N = base.names;
  /* الاسم تحت الأيقونة: فوق النص المحجوز مباشرة. [طول بالحروف][طول بالبايت][النص][0] */
  const label = enc.encode(name), arsc = base.arsc.slice(); arsc[base.label - 2] = name.length; arsc[base.label - 1] = label.length; arsc.set(label, base.label); arsc[base.label + label.length] = 0;
  const { tail, at } = await buildTail(base, [
    { name: N.logo, data: img.logo }, { name: N.foreground, data: img.foreground }, { name: N.launcher, data: img.launcher },
    { name: N.config, data: enc.encode(JSON.stringify({ id, name, color })) }, { name: N.arsc, data: arsc },
  ], sign);
  const metadata = { name, color, size: base.size + tail.length, v: base.v, logo: at[N.logo] };
  await env.KV.put('t:' + id, tail, { expirationTtl: KEEP, metadata });
  return { value: tail, m: metadata, base };
};

/* التطبيق المحفوظ. إن نُشر بعده أساس أحدث يُجدَّد عليه بنفس شعاره واسمه، فلا يتوقف رابط أُرسل لزبون.
   الصور الثلاث هي أول مدخلات الذيل بهذا الترتيب: الشعار، الأيقونة، أيقونة الهواتف القديمة. */
const load = async (env, id) => {
  const got = await env.KV.getWithMetadata('t:' + id, 'arrayBuffer'), m = got?.metadata; if (!got?.value) return null;
  const { base } = await loadKit(env), old = new Uint8Array(got.value); if (m.v === base.v) return { value: old, m, base };
  const d = new DataView(got.value), img = {}; let p = 0;
  for (const k of ['logo', 'foreground', 'launcher']) {
    if (d.getUint32(p, true) !== 0x04034b50) throw new Error('old tail ' + id);
    const from = p + 30 + d.getUint16(p + 26, true) + d.getUint16(p + 28, true); p = from + d.getUint32(p + 18, true); img[k] = old.slice(from, p);
  }
  return pack(env, id, m.name, m.color, img);
};

const create = async (req, env, ip) => {
  if (Number(req.headers.get('Content-Length') || 0) > 3 * PNG_MAX) return json({ error: 'الشعار كبير جداً. جرّب صورة أخرى.' }, 413);
  let f; try { f = await req.formData(); } catch { return json({ error: 'الطلب غير مكتمل. أعد المحاولة.' }, 400); }
  const name = cleanName(f.get('name')); if ((name.match(/[\p{L}\p{N}]/gu) || []).length < 2) return json({ error: 'اكتب اسم المتجر بحرفين على الأقل.' }, 400);
  const color = /^#[0-9a-f]{6}$/i.test(f.get('color')) ? f.get('color').toUpperCase() : '#1F9D74';
  const img = {}; for (const [k, side] of [['foreground', 432], ['launcher', 192], ['logo', 512]]) {
    const x = f.get(k); if (!x || typeof x === 'string' || x.size > PNG_MAX) return json({ error: 'الشعار كبير جداً. جرّب صورة أخرى.' }, 400);
    img[k] = new Uint8Array(await x.arrayBuffer()); if (!isPng(img[k], side)) return json({ error: 'تعذّرت قراءة الشعار. جرّب صورة أخرى.' }, 400);
  }
  const now = Date.now(), made = await env.DB.prepare('SELECT COUNT(*) AS n FROM demos WHERE ip = ? AND at > ?').bind(ip, now - DAY).first();
  if (made.n >= PER_IP) return json({ error: 'أُنشئت تطبيقات كثيرة من هذه الشبكة اليوم. أعد المحاولة غداً أو راسلنا على واتساب.' }, 429);

  if (enc.encode(name).length > 120) return json({ error: 'اسم المتجر طويل. اختصره قليلاً.' }, 400);
  const id = [...crypto.getRandomValues(new Uint8Array(10))].map((b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''), { size } = (await pack(env, id, name, color, img)).m;
  await env.DB.prepare('INSERT INTO demos (id, name, ip, at) VALUES (?, ?, ?, ?)').bind(id, name, ip, now).run();
  return json({ id, name, color, size });
};

/* ───── التنزيل: قطع الأساس كما هي ثم الذيل، بلا تجميع في الذاكرة ───── */
const pipe = (n) => (globalThis.FixedLengthStream ? new FixedLengthStream(n) : new TransformStream()); // الأول خاص بـ Cloudflare ويرسل الحجم للمتصفح
const download = async (req, env, id, ctx) => {
  const got = await load(env, id); if (!got) return json({ error: 'انتهت صلاحية هذا الرابط. أنشئ التطبيق من جديد.' }, 404);
  const { m, base } = got, size = m.size, tag = `"${id}-${base.v}"`, file = m.name.replace(/[\\/:*?"<>|]/g, ' ') + '.apk';
  const h = { 'Content-Type': 'application/vnd.android.package-archive', 'Accept-Ranges': 'bytes', ETag: tag, 'Cache-Control': 'private, max-age=0, no-transform', 'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': `attachment; filename="my-store.apk"; filename*=UTF-8''${encodeURIComponent(file).replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16))}` };
  let from = 0, to = size - 1, status = 200;
  const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('Range') || ''), same = req.headers.get('If-Range');
  if (r && (!same || same === tag)) {
    from = +r[1]; if (r[2]) to = Math.min(+r[2], to);
    if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    status = 206; h['Content-Range'] = `bytes ${from}-${to}/${size}`;
  }
  h['Content-Length'] = String(to - from + 1);
  if (req.method === 'HEAD') return new Response(null, { status, headers: h });

  const { readable, writable } = pipe(to - from + 1);
  const run = async () => {
    try {
      for (let i = 0; i < base.parts; i++) {
        const a = i * base.part, z = Math.min(a + base.part, base.size); if (z <= from || a > to) continue;
        const res = await env.ASSETS.fetch(new Request(`https://base/p${i}.bin`)); if (!res.ok) throw new Error('part ' + i);
        if (from <= a && to >= z - 1) { await res.body.pipeTo(writable, { preventClose: true }); continue; }
        const w = writable.getWriter(); await w.write(new Uint8Array(await res.arrayBuffer()).subarray(Math.max(0, from - a), Math.min(z, to + 1) - a)); w.releaseLock();
      }
      const w = writable.getWriter();
      if (to >= base.size) await w.write(got.value.subarray(Math.max(0, from - base.size), to + 1 - base.size));
      await w.close();
    } catch (e) { writable.abort(e).catch(() => {}); }
  };
  const p = run(); ctx?.waitUntil?.(p);
  return new Response(readable, { status, headers: h });
};

/* ───── عدّاد التجربة ─────
   a: معرّف الهاتف (ثابت بعد الحذف والتثبيت)، d: معرّف العتاد (ثابت غالباً بعد إعادة الضبط).
   أيّهما عُرف من قبل = نفس البداية. وساعة الخادم وحدها تُحتسب. */
const trial = async (req, env, ip) => {
  let b; try { b = await req.json(); } catch { return json({ error: 'bad' }, 400); }
  const okId = (s) => typeof s === 'string' && /^[0-9a-f]{8,128}$/i.test(s); if (!okId(b.a)) return json({ error: 'bad' }, 400);
  const a = await hash('a' + b.a.toLowerCase()), d = okId(b.d) ? await hash('d' + b.d.toLowerCase()) : null, now = Date.now(), db = env.DB;
  let row = await db.prepare('SELECT start FROM trials WHERE a = ?').bind(a).first();
  if (!row) {
    /* هواتف رخيصة قليلة تشترك كلها في معرّف عتاد واحد: إن تكرّر على أكثر من 5 هواتف نتجاهله */
    const twin = d && await db.prepare('SELECT COUNT(*) AS n, MIN(start) AS start FROM trials WHERE d = ?').bind(d).first();
    const start = twin && twin.n > 0 && twin.n <= 5 ? twin.start : now;
    const fresh = await db.prepare('SELECT COUNT(*) AS n FROM trials WHERE ip = ? AND start > ?').bind(ip, now - DAY).first();
    if (fresh.n >= 300) return json({ error: 'busy' }, 429);
    await db.prepare('INSERT OR IGNORE INTO trials (a, d, start, app, ip) VALUES (?, ?, ?, ?, ?)').bind(a, d, start, String(b.app || '').slice(0, 16), ip).run();
    row = await db.prepare('SELECT start FROM trials WHERE a = ?').bind(a).first();
  }
  return json({ now, exp: row.start + TRIAL });
};

const route = async (req, env, ctx) => {
  const url = new URL(req.url), [, what, id] = url.pathname.match(/^\/demo-app\/(\w+)(?:\/([a-z0-9]{10}))?(?:\/[^/]*)?$/) || [], get = req.method === 'GET' || req.method === 'HEAD';
  if (!what) return json({ error: 'not_found' }, 404);
  await tables(env.DB);
  const ip = await hash('ip' + (req.headers.get('CF-Connecting-IP') || 'local'));
  if (what === 'new' && req.method === 'POST') return create(req, env, ip);
  if (what === 'trial' && req.method === 'POST') return trial(req, env, ip);
  if (id && get) {
    if (what === 'get') return download(req, env, id, ctx);
    const got = await load(env, id); if (!got) return json({ error: 'gone' }, 404); const { value, m } = got;
    if (what === 'info') return json({ id, name: m.name, color: m.color, size: m.size });
    if (what === 'icon') return new Response(value.slice(m.logo.offset, m.logo.offset + m.logo.length), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff' } });
  }
  return json({ error: 'not_found' }, 404);
};

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin'), ok = origin && String(env.SITE_ORIGINS || '').split(',').map((s) => s.trim()).includes(origin);
    let res;
    if (req.method === 'OPTIONS') res = new Response(null, { status: 204, headers: { 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Max-Age': '86400' } });
    else try { res = await route(req, env, ctx); } catch (e) { console.error(e); res = json({ error: 'حدث خطأ في الخادم. أعد المحاولة بعد قليل.' }, 500); }
    if (ok) { res.headers.set('Access-Control-Allow-Origin', origin); res.headers.append('Vary', 'Origin'); }
    return res;
  },
};
