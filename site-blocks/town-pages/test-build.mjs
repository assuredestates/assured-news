import fs from 'fs';
const L = '/tmp/tp/live/';
const core = fs.readFileSync('/mnt/project-files/website-beat-jdp/source/src/a-core.js', 'utf8');
const epages = fs.readFileSync('/mnt/project-files/website-beat-jdp/source/src/e-pages.js', 'utf8');
const aap = fs.readFileSync('/mnt/project-files/website-auction-areas/auction-areas-block.js', 'utf8');
const atp = fs.readFileSync('/tmp/tp/town-pages-block.js', 'utf8');
let nx = fs.readFileSync('/tmp/au/next-fixes-wired.js', 'utf8');
const H1 = '  h = aapLinks(h, path);\n', H2 = '  xml = aapSitemap(xml);\n';
if (nx.split(H1).length !== 2 || nx.split(H2).length !== 2) throw new Error('hook anchors');
nx = nx.replace(H1, H1 + '  h = atpLinks(h, path);\n').replace(H2, H2 + '  xml = atpSitemap(xml);\n');
const pre = 'const BJ_FAQ_PAGE={path:"/faq"},BJ_GLOSSARY_PAGE={path:"/glossary"};const BJ_GUIDES=[];\n';
const code = pre + core + '\n' + epages + '\n' + aap + '\n' + atp + '\n' + nx.replace('export default {', 'const W = {') +
  '\nreturn {bjBuild, bjFor, BJ_PAGES, AAP_PAGES, ATP_PAGES, ATP_TOWNS, ATP_DESC, atpLinks, nxHtml, nxSitemap};';
const AE_MAIN = { async fetch() { return new Response('x'); } };
const c = new Function('AE_MAIN', code)(AE_MAIN);
const tpl = fs.readFileSync(L + 'guides_landlords-selling-up-2026', 'utf8');
fs.mkdirSync('/tmp/tp/out', { recursive: true });
console.log('BJ_PAGES', c.BJ_PAGES.length, 'ATP', c.ATP_PAGES.length, 'bjFor lichfield', !!c.bjFor('/estate-agents-lichfield'), 'bjFor walsall (must be false)', !!c.bjFor('/estate-agents-walsall'));
const strip = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
for (const p of c.ATP_PAGES) {
  let h = c.nxHtml(c.bjBuild(tpl, p), p.path);
  if (h !== c.nxHtml(h, p.path)) console.log('NOT IDEMPOTENT', p.path);
  for (const s of h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || []) { try { JSON.parse(s.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '')); } catch (e) { console.log('LD BAD', p.path); } }
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  const main = (h.match(/<main>[\s\S]*<\/main>/) || [''])[0];
  const words = strip(main.replace(/<style>[\s\S]*?<\/style>/g, '')).split(' ').length;
  const desc = (h.match(/<meta name="description" content="([^"]*)">/) || [])[1] || '';
  const ok = h1 === 1 && h.includes('<title>' + p.title + ' | Assured Estates</title>') && h.includes('rel="canonical" href="https://assuredestates.co.uk' + p.path + '"') && desc === p.desc.replace(/&/g,'&amp;');
  console.log(p.path.padEnd(36), ok ? 'ok' : 'CHECK', 'words', words, 'desc', p.desc.length, 'title', (p.title + ' | Assured Estates').length, /undefined|NaN/.test(main) ? 'UNDEFINED!' : '');
  fs.writeFileSync('/tmp/tp/out/' + p.path.slice(1) + '.html', h);
}
// auction town pages: agency link re-pointed
for (const t of c.ATP_TOWNS) {
  const p = c.AAP_PAGES.find((x) => x.path === '/property-auction-' + t.slug);
  const ok = p && p.body.includes(`<a href="/estate-agents-${t.slug}">estate agents in ${t.name}</a>`);
  if (!ok) console.log('AGENCY LINK MISSING', t.slug);
}
// existing pages
const pages = { '/auctions': 'auctions', '/areas': 'areas', '/fees': 'fees', '/buy': 'buy', '/our-promise': 'our-promise', '/faq': 'faq', '/guides/legal-pack-checklist-for-buyers': 'guides_legal-pack-checklist-for-buyers', '/guides/first-time-buyer-guide': 'guides_first-time-buyer-guide', '/guides/landlords-selling-up-2026': 'guides_landlords-selling-up-2026' };
for (const a of ['stoke-on-trent', 'birmingham', 'coventry', 'staffordshire', 'walsall', 'warwickshire', 'wolverhampton', 'solihull']) pages['/estate-agents-' + a] = 'estate-agents-' + a;
for (const [path, f] of Object.entries(pages)) {
  const before = fs.readFileSync(L + f, 'utf8');
  const after = c.nxHtml(before, path), again = c.nxHtml(after, path);
  const n = (s) => (s.match(/href=(\\?)"\/estate-agents-(newcastle-under-lyme|stafford|lichfield|tamworth|burton-upon-trent|cannock|dudley|west-bromwich|sutton-coldfield|nuneaton|rugby|leamington-spa)\1/g) || []).length;
  const d = (after.match(/<meta name="description" content="([^"]*)">/) || [])[1] || '';
  const og = (after.match(/<meta property="og:description" content="([^"]*)">/) || [])[1] || '';
  console.log(path.padEnd(42), 'town links', n(after), 'idem', after === again, 'delta', after.length - before.length, 'desc', d.length, og === d ? 'og=' : 'OG DIFF', c.ATP_DESC[path] ? (d === c.ATP_DESC[path] ? 'NEWDESC' : 'DESC NOT APPLIED') : '');
  fs.writeFileSync('/tmp/tp/out/link_' + f + '.html', after);
  const m = after.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/);
  if (m) { try { const j = JSON.parse(m[1]); console.log('   template JSON ok', j.includes ? '' : '', m[1].includes(JSON.stringify(c.ATP_DESC[path] || 'zz').slice(1, -1)) ? 'template desc swapped' : 'template desc NOT swapped'); } catch (e) { console.log('   TEMPLATE BAD', e.message); } }
}
const a = fs.readFileSync('/tmp/tp/out/link_auctions.html', 'utf8');
console.log('auctions: E&W', (a.match(/England and Wales/g) || []).length, 'nationwide', (a.match(/nationwide/g) || []).length, 'Staffs', (a.match(/across Staffordshire, the West Midlands and Warwickshire/g) || []).length);
const sm = c.nxSitemap(fs.readFileSync(L + 'sitemap.xml', 'utf8'));
console.log('sitemap urls', sm.split('<url>').length - 1, 'town agency', (sm.match(/estate-agents-(newcastle-under-lyme|stafford|lichfield|tamworth|burton-upon-trent|cannock|dudley|west-bromwich|sutton-coldfield|nuneaton|rugby|leamington-spa)</g) || []).length, 'idempotent', c.nxSitemap(sm) === sm);
