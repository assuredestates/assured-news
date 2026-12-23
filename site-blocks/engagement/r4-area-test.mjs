// Round 4 (23 Dec 2026): the price guide and the instant valuation refused 57 postcode districts that have a
// /house-prices/ report (Shropshire, Worcestershire, south Warwickshire). This test runs the block's own look-up
// (engLookup) over every report district with the sold-price files in this repository, and proves that nothing
// changed for the 150 districts that were already on the list.
//
//   node site-blocks/engagement/r4-area-test.mjs
//
// ENG=<file>   test another copy of eng-block.js (default: the one next to this test)
// BASE=<file>  the copy from before the change (default: git commit BASE_SHA below, read with "git show")
// REPO=<dir>   the repository (default: two folders up from this test)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = process.env.REPO || path.resolve(HERE, "../..");
const BASE_SHA = "927320057c10046070b872e38baf9a5db4c2a9ae"; // the last commit before the 57 districts were added
const WANT = "ENG_NAMES, ENG_TOWN_OF, ENG_TOWN_LABEL, ENG_JS, engLookup, engTownOf, engTownSection";
// The block is a plain script (it is pasted into the Worker), so it is loaded as text, like the other harnesses do.
const loadBlock = (code) => new Function(code + "\nreturn { " + WANT + ", engReportOf: typeof engReportOf === 'function' ? engReportOf : () => null, ENG_REPORT_OF: typeof ENG_REPORT_OF === 'object' ? ENG_REPORT_OF : [] };")();

const engFile = process.env.ENG || path.join(HERE, "eng-block.js");
const newCode = fs.readFileSync(engFile, "utf8");
let oldCode = null, oldFrom = "";
try {
  if (process.env.BASE) { oldCode = fs.readFileSync(process.env.BASE, "utf8"); oldFrom = process.env.BASE; }
  else { oldCode = execFileSync("git", ["-C", REPO, "show", BASE_SHA + ":site-blocks/engagement/eng-block.js"], { encoding: "utf8", maxBuffer: 1 << 26 }); oldFrom = "git " + BASE_SHA.slice(0, 7); }
} catch (e) { oldCode = null; }

const NEW = loadBlock(newCode);
const OLD = oldCode ? loadBlock(oldCode) : null;
const idx = JSON.parse(fs.readFileSync(path.join(REPO, "site-data/reports/index.json"), "utf8"));
const towns = JSON.parse(fs.readFileSync(path.join(REPO, "site-data/sold/towns.json"), "utf8"));
const files = new Map();
const read = (d) => { if (!files.has(d)) { let j = null; try { j = JSON.parse(fs.readFileSync(path.join(REPO, "site-data/sold", d + ".json"), "utf8")); } catch (e) {} files.set(d, j); } return files.get(d); };
const load = async (d) => read(d);

let fails = 0, checks = 0;
const ok = (cond, what) => { checks++; if (!cond) { fails++; if (fails <= 40) console.log("FAIL  " + what); } return cond; };
const section = (name, before) => { const f = fails - before.f, c = checks - before.c; console.log((f ? "FAIL  " : "ok    ") + name + " (" + c + " checks" + (f ? ", " + f + " failed" : "") + ")"); };
const mark = () => ({ f: fails, c: checks });

const all = idx.districts, townName = Object.fromEntries(idx.towns.map((t) => [t.slug, t.name]));
const isOld = (d) => (OLD ? !!OLD.ENG_NAMES[d] : false);
const added = OLD ? all.filter((x) => !isOld(x.d)) : [];
const kept = OLD ? Object.keys(OLD.ENG_NAMES) : [];
// A full postcode that really has sales in a district: the one of its latest sale.
const aPostcode = (d) => { const f = read(d); return f && f.s && f.s.length ? d + " " + f.s[0][2] : ""; };

// 1. The list: every report district is on it, under the name the report uses.
let m = mark();
ok(all.length === 205, "the report index has 205 districts (it has " + all.length + ")");
for (const x of all) ok(NEW.ENG_NAMES[x.d] === x.name, x.d + ": name is " + JSON.stringify(NEW.ENG_NAMES[x.d]) + ", the report says " + JSON.stringify(x.name));
if (OLD) {
  ok(added.length === 57, "57 districts were missing before (found " + added.length + ")");
  ok(Object.keys(NEW.ENG_NAMES).length === kept.length + added.length, "the list grew by the missing districts only: " + kept.length + " + " + added.length + " = " + Object.keys(NEW.ENG_NAMES).length);
  for (const d of kept) ok(NEW.ENG_NAMES[d] === OLD.ENG_NAMES[d], d + ": the name changed");
}
section("1. all 205 report districts are on the list with the report's name", m);

// 2. A district look-up for all 205: no refusal, a sensible name, middle price and rows.
m = mark();
for (const x of all) {
  const o = await NEW.engLookup(x.d, load);
  if (!ok(!o.error, x.d + ": refused with error " + JSON.stringify(o.error))) continue;
  ok(o.district === x.d && o.query === x.d && o.name === x.name, x.d + ": district, query or name is wrong");
  ok(/^\d{4}-\d\d$/.test(o.upd), x.d + ": upd is " + o.upd);
  // The 12 month figures are the ones the district's report shows (the report rounds a half pound the other way).
  ok(o.dist.n === x.n && Math.abs(o.dist.med - x.med) <= 1, x.d + ": " + o.dist.n + " sales, middle " + o.dist.med + "; the report has " + x.n + " and " + x.med);
  ok(o.dist.med >= 60000 && o.dist.med <= 1500000 && o.dist.n >= 10, x.d + ": middle price or count is not sensible");
  ok(Array.isArray(o.years) && o.years.length >= 2 && o.years.every((y) => y[1] > 0 && y[2] > 0), x.d + ": yearly figures missing");
  ok(o.near.length > 0 && o.near.length <= 20 && o.near.every((r) => r.pc.indexOf(x.d + " ") === 0 && r.price >= 20000 && /^\d{4}-\d\d-\d\d$/.test(r.date) && r.addr), x.d + ": latest sales rows are wrong");
  ok(!("exact" in o) && !("sector" in o), x.d + ": a district look-up must not carry postcode rows");
}
section("2. district look-up for all 205", m);

// 3. A full postcode in every one of the 57 (the task asked for at least ten), typed three ways.
m = mark();
let fullDone = 0;
for (const x of OLD ? added : all) {
  const pc = aPostcode(x.d);
  if (!ok(!!pc, x.d + ": no sold-price file")) continue;
  const inw = pc.split(" ")[1], o = await NEW.engLookup(pc, load);
  if (!ok(!o.error, pc + ": refused with error " + JSON.stringify(o.error))) continue;
  fullDone++;
  ok(o.query === pc && o.district === x.d && o.name === x.name && o.sector === x.d + " " + inw[0], pc + ": query, district, name or sector is wrong");
  ok(o.exact.length >= 1 && o.exact.every((r) => r.pc === pc && r.price > 0), pc + ": no sales at the postcode itself");
  ok(o.sec.n <= o.dist.n && o.dist.n === x.n, pc + ": sector and district counts disagree");
  ok(o.near.every((r) => r.pc.indexOf(x.d + " " + inw[0]) === 0 && r.pc !== pc), pc + ": nearby rows are not from the same sector");
  const a = JSON.stringify(o);
  ok(JSON.stringify(await NEW.engLookup(pc.toLowerCase(), load)) === a && JSON.stringify(await NEW.engLookup(" " + pc.replace(" ", "") + " ", load)) === a, pc + ": lower case or no space gives a different answer");
}
section("3. full postcode look-up in " + fullDone + " of the added districts", m);

// 4. The town of a district. The added ones have no /estate-agents- page, so "town" is empty (the page then prints no
//    such link) and "rep" names the /house-prices/ report the district belongs to. None may fall into a general rule
//    (B60 Bromsgrove into Birmingham, DY10 Kidderminster into Dudley, WV16 Bridgnorth into Wolverhampton).
m = mark();
const reportSlugs = new Set(idx.towns.map((t) => t.slug));
for (const x of OLD ? added : []) {
  const o = await NEW.engLookup(x.d, load);
  ok(o.town === null && NEW.engTownOf(x.d) === null, x.d + ": town should be empty, it is " + JSON.stringify(o.town));
  ok(Array.isArray(o.rep) && o.rep.length === 2 && o.rep[0] === x.town && o.rep[1] === townName[x.town] && reportSlugs.has(o.rep[0]), x.d + ": report should be " + x.town + ", it is " + JSON.stringify(o.rep));
}
for (const d of kept) {
  ok(NEW.engReportOf(d) === null, d + ": an old district must not get a report link");
  ok(JSON.stringify(NEW.engTownOf(d)) === JSON.stringify(OLD.engTownOf(d)) && NEW.engTownOf(d) !== null, d + ": town changed to " + JSON.stringify(NEW.engTownOf(d)));
}
for (const d of ["B60", "B61", "B96", "B97", "B98", "B49", "B50", "B80", "B95"]) ok(NEW.engTownOf(d) === null || NEW.engTownOf(d)[0] !== "birmingham", d + " is given Birmingham");
for (const d of ["DY10", "DY11", "DY12", "DY13", "DY14"]) ok(NEW.engTownOf(d) === null, d + " is given " + JSON.stringify(NEW.engTownOf(d)));
for (const d of ["WV15", "WV16"]) ok(NEW.engTownOf(d) === null, d + " is given " + JSON.stringify(NEW.engTownOf(d)));
// Every rule of the new table is used, and no district matches two rules.
for (const [re, slug] of NEW.ENG_REPORT_OF) ok(all.some((x) => re.test(x.d) && x.town === slug), "a report rule matches no district: " + re);
for (const x of all) ok(NEW.ENG_REPORT_OF.filter(([re]) => re.test(x.d)).length <= 1, x.d + " matches two report rules");
section("4. town and report of every district", m);

// 5. Nothing changed for the districts that were already there: the whole answer is the same, byte for byte, for a
//    district look-up and for a full postcode look-up.
m = mark();
if (OLD) {
  let same = 0;
  for (const d of kept) {
    const a = JSON.stringify(await OLD.engLookup(d, load)), b = JSON.stringify(await NEW.engLookup(d, load));
    if (ok(a === b, d + ": the district answer changed")) same++;
    const pc = aPostcode(d);
    if (pc) ok(JSON.stringify(await OLD.engLookup(pc, load)) === JSON.stringify(await NEW.engLookup(pc, load)), pc + ": the postcode answer changed");
  }
  for (const x of added) ok(JSON.stringify(await OLD.engLookup(x.d, load)) === JSON.stringify({ error: "area", district: x.d }), x.d + ": was not refused before (the baseline is wrong)");
  section("5. identical answers before and after for " + same + " of the " + kept.length + " old districts (baseline: " + oldFrom + ")", m);
} else console.log("SKIP  5. no baseline copy (set BASE=<file> or run inside the git repository)");

// 6. The tables and lists on the /estate-agents- town pages (they read ENG_NAMES) are the same text as before.
m = mark();
if (OLD) {
  let n = 0;
  for (const slug of Object.keys(NEW.ENG_TOWN_LABEL)) {
    const t = towns.towns[slug]; if (!ok(!!t, "no town data for " + slug)) continue;
    const a = OLD.engTownSection(t, OLD.ENG_TOWN_LABEL[slug], towns.meta), b = NEW.engTownSection(t, NEW.ENG_TOWN_LABEL[slug], towns.meta);
    if (ok(a === b && a.length > 500, slug + ": the town page section changed")) n++;
  }
  ok(JSON.stringify(Object.keys(NEW.ENG_TOWN_LABEL)) === JSON.stringify(Object.keys(OLD.ENG_TOWN_LABEL)), "the list of town pages changed");
  ok(String(NEW.ENG_TOWN_OF) === String(OLD.ENG_TOWN_OF), "the old town rules changed");
  section("6. town page tables identical for " + n + " towns", m);
} else console.log("SKIP  6. no baseline copy");

// 7. Places we still do not have, and things that are not postcodes, are refused as before.
m = mark();
for (const q of ["ZZ9", "ZZ9 9ZZ", "SY9", "SY14", "SY20", "TF14", "WR16", "WV17", "DY15", "B40", "B48", "B99", "CV13", "CW3", "HR1", "GL20", "LL14", "SW1A 1AA", "M1 1AE"]) {
  const o = await NEW.engLookup(q, load);
  ok(o.error === "area" && o.district === q.split(" ")[0], q + ": should be refused as outside the area, got " + JSON.stringify(o).slice(0, 80));
}
for (const q of ["", "hello", "12345", "TF", "TF4 3F", "TF4 3FGG"]) ok((await NEW.engLookup(q, load)).error === "postcode", JSON.stringify(q) + ": should be refused as not a postcode");
ok((await NEW.engLookup("TF4", async () => null)).error === "source", "a missing data file should answer 'source'");
section("7. other places and bad input are still refused", m);

// 8. The page script: one change, in the link under a result. A district with a town page keeps its link, one of the
//    added districts links to its /house-prices/ report, anything else gets no link. The link is built here by the
//    script's own expression, for every district.
m = mark();
if (OLD) {
  const was = "(d.town?'<a href=\"/estate-agents-'+d.town[0]+'\"><b>The '+esc(d.town[1])+' market</b>";
  const now = "(d.town||d.rep?'<a href=\"'+(d.town?'/estate-agents-'+d.town[0]:'/house-prices/'+d.rep[0])+'\"><b>The '+esc((d.town||d.rep)[1])+' market</b>";
  const tail = "<span>Prices postcode by postcode</span></a>':'')";
  ok(OLD.ENG_JS.split(was).length === 2 && NEW.ENG_JS === OLD.ENG_JS.split(was).join(now) && !NEW.ENG_JS.includes(was), "the page script changed somewhere other than the town link");
  try { new Function(NEW.ENG_JS.replace(/^<script>/, "").replace(/<\/script>$/, "")); ok(true, ""); } catch (e) { ok(false, "the page script does not parse: " + e.message); }
  const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const linkOld = new Function("d", "esc", "return " + was + tail), linkNew = new Function("d", "esc", "return " + now + tail);
  for (const d of kept) { const o = await NEW.engLookup(d, load); if (o.error) continue; ok(linkNew(o, esc) === linkOld(o, esc) && linkNew(o, esc).indexOf('<a href="/estate-agents-' + o.town[0] + '"><b>The ' + o.town[1] + " market</b>") === 0, d + ": the link under the result changed"); }
  for (const x of added) { const o = await NEW.engLookup(x.d, load); ok(linkNew(o, esc) === '<a href="/house-prices/' + x.town + '"><b>The ' + townName[x.town] + " market</b><span>Prices postcode by postcode</span></a>", x.d + ": the link under the result is " + linkNew(o, esc)); ok(linkOld(o, esc) === "", x.d + ": the page script from before the change must print no link (an old copy of the page may still be open)"); }
  ok(linkNew({ town: null }, esc) === "" && linkNew({}, esc) === "", "no town and no report must print no link");
  section("8. page script: one change, the link under a result", m);
} else console.log("SKIP  8. no baseline copy");

// 9. The instant valuation uses the same list (its own file is not changed): its estimate no longer refuses the added
//    districts. PropertyData is not called here (no key), so it falls back to the sold-price files.
m = mark();
const gvFile = path.join(REPO, "site-blocks/growth/block/06-valuation.js");
if (fs.existsSync(gvFile)) {
  const fakeFetch = async (u) => { const k = /\/site-data\/sold\/([A-Za-z0-9]+)\.json$/.exec(String(u)); const j = k ? read(k[1]) : null; return { ok: !!j, json: async () => j }; };
  const mk = (code) => new Function("fetch", "GR_ENV", code + "\n" + fs.readFileSync(gvFile, "utf8") + "\nreturn { gvEstimate };")(fakeFetch, {});
  const gvNew = mk(newCode), gvOld = OLD ? mk(oldCode) : null, now = new Date("2026-12-23T12:00:00Z");
  let n = 0;
  for (const x of OLD ? added : []) {
    const pc = aPostcode(x.d), o = await gvNew.gvEstimate(pc, "S", "3", now);
    if (ok(o.ok === true && !o.error && o.pc === pc, pc + ": the instant valuation answers " + JSON.stringify(o).slice(0, 90))) n++;
    if (gvOld) ok((await gvOld.gvEstimate(pc, "S", "3", now)).error === "area", pc + ": the instant valuation did not refuse it before");
  }
  for (const d of kept.slice(0, 150)) { const pc = aPostcode(d); if (pc && gvOld) ok(JSON.stringify(await gvOld.gvEstimate(pc, "T", "2", now)) === JSON.stringify(await gvNew.gvEstimate(pc, "T", "2", now)), pc + ": the instant valuation answer changed"); }
  ok((await gvNew.gvEstimate("ZZ9 9ZZ", "S", "3", now)).error === "area", "the instant valuation should still refuse ZZ9 9ZZ");
  section("9. instant valuation estimate accepts " + n + " added districts", m);
} else console.log("SKIP  9. site-blocks/growth/block/06-valuation.js not found");

console.log("\n" + (fails ? "FAILED: " + fails + " of " + checks + " checks" : "PASSED: " + checks + " checks") + " (" + path.relative(REPO, engFile) + ")");
process.exit(fails ? 1 : 0);
