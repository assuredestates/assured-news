// ---- Facts fix, round 4: an auction seller's EPC is a £115 extra, not part of the £350 entry fee (23 December 2026) ----
// Finding wording-1 of the 23 Dec search: /fees, /auctions and the auction selling guide list "EPC £115" as an optional
// extra (the fee list of 22 Dec 2026), but five guide pages said the entry fee covers the EPC. These page rules bring the
// guides into line. (The 27 /estate-agent-fees-<town> pages and /sell-at-auction are Reports Worker pages and are
// corrected there.) Estate agency wording, where the EPC is part of the 1.2% fee, is NOT touched.
// Each text occurred exactly once on its page on 23 Dec 2026; every rule keeps the tags it matched and running it twice
// changes nothing. OFF: delete this file and rebuild. If the owner decides the entry fee DOES cover the EPC, delete this
// file and instead take "EPC £115" out of the extras on /fees and /auctions.
;(() => {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const lit = (a, b) => [new RegExp(esc(a), "g"), b];
  ffAddPage("/guides/auction-seller-fees-compared", [
    lit("which covers marketing, photos, the floor plan and the EPC, then 1.5%", "which covers marketing, photos and the floor plan, then 1.5%"),
    lit("<td>Photographs, floor plan and EPC</td>", "<td>Photographs and floor plan</td>"),
    lit("<td>EPC £60–£120; photos and floor plan often extra</td>", "<td>Often extra</td>"),
    lit("<td>EPC, photos, floor plan</td>", "<td>Photos and floor plan</td>"),
  ]);
  ffAddPage("/guides/tips-for-a-successful-auction-sale", [
    lit("Photographs, floor plan, EPC and the marketing campaign are covered by our £350 entry fee.", "Photographs, floor plan and the marketing campaign are covered by our £350 entry fee."),
  ]);
  ffAddPage("/guides/selling-at-auction-solihull", [
    lit("with professional photographs, floor plan and EPC, covered by the £350 entry fee.", "with professional photographs and a floor plan, covered by the £350 entry fee."),
  ]);
  ffAddPage("/guides/how-a-property-auction-works-solihull", [
    lit("with professional photographs, a floor plan and an EPC included.", "with professional photographs and a floor plan included."),
  ]);
  ffAddPage("/guides/", [
    lit("<small>Photos, floor plan, EPC</small>", "<small>Photos, floor plan</small>"),
  ]);
})();
