// ---------- Polish v2 (21 December 2026) ----------
// Small design, speed and accessibility fixes the owner chose on 21 December 2026 (thread "Polish site design and
// speed"; card answer "Keep headline, fixes 1 to 7"). It wraps the finished Worker, so it sees each page last.
// What it does, on HTML pages only:
//  - every page: one <style id="po2-css"> before </head>; a "Skip to content" link after <body> pointing at the
//    first <main> (pages without <main> get no skip link); aria-label="Menu" on the header menu button; one small
//    script before </body> that folds the link list above the footer into tap-to-open rows on phones.
//  - homepage: a "Get a free valuation" button under the hero line; "How we market your home" moved above its
//    button so the three service buttons line up; phone-sized photo choices (sizes) for four photos.
//  - /sell: the photo at the top gets a phone-sized version and is fetched early (preload), as it is the
//    largest thing on the page and was only found once the page's script had run.
//  - pages built from a bundler template (/sell, /fees, ...): the style, script and menu label go into the
//    template as well, because those pages replace themselves with it when they load.
// Every change is an exact string. If a string is not on the page (someone changed it), that change is skipped.
// Source, tests and pictures: site-blocks/polish/ in the assured-news repository.
// OFF SWITCH: set PO2_ON to false. Nothing else needs undoing.
const PO2_ON = true;
const PO2_CSS = ".po2-skip{position:fixed;left:12px;top:-80px;z-index:2147483000;background:#1E2328;color:#fff!important;padding:14px 20px;font:600 15px/1 Inter,system-ui,sans-serif;text-decoration:none!important;border-radius:0}.po2-skip:focus{top:12px}#po2-main:focus,#po2-main:focus-visible{outline:none!important;box-shadow:none!important}html.rs :focus-visible{outline:2px solid #2F4558!important;outline-offset:2px!important;box-shadow:0 0 0 2px #fff!important}html.rs body :is(a[href*=\"wa.me/\"][class*=btn],a.gf-wa,a.us-wa,a.iv-wabtn,a.lb-wabtn,a.ae-mm-wa):not(.hx-wa):not(#po2n1):not(#po2n2):not(#po2n3):not(#po2n4),html.rs body :is(a[href*=\"wa.me/\"][class*=btn],a.gf-wa,a.us-wa,a.iv-wabtn,a.lb-wabtn,a.ae-mm-wa):not(.hx-wa):not(#po2n1):not(#po2n2):not(#po2n3):not(#po2n4) *{color:#0B2416!important}html.rs .hx-home a.hx-cta:not(#po2n1):not(#po2n2){display:flex;width:max-content;align-items:center;gap:12px;margin:26px 0 0 clamp(0px,52vw,56%);padding:0 0 5px;background:none;color:#fff!important;font:500 16px/1.2 Inter,system-ui,sans-serif;text-decoration:none!important;border:0;border-bottom:1px solid rgba(255,255,255,.75);transition:border-color .25s ease,gap .25s ease}html.rs .hx-home a.hx-cta svg{width:30px;height:12px;flex:none}@media (hover:hover){html.rs .hx-home a.hx-cta:not(#po2n1):not(#po2n2):hover{border-bottom-color:#fff}}@media (hover:hover) and (prefers-reduced-motion:no-preference){html.rs .hx-home a.hx-cta:not(#po2n1):not(#po2n2):hover{gap:16px}}@media (max-width:860px){html.rs .hx-home a.hx-cta:not(#po2n1):not(#po2n2){width:max-content;margin:20px auto 0}html.rs .hx-home .hx-hero-in:not(#po2n1){padding-bottom:34px!important}}html.rs body .hx-home .hx-svc3 .hx-svc h2:not(#po2n1):not(#po2n2):not(#po2n3){font-family:Inter,\"Helvetica Neue\",Arial,sans-serif!important;font-weight:600!important;font-size:clamp(22px,1.9vw,27px)!important;line-height:1.15!important;letter-spacing:-.015em!important}html.rs .hx-home .hx-svc3 .hx-svc>figure:not(#po2n1),html.rs .hx-home .hx-svc3 .hx-svc>.hx-svc-tx:not(#po2n1){align-self:stretch;width:100%;min-width:0;box-sizing:border-box}html.rs .hx-home .hx-svc3 .hx-svc-auc:not(#po2n1){background:#DCE6EE!important;color:#1E2328!important}html.rs .hx-home .hx-svc3 .hx-svc-auc .hx-eyebrow:not(#po2n1){color:#2F4558!important;opacity:1!important}html.rs .hx-home .hx-svc3 .hx-svc-auc .hx-btn:not(#po2n1){color:#1E2328!important;border-color:#1E2328!important}html.rs .hx-home .hx-svc3 .hx-svc-auc .hx-svc-tx>p:not(.hx-eyebrow):not(#po2n1){color:#3A424A!important;opacity:1!important}@media (hover:hover){html.rs .hx-home .hx-svc3 .hx-svc-auc a.hx-btn:not(#po2n1):not(#po2n2):hover{background-color:#2F4558!important;border-color:#2F4558!important;color:#fff!important}}html.rs.rs-home .gf-band .gf-cw:not(#po2n1){display:none!important}@media (max-width:700px){html.rs .hx-home .hx-vline:not(#po2n1){display:none!important}html.rs .hx-home .hx-statement:not(#po2n1){padding-top:56px!important}html.rs .hx-home .hx-full img:not(#po2n1){height:auto!important;aspect-ratio:4/3}html.rs .hx-home .egh-row:not(#po2n1){display:flex!important;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin-right:calc(var(--pad,20px)*-1);padding-right:var(--pad,20px);padding-bottom:6px}html.rs .hx-home .egh-row>a:not(#po2n1){flex:0 0 82%;scroll-snap-align:start;min-width:0}html.rs .gl-band.po2-fold .gl-bin:not(#po2n1){display:block!important}html.rs .gl-band.po2-fold .gl-bin>div:not(#po2n1){border-bottom:1px solid #D8DDE2;margin:0!important;padding:0!important}html.rs .gl-band.po2-fold .gl-bin>div>h2:not(#po2n1){margin:0!important;padding:0!important}html.rs body .gl-band.po2-fold h2 .po2-glb:not(#po2n1):not(#po2n2):not(#po2n3){display:flex;width:100%;min-height:50px;justify-content:space-between;align-items:center;padding:14px 0;background:none;border:0;border-radius:0;color:inherit;cursor:pointer;text-align:left;font-family:inherit!important;font-weight:inherit!important;font-size:inherit!important;letter-spacing:inherit!important}html.rs .gl-band.po2-fold .po2-glb::after{content:\"+\";font-weight:300;font-size:24px;line-height:1}html.rs .gl-band.po2-fold .po2-open .po2-glb::after{content:\"\\2212\"}html.rs .gl-band.po2-fold .gl-bin>div:not(.po2-open) ul{display:none!important}html.rs .gl-band.po2-fold .gl-bin>div.po2-open ul{padding-bottom:14px}html.rs .hx-hdr :is(.hx-srch,.hx-wa,.hx-acct,.hx-menu):not(#po2n1){position:relative}html.rs body .hx-hdr :is(.hx-srch,.hx-wa,.hx-acct,.hx-menu):not(#po2n1):not(#po2n2):not(#po2n3)::after{content:\"\"!important;position:absolute!important;inset:-4px!important;top:-4px!important;left:-4px!important;width:auto!important;height:auto!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;opacity:0!important;transform:none!important;display:block!important;pointer-events:auto!important}html.rs body .hx-hdr :is(.hx-srch,.hx-wa,.hx-acct,.hx-menu):not(#po2n1):not(#po2n2):not(#po2n3)::before{display:none!important}}@media (prefers-reduced-motion:no-preference){html.rs .hx-home .hx-rv:not(#po2n1){transform:translateY(10px);transition:opacity .35s ease,transform .35s ease}html.rs .hx-home .hx-rv.hx-in-v:not(#po2n1){transform:none}html.rs .hx-home .hx-rv2:not(#po2n1),html.rs .hx-home .hx-rv3:not(#po2n1){transition-delay:0s}}";
const PO2_JS = "(function(){\n/* Polish v2: on phones the link list above the footer folds into tap-to-open rows. One click handler on the\npage (so it still works if another script copies the list), and the rows are added whenever the list shows up. */\nvar D=document, W=window;\nif(!W.matchMedia)return;\nvar mq=W.matchMedia('(max-width:700px)');\nfunction band(){return D.querySelector('.gl-band');}\nfunction build(){\nvar b=band(); if(!b)return;\n[].slice.call(b.querySelectorAll('.gl-bin>div')).forEach(function(c,i){\nvar h=c.querySelector('h2'), u=c.querySelector('ul');\nif(!h||!u||h.querySelector('.po2-glb'))return;\nif(!u.id)u.id='po2-gl-'+i;\nvar t=D.createElement('button');\nt.type='button'; t.className='po2-glb';\nt.setAttribute('aria-expanded',c.classList.contains('po2-open')?'true':'false'); t.setAttribute('aria-controls',u.id);\nwhile(h.firstChild)t.appendChild(h.firstChild);\nh.appendChild(t);\n});\nb.classList.add('po2-fold');\n}\nfunction unbuild(){\nvar b=band(); if(!b)return;\n[].slice.call(b.querySelectorAll('.po2-glb')).forEach(function(t){var h=t.parentNode;while(t.firstChild)h.insertBefore(t.firstChild,t);h.removeChild(t);});\n[].slice.call(b.querySelectorAll('.po2-open')).forEach(function(c){c.classList.remove('po2-open');});\nb.classList.remove('po2-fold');\n}\nfunction set(){ if(mq.matches)build(); else unbuild(); }\nif(!D.__po2gl){\nD.__po2gl=1;\nD.addEventListener('click',function(e){\nvar t=e.target&&e.target.closest&&e.target.closest('.gl-band .po2-glb'); if(!t)return;\nvar c=t.closest('.gl-bin>div'); if(!c)return;\nvar o=c.classList.toggle('po2-open'); t.setAttribute('aria-expanded',o?'true':'false');\n});\nif(mq.addEventListener)mq.addEventListener('change',set); else if(mq.addListener)mq.addListener(set);\n}\nset();\nif(D.readyState==='loading')D.addEventListener('DOMContentLoaded',set);\nW.addEventListener('load',set);\nsetTimeout(set,1500); setTimeout(set,4000);\n})();\n(function(){\n/* Polish v2, smoother scrolling (thanby 21 Dec 13:03 \"the page seems a bit laggy\"):\n1. Fade-ins start a little before a section scrolls onto the screen, so it is already there when you reach it.\n2. The hero video only plays while it is on screen (it is paused again when you scroll back up past it). */\nvar D=document, W=window;\nif(!('IntersectionObserver' in W))return;\nfunction early(){\nvar els=D.querySelectorAll('.hx-rv:not(.hx-in-v)'); if(!els.length)return;\nif(!W.__po2io)W.__po2io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('hx-in-v');W.__po2io.unobserve(e.target);}});},{rootMargin:'0px 0px 35% 0px'});\n[].forEach.call(els,function(x){W.__po2io.observe(x);});\n}\nfunction vid(){\nvar v=D.querySelector('video.hx-hero-vid'); if(!v||v.__po2)return; v.__po2=1;\nnew IntersectionObserver(function(es){es.forEach(function(e){\nif(e.isIntersecting){ if(v.__po2p){ v.__po2p=0; var p=v.play(); if(p&&p.catch)p.catch(function(){}); } }\nelse if(!v.paused){ v.__po2p=1; v.pause(); }\n});},{threshold:0}).observe(v);\n}\nfunction go(){early();vid();}\ngo();\nif(D.readyState==='loading')D.addEventListener('DOMContentLoaded',go);\nW.addEventListener('load',go);\n})();";
const PO2_ARROW = '<svg viewBox="0 0 40 12" aria-hidden="true"><path d="M0 6h38M33 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
const PO2_SELL_IMG = 'https://images.unsplash.com/photo-1771153607888-b144a86a2d8f?';
const PO2_SELL_BIG = PO2_SELL_IMG + 'w=1400&amp;q=72&amp;auto=format&amp;fit=crop';
const PO2_SELL_SMALL = PO2_SELL_IMG + 'w=800&amp;q=60&amp;auto=format&amp;fit=crop';
const PO2_SELL_SET = PO2_SELL_SMALL + ' 800w, ' + PO2_SELL_BIG + ' 1400w';
const PO2_SELL_SIZES = '(max-width:700px) 50vw, 100vw';
// Replace the first `from` with `to`; unchanged when `from` is missing.
function po2Once(s, from, to) {
  const i = s.indexOf(from);
  return i === -1 ? s : s.slice(0, i) + to + s.slice(i + from.length);
}
// Replace every `from` with `to`, only when it is on the page exactly `n` times.
function po2All(s, from, to, n) {
  return s.split(from).length - 1 === n ? s.split(from).join(to) : s;
}
function po2Home(s) {
  // Hero button, after the line under the headline.
  const hi = s.indexOf('<div class="hx-hero-in">');
  if (hi !== -1 && s.indexOf('class="hx-cta"') === -1) {
    const ti = s.indexOf('<p class="hx-tag">', hi), te = ti === -1 ? -1 : s.indexOf('</p>', ti), de = s.indexOf('</div>', hi);
    if (ti !== -1 && te !== -1 && de !== -1 && te < de) {
      const at = te + 4;
      s = s.slice(0, at) + '\n<a class="hx-cta" href="/sell#form"><span>Get a free valuation</span>' + PO2_ARROW + '</a>' + s.slice(at);
    }
  }
  // "What we do" cards: one button per card (thanby 21 Dec 13:22 UTC: take "How we market your home" off the
  // Residential card; the page stays in the menus and footer). Only the link inside the cards is removed.
  const vi = s.indexOf('<div class="hx-svc3"');
  const mi = vi === -1 ? -1 : s.indexOf('<a class="hx-svc-more" href="/how-we-market">', vi);
  const ve = vi === -1 ? -1 : s.indexOf('</div></section></div>', vi);
  if (mi !== -1 && ve !== -1 && mi < ve) {
    const me = s.indexOf('</a>', mi);
    if (me !== -1 && me < ve) s = s.slice(0, mi) + s.slice(me + 4);
  }
  // Photo sizes: phones get about twice their width in pixels, computers about the card's width.
  s = po2All(s, 'sizes="(max-width:900px) 100vw, 55vw"', 'sizes="(max-width:700px) 75vw, (max-width:900px) 100vw, 33vw"', 3);
  s = po2All(s, 'sizes="(max-width:900px) 78vw, 45vw"', 'sizes="(max-width:700px) 50vw, (max-width:900px) 78vw, 45vw"', 1);
  const fi = s.indexOf('<figure class="hx-full">');
  if (fi !== -1) {
    const fe = s.indexOf('</figure>', fi), zi = s.indexOf('sizes="100vw"', fi);
    if (zi !== -1 && zi < fe) s = s.slice(0, zi) + 'sizes="(max-width:700px) 68vw, 100vw"' + s.slice(zi + 13);
  }
  return s;
}
function po2Sell(s) {
  const from = '<img class="px-sellbg" src="' + PO2_SELL_BIG + '"';
  if (s.split(from).length - 1 !== 1) return s;
  s = s.replace(from, from + ' srcset="' + PO2_SELL_SET + '" sizes="' + PO2_SELL_SIZES + '" fetchpriority="high"');
  // The page shell has no viewport tag, so the early fetch picks by screen size (device-width), not by srcset.
  return po2Once(s, '</head>', '<link rel="preload" as="image" href="' + PO2_SELL_SMALL + '" media="(max-device-width:700px)" fetchpriority="high"><link rel="preload" as="image" href="' + PO2_SELL_BIG + '" media="(min-device-width:701px)" fetchpriority="high">\n</head>');
}
// Pages built from a "__bundler/template" (/sell, /fees and a few others) replace the whole page from that JSON
// string when they load, so the style, script and menu label also go inside the template, escaped the same way.
function po2Esc(x) { return JSON.stringify(x).slice(1, -1).replace(/<\//g, "<\\u002F"); }
function po2Tpl(s) {
  const open = '<script type="__bundler/template">"', ti = s.indexOf(open);
  if (ti === -1) return s;
  const te = s.indexOf('</script>', ti);
  if (te === -1) return s;
  let t = s.slice(ti, te);
  if (t.indexOf('po2-css') !== -1) return s;
  t = po2Once(t, '<\\u002Fhead>', '<style id=\\"po2-css\\">' + po2Esc(PO2_CSS) + '<\\u002Fstyle><\\u002Fhead>');
  const bi = t.lastIndexOf('<\\u002Fbody>');
  if (bi !== -1) t = t.slice(0, bi) + '<script id=\\"po2-js\\">' + po2Esc(PO2_JS) + '<\\u002Fscript>' + t.slice(bi);
  t = po2Once(t, '<button class=\\"hx-menu\\" type=\\"button\\" aria-expanded=\\"false\\"', '<button class=\\"hx-menu\\" type=\\"button\\" aria-label=\\"Menu\\" aria-expanded=\\"false\\"');
  return s.slice(0, ti) + t + s.slice(te);
}
// Chat loader: wait for a still moment instead of loading the 1.6 MB widget on the first scroll.
const PO2_CHAT_EV = 'ev=["pointerdown","touchstart","keydown","scroll","wheel"]';
const PO2_CHAT_T = 'ev.forEach(function(e){addEventListener(e,go,{capture:true,passive:true})});setTimeout(go,6000)';
const PO2_CHAT_T2 = 'ev.forEach(function(e){addEventListener(e,go,{capture:true,passive:true})});(function(){var t,f=function(){clearTimeout(t);t=setTimeout(function(){removeEventListener("scroll",f,true);(window.requestIdleCallback||setTimeout)(go,{timeout:3000})},1500)};addEventListener("scroll",f,{capture:true,passive:true});setTimeout(f,3000)})()';
function po2Chat(s) {
  const ci = s.indexOf(PO2_CHAT_EV);
  if (ci === -1) return s;
  const ce = s.indexOf("</script>", ci);
  if (ce === -1) return s;
  const seg = s.slice(ci, ce);
  if (seg.split(PO2_CHAT_T).length !== 2) return s;
  return s.slice(0, ci) + seg.split(PO2_CHAT_EV).join('ev=["pointerdown","keydown"]').split(PO2_CHAT_T).join(PO2_CHAT_T2) + s.slice(ce);
}
function po2Page(s, path) {
  if (!/<html[^>]*class="rs[ "]/.test(s.slice(0, 400)) || s.indexOf('id="po2-css"') !== -1) return s;
  if (path === "/") s = po2Home(s);
  // Chat widget: its script is 1.6 MB, and loading it on the first scroll made the page stutter just as people
  // started scrolling. It now loads once the page has been still for a moment, or on the first click or key press.
  // Only inside the loader's own <script> (found by its event list, which has raw quotes and so can never be inside a
  // bundler page's JSON template), so the swap never touches the template on /sell, /fees and similar pages.
  s = po2Chat(s);
  if (path === "/sell") s = po2Sell(s);
  s = po2Tpl(s);
  s = po2Once(s, '<button class="hx-menu" type="button" aria-expanded="false"', '<button class="hx-menu" type="button" aria-label="Menu" aria-expanded="false"');
  // Skip link, only when the page has a <main> to jump to.
  const mi = s.search(/<main[\s>]/);
  const bm = /<body[^>]*>/.exec(s);
  if (mi !== -1 && bm && bm.index < mi) {
    const me = s.indexOf('>', mi), tag = s.slice(mi, me + 1), idm = /\sid="([^"]+)"/.exec(tag);
    let id = idm ? idm[1] : "po2-main", ntag = idm ? tag : tag.replace(/^<main/, '<main id="po2-main"');
    if (!/\stabindex=/.test(ntag)) ntag = ntag.replace(/^<main/, '<main tabindex="-1"');
    s = s.slice(0, mi) + ntag + s.slice(me + 1);
    const at = bm.index + bm[0].length;
    s = s.slice(0, at) + '<a class="po2-skip" href="#' + id + '">Skip to content</a>' + s.slice(at);
  }
  s = po2Once(s, '</head>', '<style id="po2-css">' + PO2_CSS + '</style>\n</head>');
  const bi = s.lastIndexOf('</body>');
  if (bi !== -1) s = s.slice(0, bi) + '<script id="po2-js">' + PO2_JS + '</script>\n' + s.slice(bi);
  return s;
}
async function po2Fetch(request, env, ctx, inner) {
  if (!PO2_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  let path = "/";
  try { path = new URL(request.url).pathname; if (path.length > 1) path = path.replace(/\/+$/, ""); } catch (e) { return inner.fetch(request, env, ctx); }
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let text = null;
    try {
      text = await res.text();
      const out = po2Page(text, path);
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
  } catch (e) { return res; }
}
export default Object.assign({}, PO2_INNER, { fetch(request, env, ctx) { return po2Fetch(request, env, ctx, PO2_INNER); } });
// ---------- end of Polish v2 ----------
