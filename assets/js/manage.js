/* ─────────────────────────────────────────────
   إدارة متجري
   نفس حساب لوحة التحكم SOFT ADMIN MANAGER ونفس خادم المتجر (bigwebstore):
     auth            الدخول: كود المتجر + المستخدم + كلمة المرور (صلاحية إدارة الموقع)
     categories      العائلات، وإخفاء عائلة أو منتج عن الزبون
     products        منتجات كل عائلة
     site-settings   الألوان (theme) والتواصل (social) ووحدة السعر (priceUnit)
   كلمة المرور لا تُحفظ. رمز الدخول يبقى في هذا التبويب فقط ويُمحى بإغلاقه.
   ───────────────────────────────────────────── */
(() => {
  const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'store-api/' : 'https://www.bigsoft.top/api/';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const KEY = 'bs-manage', PAGE = 60, view = $('#view');

  /* ───── الخادم ───── */
  let me = null; try { me = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
  const call = async (path, body, slug) => {
    let r, d = null;
    try {
      r = await fetch(API + path, { method: body ? 'POST' : 'GET', cache: 'no-store', signal: AbortSignal.timeout(25000), body: body && JSON.stringify(body),
        headers: { ...(body && { 'Content-Type': 'application/json' }), ...(me && !slug && { Authorization: 'Bearer ' + me.token }), ...(slug && { 'x-store-slug': slug }) } });
    } catch { throw new Error('تعذّر الاتصال بخادم المتجر. تحقّق من الإنترنت وأعد المحاولة.'); }
    try { d = await r.json(); } catch {}
    if (r.ok && d) return d;
    if (r.status === 401 && me) { leave('انتهت مدة الدخول. ادخل من جديد.'); throw new Error('انتهت مدة الدخول'); }
    throw new Error(d?.error || 'حدث خطأ في خادم المتجر. أعد المحاولة بعد قليل.');
  };

  let tt; const toast = (m, no) => { const t = $('#toast'); t.textContent = m; t.className = 'toast on' + (no ? ' no' : ''); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), no ? 5000 : 2200); };
  const count = (n, [one, two, few, many]) => n === 1 ? one : n === 2 ? two : `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : n % 100 > 10 ? many : few === 'منتجات' ? 'منتج' : 'عائلة'}`;
  const nP = (n) => n ? count(n, ['منتج واحد', 'منتجان', 'منتجات', 'منتجاً']) : 'بلا منتجات';
  const nF = (n) => count(n, ['عائلة واحدة', 'عائلتان', 'عائلات', 'عائلة']);
  const num = (n) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 2 }).replace(/[\u202f\u00a0]/g, ' ');
  const money = (v, u) => u === 'centime' ? `<bdi>${num(Math.round(v * 100))}</bdi> سنتيم` : `<bdi>${num(v)}</bdi> دج`;

  /* ───── الدخول والخروج ───── */
  const show = (inside) => { $('#login').hidden = inside; $('#app').hidden = !inside; $('#out').hidden = !inside; $('#back').hidden = inside; };
  function leave(msg = '') { me = null; sessionStorage.removeItem(KEY); fams = null; V = null; got.clear(); at.clear(); saved = null; draft = {}; bar(); show(false); view.innerHTML = ''; $('#lerr').textContent = msg; $('#pass').value = ''; if ($('#pass').type === 'text') $('#eye').click(); ($('#code').value ? $('#pass') : $('#code')).focus(); }
  $('#eye').onclick = (e) => { const p = $('#pass'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; e.target.textContent = on ? 'إخفاء' : 'إظهار'; e.target.setAttribute('aria-pressed', on); };
  $('#lf').addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = $('#code').value.trim(), user = $('#user').value.trim(), pass = $('#pass').value, er = $('#lerr'), go = $('#lgo');
    const miss = [['#code', code], ['#user', user], ['#pass', pass]].filter((x) => !x[1]); $$('#lf input').forEach((i) => i.classList.remove('bad'));
    if (miss.length) { miss.forEach((x) => $(x[0]).classList.add('bad')); $(miss[0][0]).focus(); er.textContent = 'املأ الحقول الثلاثة.'; return; }
    er.textContent = ''; go.disabled = true; go.textContent = 'جاري الدخول…';
    try {
      const d = await call('auth', { username: user, password: pass, storeId: code, role: 'admin' }, encodeURIComponent(code));
      if (!d.token) throw new Error('حدث خطأ في خادم المتجر. أعد المحاولة بعد قليل.');
      me = { token: d.token, code, name: d.customer?.name || user }; sessionStorage.setItem(KEY, JSON.stringify(me)); $('#pass').value = '';
      await start();
    } catch (x) { er.textContent = x.message; } finally { go.disabled = false; go.textContent = 'دخول'; }
  });
  /* الشرح المتحرك يُحمَّل عند أول ضغطة فقط */
  $('#how').onclick = async (e) => {
    const b = e.currentTarget; if (window.openHelp) return openHelp(); b.disabled = true;
    const add = (f) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `assets/js/${f}.js`; s.onload = ok; s.onerror = no; document.body.append(s); });
    try { await add('manage-app'); await add('manage-help'); openHelp(); } catch { toast('تعذّر تحميل الشرح. تحقّق من الإنترنت.', true); } b.disabled = false;
  };
  $('#out').onclick = () => { if (dirty() && !confirm('لديك تغييرات لم تُحفظ. هل تخرج دون حفظها؟')) return; leave(); };

  /* ───── الإعدادات: مسودّة تُحفظ دفعة واحدة ───── */
  let saved = null, draft = {}, fams = null, total = 0;
  const DEF = '#ed5a1a';
  const norm = (s) => { const t = s?.theme || {}, p = t.primary || DEF; return { primary: p, primaryDark: t.primaryDark || '#c94a14', primaryLight: t.primaryLight || '#ff7c3e', priceColor: t.priceColor || p, orderBtnColor: t.orderBtnColor || p, cartBtnColor: t.cartBtnColor || p, favColor: t.favColor || '#e0245e' }; };
  const SOC = [['callUs', 'رقم الهاتف', '0555 12 34 56', 'tel'], ['whatsapp', 'واتساب', '0555 12 34 56 أو رابط', 'text'], ['telegram', 'تيليغرام', '@username أو رقم', 'text'], ['facebook', 'فيسبوك', 'facebook.com/…', 'url'], ['instagram', 'إنستغرام', 'instagram.com/…', 'url']];
  const base = (k) => {
    const [g, n] = k.split('.');
    if (g === 'theme') return norm(saved)[n];
    if (g === 'unit') return saved?.priceUnit === 'centime' ? 'centime' : 'dinar';
    const s = saved?.social || {};
    if (g === 'show') return s.display?.[n] !== false;
    const m = s[n] || {}; return k.endsWith('.on') ? m.enabled === true : String(m.value ?? m.phone ?? m.url ?? '').trim();
  };
  const val = (k) => k in draft ? draft[k] : base(k);
  const dirty = () => Object.keys(draft).some((k) => draft[k] !== base(k));
  const set = (k, v) => { draft[k] = v; if (v === base(k)) delete draft[k]; bar(); };
  function bar() { $('#bar').hidden = !dirty(); }
  addEventListener('beforeunload', (e) => { if (dirty()) e.preventDefault(); });
  $('#undo').onclick = () => { draft = {}; bar(); render(); };

  /* ما يكتبه التاجر → ما يفهمه تطبيق الزبائن. يعيد null إن كان غير صالح */
  const fix = (k, raw) => {
    const v = raw.trim(); if (!v) return '';
    const dg = v.replace(/[^\d]/g, ''), phone = /^[+\d][\d\s().-]{7,}$/.test(v);
    if (k === 'callUs') return phone ? v.replace(/[^\d+]/g, '') : null;
    if (k === 'whatsapp' && phone) return 'https://wa.me/' + (/^0\d{9}$/.test(dg) ? '213' + dg.slice(1) : dg.replace(/^00/, ''));
    if (k === 'telegram' && !/[/.]/.test(v)) return phone || /^@?\w{4,}$/.test(v) ? v.replace(/\s/g, '') : null;
    const u = /^https?:\/\//i.test(v) ? v : 'https://' + v.replace(/^\/+/, '');
    try { const h = new URL(u).hostname, ok = { whatsapp: /(^|\.)(wa\.me|whatsapp\.com|wa\.link)$/, telegram: /(^|\.)(t\.me|telegram\.me)$/, facebook: /(^|\.)(facebook\.com|fb\.com|fb\.me)$/, instagram: /(^|\.)(instagram\.com|instagr\.am)$/ }[k]; return ok.test(h) ? u : null; } catch { return null; }
  };

  $('#save').onclick = async () => {
    const bad = SOC.filter(([k]) => { const v = val(`soc.${k}.v`), f = fix(k, v); return f === null || (val(`soc.${k}.on`) && !f); });
    if (bad.length && Object.keys(draft).some((k) => k.startsWith('soc.'))) {
      if (tab() !== 'social') { location.hash = '#social'; await new Promise((r) => setTimeout(r, 60)); }
      $$('.soc').forEach((r) => { const b = bad.some((x) => x[0] === r.dataset.k), v = $('input', r).value.trim(); r.classList.toggle('bad', b); $('.no', r).textContent = b ? (v ? (r.dataset.k === 'callUs' ? 'اكتب رقم هاتف صحيحاً.' : 'هذا الرابط غير صحيح.') : 'اكتبه أولاً، أو أطفئ المفتاح.') : ''; });
      return $('.soc.bad input')?.focus();
    }
    const b = $('#save'); b.disabled = true; b.textContent = 'جاري الحفظ…';
    try {
      /* نقرأ آخر نسخة ثم نغيّر ما تغيّر هنا فقط: لوحات أخرى تكتب في نفس الإعدادات */
      const s = (await call('site-settings')).settings || {}; delete s.guestPriceTier;
      const keys = Object.keys(draft), th = keys.filter((k) => k.startsWith('theme.'));
      if (th.length) { s.theme = { ...s.theme }; for (const k of th) s.theme[k.slice(6)] = draft[k]; }
      if ('unit' in draft) s.priceUnit = draft.unit;
      if (keys.some((k) => /^(soc|show)\./.test(k))) {
        const o = { ...s.social }; for (const [k] of SOC) if (keys.some((x) => x.startsWith(`soc.${k}.`))) o[k] = { ...o[k], enabled: val(`soc.${k}.on`), value: fix(k, val(`soc.${k}.v`)) };
        if (keys.some((k) => k.startsWith('show.'))) o.display = { ...o.display, drawer: val('show.drawer'), login: val('show.login') };
        s.social = o;
      }
      await call('site-settings', { settings: s }); saved = s; draft = {}; bar(); render(); toast('تم الحفظ');
    } catch (x) { toast(x.message, true); } finally { b.disabled = false; b.textContent = 'حفظ'; }
  };

  /* ───── السلعة ───── */
  const ic = { box: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.300v9.400L12 21l-8-4.300V7.300zM4 7.300l8 4.400 8-4.400M12 11.700V21"/></svg>',
    dir: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 18.500v-13h6.500l2 2.500H21v10.500z"/></svg>',
    back: '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h14M12 5l6 6-6 6"/></svg>',
    find: '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9.500" cy="9.500" r="6.500"/><path d="M14.500 14.500L19 19"/></svg>',
    heart: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.500S3.500 15.300 3.500 9.300A4.700 4.700 0 0 1 12 6.600a4.700 4.700 0 0 1 8.500 2.700c0 6-8.500 11.200-8.500 11.200z"/></svg>',
    cart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.200"/><circle cx="18" cy="20" r="1.200"/><path d="M2 3h3l2.600 12h11L21 7H6"/></svg>' };
  const pic = (o, k) => /^https:\/\//.test(o.imageUrl || '') ? `<span class="th"><img src="${esc(o.imageUrl)}" data-alt="${esc(o.imageUrlLegacy)}" data-k="${k}" alt="" loading="lazy" decoding="async"></span>` : `<span class="th">${ic[k]}</span>`;
  view.addEventListener('error', (e) => { const i = e.target; if (i.tagName !== 'IMG') return; if (i.dataset.alt) { i.src = i.dataset.alt; i.dataset.alt = ''; } else i.parentNode.innerHTML = ic[i.dataset.k]; }, true);
  const sw = (on, label, data, off) => `<button class="sw" type="button" role="switch" aria-checked="${on}" aria-label="${esc(label)}" ${data} ${off ? 'disabled' : ''}><i></i><span>${on ? 'ظاهر' : 'مخفي'}</span></button>`;
  const fam = (id) => fams.find((f) => String(f.id) === String(id));
  const over = (f) => { for (let p = f.parentId && fam(f.parentId); p; p = p.parentId && fam(p.parentId)) if (p.hidden) return p; return null; };
  const nested = (f) => fams.filter((x) => x.parentId === f.id);
  /* حالة المربع: مخفي أم ظاهر، والسطر الصغير تحته */
  const look = (o, isF) => {
    if (!isF) return { off: o.hidden, on: !o.hidden, sub: o.price > 0 ? money(o.price, val('unit')) : 'بلا سعر' };
    const up = over(o), kids = nested(o).length;
    return { off: o.hidden || !!up, on: !o.hidden && !up, lock: !!up, sub: up ? 'مخفية مع «' + esc(up.name) + '»' : (kids ? nF(kids) + (o.count ? '، ' : '') : '') + (o.count || !kids ? nP(o.count) : '') };
  };
  const card = (o) => {
    if (o.all) return `<li class="card fam"><a href="#all">${pic({}, 'box')}<b>كل المنتجات</b></a><div class="ft"><small>${nP(total)}</small></div></li>`;
    const isF = 'parentId' in o, l = look(o, isF), n = `<b title="${esc(o.name)}">${esc(o.name)}</b>`;
    return `<li class="card ${isF ? 'fam' : ''} ${l.off ? 'off' : ''}">${isF ? `<a href="#family-${o.id}">${pic(o, 'dir')}${n}</a>` : `<div class="in">${pic(o, 'box')}${n}</div>`}<div class="ft"><small>${l.sub}</small>${sw(l.on, (isF ? 'إظهار عائلة ' : 'إظهار ') + o.name, isF ? `data-f="${o.id}"` : `data-p="${esc(o.uuid)}"`, l.lock)}</div></li>`;
  };

  /* ───── صفحات من المربعات: عددها بقدر ما تسعه الشاشة، بلا سحب طويل ─────
     المنتجات تُجلب ستين ستين وتُقسَّم هنا، فالتنقّل بين الصفحات لا يطلب من الخادم إلا عند الحاجة */
  let seq = 0, V = null, got = new Map(), pages = 1, per = 12;
  const at = new Map();                                   /* آخر صفحة وقف عندها في كل عائلة */
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const measure = () => {
    const g = $('#grid'), st = getComputedStyle(g), gap = parseFloat(st.columnGap), h = parseFloat(st.gridAutoRows), cols = st.gridTemplateColumns.split(' ').length;
    const rows = Math.min(5, Math.max(innerWidth <= 820 ? 3 : 2, Math.floor((innerHeight - g.getBoundingClientRect().top - scrollY - 84 + gap) / (h + gap))));
    per = cols * rows; return rows * (h + gap) - gap;
  };
  const need = async (q, a, b) => {
    let c = got.get(q); if (!c) got.set(q, c = { total: null, rows: [], chunks: new Set() });
    for (let i = Math.floor(a / PAGE); i <= Math.floor(Math.max(a, b - 1) / PAGE); i++) {
      if (c.chunks.has(i) || (c.total !== null && i * PAGE >= c.total)) continue;
      const d = await call(`products?all=1&limit=${PAGE}&offset=${i * PAGE}${q}`); c.total = d.total; d.products.forEach((p, k) => { c.rows[i * PAGE + k] = p; }); c.chunks.add(i);
    }
    return c;
  };
  const draw = async (dir = 0) => {
    const g = $('#grid'), v = V; if (!g || !v) return; const my = ++seq, tall = measure(), n = v.fixed.length;
    let p = at.get(v.key) || 1; const from = () => (p - 1) * per;
    let c = v.q === null ? { total: 0, rows: [] } : got.get(v.q);
    const ready = () => { if (!c || c.total === null) return false; for (let i = Math.max(0, from() - n); i < Math.min(c.total, from() + per - n); i++) if (!c.rows[i]) return false; return true; };
    if (!ready()) {
      g.style.minHeight = ''; g.innerHTML = v.fixed.slice(from(), from() + per).map(card).join('') + '<li class="card wait-c"></li>'.repeat(Math.max(1, Math.min(per, per - Math.max(0, n - from()))));
      try { c = await need(v.q, Math.max(0, from() - n), Math.max(1, from() + per - n)); } catch (x) {
        if (my !== seq || !g.isConnected) return; $('#pg').innerHTML = ''; g.innerHTML = `<li class="none">${esc(x.message)}<br><button class="btn line" type="button">إعادة المحاولة</button></li>`; $('.none button', g).onclick = () => draw(); return;
      }
      if (my !== seq || !g.isConnected) return;
    }
    const all = n + c.total; pages = Math.max(1, Math.ceil(all / per)); if (p > pages) { at.set(v.key, pages); return draw(dir); }
    v.shown = v.fixed.slice(from(), from() + per).concat(c.rows.slice(Math.max(0, from() - n), Math.max(0, from() + per - n)));
    g.innerHTML = v.shown.length ? v.shown.map(card).join('') : `<li class="none">${v.key[0] === '?' ? 'لا توجد نتيجة بهذا الاسم.' : 'لا توجد منتجات في هذه العائلة.'}</li>`;
    g.style.minHeight = pages > 1 ? tall + 'px' : ''; pager(p);
    if (dir && !calm.matches) g.animate([{ opacity: 0, transform: `translateX(${-dir * 36}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const pager = (p) => {
    const nav = $('#pg'), foc = nav.contains(document.activeElement); if (pages < 2) { nav.innerHTML = ''; return; }
    const show = [...new Set([1, p - 1, p, p + 1, pages])].filter((x) => x >= 1 && x <= pages), out = []; let last = 0;
    for (const x of show) { if (x - last === 2) out.push(x - 1); else if (x - last > 2) out.push(0); out.push(x); last = x; }
    nav.innerHTML = `<button type="button" data-g="${p - 1}" class="ar" aria-label="الصفحة السابقة" ${p < 2 ? 'disabled' : ''}>${ic.back}</button>${out.map((x) => x ? `<button type="button" data-g="${x}" aria-label="الصفحة ${x}" ${x === p ? 'aria-current="page"' : ''}>${x}</button>` : '<span>…</span>').join('')}<button type="button" data-g="${p + 1}" class="ar nx" aria-label="الصفحة التالية" ${p >= pages ? 'disabled' : ''}>${ic.back}</button>`;
    if (foc) $('[aria-current]', nav).focus({ preventScroll: true });
  };
  const turn = (p) => {
    const old = at.get(V.key) || 1; if (p < 1 || p > pages || p === old) return; at.set(V.key, p); draw(p > old ? 1 : -1);
    const top = $('#grid').getBoundingClientRect().top; if (top < 70) scrollTo({ top: scrollY + top - 84, behavior: calm.matches ? 'auto' : 'smooth' });
  };
  view.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) turn(+b.dataset.g); });
  /* على الهاتف: سحبة جانبية تقلب الصفحة */
  let tx = 0, ty = 0; view.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  view.addEventListener('touchend', (e) => { if (!V || !$('#grid')?.contains(e.target)) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) turn((at.get(V.key) || 1) + (dx > 0 ? 1 : -1)); }, { passive: true });
  let rz, rw = innerWidth, rh = innerHeight; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => {
    /* شريط عنوان الهاتف يغيّر الارتفاع قليلاً أثناء التصفّح: لا نعيد التقسيم لأجله */
    if (!$('#grid') || !V?.shown || (innerWidth === rw && Math.abs(innerHeight - rh) < 130)) return; rw = innerWidth; rh = innerHeight;
    const first = ((at.get(V.key) || 1) - 1) * per; measure(); at.set(V.key, Math.floor(first / per) + 1); draw(); }, 200); });

  const GRID = '<ul class="grid" id="grid"></ul><nav class="pg" id="pg" aria-label="الصفحات"></nav>';
  const items = (id) => {
    const f = id && id !== 'all' ? fam(id) : null; if (id && id !== 'all' && !f) { location.replace('#items'); return; }
    if (!id) {
      const root = { key: 'root', fixed: [...fams.filter((x) => x.parentId == null), { all: true }], q: null };
      view.innerHTML = `<div class="find">${ic.find}<input type="search" id="q" placeholder="ابحث عن منتج أو عائلة" aria-label="ابحث عن منتج أو عائلة" autocomplete="off"></div>${GRID}<p class="foot">ما تخفيه هنا يختفي من موقع متجرك ومن تطبيق زبائنك خلال دقائق، ويبقى كما هو في برنامج الحاسوب والهاتف.</p>`;
      V = root; draw();
      let t; $('#q').addEventListener('input', (e) => { clearTimeout(t); const q = e.target.value.trim(); if (!q) { V = root; draw(); return; }
        t = setTimeout(() => { V = { key: '?' + q, fixed: fams.filter((x) => x.name.toLowerCase().includes(q.toLowerCase())), q: '&q=' + encodeURIComponent(q) }; at.delete(V.key); draw(); }, 300); });
      return;
    }
    view.innerHTML = `<div class="crumb"><a href="${f?.parentId ? '#family-' + f.parentId : '#items'}" aria-label="رجوع">${ic.back}</a><h2>${f ? esc(f.name) : 'كل المنتجات'}</h2>${f ? sw(true, 'إظهار عائلة ' + f.name, `data-f="${f.id}"`) : ''}</div><p class="tip" id="tip" hidden></p>${GRID}`;
    V = { key: f ? 'f' + f.id : 'all', fam: f, fixed: f ? nested(f) : [], q: f ? '&family=' + encodeURIComponent(f.name) : '' }; sync(); draw();
  };
  /* بعد كل تبديل: نحدّث المربعات الظاهرة في مكانها دون إعادة رسمها */
  const sync = () => {
    const f = V?.fam, up = f && (f.hidden ? f : over(f)), tip = $('#tip');
    if (tip) { tip.hidden = !up; tip.textContent = up ? (up === f ? 'هذه العائلة مخفية' : 'هذه العائلة مخفية مع «' + up.name + '»') + '، وكل ما بداخلها لا يظهر للزبون.' : ''; }
    $$('.sw[data-f],.sw[data-p]', view).forEach((b) => {
      const isF = 'f' in b.dataset, o = isF ? fam(b.dataset.f) : V.shown?.find((p) => p.uuid === b.dataset.p); if (!o) return;
      const l = look(o, isF), c = b.closest('.card'); flip(b, l.on); b.disabled = !!l.lock; if (c) { c.classList.toggle('off', l.off); $('small', c).innerHTML = l.sub; }
    });
  };
  const busy = new Set();
  view.addEventListener('click', async (e) => {
    const b = e.target.closest('.sw[data-f],.sw[data-p]'); if (!b) return;
    const isF = 'f' in b.dataset, key = isF ? b.dataset.f : b.dataset.p, o = isF ? fam(key) : V.shown.find((p) => p.uuid === key); if (!o || busy.has(key)) return;
    const v = !o.hidden; o.hidden = v; busy.add(key); sync();
    try { await call('categories', { action: 'setHidden', kind: isF ? 'family' : 'product', key, uuid: isF ? o.uuid : '', value: v }); toast(v ? `أُخفي «${o.name}» عن الزبائن` : `«${o.name}» ظاهر للزبائن`);
      /* المنتج نفسه قد يكون محمّلاً من عائلة أخرى أو من البحث */
      if (!isF) for (const c of got.values()) for (const p of c.rows) if (p?.uuid === key) p.hidden = v; }
    catch (x) { o.hidden = !v; if (me) { sync(); toast(x.message, true); } } finally { busy.delete(key); }
  });

  /* ───── الألوان ───── */
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (a) => '#' + a.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
  const mix = (h, to, k) => hex(rgb(h).map((x) => x + (to - x) * k));
  const light = (h) => { const [r, g, b] = rgb(h).map((x) => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return 1.05 / (.2126 * r + .7152 * g + .0722 * b + .05) < 2.2; };
  const CL = [['primary', 'اللون الرئيسي', 1], ['orderBtnColor', 'زر الطلب', 1], ['cartBtnColor', 'زر السلة', 1], ['priceColor', 'السعر', 0], ['favColor', 'القلب (المفضّلة)', 0]], SH = [['primaryDark', 'الدرجة الداكنة', 0], ['primaryLight', 'الدرجة الفاتحة', 0]];
  let face = 'web';
  const colors = () => {
    const row = ([k, t]) => `<div class="clr"><input type="color" data-c="${k}" aria-label="${t}"><span>${t}<small></small></span><input class="hex" data-h="${k}" maxlength="7" spellcheck="false" aria-label="${t}، رمز اللون"></div>`;
    view.innerHTML = `<div class="cols"><div><section class="pane"><h2>الموقع والتطبيق</h2><p>لون الشريط العلوي والأزرار في كليهما.</p>${row(CL[0])}</section><section class="pane"><h2>موقع المتجر فقط</h2><p>اضغط على اللون لتغييره.</p>${CL.slice(1).concat(SH).map(row).join('')}</section></div>
      <aside class="pv" aria-label="معاينة"><div class="seg"><button type="button" data-face="web">الموقع</button><button type="button" data-face="app">التطبيق</button></div><div class="mock" aria-hidden="true"><div class="hd"><span>${esc($('#sname').textContent)}</span>${ic.cart}</div><div class="bd"><div class="im">${ic.box.replace('24" height="24', '44" height="44')}<span class="hr">${ic.heart}</span></div><b>ماء معدني 1.5 ل</b><div class="pr">${money(180, val('unit'))}</div><div class="bs"><span></span><span>${ic.cart}</span></div></div></div></aside></div>`;
    paintColors();
    view.onclick = (e) => { const f = e.target.closest('[data-face]'); if (f) { face = f.dataset.face; paintColors(); } };
  };
  const paintColors = () => {
    const c = Object.fromEntries(Object.keys(norm()).map((k) => [k, val('theme.' + k)])), app = face === 'app', m = $('.mock');
    for (const [k, , white] of [...CL, ...SH]) { const i = $(`[data-c="${k}"]`), h = $(`[data-h="${k}"]`); i.value = c[k]; if (document.activeElement !== h) h.value = c[k].toUpperCase(); h.classList.remove('bad'); $('small', i.parentNode).textContent = white && light(c[k]) ? 'لون فاتح: الكتابة البيضاء فوقه صعبة القراءة.' : ''; }
    $('.hd', m).style.background = c.primary; $('.hr', m).style.color = app ? '#e0245e' : c.favColor; $('.pr', m).style.color = app ? mix(c.primary, 0, .22) : c.priceColor;
    const [o, s] = $$('.bs span', m); o.textContent = app ? 'أضف إلى السلة' : 'اضغط للطلب'; o.style.background = app ? c.primary : c.orderBtnColor; s.style.background = c.cartBtnColor; s.hidden = app;
    $$('[data-face]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.face === face));
  };
  const setColor = (k, v) => {
    v = v.toLowerCase(); if (k === 'primary') { const n = norm(saved);
      /* الدرجتان تتبعان اللون الرئيسي، والأزرار والسعر أيضاً ما داموا على لونه */
      const old = val('theme.primary'); for (const x of ['priceColor', 'orderBtnColor', 'cartBtnColor']) if (val('theme.' + x) === old) set('theme.' + x, v === n.primary ? n[x] : v);
      set('theme.primaryDark', v === n.primary ? n.primaryDark : mix(v, 0, .18)); set('theme.primaryLight', v === n.primary ? n.primaryLight : mix(v, 255, .22)); }
    set('theme.' + k, v); paintColors();
  };
  view.addEventListener('input', (e) => {
    const d = e.target.dataset; if (d.c) setColor(d.c, e.target.value);
    else if (d.h) { const v = '#' + e.target.value.trim().replace(/^#/, ''), good = /^#[\da-f]{6}$/i.test(v); if (good) setColor(d.h, v); e.target.classList.toggle('bad', !good); }
    else if (d.s) { set(`soc.${d.s}.v`, e.target.value.trim()); const r = e.target.closest('.soc'); r.classList.remove('bad'); $('.no', r).textContent = ''; if (e.target.value.trim() && !base(`soc.${d.s}.v`)) { set(`soc.${d.s}.on`, true); flip($('.sw', r), true); } }
    else if (e.target.name === 'unit') set('unit', e.target.value);
  });
  view.addEventListener('focusout', (e) => { const k = e.target.dataset?.h; if (k) { e.target.value = val('theme.' + k).toUpperCase(); e.target.classList.remove('bad'); } });

  /* ───── التواصل ───── */
  const flip = (b, on) => { b.setAttribute('aria-checked', on); b.lastChild.textContent = on ? 'ظاهر' : 'مخفي'; };
  const social = () => {
    view.innerHTML = `<div class="cols"><section class="pane"><h2>وسائل التواصل</h2><p>تظهر لزبائنك في تطبيق المتجر.</p>${SOC.map(([k, t, ph, ty]) => `<div class="soc" data-k="${k}"><div><label for="s-${k}">${t}</label><input id="s-${k}" data-s="${k}" type="text" inputmode="${ty}" placeholder="${ph}" value="${esc(val(`soc.${k}.v`))}" autocomplete="off" spellcheck="false"><p class="no" role="alert"></p></div>${sw(val(`soc.${k}.on`), 'إظهار ' + t, `data-t="soc.${k}.on"`)}</div>`).join('')}</section>
      <section class="pane"><h2>أين تظهر؟</h2>${[['drawer', 'في القائمة الجانبية'], ['login', 'في شاشة الدخول']].map(([k, t]) => `<div class="chk"><span>${t}</span>${sw(val('show.' + k), t, `data-t="show.${k}"`)}</div>`).join('')}</section></div>`;
  };
  view.addEventListener('click', (e) => { const b = e.target.closest('.sw[data-t]'); if (b) { const v = !val(b.dataset.t); set(b.dataset.t, v); flip(b, v); } });

  /* ───── السعر ───── */
  const price = () => {
    view.innerHTML = `<fieldset class="units"><legend class="cap" style="margin-top:0;padding:0">كيف يظهر السعر للزبون؟</legend>${[['dinar', 'بالدينار'], ['centime', 'بالسنتيم']].map(([u, t]) => `<label class="unit"><input type="radio" name="unit" value="${u}" ${val('unit') === u ? 'checked' : ''}><b>${t}</b><strong>${money(1500, u)}</strong></label>`).join('')}</fieldset><p class="foot">يتغيّر العرض فقط. الأسعار والفواتير والطلبيات في برنامجك تبقى بالدينار.</p>`;
  };

  /* ───── التنقّل ───── */
  const tab = () => { const h = location.hash; return /^#(colors|social|price)$/.test(h) ? h.slice(1) : 'items'; };
  const render = () => {
    if (!me || !fams) return; seq++; V = null; const t = tab(), h = location.hash; view.onclick = null;
    $$('.tabs a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + t));
    if (t === 'colors') colors(); else if (t === 'social') social(); else if (t === 'price') price(); else items(h === '#all' ? 'all' : h.match(/^#family-(\d+)/)?.[1]);
  };
  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
  const start = async () => {
    show(true); view.innerHTML = '<p class="wait">جاري تحميل متجرك…</p>';
    try {
      const [c, s, st] = await Promise.all([call('categories?all=1'), call('site-settings'), call('store').catch(() => ({}))]);
      got.clear(); fams = c.families; total = c.products ?? 0; saved = s.settings || {}; draft = {}; $('#sname').textContent = st.name || 'متجري'; render();
    } catch (x) { if (!me) return; view.innerHTML = `<p class="none">${esc(x.message)}</p><div class="more"><button class="btn line" type="button">إعادة المحاولة</button></div>`; $('.more button').onclick = start; }
  };
  if (me?.token) start(); else { show(false); $('#code').focus({ preventScroll: true }); }
})();
