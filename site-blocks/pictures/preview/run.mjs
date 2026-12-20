// Makes before and after pictures of the proposed pages from saved copies of the live pages. Nothing is published.
// Run: FX_SNAP=<folder of saved pages> NODE_USE_ENV_PROXY=1 node preview/run.mjs <out folder> [kind ...]
import fs from "node:fs";
import { launch, open } from "../../fixes/harness/lib.mjs";
const root = new URL("..", import.meta.url).pathname, out = process.argv[2] || "/tmp/px-out", only = process.argv.slice(3);
fs.mkdirSync(out, { recursive: true });
const css = fs.readFileSync(root + "src/pictures.css", "utf8"), tf = fs.readFileSync(root + "preview/transform.js", "utf8");
const home = fs.readFileSync(process.env.FX_SNAP + "/home.html", "utf8"), cards = {};
for (const m of home.matchAll(/<li class="hx-ours-card"><a href="\/sold\/([a-z0-9-]+)">[\s\S]*?<\/li>/g)) cards[m[1]] = m[0];
const un = (id, w, alt, pos) => ({ src: "https://images.unsplash.com/photo-" + id + "?w=" + w + "&q=72&auto=format&fit=crop", alt, pos });
const photos = (w) => ({
  homes: un("1584132214649-86e5d5f185c9", w, "Red-brick terraced houses on Tunstall Road, Burslem, Stoke-on-Trent", "50% 55%"),
  bham: un("1719669753130-38c2245c014b", w, "Narrowboats in the canal basin near Brindleyplace, central Birmingham", "50% 50%"),
  walsall: un("1653478344992-f6766a5c985f", 960, "Victorian red-brick buildings in Walsall", "50% 60%"),
  solihull: un("1697055783300-c9b593501aa7", 960, "Solihull town centre from the air, with a church spire among autumn trees", "50% 55%"),
  place: un("1616874677279-3ef0e41027e5", w, "The clock tower of Burslem's old town hall, Stoke-on-Trent", "80% 40%"),
});
const stoke3 = ["market-street-longton-3-bed", "drayton-road-longton", "foley-street-fenton"];
const res6 = ["downing-street-halesowen", "drayton-road-longton", "century-way-halesowen", "foley-street-fenton", "cradley-park-road-netherton", "market-street-longton-3-bed"];
const PAGES = [["residential", "/estate-agency"], ["commercial", "/guides/commercial-land-and-property-types"], ["town", "/estate-agents-stoke-on-trent"], ["report", "/house-prices/st4"], ["valuation", "/house-valuation-stoke-on-trent"]];
const b = await launch();
const settle = (p) => p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 110)); } scrollTo(0, 0); document.querySelectorAll(".px-sold ul").forEach((u) => { u.scrollLeft = 0; }); await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 6000); }))); await new Promise((r) => setTimeout(r, 400)); });
for (const [kind, path] of PAGES) { if (only.length && !only.includes(kind)) continue;
  for (const w of [1440, 390]) {
    const p = await open(b, path, w, { wait: 2200, scale: w === 390 ? 2 : 1 });
    await settle(p);
    const m0 = await p.evaluate(() => ({ H: document.documentElement.scrollHeight }));
    await p.screenshot({ path: `${out}/${kind}-${w}-before.png`, fullPage: true });
    await p.addScriptTag({ content: tf });
    const D = { css, cards, photo: photos(w === 390 ? 960 : 1920), res6, near3: stoke3, place: { slug: "stoke-on-trent", sold: "Stoke-on-Trent" } };
    const r = await p.evaluate(([k, d]) => { try { return px(k, d); } catch (e) { return "ERR " + e.message + " | " + String(e.stack).split("\n")[1]; } }, [kind, D]);
    await settle(p);
    const m1 = await p.evaluate(() => { const cw = document.documentElement.clientWidth, main = document.querySelector("main"); return { H: document.documentElement.scrollHeight, sideways: document.documentElement.scrollWidth - cw, imgs: [...main.querySelectorAll("img")].filter((i) => i.getBoundingClientRect().width >= 120).length, broken: [...main.querySelectorAll("img")].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src.slice(-50)), h1: document.querySelectorAll("h1").length, words: main.innerText.trim().split(/\s+/).length }; });
    await p.screenshot({ path: `${out}/${kind}-${w}-after.png`, fullPage: true });
    await p.screenshot({ path: `${out}/${kind}-${w}-after-first.png` });
    console.log(kind, "@" + w, "transform:", r, "before H", m0.H, "after", JSON.stringify(m1), p.errs.length ? "ERRS " + JSON.stringify(p.errs) : "");
    await p.context().close();
  }
}
await b.close();
