// Runs the built block against saved copies of the live pages, through a stand-in for the rest of the Worker,
// and checks: every rule changed its page, no old wording is left, the page still has one <html>, one </html>,
// one <h1>, the same number of <script> tags, and the JSON-LD on it still parses.
// usage: node harness/run-block.mjs <folder of saved pages>
import fs from "node:fs";
import path from "node:path";
import { RULES } from "../src/rules.mjs";
const dir = process.argv[2];
const block = fs.readFileSync(new URL("../dist/agreement-block.js", import.meta.url), "utf8");
const fileFor = (p) => path.join(dir, (p === "/" ? "index" : p.slice(1).replace(/\//g, "__")) + ".html");
const MK_INNER = { async fetch(request) {
  const p = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
  const f = fileFor(p);
  if (!fs.existsSync(f)) return new Response("not found", { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
  return new Response(fs.readFileSync(f), { status: 200, headers: { "content-type": "text/html; charset=utf-8", "content-length": String(fs.statSync(f).size), etag: "x" } });
} };
const code = "const AG_INNER = MK_INNER;\n" + block.replace("export default", "return");
const worker = new Function("MK_INNER", code)(MK_INNER);
const pages = [...new Set(RULES.flatMap((r) => r.pages))];
const count = (s, t) => s.split(t).length - 1;
let bad = 0, n = 0;
const t0 = Date.now();
for (const p of pages) {
  if (!fs.existsSync(fileFor(p))) { console.log("no saved copy", p); bad++; continue; }
  const before = fs.readFileSync(fileFor(p), "utf8");
  const res = await worker.fetch(new Request("https://assuredestates.co.uk" + p + (p === "/" ? "" : "/")), {}, {});
  const after = await res.text();
  n++;
  if (res.status !== 200) { console.log("status", p, res.status); bad++; }
  if (res.headers.get("content-length") || res.headers.get("etag")) { console.log("stale length/etag", p); bad++; }
  for (const r of RULES) if (r.pages.includes(p) && before.includes(r.before)) {
    if (after.includes(r.before) && !r.after.includes(r.before)) { console.log("NOT SWAPPED", p, r.where); bad++; }
    if (!after.includes(r.after) && r.after) { console.log("NEW TEXT MISSING", p, r.where); bad++; }
  }
  if (/no tie-in|tie-in period\.|accompany every viewing|All of these are included in the fee|or withdrawal fee/i.test(after.replace("<li>No tie-in period</li></ul></div></section>');", "").replace("'No tie-in with us'", ""))) {
    const m = after.match(/.{60}(no tie-in|tie-in period\.|accompany every viewing|All of these are included in the fee|or withdrawal fee).{60}/is);
    console.log("LEFT", p, m && m[0].replace(/\s+/g, " ")); bad++;
  }
  for (const tag of ["<html", "</html>", "<h1", "<script", "</script>", "<main", "</main>"]) if (count(before, tag) !== count(after, tag)) { console.log("TAG COUNT", p, tag); bad++; }
  for (const m of after.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { console.log("JSON-LD broken", p, e.message); bad++; } }
}
// A page with no rules passes through untouched (same bytes, same headers).
const untouched = await worker.fetch(new Request("https://assuredestates.co.uk/privacy"), {}, {});
if (untouched.headers.get("etag") !== "x" && fs.existsSync(fileFor("/privacy"))) { console.log("untouched page was rewritten"); bad++; }
const post = await worker.fetch(new Request("https://assuredestates.co.uk/faq", { method: "POST", body: "x" }), {}, {});
if (post.headers.get("etag") !== "x") { console.log("POST was rewritten"); bad++; }
console.log(`${n} pages through the block in ${Date.now() - t0} ms, ${bad} problems`);
process.exit(bad ? 1 : 0);
