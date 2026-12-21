// Runs the built block on a saved copy of the live /about page through a stand-in for the rest of the Worker, and
// checks the new story is in, the old one is gone, the page keeps one <html>, one <h1>, the same <script> count,
// valid JSON-LD, the hero photo, and that other pages and POSTs pass through untouched.
// usage: node harness/run-block.mjs <saved about.html> [out.html]
import fs from "node:fs";
const saved = fs.readFileSync(process.argv[2]);
const block = fs.readFileSync(new URL("../dist/founder-story-block.js", import.meta.url), "utf8");
const MK_INNER = { async fetch(request) {
  const p = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
  if (p !== "/about") return new Response("other", { status: 200, headers: { "content-type": "text/html; charset=utf-8", etag: "x" } });
  return new Response(saved, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "content-length": String(saved.length), etag: "x" } });
} };
const worker = new Function("MK_INNER", "const FS_INNER = MK_INNER;\n" + block.replace("export default", "return"))(MK_INNER);
const before = saved.toString("utf8");
let bad = 0;
const no = (c, msg) => { if (!c) { console.log("PROBLEM", msg); bad++; } };
const count = (s, t) => s.split(t).length - 1;
for (const url of ["https://assuredestates.co.uk/about", "https://assuredestates.co.uk/about/"]) {
  const res = await worker.fetch(new Request(url), {}, {});
  const after = await res.text();
  no(res.status === 200, "status");
  no(!res.headers.get("content-length") && !res.headers.get("etag"), "stale length/etag");
  no(after.includes("For years we were the client."), "new h1 missing");
  no(after.includes("Between us we have over 30 years of experience"), "experience line missing");
  no(!after.includes("What we went through") && !after.includes("we were the clients agents let down"), "old story left");
  no(after.includes('href="#story"') && !after.includes('href="#s1"'), "toc not updated");
  no(count(after, 'content="Started by three landlords.') === count(before, 'content="Assured Estates was started by three landlords'), "description");
  no(after.includes('<section class="px-sold">') && after.includes('id="s3v"'), "rest of page missing");
  const img = (before.match(/<section class="px-hero[^"]*px-k-about"><img [^>]*>/) || [""])[0];
  no(img && after.includes(img), "hero photo not kept");
  no(count(after, '<i class="ae-hero-img" hidden></i>') === count(before, '<i class="ae-hero-img" hidden></i>'), "hero marker");
  for (const tag of ["<html", "</html>", "<h1", "<script", "</script>", "<main", "</main>", "<footer", "<header"]) no(count(before, tag) === count(after, tag), "tag count " + tag);
  for (const id of ["story", "projects", "why", "different", "s3v", "s3"]) no(count(after, `id="${id}"`) === 1, "id " + id);
  for (const m of after.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { no(false, "JSON-LD " + e.message); } }
  for (const w of [/honest/i, /genuine/i, /West Midlands/, /no tie-in/i, /working day/i, /20 years/]) {
    const s = after.slice(after.indexOf("<main"), after.indexOf('<section class="px-sold">'));
    no(!w.test(s), "wording rule " + w);
  }
  if (process.argv[3]) fs.writeFileSync(process.argv[3], after);
}
const other = await worker.fetch(new Request("https://assuredestates.co.uk/fees"), {}, {});
no(other.headers.get("etag") === "x", "other page rewritten");
const post = await worker.fetch(new Request("https://assuredestates.co.uk/about", { method: "POST", body: "x" }), {}, {});
no(post.headers.get("etag") === "x", "POST rewritten");
const broken = new Function("MK_INNER", "const FS_INNER = MK_INNER;\n" + block.replace("export default", "return"))({ async fetch() {
  return new Response("<html><main>no markers</main></html>", { status: 200, headers: { "content-type": "text/html" } }); } });
no((await (await broken.fetch(new Request("https://assuredestates.co.uk/about"), {}, {})).text()) === "<html><main>no markers</main></html>", "page without markers changed");
console.log(bad ? `${bad} problems` : "all checks passed");
process.exit(bad ? 1 : 0);
