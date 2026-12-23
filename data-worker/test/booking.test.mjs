import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { bookEmbed, buildBookingPage, bookingMain, BK_NOTE } from "../src/booking.js";

const EMBED = "https://calendar.google.com/calendar/appointments/schedules/AcZssZ_madeUp123";
const FRAME = '<html><head><title>Glossary</title><meta name="description" content="old"><link rel="canonical" href="https://assuredestates.co.uk/glossary"><meta property="og:url" content="https://assuredestates.co.uk/glossary"><script type="application/ld+json">{"@type":"DefinedTermSet"}</script></head><body><header>H</header><main id="po2-main"><h1>Property glossary</h1></main><footer>F</footer><script src="/ae-data/site.js" defer></script></body></html>';

test("booking embed only accepts Google appointment schedules", () => {
  assert.equal(bookEmbed({ BOOK_EMBED: EMBED }), EMBED + "?gv=true");
  assert.equal(bookEmbed({ BOOK_EMBED: EMBED + "?gv=true" }), EMBED + "?gv=true");
  assert.equal(bookEmbed({ BOOK_EMBED: "https://evil.example/calendar/appointments/schedules/x" }), "");
  assert.equal(bookEmbed({}), "");
});

test("booking page keeps the frame and swaps main, title, canonical and structured data", () => {
  const html = buildBookingPage(FRAME, EMBED + "?gv=true", "https://calendar.app.google/madeUp");
  assert.ok(html.includes("<header>H</header>") && html.includes("<footer>F</footer>") && html.includes("/ae-data/site.js"));
  assert.ok(html.includes("<h1>Book a free valuation visit</h1>"));
  assert.equal(html.includes("Property glossary"), false);
  assert.ok(html.includes('<link rel="canonical" href="https://assuredestates.co.uk/book-a-valuation">'));
  assert.ok(html.includes('<meta property="og:url" content="https://assuredestates.co.uk/book-a-valuation">'));
  assert.ok(html.includes("<title>Book a Free Valuation Visit | Assured Estates</title>"));
  assert.equal(html.includes("DefinedTermSet"), false);
  assert.ok(html.includes("BreadcrumbList"));
  assert.ok(html.includes('data-src="' + EMBED + '?gv=true"'));
  assert.ok(html.includes('href="https://calendar.app.google/madeUp"'));
  assert.equal(buildBookingPage("<html>no main</html>", EMBED, ""), null);
});

test("booking page sends people to the form while it is off or not set up", async () => {
  for (const env of [{ AD_ON: "rates", BOOK_EMBED: EMBED }, { AD_ON: "book" }]) {
    const r = await worker.fetch(new Request("https://assuredestates.co.uk/book-a-valuation"), env, {});
    assert.equal(r.status, 302);
    assert.equal(r.headers.get("location"), "https://assuredestates.co.uk/sell#form");
  }
});

test("site.js points the buttons at our own page once the embed is set", async () => {
  const t = await (await worker.fetch(new Request("https://assuredestates.co.uk/ae-data/site.js"), { AD_ON: "book", BOOK_EMBED: EMBED, BOOK_URL: "https://calendar.app.google/x" }, {})).text();
  assert.ok(t.split("\n")[0].includes('window.__aeBook="/book-a-valuation";'));
});

test("booking page borrows its frame through the SITE binding to the main Worker", async () => {
  const seen = [];
  const env = { AD_ON: "book", BOOK_EMBED: EMBED, BOOK_URL: "https://calendar.app.google/madeUp",
    SITE: { fetch: async (req) => { seen.push(new URL(req.url).pathname + " " + req.headers.get("user-agent")); return new Response(FRAME, { headers: { "content-type": "text/html" } }); } } };
  const r = await worker.fetch(new Request("https://assuredestates.co.uk/book-a-valuation"), env, { waitUntil() {} });
  assert.equal(r.status, 200);
  assert.deepEqual(seen, ["/glossary assured-data"]);
  const html = await r.text();
  assert.ok(html.includes("<h1>Book a free valuation visit</h1>") && html.includes("We call you to confirm your booking"));
});

// ---- Privacy (22 Dec 2026, W14): Google's calendar loads only when the visitor taps the button ----

// Just enough of a browser page to run the page's own button script: one box, one button, one note.
function fakePage(html) {
  const src = /id="ae-bk-cal" data-src="([^"]*)"/.exec(html)[1].replace(/&amp;/g, "&");
  const made = [], listeners = {};
  const note = { cls: "ae-bk-note", moved: false };
  const button = { addEventListener: (t, f) => { listeners[t] = f; } };
  const box = {
    kids: [button, note], after: [], classes: new Set(["ae-bk-frame", "ae-bk-wait"]),
    getAttribute: (k) => (k === "data-src" ? src : null),
    querySelector: (q) => (q === "[data-bk-show]" ? button : q === ".ae-bk-note" ? note : null),
    classList: { remove: (c) => box.classes.delete(c) },
    set textContent(v) { box.kids = []; }, appendChild: (n) => box.kids.push(n),
  };
  box.after = (n) => { n.moved = true; };
  const document = {
    getElementById: (id) => (id === "ae-bk-cal" ? box : null),
    createElement: (t) => { const n = { tag: t, focus() {}, setAttribute() {} }; made.push(n); return n; },
  };
  const js = /<script>([\s\S]*?)<\/script>/.exec(html.slice(html.indexOf('id="ae-bk-cal"')))[1];
  new Function("document", "window", js)(document, {});
  return { box, made, note, click: () => listeners.click && listeners.click() };
}

test("W14: the page has no Google iframe until the visitor taps Show the booking calendar", () => {
  const html = buildBookingPage(FRAME, EMBED + "?gv=true", "https://calendar.app.google/madeUp");
  assert.equal(/<iframe/i.test(html), false);
  assert.equal(/\ssrc="https:\/\/calendar\.google\.com/.test(html), false);   // only data-src="..." (read by the button)
  const box = html.slice(html.indexOf('<div class="ae-bk-frame ae-bk-wait" id="ae-bk-cal"'), html.indexOf("</div>", html.indexOf('id="ae-bk-cal"')) + 6);
  assert.ok(box.includes('<button type="button" class="btn ae-bk-show" data-bk-show>Show the booking calendar</button>'), box);
  // The approved note sits in the same box as the button, word for word, with the privacy notice linked.
  assert.ok(box.includes('<p class="ae-bk-note">Bookings are made through Google Calendar, which collects your details for us. See our <a href="/privacy">privacy notice</a>.</p>'), box);
  assert.equal(BK_NOTE.replace(/<[^>]+>/g, ""), "Bookings are made through Google Calendar, which collects your details for us. See our privacy notice.");
  // The old small print ("We use your details only to ...") is gone; nothing says we never share.
  assert.equal(html.includes("We use your details only"), false);
  assert.equal(/never share/i.test(html), false);
});

test("W14: tapping the button puts the calendar in, with the note kept under it", () => {
  const page = fakePage(bookingMain(EMBED + "?gv=true", "https://calendar.app.google/madeUp"));
  assert.equal(page.made.length, 0);
  page.click();
  assert.equal(page.made.length, 1);
  assert.equal(page.made[0].tag, "iframe");
  assert.equal(page.made[0].src, EMBED + "?gv=true");
  assert.equal(page.made[0].title, "Choose a time for your valuation visit");
  assert.deepEqual(page.box.kids, [page.made[0]]);
  assert.equal(page.box.classes.has("ae-bk-wait"), false);
  assert.equal(page.note.moved, true);
});

test("W14: the button script only ever loads Google's calendar address", () => {
  const html = bookingMain(EMBED + "?gv=true", "").replace(/data-src="[^"]*"/, 'data-src="https://evil.example/x"');
  const page = fakePage(html);
  page.click();
  assert.equal(page.made.length, 0);
});

test("W14: the new-tab link stays (BOOK_URL, else the embed address without gv=true)", () => {
  const withShort = bookingMain(EMBED + "?gv=true", "https://calendar.app.google/madeUp");
  assert.ok(withShort.includes('<a href="https://calendar.app.google/madeUp" target="_blank" rel="noopener">Open the booking page in a new tab</a>'));
  const without = bookingMain(EMBED + "?gv=true", "");
  assert.ok(without.includes('<a href="' + EMBED + '" target="_blank" rel="noopener">Open the booking page in a new tab</a>'));
});

test("W14: the served page (through the SITE binding) carries the button and no iframe", async () => {
  const env = { AD_ON: "book", BOOK_EMBED: EMBED, BOOK_URL: "https://calendar.app.google/madeUp",
    SITE: { fetch: async () => new Response(FRAME, { headers: { "content-type": "text/html" } }) } };
  const r = await worker.fetch(new Request("https://assuredestates.co.uk/book-a-valuation"), env, { waitUntil() {} });
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.ok(html.includes("Show the booking calendar") && html.includes("which collects your details for us"));
  assert.equal(/<iframe/i.test(html), false);
});
