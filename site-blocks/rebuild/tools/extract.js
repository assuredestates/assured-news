// node extract.js </path> [out.html]: takes the FINAL state of the present page (unpacked, scripts settled, reduced
// motion so no fade-in classes) and writes the content part (everything between the shared header/search panel and the
// shared "proudly supporting" band) as clean HTML: a first draft of block/pages/<name>.html to finish by hand.
// Styles are written exactly as the browser holds them ("font-size: 38px"): the site's CSS matches some style texts,
// and those matches must stay as they are today.
const L = require('./lib'); const fs = require('fs'); const { chromium } = require('playwright');
(async () => {
  const p = process.argv[2], out = process.argv[3] || L.RB + 'ref/' + L.slug(p) + '/content.html';
  const b = await chromium.launch(); const c = await L.ctxFor(b, 1440, 900, { reducedMotion: 'reduce' }); await L.route(c, L.OLD); const pg = await L.open(c, p);
  const html = await pg.evaluate(() => {
    const page = document.querySelector('.ae-page'), wrap = page.parentElement, box = document.createElement('div');
    let n = page; while (n && !(n.nodeType === 1 && n.matches('#ae-give'))) { box.appendChild(n.cloneNode(true)); n = n.nextSibling; }
    const q = (s) => [...box.querySelectorAll(s)];
    q('.ae-page>header').forEach((e) => e.remove()); // the old, hidden header: the shared one is in the frame
    q('span.sc-interp').forEach((e) => e.removeAttribute('class')); // the span itself stays: the CSS sees it
    q('.po2-glb').forEach((e) => e.replaceWith(...e.childNodes));
    q('.lb-ts').forEach((e) => { e.innerHTML = ''; });
    q('ul.ae-ac,[data-ae-ac]+ul+span').forEach((e) => e.remove());
    q('[data-ae-ac]').forEach((e) => ['data-ae-ac', 'role', 'aria-autocomplete', 'aria-controls', 'aria-expanded'].forEach((a) => e.removeAttribute(a)));
    q('*').forEach((e) => {
      [...e.attributes].forEach((a) => { if (/^data-(dc-tpl|px-pad)$/.test(a.name)) e.removeAttribute(a.name); });
      e.classList.remove('po2-r', 'po2-in', 'po2-z', 'po2-il', 'po2-ilt', 'ae-acw', 'po2-fold', 'ae-ns');
      if (e.hasAttribute('class') && !e.getAttribute('class').trim()) e.removeAttribute('class');
      if (e.matches('.px-b,.px-hero,.px-sellhero')) ['margin-left', 'margin-right'].forEach((k) => e.style.removeProperty(k)); // measured by script today, CSS in the rebuild
      if (e.getAttribute('style') === '') e.removeAttribute('style');
    });
    return box.innerHTML;
  });
  fs.mkdirSync(require('path').dirname(out), { recursive: true }); fs.writeFileSync(out, html); console.log(out, html.length); await b.close();
})();
