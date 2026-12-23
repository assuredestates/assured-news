;// ---- Facts fix round 3, extra rules (23 Dec 2026): two wrong facts the layout builder found ----
// /auctions fees table: "Buyer fee by price: a flat £2,400" contradicted itself (the fee is flat).
FF_RULES.push([/Buyer fee by price: a flat £2,400/g, "Buyer fee: a flat £2,400"]);
// /fees worked examples: the £50,000 auction row showed "£2,000 minimum", but the figures include the £350 entry fee,
// so it is the £2,100 minimum plus £350 = £2,450 (the other rows already add it). Both copies (HTML and JSON-escaped).
ffAddPage("/fees", [[/(£50,000<(?:\/|\\u002F)sc-raw-td><sc-raw-td style=\\?"[^"\\]*\\?">)£2,000 (<span)/g, "$1£2,450 $2"]]);
