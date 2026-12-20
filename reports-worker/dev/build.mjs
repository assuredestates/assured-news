// Local preview: writes every report page as a plain HTML file, inside a saved copy of the live page shell.
// Nothing is published. Usage: node dev/build.mjs <shell.html> <out folder> [--base] [--live=<file>] [--local=<file>] [--map=<key>]
//   <shell.html>  a saved copy of https://assuredestates.co.uk/glossary
//   --base        add <base href="https://assuredestates.co.uk/"> so styles and pictures load from the live site
//   --live=<file> a JSON file of "market right now" summaries by postcode district, as src/market.js keeps them.
//                 Keep that file OUT of this repository (PropertyData's terms); tests use made-up figures.
//   --local=<file> a JSON file { loc: { <district>: summary }, all: { <district>: meta }, flood: { <place slug>: table } }
//                 as src/local.js keeps them (schools, crime, flood). Keep it OUT of this repository too.
//   --map=<key>   show the click-to-load map box (any text shows the button; a real key is needed for the map itself)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hubPage, townPage, districtPage, streetPage, valuationPage, sellFastPage, placePage, probatePage, notFoundPage, sitemapXml, merge } from "../src/render.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(here, "..", "..", "site-data", "reports");
const [shellFile, out = path.join(here, "out")] = process.argv.slice(2).filter((x) => !x.startsWith("--"));
if (!shellFile) { console.error("usage: node dev/build.mjs <shell.html> <out folder> [--base]"); process.exit(1); }
const withBase = process.argv.includes("--base");
const flag = (n) => (process.argv.find((x) => x.startsWith(`--${n}=`)) || "").slice(n.length + 3);
const opt = { live: flag("live") ? JSON.parse(fs.readFileSync(flag("live"), "utf8")) : {}, mapKey: flag("map") };
const local = flag("local") ? JSON.parse(fs.readFileSync(flag("local"), "utf8")) : {};
opt.loc = local.loc || {}; opt.all = local.all || {};
const read = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));
let shell = fs.readFileSync(shellFile, "utf8");
if (withBase) shell = shell.replace("<head>", '<head><base href="https://assuredestates.co.uk/">');

const index = read("index.json");
const pages = [hubPage(index), ...index.towns.map((t) => townPage(read(`town/${t.slug}.json`), index, undefined, opt)), ...index.districts.map((d) => districtPage(read(`district/${d.d}.json`), index, undefined, opt)),
  ...index.towns.map((t) => valuationPage(read(`town/${t.slug}.json`), index, undefined, opt)), ...index.towns.map((t) => sellFastPage(read(`town/${t.slug}.json`), index, undefined, opt)),
  ...(index.places || []).map((x) => placePage(read(`place/${x.slug}.json`), index, undefined, { ...opt, flood: (local.flood || {})[x.slug] })), probatePage(index)];
const streets = read("street/index.json");
for (const d of Object.keys(streets)) {
  const sd = read(`street/${d}.json`);
  fs.mkdirSync(path.join(out, "house-prices", d.toLowerCase()), { recursive: true });
  for (const u of streets[d]) pages.push(streetPage(sd, u, index, undefined, opt));
}
fs.mkdirSync(path.join(out, "house-prices"), { recursive: true });
let bytes = 0;
for (const p of pages) {
  const html = merge(shell, p);
  bytes += html.length;
  fs.writeFileSync(path.join(out, p.path.slice(1) + ".html"), html);
}
fs.writeFileSync(path.join(out, "house-prices", "not-found.html"), merge(shell, notFoundPage()));
fs.writeFileSync(path.join(out, "house-prices", "sitemap.xml"), sitemapXml(index, undefined, streets));
console.log(`built ${pages.length} pages into ${out} (${Math.round(bytes / pages.length / 1024)} KB each on average)`);
