// Writes a sample monthly house price email to <out>.html (and .txt) from the report figures in this repo.
//   node dev/monthly-preview.mjs <town-slug> <district|-> <out-path-without-extension>
import { readFileSync, writeFileSync } from "node:fs";
import { monthlyMail } from "../src/monthly.js";
const [slug = "stoke-on-trent", D = "ST4", out = "/tmp/monthly-sample"] = process.argv.slice(2);
const root = new URL("../../", import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), "utf8"));
const town = read("site-data/reports/town/" + slug + ".json");
const district = D && D !== "-" ? read("site-data/reports/district/" + D + ".json") : null;
// The town photo the site already uses for this town's news post (a real photo of the place, no credit shown).
try { const art = read("articles/" + slug + "-house-prices-december-2026.json"); if (art.image) town.photo = { url: art.image.url.replace("w=1600", "w=1200"), alt: art.image.alt }; } catch (e) {}
const base = "https://assuredestates.co.uk";
const mail = monthlyMail({
  town, district, base, month: "December 2026",
  sub: { first: "Sam", since: "21 December 2026", stop: base + "/house-prices/ml/stop?h=SAMPLE", change: base + "/house-prices/ml/area?h=SAMPLE" },
  news: [
    { title: town.name + " house prices: December 2026 update", href: base + "/news/" + slug + "-house-prices-december-2026" },
    { title: "How to sell your house fast in Stoke-on-Trent", href: base + "/news/sell-house-fast-stoke-on-trent" },
    { title: "Estate agency or auction? The two-minute check", href: base + "/which-route" },
  ],
});
writeFileSync(out + ".html", mail.html);
writeFileSync(out + ".txt", "Subject: " + mail.subject + "\nPreview line: " + mail.preheader + "\n\n" + mail.text);
console.log(mail.subject, "|", mail.preheader, "|", mail.html.length, "chars");
