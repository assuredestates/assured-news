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
// Ease-of-use fixes (21 Dec 2026 evening): the hidden last tile of numbered lists, calculator note width, keyboard
// access to the homepage sold strip. OFF SWITCH for this part only: set PO2_UX to false.
const PO2_UX = true;
// Social logos (21 Dec 2026: 21:12 "Add a link to our LinkedIn page", 21:31 "logos in black and white transparent, put
// blank holders in for facebook, instagram, tiktok, X"): a row of one-colour logos in the footer (white) and on /contact
// (black), plus a LinkedIn line on /about. A logo with an address is a link; a logo with '' is a holder (shown, not a
// link) until the address is filled in here. OFF SWITCH for this part only: set PO2_SOCIAL to false.
const PO2_SOCIAL = true;
const PO2_LI_URL = 'https://www.linkedin.com/company/147104509';
const PO2_SOCIAL_LIST = [
  ['LinkedIn', '', '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>'],
  ['Facebook', '', '<path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/>'],
  ['Instagram', '', '<rect x="2" y="2" width="20" height="20" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.6" cy="6.4" r="1.35"/>'],
  ['TikTok', '', '<path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>'],
];
// Light link band above the footer (21 Dec 2026, 22:35 UTC ask). OFF SWITCH for this part only: set PO2_BOTTOM to false.
const PO2_BOTTOM = true;
// Luxurious scrolling (23 Dec 2026 11:36 UTC ask): gentle fade-ups, photo settle, hero drift, gliding in-page links. OFF SWITCH for this part only: set PO2_MOTION to false.
const PO2_MOTION = true;
const PO2_CSS = __CSS__ + (PO2_UX ? __UXCSS__ : '') + (PO2_SOCIAL ? __LICSS__ : '') + (PO2_BOTTOM ? __BTCSS__ : '') + (PO2_MOTION ? __MOCSS__ : '');
// Gliding wheel scroll on computers (23 Dec 2026 13:15 UTC ask, "could be smoother"). Needs PO2_MOTION. OFF SWITCH for this part only: set PO2_GLIDE to false.
const PO2_GLIDE = true;
const PO2_JS = (PO2_MOTION ? (PO2_GLIDE ? 'window.__po2g=1;\n' : '') + __MOJS__ + '\n' : '') + __JS__;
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
  // "What we do" cards: one button per card (asked 21 Dec 13:22 UTC: take "How we market your home" off the
  // Residential card; the page stays in the menus and footer). Only the link inside the cards is removed.
  const vi = s.indexOf('<div class="hx-svc3"');
  const mi = vi === -1 ? -1 : s.indexOf('<a class="hx-svc-more" href="/how-we-market">', vi);
  const ve = vi === -1 ? -1 : s.indexOf('</div></section></div>', vi);
  if (mi !== -1 && ve !== -1 && mi < ve) {
    const me = s.indexOf('</a>', mi);
    if (me !== -1 && me < ve) s = s.slice(0, mi) + s.slice(me + 4);
  }
  // Recently sold strip: it scrolls sideways, so keyboard users need to be able to reach it (PO2_UX).
  if (PO2_UX) s = po2Once(s, '<ul class="hx-sold-grid">', '<ul class="hx-sold-grid" tabindex="0" aria-label="Recently sold homes">');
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
// Social logos. Each change is an exact string, made only when it is on the page exactly once (the footer can also sit,
// escaped, inside a bundler page's template, which gets the same change in its escaped form).
function po2SoRow(cls) {
  return '<div class="po2-so' + cls + '" aria-label="Follow us">' + PO2_SOCIAL_LIST.map(([n, u, d]) => {
    const svg = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + d + '</svg>';
    return u ? '<a class="po2-so-i" href="' + u + '" target="_blank" rel="noopener" aria-label="Assured Estates on ' + n + '">' + svg + '</a>'
             : '<span class="po2-so-i po2-so-ph" aria-hidden="true">' + svg + '</span>';
  }).join('') + '</div>';
}
function po2Li(s, path) {
  if (s.indexOf('po2-so') !== -1) return s;
  const row = po2SoRow('');
  s = po2All(s, '</div></div><nav class="aef-cols" aria-label="Footer">', '</div>' + row + '</div><nav class="aef-cols" aria-label="Footer">', 1);
  const esc = row.split('"').join('\\"').split('</').join('<\\u002F');
  s = po2All(s, '<\\u002Fdiv><\\u002Fdiv><nav class=\\"aef-cols\\" aria-label=\\"Footer\\">', '<\\u002Fdiv>' + esc + '<\\u002Fdiv><nav class=\\"aef-cols\\" aria-label=\\"Footer\\">', 1);
  if (path === '/contact') s = po2All(s, '<li><span>Opening hours</span>', '<li><span>Follow us</span>' + po2SoRow(' po2-so-d') + '</li> <li><span>Opening hours</span>', 1);
  // /about used to add a LinkedIn text link to its closing line; removed 23 Dec 2026 03:40 UTC (asked: LinkedIn not linked anywhere for now).
  return s;
}
function po2Page(s, path) {
  if (!/<html[^>]*class="rs[ "]/.test(s.slice(0, 400)) || s.indexOf('id="po2-css"') !== -1) return s;
  if (path === "/") s = po2Home(s);
  if (PO2_SOCIAL) s = po2Li(s, path);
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
// ---------- Lighter pages: shared style and script blocks become cached files ----------
// About 230 KB of each page's 380 KB of HTML is the same inline CSS and JS on every page. Blocks of 1,000+ characters
// whose content is exactly on a reference page (/glossary or /, rendered once per Worker copy and again every 10
// minutes) are replaced by links to /_po2/<name>.<hash>.css or .js, which browsers and Google keep for a year.
//  - Style blocks after </head> and outside <main> move to the end of <head>, in the same order, so the cascade is
//    unchanged and nothing is drawn unstyled. Style blocks already in <head> stay where they are.
//  - Scripts stay exactly where they are (same order, same timing); only their text moves into a file.
//  - Untouched: anything inside <main>, blocks a script reads by id, blocks with media/async/defer/type=module and
//    the like, CSS with @import or relative url(), and bundler-template pages (/sell, /fees, ...).
// /_po2/ files are rebuilt from the reference pages when asked for, kept at the edge for 30 days, and an unknown
// hash (a page from before a deploy) gets today's version of the same block for 5 minutes.
// NOTE for blocks added after this one: they see the links, not the CSS/JS text, so a string swap inside one of these
// shared blocks must be done in a block before Polish v2.
// OFF SWITCH for this part only: set PO2_LIGHT to false (pages go back to inline code at once).
const PO2_LIGHT = true;
const PO2_MIN = 1000, PO2_REF_TTL = 600000, PO2_REF_PATHS = ["/glossary", "/"];
let po2Ref = null, po2RefBusy = 0;
const po2Kept = new Set();
// First page view on a fresh copy of the Worker (site review speed-4, 23 Dec 2026): without the shared-file list the page went out in its
// heavy form, with every shared style and script pasted in. Now that first view reads a saved copy of the list (or builds it, waiting
// 1.5 seconds at most) before it answers. OFF SWITCH for this part only: set PO2_FIRST to false (first views answer at once, heavy, as before).
const PO2_FIRST = true, PO2_REF_SAVE = "/_po2/k/ref-list.json";
function po2RefPack(r) { return JSON.stringify({ v: 1, at: r.at, e: [...r.byKey.values()].map(e => [e.name, e.ext, e.key, e.body]) }); }
function po2RefUnpack(t) {
  let o; try { o = JSON.parse(t); } catch (e) { return null; }
  if (!o || o.v !== 1 || !Array.isArray(o.e)) return null;
  const ref = { at: +o.at || 0, byKey: new Map(), byName: new Map(), byLen: new Map(), prev: null };
  for (const x of o.e) {
    if (!Array.isArray(x) || typeof x[0] !== "string" || (x[1] !== "css" && x[1] !== "js") || typeof x[2] !== "string" || typeof x[3] !== "string" || x[3].length < PO2_MIN) continue;
    if (!/^[a-z][a-z0-9-]{0,39}\.[0-9a-f]{12}$/.test(x[2]) || x[2].slice(0, x[2].indexOf(".")) !== x[0]) continue;
    const e = { body: x[3], ext: x[1], name: x[0], key: x[2] };
    ref.byKey.set(e.key + "." + e.ext, e); ref.byName.set(e.name + "." + e.ext, e);
    const l = ref.byLen.get(e.body.length); if (l) l.push(e); else ref.byLen.set(e.body.length, [e]);
  }
  return ref.byKey.size ? ref : null;
}
function po2Scan(s) {
  const out = [], re = /<(!--|script\b|style\b|noscript\b|textarea\b|template\b|title\b)/gi;
  let m;
  while ((m = re.exec(s))) {
    const tag = m[1].toLowerCase(), at = m.index;
    if (tag === "!--") { const e = s.indexOf("-->", at + 4); re.lastIndex = e === -1 ? s.length : e + 3; continue; }
    let i = at + 1 + tag.length, q = "";
    for (; i < s.length; i++) { const c = s[i]; if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === ">") break; }
    if (i >= s.length) break;
    const close = new RegExp("</" + tag + "\\s*>", "ig"); close.lastIndex = i + 1;
    const cm = close.exec(s); if (!cm) break;
    re.lastIndex = cm.index + cm[0].length;
    if (tag === "script" || tag === "style") out.push({ tag, at, attrs: s.slice(at + 1 + tag.length, i), cs: i + 1, ce: cm.index, end: re.lastIndex });
  }
  return out;
}
function po2Attrs(a) {
  const o = {}, re = /\s*([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  a = a.replace(/\/\s*$/, "");
  let m, last = 0;
  while (last < a.length && (m = re.exec(a)) && m.index === last && m[0].length) { o[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? ""; last = re.lastIndex; }
  return a.slice(last).trim() ? null : o;
}
function po2Ok(tag, o) {
  for (const k in o) {
    if (k === "id") continue;
    if (k === "type" && (tag === "style" ? /^text\/css$/i : /^(text|application)\/javascript$/i).test(o[k])) continue;
    return false;
  }
  return !o.id || /^[A-Za-z][\w-]{0,59}$/.test(o.id);
}
function po2CssOk(c) {
  if (/@import|@charset|@namespace/i.test(c)) return false;
  if (/url\(\s*(?:"(?!https?:|\/|data:|#)|'(?!https?:|\/|data:|#)|(?!["']|https?:|\/|data:|#))/i.test(c)) return false;
  let d = 0;   // braces balanced outside comments and strings, so files can be joined safely
  for (let i = 0; i < c.length; i++) {
    const ch = c[i];
    if (ch === "/" && c[i + 1] === "*") { const e = c.indexOf("*/", i + 2); if (e === -1) return false; i = e + 1; continue; }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      for (; j < c.length && c[j] !== ch; j++) { if (c[j] === "\\") j++; else if (c[j] === "\n") return false; }
      if (j >= c.length) return false; i = j; continue;
    }
    if (ch === "{") d++; else if (ch === "}" && --d < 0) return false;
  }
  return d === 0;
}
function po2Fnv(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
async function po2Sha(s) {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  let h = ""; for (let i = 0; i < 6; i++) h += d[i].toString(16).padStart(2, "0"); return h;
}
function po2Main(s) { const ms = s.search(/<main[\s>]/), me = ms === -1 ? -1 : s.indexOf("</main>", ms); return me === -1 ? null : [ms, me]; }
function po2HeadEnd(s, bl) {
  const re = /<\/head\s*>/gi; let m;
  while ((m = re.exec(s))) { const i = m.index; if (!bl.some(b => i > b.at && i < b.end)) return i; }
  return -1;
}
async function po2RefBuild(origin, ua, env, ctx, inner) {
  const ref = { at: Date.now(), byKey: new Map(), byName: new Map(), byLen: new Map(), prev: null };
  for (const p of PO2_REF_PATHS) {
    let s;
    try {
      const r = await inner.fetch(new Request(origin + p, { headers: { "user-agent": ua || "Mozilla/5.0", accept: "text/html" } }), env, ctx);
      if (!r || r.status !== 200 || !(r.headers.get("content-type") || "").includes("text/html") || r.headers.get("content-encoding")) continue;
      s = po2Page(await r.text(), p);
    } catch (e) { continue; }
    if (s.indexOf("__bundler/template") !== -1) continue;
    const bl = po2Scan(s), mn = po2Main(s);
    const js = bl.filter(b => b.tag === "script").map(b => s.slice(b.cs, b.ce)).join("\n");
    for (const b of bl) {
      if (mn && b.at > mn[0] && b.at < mn[1]) continue;
      if (b.ce - b.cs < PO2_MIN) continue;
      const o = po2Attrs(b.attrs); if (!o || !po2Ok(b.tag, o)) continue;
      const body = s.slice(b.cs, b.ce);
      if (b.tag === "style" && !po2CssOk(body)) continue;
      if (o.id && (js.includes("'" + o.id + "'") || js.includes('"' + o.id + '"'))) continue;   // a script reads it by id
      const list = ref.byLen.get(body.length);
      if (list && list.some(x => x.body === body)) continue;
      const ext = b.tag === "style" ? "css" : "js", id = (o.id || "").toLowerCase();
      const name = /^[a-z][a-z0-9-]{0,39}$/.test(id) ? id : "b" + po2Fnv(body.slice(0, 200));
      const e = { body, ext, name, key: name + "." + await po2Sha(body) };
      ref.byKey.set(e.key + "." + ext, e); ref.byName.set(name + "." + ext, e);
      if (list) list.push(e); else ref.byLen.set(body.length, [e]);
    }
  }
  return ref.byKey.size ? ref : null;
}
async function po2RefNow(origin, request, env, ctx, inner) {
  try {
    const r = await po2RefBuild(origin, request.headers.get("user-agent"), env, ctx, inner);
    if (!r) return po2Ref;
    if (po2Ref) r.prev = po2Ref.byKey;
    po2Ref = r;
    if (typeof caches !== "undefined" && caches.default) {
      const todo = [...r.byKey.values()].filter(e => !po2Kept.has(e.key + "." + e.ext));
      todo.forEach(e => po2Kept.add(e.key + "." + e.ext));
      if (todo.length) ctx.waitUntil(Promise.all(todo.map(e => caches.default.put(origin + "/_po2/k/" + e.key + "." + e.ext,
        new Response(e.body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=2592000" } })))).catch(() => {}));
      if (PO2_FIRST) ctx.waitUntil(caches.default.put(origin + PO2_REF_SAVE,
        new Response(po2RefPack(r), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" } })).catch(() => {}));
    }
    return r;
  } catch (e) { return po2Ref; }
}
function po2RefSoon(origin, request, env, ctx, inner) {
  const now = Date.now();
  if (po2Ref && now - po2Ref.at < PO2_REF_TTL) return po2Ref;
  if (now - po2RefBusy > 30000) { po2RefBusy = now; ctx.waitUntil(po2RefNow(origin, request, env, ctx, inner).finally(() => { po2RefBusy = 0; })); }
  return po2Ref;   // an older reference is still right: a block only becomes a link when its content matches exactly
}
async function po2RefFirst(origin, request, env, ctx, inner) {
  if (po2Ref) return po2RefSoon(origin, request, env, ctx, inner);
  try {
    if (typeof caches !== "undefined" && caches.default) {
      const c = await caches.default.match(origin + PO2_REF_SAVE);
      if (c) { const r = po2RefUnpack(await c.text()); if (r && !po2Ref) po2Ref = r; }
    }
  } catch (e) {}
  if (po2Ref) return po2RefSoon(origin, request, env, ctx, inner);   // a saved list older than ten minutes is used now and rebuilt behind the scenes
  const now = Date.now();
  if (now - po2RefBusy < 30000) return null;   // another page view on this copy is already building it
  po2RefBusy = now;
  const build = po2RefNow(origin, request, env, ctx, inner).finally(() => { po2RefBusy = 0; });
  ctx.waitUntil(build);
  let timer = null;
  try { return await Promise.race([build, new Promise(res => { timer = setTimeout(() => res(null), 1500); })]); } catch (e) { return null; } finally { if (timer) clearTimeout(timer); }
}
function po2Light(s, ref) {
  if (!ref || s.indexOf("__bundler/template") !== -1) return s;
  const bl = po2Scan(s), he = po2HeadEnd(s, bl);
  if (he === -1) return s;
  const mn = po2Main(s), edits = [], moved = [];
  for (const b of bl) {
    if (mn && b.at > mn[0] && b.at < mn[1]) continue;
    const len = b.ce - b.cs, list = len >= PO2_MIN ? ref.byLen.get(len) : null;
    let e = list ? list.find(x => s.startsWith(x.body, b.cs)) : null;
    const o = e ? po2Attrs(b.attrs) : null;
    if (e && !(o && po2Ok(b.tag, o))) e = null;
    const idA = o && o.id ? ' id="' + o.id + '"' : "";
    if (b.tag === "script") { if (e) edits.push({ at: b.at, end: b.end, text: '<script src="/_po2/' + e.key + '.js"' + idA + "></script>" }); continue; }
    if (b.at < he) { if (e) edits.push({ at: b.at, end: b.end, css: [e.key], id: idA }); continue; }
    const sv = s.lastIndexOf("<svg", b.at);
    if (sv !== -1 && sv > s.lastIndexOf("</svg>", b.at)) continue;   // a style inside an SVG stays put
    edits.push({ at: b.at, end: b.end, text: "" });
    moved.push(e ? { css: [e.key], id: idA } : { text: s.slice(b.at, b.end) });
  }
  if (!edits.length) return s;
  const link = (x) => '<link rel="stylesheet" href="/_po2/' + x.css.join("~") + '.css"' + (x.css.length === 1 ? x.id : "") + ">";
  // styles in <head> that sit side by side become one file
  for (let i = edits.length - 1; i > 0; i--) {
    const a = edits[i - 1], b = edits[i];
    if (a.css && b.css && !s.slice(a.end, b.at).trim()) { a.css = a.css.concat(b.css); a.end = b.end; edits.splice(i, 1); }
  }
  const add = [];
  for (const x of moved) { const l = add[add.length - 1]; if (x.css && l && l.css) l.css = l.css.concat(x.css); else add.push(x.css ? { css: x.css.slice(), id: x.id } : x); }
  edits.push({ at: he, end: he, text: add.map(x => x.css ? link(x) : x.text).join("\n") + (add.length ? "\n" : "") });
  edits.sort((a, b) => a.at - b.at || (a.end - b.end));
  let out = "", pos = 0;
  for (const x of edits) { if (x.at < pos) return s; out += s.slice(pos, x.at) + (x.css ? link(x) : x.text); pos = x.end; }
  return out + s.slice(pos);
}
async function po2Serve(request, env, ctx, inner, url) {
  const nf = () => new Response("Not found", { status: 404, headers: { "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" } });
  const m = /^\/_po2\/([a-z0-9.~-]{1,1500})\.(css|js)$/.exec(url.pathname);
  if (!m) return nf();
  const ext = m[2], keys = m[1].split("~");
  if ((ext === "js" && keys.length !== 1) || keys.length > 40 || keys.some(k => !/^[a-z][a-z0-9-]{0,39}\.[0-9a-f]{12}$/.test(k))) return nf();
  let ref = po2Ref, stale = false, rebuilt = false;
  const parts = [];
  for (const k of keys) {
    const kk = k + "." + ext;
    let e = ref && (ref.byKey.get(kk) || (ref.prev && ref.prev.get(kk))), body = e ? e.body : null;
    if (body === null && typeof caches !== "undefined" && caches.default) {
      try { const c = await caches.default.match(url.origin + "/_po2/k/" + kk); if (c) body = await c.text(); } catch (x) {}
    }
    if (body === null && !rebuilt && (!ref || Date.now() - ref.at > 60000)) {
      rebuilt = true; ref = await po2RefNow(url.origin, request, env, ctx, inner);
      e = ref && ref.byKey.get(kk); body = e ? e.body : null;
    }
    if (body === null && ref) { e = ref.byName.get(k.slice(0, k.indexOf(".")) + "." + ext); if (e) { body = e.body; stale = true; } }
    if (body === null) return nf();
    parts.push(body);
  }
  return new Response(request.method === "HEAD" ? null : parts.join("\n"), { status: 200, headers: {
    "content-type": ext === "css" ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8",
    "cache-control": stale ? "public, max-age=300" : "public, max-age=31536000, immutable",
    "x-content-type-options": "nosniff" } });
}
// ---------- Phone speed: the top photo starts at once, and phone-sized photo steps ----------
// (asked 21 Dec 18:48 UTC: phone speed check). Measured on a slow phone connection (Lighthouse, devtools throttling,
// 3 runs): stamp duty guide main photo 4.8-5.0s -> 3.5s; town pages and other guides 0.1-0.3s sooner; 10-30% less
// photo data. Nothing looks different.
//  - The first <img fetchpriority="high"> inside <main> gets a matching <link rel="preload" as="image"> placed straight
//    AFTER <meta name="viewport">: placed before it, phones size the photo for a 980px screen and fetch it twice.
//  - Unsplash srcsets with 640w/960w/1400w steps gain 800w and 1200w, so phones take the nearest size.
//  - Only <img> tags outside <script> and <template>; bundler-template pages (/sell, /fees, ...) are left alone.
// OFF SWITCH for this part only: set PO2_SPEED to false.
const PO2_SPEED = true;
function po2At(tag, n) { const m = new RegExp("\\s" + n + '="([^"]*)"', "i").exec(tag); return m ? m[1] : null; }
function po2Widen(ss) {
  if (ss.indexOf("images.unsplash.com") === -1) return ss;
  const parts = [];
  for (const x of ss.split(/,\s+/)) {
    const t = x.trim(); if (!t) continue;
    const m = /^(\S+)\s+(\d+)w$/.exec(t); if (!m) return ss;
    parts.push({ u: m[1], w: +m[2] });
  }
  const at = (w) => parts.find((p) => p.w === w);
  const add = (from, w) => { const p = at(from); if (p && !at(w) && /([?&;])w=\d+/.test(p.u)) parts.push({ u: p.u.replace(/([?&;])w=\d+/, "$1w=" + w), w }); };
  if (at(640) && at(960)) add(960, 800);
  if (at(960) && at(1400)) add(1400, 1200);
  parts.sort((a, b) => a.w - b.w);
  return parts.map((p) => p.u + " " + p.w + "w").join(", ");
}
function po2Speed(s) {
  if (s.indexOf("__bundler/template") !== -1) return s;
  const mainAt = s.search(/<main[\s>]/i);
  let hero = null;
  s = s.replace(/<(script|template)\b[^>]*>[\s\S]*?<\/\1\s*>|<img\b[^>]*>/gi, (m, blk, at) => {
    if (blk) return m;
    let t = m;
    const ss = po2At(t, "srcset");
    if (ss) { const w = po2Widen(ss); if (w !== ss) t = t.replace(' srcset="' + ss + '"', ' srcset="' + w + '"'); }
    const high = /\sfetchpriority="high"/i.test(t);
    if (high && !hero && mainAt !== -1 && at > mainAt) hero = t;
    return t;
  });
  if (!hero || /<link\b[^>]*rel="preload"[^>]*as="image"/i.test(s)) return s;
  const src = po2At(hero, "src"), ss = po2At(hero, "srcset"), sz = po2At(hero, "sizes");
  if (!src || /^data:/i.test(src)) return s;
  const vp = /<meta\b[^>]*name="?viewport"?[^>]*>/i.exec(s);
  if (!vp) return s;   // without the viewport tag a phone would pick the computer size
  const link = '<link rel="preload" as="image" href="' + src + '"' + (ss ? ' imagesrcset="' + ss + '"' + (sz ? ' imagesizes="' + sz + '"' : "") : "") + ' fetchpriority="high">';
  const e = vp.index + vp[0].length;
  return s.slice(0, e) + link + s.slice(e);
}
async function po2Fetch(request, env, ctx, inner) {
  if (!PO2_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let path = "/", url;
  try { url = new URL(request.url); path = url.pathname; if (path.length > 1) path = path.replace(/\/+$/, ""); } catch (e) { return inner.fetch(request, env, ctx); }
  if (PO2_LIGHT && path.startsWith("/_po2/")) return po2Serve(request, env, ctx, inner, url);
  if (request.method !== "GET") return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let text = null;
    try {
      text = await res.text();
      let out = po2Page(text, path);
      if (PO2_LIGHT) {
        try {
          const first = PO2_FIRST && !po2Ref && out.indexOf("__bundler/template") === -1;
          out = po2Light(out, first ? await po2RefFirst(url.origin, request, env, ctx, inner) : po2RefSoon(url.origin, request, env, ctx, inner));
        } catch (e) {}
      }
      if (PO2_SPEED) { try { out = po2Speed(out); } catch (e) {} }
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      // Let the browser (and Cloudflare's early hints) start on the shared style files before the page arrives.
      if (PO2_LIGHT) {
        const he = out.search(/<\/head\s*>/i), pre = [];
        for (const m of out.slice(0, he === -1 ? 0 : he).matchAll(/<link rel="stylesheet" href="(\/_po2\/[^"]+\.css)"/g)) if (pre.length < 8) pre.push("<" + m[1] + ">; rel=preload; as=style");
        if (pre.length) hd.append("link", pre.join(", "));
      }
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
  } catch (e) { return res; }
}
export default Object.assign({}, PO2_INNER, { fetch(request, env, ctx) { return po2Fetch(request, env, ctx, PO2_INNER); } });
// ---------- end of Polish v2 ----------
