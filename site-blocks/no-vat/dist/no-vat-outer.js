// ---------- No VAT on our fees, last pass (22 December 2026) ----------
// The same swap as the "No VAT on our fees" block above Polish v2, run once more over pages built by blocks that
// come after Polish v2. Uses nvFetch from that block. OFF SWITCH: NV_ON in that block.
export default Object.assign({}, NV2_INNER, { fetch(request, env, ctx) { return nvFetch(request, env, ctx, NV2_INNER); } });
// ---------- end of No VAT on our fees, last pass ----------
