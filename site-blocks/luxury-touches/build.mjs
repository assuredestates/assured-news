// Builds block.js from lx.css + lx.js. Run: node build.mjs
import fs from 'fs';
const here = new URL('.', import.meta.url).pathname;
const css = fs.readFileSync(here + 'lx.css', 'utf8').replace(/\n/g, '');
const js = fs.readFileSync(here + 'lx.js', 'utf8').replace(/\n/g, '\n');
const out = `// ==== Luxury touches (25 Dec 2026): page fade between pages, slimmer menu bar on scroll, slow photo zoom on hover (button sheen removed 26 Dec 2026), photos fade in, count-up facts, reading bar on guides/news ====
// Off switch: LX_ON = false. Wraps the previous export default (LX_INNER), keeps its other handlers. Everything is off with prefers-reduced-motion; hover effects only with a mouse.
const LX_ON = true;
const LX_CSS = ${JSON.stringify(css)};
const LX_JS = ${JSON.stringify(js)};
const LX = {
  ...LX_INNER,
  async fetch(request, env, ctx) {
    const res = await LX_INNER.fetch(request, env, ctx);
    if (!LX_ON) return res;
    const ct = (res.headers.get('content-type') || '');
    if (!ct.includes('text/html')) return res;
    return new HTMLRewriter()
      .on('head', { element(e) { e.append('<style id="lx-css">' + LX_CSS + '</style>', { html: true }); } })
      .on('body', { element(e) { e.append('<script id="lx-js">' + LX_JS + '</script>', { html: true }); } })
      .transform(res);
  }
};
export default LX;
// ==== end Luxury touches ====
`;
fs.writeFileSync(here + 'block.js', out);
console.log('block.js', out.length);
