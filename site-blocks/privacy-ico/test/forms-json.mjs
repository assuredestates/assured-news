// node test/forms-json.mjs <saved dir> <transformed dir>: for every bundler page (one with a <script
// type="__bundler/template">), checks that the JSON page copy still parses after the forms part, that the parsed copy
// has the same form wording as the page itself, and that nothing else in the copy changed.
import { readFileSync, readdirSync } from "node:fs";
const [dir, out] = process.argv.slice(2);
const TPL = /<script type="__bundler\/template">([\s\S]*?)<\/script>/;
const strip = (h) => h.replace(TPL, "");
// The visible form wording the forms part writes (the same in the page and in its JSON copy).
const NEW = [
  "We use these details to arrange your valuation and contact you about it. See our <a href=\"/privacy\">privacy notice</a>.",
  "We use these details to arrange your appraisal and contact you about it. See our <a href=\"/privacy\">privacy notice</a>.",
  "No obligation. We use your details to arrange your valuation. See our <a href=\"/privacy\">privacy notice</a>.",
  "Executors and solicitors welcome.<br>We use your details to arrange your appraisal. See our <a href=\"/privacy\">privacy notice</a>.",
];
const OLD = ["never share", "Privacy notice</a>"];
let pages = 0, fail = 0;
for (const f of readdirSync(out).filter((x) => x.endsWith(".html"))) {
  const after = readFileSync(out + "/" + f, "utf8");
  const m = TPL.exec(after);
  if (!m) continue;
  pages++;
  const before = readFileSync(dir + "/" + f, "utf8");
  const errs = [];
  let tpl = null, tpl0 = null;
  try { tpl = JSON.parse(m[1]); } catch (e) { errs.push("JSON copy does not parse: " + e.message); }
  try { tpl0 = JSON.parse(TPL.exec(before)[1]); } catch (e) { errs.push("original JSON copy does not parse"); }
  if (typeof tpl === "string") {
    for (const o of OLD) if (tpl.includes(o)) errs.push("JSON copy still has " + JSON.stringify(o));
    const page = strip(after);
    for (const n of NEW) {
      const a = page.split(n).length - 1, b = tpl.split(n).length - 1;
      if (a !== b) errs.push("count differs page " + a + " / copy " + b + ": " + n.slice(0, 50));
    }
    // Undo the new wording in the parsed copy: it must then equal the original copy (nothing else changed).
    if (typeof tpl0 === "string") {
      const back = (h) => h
        .replace(/We use these details to arrange your valuation and contact you about it\. See our <a href="\/privacy">privacy notice/g, "We use these details to contact you about your enquiry and never share them. <a href=\"/privacy\">Privacy notice")
        .replace(/We use these details to arrange your appraisal and contact you about it\. See our <a href="\/privacy">privacy notice/g, "We use these details to contact you about your enquiry and never share them. <a href=\"/privacy\">Privacy notice")
        .replace(/No obligation\. We use your details to arrange your valuation\. See our <a href="\/privacy">privacy notice<\/a>\.<\/p>/g, "No obligation, and we never share your details.</p>")
        .replace(/Executors and solicitors welcome\.<br>We use your details to arrange your appraisal\. See our <a href="\/privacy">privacy notice<\/a>\.<\/p>/g, "Executors and solicitors welcome.</p>");
      if (back(tpl) !== tpl0) errs.push("JSON copy changed in other places too");
    }
  }
  if (errs.length) { fail++; console.log("FAIL", f, errs.join("; ")); } else console.log("ok  ", f, "copy", m[1].length, "chars");
}
console.log("bundler pages", pages, "failed", fail);
process.exit(fail || !pages ? 1 : 0);
