/* ─────────────────────────────────────────────
   خادم التعليقات (Cloudflare Worker + قاعدة D1)
   GET    /api/comments?before=ID   آخر التعليقات
   POST   /api/comments             تعليق جديد {text, stars}  (يتطلّب تسجيل الدخول)
   DELETE /api/comments/ID          حذف: صاحب التعليق أو المدير
   الهوية: رمز Firebase نفسه الذي يصدره حساب تطبيق BIGSOFT، ونتحقّق من توقيعه هنا.
   ───────────────────────────────────────────── */
const PROJECT = 'migabigsoft', PAGE = 20, MAX = 600, DAY = 5, GAP = 20_000;
const KEYS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const part = (s) => JSON.parse(new TextDecoder().decode(b64(s)));

let keys = { at: 0, list: [] };
const findKey = async (kid) => {
  const hit = () => keys.list.find((k) => k.kid === kid);
  if (Date.now() - keys.at > 3_600_000 || (!hit() && Date.now() - keys.at > 60_000)) {
    const r = await fetch(KEYS); if (!r.ok) throw new Error('keys');
    keys = { at: Date.now(), list: (await r.json()).keys };
  }
  return hit();
};

/* يعيد {uid, name} أو null */
const whoIs = async (req) => {
  const t = (req.headers.get('Authorization') || '').match(/^Bearer ([\w-]+)\.([\w-]+)\.([\w-]+)$/); if (!t) return null;
  let head, body; try { head = part(t[1]); body = part(t[2]); } catch { return null; }
  const now = Date.now() / 1000;
  if (head.alg !== 'RS256' || body.aud !== PROJECT || body.iss !== `https://securetoken.google.com/${PROJECT}` || !body.sub || typeof body.sub !== 'string' || !(body.exp > now) || !(body.iat < now + 60)) return null;
  const jwk = await findKey(head.kid); if (!jwk) return null;
  const alg = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, alg, false, ['verify']);
  if (!(await crypto.subtle.verify(alg, key, b64(t[3]), new TextEncoder().encode(`${t[1]}.${t[2]}`)))) return null;
  return { uid: body.sub, name: String(body.name || '').trim().slice(0, 40) || 'زبون BIGSOFT' };
};

let ready = false;
const table = async (db) => {
  if (ready) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT NOT NULL, name TEXT NOT NULL, stars INTEGER, text TEXT NOT NULL, at INTEGER NOT NULL)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS comments_uid ON comments (uid, at)').run();
  ready = true;
};

const api = async (req, env, url) => {
  const db = env.DB, id = url.pathname.match(/^\/api\/comments\/(\d{1,15})$/)?.[1];
  if (!id && url.pathname !== '/api/comments') return json({ error: 'not_found' }, 404);
  await table(db);
  const me = await whoIs(req), boss = !!me && String(env.ADMIN_UIDS || '').split(',').map((s) => s.trim()).includes(me.uid);
  const view = (r) => ({ id: r.id, name: r.name, stars: r.stars, text: r.text, at: r.at, own: boss || (!!me && r.uid === me.uid) });

  if (req.method === 'GET' && !id) {
    const before = Number(url.searchParams.get('before')) || Number.MAX_SAFE_INTEGER;
    const { results } = await db.prepare('SELECT * FROM comments WHERE id < ? ORDER BY id DESC LIMIT ?').bind(before, PAGE + 1).all();
    return json({ list: results.slice(0, PAGE).map(view), more: results.length > PAGE });
  }
  if (!me) return json({ error: 'login' }, 401);

  if (req.method === 'POST' && !id) {
    if (Number(req.headers.get('Content-Length')) > 8000) return json({ error: 'long' }, 413);
    let b; try { b = await req.json(); } catch { return json({ error: 'bad' }, 400); }
    const text = String(b?.text ?? '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim(), stars = [1, 2, 3, 4, 5].includes(b?.stars) ? b.stars : null;
    if (text.length < 2) return json({ error: 'short' }, 400);
    if (text.length > MAX) return json({ error: 'long' }, 400);
    const now = Date.now(), last = await db.prepare('SELECT COUNT(*) AS n, MAX(at) AS t FROM comments WHERE uid = ? AND at > ?').bind(me.uid, now - 86_400_000).first();
    if (last.n >= DAY || (last.t && now - last.t < GAP)) return json({ error: 'slow' }, 429);
    const row = await db.prepare('INSERT INTO comments (uid, name, stars, text, at) VALUES (?, ?, ?, ?, ?) RETURNING *').bind(me.uid, me.name, stars, text, now).first();
    return json(view(row), 201);
  }
  if (req.method === 'DELETE' && id) {
    const row = await db.prepare('SELECT uid FROM comments WHERE id = ?').bind(Number(id)).first();
    if (!row) return json({ error: 'not_found' }, 404);
    if (!boss && row.uid !== me.uid) return json({ error: 'forbidden' }, 403);
    await db.prepare('DELETE FROM comments WHERE id = ?').bind(Number(id)).run();
    return json({ ok: true });
  }
  return json({ error: 'method' }, 405);
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try { return await api(req, env, url); } catch (e) { console.error(e); return json({ error: 'server' }, 500); }
  },
};
