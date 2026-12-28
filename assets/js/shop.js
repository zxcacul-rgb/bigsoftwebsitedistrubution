/* لوحة المتجر: العائلات والمنتجات وأسعارها. تُحفظ في هذا المتصفّح وحده (IndexedDB، قاعدة لكل حساب) حتى يُربط المتجر بقاعدته.
   أسماء الحقول هي نفسها في جدول bws_products، والعائلات المتعدّدة محزومة بالفاصل نفسه ~@~، فيصير الربط لاحقاً نقلاً كما هو. */
const Shop = (() => {
  const $ = (id) => document.getElementById(id), SEP = '~@~', MAX = 7, PAGE = 60, esc = StoreView.esc;
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const PEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/></svg>', PLUS = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const IDEAS = [['drinks', 'مشروبات'], ['food', 'مواد غذائية'], ['dairy', 'ألبان'], ['sweets', 'حلويات'], ['clean', 'منظفات'], ['care', 'عناية']];

  let db, items = [], fams = [], at = '', shown = PAGE, toast = () => {};

  /* ───── القاعدة المحلية ───── */
  const connect = (name) => new Promise((ok, no) => {
    const r = indexedDB.open(name, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('products', { keyPath: 'uuid' }); r.result.createObjectStore('families', { keyPath: 'id' }); r.result.createObjectStore('images'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const run = (mode, work) => new Promise((ok, no) => { const t = db.transaction(['products', 'families', 'images'], mode), r = work(...['products', 'families', 'images'].map((n) => t.objectStore(n))); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); });
  const write = async (work) => { try { await run('readwrite', work); return true; } catch (e) { console.error(e); return false; } };
  const FULL = 'لم يُحفظ: لا توجد مساحة كافية في هذا المتصفّح.';

  /* ───── الصور: تُصغَّر قبل الحفظ، وتُفتح حين تظهر ───── */
  const urls = new Map();
  const shrink = async (file, side = 900) => {
    const u = URL.createObjectURL(file); try {
      const im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, side / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return await new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(), 'image/jpeg', .84));
    } finally { URL.revokeObjectURL(u); }
  };
  const picture = async (v) => { if (!v) return ''; if (!urls.has(v)) { const b = await run('readonly', (p, f, i) => i.get(v)); if (!urls.has(v)) urls.set(v, b ? URL.createObjectURL(b) : ''); } return urls.get(v); };
  const forget = (v) => { if (urls.get(v)) URL.revokeObjectURL(urls.get(v)); urls.delete(v); };
  const paintPics = (box) => { for (const e of box.querySelectorAll('[data-pic]')) { const v = e.dataset.pic; e.removeAttribute('data-pic'); picture(v).then((u) => { if (u) e.innerHTML = `<img src="${u}" alt="">`; }); } };
  const pic = (o, v) => v ? `<i class="im" data-pic="${v}"></i>` : `<i class="im no">${esc((o.name.match(/[\p{L}\p{N}]/u) || ['؟'])[0])}</i>`;

  /* ───── القيم ───── */
  const famsOf = (p) => p.family ? p.family.split(SEP) : [];
  const pricesOf = (p) => { const a = []; for (let i = 1; i <= MAX; i++) if (p['price' + i] > 0) a.push(p['price' + i]); return a; };
  const money = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = (s) => { const t = String(s).replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/[٫]/g, '.').replace(/[\s٬]/g, ''); if (!t) return 0; const n = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.'); return /^\d*\.?\d*$/.test(n) && /\d/.test(n) ? Math.round(+n * 100) / 100 : NaN; };
  const plain = (s) => s.toLowerCase().replace(/[\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const tidy = (s) => s.replaceAll(SEP, ' ').replace(/\s+/g, ' ').trim();
  const words = (n) => n === 0 ? 'لا منتجات' : n === 1 ? 'منتج واحد' : n === 2 ? 'منتجان' : n <= 10 ? n + ' منتجات' : n + ' منتجاً';

  /* ───── الرسم ───── */
  const draw = () => {
    if (at && !fams.some((f) => f.name === at)) at = '';
    const count = {}; for (const p of items) for (const f of famsOf(p)) count[f] = (count[f] || 0) + 1;
    $('fams').innerHTML = (fams.length ? `<button type="button" class="fam" data-f="" aria-pressed="${!at}"><b>الكل</b><small>${items.length}</small></button>` : '')
      + fams.map((f) => `<button type="button" class="fam" data-f="${esc(f.name)}" aria-pressed="${at === f.name}">${pic(f, f.image_version)}<b>${esc(f.name)}</b><small>${count[f.name] || 0}</small></button>`).join('') + `<button type="button" class="fam new" data-new>${PLUS}عائلة جديدة</button>`;
    for (const b of $('ideas').querySelectorAll('button')) b.hidden = fams.some((f) => f.name === IDEAS[b.dataset.i][1]); $('ideas').hidden = !!items.length || !$('ideas').querySelector('button:not([hidden])'); $('famed').hidden = !at; paintPics($('fams'));
    const q = plain($('q').value.trim()), list = items.filter((p) => (!at || famsOf(p).includes(at)) && (!q || plain(p.name).includes(q) || p.barcode === $('q').value.trim()));
    $('find').hidden = items.length < 7 && !q; $('cnt').textContent = items.length ? words(list.length) : '';
    $('items').innerHTML = list.slice(0, shown).map((p) => { const a = pricesOf(p); return `<button type="button" class="it${p.web_visible ? '' : ' off'}" data-u="${p.uuid}">${pic(p, p.image_version)}<b>${esc(p.name)}</b><em>${money(a[0] || 0)} <small>دج</small></em><span>${a.length > 1 ? `<u>${a.length} أسعار</u>` : ''}${p.web_visible ? '' : '<u>مخفي</u>'}</span></button>`; }).join('');
    $('none').hidden = !!list.length; $('more').hidden = list.length <= shown; $('addp').hidden = !items.length;
    if (!list.length) { $('nonet').textContent = q ? 'لا يوجد منتج بهذا الاسم.' : at ? `لا يوجد منتج في «${at}» بعد.` : 'أضف أول منتج إلى متجرك.'; $('nonep').hidden = !!q; }
    paintPics($('items'));
  };

  /* ───── نافذة: لا تُغلق بالخطأ وفيها كتابة لم تُحفظ ───── */
  const dialog = (d) => {
    let dirty = false; d.addEventListener('input', () => { dirty = true; }); d.addEventListener('cancel', (e) => { if (dirty) e.preventDefault(); });
    d.addEventListener('pointerdown', (e) => { if (e.target === d && !dirty) d.close(); }); for (const b of d.querySelectorAll('[data-x]')) b.onclick = () => d.close();
    return { open: () => { dirty = false; d.showModal(); d.querySelector('.db').scrollTop = 0; }, touch: () => { dirty = true; }, clean: () => { dirty = false; } };
  };
  /* الحذف بضغطتين على الزر نفسه */
  const twice = (b, text, done) => { b.onclick = () => { if (b.dataset.sure) return done(); b.dataset.sure = 1; b.textContent = 'اضغط مرة أخرى للحذف'; }; b.reset = () => { delete b.dataset.sure; b.textContent = text; }; b.onblur = b.reset; };
  /* صورة داخل نافذة */
  const photoBox = (box, touch) => {
    const file = box.querySelector('input'), view = box.querySelector('i'), del = box.parentElement.querySelector('.rmp'); let next, now = '', temp, job, turn = 0;
    const show = (u) => { view.innerHTML = u ? `<img src="${u}" alt="">` : box.dataset.empty; del.hidden = !u; };
    const load = async (f, n) => { try { const b = await shrink(f); if (n !== turn) return; next = b; if (temp) URL.revokeObjectURL(temp); show(temp = URL.createObjectURL(next)); touch(); box.closest('dialog').querySelector('.err').textContent = ''; } catch { if (n === turn) box.closest('dialog').querySelector('.err').textContent = 'تعذّر فتح هذه الصورة. جرّب صورة أخرى.'; } };
    file.onchange = () => { const f = file.files[0]; if (f) job = load(f, ++turn); file.value = ''; };
    del.onclick = () => { turn++; next = null; show(''); touch(); };
    /* get: ينتظر صورة ما زالت تُجهَّز. undefined = كما كانت، null = حُذفت، Blob = جديدة */
    return { set: async (v) => { turn++; next = undefined; now = v; show(''); const u = await picture(v); if (next === undefined && now === v) show(u); }, get: async () => { await job; return next; } };
  };
  /* يكتب الصورة الجديدة ويحذف القديمة داخل العملية نفسها */
  const swap = (images, o, blob) => { const old = o.image_version; if (blob === undefined) return ''; if (old) images.delete(old); o.image_version = blob ? uid() : ''; if (blob) images.put(blob, o.image_version); return old; };

  /* ───── العائلة ───── */
  let F, FP, fam, back, saving = false;
  const famOpen = (f, then) => { fam = f; back = then; $('fdt').textContent = f ? 'تعديل العائلة' : 'عائلة جديدة'; $('fn').value = f?.name || ''; $('fe').textContent = ''; $('fdel').hidden = !f; $('fdel').reset(); FP.set(f?.image_version || ''); F.open(); if (!f) $('fn').focus(); };
  const famSave = async (e) => {
    e.preventDefault(); if (saving) return; const name = tidy($('fn').value), err = (t) => { $('fe').textContent = t; $('fn').focus(); }; if (!name) return err('اكتب اسم العائلة.'); if (fams.some((f) => f !== fam && plain(f.name) === plain(name))) return err('هذه العائلة موجودة.');
    const o = fam ? { ...fam, name } : { id: uid(), name, image_version: '', order: Date.now() }, moved = fam && fam.name !== name ? items.filter((p) => famsOf(p).includes(fam.name)).map((p) => ({ ...p, family: famsOf(p).map((x) => x === fam.name ? name : x).join(SEP) })) : []; let old = '';
    saving = true; const img = await FP.get(), ok = await write((p, f, i) => { old = swap(i, o, img); f.put(o); for (const x of moved) p.put(x); }); saving = false; if (!ok) return err(FULL);
    forget(old); for (const x of moved) items[items.findIndex((p) => p.uuid === x.uuid)] = x; if (fam && at === fam.name) at = name; fams = fam ? fams.map((f) => f.id === o.id ? o : f) : [...fams, o]; if (!fam && !back) at = name; $('fd').close(); draw(); back?.(o);
  };
  const famDelete = async () => {
    const left = items.filter((p) => famsOf(p).includes(fam.name)).map((p) => ({ ...p, family: famsOf(p).filter((x) => x !== fam.name).join(SEP) }));
    if (!await write((p, f, i) => { f.delete(fam.id); if (fam.image_version) i.delete(fam.image_version); for (const x of left) p.put(x); })) return; forget(fam.image_version); for (const x of left) items[items.findIndex((p) => p.uuid === x.uuid)] = x; fams = fams.filter((f) => f.id !== fam.id); at = ''; $('fd').close(); draw(); toast('حُذفت العائلة، ومنتجاتها باقية.');
  };
  const idea = async (b) => {
    const [k, name] = IDEAS[b.dataset.i], o = { id: uid(), name, image_version: '', order: Date.now() }; b.disabled = true; let img; try { img = await shrink(await (await fetch(`assets/img/store/f-${k}.webp`)).blob()); } catch {}
    if (await write((p, f, i) => { if (img) swap(i, o, img); f.put(o); })) { fams.push(o); at = name; draw(); } else toast(FULL, 1); b.disabled = false;
  };

  /* ───── المنتج ───── */
  let P, PP, prod, picked = [];
  const priceRow = (v = '') => { const d = document.createElement('div'); d.className = 'prow'; d.innerHTML = `<label><span></span><input inputmode="decimal" autocomplete="off" maxlength="14" placeholder="0.00"></label><b>دج</b><button type="button" class="rm" aria-label="حذف هذا السعر">×</button>`; d.querySelector('input').value = v; return d; };
  const priceNames = () => { const r = [...$('prices').children], many = r.length > 1; r.forEach((e, i) => { e.querySelector('label span').textContent = many ? 'السعر ' + (i + 1) : 'السعر'; e.querySelector('.rm').hidden = !many; }); $('addpr').hidden = r.length >= MAX; $('prtip').hidden = !many; };
  const chips = () => { $('pf').innerHTML = fams.map((f) => `<button type="button" data-f="${esc(f.name)}" aria-pressed="${picked.includes(f.name)}">${esc(f.name)}</button>`).join('') + `<button type="button" class="new" data-new>${PLUS}عائلة جديدة</button>`; };
  const prodOpen = (p) => {
    prod = p; picked = p ? famsOf(p) : at ? [at] : picked.filter((n) => fams.some((f) => f.name === n)); $('pdt').textContent = p ? 'تعديل المنتج' : 'منتج جديد'; $('pn').value = p?.name || ''; $('pe').textContent = $('pok').textContent = '';
    $('prices').replaceChildren(...(p && pricesOf(p).length ? pricesOf(p).map((v) => priceRow(v)) : [priceRow()])); priceNames(); chips(); PP.set(p?.image_version || '');
    $('pq').value = p?.quantity || ''; $('pb').value = p?.barcode || ''; $('pv').setAttribute('aria-checked', p ? !!p.web_visible : true); $('pmore').open = !!(p && (p.quantity || p.barcode || !p.web_visible)); $('pdel').hidden = !p; $('pdel').reset(); $('pagain').hidden = !!p;
    if (!$('pd').open) P.open(); else { P.clean(); $('pd').querySelector('.db').scrollTop = 0; } if (!p) $('pn').focus();
  };
  const prodSave = async (again) => {
    if (saving) return; const err = (t, el) => { $('pe').textContent = t; el?.focus(); }, name = tidy($('pn').value); if (!name) return err('اكتب اسم المنتج.', $('pn'));
    const rows = [...$('prices').querySelectorAll('input')], vals = rows.map((e) => num(e.value)), bad = vals.findIndex((v) => Number.isNaN(v)); if (bad >= 0) return err('اكتب السعر بالأرقام فقط.', rows[bad]);
    const prices = vals.filter((v) => v > 0); if (!prices.length) return err('اكتب سعر المنتج.', rows[0]); const quantity = num($('pq').value); if (Number.isNaN(quantity)) { $('pmore').open = true; return err('اكتب الكمية بالأرقام فقط.', $('pq')); }
    const now = new Date().toISOString(), o = { image_version: '', unit_type: 'قطعة', created_at: now, ...prod, uuid: prod?.uuid || uid(), name, family: picked.join(SEP), quantity, barcode: $('pb').value.trim(), web_visible: $('pv').getAttribute('aria-checked') === 'true' ? 1 : 0, updated_at: now }; for (let i = 1; i <= MAX; i++) o['price' + i] = prices[i - 1] || 0;
    saving = true; let old = ''; const img = await PP.get(), ok = await write((p, f, i) => { old = swap(i, o, img); p.put(o); }); saving = false; if (!ok) return err(FULL);
    forget(old); if (!prod) navigator.storage?.persist?.().catch(() => {}); items = prod ? items.map((p) => p.uuid === o.uuid ? o : p) : [o, ...items]; if (at && !picked.includes(at)) at = ''; $('q').value = ''; draw();
    if (again) { prodOpen(null); $('pok').textContent = `أُضيف «${name}». اكتب المنتج التالي.`; } else { $('pd').close(); toast(prod ? 'حُفظ التعديل.' : 'أُضيف المنتج.'); }
  };
  const prodDelete = async () => { if (!await write((p, f, i) => { p.delete(prod.uuid); if (prod.image_version) i.delete(prod.image_version); })) return; forget(prod.image_version); items = items.filter((p) => p.uuid !== prod.uuid); $('pd').close(); draw(); toast('حُذف المنتج.'); };

  /* ───── الربط بالصفحة ───── */
  const wire = () => {
    F = dialog($('fd')); P = dialog($('pd')); FP = photoBox($('fpic'), F.touch); PP = photoBox($('ppic'), P.touch); twice($('fdel'), 'حذف العائلة', famDelete); twice($('pdel'), 'حذف المنتج', prodDelete);
    $('ideas').querySelector('div').innerHTML = IDEAS.map(([k, t], i) => `<button type="button" class="fam" data-i="${i}"><i class="im"><img src="assets/img/store/f-${k}.webp" alt=""></i><b>${t}</b></button>`).join(''); $('ideas').onclick = (e) => { const b = e.target.closest('button'); if (b) idea(b); };
    $('fams').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if ('new' in b.dataset) return famOpen(null); at = b.dataset.f; shown = PAGE; const x = $('fams').scrollLeft; draw(); $('fams').scrollLeft = x; };
    $('famed').innerHTML = PEN + 'تعديل العائلة'; $('famed').onclick = () => famOpen(fams.find((f) => f.name === at)); $('ff').onsubmit = famSave;
    $('items').onclick = (e) => { const b = e.target.closest('.it'); if (b) prodOpen(items.find((p) => p.uuid === b.dataset.u)); }; $('addp').onclick = $('nonep').onclick = () => prodOpen(null); $('more').onclick = () => { shown += PAGE; draw(); };
    let t; $('q').oninput = () => { clearTimeout(t); t = setTimeout(() => { shown = PAGE; draw(); }, 120); };
    $('addpr').onclick = () => { $('prices').append(priceRow()); priceNames(); P.touch(); $('prices').lastElementChild.querySelector('input').focus(); }; $('prices').onclick = (e) => { const b = e.target.closest('.rm'); if (b) { b.parentElement.remove(); priceNames(); P.touch(); } };
    $('pf').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; P.touch(); if ('new' in b.dataset) return famOpen(null, (o) => { picked.push(o.name); chips(); }); const n = b.dataset.f; picked = picked.includes(n) ? picked.filter((x) => x !== n) : [...picked, n]; b.setAttribute('aria-pressed', picked.includes(n)); };
    $('pv').onclick = () => { $('pv').setAttribute('aria-checked', $('pv').getAttribute('aria-checked') !== 'true'); P.touch(); }; $('pform').onsubmit = (e) => { e.preventDefault(); prodSave(false); }; $('pagain').onclick = () => prodSave(true); $('pn').addEventListener('input', () => { $('pok').textContent = ''; $('pe').textContent = ''; });
  };
  const open = async (user, say) => {
    toast = say; wire();
    try { db = await connect('bs-store-' + user); [items, fams] = await Promise.all([run('readonly', (p) => p.getAll()), run('readonly', (p, f) => f.getAll())]); items.sort((a, b) => a.created_at < b.created_at ? 1 : -1); fams.sort((a, b) => a.order - b.order); }
    catch (e) { console.error(e); toast('هذا المتصفّح يمنع الحفظ. افتح الصفحة في نافذة عادية.', 1); } draw();
  };
  return { open };
})();
