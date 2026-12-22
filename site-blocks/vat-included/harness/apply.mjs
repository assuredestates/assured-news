// node harness/apply.mjs <saved dir> <out dir> [list file]: runs the rules over saved pages; prints what changed.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
const [dir, out, list] = process.argv.slice(2);
const code = readFileSync(new URL("../src/rules.js", import.meta.url), "utf8");
const { viText, VI_RULES } = new Function(code + "\nreturn { viText, VI_RULES };")();
mkdirSync(out, { recursive: true });
const files = list ? readFileSync(list, "utf8").split("\n").filter(Boolean) : readdirSync(dir);
let changed = 0, before = 0, after = 0, twice = 0, ms = 0;
const per = VI_RULES.map(() => 0);
for (const f of files) {
  const s = readFileSync(dir + "/" + f, "utf8");
  // count matches per rule on the progressively changed text
  let t = s; VI_RULES.forEach(([re, to], i) => { const n = (t.match(re) || []).length; per[i] += n; t = t.replace(re, to); });
  const t0 = Date.now(); const o = viText(s); ms = Math.max(ms, Date.now() - t0);
  if (o !== t) throw new Error("mismatch " + f);
  if (viText(o) !== o) { twice++; console.log("NOT IDEMPOTENT", f); }
  const c = (x) => (x.match(/\+ VAT|plus VAT/g) || []).length;
  before += c(s); after += c(o);
  if (o !== s) changed++;
  writeFileSync(out + "/" + f, o);
}
console.log("pages", files.length, "changed", changed, "'+ VAT'/'plus VAT' before", before, "after", after, "not idempotent", twice, "slowest ms", ms);
per.forEach((n, i) => console.log("rule", i, n));
