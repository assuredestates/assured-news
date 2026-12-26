// c12(text): turns the graphite and steel colours in a piece of HTML, CSS or JS into charcoal and orange.
// The same function runs in the Worker (pages, styles, scripts) and in the browser (parts that come from other Workers),
// so it must stay self-contained and give the same answer when it is run twice on the same text.
function c12(text) {
  const X = c12.x || (c12.x = (() => {
    const T = {}, add = (l, fill, words, line) => { for (const h of l.split(" ")) T[h] = [fill, words || fill, line || fill]; };
    // each line: old colours, then the new one for backgrounds, for words, for lines
    add("1E2328 1A1818 343843 3A3D45 3A424A 3F434E 181A1F 12213F 1F2D3A 2A3845 2B3138", "23262B");
    add("14181C 0B1630 0D1216 040608 06090B 030507", "17191D");
    add("2F4558", "24272C", "23262B", "24272C");
    add("46627B 445A6F 455B70 4D667D", "4A4F57");
    add("8FA5B7 9FB4C6 6B849D D4B57E", "FFA45C");
    add("DCE6EE C9D6E1", "FFE6D0");
    add("EEF1F4 F1F3F5 F3F5F7 F6F8FA F7F8F9 F3F4F6 F2F4F6 F3F5FA F4F6F8 EEF2F6", "FBF7F2");
    add("D8DDE2 C6CDD4 C9D3DC DDE2E7 D9DDE2 DADDE1 E1E5E9 E4E7EA E6E9EC E4E8EC C9D1D8", "E2DDD6");
    add("56606A 4A525B 5B636B 555A66", "5C6067");
    add("8E929C", "8A8680", "6B6A6A");
    add("1E3A6E", "23262B");
    // charts: first series orange, second charcoal, third stone, fourth taupe; blue steps become orange steps
    add("2F6FA0 257DE0", "F47B20", "B4500B", "F47B20");
    add("C47A2A", "3A3F47");
    add("1E9C86", "C9B8A3", "B4500B", "C9B8A3");
    add("8A5BB0", "8C7B6B");
    add("B8C2CC", "CFC9C1");
    add("24557C", "B9540F"); add("4C80B0", "F7934A"); add("77A2C8", "FAB07B"); add("9CC3EE", "FBBF93"); add("A9C4DD", "FCCBA6");
    add("B9D0E4", "FDD5B6"); add("BFD9F5", "FDDDC4"); add("D6E3EF", "FDE6D3");
    add("C9A66B", "FAB07B", "B4500B", "FFA45C"); add("E2C892", "FFA45C"); add("E6D3AE", "FDE6D3"); add("8A6A2F", "8A4B14");
    const N = new Set(); for (const k in T) for (const h of T[k]) N.add(h);
    const hex = (r, g, b) => ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    // every other blue-grey: same lightness, warm instead of cool
    const warm = h => {
      const c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), hi = Math.max(...c), lo = Math.min(...c), d = hi - lo, l = (hi + lo) / 2;
      if (c[2] !== hi || c[0] !== lo || l < 8 || d < (l > 235 ? 2 : 5)) return h;
      if (l > 215 ? d > 30 : d / (255 - Math.abs(2 * l - 255)) > .46 || (c[1] - c[0]) / d < .2) return h;
      const s = l > 205 ? .34 : l > 75 ? .05 : .1, k = s * (255 - Math.abs(2 * l - 255)) / 2, v = x => Math.max(0, Math.min(255, Math.round(x)));
      return l > 75 ? hex(v(l + k), v(l + k * .1), v(l - k)) : hex(v(l - k), v(l - k * .3), v(l + k));
    };
    return { T, N, warm };
  })());
  const { T, N, warm } = X;
  const pick = (h, at, s, logo) => {
    h = h.toUpperCase();
    if (N.has(h) && !T[h]) return h;
    const before = s.slice(Math.max(0, at - 160), at), m = /([a-zA-Z-]+)\s*(\*?)[:=]\s*\\?["'`]?[^;{}"'`<>=]*$/.exec(before), p = m ? m[1].toLowerCase() : "";
    const t = T[h];
    if (!t) return logo && p === "fill" ? h : warm(h);
    const kind = p === "color" || p === "-webkit-text-fill-color" || p === "text-decoration-color" ? 1 : /^(border|outline|stroke)/.test(p) ? 2 : 0;
    let out = t[kind];
    if (h === "2F4558" || h === "1E9C86" || h === "2F6FA0") {
      const o = before.lastIndexOf("{"), sel = o < 0 ? "" : before.slice(Math.max(before.lastIndexOf("}", o), before.lastIndexOf("{", o - 1)) + 1, o);
      if (p === "outline") out = "C2560C";
      else if (p === "--gd") out = "B4500B";
      else if (p === "--c") out = "F47B20";
      else if (h === "2F4558" && (/slider|range-/.test(sel) || /^border-(left|right|top|bottom)$/.test(p) || p === "accent-color")) out = "F47B20";
      else if (h === "2F4558" && (p === "stroke" || /(num|step|no)\b/.test(sel) && kind === 1)) out = "B4500B";
      else if (h === "1E9C86" && kind !== 1 && /(\.u|up|ok)\b/.test(sel)) out = "F47B20";
    }
    return out;
  };
  const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  return text
    .replace(/data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)/g, (m, b) => { let t; try { t = atob(b); } catch (e) { return m; } if (!/#(C9A66B|E2C892|2F4558|1E2328|8FA5B7)/i.test(t)) return m; return "data:image/svg+xml;base64," + btoa(t.replace(/#(C9A66B|E2C892|8FA5B7)/gi, "#FFA45C").replace(/#(2F4558|1E2328)/gi, "#23262B")); })
    .replace(/(#|%23)([0-9a-fA-F]{6})(?=([0-9a-fA-F]{2})?(?![0-9a-zA-Z_-]))/g, (m, a, h, x, at, s) => { const n = pick(h, at, s, true); return n === h.toUpperCase() ? m : a + n; })
    .replace(/(rgba?\(\s*)(\d{1,3})(\s*,\s*)(\d{1,3})(\s*,\s*)(\d{1,3})(?=\s*[,)])/g, (m, a, r, s1, g, s2, b, at, s) => {
      if (+r > 255 || +g > 255 || +b > 255) return m;
      const h = ((1 << 24) + (+r << 16) + (+g << 8) + +b).toString(16).slice(1).toUpperCase(), n = pick(h, at, s, false); if (n === h) return m;
      const c = rgb(n); return a + c[0] + s1 + c[1] + s2 + c[2]; });
}
