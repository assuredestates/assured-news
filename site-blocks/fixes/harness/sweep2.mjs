// Second picture round: loads every local auction page, About, every guide, Fees and Sell from saved copies in a
// browser and checks the basics. Run: FX_SNAP=<folder> NODE_USE_ENV_PROXY=1 node harness/sweep2.mjs [width ...]
import fs from "node:fs";
import { launch, open } from "./lib.mjs";
const snap = process.env.FX_SNAP, widths = process.argv.slice(2).map(Number).filter(Boolean);
const paths = fs.readdirSync(snap).filter((f) => /^(property-auction-|about\.html|guides_.|fees\.html|sell\.html)/.test(f)).map((f) => "/" + f.replace(/\.html$/, "").replace(/^guides_/, "guides/"));
const b = await launch(); let pass = 0, fail = 0, plain = 0;
for (const w of widths.length ? widths : [390]) for (const path of paths) {
  const p = await open(b, path, w, { wait: /^\/(fees|sell)$/.test(path) ? 3200 : 900 });
  const m = await p.evaluate(() => { const cw = document.documentElement.clientWidth, v = (e) => e.getBoundingClientRect().height > 0, hero = document.querySelector(".px-hero,.px-sellhero"); return { hero: !!hero, heroImg: !!(hero && hero.querySelector("img")), side: document.documentElement.scrollWidth - cw, h1: [...document.querySelectorAll("h1")].filter(v).length, cards: document.querySelectorAll(".px-sold li").length, tiles: document.querySelectorAll(".px-tiles").length, oldfig: [...document.querySelectorAll("main figure.ae-hero-img:not(.tp-photo2)")].filter(v).length, crumbs: [...document.querySelectorAll("main .crumbs")].filter(v).length, form: !!document.querySelector("form"), wait: document.documentElement.classList.contains("px2-wait"), emptyTile: [...document.querySelectorAll(".px-tiles li")].filter((l) => !l.textContent.trim()).length }; });
  if (!m.hero) { plain++; if (!/^\/guides\/(auction-basics|buying|selling|selling-situations|legal-checks|finance-and-tax|commercial-land-and-property-types)?$|^\/property-auction-solihull$/.test(path)) { fail++; console.log("NO TOP", w, path); } }
  else if (m.side || m.h1 !== 1 || m.cards !== 3 || m.oldfig || m.crumbs || !m.form || m.wait || m.emptyTile || p.errs.length) { fail++; console.log("FAIL", w, path, JSON.stringify(m), JSON.stringify(p.errs).slice(0, 200)); }
  else pass++;
  if (m.hero && !m.heroImg) console.log("note: no top photo", path);
  await p.context().close();
}
console.log("sweep2:", pass, "passed,", fail, "failed,", plain, "pages left as they are (hub and section lists)");
await b.close();
