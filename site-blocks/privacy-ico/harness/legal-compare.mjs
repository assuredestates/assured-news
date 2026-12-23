// node harness/legal-compare.mjs <page text file> <spec .md> [ICO number text]
// Compares the visible text of a rendered page (h1, intro and article, as legal-render.mjs saves it) with the approved
// wording, word for word, after normalising whitespace and quotes. Placeholders: {{UMAMI_RETENTION}} -> PI_UMAMI_RETENTION
// from src/legal.js, {{ICO_NUMBER}} -> the 3rd argument (default empty), {{STATS_SWITCH}} -> the switch's visible text,
// which is taken out of the page text first (its lines are listed). Exit code 1 if anything differs.
import { readFileSync } from "node:fs";
const [pageFile, specFile, ico = ""] = process.argv.slice(2);
const legal = readFileSync(new URL("../src/legal.js", import.meta.url), "utf8");
const retention = /const PI_UMAMI_RETENTION = "([^"]*)"/.exec(legal)[1];
const norm = (t) => t.replace(/[\u2018\u2019\u201B\u2032]/g, "'").replace(/[\u201C\u201D\u201F\u2033]/g, '"').replace(/\u00A0/g, " ").replace(/[ \t]+/g, " ").trim();
const SWITCH = [/^Visit statistics are (on|off) for this device\.$/, /^Turn off visit statistics on this device$/, /^Turn visit statistics back on$/, /^This switch needs JavaScript\./, /^This switch can't work/];
let page = readFileSync(pageFile, "utf8").split("\n").map(norm).filter(Boolean);
const removed = page.filter((l) => SWITCH.some((r) => r.test(l)));
page = page.filter((l) => !SWITCH.some((r) => r.test(l)));
const spec = readFileSync(specFile, "utf8").split("\n").map((l) => l.replace(/^#{1,2} /, "").replace(/^(\s{4})?- /, ""))
  .map((l) => l.split("{{UMAMI_RETENTION}}").join(retention).split("{{ICO_NUMBER}}").join(ico)).map(norm).filter((l) => l && l !== "{{STATS_SWITCH}}");
// Line-level diff (LCS) and a word count check.
const n = spec.length, m = page.length;
const L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = spec[i] === page[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
const diff = [];
let i = 0, j = 0;
while (i < n || j < m) {
  if (i < n && j < m && spec[i] === page[j]) { i++; j++; }
  else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) diff.push("+ page only: " + page[j++]);
  else diff.push("- spec only: " + spec[i++]);
}
const words = (a) => a.join(" ").split(" ").length;
console.log(pageFile.split("/").pop(), "vs", specFile.split("/").pop() + ":", spec.length, "spec lines,", page.length, "page lines,", words(spec), "spec words,", words(page), "page words; identical lines", L[0][0] + ";", "differences", diff.length);
if (removed.length) console.log("  switch lines taken out of the page text:", JSON.stringify(removed));
for (const d of diff) console.log("  " + d);
process.exitCode = diff.length ? 1 : 0;
