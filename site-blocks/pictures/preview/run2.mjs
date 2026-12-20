// Second preview round: before and after pictures from saved copies of the live pages. Nothing is published.
// Run: FX_SNAP=<folder of saved pages> NODE_USE_ENV_PROXY=1 node preview/run2.mjs <out folder> [kind ...]
import fs from "node:fs";
import { launch, open } from "../../fixes/harness/lib.mjs";
const root = new URL("..", import.meta.url).pathname, out = process.argv[2] || "/tmp/px2-out", only = process.argv.slice(3);
fs.mkdirSync(out, { recursive: true });
const css = fs.readFileSync(root + "src/pictures.css", "utf8"), css2 = fs.readFileSync(root + "preview/preview2.css", "utf8"), tf = fs.readFileSync(root + "preview/transform2.js", "utf8");
const cards = {};
for (const f of ["home.html", "sold.html"]) { const h = fs.readFileSync(process.env.FX_SNAP + "/" + f, "utf8"); for (const m of h.matchAll(/<li class="hx-ours-card"><a href="\/sold\/([a-z0-9-]+)">[\s\S]*?<\/li>/g)) cards[m[1]] ??= m[0]; }
const un = (id, w, alt, pos) => ({ src: "https://images.unsplash.com/photo-" + id + "?w=" + w + "&q=72&auto=format&fit=crop", alt, pos });
const photos = (w) => ({ homes: un("1584132214649-86e5d5f185c9", w, "Red-brick terraced houses on Tunstall Road, Burslem, Stoke-on-Trent", "50% 55%"),
  sell: un("1771153607888-b144a86a2d8f", w, "A church spire and red-brick houses above the river in Leamington Spa", "50% 50%") });
const S = { stoke: { h2: "Recently sold in Stoke-on-Trent", p: "Homes sold through our estate agency in Longton and Fenton.", slugs: ["market-street-longton-3-bed", "drayton-road-longton", "foley-street-fenton"] },
  mix: { h2: "Recently sold", p: "Homes sold across Staffordshire and the West Midlands.", slugs: ["downing-street-halesowen", "drayton-road-longton", "foley-street-fenton"] } };
const PAGES = [["auction", "/property-auction-stoke-on-trent", "stoke"], ["about", "/about", "mix"], ["guide", process.env.PX_GUIDE || "/guides/how-to-sell-your-house-step-by-step", "mix"], ["fees", "/fees", "mix"], ["sell", "/sell", "mix"]];
const b = await launch();
const settle = (p) => p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 110)); } scrollTo(0, 0); document.querySelectorAll(".px-sold ul").forEach((u) => (u.scrollLeft = 0)); await new Promise((r) => setTimeout(r, 500)); });
for (const [kind, path, sk] of PAGES) { if (only.length && !only.includes(kind)) continue;
  for (const w of [1440, 390]) {
    const p = await open(b, path, w, { wait: 2600, scale: w === 390 ? 2 : 1 });
    await settle(p);
    const m0 = await p.evaluate(() => ({ H: document.documentElement.scrollHeight }));
    await p.screenshot({ path: `${out}/${kind}-${w}-before.png`, fullPage: true }); await p.screenshot({ path: `${out}/${kind}-${w}-before-first.png` });
    await p.addScriptTag({ content: tf });
    const D = { css, css2, cards, photo: photos(w === 390 ? 960 : 1920), sold: S[sk] };
    const r = await p.evaluate(([k, d]) => { try { return px2(k, d); } catch (e) { return "ERR " + e.message + " | " + String(e.stack).split("\n")[1]; } }, [kind, D]);
    await settle(p);
    const m1 = await p.evaluate(() => { const cw = document.documentElement.clientWidth; return { H: document.documentElement.scrollHeight, sideways: document.documentElement.scrollWidth - cw, h1: document.querySelectorAll("h1").length, cards: document.querySelectorAll(".px-sold li").length, broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getBoundingClientRect().height > 0).length,
      wide: [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > cw + 2 && !e.closest(".px-sold ul,.gc,table,header,footer") ; }).slice(0, 4).map((e) => e.tagName + "." + String(e.className).slice(0, 24) + ":" + Math.round(e.getBoundingClientRect().right)) }; });
    await p.screenshot({ path: `${out}/${kind}-${w}-after.png`, fullPage: true }); await p.screenshot({ path: `${out}/${kind}-${w}-after-first.png` });
    console.log(kind, "@" + w, "transform:", r, "before H", m0.H, "after", JSON.stringify(m1), p.errs.length ? "ERRS " + JSON.stringify(p.errs).slice(0, 300) : "");
    await p.context().close();
  }
}
await b.close();
