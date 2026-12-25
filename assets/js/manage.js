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
  function leave(msg = '') { me = null; sessionStorage.removeItem(KEY); fams = null; saved = null; draft = {}; bar(); show(false); view.innerHTML = ''; $('#lerr').textContent = msg; $('#pass').value = ''; ($('#code').value ? $('#pass') : $('#code')).focus(); }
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
    in: '<svg class="go-in" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.500 4.500L7 10l5.500 5.500"/></svg>',
    back: '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h14M12 5l6 6-6 6"/></svg>',
    find: '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9.500" cy="9.500" r="6.500"/><path d="M14.500 14.500L19 19"/></svg>',
    heart: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.500S3.500 15.300 3.500 9.300A4.700 4.700 0 0 1 12 6.600a4.700 4.700 0 0 1 8.500 2.700c0 6-8.500 11.200-8.500 11.200z"/></svg>',
    cart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.200"/><circle cx="18" cy="20" r="1.200"/><path d="M2 3h3l2.600 12h11L21 7H6"/></svg>' };
  const pic = (o, k) => /^https:\/\//.test(o.imageUrl || '') ? `<span class="th"><img src="${esc(o.imageUrl)}" data-alt="${esc(o.imageUrlLegacy)}" data-k="${k}" alt="" loading="lazy" decoding="async"></span>` : `<span class="th">${ic[k]}</span>`;
  view.addEventListener('error', (e) => { const i = e.target; if (i.tagName !== 'IMG') return; if (i.dataset.alt) { i.src = i.dataset.alt; i.dataset.alt = ''; } else i.parentNode.innerHTML = ic[i.dataset.k]; }, true);
  const sw = (on, label, data, off) => `<button class="sw" type="button" role="switch" aria-checked="${on}" aria-label="${esc(label)}" ${data} ${off ? 'disabled' : ''}><i></i><span>${on ? 'ظاهر' : 'مخفي'}</span></button>`;
  const fam = (id) => fams.find((f) => String(f.id) === String(id));
  const over = (f) => { for (let p = f.parentId && fam(f.parentId); p; p = p.parentId && fam(p.parentId)) if (p.hidden) return p; return null; };
  const famRow = (f) => { const up = over(f), kids = fams.filter((x) => x.parentId === f.id).length;
    return `<li class="row ${f.hidden || up ? 'off' : ''}"><a href="#family-${f.id}">${pic(f, 'dir')}<span class="tx"><b>${esc(f.name)}</b><small>${up ? `مخفية مع «${esc(up.name)}»` : (kids ? nF(kids) + (f.count ? '، ' : '') : '') + (f.count || !kids ? nP(f.count) : '')}</small></span>${ic.in}</a>${sw(!f.hidden && !up, 'إظهار عائلة ' + f.name, `data-f="${f.id}"`, !!up)}</li>`; };
  const prodRow = (p) => `<li class="row ${p.hidden ? 'off' : ''}"><div>${pic(p, 'box')}<span class="tx"><b>${esc(p.name)}</b><small>${p.price > 0 ? money(p.price, val('unit')) : 'بلا سعر'}</small></span></div>${sw(!p.hidden, 'إظهار ' + p.name, `data-p="${esc(p.uuid)}"`)}</li>`;

  let seq = 0, prods = [];
  const loadProds = async (q, at) => {
    const my = ++seq, box = $('#pl'); if (!at) { prods = []; box.innerHTML = '<p class="wait">جاري تحميل المنتجات…</p>'; } else $('#more').disabled = true;
    try {
      const d = await call(`products?all=1&limit=${PAGE}&offset=${at}${q}`); if (my !== seq || !box.isConnected) return;
      prods = prods.concat(d.products); const ul = $('.list', box);
      if (!prods.length) box.innerHTML = `<p class="none">${q.startsWith('&q') ? 'لا يوجد منتج بهذا الاسم.' : 'لا توجد منتجات هنا مباشرة.'}</p>`;
      else { if (ul) ul.insertAdjacentHTML('beforeend', d.products.map(prodRow).join('')); else box.innerHTML = `<p class="cap">${nP(d.total)}</p><ul class="list">${d.products.map(prodRow).join('')}</ul>`;
        $('.more', box)?.remove(); if (prods.length < d.total && d.products.length) { box.insertAdjacentHTML('beforeend', '<div class="more"><button class="btn line" id="more" type="button">عرض المزيد</button></div>'); $('#more').onclick = () => loadProds(q, prods.length); } }
    } catch (x) { if (my !== seq || !box.isConnected) return; if (at) { $('#more').disabled = false; toast(x.message, true); } else { box.innerHTML = `<p class="none">${esc(x.message)}</p><div class="more"><button class="btn line" type="button">إعادة المحاولة</button></div>`; $('button', box).onclick = () => loadProds(q, 0); } }
  };
  const items = (id) => {
    seq++; const f = id && id !== 'all' ? fam(id) : null; if (id && id !== 'all' && !f) { location.replace('#items'); return; }
    if (!id) {
      const roots = fams.filter((x) => x.parentId == null);
      view.innerHTML = `<div class="find">${ic.find}<input type="search" id="q" placeholder="ابحث عن منتج" aria-label="ابحث عن منتج" autocomplete="off"></div><div id="tree"><ul class="list">${roots.map(famRow).join('')}<li class="row"><a href="#all">${pic({}, 'box')}<span class="tx"><b>كل المنتجات</b><small>${nP(total)}</small></span>${ic.in}</a></li></ul><p class="foot">ما تخفيه هنا يختفي من موقع متجرك ومن تطبيق زبائنك خلال دقائق، ويبقى كما هو في برنامج الحاسوب والهاتف.</p></div><div id="pl"></div>`;
      let t; $('#q').addEventListener('input', (e) => { clearTimeout(t); const q = e.target.value.trim(); $('#tree').hidden = !!q; if (!q) { seq++; $('#pl').innerHTML = ''; } else t = setTimeout(() => loadProds('&q=' + encodeURIComponent(q), 0), 300); });
      return;
    }
    const kids = f ? fams.filter((x) => x.parentId === f.id) : [], up = f && (f.hidden ? f : over(f));
    view.innerHTML = `<div class="crumb"><a href="${f?.parentId ? '#family-' + f.parentId : '#items'}" aria-label="رجوع">${ic.back}</a><h2>${f ? esc(f.name) : 'كل المنتجات'}</h2>${f ? sw(!up, 'إظهار عائلة ' + f.name, `data-f="${f.id}"`, !!over(f)) : ''}</div>${up ? `<p class="tip">${up === f ? 'هذه العائلة مخفية' : `هذه العائلة مخفية مع «${esc(up.name)}»`}، وكل ما بداخلها لا يظهر للزبون.</p>` : ''}${kids.length ? `<ul class="list">${kids.map(famRow).join('')}</ul>` : ''}<div id="pl"></div>`;
    loadProds(f ? '&family=' + encodeURIComponent(f.name) : '', 0);
  };
  const busy = new Set();
  view.addEventListener('click', async (e) => {
    const b = e.target.closest('.sw[data-f],.sw[data-p]'); if (!b) return;
    const isF = 'f' in b.dataset, key = isF ? b.dataset.f : b.dataset.p, o = isF ? fam(key) : prods.find((p) => p.uuid === key); if (!o || busy.has(key)) return;
    const paint = () => { const at = scrollY; if (isF) repaintFam(); else { const li = b.closest('.row'); li.classList.toggle('off', o.hidden); b.setAttribute('aria-checked', !o.hidden); b.lastChild.textContent = o.hidden ? 'مخفي' : 'ظاهر'; } scrollTo(0, at); };
    const v = !o.hidden; o.hidden = v; busy.add(key); paint();
    try { await call('categories', { action: 'setHidden', kind: isF ? 'family' : 'product', key, uuid: isF ? o.uuid : '', value: v }); toast(v ? `أُخفي «${o.name}» عن الزبائن` : `«${o.name}» ظاهر للزبائن`); }
    catch (x) { o.hidden = !v; if (me) { paint(); toast(x.message, true); } } finally { busy.delete(key); }
  });
  /* بعد تبديل عائلة: نعيد رسم العائلات فقط ونُبقي المنتجات المحمّلة مكانها */
  const repaintFam = () => {
    const id = location.hash.match(/^#family-(\d+)/)?.[1], foc = document.activeElement?.dataset?.f;
    if (!id) { const ul = $('#tree .list'), last = ul.lastElementChild; ul.innerHTML = fams.filter((x) => x.parentId == null).map(famRow).join(''); ul.append(last); }
    else { const f = fam(id), up = f.hidden ? f : over(f), c = $('.crumb .sw'); c.outerHTML = sw(!up, 'إظهار عائلة ' + f.name, `data-f="${f.id}"`, !!over(f)); $('.tip')?.remove();
      if (up) $('.crumb').insertAdjacentHTML('afterend', `<p class="tip">${up === f ? 'هذه العائلة مخفية' : `هذه العائلة مخفية مع «${esc(up.name)}»`}، وكل ما بداخلها لا يظهر للزبون.</p>`);
      const ul = $('#view > .list'); if (ul) ul.innerHTML = fams.filter((x) => x.parentId === f.id).map(famRow).join(''); }
    if (foc) $(`.sw[data-f="${foc}"]`)?.focus({ preventScroll: true });
  };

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
    view.innerHTML = `<section class="pane"><h2>وسائل التواصل</h2><p>تظهر لزبائنك في تطبيق المتجر.</p>${SOC.map(([k, t, ph, ty]) => `<div class="soc" data-k="${k}"><div><label for="s-${k}">${t}</label><input id="s-${k}" data-s="${k}" type="text" inputmode="${ty}" placeholder="${ph}" value="${esc(val(`soc.${k}.v`))}" autocomplete="off" spellcheck="false"><p class="no" role="alert"></p></div>${sw(val(`soc.${k}.on`), 'إظهار ' + t, `data-t="soc.${k}.on"`)}</div>`).join('')}</section>
      <section class="pane"><h2>أين تظهر؟</h2>${[['drawer', 'في القائمة الجانبية'], ['login', 'في شاشة الدخول']].map(([k, t]) => `<div class="chk"><span>${t}</span>${sw(val('show.' + k), t, `data-t="show.${k}"`)}</div>`).join('')}</section>`;
  };
  view.addEventListener('click', (e) => { const b = e.target.closest('.sw[data-t]'); if (b) { const v = !val(b.dataset.t); set(b.dataset.t, v); flip(b, v); } });

  /* ───── السعر ───── */
  const price = () => {
    view.innerHTML = `<fieldset class="units"><legend class="cap" style="margin-top:0;padding:0">كيف يظهر السعر للزبون؟</legend>${[['dinar', 'بالدينار'], ['centime', 'بالسنتيم']].map(([u, t]) => `<label class="unit"><input type="radio" name="unit" value="${u}" ${val('unit') === u ? 'checked' : ''}><b>${t}</b><strong>${money(1500, u)}</strong></label>`).join('')}</fieldset><p class="foot">يتغيّر العرض فقط. الأسعار والفواتير والطلبيات في برنامجك تبقى بالدينار.</p>`;
  };

  /* ───── التنقّل ───── */
  const tab = () => { const h = location.hash; return /^#(colors|social|price)$/.test(h) ? h.slice(1) : 'items'; };
  const render = () => {
    if (!me || !fams) return; const t = tab(), h = location.hash; view.onclick = null;
    $$('.tabs a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + t));
    if (t === 'colors') colors(); else if (t === 'social') social(); else if (t === 'price') price(); else items(h === '#all' ? 'all' : h.match(/^#family-(\d+)/)?.[1]);
  };
  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
  const start = async () => {
    show(true); view.innerHTML = '<p class="wait">جاري تحميل متجرك…</p>';
    try {
      const [c, s, st] = await Promise.all([call('categories?all=1'), call('site-settings'), call('store').catch(() => ({}))]);
      fams = c.families; total = c.products ?? 0; saved = s.settings || {}; draft = {}; $('#sname').textContent = st.name || 'متجري'; render();
    } catch (x) { if (!me) return; view.innerHTML = `<p class="none">${esc(x.message)}</p><div class="more"><button class="btn line" type="button">إعادة المحاولة</button></div>`; $('.more button').onclick = start; }
  };
  if (me?.token) start(); else { show(false); $('#code').focus({ preventScroll: true }); }
})();
