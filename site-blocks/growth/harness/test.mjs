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
const type = async (page, sel, v) => { await page.evaluate((q) => { const el = document.querySelector(q); const d = el && el.closest("details"); if (d) d.open = true; }, sel); await page.locator(sel).first().fill(v); await page.locator(sel).first().dispatchEvent("input"); };
async function fillSeller(page) {
  await page.fill('#gf-form [name=name]', "Test Person"); await page.fill('#gf-form [name=phone]', "07700 900123");
  await page.fill('#gf-form [name=postcode]', "st4 5ab"); await page.fill('#gf-form [name=email]', "test@example.com"); await page.fill('#gf-form [name=address]', "1 Test Street");
}

await run("calculators work by tapping and sliding", {}, "/estate-agents-stoke-on-trent", async (page) => {
  ok("exact-figure boxes start folded away", (await page.locator("details.gc-fine[open]").count()) === 0);
  ok("an answer shows with nothing typed", (await text(page, "#gc-out")) === "£161,820", await text(page, "#gc-out"));
  ok("1% chip starts pressed", (await page.locator('#gc button[data-gc-for=fa][data-v="1"]').getAttribute("aria-pressed")) === "true");
  await page.locator('#gc button[data-gc-for=fa][data-v="1.5"]').click();
  ok("tapping 1.5% changes the answer (£160,830)", (await text(page, "#gc-out")) === "£160,830", await text(page, "#gc-out"));
  ok("and presses that chip only", (await page.locator('#gc button[data-gc-for=fa][aria-pressed=true]').count()) === 1);
  await page.locator('#gc input[type=range][data-gc-for=p]').fill("300000"); await page.locator('#gc input[type=range][data-gc-for=p]').dispatchEvent("input");
  ok("sliding the price moves the big figure", (await page.inputValue("#gc-p")) === "300,000", await page.inputValue("#gc-p"));
  ok("sliding the price changes the answer (£293,400)", (await text(page, "#gc-out")) === "£293,400", await text(page, "#gc-out"));
  await page.locator('#gc input[type=range][data-gc-for=m]').fill("100000"); await page.locator('#gc input[type=range][data-gc-for=m]').dispatchEvent("input");
  ok("mortgage slider counts (£193,400)", (await text(page, "#gc-out")) === "£193,400", await text(page, "#gc-out"));
  ok("colour bar drawn", (await page.evaluate(() => parseFloat(document.getElementById("gc-b1").style.width))) > 50);
});
await run("auction calculator by tapping", { phone: true }, "/auctions", async (page) => {
  await page.locator('#gc button[data-gc-for=pa][data-v="x0.9"]').click();
  ok("10% lower at auction sets £180,000", (await page.evaluate(() => document.getElementById("gc-pa").value)) === "180,000");
  await page.locator('#gc input[type=range][data-gc-for=pm]').fill("300000"); await page.locator('#gc input[type=range][data-gc-for=pm]').dispatchEvent("input");
  ok("auction price follows the slider at 10% lower", (await page.evaluate(() => document.getElementById("gc-pa").value)) === "270,000");
  await page.locator('#gc button[data-gc-for=h][data-v="500"]').click();
  ok("monthly cost chip counts", /^£/.test(await text(page, "#gc-om")) && (await text(page, "#gc-om")) === "£293,900", await text(page, "#gc-om"));
});
await run("stamp duty by tapping", { phone: true }, "/buy", async (page) => {
  await page.locator('#gc button[data-gc-for=t][data-v="ftb"]').click();
  ok("first-time buyer tap is £0 at £250,000", (await text(page, "#gc-out")) === "£0", await text(page, "#gc-out"));
  await page.locator('#gc button[data-gc-for=nr][data-v="1"]').click();
  ok("non-resident tap adds 2% (£5,000)", (await text(page, "#gc-out")) === "£5,000", await text(page, "#gc-out"));
});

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
  await page.evaluate(() => { const d = document.querySelector("#gc-t").closest("details"); if (d) d.open = true; }); await page.selectOption("#gc-t", "ftb"); ok("first-time buyer is £0", (await text(page, "#gc-out")) === "£0", await text(page, "#gc-out"));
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

// The restyled homepage (20 Dec 2026) dropped the old postcode boxes; its hero bar goes to /price-guide.
await run("homepage", { phone: true }, "/", async (page, s) => {
  ok("form band present once", (await page.locator(".gf-band #gf-form[data-v=seller]").count()) === 1);
  await page.locator("#gf-form [name=name]").scrollIntoViewIfNeeded(); await page.fill("#gf-form [name=postcode]", "st4 5ey");
  ok("form can be typed into", (await page.inputValue("#gf-form [name=postcode]")).length === 7 && s.posts.length === 0);
  ok("no words auto-linked on the homepage (its own links are in its markup)", (await page.locator("a.gx").count()) === 0);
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
  ok("the follow-up tick box is there and not ticked", (await page.locator("#iv-follow").count()) === 1 && !(await page.locator("#iv-follow").isChecked()) && /Email me once more in about a week/.test((await text(page, ".iv-follow")) || ""));
  await page.waitForSelector("#iv-mailed", { timeout: 8000 }).catch(() => {});
  const mail = globalThis.__MAIL[globalThis.__MAIL.length - 1] || {};
  ok("a copy is emailed once to the address given, and the page says so", globalThis.__MAIL.length === 1 && mail.action === "mail" && mail.to === (await page.inputValue("#iv-email")) && /We have emailed a copy of this estimate to /.test((await text(page, "#iv-mailed")) || ""), [globalThis.__MAIL.length, mail.to]);
  ok("the email carries the same range and nothing the visitor typed", mail.subject === "Your instant valuation for ST4 5EY" && mail.text.includes("Estimate: " + big) && mail.html.includes(big) && !/Test Person|07700|1 Test Street/.test(mail.text + mail.html) && !/% ?\+ ?VAT|undefined|NaN/.test(mail.text + mail.html), mail.text && mail.text.slice(0, 300));
  ok("the email says why it was sent and who we are", /because you asked for an instant valuation/.test(mail.text) && /company number 17612381/.test(mail.text) && /not a formal valuation/.test(mail.text));
  {
    const W = s.worker, post = (b) => W.fetch(new Request(ORIGIN + "/instant-valuation/email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }), { PROPERTYDATA_KEY: "test-key" });
    const tk = await (await import("../dist/test-worker.mjs")).geTicket("ST4 5EY", "S", "3", Date.now()), before = globalThis.__MAIL.length;
    const codes = [];
    codes.push((await post({ tk: "123456789.x", postcode: "ST4 5EY", type: "S", beds: "3", email: "a@example.com" })).status);          // no ticket
    codes.push((await post({ tk, postcode: "ST4 5EZ", type: "S", beds: "3", email: "a@example.com" })).status);                      // ticket is for another postcode
    codes.push((await post({ tk, postcode: "ST4 5EY", type: "D", beds: "3", email: "a@example.com" })).status);                      // ... or another type of home
    codes.push((await post({ tk, postcode: "ST4 5EY", type: "S", beds: "3", email: "a@example.com, b@example.com" })).status);       // two addresses
    codes.push((await post({ tk: "1." + tk.split(".")[1], postcode: "ST4 5EY", type: "S", beds: "3", email: "a@example.com" })).status); // out of date
    ok("no email without a valid ticket for that exact property and one plain address", codes.join() === "403,403,403,400,403" && globalThis.__MAIL.length === before, codes);
    ok("a valid ticket sends", (await post({ tk, postcode: "st45ey", type: "S", beds: "3", email: "a@example.com" })).status === 200 && globalThis.__MAIL.length === before + 1);
    ok("with no tick, the email says no mailing list", /We have not added you to a mailing list/.test(globalThis.__MAIL[globalThis.__MAIL.length - 1].text));
    // The one-week follow-up: the real list code from the report pages' Worker, with a stand-in for its storage.
    const fu = await import("../../../reports-worker/src/followup.js");
    const m = new Map(), PD = { m, async get(k, t) { const e = m.get(k); return e == null ? null : t === "json" ? JSON.parse(e) : e; }, async put(k, v) { m.set(k, String(v)); }, async delete(k) { m.delete(k); }, async list({ prefix }) { return { keys: [...m.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }; } };
    const renv = { PD, PROPERTYDATA_KEY: "test-key" };
    const env2 = { PROPERTYDATA_KEY: "test-key", REPORTS: { fetch: (u, init) => fu.add(renv, new Request(u, init)) } };
    const post2 = (b, env) => W.fetch(new Request(ORIGIN + "/instant-valuation/email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }), env);
    const tk2 = await (await import("../dist/test-worker.mjs")).geTicket("ST4 5EY", "S", "3", Date.now() + 5000);
    const r2 = await post2({ tk: tk2, postcode: "ST4 5EY", type: "S", beds: "3", email: "tick@example.com", follow: true }, env2), j2 = await r2.json();
    const m2 = globalThis.__MAIL[globalThis.__MAIL.length - 1];
    const booked = [...m.keys()].filter((k) => k.startsWith("fu:"));
    ok("ticking the box books exactly one follow-up and the first email says so", r2.status === 200 && j2.follow === true && booked.length === 1 && /You also ticked the box asking for one follow-up email in about a week/.test(m2.text) && !/not added you to a mailing list/.test(m2.text), [r2.status, j2, booked.length]);
    const tk3 = await (await import("../dist/test-worker.mjs")).geTicket("ST4 5EY", "S", "3", Date.now() + 9000);
    const j3 = await (await post2({ tk: tk3, postcode: "ST4 5EY", type: "S", beds: "3", email: "notick@example.com", follow: "yes" }, env2)).json();
    ok("anything but a real tick books nothing", j3.follow === false && [...m.keys()].filter((k) => k.startsWith("fu:")).length === 1, j3);
    const follow = (body) => W.fetch(new Request(ORIGIN + "/instant-valuation/follow-up", { method: "POST", headers: { "content-type": "application/json" }, body }), env2);
    const nMail = globalThis.__MAIL.length, week = Date.now() + 7 * 86400000 + 60000;
    const forged = await follow(JSON.stringify({ ts: Math.floor(Date.now() / 1000), item: JSON.stringify({ e: "x@example.com", pc: "ST4 5EY", t: "S", b: "3", lo: 1, hi: 2, n: 3, stop: "https://assuredestates.co.uk/house-prices/fu/stop?h=" + "a".repeat(40) + "&s=" + "b".repeat(43) }), sig: "c".repeat(43) }));
    ok("nobody else can make the site send a follow-up", forged.status === 403 && globalThis.__MAIL.length === nMail, forged.status);
    // a week later the list hands it over (the message is stamped with the real clock so it is fresh on arrival)
    const realNow = Date.now; let out;
    try { Date.now = () => week; out = await fu.run(renv, ORIGIN, async (body) => { const r = await follow(body); const j = await r.json(); return !!(j && j.ok); }, week); } finally { Date.now = realNow; }
    const fm = globalThis.__MAIL[globalThis.__MAIL.length - 1] || {};
    ok("a week later one follow-up email goes to that address", out.sent === 1 && globalThis.__MAIL.length === nMail + 1 && fm.to === "tick@example.com" && fm.subject === "Your ST4 valuation, one week on", [out, fm.to, fm.subject]);
    ok("it restates the estimate, offers a visit and has a working unsubscribe link", /Our online estimate was £[\d,]+ to £[\d,]+\./.test(fm.text) && /sell#form/.test(fm.html) && /This is the only follow-up we will send/.test(fm.text) && /house-prices\/fu\/stop\?h=[0-9a-f]{40}&s=/.test(fm.text) && /house-prices\/fu\/stop\?h=[0-9a-f]{40}&amp;s=/.test(fm.html) && /company number 17612381/.test(fm.text) && !/undefined|NaN|% ?\+ ?VAT|guarantee/.test(fm.text + fm.html), fm.text && fm.text.slice(0, 200));
    ok("the address is gone from the list once sent, and never sent twice", [...m.keys()].filter((k) => k.startsWith("fu:")).length === 0 && (await fu.run(renv, ORIGIN, async () => true, week + 3600000)).sent === 0);
    const stopLink = new URL(/https:\/\/\S+fu\/stop\?\S+/.exec(fm.text)[0]);
    ok("its unsubscribe link is accepted by the list", (await fu.stop(renv, stopLink)) === true && [...m.keys()].some((k) => k.startsWith("fx:")));
  }
  await page.locator("#iv-visit").click(); await page.waitForSelector("#iv-book .iv-ok", { timeout: 15000 });
  ok("booking a visit posts a second enquiry", s.posts.length === 2 && /Asked for a free valuation visit/.test(field(s.posts[1].body, "notes") || ""), s.posts.length);
  ok("page keeps its own form only (no second enquiry form)", (await page.locator("#gf-form").count()) <= 1, await page.locator("#gf-form").count());
});

// Made-up figures: the real block comes from the assured-reports Worker over the REPORTS binding.
const GI_FRAG = '<section class="gi" id="invest" aria-labelledby="gi-t"><h2 id="gi-t">Buying to let in Stoke-on-Trent: rents and yields by postcode</h2><table><tbody><tr><td>ZZ1</td><td>9.9%</td></tr></tbody></table></section>';
await run("auction page with the investor block", { env: { REPORTS: { fetch: async (u) => (String(u).endsWith("/house-prices/frag/invest/stoke-on-trent") ? new Response(GI_FRAG) : new Response(null, { status: 204 })) } } }, "/property-auction-stoke-on-trent", async (page) => {
  // Since 20 Dec 2026 the live page that the harness builds on already carries the live block, and the block does not add a second one.
  ok("investor block shown once, inside the article", (await page.locator("article section.gi").count()) === 1 && (await page.locator("section.gi").count()) === 1);
  ok("one h1 and no sideways scroll", (await page.locator("h1").count()) === 1 && (await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)));
});
await run("auction page with nothing to show", { env: { REPORTS: { fetch: async () => new Response(null, { status: 204 }) } } }, "/property-auction-coventry", async (page) => {
  ok("no investor block added, page intact", (await page.locator("section.gi").count()) <= 1 && (await page.locator("section.gi", { hasText: "ZZ1" }).count()) === 0 && (await page.locator("h1").count()) === 1);
});
await run("auction page with no binding", {}, "/property-auction-walsall", async (page) => {
  ok("no investor block without the binding", (await page.locator("section.gi").count()) === 0 && (await page.locator("h1").count()) === 1);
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

await run("guide page with words linked", {}, "/property-auction-birmingham", async (page) => {
  const n = await page.evaluate(() => { const a = [...document.querySelectorAll("article a.gx")]; return { n: a.length, hrefs: a.map((x) => x.getAttribute("href")), self: a.filter((x) => x.getAttribute("href") === location.pathname).length, inHead: document.querySelectorAll("h1 a.gx,h2 a.gx,h3 a.gx,form a.gx,table a.gx,.gc a.gx,.gf a.gx").length, outside: document.querySelectorAll("a.gx").length - a.length, empty: a.filter((x) => !x.textContent.trim()).length }; });
  ok("between 1 and 6 words linked, inside the article only", n.n >= 1 && n.n <= 6 && n.outside === 0, n);
  ok("no link to the page itself, none twice", n.self === 0 && new Set(n.hrefs).size === n.hrefs.length, n.hrefs);
  ok("none in headings, forms, tables or calculators", n.inHead === 0 && n.empty === 0, n);
  const vis = await page.evaluate(() => { const a = document.querySelector("article a.gx"); const c = getComputedStyle(a); return { deco: c.textDecorationLine, shown: a.offsetWidth > 0 && c.visibility === "visible" && c.opacity !== "0" }; });
  ok("links are visible and underlined, not hidden", vis.shown && /underline/.test(vis.deco), vis);
  const first = n.hrefs[0];
  const r = await page.request.get(ORIGIN + first.replace(/#.*$/, ""));
  ok("first linked page exists (" + first + ")", r.status() === 200, r.status());
});
await run("legal page keeps plain text", {}, "/privacy", async (page) => {
  ok("privacy notice gains one line about the follow-up email", (await page.locator("#gfu-p").count()) === 1 && /one follow-up email about a week after an instant online valuation, only if you tick the box/.test((await text(page, "#gfu-p")) || ""));
  ok("no words linked on a legal page", (await page.locator("a.gx").count()) === 0);
});

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
