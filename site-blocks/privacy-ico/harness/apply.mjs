// node harness/apply.mjs <saved dir> <out dir> [list file]: runs piHtml over saved pages (file name = path with "/"
// turned into "_" and ".html" added; "__.html" is the home page). Prints per-rule counts, pages changed, idempotency.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { loadBlock } from "./load.mjs";
const [dir, out, list] = process.argv.slice(2);
const B = await loadBlock();
mkdirSync(out, { recursive: true });
const files = list ? readFileSync(list, "utf8").split("\n").filter(Boolean) : readdirSync(dir).filter((f) => f.endsWith(".html"));
const total = {}; let changed = 0, notIdem = 0, ms = 0;
for (const f of files) {
  const s = readFileSync(dir + "/" + f, "utf8");
  const path = f === "__.html" ? "/" : f.replace(/\.html$/, "").replace(/_/g, "/");
  globalThis.__piCounts = {};
  const t0 = Date.now(); const o = B.piHtml(s, path, new URL("https://assuredestates.co.uk" + path)); ms = Math.max(ms, Date.now() - t0);
  for (const [k, v] of Object.entries(globalThis.__piCounts)) total[k] = (total[k] || 0) + v;
  globalThis.__piCounts = null;
  if (B.piHtml(o, path, new URL("https://assuredestates.co.uk" + path)) !== o) { notIdem++; console.log("NOT IDEMPOTENT", f); }
  if (o !== s) changed++;
  writeFileSync(out + "/" + f, o);
}
console.log("pages", files.length, "changed", changed, "not idempotent", notIdem, "slowest ms", ms);
for (const k of Object.keys(total).sort()) console.log(k, total[k]);
