// ---------- Home.co.uk portal (22 December 2026) ----------
// On 22 December 2026 the owner asked to "add home as a logo for where we list": Home.co.uk (free listings for
// agents) joins Rightmove, Zoopla, PrimeLocation and OnTheMarket. Thread "Add Home.co.uk to where we list".
// What it changes, on HTML pages (status 200 or 404) and /llms.txt, /llms-full.txt, as served:
//  1. the "We advertise on portals including" logo band: the official Home.co.uk logo (copied from home.co.uk's
//     own header, text recoloured #1E2328 like the other logos, pink heart kept) goes after OnTheMarket, with a
//     little CSS so seven logos sit neatly on phones (the last one spans both columns);
//  2. our own wording "Rightmove, Zoopla, PrimeLocation and OnTheMarket" gains "and Home.co.uk";
//  3. the portal list on /how-we-market gains a Home.co.uk item;
//  4. (added 22 Dec 2026, 13:07 UTC: "on the homepage button put propeorty and land auctions") the auction button
//     in the homepage hero (a.hx-door-auc) reads "Property and land auctions" instead of "Property auctions".
// General guide lines such as "Rightmove, Zoopla, OnTheMarket and PrimeLocation take listings from estate agents"
// are left alone. Running it twice changes nothing. Source: site-blocks/home-portal in the assured-news repo.
// OFF SWITCH: set HC_ON to false. Nothing else needs undoing.
const HC_ON = true;
const HC_LOGO = '__LOGO__';
const HC_CSS = '<style id="hc-css">html.rs .pt-hc{height:27px}@media (max-width:860px){html.rs .pt-hc{height:23px}html.rs .pt-logos>:last-child:nth-child(odd){grid-column:1/-1}}</style>';
const HC_TEXT_PATHS = ["/llms.txt", "/llms-full.txt"];
const HC_DOOR_OLD = "<b>Property auctions</b>";
const HC_DOOR_NEW = "<b>Property and land auctions</b>";
function hcDoor(s) {
  let from = 0;
  for (;;) {
    const i = s.indexOf("hx-door-auc", from);
    if (i === -1) return s;
    const end = s.indexOf("</a>", i);
    const j = s.indexOf(HC_DOOR_OLD, i);
    if (j !== -1 && (end === -1 || j < end)) s = s.slice(0, j) + HC_DOOR_NEW + s.slice(j + HC_DOOR_OLD.length);
    from = i + 11;
  }
}
function hcText(s) {
  s = hcDoor(s);
  if (s.indexOf("OnTheMarket") === -1) return s;
  if (s.indexOf('class="pt-hc"') === -1 && s.indexOf('<svg aria-label="CoStar" class="pt-cs"') !== -1) {
    s = s.replace('<svg aria-label="CoStar" class="pt-cs"', () => HC_LOGO + '<svg aria-label="CoStar" class="pt-cs"');
    if (s.indexOf('id="hc-css"') === -1) s = s.replace('<section class="pt-band-portals"', () => HC_CSS + '<section class="pt-band-portals"');
  }
  s = s.split("Rightmove, Zoopla, PrimeLocation and OnTheMarket").join("Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home.co.uk");
  s = s.split("<li>OnTheMarket</li></ul>").join("<li>OnTheMarket</li><li>Home.co.uk</li></ul>");
  return s;
}
async function hcFetch(request, env, ctx, inner) {
  if (!HC_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || (res.status !== 200 && res.status !== 404) || res.headers.get("content-encoding")) return res;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("text/html")) {
      if (!ct.includes("text/plain")) return res;
      let p = ""; try { p = new URL(request.url).pathname; } catch (e) { return res; }
      if (HC_TEXT_PATHS.indexOf(p) === -1) return res;
    }
    let text = null;
    try {
      text = await res.text();
      const out = hcText(text);
      if (out === text) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
export default Object.assign({}, HC_INNER, { fetch(request, env, ctx) { return hcFetch(request, env, ctx, HC_INNER); } });
// ---------- end of Home.co.uk portal ----------
