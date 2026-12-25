/* إنشاء متجري (نسخة تجريبية): الشعار والاسم ← تطبيق أندرويد جاهز.
   الصورة تُجهَّز هنا داخل المتصفح (أيقونة وشعار)، والخادم يضعها في ملف التطبيق ويوقّعه. */
(() => {
  const $ = (id) => document.getElementById(id), API = /(github\.io|bigsoft\.top|bigsoftdistribution\.com)$/.test(location.hostname) ? 'https://www.bigsoft.top/demo-app/' : 'demo-app/';
  const UA = navigator.userAgent, ANDROID = /Android/i.test(UA), IOS = /iPhone|iPad|iPod/.test(UA) || (/Mac/.test(UA) && navigator.maxTouchPoints > 1), INAPP = ANDROID && /FBAN|FBAV|Instagram|; wv\)/.test(UA);
  const ph = document.querySelector('.phn'), KEY = 'bs-demo';
  let src = null, mode = 'contain', art = null, made = null, busy = false;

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

  /* size: المقاس، seen: الجزء الذي يظهر منه بعد قصّ الهاتف للأيقونة */
  const draw = (size, seen = size, round = 0) => {
    const [c, x] = canvas(size), { c: s, crop, full, bg } = src, mid = size / 2;
    if (round) { x.beginPath(); x.roundRect ? x.roundRect(0, 0, size, size, round) : x.rect(0, 0, size, size); x.clip(); }
    x.fillStyle = hex(...bg); x.fillRect(0, 0, size, size);
    const put = (b, w, h) => x.drawImage(s, b.x, b.y, b.w, b.h, mid - w / 2, mid - h / 2, w, h);
    if (mode === 'fill') { const b = src.fill ? (crop.w < full.w ? crop : full) : crop, cover = (z) => { const k = z / Math.min(b.w, b.h); put(b, b.w * k, b.h * k); }; if (seen < size) cover(size); cover(seen < size ? seen * 1.05 : size); }
    else { const k = Math.min(seen * .95 / Math.hypot(crop.w, crop.h), seen * .8 / Math.max(crop.w, crop.h)); put(crop, crop.w * k, crop.h * k); }
    return c;
  };
  const blob = (c) => new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(new Error('png')), 'image/png'));

  const paint = () => {
    if (!src) return; const url = draw(512).toDataURL('image/png'); $('icon').src = url; $('icon').hidden = false; $('plus').hidden = true; $('pick').classList.add('has');
    look(url, src.color); $('choose').textContent = 'تغيير الشعار'; $('fit').hidden = false; $('ltip').hidden = true;
    for (const b of $('fit').children) b.setAttribute('aria-pressed', b.dataset.m === mode);
  };
  const look = (url, color) => { ph.querySelectorAll('.lg').forEach((i) => { i.src = url; }); ph.style.setProperty('--c', color); ph.style.setProperty('--cd', `color-mix(in srgb,${color} 78%,#000)`); };

  const take = async (file) => {
    if (!file) return; say(''); const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode(); const s = study(img); if (!s) throw 0;
      src = s; mode = s.fill ? 'fill' : 'contain'; stale(); paint();
    } catch { say('تعذّر فتح هذه الصورة. جرّب صورة أخرى (PNG أو JPG).'); } finally { URL.revokeObjectURL(url); $('file').value = ''; }
  };

  /* ───── النموذج ───── */
  const say = (m) => { $('merr').textContent = m; };
  const name = () => $('name').value.replace(/[\u{10000}-\u{10ffff}\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim();
  const ok = () => src && (name().match(/[\p{L}\p{N}]/gu) || []).length >= 2;
  const stale = () => { made = null; sync(); };
  const sync = () => {
    ph.querySelector('.nm').textContent = name() || 'اسم متجرك'; $('go').hidden = !!made; $('dl').hidden = !made; $('go').disabled = busy || !ok(); $('go').classList.toggle('busy', busy); $('mf').setAttribute('aria-busy', busy);
    $('got').textContent = busy ? 'نجهّز تطبيقك…' : ok() ? 'تجهيز التطبيق' : 'تحميل التطبيق'; $('hint').textContent = made || busy ? '' : ok() ? 'يأخذ ثواني فقط.' : !src ? 'اختر الشعار واكتب الاسم ليعمل الزر.' : 'اكتب اسم المتجر ليعمل الزر.';
    $('inst').hidden = !made; if (made) $('last').hidden = true; $('qr').hidden = !made || ANDROID;
  };

  const send = (body, tick) => new Promise((yes, no) => {
    const x = new XMLHttpRequest(); x.open('POST', API + 'new'); x.responseType = 'json'; x.timeout = 90000; x.upload.onprogress = (e) => { if (e.lengthComputable) tick(e.loaded / e.total * .8); };
    x.onload = () => x.status === 200 && x.response?.id ? yes(x.response) : no(x.response?.error || 'تعذّر تجهيز التطبيق. أعد المحاولة.'); x.onerror = x.ontimeout = () => no('لا يوجد اتصال بالإنترنت. أعد المحاولة.'); x.send(body);
  });

  const build = async () => {
    if (busy || !ok()) return; busy = true; say(''); sync(); const bar = (k) => { $('fillb').style.transform = `scaleX(${k})`; }; bar(.06); $('fields').inert = true;
    try {
      const f = new FormData(); f.set('name', name()); f.set('color', src.color);
      f.set('foreground', await blob(draw(432, 288))); f.set('launcher', await blob(draw(192, 192, 42))); f.set('logo', await blob(draw(512)));
      const r = await send(f, bar); bar(1); await new Promise((d) => setTimeout(d, 400)); busy = false; ready(r); try { localStorage.setItem(KEY, r.id); } catch {}
      $('inst').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    } catch (e) { busy = false; say(typeof e === 'string' ? e : 'تعذّر تجهيز الشعار. جرّب صورة أخرى.'); sync(); }
    $('fields').inert = false; bar(0);
  };

  /* ───── جاهز: التحميل على الهاتف، أو رمز QR من الحاسوب ───── */
  const page = (id) => location.origin + location.pathname + '?a=' + id;
  const ready = (r) => {
    made = r; sync(); const file = `${API}get/${r.id}/app.apk`, dl = $('dl');
    /* متصفّح فيسبوك وإنستغرام لا يحمّل ملفات التطبيقات: نفتح الصفحة نفسها في Chrome */
    dl.href = INAPP ? `intent://${page(r.id).replace(/^https?:\/\//, '')}#Intent;scheme=${location.protocol.slice(0, -1)};package=com.android.chrome;end` : file;
    dl.lastElementChild.textContent = INAPP ? 'افتح في Chrome للتحميل' : 'تحميل التطبيق، جاهز الآن';
    if (!ANDROID) { const { n, d } = qr(page(r.id)); $('qrs').setAttribute('viewBox', `-2 -2 ${n + 4} ${n + 4}`); $('qrs').innerHTML = `<path fill="currentColor" d="${d}"/>`; }
    if (IOS) { dl.hidden = true; $('qrt').textContent = 'التطبيق لهواتف أندرويد'; $('qrp').textContent = 'وجّه كاميرا هاتف أندرويد إلى الرمز، أو أرسل له الرابط.'; }
  };

  const shared = async (id) => {
    try { const r = await fetch(API + 'info/' + id); return r.ok ? await r.json() : r.status === 404 || r.status === 410 ? null : undefined; } catch { return undefined; }
  };

  $('choose').onclick = () => $('file').click(); $('file').onchange = () => take($('file').files[0]);
  $('name').oninput = () => { say(''); if (made) made = null; sync(); };
  $('fit').onclick = (e) => { const m = e.target.closest('button')?.dataset.m; if (m && m !== mode) { mode = m; stale(); paint(); } };
  $('mf').onsubmit = (e) => { e.preventDefault(); document.activeElement?.blur?.(); build(); };
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(page(made.id)); $('copy').textContent = 'نُسخ الرابط'; } catch { prompt('الرابط', page(made.id)); } setTimeout(() => { $('copy').textContent = 'نسخ الرابط'; }, 2500); };
  $('again').onclick = () => { location.href = location.pathname; };
  for (const [ev, on] of [['dragover', 1], ['dragleave', 0], ['drop', 0]]) $('mf').addEventListener(ev, (e) => { e.preventDefault(); $('pick').classList.toggle('drop', !!on); if (ev === 'drop' && !busy && !$('fields').hidden) take(e.dataTransfer.files[0]); });

  const blank = () => { const [c, x] = canvas(64); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#1f9d74'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(32, 20); x.lineTo(32, 44); x.moveTo(20, 32); x.lineTo(44, 32); x.stroke(); return c.toDataURL(); };
  look(blank(), '#1f9d74'); sync();

  (async () => {
    const id = new URLSearchParams(location.search).get('a'); let last; try { last = localStorage.getItem(KEY); } catch {}
    if (id && /^[a-z0-9]{10}$/.test(id)) {
      $('fields').hidden = true; $('hint').textContent = 'لحظة…'; $('go').hidden = true; const r = await shared(id);
      if (r) { const im = $('mine'); im.hidden = false; im.querySelector('img').src = API + 'icon/' + id; im.querySelector('h2').textContent = r.name; $('name').value = r.name; look(API + 'icon/' + id, r.color); ready(r); return; }
      $('fields').hidden = false; sync(); say(r === null ? 'انتهت صلاحية هذا الرابط. أنشئ التطبيق من جديد.' : 'لا يوجد اتصال بالإنترنت. أعد فتح الصفحة.'); return;
    }
    if (last && /^[a-z0-9]{10}$/.test(last)) { const r = await shared(last); if (r) { const l = $('last'); l.href = '?a=' + last; l.querySelector('img').src = API + 'icon/' + last; l.querySelector('b').textContent = r.name; l.hidden = false; } else if (r === null) try { localStorage.removeItem(KEY); } catch {} }
  })();
})();
