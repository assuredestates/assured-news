// Builds our copy of the UK Sanctions List for the office sanctions check (data-worker/src/sanctions.js).
// The FCDO's CSV is about 50 MB, too big for a Worker to read, so this turns it into small files in
// site-data/sanctions/: meta.json, words.json (each name word -> the entries it is in) and b/<0..39>.json (entries).
// Runs in GitHub Actions every 6 hours (.github/workflows/sanctions-list.yml); files change only when the list does.
// Source: UK Sanctions List, Foreign, Commonwealth & Development Office. Open Government Licence v3.0.
//   node tools/sanctions/build.mjs [--csv local.csv] [--out site-data/sanctions]
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, readdirSync, unlinkSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SANC_SRC, GROUPS, readList, buildFiles, candidates, searchIndex } from "../../data-worker/src/sanctions.js";

const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("--out", join(here, "../../site-data/sanctions"));
const CSV = arg("--csv", "");

const t0 = Date.now();
let r;
if (CSV) r = new Response(readFileSync(CSV));
else {
  r = await fetch(SANC_SRC, { headers: { accept: "text/csv,*/*", "user-agent": "Mozilla/5.0 (compatible; sanctions-check/1.0)" } });
  console.log("download", r.status, r.headers.get("content-length"), "bytes");
  if (!r.ok) { console.error("The list could not be downloaded:", r.status); process.exit(1); }
}
const idx = await readList(r);
if (!idx) { console.error("No header row with Unique ID and Name 6: has the format changed?"); process.exit(1); }
const types = idx.e.reduce((a, e) => ((a[e[1]] = (a[e[1]] || 0) + 1), a), {});
console.log("entries", idx.n, "list date", idx.listDate, "types", JSON.stringify(types), "read in", Date.now() - t0, "ms");
if (idx.n < 1000) { console.error("Only", idx.n, "entries: refusing to replace our copy"); process.exit(1); }
if (!types.I || !types.E) { console.error("No individuals or no entities: the type column wasn't found"); process.exit(1); }

const built = buildFiles(idx, GROUPS);
const files = new Map([["words.json", JSON.stringify(built.words)]]);
built.groups.forEach((g, i) => files.set("b/" + i + ".json", JSON.stringify(g)));
const h = createHash("sha256");
for (const [k, s] of files) h.update(k + "\n" + s + "\n");
const hash = h.digest("hex").slice(0, 16);

const metaPath = join(OUT, "meta.json");
const old = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, "utf8")) : null;
const sizes = [...files].map(([k, s]) => [k, s.length]);
console.log("files", files.size, "words", Object.keys(built.words.k).length, "sizes", JSON.stringify(sizes.slice(0, 3)), "largest group", Math.max(...sizes.slice(1).map((x) => x[1])));

// What a check costs with these files: look the words up, read the groups it needs, and score.
const words = JSON.parse(files.get("words.json"));
for (const name of ["Mohammed Ali Khan", "Mohammad Ali", "John Smith", "Northwind Holdings Limited", "Vladimir Putin", "Sergei Ivanov"]) {
  const t = process.hrtime.bigint();
  const want = new Set(candidates(words, name));
  const groups = [...new Set([...want].map((i) => i % GROUPS))];
  const e = [];
  for (const g of groups) for (const [i, x] of Object.entries(JSON.parse(files.get("b/" + g + ".json")).e)) if (want.has(+i)) e.push(x);
  const hits = searchIndex({ e }, name, {});
  console.log("check", JSON.stringify(name), "candidates", want.size, "groups", groups.length, "hits", hits.length, hits[0] ? hits[0].name + " " + hits[0].score : "", "in", (Number(process.hrtime.bigint() - t) / 1e6).toFixed(1), "ms");
}

if (old && old.h === hash) { console.log("No change since", old.built); process.exit(0); }
mkdirSync(join(OUT, "b"), { recursive: true });
for (const f of readdirSync(join(OUT, "b"))) if (!files.has("b/" + f)) unlinkSync(join(OUT, "b", f));
for (const [k, s] of files) writeFileSync(join(OUT, k), s);
const meta = { built: new Date().toISOString(), listDate: idx.listDate, n: idx.n, h: hash, groups: GROUPS, src: "UK Sanctions List (FCDO), Open Government Licence v3.0" };
writeFileSync(metaPath, JSON.stringify(meta));
console.log("written", files.size, "files, version", hash);
