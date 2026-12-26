// ===== Areas links (AR2) 26 Dec 2026: the 10 new Birmingham neighbourhood pages join the /areas "more places nearby" list. Undo: AR2_ON = false =====
const AR2_ON = true;
const AR2_NEW = [
  ["edgbaston", "b15", "Edgbaston"], ["harborne", "b17", "Harborne"], ["moseley", "b13", "Moseley"],
  ["erdington", "b23", "Erdington"], ["great-barr", "b43", "Great Barr"], ["castle-bromwich", "b36", "Castle Bromwich"],
  ["selly-oak", "b29", "Selly Oak"], ["hall-green", "b28", "Hall Green"], ["acocks-green", "b27", "Acocks Green"],
  ["kings-norton", "b38", "Kings Norton"]
];
function ar2Html(h) {
  const anchor = '<li><a href="/estate-agents-sheldon"';
  const a = h.indexOf(anchor);
  if (a < 0) return h;
  const s = h.lastIndexOf('<details class="ar-more"><summary>', a);
  const e = h.indexOf('</ul></div>', a);
  if (s < 0 || e < 0) return h;
  const add = AR2_NEW.filter((x) => h.indexOf('href="/estate-agents-' + x[0] + '"') < 0)
    .map((x) => '<li><a href="/estate-agents-' + x[0] + '" data-d="' + x[1] + '"><i>Estate agents in </i>' + x[2] + '</a></li>');
  if (!add.length) return h;
  let head = h.slice(s, e).replace(/<summary>(\d+) more places nearby<\/summary>/, (m, n) => '<summary>' + (Number(n) + add.length) + ' more places nearby</summary>');
  return h.slice(0, s) + head + add.join('') + h.slice(e);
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
