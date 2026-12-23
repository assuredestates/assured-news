// Round 4 (23 Dec 2026): the link preview picture. Every page points at /og-share.jpg (most with ?v=ae1 added by
// the restyle block; the bundler pages' escaped copies have no ?v). All of them move to ?v=ae2 so that social
// networks fetch the corrected picture. The block serves that picture for /og-share.jpg (see src/block.js).
FF_RULES.push([/\/og-share\.jpg(?:\?v=ae1)?(?=\\?")/g, "/og-share.jpg?v=ae2"]);
