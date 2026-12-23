// Shared by render.mjs, compare.js, shots.js and behave-*.js. GET requests only, everything else is refused.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { execFile } = require('child_process');
const REPO = '/home/user/assured-news/', RB = path.resolve(__dirname, '..') + '/', SITE = 'https://assuredestates.co.uk';
const CACHE = RB + 'ref/cache/';
fs.mkdirSync(CACHE, { recursive: true });
const key = (u) => crypto.createHash('sha1').update(u).digest('hex').slice(0, 20);
// One GET with curl (it goes through this machine's proxy). FRESH=1 ignores the saved copy.
const pend = {};
function get(url) {
  const f = CACHE + key(url);
  if (!process.env.FRESH && fs.existsSync(f + '.json')) { const m = JSON.parse(fs.readFileSync(f + '.json', 'utf8')); return Promise.resolve({ ...m, body: fs.readFileSync(f + '.bin') }); }
  if (pend[url]) return pend[url];
  return (pend[url] = new Promise((ok, no) => {
    const tmp = f + '.' + process.pid + '.tmp';
    execFile('curl', ['-sS', '--compressed', '--retry', '2', '--max-time', '45', '-o', tmp, '-w', '%{http_code}\n%{content_type}\n%header{location}\n%header{cache-control}', url], (e, out) => {
      delete pend[url];
      if (e) return no(e);
      const [st, type, loc, cc] = out.split('\n'); const m = { url, status: +st, type, location: loc || '', cc: cc || '' };
      const body = fs.existsSync(tmp) ? fs.readFileSync(tmp) : Buffer.alloc(0);
      if (fs.existsSync(tmp)) fs.renameSync(tmp, f + '.bin'); else fs.writeFileSync(f + '.bin', body);
      if (m.status < 500 && m.status !== 429) fs.writeFileSync(f + '.json', JSON.stringify(m));
      ok({ ...m, body });
    });
  }));
}
// The Worker as it is live, seen from outside: a fetch() that GETs the real site.
const LIVE = { async fetch(request) {
  if (request.method !== 'GET') throw new Error('GET only');
  const r = await get(request.url); const h = new Headers();
  if (r.type) h.set('content-type', r.type); if (r.location) h.set('location', r.location); if (r.cc) h.set('cache-control', r.cc);
  return new Response([204, 301, 302, 304, 307, 308].includes(r.status) ? null : r.body, { status: r.status, headers: h });
} };
// Wraps a block file round `inner`, the way the deploy does (line-start "export default" -> return).
function wrap(file, innerName, inner, extra) {
  let s = fs.readFileSync(file, 'utf8');
  const at = s.lastIndexOf('\nexport default ');
  if (at < 0) throw new Error('no export default in ' + file);
  s = s.slice(0, at) + '\nconst __OUT = ' + s.slice(at + '\nexport default '.length) + '\nreturn { worker: __OUT' + (extra ? ', ' + extra : '') + ' };';
  return new Function(innerName, s)(inner);
}
const PLX = wrap(REPO + 'site-blocks/page-lift/dist/page-lift-block.js', 'PL_INNER', LIVE, 'PL_ASSETS, PLM_BASE');
const OLD = PLX.worker; // live + the new Page lift build
const NEWBLOCK = process.env.BLOCK || RB + 'block/dist/rebuild-block.js'; // BLOCK=/abs/file.js tests a build of your own
const newWorker = () => Object.assign(wrap(NEWBLOCK, 'RB_INNER', OLD, 'RB_PAGES').worker, { __rb: 1 }); // ... + this block
const REQ = (p) => new Request(SITE + p, { method: 'GET' });
const slug = (p) => p.replace(/^\//, '').split('?')[0].replace(/\W+/g, '-') || 'home';
const BLOCKED = /umami|cloudflareinsights|elevenlabs|challenges\.cloudflare|googletag/;
// Sends every request of a browser context through `worker`. opts.log collects refused non-GET requests (what WOULD
// have been sent); opts.onPost(route, request) may answer one with a made-up reply; opts.stub adds replies for outside
// scripts, { "part of the url": "javascript" }.
async function route(ctx, worker, opts = {}) {
  ctx.__new = !!worker.__rb;
  await ctx.route('**/*', async (r) => {
    const q = r.request(), u = new URL(q.url());
    try {
      if (q.method() !== 'GET') { if (opts.log) opts.log.push({ method: q.method(), url: q.url(), type: q.headers()['content-type'] || '', body: q.postData() || '' }); if (opts.onPost) return await opts.onPost(r, q); return await r.abort(); }
      if (opts.stub) for (const k in opts.stub) if (q.url().includes(k)) return await r.fulfill({ status: 200, headers: { 'content-type': 'application/javascript' }, body: opts.stub[k] });
      if (BLOCKED.test(u.hostname) || !/^(assuredestates\.co\.uk|images\.unsplash\.com)$/.test(u.hostname)) return await r.abort();
      if (u.hostname !== 'assuredestates.co.uk') { const x = await get(q.url()); return await r.fulfill({ status: x.status, headers: { 'content-type': x.type }, body: x.body }); }
      if (u.pathname.startsWith(PLX.PLM_BASE)) { const f = REPO + 'site-media/small/' + u.pathname.slice(PLX.PLM_BASE.length); return await r.fulfill({ status: 200, headers: { 'content-type': /jpg$/.test(f) ? 'image/jpeg' : /webm$/.test(f) ? 'video/webm' : 'video/mp4' }, body: fs.readFileSync(f) }); }
      const x = await worker.fetch(new Request(q.url(), { method: 'GET' }), {}, { waitUntil() {} });
      const h = {}; x.headers.forEach((v, k) => { h[k] = v; });
      if (opts.delay) await new Promise((k) => setTimeout(k, opts.delay));
      return await r.fulfill({ status: x.status, headers: h, body: Buffer.from(await x.arrayBuffer()) });
    } catch (e) { try { await r.abort(); } catch (_) {} if (process.env.VERBOSE) console.log('route', q.url(), e.message); }
  });
}
const ctxFor = (b, w, h, more) => b.newContext({ ...(more || {}), viewport: { width: w, height: h || (w < 1000 ? 844 : 900) }, isMobile: w < 1000, hasTouch: w < 1000 });
// Opens a page, waits for the bundler (if any) to finish, walks down once so lazy pictures and scroll effects settle.
async function open(ctx, p, o = {}) {
  const pg = await ctx.newPage(); pg.errs = [];
  pg.on('pageerror', (e) => pg.errs.push('pageerror ' + e.message));
  pg.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) pg.errs.push('console ' + m.text()); });
  await pg.goto(SITE + p, { waitUntil: 'load', timeout: 60000 });
  await pg.waitForFunction(() => !document.querySelector('script[type^="__bundler"]') && !/\{\{/.test(document.body.innerText), null, { timeout: 30000 });
  if (ctx.__new && !(await pg.$('#rb-page'))) throw new Error('the block served the OLD page: run render.mjs to see why');
  await pg.waitForTimeout(1200);
  if (o.walk !== false) {
    await pg.evaluate(async () => { const H = () => document.documentElement.scrollHeight; for (let y = 0; y < H(); y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } scrollTo(0, H()); await new Promise((r) => setTimeout(r, 300)); scrollTo(0, 0); });
    await pg.waitForTimeout(900);
  }
  return pg;
}
module.exports = { get, LIVE, OLD, newWorker, wrap, route, open, ctxFor, REQ, slug, SITE, RB, REPO, NEWBLOCK };
