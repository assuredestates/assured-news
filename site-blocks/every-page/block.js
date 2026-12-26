// ---------- Every page engaging (26 December 2026) ----------
// The owner asked (26 Dec 2026) that every page is engaging, not long plain text. A crawl of all 342 sitemap pages found
// 124 of the text-heaviest pages are the landlord guides and lettings town pages, which share one plain layout
// (headings and bullet lists in one narrow column). This block restyles that layout without changing a word:
//   each heading and what follows it becomes a card (numbered steps get a number badge), bullet lists get ticks,
//   "Questions landlords ask" becomes tap-to-open cards, "More for landlords" becomes link cards, sources fold away,
//   computers get a sticky "On this page" rail with a reading bar and a lettings help card, phones get a folding contents list,
//   and guides with a plain text top get a photo of homes beside the title.
// The policy pages (privacy, terms, cookies, codes) get the same section cards and ticked lists, words unchanged.
// This is the OUTERMOST block, so it sees the finished page. If an anchor is missing the page is left as it was.
// OFF SWITCH: EPG_ON = false.
const EPG_ON = true;
const EPG_INNER = EPG_PREV;
const EPG_X = ":not(#ep1):not(#ep2):not(#ep3):not(#ep4):not(#ep5):not(#ep6)";
// Photos already used on the site (UK homes), chosen for the guide's subject or spread by the guide's address.
const EPG_HOMES = ["1562235366-71082ae38803", "1578730261175-0f096e896fe0", "1584132214649-86e5d5f185c9", "1592405747869-6da5c742b1ab", "1595751100377-9954f1f99bad", "1596292748295-1ab106b1f5a2", "1607900840367-a83dcd63296d", "1618660920685-4505debb785a", "1632301820155-d76aeaab01a5", "1689867373120-355ce130d485", "1711098256664-d2ea62e6e376", "1732721176814-c0bc82db3971", "1761474910102-8759abf4771b", "1762523454393-517bd0d99729", "1773665230660-161c58f76c5f", "1774156720905-11b4f15b284d", "1776163656886-825a1923c743", "1779372371965-25140f06eecb", "1780554193584-2e4da0bd7b36"];
const EPG_TOPIC = [
  [/tax|fee|cost|yield|insurance|expense|capital-gains|mortgage|council-tax|rent-in-advance|price/, "1648201637025-1c77b9be3013", "A calculator and pen on a desk"],
  [/tenancy|agreement|notice|evict|section|written|ombudsman|renters-rights|bidding/, "1763729805496-b5dbf7f00c79", "Signing a tenancy agreement"],
  [/first-time|checklist|deposit|inventory|keys|move/, "1737442886747-9fb768b96ed2", "A hand holding house keys"],
];
const EPG_CSS = '<style id="epg-css">'
  + "@media (min-width:1000px){html body main.aec .aec-hero.epg-ph" + EPG_X + "{text-align:left;padding-top:48px}html body main.aec .aec-hero.epg-ph" + EPG_X + ">.aec-w{display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:48px;align-items:center}"
  + "html body main.aec .aec-hero.epg-ph" + EPG_X + " h1{font-size:46px;margin:0}html body main.aec .aec-hero.epg-ph" + EPG_X + " .aec-sub{margin:18px 0 0}"
  + "html body main.aec .aec-hero.epg-ph" + EPG_X + " .epg-ht{grid-column:1}html body main.aec .aec-hero.epg-ph" + EPG_X + " .epg-pic{grid-column:2;grid-row:1}html body main.aec .aec-hero.epg-ph" + EPG_X + " .aec-facts{grid-column:1/-1;text-align:center}}"
  + ".epg-pic{margin:24px 0 0;aspect-ratio:4/3;overflow:hidden;background:#E9E4DA}.epg-pic img{width:100%;height:100%;object-fit:cover;display:block}"
  + "@media (max-width:999px){.epg-pic{aspect-ratio:16/9;margin:22px 0 0}}"
  + "html body main .lg .epg-grid" + EPG_X + "{max-width:1140px;margin:0 auto}"
  + "@media (min-width:1100px){html body main .lg .epg-grid" + EPG_X + "{display:grid;grid-template-columns:minmax(0,760px) 300px;gap:56px;justify-content:center;align-items:start}html body main .lg .epg-grid" + EPG_X + ">.lg-in{max-width:none;margin:0}}"
  + ".epg-rail{display:none}@media (min-width:1100px){.epg-rail{display:block;position:sticky;top:150px;padding-top:44px}.epg-tocm{display:none}}"
  + ".epg-rail h3{font:700 12px/1.3 'DM Sans',Helvetica,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5C6067;margin:0 0 10px}"
  + ".epg-bar{height:3px;background:#E9E4DA;margin:0 0 12px}.epg-bar i{display:block;height:100%;width:0;background:#F47B20;transition:width .15s}"
  + "html body .epg-toc" + EPG_X + "{list-style:none!important;margin:0 0 26px!important;padding:0!important;counter-reset:none}"
  + "html body .epg-toc" + EPG_X + " li{margin:0!important;padding:0!important;border-left:2px solid #E2DDD6;font-size:14.5px!important;line-height:1.35!important}html body .epg-toc" + EPG_X + " li:before{content:none!important}"
  + "html body .epg-toc" + EPG_X + " a{display:block;padding:7px 0 7px 14px;color:#5C6067!important;text-decoration:none!important}html body .epg-toc" + EPG_X + " a:hover{color:#23262B!important}"
  + "html body .epg-toc" + EPG_X + " li.on{border-left-color:#F47B20}html body .epg-toc" + EPG_X + " li.on a{color:#23262B!important;font-weight:700}"
  + ".epg-help{background:#2B2B2B;color:#fff;padding:22px 22px 20px}.epg-help b{display:block;font:600 21px/1.2 Fraunces,Georgia,serif;margin:0 0 6px;color:#fff}.epg-help p{font-size:14.5px!important;line-height:1.5!important;color:#E9E4DA!important;margin:0 0 14px!important}"
  + "html body .epg-help a" + EPG_X + "{display:block;text-align:center;font-weight:700;font-size:15px;padding:12px 10px;margin:8px 0 0;text-decoration:none!important;border-radius:0}"
  + "html body .epg-help a.epg-go" + EPG_X + "{background:#F47B20;color:#1B1B1B!important}html body .epg-help a.epg-go" + EPG_X + ":hover{background:#FF8E3A}"
  + "html body .epg-help a.epg-wabtn" + EPG_X + "{background:#25D366;color:#0B2E13!important}"
  + "html body .epg-help a.epg-tel" + EPG_X + "{border:1px solid rgba(255,255,255,.45);color:#fff!important}"
  + ".epg-tocm{border:1px solid #E2DDD6;background:#FBF9F6;margin:8px 0 22px;padding:0}html body main .epgw .epg-tocm" + EPG_X + "{padding:0}html body main .epgw .epg-tocm" + EPG_X + ">summary{padding:14px 16px;font-size:15px}html body main .epgw .epg-tocm" + EPG_X + " .epg-toc{margin:0 16px 14px!important}"
  + "html body main .epgw .epg-s" + EPG_X + "{position:relative;background:#fff;border:1px solid #E2DDD6;padding:26px 30px 12px;margin:0 0 18px}"
  + "html body main .epgw .epg-s" + EPG_X + ">h2{margin:0 0 14px;font-size:27px;display:flex;align-items:flex-start;gap:14px}"
  + "html body main .epgw .epg-s" + EPG_X + ">h2>span{display:inline;color:#23262B}"
  + "html body main .epgw .epg-s" + EPG_X + ">h2>span.epg-n{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;background:#F47B20;color:#1B1B1B;font:700 18px/1 'DM Sans',Helvetica,Arial,sans-serif;margin-top:-1px}"
  + "html body main .epgw .epg-s.epg-num" + EPG_X + ":not(:last-of-type):after{content:'';position:absolute;left:48px;bottom:-19px;width:2px;height:18px;background:#F47B20}"
  + "html body main .epgw .epg-s" + EPG_X + " ul:not([class]){list-style:none!important;padding-left:0!important}"
  + "html body main .epgw .epg-s" + EPG_X + " ul:not([class])>li{position:relative;padding-left:32px!important}"
  + "html body main .epgw .epg-s" + EPG_X + " ul:not([class])>li:before{content:''!important;position:absolute;left:0;top:5px;width:20px;height:20px;border-radius:50%;background:#FDE9D8 url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5.5 10.5l3 3 6-6.5' fill='none' stroke='%23B4500B' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\") center/20px no-repeat!important;margin:0!important}"
  + "html body main .epgw .epg-s" + EPG_X + " ol:not([class]){list-style:none!important;padding-left:0!important;counter-reset:epg}"
  + "html body main .epgw .epg-s" + EPG_X + " ol:not([class])>li{position:relative;padding-left:40px!important;counter-increment:epg;min-height:28px}"
  + "html body main .epgw .epg-s" + EPG_X + " ol:not([class])>li:before{content:counter(epg)!important;position:absolute;left:0;top:1px;width:27px;height:27px;border-radius:50%;background:#2B2B2B;color:#fff;font:700 13px/27px 'DM Sans',Helvetica,Arial,sans-serif;text-align:center}"
  + "html body main .epgw .epg-faq" + EPG_X + " details{background:#F4F1EB;border:0;margin:0 0 10px;padding:0}"
  + "html body main .epgw .epg-faq" + EPG_X + " summary{list-style:none;position:relative;padding:16px 52px 16px 18px}html body main .epgw .epg-faq" + EPG_X + " summary::-webkit-details-marker{display:none}"
  + "html body main .epgw .epg-faq" + EPG_X + " summary:after{content:'+';position:absolute;right:16px;top:50%;transform:translateY(-50%);width:26px;height:26px;border:1.5px solid #23262B;font:500 18px/23px 'DM Sans',Helvetica,Arial,sans-serif;text-align:center}"
  + "html body main .epgw .epg-faq" + EPG_X + " details[open] summary:after{content:'\\2212'}html body main .epgw .epg-faq" + EPG_X + " details p{margin:0;padding:0 18px 16px}"
  + "html body main .epgw ul.epg-more" + EPG_X + "{list-style:none!important;padding:0!important;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}"
  + "html body main .epgw ul.epg-more" + EPG_X + ">li{margin:0!important;padding:0!important}html body main .epgw ul.epg-more" + EPG_X + ">li:before{content:none!important}"
  + "html body main .epgw ul.epg-more" + EPG_X + " a{display:flex;justify-content:space-between;align-items:center;gap:12px;height:100%;padding:14px 16px;border:1px solid #E2DDD6;background:#FBF9F6;font-size:15.5px;line-height:1.35;font-weight:600;color:#23262B!important;text-decoration:none!important}"
  + "html body main .epgw ul.epg-more" + EPG_X + " a:after{content:'\\2192';color:#B4500B;font-weight:700}html body main .epgw ul.epg-more" + EPG_X + " a:hover{border-color:#23262B}"
  + "html body main .epgw details.epg-src" + EPG_X + "{border:0;border-top:1px solid #E2DDD6;padding:14px 0 4px;margin:8px 0 6px}html body main .epgw details.epg-src" + EPG_X + " summary{font-size:15px;color:#5C6067}"
  + "@media (max-width:640px){html body main .epgw .epg-s" + EPG_X + "{padding:20px 18px 6px;margin:0 -4px 14px}html body main .epgw .epg-s" + EPG_X + ">h2{font-size:22px;gap:12px}html body main .epgw .epg-s" + EPG_X + ">h2>span.epg-n{width:32px;height:32px;font-size:16px}html body main .epgw .epg-s.epg-num" + EPG_X + ":not(:last-of-type):after{left:33px}html body main .epgw ul.epg-more" + EPG_X + "{grid-template-columns:1fr}}"
  + ".epg-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 30px}html body main .epg-chips a" + EPG_X + "{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border:1px solid #23262B;color:#23262B!important;text-decoration:none!important;font-size:14.5px;font-weight:600;background:#fff}"
  + "html body main .epg-chips a" + EPG_X + ":hover{background:#23262B;color:#fff!important}.epg-chips b{font-size:12px;background:#F47B20;color:#1B1B1B;padding:1px 7px}"
  + ".epg-hg{margin:0 0 40px;scroll-margin-top:120px}.epg-hp{position:relative;margin:0 0 16px;aspect-ratio:1200/260;overflow:hidden;background:#E9E4DA}.epg-hp img{width:100%;height:100%;object-fit:cover;display:block}"
  + ".epg-hp figcaption{position:absolute;left:0;bottom:0;right:0;display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:40px 24px 16px;background:linear-gradient(transparent,rgba(20,20,20,.78))}"
  + "html body main .epg-hub .epg-hp h2" + EPG_X + "{margin:0!important;color:#fff!important;font-size:30px}.epg-hp figcaption span{color:#fff;font-size:14px;font-weight:600;white-space:nowrap}"
  + "html body main .epg-hub .epg-hl" + EPG_X + ">li{position:relative;border-top:3px solid #F47B20;padding-bottom:44px;transition:box-shadow .2s}html body main .epg-hub .epg-hl" + EPG_X + ">li:hover{box-shadow:0 8px 24px rgba(0,0,0,.08)}"
  + ".epg-hl li em{position:absolute;left:20px;bottom:16px;font-style:normal;font-weight:700;font-size:14px;color:#B4500B}.epg-hl li em:after{content:' \\2192'}"
  + "html body main .epg-hub .epg-hl" + EPG_X + " li>a:after{content:'';position:absolute;inset:0}"
  + "@media (max-width:640px){.epg-hp{aspect-ratio:16/7}html body main .epg-hub .epg-hp h2" + EPG_X + "{font-size:22px}.epg-hp figcaption{padding:30px 16px 12px}}"
  + ".epg-vh{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}"
  + "</style>";
const EPG_JS = "<script id=\"epg-js\">(function(){var r=document.querySelector('.epg-rail');if(!r)return;var ls=[].slice.call(r.querySelectorAll('.epg-toc li')),bar=r.querySelector('.epg-bar i'),main=document.querySelector('.epg-grid .lg-in');"
  + "var hs=ls.map(function(li){var a=li.querySelector('a');return document.getElementById(a.getAttribute('href').slice(1))});"
  + "function up(){var y=window.scrollY+180,k=-1;hs.forEach(function(h,i){if(h&&h.getBoundingClientRect().top+window.scrollY<=y)k=i});ls.forEach(function(li,i){li.classList.toggle('on',i===k)});"
  + "if(main&&bar){var b=main.getBoundingClientRect(),p=(window.innerHeight*0.5-b.top)/b.height;bar.style.width=Math.max(0,Math.min(1,p))*100+'%'}}"
  + "var t=0;window.addEventListener('scroll',function(){if(!t){t=1;requestAnimationFrame(function(){t=0;up()})}},{passive:true});up()})()</script>";
function epgEsc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function epgText(s) { return s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }
function epgPhoto(path) {
  const slug = path.split("/").pop();
  for (const [re, id, alt] of EPG_TOPIC) if (re.test(slug)) return [id, alt];
  let a = 0; for (let i = 0; i < slug.length; i++) a = (a * 31 + slug.charCodeAt(i)) % 1000003;
  return [EPG_HOMES[a % EPG_HOMES.length], "Homes in England"];
}
// Finds the </div> that closes the <div ...> starting at `at`.
function epgDivEnd(s, at) {
  let d = 0, i = at;
  const re = /<div\b|<\/div>/g; re.lastIndex = at;
  let m;
  while ((m = re.exec(s))) { if (m[0] === "</div>") { d--; if (d === 0) return m.index; } else d++; i = m.index; }
  return -1;
}
function epgLettings(s, path) {
  const sa = s.indexOf('<section class="aec-w lg">'); if (sa < 0) return s;
  const da = s.indexOf('<div class="lg-in">', sa); if (da < 0 || da - sa > 40000) return s;
  const de = epgDivEnd(s, da); if (de < 0) return s;
  const open = '<div class="lg-in">';
  const inner = s.slice(da + open.length, de);
  // Split at top-level <h2 (the guide body has no nested sections with h2s).
  const parts = inner.split(/(?=<h2\b)/);
  const head = parts[0].startsWith("<h2") ? "" : parts.shift();
  if (parts.length < 3) return s;
  const toc = [];
  let num = 0, out = "", used = 0;
  for (let p of parts) {
    const hm = p.match(/^<h2([^>]*)>([\s\S]*?)<\/h2>/); if (!hm) { out += p; continue; }
    let attrs = hm[1], title = hm[2];
    let idm = attrs.match(/\sid="([^"]+)"/);
    if (!idm) { used++; attrs += ' id="epg-' + used + '"'; idm = [0, "epg-" + used]; }
    const id = idm[1];
    let rest = p.slice(hm[0].length);
    if (id === "sources") {
      const n = (rest.match(/<li>/g) || []).length;
      const ue = rest.indexOf("</ul>");
      if (rest.startsWith('<ul class="lg-src">') && ue > 0) {
        out += '<details class="epg-src" id="sources"><summary>Sources (' + n + ")</summary>" + rest.slice(0, ue + 5) + "</details>" + rest.slice(ue + 5);
        continue;
      }
      out += p; continue;
    }
    if (id === "more") {
      if (rest.startsWith("<ul>")) rest = '<ul class="epg-more">' + rest.slice(4);
      out += '<div class="epg-s epg-more-s"><h2' + attrs + ">" + title + "</h2>" + rest + "</div>";
      continue;
    }
    if (id === "near") { out += '<div class="epg-s epg-near"><h2' + attrs + ">" + title + "</h2>" + rest + "</div>"; continue; }
    const nm = title.match(/^(\d{1,2})\.\s+/);
    let cls = "epg-s", badge = "";
    if (nm) { cls += " epg-num"; badge = '<span class="epg-n" aria-hidden="true">' + nm[1] + "</span>"; title = '<span class="epg-vh">' + nm[1] + ". </span>" + title.slice(nm[0].length); num++; }
    if (id === "questions") cls += " epg-faq";
    toc.push([id, epgText(title).replace(/^\d+\.\s*/, "")]);
    out += '<div class="' + cls + '"><h2' + attrs + ">" + badge + "<span>" + title + "</span></h2>" + rest + "</div>";
  }
  if (toc.length < 3) return s;
  const tocHtml = '<ol class="epg-toc">' + toc.map((t) => '<li><a href="#' + epgEsc(t[0]) + '">' + epgEsc(t[1]) + "</a></li>").join("") + "</ol>";
  const town = /^\/lettings\/letting-agents-/.test(path);
  const help = '<div class="epg-help"><b>' + (town ? "Letting a home here?" : "Letting a home in the Midlands?") + "</b><p>Our lettings service is launching soon. Find out what your home could rent for, or ask us anything.</p>"
    + '<a class="epg-go" href="/lettings/rental-valuation">What rent could I get?</a><a class="epg-wabtn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a><a class="epg-tel" href="tel:+441218150208">Call 0121 815 0208</a></div>';
  const rail = '<aside class="epg-rail" aria-label="On this page"><h3>On this page</h3><div class="epg-bar"><i></i></div>' + tocHtml + help + "</aside>";
  const tocm = '<details class="epg-tocm"><summary>On this page</summary>' + tocHtml + "</details>";
  // the phone contents list goes after the breadcrumb line
  let h2 = head;
  const ce = h2.indexOf("</p>");
  h2 = h2.includes('class="lg-crumb"') && ce > 0 ? h2.slice(0, ce + 4) + tocm + h2.slice(ce + 4) : tocm + h2;
  const body = '<div class="epg-grid"><div class="lg-in">' + h2 + out + "</div>" + rail + "</div>";
  return s.slice(0, sa) + '<section class="aec-w lg epgw">' + s.slice(sa + '<section class="aec-w lg">'.length, da) + body + s.slice(de + 6);
}
function epgHero(s, path) {
  if (!/^\/lettings\/guides\/[a-z0-9-]+$/.test(path)) return s;
  const a = s.indexOf('<section class="aec-hero"><div class="aec-w">'); if (a < 0) return s;
  const f = s.indexOf('<ul class="aec-facts">', a), e = s.indexOf("</section>", a);
  if (f < 0 || e < 0 || f > e) return s;
  const st = a + '<section class="aec-hero"><div class="aec-w">'.length;
  const [id, alt] = epgPhoto(path);
  const u = (w) => "https://images.unsplash.com/photo-" + id + "?auto=format&amp;fit=crop&amp;w=" + w + "&amp;h=" + Math.round(w * 0.75) + "&amp;q=70";
  const pic = '<figure class="epg-pic"><img src="' + u(880) + '" srcset="' + u(640) + " 640w, " + u(880) + " 880w, " + u(1200) + ' 1200w" sizes="(min-width:1000px) 440px, 100vw" alt="' + alt + '" width="880" height="660"></figure>';
  return s.slice(0, a) + '<section class="aec-hero epg-ph"><div class="aec-w"><div class="epg-ht">' + s.slice(st, f) + "</div>" + pic + s.slice(f);
}

// Policy pages (privacy, terms, codes): each heading and what follows it becomes a card; the page's own contents list stays.
const EPG_PROSE = /^\/(privacy|terms|cookies|terms-of-business|anti-harassment|bidder-code-of-conduct|acceptable-use|complaints|anti-money-laundering|vulnerable-customers|referral-fees|client-money|data-retention)$/;
function epgProse(s, path) {
  if (!EPG_PROSE.test(path)) return s;
  const m = s.match(/<div class="prose"[^>]*>/); if (!m) return s;
  const da = m.index, de = epgDivEnd(s, da); if (de < 0) return s;
  const inner = s.slice(da + m[0].length, de);
  const parts = inner.split(/(?=<h2\b)/);
  const head = parts[0].startsWith("<h2") ? "" : parts.shift();
  if (parts.length < 3) return s;
  const out = parts.map((p) => /^<h2[^>]*>/.test(p) ? '<div class="epg-s">' + p.replace(/^(<h2[^>]*>)([\s\S]*?)(<\/h2>)/, "$1<span>$2</span>$3") + "</div>" : p).join("");
  return s.slice(0, da) + m[0].replace('class="prose"', 'class="prose epgw"') + head + out + s.slice(de);
}

// Landlord guides list (/lettings/guides): a row of topic buttons at the top, and each topic opens with a photo and a count.
const EPG_HUB = {
  "Start here": ["1737442886747-9fb768b96ed2", "A hand holding house keys"],
  "The new rules": ["1763729805496-b5dbf7f00c79", "Signing a tenancy agreement"],
  "Rent, deposits and tenants": ["1584132214649-86e5d5f185c9", "A street of terraced houses"],
  "Sharers and students": ["1618660920685-4505debb785a", "A row of terraced houses with coloured doors"],
  "Safety, repairs and energy": ["1607900840367-a83dcd63296d", "The front of a brick house"],
  "Tax": ["1648201637025-1c77b9be3013", "A calculator and pen on a desk"],
  "Local rules, rents and costs": ["1689867373120-355ce130d485", "Terraced houses on a long street"],
  "For tenants": ["1779372371965-25140f06eecb", "Two front doors side by side"],
};
function epgHub(s, path) {
  if (path !== "/lettings/guides") return s;
  const sa = s.indexOf('<section class="aec-w lg">'); if (sa < 0) return s;
  const se = s.indexOf("</section>", sa); if (se < 0) return s;
  let body = s.slice(sa, se), chips = [], n = 0;
  body = body.replace(/<h2>([^<]+)<\/h2><ul class="lg-list">([\s\S]*?)<\/ul>/g, (m, t, list) => {
    const p = EPG_HUB[t]; if (!p) return m;
    n++; const id = "topic-" + n, c = (list.match(/<li>/g) || []).length;
    chips.push('<a href="#' + id + '">' + t + " <b>" + c + "</b></a>");
    const u = (w, h) => "https://images.unsplash.com/photo-" + p[0] + "?auto=format&amp;fit=crop&amp;w=" + w + "&amp;h=" + h + "&amp;q=70";
    return '<div class="epg-hg" id="' + id + '"><figure class="epg-hp"><img loading="lazy" src="' + u(1200, 300) + '" srcset="' + u(600, 150) + " 600w, " + u(1200, 300) + ' 1200w" sizes="(min-width:1200px) 1136px, 100vw" alt="' + p[1] + '" width="1200" height="300"><figcaption><h2>' + t + "</h2><span>" + c + (c === 1 ? " guide" : " guides") + '</span></figcaption></figure><ul class="lg-list epg-hl">' + list.replace(/<\/span><\/li>/g, '</span><em>Read the guide</em></li>') + "</ul></div>";
  });
  if (n < 3) return s;
  const cc = body.match(/<h2 id="counties">/);
  if (cc) chips.push('<a href="#counties">By county <b>47</b></a>');
  const nav = '<nav class="epg-chips" aria-label="Topics">' + chips.join("") + "</nav>";
  const ce = body.indexOf("</p>", body.indexOf('class="lg-crumb"'));
  body = ce > 0 ? body.slice(0, ce + 4) + nav + body.slice(ce + 4) : body;
  return s.slice(0, sa) + body.replace('<section class="aec-w lg">', '<section class="aec-w lg epgw epg-hub">') + s.slice(se);
}
function epgPage(s, path) {
  if (!EPG_ON || s.includes('id="epg-css"')) return s;
  if (!/^\/lettings\/(guides|guides\/[a-z0-9-]+|letting-agents-[a-z0-9-]+)$/.test(path) && !EPG_PROSE.test(path)) return s;
  let t = s;
  for (const fn of [epgLettings, epgHero, epgProse, epgHub]) { try { const n = fn(t, path); if (typeof n === "string" && n.length > 1000) t = n; } catch (e) {} }
  if (t === s || !(t.includes('class="epg-s') || t.includes("epg-hub"))) return s;
  const hd = t.indexOf("</head>"), bd = t.lastIndexOf("</body>");
  if (hd < 0 || bd < 0) return s;
  if (t.includes('class="epg-rail"')) t = t.slice(0, bd) + EPG_JS + t.slice(bd);
  return t.slice(0, hd) + EPG_CSS + t.slice(hd);
}
async function epgFetch(request, env, ctx) {
  const res = await EPG_INNER.fetch(request, env, ctx);
  if (!EPG_ON || request.method !== "GET") return res;
  try {
    const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
    if (!/^\/lettings\//.test(path) && !EPG_PROSE.test(path)) return res;
    if (!res || !res.body || res.status !== 200 || res.headers.get("content-encoding") || !/^text\/html/i.test(res.headers.get("content-type") || "")) return res;
    const text = await res.text();
    let out = text;
    try { out = epgPage(text, path); } catch (e) { out = text; }
    const hd = new Headers(res.headers);
    if (out !== text) { hd.delete("content-length"); hd.delete("etag"); }
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return res; }
}
export default Object.assign({}, EPG_INNER, { fetch(request, env, ctx) { return epgFetch(request, env, ctx); } });
// ---------- end of Every page engaging ----------
