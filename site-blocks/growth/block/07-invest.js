// ---- Growth v1.1: rents and yields for investors on the local auction pages (/property-auction-<town>) ----
// The figures are kept by the report pages' Worker (assured-reports) and reached over the service binding REPORTS
// (Worker settings: Bindings, Service binding, name REPORTS, service assured-reports). With no binding, a slow
// answer or nothing to show, the page is served exactly as before.
const GI_MEM = new Map();
async function giFetch(slug) {
  const hit = GI_MEM.get(slug);
  if (hit && Date.now() - hit.at < 600000) return hit.v;
  let v = "";
  try {
    if (GR_ENV && GR_ENV.REPORTS) {
      const r = await Promise.race([GR_ENV.REPORTS.fetch("https://assuredestates.co.uk/house-prices/frag/invest/" + slug), new Promise((done) => setTimeout(() => done(null), 1500))]);
      if (r && r.status === 200) { const t = await r.text(); if (t.startsWith('<section class="gi"') && t.endsWith("</section>") && t.length < 20000) v = t; }
      else if (!r || r.status !== 204) return "";          // a failure is not remembered: the next view tries again
    }
  } catch (e) { return ""; }
  GI_MEM.set(slug, { at: Date.now(), v });
  return v;
}
async function giAfter(h, path) {
  const m = /^\/property-auction-([a-z-]+)$/.exec(path), ART = "</article>";
  if (!m || !GR_TOWNS[m[1]] || h.includes('<section class="gi"') || grCount(h, ART) !== 1) return h;
  const frag = await giFetch(m[1]);
  if (!frag) return h;
  const at = h.indexOf(ART);
  return h.slice(0, at) + "<!--gr-->" + frag + "<!--/gr-->" + h.slice(at);
}
