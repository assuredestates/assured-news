// Checks a local guide (article) JSON file the same way the website does before it accepts it.
// Usage: node tools/validate.mjs articles/<slug>.json [more files]
// Copied from validateArticle() in the assured-news Worker (src/index.js). Keep the two in step.
import { readFileSync } from "node:fs";
const ID_RE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+){1,14}$/;
const RESERVED = new Set(["guides", "api", "review", "feed", "sitemap", "news", "admin", "preview", "all", "research", "company", "local", "reports", "search", "topic", "subscribe", "unsubscribe"]);
const okSlug = (s) => typeof s === "string" && s.length <= 90 && SLUG_RE.test(s) && !RESERVED.has(s) && !ID_RE.test(s);
const isUrl = (u) => typeof u === "string" && /^https:\/\/[^\s"<>]+$/.test(u);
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
  const minSecs = a.kind === "company" ? 1 : a.kind === "local" ? 2 : 3;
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
  if (!Array.isArray(a.sources) || !a.sources.length) bad("every guide needs at least one source");
  a.sources.forEach((s, i) => { if (!s || !str(s.name, 2, 160) || !isUrl(s.url) || (s.date != null && !ID_RE.test(s.date))) bad(`source ${i + 1}: needs a name, an https url and an optional YYYY-MM-DD date`); });
  if (a.publish_at != null && isNaN(Date.parse(a.publish_at))) bad("bad publish_at");
  if (a.auto_publish != null && typeof a.auto_publish !== "boolean") bad("auto_publish must be true or false");
  return a;
}

let bad = 0;
for (const f of process.argv.slice(2)) {
  try {
    const a = validateArticle(JSON.parse(readFileSync(f, "utf8")));
    if (!f.endsWith("/" + a.slug + ".json")) throw new Error("file name must be articles/" + a.slug + ".json");
    const words = JSON.stringify(a.sections).split(/\s+/).length;
    console.log("OK", f, "| description", a.description.length, "chars | about", words, "words in sections");
  } catch (e) { bad++; console.log("PROBLEM", f, "-", e.message); }
}
process.exit(bad ? 1 : 0);
