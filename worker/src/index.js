// Assured Estates weekly property news and local guides: Worker "assured-news" on /news and /news/*.
//
// Two kinds of content, both written by weekly Claude tasks as JSON files in a GitHub repository:
//   - weekly news editions: /news/<YYYY-MM-DD> (index.json "editions", files editions/<id>.json)
//   - local guides (SEO articles): /news/<slug> (index.json "articles", files articles/<slug>.json),
//     listed on /news and /news/guides.
// This Worker checks FEED_URL (that repository's index.json) every hour, stores new items in D1
// (tables nw_), emails the office a preview with Publish now / Hold buttons, and publishes each item
// by itself at its publish_at time unless someone pressed Hold. When something goes live it tells
// Bing and other IndexNow search engines straight away; Google reads /news/sitemap.xml.
//
// Bindings: DB (D1 "assured-accounts", tables nw_), SITE (service: site-contact-details, for the identical
//           site header and footer)
// Vars:     FEED_URL (raw URL of index.json; files are read from editions/ and articles/ beside it),
//           NOTIFY_EMAIL, SITE_ORIGIN, INDEXNOW_KEY (public key, served at /news/<key>.txt)
// Secrets:  NEWS_KEY (signs the preview/publish/hold links and guards /news/api/*),
//           SCRIPT_URL, SCRIPT_KEY (the "Website registrations" Apps Script mail relay)

const PHONE = "0121 815 0208";
const WA = "https://wa.me/441218150208?text=" + encodeURIComponent("Hello, I'd like a free valuation please.");
const LON = { timeZone: "Europe/London" };
const DAY = 86400000;
const REVIEW_MIN = 12 * 3600000; // a guide never goes live by itself less than 12 hours after the Worker first sees it
const ID_RE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+){1,14}$/;
const RESERVED = new Set(["guides", "api", "review", "feed", "sitemap", "news", "admin", "preview", "all", "research", "company", "local", "reports", "search", "topic", "subscribe", "unsubscribe"]);
const okSlug = (s) => typeof s === "string" && s.length <= 90 && SLUG_RE.test(s) && !RESERVED.has(s) && !ID_RE.test(s);

export const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const dayOf = (iso) => new Date(iso + "T12:00:00Z");
export const longDate = (iso) => dayOf(iso).toLocaleDateString("en-GB", { ...LON, day: "numeric", month: "long", year: "numeric" });
const shortDate = (iso) => dayOf(iso).toLocaleDateString("en-GB", { ...LON, day: "numeric", month: "short", year: "numeric" });
const msDay = (ms) => new Date(ms).toLocaleDateString("en-CA", LON); // YYYY-MM-DD in UK time
const when = (ms) => new Date(ms).toLocaleString("en-GB", { ...LON, weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true }).replace(" at ", ", ");
const origin = (env, req) => env.SITE_ORIGIN || new URL(req.url).origin;

// ---------- storage ----------
let ready = false;
async function ensure(env) {
  if (ready) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS nw_editions (
    id TEXT PRIMARY KEY, data TEXT NOT NULL, src_updated TEXT, status TEXT NOT NULL DEFAULT 'pending',
    publish_at INTEGER, published_at INTEGER, notified_at INTEGER, created_at INTEGER, updated_at INTEGER)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS nw_articles (
    slug TEXT PRIMARY KEY, data TEXT NOT NULL, src_updated TEXT, status TEXT NOT NULL DEFAULT 'pending',
    publish_at INTEGER, published_at INTEGER, notified_at INTEGER, created_at INTEGER, updated_at INTEGER)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS nw_log (at INTEGER, edition TEXT, what TEXT)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS nw_subs (
    email TEXT PRIMARY KEY, status TEXT NOT NULL DEFAULT 'pending', created_at INTEGER, mail_at INTEGER,
    confirmed_at INTEGER, off_at INTEGER, last_sent TEXT)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS nw_sent (email TEXT NOT NULL, item TEXT NOT NULL, at INTEGER, PRIMARY KEY (email, item))`).run();
  // Columns added 25 Dec 2026 for the sign-up choices (see SUB_TOWNS).
  const cols = new Set((((await env.DB.prepare("PRAGMA table_info(nw_subs)").all()) || {}).results || []).map((c) => c.name));
  for (const c of ["prefs", "want"]) if (!cols.has(c)) { try { await env.DB.prepare(`ALTER TABLE nw_subs ADD COLUMN ${c} TEXT`).run(); } catch (e) { console.log("news subs column", c, String(e)); } }
  ready = true;
}
const log = (env, id, what) => env.DB.prepare("INSERT INTO nw_log (at, edition, what) VALUES (?, ?, ?)").bind(Date.now(), id, what).run();
const parse = (row) => (row ? { ...row, ed: JSON.parse(row.data) } : null);
const parseA = (row) => (row ? { ...row, art: JSON.parse(row.data) } : null);
const getEd = async (env, id) => parse(await env.DB.prepare("SELECT * FROM nw_editions WHERE id = ?").bind(id).first());
const getArt = async (env, slug) => parseA(await env.DB.prepare("SELECT * FROM nw_articles WHERE slug = ?").bind(slug).first());
const published = async (env) => ((await env.DB.prepare("SELECT * FROM nw_editions WHERE status = 'published' ORDER BY id DESC LIMIT 200").all()).results || []).map(parse);
const publishedArts = async (env) => ((await env.DB.prepare("SELECT * FROM nw_articles WHERE status = 'published' ORDER BY published_at DESC LIMIT 500").all()).results || []).map(parseA);
const modified = (row) => Math.max(row.published_at || 0, row.updated_at || 0);

// ---------- checking an edition ----------
const isUrl = (u) => typeof u === "string" && /^https:\/\/[^\s"<>]+$/.test(u);
export function validate(ed) {
  const bad = (m) => { throw new Error(m); };
  if (!ed || typeof ed !== "object") bad("not an object");
  if (!ID_RE.test(ed.id || "")) bad("id must be YYYY-MM-DD");
  if (!ID_RE.test(ed.week_ending || "")) bad("week_ending must be YYYY-MM-DD");
  for (const k of ["title", "summary"]) if (typeof ed[k] !== "string" || !ed[k].trim()) bad(`missing ${k}`);
  if (!Array.isArray(ed.stories) || !ed.stories.length) bad("no stories");
  const slugs = new Set();
  ed.stories.forEach((s, i) => {
    if (!/^[a-z0-9-]{2,60}$/.test(s.slug || "") || slugs.has(s.slug)) bad(`story ${i + 1}: bad or repeated slug`);
    slugs.add(s.slug);
    for (const k of ["category", "headline", "for_you"]) if (typeof s[k] !== "string" || !s[k].trim()) bad(`story ${i + 1}: missing ${k}`);
    if (!Array.isArray(s.paras) || !s.paras.length || s.paras.some((p) => typeof p !== "string" || !p.trim())) bad(`story ${i + 1}: missing paras`);
    if (!Array.isArray(s.sources) || !s.sources.length) bad(`story ${i + 1}: every story needs at least one source`);
    s.sources.forEach((src) => { if (!src || typeof src.name !== "string" || !isUrl(src.url)) bad(`story ${i + 1}: bad source`); });
  });
  if (ed.coming_up && !Array.isArray(ed.coming_up)) bad("coming_up must be a list");
  if (ed.publish_at && isNaN(Date.parse(ed.publish_at))) bad("bad publish_at");
  return ed;
}

// ---------- checking a local guide ----------
const str = (v, min = 1, max = 4000) => typeof v === "string" && v.trim().length >= min && v.length <= max;
const strList = (v, min = 1) => Array.isArray(v) && v.length >= min && v.every((x) => str(x));
export function validateArticle(a) {
  const bad = (m) => { throw new Error(m); };
  if (!a || typeof a !== "object") bad("not an object");
  if (!okSlug(a.slug)) bad("slug must be lower-case words joined by hyphens, and not a reserved word or a date");
  if (!str(a.title, 10, 110)) bad("title must be 10 to 110 characters");
  if (a.seo_title != null && !str(a.seo_title, 10, 70)) bad("seo_title must be 10 to 70 characters");
  if (!str(a.description, 50, 170)) bad("description must be 50 to 170 characters");
  if (!str(a.summary, 40, 600)) bad("summary must be 40 to 600 characters");
  for (const k of ["area", "category", "keyword"]) if (a[k] != null && !str(a[k], 2, 80)) bad(`bad ${k}`);
  if (a.image != null && (!a.image || !isUrl(a.image.url) || !str(a.image.alt, 3, 200))) bad("image needs an https url and alt text");
  if (a.key_facts != null) {
    if (!Array.isArray(a.key_facts) || a.key_facts.length > 6) bad("key_facts: up to 6");
    a.key_facts.forEach((f, i) => { if (!f || !str(f.label, 2, 90) || !str(f.value, 1, 40) || (f.note != null && !str(f.note, 2, 90))) bad(`key fact ${i + 1}: needs label and value`); });
  }
  if (a.kind != null && !["guide", "research", "company", "local"].includes(a.kind)) bad("kind must be guide, research, company or local");
  if (a.opinion != null && typeof a.opinion !== "boolean") bad("opinion must be true or false");
  if (a.topics != null && (!Array.isArray(a.topics) || a.topics.length > 4 || a.topics.some((t) => !TOPIC_KEYS.has(t)))) bad("topics: up to 4 of " + [...TOPIC_KEYS].join(", "));
  const company = a.kind === "company", minSecs = company ? 1 : a.kind === "local" ? 2 : 3; // local news is shorter than a guide
  if (!Array.isArray(a.sections) || a.sections.length < minSecs || a.sections.length > 16) bad(`${minSecs} to 16 sections`);
  const ids = new Set();
  a.sections.forEach((s, i) => {
    const at = `section ${i + 1}`;
    if (!s || !str(s.heading, 3, 120)) bad(`${at}: missing heading`);
    if (s.id != null && (!/^[a-z0-9-]{2,60}$/.test(s.id) || ids.has(s.id))) bad(`${at}: bad or repeated id`);
    if (s.id) ids.add(s.id);
    if (!Array.isArray(s.blocks) || !s.blocks.length) bad(`${at}: no blocks`);
    s.blocks.forEach((b, j) => {
      const bt = `${at} block ${j + 1}`;
      if (!b || typeof b !== "object") bad(`${bt}: not an object`);
      const kinds = ["p", "list", "steps", "table", "note"].filter((k) => k in b);
      if (kinds.length !== 1) bad(`${bt}: use exactly one of p, list, steps, table, note`);
      const k = kinds[0];
      if ((k === "p" || k === "note") && !str(b[k])) bad(`${bt}: empty text`);
      if ((k === "list" || k === "steps") && !strList(b[k])) bad(`${bt}: empty list`);
      if (k === "note" && b.title != null && !str(b.title, 2, 80)) bad(`${bt}: bad note title`);
      if (k === "table") {
        const t = b.table;
        if (!t || !strList(t.head, 2) || !Array.isArray(t.rows) || !t.rows.length) bad(`${bt}: table needs head and rows`);
        t.rows.forEach((r) => { if (!Array.isArray(r) || r.length !== t.head.length || !r.every((c) => typeof c === "string")) bad(`${bt}: every row needs ${t.head.length} cells`); });
      }
    });
  });
  if (a.faq != null) {
    if (!Array.isArray(a.faq) || a.faq.length > 10) bad("faq: up to 10");
    a.faq.forEach((f, i) => { if (!f || !str(f.q, 5, 200) || !str(f.a, 5, 1500)) bad(`faq ${i + 1}: needs q and a`); });
  }
  if (a.related != null) {
    if (!Array.isArray(a.related) || a.related.length > 8) bad("related: up to 8");
    a.related.forEach((r, i) => { if (!r || !str(r.title, 3, 120) || typeof r.href !== "string" || !/^\/(?!\/)[a-z0-9\-/]*$/.test(r.href)) bad(`related ${i + 1}: needs a title and a site path`); });
  }
  if (!(company && a.sources == null) && (!Array.isArray(a.sources) || !a.sources.length)) bad("every guide needs at least one source");
  (a.sources || []).forEach((s, i) => { if (!s || !str(s.name, 2, 160) || !isUrl(s.url) || (s.date != null && !ID_RE.test(s.date))) bad(`source ${i + 1}: needs a name, an https url and an optional YYYY-MM-DD date`); });
  if (a.publish_at != null && isNaN(Date.parse(a.publish_at))) bad("bad publish_at");
  if (a.auto_publish != null && typeof a.auto_publish !== "boolean") bad("auto_publish must be true or false");
  return a;
}
function articlePublishAt(a, now) {
  if (a.publish_now) return now;
  if (a.auto_publish === false) return null; // waits for the Publish now button
  const want = a.publish_at ? Date.parse(a.publish_at) : now + DAY;
  return Math.max(want, now + REVIEW_MIN);
}

// ---------- signed links ----------
async function sign(env, what) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.NEWS_KEY || ""), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const b = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(what)));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "").slice(0, 32);
}
async function okSig(env, what, given) {
  if (!env.NEWS_KEY || !given) return false;
  const want = await sign(env, what);
  if (want.length !== given.length) return false;
  let d = 0;
  for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ given.charCodeAt(i);
  return d === 0;
}
// Editions are signed as "<what>:<date>", guides as "<what>:art:<slug>".
const sigName = (id) => (ID_RE.test(id) ? id : "art:" + id);
const previewUrl = async (env, base, id) => `${base}/news/${id}?k=${await sign(env, "preview:" + sigName(id))}`;
const actionUrl = async (env, base, id, a) => `${base}/news/review/${id}?a=${a}&k=${await sign(env, a + ":" + sigName(id))}`;

// ---------- email ----------
async function sendMail(env, m) {
  if (!env.SCRIPT_URL) { console.log("mail (dev)", m.to, "|", m.subject); return true; }
  try {
    const r = await fetch(env.SCRIPT_URL, { method: "POST", redirect: "follow", headers: { "content-type": "application/json" },
      body: JSON.stringify({ key: env.SCRIPT_KEY, action: "mail", to: m.to, subject: m.subject, text: m.text, html: m.html }) });
    const j = await r.json().catch(() => ({}));
    if (!j.ok) console.log("mail error", JSON.stringify(j));
    return !!j.ok;
  } catch (e) { console.log("mail fail", String(e)); return false; }
}
const mailBtn = (t, h, bg) => `<a href="${h}" style="background:${bg};color:${bg === "#F47B20" ? "#17191D" : "#fff"};text-decoration:none;font-weight:bold;padding:13px 20px;display:inline-block;margin:0 8px 10px 0">${t}</a>`;
const mailWrap = (inner) => `<div style="font-family:Arial,Helvetica,sans-serif;color:#23262B;max-width:560px;margin:0 auto;padding:24px">
<p style="margin:0 0 22px;padding:0 0 16px;border-bottom:1px solid #E2DDD6;line-height:1.3;color:#23262B"><span style="font-size:18px;font-weight:bold;letter-spacing:5px">ASSURED</span><br><span style="font-size:15px;letter-spacing:8.4px">ESTATES</span></p>
${inner}
<p style="font-size:13px;color:#5C6067;line-height:1.5;margin:24px 0 0;border-top:1px solid #E2DDD6;padding-top:14px">Sent by the news and guides section of assuredestates.co.uk.</p></div>`;
async function reviewEmail(env, base, row) {
  const ed = row.ed, id = ed.id;
  const [pv, pub, hold] = await Promise.all([previewUrl(env, base, id), actionUrl(env, base, id, "publish"), actionUrl(env, base, id, "hold")]);
  const list = ed.stories.map((s) => `<li style="margin:0 0 6px"><b>${esc(s.category)}:</b> ${esc(s.headline)}</li>`).join("");
  const html = mailWrap(`<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:26px;line-height:1.2;margin:0 0 12px">This week's property news is ready to check</h1>
<p style="font-size:16px;line-height:1.5;margin:0 0 14px"><b>${esc(ed.title)}</b><br>${esc(ed.summary)}</p>
<ul style="font-size:15px;line-height:1.45;padding-left:20px;margin:0 0 16px">${list}</ul>
<p style="font-size:16px;line-height:1.5;margin:0 0 16px">It goes live on the website by itself on <b>${esc(when(row.publish_at))}</b> unless you press Hold.</p>
<p style="margin:0 0 12px">${mailBtn("Read it", pv, "#23262B")}${mailBtn("Publish now", pub, "#F47B20")}${mailBtn("Hold", hold, "#C2410C")}</p>
<p style="font-size:14px;color:#5C6067;line-height:1.5;margin:0 0 8px">Spotted a mistake? Press Hold, then tell Claude in the project what to change. A held edition stays off the site until you press Publish now.</p>`);
  const text = [`This week's property news is ready to check`, "", ed.title, ed.summary, "", ...ed.stories.map((s) => `- ${s.category}: ${s.headline}`), "",
    `It goes live by itself on ${when(row.publish_at)} unless you press Hold.`, "", `Read it: ${pv}`, `Publish now: ${pub}`, `Hold: ${hold}`].join("\n");
  return { to: env.NOTIFY_EMAIL || "enquiries@assuredestates.co.uk", subject: `Property news to check: ${ed.title}`, text, html };
}
async function reviewEmailArticle(env, base, row) {
  const a = row.art, slug = a.slug;
  const [pv, pub, hold] = await Promise.all([previewUrl(env, base, slug), actionUrl(env, base, slug, "publish"), actionUrl(env, base, slug, "hold")]);
  const auto = row.publish_at != null;
  const goes = auto ? `It goes live on the website by itself on <b>${esc(when(row.publish_at))}</b> unless you press Hold.` : `It stays off the website until you press <b>Publish now</b>.`;
  const html = mailWrap(`<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:26px;line-height:1.2;margin:0 0 12px">A new local guide is ready to check</h1>
<p style="font-size:16px;line-height:1.5;margin:0 0 14px"><b>${esc(a.title)}</b><br>${esc(a.summary)}</p>
<p style="font-size:15px;margin:0 0 6px"><b>What it covers</b></p>
<ul style="font-size:15px;line-height:1.45;padding-left:20px;margin:0 0 16px">${a.sections.map((s) => `<li style="margin:0 0 4px">${esc(s.heading)}</li>`).join("")}</ul>
${a.keyword ? `<p style="font-size:14px;color:#5C6067;margin:0 0 14px">Written for Google searches like <b>${esc(a.keyword)}</b>.</p>` : ""}
<p style="font-size:16px;line-height:1.5;margin:0 0 16px">${goes}</p>
<p style="margin:0 0 12px">${mailBtn("Read it", pv, "#23262B")}${mailBtn("Publish now", pub, "#F47B20")}${auto ? mailBtn("Hold", hold, "#C2410C") : ""}</p>
<p style="font-size:14px;color:#5C6067;line-height:1.5;margin:0 0 8px">Spotted a mistake? ${auto ? "Press Hold, then tell" : "Tell"} Claude in the project what to change.</p>`);
  const text = [`A new local guide is ready to check`, "", a.title, a.summary, "", ...a.sections.map((s) => `- ${s.heading}`), "",
    auto ? `It goes live by itself on ${when(row.publish_at)} unless you press Hold.` : "It stays off the website until you press Publish now.", "",
    `Read it: ${pv}`, `Publish now: ${pub}`, ...(auto ? [`Hold: ${hold}`] : [])].join("\n");
  return { to: env.NOTIFY_EMAIL || "enquiries@assuredestates.co.uk", subject: `New guide to check: ${a.title}`, text, html };
}

// A guide that went live without a review email first (publish_now) gets this one afterwards.
async function liveEmailArticle(env, base, row) {
  const a = row.art, slug = a.slug, link = `${base}/news/${slug}`;
  const down = await actionUrl(env, base, slug, "unpublish");
  const html = mailWrap(`<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:26px;line-height:1.2;margin:0 0 12px">A new local guide is live on the website</h1>
<p style="font-size:16px;line-height:1.5;margin:0 0 14px"><b>${esc(a.title)}</b><br>${esc(a.summary)}</p>
${a.keyword ? `<p style="font-size:14px;color:#5C6067;margin:0 0 14px">Written for Google searches like <b>${esc(a.keyword)}</b>.</p>` : ""}
<p style="margin:0 0 12px">${mailBtn("Read it", link, "#23262B")}${mailBtn("Take it off the site", down, "#C2410C")}</p>
<p style="font-size:14px;color:#5C6067;line-height:1.5;margin:0 0 8px">Spotted a mistake? Tell Claude in the project what to change, and the page updates within the hour. Taking it off the site hides it until you press Publish again.</p>`);
  const text = [`A new local guide is live on the website`, "", a.title, a.summary, "", `Read it: ${link}`, `Take it off the site: ${down}`].join("\n");
  return { to: env.NOTIFY_EMAIL || "enquiries@assuredestates.co.uk", subject: `New guide live: ${a.title}`, text, html };
}

// ---------- telling search engines ----------
// IndexNow reaches Bing (and Yandex, Seznam, Naver). Google does not take IndexNow; it reads the sitemap.
async function indexNow(env, base, paths) {
  if (!env.INDEXNOW_KEY || !paths.length || !/^https:\/\//.test(base)) return;
  try {
    const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(base).host, key: env.INDEXNOW_KEY, keyLocation: `${base}/news/${env.INDEXNOW_KEY}.txt`,
        urlList: [...new Set([`${base}/news`, ...paths.map((p) => base + p)])] }) });
    console.log("indexnow", r.status);
  } catch (e) { console.log("indexnow fail", String(e)); }
}

// ---------- the hourly sync ----------
const getJson = async (url, now) => {
  const r = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Math.floor(now / 300000), { headers: { "user-agent": "assured-news" } });
  if (!r.ok) throw new Error("http " + r.status);
  return r.json();
};
export async function sync(env, base, now = Date.now()) {
  await ensure(env);
  const out = { added: [], updated: [], published: [], errors: [] };
  try { out.unconfirmed_deleted = await dropUnconfirmed(env, now); } catch (e) { out.errors.push("subscribers tidy: " + String(e.message || e)); }
  try { out.unsubscribed_trimmed = await trimUnsubscribed(env); } catch (e) { out.errors.push("unsubscribed tidy: " + String(e.message || e)); }
  if (env.FEED_URL) {
    let index = null;
    try { index = await getJson(env.FEED_URL, now); } catch (e) { out.errors.push("index: " + String(e.message || e)); }
    const dir = env.FEED_URL.replace(/[^/]*$/, "");
    for (const item of (index && Array.isArray(index.editions) ? index.editions : []).slice(0, 60)) {
      const id = item && item.id;
      if (!ID_RE.test(id || "")) continue;
      const have = await env.DB.prepare("SELECT id, src_updated, status FROM nw_editions WHERE id = ?").bind(id).first();
      if (have && have.src_updated === String(item.updated || "")) continue;
      try {
        const ed = validate(await getJson(dir + "editions/" + id + ".json", now));
        if (ed.id !== id) throw new Error("id does not match file name");
        if (have) {
          await env.DB.prepare("UPDATE nw_editions SET data = ?, src_updated = ?, updated_at = ? WHERE id = ?").bind(JSON.stringify(ed), String(item.updated || ""), now, id).run();
          await log(env, id, "updated from feed"); out.updated.push(id);
        } else {
          const at = ed.publish_now ? now : ed.publish_at ? Date.parse(ed.publish_at) : now + DAY;
          await env.DB.prepare("INSERT INTO nw_editions (id, data, src_updated, status, publish_at, created_at, updated_at) VALUES (?, ?, ?, 'pending', ?, ?, ?)")
            .bind(id, JSON.stringify(ed), String(item.updated || ""), at, now, now).run();
          await log(env, id, "added from feed"); out.added.push(id);
        }
      } catch (e) { out.errors.push(id + ": " + String(e.message || e)); }
    }
    for (const item of (index && Array.isArray(index.articles) ? index.articles : []).slice(0, 300)) {
      const slug = item && item.slug;
      if (!okSlug(slug)) continue;
      const have = await env.DB.prepare("SELECT slug, src_updated, status FROM nw_articles WHERE slug = ?").bind(slug).first();
      if (have && have.src_updated === String(item.updated || "")) continue;
      try {
        const a = validateArticle(await getJson(dir + "articles/" + slug + ".json", now));
        if (a.slug !== slug) throw new Error("slug does not match file name");
        if (have) {
          await env.DB.prepare("UPDATE nw_articles SET data = ?, src_updated = ?, updated_at = ? WHERE slug = ?").bind(JSON.stringify(a), String(item.updated || ""), now, slug).run();
          await log(env, "guide:" + slug, "updated from feed"); out.updated.push(slug);
        } else {
          await env.DB.prepare("INSERT INTO nw_articles (slug, data, src_updated, status, publish_at, created_at, updated_at) VALUES (?, ?, ?, 'pending', ?, ?, ?)")
            .bind(slug, JSON.stringify(a), String(item.updated || ""), articlePublishAt(a, now), now, now).run();
          await log(env, "guide:" + slug, "added from feed"); out.added.push(slug);
        }
      } catch (e) { out.errors.push(slug + ": " + String(e.message || e)); }
    }
  }
  // Tell the office about new items that are still waiting (only once each).
  const waiting = ((await env.DB.prepare("SELECT * FROM nw_editions WHERE status = 'pending' AND notified_at IS NULL AND publish_at > ?").bind(now).all()).results || []).map(parse);
  for (const row of waiting) {
    if (await sendMail(env, await reviewEmail(env, base, row))) {
      await env.DB.prepare("UPDATE nw_editions SET notified_at = ? WHERE id = ?").bind(now, row.id).run();
      await log(env, row.id, "review email sent");
    }
  }
  const waitingA = ((await env.DB.prepare("SELECT * FROM nw_articles WHERE status = 'pending' AND notified_at IS NULL AND (publish_at IS NULL OR publish_at > ?)").bind(now).all()).results || []).map(parseA);
  for (const row of waitingA) {
    if (await sendMail(env, await reviewEmailArticle(env, base, row))) {
      await env.DB.prepare("UPDATE nw_articles SET notified_at = ? WHERE slug = ?").bind(now, row.slug).run();
      await log(env, "guide:" + row.slug, "review email sent");
    }
  }
  // Publish anything whose time has come and that nobody held.
  const due = (await env.DB.prepare("SELECT id FROM nw_editions WHERE status = 'pending' AND publish_at <= ?").bind(now).all()).results || [];
  for (const { id } of due) {
    await env.DB.prepare("UPDATE nw_editions SET status = 'published', published_at = ? WHERE id = ? AND status = 'pending'").bind(now, id).run();
    await log(env, id, "published automatically"); out.published.push(id);
  }
  const dueA = (await env.DB.prepare("SELECT slug FROM nw_articles WHERE status = 'pending' AND publish_at IS NOT NULL AND publish_at <= ?").bind(now).all()).results || [];
  for (const { slug } of dueA) {
    await env.DB.prepare("UPDATE nw_articles SET status = 'published', published_at = ? WHERE slug = ? AND status = 'pending'").bind(now, slug).run();
    await log(env, "guide:" + slug, "published automatically"); out.published.push(slug);
  }
  // Guides that went live without a review email (publish_now): tell the office afterwards, once.
  const liveA = ((await env.DB.prepare("SELECT * FROM nw_articles WHERE status = 'published' AND notified_at IS NULL").all()).results || []).map(parseA);
  for (const row of liveA) {
    if (await sendMail(env, await liveEmailArticle(env, base, row))) {
      await env.DB.prepare("UPDATE nw_articles SET notified_at = ? WHERE slug = ?").bind(now, row.slug).run();
      await log(env, "guide:" + row.slug, "live email sent");
    }
  }
  try { out.mailed = await mailSubscribers(env, base, now); } catch (e) { out.errors.push("subscribers: " + String(e.message || e)); }
  if (out.published.length) await indexNow(env, base, [...out.published.map((x) => "/news/" + x), ...(dueA.length ? ["/news/guides"] : [])]);
  return out;
}

// ---------- page shell (header and footer from the main site) ----------
const SHELLS = new Map();
// The page whose frame we borrow. Since 20 Dec 2026 it is a page that carries the site's own enquiry form in a band
// between its main part and the footer (with the form's styles in the head and its script at the end), so every
// news page gets that form without any of it being copied here. If the main site ever moves the form on that page,
// the news pages simply have no form; nothing breaks. (Before: /register, which has no band.)
const SHELL_PAGE = "/accessibility";
const FORM_BAND = /<section class="gf-band"[\s\S]*?<\/section>/;
const PLAIN = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>x</title></head><body><header style="padding:18px 32px;font:700 22px Helvetica,Arial,sans-serif"><a href="/" style="color:#1E2328;text-decoration:none">Assured Estates</a></header><main></main><footer style="padding:30px 32px;color:#56606A;font:14px Helvetica,Arial,sans-serif">Assured Estates is a trading name of Assured Estates Group Limited.</footer></body></html>`;
async function shell(env, req, base) {
  const acct = /(?:^|;\s*)ae_in=1(?:;|$)/.test(req.headers.get("cookie") || "") ? "1" : "0";
  const key = base + "|" + acct, hit = SHELLS.get(key);
  if (hit && Date.now() - hit.at < 60000) return hit.html;
  if (env.SITE) {
    try {
      const r = await env.SITE.fetch(new Request(base + SHELL_PAGE, { headers: { "user-agent": "assured-news", ...(acct === "1" ? { cookie: "ae_in=1" } : {}) } }));
      const html = r.ok ? await r.text() : "";
      // The main site sometimes answers with a heavy frame (all styles pasted in, no /_po2/ stylesheet link). That copy is
      // used for this page but kept for 15 seconds only, so news pages return to the light frame quickly.
      if (html.includes("<main") && html.includes("</main>")) { SHELLS.set(key, { at: Date.now() - (html.includes('rel="stylesheet" href="/_po2/') ? 0 : 45000), html }); return html; }
      console.log("shell: unexpected page", r.status);
    } catch (e) { console.log("shell fail", String(e)); }
  }
  return env.DEV_SHELL || PLAIN;
}
async function render(env, req, title, main, o = {}) {
  const base = origin(env, req);
  let html = await shell(env, req, base);
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`);
  html = html.replace(/<meta[^>]+(name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>\s*/g, "");
  html = html.replace(/<link[^>]+rel="canonical"[^>]*>\s*/g, "");
  html = html.replace(/<meta name="robots"[^>]*>\s*/g, "");
  html = html.replace(/<script[^>]+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/g, "");
  const index = !o.noindex && !o.noindexKeep; // noindexKeep: a filtered list, kept out of search but with the usual page parts
  const canon = base + (o.path || new URL(req.url).pathname);
  const head = (index ? `<link rel="canonical" href="${esc(canon)}">\n` : '<meta name="robots" content="noindex">\n') +
    (o.desc ? `<meta name="description" content="${esc(o.desc)}">\n<meta property="og:title" content="${esc(o.ogTitle || title)}">\n<meta property="og:description" content="${esc(o.desc)}">\n<meta property="og:type" content="${o.article ? "article" : "website"}">\n<meta property="og:url" content="${esc(canon)}">\n<meta property="og:site_name" content="Assured Estates">\n` : "") +
    `<meta property="og:image" content="${esc(o.image || base + "/og-share.jpg?v=ae2")}">\n<meta name="twitter:card" content="summary_large_image">\n` +
    `<link rel="alternate" type="application/rss+xml" title="Assured Estates property news" href="/news/feed.xml">\n` +
    (o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, "\\u003c")}</script>\n` : "");
  html = html.replace("</head>", () => head + "</head>");
  const a = html.indexOf("<main"), z = html.indexOf("</main>");
  if (a < 0 || z < 0) throw new Error("shell has no main");
  // Pages that are not for the public (previews, sign-up confirmations, "not found") do not carry the enquiry form.
  const tail = (o.noindex && !o.noindexKeep) || o.status === 404 ? html.slice(z + 7).replace(FORM_BAND, "") : html.slice(z + 7);
  html = html.slice(0, a) + `<main tabindex="-1" id="po2-main">${CSS}<div class="nw ${o.nx || "nx-a"}">${main}</div>${o.tailJs || ""}</main>` + tail;
  return new Response(html, { status: o.status || 200, headers: {
    "content-type": "text/html; charset=utf-8", "cache-control": o.noindex && !o.noindexKeep ? "no-store" : "public, max-age=300",
    "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin", ...(index ? {} : { "x-robots-tag": "noindex" }) } });
}

// Site look since 20 Dec 2026: graphite #1E2328, steel blue #2F4558 (buttons, links), soft grey #F1F3F5, pale steel #EEF1F4, square corners.
// Fonts come from the site: Inter for everything, set with !important by the site's own styles, so the few things here that
// should be in the heading font (Gilda Display) have to say !important too. h1 and h2 get the heading font from the site.
const CSS = `<style>
.nw-sub{background:#fff;border:1px solid #D8DDE2;border-radius:0;padding:28px 32px;display:flex;gap:20px 36px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:0 0 24px;scroll-margin-top:100px}
.nw-sub>div{flex:1 1 300px;min-width:0}.nw-sub h3{margin:0 0 6px;font-family:"Gilda Display",Georgia,"Times New Roman",serif!important;font-weight:400;font-size:25px;line-height:1.2;color:#1E2328}.nw-sub p{margin:0;color:#56606A;font-size:16px;line-height:1.5}
.nw-sub form{flex:1 1 380px;min-width:0;display:flex;flex-wrap:wrap;gap:10px}
.nw-sub input[type=email]{flex:1 1 200px;min-width:0;font:inherit;font-size:16px;padding:13px 14px;border:1.5px solid #C6CDD4;border-radius:0;background:#fff;color:#1E2328}
.nw-sub input[type=email]:focus{outline:0;border-color:#2F4558;box-shadow:0 0 0 3px rgba(47,69,88,.18)}
.nw-sub small{flex:1 1 100%;color:#56606A;font-size:13px;line-height:1.5}.nw-sub small a{color:#2F4558}
.nw-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}.nw-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:600px){.nw-sub{padding:22px 20px;border-radius:0}.nw-sub .nw-btn{flex:1 1 100%}}
.nw{--b:#1E2328;--k:#2F4558;--c:#2F4558;--i:#1E2328;--m:#56606A;--l:#D8DDE2;--p:#F1F3F5;--bx:#EEF1F4;--sf:"Gilda Display",Georgia,"Times New Roman",serif;color:var(--i);line-height:1.6}
.nw h1,.nw h2,.nw h3.nw-sec,.nw-cta h3,.nw-up h3{font-family:var(--sf)!important;font-weight:400}
.nw *{box-sizing:border-box}
.nw a{color:var(--k)}
.nw-w{max-width:1200px;margin:0 auto;padding:0 max(48px,env(safe-area-inset-left,0px))}
.nw-n{max-width:780px;margin:0 auto;padding:0 24px}
.nw-crumb{font-size:14px;color:var(--m);padding:22px 0 0}.nw-crumb a{color:var(--m)}.nw-crumb span{margin:0 8px}
.nw-hero{padding:36px 0 28px}.nw-hero h1{font-size:clamp(34px,4.8vw,54px);line-height:1.08;letter-spacing:-.012em;margin:0 0 14px;font-weight:400;color:var(--b)}
.nw-hero p{font-size:18px;color:var(--m);max-width:720px;margin:0}
.nw-k{font-size:11.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--k)}
.nw-lead{display:grid;grid-template-columns:1.3fr 1fr;gap:28px;background:#fff;border:1px solid var(--l);border-radius:0;padding:34px;margin:0 0 40px}
.nw-lead h2{font-size:clamp(25px,3vw,36px);line-height:1.15;letter-spacing:-.012em;margin:8px 0 12px}
.nw-lead h2 a{color:var(--i);text-decoration:none}.nw-lead p{margin:0 0 18px;color:var(--m);font-size:17px}
.nw-hl{list-style:none;margin:0;padding:0;border-left:1px solid var(--l);padding-left:26px}
.nw-hl li{padding:10px 0;border-bottom:1px solid var(--l)}.nw-hl li:last-child{border:0}
.nw-hl a{color:var(--i);text-decoration:none;font-weight:600;font-size:16px;line-height:1.35;display:block}.nw-hl a:hover{color:var(--k)}
.nw-hl small{display:block;font-size:11.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--m);margin-bottom:2px}
.nw-btn{display:inline-block;background:var(--k);color:#fff!important;text-decoration:none!important;font-weight:600;padding:14px 22px;border-radius:0;border:1px solid var(--k);font-size:16px;cursor:pointer;font-family:inherit}
.nw-btn.dark{background:var(--i);border-color:var(--i)}.nw-btn.warn{background:#C2410C;border-color:#C2410C}.nw-btn.line{background:#fff;color:var(--i)!important;border:1px solid var(--i)}
.nw-btn.gold{background:#fff;border-color:#fff;color:var(--b)!important}
.nw h3.nw-sec{font-size:28px;line-height:1.2;margin:0 0 14px;letter-spacing:-.012em;color:var(--b)}
.nw-sechd{display:flex;justify-content:space-between;align-items:baseline;gap:16px;flex-wrap:wrap}.nw-sechd a{font-weight:600}
.nw-arc{list-style:none;padding:0;margin:0 0 44px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.nw-arc a{display:block;background:#fff;border:1px solid var(--l);border-radius:0;padding:20px;text-decoration:none;color:var(--i);height:100%}
.nw-arc a:hover{border-color:var(--b)}.nw-arc b{display:block;font-size:17px;line-height:1.3;margin-top:4px}
.nw-arc .s{display:block;font-size:14.5px;color:var(--m);line-height:1.5;margin-top:8px}
.nw-cta{background:var(--b);color:#fff;border-radius:0;padding:32px;display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:0 0 56px}
.nw-cta h3{margin:0 0 6px;font-size:28px;line-height:1.2;color:#fff}.nw-cta p{margin:0;color:#C9D3DC}.nw-cta .nw-btn.line{background:transparent;color:#fff!important;border-color:rgba(255,255,255,.5)}
.nw-cta div:last-child{display:flex;gap:10px;flex-wrap:wrap}
.nw-art h1{font-size:clamp(32px,4.6vw,48px);line-height:1.1;letter-spacing:-.012em;margin:10px 0 12px;font-weight:400;color:var(--b)}
.nw-meta{color:var(--m);font-size:15px;margin:0 0 18px}
.nw-sum{font-size:19px;line-height:1.55;margin:0 0 22px}
.nw-img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:0;margin:0 0 24px;background:var(--bx)}
.nw-toc{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 30px;padding:0;list-style:none}
.nw-toc a{display:inline-block;font-size:14px;font-weight:600;background:#fff;border:1px solid var(--l);border-radius:0;padding:6px 13px;color:var(--i);text-decoration:none}
.nw-tocl{font-size:11.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--m);margin:0 0 8px}
.nw-st{border-top:1px solid var(--l);padding:30px 0 8px;scroll-margin-top:110px}
.nw-st h2{font-size:clamp(24px,3vw,30px);line-height:1.22;letter-spacing:-.012em;margin:6px 0 12px;color:var(--b)}
.nw-st h3{font-size:19px;line-height:1.3;margin:20px 0 6px}
.nw-st p{font-size:17px;margin:0 0 14px}
.nw-st ul,.nw-st ol{margin:0 0 16px;padding-left:22px}.nw-st li{font-size:17px;margin:0 0 8px}
.nw-st ol.nw-steps{list-style:none;padding:0;counter-reset:s}
.nw-st ol.nw-steps li{counter-increment:s;position:relative;padding:2px 0 2px 46px;margin:0 0 14px}
.nw-st ol.nw-steps li::before{content:counter(s);position:absolute;left:0;top:0;width:32px;height:32px;border-radius:50%;background:var(--b);color:#fff;font-weight:600;font-size:15px;display:flex;align-items:center;justify-content:center}
.nw-you{background:var(--bx);border:0;border-left:3px solid var(--c);border-radius:0;padding:16px 20px;margin:6px 0 16px}
.nw-you b{display:block;font-size:11.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;margin-bottom:4px;color:var(--b)}.nw-you p{margin:0;font-size:16.5px}
.nw-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:0 0 26px}
.nw-fact{background:#fff;border:1px solid var(--l);border-radius:0;padding:14px 16px}
.nw-fact b{display:block;font-family:var(--sf)!important;font-weight:400;font-size:25px;line-height:1.15;color:var(--b);letter-spacing:-.01em}
.nw-fact span{display:block;font-size:14px;line-height:1.35;margin-top:5px}
.nw-fact small{display:block;font-size:12px;color:var(--m);line-height:1.35;margin-top:5px}
.nw-tw{margin:0 0 18px;border:1px solid var(--l);border-radius:0;background:#fff;overflow:hidden}
.nw-t{border-collapse:collapse;width:100%;font-size:15px;line-height:1.45}
.nw-t th{background:var(--b);color:#fff;text-align:left;padding:11px 12px;font-weight:600;font-size:12px;letter-spacing:.1em;text-transform:uppercase}
.nw-t td{padding:11px 12px;border-top:1px solid var(--l);vertical-align:top}
.nw-t td:first-child{font-weight:700}
.nw-faq h3{color:var(--i)}
.nw-st .nw-rel{list-style:none;padding:0;margin:0 0 18px;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.nw-st .nw-rel li{margin:0}.nw-rel a{display:block;height:100%;background:#fff;border:1px solid var(--l);border-radius:0;padding:12px 16px;font-weight:600;font-size:15.5px;text-decoration:none;color:var(--i)}
.nw-rel a:hover{border-color:var(--b)}
.nw-src{font-size:14px;color:var(--m);margin:0 0 10px}.nw-src a{color:var(--m);text-decoration:underline}
.nw-srcl{font-size:14px;color:var(--m);padding-left:20px;margin:0 0 10px}.nw-srcl li{font-size:14px;margin:0 0 4px}.nw-srcl a{color:var(--m)}
.nw-up{background:#fff;border:1px solid var(--l);border-radius:0;padding:20px 24px;margin:24px 0}
.nw-up h3{margin:0 0 8px;font-size:24px;line-height:1.2}.nw-up ul{margin:0;padding-left:20px}.nw-up li{margin:4px 0}
.nw-note{font-size:14px;color:var(--m);border-top:1px solid var(--l);padding-top:16px;margin:30px 0}
.nw-pn{display:flex;justify-content:space-between;gap:16px;margin:0 0 36px;font-weight:600}
.nw-banner{background:#FFF4E5;border:1px solid #F5C27A;border-radius:0;padding:16px 20px;margin:22px 0 0}
.nw-banner form,.nw-banner .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.nw-box{background:#fff;border:1px solid var(--l);border-radius:0;padding:30px;margin:40px 0 60px}
.nw-box h1{font-size:34px;margin:0 0 10px;line-height:1.15}
.nw-empty{background:#fff;border:1px solid var(--l);border-radius:0;padding:30px;margin:0 0 40px;color:var(--m)}
.nw-bars ul,.nw-st .nw-bars ul{list-style:none;padding:0;margin:0 0 10px}
.nw-st .nw-bars li{display:grid;grid-template-columns:1fr auto;gap:2px 14px;align-items:baseline;margin:0 0 14px;font-size:16px;line-height:1.35}
.nw-bars .n a{color:inherit;text-decoration:none}.nw-bars .n a:hover{text-decoration:underline}
.nw-bars .v{font-weight:700;font-variant-numeric:tabular-nums;text-align:right}.nw-bars .v small{font-weight:400;font-size:13.5px;color:#56606A;margin-left:8px}
.nw-bars .t{grid-column:1/-1;display:block;height:12px;background:#F4EFE8}.nw-bars .t i{display:block;height:12px;background:#23262B;border-radius:0 4px 4px 0}
.nw-bars .hi .t i{background:#F47B20}
.nw-st .nw-bars h3{margin:0 0 12px;font-size:19px}.nw-st .nw-cap{font-size:13.5px;line-height:1.45;color:#56606A;margin:0 0 18px}
.nw-two{display:grid;grid-template-columns:1fr 1fr;gap:14px 36px;margin:0 0 8px}
.nw-big{gap:12px;margin:4px 0 12px}.nw-big>div{background:#F7F3ED;padding:20px 22px}.nw-big>.hi{background:#23262B;color:#fff}
.nw-big b{display:block;font-family:Fraunces,Georgia,serif!important;font-weight:500;font-size:clamp(28px,5vw,42px);line-height:1.1}.nw-big span{display:block;font-size:15px;line-height:1.4;margin-top:6px}
@media (max-width:600px){.nw-two:not(.nw-big){grid-template-columns:1fr}.nw-big{gap:8px}.nw-big>div{padding:16px 14px}}
@media (max-width:900px){.nw-lead{grid-template-columns:1fr;padding:24px}.nw-hl{border-left:0;padding-left:0;border-top:1px solid var(--l)}.nw-arc{grid-template-columns:1fr 1fr}}
@media (max-width:600px){.nw-w{padding:0 18px}.nw-n{padding:0 18px}.nw-hero{padding:22px 0 18px}.nw-hero p{font-size:17px}.nw-lead{border-radius:0;padding:20px}
.nw-arc{grid-template-columns:1fr}.nw-cta{padding:24px;border-radius:0}.nw-cta div:last-child{width:100%}.nw-cta .nw-btn{flex:1;text-align:center;white-space:nowrap;padding:13px 12px;font-size:15px}
.nw-sum{font-size:17.5px}.nw-st p,.nw-st li{font-size:16.5px}.nw-toc{flex-wrap:nowrap;overflow-x:auto;margin-right:-18px;padding-right:18px;scrollbar-width:none}.nw-toc li{flex:none}.nw-pn{flex-direction:column}
.nw-img{border-radius:0;aspect-ratio:3/2}.nw-facts{grid-template-columns:1fr 1fr;gap:10px}.nw-fact{padding:12px 13px}.nw-fact b{font-size:21px}.nw-st .nw-rel{grid-template-columns:1fr}
.nw-t thead{display:none}.nw-t,.nw-t tbody,.nw-t tr,.nw-t td{display:block;width:100%}.nw-t tr{padding:12px 14px;border-top:1px solid var(--l)}.nw-t tr:first-child{border-top:0}
.nw-t td{border:0;padding:3px 0}.nw-t td:first-child{font-size:16.5px;color:var(--b);padding-bottom:6px}.nw-t td:not(:first-child)::before{content:attr(data-h);display:block;font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--m)}}
.nw-toc::-webkit-scrollbar{display:none}
.nw .nw-rh{margin:30px 0 36px;padding:20px 22px 18px;border:1px solid #d5dce3;border-radius:12px;background:#f6f8fa;max-width:780px;box-sizing:border-box}
.nw-rh *{visibility:hidden}
.nw-rh .ae-nr-k{font-size:12px;line-height:1.2;font-weight:600;letter-spacing:.12em;text-transform:uppercase;margin:0 0 14px}
.nw-rh .ae-nr-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.nw-rh .ae-nr-t{border:1px solid #e1e6eb;border-radius:10px;padding:14px 16px 13px}
.nw-rh .ae-nr-t b{display:block;font-size:30px;line-height:1.1;font-weight:600;margin:0 0 8px}
.nw-rh .ae-nr-t span{display:block;font-size:15px;line-height:1.4}
.nw-rh .ae-nr-t small{display:block;font-size:13px;line-height:1.45;margin-top:3px}
.nw-rh .ae-nr-f{font-size:13px;line-height:1.55;margin:16px 0 0}
@media (max-width:640px){.nw .nw-rh{padding:16px 16px 14px;margin:24px 0 30px}.nw-rh .ae-nr-g{grid-template-columns:1fr;gap:10px}.nw-rh .ae-nr-t{display:grid;grid-template-columns:88px 1fr;column-gap:12px;align-items:center;padding:12px 14px}.nw-rh .ae-nr-t b{grid-row:1 / span 2;font-size:26px;margin:0}.nw-rh .ae-nr-t span,.nw-rh .ae-nr-t small{grid-column:2;margin:0}}
#ae-news-rate:not([hidden])+.nw-rh{display:none}
.nw:has(#ae-news-rate:not([hidden])) .nw-rh{display:none}
.nw-tabs{margin:0 0 18px;border-bottom:1px solid var(--l)}.nw-tabs ul{list-style:none;margin:0;padding:0;display:flex;gap:4px 26px;flex-wrap:wrap}
.nw-tabs a{display:inline-block;padding:10px 0 12px;font-weight:600;font-size:15.5px;color:var(--m);text-decoration:none;border-bottom:3px solid transparent;margin-bottom:-1px}
.nw-tabs a:hover{color:var(--i)}.nw-tabs a[aria-current]{color:var(--i);border-bottom-color:#F47B20}
.nw-find{display:flex;gap:10px;max-width:640px;margin:0 0 18px}.nw-find input{flex:1 1 auto;min-width:0;font:inherit;font-size:16px;padding:13px 14px;border:1.5px solid #C6CDD4;border-radius:0;background:#fff;color:var(--i)}
.nw-find input:focus{outline:0;border-color:var(--i);box-shadow:0 0 0 3px rgba(35,38,43,.15)}
.nw-chips{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.nw-chips a{display:inline-block;font-size:14px;font-weight:600;background:#fff;border:1px solid var(--l);padding:7px 13px;color:var(--i);text-decoration:none;line-height:1.2}
.nw-chips a:hover{border-color:var(--i)}.nw-chips a[aria-current]{background:var(--i);border-color:var(--i);color:#fff}
.nw-topics{display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap;margin:0 0 34px}
.nw-fl{font-size:11.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--m);min-width:64px}
.nw-filters{background:#fff;border:1px solid var(--l);padding:16px 18px;margin:0 0 16px;display:grid;gap:12px}
.nw-frow{display:flex;gap:8px 14px;align-items:baseline}.nw-frow .nw-chips{flex:1}
.nw-count{color:var(--m);font-size:15px;margin:0 0 6px}.nw-jump{font-size:14.5px;color:var(--m);margin:0 0 10px}
.nw h2.nw-month,.nw h2.nw-sec{font-family:var(--sf)!important;font-weight:400;font-size:28px;line-height:1.2;margin:26px 0 14px;letter-spacing:-.012em;color:var(--b)}
.nw-sechd h2.nw-sec{margin:0 0 14px}
.nw-arc .nw-d{display:block;font-size:13px;color:var(--m);margin-top:10px}
.nw-rband{margin:0 0 44px}.nw-rgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.nw-rcard{display:block;background:#fff;border:1px solid var(--l);padding:22px;text-decoration:none;color:var(--i)!important;height:100%}
.nw-rcard:hover{border-color:var(--b)}.nw-rcard b{display:block;font-family:var(--sf)!important;font-weight:400;font-size:23px;line-height:1.2;margin:6px 0 8px}.nw-rcard span:last-child{display:block;color:var(--m);font-size:15px;line-height:1.5}
.nw-rcard.dark{background:#23262B;border-color:#23262B;color:#fff!important}.nw-rcard.dark .nw-k{color:#F47B20}.nw-rcard.dark span:last-child{color:#D5D7DA}
.nw-rep-card{display:grid;grid-template-columns:200px 1fr;gap:28px;background:#fff;border:1px solid var(--l);padding:28px;margin:0 0 40px;align-items:start}
.nw-rep-card h2{font-size:clamp(25px,3vw,34px);line-height:1.15;margin:6px 0 10px}.nw-rep-card p{margin:0 0 14px;color:var(--m);font-size:16.5px}
.nw-rep-cover{background:#23262B;color:#fff;aspect-ratio:3/4;padding:18px;display:flex;flex-direction:column;justify-content:space-between}
.nw-rep-cover span{font-family:var(--sf)!important;font-size:20px;line-height:1.15}.nw-rep-cover u{display:flex;gap:8px;align-items:flex-end;height:45%;text-decoration:none}.nw-rep-cover s{flex:1;background:#F47B20;text-decoration:none}
.nw-past{margin-top:6px}.nw-past summary{cursor:pointer;font-weight:600;color:var(--i)}.nw-past ul{margin:10px 0 0;padding-left:20px}.nw-past li{margin:4px 0;font-size:15px}
.nw-tools{list-style:none;margin:0 0 44px;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.nw-tools a{display:block;height:100%;background:#fff;border:1px solid var(--l);padding:18px;text-decoration:none;color:var(--i)}.nw-tools a:hover{border-color:var(--b)}
.nw-tools b{display:block;font-size:17px;margin-bottom:6px}.nw-tools span{display:block;font-size:14.5px;color:var(--m);line-height:1.5}
.nw-view{background:#FFF6EE;border-left:3px solid #F47B20;padding:14px 18px;margin:0 0 22px}.nw-view b{display:block;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;margin-bottom:4px}.nw-view p{margin:0;font-size:16px}
.nw-sub .nw-opts{border:0;margin:0;padding:0;flex:1 1 100%;display:grid;grid-template-columns:1fr 1fr;gap:8px 20px}
.nw-opts label{display:flex;gap:9px;align-items:flex-start;font-size:15.5px;line-height:1.4;cursor:pointer;color:#E2DDD6}.nw-opts label span{color:inherit}.nw-opts input{width:18px;height:18px;margin:2px 0 0;flex:none;accent-color:#23262B}
.nw-opts .nw-town{align-items:center;flex-wrap:wrap}.nw-opts select{font:inherit;font-size:15px;padding:7px 8px;border:1.5px solid #C6CDD4;border-radius:0;background:#fff;color:var(--i);max-width:100%}
.nw-sub .nw-row{flex:1 1 100%;display:flex;gap:10px;flex-wrap:wrap}
@media (max-width:900px){.nw-rgrid{grid-template-columns:1fr}.nw-rep-card{grid-template-columns:120px 1fr;gap:18px;padding:20px}}
@media (max-width:600px){.nw-tabs ul{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-right:-18px;padding-right:18px}.nw-tabs li{flex:none}.nw-tabs ul::-webkit-scrollbar{display:none}
.nw-frow{flex-direction:column;gap:6px}.nw-sub .nw-opts{grid-template-columns:1fr}.nw-rep-card{grid-template-columns:1fr}.nw-rep-cover{display:none}.nw h2.nw-month,.nw h2.nw-sec{font-size:24px}
.nw-find .nw-btn{padding:13px 16px}}
.nw-new{display:inline-block;font-style:normal;background:#F47B20;color:#17191D;font-size:10.5px;letter-spacing:.1em;padding:2px 6px;margin-left:8px;vertical-align:1px}
.nw-share{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 20px}.nw-share .nw-fl{min-width:0;margin-right:4px}
.nw-sh{display:inline-block;font:inherit;font-size:14px;font-weight:600;background:#fff;border:1px solid var(--l);padding:7px 13px;color:var(--i)!important;text-decoration:none!important;cursor:pointer;line-height:1.2}
.nw-sh:hover{border-color:var(--i)}.nw-share a.nw-sh.wa,.nw-share a.nw-sh.wa:visited{background:#1FAF55;border-color:#1FAF55;color:#fff!important}
.nw-quick{background:#fff;border:1px solid var(--l);padding:18px 20px 10px;margin:0 0 26px}.nw-quick>b{display:block;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;margin-bottom:8px}
.nw-quick ol{margin:0;padding-left:22px}.nw-quick li{margin:0 0 10px;font-size:16px;line-height:1.4}.nw-quick a{color:var(--i);text-decoration:none;font-weight:600}.nw-quick a:hover{text-decoration:underline}
.nw-quick a span{display:block;font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--m)}
.nw-townbox{background:#F7F3ED;padding:18px 20px;margin:26px 0}.nw-townbox ul{list-style:none;margin:8px 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:6px 18px}.nw-townbox li{margin:0;font-size:15.5px}.nw-townbox a{font-weight:600}
.nw-next{margin:10px 0 20px}.nw-pop{display:flex;gap:8px 14px;align-items:baseline;margin:0 0 14px;flex-wrap:wrap}
.nw-top{position:fixed;left:18px;bottom:22px;width:44px;height:44px;border-radius:50%;background:#23262B;color:#fff!important;display:flex;align-items:center;justify-content:center;font-size:20px;text-decoration:none!important;z-index:40;opacity:0;pointer-events:none;transform:translateY(10px);transition:opacity .2s,transform .2s;box-shadow:0 4px 14px rgba(0,0,0,.2)}
.nw-top.on{opacity:1;pointer-events:auto;transform:none}
@media (max-width:600px){.nw-townbox ul{grid-template-columns:1fr}.nw-top{left:14px;bottom:16px}}
@media print{.nw-share,.nw-top,.nw-sub,.nw-cta,.nw-next{display:none!important}}
.nw-ask{display:flex;gap:14px 24px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#23262B;color:#fff;padding:20px 22px;margin:18px 0 26px}.nw-ask b{display:block;font-family:var(--sf)!important;font-weight:400;font-size:22px;line-height:1.2;color:#fff}.nw-ask span{display:block;color:#D5D7DA;font-size:15px;line-height:1.45;margin-top:4px;max-width:440px}.nw-ask .nw-btn{background:#F47B20;border-color:#F47B20;color:#17191D!important}
@media print{.nw-ask{display:none!important}}
</style>`;

// ---------- photos and the "Rates today" space, sent in the first HTML ----------
// Until 23 Dec 2026 the main site's shared script (/_po2/b1sdwxs0..., "News pages come from the news Worker") added the
// photos and the classes nx / nx-a after the page had been drawn, and the data script (/ae-data/site.js) then pushed the
// "Rates today" box in under the intro, so the text jumped. The photos are now printed here, chosen exactly as that
// script chooses them (same table, same order), and the wrapper carries nx or nx-a from the start, which makes the script
// leave the page alone. IF THE PHOTO TABLE IN THAT SCRIPT CHANGES, CHANGE IT HERE TOO.
const NX_P = { stoke: "1584132214649-86e5d5f185c9", birmingham: "1719669753130-38c2245c014b", solihull: "1697055783300-c9b593501aa7", coventry: "1597585444434-9d80cad08290", wolverhampton: "1706608936557-58e29826a511", walsall: "1653478344992-f6766a5c985f", staffordshire: "1629845964841-7e4287c36c71", warwick: "1698515497507-31ea92e47607", lichfield: "1775883513933-c497c933821d", sutton: "1642193928196-5d6f07892e53", leamington: "1771153607888-b144a86a2d8f", house: "1732721176814-c0bc82db3971", street: "1632301820155-d76aeaab01a5", terrace: "1562235366-71082ae38803", estate: "1642799829852-4049c0a74d97", newroad: "1703634869882-a5743664565a", doors: "1779372371965-25140f06eecb", keys: "1737442886747-9fb768b96ed2", door: "1607900840367-a83dcd63296d", row: "1732721176808-e01cde012bc9", bay: "1595751100377-9954f1f99bad", aerial: "1790685648282-50377b02785e", doors2: "1776109205025-e8ed7f730ad0", brickst: "1780554193584-2e4da0bd7b36", green2: "1716318984742-99284700aea7", brum1: "1741846562658-833add670241", brum2: "1784641337381-c51243c1e36c", brum3: "1610818648166-c25a926453fb", culdesac: "1783858825531-cbd863fc4839", hillrow: "1762523454393-517bd0d99729" };
const NX_T = [[/stoke|burslem|hanley|longton|tunstall|fenton/i, "stoke"], [/birmingham/i, "birmingham"], [/solihull/i, "solihull"], [/coventry/i, "coventry"], [/wolverhampton/i, "wolverhampton"], [/walsall/i, "walsall"], [/lichfield/i, "lichfield"], [/sutton/i, "sutton"], [/leamington/i, "leamington"], [/warwick/i, "warwick"], [/stafford/i, "staffordshire"],
  [/auction/i, "row"], [/landlord|rent|let/i, "terrace"], [/mortgage|lend/i, "keys"], [/interest|rate|bank/i, "doors"], [/price/i, "brickst"], [/market|survey/i, "aerial"], [/rule|law|tax|budget/i, "door"]];
const NX_R = ["estate", "bay", "doors2", "newroad", "terrace", "row", "culdesac", "brum2", "green2"];
export const nxKey = (t, n) => { for (const [re, k] of NX_T) if (re.test(t)) return k; return NX_R[(n || 0) % NX_R.length]; };
// The photo host is asked for the size drawn: each kind of photo says how wide its box is (sizes) and offers a list of
// widths. No width and height attributes: the site's styles hold the space with aspect-ratio.
const NX_KIND = {
  lead: { ws: [800, 1200, 1600, 2000], src: 1200, sizes: "(max-width:900px) 100vw, 600px" },                      // big photo beside the lead story on /news
  top: { ws: [640, 960, 1280, 1600, 2000], src: 1280, sizes: "(max-width:780px) 100vw, 732px" },                  // photo at the top of an edition
  hl: { ws: [360, 480, 600, 800, 1200], src: 800, sizes: "(max-width:900px) 46vw, 360px", lazy: true },           // "In this week's news": two to a row on phones
  card: { ws: [360, 480, 600, 800, 1200], src: 800, sizes: "(max-width:600px) 100vw, (max-width:900px) 46vw, 360px", lazy: true }, // guide and edition cards
};
export function nxImg(k, cls, kind, eager) {
  const o = NX_KIND[kind], u = "https://images.unsplash.com/photo-" + NX_P[k] + "?q=72&auto=format&fit=crop&w=";
  return `<img class="${cls}" alt="" sizes="${o.sizes}" srcset="${o.ws.map((w) => `${esc(u + w)} ${w}w`).join(", ")}" src="${esc(u + o.src)}"${o.lazy && !eager ? ' loading="lazy"' : ""}${kind === "lead" || kind === "top" ? ' fetchpriority="high"' : ""}>`;
}
// A guide's own photo (the address in its file): the same picture at smaller widths for smaller screens. Only for the
// photo host's addresses that carry w= (and h=, which is scaled with it); any other address is used as it is.
export function ownImgSet(url) {
  const m = /^https:\/\/images\.unsplash\.com\/[^?\s]+\?(?:[^\s]*&)?w=(\d+)(?:&|$)/.exec(url);
  if (!m) return "";
  const w0 = +m[1], h = /[?&]h=(\d+)(?:&|$)/.exec(url);
  const at = (w) => url.replace(/([?&])w=\d+/, "$1w=" + w).replace(/([?&])h=\d+/, (x, a) => a + "h=" + Math.round((+h[1] * w) / w0));
  const ws = [640, 960, 1280].filter((w) => w < w0);
  if (!ws.length) return "";
  return ` srcset="${[...ws.map((w) => `${esc(at(w))} ${w}w`), `${esc(url)} ${w0}w`].join(", ")}" sizes="(max-width:780px) 100vw, 732px"`;
}
// The space for the "Rates today" box. The data script adds the real box straight after the intro paragraph once the
// rates have arrived; this holder sits in the same place with the same shape (same words, hidden, so the lines wrap the
// same at every width) and gives way the moment the real box shows. It is printed only on pages the data script would
// add the box to (the news front page and editions whose text talks about rates): keep RATE_RE the same as its test.
// If the real box never comes (the rates could not be fetched), the holder is taken away a few seconds after loading.
const RATE_RE = /interest rate|base rate|bank rate|bank of england|mortgage rate/i;
const textOf = (html) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const rhTile = (b, s, sm) => `<div class="ae-nr-t"><b>${b}</b><span>${s}</span><small>${sm}</small></div>`;
// The mortgage tiles name the month of the figures, which runs about six weeks behind today: the holder uses the same
// kind of words so its lines break where the real ones do.
const rateHoldHtml = (now = Date.now()) => { const mo = new Date(now - 45 * DAY).toLocaleDateString("en-GB", { ...LON, month: "long", year: "numeric" }) + ", 75% loan to value";
  return `<div class="ae-nr nw-rh" aria-hidden="true"><div class="ae-nr-k">Rates today</div><div class="ae-nr-g">${rhTile("0%", "Bank of England base rate", "Since the last decision") + rhTile("0%", "Typical 2-year fixed mortgage", mo) + rhTile("0%", "Typical 5-year fixed mortgage", mo)}</div><div class="ae-nr-f">Next Bank of England decision: to be confirmed. Updated automatically from the Bank of England. Figures in older editions are as they were that week.</div></div><noscript><style>.nw-rh{display:none}</style></noscript>`; };
const rateHold = (html) => (RATE_RE.test(textOf(html)) ? rateHoldHtml() : "");
const RATE_JS = `<script>(function(){var h=document.querySelector(".nw-rh");if(!h)return;function go(){setTimeout(function(){var b=document.getElementById("ae-news-rate");if(!b||b.hidden||b.offsetHeight)h.remove()},6000)}if(document.readyState==="complete")go();else addEventListener("load",go)})();</script>`;

// ---------- pages ----------
const crumb = (items) => `<nav class="nw-crumb" aria-label="Breadcrumb">${items.map(([t, h]) => (h ? `<a href="${h}">${esc(t)}</a>` : `<span style="margin:0;color:#1E2328">${esc(t)}</span>`)).join("<span>/</span>")}</nav>`;
const weekLabel = (ed) => `Week ending ${longDate(ed.week_ending)}`;
const ctaBox = (h, p) => `<div class="nw-cta"><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>
<div><a class="nw-btn gold" href="/sell#form">Free valuation</a><a class="nw-btn line" href="${WA}">WhatsApp us</a></div></div>`;
const cta = ctaBox("Thinking of selling?", "Get a free, no-obligation valuation from a local agent who answers on WhatsApp.");
const ORG = { "@type": "Organization", name: "Assured Estates", url: "https://assuredestates.co.uk" };
const ORG_FULL = { "@type": "RealEstateAgent", "@id": "https://assuredestates.co.uk/#organization", name: "Assured Estates", url: "https://assuredestates.co.uk", telephone: "+44 121 815 0208", email: "enquiries@assuredestates.co.uk" };

// Light inline markup used inside guide text: **bold** and [words](/site-path or https://link).
export function inline(s) {
  let h = esc(s);
  h = h.replace(/\*\*([^*]+?)\*\*/g, "<b>$1</b>");
  h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
    const url = u.replace(/&amp;/g, "&");
    if (/^\/(?!\/)[A-Za-z0-9\-/#?=&._]*$/.test(url)) return `<a href="${esc(url)}">${t}</a>`;
    if (/^https:\/\/[^\s"<>]+$/.test(url)) return `<a href="${esc(url)}" target="_blank" rel="noopener">${t}</a>`;
    return t;
  });
  return h;
}
const plain = (s) => String(s).replace(/\*\*([^*]+?)\*\*/g, "$1").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1");
const secId = (s, i) => s.id || plain(s.heading).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "part-" + (i + 1);
const words = (a) => [a.summary, ...a.sections.flatMap((s) => [s.heading, ...s.blocks.flatMap((b) => b.p || b.note || b.list || b.steps || (b.table ? [...b.table.head, ...b.table.rows.flat()] : []))]), ...(a.faq || []).flatMap((f) => [f.q, f.a])]
  .join(" ").split(/\s+/).filter(Boolean).length;
const short = (t) => (t.length > 44 ? t.slice(0, 42).replace(/\s+\S*$/, "") + "…" : t);

// Weekly market report: bar charts and pairs of big figures. A block that has them also carries a plain
// p or list saying the same thing, which is what older code (and the word count) uses.
const isBars = (c) => c && Array.isArray(c.rows) && c.rows.length > 0 && c.rows.every((r) => r && typeof r.label === "string" && typeof r.text === "string" && Number.isFinite(r.value));
function barChart(c) {
  const top = Number.isFinite(c.max) ? c.max : Math.max(...c.rows.map((r) => r.value));
  const name = (r) => (/^\/(?!\/)[a-z0-9\-/]*$/.test(r.href || "") ? `<a href="${esc(r.href)}">${esc(r.label)}</a>` : esc(r.label));
  return `<div class="nw-bars">${c.title ? `<h3>${esc(c.title)}</h3>` : ""}<ul>${c.rows.map((r) => `<li${r.hi ? ' class="hi"' : ""}><span class="n">${name(r)}</span><span class="v">${esc(r.text)}${r.note ? `<small>${esc(r.note)}</small>` : ""}</span><span class="t" aria-hidden="true"><i style="width:${Math.max(2, Math.min(100, Math.round(1000 * r.value / top) / 10))}%"></i></span></li>`).join("")}</ul>${c.note ? `<p class="nw-cap">${esc(c.note)}</p>` : ""}</div>`;
}
function block(b) {
  if (Array.isArray(b.bars) && b.bars.length && b.bars.every(isBars)) return b.bars.length > 1 ? `<div class="nw-two">${b.bars.map(barChart).join("")}</div>` : barChart(b.bars[0]);
  if (Array.isArray(b.stats) && b.stats.length) return `<div class="nw-two nw-big">${b.stats.map((x) => `<div${x.hi ? ' class="hi"' : ""}><b>${esc(x.value)}</b><span>${esc(x.label)}</span></div>`).join("")}</div>${b.note_text ? `<p class="nw-cap">${esc(b.note_text)}</p>` : ""}`;
  if (b.p) return `<p>${inline(b.p)}</p>`;
  if (b.list) return `<ul>${b.list.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`;
  if (b.steps) return `<ol class="nw-steps">${b.steps.map((x) => `<li>${inline(x)}</li>`).join("")}</ol>`;
  if (b.note) return `<div class="nw-you"><b>${esc(b.title || "Good to know")}</b><p>${inline(b.note)}</p></div>`;
  if (b.table) {
    const t = b.table;
    return `<div class="nw-tw"><table class="nw-t"><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => `<td data-h="${esc(t.head[i])}">${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  return "";
}

function articleHtml(row, banner = "", extra = {}) {
  const a = row.art;
  const pubDay = row.published_at ? msDay(row.published_at) : null;
  const modDay = row.published_at && row.updated_at && row.updated_at - row.published_at > DAY ? msDay(row.updated_at) : null;
  const mins = Math.max(a.report ? 1 : 2, Math.round(words(a) / 220));
  const facts = a.key_facts && a.key_facts.length ? `<div class="nw-facts">${a.key_facts.map((f) => `<div class="nw-fact"><b>${esc(f.value)}</b><span>${esc(f.label)}</span>${f.note ? `<small>${esc(f.note)}</small>` : ""}</div>`).join("")}</div>` : "";
  const secs = a.sections.map((s, i) => ({ ...s, _id: secId(s, i) }));
  const toc = secs.length > 3 && !a.report ? `<p class="nw-tocl">In this ${kindOf(a) === "guide" ? "guide" : kindOf(a) === "research" ? "report" : kindOf(a) === "local" ? "article" : "update"}</p><ul class="nw-toc">${secs.map((s) => `<li><a href="#${esc(s._id)}">${esc(short(plain(s.heading)))}</a></li>`).join("")}${a.faq && a.faq.length ? `<li><a href="#questions">Questions</a></li>` : ""}</ul>` : "";
  const body = secs.map((s, i) => `<section class="nw-st" id="${esc(s._id)}"><h2>${esc(plain(s.heading))}</h2>${s.blocks.map(block).join("")}</section>${i === 2 && secs.length > 4 && kindOf(a) !== "company" ? MID_ASK : ""}`).join("");
  const faq = a.faq && a.faq.length ? `<section class="nw-st nw-faq" id="questions"><h2>Common questions</h2>${a.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${inline(f.a)}</p>`).join("")}</section>` : "";
  const rel = a.related && a.related.length ? `<section class="nw-st" id="related"><h2>${a.report || kindOf(a) !== "guide" ? "More to explore" : "Related guides"}</h2><ul class="nw-rel">${a.related.map((r) => `<li><a href="${esc(r.href)}">${esc(r.title)}</a></li>`).join("")}</ul></section>` : "";
  const src = `<section class="nw-st" id="sources"><h2>Sources</h2><ul class="nw-srcl">${(a.sources || []).map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener nofollow">${esc(x.name)}</a>${x.date ? ` (${shortDate(x.date)})` : ""}</li>`).join("")}</ul></section>`;
  const area = a.area || "Staffordshire and the Midlands", kind = kindOf(a);
  const parent = PARENT[kind];
  const kick = kind === "company" ? "Our news" : a.report ? a.category : kind === "research" ? "Research" : kind === "local" ? a.category || "Local news" : "Local guide";
  const view = a.opinion ? `<div class="nw-view" role="note"><b>Our view</b><p>Parts of this ${a.report || kind === "research" ? "report" : "article"} give our opinion of what may happen next. It is our view, not a forecast we can promise: prices and rates can move either way, and no one can guarantee what the market will do.</p></div>` : "";
  return `<div class="nw-n">${crumb([["Home", "/"], ["News and research", "/news"], parent, [short(a.title), ""]])}${banner}
<article class="nw-art${a.report ? " nw-rep" : ""}"><span class="nw-k" style="display:block;margin-top:26px">${esc(kick)}${kind === "company" ? "" : ` · ${esc(area)}`}</span><h1>${esc(a.title)}</h1>
<p class="nw-meta">By the Assured Estates team${pubDay ? ` · Published ${esc(longDate(pubDay))}` : ""}${modDay ? ` · Updated ${esc(longDate(modDay))}` : ""} · ${mins} min read</p>
${extra.share ? shareBar(extra.url, a.title, "top") : ""}<p class="nw-sum">${inline(a.summary)}</p>${view}
${a.image ? `<img class="nw-img"${ownImgSet(a.image.url)} src="${esc(a.image.url)}" alt="${esc(a.image.alt)}" width="1280" height="720" loading="eager" fetchpriority="high">` : nxImg(nxKey(a.title, 0), "nw-img nx-top", "top")}
${a.report && row.published_at ? `<p><a class="nw-btn" href="/news/${esc(a.slug)}.pdf" rel="nofollow" data-umami-event="Market report download">Download as a one-page PDF</a></p>` : ""}${facts}${toc}${body}${faq}${townBox(a.area)}${rel}${extra.share ? shareBar(extra.url, a.title, "end") : ""}${a.sources && a.sources.length ? src : ""}
<p class="nw-note">${kind === "local" ? "This article is our own summary of local news, written from the sources listed, and is general information, not legal, tax or financial advice. Plans and dates can change, so please check the source before relying on them." : `This ${a.report || kind === "research" ? "report" : kind === "company" ? "update" : "guide"} is general information about property in England, not legal, tax or financial advice. Figures come from the sources listed and were correct when we wrote it.`} Please speak to a qualified professional about your own circumstances.</p></article>
</div><div class="nw-w">${extra.next || ""}${ctaBox(`Selling in ${a.area || "Staffordshire or the Midlands"}?`, "Get a free, no-obligation written valuation within 72 hours of our visit. Every fee is set out in writing before you sign, with nothing to pay upfront.")}</div>`;
}

// The one-page PDF of a weekly market report (reports/<slug>.pdf beside index.json). /news/market-report.pdf is always the
// newest published one: the header button on every page points there. Nothing published yet: the News page.
async function reportPdf(env, req, slug) {
  const row = slug ? await getArt(env, slug) : (await publishedArts(env)).find((x) => x.art.report);
  if (!row || row.status !== "published" || !row.art.report) return slug ? notFound(env, req) : Response.redirect(origin(env, req) + "/news", 302);
  const file = await fetch(env.FEED_URL.replace(/[^/]*$/, "") + "reports/" + row.slug + ".pdf", { headers: { "user-agent": "assured-news" }, cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!file.ok) return Response.redirect(origin(env, req) + "/news/" + row.slug, 302);
  return new Response(file.body, { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="assured-estates-${row.slug}.pdf"`, "cache-control": "public, max-age=300", "x-robots-tag": "noindex" } });
}
async function articlePage(env, req, slug) {
  const url = new URL(req.url);
  const row = await getArt(env, slug);
  if (!row) return notFound(env, req);
  const base = origin(env, req);
  if (row.status !== "published") {
    if (!(await okSig(env, "preview:art:" + slug, url.searchParams.get("k")))) return notFound(env, req);
    const [pub, hold] = await Promise.all([actionUrl(env, base, slug, "publish"), actionUrl(env, base, slug, "hold")]);
    const state = row.status === "held" ? `<b>On hold.</b> This guide is not on the website and won't go live until you press Publish now.`
      : row.publish_at == null ? `<b>Preview.</b> This guide isn't on the website yet. It goes live when you press Publish now.`
      : `<b>Preview.</b> This guide isn't on the website yet. It goes live by itself on <b>${esc(when(row.publish_at))}</b> unless you press Hold.`;
    const canHold = row.status === "pending" && row.publish_at != null;
    const banner = `<div class="nw-banner">${state}<div class="row"><a class="nw-btn" href="${pub}">Publish now</a>${canHold ? `<a class="nw-btn warn" href="${hold}">Hold</a>` : ""}</div></div>`;
    return render(env, req, `Preview: ${row.art.title}`, articleHtml(row, banner), { noindex: true });
  }
  const a = row.art, path = "/news/" + slug, link = base + path;
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": kindOf(a) === "local" ? "NewsArticle" : "Article", "@id": link + "#article", headline: a.title.slice(0, 110), description: a.description, inLanguage: "en-GB",
      datePublished: new Date(row.published_at).toISOString(), dateModified: new Date(modified(row)).toISOString(),
      author: ORG_FULL, publisher: ORG_FULL, mainEntityOfPage: link, ...(a.image ? { image: a.image.url } : {}),
      ...(a.area ? { about: { "@type": "Place", name: a.area } } : {}), ...(a.keyword ? { keywords: a.keyword } : {}) },
    { "@type": "BreadcrumbList", itemListElement: [["Home", base + "/"], ["News and research", base + "/news"], [PARENT[kindOf(a)][0], base + PARENT[kindOf(a)][1]], [a.title, link]]
      .map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
    ...(a.faq && a.faq.length ? [{ "@type": "FAQPage", mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })) }] : []),
  ] };
  const { items } = await allData(env);
  return render(env, req, `${a.seo_title || a.title} | Assured Estates`, articleHtml(row, "", { share: true, url: link, next: readNext(items, path) }), { path, desc: a.description, ogTitle: a.title, article: true, image: a.image && a.image.url, ld, tailJs: HELP_JS });
}

// eager: how many of the first cards are on the first screen (their photos are not left until the reader scrolls).
const guideCards = (rows, eager = 0) => `<ul class="nw-arc">${rows.map((r, i) => { const k = r.art.area || r.art.category || "Local guide"; return `<li><a href="/news/${r.slug}">${nxImg(nxKey(k, i + 1), "nx-img", "card", i < eager)}<span class="nw-k">${esc(k)}${newTag(r.published_at)}</span><b>${esc(r.art.title)}</b><span class="s">${esc(r.art.description)}</span>${cardMeta(r.published_at, Math.max(2, Math.round(words(r.art) / 220)))}</a></li>`; }).join("")}</ul>`;

async function indexPage(env, req) {
  const [{ eds, arts, items }, reports] = await Promise.all([allData(env), reportList(env)]);
  const [latest, ...older] = eds;
  const lead = latest ? `<section class="nw-lead nx-lead"><a class="nx-fig" href="/news/${latest.id}" tabindex="-1" aria-hidden="true">${nxImg("street", "nx-img", "lead")}</a><div><span class="nw-k">Latest · ${esc(weekLabel(latest.ed))}</span>
<h2><a href="/news/${latest.id}">${esc(latest.ed.title)}</a></h2><p>${esc(latest.ed.summary)}</p><a class="nw-btn" href="/news/${latest.id}">Read this week's news</a></div>
<ul class="nw-hl">${latest.ed.stories.map((s) => `<li><a href="/news/${latest.id}#${s.slug}">${nxImg(nxKey(s.category, 0), "nx-img", "hl")}<small>${esc(s.category)}</small>${esc(s.headline)}</a></li>`).join("")}</ul></section>`
    : `<div class="nw-empty">Our first weekly round-up is on its way. Check back soon.</div>`;
  const guideRows = arts.filter((r) => kindOf(r.art) === "guide");
  const research = items.filter((i) => i.type === "research"), company = items.filter((i) => i.type === "company");
  const local = items.filter((i) => i.type === "local");
  const localRow = local.length ? `<div class="nw-sechd"><h2 class="nw-sec">Local news</h2><a href="/news/local">All local news</a></div>${itemCards(local.slice(0, 3))}` : "";
  const rep = reports[0];
  // Research band: the weekly PDF, the newest research piece and the data pages.
  const band = rep || research.length ? `<section class="nw-rband"><div class="nw-sechd"><h2 class="nw-sec">Research and data</h2><a href="/news/research">All research</a></div><div class="nw-rgrid">

${research.slice(0, 1).map((it) => `<a class="nw-rcard" href="${esc(it.href)}"><span class="nw-k">Research</span><b>${esc(it.title)}</b><span>${esc(it.desc)}</span></a>`).join("")}
<a class="nw-rcard" href="/market-reports"><span class="nw-k">Every month</span><b>House price reports</b><span>What homes sold for in 28 towns and counties and 205 postcodes.</span></a>
${research.length ? "" : `<a class="nw-rcard" href="/news/research"><span class="nw-k">Every week</span><b>The Midlands Property Report</b><span>${rep ? esc(rep.title) + ". " : ""}Prices, demand and mortgage costs in eight towns. Free PDF.</span></a>`}
<a class="nw-rcard" href="/local-data"><span class="nw-k">Kept up to date</span><b>Local area facts</b><span>Schools, crime, council tax, broadband and planning for each town.</span></a></div></section>` : "";
  const guides = guideRows.length ? `<div class="nw-sechd"><h2 class="nw-sec">Local guides</h2>${guideRows.length > 6 ? `<a href="/news/guides">All ${guideRows.length} local guides</a>` : ""}</div>${guideCards(guideRows.slice(0, 6))}` : "";
  const shown = guides ? Math.min(guideRows.length, 6) : 0; // the shared script counted the guide cards and these cards as one list
  const ours = company.length ? `<div class="nw-sechd"><h2 class="nw-sec">Our news</h2><a href="/news/company">All our news</a></div>${itemCards(company.slice(0, 3), 0, shown)}` : "";
  const arc = older.length ? `<div class="nw-sechd"><h2 class="nw-sec">Earlier editions</h2><a href="/news/all?type=weekly">Every edition, by month</a></div><ul class="nw-arc">${older.slice(0, 6).map((r, i) => `<li><a href="/news/${r.id}">${nxImg(nxKey(weekLabel(r.ed), shown + 3 + i + 1), "nx-img", "card")}<span class="nw-k">${esc(weekLabel(r.ed))}</span><b>${esc(r.ed.title)}</b>${cardMeta(r.published_at, readMins(edText(r.ed)))}</a></li>`).join("")}</ul>` : "";
  const rest = `${lead}${localRow}${band}${guides}${ours}${arc}${subBox()}${cta}</div>`;
  const hero = `<div class="nw-w">${crumb([["Home", "/"], ["News and research", ""]])}
<div class="nw-hero"><span class="nw-k">Updated every week</span><h1>Property news and research</h1><p>Every week we round up the property news that matters, from house prices and mortgage rates to new rules and auction results, and explain what it means if you're selling in Staffordshire and the Midlands. We also cover local news on new developments, transport, schools and planning.</p>`;
  const hold = rateHold(hero + rest);
  const main = `${hero}${hold}</div>
${tabs("/news")}${searchBox()}<div class="nw-topics"><span class="nw-fl">Browse by topic</span>${topicChips(items)}</div>
${rest}`;
  return render(env, req, "UK property news and research, updated weekly | Assured Estates", main, { path: "/news", nx: "nx", tailJs: hold ? RATE_JS : "",
    desc: "Weekly UK property news, local research and guides: house prices, mortgage rates, new rules and auctions, and what they mean for sellers in Staffordshire and the Midlands.",
    ld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Property news and research", publisher: ORG } });
}

async function guidesPage(env, req) {
  const arts = (await publishedArts(env)).filter((r) => kindOf(r.art) === "guide");
  const base = origin(env, req);
  const main = `<div class="nw-w">${crumb([["Home", "/"], ["News and research", "/news"], ["Local guides", ""]])}
<div class="nw-hero"><span class="nw-k">Staffordshire and the Midlands</span><h1>Local property guides</h1><p>Practical guides for selling in the towns and cities we cover, with local prices, the checks buyers' solicitors make here, and clear advice on timing and costs. New guides every week.</p></div>
${tabs("/news/guides")}${arts.length ? guideCards(arts, 3) : `<div class="nw-empty">Our first local guides are on their way. Check back soon.</div>`}
<p style="margin:0 0 40px">Looking for more? We also have <a href="/guides/">guides on selling, buying and auctions</a> and pages for <a href="/areas">every area we cover</a>.</p>${cta}</div>`;
  return render(env, req, "Local property guides for Staffordshire and the Midlands", main, { path: "/news/guides", nx: "nx",
    desc: "Local guides to selling a home in Stoke-on-Trent, Birmingham, Wolverhampton, Coventry and across Staffordshire and the Midlands: prices, timings, costs and checks.",
    ld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Local property guides", publisher: ORG,
      hasPart: arts.slice(0, 50).map((r) => ({ "@type": "Article", headline: r.art.title, url: `${base}/news/${r.slug}` })) } });
}

function editionHtml(row, prev, next, banner = "", extra = {}) {
  const ed = row.ed;
  const pubDay = row.published_at ? new Date(row.published_at).toISOString().slice(0, 10) : null;
  const stories = ed.stories.map((s, i) => `${i === 3 ? MID_ASK : ""}<section class="nw-st" id="${esc(s.slug)}"><span class="nw-k">${esc(s.category)}</span><h2>${esc(s.headline)}</h2>
${s.paras.map((p) => `<p>${esc(p)}</p>`).join("")}
<div class="nw-you"><b>What it means for you</b><p>${esc(s.for_you)}</p></div>
<p class="nw-src">Source${s.sources.length > 1 ? "s" : ""}: ${s.sources.map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener nofollow">${esc(x.name)}</a>${x.date && ID_RE.test(x.date) ? ` (${shortDate(x.date)})` : ""}`).join("; ")}</p></section>`).join("");
  const up = ed.coming_up && ed.coming_up.length ? `<div class="nw-up"><h3>Coming up</h3><ul>${ed.coming_up.map((c) => `<li>${c.date && ID_RE.test(c.date) ? `<b>${esc(shortDate(c.date))}:</b> ` : ""}${esc(c.text)}</li>`).join("")}</ul></div>` : "";
  const body = `<p class="nw-sum">${esc(ed.summary)}</p>
${nxImg(nxKey(ed.title, 0), "nw-img nx-top", "top")}
<div class="nw-quick"><b>This week in 30 seconds</b><ol>${ed.stories.map((s) => `<li><a href="#${esc(s.slug)}"><span>${esc(s.category)}</span>${esc(s.headline)}</a></li>`).join("")}</ol></div>
${stories}${up}`;
  const pn = prev || next ? `<div class="nw-pn">${prev ? `<a href="/news/${prev.id}">&larr; ${esc(weekLabel(prev.ed))}</a>` : "<span></span>"}${next ? `<a href="/news/${next.id}">${esc(weekLabel(next.ed))} &rarr;</a>` : ""}</div>` : "";
  return `<div class="nw-n">${crumb([["Home", "/"], ["News and research", "/news"], ["Weekly news", "/news/all?type=weekly"], [weekLabel(ed), ""]])}${banner}
<article class="nw-art"><span class="nw-k" style="display:block;margin-top:26px">Property news · ${esc(weekLabel(ed))}</span><h1>${esc(ed.title)}</h1>
<p class="nw-meta">By the Assured Estates team${pubDay ? ` · Published ${esc(longDate(pubDay))}` : ""} · ${readMins(edText(ed))} min read</p>${banner ? "" : rateHold(`${ed.title} ${body} ${subBox()} ${cta}`)}${extra.share ? shareBar(extra.url, ed.title, "top") : ""}
${body}
${extra.share ? shareBar(extra.url, ed.title, "end") : ""}
<p class="nw-note">This round-up is general information, not financial, mortgage or tax advice. Figures come from the sources linked and were correct when we wrote it. Please speak to a qualified adviser about your own circumstances.</p></article>
${pn}</div><div class="nw-w">${extra.next || ""}${subBox()}${cta}</div>`;
}

async function editionPage(env, req, id) {
  const url = new URL(req.url);
  const row = await getEd(env, id);
  if (!row) return notFound(env, req);
  if (row.status !== "published") {
    if (!(await okSig(env, "preview:" + id, url.searchParams.get("k")))) return notFound(env, req);
    const base = origin(env, req);
    const [pub, hold] = await Promise.all([actionUrl(env, base, id, "publish"), actionUrl(env, base, id, "hold")]);
    const state = row.status === "held" ? `<b>On hold.</b> This edition is not on the website and won't go live until you press Publish now.`
      : `<b>Preview.</b> This edition isn't on the website yet. It goes live by itself on <b>${esc(when(row.publish_at))}</b> unless you press Hold.`;
    const banner = `<div class="nw-banner">${state}<div class="row"><a class="nw-btn" href="${pub}">Publish now</a>${row.status === "held" ? "" : `<a class="nw-btn warn" href="${hold}">Hold</a>`}</div></div>`;
    return render(env, req, `Preview: ${row.ed.title}`, editionHtml(row, null, null, banner), { noindex: true });
  }
  const { eds, items } = await allData(env);
  const i = eds.findIndex((r) => r.id === id);
  const pubIso = new Date(row.published_at).toISOString();
  const extra = { share: true, url: `${origin(env, req)}/news/${id}`, next: readNext(items, "/news/" + id) };
  return render(env, req, `${row.ed.title.length > 47 ? row.ed.title : row.ed.title + " | Assured Estates"}`, editionHtml(row, eds[i + 1], eds[i - 1], "", extra), {
    path: "/news/" + id, desc: ((s) => s.length <= 160 ? s : s.slice(0, 160).lastIndexOf(". ") > 80 ? s.slice(0, s.slice(0, 160).lastIndexOf(". ") + 1) : s.slice(0, s.slice(0, 160).lastIndexOf(" ")) + "…")(String(row.ed.summary || "")), article: true, tailJs: RATE_JS + HELP_JS,
    ld: { "@context": "https://schema.org", "@type": "NewsArticle", headline: row.ed.title.slice(0, 110), description: row.ed.summary,
      datePublished: pubIso, dateModified: new Date(modified(row)).toISOString(), author: ORG, publisher: ORG,
      mainEntityOfPage: `${origin(env, req)}/news/${id}` } });
}

async function reviewPage(env, req, id) {
  const url = new URL(req.url);
  const art = !ID_RE.test(id);
  const form = req.method === "POST" ? await req.formData().catch(() => null) : null;
  const a = form ? form.get("a") : url.searchParams.get("a");
  const k = form ? form.get("k") : url.searchParams.get("k");
  const row = art ? await getArt(env, id) : await getEd(env, id);
  const box = (h, p, extra = "") => render(env, req, art ? "Local guides" : "Property news", `<div class="nw-n"><div class="nw-box"><span class="nw-k">${art ? "Local guides" : "Property news"}</span><h1>${h}</h1><p>${p}</p>${extra}</div></div>`, { noindex: true });
  if (!row || !["publish", "hold", ...(art ? ["unpublish"] : [])].includes(a)) return notFound(env, req);
  const title = art ? row.art.title : row.ed.title;
  const thing = art ? "this guide" : "this week's news";
  const what = a + ":" + sigName(id);
  if (req.method === "GET") {
    if (!(await okSig(env, what, k))) return box("That link has expired", "Please use the buttons in the latest email.");
    // Email scanners open links, so the change only happens when a person presses the button.
    const ask = {
      publish: [`Publish ${thing}?`, `Press the button to put <b>${esc(title)}</b> on the website now.`, "Publish it now", ""],
      hold: [`Hold ${thing}?`, `Press the button to keep <b>${esc(title)}</b> off the website until you choose to publish it.`, "Hold it", " warn"],
      unpublish: [`Take ${thing} off the website?`, `Press the button to hide <b>${esc(title)}</b> from the website. You can put it back later with Publish again.`, "Take it off the site", " warn"],
    }[a];
    return box(ask[0], ask[1],
      `<form method="post"><input type="hidden" name="a" value="${a}"><input type="hidden" name="k" value="${esc(k)}"><button class="nw-btn${ask[3]}" type="submit">${ask[2]}</button></form>`);
  }
  // POST: the signature travels in the form.
  if (!(await okSig(env, what, k))) return box("That link has expired", "Please use the buttons in the latest email.");
  const now = Date.now();
  const table = art ? "nw_articles" : "nw_editions", key = art ? "slug" : "id", logId = art ? "guide:" + id : id;
  if (a === "publish") {
    if (row.status !== "published") {
      await env.DB.prepare(`UPDATE ${table} SET status = 'published', published_at = ? WHERE ${key} = ?`).bind(row.published_at || now, id).run();
      await indexNow(env, origin(env, req), ["/news/" + id, ...(art ? ["/news/guides"] : [])]);
    }
    await log(env, logId, "published by button");
    return box("It's live", `<b>${esc(title)}</b> is now on the website.`, `<a class="nw-btn" href="/news/${id}">See it on the site</a>`);
  }
  if (a === "unpublish") {
    if (row.status === "published") {
      await env.DB.prepare("UPDATE nw_articles SET status = 'held' WHERE slug = ?").bind(id).run();
      await log(env, logId, "taken off the site by button");
    }
    const again = await actionUrl(env, origin(env, req), id, "publish");
    return box("Taken off the site", `<b>${esc(title)}</b> is no longer on the website. Tell Claude in the project what to change, or put it back as it is.`, `<a class="nw-btn" href="${again}">Publish again</a>`);
  }
  if (row.status === "published") return box("Already live", `${art ? "This guide" : "This edition"} was already on the website, so it can't be held now. Tell Claude in the project if something needs changing.`, `<a class="nw-btn" href="/news/${id}">See it</a>`);
  await env.DB.prepare(`UPDATE ${table} SET status = 'held' WHERE ${key} = ?`).bind(id).run();
  await log(env, logId, "held by button");
  return box("On hold", `<b>${esc(title)}</b> won't go on the website. Tell Claude in the project what to change, or use Publish now in the email when you're happy.`);
}

// ---------- property news by email ----------
// People sign up on /news, press a button in a confirmation email (so nobody can be signed up by someone else),
// and can stop from a link in every email. Each new edition is sent to the list by the hourly run, a batch at a time.
const SUB_PATHS = new Set(["/news/subscribe", "/news/subscribe/confirm", "/news/unsubscribe"]);
const SUB_BATCH = 25;            // emails per hourly run
const SUB_FRESH = 3 * DAY;       // an edition is only emailed in its first three days
const SUB_HOURLY = 40;           // confirmation emails per hour, across everyone
// Privacy notice (22 Dec 2026): "Weekly news sign-ups that aren't confirmed within 30 days are deleted." A sign-up still
// waiting for its button press is deleted once both its first sign-up (created_at) and its latest confirmation email
// (mail_at; 0 when that email could not be sent) are more than 30 days old, so asking again starts a fresh 30 days.
// This runs on every sign-up, confirm and unsubscribe request (before the row is read, so an old link can't confirm
// it) and in the existing hourly run, so it also happens when nobody signs up. No extra Cron Trigger is needed.
const SUB_PENDING_MAX = 30 * DAY;
export async function dropUnconfirmed(env, now = Date.now()) {
  const r = await env.DB.prepare("DELETE FROM nw_subs WHERE status = 'pending' AND MAX(COALESCE(created_at, 0), COALESCE(mail_at, 0)) < ?")
    .bind(now - SUB_PENDING_MAX).run();
  return (r && r.meta && r.meta.changes) || 0;
}
// Privacy notice (22 Dec 2026): "When you unsubscribe, we keep only a note that you've unsubscribed, so we don't email
// you again." An unsubscribed row keeps only the address, status 'off' and when (off_at); the unsubscribe itself clears
// the rest, and the hourly run clears it from rows that were unsubscribed before this change (no-op once done).
const SUB_OFF_CLEAR = "created_at = NULL, mail_at = NULL, confirmed_at = NULL, last_sent = NULL, prefs = NULL, want = NULL";
export async function trimUnsubscribed(env) {
  const r = await env.DB.prepare(`UPDATE nw_subs SET ${SUB_OFF_CLEAR} WHERE status = 'off' AND (created_at IS NOT NULL OR mail_at IS NOT NULL OR confirmed_at IS NOT NULL OR last_sent IS NOT NULL OR prefs IS NOT NULL OR want IS NOT NULL)`).run();
  await env.DB.prepare("DELETE FROM nw_sent WHERE email IN (SELECT email FROM nw_subs WHERE status = 'off')").run();
  return (r && r.meta && r.meta.changes) || 0;
}
const EMAIL_RE = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const b64u = (t) => btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (t) => { try { return atob(String(t || "").replace(/-/g, "+").replace(/_/g, "/")); } catch (e) { return ""; } };
const subLink = async (env, base, path, act, email) => `${base}${path}?e=${b64u(email)}&k=${await sign(env, act + ":" + email)}`;
// The sign-up box is subBox() (choices) since 25 Dec 2026.
const SUB_LEGAL = "Assured Estates is a trading name of Assured Estates Group Limited, registered in England and Wales, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS.";
const subWrap = (inner, foot) => `<div style="font-family:Arial,Helvetica,sans-serif;color:#23262B;max-width:560px;margin:0 auto;padding:24px">
<p style="margin:0 0 22px;padding:0 0 16px;border-bottom:1px solid #E2DDD6;line-height:1.3;color:#23262B"><span style="font-size:18px;font-weight:bold;letter-spacing:5px">ASSURED</span><br><span style="font-size:15px;letter-spacing:8.4px">ESTATES</span></p>
${inner}
<p style="font-size:13px;color:#5C6067;line-height:1.5;margin:24px 0 0;border-top:1px solid #E2DDD6;padding-top:14px">${foot}</p>
<p style="font-size:12px;color:#5C6067;line-height:1.5;margin:10px 0 0">${SUB_LEGAL}</p></div>`;
async function confirmEmail(env, base, email, prefs, change) {
  const link = await subLink(env, base, "/news/subscribe/confirm", "sub", email);
  const what = andList(prefsWords(prefs));
  return { to: email, subject: change ? "Confirm the change to your emails from Assured Estates" : "Confirm your email for property news from Assured Estates",
    text: `Thanks for asking for ${what}.\n\nPlease confirm your email address here:\n${link}\n\nIf you didn't ask for this, ignore this email and you won't hear from us again.\n\nAssured Estates\n${SUB_LEGAL}`,
    html: subWrap(`<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:26px;line-height:1.2;margin:0 0 12px;color:#23262B">Please confirm your email address</h1>
<p style="font-size:16px;line-height:1.55;margin:0 0 18px">Thanks for asking for ${esc(what)}. Press the button to confirm ${change ? "the change" : "that this is your email address"}.</p>
<p style="margin:0">${mailBtn("Confirm my email", link, "#F47B20")}</p>`, "If you didn't ask for this, ignore this email and you won't hear from us again.") };
}
async function editionEmail(env, base, row, email) {
  const ed = row.ed, read = `${base}/news/${row.id}`, stop = await subLink(env, base, "/news/unsubscribe", "unsub", email);
  return { to: email, subject: ed.title,
    text: `${ed.title}\n\n${ed.summary}\n\n${ed.stories.map((x) => "- " + x.headline).join("\n")}\n\nRead it: ${read}\n\nYou asked for this weekly email on assuredestates.co.uk. To stop it: ${stop}\n\nAssured Estates, 0121 815 0208\n${SUB_LEGAL}`,
    html: subWrap(`<p style="font-size:12px;font-weight:bold;letter-spacing:.14em;text-transform:uppercase;color:#5C6067;margin:0 0 8px">Property news · ${esc(weekLabel(ed))}</p>
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:26px;line-height:1.2;margin:0 0 12px;color:#23262B">${esc(ed.title)}</h1>
<p style="font-size:16px;line-height:1.55;margin:0 0 18px">${esc(ed.summary)}</p>
${ed.stories.map((x) => `<p style="font-size:16px;line-height:1.45;margin:0 0 12px;padding:0 0 12px;border-bottom:1px solid #E2DDD6"><span style="font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:.05em;color:#5C6067">${esc(x.category)}</span><br><a href="${read}#${esc(x.slug)}" style="color:#23262B;font-weight:bold;text-decoration:none">${esc(x.headline)}</a></p>`).join("")}
<p style="margin:18px 0 0">${mailBtn("Read this week's news", read, "#F47B20")}</p>
<p style="font-size:15px;line-height:1.55;margin:8px 0 0">Thinking of selling? <a href="${base}/register" style="color:#B4500B">Book a free valuation</a> or call 0121 815 0208.</p>`,
      `You asked for this weekly email on assuredestates.co.uk. <a href="${stop}" style="color:#B4500B">Stop these emails</a>.`) };
}
async function mailSubscribers(env, base, now) {
  const weekly = await mailWeekly(env, base, now);
  return weekly + (await mailArticles(env, base, now, SUB_BATCH - weekly));
}
async function mailWeekly(env, base, now) {
  const row = parse(await env.DB.prepare("SELECT * FROM nw_editions WHERE status = 'published' ORDER BY id DESC LIMIT 1").first());
  if (!row || !row.published_at || row.published_at < now - SUB_FRESH) return 0;
  const subs = (await env.DB.prepare("SELECT email FROM nw_subs WHERE status = 'active' AND (',' || COALESCE(prefs, 'w') || ',') LIKE '%,w,%' AND (last_sent IS NULL OR last_sent < ?) ORDER BY confirmed_at LIMIT ?").bind(row.id, SUB_BATCH).all()).results || [];
  let sent = 0, failed = 0;
  for (const { email } of subs) {
    if (await sendMail(env, await editionEmail(env, base, row, email))) {
      await env.DB.prepare("UPDATE nw_subs SET last_sent = ? WHERE email = ? AND status = 'active'").bind(row.id, email).run();
      sent++; failed = 0;
    } else if (++failed >= 3) break; // the mail relay is having trouble: try again next hour
  }
  if (sent) await log(env, row.id, "emailed to " + sent + " on the list");
  return sent;
}
async function subscribePage(env, req, p) {
  const url = new URL(req.url), base = origin(env, req), now = Date.now(), post = req.method === "POST";
  try { await dropUnconfirmed(env, now); } catch (e) { console.log("news subs: tidy", String(e && e.message || e)); }
  const box = (h, t, extra = "") => render(env, req, "Property news by email | Assured Estates", `<div class="nw-n"><div class="nw-box"><span class="nw-k">Property news by email</span><h1>${h}</h1><p>${t}</p>${extra}</div></div>`, { noindex: true });
  const back = `<a class="nw-btn" href="/news">Back to the news</a>`;
  if (!post && req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  const form = post ? await req.formData().catch(() => null) : null;
  if (p === "/news/subscribe") {
    if (!post) return Response.redirect(base + "/news#email", 303);
    const from = req.headers.get("origin");
    if (from && from !== base && from !== url.origin) return box("Please try again", "Please use the form on our news page.", back);
    const sent = () => box("Check your inbox", "We've sent a confirmation email to that address, unless it is already on our list with the same choices. Press the button in it to start your emails. If it hasn't arrived in a few minutes, look in your junk folder.", back);
    if (!form) return box("Please try again", "Please use the form on our news page.", back);
    if (form.get("website")) return sent(); // only robots fill in the hidden box
    const email = String(form.get("email") || "").trim().toLowerCase();
    if (email.length > 120 || !EMAIL_RE.test(email)) return box("That email address doesn't look right", "Please go back and check it.", `<a class="nw-btn" href="/news#email">Try again</a>`);
    // Old pages (cached for a few minutes) post no choices at all: that means the weekly news, as it always did.
    const prefs = [...form.keys()].some((k) => k === "w" || k === "r" || k === "a" || k === "t") ? prefsOf(form) : "w";
    if (!prefs) return box("Please choose at least one email", "Tick at least one thing you would like, or pick a town, then sign up again.", `<a class="nw-btn" href="/news#email">Try again</a>`);
    const have = await env.DB.prepare("SELECT status, mail_at, prefs FROM nw_subs WHERE email = ?").bind(email).first();
    if (have && have.status === "active") {
      // Already on the list: a different choice waits until they confirm it from the email; the same choice changes nothing.
      if (samePrefs(have.prefs, prefs) || (have.mail_at || 0) > now - 600000) return sent();
      const busyA = await env.DB.prepare("SELECT COUNT(*) AS n FROM nw_subs WHERE mail_at > ?").bind(now - 3600000).first();
      if (busyA && busyA.n >= SUB_HOURLY) return box("Please try again later", "We've had a lot of sign-ups in the last hour. Please try again a little later.", back);
      await env.DB.prepare("UPDATE nw_subs SET want = ?, mail_at = ? WHERE email = ? AND status = 'active'").bind(prefs, now, email).run();
      await sendMail(env, await confirmEmail(env, base, email, prefs, true));
      return sent();
    }
    if (have && (have.mail_at || 0) > now - 600000) return sent();
    const busy = await env.DB.prepare("SELECT COUNT(*) AS n FROM nw_subs WHERE mail_at > ?").bind(now - 3600000).first();
    if (busy && busy.n >= SUB_HOURLY) return box("Please try again later", "We've had a lot of sign-ups in the last hour. Please try again a little later.", back);
    await env.DB.prepare("INSERT INTO nw_subs (email, status, created_at, mail_at, prefs) VALUES (?, 'pending', ?, ?, ?) ON CONFLICT(email) DO UPDATE SET status = 'pending', created_at = COALESCE(created_at, excluded.created_at), mail_at = excluded.mail_at, prefs = excluded.prefs, want = NULL")
      .bind(email, now, now, prefs).run();
    if (!(await sendMail(env, await confirmEmail(env, base, email, prefs, false)))) {
      await env.DB.prepare("UPDATE nw_subs SET mail_at = 0 WHERE email = ?").bind(email).run();
      return box("Sorry, that didn't work", "We couldn't send the confirmation email just now. Please try again in a few minutes.", `<a class="nw-btn" href="/news#email">Try again</a>`);
    }
    return sent();
  }
  const act = p === "/news/unsubscribe" ? "unsub" : "sub";
  const e = String((form ? form.get("e") : url.searchParams.get("e")) || ""), k = String((form ? form.get("k") : url.searchParams.get("k")) || "");
  const email = unb64u(e);
  const bad = () => box("That link didn't work", "Please use the link in the latest email from us, or sign up again on our news page.", back);
  if (!email || !EMAIL_RE.test(email) || !(await okSig(env, act + ":" + email, k))) return bad();
  const row = await env.DB.prepare("SELECT status, prefs, want FROM nw_subs WHERE email = ?").bind(email).first();
  if (!row) return bad();
  const button = (label, warn) => `<form method="post"><input type="hidden" name="e" value="${esc(e)}"><input type="hidden" name="k" value="${esc(k)}"><button class="nw-btn${warn ? " warn" : ""}" type="submit">${label}</button></form>`;
  if (act === "sub") {
    if (row.status === "active" && row.want) {
      const what = andList(prefsWords(row.want));
      if (!post) return box("Change your emails?", `Press the button and from now on we'll send <b>${esc(email)}</b> ${esc(what)}.`, button("Yes, change my emails"));
      await env.DB.prepare("UPDATE nw_subs SET prefs = want, want = NULL WHERE email = ? AND status = 'active' AND want IS NOT NULL").bind(email).run();
      await log(env, "list", "one address changed its choices");
      return box("Your emails are updated", `From now on we'll send you ${esc(what)}. Every email has a link to stop it.`, back);
    }
    if (row.status === "active") return box("You're on the list", `You'll get ${esc(andList(prefsWords(row.prefs)))} by email.`, back);
    if (row.status !== "pending") return box("Please sign up again", "This address was taken off the list. To get the weekly email again, sign up on our news page.", `<a class="nw-btn" href="/news#email">Sign up</a>`);
    // Email scanners open links, so nothing changes until a person presses the button.
    if (!post) return box("Confirm your email", `Press the button to get ${esc(andList(prefsWords(row.prefs)))} at <b>${esc(email)}</b>.`, button("Yes, sign me up"));
    await env.DB.prepare("UPDATE nw_subs SET status = 'active', confirmed_at = ? WHERE email = ? AND status = 'pending'").bind(now, email).run();
    await log(env, "list", "one address confirmed");
    return box("You're on the list", `Thank you. You'll get ${esc(andList(prefsWords(row.prefs)))} by email, and every email has a link to stop it.`, back);
  }
  if (row.status === "off") return box("You're off the list", "We won't send you our news emails again.", back);
  if (!post) return box("Stop our emails?", `Press the button and we won't send our property news emails to <b>${esc(email)}</b> again.`, button("Stop the emails", true));
  await env.DB.prepare(`UPDATE nw_subs SET status = 'off', off_at = ?, ${SUB_OFF_CLEAR} WHERE email = ?`).bind(now, email).run();
  await env.DB.prepare("DELETE FROM nw_sent WHERE email = ?").bind(email).run();
  await log(env, "list", "one address taken off");
  return box("You're off the list", "We won't send you our news emails again. You can sign up again at any time on our news page.", back);
}


// ---------- news and research hub (25 Dec 2026) ----------
// Four kinds of item share the news pages: weekly editions, local guides, research (an article with "kind": "research",
// or a weekly market report) and our own company news ("kind": "company"). /news shows a little of each, /news/all lists
// everything with topic, town and type filters and a search box, /news/research and /news/company have their own lists.
// Local news (27 Dec 2026): short pieces in our own words on new developments, transport, schools and planning in the
// towns we cover ("kind": "local", with "area" = the town and "category" = Developments, Transport, Schools or Planning).
const kindOf = (a) => (a.kind === "company" ? "company" : a.kind === "local" ? "local" : a.kind === "research" || a.report ? "research" : "guide");
const KIND_NAME = { weekly: "Weekly news", guide: "Local guide", research: "Research", company: "Our news", local: "Local news" };
const PARENT = { company: ["Our news", "/news/company"], research: ["Research and data", "/news/research"], guide: ["Local guides", "/news/guides"], local: ["Local news", "/news/local"] };
// Topics are worked out from each item's category, title and keyword (and each story, for an edition). An article may also
// list "topics" itself, using these keys.
const TOPICS = [
  ["house-prices", "House prices", /house price|sold price|asking price|market update|valuation|prices/i],
  ["selling", "Selling", /\bsell|selling|seller/i],
  ["mortgages", "Mortgages and rates", /mortgage|interest rate|base rate|bank rate|bank of england|lender/i],
  ["auctions", "Auctions", /auction/i],
  ["landlords", "Landlords and renting", /landlord|letting|rent(s|al|ers|ing)?\b|tenant/i],
  ["commercial", "Commercial", /commercial|offices?\b|shops?\b|industrial/i],
  ["new-homes", "New homes and planning", /new homes?|housebuild|planning|new-build|new build|homes plan/i],
  ["rules", "Rules and tax", /\brules?\b|\blaw\b|tax|budget|stamp duty|regulation|register/i],
  ["transport", "Transport", /\btransport|railway|\brail\b|\btrains?\b|\bstation\b|\bmetro\b|\btram|\bHS2\b|bypass|motorway/i],
  ["schools", "Schools", /\bschools?\b|\bcolleges?\b|universit/i],
];
const TOPIC_KEYS = new Set(TOPICS.map((t) => t[0]));
const TOWNS = ["Birmingham", "Stoke-on-Trent", "Wolverhampton", "Coventry", "Solihull", "Walsall", "Stafford", "Staffordshire", "Dudley",
  "Sutton Coldfield", "West Bromwich", "Lichfield", "Tamworth", "Cannock", "Burton upon Trent", "Newcastle-under-Lyme", "Nuneaton", "Rugby",
  "Leamington Spa", "Warwick", "Worcester", "Shrewsbury", "Telford", "Kidderminster", "Bromsgrove", "Redditch"];
const townSlug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const TOWN_BY_SLUG = new Map(TOWNS.map((t) => [townSlug(t), t]));
// "Stafford" must not match inside "Staffordshire"; Burton is often written without "upon Trent".
const townRe = (t) => new RegExp("\\b" + (t === "Burton upon Trent" ? "Burton" : t.replace(/-/g, "[- ]")) + (t === "Stafford" ? "(?!shire)" : "") + "\\b", "i");
const TOWN_RES = TOWNS.map((t) => [townSlug(t), townRe(t)]);
const topicsOf = (text) => TOPICS.filter(([, , re]) => re.test(text)).map(([k]) => k);
const townsOf = (text) => TOWN_RES.filter(([, re]) => re.test(text)).map(([k]) => k);
const artText = (a) => [a.title, a.summary, a.description, ...a.sections.flatMap((s) => [s.heading, ...s.blocks.flatMap((b) => b.p || b.note || b.list || b.steps || (b.table ? b.table.rows.flat() : []))]), ...(a.faq || []).flatMap((f) => [f.q, f.a])].map(plain).join(" ");
const edText = (ed) => [ed.title, ed.summary, ...ed.stories.flatMap((s) => [s.category, s.headline, ...s.paras, s.for_you])].join(" ");
export function itemsOf(eds, arts) {
  const out = [];
  for (const r of eds) {
    const ed = r.ed, tags = ed.stories.map((s) => s.category + " " + s.headline).join(" ");
    out.push({ type: "weekly", href: "/news/" + r.id, title: ed.title, desc: ed.summary, at: r.published_at || 0, kicker: weekLabel(ed), mins: readMins(edText(ed)),
      topics: topicsOf(tags), towns: townsOf(ed.stories.map((s) => s.category).join(" ") + " " + ed.stories.map((s) => s.headline).join(" ")), text: edText(ed) });
  }
  for (const r of arts) {
    const a = r.art, kind = kindOf(a), tagText = [a.category, a.title, a.keyword].filter(Boolean).join(" ");
    const topics = [...new Set([...(Array.isArray(a.topics) ? a.topics.filter((t) => TOPIC_KEYS.has(t)) : []), ...topicsOf(tagText)])];
    out.push({ type: kind, cat: a.category || "", href: "/news/" + r.slug, title: a.title, desc: a.description, at: r.published_at || 0, slug: r.slug,
      kicker: kind === "guide" ? a.area || a.category || "Local guide" : kind === "local" ? [a.category, a.area].filter(Boolean).join(" · ") || "Local news" : KIND_NAME[kind], mins: Math.max(a.report ? 1 : 2, Math.round(words(a) / 220)), topics, towns: townsOf([a.area, a.title].filter(Boolean).join(" ")), text: artText(a) });
  }
  return out.sort((p, q) => q.at - p.at);
}
const monthOf = (ms) => new Date(ms).toLocaleDateString("en-GB", { ...LON, month: "long", year: "numeric" });
const dayLabel = (ms) => new Date(ms).toLocaleDateString("en-GB", { ...LON, day: "numeric", month: "long", year: "numeric" });

// Tabs under the heading of every list page. "here" is the address of the page being shown.
const TABS = [["/news", "Latest"], ["/news/all?type=weekly", "Weekly news"], ["/news/local", "Local news"], ["/news/research", "Research and data"], ["/news/guides", "Local guides"], ["/news/company", "Our news"], ["/news/all", "Browse all"]];
const tabs = (here) => `<nav class="nw-tabs" aria-label="News sections"><ul>${TABS.map(([h, t]) => `<li><a href="${h}"${h === here ? ' aria-current="page"' : ""}>${esc(t)}</a></li>`).join("")}</ul></nav>`;
const searchBox = (q = "", hidden = {}) => `<form class="nw-find" method="get" action="/news/all" role="search"><label class="nw-vh" for="nw-q">Search our news, research and guides</label><input id="nw-q" type="search" name="q" value="${esc(q)}" maxlength="60" placeholder="Search our news and guides" autocomplete="off">${Object.entries(hidden).filter(([, v]) => v).map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`).join("")}<button class="nw-btn" type="submit">Search</button></form>`;
const topicChips = (items) => { const have = new Set(items.flatMap((i) => i.topics)); return `<ul class="nw-chips">${TOPICS.filter(([k]) => have.has(k)).map(([k, t]) => `<li><a href="/news/all?topic=${k}">${esc(t)}</a></li>`).join("")}</ul>`; };
const itemCards = (items, eager = 0, from = 0) => `<ul class="nw-arc">${items.map((it, i) => `<li><a href="${esc(it.href)}">${nxImg(nxKey(it.type === "weekly" ? it.kicker : it.kicker + " " + it.title, from + i + 1), "nx-img", "card", i < eager)}<span class="nw-k">${esc(it.type === "weekly" || it.type === "guide" || it.type === "local" ? it.kicker : KIND_NAME[it.type])}${newTag(it.at)}</span><b>${esc(it.title)}</b><span class="s">${esc(it.desc)}</span>${cardMeta(it.at, it.mins)}</a></li>`).join("")}</ul>`;

// The weekly Midlands Property Report PDFs, newest first, from reports/index.json beside the feed (only those already public).
async function reportList(env, now = Date.now()) {
  if (!env.FEED_URL) return [];
  try {
    const r = await fetch(env.FEED_URL.replace(/[^/]*$/, "") + "reports/index.json", { headers: { "user-agent": "assured-news" }, cf: { cacheTtl: 600, cacheEverything: true } });
    if (!r.ok) return [];
    const j = await r.json();
    return (Array.isArray(j.reports) ? j.reports : []).filter((x) => x && ID_RE.test(x.date || "") && /^[a-z0-9-]+\.pdf$/.test(x.file || "") && typeof x.title === "string" && (!x.from || Date.parse(x.from) <= now));
  } catch (e) { console.log("reports list", String(e)); return []; }
}
async function reportFile(env, req, file) {
  const list = await reportList(env);
  if (!list.some((x) => x.file === file)) return notFound(env, req);
  const r = await fetch(env.FEED_URL.replace(/[^/]*$/, "") + "reports/" + file, { headers: { "user-agent": "assured-news" }, cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!r.ok) return notFound(env, req);
  return new Response(r.body, { headers: { "content-type": "application/pdf", "content-disposition": `inline; filename="assured-estates-${file}"`, "cache-control": "public, max-age=3600", "x-robots-tag": "noindex" } });
}

const allData = async (env) => { const [eds, arts] = await Promise.all([published(env), publishedArts(env)]); return { eds, arts, items: itemsOf(eds, arts) }; };


// ---------- reading helps (26 Dec 2026): reading time, "New" badge, share buttons, read next, town links, back to top ----------
const readMins = (text) => Math.max(2, Math.round(String(text).split(/\s+/).filter(Boolean).length / 220));
const isNew = (at, now = Date.now()) => at && now - at < 3 * DAY;
const cardMeta = (at, mins) => `<small class="nw-d">${at ? esc(dayLabel(at)) : ""}${mins ? ` · ${mins} min read` : ""}</small>`;
const newTag = (at) => (isNew(at) ? `<em class="nw-new">New</em>` : "");
// Share: WhatsApp (our strongest channel), email, copy the link, and the phone's own share sheet where there is one.
const shareBar = (url, title, where) => `<div class="nw-share" data-url="${esc(url)}" data-title="${esc(title)}"><span class="nw-fl">${where === "end" ? "Found this useful? Share it" : "Share"}</span>
<a class="nw-sh wa" style="color:#fff!important;background:#1FAF55!important" href="https://wa.me/?text=${esc(encodeURIComponent(title + " " + url))}" target="_blank" rel="noopener" data-umami-event="News share WhatsApp">WhatsApp</a>
<a class="nw-sh" href="mailto:?subject=${esc(encodeURIComponent(title))}&amp;body=${esc(encodeURIComponent(url))}" data-umami-event="News share email">Email</a>
<button class="nw-sh" type="button" data-copy data-umami-event="News share copy">Copy link</button><button class="nw-sh nw-native" type="button" data-native hidden>More…</button></div>`;
const HELP_JS = `<script>(function(){document.querySelectorAll(".nw-share").forEach(function(b){var u=b.getAttribute("data-url"),t=b.getAttribute("data-title"),c=b.querySelector("[data-copy]"),n=b.querySelector("[data-native]");
if(c)c.addEventListener("click",function(){function ok(){c.textContent="Link copied";setTimeout(function(){c.textContent="Copy link"},2500)}if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,function(){prompt("Copy this link",u)});else prompt("Copy this link",u)});
if(n&&navigator.share){n.hidden=false;n.addEventListener("click",function(){navigator.share({title:t,url:u}).catch(function(){})})}});
var top=document.createElement("a");top.href="#po2-main";top.className="nw-top";top.setAttribute("aria-label","Back to the top");top.innerHTML="&uarr;";document.body.appendChild(top);
var on=false;addEventListener("scroll",function(){var s=scrollY>1600;if(s!==on){on=s;top.classList.toggle("on",s)}},{passive:true});
top.addEventListener("click",function(e){e.preventDefault();scrollTo({top:0,behavior:"smooth"})})})();</script>`;
// Three things to read next: most shared topics and towns, then newest.
function readNext(items, self) {
  const me = items.find((i) => i.href === self);
  if (!me) return "";
  const score = (i) => i.topics.filter((t) => me.topics.includes(t)).length * 2 + i.towns.filter((t) => me.towns.includes(t)).length * 3 + (i.type === me.type ? 1 : 0);
  const pick = items.filter((i) => i.href !== self).map((i) => [score(i), i]).sort((a, b) => b[0] - a[0] || b[1].at - a[1].at).slice(0, 3).map((x) => x[1]);
  return pick.length ? `<section class="nw-next"><div class="nw-sechd"><h2 class="nw-sec">Read next</h2><a href="/news/all">Browse everything</a></div>${itemCards(pick)}</section>` : "";
}
// Town pages we know exist on the main site.
const AGENT_TOWNS = new Set(["birmingham", "stoke-on-trent", "wolverhampton", "coventry", "solihull", "walsall", "stafford"]);
const REPORT_TOWNS = new Set(["birmingham", "bromsgrove", "burton-upon-trent", "cannock", "coventry", "dudley", "kidderminster", "leamington-spa", "lichfield", "newcastle-under-lyme", "nuneaton", "redditch", "rugby", "shrewsbury", "solihull", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield", "tamworth", "telford", "walsall", "west-bromwich", "wolverhampton", "worcester"]);
function townBox(area) {
  const k = area ? townSlug(area) : "";
  if (!TOWN_BY_SLUG.has(k) || !REPORT_TOWNS.has(k)) return "";
  const name = TOWN_BY_SLUG.get(k);
  const links = [[`/house-prices/${k}`, `${name} house prices, street by street`], ...(AGENT_TOWNS.has(k) ? [[`/estate-agents-${k}`, `Selling in ${name} with us`]] : []), [`/news/all?town=${k}`, `All our ${name} news and guides`], ["/local-data", "Schools, crime and council tax"]];
  return `<aside class="nw-townbox"><span class="nw-k">More on ${esc(name)}</span><ul>${links.map(([h, t]) => `<li><a href="${esc(h)}">${esc(t)}</a></li>`).join("")}</ul></aside>`;
}
// A short prompt in the middle of long reads: the instant valuation is the quickest next step for a reader who owns a home.
const MID_ASK = `<aside class="nw-ask"><div><b>What is your home worth today?</b><span>A free instant price range from recent sales near you, then a written valuation within 72 hours of our visit if you want one. Or <a href="/calculators/cost-of-selling-a-house" data-umami-event="News mid-article calculator" style="color:#fff!important;text-decoration:underline">work out what you would walk away with</a>.</span></div><a class="nw-btn" href="/instant-valuation" data-umami-event="News mid-article valuation">Get an instant valuation</a></aside>`;
const POPULAR = ["interest rates", "stamp duty", "flats", "auction", "landlord register", "probate", "Stoke-on-Trent", "Birmingham"];

async function allPage(env, req) {
  const url = new URL(req.url), sp = url.searchParams;
  const type = ["weekly", "local", "guide", "research", "company"].includes(sp.get("type")) ? sp.get("type") : "";
  const topic = TOPIC_KEYS.has(sp.get("topic")) ? sp.get("topic") : "";
  const town = TOWN_BY_SLUG.has(sp.get("town")) ? sp.get("town") : "";
  const q = String(sp.get("q") || "").trim().slice(0, 60);
  const { items } = await allData(env);
  const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1).slice(0, 8);
  const match = (it, skip) => (skip === "type" || !type || it.type === type) && (skip === "topic" || !topic || it.topics.includes(topic)) &&
    (skip === "town" || !town || it.towns.includes(town)) && (!words.length || words.every((w) => (it.title + " " + it.desc + " " + it.text).toLowerCase().includes(w)));
  const shown = items.filter((it) => match(it));
  const link = (o) => { const p = new URLSearchParams(); const v = { type, topic, town, q, ...o }; for (const k of ["type", "topic", "town", "q"]) if (v[k]) p.set(k, v[k]); const s = p.toString(); return "/news/all" + (s ? "?" + s : ""); };
  // Each row of chips only offers choices that would find something with the other filters kept.
  const row = (label, key, opts) => { const live = opts.filter(([k]) => k === "" || items.some((it) => match(it, key) && (key === "type" ? it.type === k : key === "topic" ? it.topics.includes(k) : it.towns.includes(k))));
    const cur = { type, topic, town }[key];
    return `<div class="nw-frow"><span class="nw-fl">${label}</span><ul class="nw-chips">${live.map(([k, t]) => `<li><a href="${esc(link({ [key]: k }))}"${k === cur ? ' aria-current="true"' : ""}>${esc(t)}</a></li>`).join("")}</ul></div>`; };
  const filters = `<div class="nw-filters">${row("Type", "type", [["", "Everything"], ["weekly", "Weekly news"], ["local", "Local news"], ["research", "Research"], ["guide", "Local guides"], ["company", "Our news"]])}
${row("Topic", "topic", [["", "All topics"], ...TOPICS.map(([k, t]) => [k, t])])}
${row("Town", "town", [["", "All towns"], ...TOWNS.map((t) => [townSlug(t), t])])}</div>`;
  const groups = [];
  for (const it of shown) { const m = it.at ? monthOf(it.at) : "Earlier"; if (!groups.length || groups[groups.length - 1].m !== m) groups.push({ m, list: [] }); groups[groups.length - 1].list.push(it); }
  let n = 0;
  const list = shown.length ? groups.map((g) => { const h = `<h2 class="nw-month" id="m-${esc(townSlug(g.m))}">${esc(g.m)}</h2>${itemCards(g.list, n < 3 ? 3 - n : 0, n)}`; n += g.list.length; return h; }).join("")
    : `<div class="nw-empty">Nothing matches that yet. <a href="/news/all">See everything</a> or try other words.</div>`;
  const what = [type && KIND_NAME[type], topic && TOPICS.find((t) => t[0] === topic)[1], town && TOWN_BY_SLUG.get(town)].filter(Boolean).join(", ");
  const said = `<p class="nw-count" role="status">${shown.length === 1 ? "1 item" : shown.length + " items"}${q ? ` for “${esc(q)}”` : ""}${what ? ` in ${esc(what)}` : ""}${q || what ? ` · <a href="/news/all">Clear</a>` : ""}</p>`;
  const months = groups.length > 2 ? `<p class="nw-jump">Jump to: ${groups.map((g) => `<a href="#m-${esc(townSlug(g.m))}">${esc(g.m)}</a>`).join(" · ")}</p>` : "";
  const here = type === "weekly" && !topic && !town && !q ? "/news/all?type=weekly" : "/news/all";
  const filtered = !!(type || topic || town || q);
  const h1 = type === "weekly" && !topic && !town && !q ? "Weekly property news" : "Browse our news, research and guides";
  const main = `<div class="nw-w">${crumb([["Home", "/"], ["News and research", "/news"], [here === "/news/all" ? "Browse all" : "Weekly news", ""]])}
<div class="nw-hero"><span class="nw-k">Every edition, guide and report</span><h1>${esc(h1)}</h1><p>Everything we have published, newest first. Narrow it down by type, topic or town, or search for a word.</p></div>
${tabs(here)}${searchBox(q, { type, topic, town })}${q ? "" : `<div class="nw-pop"><span class="nw-fl">Popular</span><ul class="nw-chips">${POPULAR.map((w) => `<li><a href="/news/all?q=${esc(encodeURIComponent(w))}">${esc(w)}</a></li>`).join("")}</ul></div>`}${filters}${said}${months}${list}${subBox()}${cta}</div>`;
  return render(env, req, filtered ? `${what || "Search"}${q ? ": " + q : ""} | Property news | Assured Estates`.slice(0, 90) : "All property news, research and guides | Assured Estates", main, {
    path: "/news/all", nx: "nx", noindexKeep: filtered,
    desc: "Every weekly property news edition, research report and local guide from Assured Estates, by month, with topic and town filters and search." });
}

async function researchPage(env, req) {
  const [{ items }, reports] = await Promise.all([allData(env), reportList(env)]);
  const research = items.filter((i) => i.type === "research");
  const monthly = items.filter((i) => i.type === "guide" && i.topics.includes("house-prices") && /house prices: [a-z]+ \d{4}/i.test(i.title));
  const [latest, ...past] = reports;
  const pdf = latest ? `<section class="nw-rep-card"><div class="nw-rep-cover" aria-hidden="true"><span>The Midlands Property Report</span><u><s style="height:42%"></s><s style="height:60%"></s><s style="height:78%"></s><s style="height:100%"></s></u></div>
<div><span class="nw-k">Every week · Free PDF</span><h2>The Midlands Property Report</h2><p>House prices, how many homes are for sale and selling, and mortgage costs in eight towns, on ten easy pages. Latest: <b>${esc(latest.title)}</b> (${esc(longDate(latest.date))}).</p>
<p><a class="nw-btn" href="/news/reports/${esc(latest.file)}" data-umami-event="Market report download">Read the latest report (PDF)</a></p>
${past.length ? `<details class="nw-past"><summary>Earlier reports (${past.length})</summary><ul>${past.slice(0, 52).map((x) => `<li><a href="/news/reports/${esc(x.file)}">${esc(longDate(x.date))}: ${esc(x.title)}</a></li>`).join("")}</ul></details>` : ""}</div></section>` : "";
  const tools = [["/market-reports", "House price reports", "28 town and county reports and 205 postcode reports, from every recorded sale, rebuilt each month."],
    ["/price-guide", "Sold prices near you", "Type a postcode to see what homes nearby sold for."],
    ["/local-data", "Local area facts", "Schools, crime, council tax, broadband, planning and more for each town."],
    ["/instant-valuation", "Instant online valuation", "A quick price range for your home, then a written valuation within 72 hours of our visit."],
    ["/calculators", "Calculators", "Stamp duty, selling costs, mortgages, and estate agency against auction."]];
  const main = `<div class="nw-w">${crumb([["Home", "/"], ["News and research", "/news"], ["Research and data", ""]])}
<div class="nw-hero"><span class="nw-k">Staffordshire and the Midlands</span><h1>Property research and data</h1><p>Our own research on the local property market: a free weekly report, monthly house prices for each town, a yearly review with our view of what comes next, and tools built on official figures.</p></div>
${tabs("/news/research")}${pdf}
${research.length ? `<div class="nw-sechd"><h2 class="nw-sec">Research and reviews</h2></div>${itemCards(research, 3)}` : ""}
${monthly.length ? `<div class="nw-sechd"><h2 class="nw-sec">Monthly house prices by town</h2><a href="/news/all?topic=house-prices">All house price articles</a></div>${itemCards(monthly.slice(0, 9), research.length ? 0 : 3, research.length)}` : ""}
<h2 class="nw-sec">Data you can use</h2><ul class="nw-tools">${tools.map(([h, t, s]) => `<li><a href="${h}"><b>${esc(t)}</b><span>${esc(s)}</span></a></li>`).join("")}</ul>
${subBox("r")}${cta}</div>`;
  return render(env, req, "Property research and data for the Midlands | Assured Estates", main, { path: "/news/research", nx: "nx",
    desc: "Free property research for Staffordshire and the Midlands: the weekly Midlands Property Report, monthly house prices by town and our yearly market review.",
    ld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Property research and data", publisher: ORG } });
}

// Local news: everything of kind "local", newest first, with a row of towns and a row of subjects to narrow it down.
const LOCAL_SUBJECTS = ["Developments", "Transport", "Schools", "Planning"];
async function localPage(env, req) {
  const { items } = await allData(env), base = origin(env, req), sp = new URL(req.url).searchParams;
  const all = items.filter((i) => i.type === "local");
  const towns = TOWNS.filter((t) => all.some((i) => i.towns.includes(townSlug(t))));
  const subjects = LOCAL_SUBJECTS.filter((c) => all.some((i) => i.cat === c));
  const town = towns.map(townSlug).includes(sp.get("town")) ? sp.get("town") : "";
  const subject = subjects.find((c) => c.toLowerCase() === sp.get("subject")) || "";
  const posts = all.filter((i) => (!town || i.towns.includes(town)) && (!subject || i.cat === subject));
  const link = (o) => { const v = { town, subject: subject.toLowerCase(), ...o }, q = new URLSearchParams(); for (const k of ["subject", "town"]) if (v[k]) q.set(k, v[k]); const x = q.toString(); return "/news/local" + (x ? "?" + x : ""); };
  const row = (label, cur, list) => (list.length > 2 ? `<div class="nw-frow"><span class="nw-fl">${label}</span><ul class="nw-chips">${list.map(([h, t, k]) => `<li><a href="${esc(h)}"${k === cur ? ' aria-current="true"' : ""}>${esc(t)}</a></li>`).join("")}</ul></div>` : "");
  const filtered = !!(town || subject);
  const what = [subject, town && TOWN_BY_SLUG.get(town)].filter(Boolean).join(", ");
  const main = `<div class="nw-w">${crumb([["Home", "/"], ["News and research", "/news"], ["Local news", ""]])}
<div class="nw-hero"><span class="nw-k">Staffordshire and the Midlands</span><h1>Local news for home owners and buyers</h1><p>New developments, transport, schools and planning decisions in the towns and cities we cover, and what each one could mean for people who own, sell or buy a home nearby. Written by us in our own words, with a link to every source.</p></div>
${tabs("/news/local")}<div class="nw-filters">${row("Subject", subject, [[link({ subject: "" }), "All subjects", ""], ...subjects.map((c) => [link({ subject: c.toLowerCase() }), c, c])])}${row("Town", town, [[link({ town: "" }), "All towns", ""], ...towns.map((t) => [link({ town: townSlug(t) }), t, townSlug(t)])])}</div>
${filtered ? `<p class="nw-count" role="status">${posts.length === 1 ? "1 article" : posts.length + " articles"} in ${esc(what)} · <a href="/news/local">Clear</a></p>` : ""}
${posts.length ? itemCards(posts, 3) : `<div class="nw-empty">${all.length ? `Nothing matches that yet. <a href="/news/local">See all local news</a>.` : "Our first local news is on its way. Check back soon."}</div>`}
<p style="margin:0 0 40px">Looking for prices? See <a href="/market-reports">house price reports for every town</a>, <a href="/local-data">schools, crime and council tax by area</a> and <a href="/areas">every area we cover</a>.</p>${subBox()}${cta}</div>`;
  return render(env, req, filtered ? `${what} | Local news | Assured Estates` : "Local news: developments, transport, schools and planning | Assured Estates", main, { path: "/news/local", nx: "nx", noindexKeep: filtered,
    desc: "Local news for Staffordshire and the Midlands: new housing developments, transport, schools and planning decisions, and what they mean for home owners and buyers.",
    ld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Local news for Staffordshire and the Midlands", publisher: ORG,
      hasPart: all.slice(0, 50).map((i) => ({ "@type": "NewsArticle", headline: i.title, url: base + i.href })) } });
}

async function companyPage(env, req) {
  const { items } = await allData(env);
  const posts = items.filter((i) => i.type === "company");
  const main = `<div class="nw-w">${crumb([["Home", "/"], ["News and research", "/news"], ["Our news", ""]])}
<div class="nw-hero"><span class="nw-k">From Assured Estates</span><h1>Our news</h1><p>What's new at Assured Estates: our auctions, new services and the local organisations we support.</p></div>
${tabs("/news/company")}${posts.length ? itemCards(posts, 3) : `<div class="nw-empty">Our first company news is on its way.</div>`}${subBox("a")}${cta}</div>`;
  return render(env, req, "Our news | Assured Estates", main, { path: "/news/company", nx: "nx",
    desc: "Company news from Assured Estates, the estate agency and property auction house for Staffordshire and the Midlands." });
}

// What a person can ask for (25 Dec 2026). Stored in nw_subs.prefs as a comma list: w (weekly news), r (new research),
// a (auction news), t:<town> (that town's monthly house price article). An old row with no prefs gets the weekly news only.
// A change asked for by someone already on the list waits in nw_subs.want until they press the button in the email.
// nw_sent records which article each address has been sent, so nobody gets the same one twice.
const SUB_TOWNS = ["Birmingham", "Coventry", "Solihull", "Stafford", "Staffordshire", "Stoke-on-Trent", "Walsall", "Wolverhampton"];
const SUB_TOWN_SLUGS = new Set(SUB_TOWNS.map(townSlug));
const prefsOf = (form) => {
  const t = [];
  if (form.get("w")) t.push("w");
  if (form.get("r")) t.push("r");
  const town = String(form.get("t") || "");
  if (SUB_TOWN_SLUGS.has(town)) t.push("t:" + town);
  if (form.get("a")) t.push("a");
  return t.join(",");
};
const prefsList = (p) => (p == null || p === "" ? ["w"] : String(p).split(",").filter(Boolean));
const samePrefs = (p, q) => prefsList(p).slice().sort().join(",") === prefsList(q).slice().sort().join(",");
const prefsWords = (p) => prefsList(p).map((x) => (x === "w" ? "our weekly property news" : x === "r" ? "our new research" : x === "a" ? "our auction news"
  : x.startsWith("t:") ? `monthly house prices for ${TOWN_BY_SLUG.get(x.slice(2)) || "your town"}` : "")).filter(Boolean);
const andList = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
const prefLike = (tok) => "%," + tok + ",%";
function subBox(pre = "w") {
  const ck = (k) => (k === pre ? " checked" : "");
  return `<section class="nw-sub" id="email"><div><h3>Get our property news by email</h3><p>Choose what you would like. We only send what you tick, and every email has a link to stop it.</p></div>
<form method="post" action="/news/subscribe"><fieldset class="nw-opts"><legend class="nw-vh">What would you like by email?</legend>
<label><input type="checkbox" name="w" value="1"${ck("w")}> Weekly property news round-up</label>
<label><input type="checkbox" name="r" value="1"${ck("r")}> New research, including our yearly market review</label>
<label><input type="checkbox" name="a" value="1"${ck("a")}> Auction news, including when our first catalogue is out</label>
<label class="nw-town"><span>Monthly house prices for</span> <select name="t"><option value="">No town, thanks</option>${SUB_TOWNS.map((t) => `<option value="${townSlug(t)}">${esc(t)}</option>`).join("")}</select></label></fieldset>
<div class="nw-row"><label class="nw-vh" for="nw-e">Your email address</label><input id="nw-e" type="email" name="email" required maxlength="120" autocomplete="email" placeholder="Your email address"><input class="nw-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="nw-btn" type="submit">Sign me up</button></div>
<small>We'll email you only about what you choose. Unsubscribe any time. See our <a href="/privacy">privacy notice</a>.</small></form></section>`;
}
// Which list a newly published article goes to, if any.
const audienceOf = (a) => {
  const k = kindOf(a);
  if (k === "research") return "r";
  if (k === "company") return /auction/i.test([a.category, a.title, ...(Array.isArray(a.topics) ? a.topics : [])].join(" ")) ? "a" : null;
  if (/market update/i.test(a.category || "") && a.area && SUB_TOWN_SLUGS.has(townSlug(a.area))) return "t:" + townSlug(a.area);
  return null;
};
async function articleEmail(env, base, row, email, tok) {
  const a = row.art, read = `${base}/news/${row.slug}`, stop = await subLink(env, base, "/news/unsubscribe", "unsub", email);
  const why = tok === "r" ? "new research" : tok === "a" ? "auction news" : `monthly house prices for ${TOWN_BY_SLUG.get(tok.slice(2)) || "your town"}`;
  const kick = tok === "r" ? "New research" : tok === "a" ? "Auction news" : "Monthly house prices";
  return { to: email, subject: a.title,
    text: `${a.title}\n\n${plain(a.summary)}\n\nRead it: ${read}\n\nYou asked for ${why} on assuredestates.co.uk. To stop all our emails: ${stop}\n\nAssured Estates, 0121 815 0208\n${SUB_LEGAL}`,
    html: subWrap(`<p style="font-size:12px;font-weight:bold;letter-spacing:.14em;text-transform:uppercase;color:#5C6067;margin:0 0 8px">${esc(kick)}</p>
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:26px;line-height:1.2;margin:0 0 12px;color:#23262B">${esc(a.title)}</h1>
<p style="font-size:16px;line-height:1.55;margin:0 0 18px">${esc(plain(a.summary))}</p>
<p style="margin:18px 0 0">${mailBtn("Read it", read, "#F47B20")}</p>
<p style="font-size:15px;line-height:1.55;margin:8px 0 0">Thinking of selling? <a href="${base}/register" style="color:#B4500B">Book a free valuation</a> or call 0121 815 0208.</p>`,
      `You asked for ${esc(why)} on assuredestates.co.uk. <a href="${stop}" style="color:#B4500B">Stop all our emails</a>.`) };
}
async function mailArticles(env, base, now, budget) {
  if (budget <= 0) return 0;
  const rows = ((await env.DB.prepare("SELECT * FROM nw_articles WHERE status = 'published' AND published_at >= ? ORDER BY published_at DESC LIMIT 40").bind(now - SUB_FRESH).all()).results || []).map(parseA);
  let sent = 0, failed = 0;
  for (const row of rows) {
    const tok = audienceOf(row.art);
    if (!tok) continue;
    const subs = (await env.DB.prepare("SELECT email FROM nw_subs s WHERE status = 'active' AND (',' || COALESCE(prefs, 'w') || ',') LIKE ? AND NOT EXISTS (SELECT 1 FROM nw_sent x WHERE x.email = s.email AND x.item = ?) ORDER BY confirmed_at LIMIT ?")
      .bind(prefLike(tok), row.slug, budget - sent).all()).results || [];
    let n = 0;
    for (const { email } of subs) {
      if (await sendMail(env, await articleEmail(env, base, row, email, tok))) {
        await env.DB.prepare("INSERT OR IGNORE INTO nw_sent (email, item, at) VALUES (?, ?, ?)").bind(email, row.slug, now).run();
        sent++; n++; failed = 0;
      } else if (++failed >= 3) return sent;
    }
    if (n) await log(env, "guide:" + row.slug, "emailed to " + n + " on the " + tok + " list");
    if (sent >= budget) break;
  }
  return sent;
}

function notFound(env, req) {
  return render(env, req, "Page not found | Assured Estates", `<div class="nw-n"><div class="nw-box"><h1>We couldn't find that page</h1><p>It may have moved. Our latest property news is always on the news page.</p><a class="nw-btn" href="/news">Property news</a></div></div>`, { status: 404, noindex: true });
}

async function feed(env, req) {
  const base = origin(env, req);
  const [eds, arts] = await Promise.all([published(env), publishedArts(env)]);
  const x = (s) => esc(s);
  const all = [...eds.map((r) => ({ id: r.id, title: r.ed.title, desc: r.ed.summary, at: r.published_at })), ...arts.map((r) => ({ id: r.slug, title: r.art.title, desc: r.art.description, at: r.published_at }))]
    .sort((p, q) => q.at - p.at).slice(0, 40);
  const items = all.map((r) => `<item><title>${x(r.title)}</title><link>${base}/news/${r.id}</link><guid isPermaLink="true">${base}/news/${r.id}</guid><pubDate>${new Date(r.at).toUTCString()}</pubDate><description>${x(r.desc)}</description></item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Assured Estates property news and guides</title><link>${base}/news</link><description>Weekly UK property news and local selling guides for Staffordshire and the Midlands.</description><language>en-gb</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=900" } });
}
async function sitemap(env, req) {
  const base = origin(env, req);
  const [eds, arts] = await Promise.all([published(env), publishedArts(env)]);
  const d = (ms) => new Date(ms).toISOString().slice(0, 10);
  const u = (loc, mod) => `<url><loc>${loc}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ""}</url>`;
  const newest = Math.max(0, ...eds.map((r) => r.published_at || 0), ...arts.map((r) => r.published_at || 0));
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u(base + "/news", newest ? d(newest) : "")}` +
    (arts.length ? u(base + "/news/guides", d(Math.max(...arts.map((r) => r.published_at || 0)))) : "") +
    u(base + "/news/research", "") + (arts.some((r) => kindOf(r.art) === "local") ? u(base + "/news/local", d(Math.max(...arts.filter((r) => kindOf(r.art) === "local").map((r) => r.published_at || 0)))) : "") + u(base + "/news/all", newest ? d(newest) : "") +
    (arts.some((r) => kindOf(r.art) === "company") ? u(base + "/news/company", d(Math.max(...arts.filter((r) => kindOf(r.art) === "company").map((r) => r.published_at || 0)))) : "") +
    arts.map((r) => u(`${base}/news/${r.slug}`, d(modified(r)))).join("") +
    eds.map((r) => u(`${base}/news/${r.id}`, d(modified(r)))).join("") + `</urlset>`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
const json = (o, s = 200) => new Response(JSON.stringify(o, null, 1), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, "") || "/";
    if (p !== "/news" && !p.startsWith("/news/")) return env.SITE ? env.SITE.fetch(req) : new Response("Not found", { status: 404 });
    try {
      if (env.INDEXNOW_KEY && p === `/news/${env.INDEXNOW_KEY}.txt`) return new Response(env.INDEXNOW_KEY, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" } });
      await ensure(env);
      if (p === "/news/api/sync" && req.method === "POST") {
        if (!env.NEWS_KEY || req.headers.get("x-news-key") !== env.NEWS_KEY) return json({ error: "no" }, 403);
        return json(await sync(env, origin(env, req)));
      }
      // Manual import of one edition (used for the first edition, and as a fallback if the feed is down).
      if (p === "/news/api/import" && req.method === "POST") {
        if (!env.NEWS_KEY || req.headers.get("x-news-key") !== env.NEWS_KEY) return json({ error: "no" }, 403);
        let ed;
        try { ed = validate(await req.json()); } catch (e) { return json({ error: String(e.message || e) }, 400); }
        const now = Date.now(), have = await getEd(env, ed.id);
        if (have) await env.DB.prepare("UPDATE nw_editions SET data = ?, updated_at = ? WHERE id = ?").bind(JSON.stringify(ed), now, ed.id).run();
        else await env.DB.prepare("INSERT INTO nw_editions (id, data, src_updated, status, publish_at, created_at, updated_at) VALUES (?, ?, 'import', 'pending', ?, ?, ?)")
          .bind(ed.id, JSON.stringify(ed), ed.publish_now ? now : ed.publish_at ? Date.parse(ed.publish_at) : now + DAY, now, now).run();
        await log(env, ed.id, have ? "updated by import" : "added by import");
        return json({ ok: true, id: ed.id, updated: !!have, sync: await sync(env, origin(env, req)) });
      }
      if (SUB_PATHS.has(p)) return subscribePage(env, req, p);
      if (req.method !== "GET" && req.method !== "HEAD" && !p.startsWith("/news/review/")) return new Response("Method not allowed", { status: 405 });
      // One address per page: /news/x/ and /news/ go to /news/x and /news. The query is dropped on purpose:
      // the main Worker sends /news?utm=... to /news/?utm=... (route gap fix), so keeping it would loop.
      // A capital letter typed in a news address goes to the lower-case address, as on the rest of the site.
      // (Review links and /news/api/ are left alone; both redirects are answered in one step.)
      const low = /[A-Z]/.test(p) && !/^\/news\/(api|review|confirm|unsubscribe)(\/|$)/i.test(p) ? p.toLowerCase() : p;
      if ((url.pathname !== p || low !== p) && !p.startsWith("/news/review/")) return Response.redirect(origin(env, req) + low, 301);
      if (p === "/news") return indexPage(env, req);
      if (p === "/news/guides") return guidesPage(env, req);
      if (p === "/news/all") return allPage(env, req);
      if (p === "/news/research") return researchPage(env, req);
      if (p === "/news/company") return companyPage(env, req);
      if (p === "/news/local") return localPage(env, req);
      if (p === "/news/search") return Response.redirect(origin(env, req) + "/news/all" + url.search, 301);
      const rf = /^\/news\/reports\/([a-z0-9-]+\.pdf)$/.exec(p);
      if (rf) return reportFile(env, req, rf[1]);
      if (p === "/news/feed.xml") return feed(env, req);
      if (p === "/news/sitemap.xml") return sitemap(env, req);
      let m = /^\/news\/review\/([a-z0-9-]+)$/.exec(p);
      if (m && (ID_RE.test(m[1]) || okSlug(m[1]))) return reviewPage(env, req, m[1]);
      m = /^\/news\/(\d{4}-\d{2}-\d{2})$/.exec(p);
      if (m) return editionPage(env, req, m[1]);
      if (p === "/news/market-report.pdf") return reportPdf(env, req, null);
      m = /^\/news\/([a-z0-9-]+)\.pdf$/.exec(p);
      if (m && okSlug(m[1])) return reportPdf(env, req, m[1]);
      m = /^\/news\/([a-z0-9-]+)$/.exec(p);
      if (m && okSlug(m[1])) return articlePage(env, req, m[1]);
      return notFound(env, req);
    } catch (e) {
      console.log("news error", String(e && e.stack || e));
      return new Response("Sorry, something went wrong. Please try again in a minute.", { status: 500, headers: { "content-type": "text/plain" } });
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(sync(env, env.SITE_ORIGIN || "https://assuredestates.co.uk").then((r) => console.log("news sync", JSON.stringify(r))));
  },
};
