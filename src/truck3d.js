/* شاحنة التوزيع ثلاثية الأبعاد. الوحدات بالمتر، ومقدّمة الشاحنة نحو +x */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const WB = 4.1;            // المسافة بين المحورين
export const FRONT = 2.15, REAR = -1.95, R = 0.56;
const SLATE = '#282c34', RUB = '#17191d', ALU = '#c9ced6', GREEN = '#15bc29';

/* نجمع القطع حسب المادة حتى تُرسم الشاحنة كلها بعدد قليل من الأوامر */
class Kit {
  constructor() { this.g = {}; }
  add(mat, geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    geo = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
    geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
    const c = new T.Color(color), n = geo.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    geo.setAttribute('color', new T.BufferAttribute(a, 3));
    (this.g[mat] ||= []).push(geo); return this;
  }
  both(mat, geo, color, x, y, z, rx = 0, ry = 0, rz = 0) { this.add(mat, geo.clone(), color, x, y, z, rx, ry, rz); return this.add(mat, geo, color, x, y, -z, -rx, -ry, rz); }
  into(group, M) {
    for (const k in this.g) { const m = new T.Mesh(mergeGeometries(this.g[k]), M[k]); m.castShadow = k !== 'light'; m.receiveShadow = k === 'paint' || k === 'matte'; group.add(m); }
    return group;
  }
}
const rb = (x, y, z, r = 0.05, s = 2) => new RoundedBoxGeometry(x, y, z, s, Math.min(r, x / 2.01, y / 2.01, z / 2.01));
const bx = (x, y, z) => new T.BoxGeometry(x, y, z);
/* مقطع جانبي يُبثق بعرض الشاحنة مع حواف مشطوفة */
const prof = (draw, w, b = 0.05) => {
  const s = new T.Shape(); draw(s);
  const g = new T.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 14 });
  g.translate(0, 0, -(w - 2 * b) / 2); return g;
};

export const materials = () => {
  const vc = { vertexColors: true };
  return {
    paint: new T.MeshPhysicalMaterial({ ...vc, roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.9 }),
    matte: new T.MeshStandardMaterial({ ...vc, roughness: 0.72, metalness: 0.05 }),
    metal: new T.MeshStandardMaterial({ ...vc, roughness: 0.28, metalness: 0.85, envMapIntensity: 1.25 }),
    glass: new T.MeshPhysicalMaterial({ ...vc, roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7 }),
    light: new T.MeshBasicMaterial({ ...vc, toneMapped: false }),
  };
};

/* رسومات العلامة على الصندوق: ألسنة السرعة من اللوغو مع الاسم */
const decal = (fg, accent, top) => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  t.paint = () => {
    const x = c.getContext('2d'); x.clearRect(0, 0, 1024, 512);
    const bar = (y, h, w, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(-h, y, w + h, h, h / 2); x.fill(); };
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (top) { bar(70, 74, 330, accent); bar(182, 74, 210, accent); bar(294, 74, 400, accent); bar(406, 50, 250, accent); }
    else { bar(322, 46, 520, accent); bar(382, 46, 800, accent); bar(442, 46, 400, accent); }
    x.fillStyle = fg;
    if (top) { x.font = '700 132px Readex, sans-serif'; x.fillText('BIGSOFT', 690, 236, 600); x.font = '600 58px Readex, sans-serif'; x.fillText('DISTRIBUTION', 690, 340, 600); }
    else { x.font = '700 178px Readex, sans-serif'; x.fillText('BIGSOFT', 512, 130, 900); x.font = '600 74px Readex, sans-serif'; x.fillText('DISTRIBUTION', 512, 250, 900); }
    t.needsUpdate = true;
  };
  t.paint(); return t;
};

const wheelKit = (dual) => {
  const k = new Kit(), w = dual ? 0.52 : 0.34, h = w / 2;
  const tire = new T.LatheGeometry([[0.36, -h], [0.5, -h], [0.55, -h + 0.05], [R, -h + 0.11], [R, h - 0.11], [0.55, h - 0.05], [0.5, h], [0.36, h]].map((p) => new T.Vector2(...p)), 36);
  k.add('matte', tire, RUB, 0, 0, 0, Math.PI / 2);
  /* نقش الإطار */
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; k.add('matte', bx(0.035, 0.05, w * 0.72), '#0e1013', Math.cos(a) * R, Math.sin(a) * R, 0, 0, 0, a + Math.PI / 2); }
  const rim = new T.LatheGeometry([[0, 0.02], [0.11, 0.02], [0.13, -0.03], [0.27, -0.07], [0.33, 0.02], [0.375, 0.03], [0.375, -0.12]].map((p) => new T.Vector2(...p)), 32);
  k.add('metal', rim.clone(), ALU, 0, 0, h - 0.02, Math.PI / 2); k.add('metal', rim, ALU, 0, 0, -h + 0.02, -Math.PI / 2);
  for (const s of [1, -1]) {
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.add('matte', new T.CylinderGeometry(0.043, 0.043, 0.03, 12), '#22262c', Math.cos(a) * 0.215, Math.sin(a) * 0.215, s * (h - 0.055), Math.PI / 2); }
    k.add('metal', new T.CylinderGeometry(0.085, 0.1, 0.07, 18), '#eef1f4', 0, 0, s * (h + 0.015), Math.PI / 2);
  }
  return k;
};

function buildBody(M, look) {
  const root = new T.Group(), body = new T.Group(), k = new Kit(), base = new Kit();
  const { cab, box, fg, accent, trim } = look;

  /* ── الهيكل السفلي (لا يميل مع الصندوق) ── */
  base.both('matte', bx(6.1, 0.2, 0.14), '#1d2026', -0.1, 0.74, 0.42);
  for (const x of [-3, -1.2, 0, 1.1]) base.add('matte', bx(0.12, 0.14, 0.9), '#1d2026', x, 0.74, 0);
  for (const x of [FRONT, REAR]) { base.add('metal', new T.CylinderGeometry(0.07, 0.07, 1.8, 12), '#5d646e', x, R, 0, Math.PI / 2); }
  base.add('metal', new T.SphereGeometry(0.19, 16, 12), '#5d646e', REAR, R, 0);
  base.add('metal', new T.CylinderGeometry(0.05, 0.05, 3.2, 10), '#6a717b', 0, 0.62, 0, 0, 0, Math.PI / 2);

  /* ── صندوق البضاعة ── */
  const X0 = -3.35, L = 4.45, CX = X0 + L / 2, Y0 = 0.98, H = 2.42, CY = Y0 + H / 2, W = 2.3;
  k.add('paint', rb(L, H, W, 0.1, 4), box, CX, CY, 0);
  k.both('metal', rb(L + 0.02, 0.09, 0.05, 0.02), ALU, CX, Y0 + 0.06, W / 2 + 0.005);
  k.both('metal', rb(L - 0.1, 0.05, 0.05, 0.02), ALU, CX, Y0 + H - 0.09, W / 2 - 0.005);
  for (const x of [X0 + 0.05, X0 + L - 0.05]) k.both('metal', rb(0.07, H - 0.12, 0.05, 0.02), ALU, x, CY, W / 2 - 0.002);
  k.add('matte', bx(L - 0.2, 0.1, 1.9), '#1d2026', CX, Y0 - 0.04, 0);
  /* أبواب خلفية بأقفال */
  k.add('metal', rb(0.05, H - 0.1, W - 0.12, 0.02), '#aab0b9', X0 - 0.005, CY, 0);
  for (const z of [0.53, -0.53]) {
    k.add('paint', rb(0.05, H - 0.26, 1.0, 0.02), box, X0 - 0.03, CY, z);
    for (const d of [-0.22, 0.22]) k.add('metal', new T.CylinderGeometry(0.022, 0.022, H - 0.24, 8), '#eef1f4', X0 - 0.075, CY, z + d);
    k.add('metal', rb(0.05, 0.05, 0.3, 0.02), '#eef1f4', X0 - 0.1, CY - 0.45, z);
    for (const y of [-0.85, 0, 0.85]) k.add('matte', rb(0.05, 0.12, 0.09, 0.02), SLATE, X0 - 0.05, CY + y, Math.sign(z) * (W / 2 - 0.07));
  }
  /* مؤخرة: مصدّ وأضواء ولوحة */
  k.add('matte', rb(0.14, 0.2, 2.2, 0.04), SLATE, X0 + 0.04, 0.74, 0);
  k.both('light', rb(0.05, 0.13, 0.42, 0.03), '#ff3b30', X0 - 0.045, 0.75, 0.82);
  k.both('light', rb(0.05, 0.13, 0.15, 0.03), '#ffb020', X0 - 0.045, 0.75, 0.5);
  k.add('light', rb(0.03, 0.12, 0.46, 0.02), '#f4c542', X0 - 0.045, 0.75, 0);
  k.both('light', bx(0.08, 0.05, 0.16), '#ff5a4d', X0 + 0.02, Y0 + H - 0.03, 0.8);
  /* رفارف وجانب */
  const arch = (r, w) => { const s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI, false); s.absarc(0, 0, r - 0.06, Math.PI, 0, true); const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 18 }); g.translate(0, 0, -w / 2); return g; };
  k.both('matte', arch(0.7, 0.6), SLATE, REAR, R - 0.03, 0.84);
  k.both('matte', bx(0.03, 0.42, 0.5), RUB, REAR - 0.72, 0.42, 0.84);
  k.both('paint', rb(2.35, 0.44, 0.07, 0.03), trim, -0.02, 0.66, 1.07);
  k.both('light', rb(0.12, 0.05, 0.03, 0.015), '#ffb020', 0.5, 0.78, 1.11);
  k.both('light', rb(0.12, 0.05, 0.03, 0.015), '#ffb020', -0.7, 0.78, 1.11);

  /* ── الكابينة ── */
  k.add('paint', prof((s) => {
    s.moveTo(1.24, 0.72); s.lineTo(FRONT - 0.7, 0.72); s.lineTo(FRONT - 0.67, R + 0.1);
    s.absarc(FRONT, R, 0.68, Math.PI - 0.15, 0.15, true);
    s.lineTo(3.22, 0.62); s.quadraticCurveTo(3.42, 0.66, 3.42, 0.9); s.lineTo(3.38, 1.45);
    s.quadraticCurveTo(3.35, 1.76, 3.16, 1.84); s.lineTo(1.24, 1.84); s.closePath();
  }, 2.16, 0.07), cab);
  k.add('glass', prof((s) => { s.moveTo(1.4, 1.74); s.lineTo(3.2, 1.78); s.quadraticCurveTo(3.1, 2.2, 2.84, 2.7); s.lineTo(1.4, 2.7); s.closePath(); }, 2.04, 0.05), '#141b24');
  k.add('paint', prof((s) => { s.moveTo(1.24, 1.7); s.lineTo(1.72, 1.7); s.lineTo(1.66, 2.72); s.lineTo(1.24, 2.72); s.closePath(); }, 2.14, 0.05), cab);
  k.add('paint', prof((s) => { s.moveTo(1.24, 2.62); s.lineTo(2.96, 2.62); s.quadraticCurveTo(2.93, 2.84, 2.55, 2.9); s.lineTo(1.24, 2.92); s.closePath(); }, 2.14, 0.07), cab);
  /* قوائم الزجاج الأمامي */
  { const dx = 2.88 - 3.2, dy = 2.68 - 1.8, len = Math.hypot(dx, dy); k.both('paint', rb(0.1, len, 0.09, 0.03), cab, 3.05, 2.24, 0.99, 0, 0, Math.atan2(-dx, dy)); }
  k.both('paint', rb(0.07, 0.95, 0.05, 0.02), cab, 2.62, 2.22, 1.005, 0, 0, 0.12);
  /* موزّع الهواء فوق السقف */
  k.add('paint', prof((s) => { s.moveTo(1.2, 2.86); s.lineTo(2.62, 2.86); s.bezierCurveTo(2.25, 2.98, 1.95, 3.32, 1.36, 3.36); s.lineTo(1.2, 3.36); s.closePath(); }, 1.9, 0.09), cab);
  k.add('matte', rb(0.34, 0.06, 1.98, 0.03), SLATE, 3.02, 2.7, 0, 0, 0, -0.32);
  for (const z of [-0.6, -0.3, 0, 0.3, 0.6]) k.add('light', rb(0.07, 0.05, 0.13, 0.02), '#ffc861', 2.78, 2.9, z);
  /* واجهة: شبك ومصابيح ومصدّ */
  k.add('matte', rb(0.07, 0.5, 1.24, 0.06), '#14171b', 3.4, 1.27, 0, 0, 0, 0.05);
  for (const y of [1.12, 1.24, 1.36]) k.add('metal', rb(0.03, 0.035, 1.1, 0.012), ALU, 3.44, y, 0);
  k.add('paint', rb(0.05, 0.16, 0.3, 0.04), GREEN, 3.45, 1.47, 0);
  k.both('matte', rb(0.12, 0.34, 0.46, 0.08), '#14171b', 3.35, 1.16, 0.83, 0, 0, 0.05);
  k.both('light', rb(0.07, 0.17, 0.3, 0.06), '#fffbe8', 3.4, 1.2, 0.81);
  k.both('light', rb(0.07, 0.05, 0.38, 0.02), '#ffb020', 3.4, 1.05, 0.83);
  k.add('matte', rb(0.34, 0.34, 2.24, 0.1, 3), SLATE, 3.28, 0.62, 0);
  k.both('light', rb(0.04, 0.09, 0.2, 0.03), '#fff6d8', 3.45, 0.64, 0.78);
  k.add('light', rb(0.03, 0.12, 0.46, 0.02), '#f7f7f2', 3.455, 0.62, 0);
  /* مسّاحتان */
  for (const z of [-0.45, 0.25]) k.add('matte', bx(0.02, 0.5, 0.025), '#0c0e11', 3.18, 2.0, z, 0.75, 0, 0.42);
  /* أبواب ومقابض ومرايا ودرج */
  k.both('matte', bx(0.018, 1.0, 0.012), '#0f1216', 1.74, 1.33, 1.08); k.both('matte', bx(0.018, 0.5, 0.012), '#0f1216', 2.95, 1.55, 1.08);
  k.both('metal', rb(0.2, 0.045, 0.05, 0.02), '#eef1f4', 1.95, 1.58, 1.095);
  k.both('matte', rb(0.42, 0.08, 0.2, 0.03), SLATE, 1.42, 0.7, 1.0);
  k.both('matte', new T.CylinderGeometry(0.02, 0.02, 0.34, 8), '#0f1216', 3.05, 2.5, 1.16, Math.PI / 2 - 0.2);
  k.both('matte', rb(0.13, 0.52, 0.24, 0.05, 3), '#14171b', 3.08, 2.2, 1.3);
  k.both('glass', rb(0.02, 0.42, 0.18, 0.01), '#7f93a8', 3.008, 2.2, 1.3);
  k.both('matte', arch(0.735, 0.1), SLATE, FRONT, R, 1.06);

  k.into(body, M); base.into(root, M);

  /* ملصقات العلامة: جانبان وسقف */
  const tx = [decal(fg, accent, false), decal(fg, accent, true)];
  const dm = tx.map((map) => new T.MeshPhysicalMaterial({ map, transparent: true, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.15, polygonOffset: true, polygonOffsetFactor: -2 }));
  const side = new T.PlaneGeometry(L - 0.3, H - 0.3);
  const s1 = new T.Mesh(side, dm[0]); s1.position.set(CX, CY, W / 2 + 0.006);
  const s2 = new T.Mesh(side, dm[0]); s2.position.set(CX, CY, -W / 2 - 0.006); s2.rotation.y = Math.PI;
  const s3 = new T.Mesh(new T.PlaneGeometry(L - 0.3, W - 0.25), dm[1]); s3.position.set(CX, Y0 + H + 0.006, 0); s3.rotation.x = -Math.PI / 2;
  body.add(s1, s2, s3);
  return { root, body, tx };
}

/* الشاحنات المتشابهة تتقاسم نفس المجسّم، فلا يُبنى إلا مرة واحدة */
const W3 = {}, wheel = (dual, M) => (W3[dual] ||= wheelKit(dual).into(new T.Group(), M)).clone();
const TPL = new Map();
export function makeTruck(M, look) {
  if (!TPL.has(look)) TPL.set(look, buildBody(M, look));
  const t = TPL.get(look), root = t.root.clone(), body = t.body.clone(), X0 = -3.35; root.add(body);


  /* ضوء الفرامل: يشتدّ عند التباطؤ */
  const brakeM = new T.MeshBasicMaterial({ color: '#ff1d10', transparent: true, opacity: 0, toneMapped: false });
  for (const z of [0.82, -0.82]) { const b = new T.Mesh(rb(0.06, 0.2, 0.5, 0.03), brakeM); b.position.set(X0 - 0.06, 0.75, z); body.add(b); }

  /* عجلات: الأمامية تنعطف، وكلها تدور بقدر المسافة المقطوعة */
  const wheels = [], steer = [];
  for (const [x, dual] of [[FRONT, false], [REAR, true]]) for (const z of [1, -1]) {
    const piv = new T.Group(), w = wheel(dual, M);
    piv.position.set(x, R, z * (dual ? 0.84 : 0.9)); piv.add(w); root.add(piv); wheels.push(w); if (!dual) steer.push(piv);
  }
  return { root, body, wheels, steer, brakeM, repaint: () => t.tx.forEach((x) => x.paint()) };
}
