// Checks of the three pages in a real browser, from the local copy (start harness/serve.mjs first).
//   node harness/check.cjs [port]            LINKS=1 also asks the live site for each page the new pages link to
// Nothing is sent to the live site unless LINKS=1 (then one small request per linked page, a second apart).
// With MK_SNAP=<folder made by harness/snap.mjs with the Agreement rules> and a test Worker built with MK_AG, each
// page that gains a link is also compared with the live copy: it must be the live page plus the link, nothing else.
const { chromium } = require("playwright");
const fs = require("node:fs");
const SITE = "https://assuredestates.co.uk";
// Owner's standing wording rules, for both pages.
const BAD = [/honest/i, /genuine/i, /West Midlands/, /premium/i, /real person/i, /\bwe reply\b/i, /\d(\.\d)?% \+ VAT/, /Property ?Finder/i, /tie-in/i, /accompany every viewing/i, /leave at any time/i, /no notice period/i, /four (property )?portals/i, /4 portals/i,
  /portals? (listings? )?(are|is) (all )?included/i, /all included in (the|our) fee/i, /no marketing fee/i, /launching soon/i, /buyers pay nothing/i, /no referral/i, /video tour/i, /3D/i, /social media/i, /for sale board/i, /LoopNet/i, /undefined|NaN|\bnull\b/];
const PAGES = [
  { path: "/how-we-market", title: "How we market your home | Assured Estates", sold: 3, crumbs: 2, button: "Request my free valuation", desc: /^Professional photographs/,
    bad: [/CoStar|NovaLoca/],
    good: ["Rightmove, Zoopla, PrimeLocation and OnTheMarket", "late June 2027", "12 weeks, with a two-week notice period", "withdrawal fee of \u00a3300 + VAT (\u00a3360)", "We can accompany viewings", "0121 815 0208", "8am to 6pm, Monday to Saturday", "How we market commercial property"] },
  { path: "/how-we-market-commercial", title: "How we market your commercial property | Assured Estates", sold: 0, crumbs: 3, button: "Request my free appraisal", desc: /^Professional photographs/,
    // no agreement length has been decided for commercial sales; no floor plan or brochure has been confirmed; the form must be the commercial one
    bad: [/\b\d+ weeks?\b/i, /notice period/i, /withdrawal/i, /sole agency/i, /no sale,? no fee/i, /floor plan/i, /brochure/i, /Rightmove|Zoopla|PrimeLocation|OnTheMarket/, /free valuation/i, /your home/i],
    good: ["CoStar and NovaLoca", "late June 2027", "We can accompany viewings", "0121 815 0208", "Staffordshire and the Midlands", "8am to 6pm, Monday to Saturday", "Tell us about your commercial property", "within one working day with a written appraisal", "How we market houses and flats"] },
  { path: "/how-we-market-auction", title: "How we market your property at auction | Assured Estates", sold: 0, crumbs: 3, button: null, desc: /^Photographs, a legal pack/,
    // portals and drone footage are not confirmed for auction lots; no professional photographer promised; the seller report is on Mondays
    bad: [/Rightmove|Zoopla|PrimeLocation|OnTheMarket|CoStar|NovaLoca|portal/i, /drone/i, /professional/i, /floor plan/i, /\b(8|10|12|16) weeks?\b/i, /agreement/i, /notice period/i, /withdrawal fee/i, /Friday/, /accompan/i, /free valuation/i],
    good: ["late June 2027", "four to six weeks", "Every Monday", "0121 815 0208", "Staffordshire and the Midlands", "England and Wales", "anti-money laundering", "legal pack", "Commercial lots", "How we market homes", "How we market commercial property", "Book a free auction appraisal", "usually 28 days"] },
];
// The pages that gain a link: [page, the page it links to, the wording added].
const LINKED = [["/instruct", "/how-we-market", '<p><a href="/how-we-market">See how we market your home</a>, step by step.</p>'], ["/estate-agency", "/how-we-market", ' <a href="/how-we-market">How we market your home</a>.'],
  ["/faq", "/how-we-market", ' <a href="/how-we-market">How we market your home</a>.'], ["/our-promise", "/how-we-market", ' <a href="/how-we-market">How we market your home</a>.'],
  ["/commercial", "/how-we-market-commercial", ' See <a href="/how-we-market-commercial">how we market commercial property</a>.'],
  ["/auctions", "/how-we-market-auction", ' See <a href="/how-we-market-auction">how we market your property at auction</a>.']];
(async () => {
  const port = process.argv[2] || 8799, base = "http://127.0.0.1:" + port;
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "127.0.0.1,localhost" } : undefined;
  let pass = 0, fail = 0;
  const ok = (cond, what, extra) => { if (cond) pass++; else { fail++; console.log("FAIL", what, extra === undefined ? "" : JSON.stringify(extra)); } };
  const b = await chromium.launch({ proxy });
  // 1. each page at three sizes
  for (const P of PAGES) for (const w of [1440, 390, 320]) {
    const tag = P.path + " " + w + " ", url = SITE + P.path;
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 700 }, isMobile: w < 500, hasTouch: w < 500 });
    const pg = await ctx.newPage(), errs = [];
    pg.on("pageerror", (e) => errs.push(String(e.message)));
    const res = await pg.goto(base + P.path, { waitUntil: "load", timeout: 90000 });
    ok(res.status() === 200, tag + "status 200", res.status());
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
        form: !!document.querySelector("main #gf form#gf-form"), gf: q("#gf").length, button: (document.querySelector("main #gf-form button[type=submit]") || {}).textContent, inc: q("#mk-inc").length, sold: q("main .px-sold li").length,
        ld: q('script[type="application/ld+json"]').map((s) => s.textContent), text: main.innerText, hrefs: q("main a[href]").map((a) => a.getAttribute("href")),
        qs: q("main .mk-q h3").map((h) => h.textContent), small: q("main p, main li, main span, main b").filter((e) => vis(e) && parseFloat(getComputedStyle(e).fontSize) < 12).length,
        h1font: getComputedStyle(document.querySelector("h1")).fontFamily, qfont: getComputedStyle(document.querySelector(".mk-q h3")).fontFamily,
        header: !!document.querySelector("header.hx-hdr"), crumbs: q("main .px-crumbs a").length + 1, appraisal: q('main a[href="/auctions/appraisal"]').length,
        wa: q("main a[href*='wa.me']").map((a) => a.className + "|" + getComputedStyle(a).backgroundColor),
      };
    });
    ok(d.h1 === 1, tag + "one h1", d.h1); ok(d.mains === 1, tag + "one main", d.mains); ok(d.footers === 1, tag + "one footer", d.footers);
    ok(d.sideways <= 0, tag + "no sideways scroll", d.sideways); ok(d.wide.length === 0, tag + "nothing wider than the screen", d.wide);
    ok(d.dup.length === 0, tag + "no duplicate ids", d.dup); ok(errs.length === 0, tag + "no page errors", errs);
    ok(d.title === P.title, tag + "title", d.title); ok(P.desc.test(d.desc || "") && d.desc.length < 190, tag + "description", d.desc);
    ok(d.canon === url, tag + "canonical", d.canon); ok(d.ogu === url, tag + "og:url", d.ogu); ok(d.ogt === d.title, tag + "og:title", d.ogt);
    // sold cards further along the phone's swipe row load when they are swiped to, so only this page's own photos must have loaded
    ok(d.imgs.length === 5 + d.sold && d.imgs.every((i) => i.ok && i.alt), tag + "every photo loads and has alt text", d.imgs.filter((i) => !i.ok || !i.alt));
    ok(d.imgs.slice(1, 5).every((i) => i.h < i.w), tag + "row photos are landscape", d.imgs.slice(1, 5));
    if (P.button) { ok(d.form && d.gf === 1, tag + "the enquiry form is on the page once", [d.form, d.gf]); ok(d.button === P.button, tag + "form button wording", d.button); }
    else ok(!d.form && d.gf === 0 && d.appraisal >= 3, tag + "no form; links to the auction appraisal", [d.form, d.gf, d.appraisal]);
    ok(d.inc === 1, tag + "#mk-inc exists", d.inc); ok(d.sold === P.sold, tag + "sold cards", d.sold); ok(d.crumbs === P.crumbs, tag + "breadcrumb steps", d.crumbs);
    ok(d.small === 0, tag + "no text under 12px", d.small); ok(d.header, tag + "site header present");
    ok(/Gilda/.test(d.h1font), tag + "h1 in the heading font", d.h1font); ok(/Inter/.test(d.qfont), tag + "questions in the text font", d.qfont);
    if (w === 1440) {
      const t = d.text;
      for (const bad of BAD.concat(P.bad)) ok(!bad.test(t), tag + "wording: no " + bad, (bad.exec(t) || [])[0]);
      for (const good of P.good) ok(t.includes(good), tag + "wording: has " + good);
      ok(d.ld.length === 1, tag + "one data block", d.ld.length);
      let g = null; try { g = JSON.parse(d.ld[0])["@graph"]; } catch (e) {}
      ok(g && g.length === 3 && g[2]["@type"] === "FAQPage" && g[0].url === url, tag + "data block parses, with the questions");
      if (g) {
        ok(g[1].itemListElement.length === P.crumbs && g[1].itemListElement[P.crumbs - 1].item === url, tag + "data block breadcrumb", g[1].itemListElement.map((x) => x.item));
        ok(JSON.stringify(g[2].mainEntity.map((x) => x.name)) === JSON.stringify(d.qs), tag + "data block questions = the questions on the page");
        for (const x of g[2].mainEntity) ok(t.replace(/\u2019/g, "'").includes(x.acceptedAnswer.text), tag + "answer on the page: " + x.name);
      }
      // in-page links land somewhere
      for (const h of d.hrefs.filter((x) => x[0] === "#")) ok(await pg.locator(h).count() === 1, tag + "target exists for " + h);
      if (process.env.LINKS) {
        const seen = new Set(d.hrefs.filter((x) => x[0] === "/" && !x.startsWith("/how-we-market")).map((x) => x.split("#")[0]));
        for (const h of seen) { const r = await fetch(SITE + h, { method: "HEAD", redirect: "manual" }); ok(r.status === 200, tag + "live site answers 200 for " + h, r.status); await new Promise((r2) => setTimeout(r2, 1000)); }
      }
      // the hero button scrolls to the form (or, on the auction page, goes to the appraisal form)
      if (P.button) {
        await pg.click("main .px-hero a.px-btn.px-w"); await pg.waitForTimeout(900);
        ok(await pg.evaluate(() => { const r = document.querySelector("#gf").getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }), tag + "hero button brings the form into view");
      } else ok(await pg.getAttribute("main .px-hero a.px-btn.px-w", "href") === "/auctions/appraisal", tag + "hero button goes to the appraisal form");
      // every WhatsApp button is green and has "btn" in its class (owner's rule)
      ok(d.wa.length > 0 && d.wa.every((x) => /btn/.test(x.split("|")[0]) && /rgb\((37, 211, 102|31, 185, 89|3\d, 2\d\d, 1\d\d)/.test(x.split("|")[1])), tag + "WhatsApp buttons green with btn class", d.wa);
    }
    await ctx.close();
  }
  // 2. the five pages that gain a link, the sitemap, and pages that must not change
  const ctx = await b.newContext(), rq = ctx.request, snap = process.env.MK_SNAP || "";
  for (const [p, to, added] of LINKED) {
    const t = await (await rq.get(base + p)).text(), main = (/<main[\s\S]*<\/main>/.exec(t) || [""])[0];
    ok(main.split('href="' + to + '"').length === 2 && main.split(added).length === 2, p + " has one link to " + to + " in its middle", main.split('href="' + to + '"').length - 1);
    const live = snap + "/live/" + p.slice(1) + ".html";
    // the live copy may already carry the link (from an earlier build of this block), so it is taken out of both
    if (snap && fs.existsSync(live)) ok(t.replace(added, "") === fs.readFileSync(live, "utf8").replace(added, ""), p + " is the live page plus the link and nothing else");
  }
  const sm = await (await rq.get(base + "/sitemap.xml")).text();
  for (const P of PAGES) ok(sm.split("<loc>" + SITE + P.path + "</loc>").length === 2, "sitemap lists " + P.path + " once");
  ok(/<\/urlset>\s*$/.test(sm), "sitemap still ends properly");
  const g1 = await (await rq.get(base + "/glossary")).text(), gm = (/<main[\s\S]*<\/main>/.exec(g1) || [""])[0]; ok(gm.length > 1000 && !gm.includes("how-we-market"), "/glossary is untouched");
  for (const P of PAGES) { const head = await rq.fetch(base + P.path, { method: "HEAD" }); ok(head.status() === 200 && (await head.body()).length === 0, P.path + " HEAD answers 200 with no body"); }
  await b.close();
  console.log(pass + " pass, " + fail + " fail");
  process.exit(fail ? 1 : 0);
})();
