// Usage: node harness/imgbytes.mjs <path> : photo bytes on an iPhone 14, live vs with the block (route), after scrolling.
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium, devices } = require('playwright');
import { loadBlock } from './load.mjs';
const { po2Page } = await loadBlock();
const path = process.argv[2] || '/';
const b = await chromium.launch();
for (const on of [false, true]) {
  const ctx = await b.newContext({ ...devices['iPhone 14'] });
  if (on) await ctx.route('https://assuredestates.co.uk' + path, async route => { const r = await route.fetch(); route.fulfill({ response: r, body: po2Page(await r.text(), path) }); });
  const p = await ctx.newPage(); let tot = 0, first = 0;
  p.on('requestfinished', async r => { if (r.resourceType() === 'image') { try { const s = await r.sizes(); tot += s.responseBodySize; } catch {} } });
  await p.goto('https://assuredestates.co.uk' + path, { waitUntil: 'networkidle' }).catch(() => {});
  await p.waitForTimeout(500); first = tot;
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(100); }
  await p.waitForTimeout(1500);
  console.log(path, on ? 'with block' : 'live now  ', 'photos on load', Math.round(first / 1024), 'KB, after scrolling', Math.round(tot / 1024), 'KB');
  await ctx.close();
}
await b.close();
