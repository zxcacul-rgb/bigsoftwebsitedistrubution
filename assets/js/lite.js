/* نسخة الهاتف: نفس الخريطة والشاحنات والأجهزة، لكنها مرسومة مسبقاً (src/phone-art.mjs)
   والمتصفح يحرّكها كصور، فلا يحسب الهاتف أي رسم ثلاثي الأبعاد. الحاسوب لا يستعمل هذا الملف. */
window.Lite = (() => {
  if (!(innerWidth <= 820 || matchMedia('(pointer:coarse)').matches)) return null;
  document.documentElement.classList.add('lite');
  const D = window.LITEMAP, DIR = 'assets/img/lite/', clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const EXPO = 'cubic-bezier(.16,1,.3,1)', QUART = 'cubic-bezier(.165,.84,.44,1)', INOUT = 'cubic-bezier(.645,.045,.355,1)';
  const node = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  const pic = (n) => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.draggable = false; i.src = DIR + n + '.webp'; return i; };
  const ready = (list) => Promise.all(list.map((i) => i.decode().catch(() => {})));
  const x3 = (x, y = 0) => `translate3d(${x}px,${y}px,0)`;

  /* ───── الأجهزة ───── */
  const stage = (mon, pa, pb) => {
    const m = pic('monitor'), all = [m]; mon.replaceChildren(m);
    for (const [box, c] of [[pa, 'org'], [pb, 'blue']]) { const f = pic(c + '-front'), b = pic(c + '-back'), p = node('div', 'lp ' + c); p.append(b, node('i'), node('i'), node('i'), f); box.replaceChildren(p); all.push(f, b); }
    let live = [];
    return {
      ready: ready(all),
      /* الحاسوب يصعد، والهاتفان يدخلان بظهريهما من الجانبين ثم يدوران */
      play: (done) => {
        live.forEach((a) => a.cancel()); const W = innerWidth * 0.75, o = (duration, delay, easing) => ({ duration, delay, easing, fill: 'backwards' });
        live = [mon.animate([{ transform: 'translate3d(0,38%,0) scale(.88)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }], o(1250, 0, EXPO))];
        [[pa, 1, -205, -17, 200], [pb, -1, 205, 19, 330]].forEach(([e, s, a, b, d]) => {
          live.push(e.animate([{ transform: `translate3d(${s * W}px,18%,0) rotate(${s * 10}deg)` }, { transform: 'none' }], o(1300, d, QUART)),
            e.firstChild.animate([{ transform: `rotateY(${a}deg) rotateX(7deg)` }, { transform: `rotateY(${b}deg) rotateX(3deg)` }], o(1500, d + 60, INOUT)));
        });
        const last = live.at(-1); last.onfinish = () => done();
      },
    };
  };

  /* ───── الخريطة: صور ثابتة، وفوقها لوحة صغيرة للدبابيس والشاحنات فقط ───── */
  const map = (box) => {
    const land = [0, 1, 2, 3].map((n) => pic('land' + n)), shade = pic('shade'), roads = pic('roads'), pinI = pic('pins'), trI = pic('trucks');
    const cv = node('canvas'), g = cv.getContext('2d'); box.replaceChildren(shade, ...land, roads, cv);
    const pins = D.pins.map(([x, y, k, on]) => ({ x, y, k, on: !!on, pop: 9 })), order = [...pins].sort((a, b) => a.x - b.x); order.forEach((p, i) => (p.i = i));
    const trucks = D.loops.flatMap((L, li) => [0, 1].map((k) => {
      const a = k * Math.floor(L.stops.length / 2), n = (a + 1) % L.stops.length, s = L.stops[a][0], gap = (L.stops[n][0] - s + L.len) % L.len;
      return { L, look: (li + k) % 3, s: s + gap * 0.35, v: 0, next: n, wait: 0, x: 0, y: 0, k: 1, h: 0, i: li * 2 + k };
    })); trucks.forEach((t, i) => (t.mate = trucks[i ^ 1]));
    const place = (t) => {
      const P = t.L.p, N = P.length, f = ((((t.s / t.L.len) % 1) + 1) % 1) * N, i = Math.floor(f) % N, a = P[i], b = P[(i + 1) % N], u = f - Math.floor(f);
      t.x = a[0] + (b[0] - a[0]) * u; t.y = a[1] + (b[1] - a[1]) * u; t.k = a[2]; t.h = a[3] + Math.atan2(Math.sin(b[3] - a[3]), Math.cos(b[3] - a[3])) * u; t.max = a[4];
    };
    /* نفس السير: تسارع، كبح قبل الزبون والمنعطف، ومسافة أمان */
    const drive = (t, dt) => {
      const { L } = t;
      if (t.wait > 0) { t.wait -= dt; t.v = 0; if (t.wait <= 0) t.next = (t.next + 1) % L.stops.length; return; }
      const gap = (((L.stops[t.next][0] - t.s) % L.len) + L.len) % L.len, ahead = ((((t.mate.s - t.s) % L.len) + L.len) % L.len) - 1.15;
      const vm = Math.min(t.max, Math.sqrt(1.5 * Math.max(0, gap - 0.004)) + 0.02, Math.sqrt(1.2 * Math.max(0, ahead)));
      t.v = Math.max(ahead > 0 ? 0.015 : 0, t.v + clamp((vm - t.v) * 6, -1.5, 0.5) * dt); const step = Math.min(t.v * dt, gap); t.s += step;
      if (gap - step < 0.008) {
        t.wait = 1.5; const p = pins[L.stops[t.next][1]]; p.on = true; p.pop = 0;
        const o = pins[L.stops[(t.next + Math.ceil(L.stops.length / 4)) % L.stops.length][1]]; if (o !== p && o.on) { o.on = false; o.pop = 0; }
      }
    };
    let W = 0, H = 0, age = 0, want = false, raf = 0, last = 0;
    const draw = () => {
      const U = D.unit * W, dir = D.dir, T = D.truck, Q = D.pin; g.clearRect(0, 0, W, H);
      for (const o of [...pins, ...trucks].sort((a, b) => a.y - b.y)) {
        if (o.L) {
          const e = clamp((age - 1.35 - o.i * 0.07) / 0.45); if (!e) continue;
          const c = T.u * U * o.k, q = (((o.h / (Math.PI * 2)) % 1) + 1) % 1 * dir, n = Math.round(q) % dir;
          g.save(); g.globalAlpha = e; g.translate(o.x * W, o.y * H); g.rotate(-((q - Math.round(q)) / dir) * Math.PI * 1.5);
          g.drawImage(trI, (n % 16) * T.px, (o.look * 3 + (n >> 4)) * T.px, T.px, T.px, -c * T.ax, -c * T.ay, c, c); g.restore();
        } else {
          const e = clamp((age - 0.95 - o.i * 0.022) / 0.4); if (!e) continue;
          const j = o.pop < 1.2 ? 1 + Math.exp(-o.pop * 5) * Math.sin(o.pop * 16) * 0.4 : 1, c = Q.u * U * o.k, w = c * (2 - j), h = c * j, x = o.x * W, y = o.y * H - (1 - e) ** 3 * H * 0.16;
          if (o.on && o.pop < 0.9) { const r = o.pop / 0.9; g.globalAlpha = (1 - r) * 0.7; g.strokeStyle = '#12a424'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, c * (0.1 + r * 0.5), c * (0.08 + r * 0.4), 0, 0, 7); g.stroke(); }
          g.globalAlpha = e; g.drawImage(pinI, o.on ? Q.px : 0, 0, Q.px, Q.px, x - w * Q.ax, y - h * Q.ay, w, h); g.globalAlpha = 1;
        }
      }
    };
    /* 30 رسمة في الثانية تكفي لهذه السرعة، والباقي راحة للهاتف */
    const tick = (n) => {
      raf = requestAnimationFrame(tick); if (n - last < 30) return; const dt = Math.min(0.06, (n - last) / 1000); last = n; age += dt;
      if (age > 1.7) trucks.forEach((t) => { drive(t, dt); place(t); }); pins.forEach((p) => { if (p.pop < 1.2) p.pop += dt; }); draw();
    };
    const sync = () => { const go = want && !document.hidden; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } };
    document.addEventListener('visibilitychange', sync); trucks.forEach(place); let live = [];
    return {
      ready: ready([shade, ...land, roads, pinI, trI]),
      size: () => { const w = box.clientWidth, h = box.clientHeight, r = Math.min(devicePixelRatio || 1, 2); if (w === W && h === H) return; W = w; H = h; cv.width = Math.round(w * r); cv.height = Math.round(h * r); g.setTransform(r, 0, 0, r, 0, 0); draw(); },
      still: () => { age = 9; draw(); }, run: (v) => { want = v; sync(); },
      /* الولايات ترتفع من الشمال إلى الجنوب، ثم الطرق فالدبابيس فالشاحنات */
      play: () => {
        live.forEach((a) => a.cancel()); age = 0; draw(); const o = (duration, delay, easing = QUART) => ({ duration, delay, easing, fill: 'backwards' });
        live = [...land.map((e, i) => e.animate([{ transform: 'translate3d(0,15%,0)', opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'none', opacity: 1 }], o(850, i * 130))),
          shade.animate([{ opacity: 0 }, { opacity: 1 }], o(700, 550, 'ease')), roads.animate([{ opacity: 0 }, { opacity: 1 }], o(550, 750, 'ease'))];
      },
    };
  };

  /* ───── الشاحنة: جسم واحد وعجلتان منفصلتان يدوّرهما المتصفح ───── */
  const truck = (box) => {
    box.innerHTML = UI.truck(); const svg = box.firstChild, wheels = [...svg.querySelectorAll('.wh')].map((w) => {
      const e = node('span', 'ltw'), s = node('i'); s.innerHTML = `<svg viewBox="-34 -34 68 68" fill="currentColor">${w.innerHTML}</svg>`; e.append(s); w.parentNode.remove(); return [e, s]; });
    const wrap = node('div', 'lt'); svg.replaceWith(wrap); wrap.append(svg, ...wheels.map(([e]) => e)); wheels.forEach(([e], i) => (e.style.left = [16.84, 69.39][i] + '%'));
    return { wrap, spin: (px, o) => { const a = (px / ((32 * box.offsetWidth) / 392)) * 57.2958; return wheels.map(([, s]) => s.animate([{ transform: `rotate(${-a}deg)` }, { transform: 'rotate(0deg)' }], o)); } };
  };

  /* رسم خلفية المدينة مرة واحدة كصورة بحجم معقول بدل أشكال عريضة جداً */
  const raster = (svg, w, h) => new Promise((ok) => {
    const r = Math.min(devicePixelRatio || 1, 1.5), i = new Image(), c = node('canvas');
    i.onload = () => { c.width = w * r; c.height = h * r; c.style.cssText = `width:${w}px;height:${h}px;flex:none`; c.getContext('2d').drawImage(i, 0, 0, w * r, h * r); ok(c); }; i.onerror = () => ok(null);
    i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/width="[\d.]+" height="[\d.]+" viewBox="[^"]+"/, `width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"`));
  });

  /* ───── الانتقال بالشاحنة ───── */
  let R = null;
  const prep = (world) => {
    const vw = innerWidth, vh = Math.max(innerHeight, screen.height * 0.8 | 0); if (R && R.vw === vw) return R;
    const $ = (s) => document.querySelector(s), n = 8, h = Math.ceil(vh / n), L = vw + h * 2 + 8, tw = Math.round(Math.min(480, vw * 0.7)), V = Math.max(620, vw * 1.2), time = 2.2;
    const rig = $('#rig'); rig.style.setProperty('--tw', tw + 'px'); world();
    const lays = [['#l1', 0.07, 330], ['#l2', 0.2, 360], ['#l3', 0.62, 420], ['#l4', 1, 12]].map(([s, f, H]) => { const e = $(s), svg = e.innerHTML.match(/<svg[\s\S]*?<\/svg>/)[0]; return { e, d: V * time * f, job: raster(svg, Math.min(1800, Math.ceil(vw + V * time * f + 4)), H).then((c) => c && e.replaceChildren(c)) }; });
    const truckRow = Math.floor((vh * 0.74 - tw * 0.3) / h), wait = Array.from({ length: n }, (_, i) => Math.abs(i - truckRow) * 34 + [0, 50, 16, 66, 30, 58, 8, 45][i]);
    /* الصفوف مرسومة بنصف الحجم ثم مكبّرة: لون واحد لا يحتاج دقة أعلى */
    const fill = (box) => { box.innerHTML = ''; return Array.from({ length: n }, (_, i) => { const e = node('i'); e.style.cssText = `top:${i * h - 1}px;height:${h / 2 + 1}px;width:${L / 2}px;border-radius:${h}px;transform-origin:0 0`; box.append(e); return e; }); };
    const t = truck($('#rig .truck')), bars = [[192, 24, 420], [240, 24, 280], [288, 23, 540]].map(([y, H, w], i) => { const b = node('b', 'ltb'); b.style.cssText = `top:${((y - 118) / 270) * 100}%;height:${(H / 270) * 100}%;width:${(w / 392) * 100}%;right:${100 - (([106, 114, 100][i] - 60) / 392) * 100}%`; t.wrap.prepend(b); return b; });
    return (R = { vw, h, L, tw, V, time, rig, lays, wait, t, bars, sky: fill($('#sky')), rows: fill($('#rows')), gr: $('#gr'), world: $('.world'), box: $('#ride'), ok: Promise.all(lays.map((l) => l.job)) });
  };
  const ride = async (world, swap, done, mid) => {
    const r = prep(world); await Promise.race([r.ok, new Promise((k) => setTimeout(k, 400))]);
    const { vw, h, L, tw, V, time, rig, lays, wait, t, bars, sky, rows, gr, world: wd, box } = r, half = (x) => `translate3d(${x}px,0,0) scale(2)`;
    const live = [], go = (e, k, duration, delay, easing = 'linear') => { const a = e.animate(k.map((transform) => ({ transform })), { duration, delay, easing, fill: 'both' }); live.push(a); return a; };
    wd.style.visibility = rig.style.visibility = ''; box.style.visibility = 'visible';
    sky.forEach((e, i) => go(e, [half(-L - 20), half(-h)], 520, wait[i] * 0.55, INOUT));
    lays.forEach(({ e, d }, i) => { const u = innerHeight * 0.26 + 430; go(e, [x3(0, u), x3(0, 0)], 800, 400 - i * 36, QUART); go(e.firstElementChild, [x3(0), x3(-d)], time * 1000, 0); });
    go(gr, [x3(0, innerHeight * 0.3), x3(0)], 800, 290, QUART);
    const from = -(vw / 2 + tw * 0.6), to = vw / 2 + tw * 1.5; go(rig, [x3(from), x3(to)], 1720, 350, 'cubic-bezier(.36,.26,.72,.68)');
    live.push(...t.spin(to - from + V * 1.7, { duration: 1720, delay: 350, easing: 'cubic-bezier(.36,.26,.72,.68)', fill: 'both' }));
    bars.forEach((b, i) => go(b, ['scaleX(.08)', 'scaleX(1)'], 1100, 420 + i * 50, 'cubic-bezier(.5,0,.8,.6)'));
    setTimeout(mid, 860);
    /* الصفوف الخضراء تغطي الشاشة، نبدّل الواجهة تحتها، ثم تكمل طريقها */
    const cover = rows.map((e, i) => go(e, [half(-L - 20), half(-h)], 760, 930 + wait[i], 'cubic-bezier(.5,0,.85,.7)')); await Promise.all(cover.map((a) => a.finished));
    wd.style.visibility = rig.style.visibility = 'hidden'; swap(); await new Promise((k) => requestAnimationFrame(() => requestAnimationFrame(k)));
    const off = rows.map((e, i) => go(e, [half(-h), half(vw + 30)], 780, wait[i] * 0.8, 'cubic-bezier(.25,.35,.35,1)')); await Promise.all(off.map((a) => a.finished));
    box.style.visibility = 'hidden'; live.forEach((a) => a.cancel()); done();
  };

  /* شاحنة تصل وتقف، وشاحنة تعبر الطريق في آخر الصفحة */
  const arrive = (box, from) => { const t = box._t ||= truck(box), o = { duration: 2300, delay: 220, easing: QUART, fill: 'backwards' }; box.animate([{ transform: x3(from) }, { transform: 'none' }], o); t.spin(-from, o); };
  const loop = (box, road) => { const t = truck(box), tw = box.offsetWidth, W = road.clientWidth + tw * 1.6, o = { duration: 3600 + W * 5, iterations: Infinity }; const l = [box.animate([{ transform: x3(-tw * 1.3) }, { transform: x3(W - tw * 1.3) }], o), ...t.spin(W, o)]; l.forEach((a) => a.pause()); return (v) => l.forEach((a) => (v ? a.play() : a.pause())); };

  /* ───── خطوات العمل: بطاقات تُسحب بالإصبع، لكل خطوة شاشتها ───── */
  const steps = (list, side) => {
    side.remove(); const li = [...list.children], dots = node('div', 'dots'); dots.setAttribute('aria-hidden', 'true');
    li.forEach((e, i) => { const b = node('div', 'stp'), m = pic('step' + (i + 1)); m.loading = 'lazy'; m.width = 600; m.height = 1259; b.append(m); e.prepend(b); e.classList.remove('on'); dots.append(node('i', i ? '' : 'on')); });
    list.after(dots); const io = new IntersectionObserver((es) => es.forEach((e) => dots.children[li.indexOf(e.target)].classList.toggle('on', e.isIntersecting)), { root: list, threshold: 0.75 }); li.forEach((e) => io.observe(e));
  };

  return { stage, map, prep, ride, arrive, loop, steps };
})();
