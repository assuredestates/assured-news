// ---------- Auction guides look (AG_), 26 December 2026 ----------
// The owner asked that every page is engaging (26 Dec 2026). The two auction guides are the longest pages on the site
// and were all white text blocks with no photos. This wrapper changes only their look, never a word (the PDF copy is
// checked against the words): a photo band under the top, each section as a card, "Step 3 of 8" shown as a big number
// with a row of eight dots, a photo in some steps, and the "In this guide" list marks where you are with a reading bar.
// Wired as ecWrap(agWrap(NAME), ...) so the one-minute edge copy holds the new look. OFF SWITCH: AG_ON = false.
const AG_ON = true;
const AG_PATHS = { "/auctions/buying-guide": "b", "/auctions/selling-guide": "s" };
const AG_U = (id, w, h) => "https://images.unsplash.com/photo-" + id + "?auto=format&amp;fit=crop&amp;w=" + w + "&amp;h=" + h + "&amp;q=70";
// Photos already used elsewhere on the site.
const AG_BAND = { b: ["1584132214649-86e5d5f185c9", "A street of terraced houses"], s: ["1732721176814-c0bc82db3971", "A red brick house"] };
const AG_PICS = {
  b: { view: ["1607900840367-a83dcd63296d", "The front of a brick house"], "legal-pack": ["1763729805496-b5dbf7f00c79", "Reading and signing documents"], money: ["1648201637025-1c77b9be3013", "A calculator and pen on a desk"], winning: ["1737442886747-9fb768b96ed2", "A hand holding house keys"] },
  s: { steps: ["1596292748295-1ab106b1f5a2", "Red brick houses on a street"], "legal-pack": ["1763729805496-b5dbf7f00c79", "Reading and signing documents"], sold: ["1737442886747-9fb768b96ed2", "A hand holding house keys"] },
};
const AG_X = ":not(#ag1):not(#ag2):not(#ag3):not(#ag4)";
const AG_CSS = '<style id="ag-css">'
  + ".ag-band{margin:28px 0 8px;aspect-ratio:1200/300;overflow:hidden;background:#E9E4DA}.ag-band img{width:100%;height:100%;object-fit:cover;display:block}"
  + "@media (max-width:700px){.ag-band{aspect-ratio:16/8;margin:22px 0 4px}}"
  + "html body .au .au-g.ag .au-g-s" + AG_X + "{background:#fff;border:1px solid #E2DDD6;padding:30px 32px 22px;margin:0 0 22px;scroll-margin-top:120px}"
  + "html body .au .au-g.ag .au-g-s.ag-step" + AG_X + "{border-top:4px solid #F47B20}"
  + "html body .au .au-g.ag .au-g-s" + AG_X + ">h2{margin-top:0}"
  + ".ag-sn{display:flex;align-items:center;gap:14px;margin:0 0 12px}.ag-sn b{display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;background:#2B2B2B;color:#fff;font:700 22px/1 'DM Sans',Helvetica,Arial,sans-serif}"
  + ".ag-sn span{font:700 12px/1.3 'DM Sans',Helvetica,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#B4500B}"
  + ".ag-dots{display:flex;gap:5px;margin-left:auto}.ag-dots i{width:22px;height:5px;background:#E9E4DA}.ag-dots i.on{background:#F47B20}"
  + ".ag-pic{margin:4px 0 20px;aspect-ratio:16/5;overflow:hidden;background:#E9E4DA}.ag-pic img{width:100%;height:100%;object-fit:cover;display:block}"
  + "html body .au .au-g.ag .au-g-toc li.ag-on a" + AG_X + "{color:#23262B!important;font-weight:700;box-shadow:inset 3px 0 0 #F47B20;padding-left:10px}"
  + ".ag-bar{height:3px;background:#E9E4DA;margin:0 0 12px}.ag-bar i{display:block;height:100%;width:0;background:#F47B20}"
  + "@media (max-width:700px){html body .au .au-g.ag .au-g-s" + AG_X + "{padding:22px 18px 14px;margin:0 -4px 16px}.ag-dots i{width:12px}.ag-sn b{width:40px;height:40px;font-size:19px}.ag-pic{aspect-ratio:16/8}}"
  + "</style>";
const AG_JS = "<script id=\"ag-js\">(function(){var t=document.querySelector('.au-g.ag .au-g-toc');if(!t)return;var ls=[].slice.call(t.querySelectorAll('li')),bar=t.querySelector('.ag-bar i'),body=document.querySelector('.au-g.ag .au-g-body');"
  + "var hs=ls.map(function(li){var a=li.querySelector('a');return a?document.getElementById((a.getAttribute('href')||'').slice(1)):null});"
  + "function up(){var y=window.scrollY+160,k=-1;hs.forEach(function(h,i){if(h&&h.getBoundingClientRect().top+window.scrollY<=y)k=i});ls.forEach(function(li,i){li.classList.toggle('ag-on',i===k)});"
  + "if(body&&bar){var b=body.getBoundingClientRect(),p=(window.innerHeight*0.5-b.top)/b.height;bar.style.width=Math.max(0,Math.min(1,p))*100+'%'}}"
  + "var q=0;window.addEventListener('scroll',function(){if(!q){q=1;requestAnimationFrame(function(){q=0;up()})}},{passive:true});up()})()</script>";
function agFig(cls, p, w, h, sizes) {
  return '<figure class="' + cls + '"><img loading="lazy" src="' + AG_U(p[0], w, h) + '" srcset="' + AG_U(p[0], Math.round(w / 2), Math.round(h / 2)) + " " + Math.round(w / 2) + "w, " + AG_U(p[0], w, h) + " " + w + 'w" sizes="' + sizes + '" alt="' + p[1] + '" width="' + w + '" height="' + h + '"></figure>';
}
function agPage(s, k) {
  if (s.includes('id="ag-css"')) return s;
  const gm = s.match(/<div class="au-g( au-sg)?">/); if (!gm) return s;
  const g = gm.index;
  let t = s.slice(0, g) + gm[0].replace('class="au-g', 'class="ag au-g') + s.slice(g + gm[0].length);
  // photo band between the top and the guide
  const g2 = t.indexOf('<div class="ag au-g');
  t = t.slice(0, g2) + agFig("ag-band", AG_BAND[k], 1600, 400, "(min-width:1200px) 1140px, 100vw") + t.slice(g2);
  // step numbers and dots
  t = t.replace(/<section class="au-g-s" id="([^"]+)"><p class="au-g-n">Step (\d) of (\d)<\/p>(<h2>[\s\S]*?<\/h2>)/g, (m, id, n, of, h2) => {
    const dots = Array.from({ length: +of }, (_, i) => "<i" + (i < +n ? ' class="on"' : "") + "></i>").join("");
    return '<section class="au-g-s ag-step" id="' + id + '"><div class="ag-sn"><b aria-hidden="true">' + n + "</b><span>Step " + n + " of " + of + '</span><span class="ag-dots" aria-hidden="true">' + dots + "</span></div>" + h2;
  });
  // a photo under the heading of some sections that have no picture of their own
  const pics = AG_PICS[k];
  for (const id in pics) {
    const a = t.indexOf(' id="' + id + '">'); if (a < 0) continue;
    const sa = t.lastIndexOf("<section", a), se = t.indexOf("</section>", a);
    if (sa < 0 || se < 0 || t.slice(sa, a).indexOf("au-g-s") < 0 || t.slice(a, se).includes("<figure")) continue;
    const h2e = t.indexOf("</h2>", a); if (h2e < 0 || h2e > se) continue;
    t = t.slice(0, h2e + 5) + agFig("ag-pic", pics[id], 1200, 450, "(min-width:1000px) 760px, 100vw") + t.slice(h2e + 5);
  }
  // reading bar at the top of the contents list
  t = t.replace('<nav class="au-g-toc" aria-label="In this guide"><b>In this guide</b>', '<nav class="au-g-toc" aria-label="In this guide"><b>In this guide</b><div class="ag-bar"><i></i></div>');
  const hd = t.indexOf("</head>"), bd = t.lastIndexOf("</body>");
  if (hd < 0 || bd < 0) return s;
  t = t.slice(0, bd) + AG_JS + t.slice(bd);
  return t.slice(0, hd) + AG_CSS + t.slice(hd);
}
function agWrap(inner) {
  return Object.assign(Object.create(Object.getPrototypeOf(inner)), inner, {
    async fetch(req, env, ctx) {
      const res = await inner.fetch(req, env, ctx);
      if (!AG_ON || req.method !== "GET") return res;
      try {
        const k = AG_PATHS[new URL(req.url).pathname.replace(/\/+$/, "")];
        if (!k || res.status !== 200 || res.headers.get("content-encoding") || !/^text\/html/i.test(res.headers.get("content-type") || "")) return res;
        const text = await res.text();
        let out = text;
        try { out = agPage(text, k); } catch (e) { out = text; }
        const h = new Headers(res.headers);
        if (out !== text) { h.delete("content-length"); h.delete("etag"); }
        return new Response(out, { status: res.status, statusText: res.statusText, headers: h });
      } catch (e) { return res; }
    },
  });
}
// ---------- end of Auction guides look ----------
