// Facts fix rules, round 4 (finding forms-8, 23 Dec 2026): "Share this result" on the calculators shared the plain page
// address, so the person who opened it saw the starting example. The shared script's cvShare now keeps the values that
// page-lift/parts/r4-calcstate.js writes into the address. One match in /_po2/b2dkva8.*.js; idempotent (the new text no
// longer matches the old pattern).
FF_RULES.push([/var url=location\.origin\+path\+\(hash\|\|''\)/g, "var url=location.origin+path+location.search+(hash||'')"]);
