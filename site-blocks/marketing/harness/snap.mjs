// Saves the pages the tests need from the live site, one a second, so test runs stay off the live site.
//   NODE_USE_ENV_PROXY=1 node harness/snap.mjs <folder> [the Agreement block's src/rules.mjs]
// Then run the tests with MK_SNAP=<folder>. Pages are named as their address with / ? = & turned into _.
// The live site shows each page after the Agreement block (which is wired outside this block) has swapped some
// sentences. Given that block's rules, the swaps are undone in the saved copies, so they are the pages as this
// block sees them, and the live copies are kept in <folder>/live to compare against (harness/check.cjs).
import fs from "node:fs";
const out = process.argv[2], rulesFile = process.argv[3];
if (!out) { console.error("usage: node harness/snap.mjs <folder> [rules.mjs]"); process.exit(1); }
fs.mkdirSync(out + "/live", { recursive: true });
const LIVE = "https://assuredestates.co.uk";
const rules = rulesFile ? (await import(new URL(rulesFile, "file://" + process.cwd() + "/"))).RULES : [];
const pages = ["/glossary", "/commercial", "/auctions", "/estate-agency", "/instruct", "/faq", "/our-promise", "/sitemap.xml"];
for (const p of pages) {
  const r = await fetch(LIVE + p, { headers: { accept: "text/html,application/xml" } });
  if (r.status !== 200) throw new Error(p + " answered " + r.status);
  const name = p.slice(1).replace(/[\/?=&]/g, "_") + ".html";
  let text = await r.text(), undone = 0;
  fs.writeFileSync(out + "/live/" + name, text);
  for (const x of rules) if (x.pages.includes(p) && x.after && text.includes(x.after)) { text = text.split(x.after).join(x.before); undone++; }
  fs.writeFileSync(out + "/" + name, text);
  console.log("saved", p, undone ? "(" + undone + " Agreement swaps undone)" : "");
  await new Promise((ok) => setTimeout(ok, 1000));
}
// The shared picture-page styles and the sold strip, as served today.
const com = fs.readFileSync(out + "/commercial.html", "utf8"), ea = fs.readFileSync(out + "/estate-agency.html", "utf8");
const px = /<style id="px-css">([\s\S]*?)<\/style>/.exec(com), strip = /<section class="px-sold">[\s\S]*?<\/section>/.exec(ea);
if (!px) throw new Error("no picture-page styles on /commercial");
fs.writeFileSync(out + "/px.css", px[1]);
if (strip) fs.writeFileSync(out + "/sold-strip.html", strip[0]); else console.log("no sold strip on /estate-agency: the page is tested without one");
console.log("done");
