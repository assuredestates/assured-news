// ---------- Next improvements (thread "Find next website improvements", 17 Dec 2026) ----------
// Wraps the main Worker's fetch() instead of adding call lines inside it:
//   1. nxRoute(request) answers a few addresses before the main code runs:
//      /og-share.jpg (new navy + gold link preview picture), /index.htm (301 to /), /site.webmanifest (navy theme colour).
//   2. nxAfter(request, response) edits the finished page: sitemap dates, link preview picture, probate page fixes,
//      phone-sized homepage photos, chat box loaded on first touch/scroll, and Umami counts for enquiries.
// Every text swap is skipped unless its text is found exactly the expected number of times.
// On the bundler pages (/sell, /fees, /probate-property-auction, /property-auction-solihull) each bit of text is in the page twice:
// once as plain HTML and once inside the JSON template (quotes as \" and "</" as "<\u002F"); nxEsc() makes the template form.
// WIRING: the Worker's original default-export line is renamed to `const AE_MAIN = {`, and the NX_EXPORT part at the end of
// this block becomes the Worker's only default export. UNDO: delete this block and rename AE_MAIN back to the default export.
const NX_DAY = "2026-12-17";
const NX_DAY_TEXT = "17 December 2026";
const NX_OG_SRC = "https://raw.githubusercontent.com/assuredestates/assured-news/cde81ac4b97ebae21724b21492a11b1728b02311/site-assets/og-share.jpg";
const NX_OG_OLD = "https://assuredestates.co.uk/og-image.png";
const NX_OG_NEW = "https://assuredestates.co.uk/og-share.jpg";
const NX_MANIFEST = JSON.stringify({ name: "Assured Estates", short_name: "Assured Estates", icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }], theme_color: "#12213F", background_color: "#F6F3EC", display: "browser" });

function nxEsc(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
function nxCount(h, a) { return h.split(a).length - 1; }
// Swap a -> b where a is found exactly n times (plain) and, separately, its template form exactly t times.
function nxSwap(h, a, b, n, t) {
  if (n != null && nxCount(h, a) === n) h = h.split(a).join(b);
  if (t != null) { const ea = nxEsc(a); if (nxCount(h, ea) === t) h = h.split(ea).join(nxEsc(b)); }
  return h;
}

async function nxRoute(request) {
  const url = new URL(request.url);
  const p = url.pathname;
  if (p === "/og-share.jpg") {
    const r = await fetch(NX_OG_SRC, { cf: { cacheTtl: 604800, cacheEverything: true } });
    if (!r.ok) return null;
    return new Response(r.body, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=604800" } });
  }
  if (p === "/index.htm") return Response.redirect(url.origin + "/", 301);
  if (p === "/site.webmanifest") return new Response(NX_MANIFEST, { headers: { "content-type": "application/manifest+json", "cache-control": "public, max-age=86400" } });
  return null;
}

// Sitemap: every page has changed since 26 Nov (new header, footer and wording site-wide), and 42 entries had no date.
function nxSitemap(xml) {
  xml = xml.split("<lastmod>2026-11-26</lastmod>").join("<lastmod>" + NX_DAY + "</lastmod>");
  return xml.replace(/<url>((?:(?!<\/url>)[\s\S])*?)<\/url>/g, (m, inner) => inner.includes("<lastmod>") ? m : "<url>" + inner.replace(/(<\/loc>)/, "$1<lastmod>" + NX_DAY + "</lastmod>") + "</url>");
}

// Probate page: logo mark in the empty byline circle, a real "Updated" date, the Staffordshire button, and "launching soon".
const NX_MARK = '<svg viewBox="-4 0 120 46" width="44" height="17" aria-hidden="true" style="display:block"><path fill="none" stroke="#fff" stroke-width="2.6" d="M0 42H112M8 42V25L21 13.5L34 25V42M17.5 42V33H24.5V42M28 19.69V4H52V42M34 10V25M40 10V36M46 10V36M52 20H64V42M58 26V36"/><path fill="none" stroke="#C9A66B" stroke-width="2.6" d="M78.33 22.88L93.88 7.33L100.67 14.12L85.12 29.67ZM81.51 19.7L88.3 26.49M90.7 10.51L97.49 17.3M92.89 21.89L107.18 36.18M74.5 42V37H95.5V42"/></svg>';
const NX_PROBATE = [
  ['<div style="width:56px;height:56px;border-radius:50%;background:repeating-linear-gradient(135deg,#EAE6DD 0 6px,#DFDACF 6px 12px);flex:none"></div>',
   '<div style="width:56px;height:56px;border-radius:50%;background:#12213F;flex:none;display:flex;align-items:center;justify-content:center">' + NX_MARK + '</div>', 1, 1],
  ['<span>Updated 3 October 2026</span>', '<span>Updated ' + NX_DAY_TEXT + '</span>', 1, 1],
  ['<a href="/estate-agents-stoke-on-trent" style="border:1.5px solid #12213F;border-radius:999px;padding:9px 16px">Staffordshire</a>',
   '<a href="/estate-agents-staffordshire" style="border:1.5px solid #12213F;border-radius:999px;padding:9px 16px">Staffordshire</a>', 1, 1],
  ['and we can start before the grant arrives.</p>', 'and we can start before the grant arrives. Our online auctions are launching soon, so ask us now for a free valuation and we will advise on both routes.</p>', 1, 1],
];

// Homepage: phone-sized copies of the photos (the tiles show at about 170 to 350 px but loaded 1,600 px images).
const NX_UNSPLASH = {
  "home-hero-poster": "1773665230660-161c58f76c5f", "g-selling": "1774156720905-11b4f15b284d", "buy": "1771354959667-96360bf59eab",
  "g-commercial": "1692630241967-8e0e62be8a93", "auctions": "1654588833369-5174f4640cd2", "probate-house": "1732721176814-c0bc82db3971",
  "stoke": "1584132214649-86e5d5f185c9", "birmingham": "1719669753130-38c2245c014b", "solihull": "1697055783300-c9b593501aa7",
  "coventry": "1631557622935-f27d08f231a9", "wolverhampton": "1706608936557-58e29826a511", "staffordshire": "1629845964841-7e4287c36c71",
  "warwickshire": "1698515497507-31ea92e47607",
};
function nxSrcset(id, widths) {
  return widths.map((w) => "https://images.unsplash.com/photo-" + id + "?w=" + w + "&amp;q=72&amp;auto=format&amp;fit=crop " + w + "w").join(", ");
}
function nxHomeImages(h) {
  return h.replace(/<img ([^>]*?)src="\/ae-img\/([a-z0-9-]+)\.jpg"([^>]*)>/g, (m, pre, name, post) => {
    const id = NX_UNSPLASH[name];
    if (!id || m.includes("srcset")) return m;
    let set, sizes;
    if (name === "home-hero-poster") { set = nxSrcset(id, [800, 1200, 1600, 2000]); sizes = "100vw"; }
    else if (name === "probate-house") { set = nxSrcset(id, [600, 900, 1200]); sizes = "(max-width: 900px) 92vw, 500px"; }
    else { set = nxSrcset(id, [400, 600, 900]); sizes = "(max-width: 900px) 46vw, 280px"; }
    return '<img ' + pre + 'src="/ae-img/' + name + '.jpg" srcset="' + set + '" sizes="' + sizes + '"' + post + '>';
  });
}

// Chat box: load the ElevenLabs script on the visitor's first touch, scroll, click or key (or after 6 seconds), not during page load.
// (No mousemove: browsers send a fake one when the page lays out under the pointer, which would load it at once.)
const NX_CHAT_OLD = '<script>if(!window.__aeChatJs){window.__aeChatJs=1;if(!customElements.get("elevenlabs-convai")){var s=document.createElement("script");s.src="https://unpkg.com/@elevenlabs/convai-widget-embed@0.30.0/dist/index.js";s.async=true;document.head.appendChild(s);}}</script>';
const NX_CHAT_NEW = '<script>if(!window.__aeChatJs){window.__aeChatJs=1;(function(){var d=0,ev=["pointerdown","touchstart","keydown","scroll","wheel"];function go(){if(d)return;d=1;ev.forEach(function(e){removeEventListener(e,go,true)});if(!customElements.get("elevenlabs-convai")){var s=document.createElement("script");s.src="https://unpkg.com/@elevenlabs/convai-widget-embed@0.30.0/dist/index.js";s.async=true;document.head.appendChild(s);}}ev.forEach(function(e){addEventListener(e,go,{capture:true,passive:true})});setTimeout(go,6000)})()}</script>';

// Umami (already counting page views, no cookies): also count phone, WhatsApp and email taps and form sends, with the page they came from.
const NX_EVENTS = '<script>(function(){if(window.__aeEv)return;window.__aeEv=1;function t(n,d){try{if(window.umami)window.umami.track(n,d)}catch(e){}}' +
  'document.addEventListener("click",function(e){var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;if(!a)return;var h=a.getAttribute("href")||"",p=location.pathname;' +
  'if(h.indexOf("tel:")===0)t("Phone tap",{page:p});else if(h.indexOf("wa.me")>-1||h.indexOf("whatsapp")>-1)t("WhatsApp tap",{page:p});else if(h.indexOf("mailto:")===0)t("Email tap",{page:p})},true);' +
  'document.addEventListener("submit",function(e){var f=e.target||{},k=((f.getAttribute&&f.getAttribute("data-t"))||f.id||"")+"",p=location.pathname,n="Form sent";' +
  'if(k==="aeh-val"||k==="aes-cf")n="Valuation started";else if(k==="seller"||(p==="/sell"&&k==="form"))n="Valuation request";else if(p==="/instruct")n="Instruct form";else if(k==="buyer")n="Buyer registration";else if(k==="auction")n="Auction interest";' +
  't(n,{page:p})},true)})()</script>';

function nxHtml(h, path) {
  h = h.split(NX_OG_OLD).join(NX_OG_NEW);
  h = nxSwap(h, NX_CHAT_OLD, NX_CHAT_NEW, 1, 1);
  if (path === "/probate-property-auction") for (const [a, b, n, t] of NX_PROBATE) h = nxSwap(h, a, b, n, t);
  if (path === "/") h = nxHomeImages(h);
  if (!h.includes("window.__aeEv") && h.includes("cloud.umami.is/script.js")) {
    const i = h.lastIndexOf("</body>");
    if (i > -1) h = h.slice(0, i) + NX_EVENTS + h.slice(i);
  }
  return h;
}

async function nxAfter(request, res) {
  try {
    if (request.method !== "GET" || !res || res.status !== 200) return res;
    const path = new URL(request.url).pathname;
    const type = res.headers.get("content-type") || "";
    if (path === "/sitemap.xml" && type.includes("xml")) {
      const xml = nxSitemap(await res.text());
      const hd = new Headers(res.headers); hd.delete("content-length");
      return new Response(xml, { status: 200, headers: hd });
    }
    if (!type.includes("text/html")) return res;
    const html = nxHtml(await res.text(), path);
    const hd = new Headers(res.headers); hd.delete("content-length");
    return new Response(html, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return res; }
}
// NX_EXPORT (the Worker's only export):
export default {
  ...AE_MAIN,
  async fetch(request, env, ctx) {
    try { const early = await nxRoute(request); if (early) return early; } catch (e) {}
    return nxAfter(request, await AE_MAIN.fetch(request, env, ctx));
  },
};
// ---------- end of next improvements ----------
