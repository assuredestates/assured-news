// Preview of main-site pages with the Facts fix (FF) rules and the page-lift parts applied, using the live site.
// node site-blocks/page-lift/tools/preview.js <path> <width> <out.png> [mode]
//   mode: "full" (whole page, default), "top" (first screen), or "text=<some visible text>" (screen scrolled to it)
// Also applies site-blocks/chart-lift/parts after the page-lift parts (CL=0 skips them).
// Env: CL_ONLY=<chart-lift part> -> all page-lift parts + only that chart-lift part; CL=0 -> no chart-lift parts.
// Env: PENDING=1 -> also load page-lift/parts-pending/*.js (visual changes that wait for the owner's yes; build.mjs ignores that folder).
// Env: SKIP=a,b -> leave out those page-lift / pending / chart-lift parts; FF_SKIP=a,b -> leave out those facts-fix/src/more files.
// Env: FF_EXTRA=/abs/a.js,... -> extra facts-fix rule files after src/more; PL_EXTRA=/abs/a.js,... -> extra page-lift parts.
// Env: BEFORE=1 -> only the FF rules (the page as it will be before page-lift); ONLY=<part> -> only that part;
//      H=<viewport height> (default 900); DSF=<device scale factor> (default 1); EVAL=<js run in the page before the shot>.
// Prints: scrollWidth/clientWidth (overflow check) and console errors from the page.
const { chromium } = require('playwright');
const fs = require('fs');
const pathMod = require('path');
const ROOT = pathMod.resolve(__dirname, '..', '..');
const ffMoreDir = pathMod.join(ROOT, 'facts-fix/src/more');
const ffCode = fs.readFileSync(pathMod.join(ROOT, 'facts-fix/src/rules.js'), 'utf8') + '\n' + (fs.existsSync(ffMoreDir) ? fs.readdirSync(ffMoreDir).filter((f) => f.endsWith('.js') && !(process.env.FF_SKIP || '').split(',').includes(f.replace(/\.js$/, ''))).sort().map((f) => fs.readFileSync(pathMod.join(ffMoreDir, f), 'utf8')).join('\n') : '');
// FF_EXTRA=/abs/a.js,/abs/b.js -> extra facts-fix rule files, loaded after src/more (for work not yet in the repo).
const ffExtra = (process.env.FF_EXTRA || '').split(',').filter(Boolean).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const { ffText, ffHtml } = new Function(ffCode + '\n' + ffExtra + '\nreturn { ffText, ffHtml };')();
function loadParts() {
  // Page lift parts first, then Chart lift parts (site-blocks/chart-lift/parts; skip them with CL=0).
  const dirs = [pathMod.join(ROOT, 'page-lift/parts')];
  if (process.env.PENDING) dirs.push(pathMod.join(ROOT, 'page-lift/parts-pending')); // PENDING=1: also parts waiting for the owner's yes (not in the build)
  if (process.env.CL !== '0') dirs.push(pathMod.join(ROOT, 'chart-lift/parts'));
  let code = 'const PL_PARTS = [];\nconst PL_ASSETS = {};\nconst CL_PARTS = PL_PARTS;\nconst CL_ASSETS = PL_ASSETS;\n';
  for (const dir of dirs) {
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort() : [];
    // ONLY=<part> keeps just that page-lift part (and no chart-lift parts unless CL_ONLY is set); CL_ONLY=<part> keeps
    // just that chart-lift part (all page-lift parts stay).
    const isCl = dir.endsWith('chart-lift/parts');
    const want = isCl ? (process.env.CL_ONLY || (process.env.ONLY ? '\u0000' : '')) : process.env.ONLY;
    const pick = want ? files.filter((f) => f.replace(/\.js$/, '') === want) : files;
    const skip = (process.env.SKIP || '').split(',').filter(Boolean); // SKIP=a,b: leave those parts out (any folder)
    code += pick.filter((f) => !skip.includes(f.replace(/\.js$/, ''))).map((f) => fs.readFileSync(pathMod.join(dir, f), 'utf8')).join('\n') + '\n';
    // PL_EXTRA=/abs/a.js,/abs/b.js -> extra page-lift part files, loaded after the page-lift parts (before chart-lift).
    if (!isCl && dir.endsWith('page-lift/parts')) code += (process.env.PL_EXTRA || '').split(',').filter(Boolean).map((f) => fs.readFileSync(f, 'utf8')).join('\n') + '\n';
  }
  return new Function(code + 'return { PL_PARTS, PL_ASSETS };')();
}
const { PL_PARTS, PL_ASSETS } = loadParts();
function plHtml(html, path) { for (const fn of PL_PARTS) { try { const o = fn(path, html); if (typeof o === 'string') html = o; } catch (e) { console.log('PART ERROR', fn.name, e.message); } } return html; }
(async () => {
  const [path, w, out, mode = 'full'] = process.argv.slice(2);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: +w, height: +(process.env.H || 900) }, deviceScaleFactor: +(process.env.DSF || 1) });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (/umami|cloudflareinsights|elevenlabs|challenges|googletagmanager/.test(u.hostname)) return route.abort();
    if (u.hostname !== 'assuredestates.co.uk') return route.continue();
    if (PL_ASSETS[u.pathname] && !process.env.BEFORE) { const [type, body] = PL_ASSETS[u.pathname]; return route.fulfill({ status: 200, headers: { 'content-type': type }, body }); }
    if (route.request().resourceType() === 'document' && u.pathname === path) {
      const r = await route.fetch(); const t = await r.text();
      let html = ffHtml(t, path, 'TEST');
      if (!process.env.BEFORE) html = plHtml(html, path);
      return route.fulfill({ status: r.status(), headers: { 'content-type': 'text/html; charset=utf-8' }, body: html });
    }
    if (u.pathname.startsWith('/_po2/') && u.searchParams.has('ff')) {
      const q = new URL(u.toString()); q.searchParams.delete('ff');
      const r = await route.fetch({ url: q.toString() }); const t = await r.text();
      return route.fulfill({ status: 200, headers: { 'content-type': 'application/javascript' }, body: ffText(t, u.pathname) });
    }
    if (/\/sold-media\/auction-examples\/ex[23]-ff\.jpg$/.test(u.pathname)) {
      const n = u.pathname.match(/ex[23]/)[0];
      return route.fulfill({ status: 200, headers: { 'content-type': 'image/jpeg' }, body: fs.readFileSync(pathMod.join(ROOT, 'facts-fix/img/' + n + '-ff.jpg')) });
    }
    return route.continue();
  });
  await p.goto('https://assuredestates.co.uk' + path, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => console.log('goto', e.message));
  await p.waitForTimeout(1200);
  await p.addStyleTag({ content: 'elevenlabs-convai,[id*=convai],.ae-chat,#ae-chat,.ae-chat-orb,.ae-orb{display:none!important}' }).catch(() => {});
  // reveal scroll-in animations so a full-page shot shows everything
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); }).catch(() => {});
  await p.waitForTimeout(500);
  if (process.env.EVAL) await p.evaluate(process.env.EVAL).catch((e) => console.log('eval error', e.message));
  const ow = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  if (mode === 'full') await p.screenshot({ path: out, fullPage: true });
  else if (mode === 'top') await p.screenshot({ path: out });
  else if (mode.startsWith('text=')) {
    const text = mode.slice(5);
    const y = await p.evaluate((text) => { const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { if (n.nodeValue.includes(text) && n.parentElement && n.parentElement.offsetParent !== null) return n.parentElement.getBoundingClientRect().top + scrollY; } return null; }, text);
    if (y === null) console.log('text not found:', text);
    else { await p.evaluate((y) => scrollTo(0, Math.max(0, y - 100)), y); await p.waitForTimeout(500); await p.screenshot({ path: out }); }
  }
  console.log(path, w, 'scrollWidth/clientWidth', ow.join('/'), ow[0] > ow[1] ? 'OVERFLOW' : 'ok', 'saved', out);
  if (errors.length) console.log('PAGE ERRORS', errors.slice(0, 5).join(' | '));
  await b.close();
})();
