// ---- Facts fix, round 6: Worcestershire and Shropshire on /areas (23 December 2026) ----
// The owner said yes to adding both counties to the "Areas we cover" page. They have no estate agency pages of their
// own yet, so the links go to the house price pages that exist. Same button style as "Towns we cover".
// Runs once: after it, "Towns we cover" no longer follows the photo cards directly.
// UNDO: delete this file. Nothing else refers to it.
;(() => {
  const chip = (slug, name) => '<a href="/house-prices/' + slug + '" style="border:1.5px solid #1E2328;border-radius:0;padding:9px 16px;font-weight:700;font-size:14px;line-height:1.3;color:#1E2328;text-decoration:none;background:#fff">' + name + '</a>';
  const row = (list) => '<div style="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 18px">' + list.map((x) => chip(x[0], x[1])).join("") + '</div>\n';
  const add = '<h2 id="ar-ws" style="margin:44px 0 6px">Worcestershire and Shropshire</h2>\n' +
    '<p>We cover both counties too, for homes and commercial property, with the same published fees. See what homes have sold for:</p>\n' +
    row([["worcestershire", "Worcestershire"], ["worcester", "Worcester"], ["kidderminster", "Kidderminster"], ["redditch", "Redditch"], ["bromsgrove", "Bromsgrove"],
      ["shropshire", "Shropshire"], ["shrewsbury", "Shrewsbury"], ["telford", "Telford"]]);
  for (const p of ["/areas", "/areas/"]) ffAddPage(p, [[/<\/b><\/a><\/div>\n<h2 id="atp-towns"/g, '</b></a></div>\n' + add + '<h2 id="atp-towns"']]);
})();
