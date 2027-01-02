// Checks the News photo lists and shows which photo each item gets. Run from the repo root: node tools/photos.mjs [--list]
// Fails if an id is malformed or listed twice. Says how many general photos (the ones any story can use) are left: add more when it is under 10.
import { readFileSync } from "node:fs";
import { wants, assign, BUILT_IN, GENERAL } from "../worker/src/photos.js";
const raw = Object.values(JSON.parse(readFileSync("photos.json", "utf8")).pool).flat();
const ids = Object.values(BUILT_IN).flat(), twice = ids.filter((x, i) => ids.indexOf(x) !== i);
if (raw.length !== ids.length || twice.length) { console.error("Bad photo ids", raw.filter((x) => !ids.includes(x)), "listed twice", twice); process.exit(1); }
const index = JSON.parse(readFileSync("index.json", "utf8")), read = (f) => JSON.parse(readFileSync(f, "utf8"));
// The live order is the publishing date; "updated" is close enough for this check.
const at = (x) => Date.parse(x.updated) || 0;
const eds = index.editions.map((e) => ({ id: e.id, published_at: Date.parse(e.id) + 2 * 864e5, ed: read(`editions/${e.id}.json`) }));
const arts = index.articles.map((a) => ({ slug: a.slug, published_at: at(a), art: read(`articles/${a.slug}.json`) }));
const list = wants(eds, arts), { by } = assign(list), used = new Map();
for (const [k, id] of by) used.set(id, [...(used.get(id) || []), k]);
if (process.argv.includes("--list")) for (const w of list) console.log(by.get(w.key), Object.keys(BUILT_IN).find((k) => BUILT_IN[k].includes(by.get(w.key))) || "own", w.key, "|", w.town, "|", w.text);
console.log(`${by.size} items, ${used.size} different photos, ${[...used.values()].filter((v) => v.length > 1).length} used more than once, ${ids.filter((x) => !used.has(x)).length} of ${ids.length} still unused`);
const left = GENERAL.flatMap((k) => BUILT_IN[k] || []).filter((x) => !used.has(x)).length;
console.log(`${left} general photos left${left < 10 ? ": ADD MORE to the end of \"home\" in photos.json" : ""}`);
