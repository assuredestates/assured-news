// ---- Facts fix, round 5: "no sale, no fee" and the £360 withdrawal fee (builder "own-nsnf", 23 December 2026) ----
// The owner's answer 8 (23 Dec 2026): add "(£360 only if you withdraw in the first 12 weeks)" beside the FIRST mention of
// "no sale, no fee" on each page. The estate agency agreement is 12 weeks' sole agency; a seller who takes the home off the
// market in those 12 weeks pays a £360 withdrawal fee (published on /fees).
// One rule for every main-site HTML page. It adds the words ONCE a page, straight after the first mention that
//   - sits in running text in the page body: a paragraph, a list item, a FAQ answer, the "example" note in a guide, or a
//     line of the side column's fee box (set FEEBOX to false to leave the fee box alone);
//   - is not a heading, link, button, table cell, glossary term, menu, header or footer line, a bare fact tile
//     ("<li>No sale, no fee</li>") or a tile's bold title ("<b>No sale, no fee</b><span>...");
//   - is about an estate agency sale of a home (never an auction sale and never commercial property, whose agreement runs
//     for 26 weeks).
// It never touches <head> (title, meta, og tags), JSON-LD, any attribute (alt text) or any script. If the passage of that
// first mention already gives the £360, the page is left alone. A page that already holds the words is left alone, so
// running the rule twice changes nothing. A bold lead-in keeps its bold and the full stop moves behind the bracket:
// "<b>No sale, no fee.</b> If ..." becomes "<b>No sale, no fee</b> (£360 only ...). If ...".
// Bundler pages: when the chosen passage has a twin in the page's JSON copy (quotes \" and "</" as "<\u002F"), the twin
// gets the same words at the same place. (No live page needs this today: /fees already gives the £360 in the passage and
// /sell has its own rule below.)
// Cost: ffRun skips the rule when the page has no " no fee" (one plain text search, like any other rule). Otherwise the
// pattern hands the whole page to the function, which bails out at once when the page already holds the words, and
// else walks the mentions in the body with plain text searches until it has chosen one (it reads at most 8,000
// characters before a candidate). The words hold no quote, backslash or tag.
// The leading ";" keeps this file safe whatever the file pasted before it ends with.
;(() => {
  const WORDS = " (£360 only if you withdraw in the first 12 weeks)";
  const MARK = "£360 only if you withdraw";
  const FEEBOX = true; // false: never add the words in the side column's fee box
  const INLINE = { b: 1, strong: 1, em: 1, i: 1, span: 1, u: 1, small: 1, mark: 1, abbr: 1 };
  const VOID = { br: 1, img: 1, input: 1, meta: 1, link: 1, hr: 1, path: 1, circle: 1, rect: 1, line: 1, polyline: 1, polygon: 1, ellipse: 1, source: 1, wbr: 1, use: 1, stop: 1, col: 1 };
  const FURNITURE = { a: 1, button: 1, h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1, summary: 1, label: 1, th: 1, td: 1, dt: 1, nav: 1, header: 1, footer: 1, figcaption: 1, caption: 1, select: 1, option: 1, textarea: 1, svg: 1, legend: 1, form: 1, style: 1, template: 1, noscript: 1 };
  // Is position i inside a <name> element? Looks forward only (the next closing tag comes before the next opening one).
  const inside = (s, i, name) => { const c = s.indexOf("</" + name, i); if (c === -1) return false; const o = s.indexOf("<" + name, i); return o === -1 || c < o; };
  const plain = (h) => h.replace(/<[^>]*>/g, " ").replace(/&nbsp;|\s+/g, " ").trim();

  // What a mention is: [start, end] of its passage = the place for the words, 0 = not a place (look at the next
  // mention), -1 = the passage already gives the £360 (leave the whole page alone).
  function judge(s, i, len, bodyAt) {
    const lo = Math.max(bodyAt, i - 8000);
    const seg = s.slice(lo, i);
    if (seg.lastIndexOf("<script") > seg.lastIndexOf("</script") || inside(s, i, "script")) return 0; // scripts, JSON-LD, the JSON copy
    if (seg.lastIndexOf("<") > seg.lastIndexOf(">")) return 0; // inside a tag: an attribute
    const st = [];
    const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
    // The window may start inside a script or a style: begin after its end. Script and style text is never read as tags.
    for (const raw of ["script", "style"]) {
      const c = seg.indexOf("</" + raw), o = seg.indexOf("<" + raw);
      if (c !== -1 && (o === -1 || c < o) && c > re.lastIndex) re.lastIndex = c;
    }
    let m;
    while ((m = re.exec(seg))) {
      const n = m[2].toLowerCase();
      if (!m[1] && (n === "script" || n === "style")) {
        const c = seg.indexOf("</" + n, re.lastIndex);
        if (c === -1) return 0;
        re.lastIndex = c;
        continue;
      }
      if (VOID[n] || m[0].charAt(m[0].length - 2) === "/") continue;
      if (!m[1]) st.push({ n, tag: m[0], end: lo + m.index + m[0].length });
      else for (let k = st.length - 1; k >= 0; k--) if (st[k].n === n) { st.length = k; break; }
    }
    let blk = null, bi = -1, bold = false;
    for (let k = st.length - 1; k >= 0; k--) {
      const n = st[k].n;
      if (FURNITURE[n]) return 0;
      if (!blk && !INLINE[n]) { blk = st[k]; bi = k; }
      if (!blk && (n === "b" || n === "strong")) bold = true;
    }
    if (!blk) return 0;
    if (blk.n === "div") {
      const own = /class="example"/.test(blk.tag);
      const fee = FEEBOX && bi > 0 && st[bi - 1].n === "div" && /class="feebox"/.test(st[bi - 1].tag);
      if (!own && !fee) return 0;
    } else if (blk.n !== "p" && blk.n !== "li" && blk.n !== "dd" && blk.n !== "blockquote") return 0;
    if (inside(s, i, "footer")) return 0; // (header, nav, button and link ancestors are caught above)
    let end = s.indexOf("</" + blk.n + ">", i);
    if (end === -1 || end - i > 4000) return 0;
    const after = s.slice(i + len, end);
    if (bold) {
      // A bold lead-in ("<b>No sale, no fee.</b> If we don't ...") is running text; a tile's bold title is not.
      const b = /^\.?<\/(?:b|strong)>\s*/.exec(after);
      if (!b) return 0;
      const rest = after.slice(b[0].length);
      if (!rest || rest.charAt(0) === "<") return 0;
    }
    const text = plain(s.slice(blk.end, end));
    if (!/[.!?](?: |$)/.test(text)) return 0; // no sentence: a tile, a badge or a fact line
    if (/£360|&pound;360/.test(text)) return -1;
    const low = text.toLowerCase();
    if (/2\.4%|26.weeks?|£6,000/.test(low) || (low.indexOf("commercial") !== -1 && !/\bhomes?\b/.test(low))) return 0; // commercial property
    const at = low.indexOf(s.substr(i, len).toLowerCase());
    const from = Math.max(low.lastIndexOf(". ", at), low.lastIndexOf("? ", at), low.lastIndexOf("! ", at)) + 1;
    let to = low.indexOf(". ", at); if (to === -1) to = low.length;
    const sent = low.slice(from, to);
    if (/auction|\blots?\b|\bbid/.test(sent) && !/agency|open market|1\.2%/.test(sent)) return 0; // an auction sale
    return [blk.end, end]; // the place: where its passage starts and ends
  }

  // The whole page comes in as one match; the words go in at most once in the page markup (and once in a bundler
  // page's JSON template). Everything is found with plain text searches, and the search stops at the chosen mention.
  function addWords(s) {
    const top = s.slice(0, 300).toLowerCase();
    if (top.indexOf("<!doctype html") === -1 && top.indexOf("<html") === -1) return s; // scripts and text files
    if (s.indexOf(MARK) !== -1) return s;
    const bodyAt = s.indexOf("</head>");
    if (bodyAt === -1) return s;
    const headerEnd = s.indexOf("</header>", bodyAt);
    // Two plain searches, one for each spelling, walked together in page order (long search texts are the quick ones).
    let a = s.indexOf("sale, no fee", bodyAt), b = s.indexOf("sale no fee", bodyAt);
    while (a !== -1 || b !== -1) {
      const comma = b === -1 || (a !== -1 && a < b);
      const j = comma ? a : b;
      if (comma) a = s.indexOf("sale, no fee", a + 1); else b = s.indexOf("sale no fee", b + 1);
      const i = j - 3, len = comma ? 15 : 14;
      if (s.charCodeAt(i + 1) !== 111 || s.charCodeAt(i + 2) !== 32 || (s.charCodeAt(i) !== 78 && s.charCodeAt(i) !== 110)) continue; // "No " or "no "
      if (i < headerEnd) continue; // the site header and its menus
      const v = judge(s, i, len, bodyAt);
      if (v === -1) return s;
      if (!v) continue;
      // "<b>No sale, no fee.</b> If" becomes "<b>No sale, no fee</b> (words). If"; plain text gets the words at once.
      const put = (h, at) => {
        const c = /^(\.?)(<(?:\\u002F|\/)(?:b|strong)>)/.exec(h.substr(at + len, 16));
        return c ? h.slice(0, at + len) + c[2] + WORDS + c[1] + h.slice(at + len + c[0].length) : h.slice(0, at + len) + WORDS + h.slice(at + len);
      };
      let out = put(s, i);
      // Bundler pages: the same passage in the JSON template gets the same words at the same place.
      const tpl = s.slice(0, 4000).indexOf("__bundler") === -1 ? -1 : out.indexOf('<script type="__bundler/template">', i);
      if (tpl !== -1) {
        // The twin is found by the passage's own text: up to 80 characters before the mention and 60 after it.
        const esc = (h) => h.replace(/"/g, '\\"').replace(/<\//g, "<\\u002F").replace(/\n/g, "\\n").replace(/\t/g, "\\t");
        const pre = s.slice(Math.max(v[0], i - 80), i), post = s.slice(i, Math.min(v[1], i + len + 60));
        if ((pre + post).indexOf("\\") === -1) {
          const at = out.indexOf(esc(pre) + esc(post), tpl);
          if (at !== -1 && at < out.indexOf("</script", tpl)) out = put(out, at + esc(pre).length);
        }
      }
      return out;
    }
    return s;
  }

  // The pattern takes the whole page so that the function can pick the place; ffRun runs it only when the page holds
  // " no fee" (the third item is the rule's needle, given by hand because the pattern has no literal of its own).
  FF_RULES.push([/^[\s\S]+$/, (all) => { try { return addWords(all); } catch (e) { return all; } }, " no fee"]);

  // /sell: the first mention in running text is the fee note under the "what you keep" calculator, which the page's
  // own script writes from this string (the mention above it sits in a button and is left alone).
  ffAddPage("/sell", [
    [/(included\. No sale, no fee)(, on a 12-week agreement\.)/g, "$1 (£360 only if you withdraw in the first 12 weeks)$2"],
  ]);
})();
