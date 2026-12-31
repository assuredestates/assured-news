// node build.mjs -> dist/rebuild-block.js: src/block.js with every pages/<name>.head.json (+ .html .css .js) pasted in.
// Goes at the very END of the main Worker script (after Page lift): the last line-start "export default " before it
// becomes "const RB_INNER = ". Prints sizes, length and checksum (a = (a * 31 + code) % 1000000007).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
const here = new URL(".", import.meta.url), rd = (f) => readFileSync(new URL(f, here), "utf8"), has = (f) => existsSync(new URL(f, here));
const mini = (c) => c.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n").replace(/\n{2,}/g, "\n").trim();
const pages = [], switches = [];
// ONLY=/sell builds just that page (to test yours while a neighbour's files are half-written)
for (const f of readdirSync(new URL("pages/", here)).filter((x) => x.endsWith(".head.json")).sort()) {
  const n = f.replace(".head.json", ""), h = JSON.parse(rd("pages/" + f)), shared = h.shared || [];
  if (process.env.ONLY && process.env.ONLY !== h.path) continue;
  const css = shared.filter((s) => has(`shared/${s}.css`)).map((s) => rd(`shared/${s}.css`)).concat(has(`pages/${n}.css`) ? [rd(`pages/${n}.css`)] : []).map(mini).join("\n");
  const js = shared.filter((s) => s !== "px" && has(`shared/${s}.js`)).map((s) => rd(`shared/${s}.js`)).concat(has(`pages/${n}.js`) ? [rd(`pages/${n}.js`)] : []).map((s) => s.trim());
  const html = rd(`pages/${n}.html`).trim();
  if (/<\/script/i.test(js.join("")) || /<\/style/i.test(css)) throw new Error(n + ": closing tag inside css or js");
  js.forEach((s, i) => { try { new Function(s); } catch (e) { throw new Error(`${n}: script ${i + 1}: ${e.message}`); } });
  for (const d of h.ld) JSON.parse(d.replace(/^<script[^>]*>|<\/script>$/g, ""));
  if (/href="?\/lettings/.test(html)) throw new Error(n + ": link to /lettings");
  if (/\{\{|sc-if|data-dc-tpl|x-dc/.test(html)) throw new Error(n + ": left-over of the old page program");
  const pg = { need: h.need || [], drop: h.drop || ['cleg-css'], htmlClass: h.htmlClass || "", head: `\n<title>${h.title}</title>\n${h.meta.join("")}\n${h.ld.join("")}\n`, css,
    early: shared.includes("px") ? `<script>${rd("shared/px.js").trim()}</script>` : "", html, js: js.length ? `<script id="rb-js">${js.join("\n")}</script>` : "" };
  // hidden parts are readable without scripts
  pg.css += ""; pg.early += h.noscriptCss ? `<noscript><style>${h.noscriptCss}</style></noscript>` : "";
  pages.push(JSON.stringify(h.path) + ": " + JSON.stringify(pg)); switches.push(`  ${JSON.stringify(h.path)}: true,`);
  console.log(h.path.padEnd(30), "html", html.length, "css", css.length, "js", pg.js.length);
}
if (!pages.length) throw new Error("no pages");
const font = readFileSync(new URL("shared/text-font.woff2", here)), src = rd("src/block.js");
// link in the header menu: picture in src/ (address on the site: /_rb/<file name>-<hash>.jpg)
const MENU_PICTURES = { "/sell": "for-sale-sign", "/sold": "sold-sign", "/lettings": "to-let-sign", "/how-we-market-auction": "auction-sign", "/price-guide": "price-guide", "/local-data": "local-area-facts", "/faq": "faqs", "/glossary": "glossary", "/fees": "fees", "/estate-agency": "how-it-works", "/how-we-market": "your-advert", "/auctions/buying-guide": "auction-buying", "/account/create?for=auctions": "auction-bidding", "https://wa.me/441218150208": "whatsapp", "/guides/how-to-sell-a-property-fast": "fixed-date", "/about": "who-we-are" };
const h8 = (b) => createHash("sha1").update(b).digest("hex").slice(0, 8);
const signs = Object.fromEntries(Object.entries(MENU_PICTURES).map(([to, f]) => { const b = readFileSync(new URL("src/menu-" + f + ".jpg", here)); return [to, ["/_rb/" + f + "-" + h8(b) + ".jpg", b.toString("base64")]]; }));
const menu = rd("src/menu.js").trim().replace("__SIGNS__", () => JSON.stringify(signs));
const fill = { __MENU__: menu, __SWITCHES__: switches.join("\n"), __PAGES__: pages.join(",\n"), __FONTHASH__: createHash("sha1").update(font).digest("hex").slice(0, 8), __FONT__: font.toString("base64") };
let text = src; for (const k in fill) { if (src.split(k).length !== 2) throw new Error("placeholder " + k); text = text.replace(k, () => fill[k]); }
if ((text.match(/^export default /gm) || []).length !== 1) throw new Error("export default");
mkdirSync(new URL("dist/", here), { recursive: true });
const sum = (s) => { let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a; };
const out = process.env.OUT || new URL("dist/rebuild-block.js", here);
writeFileSync(out, text);
console.log("written", String(out), text.length, "chars, checksum", sum(text), ", checksum without the last newline", sum(text.replace(/\n$/, "")));
