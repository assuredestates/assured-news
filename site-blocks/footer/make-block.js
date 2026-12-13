// Builds footer-block.js (the block that goes before `export default` in the main Worker) from footer-parts.js.
const fs = require('fs');
const icons = fs.readFileSync(__dirname + '/icons.txt', 'utf8').trim().split('\n');
let parts = fs.readFileSync(__dirname + '/footer-parts.js', 'utf8')
  .replace('__PHONE__', icons[0]).replace('__MAIL__', icons[1]).replace('__PLUS__', icons[2]);
// evaluate parts to get the final CSS string, then add !important to every declaration
const ctx = {};
new Function('ctx', parts + '\nctx.css = AEF_CSS;')(ctx);
let css = ctx.css;
const inner = css.slice(css.indexOf('>') + 1, css.lastIndexOf('</style>'));
function importantize(block) {
  // split declarations on ; outside url(...)
  let out = [], cur = '', depth = 0;
  for (const ch of block) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map(d => d.trim()).filter(Boolean).map(d => /!important$/.test(d) ? d : d + '!important').join(';');
}
let res = '', i = 0;
while (i < inner.length) {
  const o = inner.indexOf('{', i);
  if (o < 0) { res += inner.slice(i); break; }
  const sel = inner.slice(i, o);
  if (sel.trim().startsWith('@media')) { res += sel + '{'; i = o + 1; continue; }
  const c = inner.indexOf('}', o);
  res += sel + '{' + importantize(inner.slice(o + 1, c)) + '}';
  i = c + 1;
  while (inner[i] === '}') { res += '}'; i++; }
}
const finalCss = '<style id="ae-foot-css">' + res
  + 'html body div.ae-mobile-bar' + ':not(#aef-x1):not(#aef-x2){display:none!important}'
  + '</style>';
// keep the data parts of footer-parts.js (constants + aefHtml), drop its CSS builder
const head = parts.slice(0, parts.indexOf('const AEF_X'));
const block = head.replace("function aefHtml(logoSvg, year) {", "function aefHtml(year) {\n  const logoSvg = AEF_LOGO;")
  .replace("return '<footer id=\"ae-foot\" class=\"aef\"><div class=\"aef-in\"><div class=\"aef-top\">'", "return '<footer id=\"ae-foot\" class=\"aef\">' + AEF_CSS + '<div class=\"aef-in\"><div class=\"aef-top\">'")
  + `// Logo: the header's Skyline drawing (SKY_SVG) in white + gold, with its own class so header rules never touch it.
const AEF_LOGO = SKY_SVG.replace('class="ae-wm ae-wm-2"', 'class="aef-mark"').split('stroke="#12213F"').join('stroke="#FFFFFF"').split('fill="#12213F"').join('fill="#FFFFFF"');
// All rules carry !important and 3 ids of weight so older footer rules (guides.css, colours block) cannot leak in.
// The last rule hides the fixed phone "Free valuation" bar on the 4 older pages (thanby chose 2026-12-13; header has the button).
const AEF_CSS = ${JSON.stringify(finalCss)};
// Swap: the first footer in the page copy and the first in the bundler template copy (JSON, closes with TPL_CLOSE) become
// the new footer. Runs after dropLeftovers(), so /sell and /fees have only one footer per copy. Fails safe: no footer, no change.
function aefSwap(html) {
  if (typeof html !== 'string' || html.indexOf('<footer') < 0 || html.indexOf('id="ae-foot"') > -1) return html;
  const plain = aefHtml(new Date().getUTCFullYear());
  const tpl = JSON.stringify(plain).slice(1, -1).split('</').join(TPL_CLOSE);
  const PC = '</footer>', TC = TPL_CLOSE + 'footer>';
  let donePlain = false, doneTpl = false, from = 0;
  while (!(donePlain && doneTpl)) {
    const s = html.indexOf('<footer', from);
    if (s < 0) break;
    const a = html.indexOf(PC, s), b = html.indexOf(TC, s);
    const isTpl = b > -1 && (a < 0 || b < a);
    const e = isTpl ? b + TC.length : (a > -1 ? a + PC.length : -1);
    if (e < 0) break;
    if (isTpl ? doneTpl : donePlain) { from = e; continue; }
    const rep = isTpl ? tpl : plain;
    // Older pages (/sell, /fees and the two auction pages) keep their footer inside the 1280px page box; when the box
    // closes straight after it, the new footer goes just outside the box so it runs full width like on every other page.
    let at = e;
    if (html.slice(s, s + 14) === '<footer style=') {
      const DC = (isTpl ? TPL_CLOSE : '</') + 'div>';
      const d = html.indexOf(DC, e);
      // In the template copy a line break is written as two characters (a backslash and the letter n), so drop those
      // before testing that only white space sits between the footer and the end of the box.
      const BS = String.fromCharCode(92);
      const gap = d > -1 && d - e <= 12 ? html.slice(e, d).split(BS + 'n').join('').split(BS + 'r').join('').split(BS + 't').join('') : 'x';
      if (gap.trim() === '') at = d + DC.length;
    }
    html = html.slice(0, s) + html.slice(e, at) + rep + html.slice(at);
    from = s + (at - e) + rep.length;
    if (isTpl) doneTpl = true; else donePlain = true;
  }
  return html;
}
// ===== end of one tidy footer =====
`;
fs.writeFileSync(__dirname + '/footer-block.js', block);
console.log('block chars', block.length, 'css chars', finalCss.length);
