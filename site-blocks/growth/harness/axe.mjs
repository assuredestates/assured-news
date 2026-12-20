// node harness/axe.mjs   Accessibility check (axe-core) of the parts this block adds, on sample pages.
import fs from "node:fs";
import { open, settle, ORIGIN } from "./lib.mjs";
const axe = fs.readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const pages = ["/estate-agents-stoke-on-trent", "/property-auction-stoke-on-trent", "/guides/first-time-buyer-guide", "/calculators/rental-yield-calculator", "/calculators/auction-buying-costs", "/", "/fees", "/auctions", "/instant-valuation"];
let total = 0;
for (const phone of [false, true]) {
  const s = await open({ phone });
  for (const p of pages) {
    await s.page.goto(ORIGIN + p, { waitUntil: "domcontentloaded" }); await settle(s.page);
    await s.page.evaluate(axe);
    const res = await s.page.evaluate(async () => {
      const inc = ["#gf", "#gc", "#gr-qa", "section.gl", ".gl-band", ".gf-band", "#iv"].filter((q) => document.querySelector(q));
      const r = await window.axe.run({ include: inc.map((q) => [q]) }, { resultTypes: ["violations"] });
      return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, first: v.nodes[0].target.join(" "), why: (v.nodes[0].any[0] || v.nodes[0].all[0] || v.nodes[0].none[0] || {}).message }));
    });
    total += res.length;
    console.log((phone ? "iphone   " : "computer ") + p + "  " + (res.length ? JSON.stringify(res) : "clean"));
  }
  await s.browser.close();
}
console.log(total, "kinds of problem in total");
