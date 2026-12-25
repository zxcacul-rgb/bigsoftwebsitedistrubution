// خادم محلي بسيط للمعاينة: node serve.js
// يعرض الموقع، ويشغّل خادم التعليقات نفسه (server/worker.mjs) بقاعدة محلية في .local/comments.db
const http = require('http'), fs = require('fs'), path = require('path');
const STORE = process.env.STORE_API || 'https://www.bigsoft.top/api/'; // خادم المتاجر لصفحة «إدارة متجري»
const PORT = +process.env.PORT || 5178, DATA = process.env.COMMENTS_DB || path.join(__dirname, '.local', 'comments.db');
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg' };

/* قاعدة محلية بنفس واجهة D1 */
let api;
const loadApi = () => (api ??= (async () => {
  const { DatabaseSync } = require('node:sqlite'), worker = (await import('./server/worker.mjs')).default;
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  const db = new DatabaseSync(DATA);
  const prepare = (sql, args = []) => ({
    bind: (...a) => prepare(sql, a),
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    first: async () => db.prepare(sql).get(...args) ?? null,
    run: async () => { db.prepare(sql).run(...args); return {}; },
  });
  return (req) => worker.fetch(req, { DB: { prepare }, ADMIN_UIDS: process.env.ADMIN_UIDS });
})());

/* «إنشاء متجري»: نفس خادم النشر (server/store-demo) بقاعدة وملفات محلية في .local/store-demo */
let demo;
const loadDemo = () => (demo ??= (async () => {
  const { DatabaseSync } = require('node:sqlite'), worker = (await import('./server/store-demo/worker.mjs')).default;
  const dir = path.join(__dirname, '.local', 'store-demo'), base = process.env.DEMO_BASE || path.join(__dirname, 'server', 'store-demo', 'base'), kv = (k) => path.join(dir, 'kv', k.replace(/\W/g, '_'));
  fs.mkdirSync(path.join(dir, 'kv'), { recursive: true });
  const db = new DatabaseSync(path.join(dir, 'demo.db'));
  const prepare = (sql, args = []) => ({ bind: (...a) => prepare(sql, a), first: async () => db.prepare(sql).get(...args) ?? null, run: async () => { db.prepare(sql).run(...args); return {}; } });
  const env = {
    ...JSON.parse(fs.readFileSync(path.join(dir, 'key.json'), 'utf8')), SITE_ORIGINS: '', DB: { prepare },
    ASSETS: { fetch: async (q) => { const f = path.join(base, path.basename(new URL(q.url).pathname)); return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response(null, { status: 404 }); } },
    KV: {
      put: async (k, v, o) => { fs.writeFileSync(kv(k), v); fs.writeFileSync(kv(k) + '.json', JSON.stringify(o.metadata)); },
      getWithMetadata: async (k) => fs.existsSync(kv(k)) ? { value: new Uint8Array(fs.readFileSync(kv(k))).buffer, metadata: JSON.parse(fs.readFileSync(kv(k) + '.json', 'utf8')) } : { value: null, metadata: null },
    },
  };
  return (req) => worker.fetch(req, env, {});
})());

http.createServer(async (q, r) => {
  try {
    const p = decodeURIComponent(q.url.split('?')[0]);
    if (p.startsWith('/store-api/')) {
      const chunks = []; for await (const c of q) chunks.push(c);
      const h = {}; for (const k of ['authorization', 'content-type', 'x-store-slug']) if (q.headers[k]) h[k] = q.headers[k];
      const res = await fetch(STORE + q.url.slice(11), { method: q.method, headers: h, body: chunks.length ? Buffer.concat(chunks) : undefined });
      r.writeHead(res.status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); return r.end(await res.text());
    }
    if (p.startsWith('/demo-app/')) {
      const chunks = []; for await (const c of q) chunks.push(c);
      const res = await (await loadDemo())(new Request(`http://localhost:${PORT}${q.url}`, { method: q.method, headers: q.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
      r.writeHead(res.status, Object.fromEntries(res.headers)); if (!res.body) return r.end();
      return require('stream').Readable.fromWeb(res.body).on('error', () => r.destroy()).pipe(r);
    }
    if (p.startsWith('/api/')) {
      const chunks = []; for await (const c of q) chunks.push(c);
      const res = await (await loadApi())(new Request(`http://localhost:${PORT}${q.url}`, { method: q.method, headers: q.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
      r.writeHead(res.status, Object.fromEntries(res.headers)); return r.end(await res.text());
    }
    const f = path.join(__dirname, path.normalize(p).replace(/[\\/]$/, '/index.html'));
    if (!f.startsWith(__dirname) || /[\\/]\./.test(f.slice(__dirname.length))) return r.writeHead(403).end();
    fs.readFile(f, (e, d) => {
      if (e) return r.writeHead(404).end();
      const h = { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' }, m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
      if (!m || +m[1] >= d.length) return r.writeHead(200, h).end(d);
      const a = +m[1], z = Math.min(m[2] ? +m[2] : d.length - 1, d.length - 1);
      r.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${z}/${d.length}` }).end(d.subarray(a, z + 1));
    });
  } catch (e) { console.error(e); if (!r.headersSent) r.writeHead(500); r.end(); }
}).listen(PORT, '127.0.0.1');
