// Loads dist/polish-block.js as a module with a stand-in inner Worker, so tests can call po2Page and po2Fetch.
import fs from 'fs'; import os from 'os'; import path from 'path';
export async function loadBlock() {
  const src = fs.readFileSync(new URL('../dist/polish-block.js', import.meta.url), 'utf8');
  const n = src.split('export default').length - 1; if (n !== 1) throw new Error('export default count ' + n);
  const mod = 'const PO2_INNER = globalThis.__PL_INNER;\n' + src + '\nexport { po2Page, po2Fetch, po2Home, po2Light, po2Scan, po2RefBuild };\n';
  const f = path.join(os.tmpdir(), 'po2-block-' + process.pid + '.mjs'); fs.writeFileSync(f, mod);
  return import(f);
}
