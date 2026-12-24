/* تسجيل الدخول بحساب تطبيق BIGSOFT (Firebase) والتعليقات */
{
  const $ = (s) => document.querySelector(s);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  /* مفتاح Firebase العام للويب، نفسه في التطبيق. ليس كلمة سر: يعرّف المشروع فقط */
  const KEY = 'AIzaSyCPOhJgYSi55W5aTnK8Psc-pA-Me2bZkFE', API = '/api/comments', BOX = 'bigsoft-account';
  const STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.800l3.100 6.500 7.100.900-5.200 4.900 1.300 7.100L12 17.700l-6.300 3.500L7 14.100 1.800 9.200l7.100-.900z"/></svg>';
  const SAY = { login: 'انتهت جلستك، سجّل الدخول من جديد.', short: 'اكتب رأيك أولاً.', long: 'التعليق طويل، الحد 600 حرف.', slow: 'أرسلت تعليقاً قبل قليل، انتظر ثم حاول من جديد.', net: 'تعذّر الاتصال. تأكّد من الإنترنت ثم حاول من جديد.' };

  /* ───────── الجلسة ───────── */
  let me = null; try { me = JSON.parse(localStorage.getItem(BOX)); } catch {}
  const keep = (v) => { me = v; try { v ? localStorage.setItem(BOX, JSON.stringify(v)) : localStorage.removeItem(BOX); } catch {} paint(); };
  const signIn = async (email, password) => {
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
    const j = await r.json();
    if (!r.ok) {
      const m = String(j.error?.message || '');
      throw new Error(/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL/.test(m) ? 'البريد أو كلمة المرور غير صحيحة.' : /DISABLED/.test(m) ? 'هذا الحساب موقوف. تواصل معنا.' : /TOO_MANY/.test(m) ? 'محاولات كثيرة. انتظر قليلاً ثم حاول من جديد.' : 'تعذّر تسجيل الدخول. حاول من جديد.');
    }
    keep({ name: (j.displayName || '').trim() || 'زبون BIGSOFT', id: j.idToken, ref: j.refreshToken, exp: Date.now() + j.expiresIn * 1000 });
  };
  const token = async () => {
    if (!me) return null; if (me.exp - 60000 > Date.now()) return me.id;
    const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${KEY}`, { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: me.ref }) });
    if (!r.ok) { if (r.status < 500) keep(null); return null; }
    const j = await r.json(); keep({ ...me, id: j.id_token, ref: j.refresh_token, exp: Date.now() + j.expires_in * 1000 }); return me.id;
  };
  const call = async (path = '', o = {}) => {
    const t = await token(), r = await fetch(API + path, { ...o, headers: { ...(o.body && { 'Content-Type': 'application/json' }), ...(t && { Authorization: 'Bearer ' + t }) } });
    const j = await r.json(); if (!r.ok) { if (r.status === 401) keep(null); throw Object.assign(new Error(SAY[j.error] || SAY.net), { known: true }); }
    return j;
  };
  const why = (e) => (e.known ? e.message : SAY.net);

  /* ───────── نافذة الدخول ───────── */
  const lg = $('#lg'), f = $('#lgform'), err = $('#lgerr'), go = $('#lggo'), top = $('#lgopen'), menu = $('#lgmenu');
  const ask = () => { err.textContent = ''; lg.showModal(); };
  const shut = (v) => { menu.hidden = !v; top.setAttribute('aria-expanded', !!v); };
  top.addEventListener('click', () => (me ? shut(menu.hidden) : ask()));
  $('#lgout').addEventListener('click', () => { shut(false); keep(null); load(true); top.focus(); });
  document.addEventListener('click', (e) => { if (!menu.hidden && !e.target.closest('.rvuser')) shut(false); });
  $('#lgx').addEventListener('click', () => lg.close());
  lg.addEventListener('click', (e) => { if (e.target === lg) lg.close(); });
  lg.addEventListener('close', () => { f.elements.password.value = ''; });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (go.disabled) return;
    const email = f.elements.email.value.trim().toLowerCase(), pass = f.elements.password.value;
    if (!email || !pass) { err.textContent = 'اكتب البريد وكلمة المرور.'; return; }
    go.disabled = true; go.textContent = 'لحظة…'; err.textContent = '';
    try { await signIn(email, pass); lg.close(); load(true); } catch (x) { err.textContent = x instanceof TypeError ? SAY.net : x.message; }
    go.disabled = false; go.textContent = 'دخول';
  });

  /* ───────── كتابة التعليق ───────── */
  const form = $('#tkform'), area = $('#tktext'), send = $('#tksend'), msg = $('#tkmsg'), pick = $('#tkstars'); let stars = 0;
  for (let i = 1; i <= 5; i++) {
    const l = el('label'), r = el('input'); r.type = 'radio'; r.name = 'stars'; r.value = i; r.setAttribute('aria-label', `${i} من 5`);
    r.addEventListener('change', () => rate(i)); l.innerHTML = STAR; l.prepend(r); pick.append(l);
  }
  const rate = (n) => { stars = n; [...pick.children].forEach((l, i) => { l.classList.toggle('on', i < n); if (!n) l.firstChild.checked = false; }); };
  $('#tklogin').addEventListener('click', ask);
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (send.disabled) return;
    const text = area.value.trim(); if (text.length < 2) { msg.textContent = SAY.short; area.focus(); return; }
    send.disabled = true; msg.textContent = '';
    try { const c = await call('', { method: 'POST', body: JSON.stringify({ text, stars: stars || null }) }); area.value = ''; rate(0); const li = row(c); list.prepend(li); li.classList.add('new'); msg.textContent = 'شكراً، نُشر تعليقك.'; }
    catch (x) { msg.textContent = why(x); }
    send.disabled = false;
  });

  /* ───────── القائمة ───────── */
  const list = $('#tklist'), more = $('#tkmore'); let last = 0, loaded = false, turn = 0;
  const day = (t) => new Date(t).toLocaleDateString('ar-DZ', { day: 'numeric', month: 'long', year: 'numeric' });
  const row = (c) => {
    const li = el('li'), av = el('span', 'av2', [...c.name.trim()][0]?.toUpperCase()), box = el('div'), head = el('div', 'by'), nm = el('b', '', c.name); av.setAttribute('aria-hidden', 'true'); nm.dir = 'auto';
    head.append(nm); if (c.stars) { const s = el('span', 'st'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${c.stars} من 5`); s.innerHTML = STAR.repeat(c.stars); head.append(s); }
    const p = el('p', '', c.text); p.dir = 'auto';
    const foot = el('div', 'ft2'); foot.append(el('span', '', c.date || day(c.at)));
    if (c.own) {
      const d = el('button', '', 'حذف'); d.type = 'button'; let sure = 0;
      d.addEventListener('click', async () => {
        if (!sure) { d.textContent = 'تأكيد الحذف'; sure = setTimeout(() => { sure = 0; d.textContent = 'حذف'; }, 4000); return; }
        clearTimeout(sure); d.disabled = true;
        try { await call('/' + c.id, { method: 'DELETE' }); li.remove(); } catch (x) { d.disabled = false; sure = 0; d.textContent = 'حذف'; msg.textContent = why(x); }
      });
      foot.append(d);
    }
    box.append(head, p, foot); li.append(av, box); return li;
  };
  const google = () => REVIEWS.list.map((r) => row({ ...r, date: `${r.date}، من Google Play` }));
  const load = async (fresh) => {
    if (!fresh && loaded) return; loaded = true; const mine = ++turn;
    if (!list.children.length) list.append(...google());
    try { const j = await call(); if (mine !== turn) return; list.replaceChildren(...j.list.map(row), ...google()); last = j.list.at(-1)?.id; more.hidden = !j.more; }
    catch { if (mine === turn) loaded = false; }
  };
  more.addEventListener('click', async () => {
    more.disabled = true; const mine = turn;
    try { const j = await call('?before=' + last); if (mine === turn) { list.children[list.children.length - REVIEWS.list.length - 1].after(...j.list.map(row)); last = j.list.at(-1)?.id ?? last; more.hidden = !j.more; } } catch (x) { msg.textContent = why(x); }
    more.disabled = false;
  });

  const paint = () => {
    top.textContent = me ? me.name : 'تسجيل الدخول'; top.dir = 'auto'; top.classList.toggle('in', !!me);
    if (!me) shut(false); $('#tkout').hidden = !!me; form.hidden = !me; $('#tkname').textContent = me ? me.name : '';
  };
  paint();
  window.Talk = { load };
}
