/* ─────────────────────────────────────────────
   «كيف أدخل؟»: شرح متحرك من خمس خطوات في صفحة إدارة متجري.
   مشهد واحد بمقاس ثابت 400×520 يُكبَّر ليملأ مكانه، وخط زمني واحد (GSAP)
   فيمكن إيقافه والقفز إلى أي خطوة. لا يُحمَّل شيء منه قبل الضغط على الزر.
   الشاشات بأسماء شاشات تطبيق BIGSOFT الحقيقية: المستخدمين ← إضافة مستخدم ←
   المعلومات الأساسية ← صلاحية الموقع ← حفظ.
   ───────────────────────────────────────────── */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const STEPS = [
    ['أضف مستخدماً', 'في برنامج BIGSOFT افتح «المستخدمين»، ثم اضغط «إضافة مستخدم».'],
    ['اكتب الاسم وكلمة المرور', 'اختر اسم مستخدم وكلمة مرور تتذكرهما.'],
    ['شغّل صلاحية الموقع', 'انزل إلى آخر الصفحة وشغّل «صلاحية إدارة الموقع».'],
    ['احفظ', 'اضغط «حفظ» في أعلى الصفحة.'],
    ['ادخل من هنا', 'اكتب كود المتجر ونفس الاسم وكلمة المرور. الكود تجده في الإعدادات، ثم «الحساب و التفعيل».'],
  ];
  const i = (d, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = {
    cart: '<circle cx="9" cy="20" r="1.200"/><circle cx="18" cy="20" r="1.200"/><path d="M2 3h3l2.600 12h11L21 7H6"/>', box: '<path d="M12 3l8 4.300v9.400L12 21l-8-4.300V7.300zM4 7.300l8 4.400 8-4.400M12 11.700V21"/>',
    man: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.300 3.800-6.500 8-6.500s7.400 2.200 8 6.500"/>', men: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.5-3.800 3-5.700 6.500-5.700s6 1.900 6.500 5.700M16 5.300a3.500 3.500 0 0 1 0 6.400M18.500 15c1.800.8 2.800 2.500 3 5"/>',
    bag: '<path d="M5 8h14l1 13H4zM8.500 8V6.500a3.500 3.500 0 0 1 7 0V8"/>', bill: '<path d="M5 3h14v18l-3.500-2-3.500 2-3.500-2L5 21zM9 8h6M9 12h6"/>', lock: '<rect x="5" y="11" width="14" height="9.500" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.500 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18"/>', back: '<path d="M20 12H5M11 6l-6 6 6 6"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  };
  const NAME = 'Ahmed', DOTS = '•••••', CODE = 'NOUR';
  const ch = (t) => [...t].map((c) => `<i>${c}</i>`).join('');
  const bar = (t, act = '') => `<div class="ab" dir="ltr">${i(I.back, 16)}<b dir="rtl">${t}</b>${act}</div>`;
  const perm = (t) => `<div class="pm"><span>${t}</span><u class="on q"></u></div>`;
  const tile = ([ic, t]) => `<div class="tl ${t === 'المستخدمين' ? 'hit' : ''}">${i(I[ic], 24)}<span>${t}</span></div>`;

  const scene = () => `
  <div class="cam"><div class="ph"><div class="sc">
    <section class="s home"><header><b>BIGSOFT</b></header><div class="tls">${[['cart', 'المبيعات'], ['box', 'المنتجات'], ['man', 'الزبائن'], ['bag', 'المشتريات'], ['men', 'المستخدمين'], ['bill', 'المصاريف']].map(tile).join('')}</div></section>
    <section class="s users">${bar('إدارة المستخدمين')}<div class="us"><div class="ur"><em>${i(I.man, 18)}</em><p><b>المدير</b><small>كل الصلاحيات</small></p></div><div class="ur new"><em>${i(I.man, 18)}</em><p><b dir="ltr">${NAME}</b><small>صلاحية إدارة الموقع</small></p></div></div><div class="fab">${i(I.plus, 16)}إضافة مستخدم</div></section>
    <section class="s form">${bar('إضافة مستخدم', `<span class="sv" dir="rtl">${i(I.ok, 14)}حفظ</span>`)}<div class="vp"><div class="sl">
      <div class="bx"><h4>المعلومات الأساسية</h4><div class="fd f1">${i(I.man, 16)}<span class="hint">اسم المستخدم</span><span class="v" dir="ltr">${ch(NAME)}</span></div><div class="fd f2">${i(I.lock, 16)}<span class="hint">كلمة المرور</span><span class="v" dir="ltr">${ch(DOTS)}</span></div></div>
      <div class="bx"><h4>المنتجات</h4>${['عرض المنتجات', 'إضافة منتج', 'تعديل الأسعار'].map(perm).join('')}</div>
      <div class="bx"><h4>الفواتير</h4>${['إنشاء فاتورة', 'عرض الفواتير', 'عرض التقارير'].map(perm).join('')}</div>
      <div class="bx web"><h4>${i(I.globe, 16)}صلاحية الموقع</h4><div class="pm"><span><b>صلاحية إدارة الموقع</b><small>يسمح لهذا المستخدم بالدخول إلى لوحة تحكم الموقع</small></span><u class="key"></u></div></div>
    </div></div></section>
    <div class="snack">${i(I.ok, 15)}تم حفظ المستخدم</div>
  </div></div><div class="tip"><i></i></div></div>
  <div class="pg-w"><div class="wt"><svg class="lg" viewBox="70 120 384 280" fill="currentColor"></svg><b dir="ltr">BIGSOFT <span>DISTRIBUTION</span></b></div>
    <div class="lc"><h3>إدارة متجري</h3>${[['كود المتجر', 'c', CODE], ['اسم المستخدم', 'n', NAME], ['كلمة المرور', 'p', DOTS]].map(([l, k, v]) => `<label>${l}</label><div class="wf w-${k}"><span dir="ltr">${ch(v)}</span></div>`).join('')}<div class="wb">دخول</div></div>
    <div class="mg"><h3>متجرك</h3><div class="mt"><b>السلعة</b><span>الألوان</span><span>التواصل</span><span>السعر</span></div><div class="mc">${'<div><em></em><s></s><u class="on"></u></div>'.repeat(6)}</div></div>
    <div class="tip t2"><i></i></div></div>
  <div class="chip cn" dir="ltr">${i(I.man, 16)}${NAME}</div><div class="chip cp" dir="ltr">${i(I.lock, 16)}${DOTS}</div>`;

  const dlg = document.createElement('dialog'); dlg.className = 'tut'; dlg.setAttribute('aria-labelledby', 'tt');
  dlg.innerHTML = `<div class="tstage" aria-hidden="true"><div class="tsc">${scene()}</div></div>
  <div class="tside"><h2 id="tt" tabindex="-1" autofocus>كيف أدخل إلى متجري؟</h2>
    <ol>${STEPS.map(([t, d], n) => `<li><button type="button" data-n="${n}"><span class="no">${n + 1}</span><span class="tb"><b>${t}</b><small>${d}</small></span><span class="pr"><i></i></span></button></li>`).join('')}</ol>
    <div class="tact"><button type="button" class="btn go" id="tgo">فهمت، أدخل الآن</button><button type="button" class="btn line" id="tpl">إيقاف</button></div></div>
  <button type="button" class="tx-x" aria-label="إغلاق">${i(I.x, 22)}</button>`;
  document.body.append(dlg);
  $('.lg', dlg).innerHTML = $('.top .mark').innerHTML;

  /* ───── المقاس: المشهد 400×520 دائماً، ونكبّره ليملأ المكان ───── */
  const box = $('.tstage', dlg), sc = $('.tsc', dlg);
  const fit = () => { const k = Math.min(box.clientWidth / 400, box.clientHeight / 520); sc.style.transform = `translate(-50%,-50%) scale(${k})`; };
  new ResizeObserver(fit).observe(box);

  /* مركز عنصر داخل المشهد بوحدات المشهد (التحويلات لا تدخل في الحساب) */
  const mid = (s, root, dy = 0) => { const e = $(s, dlg); let x = e.offsetWidth / 2, y = e.offsetHeight / 2; for (let p = e; p && p !== root; p = p.offsetParent) { x += p.offsetLeft + (p === e ? 0 : p.clientLeft); y += p.offsetTop + (p === e ? 0 : p.clientTop); } return [x, y + dy]; };

  let tl = null, marks = [];
  const build = () => {
    const q = (s) => $$(s, dlg), cam = $('.cam', dlg), pw = $('.pg-w', dlg), tip = '.tut .cam .tip', t2 = '.tut .t2', E = 'power3.inOut';
    const down = $('.sl', dlg).offsetHeight - $('.vp', dlg).clientHeight;
    const P = { hit: mid('.hit', cam), fab: mid('.fab', cam), f1: mid('.f1', cam), f2: mid('.f2', cam), key: mid('.key', cam, -down), web: mid('.web', cam, -down), sv: mid('.sv', cam), row: mid('.ur.new', cam) };
    const off = ([x, y], a, b) => [x + a, y + b];
    P.hit = off(P.hit, -26, 30); P.fab = off(P.fab, -56, 12); P.key = off(P.key, -3, 15); P.sv = off(P.sv, -14, 15);
    const W = { c: mid('.w-c', pw), n: mid('.w-n', pw), p: mid('.w-p', pw), b: mid('.wb', pw) }, at = [pw.offsetLeft, pw.offsetTop];
    tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: .6 }, onUpdate: paint, onComplete: () => { playing = false; label(); } });
    const look = ([x, y], z, t = 1) => ({ x: 200 - z * x, y: 260 - z * y, scale: z, duration: t, ease: E });
    const go = (w, [x, y], pos, t = .65) => tl.to(w, { x, y, duration: t, ease: E }, pos);
    const tap = (w, el) => { tl.to(w, { scale: .74, duration: .13, ease: 'power2.in' }).fromTo(w + ' i', { scale: .5, opacity: .9 }, { scale: 2.1, opacity: 0, duration: .55, ease: 'power2.out' }, '>').to(w, { scale: 1, duration: .3 }, '<'); if (el) tl.fromTo(q(el), { scale: 1 }, { scale: .955, duration: .13, yoyo: true, repeat: 1, ease: 'power2.in' }, '<-.13'); };
    const push = (a, b, pos) => { tl.to(q(a), { xPercent: 28, duration: .6, ease: E }, pos).fromTo(q(b), { xPercent: -100, visibility: 'hidden' }, { xPercent: 0, visibility: 'visible', duration: .6, ease: E }, '<'); };
    const type = (s, pos, each = .085) => { const h = q(s + ' .hint'); if (h.length) tl.set(h, { opacity: 0 }, pos); tl.to(q(s + ' i'), { opacity: 1, duration: .01, stagger: each }, h.length ? '<' : pos); };
    const focus = (s, on, pos) => tl.to(q(s), { boxShadow: on ? '0 0 0 2px #15bc29' : '0 0 0 1px #d4dacd', duration: .25 }, pos);
    const mark = () => { const t = tl.duration(); marks.push(t); return t; };
    marks = [];
    gsap.set(cam, { transformOrigin: '0 0', x: 0, y: 0, scale: 1 }); gsap.set(q('.tip'), { xPercent: -50, yPercent: -50, x: 330, y: 470 });

    /* ١ */ mark();
    tl.from(q('.ph'), { y: 90, opacity: 0, duration: .9 }, 0).from(q('.tl'), { y: 18, opacity: 0, stagger: .05, duration: .5 }, .35).from(tip, { opacity: 0, duration: .3 }, .9);
    go(tip, P.hit, 1); tl.to(cam, look([200, P.hit[1] - 50], 1.22, .9), 1); tap(tip, '.hit');
    push('.home', '.users', '-=.3'); tl.to(cam, look([200, 260], 1, .8), '<'); go(tip, P.fab, '<.25'); tl.to({}, { duration: .35 }); tap(tip, '.fab'); push('.users', '.form', '-=.3'); tl.to({}, { duration: .3 });
    /* ٢ */ mark();
    tl.to(cam, look([200, (P.f1[1] + P.f2[1]) / 2], 1.55)); go(tip, [P.f1[0] - 30, P.f1[1] + 6], '<.15'); tap(tip); focus('.f1', 1, '<'); tl.to(tip, { opacity: 0, duration: .2 }, '<.2'); type('.f1', '<.1', .11);
    focus('.f1', 0, '+=.3'); tl.set(tip, { x: P.f2[0] - 30, y: P.f2[1] + 6 }, '<').to(tip, { opacity: 1, duration: .2 }, '<'); tap(tip); focus('.f2', 1, '<'); tl.to(tip, { opacity: 0, duration: .2 }, '<.2'); type('.f2', '<.1', .11); focus('.f2', 0, '+=.35'); tl.to({}, { duration: .25 });
    /* ٣ */ mark();
    tl.to(cam, look([200, 260], 1, .8)).set(tip, { x: 150, y: 400 }, '<').to(tip, { opacity: 1, duration: .25 }, '<.45');
    tl.to(q('.sl'), { y: -down, duration: 1.7, ease: 'power2.inOut' }, '>-.05').to(tip, { y: 165, duration: .8, ease: 'power2.inOut' }, '<').to(tip, { opacity: 0, duration: .25 }, '<.6').set(tip, { x: 150, y: P.web[1] }, '>');
    tl.to(cam, look([200, P.web[1] - 10], 1.6), '-=.35').to(tip, { opacity: 1, duration: .25 }, '-=.4'); go(tip, P.key, '<', .6); tap(tip); tl.to(q('.key'), { '--k': 1, duration: .3, ease: 'power2.inOut' }, '<-.05').fromTo(q('.web'), { boxShadow: '0 0 0 0px rgba(21,188,41,0)' }, { boxShadow: '0 0 0 2.5px rgba(21,188,41,1)', duration: .45 }, '<').to(tip, { opacity: 0, duration: .25 }, '<.3'); tl.to({}, { duration: .9 });
    /* ٤ */ mark();
    tl.to(cam, look([200, P.sv[1] + 95], 1.5)); tl.set(tip, { x: P.sv[0] - 60, y: P.sv[1] + 120 }, '<').to(tip, { opacity: 1, duration: .25 }, '<.15'); go(tip, P.sv, '<', .75); tap(tip, '.sv');
    tl.set(q('.ur.new'), { opacity: 1 }).set(q('.fab'), { opacity: 0 }).to(q('.form'), { xPercent: -100, duration: .6, ease: E }, '-=.3').to(q('.users'), { xPercent: 0, duration: .6, ease: E }, '<').to(tip, { opacity: 0, duration: .2 }, '<').to(cam, look([200, 260], 1.08, .8), '<')
      .from(q('.ur.new'), { height: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, duration: .5 }, '<.35').fromTo(q('.snack'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .5 }, '<.1').to({}, { duration: 1 });
    /* ٥: الاسم وكلمة المرور يخرجان من البرنامج ويدخلان في الصفحة */ mark();
    const row = [200 + 1.08 * (P.row[0] - 200), 260 + 1.08 * (P.row[1] - 260)];
    tl.fromTo('.tut .chip', { xPercent: -50, yPercent: -50, x: row[0], y: row[1], scale: .4, opacity: 0 }, { opacity: 1, scale: 1, x: (n) => (n ? 128 : 272), y: row[1] + 62, duration: .7, ease: 'back.out(1.4)' })
      .to(q('.ph'), { y: 560, duration: .9, ease: 'power3.in' }, '-=.15').fromTo(pw, { y: 540, visibility: 'hidden' }, { y: 0, visibility: 'visible', duration: 1, ease: 'power3.out' }, '-=.35').to('.tut .chip', { y: 466, x: (n) => (n ? 128 : 272), duration: .9, ease: E }, '<-.2');
    tl.set(t2, { x: W.c[0] - 40, y: W.c[1] + 60, opacity: 0 }).to(t2, { opacity: 1, duration: .2 }); go(t2, [W.c[0] - 30, W.c[1] + 8], '<', .5); tap(t2); focus('.w-c', 1, '<'); tl.to(t2, { opacity: 0, duration: .2 }, '<.2'); type('.w-c', '<.1', .13); focus('.w-c', 0, '+=.25');
    [['.cn', 'n'], ['.cp', 'p']].forEach(([c, k], n) => { tl.to('.tut ' + c, { x: at[0] + W[k][0], y: at[1] + W[k][1], duration: .7, ease: E }, n ? '-=.45' : '<').to('.tut ' + c, { opacity: 0, scale: .8, duration: .2 }, '>-.08').set(q(`.w-${k} i`), { opacity: 1 }, '<').fromTo(q('.w-' + k), { boxShadow: '0 0 0 2px #15bc29' }, { boxShadow: '0 0 0 1px #d4dacd', duration: .6, immediateRender: false }, '<'); });
    tl.set(t2, { x: W.b[0] + 60, y: W.b[1] + 50 }).to(t2, { opacity: 1, duration: .2 }); go(t2, off(W.b, -46, 10), '<', .5); tap(t2, '.wb'); tl.to(t2, { opacity: 0, duration: .2 }, '<.25');
    tl.to(q('.lc'), { y: -24, opacity: 0, duration: .35, ease: 'power2.in' }).fromTo(q('.mg'), { opacity: 0 }, { opacity: 1, duration: .3 }).from(q('.mc>div'), { y: 26, opacity: 0, stagger: .07, duration: .55 }, '<').to({}, { duration: .8 });
    marks.push(tl.duration());
  };

  /* ───── الخطوات ───── */
  let playing = false, cur = -1; const lis = $$('li', dlg), pr = $$('.pr i', dlg);
  function paint() {
    const t = tl.time(); let n = 0; while (n < 4 && t >= marks[n + 1] - .001) n++;
    pr.forEach((e, k) => { e.style.transform = `scaleX(${k < n ? 1 : k > n ? 0 : Math.min(1, (t - marks[k]) / (marks[k + 1] - marks[k]))})`; });
    if (n !== cur) { cur = n; lis.forEach((l, k) => { l.classList.toggle('now', k === n); l.classList.toggle('done', k < n); $('button', l).toggleAttribute('aria-current', k === n); }); }
  }
  const label = () => { $('#tpl').textContent = playing ? 'إيقاف' : tl && tl.progress() === 1 ? 'إعادة' : 'متابعة'; };
  const play = (on) => { playing = on; on ? (tl.progress() === 1 ? tl.restart() : tl.play()) : tl.pause(); label(); };
  /* عند تعطيل الحركة في الجهاز: نعرض نهاية كل خطوة ثابتة */
  const jump = (n) => { if (!tl) return; if (calm) { tl.pause(marks[n + 1] - (n < 4 ? .02 : 0)); paint(); } else { tl.time(marks[n]); paint(); play(true); } };
  lis.forEach((l, n) => { $('button', l).onclick = () => jump(n); });
  $('#tpl').onclick = () => tl && play(!playing); if (calm) $('#tpl').hidden = true;
  const code = $('#code');
  $('#tgo').onclick = () => { dlg.close(); code.focus(); }; $('.tx-x', dlg).onclick = () => dlg.close();
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { if (tl) { tl.pause(); playing = false; } });
  document.addEventListener('visibilitychange', () => { if (tl && dlg.open && playing) document.hidden ? tl.pause() : tl.play(); });

  const load = () => window.gsap ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/js/gsap.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  window.openHelp = async () => {
    dlg.showModal(); fit(); lis.forEach((l, k) => l.classList.toggle('now', !k)); cur = -1;
    try { await load(); await document.fonts.ready; } catch { dlg.classList.add('still'); return; }   /* بلا حركة: تبقى الخطوات مكتوبة */
    if (!dlg.open) return; if (!tl) build(); jump(0);
  };
})();
