// node harness/apply.mjs <saved dir> <out dir> <paths file>: runs ffHtml/ffText over saved pages (file name -> path
// from the paths file: "<file>\t<path>" lines); prints rule counts, leftovers and idempotency.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
const ffMore = (dirUrl) => { try { return readdirSync(dirUrl).filter((f) => f.endsWith(".js")).sort().map((f) => readFileSync(new URL(f, dirUrl), "utf8").trimEnd()).join("\n"); } catch (e) { return ""; } };
const [dir, out, list] = process.argv.slice(2);
const code = readFileSync(new URL("../src/rules.js", import.meta.url), "utf8") + "\n" + ffMore(new URL("../src/more/", import.meta.url));
const { ffText, ffHtml, FF_RULES, FF_PAGE_RULES } = new Function(code + "\nreturn { ffText, ffHtml, FF_RULES, FF_PAGE_RULES };")();
mkdirSync(out, { recursive: true });
const rows = readFileSync(list, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t"));
const per = FF_RULES.map(() => 0); const perPage = {}; let changed = 0, twice = 0, ms = 0;
const left = {};
const LEFT = [/June 2027/g, /combined 20/g, /we(?:'|&#39;|’|&rsquo;)ve sold/gi, /we have sold/gi, /[Ss]old by Assured/g, /\bwe sold\b/gi, /VAT on (?:the|our) fee/g, /We reply|we reply|person replies/g, /auction room/g, /[Oo]ur solicitors/g, /HMRC supervises/g, /Staffordshire and the West Midlands/g, /Want a figure/g, /ex[23]\.jpg/g, /2,775/g];
for (const [f, path] of rows) {
  let s; try { s = readFileSync(dir + "/" + f, "utf8"); } catch (e) { continue; }
  let t = s; FF_RULES.forEach(([re, to], i) => { per[i] += (t.match(re) || []).length; t = t.replace(re, to); });
  for (const [re, to] of FF_PAGE_RULES[path] || []) { const n = (t.match(re) || []).length; perPage[path + " " + re] = (perPage[path + " " + re] || 0) + n; t = t.replace(re, to); }
  const isHtml = !/\.txt$/.test(path);
  const t0 = Date.now(); const o = isHtml ? ffHtml(s, path, "TEST") : ffText(s, path); ms = Math.max(ms, Date.now() - t0);
  if ((isHtml ? ffHtml(o, path, "TEST") : ffText(o, path)) !== o) { twice++; console.log("NOT IDEMPOTENT", f); }
  if (o !== s) changed++;
  for (const re of LEFT) { const n = (o.match(re) || []).length; if (n) { left[re] = left[re] || []; left[re].push(f + ":" + n); } }
  writeFileSync(out + "/" + f, o);
}
console.log("pages", rows.length, "changed", changed, "not idempotent", twice, "slowest ms", ms);
FF_RULES.forEach(([re], i) => console.log("rule", i, per[i], String(re).slice(0, 90)));
for (const [k, n] of Object.entries(perPage)) console.log("page", n, k.slice(0, 120));
for (const [k, v] of Object.entries(left)) console.log("LEFT", k, v.length, v.slice(0, 8).join(" "));
