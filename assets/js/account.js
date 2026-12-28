/* حساب صاحب المتجر في Firebase: حساب دخول فيه الاسم ورقم واتساب، ومستند باسمه. التفاصيل في CONTEXT.md.
   على جهاز التطوير تجيب serve.js بدل Firebase، فلا تُنشأ حسابات حقيقية أثناء التجربة. */
const Account = (() => {
  const LIVE = /(github\.io|bigsoft\.top|bigsoftdistribution\.com)$/.test(location.hostname), KEY = 'AIzaSyCPOhJgYSi55W5aTnK8Psc-pA-Me2bZkFE';
  const AUTH = LIVE ? 'https://identitytoolkit.googleapis.com/v1/accounts:' : 'firebase/accounts:';
  const TOKEN = LIVE ? 'https://securetoken.googleapis.com/v1/token' : 'firebase/token';
  const DOCS = LIVE ? 'https://firestore.googleapis.com/v1/projects/migabigsoft/databases/(default)/documents/mobilestatus/' : 'firebase/mobilestatus/';
  const SAVED = 'bs-user';

  let user = null; try { user = JSON.parse(localStorage.getItem(SAVED)); } catch {} if (!user?.uid) user = null;
  const keep = () => { try { user ? localStorage.setItem(SAVED, JSON.stringify(user)) : localStorage.removeItem(SAVED); } catch {} };

  const SAY = [
    [/EMAIL_EXISTS/, 'هذا البريد له حساب. ادخل بكلمة مروره.', 'exists'], [/INVALID_EMAIL|MISSING_EMAIL/, 'البريد الإلكتروني غير صحيح.', 'email'], [/WEAK_PASSWORD/, 'كلمة المرور قصيرة: 6 أحرف على الأقل.', 'password'],
    [/EMAIL_NOT_FOUND|INVALID_PASSWORD|INVALID_LOGIN_CREDENTIALS/, 'البريد أو كلمة المرور غير صحيحة.'], [/USER_DISABLED/, 'هذا الحساب موقوف. تواصل معنا على واتساب.'], [/TOO_MANY|LIMIT|QUOTA/, 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.'],
  ];
  const call = async (url, body, opt = {}) => {
    const stop = AbortSignal.timeout ? AbortSignal.timeout(25000) : undefined; let r;
    try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...opt.headers }, body: body && JSON.stringify(body), signal: stop, ...opt.init }); } catch { throw { text: 'لا يوجد اتصال بالإنترنت. أعد المحاولة.', net: 1 }; }
    const j = await r.json().catch(() => ({})); if (r.ok) return j;
    const m = String(j.error?.message || ''), hit = SAY.find(([re]) => re.test(m)); throw { text: hit?.[1] || 'تعذّر الاتصال بالخادم. أعد المحاولة بعد قليل.', at: hit?.[2], status: r.status };
  };
  const auth = (what, body, headers) => call(`${AUTH}${what}?key=${KEY}`, body, { headers });

  /* الاسم والرقم ومستند الحساب. ما لم يصل (انقطاع الشبكة) يبقى في pending ويُعاد عند الفتح التالي */
  const put = async (token) => {
    await auth('update', { idToken: token, displayName: user.name, photoUrl: 'https://wa.me/' + user.phone.slice(1), returnSecureToken: false });
    const id = 'web_' + user.uid, T = (v) => ({ stringValue: v });
    const fields = { device_uuid: T(id), username: T(user.name), phone: T(user.email), device_name: T('تطبيق الطلبيات (الموقع)'), created_at: T(user.pending), block: T('false'), version: T('DEMO'), storecode: T('') };
    try { await call(`${DOCS}${id}?currentDocument.exists=false&key=${KEY}`, { fields }, { init: { method: 'PATCH' } }); }
    catch (e) { if (!e.status || !await exists(id)) throw e; }
    delete user.pending; keep();
  };
  const exists = (id) => call(`${DOCS}${id}?key=${KEY}&mask.fieldPaths=block`, null, { init: { method: 'GET', body: undefined } }).then(() => true, () => false);
  const fill = async (token, name, phone) => { Object.assign(user, { name, phone, pending: new Date().toISOString() }); keep(); try { await put(token); } catch (e) { console.warn('account', e.status || 'offline'); } };
  const flush = async () => {
    if (!user?.pending) return;
    try { const t = await call(`${TOKEN}?key=${KEY}`, { grant_type: 'refresh_token', refresh_token: user.refresh }); user.refresh = t.refresh_token || user.refresh; keep(); await put(t.id_token); } catch (e) { console.warn('account', e.status || 'offline'); }
  };

  let fresh = ''; // رمز الدخول الحالي، في الذاكرة وحدها
  const begin = (j, email) => { fresh = j.idToken; user = { uid: j.localId, email, name: j.displayName || '', phone: '', refresh: j.refreshToken }; };

  const signUp = async ({ name, email, phone, password }) => {
    const j = await auth('signUp', { email, password, returnSecureToken: true }); begin(j, email);
    await fill(fresh, name, phone);
  };
  /* true = دخل. false = حسابه من برنامج التوزيع وينقصه رقم واتساب */
  const signIn = async ({ email, password }) => {
    begin(await auth('signInWithPassword', { email, password, returnSecureToken: true }), email);
    const { users: [u = {}] = [] } = await auth('lookup', { idToken: fresh }); user.name = u.displayName || user.name || email.split('@')[0]; user.phone = u.photoUrl?.match(/^https:\/\/wa\.me\/(\d+)$/)?.[1].replace(/^/, '+') || ''; if (!user.phone) return false;
    keep(); return true;
  };
  const complete = ({ phone }) => fill(fresh, user.name, phone);
  const reset = (email) => auth('sendOobCode', { requestType: 'PASSWORD_RESET', email }, { 'X-Firebase-Locale': 'ar' });
  const signOut = () => { user = null; keep(); };

  /* 0550 12 34 56 أو ‎+213… أو رقم دولي ← صيغة واحدة ‎+213550123456 */
  const phoneOf = (s) => {
    const t = s.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/[^\d+]/g, '').replace(/^00/, '+'), n = t.replace(/\D/g, '');
    if (/^0[567]\d{8}$/.test(n)) return '+213' + n.slice(1); if (/^2130?[567]\d{8}$/.test(n)) return '+213' + n.slice(-9); return t[0] === '+' && /^[1-9]\d{8,14}$/.test(n) && !n.startsWith('213') ? '+' + n : '';
  };
  return { get user() { return user; }, signUp, signIn, complete, reset, signOut, flush, phoneOf };
})();
