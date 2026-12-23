// node test/chat-unit.mjs [dir ...] : checks the chat and stats parts on saved pages (default: the curl crawl, the
// browser-variant pages and the live set). Run after `PI_ONLY=chat,stats node build.mjs` (or the full build).
// Per page: no live loader left, one new loader in the raw page (and one in the JSON template of bundler pages, which
// must still parse), the widget URL only inside the new loader, the Umami tag carries data-exclude-search="true",
// the page script has no "</script" or "<!--" inside, the result is idempotent. Prints pass/fail counts.
import { readFileSync, readdirSync } from "node:fs";
import { loadBlock } from "../harness/load.mjs";
const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ["/home/user/pi/crawl", "/home/user/pi/work/chat-stats/po2", "/home/user/pi/live"];
const B = await loadBlock();
let pass = 0, fail = 0; const fails = [];
const ok = (c, msg) => { if (c) pass++; else { fail++; fails.push(msg); } };
const WIDGET = "https://unpkg.com/@elevenlabs/convai-widget-embed@0.30.0/dist/index.js";
const OLD = "if(!window.__aeChatJs){window.__aeChatJs=1;";
const count = (s, x) => s.split(x).length - 1;

// The page script itself: parses, has no sequences that would end or confuse an inline <script>.
const sample = B.piHtml('<body><elevenlabs-convai agent-id="x"></elevenlabs-convai><script>' + OLD + 'var s="' + WIDGET + '";convai-widget-embed}</script></body>', "/t", new URL("https://assuredestates.co.uk/t"));
const js = /<script>(\/\*pi-chat\*\/[\s\S]*?)<\/script>/.exec(sample);
ok(!!js, "sample: new loader present");
if (js) {
  try { new Function(js[1]); ok(true); } catch (e) { ok(false, "sample: page script does not parse: " + e.message); }
  ok(!/<\/script|<!--|<script/i.test(js[1]), "sample: page script contains </script, <script or <!--");
  ok(js[1].indexOf(WIDGET) >= 0, "sample: widget URL in page script");
  ok(js[1].indexOf("Chat couldn't load. ") >= 0 && js[1].indexOf("us on 0121 815 0208.") >= 0, "sample: fallback wording");
  ok(js[1].indexOf("https://wa.me/441218150208") >= 0 && js[1].indexOf("tel:+441218150208") >= 0, "sample: fallback links");
  ok(!/we reply|reply to you|a real person|honest|genuinely/i.test(js[1]), "sample: house style words");
}
// Stats on a JSON-escaped tag and on an already-marked tag.
const esc = 'x<script defer src=\\"https:\\/\\/cloud.umami.is\\/script.js\\" data-website-id=\\"abc\\">y';
const escOut = B.piHtml(esc, "/t", new URL("https://assuredestates.co.uk/t"));
ok(escOut.indexOf('data-website-id=\\"abc\\" data-exclude-search=\\"true\\">') > 0, "stats: escaped tag");
ok(JSON.parse('"' + escOut + '"').indexOf('data-exclude-search="true"') > 0, "stats: escaped tag parses");
const done = '<script defer src="https://cloud.umami.is/script.js" data-exclude-search="true" data-website-id="a"></script>';
ok(B.piHtml(done, "/t", new URL("https://assuredestates.co.uk/t")) === done, "stats: already marked tag untouched");

let pages = 0, bundler = 0;
for (const dir of dirs) {
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".html"))) {
    const s = readFileSync(dir + "/" + f, "utf8");
    if (s.length < 1000) continue;
    const path = f === "__.html" ? "/" : f.replace(/\.html$/, "").replace(/~/g, "?").replace(/_/g, "/");
    const u = new URL("https://assuredestates.co.uk" + path);
    const o = B.piHtml(s, u.pathname, u);
    const id = dir.split("/").pop() + "/" + f;
    pages++;
    ok(B.piHtml(o, u.pathname, u) === o, id + ": not idempotent");
    const hadChat = s.indexOf("__aeChatJs") >= 0;
    if (hadChat) {
      ok(count(o, OLD) === 0 && count(o, OLD.replace(/"/g, '\\"')) === 0, id + ": live loader left");
      ok(count(o, '<script>/*pi-chat*/') === 1, id + ": raw new loader count " + count(o, '<script>/*pi-chat*/'));
      const isB = o.indexOf('<script type="__bundler/template">') >= 0;
      ok(count(o, WIDGET) === (isB ? 2 : 1), id + ": widget URL outside the new loader (" + count(o, WIDGET) + " in the file)");
      ok(count(o, '<style id="ae-chat-css">') === 1, id + ": css count");
    }
    const tm = /<script type="__bundler\/template">([\s\S]*?)<\/script>/.exec(o);
    if (tm) {
      bundler++;
      let t = null; try { t = JSON.parse(tm[1]); } catch (e) { ok(false, id + ": template JSON does not parse: " + e.message); }
      if (t !== null) {
        ok(true);
        if (hadChat) {
          ok(count(t, "<script>/*pi-chat*/") === 1, id + ": template new loader count " + count(t, "<script>/*pi-chat*/"));
          ok(count(t, OLD) === 0, id + ": template live loader left");
          ok(count(t, WIDGET) === 1, id + ": template widget URL count " + count(t, WIDGET));
          const raw = /<style id="ae-chat-css">[\s\S]*?<\/style><script>\/\*pi-chat\*\/[\s\S]*?<\/script>/.exec(o)[0];
          ok(t.indexOf(raw) >= 0, id + ": template loader differs from raw loader");
        }
      }
    }
    const tags = o.match(/<script\b[^<>]*cloud\.umami\.is\/script\.js[^<>]*>/g) || [];
    if (s.indexOf("cloud.umami.is/script.js") >= 0) ok(tags.length >= 1, id + ": umami tag lost");
    for (const tg of tags) ok(/ data-exclude-search="true"/.test(tg) && /data-website-id="[0-9a-f-]{36}"/.test(tg) && /\bdefer\b/.test(tg), id + ": umami tag " + tg);
  }
}
console.log("pages", pages, "bundler pages", bundler, "checks passed", pass, "failed", fail);
for (const m of fails.slice(0, 40)) console.log("FAIL", m);
process.exit(fail ? 1 : 0);
