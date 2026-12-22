// node harness/apply.mjs <dir-in> <dir-out>: runs nvText over every file, writes results, prints a summary.
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const here = path.dirname(new URL(import.meta.url).pathname);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(here, "../src/rules.js"), "utf8") + "\nthis.nvText = nvText;", ctx);
const [inDir, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
let changed = 0, before = 0, after = 0;
for (const f of fs.readdirSync(inDir)) {
  const s = fs.readFileSync(path.join(inDir, f), "utf8"), t = ctx.nvText(s);
  before += (s.match(/VAT/g) || []).length; after += (t.match(/VAT/g) || []).length;
  if (t !== s) changed++;
  fs.writeFileSync(path.join(outDir, f), t);
  if (ctx.nvText(t) !== t) console.log("NOT IDEMPOTENT", f);
}
console.log({ files: fs.readdirSync(inDir).length, changed, vatBefore: before, vatAfter: after });
