// PI_ONLY=forms node build.mjs && PI_ONLY=forms node test/forms-unit.mjs [saved dir] [transformed dir] [po2 js file]
// 1. Each forms rule on small pieces of live markup, in the page and in the JSON page copy of bundler pages.
// 2. piFormsAsset on the account script (a saved /_po2/ file if given) and the /register &pi=1 query.
// 3. With the two dirs: on every page, inline scripts changed by the part still parse, form field names, ids, values
//    and types are unchanged, and no old wording is left on pages the main Worker serves.
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
import { loadBlock } from "../harness/load.mjs";
const [dir, out, po2] = process.argv.slice(2);
const code = readFileSync(new URL("../dist/only-forms.js", import.meta.url), "utf8");
const B = await loadBlock(null, new URL("../dist/only-forms.js", import.meta.url));
const F = new Function("PI_INNER", code.replace(/^export default /m, "const __X = ") + "\nreturn { piForms, piFormsAsset };")({ fetch() {} });
let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log("FAIL", msg); } };
const json = (h) => JSON.stringify(h).slice(1, -1).replace(/<\//g, "<\\u002F");
const run = (h, path) => { globalThis.__piCounts = {}; const o = B.piHtml(h, path || "/x", new URL("https://assuredestates.co.uk" + (path || "/x"))); const c = globalThis.__piCounts; globalThis.__piCounts = null; return [o, c]; };
const SM = (b) => '<button type="submit">' + b + '</button><small>We use these details to contact you about your enquiry and never share them. <a href="/privacy">Privacy notice</a>.</small></form>';
const cases = [
  ["W1", SM("Request my free valuation"), '<button type="submit">Request my free valuation</button><small>We use these details to arrange your valuation and contact you about it. See our <a href="/privacy">privacy notice</a>.</small></form>'],
  ["W20", SM("Request my free appraisal"), '<button type="submit">Request my free appraisal</button><small>We use these details to arrange your appraisal and contact you about it. See our <a href="/privacy">privacy notice</a>.</small></form>'],
  ["W20", SM("Register as a buyer"), '<button type="submit">Register as a buyer</button><small>We use these details to contact you about homes that fit what you are looking for. See our <a href="/privacy">privacy notice</a>.</small></form>'],
  ["W2", SM("Keep me posted"), '<button type="submit">Keep me posted</button><small>We use these details to tell you about our auctions and contact you about your enquiry. See our <a href="/privacy">privacy notice</a>.</small></form>'],
  ["W20", SM("Send"), '<button type="submit">Send</button><small>We use these details to contact you about your enquiry. See our <a href="/privacy">privacy notice</a>.</small></form>'],
  ["W3", '<p class="iv-small">We use these details to show your estimate and to contact you about it, with no obligation. We never share them. <a href="/privacy">Privacy notice</a>.</p></form>',
    '<p class="iv-small">We use these details to show your estimate and contact you about it, with no obligation. See our <a href="/privacy">privacy notice</a>.</p></form>'],
  ["W4", '<p style="font-size:13px;color:#56606A;margin-top:12px;line-height:1.5">No obligation, and we never share your details.</p>\n    </form>',
    '<p style="font-size:13px;color:#56606A;margin-top:12px;line-height:1.5">No obligation. We use your details to arrange your valuation. See our <a href="/privacy">privacy notice</a>.</p>\n    </form>'],
  ["W5", '<p style="font-size:13px;color:#56606A;margin-top:10px;line-height:1.5">Executors and solicitors welcome.</p>\n      </form>',
    '<p style="font-size:13px;color:#56606A;margin-top:10px;line-height:1.5">Executors and solicitors welcome.<br>We use your details to arrange your appraisal. See our <a href="/privacy">privacy notice</a>.</p>\n      </form>'],
  ["W6", '<div class="rg-consent">We\'ll use your details to arrange your valuation and reply to you, as explained in our <a href="/privacy" target="_blank">privacy notice</a>.\n<label>',
    '<div class="rg-consent">We\'ll use your details to arrange your valuation and call or WhatsApp you about it. See our <a href="/privacy" target="_blank">privacy notice</a>.\n<label>'],
  ["W7", '<b>I\'m buying</b><span>Hear first about homes that match</span></button>', '<b>I\'m buying</b><span>Tell us what you\'re looking for</span></button>'],
  ["W7", "var msgs={buyer:\"We'll be in touch within one working day, and we'll contact you first when a property matches what you're looking for.\",seller:",
    "var msgs={buyer:\"Thanks. Our team will contact you about properties that fit what you're looking for, and you can ask us to stop at any time.\",seller:"],
  ["W8", '<label><input type="checkbox" name="marketing" value="yes">Also email me occasional news, market updates and auction dates (optional)</label></div>',
    '<label><input type="checkbox" name="marketing" value="yes">Also email me our monthly house price update for my area and occasional news (optional). Unsubscribe any time.</label></div>'],
  ["W8", '<label><input type="checkbox" name="marketing" value="yes">Also email me occasional news and market updates (optional)</label></div>',
    '<label><input type="checkbox" name="marketing" value="yes">Also email me our monthly house price update for my area and occasional news (optional). Unsubscribe any time.</label></div>'],
];
// /register only (not a bundler page): in a JSON copy these must be left as they are, still valid.
const pageOnly = [
  ["W7", '<div class="rg-consent">We\'ll use your details to send you properties that match what you\'ve told us and to reply to you, as explained in our <a href="/privacy" target="_blank">privacy notice</a>. You can ask us to stop at any time.\n<label>',
    '<div class="rg-consent">We\'ll use your details to contact you about properties that fit what you\'re looking for. You can ask us to stop at any time. See our <a href="/privacy" target="_blank">privacy notice</a>.\n<label>'],
  ["W20", '<div class="rg-consent">We\'ll use your details to tell you when our auctions open and to reply to you, as explained in our <a href="/privacy" target="_blank">privacy notice</a>. You can ask us to stop at any time.\n<label>',
    '<div class="rg-consent">We\'ll use your details to tell you about our auctions and contact you about your enquiry. You can ask us to stop at any time. See our <a href="/privacy" target="_blank">privacy notice</a>.\n<label>'],
  ["W7", '<p class="lead">We\'ve just opened, so we don\'t have properties listed yet. Register now and we\'ll contact you first when something suitable comes up.</p>',
    '<p class="lead">We\'ve just opened, so we don\'t have properties listed yet. Register now and our team will contact you about properties that fit, and you can change your details or ask us to stop at any time.</p>'],
];
for (const [w, a, b, pageOnlyRule] of cases.concat(pageOnly.map((x) => x.concat(true)))) {
  const [o, c] = run(a);
  ok(o === b, w + " page: " + o);
  ok(c["forms:" + w] >= 1, w + " counted " + JSON.stringify(c));
  ok(run(o)[0] === o, w + " idempotent");
  // The same markup inside a bundler page's JSON copy: must change the same way and still parse to the new markup
  // (page-only rules: may stay as they were, but must still parse).
  const t = '<script type="__bundler/template">"' + json(a) + '"</script>';
  const [ot] = run(t);
  let parsed = null; try { parsed = JSON.parse(ot.slice(ot.indexOf(">") + 1, ot.lastIndexOf("</script>"))); } catch (e) {}
  ok(parsed === b || (pageOnlyRule && parsed === a), w + " JSON copy: " + ot.slice(0, 300));
}
// The panel in the account script (inline in the page) and its JavaScript still runs and writes the new text.
const panel = "f.innerHTML='<h2>'+(k==='buyer'?'Register as a buyer':'Register for our auctions')+'</h2><p class=\"lead\">'+(k==='buyer'?'Create a free account to tell us what you are looking for. We will contact you first when a property matches, and you can change your details at any time.':'x')+'</p>';";
const [po] = run("<script>" + panel + "</script>");
ok(po.includes("Create a free account to tell us what you&#39;re looking for. Our team will contact you about properties that fit, and you can change your details or ask us to stop at any time."), "W7 panel inline");
const fake = { innerHTML: "" }; new Function("f", "k", po.slice(8, -9))(fake, "buyer");
ok(fake.innerHTML.includes("tell us what you&#39;re looking for. Our team will contact you about properties that fit"), "W7 panel script runs: " + fake.innerHTML);
// piFormsAsset: only /_po2/*.js, only the account script.
const acct = po2 ? readFileSync(po2, "utf8") : "(function(){" + panel + "})();";
const a2 = F.piFormsAsset(acct, "/_po2/b1sizjjw.798e9fac9d97.js");
ok(a2 !== acct && !a2.includes("contact you first") && a2.includes("Our team will contact you about properties that fit"), "asset changed");
ok(F.piFormsAsset(a2, "/_po2/b1sizjjw.798e9fac9d97.js") === a2, "asset idempotent");
ok(F.piFormsAsset(acct, "/register") === acct && F.piFormsAsset(acct, "/_po2/x.css") === acct, "asset: other paths untouched");
ok(F.piFormsAsset("var a=1;", "/_po2/b1.js") === "var a=1;", "asset: other js untouched");
try { new vm.Script(a2); pass++; } catch (e) { fail++; console.log("FAIL asset does not parse", e.message); }
// /register: &pi=1 on /_po2/ scripts, once; not on other pages or on CSS.
const refs = '<link rel="stylesheet" href="/_po2/gl-css.344ea952e1be.css" id="gl-css"><script src="/_po2/b1sizjjw.798e9fac9d97.js?amf=6ei0u"></script><script src="/_po2/gm-js.04dbbb908ed6.js?amf=6ei0u" id="gm-js"></script><script src="/_po2/y.js"></script><script src="/ae-media.js"></script>';
const [r1, rc] = run(refs, "/register");
ok(r1 === '<link rel="stylesheet" href="/_po2/gl-css.344ea952e1be.css" id="gl-css"><script src="/_po2/b1sizjjw.798e9fac9d97.js?amf=6ei0u&pi=1"></script><script src="/_po2/gm-js.04dbbb908ed6.js?amf=6ei0u&pi=1" id="gm-js"></script><script src="/_po2/y.js?pi=1"></script><script src="/ae-media.js"></script>', "register refs: " + r1);
ok(rc["forms:W7po2"] === 3, "register refs counted");
ok(run(r1, "/register")[0] === r1, "register refs idempotent");
ok(run(refs, "/contact")[0] === refs, "refs on other pages untouched");
// round 2: the Facts fix block writes these addresses with "&amp;ff=" (live since 23 Dec 2026): pi=1 follows that form
const refs2 = '<script src="/_po2/b1sizjjw.798e9fac9d97.js?amf=6ei0u&amp;ff=3l1nrz"></script><script src="/_po2/x.js?amf=6ei0u&amp;ff=3l1nrz&amp;pi=1"></script><script src="/_po2/z.js?a=1&pi=2"></script>';
const [r2, rc2] = run(refs2, "/register");
ok(r2 === '<script src="/_po2/b1sizjjw.798e9fac9d97.js?amf=6ei0u&amp;ff=3l1nrz&amp;pi=1"></script><script src="/_po2/x.js?amf=6ei0u&amp;ff=3l1nrz&amp;pi=1"></script><script src="/_po2/z.js?a=1&pi=2"></script>', "register refs with &amp;ff=: " + r2);
ok(rc2["forms:W7po2"] === 1 && run(r2, "/register")[0] === r2, "register &amp;ff= refs counted once, idempotent");
// 3. Over saved pages.
const OTHER = /^\/(account|news|properties|auctions\/|ae-data\/|book-a-valuation|market-reports|house-prices|house-valuation-|sell-my-house-fast-)/;
if (dir && out) {
  const SCR = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
  const ATTR = /<(?:input|select|textarea|button|form|option|label)\b[^>]*>/g;
  const LEFT = ["never share", "reply to you", "contact you first", "Hear first", "market updates", "auction dates (optional)", "We never share"];
  let pages = 0, scripts = 0;
  for (const f of readdirSync(out).filter((x) => x.endsWith(".html"))) {
    const a = readFileSync(dir + "/" + f, "utf8"), b = readFileSync(out + "/" + f, "utf8");
    const path = f === "__.html" ? "/" : f.replace(/\.html$/, "").replace(/~/g, "?").replace(/_/g, "/");
    pages++;
    const sa = [...a.matchAll(SCR)], sb = [...b.matchAll(SCR)];
    ok(sa.length === sb.length, f + " script count");
    for (let i = 0; i < sb.length; i++) {
      if (!sa[i] || sa[i][2] === sb[i][2]) continue;
      if (/type="(?!text\/javascript)/.test(sb[i][1])) continue;
      scripts++;
      try { new vm.Script(sb[i][2]); pass++; } catch (e) { fail++; console.log("FAIL", f, "changed inline script does not parse:", e.message); }
    }
    const ta = (a.match(ATTR) || []).join("\n"), tb = (b.match(ATTR) || []).join("\n");
    ok(ta === tb, f + " form tags (names, ids, values, types) changed");
    if (!OTHER.test(path)) for (const w of LEFT) ok(b.indexOf(w) === -1, f + " still has " + JSON.stringify(w));
  }
  console.log("pages", pages, "changed inline scripts parsed", scripts);
}
console.log("pass", pass, "fail", fail);
process.exit(fail ? 1 : 0);
