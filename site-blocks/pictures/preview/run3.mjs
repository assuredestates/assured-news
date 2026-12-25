// Third preview round: before and after pictures of the calculators pages from saved copies. Nothing is published.
// Run: FX_SNAP=<folder of saved pages> NODE_USE_ENV_PROXY=1 node preview/run3.mjs <out folder> [path ...]
import fs from "node:fs";
import { launch, open } from "../../fixes/harness/lib.mjs";
const root = new URL("..", import.meta.url).pathname, out = process.argv[2] || "/tmp/px3-out", only = process.argv.slice(3);
fs.mkdirSync(out, { recursive: true });
const css = fs.readFileSync(root + "src/pictures.css", "utf8"), css3 = fs.readFileSync(root + "preview/preview3.css", "utf8"), tf = fs.readFileSync(root + "preview/transform3.js", "utf8");
const cards = {};
for (const f of ["home.html", "sold.html"]) { const h = fs.readFileSync(process.env.FX_SNAP + "/" + f, "utf8"); for (const m of h.matchAll(/<li class="hx-ours-card"><a href="\/sold\/([a-z0-9-]+)">[\s\S]*?<\/li>/g)) cards[m[1]] ??= m[0]; }
const un = (id, w, alt, pos) => ({ src: "https://images.unsplash.com/photo-" + id + "?w=" + w + "&q=72&auto=format&fit=crop", alt, pos });
const P = { homes: ["1584132214649-86e5d5f185c9", "Red-brick terraced houses on Tunstall Road, Burslem, Stoke-on-Trent", "50% 55%"], bham: ["1719669753130-38c2245c014b", "Narrowboats in the canal basin near Brindleyplace, central Birmingham", "50% 50%"],
  walsall: ["1653478344992-f6766a5c985f", "Victorian red-brick buildings in Walsall", "50% 60%"], leam: ["1771153607888-b144a86a2d8f", "A church spire and red-brick houses above the river in Leamington Spa", "50% 50%"] };
const sold = { h2: "Recently sold", p: "Homes sold across Staffordshire and the West Midlands.", slugs: ["downing-street-halesowen", "drayton-road-longton", "foley-street-fenton"] };
const PAGES = [["/calculators", "leam"], ["/calculators/stamp-duty-calculator", "homes"], ["/calculators/cost-of-selling-a-house", "leam"], ["/calculators/auction-or-estate-agent", "walsall"], ["/calculators/auction-buying-costs", "bham"], ["/calculators/rental-yield-calculator", "homes"]];
const b = await launch();
const settle = (p) => p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300)); });
for (const [path, ph] of PAGES) { if (only.length && !only.includes(path)) continue; const name = path.split("/").pop();
  for (const w of [1440, 390]) {
    const p = await open(b, path, w, { wait: 1800, scale: w === 390 ? 2 : 1 });
    await settle(p); await p.screenshot({ path: `${out}/${name}-${w}-before.png`, fullPage: true }); await p.screenshot({ path: `${out}/${name}-${w}-before-first.png` });
    await p.addScriptTag({ content: tf });
    const r = await p.evaluate((d) => { try { return px3(d); } catch (e) { return "ERR " + e.message + " | " + String(e.stack).split("\n")[1]; } }, { css, css3, cards, photo: un(...[P[ph][0], w === 390 ? 960 : 1920, P[ph][1], P[ph][2]]), sold });
    await settle(p);
    const m = await p.evaluate(() => { const cw = document.documentElement.clientWidth; return { H: document.documentElement.scrollHeight, side: document.documentElement.scrollWidth - cw, h1: document.querySelectorAll("h1").length, bars: document.querySelectorAll(".cb:not([hidden]) .cb-bar").length, segs: [...document.querySelectorAll(".cb:not([hidden])")].map((c) => c.querySelectorAll(".cb-bar i").length).join(","), dots: document.querySelectorAll(".cb-dot").length, cards: document.querySelectorAll(".cc-cards li").length, sold: document.querySelectorAll(".px-sold .hx-ours-card").length,
      wide: [...document.querySelectorAll("main *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > cw + 2 && !e.closest(".px-sold ul,table"); }).slice(0, 4).map((e) => e.tagName + "." + String(e.className).slice(0, 24)) }; });
    await p.screenshot({ path: `${out}/${name}-${w}-after.png`, fullPage: true }); await p.screenshot({ path: `${out}/${name}-${w}-after-first.png` });
    console.log(path, "@" + w, r, JSON.stringify(m), p.errs.length ? "ERRS " + JSON.stringify(p.errs).slice(0, 300) : "");
    await p.context().close();
  }
}
await b.close();
