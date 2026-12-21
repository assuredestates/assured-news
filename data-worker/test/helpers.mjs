// Stand-ins for Cloudflare KV and for the outside APIs. All figures here are made up.
export function kv() {
  const m = new Map();
  return { m, async get(k) { return m.has(k) ? m.get(k) : null; }, async put(k, v) { m.set(k, v); } };
}
export function res(status, body, type = "application/json") {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { "content-type": type } });
}
// routes: [[substring or RegExp, (url, init) => Response]]
export function stubFetch(routes, log = []) {
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    log.push({ url: u, headers: init.headers || {} });
    for (const [m, f] of routes) if (typeof m === "string" ? u.includes(m) : m.test(u)) return f(u, init);
    return res(404, { error: "no stub for " + u });
  };
  return log;
}
