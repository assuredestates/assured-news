import fs from 'fs';
const rd = f => fs.readFileSync(new URL('src/' + f, import.meta.url), 'utf8');
const re = rd('recolour.js').replace(/^\s*\/\/.*\n/gm, '').trim();
const N = 'html:not(#c1):not(#c2):not(#c3):not(#c4):not(#c5)';
const min = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/\bN (?=[.:#a])/g, N + ' ').trim();
const css = min(rd('theme.css') + '\n' + rd('hero.css') + '\n' + rd('social.css')), home = min(rd('home.css'));
const js = (re.replace(/^\s+/gm, '') + '\n' + rd('page.js').replace(/\/\*[\s\S]*?\*\//g, '').trim()).replace(/^function c12/, '(function(){function c12') + '})();';
new Function(js); // stops the build if the page script has a typing mistake
if (/<\/(style|script)/i.test(css + js + home)) throw new Error('closing tag inside css or js');
const old = { '/sold-media/auction-examples/ex1.jpg': 72479, '/sold-media/auction-examples/ex2-ff.jpg': 56603, '/sold-media/auction-examples/ex3-ff.jpg': 69770, '/complaints.pdf': 41532, '/bidder-code-of-conduct.pdf': 64614 };
const files = Object.fromEntries(Object.entries(old).map(([p, n]) => [p, [n, fs.readFileSync(new URL('files/' + p.split('/').pop(), import.meta.url)).toString('base64')]]));
const nf = (n, enc = 'base64') => fs.readFileSync(new URL('files/new/' + n, import.meta.url)).toString(enc);
const fresh = { '/og-share.jpg': ['image/jpeg', nf('og-share.jpg')], '/favicon.svg': ['image/svg+xml', nf('favicon.svg', 'utf8').trim()], '/favicon.ico': ['image/x-icon', nf('favicon.ico')],
  '/site.webmanifest': ['application/manifest+json', JSON.stringify({ name: 'Assured Estates', short_name: 'Assured Estates', icons: [192, 512].map(n => ({ src: `/icon-${n}.png?v=c12`, sizes: `${n}x${n}`, type: 'image/png' })), theme_color: '#23262B', background_color: '#FFFFFF', display: 'browser' })] };
for (const n of ['favicon-96', 'apple-touch-icon', 'icon-192', 'icon-512']) fresh['/' + n + '.png'] = ['image/png', nf(n + '.png')];
for (const n of ['share', 'auctions', 'commercial', 'lettings', 'guides']) fresh['/og/' + n + '.jpg'] = ['image/jpeg', nf('og-' + n + '.jpg')];
let s = rd('block.js').replace('__NEW__', () => JSON.stringify(fresh)).replace('__FILES__', () => JSON.stringify(files)).replace('__RECOLOUR__', () => re).replace('__MAIL__', () => rd('mail.js').trim()).replace('__HOME__', () => rd('home.js').trim().replace('__HOMECSS__', () => JSON.stringify(home))).replace('__MENU__', () => rd('menu.js').trim()).replace('__CSS__', () => JSON.stringify(css)).replace('__JS__', () => JSON.stringify(js));
if ((s.match(/^export default /gm) || []).length !== 1) throw new Error('one export default only');
fs.mkdirSync(new URL('dist', import.meta.url), { recursive: true }); fs.writeFileSync(new URL('dist/colours-12-block.js', import.meta.url), s);
fs.writeFileSync(new URL('dist/test.mjs', import.meta.url), 'const CO12_INNER = { fetch: r => globalThis.__inner(r) };\n' + s);
let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007;
console.log('block', s.length, 'chars, checksum', a, '| css', css.length, '| js', js.length, '| home', home.length);
