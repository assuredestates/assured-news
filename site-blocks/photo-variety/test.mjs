// node site-blocks/photo-variety/test.mjs <folder of saved pages> <map.json: url -> file> [out folder]
import { readFileSync as r, writeFileSync as w, mkdirSync } from "node:fs";
const src = r(new URL("./block.js", import.meta.url), "utf8");
const mod = new Function("PV_PREV", src.replace("export default", "const D ="). concat("\nreturn { D, pvPage, PV_SWAP };"));
const [dir, mapf, out] = process.argv.slice(2), map = JSON.parse(r(mapf, "utf8")), pages = {};
for (const [u, f] of Object.entries(map)) pages[new URL(u).pathname.replace(/(.)\/+$/, "$1")] = r(dir + "/" + f, "utf8");
const { D, PV_SWAP } = mod({ fetch: async (q) => { const h = pages[new URL(q.url).pathname]; return new Response(h ?? "", { status: h == null ? 404 : 200, headers: { "content-type": "text/html", "x-a": "1" } }); } });
if (out) mkdirSync(out, { recursive: true });
let bad = 0; const use = {}, sold = {}, strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, "");
for (const p of Object.keys(pages)) {
  const res = await D.fetch(new Request("https://x.co" + p)), h = await res.text(), was = pages[p];
  if (h !== was && out) w(out + "/" + p.replace(/\W+/g, "_") + ".html", h);
  for (const [a, b] of PV_SWAP[p] || []) if (h.includes("photo-" + a) || !h.includes("photo-" + b)) { bad++; console.log("not swapped", p, a); }
  if (strip(h).replace(/<img[^>]*>|<link[^>]*>|<ul class="hx-ours-grid hx-ours-3">[\s\S]*?<\/ul>/g, "") !== strip(was).replace(/<img[^>]*>|<link[^>]*>|<ul class="hx-ours-grid hx-ours-3">[\s\S]*?<\/ul>/g, "")) { bad++; console.log("other text changed", p); }
  const ids = [...strip(h).matchAll(/<img\b[^>]*photo-(\d+-[0-9a-f]+)[^>]*>/g)].map((m) => m[1]);
  if (PV_SWAP[p]) for (const [, b] of PV_SWAP[p]) if (ids.filter((x) => x === b).length !== 1) { bad++; console.log("count", p, b, ids.filter((x) => x === b).length); }
  if (!p.startsWith("/news")) for (const i of new Set(ids)) (use[i] ||= []).push(p);
  const m = /<ul class="hx-ours-grid hx-ours-3">([\s\S]*?)<\/ul>/.exec(h); if (m) { const k = [...m[1].matchAll(/\/sold\/([\w-]+)"/g)].map((x) => x[1]); if (new Set(k).size !== k.length) { bad++; console.log("sold twice", p); } for (const x of k) sold[x] = (sold[x] || 0) + 1; }
}
const n = Object.keys(pages).length; console.log(n, "pages, problems", bad);
console.log("sold homes", sold);
console.log("photos by number of pages", Object.entries(use).filter(([, v]) => v.length > 2 && v.length < n * 0.5).map(([k, v]) => v.length + " " + k.slice(0, 13)).sort((a, b) => parseInt(b) - parseInt(a)).join(", "));
