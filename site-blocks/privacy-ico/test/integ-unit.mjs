// node build.mjs && node test/integ-unit.mjs [dir ...]  (default: /home/user/pi/crawl /home/user/pi/live /home/user/pi/browser)
// Integration checks of the WHOLE block (dist/privacy-ico-block.js, all five parts) on saved live pages:
//  1. order effects: every page through the parts in the block's order, in reverse order and in 4 other orders
//     (all 120 orders on the bundler pages and the key pages): the output and the per-rule counts must be the same;
//  2. no fight over the same text: the parts' changed regions (each part alone against the original page) must not
//     overlap, except where the overlap is known and harmless (listed and counted);
//  3. each part's own result survives the others: its count alone = its count in the full run;
//  4. idempotent; JSON page copies parse; changed inline scripts parse; leftovers (Google font/map addresses, "never
//     share", old chat loader, Umami tag without data-exclude-search) = 0 on main-Worker pages;
//  5. time per page (median of 5 runs, full block) and the slowest pages.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import vm from "node:vm";

const DIST = new URL("../dist/privacy-ico-block.js", import.meta.url);
const code = readFileSync(DIST, "utf8");
const body = code.replace(/^export default /m, "const __PI_EXPORT = ");
const fn = new Function("PI_INNER", body + "\nreturn { worker: __PI_EXPORT, piHtml, PI_PARTS, piLegal, piForms, piChat, piStats, piGoogle };");
const B = fn({ fetch: async () => new Response("inner", { headers: { "content-type": "text/plain" } }) });
const PARTS = ["legal", "forms", "chat", "stats", "google"];
const FN = { legal: B.piLegal, forms: B.piForms, chat: B.piChat, stats: B.piStats, google: B.piGoogle };
const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ["/home/user/pi/crawl", "/home/user/pi/live", "/home/user/pi/browser"];
const KEY = new Set(["/", "/privacy", "/cookies", "/complaints", "/sell", "/fees", "/instant-valuation", "/register", "/contact", "/sold/pitcairn-road-smethwick", "/guides/selling-a-house-in-stoke-on-trent", "/auctions"]);
// Pages other Workers serve (their bodies never pass through this block in production).
const OTHER = /^\/(account|auctions\/|properties|book-a-valuation|news|market-reports|house-prices|house-valuation-|sell-my-house-fast-)/;

let pass = 0, fail = 0; const fails = [];
const ok = (c, m) => { if (c) pass++; else { fail++; if (fails.length < 60) fails.push(m); } return c; };
function perms(a) { if (a.length <= 1) return [a]; const out = []; a.forEach((x, i) => { for (const p of perms(a.slice(0, i).concat(a.slice(i + 1)))) out.push([x].concat(p)); }); return out; }
const ALL = perms(PARTS);
function rng(seed) { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }
function runOrder(s, order, path, url) {
  globalThis.__piCounts = {};
  let t = s;
  for (const p of order) { try { t = FN[p](t, path, url); } catch (e) { t = "THREW " + p + " " + e; } }
  const c = globalThis.__piCounts; globalThis.__piCounts = null;
  return [t, c];
}
// Changed regions of a (the original) in b (one part's output): an anchored diff. Walks both texts; at a mismatch it
// looks for the next 48-character piece of a (in steps of 8) that occurs in b at or after the mismatch AND is followed
// there by the same 200 characters as in a; everything skipped is one changed region [start, end) of a (end = start
// for an insertion). Each part only replaces or inserts a few pieces, so this finds them exactly.
function regions(a, b) {
  const out = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    // fast-forward over equal text
    let k = 0; const n = Math.min(a.length - i, b.length - j);
    if (n > 0 && a.charCodeAt(i) === b.charCodeAt(j)) {
      let step = 4096;
      while (k < n) { const m = Math.min(step, n - k); if (a.substr(i + k, m) === b.substr(j + k, m)) { k += m; } else if (m > 1) { step = Math.max(1, m >> 1); } else break; }
      i += k; j += k;
      if (i >= a.length && j >= b.length) break;
    }
    if (i >= a.length) { out.push([a.length, a.length]); break; }
    if (j >= b.length) { out.push([i, a.length]); break; }
    let found = false;
    for (let x = i; x <= a.length; x += 8) {
      const chunk = a.slice(x, x + 48);
      if (chunk.length < 48) { out.push([i, a.length]); i = a.length; j = b.length; found = true; break; }
      let p = b.indexOf(chunk, j);
      while (p !== -1 && b.substr(p, 248) !== a.substr(x, 248)) p = b.indexOf(chunk, p + 1);
      if (p === -1) continue;
      // trim: the region may end before x (common text right before the chunk)
      let ea = x, eb = p;
      while (ea > i && eb > j && a.charCodeAt(ea - 1) === b.charCodeAt(eb - 1)) { ea--; eb--; }
      out.push([i, ea]); i = x; j = p; found = true; break;
    }
    if (!found) { out.push([i, a.length]); break; }
  }
  return out;
}
const overlapsKnown = {}; const overlapsBad = []; const regCount = {};
const timing = [];
let pages = 0, bundlers = 0;
const leftovers = { gfonts: 0, gstatic: 0, staticmap: 0, neverShare: 0, oldLoader: 0, umamiNoExclude: 0 };
const total = {};
for (const dir of dirs) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".html") && /^_/.test(x))) {
    const s = readFileSync(dir + "/" + f, "utf8");
    if (s.length < 1000) continue;
    const path = f === "__.html" ? "/" : f.replace(/\.html$/, "").replace(/~/g, "?").replace(/_/g, "/").replace(/\?.*$/, "");
    const url = new URL("https://assuredestates.co.uk" + path);
    const id = dir.split("/").pop() + ":" + path;
    pages++;
    const isB = s.indexOf('<script type="__bundler/template">') !== -1;
    if (isB) bundlers++;
    // 1. order effects
    const [ref, refC] = runOrder(s, PARTS, path, url);
    const full = B.piHtml(s, path, url);
    ok(full === ref, id + ": piHtml differs from running the parts in block order");
    for (const [k, v] of Object.entries(refC)) total[k] = (total[k] || 0) + v;
    const r = rng(pages * 7919);
    const orders = (isB || KEY.has(path)) ? ALL : [PARTS.slice().reverse()].concat([0, 1, 2, 3].map(() => ALL[Math.floor(r() * ALL.length)]));
    let orderBad = 0;
    for (const o of orders) {
      const [t, c] = runOrder(s, o, path, url);
      if (t !== ref || JSON.stringify(Object.entries(c).sort()) !== JSON.stringify(Object.entries(refC).sort())) { orderBad++; if (orderBad === 1) ok(false, id + ": order " + o.join(">") + " gives a different " + (t !== ref ? "page" : "count") + " " + JSON.stringify(c)); }
    }
    if (!orderBad) pass++;
    // 2 + 3. each part alone: regions and counts
    const alone = {};
    for (const p of PARTS) {
      const [t, c] = runOrder(s, [p], path, url);
      alone[p] = { t, c, regs: t === s ? [] : regions(s, t) };
      for (const [k, v] of Object.entries(c)) ok(refC[k] === v, id + ": " + k + " alone " + v + " but " + refC[k] + " in the full run");
    }
    for (let x = 0; x < PARTS.length; x++) for (let y = x + 1; y < PARTS.length; y++) {
      const k = PARTS[x] + "+" + PARTS[y];
      for (const u of alone[PARTS[x]].regs) for (const v of alone[PARTS[y]].regs) {
        const clash = (u[0] < v[1] && v[0] < u[1]) || (u[0] === u[1] && v[0] === v[1] && u[0] === v[0]);
        const near = !clash && Math.max(u[0], v[0]) - Math.min(u[1], v[1]) < 200;
        if (clash) overlapsBad.push(id + " " + k + " @" + u[0] + "-" + u[1] + "/" + v[0] + "-" + v[1] + " " + JSON.stringify(s.slice(Math.min(u[0], v[0]), Math.min(u[0], v[0]) + 100)));
        else if (near) overlapsKnown[k] = (overlapsKnown[k] || 0) + 1;
      }
    }
    for (const p of PARTS) regCount[p] = (regCount[p] || 0) + alone[p].regs.length;
    // 4. idempotent, JSON copy parses, scripts parse, leftovers
    ok(B.piHtml(full, path, url) === full, id + ": not idempotent");
    if (isB) {
      const m = full.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/);
      let okj = false; try { JSON.parse(m[1]); okj = true; } catch (e) {}
      ok(okj, id + ": JSON page copy does not parse");
    }
    const noT = (x) => x.replace(/<script type="__bundler\/(template|manifest)">[\s\S]*?<\/script>/g, "");
    const sOld = new Set((noT(s).match(/<script(?![^>]*\btype=)[^>]*>[\s\S]*?<\/script>/g) || []));
    for (const sc of (noT(full).match(/<script(?![^>]*\btype=)[^>]*>[\s\S]*?<\/script>/g) || [])) {
      if (sOld.has(sc)) continue;
      const js = sc.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "");
      let okp = false; try { new vm.Script(js); okp = true; } catch (e) {}
      ok(okp, id + ": changed inline script does not parse: " + js.slice(0, 80));
    }
    if (!OTHER.test(path)) {
      if (/fonts\.googleapis\.com/.test(full)) { leftovers.gfonts++; ok(false, id + ": fonts.googleapis.com left"); }
      if (/fonts\.gstatic\.com/.test(full)) { leftovers.gstatic++; ok(false, id + ": fonts.gstatic.com left"); }
      if (/maps\.googleapis\.com\/maps\/api\/staticmap/.test(full)) { leftovers.staticmap++; ok(false, id + ": static map left"); }
      if (/never share/i.test(full)) { leftovers.neverShare++; ok(false, id + ": 'never share' left"); }
      if (/window\.__aeChatJs=1/.test(full) && full.indexOf("/*pi-chat*/") === -1) { leftovers.oldLoader++; ok(false, id + ": old chat loader left"); }
      const tags = full.match(/<script\b[^<>]*cloud\.umami\.is\/script\.js[^<>]*>/g) || [];
      if (tags.some((t) => t.indexOf('data-exclude-search="true"') === -1)) { leftovers.umamiNoExclude++; ok(false, id + ": Umami tag without data-exclude-search"); }
    }
    // 5. timing (full block)
    const ts = [];
    for (let k = 0; k < 5; k++) { const t0 = process.hrtime.bigint(); B.piHtml(s, path, url); ts.push(Number(process.hrtime.bigint() - t0) / 1e6); }
    ts.sort((a, b) => a - b);
    timing.push({ id, ms: ts[2], max: ts[4], kb: Math.round(s.length / 1024) });
  }
}
timing.sort((a, b) => b.ms - a.ms);
console.log("pages", pages, "(bundler", bundlers + ")", "| pass", pass, "fail", fail);
console.log("orders tried: all 120 on bundler and key pages, 5 others on the rest");
console.log("changed regions per part (each part alone, all pages):", JSON.stringify(regCount));
console.log("regions of two parts within 200 characters of each other but not overlapping:", JSON.stringify(overlapsKnown));
console.log("regions changed by two parts (overlapping text, or two insertions at one point):", overlapsBad.length);
for (const x of overlapsBad.slice(0, 20)) console.log("  CLASH", x);
console.log("leftovers on main-Worker pages:", JSON.stringify(leftovers));
console.log("slowest pages (median of 5, ms):", timing.slice(0, 8).map((t) => t.id + " " + t.ms.toFixed(1) + " (max " + t.max.toFixed(1) + ", " + t.kb + " KB)").join("; "));
const med = timing.map((t) => t.ms).sort((a, b) => a - b);
console.log("median page", med[Math.floor(med.length / 2)].toFixed(1), "ms; mean", (med.reduce((a, b) => a + b, 0) / med.length).toFixed(1), "ms");
console.log("rule totals:", JSON.stringify(total));
for (const m of fails) console.log("FAIL", m);
process.exitCode = fail ? 1 : 0;
