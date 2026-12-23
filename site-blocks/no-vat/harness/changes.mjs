// node harness/changes.mjs <dir>: lists every change the rules make, grouped (numbers shown as #).
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const here = path.dirname(new URL(import.meta.url).pathname);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(here, "../src/rules.js"), "utf8") + "\nthis.R = NV_RULES; this.K = NV_KEEP; this.cols = nvCols;", ctx);
const groups = new Map();
for (const f of fs.readdirSync(process.argv[2])) {
  let s = fs.readFileSync(path.join(process.argv[2], f), "utf8");
  if (s.indexOf("VAT") === -1) continue;
  const kept = []; for (const re of ctx.K) s = s.replace(re, (m) => { kept.push(m); return "\u0000NVK" + (kept.length - 1) + "\u0000"; });
  const c = ctx.cols(s); if (c !== s) { const k = "COLS"; groups.set(k, (groups.get(k) || new Set()).add(f)); s = c; }
  ctx.R.forEach(([re, to], i) => {
    s = s.replace(re, (...a) => {
      const m = a[0], off = a[a.length - 2], src = a[a.length - 1];
      const rep = m.replace(new RegExp(re.source, re.flags.replace("g", "")), to);
      const pre = src.slice(Math.max(0, off - 50), off).replace(/\n/g, " ");
      const k = `R${i} …${pre}[${m}] => [${rep}]`.replace(/\d[\d,]*/g, "#").replace(/\u0000NVK#\u0000/g, "<kept>");
      groups.set(k, (groups.get(k) || new Set()).add(f));
      return rep;
    });
  });
}
[...groups].sort((a, b) => b[1].size - a[1].size).forEach(([k, fs]) => console.log(fs.size + "  " + k));
