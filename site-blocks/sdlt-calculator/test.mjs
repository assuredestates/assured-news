// node test.mjs : checks the sums against the worked examples on GOV.UK, gov.scot and gov.wales rates, by hand.
import fs from "node:fs";
const src = fs.readFileSync(new URL("./block.js", import.meta.url), "utf8").replace("export default Object.assign({}, SQ_PREV, {", "const SQ_OUT = Object.assign({}, {}, {");
const { SQ_TAX: T } = new Function(src + "\nreturn { SQ_TAX };")();
let bad = 0; const t = (name, got, want) => { const ok = got === want; if (!ok) bad++; console.log(ok ? "ok  " : "FAIL", name, got, ok ? "" : "want " + want); };
const E = (o) => T(Object.assign({ biz: true }, o)).tax;
t("GOV.UK 295k mover", E({ price: 295000 }), 4750);
t("GOV.UK 500k first-time buyer", E({ price: 500000, who: "ftb" }), 10000);
t("500,001 first-time buyer loses relief", E({ price: 500001, who: "ftb" }), 15000);
t("GOV.UK 300k extra home", E({ price: 300000, who: "add" }), 20000);
t("extra home, old home already sold", E({ price: 300000, who: "add", rep: "sold" }), 5000);
t("39,999 no extra", E({ price: 39999, who: "add" }), 0); t("40,000 extra", E({ price: 40000, who: "add" }), 2000);
t("GOV.UK 275k commercial", E({ use: "com", price: 275000 }), 3250);
t("GOV.UK 280k lease premium, office", E({ use: "com", price: 280000 }), 3500);
t("400k shop + VAT", E({ use: "com", price: 400000, vat: true }), 13500);
t("2m mover", E({ price: 2000000 }), 153750);               // 2,500 + 33,750 + 57,500 + 60,000
t("non-UK 300k mover (5,000 + 6,000)", E({ price: 300000, nr: true }), 11000);
t("non-UK first-time buyer 400k (5,000 + 8,000)", E({ price: 400000, who: "ftb", nr: true }), 13000);
t("company 600k, lets it", E({ price: 600000, who: "co" }), 50000);
t("company 600k, no use: 17%", E({ price: 600000, who: "co", biz: false }), 102000);
t("company 600k, no use, non-UK: 19%", E({ price: 600000, who: "co", biz: false, nr: true }), 114000);
t("company 500k, no use: higher rates", E({ price: 500000, who: "co", biz: false }), 40000);
// leases: present value of a level rent, worked year by year here
const npv = (r, y) => { let s = 0; for (let i = 1; i <= y; i++) s += r / 1.035 ** i; return Math.floor(s + 1e-6); };
let r = T({ use: "com", price: 0, lease: true, rent: 30000, years: 10 });
t("10-year shop lease value", r.npv, npv(30000, 10)); t("its tax", r.tax, Math.floor((npv(30000, 10) - 150000) / 100));
r = T({ use: "home", price: 275000, lease: true, rent: 10000, years: 99 });
t("99-year flat", r.tax, 3750 + Math.floor((npv(10000, 99) - 125000) / 100));
t("same as extra home: rent not surcharged", T({ price: 275000, who: "add", lease: true, rent: 10000, years: 99 }).rentTax, r.rentTax);
t("peppercorn lease = freehold", E({ price: 275000, lease: true, rent: 0, years: 125 }), 3750);
t("short lease, no surcharge", E({ price: 100000, who: "add", lease: true, rent: 0, years: 7 }), 0);
t("big office rent, 2% band", T({ use: "com", price: 0, lease: true, rent: 600000, years: 15 }).tax, Math.floor(48500 + (npv(600000, 15) - 5000000) * 0.02));
t("Scotland 300k mover", E({ at: "sco", price: 300000 }), 4600); t("Scotland first-time buyer 300k", E({ at: "sco", price: 300000, who: "ftb" }), 4000);
t("Scotland 300k extra (+8%)", E({ at: "sco", price: 300000, who: "add" }), 28600); t("Scotland 300k commercial", E({ at: "sco", use: "com", price: 300000 }), 3500);
t("Wales 300k mover", E({ at: "wal", price: 300000 }), 4500); t("Wales 300k extra", E({ at: "wal", price: 300000, who: "add" }), 19950);
t("Wales 300k commercial", E({ at: "wal", use: "com", price: 300000 }), 2750);
// the short calculator already on the site gives the same answers for everything it covers
const B = { s: [[125000, 0], [250000, .02], [925000, .05], [1500000, .1], [Infinity, .12]], f: [[300000, 0], [500000, .05]] };
const old = (p, w, nr) => { const b = w === "ftb" && p <= 500000 ? B.f : B.s, x = (w === "add" && p >= 40000 ? .05 : 0) + (nr ? .02 : 0); let t = 0, l = 0; for (const [top, k] of b) { if (p > l) t += (Math.min(p, top) - l) * (k + x); l = top; } return Math.floor(t + 1e-6); };
let diff = 0; for (let p = 40000; p < 2500000; p += 4999) for (const w of ["home", "ftb", "add"]) for (const nr of [false, true]) if (old(p, w, nr) !== E({ price: p, who: w, nr })) diff++;
t("differences from the old calculator", diff, 0);
process.exit(bad ? 1 : 0);
