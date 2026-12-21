// Applies the rules to every saved page and lists what old wording is still anywhere on the site.
import fs from "node:fs";
import path from "node:path";
import { RULES } from "../src/rules.mjs";
const dirs = process.argv.slice(2);
const pat = /tie-in|tied in|locked in|accompan|included in the fee|all four|at any time|notice period/gi;
const seen = new Map();
for (const dir of dirs) for (const fn of fs.readdirSync(dir).sort()) {
  const p = fn === "index.html" ? "/" : "/" + fn.replace(/\.html$/, "").replace(/__/g, "/");
  let s = fs.readFileSync(path.join(dir, fn), "utf8");
  for (const r of RULES) if (r.pages.includes(p)) s = s.split(r.before).join(r.after);
  for (const m of s.matchAll(pat)) {
    const seg = s.slice(Math.max(0, m.index - 70), m.index + 80).replace(/\s+/g, " ").replace(/[A-Za-z0-9+/]{80,}/g, "[b64]");
    const key = seg.replace(/in [A-Z][a-z-]+( [A-Z][a-z-]+)*/g, "in X");
    if (!seen.has(key)) seen.set(key, []);
    seen.get(key).push(p);
  }
}
for (const [k, v] of [...seen].sort((a, b) => b[1].length - a[1].length)) console.log(`[${v.length}] ${[...new Set(v)].slice(0, 4).join(", ")}\n    ${k}\n`);
