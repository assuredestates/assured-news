// Saves the pages the tests need from the live site, one a second, so test runs stay off the live site.
//   NODE_USE_ENV_PROXY=1 node harness/snap.mjs <folder>
// Then run the tests with MK_SNAP=<folder>. Pages are named as their address with / ? = & turned into _.
import fs from "node:fs";
const out = process.argv[2];
if (!out) { console.error("usage: node harness/snap.mjs <folder>"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const LIVE = "https://assuredestates.co.uk";
const pages = ["/glossary", "/commercial", "/estate-agency", "/instruct", "/faq", "/our-promise", "/sitemap.xml"];
for (const p of pages) {
  const r = await fetch(LIVE + p, { headers: { accept: "text/html,application/xml" } });
  if (r.status !== 200) throw new Error(p + " answered " + r.status);
  fs.writeFileSync(out + "/" + p.slice(1).replace(/[\/?=&]/g, "_") + ".html", await r.text());
  console.log("saved", p);
  await new Promise((ok) => setTimeout(ok, 1000));
}
// The shared picture-page styles and the sold strip, as served today.
const com = fs.readFileSync(out + "/commercial.html", "utf8"), ea = fs.readFileSync(out + "/estate-agency.html", "utf8");
const px = /<style id="px-css">([\s\S]*?)<\/style>/.exec(com), strip = /<section class="px-sold">[\s\S]*?<\/section>/.exec(ea);
if (!px) throw new Error("no picture-page styles on /commercial");
fs.writeFileSync(out + "/px.css", px[1]);
if (strip) fs.writeFileSync(out + "/sold-strip.html", strip[0]); else console.log("no sold strip on /estate-agency: the page is tested without one");
console.log("done");
