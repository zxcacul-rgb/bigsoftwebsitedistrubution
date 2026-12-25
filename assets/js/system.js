/* ─────────────────────────────────────────────
   صفحة «كيف يعمل النظام»: التمرير يحرّك خطاً زمنياً واحداً.
   • STEP: بداية كل خطوة ومدّتها (وحدة زمن = PX من ارتفاع الشاشة).
   • shot(): أين تنظر الكاميرا. للشاشات العريضة لقطة، وللهاتف لقطة أقرب.
   • N: كل الأعداد (الكميات، مكان الشاحنة…)، تُكتب على الشاشات في paint().
   • press(): الإصبع يضغط دائماً وسط العنصر، ومكانه مقاس من الشاشة نفسها.
   ───────────────────────────────────────────── */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const { P } = SYS, view = $('#view'), world = $('#world'), eye = $('#eye'), story = $('#story'), lis = $$('#steps li'), acts = $$('#acts a');
  const LEN = [1, 2.4, 1.7, 3.9, 3.6, 2.8, 2.2, 2.2, 4.4, 3.4, 4.2, 1.8], AT = []; LEN.reduce((a, l, i) => ((AT[i] = a), a + l), 0);
  const END = AT[11] + LEN[11], HOLD = LEN.map((l, i) => AT[i] + (i ? l - 0.16 : 0));
  gsap.config({ force3D: false }); /* لا طبقة رسم لكل عنصر صغير: أخف على الهاتف */
  const PX = 0.5;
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
    /* منطقة العرض: يسار النص في الحاسوب، وفوقه في الهاتف */
    box = wide ? { x: 24, y: 92, w: W * (W <= 1080 ? 0.56 : 0.6) - 40, h: H - 128 } : { x: 6, y: 74, w: W - 12, h: H - $('.say').offsetHeight - 92 };
    story.style.height = END * PX * H + H + 'px'; total = END * PX * H;

    N = { swap: AT[11] + 0.24, m0: MAIN[0], m1: MAIN[1], m2: MAIN[2], k0: 0, k1: 0, k2: 0, o0: 0, o1: 0, o2: 0, sel: 0, s0: 0, s1: 0, s2: 0, wh: 0, tx: 1050, dir: -1, q: 0, cart: 0, ord: 0 };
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
    const pcAll = { x: -30, y: -20, w: 1060, h: 780 }, crowd = { x: -1240, y: -190, w: 2290, h: 960 }, trio = { x: -1250, y: 60, w: 980, h: 760 }, kaAll = { x: -580, y: 95, w: 330, h: 640 }, stAll = { x: -2440, y: -40, w: 430, h: 790 }, lapAll = { x: -3985, y: 20, w: 1400, h: 740 };

    /* الحالة الأولى */
    const g = gsap, S = (s, v) => g.set($$(s, world), v);
    const fx = $('.fx', world), mk = (c, h) => { const e = document.createElement('div'); e.className = c; e.innerHTML = h || ''; fx.append(e); return e; };
    const f = $('.fgr', world); g.set(f, { x: 0, y: 0, scale: 1 });
    const pos = {}; ['.r0', '.r1', '.r2'].forEach((r) => (pos[r] = mid(r + ' .th2')));
    const need = ['.r0 .th2', '.r1 .th2', '.r2 .th2', '.go', '.sv3', '.mine .lgo', '.c0 .ad', '.bp', '.q2 i', '.prods .cpl', '.ob', '.o1', '.okb', '.f0', '.w0 i', '.wgo', '.sb0'].concat(['a', 'b', 'c'].flatMap((k) => [0, 1, 2].map((i) => `[data-c="${k}${i}"] .im`)), [...Array(9)].map((_, i) => `.fc:nth-child(${i + 1}) span`)); need.forEach(M);

    S('.r0,.r1,.r2', { opacity: 0, '--b': '#ffffff' }); S('.r3,.r4,.r5', { y: -216 }); S('.sheet', { yPercent: 100 }); S('.link path', { strokeDasharray: 2400, strokeDashoffset: 2400 });
    S('.d-a,.d-b,.d-c', { y: 120, autoAlpha: 0 }); S('.pl4', { scale: 0 }); S('.qsh', { yPercent: 100 }); S('.dlg2', { scale: 0.8, opacity: 0 });
    S('.mine .lgo', { scale: 0 }); S('.mine b i', { opacity: 0, y: 14 }); S('.fc .pi', { scale: 0, transformOrigin: '50% 60%' }); S('.fc b', { opacity: 0 });
    S('.ocd', { y: 40 }); g.set(dom.trk, { x: N.tx });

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
    shot(0, 0, { x: -90, y: -110, w: 1470, h: 890 }, { x: -20, y: -60, w: 1360, h: 860 });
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
    let e = press('.go', t + 1.56, 0.28); lift(e + 0.1); shot(e + 0.05, 0.4, PC(240, 40, 800, 740), PC(362, 150, 556, 610));
    flip('.sheet', e); to('.scr2>.shade', { opacity: 1, duration: 0.25 }, e); to('.sheet', { yPercent: 0, duration: 0.35, ease: 'power3.out' }, e);
    [0, 1, 2].forEach((i) => num({ ['s' + i]: SHIP[i] }, e + 0.45 + i * 0.16, 0.16));
    e = press('.sv3', e + 0.95, 0.28); lift(e + 0.08); to('.sheet', { yPercent: 101, duration: 0.25 }, e + 0.12); to('.scr2>.shade,.sel,.ck', { opacity: 0, duration: 0.2 }, e + 0.12); to('.r0,.r1,.r2', { '--b': '#ffffff', duration: 0.1 }, e + 0.12); to('.sk1', { opacity: 1, duration: 0.12 }, e + 0.3);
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
    t = AT[10]; shot(t - 0.25, 1.05, lapAll, LP(300, 30, 900, 720)); num({ dir: -1 }, t - 0.3, 0.14, 'none'); num({ tx: -2850 }, t - 0.24, 1.05, 'power2.inOut'); to('.sk2', { opacity: 0, duration: 0.1 }, t + 0.6); to('.d-st', { opacity: 0, duration: 0.15 }, t + 0.55);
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
    render(cur = target(), true);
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

  let cur = 0, stepNow = -1;
  const render = (t, force) => {
    tl.time(t); write(N);
    const c = camAt(t), s = 1 / c.s, r = c.r || s, tr = `scale(${r.toFixed(5)})`; if (last.tr !== tr) world.style.transform = last.tr = tr;
    eye.style.transform = `translate(${(-c.x * s).toFixed(2)}px,${(-c.y * s).toFixed(2)}px) scale(${(s / r).toFixed(5)})`;
    /* الأجهزة خارج النظر لا تُرسم */
    devs.forEach((d) => { const x = t >= N.swap ? d.x + d.end : d.x, on = x + d.w > c.x - 60 && x < c.x + W * c.s + 60; if (on !== d.on || force) { d.on = on; d.e.style.contentVisibility = on ? '' : 'hidden'; } });
    let i = 0; while (i < 11 && t >= AT[i + 1] - 0.12) i++;
    if (i !== stepNow) { stepNow = i; lis.forEach((l, k) => { l.classList.toggle('on', k === i); l.classList.toggle('past', k < i); }); }
    [[1, 6], [6, 10], [10, 11]].forEach(([a, b], k) => { const p = Math.max(0, Math.min(1, (t - AT[a]) / (AT[b] - AT[a]))), on = i >= a && (i < b || (k === 2 && i >= 10)); if (acts[k]._p !== p) { acts[k]._p = p; $('i', acts[k]).style.setProperty('--p', p.toFixed(3)); } if (acts[k]._on !== on) { acts[k]._on = on; acts[k].toggleAttribute('data-on', on); on ? acts[k].setAttribute('aria-current', 'step') : acts[k].removeAttribute('aria-current'); } });
  };

  const target = () => { const y = Math.max(0, Math.min(total, scrollY - story.offsetTop)) / (PX * H); if (!calm) return y; let i = 0; while (i < 11 && y >= AT[i + 1]) i++; return HOLD[i]; };
  let raf = 0, lt = 0;
  const loop = (now) => { const dt = Math.min(50, now - lt || 16); lt = now; const g = target(), d = g - cur; if (Math.abs(d) < 0.002 || calm) { cur = g; render(cur); raf = 0; return; } cur += d * (1 - Math.exp(-dt / 95)); render(cur); raf = requestAnimationFrame(loop); };
  const kick = () => { if (!raf) { lt = performance.now(); raf = requestAnimationFrame(loop); } };

  /* القفز إلى جزء من الأجزاء الثلاثة */
  const jump = (i) => { const go = () => { scrollTo(0, story.offsetTop + (AT[i] + 0.75) * PX * H); cur = target(); render(cur); }; if (calm) return go(); gsap.to(world, { opacity: 0, duration: 0.18, onComplete: () => { go(); gsap.to(world, { opacity: 1, duration: 0.3 }); } }); };
  acts.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); jump(+a.hash.slice(1)); }));

  document.body.insertAdjacentHTML('afterbegin', SYS.ART);
  const start = () => { build(); addEventListener('scroll', kick, { passive: true }); let w = innerWidth, h = view.clientHeight, z; addEventListener('resize', () => { clearTimeout(z); z = setTimeout(() => { if (innerWidth === w && Math.abs(view.clientHeight - h) < 2) return; const at = cur; w = innerWidth; h = view.clientHeight; build(); scrollTo(0, story.offsetTop + at * PX * H); }, 160); }); };
  (document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve()).then(start);
  /* للفحص فقط: system.html?check */
  if (/[?&]check/.test(location.search)) window.SYSDBG = { AT, HOLD, LEN, PX, to: (t) => { scrollTo(0, story.offsetTop + t * PX * H); cur = calm ? HOLD[0] : t; render(cur); }, taps: () => build.taps, build };

  /* الشريط العلوي فوق الأخضر: خلفية كاملة بلا تدرّج */
  new IntersectionObserver((e) => $('#nav').classList.toggle('solid', e[0].isIntersecting), { rootMargin: '0px 0px -88% 0px' }).observe($('#end'));
  /* شاحنة النهاية */
  const rt = $('#rtruck'); rt.innerHTML = SYS.TRUCK; const rw = $$('.wh', rt);
  if (!calm) new IntersectionObserver((e, ob) => { if (!e[0].isIntersecting) return; ob.disconnect(); const m = { x: -rt.offsetWidth * 1.2 }; gsap.to(m, { x: innerWidth * 0.5 - rt.offsetWidth / 2, duration: 2.4, ease: 'power3.out', onUpdate: () => { rt.style.transform = `translate3d(${m.x}px,0,0)`; rw.forEach((w) => w.setAttribute('transform', `rotate(${((m.x / (rt.offsetWidth * 0.082)) * 57.3) % 360})`)); } }); }, { threshold: 0.4 }).observe($('.end .road'));
  else rt.style.transform = `translateX(${innerWidth / 2 - rt.offsetWidth / 2}px)`;
})();
