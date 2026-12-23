// node harness/legal-gen.mjs [spec dir]: turns the approved wording (privacy.md, cookies.md; default /home/user/pi/spec)
// into the HTML that src/legal.js serves, and rewrites the part of src/legal.js between the "generated" markers.
// Markup follows the live legal pages: <h2 id="lN">, <p>, <ul><li>, a nested <ul> inside its <li>, <b>Label:</b> at the
// start of list items when every item of that list has one (as the live page does), and links where the live page has
// them (mailto, tel, wa.me, /cookies, /privacy, /account, https://ico.org.uk/...). Placeholders stay as {{NAME}} and are
// filled in at run time ({{ICO_NUMBER}}, {{UMAMI_RETENTION}}, {{STATS_SWITCH}}).
import { readFileSync, writeFileSync } from "node:fs";
const specDir = process.argv[2] || "/home/user/pi/spec";
const legalFile = new URL("../src/legal.js", import.meta.url);

const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Markdown subset used by the spec: "# h1", "## h2", paragraphs, "- " lists with "    - " nested items, {{TOKENS}}.
function parse(md) {
  const blocks = [];
  const lines = md.replace(/\r/g, "").split("\n");
  let i = 0;
  while (i < lines.length) {
    const ln = lines[i];
    if (!ln.trim()) { i++; continue; }
    if (ln.startsWith("# ")) { blocks.push({ t: "h1", text: ln.slice(2).trim() }); i++; continue; }
    if (ln.startsWith("## ")) { blocks.push({ t: "h2", text: ln.slice(3).trim() }); i++; continue; }
    if (/^- /.test(ln)) {
      const items = [];
      while (i < lines.length && /^(\s{4})?- /.test(lines[i])) {
        const l = lines[i];
        if (l.startsWith("    - ")) {
          const last = items[items.length - 1];
          if (!last) throw new Error("nested item without parent: " + l);
          (last.sub = last.sub || []).push({ text: l.slice(6).trim() });
        } else items.push({ text: l.slice(2).trim() });
        i++;
      }
      blocks.push({ t: "ul", items });
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,2} |(\s{4})?- )/.test(lines[i])) { para.push(lines[i].trim()); i++; }
    const text = para.join(" ");
    if (/^\{\{[A-Z_]+\}\}$/.test(text)) blocks.push({ t: "token", text });
    else blocks.push({ t: "p", text });
  }
  return blocks;
}

// A list gets bold labels only if every item starts with "Label:" (colon before any sentence end, label not too long).
function labelAt(t) {
  const c = t.indexOf(":");
  if (c < 1 || c > 140) return -1;
  const dot = t.search(/\. |; /);
  if (dot !== -1 && dot < c) return -1;
  return c;
}
const allLabelled = (items) => items.length > 1 && items.every((it) => labelAt(it.text) !== -1);

function inline(t, kind, ids) {
  // Build with tokens so a link is never put inside another link.
  const keep = [];
  const tok = (html) => "\u0000" + (keep.push(html) - 1) + "\u0000";
  let h = esc(t);
  h = h.replace(/\b([Cc]all) or WhatsApp us on 0121 815 0208/g, (m, c) =>
    c + " or " + tok('<a href="https://wa.me/441218150208">WhatsApp</a>') + " us on " + tok('<a href="tel:+441218150208">0121 815 0208</a>'));
  h = h.replace(/0121 815 0208/g, () => tok('<a href="tel:+441218150208">0121 815 0208</a>'));
  h = h.replace(/enquiries@assuredestates\.co\.uk/g, () => tok('<a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>'));
  h = h.replace(/ico\.org\.uk\/make-a-complaint/g, () => tok('<a href="https://ico.org.uk/make-a-complaint" rel="noopener">ico.org.uk/make-a-complaint</a>'));
  if (kind === "privacy") {
    h = h.replace("use the button in our cookie notice", () => "use the button in our " + tok('<a href="/cookies#' + ids.cookiesStats + '">cookie notice</a>'));
    h = h.replace("To get a copy of any of these safeguards, email us.", () => "To get a copy of any of these safeguards, " + tok('<a href="mailto:enquiries@assuredestates.co.uk">email us</a>') + ".");
    h = h.replace("from your account page at any time", () => "from your " + tok('<a href="/account">account page</a>') + " at any time");
    h = h.replace("(see how long we keep it)", () => "(see " + tok('<a href="#' + ids["How long we keep it"] + '">how long we keep it</a>') + ")");
    h = h.replace("(see sensitive information below)", () => "(see " + tok('<a href="#' + ids["Sensitive information"] + '">sensitive information</a>') + " below)");
    // The legal basis in bold, as on the live page.
    h = h.replace(/^To provide our services \(contract,/, "To provide our services (<b>contract</b>,");
    h = h.replace(/^Because the law requires it \(legal obligation\):$/, "Because the law requires it (<b>legal obligation</b>):");
    h = h.replace(/^For our legitimate interests \(/, "For our <b>legitimate interests</b> (");
    h = h.replace(/^With your consent:$/, "With your <b>consent</b>:");
    h = h.replace(/^For job applications: steps before a contract, and legal obligation for/, "For job applications: steps before a <b>contract</b>, and <b>legal obligation</b> for");
  }
  if (kind === "cookies") {
    h = h.replace("See also our privacy notice.", () => "See also our " + tok('<a href="/privacy">privacy notice</a>') + ".");
  }
  return h.replace(/\u0000(\d+)\u0000/g, (m, n) => keep[+n]);
}

function render(md, kind, ids) {
  const blocks = parse(md);
  if (blocks[0].t !== "h1") throw new Error("spec must start with # title");
  const title = blocks[0].text;
  let k = 1;
  let lede = null;
  if (blocks[1] && blocks[1].t === "p") { lede = inline(blocks[1].text, kind, ids); k = 2; }
  const out = [], toc = [];
  let n = 0;
  for (; k < blocks.length; k++) {
    const b = blocks[k];
    if (b.t === "h2") { n++; const id = "l" + n; toc.push([id, b.text]); out.push('<h2 id="' + id + '">' + esc(b.text) + "</h2>"); }
    else if (b.t === "p") out.push("<p>" + inline(b.text, kind, ids) + "</p>");
    else if (b.t === "token") out.push(b.text);
    else if (b.t === "ul") {
      const li = (items, lab) => items.map((it) => {
        let body;
        const c = lab ? labelAt(it.text) : -1;
        if (c !== -1) body = "<b>" + inline(it.text.slice(0, c + 1), kind, ids) + "</b>" + inline(it.text.slice(c + 1), kind, ids);
        else body = inline(it.text, kind, ids);
        if (it.sub) body += "\n<ul>\n" + li(it.sub, allLabelled(it.sub)).join("\n") + "\n</ul>\n";
        return "<li>" + body + "</li>";
      });
      out.push("<ul>\n" + li(b.items, allLabelled(b.items)).join("\n") + "\n</ul>");
    } else throw new Error("unexpected block " + b.t);
  }
  return { title, lede, body: out.join("\n"), toc };
}

// Heading ids are l1, l2, ... in spec order (as the live pages number them); work them out first for in-page links.
function headingIds(md) {
  const ids = {}; let n = 0;
  for (const b of parse(md)) if (b.t === "h2") ids[b.text] = "l" + ++n;
  return ids;
}
const privacyMd = readFileSync(specDir + "/privacy.md", "utf8");
const cookiesMd = readFileSync(specDir + "/cookies.md", "utf8");
const cIds = headingIds(cookiesMd);
const pIds = headingIds(privacyMd);
pIds.cookiesStats = cIds["Visit statistics"];
if (!pIds.cookiesStats || !pIds["How long we keep it"] || !pIds["Sensitive information"]) throw new Error("expected headings missing");
const P = render(privacyMd, "privacy", pIds);
const C = render(cookiesMd, "cookies", cIds);

const lit = (s) => {
  if (/[`\\]|\$\{/.test(s)) throw new Error("text needs escaping for a template literal");
  return "`" + s + "`";
};
const tocHtml = (toc) => toc.map(([id, t]) => '<a href="#' + id + '">' + esc(t) + "</a>").join("");
const page = (name, x) =>
  "const " + name + " = {\n" +
  "  h1: " + JSON.stringify(x.title) + ",\n" +
  "  lede: " + lit(x.lede) + ",\n" +
  "  toc: " + lit(tocHtml(x.toc)) + ",\n" +
  "  body: " + lit(x.body) + ",\n};";
const gen = [
  "// ---- generated by harness/legal-gen.mjs from the approved wording (spec/privacy.md, spec/cookies.md); regenerate, don't hand-edit ----",
  page("PI_PRIVACY", P),
  page("PI_COOKIES", C),
  "// ---- end of generated wording ----",
].join("\n");

const cur = readFileSync(legalFile, "utf8");
const a = cur.indexOf("// ---- generated by harness/legal-gen.mjs");
const bEnd = "// ---- end of generated wording ----";
const b = cur.indexOf(bEnd);
if (a === -1 || b === -1 || b < a) throw new Error("markers not found in src/legal.js");
const next = cur.slice(0, a) + gen + cur.slice(b + bEnd.length);
writeFileSync(legalFile, next);
console.log("src/legal.js updated:", "privacy", P.toc.length, "headings,", P.body.length, "chars; cookies", C.toc.length, "headings,", C.body.length, "chars");
