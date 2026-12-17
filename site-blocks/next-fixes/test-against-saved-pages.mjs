import fs from 'fs';
const src = fs.readFileSync('/mnt/project-files/website-next-improvements/next-fixes-block.js', 'utf8');
const pages = '/tmp/rev/pages/';
const file = (p) => pages + (p === '/' ? '_' : p.replace(/\//g, '_')) + '.html';
const AE_MAIN = {
  async fetch(req) {
    const p = new URL(req.url).pathname;
    if (p === '/sitemap.xml') return new Response(fs.readFileSync('/tmp/rev/sitemap.xml', 'utf8'), { headers: { 'content-type': 'application/xml' } });
    const f = file(p);
    if (!fs.existsSync(f)) return new Response('nf', { status: 404, headers: { 'content-type': 'text/html' } });
    return new Response(fs.readFileSync(f, 'utf8'), { headers: { 'content-type': 'text/html; charset=utf-8', 'content-length': '1' } });
  },
  scheduled() { return 'sched'; },
};
const code = src.replace('export default {', 'const W = {') + '\nreturn {W, nxHtml, nxEsc, nxSitemap, NX_EVENTS, NX_CHAT_NEW};';
const { W, nxHtml, nxSitemap } = new Function('AE_MAIN', 'fetch', code)(AE_MAIN, globalThis.fetch);
const urls = fs.readFileSync('/tmp/rev/urls.txt', 'utf8').trim().split('\n');
let bad = 0;
const out = {};
for (const u of urls) {
  const p = new URL(u).pathname;
  const before = fs.readFileSync(file(p), 'utf8');
  const r = await W.fetch(new Request(u), {}, {});
  const h = await r.text();
  if (h !== nxHtml(h, p)) { console.log('NOT IDEMPOTENT', p); bad++; }
  const c = (s, x) => s.split(x).length - 1;
  const row = {
    og: c(h, 'og-image.png'), ogNew: c(h, 'og-share.jpg'),
    chatOld: c(h, 'document.head.appendChild(s);}}</script>') + c(h, 'document.head.appendChild(s);}}<\\u002Fscript>'),
    chatNew: c(h, 'setTimeout(go,6000)'), ev: c(h, 'window.__aeEv'), len: h.length - before.length,
    cl: r.headers.get('content-length'),
  };
  out[p] = row;
  if (row.og || row.chatOld || row.chatNew < 1 || row.ev !== 1 || row.cl) { console.log('CHECK', p, JSON.stringify(row)); bad++; }
  fs.mkdirSync('/tmp/rev/after', { recursive: true });
  fs.writeFileSync('/tmp/rev/after/' + file(p).split('/').pop(), h);
}
const pr = fs.readFileSync('/tmp/rev/after/_probate-property-auction.html', 'utf8');
console.log('probate: stripes', pr.split('#EAE6DD 0 6px').length - 1, 'Oct', pr.split('3 October 2026').length - 1, 'Dec', pr.split('Updated 17 December 2026').length - 1,
  'staffs ok', pr.split('href="/estate-agents-staffordshire" style="border:1.5px').length - 1 + pr.split('href=\\"/estate-agents-staffordshire\\" style=\\"border:1.5px').length - 1,
  'soon', pr.split('Our online auctions are launching soon, so ask').length - 1);
const hm = fs.readFileSync('/tmp/rev/after/_.html', 'utf8');
console.log('home srcset', hm.split('srcset="https://images.unsplash.com').length - 1);
const sm = await (await W.fetch(new Request('https://assuredestates.co.uk/sitemap.xml'), {}, {})).text();
console.log('sitemap urls', sm.split('<url>').length - 1, 'lastmod', sm.split('<lastmod>').length - 1, 'new', sm.split('<lastmod>2026-12-17</lastmod>').length - 1, 'old', sm.split('2026-11-26').length - 1);
fs.writeFileSync('/tmp/rev/after/sitemap.xml', sm);
for (const p of ['/index.htm', '/site.webmanifest']) { const r = await W.fetch(new Request('https://assuredestates.co.uk' + p), {}, {}); console.log(p, r.status, r.headers.get('location') || r.headers.get('content-type')); }
console.log('scheduled kept', typeof W.scheduled, 'bad', bad);
// bundler templates still parse?
for (const p of ['/sell', '/fees', '/probate-property-auction', '/property-auction-solihull']) {
  const h = fs.readFileSync('/tmp/rev/after/' + file(p).split('/').pop(), 'utf8');
  const m = h.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/);
  try { const t = JSON.parse(m[1]); console.log(p, 'template JSON ok', typeof t, String(t).includes('setTimeout(go,6000)')); } catch (e) { console.log(p, 'TEMPLATE BAD', e.message.slice(0, 80)); }
}
