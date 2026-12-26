# Per-Worker wiring (the bundle ends `export { ..., NAME as default };`)
Append wrap.js before that export statement, then add one line and point default at it:

- assured-listings: `const __EC_DEFAULT = ecWrap(NAME, (p) => p === "/properties" || p === "/properties/commercial" || p === "/properties/residential", null);`
- assured-auctions: `const __EC_DEFAULT = ecWrap(NAME, (p) => ["/auctions/lots", "/auctions/residential", "/auctions/commercial", "/auctions/results", "/auctions/buying-guide", "/auctions/selling-guide"].includes(p), /\/auctions\/lot\//);`
- assured-news: `const __EC_DEFAULT = ecWrap(NAME, (p) => (p === "/news" || p.startsWith("/news/")) && !/(subscribe|confirm|unsub|api|admin|preview|sync|email|feed|\.pdf$|\.json$|\.xml$)/i.test(p), null);`

`NAME as default` becomes `__EC_DEFAULT as default`.
