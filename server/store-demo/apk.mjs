/* ─────────────────────────────────────────────
   أدوات ملف APK: كتابة مدخلات ZIP والتوقيع بصيغة APK Signature Scheme v2.
   المبدأ: 99% من الملف ثابت (الأساس) ومحسوب البصمات مسبقاً بقطع 1 ميغا.
   لكل زبون نبني «ذيلاً» صغيراً فقط (الأيقونات والاسم والتوقيع)، فلا يمرّ
   الملف الكبير على المعالج أبداً، ولا يخرج مفتاح التوقيع من الخادم.
   ───────────────────────────────────────────── */
export const CHUNK = 1 << 20;
const enc = new TextEncoder();

export const concat = (list) => {
  const out = new Uint8Array(list.reduce((n, b) => n + b.length, 0)); let at = 0;
  for (const b of list) { out.set(b, at); at += b.length; }
  return out;
};
export const u32 = (n) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n >>> 0, true); return b; };
const u64 = (n) => { const b = new Uint8Array(8); new DataView(b.buffer).setBigUint64(0, BigInt(n), true); return b; };
const lp = (b) => concat([u32(b.length), b]);

const T = new Uint32Array(256).map((_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? (i >>> 1) ^ 0xedb88320 : i >>> 1; return i; });
export const crc32 = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };

const TIME = 0, DATE = (1 << 5) | 1; // 1980-01-01: نفس المدخلات = نفس الملف

/** مدخل ZIP واحد. method: ‏0 بلا ضغط (ومحاذاة 4 كما يطلب أندرويد) أو 8. */
export const zipEntry = (name, data, at, { method = 0, size = data.length, crc = crc32(data) } = {}) => {
  const n = enc.encode(name), pad = method ? 0 : (4 - ((at + 30 + n.length) % 4)) % 4;
  // المحاذاة بحقل extra صالح (المعرّف 0xd935 كما تفعل zipalign)، وأقله 6 بايت
  const extra = new Uint8Array(pad ? pad + 8 : 0);
  if (pad) { const v = new DataView(extra.buffer); v.setUint16(0, 0xd935, true); v.setUint16(2, extra.length - 4, true); v.setUint16(4, 4, true); }
  const h = new Uint8Array(30), d = new DataView(h.buffer), flag = /[^\x00-\x7f]/.test(name) ? 0x800 : 0;
  d.setUint32(0, 0x04034b50, true); d.setUint16(4, 20, true); d.setUint16(6, flag, true); d.setUint16(8, method, true);
  d.setUint16(10, TIME, true); d.setUint16(12, DATE, true); d.setUint32(14, crc, true); d.setUint32(18, data.length, true); d.setUint32(22, size, true);
  d.setUint16(26, n.length, true); d.setUint16(28, extra.length, true);
  const c = new Uint8Array(46), e = new DataView(c.buffer);
  e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, flag, true); e.setUint16(10, method, true);
  e.setUint16(12, TIME, true); e.setUint16(14, DATE, true); e.setUint32(16, crc, true); e.setUint32(20, data.length, true); e.setUint32(24, size, true);
  e.setUint16(28, n.length, true); e.setUint32(42, at, true);
  return { local: concat([h, n, extra, data]), central: concat([c, n]), dataAt: 30 + n.length + extra.length };
};

const eocd = (count, size, at) => {
  const b = new Uint8Array(22), d = new DataView(b.buffer);
  d.setUint32(0, 0x06054b50, true); d.setUint16(8, count, true); d.setUint16(10, count, true); d.setUint32(12, size, true); d.setUint32(16, at, true);
  return b;
};

const sha = async (b) => new Uint8Array(await crypto.subtle.digest('SHA-256', b));
/** بصمات قطع الميغا كما تعرّفها صيغة v2 */
export const chunkDigests = (b) => {
  const list = [];
  for (let i = 0; i < b.length; i += CHUNK) { const p = b.subarray(i, i + CHUNK); list.push(sha(concat([new Uint8Array([0xa5]), u32(p.length), p]))); }
  return Promise.all(list);
};

const RSA_SHA256 = 0x0103;
/**
 * الذيل الكامل: المدخلات المتغيّرة + كتلة التوقيع + الفهرس.
 * base: { size (من مضاعفات 1 ميغا), digests, central, count }
 * entries: [{ name, data, method?, size?, crc? }]
 */
export const buildTail = async (base, entries, { key, cert, spki }) => {
  const locals = [], centrals = [base.central], at = {}; let pos = base.size;
  for (const e of entries) {
    const z = zipEntry(e.name, e.data, pos, e);
    at[e.name] = { offset: pos - base.size + z.dataAt, length: e.data.length };
    locals.push(z.local); centrals.push(z.central); pos += z.local.length;
  }
  const body = concat(locals), cd = concat(centrals), count = base.count + entries.length;
  const digests = [base.digests, ...await chunkDigests(body), ...await chunkDigests(cd), ...await chunkDigests(eocd(count, cd.length, pos))];
  const all = concat(digests), top = await sha(concat([new Uint8Array([0x5a]), u32(all.length / 32), all]));

  const signed = concat([lp(lp(concat([u32(RSA_SHA256), lp(top)]))), lp(lp(cert)), lp(new Uint8Array(0))]);
  const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, signed));
  const signer = concat([lp(signed), lp(lp(concat([u32(RSA_SHA256), lp(sig)]))), lp(spki)]);
  const value = lp(lp(signer)), pair = concat([u64(value.length + 4), u32(0x7109871a), value]);
  const size = u64(pair.length + 24), block = concat([size, pair, size, enc.encode('APK Sig Block 42')]);
  return { tail: concat([body, block, cd, eocd(count, cd.length, pos + block.length)]), at };
};
