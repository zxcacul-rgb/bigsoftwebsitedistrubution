/* يحوّل ملف APK المبني من مشروع bigsoftdemo إلى «أساس» يستعمله الخادم.
   الاستعمال:  node server/store-demo/build-base.mjs <app-release.apk> [مجلد الإخراج]
   الناتج: p0.bin p1.bin … (4 ميغا لكل قطعة) + arsc.bin + base.json */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { CHUNK, zipEntry, chunkDigests, concat, crc32 } from './apk.mjs';

const [apk, out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'base')] = process.argv.slice(2);
if (!apk) { console.error('أعط مسار ملف APK'); process.exit(1); }
const PART = 4 * CHUNK, b = fs.readFileSync(apk);

/* الملفات التي تتغيّر من زبون إلى آخر: تُنزع من الأساس */
const VAR = {
  foreground: /^res\/drawable-xxxhdpi[^/]*\/ic_launcher_foreground\.png$/,
  launcher: /^res\/mipmap-xxxhdpi[^/]*\/ic_launcher\.png$/,
  logo: /^assets\/flutter_assets\/assets\/branding\/app_icon\.png$/,
  config: /^assets\/flutter_assets\/assets\/branding\/demo\.json$/,
  banner: /^assets\/flutter_assets\/assets\/branding\/banner\.jpg$/,
  login: /^assets\/flutter_assets\/assets\/branding\/login\.jpg$/,
  arsc: /^resources\.arsc$/,
};

let e = b.length - 22; while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--;
const total = b.readUInt16LE(e + 10); let p = b.readUInt32LE(e + 16);
const names = {}, locals = [], centrals = []; let pos = 0, count = 0, arsc = null, saved = 0;
const add = (name, data, opt) => { const z = zipEntry(name, data, pos, opt); locals.push(z.local); centrals.push(z.central); pos += z.local.length; count++; };

/* مكتبات معالج بلا محرّك Flutter معها تُسقط التطبيق على محاكيات الحاسوب: تُحذف فيستعمل المحاكي نسخة ARM */
const engine = (abi) => b.includes(`lib/${abi}/libflutter.so`);
const orphan = (name) => { const abi = /^lib\/([^/]+)\//.exec(name)?.[1]; return abi && !engine(abi); };

for (let i = 0; i < total; i++) {
  const method = b.readUInt16LE(p + 10), crc = b.readUInt32LE(p + 16), cs = b.readUInt32LE(p + 20), us = b.readUInt32LE(p + 24), nl = b.readUInt16LE(p + 28), lh = b.readUInt32LE(p + 42);
  const name = b.toString('utf8', p + 46, p + 46 + nl); p += 46 + nl + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  const at = lh + 30 + b.readUInt16LE(lh + 26) + b.readUInt16LE(lh + 28); let data = b.subarray(at, at + cs);
  if (/^META-INF\/[^/]+\.(SF|RSA|DSA|EC|MF)$/.test(name) || name.endsWith('/') || orphan(name)) continue;
  const v = Object.keys(VAR).find((k) => VAR[k].test(name));
  if (v) {
    if (names[v]) throw new Error('مدخل مكرّر: ' + name);
    names[v] = name; if (v === 'arsc') arsc = Buffer.from(method ? zlib.inflateRawSync(data) : data);
    continue;
  }
  if (method === 8) {
    const raw = zlib.inflateRawSync(data); if (raw.length !== us || crc32(raw) !== crc) throw new Error('تلف في ' + name);
    const best = zlib.deflateRawSync(raw, { level: 9, memLevel: 9 }); if (best.length < data.length) { saved += data.length - best.length; data = best; }
  }
  add(name, data, { method, size: us, crc });
}
const missing = Object.keys(VAR).filter((k) => !names[k]); if (missing.length) throw new Error('لم أجد في الملف: ' + missing);

/* مكان الاسم داخل resources.arsc: نص محجوز من 120 بايت (strings.xml) */
const mark = Buffer.from('BSDEMO' + '_'.repeat(114)), label = arsc.indexOf(mark);
if (label < 2 || arsc.indexOf(mark, label + 1) >= 0 || arsc[label - 1] !== 120 || arsc[label - 2] !== 120 || arsc[label + 120] !== 0) throw new Error('مكان اسم المتجر غير موجود أو تغيّرت صيغته');

/* حشو حتى نهاية الميغا: بصمات قطع الأساس تبقى صالحة مهما كان الذيل */
const head = zipEntry('assets/pad', new Uint8Array(0), pos).local.length;
let fill = (CHUNK - ((pos + head) % CHUNK)) % CHUNK; add('assets/pad', new Uint8Array(fill));
const base = concat(locals); if (base.length % CHUNK) throw new Error('الأساس غير محاذٍ: ' + base.length);

fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (/^(p\d+|arsc)\.bin$|^base\.json$/.test(f)) fs.unlinkSync(path.join(out, f));
let n = 0; for (let i = 0; i < base.length; i += PART) fs.writeFileSync(path.join(out, `p${n++}.bin`), base.subarray(i, i + PART));
fs.writeFileSync(path.join(out, 'arsc.bin'), arsc);
fs.writeFileSync(path.join(out, 'base.json'), JSON.stringify({
  v: createHash('sha256').update(base).digest('hex').slice(0, 12), size: base.length, part: PART, parts: n, count, label, names,
  digests: Buffer.from(concat(await chunkDigests(base))).toString('base64'), central: Buffer.from(concat(centrals)).toString('base64'),
}));
const mb = (x) => (x / CHUNK).toFixed(2) + 'MB';
console.log(`الأساس ${mb(base.length)} في ${n} قطع · arsc ${(arsc.length / 1024) | 0}KB · حشو ${mb(fill)} · وفّر الضغط ${mb(saved)} · ${count} ملف`);
console.log(names);
