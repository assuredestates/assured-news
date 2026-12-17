const fs = require('fs'), path = require('path');
const B = require('/tmp/hdrjs/load.js')(process.argv[2]);
const dir = '/tmp/hdr/pages';
const cnt = (h, a) => h.split(a).length - 1;
let bad = 0, n = 0;
for (const f of fs.readdirSync(dir)) {
  const h = fs.readFileSync(path.join(dir, f), 'utf8');
  if (!h.includes('ae-mm')) continue;
  n++;
  let p = f.replace(/\.html$/, '').replace(/_/g, '/'); if (p === '/') p = '/';
  const o = B.hdr4(h, p);
  const tmpl = cnt(h, B.h4Esc(B.H4_NAV_OLD_START));
  const checks = {
    oldContact: cnt(o, '<summary>Contact</summary>') === 0 && cnt(o, B.h4Esc('<summary>Contact</summary>')) === 0,
    cu: cnt(o, '<a class=ae-cu href=/contact>Contact us</a>') === 1,
    cuT: cnt(o, B.h4Esc('<a class=ae-cu href=/contact>Contact us</a>')) === tmpl,
    mega: cnt(o, '<details class="ae-ct ae-mg" name=aenav>') === 3,
    news: cnt(o, '<summary>News</summary>') === 2 && cnt(o, '<summary>News</summary><div><a href=/news>') === 1,
    css: cnt(o, '<style id=ae-h4-css>') === 1 + tmpl,
    oldNews: cnt(o, 'Property news<small>Our weekly round-up</small>') === 0,
    mmContact: cnt(o, '<a href=/contact>Contact us</a><div class=ae-mm-c>') === 1,
    phLabel: cnt(o, 'aria-label="Call us on 0121 815 0208"') === 1,
    idem: B.hdr4(o, p) === o,
    sameLenOutsideHeader: o.length > h.length,
  };
  if (p === '/contact') { checks.contact = o.includes('id="aec-form"') && cnt(o, '<main') === 1 && cnt(o, '</main>') === 1; }
  const fails = Object.entries(checks).filter(([k, v]) => !v).map(([k]) => k);
  if (fails.length) { bad++; console.log('FAIL', p, fails.join(',')); }
}
console.log('pages', n, 'bad', bad);
// parse check of the bundler template JSON strings: find each JSON template and JSON.parse it
