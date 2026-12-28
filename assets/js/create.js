/* أنشئ تطبيق متجرك: حساب ← اسم وشعار ← تطبيق جاهز ← لوحة المتجر. والشكل والألوان اختياريان في أي وقت.
   الحساب في account.js، والعائلات والمنتجات في shop.js، وهنا التصميم وتجهيز ملف التطبيق.
   رسم الشاشات في store-view.js. الصور تُجهَّز هنا داخل المتصفح، والخادم يضعها في ملف التطبيق ويوقّعه. */
(() => {
  const V = StoreView, $ = (id) => document.getElementById(id), API = /(github\.io|bigsoft\.top|bigsoftdistribution\.com)$/.test(location.hostname) ? 'https://www.bigsoft.top/demo-app/' : 'demo-app/';
  const UA = navigator.userAgent, ANDROID = /Android/i.test(UA), IOS = /iPhone|iPad|iPod/.test(UA) || (/Mac/.test(UA) && navigator.maxTouchPoints > 1), INAPP = ANDROID && /FBAN|FBAV|Instagram|; wv\)/.test(UA);
  let KEY = ''; const app = $('app'), studio = $('studio'), small = matchMedia('(max-width:900px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const STEPS = ['shop', 'look', 'colors', 'login', 'home', 'items', 'buttons'];

  let d = structuredClone(V.DEFAULTS), src = null, mode = 'contain', own = false; // own: اختار لونه بنفسه، فلا يغيّره الشعار
  let photos = {}, logo = '', lid = 0, step = 'shop', screen = 'home', made = null, born = false, busy = false, past = [], last = ''; // lid: رقم الشعار الحالي، born: أنشأ تطبيقه من قبل

  /* ───── الشعار ───── */
  const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
  const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const lum = (r, g, b) => { const f = (v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };

  /* لون التطبيق من لون الشعار، غامق بما يكفي ليُقرأ عليه النص الأبيض */
  const brand = (d, skip) => {
    const bins = Array.from({ length: 24 }, () => [0, 0, 0, 0]); let ink = 0, vivid = 0;
    for (let i = 0; i < d.length; i += 4) {
      const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]]; if (a < 128) continue; const M = Math.max(r, g, b), m = Math.min(r, g, b), c = M - m, s = M ? c / M : 0;
      if (skip && Math.abs(r - skip[0]) + Math.abs(g - skip[1]) + Math.abs(b - skip[2]) < 40) continue; ink++; if (s < .28 || M < 45) continue; vivid++;
      const h = c ? (M == r ? ((g - b) / c + 6) % 6 : M == g ? (b - r) / c + 2 : (r - g) / c + 4) : 0, B = bins[Math.floor(h * 4) % 24], w = s * (M / 255); B[0] += w; B[1] += r * w; B[2] += g * w; B[3] += b * w;
    }
    if (skip && vivid < ink * .06) { const [r, g, b] = skip, M = Math.max(r, g, b), m = Math.min(r, g, b); if (M - m > 40) return dark(r, g, b); }
    if (!ink || vivid < ink * .04) return '#263238';
    const [w, r, g, b] = bins.reduce((x, y) => y[0] > x[0] ? y : x); return dark(r / w, g / w, b / w);
  };
  const dark = (r, g, b) => { while (1.05 / (lum(r, g, b) + .05) < 4) { r *= .96; g *= .96; b *= .96; } return hex(r, g, b); };

  /* يفهم الصورة: شعار شفاف، أو على خلفية موحّدة (تُقصّ حوافّها)، أو صورة كاملة */
  const study = (img) => {
    const W = img.naturalWidth || 512, H = img.naturalHeight || 512, k = Math.min(1, 1024 / Math.max(W, H)), [c, x] = canvas(W * k, H * k); x.drawImage(img, 0, 0, c.width, c.height);
    const w = c.width, h = c.height, d = x.getImageData(0, 0, w, h).data, at = (px, py) => { const i = (py * w + px) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
    const box = (hit) => { let l = w, t = h, r = -1, b = -1, n = 0; for (let y = 0; y < h; y++) for (let X = 0, i = y * w * 4; X < w; X++, i += 4) if (hit(i)) { n++; if (X < l) l = X; if (X > r) r = X; if (y < t) t = y; if (y > b) b = y; } return r < 0 ? null : { x: l, y: t, w: r - l + 1, h: b - t + 1, n }; };
    const edge = []; for (let i = 0; i < w; i += 2) edge.push(at(i, 0), at(i, h - 1)); for (let i = 0; i < h; i += 2) edge.push(at(0, i), at(w - 1, i));
    let bg, crop, fill = false; const clear = edge.filter((p) => p[3] < 200).length / edge.length;
    if (clear > .05) {
      crop = box((i) => d[i + 3] > 14); if (!crop) return null;
      if (crop.n > crop.w * crop.h * .9 && Math.abs(crop.w / crop.h - 1) < .12) { fill = true; const p = at(crop.x + (crop.w >> 1), crop.y + 2); bg = p; } // أيقونة بزوايا مدوّرة
      else { let s = 0, n = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 128) { s += lum(d[i], d[i + 1], d[i + 2]); n++; } if (n && s / n > .72) { const b = brand(d); bg = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); } else bg = [255, 255, 255]; }
    } else {
      const med = [0, 1, 2].map((j) => edge.map((p) => p[j]).sort((a, b) => a - b)[edge.length >> 1]), near = (p, q) => Math.abs(p[0] - med[0]) + Math.abs(p[1] - med[1]) + Math.abs(p[2] - med[2]) < q;
      bg = med; if (edge.filter((p) => near(p, 60)).length / edge.length > .9) crop = box((i) => !near([d[i], d[i + 1], d[i + 2]], 66)); else fill = true;
      if (!crop) crop = { x: 0, y: 0, w, h };
    }
    return { c, crop, full: { x: 0, y: 0, w, h }, fill, bg: bg.slice(0, 3), color: brand(d, clear > .05 ? null : bg) };
  };

  /* بلا شعار: أول حرف من الاسم بلون التطبيق فوق الأبيض، فيظهر أيضاً فوق الترويسة الملوّنة */
  const letter = (x, size, seen) => {
    const ch = (name().match(/[\p{L}\p{N}]/u) || [''])[0]; x.fillStyle = '#fff'; x.fillRect(0, 0, size, size); x.fillStyle = V.vars(d)['--a'];
    if (ch) { x.font = `700 ${seen * .56}px Readex, Plex, sans-serif`; x.textAlign = 'center'; const m = x.measureText(ch); x.fillText(ch, size / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); return; }
    const k = seen / 24 * .56; x.translate(size / 2 - 12 * k, size / 2 - 12 * k); x.scale(k, k); x.fill(new Path2D('M4 4h16l1.500 6a3 3 0 0 1-1.500 2.600V20H4v-7.400A3 3 0 0 1 2.500 10zM9 20h6v-6H9z'), 'evenodd'); x.setTransform(1, 0, 0, 1, 0, 0);
  };
  /* size: المقاس، seen: الجزء الذي يظهر منه بعد قصّ الهاتف للأيقونة */
  const draw = (size, seen = size, round = 0) => {
    const [c, x] = canvas(size), mid = size / 2;
    if (round) { x.beginPath(); x.roundRect ? x.roundRect(0, 0, size, size, round) : x.rect(0, 0, size, size); x.clip(); }
    if (!src) { letter(x, size, seen); return c; }
    const { c: s, crop, full, bg } = src; x.fillStyle = hex(...bg); x.fillRect(0, 0, size, size);
    const put = (b, w, h) => x.drawImage(s, b.x, b.y, b.w, b.h, mid - w / 2, mid - h / 2, w, h);
    if (mode === 'fill') { const b = src.fill ? (crop.w < full.w ? crop : full) : crop, cover = (z) => { const k = z / Math.min(b.w, b.h); put(b, b.w * k, b.h * k); }; if (seen < size) cover(size); cover(seen < size ? seen * 1.05 : size); }
    else { const k = Math.min(seen * .95 / Math.hypot(crop.w, crop.h), seen * .8 / Math.max(crop.w, crop.h)); put(crop, crop.w * k, crop.h * k); }
    return c;
  };
  const blob = (c, type = 'image/png') => new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(new Error('img')), type, .84));
  const open = async (file) => { const url = URL.createObjectURL(file); try { const im = new Image(); im.src = url; await im.decode(); return im; } finally { setTimeout(() => URL.revokeObjectURL(url), 1e3); } };

  const take = async (file) => {
    if (!file) return;
    try { const s = study(await open(file)); if (!s) throw 0; keep(); src = s; lid = Date.now(); mode = s.fill ? 'fill' : 'contain'; if (!own) { d.c = s.color; d.b = ''; } paint(); }
    catch { toast('تعذّر فتح هذه الصورة. جرّب صورة أخرى.', 1); } finally { $('file').value = ''; }
  };

  /* ───── التعديل والتراجع ───── */
  const snap = () => ({ d: structuredClone(d), src, lid, mode, own, photos: { ...photos } });
  /* key: تعديل متواصل لنفس الشيء (اختيار لون، كتابة) = خطوة تراجع واحدة */
  const keep = (key = '') => { if (key && key === last) return; last = key; past.push(snap()); if (past.length > 60) past.shift(); };
  const set = (k, v, key) => { if (JSON.stringify(d[k]) === JSON.stringify(v)) return; keep(key); d[k] = v; paint(); };
  $('undo').onclick = () => { const p = past.pop(); if (!p) return; last = ''; ({ d, src, lid, mode, own, photos } = p); for (const k of ['hello', 'say']) $(k).value = d[k]; paint(); };

  let timer; const save = () => { clearTimeout(timer); timer = setTimeout(store, 400); }, store = () => {
    if (!KEY) return; clearTimeout(timer); const o = { name: $('name').value, d, mode, own, photos, made, born, lid, logo: null };
    if (src) { const k = Math.min(1, 512 / Math.max(src.c.width, src.c.height)), [c, x] = canvas(src.c.width * k, src.c.height * k); x.drawImage(src.c, 0, 0, c.width, c.height); o.logo = c.toDataURL('image/png'); }
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { try { localStorage.setItem(KEY, JSON.stringify({ ...o, photos: {} })); } catch {} }
  };
  addEventListener('pagehide', () => { if (timer) store(); });
  const restore = async () => {
    let o; try { o = JSON.parse(localStorage.getItem(KEY)); } catch {} if (!o?.d) return;
    d = { ...d, ...o.d }; own = !!o.own; photos = o.photos || {}; $('name').value = o.name || ''; $('hello').value = d.hello; $('say').value = d.say;
    if (d.banner === 'photo' && !photos.banner) d.banner = 'color'; if (d.login === 'photo' && !photos.login) d.login = 'card';
    if (o.logo) try { const im = new Image(); im.src = o.logo; await im.decode(); src = study(im); mode = o.mode; lid = o.lid || 1; } catch {}
    made = o.made || null; born = !!o.born;
  };

  /* ───── الرسم ───── */
  const name = () => $('name').value.replace(/[\u{10000}-\u{10ffff}\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim();
  const okName = () => (name().match(/[\p{L}\p{N}]/gu) || []).length >= 2;
  const view = () => ({ name: name() || 'اسم متجرك', logo, photos });
  /* يبدّل الأجزاء التي تغيّرت وحدها: لا وميض، ومكان التمرير يبقى */
  const patch = (a, b) => {
    const x = [...a.children], y = [...b.children]; if (x.length !== y.length) return a.replaceChildren(...b.childNodes);
    x.forEach((e, i) => { if (e.outerHTML === y[i].outerHTML) return; e.classList.contains('bd') && y[i].classList.contains('bd') ? patch(e, y[i]) : e.replaceWith(y[i]); });
  };
  const bar0 = () => { const dark = V.on(d.c) !== '#ffffff', k = screen === 'login' ? (d.login === 'clean' ? 't k' : dark && d.login !== 'photo' ? 't k' : 't') : d.header === 'white' ? 'w' : ''; return `<div class="bar0 ${k}"${k === 't' ? ' style="color:#fff"' : ''}><b>9:41</b><i></i></div>`; };
  const show = () => {
    for (const [k, v] of Object.entries(V.vars(d))) studio.style.setProperty(k, v);
    const t = document.createElement('div'); t.innerHTML = (small.matches ? '' : bar0()) + V[screen](d, view()); app.dataset.w === screen ? patch(app, t) : app.replaceChildren(...t.childNodes); app.dataset.w = screen;
    for (const b of $('scr').children) b.setAttribute('aria-pressed', b.dataset.w === screen);
  };
  const paint = () => {
    logo = draw(256).toDataURL('image/png'); for (const i of ['icon', 'mimg', 'bimg']) $(i).src = logo; for (const i of ['mname', 'bname']) $(i).textContent = name() || 'اسم متجرك';
    $('fit').hidden = !src; $('ltip').hidden = !!src; $('choose').textContent = src ? 'تغيير الصورة' : 'اختر صورة'; for (const b of $('fit').children) b.setAttribute('aria-pressed', b.dataset.m === mode);
    $('undo').disabled = !past.length;
    show(); panel(); fin(); save();
  };
  const sig = () => { let h = 7; const s = JSON.stringify([name(), d, src ? [mode, lid] : 0, photos.banner?.length, photos.login?.length]); for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) | 0; return h; };
  const ready = () => made && (made.sig === sig() || at === 'get'); // التطبيق الجاهز هو التصميم المعروض الآن

  /* مقاس الهاتف: يملأ المكان، ولا يصغر حتى تصعب رؤيته */
  const fit = () => {
    const { width: w, height: h } = $('hold').getBoundingClientRect(), ph = app.closest('.phn'); if (!h) return; const pad = small.matches ? 10 : 16;
    let k = Math.min(1, (h - pad) / 820, (w - pad) / 411), dh = 820; if (small.matches) { dh = screen === 'login' ? 660 : 560; k = Math.min((h - pad) / dh, (w - pad) / 411); if (k > .66) { k = .66; dh = (h - pad) / k; } }
    ph.style.setProperty('--k', k); ph.style.setProperty('--dh', dh); ph._k = k;
  };
  new ResizeObserver(fit).observe($('hold')); small.addEventListener('change', () => { show(); fit(); });

  /* يظهر الجزء الذي تغيّر: الشاشة المناسبة، ثم التمرير إليه */
  const WHERE = { login: ['login', 'login'], hello: ['login', 'login'], header: ['home', 'header'], order: ['home'], banner: ['home', 'banner'], fam: ['home', 'families'], prod: ['home', 'products'], corner: ['list', 'buy'], buy: ['list', 'buy'], nav: ['home', 'nav'], b: ['list', 'buy'] };
  const look = (g, hit = true) => {
    let [w, e] = WHERE[g] || []; if (!w) return; if (g === 'prod' && !d.home.includes('products')) w = 'list'; if (g === 'nav' && screen === 'list') w = 'list';
    if (w !== screen) { screen = w; show(); fit(); } if (!e) return; const el = app.querySelector(`[data-e=${e}]`), bd = el?.closest('.bd'); if (!el) return;
    if (bd) { const k = app.closest('.phn')._k || 1, y = (el.getBoundingClientRect().top - bd.getBoundingClientRect().top) / k; bd.scrollTo({ top: bd.scrollTop + y - 56, behavior: calm.matches ? 'auto' : 'smooth' }); }
    if (hit) { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 1100); }
  };

  /* ───── الاختيارات: كل واحد صورة مصغّرة من الشاشة نفسها ───── */
  const wrap = (x) => `<div class="pad">${x}</div>`, with_ = (o) => ({ ...d, ...o });
  const OPTS = {
    header: { h: 118, list: [['full', 'ملوّن'], ['white', 'أبيض'], ['curve', 'بزوايا مدوّرة'], ['search', 'مع البحث']], html: (v) => V.header(with_({ header: v }), view()) },
    login: { h: 700, list: [['clean', 'بسيط'], ['wave', 'رأس ملوّن'], ['card', 'بطاقة'], ['photo', 'صورتك']], html: (v) => V.login(with_({ login: v }), view()) },
    banner: { h: 182, list: [['color', 'بلون التطبيق'], ['photo', 'صورتك']], html: (v) => wrap(V.banner(with_({ banner: v }), view())).replace('padding', 'p') },
    fam: { h: 332, list: [['card', 'بطاقات'], ['circle', 'دوائر'], ['cover', 'صور كبيرة'], ['wide', 'صورة واسم'], ['row', 'قائمة']], html: (v) => wrap(V.families(with_({ fam: v }))) },
    prod: { h: 372, list: [['grid', 'اثنان في السطر'], ['line', 'قائمة'], ['big', 'صورة كبيرة'], ['mini', 'ثلاثة في السطر']], html: (v) => wrap(V.products(with_({ prod: v }), 6)) },
    corner: { h: 150, dw: 240, list: [['soft', 'ناعمة'], ['round', 'دائرية'], ['square', 'مستقيمة']], html: (v) => `<div class="fo" style="margin:0;padding:18px;${Object.entries(V.vars(with_({ corner: v }))).filter(([k]) => /^--r/.test(k)).map((x) => x.join(':')).join(';')}"><div class="fd">${V.ic('user', 20)}<span>الاسم</span></div><i class="bg" style="margin:0">دخول</i></div>` },
    buy: { h: 292, dw: 210, list: [['text', 'مع الكتابة'], ['line', 'إطار فقط'], ['plus', 'علامة +']], html: (v) => `<div style="padding:10px 0;margin:0 -6px">${V.products(with_({ buy: v, prod: 'grid' }), 1).replace('class="pr', 'style="grid-template-columns:1fr" class="pr')}</div>` },
    nav: { h: 104, list: [['pill', 'خلفية ناعمة'], ['line', 'خط علوي'], ['float', 'شريط عائم'], ['fill', 'ملوّن']], html: (v) => `<div style="flex:1;background:var(--bg)"></div>` + V.nav(with_({ nav: v })) },
  };
  /* أشكال جاهزة: تغيّر الشكل كله، والألوان والكتابة والصور تبقى */
  const LOOKS = [
    ['كلاسيكي', { header: 'full', login: 'clean', banner: 'color', home: ['banner', 'families', 'products'], fam: 'card', prod: 'grid', buy: 'text', corner: 'soft', nav: 'pill', bg: 'gray' }],
    ['سوق', { header: 'search', login: 'wave', banner: 'color', home: ['banner', 'families', 'products'], fam: 'circle', prod: 'grid', buy: 'plus', corner: 'round', nav: 'pill', bg: 'white' }],
    ['ناعم', { header: 'curve', login: 'wave', banner: 'color', home: ['families', 'banner', 'products'], fam: 'wide', prod: 'grid', buy: 'line', corner: 'round', nav: 'float', bg: 'tint' }],
    ['أنيق', { header: 'white', login: 'clean', banner: 'color', home: ['banner', 'families', 'products'], fam: 'cover', prod: 'mini', buy: 'plus', corner: 'square', nav: 'line', bg: 'white' }],
    ['جريء', { header: 'full', login: 'card', banner: 'color', home: ['families', 'products'], fam: 'cover', prod: 'big', buy: 'text', corner: 'soft', nav: 'fill', bg: 'tint' }],
    ['سريع', { header: 'search', login: 'card', banner: 'color', home: ['products', 'families'], fam: 'row', prod: 'line', buy: 'plus', corner: 'soft', nav: 'line', bg: 'gray' }],
  ];
  const isLook = (o) => Object.entries(o).every(([k, v]) => JSON.stringify(d[k]) === JSON.stringify(v));
  const tile = (v, t, h, dw) => `<button type="button" class="tile" data-v="${v}"><span class="th" style="--h:${h}${dw ? ';--dw:' + dw : ''}" aria-hidden="true"><span class="sv"></span></span><b>${t}</b></button>`;
  const PH = '<span class="add"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.010"/></svg>أضف صورة</span>';

  $('looks').innerHTML = LOOKS.map(([t], i) => tile(i, t, 760)).join('');
  $('looks').onclick = (e) => { const b = e.target.closest('.tile'); if (!b) return; const o = LOOKS[b.dataset.v][1]; if (isLook(o)) return; keep(); Object.assign(d, structuredClone(o)); if (screen !== 'home') screen = 'home'; paint(); fit(); app.querySelector('.bd')?.scrollTo(0, 0); };
  for (const box of document.querySelectorAll('.tiles[data-k]')) {
    const k = box.dataset.k, o = OPTS[k]; box.setAttribute('role', 'group'); box.setAttribute('aria-label', box.previousElementSibling?.textContent || 'شكل الشاشة'); box.innerHTML = o.list.map(([v, t]) => tile(v, t, o.h, o.dw)).join('');
    box.onclick = (e) => {
      const b = e.target.closest('.tile'); if (!b) return; const v = b.dataset.v; if (v === 'photo' && !photos[k]) return pickPhoto(k);
      if (k === 'fam' && !d.home.includes('families') || k === 'banner' && !d.home.includes('banner')) { keep(); d.home = k === 'fam' ? [...d.home, 'families'] : ['banner', ...d.home]; d[k] = v; paint(); } else set(k, v);
      if (k === 'buy' && d.prod === 'mini' && v !== 'plus') { d.prod = 'grid'; paint(); } look(k);
    };
    if (o.list.some(([v]) => v === 'photo')) { const c = document.createElement('button'); c.type = 'button'; c.className = 'lnk chg'; c.textContent = 'تغيير الصورة'; c.dataset.p = k; c.onclick = () => pickPhoto(k); box.after(c); }
  }
  /* يحدّث اللوحة المفتوحة وحدها */
  const panel = () => {
    const now = document.querySelector(`[data-s=${step}]`);
    if (step === 'look') LOOKS.forEach(([, o], i) => { const b = $('looks').children[i], x = b.querySelector('.sv'), m = with_(o); b.setAttribute('aria-pressed', isLook(o)); x.style.cssText = Object.entries(V.vars(m)).map((y) => y.join(':')).join(';'); fill(x, V.home(m, view())); });
    for (const box of now.querySelectorAll('.tiles[data-k]')) { const k = box.dataset.k; for (const b of box.children) { const v = b.dataset.v; b.setAttribute('aria-pressed', d[k] === v); fill(b.querySelector('.sv'), v === 'photo' && !photos[k] ? PH : OPTS[k].html(v)); } }
    for (const c of now.querySelectorAll('.chg')) c.hidden = d[c.dataset.p] !== 'photo';
    if (step === 'colors') colors(); if (step === 'home') order();
  };
  const fill = (el, html) => { if (el._h !== html) { el._h = html; el.innerHTML = html; } };

  /* ───── الصور: إعلان وخلفية الدخول ───── */
  const SIZE = { banner: [1200, 475], login: [900, 1250] }; let want;
  const pickPhoto = (k) => { want = k; $('pfile').click(); };
  $('pfile').onchange = async () => {
    const f = $('pfile').files[0], k = want; $('pfile').value = ''; if (!f) return;
    try { const im = await open(f), [w, h] = SIZE[k], [c, x] = canvas(w, h), z = Math.max(w / im.naturalWidth, h / im.naturalHeight); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, (w - im.naturalWidth * z) / 2, (h - im.naturalHeight * z) / 2, im.naturalWidth * z, im.naturalHeight * z); keep(); photos = { ...photos, [k]: c.toDataURL('image/jpeg', .82) }; d[k] = 'photo'; if (k === 'banner' && !d.home.includes('banner')) d.home = ['banner', ...d.home]; paint(); look(k); }
    catch { toast('تعذّر فتح هذه الصورة. جرّب صورة أخرى.', 1); }
  };

  /* ───── الألوان ───── */
  const INKS = ['#1f9d74', '#1d6fb8', '#283593', '#6a3fa0', '#d42a55', '#c0392b', '#e8590c', '#f2b705', '#7a4a2a', '#22262e'], BGS = [['gray', 'رمادي فاتح'], ['white', 'أبيض'], ['cream', 'كريمي'], ['cool', 'أزرق فاتح'], ['tint', 'من لون التطبيق']];
  const NAMES = ['أخضر', 'أزرق', 'كحلي', 'بنفسجي', 'وردي', 'أحمر', 'برتقالي', 'أصفر', 'بني', 'أسود'];
  const colors = () => {
    for (const box of document.querySelectorAll('.sws')) {
      const k = box.dataset.c, cur = d[k]; let h = '';
      const one = (v, t, on) => `<button type="button" style="--v:${v}" data-v="${v}" aria-label="${t}" title="${t}" aria-pressed="${on}"></button>`, wide = (v, bg, t, on) => `<button type="button" class="wide" style="--v:${bg}" data-v="${v}" aria-pressed="${on}"><i></i>${t}</button>`;
      if (k === 'bg') h = BGS.map(([v, t]) => `<button type="button" class="wide" data-v="${v}" style="--v:${V.back(d, v)}" aria-pressed="${cur === v}"><i></i>${t}</button>`).join('');
      else {
        const known = [...INKS, src?.color, '']; if (k === 'b') h += wide('', d.c, 'مثل التطبيق', !cur); else if (src) h += wide(src.color, src.color, 'من شعارك', cur === src.color);
        h += INKS.map((v, i) => one(v, NAMES[i], cur === v && !(k === 'c' && src?.color === v))).join('') + `<label class="wide any${known.includes(cur) ? '' : ' on'}"${known.includes(cur) ? '' : ` style="--v:${cur}"`}><i${known.includes(cur) ? '' : ` style="background:${cur}"`}></i>لون آخر<input type="color" value="${cur || d.c}" aria-label="لون آخر"></label>`;
      }
      if (box.contains(document.activeElement) && document.activeElement.type === 'color') { box.querySelector('.any i').style.background = cur || d.c; for (const b of box.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === cur); box.querySelector('.any').classList.add('on'); continue; }
      if (box._h === h) continue; const f = box.contains(document.activeElement) && document.activeElement.dataset.v; box._h = h; box.innerHTML = h; if (typeof f === 'string') box.querySelector(`[data-v="${f}"]`)?.focus();
    }
  };
  for (const box of document.querySelectorAll('.sws')) {
    const k = box.dataset.c; box.setAttribute('role', 'group'); box.setAttribute('aria-label', box.previousElementSibling.textContent);
    box.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (k === 'c' && b.dataset.v !== d.c) { keep(); own = b.dataset.v !== src?.color; d.c = b.dataset.v; paint(); } else set(k, b.dataset.v); if (k === 'b') look('b'); };
    box.oninput = (e) => { if (e.target.type !== 'color') return; keep('ink' + k); if (k === 'c') own = true; d[k] = e.target.value.toLowerCase(); paint(); };
    box.addEventListener('change', () => { last = ''; });
  }

  /* ───── ترتيب الشاشة: بالسحب أو بأسهم لوحة المفاتيح ───── */
  const PART = { banner: 'الإعلان', families: 'العائلات', products: 'المنتجات' }; let rows = null;
  const order = () => {
    rows = [...new Set([...(rows || []).length ? merge() : d.home, ...Object.keys(PART)])];
    const h = rows.map((k) => { const on = d.home.includes(k), lone = on && k !== 'banner' && d.home.filter((x) => x !== 'banner').length === 1; return `<li data-k="${k}" class="${on ? '' : 'no'}"><button type="button" class="gr" aria-label="نقل ${PART[k]}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"><path d="M5 8h14M5 12h14M5 16h14"/></svg></button><b>${PART[k]}</b><button type="button" class="sw" role="switch" aria-checked="${on}" aria-label="إظهار ${PART[k]}"${lone ? ' disabled' : ''}><i></i></button></li>`; }).join('');
    const o = $('order'), f = o.contains(document.activeElement) && [document.activeElement.closest('li').dataset.k, document.activeElement.className]; if (o._h === h) return; o._h = h; o.innerHTML = h; if (f) o.querySelector(`[data-k=${f[0]}] .${f[1]}`)?.focus();
  };
  const merge = () => { const q = [...d.home]; return rows.map((k) => d.home.includes(k) ? q.shift() : k); }; // المخفي يبقى في مكانه
  const place = (k, to) => { const r = rows.filter((x) => x !== k); r.splice(to, 0, k); if (r.join() === rows.join()) return; rows = r; const n = r.filter((x) => d.home.includes(x)); if (n.join() !== d.home.join()) set('home', n); else order(); look('order'); };
  $('order').onclick = (e) => { const b = e.target.closest('.sw'); if (!b) return; const k = b.closest('li').dataset.k, on = !d.home.includes(k); set('home', rows.filter((x) => x === k ? on : d.home.includes(x))); if (screen !== 'home') { screen = 'home'; show(); fit(); } if (on) look({ banner: 'banner', families: 'fam', products: 'prod' }[k]); };
  $('order').onkeydown = (e) => { const by = { ArrowUp: -1, ArrowDown: 1 }[e.key], g = e.target.closest('.gr'); if (!by || !g) return; e.preventDefault(); const k = g.closest('li').dataset.k; place(k, Math.max(0, Math.min(2, rows.indexOf(k) + by))); };
  $('order').onpointerdown = (e) => {
    const g = e.target.closest('.gr'); if (!g || e.button) return; e.preventDefault(); const li = g.closest('li'), all = [...$('order').children], from = all.indexOf(li), H = 70, y0 = e.clientY; let to = from; li.classList.add('up'); g.setPointerCapture(e.pointerId);
    g.onpointermove = (m) => { const dy = Math.max(-from * H, Math.min((2 - from) * H, m.clientY - y0)); to = Math.round(from + dy / H); li.style.transform = `translateY(${dy}px)`; all.forEach((x, i) => { if (x !== li) x.style.transform = i > from && i <= to ? `translateY(-${H}px)` : i < from && i >= to ? `translateY(${H}px)` : ''; }); };
    g.onpointerup = g.onpointercancel = (u) => { g.onpointermove = g.onpointerup = g.onpointercancel = null; li.classList.remove('up'); $('order')._h = ''; if (u.type === 'pointerup' && to !== from) place(li.dataset.k, to); else order(); };
  };

  /* ───── الخطوات ───── */
  const VIEW = { shop: 'home', look: 'home', colors: 'home', login: 'login', home: 'home', items: 'home', buttons: 'list' };
  const goTo = (s, g, w = VIEW[s]) => {
    if (at === 'start' && s !== 'shop') setAt('design'); const same = s === step && !document.querySelector(`[data-s=${s}]`).hidden; step = s; last = '';
    for (const x of document.querySelectorAll('[data-s]')) x.hidden = x.dataset.s !== s; for (const b of document.querySelectorAll('[data-go]')) b.dataset.go === s ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
    const on = document.querySelector('.rail [aria-current]'); if (on && small.matches) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (w !== screen) { screen = w; show(); fit(); } if (!same) { $('steps').scrollTop = 0; app.querySelector('.bd')?.scrollTo(0, 0); } panel(); fin();
    for (const t of document.querySelectorAll(`[data-s=${s}] .tiles`)) { const b = t.querySelector('[aria-pressed=true]'); if (b && t.scrollWidth > t.clientWidth) t.scrollLeft += b.getBoundingClientRect().left - t.getBoundingClientRect().left - (t.clientWidth - b.offsetWidth) / 2; }
    const el = g && $('g-' + g); if (el) { el.scrollIntoView({ block: 'nearest', behavior: calm.matches || !same ? 'auto' : 'smooth' }); el.classList.remove('hi'); void el.offsetWidth; el.classList.add('hi'); }
  };
  document.querySelector('.rail').onclick = (e) => { const b = e.target.closest('button'); if (b) goTo(b.dataset.go); };
  const needName = () => { if (at === 'board') setAt('design'); if (step !== 'shop') goTo('shop'); toast('اكتب اسم متجرك أولاً.', 1); const n = $('name'); n.classList.add('shake'); setTimeout(() => n.classList.remove('shake'), 450); n.focus(); };
  $('scr').onclick = (e) => { const b = e.target.closest('button'); if (b) { screen = b.dataset.w; show(); fit(); } };

  /* الضغط على جزء في الهاتف يفتح خياراته */
  const EDIT = { header: ['home', 'header'], banner: ['home', 'banner'], families: ['items', 'fam'], products: ['items', 'prod'], buy: ['buttons', 'buy'], nav: ['buttons', 'nav'], login: ['login', 'login'], bg: ['colors', 'bg'] };
  app.onclick = (e) => { if (at === 'auth') return; const el = e.target.closest('[data-e]'); if (!el) return; if (e.target.closest('.lg, .who b, .h-full .tt, .hd .tt') && screen !== 'list') return goTo('shop', null, screen); goTo(...EDIT[el.dataset.e], screen); };

  for (const k of ['hello', 'say']) { $(k).value = d[k]; $(k).oninput = () => { keep('t' + k); d[k] = $(k).value.trim(); paint(); }; $(k).onfocus = () => look({ hello: 'login', say: 'banner' }[k], false); $(k).onblur = () => { last = ''; }; }
  for (const i of ['name', 'hello', 'say'].map($)) i.onkeydown = (e) => { if (e.key === 'Enter') i.blur(); };
  $('name').oninput = () => paint();
  $('choose').onclick = () => $('file').click(); $('file').onchange = () => take($('file').files[0]);
  $('fit').onclick = (e) => { const m = e.target.closest('button')?.dataset.m; if (m && m !== mode) { keep(); mode = m; paint(); } };
  for (const [ev, on] of [['dragover', 1], ['dragleave', 0], ['drop', 0]]) $('panel').addEventListener(ev, (e) => { if (step !== 'shop') return; e.preventDefault(); $('pick').classList.toggle('drop', !!on); if (ev === 'drop') take(e.dataTransfer.files[0]); });
  let tt; const toast = (m, bad) => { const t = $('toast'); t.textContent = m; t.className = 'toast on' + (bad ? ' no' : ''); clearTimeout(tt); tt = setTimeout(() => { t.className = 'toast' + (bad ? ' no' : ''); }, 2800); };

  /* ───── الحساب ───── */
  const FORM = {
    up: ['أنشئ حسابك', 'ثم تصنع تطبيقك مباشرة.', 'إنشاء الحساب', 'لديك حساب؟', 'ادخل'],
    in: ['ادخل إلى حسابك', 'تطبيقك ولوحة متجرك في انتظارك.', 'دخول', 'ليس لديك حساب؟', 'أنشئ حساباً'],
    more: ['بقيت خطوة واحدة', 'اكتب رقم واتساب لنتواصل معك.', 'متابعة', '', ''],
  };
  let form = 'up', wait = false; const F = { name: $('an'), email: $('ae'), phone: $('aw'), password: $('ap') };
  const setForm = (f) => {
    form = f; const [h, s, b, q, a] = FORM[f]; $('ah').textContent = h; $('asub').textContent = s; $('ago').textContent = b; $('altt').textContent = q; $('alt').textContent = a; $('alt').parentElement.hidden = !q; $('forgot').hidden = f !== 'in'; fail('');
    for (const x of document.querySelectorAll('[data-in]')) x.hidden = !x.dataset.in.split(' ').includes(f); $('ap').autocomplete = f === 'in' ? 'current-password' : 'new-password';
  };
  const fail = (t, k, good) => { $('aerr').textContent = t; $('aerr').classList.toggle('good', !!good); for (const x in F) F[x].classList.toggle('bad', x === k); if (k) F[k].focus(); };
  const okMail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  $('af').onsubmit = async (e) => {
    e.preventDefault(); if (wait) return; fail(''); const v = { name: F.name.value.replace(/\s+/g, ' ').trim(), email: F.email.value.trim().toLowerCase(), phone: Account.phoneOf(F.phone.value), password: F.password.value };
    if (form === 'up' && v.name.length < 2) return fail('اكتب اسم المستخدم.', 'name'); if (form !== 'more' && !okMail(v.email)) return fail('اكتب بريدك الإلكتروني كاملاً.', 'email');
    if (form !== 'in' && !v.phone) return fail('رقم واتساب غير صحيح. مثال: 0550 12 34 56', 'phone'); if (form !== 'more' && v.password.length < 6) return fail('كلمة المرور: 6 أحرف على الأقل.', 'password');
    wait = true; $('ago').disabled = true; $('ago').textContent = 'لحظة…';
    try {
      if (form === 'up') await Account.signUp(v); else if (form === 'more') await Account.complete(v);
      else if (!await Account.signIn(v)) { setForm('more'); F.phone.focus(); return; }
      F.password.value = ''; await enter();
    } catch (x) { if (x.at === 'exists') { setForm('in'); fail(x.text, 'password'); } else fail(x.text || 'حدث خطأ. أعد المحاولة.', F[x.at] ? x.at : ''); if (!x.text) console.error(x); } finally { wait = false; $('ago').disabled = false; $('ago').textContent = FORM[form][2]; }
  };
  $('alt').onclick = () => { setForm(form === 'up' ? 'in' : 'up'); F[form === 'up' ? 'name' : 'email'].focus(); };
  $('forgot').onclick = async () => { const m = F.email.value.trim().toLowerCase(); if (!okMail(m)) return fail('اكتب بريدك أولاً، ثم اضغط «نسيت كلمة المرور؟».', 'email'); try { await Account.reset(m); fail(`إن كان ${m} مسجّلاً فستصله رسالة لتغيير كلمة المرور.`, '', true); } catch (x) { fail(x.text); } };
  document.querySelector('[data-see]').onclick = (e) => { const on = F.password.type === 'password'; F.password.type = on ? 'text' : 'password'; e.currentTarget.textContent = on ? 'إخفاء' : 'إظهار'; };

  /* ───── أين نحن: auth حساب، start اسم وشعار، design الشكل، board لوحة المتجر، get رابط تحميل ───── */
  let at = 'auth';
  const setAt = (a) => {
    at = studio.dataset.at = a; $('undo').hidden = a !== 'design'; $('back').textContent = a === 'auth' || a === 'design' ? 'رجوع' : a === 'get' ? 'أنشئ تطبيقك' : 'خروج'; $('me').hidden = a !== 'start' && a !== 'board'; $('me').textContent = Account.user?.name || '';
    if (a === 'auth') for (const x of document.querySelectorAll('[data-s]')) x.hidden = x.dataset.s !== 'auth'; if (a === 'auth' || a === 'start') { screen = 'home'; show(); } fit(); fin(); scrollTo(0, 0);
  };
  const home = () => { past = []; if (born) setAt('board'); else { setAt('start'); goTo('shop'); } };
  $('back').onclick = (e) => { if (at === 'auth' || at === 'get') return; e.preventDefault(); if (at === 'design') return home(); store(); Account.signOut(); location.reload(); };
  $('opt').onclick = () => { setAt('design'); goTo('look'); }; $('restyle').onclick = () => { setAt('design'); goTo('look'); };
  const enter = async () => {
    KEY = 'bs-design:' + Account.user.uid; const old = localStorage.getItem('bs-design'); if (old) { if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, old); localStorage.removeItem('bs-design'); }
    await restore(); paint(); await Shop.open(Account.user.uid, toast); home(); Account.flush();
    if (made && await shared(made.id) === null) { made = null; save(); fin(); } // حُذف من الخادم بعد 30 يوماً: يُجهَّز من جديد
  };

  /* ───── التجهيز ───── */
  const say = (m) => { for (const e of document.querySelectorAll('[data-err]')) e.textContent = m; };
  const send = (body, tick) => new Promise((yes, no) => {
    const x = new XMLHttpRequest(); x.open('POST', API + 'new'); x.responseType = 'json'; x.timeout = 90000; x.upload.onprogress = (e) => { if (e.lengthComputable) tick(e.loaded / e.total * .8); };
    x.onload = () => x.status === 200 && x.response?.id ? yes(x.response) : no(x.response?.error || 'تعذّر تجهيز التطبيق. أعد المحاولة.'); x.onerror = x.ontimeout = () => no('لا يوجد اتصال بالإنترنت. أعد المحاولة.'); x.send(body);
  });

  const build = async () => {
    if (busy) return; if (!okName()) return needName(); busy = true; say(''); const id = sig(), bar = (k) => { for (const e of document.querySelectorAll('.fillb')) e.style.transform = `scaleX(${k})`; }, hold = (on) => { for (const e of [studio.querySelector('.rail'), $('steps'), app, $('undo'), $('back'), $('restyle')]) e.inert = on; }; fin(); bar(.06); hold(true);
    try {
      const f = new FormData(), pic = async (u) => (await fetch(u)).blob(); f.set('name', name()); f.set('color', d.c); f.set('design', JSON.stringify({ ...d, b: d.b || d.c }));
      f.set('foreground', await blob(draw(432, 288))); f.set('launcher', await blob(draw(192, 192, 42))); f.set('logo', await blob(draw(512)));
      if (d.banner === 'photo') f.set('banner', await pic(photos.banner)); if (d.login === 'photo') f.set('login', await pic(photos.login));
      const r = await send(f, bar); bar(1); await new Promise((ok) => setTimeout(ok, 400)); made = { id: r.id, name: r.name, sig: id }; const first = !born; born = true; store(); past = []; setAt('board'); toast(first ? 'تطبيقك جاهز. حمّله الآن.' : 'حُفظ الشكل الجديد. ثبّته فوق القديم.');
    } catch (e) { say(typeof e === 'string' ? e : 'تعذّر تجهيز الصور. جرّب صورة أخرى.'); }
    busy = false; hold(false); bar(0); fin();
  };
  for (const b of document.querySelectorAll('[data-build]')) b.onclick = () => { if (at === 'design' && born && ready()) home(); else build(); };

  /* ───── جاهز: التحميل على الهاتف، أو رمز QR من الحاسوب ───── */
  const page = (id) => location.origin + location.pathname + '?a=' + id;
  const fin = () => {
    const dl = $('dl'), ok = ready(), w = $('walk').querySelector('[data-build]'); $('go').hidden = !!ok || at === 'get'; w.disabled = $('go').disabled = busy; dl.hidden = !ok || IOS; $('qr').hidden = !ok || ANDROID; $('inst').hidden = !ok;
    w.lastElementChild.textContent = busy ? 'نجهّز تطبيقك…' : !born ? 'إنشاء التطبيق' : ok ? 'تم' : 'حفظ الشكل الجديد'; $('go').lastElementChild.textContent = busy ? 'نجهّز تطبيقك…' : 'تجهيز التطبيق'; if (at !== 'get') $('hint').textContent = ok || busy ? '' : 'جهّز التطبيق من جديد لتحميله.'; if (!ok) return;
    /* متصفّح فيسبوك وإنستغرام لا يحمّل ملفات التطبيقات: نفتح الصفحة نفسها في Chrome */
    dl.href = INAPP ? `intent://${page(made.id).replace(/^https?:\/\//, '')}#Intent;scheme=${location.protocol.slice(0, -1)};package=com.android.chrome;end` : `${API}get/${made.id}/app.apk`;
    dl.lastElementChild.textContent = INAPP ? 'افتح في Chrome للتحميل' : 'تحميل التطبيق';
    if (!ANDROID) { const { n, d: q } = qr(page(made.id)); $('qrs').setAttribute('viewBox', `-2 -2 ${n + 4} ${n + 4}`); $('qrs').innerHTML = `<path fill="currentColor" d="${q}"/>`; }
    if (IOS) { $('qrt').textContent = 'التطبيق لهواتف أندرويد'; $('qrp').textContent = 'وجّه كاميرا هاتف أندرويد إلى الرمز، أو أرسل له الرابط.'; }
  };
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(page(made.id)); $('copy').textContent = 'نُسخ الرابط'; } catch { prompt('الرابط', page(made.id)); } setTimeout(() => { $('copy').textContent = 'نسخ الرابط'; }, 2500); };
  const shared = async (id) => { try { const r = await fetch(API + 'info/' + id); return r.ok ? await r.json() : r.status === 404 || r.status === 410 ? null : undefined; } catch { return undefined; } };

  (async () => {
    const id = new URLSearchParams(location.search).get('a');
    if (id && /^[a-z0-9]{10}$/.test(id)) {
      setAt('get'); $('back').href = 'create.html'; $('inst').open = true; $('note').textContent = 'السلعة والدخول داخل التطبيق للعرض فقط حتى يُربط بالمتجر.'; $('hint').textContent = 'لحظة…';
      const r = await shared(id); if (r) { made = r; $('mimg').src = API + 'icon/' + id; $('mname').textContent = r.name; $('hint').textContent = ''; fin(); return; }
      $('mimg').hidden = true; $('mname').textContent = r === null ? 'انتهت صلاحية هذا الرابط' : 'لا يوجد اتصال بالإنترنت'; $('hint').textContent = r === null ? 'اطلب من صاحبه رابطاً جديداً.' : 'أعد فتح الصفحة.'; return;
    }
    paint(); if (Account.user) await enter(); else { setForm('up'); setAt('auth'); }
    document.fonts?.load('700 100px Readex', name() || 'م').then(() => { if (!src) paint(); });
  })();
})();
