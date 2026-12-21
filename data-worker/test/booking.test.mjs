import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { bookEmbed, buildBookingPage } from "../src/booking.js";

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
  assert.ok(html.includes('src="' + EMBED + '?gv=true"'));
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
