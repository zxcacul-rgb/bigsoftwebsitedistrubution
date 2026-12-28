/* ─────────────────────────────────────────────
   صفحة «كيف يعمل النظام»: عرض يعمل بزر تشغيل، كأنه فيديو، لكنه مرسوم مباشرة.
   • VOICE: ملف الصوت وبداية كل فقرة فيه بالثواني. الصوت هو الساعة التي تقود الحركة.
   • KEY: لكل خطوة [ثانية في الصوت، مكان الحركة داخل الخطوة]. هكذا تقع كل ضغطة على كلمتها.
   • LEN: طول الحركة داخل كل خطوة (وحدة داخلية). shot(): أين تنظر الكاميرا، لقطة للشاشة العريضة وأخرى للهاتف.
   • N: كل الأعداد (الكميات، مكان الشاحنة…)، تُكتب على الشاشات في write().
   • press(): الإصبع يضغط دائماً وسط العنصر، ومكانه مقاس من الشاشة نفسها.
   ───────────────────────────────────────────── */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const { P } = SYS, view = $('#view'), world = $('#world'), eye = $('#eye'), lis = $$('#steps li'), acts = $$('#acts button'), say = $('.say'), ctl = $('#ctl');
  const LEN = [1, 2.4, 1.7, 4.4, 3.6, 2.8, 2.2, 2.2, 4.4, 3.4, 4.2, 1.8], AT = []; LEN.reduce((a, l, i) => ((AT[i] = a), a + l), 0);
  const END = AT[11] + LEN[11], HOLD = LEN.map((l, i) => AT[i] + (i ? l - 0.16 : 0));
  gsap.config({ force3D: false }); /* لا طبقة رسم لكل عنصر صغير: أخف على الهاتف */
  const VOICE = { src: 'assets/audio/system.mp3', at: [0, 10.78, 24.03, 32.68, 43.99, 54.19, 62.56, 71.79, 80.62, 93.4, 102.18, 115.49, 123.93], end: 138.48 };
  const KEY = [
    [[0, 0]],
    [[10.6, -0.15], [12, 0.38], [18, 1.8], [23, 2.12]],
    [[23.8, -0.06], [28.5, 1.15], [31.8, 1.48]],
    [[32.5, -0.05], [33.7, 0.68], [35.2, 1.47], [36.2, 2], [38.1, 2.82], [39.6, 3.2], [42.6, 3.76], [43.5, 4.2]],
    [[43.9, 0], [45, 0.5], [46.4, 1.02], [47.4, 1.62], [49.1, 2.3], [51.6, 3.1], [53.5, 3.42]],
    [[53.9, -0.1], [55, 0.55], [57.2, 1.1], [59.2, 1.34], [61, 2.02], [62, 2.6]],
    [[62.4, -0.15], [64.4, 0.66], [66.4, 1.2], [68.4, 1.62], [69.4, 2], [71.3, 2.15]],
    [[71.7, 0], [75.6, 1.1], [76.4, 1.4], [77.6, 1.84], [79.8, 2.12]],
    [[80.4, 0], [82.7, 0.54], [84.6, 1.29], [85.4, 1.54], [86.9, 2.09], [88.2, 2.85], [89.2, 3.35], [90.8, 3.83], [91.7, 4.25]],
    [[92, -0.05], [95.9, 1.72], [97.4, 2.33], [99, 2.75], [100.8, 3.08]],
    [[101.8, -0.3], [105.2, 0.65], [107.4, 1.1], [108.6, 1.5], [110.3, 2.41], [112.2, 3.37], [113.9, 4.12]],
    [[115.3, 0.08], [118, 0.6], [121.5, 1.4], [123.93, 1.79]],
  ];
  /* الكميات بالصناديق */
  const MAIN = P.map((p) => p[5]), KAR = P.map((p) => p[6]), OTH = [0, 0, 9, 4, 10], SHIP = [10, 8, 6];

  let N, tl, shots, W, H, wide, box, total, dom, devs, last = {};

  const build = () => {
    W = view.clientWidth; H = view.clientHeight; wide = W > H;
    tl && tl.kill(); last = {}; shots = [];
    world.style.transform = eye.style.transform = 'none';
    world.innerHTML = `<div class="cty">${city()}</div><div class="grd"></div>
      <svg class="link" viewBox="-1400 -420 2400 1100"><path d="M500 0C500-190-60-230-250-190-400-160-420-20-420 100"/><path d="M500 0C500-250-300-290-560-220-740-170-760-40-760 100"/><path d="M500 0C500-310-560-350-880-250-1080-180-1100-40-1100 100"/></svg>
      <svg class="link lk2" viewBox="-1400 -420 2400 1100"><path d="M500 0C460-230-440-260-570 40"/><path d="M500 0C420-360-980-420-990 300"/><path d="M500 0C380-450-1190-500-1170 300"/><path d="M500 0C560-240 1040-200 1075 130"/></svg>
      <div class="devZ d-pc">${SYS.monitor()}</div>
      ${[['a', 'كريم', 'org'], ['b', 'سمير', 'blueZ'], ['c', 'ياسين', '']].map(([k, n, c]) => `<div class="devZ fl d-${k}">${SYS.phone(SYS.stock(n, k), 0.549, c)}<span class="pl4">${n}</span></div>`).join('')}
      <div class="devZ d-st">${SYS.phone(SYS.store(), 0.7995, '')}</div>
      <div class="devZ d-lap">${SYS.laptop()}</div>
      <div class="rd"><svg width="10400" height="48" fill="none" stroke="#f3f5f0" stroke-width="5" stroke-dasharray="64"><path d="M0 24.500H10400"/></svg></div><div class="trk"><div class="tbZ">${SYS.TRUCK}</div></div>
      <div class="fx"></div><i class="fgr"></i>`;
    dom = { pc: $$('[data-pc]', world), pp: $$('[data-pp]', world), chips: $$('.inv .whs .chip', world), trk: $('.trk', world), tb: $('.tbZ', world), wh: $$('.wh', world), cnt: $('.cnt', world), oc: $('.oc', world), ql: $('.ql', world), tv: $('.tv', world), bpv: $('.bpv', world), cb1: $('.cb1', world), su: $$('[class^=su]', world), sb: $$('[class^=sb]', world).filter((e) => /^sb\d$/.test(e.className)),
      ph: ['a', 'b', 'c'].map((k) => P.slice(0, 5).map((_, i) => ({ u: $(`[data-u="${k}${i}"]`, world), b: $(`[data-b="${k}${i}"]`, world), c: $(`[data-c="${k}${i}"]`, world) }))) };
    /* منطقة العرض: بين الكلام في الأعلى وأزرار التشغيل في الأسفل */
    { const y = say.offsetHeight + 10, m = wide ? 24 : 6; box = { x: m, y, w: W - 2 * m, h: H - y - (innerHeight - ctl.getBoundingClientRect().top) - 12 }; }

    N = { swap: AT[11] + 0.24, m0: MAIN[0], m1: MAIN[1], m2: MAIN[2], k0: 0, k1: 0, k2: 0, o0: 0, o1: 0, o2: 0, sel: 0, s0: 0, s1: 0, s2: 0, wh: 0, tx: 2300, dir: -1, q: 0, cart: 0, ord: 0 };
    write(N); /* النصوص أولاً، فالمقاسات بعدها صحيحة */
    const wr = world.getBoundingClientRect();
    /* مواضع العناصر قبل أي حركة */
    const rc = (e) => { const r = (typeof e === 'string' ? $(e, world) : e).getBoundingClientRect(); return { x: r.left - wr.left, y: r.top - wr.top, w: r.width, h: r.height }; };
    const mid = (e) => { const r = rc(e); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; };
    const all = {}; const M = (s) => (all[s] ||= mid(s));

    /* لقطة: مستطيل يجب أن يظهر كاملاً. ay: أين يوضع عمودياً */
    const cam = (r) => { const s = Math.min(box.w / r.w, box.h / r.h); return { s: 1 / s, x: r.x + r.w / 2 - (box.x + box.w / 2 ) / s, y: r.y + r.h / 2 - (box.y + box.h / 2) / s, cx: r.x + r.w / 2, cy: r.y + r.h / 2 }; };
    const shot = (t, d, r, m) => shots.push({ t, d, c: cam(wide || !m ? r : m) });
    const scr = (x, y, k) => (a, b, w, h) => ({ x: x + a * k, y: y + b * k, w: w * k, h: h * k });
    const PC = scr(12, 12, 0.7625), KA = scr(-540 + 7.7, 201 + 7.7, 0.549), ST = scr(-2400 + 11.2, -9 + 11.2, 0.7995), LP = scr(-3888, 58, 0.8203);
    const pcAll = { x: -30, y: -20, w: 1060, h: 780 }, crowd = { x: -1240, y: -190, w: 2290, h: 960 }, trio = { x: -1250, y: 60, w: 980, h: 760 }, kaAll = { x: -580, y: 95, w: 330, h: 640 }, stAll = { x: -2440, y: -40, w: 430, h: 790 }, lapAll = { x: -3985, y: 30, w: 1400, h: 720 };

    /* الحالة الأولى */
    const g = gsap, S = (s, v) => g.set($$(s, world), v);
    const fx = $('.fx', world), mk = (c, h) => { const e = document.createElement('div'); e.className = c; e.innerHTML = h || ''; fx.append(e); return e; };
    const f = $('.fgr', world); g.set(f, { x: 0, y: 0, scale: 1 });
    const pos = {}; ['.r0', '.r1', '.r2'].forEach((r) => (pos[r] = mid(r + ' .th2')));
    const need = ['.r0 .th2', '.r1 .th2', '.r2 .th2', '.go', '.towh', '.sv3', '.mine .lgo', '.c0 .ad', '.bp', '.q2 i', '.prods .cpl', '.ob', '.o1', '.okb', '.f0', '.w0 i', '.wgo', '.sb0'].concat(['a', 'b', 'c'].flatMap((k) => [0, 1, 2].map((i) => `[data-c="${k}${i}"] .im`)), [...Array(9)].map((_, i) => `.fc:nth-child(${i + 1}) span`)); need.forEach(M);

    S('.r0,.r1,.r2', { opacity: 0, '--b': '#ffffff' }); S('.r3,.r4,.r5', { y: -216 }); S('.sheet', { yPercent: 100 }); S('.link path', { strokeDasharray: 2400, strokeDashoffset: 2400 });
    S('.d-a,.d-b,.d-c', { y: 120, autoAlpha: 0 }); S('.pl4', { scale: 0 }); S('.qsh', { yPercent: 100 }); S('.dlg2', { scale: 0.8, opacity: 0 });
    S('.mine .lgo', { scale: 0 }); S('.mine b i', { opacity: 0, y: 14 }); S('.fc .pi', { scale: 0, transformOrigin: '50% 60%' }); S('.fc b', { opacity: 0 });
    S('.ocd', { y: 40 }); S('.d-lap', { opacity: 0 }); g.set(dom.trk, { x: N.tx });

    tl = g.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: 0.4 } });
    const to = (s, v, t) => tl.to(typeof s === 'string' ? $$(s, world) : s, v, t), num = (v, t, d = 0.4, ease = 'power1.inOut') => tl.to(N, { ...v, duration: d, ease }, t);
    const flip = (s, t) => tl.set($$(s, world), { visibility: 'inherit' }, t);
    /* قطعة تطير من مكان إلى مكان في قوس */
    const fly = (e, a, b, t, d = 0.6, z = 1, up = 150) => { g.set(e, { x: a.x, y: a.y, scale: 0.4 });
      tl.to(e, { opacity: 1, duration: 0.06, ease: 'none' }, t).to(e, { x: b.x, duration: d, ease: 'power1.inOut' }, t).to(e, { y: Math.min(a.y, b.y) - up, duration: d * 0.45, ease: 'power2.out' }, t).to(e, { y: b.y, duration: d * 0.55, ease: 'power2.in' }, t + d * 0.45)
        .to(e, { scale: z, duration: d * 0.4, ease: 'power2.out' }, t).to(e, { opacity: 0, scale: z * 0.7, duration: 0.1, ease: 'none' }, t + d); return t + d; };
    /* الإصبع */
    let at = null; const press = (s, t, d = 0.3) => { const p = M(s);
      if (!at) { tl.set(f, { x: p.x + 60, y: p.y + 90 }, t); tl.to(f, { opacity: 1, duration: 0.1 }, t); at = 1; }
      tl.to(f, { x: p.x, y: p.y, duration: d, ease: 'power2.inOut' }, t).to(f, { scale: 0.72, duration: 0.07 }, t + d).to(f, { scale: 1, duration: 0.09 }, t + d + 0.07); taps.push({ s, t: t + d + 0.07, x: p.x, y: p.y }); return t + d + 0.08; };
    const lift = (t) => { tl.to(f, { opacity: 0, duration: 0.08 }, t); at = null; };
    const drive = (x, t, d, dir) => { if (dir) num({ dir }, t, 0.16, 'none'); num({ tx: x }, t + (dir ? 0.08 : 0), d, 'power2.inOut'); };
    const bump = (s, t) => tl.fromTo($$(s, world), { scale: 1 }, { scale: 1.22, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.out', immediateRender: false }, t);
    const tile = (i) => mk('tile', SYS.pic(P[i][1])); const cab = (x) => ({ x: x + 165, y: 590 });
    const taps = (build.taps = []);
    let t;

    /* 0 ─ العنوان */
    shot(0, 0, { x: -90, y: -110, w: 1470, h: 890 }, { x: -20, y: -60, w: 1360, h: 860 }); shot(0.1, 0.8, { x: -40, y: -20, w: 1370, h: 780 }, { x: -20, y: -20, w: 1345, h: 780 }); num({ tx: 1050 }, 0.04, 0.74, 'power2.out');
    /* 1 ─ السلعة تدخل المخزن الرئيسي */
    t = AT[1]; shot(t - 0.25, 0.7, { x: 60, y: -20, w: 1290, h: 780 }, PC(640, 50, 700, 780));
    [2, 1, 0].forEach((i, n) => { const a = t + 0.4 + n * 0.42, e = fly(tile(i), wide ? cab(1050) : { x: 1040, y: 560 }, { x: pos['.r0'].x, y: pos['.r0'].y }, a, 0.5, 0.8, 90);
      /* كل صف جديد يدخل فوق السابق ويدفعه */
      to(['.r3', '.r4', '.r5'].concat([2, 1, 0].slice(0, n).map((k) => '.r' + k)).join(), { y: '+=72', duration: 0.24, ease: 'power2.out' }, e - 0.2); g.set($(`.r${i}`, world), { y: -72 * i });
      to(`.r${i}`, { opacity: 1, duration: 0.14 }, e - 0.02); tl.from(N, { ['m' + i]: 0, duration: 0.4, ease: 'power2.out', immediateRender: true }, e); });
    /* 2 ─ هاتف لكل موزّع */
    t = AT[2]; shot(t - 0.2, 0.8, crowd);
    ['a', 'b', 'c'].forEach((k, i) => { const a = t + 0.35 + i * 0.22; to(`.link:not(.lk2) path:nth-child(${i + 1})`, { strokeDashoffset: 0, duration: 0.5 }, a); to(`.d-${k}`, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out' }, a + 0.18); to(`.d-${k} .pl4`, { scale: 1, duration: 0.3, ease: 'back.out(1.8)' }, a + 0.42); });
    if (!wide) shot(t + 1, 0.4, crowd, trio);
    /* 3 ─ الشحن من الحاسوب */
    t = AT[3]; to('.link:not(.lk2)', { opacity: 0, duration: 0.3 }, t - 0.1); shot(t - 0.2, 0.7, pcAll, PC(640, 50, 660, 620)); num({ tx: 1700, dir: 1 }, t - 0.2, 0.5, 'power2.in'); num({ dir: -1 }, t + 1.7, 0.1, 'none');
    to('.sel', { opacity: 1, duration: 0.12 }, t + 0.72); at = null;
    [0, 1, 2].forEach((i) => { const e = press(`.r${i} .th2`, t + [0.4, 0.84, 1.2][i], i ? 0.18 : 0.26); to(`.r${i} .ck`, { opacity: 1, duration: 0.08 }, e); to(`.r${i}`, { '--b': '#e3f2fd', duration: 0.08 }, e); num({ sel: i + 1 }, e, 0.01, 'none'); });
    let e = press('.go', t + 1.56, 0.28); lift(e + 0.1); shot(e + 0.05, 0.4, PC(240, 110, 800, 668), PC(362, 150, 556, 610));
    flip('.sheet', e); to('.scr2>.shade', { opacity: 1, duration: 0.25 }, e); to('.sheet', { yPercent: 0, duration: 0.35, ease: 'power3.out' }, e);
    [0, 1, 2].forEach((i) => num({ ['s' + i]: SHIP[i] }, e + 0.45 + i * 0.16, 0.16));
    /* مخزن الموزّع */
    g.set($('.towh em', world), { opacity: 0 }); e = press('.towh', e + 0.96, 0.25); to('.towh', { '--l': '#303f9f', duration: 0.08 }, e); to('.towh em', { opacity: 1, duration: 0.12 }, e);
    e = press('.sv3', e + 0.2, 0.28); lift(e + 0.08); to('.sheet', { yPercent: 101, duration: 0.25 }, e + 0.12); to('.scr2>.shade,.sel,.ck', { opacity: 0, duration: 0.2 }, e + 0.12); to('.r0,.r1,.r2', { '--b': '#ffffff', duration: 0.1 }, e + 0.12); to('.sk1', { opacity: 1, duration: 0.12 }, e + 0.3);
    /* 4 ─ الكمية تسافر */
    t = AT[4]; to('.sk1', { opacity: 0, duration: 0.15 }, t + 0.25); shot(t - 0.25, 0.65, { x: -570, y: -20, w: 1620, h: 780 }, { x: 200, y: 40, w: 830, h: 720 }); drive(560, t - 0.1, 0.55);
    [0, 1, 2].forEach((i) => { fly(tile(i), M(`.r${i} .th2`), cab(560), t + 0.5 + i * 0.13, 0.4, 0.8, 40); num({ ['m' + i]: MAIN[i] - SHIP[i] }, t + 0.5 + i * 0.13, 0.35); });
    shot(t + 1, 0.6, { x: -600, y: 60, w: 760, h: 700 }, { x: -580, y: 190, w: 580, h: 570 }); drive(-275, t + 1.02, 0.65);
    [0, 1, 2].forEach((i) => { const b = fly(tile(i), cab(-275), M(`[data-c="a${i}"] .im`), t + 1.62 + i * 0.16, 0.4, 0.7, 120); num({ ['k' + i]: SHIP[i] }, b, 0.3); tl.fromTo($(`[data-c="a${i}"]`, world), { scale: 1 }, { scale: 1.05, duration: 0.1, yoyo: true, repeat: 1, immediateRender: false }, b); });
    shot(t + 2.3, 0.7, crowd, trio); drive(-1210, t + 2.35, 0.85);
    [['b', 2.62, -640], ['c', 2.9, -1000]].forEach(([k, a, x]) => [0, 1, 2].forEach((i) => fly(tile(i), cab(x), M(`[data-c="${k}${i}"] .im`), t + a + i * 0.06, 0.34, 0.8, 100)));
    [0, 1, 2].forEach((i) => num({ ['o' + i]: SHIP[i], ['m' + i]: MAIN[i] - 3 * SHIP[i] }, t + 2.95, 0.35));
    /* 5 ─ البيع */
    t = AT[5]; shot(t - 0.2, 0.7, { x: -660, y: 85, w: 480, h: 660 }, KA(-6, -60, 423, 560)); num({ wh: 1 }, t + 0.3, 0.01, 'none');
    const slip = (n, a) => mk('slip' + n, `فاتورة بيع<i></i><i></i><u>${a}</u>`), s1 = slip(' big', 'ماء معدني 1.5 ل<br>× 2 صندوق'), p1 = M('[data-c="a0"] .im');
    g.set(s1, { x: p1.x + 80, y: p1.y + 60, scale: 0.3 }); to(s1, { opacity: 1, duration: 0.1 }, t + 0.55); to(s1, { y: p1.y + (wide ? 150 : 142), x: wide ? p1.x + 235 : p1.x + 110, scale: wide ? 0.92 : 0.72, duration: 0.45, ease: 'back.out(1.3)' }, t + 0.55); num({ k0: SHIP[0] - 2 }, t + 0.8, 0.3);
    shot(t + 1.35, 0.7, pcAll, PC(640, 50, 660, 620)); to(s1, { opacity: 0, y: '-=60', duration: 0.25 }, t + 1.35);
    const hot = $('.r0 .qZ', world); tl.fromTo(hot, { scale: 1 }, { scale: 1.5, duration: 0.16, yoyo: true, repeat: 3, ease: 'power1.inOut', immediateRender: false }, t + 2);
    /* 6 ─ متجرك */
    t = AT[6]; shot(t - 0.25, 0.95, stAll, ST(-10, -10, 431, 560)); drive(-2040, t - 0.25, 0.95);
    to('.mine .lgo', { scale: 1, duration: 0.35, ease: 'back.out(1.7)' }, t + 0.7); to('.mine b i', { opacity: 1, y: 0, duration: 0.2, stagger: 0.12 }, t + 0.9);
    e = press('.mine .lgo', t + 1.3, 0.25); lift(e + 0.06); flip('.home2', e + 0.04); { const h = $('.home2', world), i = $('.mine .lgo', world), hr = h.getBoundingClientRect(), p = M('.mine .lgo'); tl.fromTo(h, { scale: 0.12, borderRadius: 160, opacity: 0, transformOrigin: `${(p.x + wr.left - hr.left) / 0.7995}px ${(p.y + wr.top - hr.top) / 0.7995}px` }, { scale: 1, opacity: 1, borderRadius: 0, duration: 0.32, ease: 'power3.out', immediateRender: false }, e + 0.05); }
    /* الشاشة المغطّاة تُخفى حتى لا تُرسم */
    const gone = (s, t) => tl.set($$(s, world), { visibility: 'hidden' }, t); gone('.lau', e + 0.4);
    /* 7 ─ منتجاتك فيه */
    t = AT[7]; const FT = ['water', 'juice', 'milk', 'coffee', 'oil', 'bisc', 'soda', 'sugar', 'clean'];
    FT.forEach((n, i) => { const a = t + 0.05 + i * 0.07, b = fly(mk('tile', SYS.pic(n)), cab(-2040), M(`.fc:nth-child(${i + 1}) span`), a, 0.42, 0.95, 110); to(`.fc:nth-child(${i + 1}) .pi`, { scale: 1, duration: 0.22, ease: 'back.out(1.6)' }, b - 0.03); to(`.fc:nth-child(${i + 1}) b`, { opacity: 1, duration: 0.15 }, b); });
    flip('.prods', t + 1.42); tl.fromTo($('.prods', world), { xPercent: -100 }, { xPercent: 0, duration: 0.4, ease: 'power3.out', immediateRender: false }, t + 1.42); gone('.home2', t + 1.84);
    /* 8 ─ الطلب */
    t = AT[8]; const low = ST(-10, 380, 431, 490); if (!wide) shot(t - 0.1, 0.4, stAll, ST(-10, 30, 431, 480));
    e = press('.c0 .ad', t + 0.15, 0.32); lift(e + 0.05); if (!wide) shot(e, 0.35, stAll, low); flip('.qsh', e); to('.s2', { opacity: 1, duration: 0.2 }, e); to('.qsh', { yPercent: 0, duration: 0.32, ease: 'power3.out' }, e + 0.02);
    e = press('.bp', e + 0.42, 0.25); num({ q: 1 }, e, 0.01, 'none'); e = press('.bp', e + 0.12, 0.05); num({ q: 2 }, e, 0.01, 'none');
    e = press('.q2 i', e + 0.22, 0.25); lift(e + 0.05); to('.s2', { opacity: 0, duration: 0.2 }, e + 0.05); to('.qsh', { yPercent: 101, duration: 0.25 }, e + 0.05); num({ cart: 1 }, e + 0.2, 0.01, 'none');
    if (!wide) shot(e + 0.05, 0.4, stAll, ST(-10, 0, 431, 480));
    e = press('.prods .cpl', e + 0.4, 0.28); lift(e + 0.05); flip('.cartp', e + 0.1); gone('.prods', e + 0.44); tl.fromTo($('.cartp', world), { xPercent: -100 }, { xPercent: 0, duration: 0.32, ease: 'power3.out', immediateRender: false }, e + 0.1);
    if (!wide) shot(e + 0.5, 0.35, stAll, low);
    e = press('.ob', e + 0.62, 0.28); lift(e + 0.05); if (!wide) shot(e + 0.05, 0.3, stAll, ST(-10, 180, 431, 480)); flip('.dlg2', e + 0.08); to('.s2', { opacity: 1, duration: 0.2 }, e + 0.08); to('.dlg2', { scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(1.5)' }, e + 0.08);
    /* 9 ─ الطلبية تعود إلى الحاسوب */
    t = AT[9]; const sl2 = slip('', '420.00 دج'); sl2.firstChild.textContent = 'طلبية زبون'; const dg = { x: -2224, y: 300 };
    g.set(sl2, { x: dg.x, y: dg.y, scale: 0.4 }); to(sl2, { opacity: 1, duration: 0.1 }, t - 0.05); to(sl2, { x: -2040 + 135, y: 470, scale: 0.8, duration: 0.3, ease: 'power2.inOut' }, t - 0.05);
    shot(t - 0.05, 0.3, { x: -2440, y: -40, w: 760, h: 800 }, { x: -2380, y: 180, w: 640, h: 580 }); num({ dir: 1 }, t + 0.18, 0.14, 'none');
    tl.set($('.inv', world), { visibility: 'hidden' }, t + 0.4); flip('.ord', t + 0.4); to('.t-inv', { '--o': 0, duration: 0.01 }, t + 0.4); to('.t-ord', { '--o': 1, duration: 0.01 }, t + 0.4);
    shot(t + 0.36, 0.95, { x: -330, y: -20, w: 1380, h: 780 }, { x: -260, y: 100, w: 900, h: 660 }); num({ tx: -200 }, t + 0.34, 0.95, 'power2.inOut'); tl.to(sl2, { x: -65, duration: 0.95, ease: 'power2.inOut' }, t + 0.34);
    const r1 = M('.o1'); shot(t + 1.3, 0.5, pcAll, PC(640, 50, 660, 560)); to(sl2, { x: r1.x + (wide ? 0 : 200), y: r1.y, scale: 0.5, duration: 0.4 }, t + 1.35); to(sl2, { opacity: 0, duration: 0.1 }, t + 1.7);
    to('.o1', { opacity: 1, duration: 0.2 }, t + 1.7); num({ ord: 1 }, t + 1.7, 0.01, 'none');
    if (!wide) shot(t + 2, 0.35, pcAll, PC(310, 190, 660, 560)); to('.ocd', { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, t + 2.05); e = press('.okb', t + 2.4, 0.28); lift(e + 0.06); to('.ocd', { opacity: 0, duration: 0.15 }, e + 0.12); to('.sk2', { opacity: 1, duration: 0.15 }, e + 0.16);
    /* 10 ─ الموقع */
    t = AT[10]; shot(t - 0.25, 1.05, lapAll, LP(300, 30, 900, 720)); num({ dir: -1 }, t - 0.3, 0.14, 'none'); num({ tx: -2850 }, t - 0.24, 1.05, 'power2.inOut'); to('.sk2', { opacity: 0, duration: 0.1 }, t + 0.6); to('.d-st', { opacity: 0, duration: 0.15 }, t + 0.55); to('.d-lap', { opacity: 1, duration: 0.2 }, t - 0.1);
    tl.from($$('.g4>div', world), { opacity: 0, y: 40, duration: 0.3, stagger: 0.04, ease: 'power3.out' }, t + 0.45);
    const page = (a, b, x) => { flip(b, x); tl.fromTo($(b, world), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out', immediateRender: false }, x); };
    e = press('.f0', t + 1.15, 0.28); lift(e + 0.05); page('.wf', '.wpn', e + 0.08);
    if (!wide) shot(e + 0.05, 0.3, lapAll, LP(560, 110, 640, 500));
    e = press('.w0 i', e + 0.55, 0.28); lift(e + 0.05); page('.wpn', '.wo', e + 0.08); if (!wide) shot(e + 0.05, 0.3, lapAll, LP(20, 130, 660, 600));
    e = press('.wgo', e + 0.6, 0.28); lift(e + 0.05); page('.wo', '.wok', e + 0.08); if (!wide) shot(e + 0.05, 0.3, lapAll, LP(270, 130, 650, 600));
    const sl3 = slip('', '840.00 دج'); sl3.firstChild.textContent = 'طلبية زبون'; g.set(sl3, { x: -3350, y: 330, scale: 0.4 }); to(sl3, { opacity: 1, duration: 0.1 }, e + 0.75); to(sl3, { x: -2850 + 135, y: 470, scale: 0.8, duration: 0.4 }, e + 0.75); tl.set($$('.o2', world), { opacity: 1 }, e + 1.1); num({ ord: 2 }, e + 1.1, 0.01, 'none');
    /* 11 ─ كل النظام معاً */
    t = AT[11]; const swap = t + 0.24, all11 = { x: -1300, y: -400, w: 2540, h: 1200 };
    tl.to(world, { opacity: 0, duration: 0.14, ease: 'none' }, swap - 0.14).to(world, { opacity: 1, duration: 0.2, ease: 'none' }, swap + 0.02);
    [['.d-lap', 2830, 1], ['.d-a', 380, 0.8], ['.d-b', -230, 0.8], ['.d-c', -70, 0.8], ['.d-st', 3300, 0.8]].forEach(([s, x, z]) => tl.set($(s, world), { x, scale: z }, swap));
    tl.set($$('.d-a,.d-b,.d-c,.d-st', world), { zIndex: 2, opacity: 1 }, swap).set($$('.dlg2,.s2,.cartp,.prods,.wok', world), { visibility: 'hidden' }, swap).set($('.home2', world), { visibility: 'inherit' }, swap).set($('.wf', world), { zIndex: 1 }, swap).set($$('.pl4', world), { opacity: 0 }, swap).set(sl3, { opacity: 0 }, swap);
    shot(swap, 0, all11); tl.set(N, { tx: -1900, dir: 1 }, swap); num({ tx: -420 }, swap + 0.05, 1.2, 'power2.out');
    to('.lk2 path', { strokeDashoffset: 0, duration: 0.6, stagger: 0.1 }, swap + 0.15);
    tl.set({}, {}, END);
    /* نهيّئ كل الحركات مرة واحدة عند الفتح، فلا تتوقّف الصفحة لحظة أثناء التمرير */
    tl.progress(1, true).progress(0, true);
    shots.sort((a, b) => a.t - b.t);
    /* أثناء حركة الكاميرا تُرسم الشاشات بحجم واحد ثابت (r)، وكرت الشاشة يكبّرها ويصغّرها. فلا يُعاد رسمها في كل لحظة */
    shots.forEach((q, i) => { const a = 1 / shots[Math.max(0, i - 1)].c.s, b = 1 / q.c.s; q.r = Math.min(Math.min(a, b) * 1.3, Math.max(a, b)); });
    devs = [['.d-pc', 0, 1000, 0], ['.d-a', -540, 241], ['.d-b', -880, 241], ['.d-c', -1220, 241], ['.d-st', -2400, 351], ['.d-lap', -3962, 1124]].map(([s, x, w]) => ({ e: $(s, world), x, w, on: true, end: { '.d-lap': 2830, '.d-a': 380, '.d-b': -230, '.d-c': -70, '.d-st': 3300 }[s] || 0 }));
    draw(true);
  };

  const city = () => { let s = '', x = 0, k = 7; const r = () => (k = (k * 16807) % 2147483647) / 2147483647; while (x < 10400) { const w = 70 + r() * 130, h = 60 + r() * 230; s += `M${x | 0} 362V${(362 - h) | 0}h${w | 0}V362z`; if (r() > 0.72) s += `M${(x + w / 2 - 14) | 0} ${(362 - h) | 0}v-34h28v34z`; x += w + r() * 60; } return `<svg width="10400" height="362" fill="currentColor"><path d="${s}"/></svg>`; };

  const txt = (e, v) => { if (e && e._v !== v) e.textContent = e._v = v; };
  const write = (n) => {
    const wh = n.wh > 0.5; if (last.wh !== wh) { last.wh = wh; dom.chips.forEach((c, i) => c.toggleAttribute('data-on', i === +wh)); }
    P.forEach((p, i) => { const q = Math.round(wh ? (i < 3 ? n['k' + i] : KAR[i]) : i < 3 ? n['m' + i] : MAIN[i]); txt(dom.pc[i], q); txt(dom.pp[i], q * p[2] + ' قطعة'); });
    dom.ph.forEach((L, k) => L.forEach((c, i) => { const q = Math.round(i < 3 ? n[(k ? 'o' : 'k') + i] : k ? OTH[i] + k : KAR[i]); txt(c.u, q * P[i][2] + ' قطعة'); txt(c.b, q); if (c.o !== !q) c.c.classList.toggle('out', (c.o = !q)); }));
    txt(dom.cnt, Math.round(n.sel)); [0, 1, 2].forEach((i) => { const q = Math.round(n['s' + i]); txt(dom.sb[i], q || ''); txt(dom.su[i], q ? q * P[i][2] : ''); });
    const q = Math.round(n.q); txt(dom.bpv, q); txt(dom.ql, q ? `${q} × 6 = ${q * 6} قطعة · ${q * 210}.00 دج` : 'التعبئة 6 · 210.00 دج / صندوق'); txt(dom.tv, `${q * 210}.00 دج`);
    if (last.cart !== n.cart > 0.5) dom.cb1.style.display = (last.cart = n.cart > 0.5) ? 'block' : 'none'; txt(dom.oc, `(${Math.round(n.ord)})`);
    if (last.tx !== n.tx || last.dir !== n.dir) { const v = n.tx - (last.tx ?? n.tx); last.tx = n.tx; last.dir = n.dir; dom.trk.style.transform = `translate3d(${n.tx.toFixed(1)}px,0,0)`; const d = Math.abs(n.dir) < 0.08 ? 0.08 : n.dir; dom.tb.style.transform = `scaleX(${d.toFixed(3)})`; const a = ((n.tx * (n.dir < 0 ? -1 : 1)) / 22) * 57.3; dom.wh.forEach((w) => w.setAttribute('transform', `rotate(${(a % 360).toFixed(1)})`)); }
  };

  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const camAt = (t) => { let c = shots[0].c; for (const s of shots) { if (t < s.t) break; const k = s.d ? Math.min(1, (t - s.t) / s.d) : 1; c = k >= 1 ? s.c : { ...mix(c, s.c, ease(k)), r: s.r }; } return c; };
  const mix = (a, b, k) => ({ s: a.s + (b.s - a.s) * k, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

  let stepNow = -1;
  const render = (p, force, poster, t = poster ? END - 0.01 : toT(p)) => {
    tl.time(t); write(N);
    const c = camAt(t), s = 1 / c.s, r = c.r || s, tr = `scale(${r.toFixed(5)})`; if (last.tr !== tr) world.style.transform = last.tr = tr;
    eye.style.transform = `translate(${(-c.x * s).toFixed(2)}px,${(-c.y * s).toFixed(2)}px) scale(${(s / r).toFixed(5)})`;
    /* الأجهزة خارج النظر لا تُرسم */
    devs.forEach((d) => { const x = t >= N.swap ? d.x + d.end : d.x, on = x + d.w > c.x - 60 && x < c.x + W * c.s + 60; if (on !== d.on || force) { d.on = on; d.e.style.contentVisibility = on ? '' : 'hidden'; } });
    /* الكلام يتبع الصوت */
    let i = 0; while (i < 11 && p >= T0[i + 1] - 0.15) i++;
    if (i !== stepNow) { stepNow = i; lis.forEach((l, k) => { l.classList.toggle('on', k === i); l.classList.toggle('past', k < i); }); }
    ACT.forEach(([a, b], k) => { const v = Math.max(0, Math.min(1, (p - T0[a]) / (T0[b] - T0[a]))), on = i >= a && (i < b || (k === 2 && i >= 10)) && !poster; if (acts[k]._p !== v) { acts[k]._p = v; $('i', acts[k]).style.setProperty('--p', v.toFixed(3)); } if (acts[k]._on !== on) { acts[k]._on = on; acts[k].toggleAttribute('data-on', on); on ? acts[k].setAttribute('aria-current', 'step') : acts[k].removeAttribute('aria-current'); } });
  };

  /* ───────── المشغّل ───────── */
  const T0 = VOICE.at, T1 = VOICE.end, ACT = [[1, 6], [6, 10], [10, 12]];
  /* من ثانية الصوت إلى مكان الحركة: منحنى ناعم يمرّ بكل نقاط KEY ولا يرجع أبداً إلى الوراء */
  const K = KEY.flatMap((l, i) => l.map(([s, o]) => [s, AT[i] + o])), D = K.slice(1).map((k, i) => (k[1] - K[i][1]) / (k[0] - K[i][0]));
  const V = K.map((_, i) => (i && i < D.length ? (2 * D[i - 1] * D[i]) / (D[i - 1] + D[i]) : D[i ? i - 1 : 0]));
  const toT = (p) => { if (calm) { let i = 0; while (i < 11 && p >= T0[i + 1]) i++; return HOLD[i]; }
    let i = 0; while (i < D.length - 1 && p >= K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], x = Math.max(0, Math.min(1, (p - K[i][0]) / h)), y = 1 - x;
    return K[i][1] * (1 + 2 * x) * y * y + h * V[i] * x * y * y + K[i + 1][1] * x * x * (3 - 2 * x) - h * V[i + 1] * x * x * y; };
  const toP = (t) => { let a = 0, b = T0[12]; for (let n = 0; n < 50; n++) { const m = (a + b) / 2; toT(m) < t ? (a = m) : (b = m); } return b; };
  const html = document.documentElement, IN = html.classList.contains('in'), play = $('#play'), big = $('#bigp'), snd = $('#snd'), end = $('#end'), cta = $$('#end .btn');
  let p = 0, on = false, begun = false, down = false, raf = 0, lt = 0, fall = null, au = null, said = null;
  /* قبل التشغيل: صورة النظام كله */
  const draw = (force) => render(begun ? p : 0, force, !begun);
  const mode = () => { html.classList.toggle('playing', on); html.classList.toggle('begun', begun); html.classList.toggle('tail', down); const l = on ? 'إيقاف مؤقت' : begun ? 'إكمال الشرح' : 'تشغيل الشرح'; [play, big].forEach((b) => b.setAttribute('aria-label', l)); };
  const glide = (y, d) => { fall && fall.kill(); const m = { y: scrollY }; if (calm) return scrollTo(0, y); fall = gsap.to(m, { y, duration: d, ease: 'power2.inOut', onUpdate: () => scrollTo(0, m.y), onComplete: () => (fall = null) }); };
  const loop = (now) => {
    raf = 0; if (!on) return; const dt = Math.min(0.1, (now - lt) / 1000 || 0); lt = now;
    /* الصوت هو الساعة: نمشي معه، ونصحّح الفرق الصغير بنعومة. وإن تأخّر تحميله ننتظره */
    const wait = au && !au.ended && (au.seeking || au.readyState < 3); html.classList.toggle('wait', !!wait);
    if (au && !au.ended) { if (!wait && !au.paused) { const d = au.currentTime - p - dt; p += dt + (Math.abs(d) > 0.3 ? d : d * 0.08); } } else p += dt;
    /* الزر الذي يذكره الصوت الآن يُحاط بإطار */
    const say = p < T0[12] ? null : p > 124.6 && p < 127.3 ? 0 : p >= 127.3 && p < 131.4 ? 1 : p >= 131.6 && p < 134.1 ? 2 : null; if (say !== said) { said = say; cta.forEach((b, i) => b.classList.toggle('now', i === say)); }
    if (!down && p >= T0[12]) { down = true; mode(); if (!IN) glide(end.offsetTop - $('#nav').offsetHeight, 1.8); }
    if (!down) render(p);
    if (p >= T1 || (au && au.ended)) { begun = down = false; p = 0; said = null; cta.forEach((b) => b.classList.remove('now')); pause(); if (au) au.currentTime = 0; draw(true); return; }
    raf = requestAnimationFrame(loop);
  };
  /* الصوت يُحمَّل عند أول ضغطة فقط. وإن تعذّر، يكمل العرض صامتاً بالتوقيت نفسه */
  let ours = false; const hush = () => { if (au && !au.paused) { ours = true; au.pause(); } };
  const load = () => { if (au || au === false) return; au = new Audio(VOICE.src); au.muted = mute; au.onerror = () => { au = false; snd.disabled = true; snd.setAttribute('aria-label', 'تعذّر تحميل الصوت'); }; /* أوقفه الجهاز نفسه، كمكالمة هاتف */ au.onpause = () => { if (ours) ours = false; else if (on && !au.ended) pause(); }; };
  const go = () => { on = true; lt = performance.now(); if (au) { if (Math.abs(au.currentTime - p) > 0.3) au.currentTime = p; au.play().catch((e) => { if (e.name === 'NotAllowedError' && on) pause(); }); } mode(); if (!raf) raf = requestAnimationFrame(loop); };
  const pause = () => { on = false; html.classList.remove('wait'); hush(); mode(); };
  /* انتقال ناعم بين مشهدين بعيدين */
  const swap = (fn) => { if (calm) return fn(); gsap.killTweensOf(eye, 'opacity'); gsap.to(eye, { opacity: 0, duration: 0.2, onComplete: () => { fn(); gsap.to(eye, { opacity: 1, duration: 0.35 }); } }); };
  const start = () => { if (!tl) return; /* المشهد لم يجهز بعد */ load(); if (begun) return go(); begun = true; down = false; p = 0; if (scrollY > 4) glide(0, 0.7); on = true; mode(); swap(() => { draw(true); if (on) go(); }); };
  const toggle = () => (on ? pause() : start());
  const seek = (to) => { load(); on = false; hush(); begun = true; down = false; if (scrollY > 4) glide(0, 0.7); swap(() => { p = to; draw(true); go(); }); };
  play.onclick = big.onclick = toggle; view.addEventListener('click', (e) => { if (begun && !e.target.closest('button,a')) toggle(); });
  $('#again').onclick = () => { pause(); begun = false; start(); };
  /* زر الصوت، ويتذكّر اختيار الزائر */
  let mute = false; try { mute = localStorage.getItem('sys-mute') === '1'; } catch {}
  const voice = () => { snd.setAttribute('aria-pressed', !mute); snd.setAttribute('aria-label', mute ? 'تشغيل الصوت' : 'كتم الصوت'); if (au) au.muted = mute; };
  voice(); snd.onclick = () => { mute = !mute; try { localStorage.setItem('sys-mute', mute ? 1 : 0); } catch {} voice(); };
  /* شريط التقدّم: الضغط في أي مكان ينقل إليه */
  acts.forEach((b, k) => b.addEventListener('click', (e) => { const r = b.getBoundingClientRect(), q = e.detail ? Math.max(0, Math.min(0.96, (r.right - e.clientX) / r.width)) : 0, [a, z] = ACT[k]; seek(T0[a] - 0.1 + q * (T0[z] - T0[a])); }));
  addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.target.closest('button,a,input')) { e.preventDefault(); toggle(); } });
  ['wheel', 'touchstart'].forEach((n) => addEventListener(n, () => { if (fall) { fall.kill(); fall = null; } }, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden && on) pause(); });
  let seen = true; const bar = () => html.classList.toggle('away', !seen);
  new IntersectionObserver((e) => { seen = e[0].intersectionRatio > 0.35; bar(); if (!seen && on && !down) pause(); }, { threshold: [0, 0.35, 0.7] }).observe(view);

  document.body.insertAdjacentHTML('afterbegin', SYS.ART);
  const init = () => { build(); mode(); html.classList.add('ready'); /* داخل إطار في صفحة أخرى (about.js): الصفحة تشغّله عند ضغط الزائر. وإن منع المتصفح الصوت يظهر زر التشغيل الكبير */ if (IN) { window.startFilm = () => { window.frameElement?.parentNode.classList.add('run'); start(); setTimeout(() => { if (!on && begun && p < 1) { begun = false; draw(true); mode(); } }, 900); }; if (window.frameElement?.dataset.go) startFilm(); } let w = innerWidth, h = view.clientHeight, z; addEventListener('resize', () => { clearTimeout(z); z = setTimeout(() => { if (innerWidth === w && Math.abs(view.clientHeight - h) < 2) return; w = innerWidth; h = view.clientHeight; build(); }, 160); }); };
  (document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve()).then(init);
  /* للفحص فقط: system.html?check */
  if (/[?&]check/.test(location.search)) window.SYSDBG = { AT, HOLD, LEN, T0, T1, K, toP, toT, at: () => p, au: () => au, seek: (t) => { pause(); begun = true; p = toP(t); draw(true); mode(); }, to: (t) => { on = false; begun = true; mode(); render(toP(t), true, false, t); }, taps: () => build.taps, build };


  /* شاحنة النهاية */
  const rt = $('#rtruck'); rt.innerHTML = SYS.TRUCK; const rw = $$('.wh', rt);
  if (!calm) new IntersectionObserver((e, ob) => { if (!e[0].isIntersecting) return; ob.disconnect(); const m = { x: -rt.offsetWidth * 1.2 }; gsap.to(m, { x: innerWidth * 0.5 - rt.offsetWidth / 2, duration: 2.4, ease: 'power3.out', onUpdate: () => { rt.style.transform = `translate3d(${m.x}px,0,0)`; rw.forEach((w) => w.setAttribute('transform', `rotate(${((m.x / (rt.offsetWidth * 0.082)) * 57.3) % 360})`)); } }); }, { threshold: 0.4 }).observe($('.end .road'));
  else rt.style.transform = `translateX(${innerWidth / 2 - rt.offsetWidth / 2}px)`;
})();
