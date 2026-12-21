// Prints the before/after list (markdown tables) from the rules, one table per group.
// usage: node harness/list.mjs [group]
import { RULES } from "../src/rules.mjs";
const plain = (s) => s
  .replace(/<b>(.*?)<\/b>\s*(<span>)?/g, (m, t) => t + (/[.:?!]$/.test(t) ? " " : ": "))
  .replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const groups = { agreement: "The 12-week agreement", portals: "Portals", viewings: "Viewings", commercial: "Commercial property", terms: "Terms of business page" };
const only = process.argv[2];
for (const [g, title] of Object.entries(groups)) {
  if (only && only !== g) continue;
  console.log(`\n## ${title}\n`);
  console.log("| Where | Now | New |\n| --- | --- | --- |");
  for (const r of RULES) if (r.group === g && r.show !== false) {
    console.log(`| ${r.where} | ${plain(r.before) || "(nothing)"} | ${plain(r.after) || "(sentence removed)"} |`);
  }
}
