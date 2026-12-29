(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const small = () => innerWidth <= 820;
  const PHONE = '213793916579';
  /* الهاتف واللوح يستعملان النسخة الخفيفة (lite.js). إن صغّرت نافذة الحاسوب حتى مقاس الهاتف نعيد الفتح بها */
  const lite = window.Lite;
  if (!matchMedia('(pointer:coarse)').matches) matchMedia('(max-width:820px)').addEventListener('change', () => location.reload());

  /* ───────── تركيب المحتوى ───────── */
  $$('[data-truck]').forEach((e) => (e.innerHTML = UI.truck()));
  $$('[data-wa]').forEach((a) => { a.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(a.dataset.wa)}`; a.target = '_blank'; a.rel = 'noopener'; });
  const kit = lite && lite.stage($('#mon'), $('#pa'), $('#pb')), lmap = lite && lite.map($('#hmap'));
  if (lite) lite.steps($('#steps'), $('.dayph'));
  else {
    $('#mon').innerHTML = UI.monitor();
    $('#pa').innerHTML = UI.phone('org', [UI.mHome()]);
    $('#pb').innerHTML = UI.phone('blue', [UI.mMap()]);
    $('#pd').innerHTML = UI.phone('', [UI.mLoad(), UI.mMap(), UI.mInv(), UI.mDay()]);
  }
  $('#modlist').innerHTML = ['inv', 'ord', 'cust', 'pay', 'stock', 'wh', 'count', 'map', 'gps', 'board', 'cash', 'exp', 'buy', 'sup', 'stats', 'psales', 'move', 'users', 'staff', 'prod']
    .map((k) => `<li><span style="background:${MOD[k][2]}">${UI.ico(k, MOD[k][1], 27)}</span>${MOD[k][0]}</li>`).join('');

  const grid = $('#pgrid');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const PH = '<svg width="15" height="27" viewBox="0 0 15 27"><rect x="1.2" y="1.2" width="12.6" height="24.6" rx="3.6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M5.500 4.800h4" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>';
  const PC = '<svg width="36" height="29" viewBox="0 0 36 29"><rect x="1.2" y="1.2" width="33.600" height="20.600" rx="3" fill="none" stroke="currentColor" stroke-width="2.400"/><path d="M18 22v5M11 27.500h14" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>';
  const STAR = '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.800l3.100 6.500 7.100.900-5.200 4.900 1.300 7.100L12 17.700l-6.300 3.500L7 14.100 1.800 9.200l7.100-.900z"/></svg>';
  const money = (v) => Math.round(v).toLocaleString('en-US');
  PLANS.forEach((p) => {
    const c = el('article', 'plan' + (p.color ? ' ' + p.color : '') + (p.best ? ' best' : ''));
    if (p.best) { const s = el('span', 'star'); s.innerHTML = STAR; s.append('الأكثر اختياراً'); c.append(s); }
    const pr = el('div', 'price'), n = el('b', '', p.min ? 'حسب الطلب' : money(p.price)); pr.append(n); if (!p.min) { n.dir = 'ltr'; pr.setAttribute('aria-live', 'polite'); pr.append(el('span', '', 'دج')); }
    const dev = el('div', 'dev'); dev.setAttribute('aria-hidden', 'true');
    dev.innerHTML = p.phones ? `<span>${PH.repeat(p.phones)}</span><span>${PC.repeat(p.pcs)}</span>` : `<span>${PH}<em>+</em>${PH}<em>+</em>${PH}<em>+</em></span>`;
    const ul = el('ul'); p.features.forEach((t) => ul.append(el('li', '', t)));
    const a = el('a', 'btn', p.min ? 'أرسل الطلب على واتساب' : 'اشترك الآن'); a.target = '_blank'; a.rel = 'noopener';
    const wa = (t) => { a.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(t)}`; };
    const link = (sum, prod) => wa(`السلام عليكم، أريد الاشتراك في ${p.name}${prod ? ' مع خاصية الإنتاج' : ''} (${money(sum)} دج، ${p.per}) من BIGSOFT DISTRIBUTION`);
    if (!p.min) link(p.price, false);
    c.append(el('h3', '', p.name), pr, el('p', 'per', p.per), dev, ul);
    /* خانة الإنتاج: عند التأشير عليها يزيد السعر */
    if (p.prod) {
      const lb = el('label', 'addon'), ck = el('input'), v = { n: p.price }; ck.type = 'checkbox'; ck.autocomplete = 'off';
      const plus = el('span', 'plus', `+${money(p.prod)}`); plus.dir = 'ltr';
      const amt = el('span', 'amt'); amt.append(plus, ' دج');
      lb.append(ck, el('span', 'nm', 'خاصية الإنتاج'), amt); c.append(lb);
      ck.addEventListener('change', () => {
        const sum = p.price + (ck.checked ? p.prod : 0); link(sum, ck.checked);
        gsap.to(v, { n: sum, duration: calm ? 0 : 0.45, ease: 'power2.out', overwrite: true, onUpdate: () => { n.textContent = money(v.n); } });
      });
    }
    /* باقة الشركات: الزائر يحدّد عدد الموزّعين، والعدد يُكتب في رسالة واتساب */
    if (p.min) {
      const MAX = 999, box = el('div', 'cnt'), lb = el('label', '', 'عدد الموزّعين'), q = el('input'), row = el('div', 'cntr');
      const less = el('button', '', '−'), more = el('button', '', '+'); less.type = more.type = 'button'; less.setAttribute('aria-label', 'أنقص موزّعاً'); more.setAttribute('aria-label', 'زد موزّعاً');
      q.type = 'text'; q.inputMode = 'numeric'; q.maxLength = 3; q.autocomplete = 'off'; q.id = lb.htmlFor = 'cntq'; lb.append(el('small', '', `أقل عدد ${p.min}`));
      const word = (k) => { const r = k % 100; return r >= 3 && r <= 10 ? 'موزّعين' : r >= 11 ? 'موزّعاً' : 'موزّع'; };
      const read = () => Math.min(MAX, Math.max(p.min, parseInt(q.value.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632), 10) || p.min));
      const send = () => { const k = read(); less.disabled = k <= p.min; more.disabled = k >= MAX; wa(`السلام عليكم، أريد ${p.name} من BIGSOFT DISTRIBUTION لـ ${k} ${word(k)}. كم السعر؟`); };
      const put = (k) => { q.value = Math.min(MAX, Math.max(p.min, k)); send(); };
      less.onclick = () => put(read() - 1); more.onclick = () => put(read() + 1); q.oninput = send; q.onchange = () => put(read()); q.onfocus = () => q.select();
      row.append(less, q, more); box.append(lb, row); c.append(box); put(p.min);
    }
    c.append(a); grid.append(c);
  });

  /* ───────── شريط الشعارات (من logos.js): ثلاثة صفوف، والأوسط بعكس الاتجاه ───────── */
  {
    const box = $('#lgrows'), LG = window.LOGOS, speed = [46, 38, 52], later = []; let live = [], on = false, calmly = { r: 1 };
    $('#lgst').textContent = LG.title; $('#lgnote').textContent = LG.note; $('#lgnote').hidden = !LG.note;
    const set = (row, twin) => { const ul = el('ul'); if (twin) ul.setAttribute('aria-hidden', 'true'); row.forEach((l) => { const li = el('li'), i = el('img'); i.alt = twin ? '' : l.name; i.width = l.w; i.height = l.h; i.style.cssText = `--w:${l.w};--h:${l.h}`; i.decoding = 'async'; i.draggable = false; i[lite ? 'late' : 'src'] = 'assets/img/logos/' + l.file; if (lite) later.push(i); li.append(i); ul.append(li); }); return ul; };
    const rows = LG.rows.map((r) => { const d = el('div', 'lgrow'); d.append(set(r)); box.append(d); return d; });
    /* نكرّر الصف بما يكفي لملء أي شاشة، ثم يدور دورة كاملة بلا بداية ولا نهاية ظاهرة */
    const lay = () => {
      live.forEach((a) => a.cancel());
      live = rows.map((d, n) => {
        d.firstChild.style.width = ''; const w = Math.ceil(d.firstChild.getBoundingClientRect().width), need = Math.ceil(innerWidth / w) + 1;
        while (d.children.length < need) d.append(set(LG.rows[n], true));
        [...d.children].forEach((u) => (u.style.width = w + 'px')); /* عرض صحيح بلا كسور، فلا يظهر أي اهتزاز عند إعادة الدورة */
        const f = ['translate3d(0,0,0)', `translate3d(${-w}px,0,0)`]; if (n % 2) f.reverse();
        const a = d.animate(f.map((transform) => ({ transform })), { duration: (w / (speed[n % 3] * (small() ? 0.7 : 1))) * 1000, iterations: Infinity });
        a.currentTime = n * 7000; if (!on) a.pause(); return a;
      });
    };
    /* الهاتف: الشعارات تُحمَّل كلها قبل الوصول إليها بقليل، لا عند فتح الموقع */
    if (lite) { const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); later.forEach((i) => { i.src = i.late; }); }, { rootMargin: '700px' }); setTimeout(() => near.observe(box), 2500); }
    if (!calm) {
      lay(); let vw = innerWidth; addEventListener('resize', () => { if (innerWidth !== vw) { vw = innerWidth; lay(); } });
      new IntersectionObserver(([e]) => { on = e.isIntersecting; live.forEach((a) => (on ? a.play() : a.pause())); }, { rootMargin: '80px' }).observe(box);
      /* يتمهّل حتى يقف تحت الفأرة، ثم يعود */
      const ease = (r) => gsap.to(calmly, { r, duration: 0.7, ease: 'power2.out', overwrite: true, onUpdate: () => live.forEach((a) => { a.playbackRate = calmly.r; }) });
      if (matchMedia('(hover:hover)').matches) { box.addEventListener('pointerenter', () => ease(0)); box.addEventListener('pointerleave', () => ease(1)); }
    }
  }

  /* ───────── فيديوات الزبائن (من reviews.js) ───────── */
  const RV = window.REVIEWS, score = $('#rvscore'), num = el('b', '', RV.rating.toFixed(1)); num.dir = 'ltr';
  score.innerHTML = STAR; score.prepend(num); score.append(el('span', '', `من ${RV.count} مقيّماً على Google Play`));
  const TRI = '<span class="tri"><svg viewBox="0 0 26 30" fill="currentColor" aria-hidden="true"><path d="M2 3.200v23.600c0 1.700 1.800 2.700 3.300 1.900l19-11.800c1.400-.900 1.400-2.900 0-3.800L5.300 1.300C3.800.500 2 1.500 2 3.200Z"/></svg></span>';
  /* رابط Cloudflare Stream له صفحة تشغيل وصورة غلاف خاصتان به، وغيره ملف فيديو عادي (R2) */
  const stream = (u) => { const m = u.match(/^https:\/\/(customer-[\w-]+\.cloudflarestream\.com)\/([\w-]+)/); return m && `https://${m[1]}/${m[2]}`; };
  let playing = null;
  const stopVideo = () => { playing?.(); playing = null; };
  const vids = RV.videos.map((v) => {
    const c = el('article', 'vid' + (v.wide ? ' wide' : '') + (v.video ? '' : ' soon')), cf = stream(v.video || '');
    if (v.video) {
      const box = el('button', 'vbox'); box.type = 'button'; box.setAttribute('aria-label', `شغّل فيديو ${v.name || 'الزبون'}`); box.innerHTML = TRI;
      c.append(box);
      /* الغلاف يُحمَّل عند فتح الواجهة فقط */
      c.cover = () => {
        c.cover = null; let e; const src = v.poster || (cf && cf + '/thumbnails/thumbnail.jpg?height=720');
        if (src) { e = el('img'); e.alt = ''; e.src = src; } else { e = el('video'); e.muted = e.playsInline = true; e.preload = 'metadata'; e.tabIndex = -1; e.src = v.video + '#t=0.1'; }
        e.onerror = () => e.remove(); box.prepend(e);
      };
      box.addEventListener('click', () => {
        stopVideo(); const w = el('div', 'vbox'), e = el(cf ? 'iframe' : 'video');
        if (cf) { e.src = cf + '/iframe?autoplay=true'; e.allow = 'autoplay; fullscreen; picture-in-picture'; e.allowFullscreen = true; e.title = box.getAttribute('aria-label'); }
        else { e.controls = e.autoplay = e.playsInline = true; e.src = v.video; }
        w.append(e); box.replaceWith(w); e.focus();
        playing = () => { if (!cf) { e.pause(); e.removeAttribute('src'); e.load(); } w.replaceWith(box); };
      });
    } else { const box = el('div', 'vbox'); box.innerHTML = TRI + '<em>قريباً</em>'; c.append(box); }
    if (v.name) { const cap = el('div', 'vcap'); cap.append(el('b', '', v.name)); if (v.place) cap.append(el('span', '', v.place)); c.append(cap); }
    $('#vrow').append(c); return c;
  });

  /* ───────── خريطة الجزائر ثلاثية الأبعاد (المصدر في src/map3d.js) ───────── */
  const hmap = $('#hmap'), rev = { p: 0, d: -1 };
  let map = null, mapReady = false, mapSeen = true, mapOff = false, dpr = Math.min(Math.max(devicePixelRatio || 1, small() ? 1 : 1.5), 2), slow = 0;
  const drawMap = (dt) => { if (!map) return; if (rev.p !== rev.d) map.reveal((rev.d = rev.p)); map.step(dt); map.render(); };
  const sizeMap = () => map && map.size(hmap.clientWidth, hmap.clientHeight, dpr);
  const makeMap = () => {
    const c = document.createElement('canvas'); hmap.replaceChildren(c);
    map = window.Map3D ? Map3D.make(c, { small: small() }) : null;
    /* جهاز بلا WebGL: خريطة ثابتة */
    if (!map) { hmap.innerHTML = `<svg viewBox="-60 -40 1120 1080">${UI.land}${UI.roads}</svg>`; return; }
    sizeMap(); if (calm) { rev.p = 1; drawMap(0); return; }
    gsap.ticker.add((_, ms) => {
      if (!mapReady || !mapSeen || mapOff) return;
      drawMap(ms / 1000);
      /* إن كان الجهاز بطيئاً نخفّف دقّة الرسم تلقائياً */
      if (rev.p === 1 && dpr > 0.9) { slow = ms > 24 ? slow + 1 : Math.max(0, slow - 0.25); if (slow > 24) { slow = 0; dpr = Math.max(0.9, dpr * 0.75); sizeMap(); } }
    });
  };

  /* ───────── المقاسات ───────── */
  let K = 1;
  /* الهاتف: الخريطة فوق والأجهزة أمام جنوبها الفارغ. نقيس الشاشة وشريط العنوان ظاهر، فلا يقفز شيء عندما يختفي أثناء التمرير */
  const fitPhone = () => {
    const st = $('#stage'), ld = $('.lead'), he = $('#hero'), probe = el('i'); probe.style.cssText = 'position:absolute;height:100vh;height:100svh'; document.body.append(probe); const vh = probe.offsetHeight; probe.remove();
    const room = vh - $('#nav').offsetHeight - ld.offsetTop - ld.offsetHeight - $('#hacts').offsetHeight - $('.note').offsetHeight - 14, s = Math.max(0.62, Math.min(innerWidth / 390, room / 428));
    K = 0.578 * s; st.style.setProperty('--k', K); st.style.height = 428 * s + 'px'; $('.stage-in').style.top = 138 * s + 'px';
    hmap.style.width = 376 * s + 'px'; hmap.style.height = (376 * s) / LITEMAP.ar + 'px'; hmap.style.top = -30 * s + 'px'; if (hmap.parentNode !== st) st.prepend(hmap); lmap.size();
  };
  const fit = () => {
    if (lite && small()) return fitPhone();
    /* الواجهة الأولى كلها (العنوان، الأجهزة، الأزرار) في شاشة واحدة بلا تمرير */
    const st = $('#stage'), W = small() ? 620 : 1240, H = small() ? 500 : 690;
    const ld = $('.lead'), top = $('#hero').offsetTop + ld.offsetTop + ld.offsetHeight, room = innerHeight - top - $('#hacts').offsetHeight - 120;
    K = small() ? Math.min((st.clientWidth / W) * 0.7, Math.max(0.3, room / H)) : Math.min(0.6, st.clientWidth / W, Math.max(0.36, (room / H) * 0.84)); st.style.setProperty('--k', K);
    /* الخريطة في الجهة اليسرى، والأجهزة في اليمنى */
    const he = $('#hero'), box = he.clientHeight - ld.offsetTop - 62;
    /* لوحة الرسم أعرض من الخريطة قليلاً لتتّسع للظل والدبابيس */
    const AR = 1.13, mw = small() ? innerWidth * 0.86 : Math.min(box * AR * 1.07, innerWidth * 0.5), mh = mw / AR;
    hmap.style.width = mw + 'px'; hmap.style.height = mh + 'px';
    hmap.style.top = (small() ? st.offsetTop + (K * H - mh) / 2 - 36 : ld.offsetTop + 30 + (box - mh) / 2) + 'px';
    if (lite) { if (hmap.parentNode !== he) he.prepend(hmap); return lmap.size(); }
    sizeMap(); if (calm) drawMap(0);
    $('.dayscale').style.setProperty('--dk', small() ? Math.min(0.72, (innerWidth * 0.74) / 430) : Math.min(0.92, (innerHeight - 130) / 902));
    const sc = $('.dayscale'); if (!small()) sc.style.margin = `${-(902 * (1 - sc.style.getPropertyValue('--dk'))) / 2}px 0`; else sc.style.margin = '';
  };
  fit(); let fitW = innerWidth; addEventListener('resize', () => { if (lite && innerWidth === fitW) return; fitW = innerWidth; fit(); });

  /* ───────── عدّاد الأرقام ───────── */
  const count = (box, tl, at) => $$('[data-n]', box).forEach((e) => { const n = +e.dataset.n, o = { v: 0 }; e.textContent = '0'; tl.to(o, { v: n, duration: 1.7, ease: 'power3.out', onUpdate: () => (e.textContent = Math.round(o.v).toLocaleString('en-US')) }, at); });

  /* ───────── دخول الواجهة ───────── */
  const PA = -17, PB = 19;
  if (!lite) gsap.set('#pa', { rotationY: PA, rotationX: 3 }), gsap.set('#pb', { rotationY: PB, rotationX: 3 }), gsap.set('#pd', { rotationY: 16, rotationX: 2 });
  $$('#h1 .w').forEach((w) => { const s = document.createElement('span'); s.append(...w.childNodes); w.append(s); });

  let hero, heroW = 0, heroDone = false;
  /* bare: أول فتح للموقع، والنصوص تتحرّك وحدها في text() */
  const buildHero = (bare) => {
    if (lite) {
      heroW = innerWidth; let first = bare; const no = () => {};
      return { play: () => { if (!first) text(); first = false; kit.play(() => { heroDone = true; }); lmap.play(); lmap.run(mapSeen); }, pause: no, kill: no, progress: () => lmap.still() };
    }
    heroW = bare ? 0 : innerWidth;
    const tl = gsap.timeline({ paused: true, onComplete: () => { heroDone = true; tilt(); } });
    const off = innerWidth / K / 0.45;
    const navWheels = $$('#mark .wh'), nw = { a: 0 };
    tl.fromTo(rev, { p: 0 }, { p: 1, duration: 3.6, ease: 'none' }, bare ? 0 : 0.1);
    if (!bare) tl.fromTo('#h1 .w>span', { yPercent: 108 }, { yPercent: 0, duration: 1.25, ease: 'expo.out', stagger: 0.085 }, 0.1)
      .fromTo('.lead>*,#hacts>*', { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.1 }, 0.55)
      .fromTo('#nav nav, #nav .btn, #nav .bname', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.07 }, 0.5)
      .fromTo('#mark', { x: 150 * -1, opacity: 0 }, { x: 0, opacity: 1, duration: 1.4, ease: 'power3.out' }, 0.35);
    (bare ? gsap : tl).fromTo(nw, { a: -900 }, { a: 0, duration: 1.4, ease: 'power3.out', onUpdate: () => navWheels.forEach((w) => w.setAttribute('transform', `rotate(${nw.a})`)) }, bare ? undefined : 0.35);
    /* عند أول فتح تتحرّك النصوص وحدها، فتبدأ الأجهزة فوراً بلا انتظار */
    const O = bare ? 0.45 : 0;
    /* الشاشة شفّافة قبل أن تتحرّك، فلا تظهر واقفة خلف الأزرار */
    tl.fromTo('.s-mon', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'sine.out' }, 0.5 - O)
      .fromTo('#mon', { y: 250, rotationX: -34, scale: 0.88 }, { y: 0, rotationX: 0, scale: 1, duration: 1.75, ease: 'expo.out' }, 0.5 - O)
      .fromTo('.dim', { opacity: 1 }, { opacity: 0, duration: 0.7, ease: 'power1.inOut' }, 1.15 - O)
      /* الهاتف يدخل بظهره (كاميرات iPhone 17) ثم يدور */
      .fromTo('#pa', { x: off * 0.75, y: 200, rotationZ: 12 }, { x: 0, y: 0, rotationZ: 0, duration: 1.7, ease: 'power4.out' }, 0.75 - O)
      .fromTo('#pa', { rotationY: -222, rotationX: 8 }, { rotationY: PA, rotationX: 3, duration: 2.1, ease: 'power3.inOut' }, 0.8 - O)
      .fromTo('#pb', { x: -off * 0.75, y: 240, rotationZ: -12 }, { x: 0, y: 0, rotationZ: 0, duration: 1.7, ease: 'power4.out' }, 0.95 - O)
      .fromTo('#pb', { rotationY: 222, rotationX: 8 }, { rotationY: PB, rotationX: 3, duration: 2.1, ease: 'power3.inOut' }, 1 - O)
      .fromTo('#mon .ln2,#mon .rt,#pb .rt', { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' }, 1.5 - O)
      .fromTo('#mon .ar', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 2.6 - O)
      .fromTo('#mon .br i', { scaleX: 0, transformOrigin: '100% 50%' }, { scaleX: 1, duration: 1.1, ease: 'power3.out', stagger: 0.08 }, 1.7 - O);
    count($('#mon'), tl, 1.45 - O); count($('#pa'), tl, 2 - O);
    tl.timeScale(1.3);
    return tl;
  };

  /* ميلان خفيف مع الفأرة */
  let still = null;
  const tilt = () => {
    if (still) return still();
    if (calm || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const o = { duration: 1.1, ease: 'power3.out' };
    const q = [['#pa', PA, 7, 5], ['#pb', PB, 7, 5], ['#mon', 0, 3.5, 2]].map(([s, b, a, c]) => [gsap.quickTo(s, 'rotationY', o), gsap.quickTo(s, 'rotationX', o), b, a, c, s === '#mon' ? 0 : 3]);
    still = () => q.forEach(([ry, rx, b, , , r]) => { ry(b, b); rx(r, r); });
    $('#hero').addEventListener('pointermove', (e) => { if (!heroDone) return; const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5; q.forEach(([ry, rx, b, a, c, r]) => { ry(b + x * a); rx(r - y * c); }); map?.point(x, y); });
  };

  /* ───────── الشاحنة: تنقلك بين الواجهتين ───────── */
  let cityArt = () => '';
  const world = () => {
    const T = Math.max(1800, innerWidth), svg = (h, c, d) => `<svg width="${T}" height="${h}" viewBox="0 0 ${T} ${h}" fill="${c}">${d}</svg>`.repeat(2);
    const s = T / 1800;
    /* جبال الأطلس */
    $('#l1').innerHTML = svg(330, '#2f343e', `<g transform="scale(${s} 1)"><path d="M0 330V210C90 190 130 120 210 104S330 190 420 176 560 40 660 34 800 150 890 160 1030 92 1120 84 1260 178 1350 170 1480 70 1570 66 1700 200 1800 210V330Z"/></g>`);
    /* المدينة: مقام الشهيد، منارة جامع الجزائر، عمارات */
    const B = [[40, 90, 118], [140, 70, 164], [220, 110, 92], [560, 84, 140], [652, 120, 100], [780, 66, 186], [856, 96, 126], [1190, 92, 150], [1290, 70, 110], [1370, 120, 172], [1500, 84, 96], [1690, 80, 134]];
    const bl = B.map(([x, w, h]) => { let t = `<rect x="${x}" y="${360 - h}" width="${w}" height="${h}" rx="5"/>`; for (let a = 0; a < Math.floor((w - 16) / 22); a++) for (let b = 0; b < Math.floor((h - 24) / 28); b++) if ((a * 7 + b * 5 + x) % 4) t += `<rect x="${x + 12 + a * 22}" y="${360 - h + 14 + b * 28}" width="10" height="14" rx="2" fill="#2c313a"/>`; return t; }).join('');
    const maqam = `<g transform="translate(420 360)"><path d="M-86 0C-40-40-16-120-9-262Q-5-276 0-262 -3-110-48 0ZM86 0C40-40 16-120 9-262Q5-276 0-262 3-110 48 0ZM-13 0C-10-90-6-180 0-262 6-180 10-90 13 0Z"/><rect x="-24" y="-176" width="48" height="16" rx="8"/><path d="M-9-262Q0-300 9-262Z"/></g>`;
    const minar = `<path d="M1040 360V66q0-8 8-8h34q8 0 8 8V360ZM1050 58V28h30v30ZM1062 28l3-26 3 26Z"/><path d="M1100 360v-60h70v60ZM1104 300a31 31 0 0 1 62 0Z"/>`;
    const city = `<g transform="scale(${s} 1)">${bl}${maqam}${minar}</g>`;
    $('#l2').innerHTML = svg(360, '#383e4a', city);
    cityArt = () => `<svg width="${T}" height="360" viewBox="0 0 ${T} 360" fill="#2f343e">${city}</svg>`;
    /* نخيل وأعمدة إنارة قريبة */
    const palm = (x, h) => `<g transform="translate(${x} 420)"><path d="M-7 0Q2-${h / 2}-2-${h}H7Q11-${h / 2} 9 0Z"/>${[-160, -125, -90, -55, -20, 10, 170].map((a) => `<path transform="translate(3 -${h}) rotate(${a})" d="M0 0Q40-20 84 8 42 4 0 7Z"/>`).join('')}</g>`;
    const lamp = (x) => `<path d="M${x} 420V120q0-20 20-20h54v9H${x + 24}q-13 0-13 13V420Z"/><rect x="${x + 58}" y="106" width="40" height="11" rx="5"/>`;
    $('#l3').innerHTML = svg(420, '#454c59', `<g transform="scale(${s} 1)">${palm(230, 210)}${lamp(620)}${palm(980, 170)}${palm(1060, 236)}${lamp(1420)}</g>`);
    $('#l4').innerHTML = svg(12, '#4d5564', Array.from({ length: Math.ceil(T / 225) }, (_, i) => `<rect x="${(i * T) / Math.ceil(T / 225)}" width="110" height="9" rx="4.5"/>`).join(''));
    return T;
  };

  /* نجهّز المشهد مرة واحدة، ونعيده فقط إن تغيّر حجم الشاشة */
  const city = () => { world(); $('#rvcity').innerHTML = cityArt(); };
  let R = null;
  const prep = () => {
    const vw = innerWidth, vh = innerHeight; if (R && R.vw === vw && R.vh === vh) return R;
    const tw = Math.round(Math.min(600, vw * (vw < 700 ? 0.72 : 0.42))), rig = $('#rig'); rig.style.setProperty('--tw', tw + 'px');
    const T = world(); $('#rvcity').innerHTML = cityArt();
    /* صفوف خضراء تجرّها الشاحنة، نهاياتها المدوّرة هي ألسنة السرعة في اللوغو، وقبلها صفوف داكنة تفتح المشهد */
    const n = vw < 700 ? 9 : 7, h = vh / n, L = vw * 1.62 + h * 2, L0 = vw + h * 2, truckRow = Math.floor((vh * 0.74 - tw * 0.3) / h);
    const fill = (box, w) => { box.innerHTML = ''; for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.style.cssText = `top:${i * h - 0.5}px;height:${h + 1}px;width:${w}px;border-radius:${h}px`; box.append(e); } return [...box.children]; };
    const order = Array.from({ length: n }, (_, i) => Math.abs(i - truckRow) * 0.032 + [0, 0.05, 0.016, 0.066, 0.03, 0.058, 0.008, 0.045, 0.02][i]);
    return (R = { vw, vh, tw, T, h, L, L0, order, rig, rows: fill($('#rows'), L), sky: fill($('#sky'), L0),
      lays: [['#l1', 0.07], ['#l2', 0.2], ['#l3', 0.62], ['#l4', 1]].map(([s, f]) => [$(s), f]), gr: $('#gr'), world: $('.world'),
      wh: $$('.wh', rig), bod: $('.bod', rig), glint: $$('.glint', rig), stk: $$('.stk rect', rig) });
  };

  const ride = (swap, done) => {
    const { vw, vh, tw, T, h, L, L0, order, rig, rows, sky, lays, gr, world: wd, wh, bod, glint, stk } = prep();
    const r = (32 * tw) / 392, up = vh * 0.26 + 430;
    const c = { d: 0, x: -(vw / 2 + tw * 0.6), pitch: 0 }, rise = [1, 1, 1, 1].map((v) => ({ v }));
    const sl = [430, 280, 560].map((max, i) => ({ v: 1, max, x: [106, 114, 100][i] }));
    gsap.set(rows, { x: -L - 20 }); gsap.set(sky, { x: -L0 - 20 }); glint.forEach((g) => (g.style.opacity = 1));
    const render = () => {
      lays.forEach(([e, f], i) => { e.style.transform = `translate3d(${-((c.d * f) % T)}px,${rise[i].v * up}px,0)`; });
      gr.style.transform = `translate3d(0,${rise[3].v * up}px,0)`;
      const bob = Math.sin(c.d * 0.017) * 0.9 + Math.sin(c.d * 0.041) * 0.45;
      rig.style.transform = `translate3d(${c.x}px,0,0)`;
      bod.setAttribute('transform', `translate(0 ${bob.toFixed(2)}) rotate(${c.pitch.toFixed(3)} 160 340)`);
      const a = (((c.d + c.x) / r) * 57.2958) % 360;
      wh.forEach((w) => w.setAttribute('transform', `rotate(${a.toFixed(2)})`));
      /* ألسنة السرعة: تطول من ألسنة اللوغو نفسها */
      sl.forEach((s, i) => { const w = 24 + s.max * s.v; stk[i].setAttribute('width', w.toFixed(1)); stk[i].setAttribute('x', (s.x - w).toFixed(1)); });
    };
    render(); wd.style.visibility = rig.style.visibility = ''; $('#ride').style.visibility = 'visible';

    /* الليل ينزل على الصفحة، المدينة ترتفع، والشاحنة تمرّ مروراً واحداً متواصلاً دون توقف */
    const V = Math.max(900, vw * 0.85), IN = 0.4, GO = IN + 0.62;
    const tl = gsap.timeline({ onUpdate: render, onComplete: done });
    sky.forEach((e, i) => tl.to(e, { x: -h, duration: 0.58, ease: 'power2.inOut' }, order[i] * 0.6));
    [0.44, 0.4, 0.36, 0.32].forEach((at, i) => tl.to(rise[i], { v: 0, duration: 0.85, ease: 'power3.out' }, at));
    tl.to(c, { d: V * (IN + 2.8), duration: IN + 2.8, ease: 'none' }, 0)
      .to(c, { x: vw / 2 + tw * 1.7, duration: 1.9, ease: (t) => 0.55 * t + 0.45 * t * t }, IN)
      .fromTo(c, { pitch: -1 }, { pitch: -2.2, duration: 1.2, ease: 'sine.inOut' }, IN)
      .to(sl, { v: 1.45, duration: 1.2, ease: 'power1.in', stagger: 0.05 }, IN)
      .add(() => { mapOff = true; }, 0.95);
    rows.forEach((e, i) => tl.to(e, { x: vw + 40, duration: 1.95, ease: 'power2.inOut' }, GO + order[i]));
    /* لحظة تغطية الشاشة بالكامل: نبدّل الواجهة تحتها */
    tl.add(swap, GO + 1.02).add(() => { wd.style.visibility = rig.style.visibility = 'hidden'; }, GO + 1.08);
    tl.timeScale(1.1); window.__ride = tl;
  };
  /* نمنع التمرير أثناء الانتقال دون إخفاء شريط التمرير، حتى لا تقفز الصفحة */
  const hold = (e) => { if (root.classList.contains('lock') && (e.type !== 'keydown' || [' ', 'PageDown', 'PageUp', 'End', 'Home', 'ArrowDown', 'ArrowUp'].includes(e.key))) e.preventDefault(); };
  ['wheel', 'touchmove', 'keydown'].forEach((t) => addEventListener(t, hold, { passive: false }));

  /* ───────── دخول واجهة المراجعات ───────── */
  let rvIn = null;
  const buildRv = () => {
    if (lite) {
      const n = { v: 0 }, tl = gsap.timeline({ paused: true }), X = Math.min(innerWidth, 700); num.textContent = '0.0'; lite.arrive($('#pk'), -(innerWidth + 40));
      return tl.fromTo('#rvh .w>span', { yPercent: 108 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1 }, 0.05)
        .fromTo('.rvbar>*', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.08 }, 0.25)
        .fromTo('#rvscore', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.3)
        .fromTo(n, { v: 0 }, { v: RV.rating, duration: 1.3, ease: 'power3.out', onUpdate: () => (num.textContent = n.v.toFixed(1)) }, 0.35)
        .fromTo(vids, { x: -X * 0.9 }, { x: 0, duration: 1.15, ease: 'expo.out', stagger: 0.09 }, 0.15);
    }
    const pk = $('#pk'), w = $$('.wh', pk), bod = $('.bod', pk), tw = pk.offsetWidth, r = (32 * tw) / 392, from = -(pk.offsetLeft + tw * 1.3), m = { x: from, p: 0 }, n = { v: 0 };
    const park = () => { pk.style.transform = `translate3d(${m.x}px,0,0)`; const a = ((m.x / r) * 57.2958) % 360; w.forEach((e) => e.setAttribute('transform', `rotate(${a.toFixed(1)})`)); bod.setAttribute('transform', `rotate(${m.p.toFixed(3)} 160 340)`); }; park(); num.textContent = '0.0';
    const tl = gsap.timeline({ paused: true });
    tl.fromTo('#rvh .w>span', { yPercent: 108 }, { yPercent: 0, duration: 1.25, ease: 'expo.out', stagger: 0.1 }, 0.1)
      .fromTo('.rvbar>*', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08 }, 0.35)
      .fromTo('#rvscore', { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.12 }, 0.4)
      .fromTo(n, { v: 0 }, { v: RV.rating, duration: 1.6, ease: 'power3.out', onUpdate: () => (num.textContent = n.v.toFixed(1)) }, 0.45)
      .fromTo('#rvscore svg', { scale: 0, rotation: -140, transformOrigin: '50% 50%' }, { scale: 1, rotation: 0, duration: 0.9, ease: 'back.out(1.7)' }, 0.8)
      /* الفيديوات تصل من جهة الشاحنة، أبعدها أولاً، وتستقر في مكانها */
      .fromTo(vids, { x: -innerWidth * 0.8, rotation: -4 }, { x: 0, rotation: 0, duration: 1.45, ease: 'expo.out', stagger: 0.1 }, 0.25)
      .fromTo(m, { x: from }, { x: 0, duration: 2.7, ease: 'power3.out', onUpdate: park }, 0.25)
      .fromTo(m, { p: 0 }, { p: 1.5, duration: 1.5, ease: 'sine.inOut' }, 0.7)
      .to(m, { p: 0, duration: 0.9, ease: 'back.out(2.5)', onUpdate: park }, 2.4);
    return tl.timeScale(1.15);
  };

  /* ───────── التنقّل بين الواجهتين ───────── */
  const MAIN = ['#nav', 'main', 'body>footer'], isRv = () => location.hash === '#reviews';
  let view = 'main', busy = false, pushed = false;
  /* التبديل نفسه، دون حركة */
  const put = (v) => {
    view = v; const rv = v === 'rv'; root.classList.toggle('rvon', rv);
    MAIN.forEach((q) => ($(q).inert = rv)); $('#rv').inert = !rv; mapOff = rv; heroDone = false; lmap?.run(!rv && mapSeen && !calm);
    scrollTo({ top: 0, behavior: 'instant' });
    if (rv) { $('#rv').scrollTop = 0; $('#vrow').scrollLeft = 0; vids.forEach((v) => v.cover?.()); Talk.load(); } else stopVideo();
  };
  const focusView = () => $(view === 'rv' ? '#rvback' : '#rvopen').focus({ preventScroll: true });
  const swap = () => {
    put(view === 'rv' ? 'main' : 'rv');
    if (view === 'rv') { hero.pause(); rvIn?.kill(); rvIn = buildRv(); rvIn.play(0); return; }
    rvIn?.pause(); if (heroW !== innerWidth) { hero.kill(); window.__hero = hero = buildHero(); }
    hero.play(0);
  };
  const go = () => {
    const to = isRv() ? 'rv' : 'main'; if (busy || to === view) return;
    if (calm) { put(to); focusView(); return; }
    busy = true; root.classList.add('lock');
    (lite ? (s, d) => lite.ride(city, s, d, () => lmap.run(false)) : ride)(swap, () => { busy = false; root.classList.remove('lock'); $('#ride').style.visibility = 'hidden'; focusView(); go(); });
  };
  const home = () => { if (busy || view !== 'rv') return; if (pushed) { pushed = false; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); go(); } };
  addEventListener('popstate', go);
  $('#rvopen').addEventListener('click', (e) => { e.preventDefault(); if (busy) return; history.pushState(null, '', '#reviews'); pushed = true; go(); });
  $$('[data-home]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); home(); }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('dialog[open]') && !e.target.closest?.('input,textarea')) home(); });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ───────── فتح الموقع ───────── */
  const frame = (n = 1) => new Promise((ok) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : ok()); f(); });
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const cover = $('#cover');
  /* ملف الخريطة ثقيل، فنحمّله بعد ظهور العنوان حتى يفتح الموقع مباشرة */
  const loadMap = (ready) => new Promise((ok) => { const e = document.createElement('script'); e.src = 'assets/js/map3d.js'; e.onload = e.onerror = ok; document.head.append(e); }).then(() => ready?.()).then(() => { makeMap(); fit(); });
  /* بناء الخريطة يشغل الجهاز لحظة، فلا نبدأه وشيء يتحرّك على الشاشة */
  const quiet = async () => { while (busy || (view === 'main' ? !heroDone : rvIn?.isActive())) await wait(100); };
  /* العنوان والشريط والأزرار: حركة يتولّاها المتصفح نفسه، فتبقى سلسة أثناء تجهيز الخريطة */
  const text = () => {
    const X = 'cubic-bezier(.16,1,.3,1)', P3 = 'cubic-bezier(.215,.61,.355,1)';
    const run = (q, from, ms, gap, at, easing) => $$(q).forEach((e, n) => e.animate([from, { transform: 'none', opacity: 1 }], { duration: ms / 1.3, delay: (at + n * gap) / 1.3, easing, fill: 'backwards' }));
    run('#h1 .w>span', { transform: 'translateY(108%)', opacity: 1 }, 1250, 85, 60, X);
    run('.lead>*,#hacts>*', { transform: 'translateY(34px)', opacity: 0 }, 1000, 100, 450, P3);
    run('#nav nav, #nav .btn, #nav .bname', { transform: 'translateY(-14px)', opacity: 0 }, 800, 70, 300, P3);
    run('#mark', { transform: 'translateX(-150px)', opacity: 0 }, 1400, 0, 200, P3);
  };
  /* الأجهزة والخريطة شفّافة إلى أن تجهز، ونرسمها مرة واحدة وهي كذلك حتى لا يتقطّع ظهورها */
  const ghost = (v) => { $('#stage').style.opacity = hmap.style.opacity = v; };
  const warm = async () => {
    for (const t of [99, 1.35, 1.75, 2.15, 2.75, 99]) { hero.time(Math.min(t, hero.duration()), true); drawMap(0); await frame(2); }
    hero.time(0, true); drawMap(0); await frame(1);
  };
  const fonts = Promise.race([Promise.all([document.fonts.load('700 40px Readex', 'نظام'), document.fonts.load('600 16px Plex', 'نظام'), document.fonts.load('400 16px Plex', 'نظام')]), wait(1800)]);
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  const uncover = () => { cover.style.display = 'none'; };

  if (calm) { uncover(); world(); $('#rvcity').innerHTML = cityArt(); rev.p = 1; mapReady = true; fonts.then(() => (lite ? (fit(), lmap.still()) : loadMap())); if (isRv()) put('rv'); }
  else {
    const deep = location.hash.length > 1;
    hero = buildHero(!deep); if (deep) hero.progress(1, true); window.__hero = hero;
    if (!lite) { gsap.set('#mon,#pa,#pb', { willChange: 'transform' }); addEventListener('resize', () => gsap.set('#mon,#pa,#pb', { willChange: 'auto' }), { once: true }); }
    gsap.ticker.lagSmoothing(120, 16);
    const open = async () => {
      fit();
      if (lite) {
        if (isRv()) { city(); put('rv'); uncover(); rvIn = buildRv(); rvIn.play(0); lmap.still(); }
        else if (deep) { uncover(); heroDone = true; lmap.still(); lmap.run(mapSeen); }
        else {
          ghost(0); uncover(); text(); await Promise.race([Promise.all([kit.ready, lmap.ready]), wait(9000)]);
          if (view === 'main' && !busy) hero.play(0); ghost('');
        }
        setTimeout(() => idle(() => lite.prep(city)), 3200); return;
      }
      if (isRv()) { prep(); put('rv'); uncover(); rvIn = buildRv(); rvIn.play(0); await loadMap(quiet); mapReady = true; return; }
      /* رابط مباشر إلى قسم في الصفحة: لا داعي لحركة الدخول */
      if (deep) { uncover(); heroDone = true; tilt(); await loadMap(); mapReady = true; }
      else {
        ghost(0.004); uncover(); text(); await frame(3);
        /* لا ننتظر الخريطة طويلاً إن كانت الشبكة بطيئة: تدخل الأجهزة، وتُبنى الخريطة حين تصل */
        let late = false;
        const mk = loadMap(() => { if (late) return quiet(); }).then(() => { mapReady = true; if (late) { rev.p = 0; gsap.to(rev, { p: 1, duration: 2.8, ease: 'none', overwrite: true }); } });
        await Promise.race([mk, wait(2500).then(() => { late = !hmap.firstChild; })]);
        if (view === 'main') { await warm(); if (view === 'main') hero.play(0); }
        ghost('');
      }
      setTimeout(() => idle(() => prep()), 3500);
    };
    fonts.then(open, open);
  }

  /* ───────── أثناء التمرير ───────── */
  const seen = (el, on, off, o) => { const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? on() : off && off())), o); io.observe(el); };
  const trips = () => {
    seen($('#stage'), () => { mapSeen = true; if (lite && heroDone && view === 'main') lmap.run(true); }, () => { mapSeen = false; lmap?.run(false); });
    const rt = $('#rtruck'), w = $$('.wh', rt), road = $('.road'), m = { x: 0 };
    if (lite) { const run = lite.loop(rt, road); seen(road, () => run(true), () => run(false)); return; }
    let loop; const roll = () => { loop?.kill(); const W = road.clientWidth, tw = rt.clientWidth, r = (32 * tw) / 392; loop = gsap.fromTo(m, { x: -tw * 1.3 }, { x: W + tw * 0.3, duration: 4 + W / 260, ease: 'none', repeat: -1, repeatDelay: 0.6, paused: true, onUpdate: () => { rt.style.transform = `translate3d(${m.x}px,0,0)`; const a = ((m.x / r) * 57.2958) % 360; w.forEach((e) => e.setAttribute('transform', `rotate(${a})`)); } }); };
    roll(); addEventListener('resize', () => { const p = !loop.paused(); roll(); if (p) loop.play(); });
    seen(road, () => loop.play(), () => loop.pause());
  };
  if (!calm) trips();

  if (lite) return;
  const steps = $$('#steps li'), scr = $$('#pd .sc'); let cur = 0;
  const show = (i) => {
    if (i === cur) return;
    steps.forEach((s, n) => s.classList.toggle('on', n === i));
    scr.forEach((s, n) => { s.classList.toggle('on', n === i); s.classList.toggle('was', n < i); });
    if (!calm) { gsap.to('#pd', { rotationY: i % 2 ? -14 : 16, duration: 1.2, ease: 'power3.out' }); if (i === 1) gsap.fromTo('#pd .rt', { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', delay: 0.4 }); }
    cur = i;
  };
  const stepIO = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && show(steps.indexOf(e.target))), { rootMargin: small() ? '-72% 0px -26% 0px' : '-48% 0px -50% 0px' });
  steps.forEach((s) => stepIO.observe(s));
})();
