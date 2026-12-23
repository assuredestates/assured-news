// ---- forms: privacy small print on forms (wording.md W1-W8, W20) ----
// Replaces the "never share" / "reply to you" / "contact you first" small print and the news tick box labels on the
// main Worker's forms with the approved wording. Only visible text changes: no field names, values, ids or behaviour.
// Every rule is an exact old text -> new text pair run through piRep, so the JSON copy of the page on bundler pages
// (/sell, /fees, /probate-property-auction, /lot-14-32-lode-lane-solihull, /property-auction-solihull) changes too.
// Each "old" text is cut so that piRep's escaped forms match that copy: it either has no "/" at all, only "</" (the
// copy writes those as <\u002F), or only other "/" with no "</" (the copy keeps href="/privacy" as it is).
// Counts: forms:W1 ... forms:W20, forms:link (the link words "Privacy notice" -> "privacy notice").
const PF_GF = "We use these details to contact you about your enquiry and never share them. <a href=";
// Words each rule's old text holds, the same in the page and in its JSON copy: a rule only runs if its word is there.
const PF_NS = "about your enquiry and never share them.", PF_IV = "We never share them.", PF_SE = "and we never share your details.",
  PF_PN = "Privacy notice", PF_EX = "Executors and solicitors welcome.", PF_RT = "reply to you", PF_HF = "Hear first",
  PF_CF = "contact you first", PF_ON = "occasional news";
// W7 buyer panel text (see the rule below and piFormsAsset).
const PF_PANEL = ["Create a free account to tell us what you are looking for. We will contact you first when a property matches, and you can change your details at any time.",
  "Create a free account to tell us what you&#39;re looking for. Our team will contact you about properties that fit, and you can change your details or ask us to stop at any time."];
// W8 tick box label (wording.md W8); reports-worker mlist.js WORDING["news-v3"] holds the same text.
const PF_W8_LABEL = "Also email me our monthly house price update for my area and occasional news (optional). Unsubscribe any time.";
const PF_RULES = [
  // W1, W2, W20: the enquiry form (gf-form) on most pages; which one it is shows in its button.
  ["forms:W1", ">Request my free valuation</button><small>" + PF_GF,
    ">Request my free valuation</button><small>We use these details to arrange your valuation and contact you about it. See our <a href=", PF_NS],
  ["forms:W20", ">Request my free appraisal</button><small>" + PF_GF,
    ">Request my free appraisal</button><small>We use these details to arrange your appraisal and contact you about it. See our <a href=", PF_NS],
  ["forms:W20", ">Register as a buyer</button><small>" + PF_GF,
    ">Register as a buyer</button><small>We use these details to contact you about homes that fit what you are looking for. See our <a href=", PF_NS],
  ["forms:W2", ">Keep me posted</button><small>" + PF_GF,
    ">Keep me posted</button><small>We use these details to tell you about our auctions and contact you about your enquiry. See our <a href=", PF_NS],
  // Any other button text (none seen live on 22 Dec 2026).
  ["forms:W20", "<small>" + PF_GF, "<small>We use these details to contact you about your enquiry. See our <a href=", PF_NS],
  // W3: /instant-valuation step 2.
  ["forms:W3", 'We use these details to show your estimate and to contact you about it, with no obligation. We never share them. <a href="/privacy">Privacy notice',
    'We use these details to show your estimate and contact you about it, with no obligation. See our <a href="/privacy">privacy notice', PF_IV],
  // The link words after "See our" (the gf-form lines above), lower case as in the approved wording.
  ["forms:link", 'See our <a href="/privacy">Privacy notice', 'See our <a href="/privacy">privacy notice', PF_PN],
  // W4: /sell (bundler page; the form had no privacy link).
  ["forms:W4", "No obligation, and we never share your details.</p>",
    'No obligation. We use your details to arrange your valuation. See our <a href="/privacy">privacy notice</a>.</p>', PF_SE],
  // W5: /probate-property-auction had no privacy line under the form: a new line under "Executors and solicitors welcome."
  ["forms:W5", 'line-height:1.5">Executors and solicitors welcome.</p>',
    'line-height:1.5">Executors and solicitors welcome.<br>We use your details to arrange your appraisal. See our <a href="/privacy">privacy notice</a>.</p>', PF_EX],
  // W6: /register seller tab.
  ["forms:W6", "We'll use your details to arrange your valuation and reply to you, as explained in our <a href=",
    "We'll use your details to arrange your valuation and call or WhatsApp you about it. See our <a href=", PF_RT],
  // W7: /register buyer tab label (no full stop, like the other two tab labels).
  ["forms:W7", "<span>Hear first about homes that match</span>", "<span>Tell us what you're looking for</span>", PF_HF],
  // W7: the buyer panel that the account script writes into /register (inline here; a /_po2/ file in browsers, see
  // piFormsAsset). It sets innerHTML from a JS string in single quotes, so the apostrophe is written &#39;.
  ["forms:W7", PF_PANEL[0], PF_PANEL[1], PF_CF],
  // W7: the buyer success message on /register (textContent, in double quotes). Approved wording word for word,
  // "Thanks." included (lead decision D1, 23 Dec 2026).
  ["forms:W7", "buyer:\"We'll be in touch within one working day, and we'll contact you first when a property matches what you're looking for.\"",
    "buyer:\"Thanks. Our team will contact you about properties that fit what you're looking for, and you can ask us to stop at any time.\"", PF_CF],
  // W7/W20: the buyer form under the panel (seen without JavaScript, and for a moment before the panel replaces it).
  // This and the auctions tab line below move "You can ask us to stop at any time." before the link, so their old
  // text holds both "/privacy" and "</a>": it would not match a JSON page copy, which is then left as it is. /register
  // is not a bundler page.
  ["forms:W7", "Register now and we'll contact you first when something suitable comes up.",
    "Register now and our team will contact you about properties that fit, and you can change your details or ask us to stop at any time.", PF_CF],
  ["forms:W7", 'We\'ll use your details to send you properties that match what you\'ve told us and to reply to you, as explained in our <a href="/privacy" target="_blank">privacy notice</a>. You can ask us to stop at any time.',
    'We\'ll use your details to contact you about properties that fit what you\'re looking for. You can ask us to stop at any time. See our <a href="/privacy" target="_blank">privacy notice</a>.', PF_RT],
  // W20 (W2 wording): /register auctions tab (also replaced by the account panel when JavaScript runs).
  ["forms:W20", 'We\'ll use your details to tell you when our auctions open and to reply to you, as explained in our <a href="/privacy" target="_blank">privacy notice</a>. You can ask us to stop at any time.',
    'We\'ll use your details to tell you about our auctions and contact you about your enquiry. You can ask us to stop at any time. See our <a href="/privacy" target="_blank">privacy notice</a>.', PF_RT],
  // W8: the news tick box on /register (all three tabs), /contact and /instruct. Label text only.
  ["forms:W8", ">Also email me occasional news, market updates and auction dates (optional)</label>",
    ">" + PF_W8_LABEL + "</label>", PF_ON],
  ["forms:W8", ">Also email me occasional news and market updates (optional)</label>",
    ">" + PF_W8_LABEL + "</label>", PF_ON],
];
// /register in browsers loads the account script from a /_po2/ file that browsers keep for a year. A changed query
// (&pi=1) makes them fetch it again, and piFormsAsset (wired by block.js) changes the panel text in that response.
const PF_PO2_JS = /(<script\b[^>]*?\bsrc=")(\/_po2\/[^"?]+\.js)(\?[^"]*)?"/g;
function piForms(s, path, url) {
  if (!s) return s;
  const has = {};
  for (const r of PF_RULES) {
    if (has[r[3]] === undefined) has[r[3]] = s.indexOf(r[3]) !== -1;
    if (has[r[3]]) s = piRep(s, r[1], r[2], r[0]);
  }
  if (path === "/register" || path === "/register/") {
    let n = 0;
    s = s.replace(PF_PO2_JS, (m, a, p, q) => {
      if (q && /[?&]pi=/.test(q.replace(/&amp;/g, "&"))) return m;
      n++;
      // the page may write "&" as "&amp;" in these addresses (it does since the Facts fix block added "&ff=")
      return a + p + (q ? q + (q.indexOf("&amp;") !== -1 ? "&amp;" : "&") + "pi=1" : "?pi=1") + '"';
    });
    piCount("forms:W7po2", n);
  }
  return s;
}
// W8 consent records (lead decision D4). The W8 boxes on /register (3 tabs), /contact and /instruct post
// marketing=yes to /register/submit. The monthly-email block (an earlier block of this script, function meSubmit) then
// adds the person to the monthly list with a signed call env.REPORTS.fetch(".../house-prices/ml/add") whose body is
// {ts, item, sig}: item.w is the wording id, "news-v1" (/register buyer and seller, /instruct) or "news-v2" (/contact,
// /register auctions tab). In reports-worker/src/mlist.js WORDING those ids name the OLD labels. meSubmit picks the id
// on the server from the referring page, so no page, inline script or /_po2/ file holds it and the HTML can't change
// it. Instead, for a POST to /register/submit sent from one of those three pages (all show the W8 label once the W8
// rules above have run), the inner Worker gets an env whose REPORTS binding swaps that id for PF_W8_ID (WORDING
// "news-v3" = the W8 label word for word) and signs the message again the same way meSubmit does (HMAC-SHA-256,
// key "fu1:" + PROPERTYDATA_KEY, text "ml|<ts>|<item>"). It only re-signs a message whose signature it has checked,
// keeps its ts and every other field. Anything else, or any failure, goes through exactly as it came. Count:
// forms:W8id. Off switch for this alone: PF_W8_ID_ON = false.
const PF_W8_ID_ON = true;
const PF_W8_ID = "news-v3";
const PF_W8_OLD = ["news-v1", "news-v2"];
const PF_W8_FROM = /^\/(?:register|contact|instruct)\/?$/;
function piFormsEnv(request, url, env) {
  if (!PF_W8_ID_ON || !env || typeof env !== "object" || request.method !== "POST" || url.pathname !== "/register/submit") return env;
  const real = env.REPORTS;
  if (!real || typeof real.fetch !== "function" || !env.PROPERTYDATA_KEY) return env;
  let ref = "";
  try { ref = new URL(request.headers.get("referer") || "").pathname; } catch (e) { ref = ""; }
  if (!PF_W8_FROM.test(ref)) return env;
  const reports = { fetch: (input, init) => piFormsW8Add(real, env.PROPERTYDATA_KEY, input, init) };
  return new Proxy(env, { get: (t, k) => (k === "REPORTS" ? reports : t[k]) });
}
async function piFormsW8Add(real, secret, input, init) {
  try {
    const u = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    if (u.pathname === "/house-prices/ml/add" && init && typeof init.body === "string" && String(init.method || "").toUpperCase() === "POST") {
      const b = JSON.parse(init.body);
      if (b && typeof b.item === "string" && typeof b.sig === "string" && Number.isFinite(b.ts)) {
        const te = new TextEncoder();
        const key = await crypto.subtle.importKey("raw", te.encode("fu1:" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
        const sign = async (t) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", key, te.encode(t))))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        if ((await sign("ml|" + b.ts + "|" + b.item)) === b.sig) {
          const item = JSON.parse(b.item);
          if (item && PF_W8_OLD.indexOf(item.w) !== -1 && (item.src === "register" || item.src === "contact")) {
            item.w = PF_W8_ID;
            const text = JSON.stringify(item);
            const body = JSON.stringify({ ts: b.ts, item: text, sig: await sign("ml|" + b.ts + "|" + text) });
            piCount("forms:W8id", 1);
            return real.fetch(input, Object.assign({}, init, { body }));
          }
        }
      }
    }
  } catch (e) {}
  return real.fetch(input, init);
}
// For block.js: the text of a /_po2/*.js response (path = URL pathname). Changes the W7 buyer panel in the account
// script; returns the text unchanged for every other file.
function piFormsAsset(text, path) {
  if (!text || !/^\/_po2\/[^/]+\.js$/.test(path || "")) return text;
  if (text.indexOf(PF_PANEL[0]) === -1) return text;
  return piRep(text, PF_PANEL[0], PF_PANEL[1], "forms:W7");
}
