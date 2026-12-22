// node harness/changes.mjs <saved dir> [list file] [rule index]: every change, grouped by rule (distinct, with counts).
import { readFileSync, readdirSync } from "node:fs";
const [dir, list, only] = process.argv.slice(2);
const code = readFileSync(new URL("../src/rules.js", import.meta.url), "utf8");
const { VI_RULES } = new Function(code + "\nreturn { VI_RULES };")();
const files = list && list !== "-" ? readFileSync(list, "utf8").split("\n").filter(Boolean) : readdirSync(dir);
const groups = VI_RULES.map(() => new Map());
for (const f of files) {
  let t = readFileSync(dir + "/" + f, "utf8");
  VI_RULES.forEach(([re, to], i) => {
    t = t.replace(re, (...a) => {
      const m = a[0], off = a[a.length - 2], str = a[a.length - 1];
      const rep = typeof to === "function" ? to(...a) : m.replace(new RegExp(re.source, re.flags.replace("g", "")), to);
      const ctx = (str.slice(Math.max(0, off - 50), off) + "[[" + m + " => " + rep + "]]" + str.slice(off + m.length, off + m.length + 30)).replace(/\s+/g, " ");
      const k = ctx.replace(/\d/g, "#");
      const g = groups[i].get(k) || { n: 0, f: f, ctx }; g.n++; groups[i].set(k, g);
      return rep;
    });
  });
}
groups.forEach((g, i) => {
  if (only !== undefined && +only !== i) return;
  console.log("=== rule", i, "distinct", g.size);
  for (const v of [...g.values()].sort((a, b) => b.n - a.n)) console.log(v.n, v.f.slice(0, 30), "|", v.ctx);
});
