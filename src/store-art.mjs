/* رسوم العائلات والمنتجات الأمثلة في «إنشاء متجري» وفي التطبيق نفسه (رسم أصلي، بلا أي علامة تجارية).
   الاستعمال:  node src/store-art.mjs [مسار مكتبة sharp]
   الناتج: assets/img/store/*.webp  ونسخة مطابقة في bigsoftdemo/assets/sample */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
const sharp = createRequire(import.meta.url)(process.argv[2] || path.join(root, '../bigwebstore/node_modules/sharp'));
const OUT = [path.join(root, 'assets/img/store'), path.join(root, '../bigsoftdemo/assets/sample')];

/* ظلّ جانبي يعطي الجسم استدارته: نفس الشكل فوق نفسه بتدرّج شفاف */
const defs = `<linearGradient id="v" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".16" stop-color="#fff" stop-opacity=".34"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity=".03"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient>
<linearGradient id="f" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
<filter id="b" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="9"/></filter>`;
const solid = (d, fill, shade = 'v') => `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#${shade})"/>`;
const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const c = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const drop = (x, y, s, fill) => p(`M${x} ${y - 1.5 * s}C${x + .5 * s} ${y - .7 * s} ${x + s} ${y - .2 * s} ${x + s} ${y + .4 * s}A${s} ${s} 0 0 1 ${x - s} ${y + .4 * s}C${x - s} ${y - .2 * s} ${x - .5 * s} ${y - .7 * s} ${x} ${y - 1.5 * s}z`, fill);
const leaf = (x, y, s, a, fill) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C${.5 * s} ${-.6 * s} ${1.4 * s} ${-.6 * s} ${2 * s} 0C${1.4 * s} ${.6 * s} ${.5 * s} ${.6 * s} 0 0z" fill="${fill}"/>`;

/* كل منتج: مركزه 0 وقاعدته 0 (الأعلى سالب). w = عرضه، للظلّ والتجميع */
const ART = {
  juice: { w: 150, bg: '#fdeedd', d: () => solid('M-75 0V-232L-52-282H52L75-232V0z', '#f28a1c') + p('M-75-232L-52-282H52L75-232z', '#fff', 'opacity=".28"') + solid(rr(-22, -316, 44, 38, 7), '#2f8f4e')
    + p('M-75-168C-30-196 30-140 75-168V0H-75z', '#fff', 'opacity=".96"') + c(0, -84, 44, '#f7a032') + c(0, -84, 36, '#fff3df') + [0, 60, 120, 180, 240, 300].map((a) => `<path transform="translate(0 -84) rotate(${a})" d="M0-4L12-27A30 30 0 0 0-12-27z" fill="#f28a1c"/>`).join('') + leaf(28, -128, 20, -38, '#2f8f4e') + p('M-75 0V-232L-52-282H52L75-232V0z', 'url(#v)') },
  water: { w: 116, bg: '#e3f1fb', d: () => solid('M-22-338H22V-306C22-286 58-274 58-236V-16A16 16 0 0 1 42 0H-42A16 16 0 0 1-58-16V-236C-58-274-22-286-22-306z', '#a9d7f3') + solid(rr(-27, -362, 54, 32, 7), '#1d6fb8') + line('M-50-214H50M-50-52H50M-50-32H50', '#ffffff', 3) + p('M-58-186H58V-78H-58z', '#1d6fb8') + p('M-58-110C-24-150 -8-104 14-128S46-128 58-112V-78H-58z', '#fff', 'opacity=".9"') + drop(0, -152, 15, '#fff') + p('M-58-186H58V-78H-58z', 'url(#v)') },
  milk: { w: 150, bg: '#e8f0f8', d: () => solid('M-75 0V-218L-44-276H44L75-218V0z', '#fdfefe') + solid(rr(-50, -302, 100, 30, 5), '#e6edf4') + p('M-75-218L-44-276H44L75-218z', '#2d73c2') + p('M-75-120C-44-150-22-98 8-124S52-140 75-116V0H-75z', '#2d73c2') + drop(0, -164, 21, '#2d73c2') + c(-34, -52, 13, '#fff') + c(6, -40, 9, '#fff') + c(36, -62, 11, '#fff') + p('M-75 0V-218L-44-276H44L75-218V0z', 'url(#v)') },
  yogurt: { w: 170, bg: '#fdeaef', d: () => solid('M-84-160H84L64-12A14 14 0 0 1 50 0H-50A14 14 0 0 1-64-12z', '#fff') + p('M-80-128H80L70-54C36-80-26-24-70-54z', '#e8436e') + c(0, -80, 27, '#fff') + p('M0-60C-22-72-20-98 0-94C20-98 22-72 0-60z', '#d42a55') + leaf(0, -94, 9, -150, '#3c9a4e') + leaf(0, -94, 9, -30, '#3c9a4e') + p('M-84-160H84L64-12A14 14 0 0 1 50 0H-50A14 14 0 0 1-64-12z', 'url(#v)') + `<ellipse cx="0" cy="-162" rx="91" ry="17" fill="#cf2f5a"/><ellipse cx="0" cy="-167" rx="91" ry="17" fill="#f06a8d"/>` + p('M70-160L100-148L88-172z', '#cf2f5a') },
  biscuit: { w: 280, bg: '#f7eadb', d: () => solid('M-140-14L-132-30V-150L-140-166H140L132-150V-30L140-14z', '#7a3f1d', 'f') + p('M-132-128H132V-52H-132z', '#f7c65b') + [-128, 128].map((x) => line(`M${x}-160V-20`, '#00000022', 3)).join('') + c(-52, -90, 46, '#5a2c12') + c(-52, -90, 41, '#c98a45') + [[-70, -104], [-40, -112], [-34, -84], [-60, -72], [-78, -82], [-52, -94]].map(([x, y]) => c(x, y, 6, '#5a2c12')).join('') + c(52, -90, 46, '#5a2c12') + c(52, -90, 41, '#d59a55') + [[36, -108], [62, -112], [72, -88], [50, -68], [30, -80], [52, -92]].map(([x, y]) => c(x, y, 6, '#5a2c12')).join('') },
  chocolate: { w: 170, bg: '#efe6f6', d: () => { const sq = (x, y) => `<rect x="${x}" y="${y}" width="50" height="42" rx="5" fill="#6b3a1e"/><rect x="${x + 6}" y="${y + 5}" width="38" height="30" rx="4" fill="#84492a"/>`; return `<g transform="rotate(-9 0 -140)">` + p(rr(-82, -290, 164, 120, 9), '#54290f') + [-78, -25, 28].map((x) => sq(x, -284) + sq(x, -238)).join('') + solid('M-88-206L-74-196L-58-208L-42-196L-26-208L-10-196L6-208L22-196L38-208L54-196L70-208L88-198V0H-88z', '#6a3fa0', 'f') + p('M-88-132H88V-56H-88z', '#f3e9ff') + p('M0-118C22-118 40-108 40-94S22-70 0-70S-40-80-40-94S-22-118 0-118z', '#6a3fa0') + line('M-20-94H20', '#f3e9ff', 6) + '</g>'; } },
  oil: { w: 176, bg: '#fbf3d6', d: () => solid('M-34-300H26V-268C70-256 88-232 88-196V-18A18 18 0 0 1 70 0H-70A18 18 0 0 1-88-18V-196C-88-236-66-256-34-268z', '#f2c230') + p('M40-222C66-216 66-160 40-152z', '#fbf3d6') + solid(rr(-40, -330, 72, 36, 7), '#c73a26') + p(rr(-66, -132, 132, 100, 10), '#fff') + [...Array(12)].map((_, i) => `<ellipse transform="translate(0 -82) rotate(${i * 30}) translate(0 -26)" rx="7" ry="13" fill="#f0a818"/>`).join('') + c(0, -82, 17, '#6b3a14') + p('M-34-300H26V-268C70-256 88-232 88-196V-18A18 18 0 0 1 70 0H-70A18 18 0 0 1-88-18V-196C-88-236-66-256-34-268z', 'url(#v)') },
  pasta: { w: 172, bg: '#e6f2e8', d: () => solid('M-80-262H80V-10L72 0H-72L-80-10z', '#1f7a47', 'f') + p(rr(-54, -128, 108, 104, 14), '#f7e3a4') + [-40, -26, -12, 2, 16, 30].map((x) => line(`M${x + 5}-118V-34`, '#e0ab3c', 7)).join('') + p(rr(-54, -128, 108, 104, 14), 'url(#v)') + p('M-60-222H60V-156H-60z', '#fff') + line('M-34-198H34M-20-178H20', '#1f7a47', 8) + line('M-70-248H70', '#ffffff66', 3) },
  dish: { w: 128, bg: '#e6f6e4', d: () => solid('M-28-258H28C32-236 64-226 64-178V-18A18 18 0 0 1 46 0H-46A18 18 0 0 1-64-18V-178C-64-226-32-236-28-258z', '#56bf3d') + solid(rr(-20, -286, 40, 32, 5), '#fff') + solid('M-12-314H12L15-284H-15z', '#e2453a') + p('M-64-164H64V-44H-64z', '#fff') + c(-14, -108, 30, '#ffe04f') + c(-22, -116, 9, '#fff6c0') + leaf(8, -130, 15, -30, '#2f8f35') + c(36, -72, 8, '#bfe8f7') + c(20, -60, 5, '#bfe8f7') + c(42, -94, 5, '#bfe8f7') + p('M-64-164H64V-44H-64z', 'url(#v)') },
  powder: { w: 196, bg: '#e4edfb', d: () => solid('M-98 0V-248H98V0z', '#1f5fc4', 'f') + p('M-98-248H98V-206H-98z', '#164a9c') + p('M0-190L16-156L52-170L42-134L78-120L46-98L62-64L24-68L10-34L-12-64L-48-52L-42-88L-78-104L-44-126L-54-160L-18-154z', '#ffd23b') + c(2, -112, 34, '#fff') + line('M-14-104C-6-116 4-92 18-108', '#1f5fc4', 8) + p('M-98-28C-50-52-20-8 30-30S80-34 98-24V0H-98z', '#fff', 'opacity=".9"') },
  shampoo: { w: 118, bg: '#f9e8f1', d: () => solid('M-42-246H42C56-240 58-222 58-206V-18A18 18 0 0 1 40 0H-40A18 18 0 0 1-58-18V-206C-58-222-56-240-42-246z', '#d85a94') + solid('M-32-296H32A8 8 0 0 1 40-288V-246H-40V-288A8 8 0 0 1-32-296z', '#fff') + p(rr(-40, -176, 80, 124, 40), '#fff', 'opacity=".94"') + [0, 72, 144, 216, 288].map((a) => `<ellipse transform="translate(0 -118) rotate(${a}) translate(0 -15)" rx="9.500" ry="14" fill="#e983b1"/>`).join('') + c(0, -118, 8, '#ffd977') + line('M-14-76H14', '#d85a94', 6) },
  tissue: { w: 236, bg: '#e2f4f4', d: () => p('M-40-140C-60-190-22-206-26-240C2-222 14-236 30-228C28-200 60-186 38-140z', '#fff') + line('M-8-150C-16-180 2-196 0-222M18-150C22-172 14-186 20-206', '#d5e4e6', 4) + solid('M-118 0V-116L-92-146H92L118-116V0z', '#2aa3a6', 'f') + p('M-118-116L-92-146H92L118-116z', '#1f8588') + `<ellipse cx="0" cy="-134" rx="54" ry="8" fill="#125d60"/>` + leaf(-64, -50, 28, -28, '#fff') + leaf(-60, -48, 20, 24, '#bfe7e8') + line('M18-70H84M18-46H64', '#fff', 8) },
};
const put = (k, x, y, s) => { const a = ART[k]; return `<ellipse cx="${x}" cy="${y}" rx="${a.w * s * .56}" ry="${10 * s + 3}" fill="#1b2a22" opacity=".24" filter="url(#b)"/><g transform="translate(${x} ${y}) scale(${s})">${a.d()}</g>`; };
const svg = (w, h, bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}${body}</svg>`;

const files = {};
for (const [k, a] of Object.entries(ART)) { const tall = { biscuit: 170, yogurt: 190, tissue: 236 }[k] || 330; files['p-' + k] = svg(480, 480, a.bg, put(k, 240, 240 + tall * .53 * Math.min(1.12, 330 / a.w), Math.min(1.12, 330 / a.w))); }
/* العائلات: منتجان جنباً إلى جنب */
for (const [k, bg, a, b] of [['drinks', '#fde3c4', 'juice', 'water'], ['dairy', '#d3e4f5', 'milk', 'yogurt'], ['sweets', '#f1dcc4', 'chocolate', 'biscuit'], ['food', '#f6e7a9', 'oil', 'pasta'], ['clean', '#cfe9cc', 'dish', 'powder'], ['care', '#f6d3e3', 'shampoo', 'tissue']]) {
  const A = ART[a], B = ART[b], s = Math.min(1, 390 / (A.w + B.w)), gap = 14, L = (480 - (A.w + B.w) * s - gap) / 2;
  files['f-' + k] = svg(480, 480, bg, put(a, L + A.w * s / 2, 396, s) + put(b, L + A.w * s + gap + B.w * s / 2, 404, s));
}
/* صورة الإعلان: شفافة، توضع فوق لون التطبيق */
files.basket = svg(640, 440, '', put('water', 150, 392, .92) + put('juice', 268, 398, 1) + put('powder', 432, 392, .96) + put('milk', 350, 408, .86) + put('yogurt', 520, 412, .74) + put('dish', 200, 412, .74));

for (const d of OUT) fs.mkdirSync(d, { recursive: true });
let sum = 0;
for (const [k, s] of Object.entries(files)) {
  const buf = await sharp(Buffer.from(s)).resize(k === 'basket' ? 520 : 400).webp({ quality: 82, alphaQuality: 90 }).toBuffer(); sum += buf.length;
  for (const d of OUT) fs.writeFileSync(path.join(d, k + '.webp'), buf);
}
if (process.env.SHEET) { const n = Object.keys(files); await sharp({ create: { width: 1500, height: 1000, channels: 3, background: '#fff' } }).composite(await Promise.all(n.map(async (k, i) => ({ input: await sharp(path.join(OUT[0], k + '.webp')).resize(240, 240, { fit: 'contain', background: '#1f9d74' }).png().toBuffer(), left: (i % 6) * 250, top: Math.floor(i / 6) * 250 })))).png().toFile(process.env.SHEET); }
console.log(`${Object.keys(files).length} صورة، ${(sum / 1024) | 0}KB`);
