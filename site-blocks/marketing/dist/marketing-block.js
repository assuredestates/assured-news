// ---------- How we market (21 December 2026) ----------
// A new page, /how-we-market: what a seller gets when we market their home. It wraps the finished Worker (the Fixes
// block and everything inside it), so nothing in the older blocks is edited.
//   /how-we-market    the frame of an ordinary page (/glossary, as the Commercial page does) with a new middle.
//   /sitemap.xml      gains the page's address.
//   four pages        gain one link each to the new page (MK_LINKS), put in only where the wording it follows is
//                     found exactly once. If that wording changes, the link is simply left out.
// The page is built from the shared picture-page parts (classes px-, styles PX_STYLE, sold strip pxSold) and the
// site's enquiry form (gfBand). Each is checked before use: without the styles the page is not answered at all,
// without the sold strip or the form it is shown without them.
// Every statement on the page is one the site already makes (/our-promise, /faq, /instruct, /auctions) or one the
// owner has confirmed: the portals we use (21 December 2026; named, but not promised per home or tied to the fee,
// at the owner's request), professional photographs and a floor plan included, drone
// footage at extra cost and priced on request. It names no fee figure, so a fee change does not touch it.
// OFF SWITCH: set MK_ON to false. The page is no longer answered and the links and sitemap line go.
const MK_ON = true;
const MK_PATH = "/how-we-market", MK_URL = "https://assuredestates.co.uk/how-we-market", MK_DATE = "2026-12-21";
const MK_TITLE = "How we market your home | Assured Estates";
const MK_DESC = "Professional photographs, a measured floor plan, viewings and an update every Friday. We use the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket.";
const mkBytes = (s) => new TextEncoder().encode(s);
// First place pat starts in b at or after from and before to, or -1.
function mkFind(b, pat, from, to) {
  const n = pat.length, c = pat[0], end = Math.min(to === undefined ? b.length : to, b.length) - n;
  let i = b.indexOf(c, from || 0);
  while (i !== -1 && i <= end) {
    let k = 1;
    while (k !== n && b[i + k] === pat[k]) k++;
    if (k === n) return i;
    i = b.indexOf(c, i + 1);
  }
  return -1;
}
// b with each [at, cut, bytes] edit applied, or null when two edits overlap.
function mkSplice(b, edits) {
  edits.sort((x, y) => x[0] - y[0]);
  let size = b.length;
  for (let i = 0; i < edits.length; i++) {
    if (i && edits[i][0] < edits[i - 1][0] + edits[i - 1][1]) return null;
    size += edits[i][2].length - edits[i][1];
  }
  const out = new Uint8Array(size);
  let from = 0, to = 0;
  for (const e of edits) {
    out.set(b.subarray(from, e[0]), to); to += e[0] - from;
    out.set(e[2], to); to += e[2].length; from = e[0] + e[1];
  }
  out.set(b.subarray(from), to);
  return out;
}
const MK_STYLE = mkBytes('<style id="mk-css">' + ".mk-page .px-stats{margin:0}.mk-page .px-band.mk-first{padding-bottom:0}.mk-rows{display:grid;gap:72px}.mk-row{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);gap:64px;align-items:center}.mk-row:nth-child(even) .mk-pic{order:2}.mk-pic{position:relative;margin:0;overflow:hidden;background:#E9EDF0}.mk-pic img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover}.mk-tag{position:absolute;left:0;top:0;background:#1E2328;color:#fff;font-size:12px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;padding:10px 16px}.mk-txt>small{display:block;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#2F4558;margin:0 0 10px}.mk-txt h2{font-weight:400;font-size:clamp(26px,2.8vw,36px);line-height:1.15;margin:0 0 16px;color:#1E2328}.mk-txt p{font-size:16.5px;line-height:1.65;color:#3C454D;margin:0 0 14px;max-width:34em}.mk-txt p a,.mk-q p a{color:#2F4558;text-decoration:underline;text-underline-offset:3px}.mk-ticks{list-style:none;margin:20px 0 0;padding:0;max-width:34em}.mk-ticks li{position:relative;margin:0;padding:11px 0 11px 30px;border-top:1px solid #DDE2E7;font-size:15.5px;line-height:1.5;color:#1E2328}.mk-ticks li:last-child{border-bottom:1px solid #DDE2E7}.mk-ticks li:before{content:\"\";position:absolute;left:2px;top:17px;width:11px;height:6px;border-left:2px solid #2F4558;border-bottom:2px solid #2F4558;transform:rotate(-45deg)}.mk-portals{list-style:none;margin:4px 0 18px;padding:0;display:flex;flex-wrap:wrap;gap:8px}.mk-portals li{margin:0;border:1px solid #C9D1D8;background:#fff;padding:9px 14px;font-size:14.5px;font-weight:600;color:#1E2328}.mk-note{margin:26px 0 0;font-size:14.5px;line-height:1.6;color:#56606A;max-width:52em}.mk-faqs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.9fr);gap:72px;align-items:start}.mk-ask{position:sticky;top:112px}.mk-ask h2{font-weight:400;font-size:clamp(26px,3vw,38px);line-height:1.15;margin:0 0 12px;color:#1E2328}.mk-ask>p{margin:0;color:#56606A;font-size:16px;line-height:1.6}.mk-ask>p.gf-cw{margin-top:20px;max-width:340px}.mk-q{border-top:1px solid #DDE2E7;padding:22px 0}.mk-q:last-child{border-bottom:1px solid #DDE2E7}.mk-q h3{font-family:Inter,system-ui,sans-serif!important;font-size:18px;line-height:1.4;font-weight:600;margin:0 0 8px;color:#1E2328}.mk-q p{margin:0;font-size:16px;line-height:1.65;color:#3C454D}@media (max-width:900px){.mk-rows{gap:44px}.mk-row{grid-template-columns:1fr;gap:20px}.mk-row:nth-child(even) .mk-pic{order:0}.mk-pic img{aspect-ratio:16/10}.mk-txt p{font-size:16px}.mk-faqs{grid-template-columns:1fr;gap:26px}.mk-ask{position:static}.mk-q{padding:18px 0}.mk-q h3{font-size:17px}}" + "</style>");
// Photos (Unsplash, free licence; no credit shown, as on the rest of the site). None is used on another page.
const MK_PHOTO = {
  cam: ["1780147333181-ae465cee9d33", "A camera on a tripod set up to photograph a bright living room", "70% 45%"],
  room: ["1633505899118-4ca6bd143043", "A bright living room with two sofas and tall windows", "50% 60%"],
  plan: ["1610650394144-a778795cf585", "A measured floor plan drawing on a desk with pencils and a ruler", "50% 50%"],
  web: ["1740220501390-90302389b06a", "A person looking at a phone beside an open laptop", "60% 50%"],
  drone: ["1773750923572-452c49f556b2", "A small camera drone in flight against a clear blue sky", "50% 50%"],
};
const mkU = (id, w) => "https://images.unsplash.com/photo-" + id + "?w=" + w + "&amp;q=72&amp;auto=format&amp;fit=crop";
function mkImg(k, top) {
  const p = MK_PHOTO[k], ws = top ? [640, 960, 1400, 1920] : [480, 720, 1100];
  return '<img src="' + mkU(p[0], top ? 1400 : 720) + '" srcset="' + ws.map((w) => mkU(p[0], w) + " " + w + "w").join(", ") + '" sizes="' + (top ? "100vw" : "(max-width: 900px) 94vw, 620px") +
    '" alt="' + p[1] + '" width="' + (top ? 1600 : 1100) + '" height="' + (top ? 700 : 825) + '"' + (top ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"') + ' style="object-position:' + p[2] + '" onerror="this.remove()">';
}
const mkIco = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
const MK_I = {
  camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z", tick: "M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-5",
  globe: "M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
  cal: "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M8 14h3M8 17h6",
  people: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.2a3.5 3.5 0 010 6.6M18 14.8c2.2.6 3.5 2.3 3.5 5.2",
  chat: "M4 5h16v11H9l-5 4zM8 10.5h.01M12 10.5h.01M16 10.5h.01", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
  open: "M7 11V8a5 5 0 019.6-2M5 11h14v10H5zM12 15v2", page: "M4 5h16v14H4zM4 9h16M8 13h5M8 16h8", tag: "M3 12V4h8l10 10-8 8zM7.5 8h.01",
  chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
};
// The questions, used for the page and for its data block, so the two can never differ.
const MK_FAQ = [
  ["Do I pay anything up front?", "No. There is nothing to pay when you instruct us. The photographs and the floor plan are included in our fee, which is paid from the sale money on completion, and if we do not sell your home you do not pay us.", ' Every figure is on our <a href="/fees">fees page</a>.'],
  ["Where will my home be advertised?", "We use the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket, alongside our own website.", ""],
  ["Can I see the listing before it goes live?", "Yes. You see the photographs, the floor plan and the description, and nothing is advertised until you have approved it.", ""],
  ["Do I have to show buyers round?", "No, it is your choice. We can accompany viewings for you, or you can show buyers round yourself if you prefer. Either way, within one working day you hear what the buyer thought.", ""],
  ["How much is drone footage?", "Drone footage is an optional extra and costs more. Ask us and we will give you a price before anything is booked.", ""],
  ["What if my home is not getting viewings?", "Your Friday update shows the week's viewings and enquiries, so you can see how the listing is doing. If we think something should change, such as the asking price, we show you the evidence first and you decide.", ""],
  ["How long do I sign up for?", "Our agreement with sellers runs for 12 weeks, with a two-week notice period. That gives us time to photograph your home, market it and find the right buyer.", ""],
  ["What if I sell at auction instead?", "Photographs, marketing and the legal pack are included in the auction fee, with no entry fee to pay up front. Every lot has its own page, and the catalogue is published four to six weeks before the auction. Our first auction is in late June 2027.", ' See <a href="/auctions">how our auctions work</a>.'],
];
function mkData() {
  const org = { "@type": "Organization", name: "Assured Estates", url: "https://assuredestates.co.uk/" };
  const d = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", name: "How we market your home", description: MK_DESC, url: MK_URL, dateModified: MK_DATE, publisher: org },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://assuredestates.co.uk/" }, { "@type": "ListItem", position: 2, name: "How we market your home", item: MK_URL }] },
    { "@type": "FAQPage", mainEntity: MK_FAQ.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) },
  ] };
  return '<script type="application/ld+json">' + JSON.stringify(d).replace(/</g, "\\u003c") + "</script>";
}
// The middle of the page. Made once.
let MK_MAIN = null;
function mkMain() {
  if (MK_MAIN) return MK_MAIN;
  let band = "", sold = "";
  try { if (typeof gfBand === "function") band = gfBand("seller"); } catch (e) { band = ""; }
  try { if (typeof pxSold === "function") sold = pxSold("mix", "") || ""; } catch (e) { sold = ""; }
  const val = band ? "#gf" : "/sell#form";
  const btn = (cls, text, href) => '<a class="px-btn ' + cls + '" href="' + href + '">' + text + "</a>";
  const head = (h, p) => '<div class="px-head"><div><h2>' + h + "</h2>" + (p ? "<p>" + p + "</p>" : "") + "</div></div>";
  const tile = (x) => "<li>" + mkIco(x[0]) + "<b>" + x[1] + "</b><span>" + x[2] + "</span></li>";
  const link = (x) => '<li><a class="px-t" href="' + x[0] + '"><b>' + x[1] + "</b><span>" + x[2] + "</span></a></li>";
  const row = (k, tag, small, h, body) => '<div class="mk-row"><figure class="mk-pic">' + mkImg(k, false) + (tag ? '<span class="mk-tag">' + tag + "</span>" : "") + '</figure><div class="mk-txt"><small>' + small + "</small><h2>" + h + "</h2>" + body + "</div></div>";
  const ticks = (a) => '<ul class="mk-ticks">' + a.map((x) => "<li>" + x + "</li>").join("") + "</ul>";
  const html = '<main class="mk-page">' +
    '<section class="px-hero px-k-mk">' + mkImg("cam", true) + '<div class="px-hero-in"><p class="px-crumbs"><a href="/">Home</a><span>/</span>How we market your home</p><p class="px-kick">Estate agency &middot; marketing</p>' +
    "<h1>How we market your home</h1>" +
    '<p class="px-lede">Professional photographs and a measured floor plan, advertised where buyers search. We can accompany viewings for you, and we update you every Friday until the day you complete.</p>' +
    '<div class="px-btns">' + btn("px-w", "Get a free valuation", val) + btn("px-o", "See what is included", "#mk-inc") + "</div>" +
    '<ul class="px-facts"><li>Nothing to pay up front</li><li>You approve the listing first</li><li>No sale, no fee</li></ul></div></section>' +

    '<section id="mk-inc"><div class="px-band mk-first"><div class="px-stats">' +
    "<div><b>Every Friday</b><span>An update on viewings, feedback, enquiries and offers, whether or not there is news.</span></div>" +
    "<div><b>&pound;0 up front</b><span>Nothing to pay when you instruct us. Our fee is paid from the sale money on completion.</span></div>" +
    "<div><b>1 working day</b><span>The longest you wait to hear what a buyer thought of your home after a viewing.</span></div>" +
    "</div></div>" +
    '<div class="px-band"><div class="mk-rows">' +
    row("room", "", "Photography", "Photographs taken by a professional",
      "<p>Most buyers see your home on a screen before they see it in person, so the photographs are the first viewing. Every home we sell is photographed by a professional photographer, not on a phone.</p>" +
      '<p>Getting ready for the photographer? Read <a href="/guides/preparing-your-home-for-viewings">preparing your home for viewings</a>.</p>' +
      ticks(["Included in the fee", "You see every photograph before the listing goes live"])) +
    row("plan", "", "Floor plan", "A floor plan, measured and drawn",
      "<p>A floor plan shows a buyer how the rooms fit together before they book a viewing, so the people who come round already know the layout could suit them.</p>" +
      ticks(["Measured and drawn for your listing", "Included in the fee"])) +
    row("web", "", "Online", "Listed where buyers search",
      "<p>Most buyers start their search on a property portal, so that is where we advertise. We use the major portals, including these.</p>" +
      '<ul class="mk-portals"><li>Rightmove</li><li>Zoopla</li><li>PrimeLocation</li><li>OnTheMarket</li></ul>' +
      "<p>It is on our own website too, where a buyer can save it, work out the mortgage and ask for a viewing.</p>" +
      ticks(["A description written for your home, not copied from a template", "You approve the listing before it goes live"])) +
    row("drone", "Optional extra", "Drone footage", "Drone footage, if you want it",
      "<p>Drone footage shows what a photograph from the ground cannot: the whole plot, the land and what is around it. It suits homes with a large garden, land or a view.</p>" +
      "<p>It costs extra. Ask us and we will give you a price first, and nothing is added without your say-so.</p>") +
    "</div></div></section>" +

    '<section class="px-grey"><div class="px-band">' + head("Also included", "What every seller gets from us, from the first viewing to the day you complete.") + '<ul class="px-tiles">' +
    [[MK_I.eye, "Viewings, your choice", "We can accompany viewings for you, or you can show buyers round yourself. Tell us which you prefer."],
      [MK_I.people, "Buyers registered with us", "Buyers who have told us what they are looking for are contacted when a matching home comes up."],
      [MK_I.chat, "Enquiries by phone, WhatsApp or online", "Buyers can call, message us on WhatsApp or ask through the website, 8am to 6pm, Monday to Saturday."],
      [MK_I.user, "One named person", "The same person looks after your sale from the valuation to completion."],
      [MK_I.tag, "Every offer passed on", "We tell you about every offer as soon as we receive it, with the buyer&rsquo;s position checked. The decision is always yours."],
      [MK_I.cal, "Chased to completion", "Once you accept an offer, we chase both solicitors, the buyer and the rest of the chain every week."]].map(tile).join("") +
    "</ul></div></section>" +

    '<section><div class="px-band">' + head("From your go-ahead to your first viewing", "Marketing starts once you have signed our agreement and we have confirmed your identity, as the law requires.") + '<ol class="px-steps">' +
    [[MK_I.camera, "Photographs and floor plan", "We arrange both, at a time that suits you."],
      [MK_I.tick, "You approve the listing", "You see the photographs, floor plan and description. Nothing goes live until you say yes."],
      [MK_I.globe, "Your home goes live", "On the portals and on our own website."],
      [MK_I.eye, "Viewings begin", "We accompany them, or you show buyers round yourself. Within one working day you hear what each buyer thought."],
      [MK_I.cal, "An update every Friday", "Viewings, feedback, enquiries and offers, until the day you complete."]].map(tile).join("") +
    "</ol></div></section>" +

    '<section class="px-grey"><div class="px-band">' + head("You always know how it is going", "") + '<ul class="px-tiles px-inv">' +
    [[MK_I.page, "Your own progress page", "A private page for your sale, with no login needed. It shows your viewings, your enquiries and how many offers have come in."],
      [MK_I.cal, "What each Friday update covers", "The week&rsquo;s viewings and what each buyer said, the viewings booked, new enquiries and any offers."],
      [MK_I.chart, "Evidence before any price change", "If we ever suggest changing your asking price, we show you the sold prices behind it first."]].map(tile).join("") +
    '</ul><p class="mk-note">These are among the commitments we make to every seller. <a href="/our-promise">Read all twelve</a>.</p></div></section>' +

    sold + band +

    '<section><div class="px-band"><div class="mk-faqs"><div class="mk-ask"><h2>Questions sellers ask</h2><p>Something else you would like to know? Call or WhatsApp us, 8am to 6pm, Monday to Saturday.</p>' +
    '<p class="gf-cw"><a class="gf-call" href="tel:+441218150208">Call 0121 815 0208</a><a class="gf-wa gf-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></p></div><div class="mk-faq">' +
    MK_FAQ.map((q) => '<div class="mk-q"><h3>' + q[0] + "</h3><p>" + q[1].replace(/'/g, "&rsquo;") + q[2] + "</p></div>").join("") +
    "</div></div></div></section>" +

    '<section class="px-grey"><div class="px-band">' + head("Read next", "") + '<ul class="px-tiles">' +
    [["/our-promise", "Our 12 promises", "The commitments behind this page, written down so you can hold us to them."],
      ["/fees", "Our fees", "Every figure, with worked examples."],
      ["/sold", "Recently sold", "Homes sold across Staffordshire and the Midlands."],
      ["/guides/preparing-your-home-for-viewings", "Preparing your home for viewings", "Simple things that help, room by room."],
      ["/which-route", "Estate agency or auction?", "A one-minute check of which route suits your property."]].map(link).join("") +
    '<li class="px-dark"><a class="px-t" href="/instruct"><b>Ready to sell?</b><span>Instruct us online in about three minutes.</span></a></li></ul></div></section>' +
    "</main>";
  return (MK_MAIN = mkBytes(html));
}
const MK_P = { head: mkBytes("</head>"), main: mkBytes("<main"), mainEnd: mkBytes("</main>"), title: mkBytes("<title>"), titleEnd: mkBytes("</title>"), desc: mkBytes('<meta name="description" content="'),
  canon: mkBytes('<link rel="canonical" href="'), ogt: mkBytes('<meta property="og:title" content="'), ogd: mkBytes('<meta property="og:description" content="'), ogu: mkBytes('<meta property="og:url" content="'),
  q: mkBytes('"'), ld: mkBytes('<script type="application/ld+json">'), ldEnd: mkBytes("</script>"), px: mkBytes('<style id="px-css">'), done: mkBytes('<style id="mk-css">'), html: mkBytes("text/html") };
// The frame page's bytes with its middle and its title lines swapped for this page's, or null.
function mkPage(b) {
  const P = MK_P, head = mkFind(b, P.head, 0), m = head < 0 ? -1 : mkFind(b, P.main, head), z = m < 0 ? -1 : mkFind(b, P.mainEnd, m);
  if (z < 0 || mkFind(b, P.main, m + 1) > -1) return null;
  const edits = [], esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  let swaps = 0;
  const swap = (open, close, val) => { const a = mkFind(b, open, 0, head), s = a + open.length, e = a < 0 ? -1 : mkFind(b, close, s, head); if (e > -1) { edits.push([s, e - s, mkBytes(val)]); swaps++; } };
  swap(P.title, P.titleEnd, esc(MK_TITLE)); swap(P.desc, P.q, esc(MK_DESC)); swap(P.canon, P.q, MK_URL);
  swap(P.ogt, P.q, esc(MK_TITLE)); swap(P.ogd, P.q, esc(MK_DESC)); swap(P.ogu, P.q, MK_URL);
  if (swaps < 4) return null;
  // the frame page's own data block describes the frame page, so it goes
  const ld = mkFind(b, P.ld, 0, head), lz = ld < 0 ? -1 : mkFind(b, P.ldEnd, ld, head);
  if (lz > -1) edits.push([ld, lz + P.ldEnd.length - ld, new Uint8Array(0)]);
  // the shared picture-page styles, unless the frame already carries them; without them the page is not answered
  let styles = MK_STYLE;
  if (mkFind(b, P.px, 0, head) < 0) {
    if (typeof PX_STYLE === "undefined" || !PX_STYLE || !PX_STYLE.length) return null;
    styles = new Uint8Array(PX_STYLE.length + MK_STYLE.length); styles.set(PX_STYLE, 0); styles.set(MK_STYLE, PX_STYLE.length);
  }
  const data = mkBytes(mkData()), top = new Uint8Array(styles.length + data.length);
  top.set(styles, 0); top.set(data, styles.length);
  edits.push([head, 0, top]);
  edits.push([m, z + P.mainEnd.length - m, mkMain()]);
  return mkSplice(b, edits);
}
async function mkServe(request, env, ctx, inner) {
  const url = new URL(request.url), hd = new Headers({ accept: "text/html" }), ck = request.headers.get("cookie"), ua = request.headers.get("user-agent");
  if (ck) hd.set("cookie", ck);
  if (ua && ua !== "assured-reports") hd.set("user-agent", ua);
  const res = await inner.fetch(new Request(url.origin + "/glossary", { headers: hd }), env, ctx);
  if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return null;
  const out = mkPage(new Uint8Array(await res.arrayBuffer()));
  if (!out) return null;
  const oh = new Headers(res.headers); oh.delete("content-length"); oh.delete("etag"); oh.delete("last-modified");
  oh.set("content-type", "text/html; charset=utf-8"); oh.set("cache-control", "public, max-age=300");
  return new Response(request.method === "HEAD" ? null : out, { status: 200, headers: oh });
}
// One link to the new page on each of four pages that already talk about marketing. [wording it follows, what is added].
const MK_A = '<a href="' + MK_PATH + '">';
const MK_LINKS = {
  "/instruct": ["<p>Everything in this list is included in the fee.</p>", "<p>" + MK_A + "See how we market your home</a>, step by step.</p>"],
  "/estate-agency": ["so you don't have to show people round yourself.", " " + MK_A + "How we market your home</a>."],
  "/faq": ["<p>On Rightmove, Zoopla, PrimeLocation and OnTheMarket, and on our own website. All of these are included in the fee.", " " + MK_A + "How we market your home</a>."],
  "/our-promise": ["You see the listing and approve it before it goes live.", " " + MK_A + "How we market your home</a>."],
};
const MK_LINKB = {};
for (const k in MK_LINKS) MK_LINKB[k] = [mkBytes(MK_LINKS[k][0]), mkBytes(MK_LINKS[k][1])];
// The page's bytes with its link added, or null to leave the page exactly as it is.
function mkLinked(b, p) {
  const L = MK_LINKB[p];
  if (!L) return null;
  const a = mkFind(b, L[0], 0);
  if (a < 0 || mkFind(b, L[0], a + 1) > -1 || mkFind(b, mkBytes('href="' + MK_PATH + '"'), 0) > -1) return null;
  return mkSplice(b, [[a + L[0].length, 0, L[1]]]);
}
function mkSitemap(text) {
  if (text.includes(MK_URL + "</loc>") || !text.includes("</urlset>")) return text;
  return text.replace("</urlset>", "<url><loc>" + MK_URL + "</loc><lastmod>" + MK_DATE + "</lastmod></url></urlset>");
}
async function mkFetch(request, env, ctx, inner) {
  // Without the picture-page styles the page cannot be drawn, so the block steps aside altogether: no page, no links to it.
  if (!MK_ON || typeof PX_STYLE === "undefined" || !PX_STYLE || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let p = "";
  try { p = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  if (p === MK_PATH) {
    try { const r = await mkServe(request, env, ctx, inner); if (r) return r; } catch (e) {}
    return inner.fetch(request, env, ctx);
  }
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || request.method !== "GET" || res.status !== 200) return res;
    if (p === "/sitemap.xml") {
      const spare = res.clone();
      try { const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); return new Response(mkSitemap(await res.text()), { status: 200, headers: hd }); } catch (e) { return spare; }
    }
    if (!MK_LINKB[p] || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let buf = null;
    try {
      buf = new Uint8Array(await res.arrayBuffer());
      const out = mkLinked(buf, p);
      if (!out) return new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return buf ? new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
  } catch (e) { return res; }
}
export default Object.assign({}, MK_INNER, { fetch(request, env, ctx) { return mkFetch(request, env, ctx, MK_INNER); } });
// ---------- end of How we market ----------
