// node harness/run.mjs <dir of saved pages> <out dir>: runs the built block as a Worker over each saved page
// and reports what changed; checks a second run changes nothing.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
const [dir, outDir] = process.argv.slice(2);
const code = readFileSync(new URL("../dist/home-portal-block.js", import.meta.url), "utf8");
const make = new Function("HC_INNER", code.replace(/^export default /m, "return ") + "\n");
let page = "";
const W = make({ fetch: async () => new Response(page, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } }) });
const W2 = make({ fetch: async () => new Response(page, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } }) });
mkdirSync(outDir, { recursive: true });
let tot = { pages: 0, logo: 0, words: 0, li: 0, bad: 0 };
for (const f of readdirSync(dir)) {
  page = readFileSync(dir + "/" + f, "utf8");
  const before = page;
  const out = await (await W.fetch(new Request("https://assuredestates.co.uk/x"))).text();
  page = out;
  const again = await (await W2.fetch(new Request("https://assuredestates.co.uk/x"))).text();
  tot.pages++;
  const c = (s, n) => s.split(n).length - 1;
  if (again !== out) { tot.bad++; console.log("NOT IDEMPOTENT", f); }
  const logos = c(out, 'class="pt-hc"');
  if (c(before, '<section class="pt-band-portals"') !== logos) { tot.bad++; console.log("logo count", f, logos); }
  if (logos > 1 || c(out, 'id="hc-css"') !== logos) { tot.bad++; console.log("css count", f); }
  if (logos) tot.logo++;
  tot.words += c(out, "OnTheMarket and Home.co.uk");
  tot.li += c(out, "<li>Home.co.uk</li>");
  if (c(out, "PrimeLocation and OnTheMarket")) { tot.bad++; console.log("words left", f); }
  if (out !== before) writeFileSync(outDir + "/" + f, out);
}
console.log(JSON.stringify(tot));
