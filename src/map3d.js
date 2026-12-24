/* خريطة الجزائر ثلاثية الأبعاد: قطع الولايات، الطرق، الزبائن، والشاحنات.
   حدود الولايات: Natural Earth (ملكية عامة). المحرّك: Three.js (رخصة MIT).
   الملف الجاهز للموقع هو assets/js/map3d.js ويُبنى من هنا (انظر src/README.txt). */
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import WIL from './wilayas.json';
import { makeTruck, materials, WB, FRONT, REAR, R } from './truck3d.js';

const U = (x, y) => new T.Vector3((x - 500) / 100, 0, (y - 500) / 100);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const out = (t) => 1 - (1 - t) ** 3;
const TOP = 0.3, SCALE = 0.11, ROAD = 0.28, PIN = 0.72;
const RED = new T.Color('#e8392f'), GREEN = new T.Color('#12a424');

/* ثلاث جولات مغلقة. [x, y, زبون؟, جهة الدبوس] : 1 يسار اتجاه السير، -1 يمينه */
const LOOPS = [
  { v: 0.78, stops: [[572, 66, 1, 1], [486, 90, 1, 1], [398, 106, 1, 1], [368, 150, 0], [400, 232, 1, 1], [330, 316, 1, 1], [398, 352, 0], [505, 268, 0], [566, 200, 1, 1], [592, 132, 0]] },
  { v: 0.72, stops: [[682, 92, 1, -1], [730, 82, 0], [770, 86, 1, -1], [784, 132, 1, -1], [762, 206, 1, -1], [712, 236, 1, 1], [682, 156, 0]] },
  { v: 0.86, stops: [[440, 452, 0], [556, 384, 1, -1], [700, 330, 1, -1], [800, 430, 0], [838, 560, 1, -1], [858, 690, 1, -1], [690, 800, 1, -1], [560, 640, 0], [500, 566, 1, 1], [412, 540, 1, -1]] },
];

export function make(canvas, { small = false } = {}) {
  let rd;
  try { rd = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFShadowMap;
  rd.toneMapping = T.NeutralToneMapping; rd.toneMappingExposure = 1;

  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 80), world = new T.Group(); scene.add(world);
  const pm = new T.PMREMGenerator(rd); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42; pm.dispose();
  const sun = new T.DirectionalLight('#fffaf0', 2); sun.position.set(-6, 11, -4.5); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.radius = 3; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012;
  Object.assign(sun.shadow.camera, { left: -6.6, right: 6.6, top: 6.6, bottom: -6.6, near: 2, far: 26 });
  scene.add(sun, new T.HemisphereLight('#f4fbff', '#a9c39e', 0.7));

  /* ───── الولايات ───── */
  const tones = ['#c6dac5', '#b1ccb2', '#d5e3d3', '#9fc0a2', '#bbd2bc'].map((c) => new T.Color(c)), LIT = new T.Color('#6fd07a');
  const sideM = new T.MeshStandardMaterial({ color: '#7ba381', roughness: 0.85 });
  const tiles = WIL.map((w, i) => {
    const shapes = w.p.map((r) => new T.Shape(r.map(([x, y]) => new T.Vector2((x - 500) / 100, -(y - 500) / 100))));
    const g = new T.ExtrudeGeometry(shapes, { depth: TOP - 0.03, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.022, bevelOffset: -0.034, bevelSegments: 2, curveSegments: 1 });
    g.rotateX(-Math.PI / 2);
    const m = new T.MeshStandardMaterial({ color: tones[(i * 7 + (i >> 2)) % tones.length], roughness: 0.78 });
    const mesh = new T.Mesh(g, [m, sideM]); mesh.castShadow = mesh.receiveShadow = true; world.add(mesh);
    g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3());
    return { mesh, m, base: m.color.clone(), rings: w.p, lit: 0, goal: 0, d: Math.hypot(c.x - 0.7, c.z + 4.7) };
  });
  const far = Math.max(...tiles.map((t) => t.d));
  const tileAt = (x, y) => tiles.find((t) => t.rings.some((r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; }));
  /* ظل ناعم على الصفحة تحت الخريطة */
  const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.2, color: '#1d3a20' })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.14; floor.receiveShadow = true; world.add(floor);

  /* ───── الطرق ───── */
  const rc = document.createElement('canvas'); rc.width = 128; rc.height = 256;
  { const x = rc.getContext('2d'); x.fillStyle = '#59616c'; x.fillRect(0, 0, 128, 256); x.fillStyle = '#eef2ec'; x.fillRect(5, 0, 6, 256); x.fillRect(117, 0, 6, 256); x.fillRect(60, 40, 8, 130); }
  const rt = new T.CanvasTexture(rc); rt.colorSpace = T.SRGBColorSpace; rt.wrapT = T.RepeatWrapping; rt.anisotropy = 8;
  const roadM = new T.MeshStandardMaterial({ map: rt, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const ribbon = (pts, w, closed) => {
    const n = pts.length, pos = [], uv = [], ix = [], nor = []; let l = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[closed ? (i - 1 + n - 1) % (n - 1) : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % (n - 1) : Math.min(n - 1, i + 1)];
      const dx = b.x - a.x, dz = b.z - a.z, q = Math.hypot(dx, dz) || 1, nx = (-dz / q) * w / 2, nz = (dx / q) * w / 2;
      if (i) l += pts[i].distanceTo(pts[i - 1]);
      pos.push(pts[i].x + nx, TOP + 0.004, pts[i].z + nz, pts[i].x - nx, TOP + 0.004, pts[i].z - nz); nor.push(0, 1, 0, 0, 1, 0); uv.push(0, l / (w * 1.15), 1, l / (w * 1.15));
      if (i < n - 1) { const o = i * 2; ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new T.Mesh(g, roadM); m.receiveShadow = true; world.add(m); return { g, n: ix.length };
  };
  roadM.side = T.DoubleSide;

  /* ───── دبابيس الزبائن ───── */
  const pinG = new T.LatheGeometry([[0, 0], [0.02, 0.035], ...Array.from({ length: 19 }, (_, i) => { const a = -0.62 + (i / 18) * (Math.PI / 2 + 0.62); return [Math.max(0, 0.15 * Math.cos(a)), 0.37 + 0.15 * Math.sin(a)]; })].map((p) => new T.Vector2(...p)), 32); pinG.scale(PIN, PIN, PIN); pinG.computeVertexNormals();
  const eyeG = new T.SphereGeometry(0.068 * PIN, 20, 14), eyeM = new T.MeshStandardMaterial({ color: '#fff', roughness: 0.4 }), ringG = new T.RingGeometry(0.75, 1, 40); ringG.rotateX(-Math.PI / 2);
  const pins = [];
  const addPin = (p, tile, on) => {
    const g = new T.Group(), m = new T.MeshPhysicalMaterial({ color: on ? GREEN : RED, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 });
    const b = new T.Mesh(pinG, m), e = new T.Mesh(eyeG, eyeM); b.castShadow = true; e.position.set(0.004 * PIN, 0.405 * PIN, 0.1 * PIN); e.scale.z = 0.75;
    const rm = new T.MeshBasicMaterial({ color: GREEN, transparent: true, opacity: 0, depthWrite: false }), ring = new T.Mesh(ringG, rm); ring.position.set(p.x, TOP + 0.012, p.z); world.add(ring);
    g.add(b, e); g.position.set(p.x, TOP, p.z); world.add(g);
    const o = { g, m, ring, rm, tile, pop: 9, on, x: p.x }; pins.push(o); return o;
  };

  /* ───── المسارات والشاحنات ───── */
  const M = materials();
  const looks = [
    { cab: '#15bc29', box: '#fbfcfa', fg: '#282c34', accent: '#15bc29', trim: '#282c34' },
    { cab: '#f7f9f6', box: '#15bc29', fg: '#ffffff', accent: '#0b7419', trim: '#0b7419' },
    { cab: '#3a414e', box: '#fbfcfa', fg: '#0b7419', accent: '#2b303a', trim: '#15bc29' },
  ];
  const boxG = new RoundedBoxGeometry(0.12, 0.1, 0.12, 2, 0.01), boxM = new T.MeshStandardMaterial({ color: '#c99a63', roughness: 0.8 });
  const wb = WB * SCALE;
  const roads = [];
  /* شاحنتان في كل جولة، بينهما نصف الطريق */
  const runs = LOOPS.flatMap((L, li) => {
    const curve = new T.CatmullRomCurve3(L.stops.map((s) => U(s[0], s[1])), true, 'centripetal'); curve.arcLengthDivisions = 1200;
    const N = 900, pts = curve.getSpacedPoints(N), len = curve.getLength(), ds = len / N;
    roads.push(ribbon(pts, ROAD, true));
    const at = (s, o) => { const f = ((((s / len) % 1) + 1) % 1) * N, i = f | 0; return o.lerpVectors(pts[i], pts[i + 1], f - i); };
    /* انحناء الطريق في كل نقطة، مُنعَّم، لتحديد السرعة والميلان */
    const raw = pts.slice(0, N).map((p, i) => { const a = pts[(i - 6 + N) % N], b = pts[(i + 6) % N], x1 = p.x - a.x, z1 = p.z - a.z, x2 = b.x - p.x, z2 = b.z - p.z; return Math.atan2(x1 * z2 - z1 * x2, x1 * x2 + z1 * z2) / (6 * ds); });
    const K = raw.map((_, i) => { let s = 0; for (let j = -8; j <= 8; j++) s += raw[(i + j + N) % N]; return s / 17; });
    const kap = (s) => K[Math.floor((((s / len) % 1) + 1) % 1 * N) % N];
    const stops = L.stops.filter((s) => s[2]).map((st) => {
      const p = U(st[0], st[1]); let b = 0, m = 1e9; pts.forEach((q, i) => { const d = q.distanceToSquared(p); if (d < m && i < N) { m = d; b = i; } });
      const a = pts[(b - 2 + N) % N], c = pts[(b + 2) % N], dx = c.x - a.x, dz = c.z - a.z, q = Math.hypot(dx, dz), sd = st[3];
      const pp = new T.Vector3(p.x + (dz / q) * 0.27 * sd, 0, p.z - (dx / q) * 0.27 * sd);
      return { s: b * ds, pin: addPin(pp, tileAt(st[0], st[1]), false) };
    }).sort((a, b) => a.s - b.s);
    const pair = [0, 1].map((k) => {
    const tr = makeTruck(M, looks[(li + k) % 3]); tr.root.scale.setScalar(SCALE); world.add(tr.root);
    const parcel = new T.Mesh(boxG, boxM); parcel.castShadow = true; parcel.visible = false; world.add(parcel);
    /* البداية في منتصف الطريق بين زبونين */
    const p0 = k * Math.floor(stops.length / 2), n0 = (p0 + 1) % stops.length, s0 = stops[p0].s + (((stops[n0].s - stops[p0].s + len) % len) * 0.35);
    return { L, len, at, kap, stops, tr, parcel, s: s0, v: 0, a: 0, next: n0, wait: 0, spin: 0, roll: 0, rv: 0, pitch: 0, pv: 0, st: 0, drop: null };
    });
    pair[0].mate = pair[1]; pair[1].mate = pair[0]; return pair;
  });
  /* طرق فرعية إلى الجنوب الغربي ووسط الشمال */
  const spur = (a, pin) => { const c = new T.CatmullRomCurve3(a.map((p) => U(...p))); const r = ribbon(c.getSpacedPoints(80), ROAD, false); if (pin) addPin(U(...a[a.length - 1]), tileAt(...a[a.length - 1]), true); return r; };
  const spurs = [spur([[412, 540], [300, 520], [180, 545], [62, 548]], true), spur([[592, 132], [640, 118], [682, 156]]), spur([[566, 200], [600, 280], [586, 372]]), spur([[712, 236], [722, 285], [700, 330]])];
  pins.sort((a, b) => a.x - b.x);

  const pf = new T.Vector3(), pr = new T.Vector3(), off = REAR * SCALE;
  const pose = (r) => {
    r.at(r.s, pf); r.at(r.s - wb, pr);
    const h = Math.atan2(-(pf.z - pr.z), pf.x - pr.x), { root, body, wheels, steer, brakeM } = r.tr;
    root.position.set(pr.x - Math.cos(h) * off, TOP + 0.006, pr.z + Math.sin(h) * off); root.rotation.y = h;
    body.rotation.x = r.roll; body.rotation.z = r.pitch; body.position.y = Math.sin(r.s * 21) * 0.012 * clamp(r.v);
    wheels.forEach((w) => (w.rotation.z = -r.spin)); steer.forEach((p) => (p.rotation.y = r.st));
    brakeM.opacity = clamp(-r.a * 2.2 + (r.wait > 0 ? 0.9 : 0));
  };

  /* سير حقيقي: تسارع، كبح قبل الزبون والمنعطف، ميلان الصندوق على نوابض */
  const drive = (r, dt) => {
    const st = r.stops[r.next]; let a;
    if (r.wait > 0) {
      r.wait -= dt; a = -r.v * 12; r.v = Math.max(0, r.v + a * dt); a = 0;
      if (r.wait <= 0) { r.next = (r.next + 1) % r.stops.length; }
    } else {
      let gap = st.s - r.s; gap = ((gap % r.len) + r.len) % r.len;
      let vm = r.L.v; for (let d = 0; d <= 0.7; d += 0.1) vm = Math.min(vm, Math.sqrt(0.42 / (Math.abs(r.kap(r.s + d)) + 0.05)) + d * 0.5);
      vm = Math.min(vm, Math.sqrt(2 * 0.75 * Math.max(0, gap - 0.004)) + 0.02);
      /* مسافة أمان خلف الشاحنة التي أمامها */
      const ahead = ((((r.mate.s - r.s) % r.len) + r.len) % r.len) - 1.15; vm = Math.min(vm, Math.sqrt(1.2 * Math.max(0, ahead)));
      a = clamp((vm - r.v) * 6, -1.5, 0.5); r.v = Math.max(ahead > 0 ? 0.015 : 0, r.v + a * dt);
      const step = Math.min(r.v * dt, gap); r.s += step; r.spin += step / (R * SCALE);
      if (gap - step < 0.008) { r.wait = 1.5; r.drop = { t: 0, st }; }
    }
    r.a += (a - r.a) * Math.min(1, dt * 9);
    const lat = r.v * r.v * r.kap(r.s - wb / 2);
    r.rv += ((-clamp(lat * 0.055, -0.08, 0.08) - r.roll) * 70 - r.rv * 8) * dt; r.roll += r.rv * dt;
    r.pv += ((r.a * 0.042 - r.pitch) * 85 - r.pv * 7) * dt; r.pitch += r.pv * dt;
    r.st += (-Math.atan(wb * r.kap(r.s + 0.05)) - r.st) * Math.min(1, dt * 8);
    /* تسليم طرد عند كل توقّف */
    if (r.drop) {
      const d = r.drop; d.t += dt; const t = clamp((d.t - 0.3) / 0.62), P = r.parcel;
      if (d.t > 0.3 && t < 1) {
        const c = Math.cos(r.tr.root.rotation.y), s = Math.sin(r.tr.root.rotation.y), x0 = r.tr.root.position.x - c * 0.3, z0 = r.tr.root.position.z + s * 0.3, e = d.st.pin.g.position;
        P.visible = true; P.position.set(x0 + (e.x - x0) * t, TOP + 0.25 + Math.sin(t * Math.PI) * 0.4 - t * 0.18, z0 + (e.z - z0) * t); P.rotation.set(t * 3.2, t * 4, 0); P.scale.setScalar(t < 0.8 ? 1 : (1 - t) * 5);
      }
      if (t >= 1) { P.visible = false; r.drop = null; const p = d.st.pin; p.on = true; p.pop = 0; p.m.color.copy(GREEN); if (p.tile) p.tile.goal = 1; /* طلب جديد عند زبون بعيد خلف الشاحنة */
        const o = r.stops[(r.next + Math.ceil(r.stops.length / 4)) % r.stops.length].pin; if (o !== p && o.on) { o.on = false; o.pop = 0; o.m.color.copy(RED); if (o.tile) o.tile.goal = 0; } }
    }
  };

  /* ───── الظهور: الولايات ترتفع من الشمال إلى الجنوب، ثم الطرق فالدبابيس فالشاحنات ───── */
  let P = 1;
  const reveal = (p) => {
    P = p;
    tiles.forEach((t) => { const e = clamp((p * 2.6 - (t.d / far) * 0.85) / 0.75); t.mesh.position.y = (1 - back(e)) * -1.5; const s = 0.001 + out(e) * 0.999; t.mesh.scale.set(1, s, 1); t.mesh.visible = e > 0; });
    const q = clamp((p - 0.42) / 0.38); [...roads, ...spurs].forEach((r) => r.g.setDrawRange(0, Math.floor((r.n / 3) * out(q)) * 3));
    pins.forEach((o, i) => { const e = clamp((p - 0.5 - (i / pins.length) * 0.22) / 0.2); o.g.visible = e > 0; o.g.position.y = TOP + (1 - out(e)) * 1.6; o.g.scale.setScalar(0.4 + 0.6 * out(e)); });
    runs.forEach((r, i) => { const e = clamp((p - 0.64 - i * 0.025) / 0.2); r.tr.root.visible = e > 0; r.tr.root.scale.setScalar(SCALE * Math.max(0.001, back(e))); });
  };

  const eye = { x: 0, y: 0, tx: 0, ty: 0 }; let clock = 0;
  const look = () => {
    const az = -0.07 + eye.x * 0.13 + Math.sin(clock * 0.22) * 0.022, el = 0.99 + eye.y * 0.07, D = 21.9, tx = 0.16, tz = 0.04;
    cam.position.set(tx + Math.sin(az) * Math.cos(el) * D, Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D + tz); cam.lookAt(tx, 0, tz);
  };
  const step = (dt) => {
    dt = Math.min(dt, 0.05); clock += dt;
    eye.x += (eye.tx - eye.x) * Math.min(1, dt * 3); eye.y += (eye.ty - eye.y) * Math.min(1, dt * 3);
    if (P > 0.9) runs.forEach((r) => drive(r, dt));
    runs.forEach(pose);
    tiles.forEach((t) => { if (Math.abs(t.goal - t.lit) > 0.002) { t.lit += (t.goal - t.lit) * Math.min(1, dt * 3); t.m.color.lerpColors(t.base, LIT, t.lit * 0.62); } });
    if (P >= 1) pins.forEach((o) => { if (o.pop > 1.2) return; o.pop += dt; const k = o.pop, s = 1 + Math.exp(-k * 5) * Math.sin(k * 16) * 0.42; o.g.scale.set(2 - s, s, 2 - s); const e = clamp(k / 0.9); o.ring.scale.setScalar(0.08 + e * 0.42); o.rm.opacity = o.on ? (1 - e) * 0.75 : 0; });
  };
  runs.forEach(pose); look();
  return {
    reveal, step, render: () => { look(); rd.render(scene, cam); },
    size: (w, h, dpr) => { rd.setPixelRatio(dpr); rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); },
    point: (x, y) => { eye.tx = x; eye.ty = y; }, repaint: () => runs.forEach((r) => r.tr.repaint()),
    dbg: { runs, cam, scene, rd, world, T, pins, tiles },
  };
}
