// Checks of the page in a real browser, from the local copy (start harness/serve.mjs first).
//   node harness/check.cjs [port]            LINKS=1 also asks the live site for each page the new page links to
// Nothing is sent to the live site unless LINKS=1 (then one small request per linked page, a second apart).
const { chromium } = require("playwright");
(async () => {
  const port = process.argv[2] || 8799, base = "http://127.0.0.1:" + port, path = "/how-we-market";
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "127.0.0.1,localhost" } : undefined;
  let pass = 0, fail = 0;
  const ok = (cond, what, extra) => { if (cond) pass++; else { fail++; console.log("FAIL", what, extra === undefined ? "" : JSON.stringify(extra)); } };
  const b = await chromium.launch({ proxy });
  // 1. the page itself at three sizes
  for (const w of [1440, 390, 320]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 700 }, isMobile: w < 500, hasTouch: w < 500 });
    const pg = await ctx.newPage(), errs = [];
    pg.on("pageerror", (e) => errs.push(String(e.message)));
    const res = await pg.goto(base + path, { waitUntil: "load", timeout: 90000 });
    ok(res.status() === 200, w + " status 200", res.status());
    await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); } window.scrollTo(0, 0); });
    await pg.waitForTimeout(1500);
    const d = await pg.evaluate(() => {
      const q = (s) => [...document.querySelectorAll(s)], ids = q("[id]").map((e) => e.id), seen = {}, dup = [];
      for (const i of ids) { if (seen[i]) dup.push(i); seen[i] = 1; }
      const main = document.querySelector("main"), vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const wide = q("main *").filter((e) => vis(e) && e.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && !e.closest(".hx-ours-grid")).map((e) => e.className || e.tagName).slice(0, 5);
      return {
        h1: q("h1").length, mains: q("main").length, footers: q("footer").length, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, wide,
        dup, title: document.title, desc: (document.querySelector('meta[name="description"]') || {}).content, canon: (document.querySelector('link[rel="canonical"]') || {}).href,
        ogu: (document.querySelector('meta[property="og:url"]') || {}).content, ogt: (document.querySelector('meta[property="og:title"]') || {}).content,
        imgs: q("main img").map((i) => ({ ok: (i.complete && i.naturalWidth > 0) || !!i.closest(".px-sold"), alt: i.alt, w: Math.round(i.getBoundingClientRect().width), h: Math.round(i.getBoundingClientRect().height) })),
        form: !!document.querySelector("main #gf form#gf-form"), gf: q("#gf").length, inc: q("#mk-inc").length, sold: q("main .px-sold li").length,
        ld: q('script[type="application/ld+json"]').map((s) => s.textContent), text: main.innerText, hrefs: q("main a[href]").map((a) => a.getAttribute("href")),
        qs: q("main .mk-q h3").map((h) => h.textContent), small: q("main p, main li, main span, main b").filter((e) => vis(e) && parseFloat(getComputedStyle(e).fontSize) < 12).length,
        h1font: getComputedStyle(document.querySelector("h1")).fontFamily, qfont: getComputedStyle(document.querySelector(".mk-q h3")).fontFamily,
        header: !!document.querySelector("header.hx-hdr"), chatHidden: true,
      };
    });
    ok(d.h1 === 1, w + " one h1", d.h1); ok(d.mains === 1, w + " one main", d.mains); ok(d.footers === 1, w + " one footer", d.footers);
    ok(d.sideways <= 0, w + " no sideways scroll", d.sideways); ok(d.wide.length === 0, w + " nothing wider than the screen", d.wide);
    ok(d.dup.length === 0, w + " no duplicate ids", d.dup); ok(errs.length === 0, w + " no page errors", errs);
    ok(d.title === "How we market your home | Assured Estates", w + " title", d.title); ok(/^Professional photographs/.test(d.desc || ""), w + " description", d.desc);
    ok(d.canon === "https://assuredestates.co.uk/how-we-market", w + " canonical", d.canon); ok(d.ogu === "https://assuredestates.co.uk/how-we-market", w + " og:url", d.ogu); ok(d.ogt === d.title, w + " og:title", d.ogt);
    // sold cards further along the phone's swipe row load when they are swiped to, so only this page's own photos must have loaded
    ok(d.imgs.length === 5 + d.sold && d.imgs.every((i) => i.ok && i.alt), w + " every photo loads and has alt text", d.imgs.filter((i) => !i.ok || !i.alt));
    ok(d.imgs.slice(1, 5).every((i) => i.h < i.w), w + " row photos are landscape", d.imgs.slice(1, 5));
    ok(d.form && d.gf === 1, w + " the enquiry form is on the page once", [d.form, d.gf]); ok(d.inc === 1, w + " #mk-inc exists", d.inc); ok(d.sold === 3, w + " three sold cards", d.sold);
    ok(d.small === 0, w + " no text under 12px", d.small); ok(d.header, w + " site header present");
    ok(/Gilda/.test(d.h1font), w + " h1 in the heading font", d.h1font); ok(/Inter/.test(d.qfont), w + " questions in the text font", d.qfont);
    if (w === 1440) {
      // wording rules (owner's standing rules) and facts
      const t = d.text;
      for (const bad of [/honest/i, /genuine/i, /West Midlands/, /premium/i, /real person/i, /\bwe reply\b/i, /1(\.5)?% \+ VAT/, /Property ?Finder/i, /tie-in/i, /accompany every viewing/i, /leave at any time/i, /no notice period/i, /four (property )?portals/i, /4 portals/i, /portals? (listings? )?(are|is) (all )?included/i, /all included in (the|our) fee/i, /no marketing fee/i, /launching soon/i, /buyers pay nothing/i, /no referral/i, /video tour/i, /3D/i, /social media/i, /for sale board/i, /undefined|NaN|\bnull\b/])
        ok(!bad.test(t), "wording: no " + bad, (bad.exec(t) || [])[0]);
      for (const good of ["Rightmove, Zoopla, PrimeLocation and OnTheMarket", "late June 2027", "12 weeks", "two-week notice period", "We can accompany viewings", "0121 815 0208", "Staffordshire and the Midlands", "8am to 6pm, Monday to Saturday"]) ok(t.includes(good), "wording: has " + good);
      ok(d.ld.length === 1, "one data block", d.ld.length);
      let g = null; try { g = JSON.parse(d.ld[0])["@graph"]; } catch (e) {}
      ok(g && g.length === 3 && g[2]["@type"] === "FAQPage", "data block parses, with the questions");
      if (g) { ok(JSON.stringify(g[2].mainEntity.map((x) => x.name)) === JSON.stringify(d.qs), "data block questions = the questions on the page"); for (const x of g[2].mainEntity) ok(t.replace(/\u2019/g, "'").includes(x.acceptedAnswer.text), "answer on the page: " + x.name); }
      // in-page links land somewhere
      for (const h of d.hrefs.filter((x) => x[0] === "#")) ok(await pg.locator(h).count() === 1, "target exists for " + h);
      if (process.env.LINKS) {
        const seen = new Set(d.hrefs.filter((x) => x[0] === "/").map((x) => x.split("#")[0]));
        for (const h of seen) { const r = await fetch("https://assuredestates.co.uk" + h, { method: "HEAD", redirect: "manual" }); ok(r.status === 200, "live site answers 200 for " + h, r.status); await new Promise((r2) => setTimeout(r2, 1000)); }
      }
      // the hero button scrolls to the form
      await pg.click('main .px-hero a.px-btn.px-w'); await pg.waitForTimeout(900);
      ok(await pg.evaluate(() => { const r = document.querySelector("#gf").getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }), "hero button brings the form into view");
    }
    await ctx.close();
  }
  // 2. the four pages that gain a link, the sitemap, and pages that must not change
  const ctx = await b.newContext(), rq = ctx.request;
  for (const p of ["/instruct", "/estate-agency", "/faq", "/our-promise"]) { const t = await (await rq.get(base + p)).text(); ok(t.split('href="/how-we-market"').length === 2, p + " has one link to the page", t.split('href="/how-we-market"').length - 1); }
  const sm = await (await rq.get(base + "/sitemap.xml")).text();
  ok(sm.split("<loc>https://assuredestates.co.uk/how-we-market</loc>").length === 2, "sitemap lists the page once"); ok(/<\/urlset>\s*$/.test(sm), "sitemap still ends properly");
  const g1 = await (await rq.get(base + "/glossary")).text(); ok(!g1.includes("how-we-market"), "/glossary is untouched");
  const head = await rq.fetch(base + path, { method: "HEAD" }); ok(head.status() === 200 && (await head.body()).length === 0, "HEAD answers 200 with no body");
  await b.close();
  console.log(pass + " pass, " + fail + " fail");
  process.exit(fail ? 1 : 0);
})();
