// ===== Areas links (AR2) 26 Dec 2026: new Birmingham and Stoke-on-Trent neighbourhood pages join the /areas "more places nearby" list. Undo: AR2_ON = false =====
const AR2_ON = true;
const AR2_GROUPS = [
  ["sheldon", [
    ["edgbaston", "b15", "Edgbaston"], ["harborne", "b17", "Harborne"], ["moseley", "b13", "Moseley"],
    ["erdington", "b23", "Erdington"], ["great-barr", "b43", "Great Barr"], ["castle-bromwich", "b36", "Castle Bromwich"],
    ["selly-oak", "b29", "Selly Oak"], ["hall-green", "b28", "Hall Green"], ["acocks-green", "b27", "Acocks Green"],
    ["kings-norton", "b38", "Kings Norton"]
  ]],
  ["hanley", [
    ["stoke-upon-trent", "st4", "Stoke-upon-Trent"], ["shelton", "st1", "Shelton and Etruria"],
    ["cobridge", "st1", "Cobridge"], ["birches-head", "st1", "Birches Head and Sneyd Green"]
  ]]
];
function ar2Group(h, first, items) {
  const anchor = '<li><a href="/estate-agents-' + first + '"';
  const a = h.indexOf(anchor);
  if (a < 0) return h;
  const s = h.lastIndexOf('<details class="ar-more"', a);
  const e = h.indexOf('</ul></div>', a);
  if (s < 0 || e < 0) return h;
  const add = items.filter((x) => h.indexOf('href="/estate-agents-' + x[0] + '"') < 0)
    .map((x) => '<li><a href="/estate-agents-' + x[0] + '" data-d="' + x[1] + '"><i>Estate agents in </i>' + x[2] + '</a></li>');
  if (!add.length) return h;
  const head = h.slice(s, e).replace(/<summary>(\d+) more places nearby<\/summary>/, (m, n) => '<summary>' + (Number(n) + add.length) + ' more places nearby</summary>');
  return h.slice(0, s) + head + add.join('') + h.slice(e);
}
function ar2Html(h) {
  for (const g of AR2_GROUPS) h = ar2Group(h, g[0], g[1]);
  return h;
}
const AR2_INNER = {
  async fetch(request, env, ctx) {
    const res = await AR2_PREV.fetch(request, env, ctx);
    try {
      if (!AR2_ON || request.method !== "GET") return res;
      const u = new URL(request.url);
      if (u.pathname !== "/areas" && u.pathname !== "/areas/") return res;
      if (res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html")) return res;
      const t = await res.text();
      const out = ar2Html(t);
      const hd = new Headers(res.headers);
      hd.delete("content-length");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) {
      return res;
    }
  }
};
export default AR2_INNER;
