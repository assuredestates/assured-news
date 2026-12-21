// Checks every rule against saved copies of the live pages.
// usage: node harness/check-rules.mjs <folder of saved pages>
// A page is saved as its address with "/" turned into "__" (the homepage as index.html).
import fs from "node:fs";
import path from "node:path";
import { RULES } from "../src/rules.mjs";

const dir = process.argv[2];
const fileFor = (p) => path.join(dir, (p === "/" ? "index" : p.slice(1).replace(/\//g, "__")) + ".html");
const count = (s, t) => s.split(t).length - 1;
let bad = 0, checks = 0;
const byPage = new Map();
for (const r of RULES) for (const p of r.pages) { if (!byPage.has(p)) byPage.set(p, []); byPage.get(p).push(r); }

// Old wording that must be gone from a page once its rules have run. The two lines inside the site script
// (homepage calculator card, hero fact list) belong to the Fixes block and are changed there.
const GONE = [/no tie-in/i, /accompany every viewing/i, /Viewings are accompanied/i, /included in the fee\. <a href="\/how-we-market/i,
  /listed on all four/i, /All of these are included in the fee/i, /withdrawal fee<\/td>/i, /or withdrawal fees/i, /Everything in this list is included in the fee/i, /not locked in/i, /no notice period/i];
const FIXES_OWN = ["'No tie-in with us'", "<li>No tie-in period</li></ul></div></section>');"];

for (const [p, rules] of byPage) {
  const f = fileFor(p);
  if (!fs.existsSync(f)) { console.log("MISSING PAGE", p); bad++; continue; }
  let s = fs.readFileSync(f, "utf8");
  const spans = [];
  for (const r of rules) {
    const n = count(s, r.before);
    checks++;
    if (r.n === null ? false : n !== r.n) { console.log(`COUNT ${p}: wanted ${r.n}, found ${n}: ${r.before.slice(0, 70)}`); bad++; }
    let i = -1;
    while ((i = s.indexOf(r.before, i + 1)) > -1) spans.push([i, i + r.before.length, r.before.slice(0, 40)]);
    if (r.after.includes(r.before) && r.after.indexOf(r.before) !== 0) { console.log("AFTER HOLDS BEFORE", r.where); bad++; }
    // New words must be safe inside the page data and the scripts that rebuild /sell and /fees.
    // (A rule whose before already holds HTML attributes in quotes is plain markup, so quotes are fine there.)
    if ((r.after.includes('"') && !r.before.includes('"')) || r.after.includes("\\")) { console.log("QUOTE IN AFTER", r.where); bad++; }
    if ((p === "/sell" || p === "/fees") && r.after.includes("'")) { console.log("APOSTROPHE IN AFTER", r.where); bad++; }
  }
  spans.sort((a, b) => a[0] - b[0]);
  for (let k = 1; k < spans.length; k++) if (spans[k][0] < spans[k - 1][1]) { console.log(`OVERLAP ${p}: ${spans[k - 1][2]} / ${spans[k][2]}`); bad++; }
  for (const r of rules) s = s.split(r.before).join(r.after);
  let rest = s;
  for (const own of FIXES_OWN) rest = rest.split(own).join("");
  for (const g of GONE) {
    checks++;
    const m = rest.match(g);
    if (m) { console.log(`LEFT ${p}: ${rest.slice(Math.max(0, m.index - 80), m.index + 90).replace(/\n/g, " ")}`); bad++; }
  }
}
// Rules with a free count must match on at least one page.
for (const r of RULES) if (r.n === null) {
  const hit = r.pages.filter((p) => fs.existsSync(fileFor(p)) && fs.readFileSync(fileFor(p), "utf8").includes(r.before)).length;
  checks++;
  if (!hit) { console.log("NEVER MATCHES", r.where, r.before.slice(0, 60)); bad++; } else console.log(`free count: ${r.where}: ${hit} of ${r.pages.length} pages`);
}
console.log(`${RULES.length} rules, ${byPage.size} pages, ${checks} checks, ${bad} problems`);
process.exit(bad ? 1 : 0);
