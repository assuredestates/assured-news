// The weekly news sign-up (/news/subscribe, table nw_subs): its small print and the 30-day rule for sign-ups that are
// never confirmed (privacy notice, 22 Dec 2026). Run from worker/: npm test   (Node 22 or later; uses node:sqlite)
// D1 is stood in for by an in-memory SQLite database and the mail relay by a stub; nothing leaves this machine.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker, { sync, dropUnconfirmed } from "../src/index.js";

const DAY = 86400000;
const B = "https://assuredestates.co.uk";
const db = new DatabaseSync(":memory:");
const DB = { prepare: (sql) => { let args = []; const st = {
  bind: (...a) => { args = a; return st; },
  run: async () => { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  first: async () => db.prepare(sql).get(...args) || null,
  all: async () => ({ results: db.prepare(sql).all(...args) }) }; return st; } };
const mails = [];
globalThis.fetch = async (u, o) => {
  if (String(u).startsWith("https://relay.test")) { mails.push(JSON.parse(o.body)); return new Response(JSON.stringify({ ok: true })); }
  return new Response("{}", { status: 404 });
};
const env = { DB, NEWS_KEY: "k1", SCRIPT_URL: "https://relay.test/x", SCRIPT_KEY: "s", SITE_ORIGIN: B, NOTIFY_EMAIL: "office@example.com", FEED_URL: "" };
const ctx = { waitUntil() {} };
const get = (p) => worker.fetch(new Request(B + p), env, ctx);
const post = (p, f) => worker.fetch(new Request(B + p, { method: "POST", body: new URLSearchParams(f), headers: { "content-type": "application/x-www-form-urlencoded", origin: B } }), env, ctx);
const row = (email) => db.prepare("SELECT * FROM nw_subs WHERE email = ?").get(email) || null;
const put = (email, status, created_at, mail_at, extra = {}) => db.prepare("INSERT INTO nw_subs (email, status, created_at, mail_at, confirmed_at, off_at, last_sent) VALUES (?, ?, ?, ?, ?, ?, ?)")
  .run(email, status, created_at, mail_at, extra.confirmed_at ?? null, extra.off_at ?? null, extra.last_sent ?? null);
const SMALL = `<small>We'll email you our weekly property news. Unsubscribe any time. See our <a href="/privacy">privacy notice</a>.</small>`;

test("the sign-up box says what we do with the address, and never that we never share it", async () => {
  const r = await get("/news");
  const t = await r.text();
  assert.equal(r.status, 200);
  const box = t.slice(t.indexOf('<section class="nw-sub" id="email">'), t.indexOf("</section>", t.indexOf('id="email"')));
  assert.ok(box.includes('action="/news/subscribe"'));
  assert.ok(box.includes(SMALL), box);
  assert.equal(/never share|only to send/i.test(t), false);
});

test("signing up and confirming still work", async () => {
  db.exec("DELETE FROM nw_subs"); mails.length = 0;
  let t = await (await post("/news/subscribe", { email: "jo@example.com" })).text();
  assert.ok(t.includes("Check your inbox") && mails.length === 1 && row("jo@example.com").status === "pending");
  const link = /https:\/\/assuredestates\.co\.uk(\/news\/subscribe\/confirm\?[^\s"]+)/.exec(mails[0].text)[1];
  const q = new URL(B + link).searchParams;
  t = await (await post("/news/subscribe/confirm", { e: q.get("e"), k: q.get("k") })).text();
  assert.ok(t.includes("You're on the list") && row("jo@example.com").status === "active");
});

test("30 days: a sign-up nobody confirms is deleted on the next sign-up, confirm or unsubscribe request", async () => {
  db.exec("DELETE FROM nw_subs"); mails.length = 0;
  const now = Date.now();
  put("old@example.com", "pending", now - 31 * DAY, now - 31 * DAY);          // asked 31 days ago, never confirmed
  put("nomail@example.com", "pending", now - 31 * DAY, 0);                    // its confirmation email could not be sent
  put("young@example.com", "pending", now - 29 * DAY, now - 29 * DAY);        // 29 days: still waiting
  put("again@example.com", "pending", now - 60 * DAY, now - 2 * DAY);         // first asked 60 days ago, asked again 2 days ago
  put("reader@example.com", "active", now - 400 * DAY, now - 400 * DAY, { confirmed_at: now - 399 * DAY, last_sent: "2026-12-13" });
  put("stopped@example.com", "off", now - 400 * DAY, now - 400 * DAY, { confirmed_at: now - 399 * DAY, off_at: now - 100 * DAY });
  await post("/news/subscribe", { email: "new@example.com" });
  assert.equal(row("old@example.com"), null);
  assert.equal(row("nomail@example.com"), null);
  assert.equal(row("young@example.com").status, "pending");
  assert.equal(row("again@example.com").status, "pending");
  assert.equal(row("reader@example.com").status, "active");
  assert.equal(row("stopped@example.com").status, "off", "an unsubscribed address stays on file so it isn't emailed again");
  assert.equal(row("new@example.com").status, "pending");
  // the confirm and unsubscribe pages run the same tidy-up
  put("old2@example.com", "pending", now - 45 * DAY, now - 45 * DAY);
  await get("/news/subscribe/confirm?e=x&k=y");
  assert.equal(row("old2@example.com"), null);
  put("old3@example.com", "pending", now - 45 * DAY, now - 45 * DAY);
  await get("/news/unsubscribe?e=x&k=y");
  assert.equal(row("old3@example.com"), null);
});

test("30 days: the confirm link of a sign-up older than 30 days no longer works", async () => {
  db.exec("DELETE FROM nw_subs"); mails.length = 0;
  await post("/news/subscribe", { email: "late@example.com" });
  const link = /https:\/\/assuredestates\.co\.uk(\/news\/subscribe\/confirm\?[^\s"]+)/.exec(mails[0].text)[1];
  const q = new URL(B + link).searchParams;
  db.prepare("UPDATE nw_subs SET created_at = ?, mail_at = ? WHERE email = ?").run(Date.now() - 31 * DAY, Date.now() - 31 * DAY, "late@example.com");
  const t = await (await post("/news/subscribe/confirm", { e: q.get("e"), k: q.get("k") })).text();
  assert.ok(t.includes("That link didn't work"), "an expired sign-up can't be confirmed");
  assert.equal(row("late@example.com"), null);
  // signing up again starts afresh and can be confirmed
  mails.length = 0;
  await post("/news/subscribe", { email: "late@example.com" });
  const link2 = /https:\/\/assuredestates\.co\.uk(\/news\/subscribe\/confirm\?[^\s"]+)/.exec(mails[0].text)[1];
  const q2 = new URL(B + link2).searchParams;
  const t2 = await (await post("/news/subscribe/confirm", { e: q2.get("e"), k: q2.get("k") })).text();
  assert.ok(t2.includes("You're on the list") && row("late@example.com").status === "active");
});

test("30 days: the hourly run (the existing trigger) deletes them too, even when nobody visits", async () => {
  db.exec("DELETE FROM nw_subs");
  const now = Date.now();
  put("a@example.com", "pending", now - 30 * DAY - 1000, now - 30 * DAY - 1000);
  put("b@example.com", "pending", now - 30 * DAY + 60000, now - 30 * DAY + 60000);
  put("c@example.com", "active", now - 90 * DAY, now - 90 * DAY, { confirmed_at: now - 89 * DAY });
  const out = await sync(env, B, now);
  assert.equal(out.unconfirmed_deleted, 1);
  assert.equal(row("a@example.com"), null);
  assert.ok(row("b@example.com") && row("c@example.com"));
  assert.equal(await dropUnconfirmed(env, now + 61000), 1);   // b passes 30 days a minute later
  assert.equal(row("b@example.com"), null);
});

test("the Worker's triggers are unchanged: still the one hourly cron", () => {
  const toml = fs.readFileSync(new URL("../wrangler.toml", import.meta.url), "utf8");
  assert.deepEqual([...toml.matchAll(/crons\s*=\s*\[([^\]]*)\]/g)].map((m) => m[1].trim()), ['"23 * * * *"']);
});

test("a database hiccup in the tidy-up never stops a sign-up", async () => {
  db.exec("DELETE FROM nw_subs"); mails.length = 0;
  const broken = { ...env, DB: { prepare: (sql) => (/^DELETE FROM nw_subs/.test(sql) ? { bind: () => ({ run: async () => { throw new Error("D1 busy"); } }) } : DB.prepare(sql)) } };
  const r = await worker.fetch(new Request(B + "/news/subscribe", { method: "POST", body: new URLSearchParams({ email: "x@example.com" }), headers: { "content-type": "application/x-www-form-urlencoded", origin: B } }), broken, ctx);
  assert.ok((await r.text()).includes("Check your inbox") && row("x@example.com").status === "pending");
  const out = await sync(broken, B);
  assert.ok(out.errors.some((e) => e.startsWith("subscribers tidy:")));
});

// ---- Review (22 Dec 2026): "When you unsubscribe, we keep only a note that you've unsubscribed" ----
const unsubLink = async (email) => {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.NEWS_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const b = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("unsub:" + email)));
  const sig = btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "").slice(0, 32);
  return { e: btoa(email).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), k: sig };
};

test("unsubscribing keeps only the address, 'off' and when; the rest of the row is cleared", async () => {
  db.exec("DELETE FROM nw_subs");
  const now = Date.now();
  put("reader@example.com", "active", now - 40 * DAY, now - 40 * DAY, { confirmed_at: now - 39 * DAY, last_sent: "2026-12-13" });
  const t = await (await post("/news/unsubscribe", await unsubLink("reader@example.com"))).text();
  assert.ok(t.includes("You're off the list"), t);
  const r = row("reader@example.com");
  assert.equal(r.status, "off");
  assert.ok(r.off_at >= now);
  assert.deepEqual([r.created_at, r.mail_at, r.confirmed_at, r.last_sent], [null, null, null, null]);
  // it is still on file, so an old confirm link can't put it back and it is never emailed
  assert.equal((await sync(env, B, now)).unsubscribed_trimmed, 0);
});

test("the hourly run trims rows unsubscribed before this change, once", async () => {
  db.exec("DELETE FROM nw_subs");
  const now = Date.now();
  put("old-off@example.com", "off", now - 400 * DAY, now - 400 * DAY, { confirmed_at: now - 399 * DAY, off_at: now - 100 * DAY, last_sent: "2026-12-06" });
  put("reader@example.com", "active", now - 40 * DAY, now - 40 * DAY, { confirmed_at: now - 39 * DAY, last_sent: "2026-12-13" });
  put("waiting@example.com", "pending", now - DAY, now - DAY);
  const out = await sync(env, B, now);
  assert.equal(out.unsubscribed_trimmed, 1);
  const r = row("old-off@example.com");
  assert.deepEqual([r.status, r.off_at, r.created_at, r.mail_at, r.confirmed_at, r.last_sent], ["off", now - 100 * DAY, null, null, null, null]);
  assert.equal(row("reader@example.com").confirmed_at, now - 39 * DAY, "active rows keep the record of when they agreed");
  assert.equal(row("reader@example.com").last_sent, "2026-12-13");
  assert.equal(row("waiting@example.com").created_at, now - DAY);
  assert.equal((await sync(env, B, now)).unsubscribed_trimmed, 0);
});

test("signing up again after unsubscribing starts a new record and the 30-day rule still applies", async () => {
  db.exec("DELETE FROM nw_subs"); mails.length = 0;
  put("back@example.com", "off", null, null, { off_at: Date.now() - 10 * DAY });
  await post("/news/subscribe", { email: "back@example.com" });
  const r = row("back@example.com");
  assert.equal(r.status, "pending");
  assert.ok(r.created_at > Date.now() - 60000 && r.mail_at === r.created_at, JSON.stringify(r));
  assert.equal(await dropUnconfirmed(env, Date.now() + 29 * DAY), 0);
  assert.equal(await dropUnconfirmed(env, Date.now() + 31 * DAY), 1);
});

test("a database hiccup in the unsubscribed tidy-up never stops the hourly run", async () => {
  const broken = { ...env, DB: { prepare: (sql) => (/^UPDATE nw_subs SET created_at = NULL/.test(sql) ? { bind: () => ({ run: async () => { throw new Error("D1 busy"); } }), run: async () => { throw new Error("D1 busy"); } } : DB.prepare(sql)) } };
  const out = await sync(broken, B);
  assert.ok(out.errors.some((e) => e.startsWith("unsubscribed tidy:")));
});
