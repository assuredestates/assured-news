// Round 4 fixes (23 Dec 2026), one test or more per finding of the improvement search (the id is in each test name).
// Real figures from site-data/reports; made-up "market right now" summaries (never PropertyData's own replies).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as R from "../src/render.js";
import { CENTRES } from "../src/centres.js";
import * as ml from "../src/mlist.js";
import * as mlp from "../src/mlpages.js";
import * as fu from "../src/followup.js";
import { CHARTS_V2 } from "../src/charts2.js";
// These tests read the markup of the old charts; test/charts2.test.mjs and test/charts2-pages.test.mjs cover the new ones.
const OLD_CHARTS = { skip: CHARTS_V2 && "the new charts are on" };

const { townPage, districtPage, streetPage, placePage, hubPage, valuationPage, sellFastPage, feesPage, cashPage, listPage, merge } = R;
const here = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => JSON.parse(fs.readFileSync(path.join(here, "..", "..", "site-data", "reports", f), "utf8"));
const index = read("index.json");
const T = (s) => read(`town/${s}.json`);
const Dj = (d) => read(`district/${d}.json`);
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const NOW = Date.UTC(2026, 11, 20) / 1000;
const S = (o) => ({ t: NOW, ...o });
const allDistricts = index.districts.map((d) => Dj(d.d));

test("others-8: a postcode with under 100 sales is never told there is plenty of evidence", () => {
  let thin = 0, busy = 0;
  for (const d of allDistricts) {
    const t = text(districtPage(d, index).main);
    if (d.n < 100) {
      thin++;
      assert.ok(!t.includes("plenty of recent evidence"), d.d + ": no plenty");
      assert.ok(t.includes(`${d.n} ${d.n === 1 ? "sale" : "sales"} registered in the 12 months to October 2026. That is a small number, so treat the figures as a guide.`), d.d + ": the small-number line");
      assert.ok(t.includes(`Only ${d.n} homes sold in ${d.d} in the year`), d.d + ": the note under the cards says the same");
    } else {
      busy++;
      assert.ok(t.includes(`sales registered in the 12 months to October 2026, so there is plenty of recent evidence to price from.`), d.d + ": the busy line is unchanged");
      assert.ok(!t.includes("That is a small number"), d.d);
    }
  }
  assert.ok(thin >= 13 && busy >= 100, `both kinds were tested (${thin} thin, ${busy} busy)`);
  // with live selling-pace figures the card is the pace card, on thin and busy postcodes alike
  const b4 = text(districtPage(Dj("B4"), index, undefined, { live: { B4: S({ fs: 40, so: 2, sp: 5, spm: 2, dom: 90 }) } }).main);
  assert.ok(b4.includes("How fast homes are selling") && !b4.includes("plenty of recent evidence") && !b4.includes("That is a small number"));
});

test("others-9: the summary card and the market section give one answer for how long the homes for sale would take to sell", () => {
  assert.equal(R.paceWords(R.paceMonths(342, 4)), "about 7 years");
  assert.equal(R.paceWords(R.paceMonths(73, 5)), "about 15 months");
  assert.equal(R.paceWords(R.paceMonths(409, 63)), "about 6 months");
  assert.equal(R.paceWords(1.2), "about a month");
  assert.equal(R.paceWords(24), "about 24 months");
  assert.equal(R.paceWords(27), "more than two years");
  assert.equal(R.paceWords(30), "about 3 years");
  // the provider's own months figure (moi) disagrees with homes for sale divided by sales a month on purpose
  const cases = [["B1", { fs: 342, so: 7, sp: 2, spm: 4, moi: 100, dom: 125, dr: "B" }, "about 7 years"], ["B18", { fs: 73, so: 9, sp: 11, spm: 5, moi: 17, dom: 144, dr: "B" }, "about 15 months"],
    ["ST5", { fs: 409, so: 146, sp: 26, spm: 63, moi: 7, dom: 69, dr: "E" }, "about 6 months"], ["B31", { fs: 30, so: 20, sp: 40, spm: 40, moi: 2.4, dom: 30, dr: "S" }, "about a month"],
    ["WS15", { fs: 250, so: 20, sp: 8, spm: 9, dom: 80, dr: "B" }, "more than two years"]];   // WS15: no provider figure at all
  for (const [D, live, words] of cases) {
    const t = text(districtPage(Dj(D), index, undefined, { live: { [D]: S(live) } }).main);
    const card = /At today's pace, the [\d,]+ homes for sale would all sell in ([^.]+)\./.exec(t), sec = /At that pace the homes for sale now would take (.+?) to sell/.exec(t);
    assert.ok(card && sec, D + ": both sentences are on the page");
    assert.equal(card[1], words, D + ": card");
    assert.equal(sec[1], words, D + ": market section");
    assert.ok(!t.includes(`about ${live.moi} months`) || live.moi == null, D + ": the provider's own months figure is not printed");
  }
  // a neighbourhood page shows the section only; it uses the same sum
  const tun = text(placePage(read("place/tunstall.json"), index, undefined, { live: { ST6: S({ fs: 200, so: 60, sp: 23, spm: 20, moi: 14, dom: 55, dr: "E" }) } }).main);
  assert.ok(tun.includes("At that pace the homes for sale now would take about 10 months to sell"));
});

test("others-10: nearby postcode reports are the nearest by distance, not by postcode number", () => {
  assert.deepEqual(index.districts.map((d) => d.d).filter((d) => !CENTRES[d]), [], "every postcode report has a centre");
  for (const [d, c] of Object.entries(CENTRES)) assert.ok(c.length === 2 && c[0] > 3000 && c[0] < 4700 && c[1] > 2200 && c[1] < 3700, d + ": a point in the Midlands");
  const near = (D) => R.nearDistricts(D, index.districts, Dj(D).near).map((x) => x.d);
  assert.deepEqual(near("DY14").slice(0, 3), ["WR15", "DY12", "DY13"], "Cleobury Mortimer: Tenbury Wells, Bewdley, Stourport");
  assert.ok(!near("DY14").includes("SY13"), "not Whitchurch, 41 miles away");
  assert.ok(near("B38").includes("B30") && near("B38").includes("B31"), "Kings Norton lists Bournville and Northfield");
  assert.ok(near("B19").includes("B6"), "Lozells lists Aston");
  const miles = (a, b) => Math.hypot(CENTRES[a][0] - CENTRES[b][0], CENTRES[a][1] - CENTRES[b][1]) / 16.09344;
  const has = new Set(index.districts.map((d) => d.d));
  for (const d of allDistricts) {
    const list = R.nearDistricts(d.d, index.districts, d.near);
    assert.ok(list.length >= 4 && list.length <= 8, d.d + ": four to eight");
    assert.ok(list.every((x) => x.d !== d.d && has.has(x.d) && x.name && x.med > 0), d.d + ": real reports, never itself");
    assert.equal(new Set(list.map((x) => x.d)).size, list.length, d.d + ": no doubles");
    const k = list.map((x) => miles(d.d, x.d));
    assert.ok(k.every((v, i) => !i || v >= k[i - 1]), d.d + ": nearest first");
    assert.ok(k.slice(4).every((v) => v <= 12.01), d.d + ": from the fifth on, within 12 miles");
    // nothing nearer is left out
    const others = index.districts.filter((x) => x.d !== d.d && !list.some((y) => y.d === x.d)).map((x) => miles(d.d, x.d));
    assert.ok(Math.min(...others) >= k[Math.min(3, k.length - 1)] - 1e-9, d.d + ": no nearer postcode is missing");
    // the page shows that list, in that order, as links and in the compare box
    const m = districtPage(d, index).main;
    const box = /<h2 id="nearby">Nearby postcode reports<\/h2><div class="rp-ch">([\s\S]*?)<\/div>/.exec(m)[1];
    const chips = [...box.matchAll(/<a href="\/house-prices\/([a-z0-9]+)">[A-Z0-9]+ <small>/g)].map((x) => x[1].toUpperCase());
    assert.deepEqual(chips, list.map((x) => x.d), d.d + ": the links under Nearby postcode reports");
    const grp = /<optgroup label="Nearby postcodes">([\s\S]*?)<\/optgroup>/.exec(m);
    if (grp) assert.deepEqual([...grp[1].matchAll(/data-l="([A-Z0-9]+)"/g)].map((x) => x[1]), list.map((x) => x.d), d.d + ": the compare box");
  }
  // a postcode with no centre keeps the list from its data file
  assert.deepEqual(R.nearDistricts("ZZ1", index.districts, [{ d: "B1", name: "x", med: 1 }]), [{ d: "B1", name: "x", med: 1 }]);
  assert.deepEqual(R.nearDistricts("ZZ1", index.districts), []);
});

test("others-22: 'About' goes with a round figure in the rising-or-falling card", () => {
  const b4 = text(districtPage(Dj("B4"), index).main);
  assert.ok(b4.includes("About £48,000 less than the year before, when the middle price was £297,582."), "B4");
  let n = 0;
  for (const p of [...allDistricts.map((d) => [d, districtPage(d, index)]), ...index.towns.map((t) => { const j = T(t.slug); return [j, townPage(j, index)]; })]) {
    const m = /About £([\d,]+) (more|less) than the year before, when the middle price was £([\d,]+)\./.exec(text(p[1].main));
    if (!m) continue;
    n++;
    const shown = +m[1].replace(/,/g, ""), raw = Math.abs(p[0].med - p[0].prev);
    assert.ok(shown % 500 === 0 && shown > 0, p[1].path + ": a round figure, " + m[1]);
    assert.ok(Math.abs(shown - raw) <= (raw < 10000 ? 250 : 500), p[1].path + ": within half a step of the real gap");
    assert.equal(m[2], p[0].med > p[0].prev ? "more" : "less", p[1].path + ": the right direction");
  }
  assert.ok(n >= 150, "most reports have the card (" + n + ")");
});

test("a11y-14: the 'In plain English' label is the second-level heading above the three cards", () => {
  for (const p of [districtPage(Dj("TF4"), index), townPage(T("birmingham"), index)]) {
    const m = p.main, at = m.indexOf('<p class="rp-pe-k" role="heading" aria-level="2">In plain English</p>');
    assert.ok(at > 0, p.path + ": the label is a level 2 heading");
    assert.ok(m.indexOf("<h1") < at && at < m.indexOf("<h3>What a typical home sells for</h3>"), p.path + ": between the h1 and the cards");
    // walk the headings in page order: no level is skipped on the way down
    const levels = [...m.matchAll(/<h([1-6])[\s>]|role="heading" aria-level="([1-6])"/g)].map((x) => +(x[1] || x[2]));
    for (let i = 1; i < levels.length; i++) assert.ok(levels[i] - levels[i - 1] <= 1, `${p.path}: heading ${i} goes from level ${levels[i - 1]} to ${levels[i]}`);
  }
});

// ---------- the monthly email sign-up box ----------
function fakeKV() {
  const m = new Map();
  return { m,
    async get(k, type) { const e = m.get(k); if (!e) return null; return type === "json" ? JSON.parse(e.v) : e.v; },
    async put(k, v, o = {}) { m.set(k, { v: String(v), ttl: o.expirationTtl || 0 }); },
    async delete(k) { m.delete(k); },
    async list({ prefix, cursor, limit = 1000 }) {
      const all = [...m.keys()].filter((k) => k.startsWith(prefix)).sort(), from = cursor ? +cursor : 0, keys = all.slice(from, from + limit);
      return { keys: keys.map((name) => ({ name })), list_complete: from + limit >= all.length, cursor: String(from + limit) };
    } };
}
const base = "https://x.test";
const ML_NOW = Date.UTC(2026, 11, 3, 5, 30);
const post = (p, body) => new Request(base + p, { method: "POST", headers: { "content-type": "application/json" }, body });

test("forms-v1: a postcode district on its own is kept, so a sign-up on the B14 report gets the B14 part", async () => {
  const item = (pc) => ({ e: "a@example.com", pc, t: "birmingham", src: "signup", w: "signup-v1" });
  assert.equal(ml.clean(item("B14 ")).d, "B14", "the box as the page fills it in");
  assert.equal(ml.clean(item("b14")).d, "B14");
  assert.equal(ml.clean(item("ST4")).d, "ST4");
  assert.equal(ml.clean(item("B14 7AA")).d, "B14", "a full postcode, as before");
  assert.equal(ml.clean(item("st47lp")).d, "ST4");
  assert.equal(ml.clean(item("")).d, "", "an empty box, as before");
  assert.equal(ml.clean(item("hello")).d, "", "not a postcode");
  assert.equal(ml.clean(item("B14 7")).d, "B14", "one more character after the filled-in 'B14 ': still B14");
  assert.equal(ml.clean(item("B147")).d, "", "with no gap, half a postcode is not guessed at");
  assert.equal(ml.clean({ ...item(""), d: "WS15" }).d, "WS15", "a district passed by the main site, as before");
  // the box on a postcode report is filled in with the district and a space
  assert.ok(mlp.signupBox("B14", "birmingham", "B14").includes('name="postcode" autocomplete="postal-code" autocapitalize="characters" maxlength="8" value="B14 "'));
  // end to end: sign up with the box as filled in, confirm, and the record carries the district
  const env = { PD: fakeKV(), PROPERTYDATA_KEY: "test-key" }, sent = [];
  const r = await (await ml.signup(env, post("/house-prices/ml/signup", await ml.seal(env, item("B14 "), ML_NOW)), base, async (to, mail) => { sent.push(mail); return true; }, ML_NOW)).json();
  assert.deepEqual(r, { ok: true, state: "sent" });
  const url = new URL(/(https:\/\/x\.test\/house-prices\/ml\/confirm\?[^"\s]+)/.exec(sent[0].text)[1]);
  assert.equal((await ml.confirm(env, new Request(url, { method: "POST" }), url, ML_NOW)).state, "done");
  const rec = JSON.parse(env.PD.m.get("ml:" + (await ml.hashOf("a@example.com"))).v);
  assert.equal(rec.d, "B14"); assert.equal(rec.t, "birmingham");
});

test("forms-v1: a part postcode is read by its first half, so nobody is signed up for another town's email", async () => {
  // The gap is read before it is taken out: joined up, "CV2 2" reads as CV22 (in the Rugby email) and "ST1 5" as ST15 (in the Stafford email).
  const item = (pc, t) => ({ e: "pat@example.com", pc, t, src: "signup", w: "signup-v1" });
  const cases = [["CV2 2", "CV2"], ["CV1 2", "CV1"], ["ST1 5", "ST1"], ["DY1 3", "DY1"], ["B1 1", "B1"], ["WV1 4", "WV1"], ["ST4 5", "ST4"], ["B14 7A", "B14"], ["cv2 2", "CV2"], [" CV2  2 ", "CV2"], ["CV2\u00a02", "CV2"], ["CV2-2", "CV2"],
    ["CV22", "CV22"], ["CV22 5", "CV22"], ["B11", "B11"], ["B1", "B1"], ["B1 1AA", "B1"], ["B11AA", "B1"], ["B11 1AA", "B11"], ["B111AA", "B11"], ["ST4 7LP", "ST4"], ["st47lp", "ST4"], ["SW1A 1AA", "SW1A"], ["B 14 7AA", "B14"],
    ["", ""], ["hello", ""], ["N/A", ""], ["STOKE", ""], ["B 14", ""], ["CV2 22", ""], ["CV2 2 2", ""], ["B14 7AAA", ""], ["12345", ""]];
  for (const [typed, want] of cases) {
    assert.equal(ml.districtIn(typed), want, JSON.stringify(typed));
    assert.equal(ml.clean(item(typed, "coventry")).d, want, "clean: " + JSON.stringify(typed));
  }
  for (const x of [null, undefined, 0, 22, {}, []]) assert.equal(ml.districtIn(x), "", "not text: " + String(x));
  assert.equal(ml.clean({ ...item("CV2 2", "coventry"), d: "WS15" }).d, "CV2", "what was typed comes before a district passed by the main site");
  assert.equal(ml.clean({ ...item("hello", "coventry"), d: "WS15" }).d, "WS15", "a district passed by the main site, when nothing usable was typed");
  // Every district we have a report for comes back as itself, on its own and with a part or whole second half.
  for (const { d } of index.districts) for (const tail of ["", " ", " 2", " 2A", " 2AB", "2AB"]) assert.equal(ml.districtIn(d + tail), d, d + tail);
  // A part postcode never turns into another district, though joined up many of them are the name of one of ours.
  const ours = new Set(index.districts.map((x) => x.d));
  let would = 0;
  for (const { d } of index.districts) for (let n = 0; n <= 9; n++) { if (ours.has(d + n)) would++; assert.equal(ml.districtIn(d + " " + n), d); }
  assert.ok(would >= 20, "the mix-up was real: " + would + " part postcodes of ours read as another of our districts when joined up");
  // End to end: sign up on the Coventry report with "CV2 2", confirm, and the email built is Coventry's with the CV2 part
  // (it was Rugby's, for CV22). Stand-in store and stand-in sender: nothing is sent anywhere.
  for (const [typed, town, d, name] of [["CV2 2", "coventry", "CV2", "Coventry"], ["ST1 5", "stoke-on-trent", "ST1", "Stoke-on-Trent"], ["DY1 3", "dudley", "DY1", "Dudley"], ["B14 ", "birmingham", "B14", "Birmingham"]]) {
    const env = { PD: fakeKV(), PROPERTYDATA_KEY: "test-key" }, sent = [];
    const send = async (to, mail) => { sent.push({ to, mail }); return true; };
    const r = await (await ml.signup(env, post("/house-prices/ml/signup", await ml.seal(env, item(typed, town), ML_NOW)), base, send, ML_NOW)).json();
    assert.deepEqual(r, { ok: true, state: "sent" });
    const url = new URL(/(https:\/\/x\.test\/house-prices\/ml\/confirm\?[^"\s]+)/.exec(sent[0].mail.text)[1]);
    assert.equal((await ml.confirm(env, new Request(url, { method: "POST" }), url, ML_NOW)).state, "done");
    const rec = JSON.parse(env.PD.m.get("ml:" + (await ml.hashOf("pat@example.com"))).v);
    assert.equal(rec.d, d, typed); assert.equal(rec.t, town, typed);
    const deps = { index, office: "office@x.test", send, town: async (sl) => T(sl), district: async (D) => Dj(D), news: async () => [] };
    assert.equal((await ml.run(env, base, deps, ML_NOW)).step, "preview");
    const mail = sent[sent.length - 1].mail;
    assert.equal(mail.subject, "[Preview] " + name + " house prices: December 2026", typed + ": the email is for the town of the page they were on");
    assert.ok(new RegExp("\\b" + d + "\\b").test(mail.text), typed + ": and it has the " + d + " part");
  }
});

// The box's own script, run against a small stand-in for the page. `widget` stands in for the security check
// (Cloudflare Turnstile): like the real one it hands over a new answer after render and after every reset.
function signupBoxPage({ net, script = (js) => js } = {}) {
  const html = mlp.signupBox("B14", "birmingham", "B14");
  const js = script(/<script>([\s\S]*?)<\/script>/.exec(html)[1]);
  const el = (o = {}) => ({ attrs: {}, on: {}, dataset: {},
    classList: { s: new Set(), add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); }, contains(c) { return this.s.has(c); } },
    setAttribute(k, v) { this.attrs[k] = String(v); }, removeAttribute(k) { delete this.attrs[k]; },
    addEventListener(t, fn) { (this.on[t] = this.on[t] || []).push(fn); }, focus() { this.focused = true; }, ...o });
  const email = el({ value: "" }), button = el({ disabled: false }), tsBox = el();
  const status = el({ className: "ml-s", html: /<p class="ml-s" role="status">([\s\S]*?)<\/p>/.exec(html)[1] });
  Object.defineProperty(status, "innerHTML", { get() { return this.html; }, set(v) { this.html = String(v); } });
  Object.defineProperty(status, "textContent", { get() { return this.html.replace(/<[^>]+>/g, ""); }, set(v) { this.html = String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"); } });
  const form = el({ email, hidden: false, querySelector: (q) => (q === "button" ? button : null) });
  form.dataset.t = "birmingham";
  const box = el({ querySelector: (q) => ({ form, ".ml-s": status, ".ml-ts": tsBox }[q] || null) });
  const page = { email, button, status, form, posts: [], timers: [], answers: [], window: {}, first: status.html };
  const document = { querySelector: (q) => (q === "[data-ml-box]" ? box : null), createElement: () => ({ remove() { page.scriptGone = true; } }), head: { appendChild: (x) => { page.scriptAsked = x.src; page.scriptEl = x; page.scriptAsks = (page.scriptAsks || 0) + 1; } } };
  const fetch = (url, o) => { page.posts.push({ url, method: o.method, email: o.body.email, t: o.body.t, tok: o.body.tok }); return net(); };
  function FormData(f) { this.email = f.email.value; this.append = (k, v) => { this[k === "cf-turnstile-response" ? "tok" : k] = v; }; }
  const setInterval = (fn) => { page.timers.push(fn); return page.timers.length; }, clearInterval = (id) => { page.timers[id - 1] = null; };
  new Function("window", "document", "fetch", "FormData", "setInterval", "clearInterval", "with(window){" + js + "}")(page.window, document, fetch, FormData, setInterval, clearInterval);
  page.widget = { n: 0, log: [],
    render(node, o) { this.o = o; this.log.push("render"); page.answers.push(() => o.callback("tok" + ++this.n)); return 7; },
    reset() { this.log.push("reset"); page.answers.push(() => this.o.callback("tok" + ++this.n)); },
    execute() { this.log.push("execute"); } };
  page.press = () => form.on.submit[0]({ preventDefault() {} });
  page.type = (v) => { email.value = v; (email.on.input || []).forEach((fn) => fn()); };
  page.tick = () => page.timers.forEach((fn) => fn && fn());                    // 100 ms of the wait for the check's script
  page.settle = async (max = 40) => {                                           // let promises finish and the widget answer, `max` answers at most
    for (let i = 0; ; i++) { await new Promise((r) => setTimeout(r, 0)); if (!page.answers.length || i >= max) return; page.answers.shift()(); }
  };
  return page;
}
const okNet = () => Promise.resolve({ json: () => Promise.resolve({ ok: true, state: "sent" }) });
const deadNet = () => Promise.reject(new Error("offline"));

test("forms-2: an empty or mistyped email says so, marks the box and clears when the visitor types", async () => {
  const p = signupBoxPage({ net: okNet });
  p.press();
  assert.equal(p.posts.length, 0, "nothing is sent");
  assert.ok(p.status.innerHTML.startsWith("<strong>Please enter your email address.</strong> "), "the words");
  assert.ok(p.status.innerHTML.endsWith(p.first) && p.first.includes('<a href="/privacy">Privacy notice</a>'), "the privacy line stays under them");
  assert.equal(p.email.attrs["aria-invalid"], "true"); assert.ok(p.email.classList.contains("ml-bad") && p.email.focused);
  p.type("bob@example");
  assert.equal(p.status.innerHTML, p.first, "typing clears the message"); assert.equal(p.email.attrs["aria-invalid"], undefined); assert.ok(!p.email.classList.contains("ml-bad"));
  p.press();
  assert.ok(p.status.innerHTML.startsWith("<strong>Please check the email address, for example name@example.com.</strong> "));
  assert.equal(p.email.attrs["aria-invalid"], "true"); assert.equal(p.posts.length, 0);
  assert.equal(p.scriptAsked, undefined, "the security check is not loaded for a bad address");
  // the status line is read out, and the ring shows even while the box has the focus ring of the site
  const html = mlp.signupBox("Stafford", "stafford", "");
  assert.ok(html.includes('<p class="ml-s" role="status">'));
  assert.ok(html.includes(".ml-f input.ml-bad,.ml-f input.ml-bad:focus{box-shadow:0 0 0 3px #F2B8B5!important}"));
  // then a good address goes through as before
  p.type("bob@example.com"); p.window.turnstile = p.widget; p.press(); await p.settle();
  assert.equal(p.posts.length, 1); assert.deepEqual(p.posts[0], { url: "/register/monthly", method: "POST", email: "bob@example.com", t: "birmingham", tok: "tok1" });
  assert.equal(p.status.textContent, "Nearly done: we have sent you an email. Press the button in it to confirm."); assert.equal(p.form.hidden, true);
});

test("others-19: the box says it is checking, and the button waits, while the security check loads", async () => {
  const p = signupBoxPage({ net: okNet });
  p.type("sam@example.com"); p.press();
  assert.equal(p.status.textContent, "Checking, one moment..."); assert.equal(p.button.disabled, true, "no second press while the check loads");
  assert.equal(p.scriptAsked, "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit");
  p.tick(); assert.equal(p.button.disabled, true, "still loading");
  p.window.turnstile = p.widget; p.tick();
  assert.deepEqual(p.widget.log, ["render"]); assert.equal(p.button.disabled, false, "never a dead end: the button works again once the check is on the page");
  assert.equal(p.status.textContent, "Checking, one moment...", "and the line still says what is happening");
  await p.settle();
  assert.equal(p.posts.length, 1); assert.equal(p.status.textContent, "Nearly done: we have sent you an email. Press the button in it to confirm.");
  // the check never loads (the wait is 8 seconds): the old message, and the button works again
  const q = signupBoxPage({ net: okNet });
  q.type("sam@example.com"); q.press();
  for (let i = 0; i < 81; i++) q.tick();
  assert.equal(q.status.textContent, "The security check did not load. Please try again, or call 0121 815 0208."); assert.equal(q.button.disabled, false); assert.equal(q.posts.length, 0);
  // the check's script is refused outright (a blocker, no signal): say so at the next tick, not after 8 seconds, and a new press asks for it again
  const x = signupBoxPage({ net: okNet });
  x.type("sam@example.com"); x.press(); x.tick();
  assert.equal(x.status.textContent, "Checking, one moment...");
  x.scriptEl.onerror(); x.tick();
  assert.equal(x.status.textContent, "The security check did not load. Please try again, or call 0121 815 0208."); assert.equal(x.button.disabled, false); assert.equal(x.scriptGone, true);
  x.press(); assert.equal(x.scriptAsks, 2, "the next press tries to load the check again"); assert.equal(x.status.textContent, "Checking, one moment...");
  x.window.turnstile = x.widget; x.tick(); await x.settle();
  assert.equal(x.posts.length, 1, "and it sends once the check is there");
  // the check fails: say so, and a later answer from the widget does not send by itself
  const r = signupBoxPage({ net: okNet });
  r.type("sam@example.com"); r.window.turnstile = r.widget; r.press(); r.answers.length = 0; r.widget.o["error-callback"]();
  assert.equal(r.status.textContent, "The security check did not work. Please try again, or call 0121 815 0208.");
  r.widget.o.callback("late"); await r.settle();
  assert.equal(r.posts.length, 0, "nothing is sent until the visitor presses again");
  r.press(); await r.settle();
  assert.equal(r.posts.length, 1); assert.equal(r.posts[0].tok, "late");
});

test("forms-13: one press sends once, even when the send fails and the security check answers again by itself", async () => {
  // Before the fix: every answer from the check sent the form. On a dead network each failed send reset the check,
  // the reset brought a new answer, and that answer sent the form again: a loop from one press. The old callback
  // is put back here to show it (the stand-in widget answers after every reset, as the real one is described to).
  const old = signupBoxPage({ net: deadNet, script: (js) => { assert.ok(js.includes("callback:function(t){tok=t;if(want)go();}")); return js.replace("callback:function(t){tok=t;if(want)go();}", "callback:function(t){tok=t;go();}"); } });
  old.type("sam@example.com"); old.window.turnstile = old.widget; old.press(); await old.settle(25);
  assert.ok(old.posts.length >= 25, "the old callback: " + old.posts.length + " sends from one press, and still going");
  // After the fix: one send for one press.
  const p = signupBoxPage({ net: deadNet });
  p.type("sam@example.com"); p.window.turnstile = p.widget; p.press(); await p.settle(25);
  assert.equal(p.posts.length, 1, "one press, one send");
  assert.deepEqual(p.widget.log, ["render", "reset"], "the check is reset once, ready for the next press");
  assert.equal(p.status.textContent, "That did not go through. Please try again, or call 0121 815 0208."); assert.equal(p.button.disabled, false);
  // the check also brings a fresh answer every few minutes by itself: that must not send either
  p.widget.o.callback("refresh1"); p.widget.o.callback("refresh2"); await p.settle();
  assert.equal(p.posts.length, 1);
  // the next press sends once more, with the newest answer
  p.press(); await p.settle(25);
  assert.equal(p.posts.length, 2); assert.equal(p.posts[1].tok, "refresh2");
  // and after a send that worked, a later answer from the check does not send the form a second time
  const ok = signupBoxPage({ net: okNet });
  ok.type("sam@example.com"); ok.window.turnstile = ok.widget; ok.press(); await ok.settle();
  ok.widget.o.callback("refresh"); await ok.settle();
  assert.equal(ok.posts.length, 1);
});

// ---------- the Worker: unsubscribe links and the borrowed page frame ----------
const LEAN = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Property glossary</title><link rel="stylesheet" href="/_po2/po2-css.1ff0a1ae118a.css?pig=1" id="po2-css"></head>
<body><a class="po2-skip" href="#po2-main">Skip to content</a><header id="hdr">HEADER</header><main tabindex="-1" id="po2-main"><div class="wrap"><h1>Property glossary</h1></div></main><footer id="ae-foot">FOOTER</footer></body></html>`;
const HEAVY = LEAN.replace('<link rel="stylesheet" href="/_po2/po2-css.1ff0a1ae118a.css?pig=1" id="po2-css">', "<style id=\"po2-css\">" + "/* all the shared styles pasted in */".repeat(50) + "</style>");
let fresh = 0;
const newWorker = async () => (await import("../src/index.js?r4=" + ++fresh)).default;     // its own memory, like a new running copy
const workerEnv = (frames, o = {}) => { const calls = [];
  return { calls, SITE_ORIGIN: "https://assuredestates.co.uk", PD: fakeKV(), PROPERTYDATA_KEY: "test-key",
    SITE: { fetch: async (req) => { const u = new URL(req.url); calls.push(u.pathname); if (u.pathname !== "/glossary") return new Response("MAIN SITE " + u.pathname);
      const f = frames.length > 1 ? frames.shift() : frames[0]; if (f instanceof Error) throw f; return typeof f === "number" ? new Response("no", { status: f }) : new Response(f); } }, ...o }; };

test("gaps-5: opening an unsubscribe link only shows a button; the press (a POST) unsubscribes", async () => {
  const worker = await newWorker(), env = workerEnv([LEAN]);
  const site = "https://assuredestates.co.uk";
  // the monthly email
  const h = await ml.hashOf("sam@example.com");
  await env.PD.put("ml:" + h, JSON.stringify({ e: "sam@example.com", first: "Sam", d: "ST4", t: "stoke-on-trent", since: "2026-12-01T00:00:00.000Z", asked: [] }));
  const stop = await ml.link(env, site, "stop", h);
  for (const method of ["GET", "HEAD"]) {
    const r = await worker.fetch(new Request(stop, { method }), env);
    assert.equal(r.status, 200, method); assert.equal(r.headers.get("x-robots-tag"), "noindex"); assert.equal(r.headers.get("cache-control"), "no-store");
    const t = await r.text();
    assert.ok(t.includes("<h1>Stop the monthly house price email?</h1>") && t.includes('<form method="post" class="ml-one"><button class="btn" type="submit">Unsubscribe</button></form>'), method + ": a page with one button");
    assert.ok(env.PD.m.has("ml:" + h) && !env.PD.m.has("mx:" + h), method + ": opening the link changes nothing (a link scanner cannot unsubscribe anyone)");
  }
  let r = await worker.fetch(new Request(stop, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "List-Unsubscribe=One-Click" }), env);
  assert.equal(r.status, 200); assert.ok((await r.text()).includes("<h1>You will not get the monthly email again</h1>"));
  assert.ok(!env.PD.m.has("ml:" + h) && env.PD.m.has("mx:" + h), "the press takes them off the list and remembers it");
  const forged = new URL(stop); forged.searchParams.set("h", "0".repeat(40));
  await env.PD.put("ml:" + "0".repeat(40), "{}");
  for (const method of ["GET", "POST"]) {
    r = await worker.fetch(new Request(forged, { method }), env);
    assert.equal(r.status, 400, method + ": a forged link");
    assert.ok((await r.text()).includes('Write to <a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a> and we will sort it out by hand.'));
    assert.ok(env.PD.m.has("ml:" + "0".repeat(40)) && !env.PD.m.has("mx:" + "0".repeat(40)), method + ": changes nothing");
  }
  // the one-week follow-up email
  const fh = await fu.hashOf("sam@example.com"), key = "fu:20261230:0123456789abcdef";
  await env.PD.put(key, "{}"); await env.PD.put("fp:" + fh, key);
  const fstop = await fu.stopUrl(env, site, fh);
  r = await worker.fetch(new Request(fstop), env);
  const t = await r.text();
  assert.equal(r.status, 200); assert.ok(t.includes("<h1>Stop the follow-up email?</h1>") && /<form method="post"[^>]*><button class="btn" type="submit" style="min-height:44px">Unsubscribe<\/button><\/form>/.test(t));
  assert.ok(env.PD.m.has(key) && env.PD.m.has("fp:" + fh) && !env.PD.m.has("fx:" + fh), "opening the link changes nothing");
  assert.equal(await fu.stopCheck(env, new URL(fstop)), true); assert.equal(await fu.stopState(env, new URL(fstop)), "ask"); assert.equal(await ml.stopState(env, new URL(fstop)), false, "each list has its own links");
  r = await worker.fetch(new Request(fstop, { method: "POST" }), env);
  assert.equal(r.status, 200); assert.ok((await r.text()).includes("<h1>You will not get the follow-up email</h1>"));
  assert.ok(!env.PD.m.has(key) && !env.PD.m.has("fp:" + fh) && env.PD.m.has("fx:" + fh), "the press stops it");
  const fbad = new URL(fstop); fbad.searchParams.set("s", "y".repeat(43));
  for (const method of ["GET", "POST"]) assert.equal((await worker.fetch(new Request(fbad, { method }), env)).status, 400, method + ": a forged follow-up link");
  // the pages themselves
  assert.equal(R.stopPage("ask").status, 200); assert.equal(R.stopPage(true).status, 200); assert.equal(R.stopPage(false).status, 400);
  assert.ok(R.stopPage(false).main.includes('write to <a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>, and we will stop it by hand'));
  assert.equal(mlp.stopPage("ask").status, 200); assert.equal(mlp.stopPage(true).title, "Unsubscribed | Assured Estates"); assert.equal(mlp.stopPage(false).status, 400);
  for (const p of [R.stopPage("ask"), R.stopPage(true), R.stopPage(false), mlp.stopPage("ask"), mlp.stopPage(true), mlp.stopPage(false)]) assert.ok(p.noindex && (p.main.match(/<h1[\s>]/g) || []).length === 1);
});

test("gaps-5: the unsubscribe pages carry the site name in the tab title, and a second look does not ask again", async () => {
  // tab titles
  assert.deepEqual([mlp.stopPage("ask"), mlp.stopPage(true), mlp.stopPage(false)].map((p) => p.title), ["Unsubscribe | Assured Estates", "Unsubscribed | Assured Estates", "Unsubscribe link not recognised | Assured Estates"]);
  assert.deepEqual([R.stopPage("ask"), R.stopPage(true), R.stopPage(false)].map((p) => p.title), ["Unsubscribe | Assured Estates", "Unsubscribed | Assured Estates", "Unsubscribe link not recognised | Assured Estates"]);
  assert.deepEqual(["ask", "done", "expired", "bad"].map((st) => mlp.confirmPage({ state: st }).title), ["Confirm your monthly email | Assured Estates", "Confirmed | Assured Estates", "Link expired | Assured Estates", "Link not recognised | Assured Estates"]);
  for (const p of [mlp.stopPage("ask"), mlp.stopPage(true), mlp.stopPage(false), R.stopPage("ask"), R.stopPage(true), R.stopPage(false), mlp.confirmPage({ state: "ask" }), mlp.areaPage({ state: "bad" }, []), mlp.areaPage({ state: "gone" }, [])]) {
    assert.ok(p.title.endsWith(" | Assured Estates") && p.title.split("Assured Estates").length === 2 && p.title.length <= 60, p.title);
    assert.ok(merge(LEAN, p).includes("<title>" + p.title + "</title>"), "the tab shows it: " + p.title);
  }
  // the buttons are 44 pixels tall at least (they were 41)
  assert.ok(mlp.stopPage("ask").main.includes(".ml-one .btn{min-height:44px}") && mlp.confirmPage({ state: "ask" }).main.includes(".ml-one .btn{min-height:44px}"));
  assert.ok(R.stopPage("ask").main.includes('<button class="btn" type="submit" style="min-height:44px">Unsubscribe</button>'));
  // the monthly email: after the press, opening the link again says "unsubscribed" and changes nothing
  const worker = await newWorker(), env = workerEnv([LEAN]), site = "https://assuredestates.co.uk";
  const h = await ml.hashOf("sam@example.com");
  const rec = JSON.stringify({ e: "sam@example.com", first: "Sam", d: "ST4", t: "stoke-on-trent", since: "2026-12-01T00:00:00.000Z", asked: [] });
  await env.PD.put("ml:" + h, rec);
  const stop = await ml.link(env, site, "stop", h), keys = () => [...env.PD.m.keys()].sort().join(" ");
  const h1 = async (method, u = stop) => { const r = await worker.fetch(new Request(u, { method }), env); return r.status + " " + (/<h1>([^<]*)<\/h1>/.exec(await r.text()) || [])[1]; };
  assert.equal(await h1("GET"), "200 Stop the monthly house price email?");
  assert.equal(await h1("POST"), "200 You will not get the monthly email again");
  const after = keys();
  assert.equal(after, "mx:" + h);
  for (const method of ["GET", "HEAD", "GET"]) { assert.equal(await h1(method), "200 You will not get the monthly email again", method + " after the press"); assert.equal(keys(), after, "nothing changes"); }
  assert.equal(await h1("POST"), "200 You will not get the monthly email again", "a second press is harmless"); assert.equal(keys(), after);
  // they ask again from the sign-up box: while the confirm email waits, and once they are back on the list, the link asks again
  await env.PD.put("mp:" + h, "{}");
  assert.equal(await ml.stopState(env, new URL(stop)), "ask", "a sign-up waiting for its Confirm press can still be stopped");
  await env.PD.delete("mp:" + h); await env.PD.delete("mx:" + h); await env.PD.put("ml:" + h, rec);
  assert.equal(await h1("GET"), "200 Stop the monthly house price email?", "back on the list: the button again");
  // an address that never pressed the button is asked, whether it is on the list or not
  const other = await ml.link(env, site, "stop", "1".repeat(40));
  assert.equal(await ml.stopState(env, new URL(other)), "ask");
  // a forged link never reads as "unsubscribed", even for an address that is
  await env.PD.put("mx:" + "0".repeat(40), "1");
  const forged = new URL(stop); forged.searchParams.set("h", "0".repeat(40));
  assert.equal(await ml.stopState(env, forged), false); assert.equal(await h1("GET", forged), "400 That link did not work");
  assert.equal(await ml.stopState({}, new URL(stop)), false, "no store: no answer");
  // a store that cannot be read just now: a genuine link still gets the button, a forged one is still refused
  const down = { ...env, PD: { get: async () => { throw new Error("store down"); } } };
  assert.equal(await ml.stopState(down, new URL(stop)), "ask"); assert.equal(await ml.stopState(down, forged), false);
  // the one-week follow-up: the same
  const fh = await fu.hashOf("sam@example.com"), key = "fu:20261230:0123456789abcdef";
  await env.PD.put(key, "{}"); await env.PD.put("fp:" + fh, key);
  const fstop = await fu.stopUrl(env, site, fh);
  assert.equal(await h1("GET", fstop), "200 Stop the follow-up email?");
  assert.equal(await h1("POST", fstop), "200 You will not get the follow-up email");
  const fafter = keys();
  for (const method of ["GET", "HEAD"]) { assert.equal(await h1(method, fstop), "200 You will not get the follow-up email", method + " after the press"); assert.equal(keys(), fafter, "nothing changes"); }
  const fbad = new URL(fstop); fbad.searchParams.set("s", "y".repeat(43));
  assert.equal(await fu.stopState(env, fbad), false); assert.equal(await h1("GET", fbad), "400 That link did not work");
  assert.equal(await fu.stopState({}, new URL(fstop)), false, "no store: no answer");
  assert.equal(await fu.stopState(down, new URL(fstop)), "ask"); assert.equal(await fu.stopState(down, fbad), false);
});

test("speed-5: a heavy page frame is asked for once more, and the lean one is kept if it comes", async () => {
  const page = "https://assuredestates.co.uk/house-prices/ml/stop";            // any page of ours; this one needs no figures
  const lean = (t) => t.includes('rel="stylesheet" href="/_po2/'), glossary = (env) => env.calls.filter((p) => p === "/glossary").length;
  const puts = [];
  globalThis.caches = { default: { store: new Map(), async match(req) { const v = this.store.get(req.url); return v == null ? undefined : new Response(v); },
    async put(req, res) { puts.push({ url: req.url, cc: res.headers.get("cache-control") }); /* a new running copy starts with nothing kept in these tests */ } } };
  try {
    // heavy first, lean second: the lean one is used and kept for ten minutes
    let w = await newWorker(), env = workerEnv([HEAVY, LEAN]);
    let t = await (await w.fetch(new Request(page), env)).text();
    assert.ok(lean(t) && t.includes("HEADER") && t.includes("That link did not work"), "the page is built on the lean frame");
    assert.equal(glossary(env), 2, "one more request, no more");
    assert.match(puts.at(-1).url, /\/house-prices\/__frame\?a=0&v=2&b=\d+$/); assert.equal(puts.at(-1).cc, "public, max-age=600");
    t = await (await w.fetch(new Request(page), env)).text();
    assert.ok(lean(t)); assert.equal(glossary(env), 2, "the next page view uses the copy in memory");
    // lean straight away: one request, as before
    w = await newWorker(); env = workerEnv([LEAN]);
    assert.ok(lean(await (await w.fetch(new Request(page), env)).text())); assert.equal(glossary(env), 1); assert.equal(puts.at(-1).cc, "public, max-age=600");
    // heavy both times: the page is still served, two requests and no more, and the heavy copy is kept for a minute only
    w = await newWorker(); env = workerEnv([HEAVY]);
    t = await (await w.fetch(new Request(page), env)).text();
    assert.ok(!lean(t) && t.includes("HEADER") && t.includes("That link did not work")); assert.equal(glossary(env), 2); assert.equal(puts.at(-1).cc, "public, max-age=60");
    await w.fetch(new Request(page), env); assert.equal(glossary(env), 2, "no request storm: the heavy copy serves from memory until it is due again");
    // heavy, then the second request fails or is not a page: the first copy is used
    for (const second of [new Error("down"), 503, "<html>not a page frame</html>"]) {
      w = await newWorker(); env = workerEnv([HEAVY, second]);
      t = await (await w.fetch(new Request(page), env)).text();
      assert.ok(!lean(t) && t.includes("HEADER"), "kept the first copy"); assert.equal(glossary(env), 2);
    }
    // the first answer is not a page at all: no second request, and the plain stand-in frame is used, as before
    w = await newWorker(); env = workerEnv([503]);
    t = await (await w.fetch(new Request(page), env)).text();
    assert.equal(glossary(env), 1); assert.ok(t.includes("Assured Estates is a trading name of Assured Estates Group Limited.") && t.includes("That link did not work"));
    // a copy kept at the edge is used without asking the main site
    w = await newWorker(); env = workerEnv([HEAVY]);
    globalThis.caches.default.match = async () => new Response(LEAN);
    assert.ok(lean(await (await w.fetch(new Request(page), env)).text())); assert.equal(glossary(env), 0);
  } finally { delete globalThis.caches; }
});

// ---------- second batch: skip link, street contents link, postcode boxes, wording ----------
const SKIP_FRAME = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Property glossary</title></head>
<body><a class="po2-skip" href="#po2-main">Skip to content</a><header id="hdr">HEADER</header><main tabindex="-1" id="po2-main"><div class="wrap"><h1>Property glossary</h1></div></main><footer id="ae-foot">FOOTER</footer></body></html>`;
const streetIndex = read("street/index.json");
const streetOf = (D, u) => streetPage(read(`street/${D}.json`), u, index);

test("links-3: the header's 'Skip to content' link has a main part to land on", () => {
  const pages = [hubPage(index), townPage(T("telford"), index), districtPage(Dj("B18"), index), streetOf("B73", "chester-road"), placePage(read("place/biddulph.json"), index), feesPage(T("stafford"), index)];
  for (const p of pages) {
    const out = merge(SKIP_FRAME, p);
    assert.ok(/<main tabindex="-1" id="po2-main"><(div class="wrap rp|style id="px-css")/.test(out), p.path + ": main carries the id the skip link names and can take focus");
    assert.equal(out.split('id="po2-main"').length - 1, 1, p.path + ": the id is on the page once");
    assert.equal(out.split("<main").length - 1, 1, p.path + ": one main");
  }
  // the id follows the link, whatever the main site calls it; with no skip link the main part is left bare
  assert.ok(merge(SKIP_FRAME.replace('href="#po2-main"', 'href="#content"'), pages[2]).includes('<main tabindex="-1" id="content">'));
  const bare = merge(SKIP_FRAME.replace(/<a class="po2-skip"[^>]*>[^<]*<\/a>/, ""), pages[2]);
  assert.ok(bare.includes("<main><") && !bare.includes("po2-main") && !bare.includes("<main "));
  assert.ok(merge(SKIP_FRAME.replace('href="#po2-main"', 'href="/somewhere"'), pages[2]).includes("<main><"), "a skip link that is not an in-page link changes nothing");
});

test("a11y-6: 'Other streets in <postcode>' on a street page has an id of its own, open, that nothing else on the page uses", () => {
  let n = 0;
  for (const [D, u] of [["B73", "chester-road"], ["CV5", "browns-lane"], ["B1", streetIndex.B1[0]], ["ST4", streetIndex.ST4[0]], ["TF4", streetIndex.TF4[0]], ["WR2", "mcintyre-road"], ["SY12", "mccreadie-drive"], ["DY14", streetIndex.DY14[0]]]) {
    const p = streetOf(D, u), m = p.main;
    if (!m.includes(`Other streets in ${D}</h2>`)) continue;
    n++;
    assert.ok(m.includes(`<h2 id="other-streets">Other streets in ${D}</h2>`), p.path + ": the heading");
    assert.ok(m.includes(`<a href="#other-streets">Other streets in ${D}</a>`), p.path + ": the 'On this page' link");
    assert.ok(!m.includes('id="nearby"') && !m.includes('href="#nearby"'), p.path + ": the id the data Worker's own section uses is left free");
    assert.ok(!/<summary><h2 id="other-streets">/.test(m), p.path + ": not folded away");
    const ids = [...m.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], p.path + ": no id twice");
    for (const [, id] of m.matchAll(/<div class="box toc">[\s\S]*?<\/div>/g)[Symbol.iterator]().next().value[0].matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), p.path + ": #" + id + " exists");
  }
  assert.ok(n >= 6, "street pages with the section were tested: " + n);
});

// The page script, run against a stand-in page (no browser): the hub's finder and the postcode box.
const pageScript = (html) => /<script>(\(function\(\)\{var d=document;[\s\S]*?\}\)\(\);)<\/script>/.exec(html)[1];
function finder() {
  const html = hubPage(index).main, hs = [];
  const rows = [...html.matchAll(/data-k="([^"]*)"/g)].map((x) => ({ k: x[1], hidden: false, getAttribute() { return this.k; } }));
  const none = { hidden: true }, input = { value: "", getAttribute: () => "rp-pcs", addEventListener: (ev, fn) => { if (ev === "input") hs.push(fn); } };
  const t = { classList: { add() {} }, querySelectorAll: (s) => (s === "[data-k]" ? rows : []) };
  const doc = { querySelectorAll: (s) => (s === "[data-rp-find]" ? [input] : []), querySelector: () => null, getElementById: (id) => (id === "rp-pcs" ? t : id === "rp-pcs-none" ? none : null), addEventListener() {}, createElement: () => ({}) };
  new Function("document", "location", "fetch", "sessionStorage", "addEventListener", "window", pageScript(html))(doc, { pathname: "/market-reports", hash: "" }, () => Promise.reject(new Error("no network in tests")), {}, () => {}, {});
  return { rows, type(v) { input.value = v; hs.forEach((f) => f()); return { shown: rows.filter((r) => !r.hidden).map((r) => r.k.split(" ")[0].toUpperCase()), none: !none.hidden }; } };
}

test("forms-21: the hub's finder takes a whole or part postcode and shows that postcode's report", () => {
  const f = finder();
  assert.equal(f.rows.length, index.districts.length);
  for (const [typed, want] of [["ST4 4DT", "ST4"], ["st44dt", "ST4"], ["  St4  4dt ", "ST4"], ["B1 1AA", "B1"], ["B11AA", "B1"], ["B1 1", "B1"], ["ST4 4", "ST4"], ["B18 6B", "B18"], ["WS15 2", "WS15"], ["b73 5ha", "B73"]]) {
    const r = f.type(typed);
    assert.deepEqual(r.shown, [want], `"${typed}" shows the ${want} report only`);
    assert.equal(r.none, false, `"${typed}": no 'No report matches' line`);
  }
  // what worked before still works the same way
  const all = f.type("");
  assert.equal(all.shown.length, index.districts.length);
  const st4 = f.type("ST4").shown, has = (q) => f.rows.filter((r) => r.k.includes(q)).map((r) => r.k.split(" ")[0].toUpperCase());
  assert.deepEqual(st4, has("st4")); assert.ok(st4.includes("ST4"));
  assert.deepEqual(f.type("stoke").shown, has("stoke")); assert.ok(f.type("stoke").shown.length >= 5);
  assert.deepEqual(f.type("Kings Heath").shown, ["B14"]);
  assert.deepEqual(f.type("b1").shown, has("b1"), "a district on its own still matches as text, so B1 also lists B10 to B19");
  // a postcode with no report: nothing shown, and the line that offers the price guide
  for (const typed of ["SW1A 1AA", "M1 1AE", "zzzz"]) { const r = f.type(typed); assert.deepEqual(r.shown, []); assert.equal(r.none, true); }
});

function goBox(html, { path = "/house-prices/b18", net = () => Promise.reject(new Error("offline")), storage = true, streets = true } = {}) {
  const list = /data-rp-go="([^"]*)"/.exec(html)[1];
  const m = { hidden: true, textContent: "", link: "", appendChild(x) { this.link = x.textContent + " -> " + x.href; } };
  const input = { value: "", focused: 0, focus() { this.focused++; } };
  const on = {}, win = {}, st = { scrolled: 0, scrollIntoView() { this.scrolled++; }, closest: () => null };
  const form = { querySelector: (s) => (s === "input" ? input : s === ".rp-go-m" ? m : null), getAttribute: () => list, addEventListener: (ev, fn) => { on[ev] = fn; } };
  const loc = { pathname: path, hash: "", href: path }, store = {}, calls = [];
  const doc = { querySelectorAll: (s) => (s === "[data-rp-go]" ? [form] : []), querySelector: () => null, getElementById: (id) => (id === "streets" && streets ? st : null), addEventListener() {}, createElement: () => ({}) };
  const ss = { setItem(k, v) { if (!storage) throw new Error("storage is blocked"); store[k] = v; } };
  new Function("document", "location", "fetch", "sessionStorage", "addEventListener", "window", pageScript(html))(doc, loc, (u) => { calls.push(u); return net(u); }, ss, (ev, fn) => { win[ev] = fn; }, { AbortController });
  return { m, input, loc, store, calls, st, win, list: list.split(" "),
    async go(v) { loc.href = path; loc.hash = ""; input.value = v; on.submit({ preventDefault() {} }); for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r)); return { to: loc.href + (loc.href === path ? loc.hash : ""), msg: m.hidden ? "" : m.textContent }; } };
}

test("others-18: the postcode box takes a part postcode, reads the first half right and clears an old message", async () => {
  const html = districtPage(Dj("B18"), index).main, b = goBox(html);
  assert.deepEqual(b.list, index.districts.map((d) => d.d), "the box knows every report");
  // part postcodes used to be refused ("B18 6") or read wrongly ("ST4 5" as ST45, "B1 1" as B11)
  assert.deepEqual(await b.go("B18 6"), { to: "/house-prices/b18#streets", msg: "" }); assert.equal(b.st.scrolled, 1, "same page: it scrolls to the street list");
  assert.deepEqual(await b.go("b18 6b"), { to: "/house-prices/b18#streets", msg: "" });
  assert.deepEqual(await b.go("WS15 2"), { to: "/house-prices/ws15#streets", msg: "Opening WS15\u2026" });
  assert.deepEqual(await b.go("ST4 5"), { to: "/house-prices/st4#streets", msg: "Opening ST4\u2026" });
  assert.deepEqual(await b.go("B1 1"), { to: "/house-prices/b1#streets", msg: "Opening B1\u2026" });
  assert.deepEqual(await b.go("B11"), { to: "/house-prices/b11#streets", msg: "Opening B11\u2026" }, "with no space it is the district B11, as before");
  assert.deepEqual(await b.go("st4"), { to: "/house-prices/st4#streets", msg: "Opening ST4\u2026" });
  assert.equal(b.calls.length, 0, "a district or a part postcode asks the price guide nothing");
  // not a postcode, and a postcode with no report: the same two messages as before
  for (const v of ["", "hello", "12345", "B18 6BX9"]) { const r = await b.go(v); assert.deepEqual(r, { to: "/house-prices/b18", msg: "Please type a postcode, for example ST4 5EY." }, `"${v}"`); }
  assert.ok(b.input.focused >= 4);
  const far = await b.go("SW1A 1AA");
  assert.equal(far.to, "/house-prices/b18"); assert.equal(far.msg, "We do not have a house price report for SW1A yet. "); assert.equal(b.m.link, "See every area we cover -> /market-reports");
  // the old message goes as soon as the next search starts, and when the visitor comes back with the Back button
  assert.deepEqual(await b.go("B18"), { to: "/house-prices/b18#streets", msg: "" });
  await b.go("hello"); assert.equal(b.m.hidden, false);
  b.win.pageshow({ persisted: false }); assert.equal(b.m.hidden, false, "a first load leaves the message alone");
  b.win.pageshow({ persisted: true }); assert.equal(b.m.hidden, true); assert.equal(b.m.textContent, "");
});

test("journeys-13: a full postcode opens the sold prices for that postcode, and falls back to the postcode report", async () => {
  const html = streetOf("B73", "chester-road").main;
  // the price guide has the postcode: hand it over the same way the town pages do (aePgPostcode), then open the price guide
  let b = goBox(html, { path: "/house-prices/b73/chester-road", net: async () => ({ ok: true }) });
  assert.deepEqual(await b.go("B73 5HA"), { to: "/price-guide", msg: "Opening sold prices for B73 5HA\u2026" });
  assert.deepEqual(b.calls, ["/price-guide/data?postcode=B73%205HA"]); assert.equal(b.store.aePgPostcode, "B73 5HA");
  assert.deepEqual(await b.go("st86ab"), { to: "/price-guide", msg: "Opening sold prices for ST8 6AB\u2026" }); assert.equal(b.store.aePgPostcode, "ST8 6AB");
  // the price guide does not cover it (WR, SY and TF postcodes today), or cannot be reached: the postcode report's street list, as before
  for (const net of [async () => ({ ok: false, status: 404 }), () => Promise.reject(new Error("offline"))]) {
    b = goBox(html, { path: "/house-prices/b73/chester-road", net });
    assert.deepEqual(await b.go("WR1 2EY"), { to: "/house-prices/wr1#streets", msg: "Opening WR1\u2026" });
    assert.deepEqual(b.store, {}, "nothing is handed over");
    assert.deepEqual(await b.go("B73 5HA"), { to: "/house-prices/b73#streets", msg: "Opening B73\u2026" });
  }
  // a browser that will not keep the hand-over still gets the price guide, at that postcode district
  b = goBox(html, { path: "/house-prices/b73/chester-road", net: async () => ({ ok: true }), storage: false });
  assert.deepEqual(await b.go("B73 5HA"), { to: "/price-guide#B73", msg: "Opening sold prices for B73 5HA\u2026" });
  // a full postcode with no report never reaches the price guide check
  b = goBox(html, { net: async () => ({ ok: true }) });
  assert.equal((await b.go("SW1A 1AA")).msg, "We do not have a house price report for SW1A yet. "); assert.equal(b.calls.length, 0);
});

test("journeys-5: every neighbourhood page gives the fee in its first lines", () => {
  assert.equal(index.places.length, 49);
  for (const x of index.places) {
    const p = placePage(read(`place/${x.slug}.json`), index), t = text(p.main);
    assert.ok(t.includes(`We sell homes in ${x.name} on the open market for 1.2%, no sale no fee (\u00a3360 only if you withdraw in the first 12 weeks), with a free written valuation within 72 hours of our visit.`), x.slug + ": the first lines");
    assert.ok(p.main.includes('<li><b>Our fee is 1.2% of the sale price, including VAT.</b> No sale, no fee. <a href="/fees">See our fees</a>.</li>'), x.slug + ": the list");
    assert.ok(!/every fee published/i.test(p.main) && !/\+ ?VAT/i.test(p.main), x.slug);
  }
});

test("journeys-15: the button to the price guide promises the latest sales, not every sale", () => {
  for (const d of allDistricts) {
    const m = districtPage(d, index).main;
    assert.ok(m.includes(` href="/price-guide#${d.d}">See the latest sales in ${d.d}</a>`), d.d);
    assert.ok(!m.includes(`See every sale in ${d.d}`), d.d);
    // the line shown when the street finder has no match opens the same list, so it makes the same promise
    if (m.includes('id="rp-streets-none"')) assert.ok(m.includes(`<p id="rp-streets-none" hidden>No street with three or more sales matches that. <a href="/price-guide#${d.d}">See the latest sales in ${d.d}</a> instead.</p>`), d.d);
    assert.ok(!/every (individual )?sale (in|on|for) (your|any|[A-Z]{1,2}\d)/i.test(text(m)), d.d + ": no other promise of every sale from the price guide");
  }
  assert.ok(allDistricts.filter((d) => districtPage(d, index).main.includes('id="rp-streets-none"')).length >= 150, "most postcode reports have the street finder");
  // the "Where next?" card and the hub's question: the price guide lists the latest sales, 20 to a list
  for (const p of [districtPage(Dj("B73"), index), townPage(T("stafford"), index), streetPage(read("street/B73.json"), read("street/index.json").B73[0], index), hubPage(index)]) {
    assert.ok(!/Search every sale|every individual sale/.test(p.main + JSON.stringify(p.ld || "")), p.path);
    if (p.path !== "/market-reports") assert.ok(p.main.includes('<a href="/price-guide">') && p.main.includes("<small>Sold prices</small><b>See recent sales on your street</b>"), p.path);
  }
  const hub = hubPage(index), q = "our free price guide shows the latest individual sales for a postcode.";
  assert.ok(hub.main.includes(q) && JSON.stringify(hub.ld).includes(q), "the hub's question, on the page and in its data");
});

test("links-7: a link is worded as a local page only where the main site has that town's page", () => {
  const GENERAL = ["bromsgrove", "kidderminster", "redditch", "shrewsbury", "shropshire", "telford", "worcester", "worcestershire"];
  const link = (m, href) => [...m.matchAll(new RegExp(`<a href="${href}">([^<]*)</a>`, "g"))].map((x) => x[1]);
  for (const t of index.towns) {
    const town = T(t.slug), general = GENERAL.includes(t.slug), nm = town.name;
    const pages = { town: townPage(town, index).main, val: valuationPage(town, index).main, fast: sellFastPage(town, index).main, fees: t.slug === "solihull" ? "" : feesPage(town, index).main };
    if (general) {
      for (const [k, m] of Object.entries(pages)) {
        assert.ok(!m.includes(`href="/estate-agents-${t.slug}"`) && !m.includes(`href="/property-auction-${t.slug}"`), `${t.slug} ${k}: no link to a page that does not exist`);
        for (const w of link(m, "/estate-agency").concat(link(m, "/auctions"))) assert.ok(!w.includes(nm), `${t.slug} ${k}: "${w}" opens a general page, so it does not name ${nm}`);
      }
      assert.ok(link(pages.town, "/estate-agency").includes("how our estate agency works") && link(pages.town, "/auctions").includes("selling at auction"), t.slug + " town");
      assert.ok(link(pages.val, "/estate-agency").includes("estate agents"), t.slug + " valuation");
      assert.ok(link(pages.fast, "/estate-agency").includes("Our estate agency") && link(pages.fast, "/auctions").includes("Our auctions"), t.slug + " sell fast");
      assert.ok(link(pages.fees, "/estate-agency").includes("Our estate agency"), t.slug + " fees");
    } else {
      const inName = town.county ? `across ${nm}` : `in ${nm}`;
      assert.ok(link(pages.town, `/estate-agents-${t.slug}`).includes(`selling with our estate agents in ${nm}`), t.slug + " town: today's words stay");
      assert.ok(link(pages.val, `/estate-agents-${t.slug}`).includes(`estate agents ${inName}`), t.slug + " valuation: today's words stay");
      assert.ok(link(pages.fast, `/estate-agents-${t.slug}`).includes(`Estate agents ${inName}`), t.slug + " sell fast: today's words stay");
    }
  }
  // postcode and street pages follow their town
  const tf4 = districtPage(Dj("TF4"), index).main, tf4s = streetOf("TF4", streetIndex.TF4[0]).main, b18 = districtPage(Dj("B18"), index).main;
  assert.deepEqual(link(tf4, "/estate-agency"), ["how our estate agency works"]); assert.ok(link(tf4s, "/estate-agency").includes("how our estate agency works"));
  assert.ok(link(b18, "/estate-agents-birmingham").includes("selling with our estate agents in Birmingham"));
  assert.ok(text(tf4).includes("Read more about how our estate agency works") && text(tf4s).includes("or read about how our estate agency works"));
});

test("a11y-13: the change-by-postcode chart is not marked as one picture, so its links are read as links", OLD_CHARTS, () => {
  let n = 0;
  for (const t of index.towns) {
    const m = townPage(T(t.slug), index).main, fig = /<figure class="rp-viz"[^>]*><figcaption>Change in a year by postcode<\/figcaption>[\s\S]*?<\/figure>/.exec(m);
    if (!fig) continue;
    n++;
    assert.ok(fig[0].startsWith('<figure class="rp-viz"><figcaption>'), t.slug + ": no role or label on the chart that holds links");
    assert.ok((fig[0].match(/<a href="\/house-prices\/[a-z0-9]+">[A-Z0-9]+<\/a>/g) || []).length >= 3, t.slug + ": the rows link to the postcode reports");
    for (const f of m.match(/<figure[^>]*role="img"[^>]*>[\s\S]*?<\/figure>/g) || []) assert.ok(!f.includes("<a "), t.slug + ": a chart marked as a picture holds no link");
  }
  assert.ok(n >= 19, "towns with the chart: " + n);
});

test("others-20: big swings and one-sale 'middle prices' come with a plain warning", () => {
  const NOTE = "A very big rise or fall in one postcode usually means a different mix of homes sold, such as a block of new flats or a few large houses, not that every home there changed in value by that much.";
  let withNote = 0;
  for (const t of index.towns) {
    const town = T(t.slug), m = text(townPage(town, index).main), big = town.dists.some((d) => d.chg != null && Math.abs(d.chg) >= 10);
    assert.equal(m.split(NOTE).length - 1, big ? 1 : 0, `${t.slug}: the warning is there once ${big ? "" : "only "}where a postcode moved 10% or more`);
    if (big) withNote++;
    assert.ok(!m.includes(" Prices rose fastest in "), t.slug);
  }
  assert.ok(withNote >= 8, "towns with a big swing: " + withNote);
  const brum = text(townPage(T("birmingham"), index).main);
  assert.ok(brum.includes("Bars to the right rose, bars to the left fell. The seven biggest rises and the seven biggest falls. " + NOTE));
  assert.ok(brum.includes("The middle price rose fastest in B15 (Edgbaston), up 24.3% on the year before."));
  assert.ok(text(townPage(T("stafford"), index).main).includes(NOTE), "Stafford: the swing is in the table of postcodes around the town");
  // a type with one or two sales
  const THIN = "A type with only one or two sales shows what those homes fetched, not a reliable average.";
  let dThin = 0, pThin = 0;
  for (const d of allDistricts) { const thin = d.types.some((t) => t.n > 0 && t.n < 3); if (thin) dThin++; assert.equal(text(districtPage(d, index).main).split(THIN).length - 1, thin ? 1 : 0, d.d); }
  for (const x of index.places) { const p = read(`place/${x.slug}.json`), thin = (p.types || []).some((t) => t.n > 0 && t.n < 3); if (thin) pThin++; assert.equal(text(placePage(p, index).main).split(THIN).length - 1, thin ? 1 : 0, x.slug); }
  assert.ok(dThin >= 10 && pThin >= 5, `pages with a thin type: ${dThin} postcodes, ${pThin} places`);
});

test("wording-8: no search description is cut off in the middle of a phrase", () => {
  const live = Object.fromEntries(index.districts.map((d, i) => [d.d, S({ fs: 20 + i * 3, so: 5, sp: 20, spm: 4, ask: 150000, dom: 60 })]));
  const pages = [];
  for (const o of [{}, { live }]) {
    for (const t of index.towns) { const town = T(t.slug); if (t.slug !== "solihull") pages.push(feesPage(town, index, undefined, o)); if (R.CASH_TOWNS.has(t.slug)) pages.push(cashPage(town, index, undefined, o)); if (R.LIST_TOWNS.has(t.slug)) pages.push(listPage(town, index, undefined, o)); }
    for (const d of allDistricts) pages.push(districtPage(d, index, undefined, o));
  }
  for (const D of Object.keys(streetIndex)) { const sd = read(`street/${D}.json`); for (const u of streetIndex[D]) pages.push(streetPage(sd, u, index)); }
  assert.ok(pages.length > 2000);
  for (const p of pages) {
    assert.ok(!p.desc.includes("\u2026"), p.path + ": no three dots: " + p.desc);
    assert.ok(p.desc.endsWith("."), p.path + ": ends on a full stop: " + p.desc);
    assert.ok(p.desc.length >= 70 && p.desc.length <= 160, p.path + ": " + p.desc.length + " characters");
    assert.ok(!/\b(for|from|of|the|and|at|in|to|a)\.$/.test(p.desc), p.path + ": does not stop on a joining word: " + p.desc);
  }
  // the figures stay at the front, so each stays the page's own
  assert.equal(districtPage(Dj("TF1"), index).desc, "Homes in TF1 (Wellington and Hadley) sold for a middle price of \u00a3211,000 in the year to October 2026, down 1.9%. Sold prices for 140 streets.");
  assert.equal(districtPage(Dj("ST13"), index).desc, "Homes in ST13 (Leek) sold for a middle price of \u00a3200,000 in the year to October 2026, down 4.8%. Sold prices for 104 streets, from HM Land Registry.");
  assert.equal(streetOf("B73", "chester-road").desc, "19 homes on Chester Road in B73 (Boldmere) sold in the two years to October 2026, at a middle price of \u00a3285,000. Every sale by month, price and type.");
  const paths = new Set(), descs = new Set(); for (const p of pages) { if (paths.has(p.path)) continue; paths.add(p.path); assert.ok(!descs.has(p.desc), p.path + ": its own description"); descs.add(p.desc); }
  // the list-my-house description no longer names four portals as if they were all of them
  for (const s of R.LIST_TOWNS) for (const o of [{}, { live }]) { const d = listPage(T(s), index, undefined, o).desc; assert.ok(d.startsWith("How to list your house for sale ") && !/Rightmove|Zoopla|OnTheMarket|PrimeLocation/.test(d), d); }
});
