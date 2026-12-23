// Builds dist/restyle-block.js (the block for the site's Worker) and dist/test-worker.mjs (for local tests: the
// Growth v1 test Worker with this block wrapped around it, the same way it is wired into the real Worker).
import fs from "node:fs";
const root = new URL(".", import.meta.url).pathname, rd = (f) => fs.readFileSync(root + "src/" + f, "utf8");
const sha = process.env.MEDIA_SHA || fs.readFileSync(root + "MEDIA_SHA", "utf8").trim();
const min = (c) => c.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n").replace(/\n+/g, "\n").trim();
// The design's own rules get "html.rs" in front, so they beat both the old site's rules and the reset at the top of base.css.
const RESET = /^\.hx-home (:is\(|\*|img$|a$|h2$|h3$|svg$)|^\.hx-(hdr|panel) (\*|a$|svg$|:is\()/;
function lift(c) {
  let out = "", i = 0, depth = 0, buf = "", kf = 0;
  const pre = (sel) => sel.split(/,(?![^(]*\))/).map((x) => { x = x.trim(); if (!x || /^(:root|html|@|from$|to$|\d)/.test(x) || RESET.test(x)) return x; if (x.startsWith(".hx-open")) return "html.rs" + x; return "html.rs " + x; }).join(",");
  for (; i < c.length; i++) {
    const ch = c[i];
    if (ch === "{") { const s = buf.trim(); if (s.startsWith("@")) { out += s + "{"; if (/^@(-webkit-)?keyframes/.test(s)) kf = depth + 1; depth++; } else { out += (kf ? s : pre(s)) + "{"; const j = c.indexOf("}", i); out += c.slice(i + 1, j) + "}"; i = j; } buf = ""; }
    else if (ch === "}") { depth--; if (kf > depth) kf = 0; out += "}"; buf = ""; }
    else buf += ch;
  }
  return out;
}
const css = min(rd("fonts.css")) + "\n" + lift(min(rd("base.css") + "\n" + rd("extra.css") + "\n" + rd("pages.css") + "\n" + rd("home2.css")));
const js = rd("client.js").replace(/\n\s*/g, "\n").trim();
const block = rd("block.js").replace("//__PAGES__", () => rd("pages.js").trim()).replace(/__MEDIA_SHA__/g, sha).replace("__CSS__", () => JSON.stringify(css)).replace("__ICONS__", () => rd("icons.json").trim()).replace("__SEARCH__", () => rd("search.json").trim()).replace("__HDR__", () => JSON.stringify(rd("header.html").replace(/>\s+</g, "><").trim()))
  .replace("__HOME__", () => JSON.stringify(rd("home.html").replace(/\n\s*/g, "\n").trim())).replace("__JS__", () => JSON.stringify(js)).replace("__SOLD__", () => JSON.stringify(JSON.parse(rd("sold.json"))));
fs.mkdirSync(root + "dist", { recursive: true });
fs.writeFileSync(root + "dist/restyle-block.js", block);
const g = process.env.GROWTH_TEST || "/tmp/growth/site-blocks/growth/dist/test-worker.mjs";
if (fs.existsSync(g)) {
  let t = fs.readFileSync(g, "utf8");
  if (!t.includes("export default {")) throw new Error("growth test worker: export not found");
  t = t.replace(/export \{[^}]*\};\n/, "").replace("export default {", "const RS_INNER = {");
  const media = block.replace(/const RS_MEDIA = "[^"]*";/, 'const RS_MEDIA = "file://' + root.replace(/site-blocks\/restyle\/$/, "") + 'site-media/sold/";');
  t += "\n" + media.replace("await fetch(RS_MEDIA + m[1] + \"/\" + m[2], { cf: { cacheTtl: 86400 * 30, cacheEverything: true } })", "await __rsLocal(RS_MEDIA + m[1] + \"/\" + m[2])") +
    "\nimport __fs from 'node:fs';\nasync function __rsLocal(u){ try { return new Response(__fs.readFileSync(u.slice(7))); } catch (e) { return new Response('', { status: 404 }); } }\n" +
    "export { rsHtml, rsColours, rsFeeLine, RS_SOLD };\nexport default Object.assign({}, RS_INNER, { fetch(request, env, ctx) { return rsFetch(request, env, ctx, RS_INNER); } });\n";
  fs.writeFileSync(root + "dist/test-worker.mjs", t);
}
console.log("built", block.length, "chars; css", css.length);
