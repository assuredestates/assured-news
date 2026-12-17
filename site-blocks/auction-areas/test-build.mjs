import fs from 'fs';
const L = '/tmp/au/live/';
const core = fs.readFileSync('/mnt/project-files/website-beat-jdp/source/src/a-core.js', 'utf8');
const epages = fs.readFileSync('/mnt/project-files/website-beat-jdp/source/src/e-pages.js', 'utf8');
const block = fs.readFileSync('/mnt/project-files/website-auction-areas/auction-areas-block.js', 'utf8');
let nx = fs.readFileSync('/mnt/project-files/website-next-improvements/next-fixes-block.js', 'utf8');
// wire the two hooks the same way the live edit will
const H1 = '  if (path === "/") h = nxHomeImages(h);\n';
const H2 = 'function nxSitemap(xml) {\n';
if (nx.split(H1).length !== 2 || nx.split(H2).length !== 2) throw new Error('hook anchors');
nx = nx.replace(H1, H1 + '  h = aapLinks(h, path);\n').replace(H2, H2 + '  xml = aapSitemap(xml);\n');
fs.writeFileSync('/tmp/au/next-fixes-wired.js', nx);
// e-pages needs BJ_FAQ_PAGE etc; stub what it references
const pre = 'const BJ_FAQ_PAGE={path:"/faq"},BJ_GLOSSARY_PAGE={path:"/glossary"};const BJ_GUIDES=[];\n';
const code = pre + core + '\n' + epages + '\n' + block + '\n' + nx.replace('export default {', 'const W = {') +
  '\nreturn {bjBuild, BJ_PAGES, BJ_PROMISE_PAGE, AAP_PAGES, aapLinks, aapSitemap, nxHtml, nxSitemap, W};';
const AE_MAIN = { async fetch() { return new Response('x'); } };
const c = new Function('AE_MAIN', code)(AE_MAIN);
const tpl = fs.readFileSync(L + 'guides_landlords-selling-up-2026', 'utf8');
// harness check: rebuild /our-promise and compare the <main> with the live one
const mine = c.nxHtml(c.bjBuild(tpl, c.BJ_PROMISE_PAGE), '/our-promise');
const live = fs.readFileSync(L + 'our-promise', 'utf8');
const mm = (s) => (s.match(/<main>[\s\S]*<\/main>/) || [''])[0];
console.log('our-promise main equal', mm(mine) === mm(live), mm(mine).length, mm(live).length, 'title equal', (mine.match(/<title>.*?<\/title>/)||[])[0] === (live.match(/<title>.*?<\/title>/)||[])[0]);
fs.mkdirSync('/tmp/au/out', { recursive: true });
console.log('BJ_PAGES', c.BJ_PAGES.length);
for (const p of c.AAP_PAGES) {
  let h = c.nxHtml(c.bjBuild(tpl, p), p.path);
  if (h !== c.nxHtml(h, p.path)) console.log('NOT IDEMPOTENT', p.path);
  const ld = h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || [];
  let ok = 0; for (const s of ld) { try { JSON.parse(s.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '')); ok++; } catch (e) { console.log('LD BAD', p.path); } }
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  fs.writeFileSync('/tmp/au/out/' + p.path.slice(1) + '.html', h);
  if (h1 !== 1 || !h.includes('<title>' + p.title.replace(/&/g,'&amp;') + ' | Assured Estates</title>') || !h.includes('rel="canonical" href="https://assuredestates.co.uk' + p.path + '"')) console.log('CHECK', p.path, h1);
}
// links on existing pages
const pages = { '/auctions': 'auctions', '/areas': 'areas', '/estate-agents-stoke-on-trent': 'estate-agents-stoke-on-trent', '/estate-agents-birmingham': 'estate-agents-birmingham', '/estate-agents-coventry': 'estate-agents-coventry', '/estate-agents-staffordshire': 'estate-agents-staffordshire', '/estate-agents-walsall': 'estate-agents-walsall', '/estate-agents-warwickshire': 'estate-agents-warwickshire', '/estate-agents-wolverhampton': 'estate-agents-wolverhampton', '/estate-agents-solihull': 'estate-agents-solihull', '/guides/property-auctions-stoke-on-trent': 'guides_property-auctions-stoke-on-trent', '/probate-property-auction': 'probate-property-auction', '/property-auction-solihull': 'property-auction-solihull' };
for (const [path, f] of Object.entries(pages)) {
  const before = fs.readFileSync(L + f, 'utf8');
  const after = c.nxHtml(before, path);
  const again = c.nxHtml(after, path);
  const n = (s) => (s.match(/href=(\\?)"\/property-auction-(?!solihull)[a-z-]+\1"/g) || []).length;
  console.log(path.padEnd(42), 'new links', n(after), 'idempotent', after === again, 'delta', after.length - before.length);
  fs.writeFileSync('/tmp/au/out/link_' + f + '.html', after);
  if (/probate|solihull/.test(path)) {
    const m = after.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/);
    try { JSON.parse(m[1]); console.log('   template JSON ok'); } catch (e) { console.log('   TEMPLATE BAD'); }
  }
}
const sm = c.nxSitemap(fs.readFileSync(L + 'sitemap.xml', 'utf8'));
console.log('sitemap urls', sm.split('<url>').length - 1, 'auction pages', sm.split('/property-auction-').length - 1, 'idempotent', c.nxSitemap(sm) === sm);
fs.writeFileSync('/tmp/au/out/sitemap.xml', sm);
