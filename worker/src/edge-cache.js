// On the live Worker since 26 Dec 2026 and kept in the source here since 2 Jan 2027, so a publish can't drop it.

// ---------- Edge cache (EC_), 26 Dec 2026: one-minute copy of public pages for logged-out visitors ----------
// Thread "Find and fix bugs across the site" (Thanby: "slow to load at times"). Every page here waits on D1 (WEUR);
// a logged-out visitor gets a copy up to EC_TTL seconds old from this colo's cache instead.
// Never cached: anything but GET, anyone with a login/preview cookie, responses that set a cookie or aren't 200 HTML,
// paths outside EC_OK, and (auctions) any page that shows a lot, so bids and live prices are always fresh. Off switch: EC_ON.
const EC_ON = true;
const EC_TTL = 60;
const EC_COOKIES = /(?:^|;\s*)(?:__Host-ae_s|ae_s|ae_in|au_pv|pl_pv)=/;
export function ecWrap(inner, ok, unsafeHtml) {
  return Object.assign(Object.create(Object.getPrototypeOf(inner)), inner, {
    async fetch(req, env, ctx) {
      const run = () => inner.fetch(req, env, ctx);
      if (!EC_ON || req.method !== "GET" || EC_COOKIES.test(req.headers.get("cookie") || "") || req.headers.get("authorization")) return run();
      let u;
      try { u = new URL(req.url); } catch (e) { return run(); }
      const path = u.pathname.replace(/\/+$/, "") || "/";
      if (!ok(path) || typeof caches === "undefined") return run();
      const key = new Request(u.origin + path + u.search + (u.search ? "&" : "?") + "__ec=1", { method: "GET" });
      const cache = caches.default;
      try {
        const hit = await cache.match(key);
        if (hit) { const h = new Headers(hit.headers); h.set("cache-control", h.get("x-ec-cc") || "no-store"); h.delete("x-ec-cc"); h.set("x-ec", "hit"); return new Response(hit.body, { status: 200, headers: h }); }
      } catch (e) {}
      const res = await run();
      try {
        if (res.status !== 200 || res.headers.has("set-cookie") || !(res.headers.get("content-type") || "").includes("text/html")) return res;
        const html = await res.clone().text();
        if (unsafeHtml && unsafeHtml.test(html)) return res;
        const h = new Headers(res.headers);
        h.set("x-ec-cc", res.headers.get("cache-control") || "no-store");
        h.set("cache-control", "public, max-age=" + EC_TTL);
        h.delete("content-length");
        ctx.waitUntil(cache.put(key, new Response(html, { status: 200, headers: h })).catch(() => {}));
      } catch (e) {}
      return res;
    },
  });
}
// ---------- end of Edge cache ----------
