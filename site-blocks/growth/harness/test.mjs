// node harness/test.mjs [only]   Behaviour tests in a real browser. Form posts are caught by the harness and never sent.
import { open, settle, health, ORIGIN } from "./lib.mjs";
const only = process.argv[2] || "";
let pass = 0, fail = 0;
const ok = (name, cond, got) => { if (cond) { pass++; console.log("  ok   " + name); } else { fail++; console.log("  FAIL " + name + (got !== undefined ? "  got: " + JSON.stringify(got) : "")); } };
const text = (page, sel) => page.locator(sel).first().textContent().then((t) => (t || "").trim()).catch(() => null);
const inView = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }, sel);
const field = (body, name) => { const m = new RegExp('name="' + name + '"\\r\\n\\r\\n([\\s\\S]*?)\\r\\n--').exec(body); return m ? m[1] : null; };
async function run(name, opts, path, fn) {
  if (only && !name.includes(only)) return;
  console.log("\n" + name + "  (" + path + (opts.phone ? ", iPhone" : ", computer") + ")");
  const s = await open(opts);
  try {
    await s.page.goto(ORIGIN + path, { waitUntil: "domcontentloaded" });
    await settle(s.page);
    await fn(s.page, s);
    const h = await health(s.page);
    ok("one h1, no sideways scroll", h.h1 === 1 && h.sideways <= 0, h);
    ok("no page errors", s.errors.length === 0, s.errors);
  } catch (e) { fail++; console.log("  FAIL threw: " + e.message.split("\n")[0]); }
  await s.browser.close();
}
const type = async (page, sel, v) => { await page.locator(sel).first().fill(v); await page.locator(sel).first().dispatchEvent("input"); };
async function fillSeller(page) {
  await page.fill('#gf-form [name=name]', "Test Person"); await page.fill('#gf-form [name=phone]', "07700 900123");
  await page.fill('#gf-form [name=postcode]', "st4 5ab"); await page.fill('#gf-form [name=email]', "test@example.com"); await page.fill('#gf-form [name=address]', "1 Test Street");
}

await run("town page", {}, "/estate-agents-stoke-on-trent", async (page, s) => {
  ok("seller form in the side column", (await page.locator("aside.side #gf-form[data-v=seller]").count()) === 1);
  ok("calculator shows the town's middle price worked through", (await text(page, "#gc-out")) === "£161,820", await text(page, "#gc-out"));
  await type(page, "#gc-p", "200000");
  ok("£200,000 leaves £196,400", (await text(page, "#gc-out")) === "£196,400", await text(page, "#gc-out"));
  await type(page, "#gc-fa", "1.5");
  ok("fee box can be changed (1.5% leaves £195,200)", (await text(page, "#gc-out")) === "£195,200", await text(page, "#gc-out"));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('a[href="/sell#form"]:visible').first().click();
  await page.waitForTimeout(1200);
  ok("valuation link stays on the page", page.url() === ORIGIN + "/estate-agents-stoke-on-trent", page.url());
  ok("and brings the form into view", await inView(page, "#gf"));
  await page.locator("#gc-go").scrollIntoViewIfNeeded(); await page.locator("#gc-go").click(); await page.waitForTimeout(1200);
  ok("calculator button stays on the page", page.url() === ORIGIN + "/estate-agents-stoke-on-trent", page.url());
  ok("calculator figures shown above the form", /Selling costs calculator: sale price £200,000, walk away with about £195,200/.test(await text(page, "#gf-from")), await text(page, "#gf-from"));
  await page.locator("#gf-form button[type=submit]").click(); await page.waitForTimeout(300);
  ok("empty form is not sent", s.posts.length === 0 && (await page.locator("#gf-form .gf-bad").count()) === 5, [s.posts.length, await page.locator("#gf-form .gf-bad").count()]);
  ok("says what is wrong", /red/.test(await text(page, "#gf-form .gf-msg")), await text(page, "#gf-form .gf-msg"));
  await fillSeller(page); await page.fill('#gf-form [name=email]', "nope");
  await page.locator("#gf-form button[type=submit]").click(); await page.waitForTimeout(300);
  ok("bad email is caught", s.posts.length === 0 && /email/.test(await text(page, "#gf-form .gf-msg")), await text(page, "#gf-form .gf-msg"));
  await page.fill('#gf-form [name=email]', "test@example.com");
  await page.locator("#gf-form button[type=submit]").click(); await page.waitForSelector(".gf-done", { timeout: 8000 });
  const b = s.posts[0] ? s.posts[0].body : "";
  ok("one enquiry posted to /register/submit", s.posts.length === 1 && s.posts[0].path === "/register/submit", s.posts.map((p) => p.path));
  ok("as a seller with name, phone, postcode, address", field(b, "form") === "seller" && field(b, "name") === "Test Person" && field(b, "postcode") === "ST4 5AB" && field(b, "address") === "1 Test Street" && field(b, "phone") === "07700 900123", [field(b, "form"), field(b, "postcode")]);
  ok("notes carry the calculator figures and the page", /Selling costs calculator.*\| Sent from the form on \/estate-agents-stoke-on-trent/.test(field(b, "notes") || ""), field(b, "notes"));
  ok("security check token sent, trap box empty", field(b, "cf-turnstile-response") === "TEST-TOKEN" && field(b, "website") === "", [field(b, "cf-turnstile-response"), field(b, "website")]);
  ok("thank-you shown in place of the form", /Thank you, Test\./.test(await text(page, ".gf-done")) && (await page.locator("#gf-form").count()) === 0, await text(page, ".gf-done"));
  ok("questions, related pages and link band present", (await page.locator("#gr-qa").count()) === 1 && (await page.locator("#gr-rel").count()) === 1 && (await page.locator(".gl-band").count()) === 1, [await page.locator("#gr-qa").count(), await page.locator("#gr-rel").count(), await page.locator(".gl-band").count()]);
});

await run("auction page", { phone: true }, "/property-auction-stoke-on-trent", async (page, s) => {
  ok("appraisal form present once", (await page.locator("#gf-form[data-v=appraisal]").count()) === 1);
  ok("route calculator present", (await page.locator("#gc[data-k=route]").count()) === 1);
  const a = page.locator('a[href="/auctions/appraisal"]:visible').first();
  if (await a.count()) { await a.scrollIntoViewIfNeeded(); await a.click(); await page.waitForTimeout(1200); ok("appraisal link stays on the page", page.url() === ORIGIN + "/property-auction-stoke-on-trent", page.url()); ok("form in view", await inView(page, "#gf")); }
  else ok("appraisal link found", false);
  await page.locator("#gc-go").scrollIntoViewIfNeeded(); await page.locator("#gc-go").click(); await page.waitForTimeout(1200);
  ok("calculator hands over to the form", /Auction or estate agency calculator/.test(await text(page, "#gf-from")), await text(page, "#gf-from"));
  await fillSeller(page); await page.locator("#gf-form button[type=submit]").click(); await page.waitForSelector(".gf-done", { timeout: 8000 });
  const b = s.posts[0] ? s.posts[0].body : "";
  ok("posted as an auction appraisal", s.posts.length === 1 && field(b, "form") === "seller" && field(b, "route") === "Auction" && /Free auction appraisal request\. Sent from the form on \/property-auction-stoke-on-trent/.test(field(b, "notes") || ""), [field(b, "form"), field(b, "route"), field(b, "notes")]);
});

await run("route calculator", {}, "/calculators/auction-or-estate-agent", async (page) => {
  ok("auction side starts at £196,400", (await text(page, "#gc-oa")) === "£196,400", await text(page, "#gc-oa"));
  await type(page, "#gc-h", "500");
  ok("monthly cost is counted: open market £195,100, auction £195,400", (await text(page, "#gc-om")) === "£195,100" && (await text(page, "#gc-oa")) === "£195,400", [await text(page, "#gc-om"), await text(page, "#gc-oa")]);
  ok("says which route leaves more", (await text(page, "#gc-msg")) === "Auction leaves you about £300 more.", await text(page, "#gc-msg"));
  await type(page, "#gc-pa", "100000");
  ok("minimum auction fee applies on a low price (£100,000 keeps £96,600)", (await text(page, "#gc-oa")) === "£96,600", await text(page, "#gc-oa"));
  ok("no duplicate ids in the calculator", await page.evaluate(() => { const c = {}; document.querySelectorAll("#gc [id]").forEach((e) => (c[e.id] = (c[e.id] || 0) + 1)); return Object.values(c).every((n) => n === 1); }));
});

await run("buy page", {}, "/buy", async (page, s) => {
  ok("buyer form present once", (await page.locator("#gf-form[data-v=buyer]").count()) === 1);
  ok("stamp duty: £250,000 moving home is £2,500", (await text(page, "#gc-out")) === "£2,500", await text(page, "#gc-out"));
  await page.selectOption("#gc-t", "ftb"); ok("first-time buyer is £0", (await text(page, "#gc-out")) === "£0", await text(page, "#gc-out"));
  await page.selectOption("#gc-t", "add"); ok("extra property is £15,000", (await text(page, "#gc-out")) === "£15,000", await text(page, "#gc-out"));
  await page.selectOption("#gc-t", "ftb"); await type(page, "#gc-p", "425000");
  ok("first-time buyer at £425,000 is £6,250", (await text(page, "#gc-out")) === "£6,250", await text(page, "#gc-out"));
  await type(page, "#gc-p", "600000");
  ok("first-time buyer at £600,000 gets no relief (£20,000)", (await text(page, "#gc-out")) === "£20,000", await text(page, "#gc-out"));
  await page.locator("#gf-form button[type=submit]").scrollIntoViewIfNeeded();
  await page.fill('#gf-form [name=name]', "Test Buyer"); await page.fill('#gf-form [name=phone]', "07700 900123"); await page.fill('#gf-form [name=email]', "buyer@example.com");
  await page.selectOption('#gf-form [name=position]', "Cash buyer"); await page.fill('#gf-form [name=areas]', "Stoke-on-Trent");
  await page.locator("#gf-form button[type=submit]").click(); await page.waitForSelector(".gf-done", { timeout: 8000 });
  const b = s.posts[0] ? s.posts[0].body : "";
  ok("posted as a buyer", s.posts.length === 1 && field(b, "form") === "buyer" && field(b, "position") === "Cash buyer" && field(b, "areas") === "Stoke-on-Trent", [field(b, "form"), field(b, "position")]);
});

await run("auctions page", { phone: true }, "/auctions", async (page, s) => {
  ok("auction interest form present once", (await page.locator("#gf-form[data-v=auction]").count()) === 1);
  await page.locator("#gf-form button[type=submit]").scrollIntoViewIfNeeded();
  await page.fill('#gf-form [name=name]', "Test Bidder"); await page.fill('#gf-form [name=phone]', "07700 900123"); await page.fill('#gf-form [name=email]', "bid@example.com");
  await page.check('#gf-form input[name=interest][value=Selling]');
  await page.locator("#gf-form button[type=submit]").click(); await page.waitForSelector(".gf-done", { timeout: 8000 });
  const b = s.posts[0] ? s.posts[0].body : "";
  ok("posted as auction interest", s.posts.length === 1 && field(b, "form") === "auction" && field(b, "interest") === "Selling", [field(b, "form"), field(b, "interest")]);
});

await run("homepage", { phone: true }, "/", async (page, s) => {
  ok("form band present once", (await page.locator(".gf-band #gf-form[data-v=seller]").count()) === 1);
  await page.fill("#aeh-pc", "st4 5ey"); await page.locator("#aeh-val button[type=submit]").click(); await page.waitForTimeout(1500);
  ok("postcode box stays on the homepage", page.url().replace(/#.*$/, "") === ORIGIN + "/", page.url());
  ok("postcode carried into the form", (await page.inputValue("#gf-form [name=postcode]")) === "ST4 5EY", await page.inputValue("#gf-form [name=postcode]"));
  ok("form brought into view", await inView(page, "#gf"));
});

await run("homepage commercial", {}, "/", async (page) => {
  const tab = page.locator("#aes-t2"); if (await tab.count()) await tab.click();
  await page.fill("#aes-cpc", "b3 2bs"); await page.locator("#aes-cf button[type=submit]").click(); await page.waitForTimeout(1500);
  ok("commercial postcode box stays on the homepage", page.url().replace(/#.*$/, "") === ORIGIN + "/", page.url());
  ok("form notes it is a commercial property", (await text(page, "#gf-from")) === "Commercial property" && (await page.inputValue("#gf-form [name=postcode]")) === "B3 2BS", await text(page, "#gf-from"));
});

for (const [p, wantForm, wantQ] of [["/fees", 1, 0], ["/sell", 0, 1], ["/probate-property-auction", 0, 1], ["/property-auction-solihull", 1, 0]]) {
  await run("rebuilt page " + p, { phone: p === "/fees" }, p, async (page) => {
    await page.waitForTimeout(1500);
    const n = { form: await page.locator("#gf-form").count(), band: await page.locator(".gl-band").count(), q: await page.locator("#gr-qa").count(), calc: await page.locator("#gc").count() };
    ok("forms " + wantForm + ", link band 1, questions " + wantQ, n.form === wantForm && n.band === 1 && n.q === wantQ, n);
    if (wantForm) { await page.locator("#gf-form [name=name]").scrollIntoViewIfNeeded(); await page.fill("#gf-form [name=name]", "Still works"); ok("form can be typed in after the page rebuilds itself", (await page.inputValue("#gf-form [name=name]")) === "Still works"); }
  });
}

for (const [slug, sel, want] of [["stamp-duty-calculator", "#gc-out", "£2,500"], ["cost-of-selling-a-house", "#gc-out", "£245,800"], ["auction-or-estate-agent", "#gc-om", "£197,600"], ["auction-buying-costs", "#gc-out", "£17,700"], ["rental-yield-calculator", "#gc-g", "6.80%"]]) {
  await run("calculator page " + slug, { phone: slug === "auction-buying-costs" }, "/calculators/" + slug, async (page) => {
    ok("starting answer " + want, (await text(page, sel)) === want, await text(page, sel));
    ok("one form, one calculator, link band", (await page.locator("#gf-form").count()) === 1 && (await page.locator("#gc").count()) === 1 && (await page.locator(".gl-band").count()) === 1);
    ok("search title and description set", (await page.title()).length > 20 && ((await page.locator('meta[name=description]').getAttribute("content")) || "").length > 60, await page.title());
    ok("questions data for Google present", (await page.locator("#gc-ld").count()) === 1);
  });
}

async function ivStart(page, pc, typeV, beds) {
  await page.fill("#iv-pc", pc); await page.locator('#iv-type button[data-v="' + typeV + '"]').click(); await page.locator('#iv-beds button[data-v="' + beds + '"]').click();
  await page.locator("#iv-1 .iv-go").click(); await page.waitForSelector("#iv-2:not([hidden])", { timeout: 15000 });
  await page.fill("#iv-addr", "1 Test Street"); await page.fill("#iv-name", "Test Person"); await page.fill("#iv-phone", "07700 900123"); await page.fill("#iv-email", "test@example.com");
  const w = page.locator("#iv-when"); await w.selectOption({ index: 1 });
}
await run("instant valuation", { phone: true, env: { PROPERTYDATA_KEY: "test-key" } }, "/instant-valuation", async (page, s) => {
  globalThis.__PD.fail = false; globalThis.__PD.calls.length = 0;
  let est = null; page.on("request", (r) => { if (r.url().includes("/instant-valuation/estimate")) est = { url: r.url(), ts: r.headers()["x-ts"] }; });
  await ivStart(page, "ST4 5EY", "S", "3");
  ok("says a quarter of a mile before asking for details", /quarter of a mile/.test(await text(page, "#iv-teaser")), await text(page, "#iv-teaser"));
  await page.locator("#iv-send").click(); await page.waitForSelector("#iv-3:not([hidden])", { timeout: 20000 });
  ok("estimate asked for with the security check", est && est.ts === "TEST-TOKEN" && /postcode=ST4%205EY&type=S&beds=3/.test(est.url), est);
  ok("three PropertyData lookups", globalThis.__PD.calls.length === 3, globalThis.__PD.calls);
  const big = (await text(page, ".iv-big")) || "", nums = big.replace(/[£,]/g, "").split(" to ").map(Number);
  ok("shows a sensible range, untouched by the far-away sales", /^£[\d,]+ to £[\d,]+$/.test(big) && nums[0] >= 120000 && nums[1] <= 260000 && nums[0] < nums[1], big);
  const li = await page.locator(".iv-list li small").allTextContents();
  ok("every sale listed is within 0.25 miles", li.length > 2 && li.every((t) => { const m = /([\d.]+) miles away/.exec(t); return /same street|same postcode/.test(t) || (m && +m[1] <= 0.25); }), li);
  const facts = (await page.locator(".iv-fact").allTextContents()).join(" | ");
  ok("for-sale fact counts only homes within 0.25 miles", /3 semi-detached homes with 3 bedrooms are for sale within a quarter of a mile, asking £170,000 to £195,000, typically about £180,000/.test(facts), facts);
  ok("market fact shown", /The market in ST4 5.*40 homes for sale, 12 of them already sold subject to contract\. About 7 sales a month\. Right now it is a balanced market\./.test(facts), facts);
  const b = s.posts[0] ? s.posts[0].body : "";
  ok("enquiry posted with the estimate in the notes", s.posts.length === 1 && field(b, "form") === "seller" && /Instant online valuation: estimate £[\d,]+ to £[\d,]+, typical about £[\d,]+ \(6 semi-detached sales within a quarter of a mile in the last 12 months\)/.test(field(b, "notes") || ""), field(b, "notes"));
  ok("with postcode, type and bedrooms", field(b, "postcode") === "ST4 5EY" && field(b, "type") === "Semi-detached" && field(b, "beds") === "3", [field(b, "postcode"), field(b, "type"), field(b, "beds")]);
  await page.locator("#iv-visit").click(); await page.waitForSelector("#iv-book .iv-ok", { timeout: 15000 });
  ok("booking a visit posts a second enquiry", s.posts.length === 2 && /Asked for a free valuation visit/.test(field(s.posts[1].body, "notes") || ""), s.posts.length);
  ok("page keeps its own form only (no second enquiry form)", (await page.locator("#gf-form").count()) <= 1, await page.locator("#gf-form").count());
});

await run("instant valuation, no nearby sales", { env: { PROPERTYDATA_KEY: "test-key" } }, "/instant-valuation", async (page, s) => {
  globalThis.__PD.fail = true; globalThis.__PD.calls.length = 0;
  await ivStart(page, "ST4 5EY", "D", "5+");
  await page.locator("#iv-send").click(); await page.waitForSelector("#iv-3:not([hidden])", { timeout: 20000 });
  const t = await text(page, "#iv-3");
  ok("no figure is invented", (await page.locator(".iv-big").count()) === 0 && /not enough recent sales of detached homes within a quarter of a mile/.test(t), t.slice(0, 200));
  ok("the enquiry still goes through for a visit", s.posts.length === 1 && /asked for a valuation visit\): not enough sales within a quarter of a mile/.test(field(s.posts[0].body, "notes") || ""), s.posts[0] && field(s.posts[0].body, "notes"));
  globalThis.__PD.fail = false;
});

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
