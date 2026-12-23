// node shots.js </path>: whole page before (left) and after (right) at 390 and 1440 -> pics/<name>-390.jpg, -1440.jpg.
// Before = the live page with the new Page lift build, in its final state. Prints how many picture points differ.
const L = require('./lib'); const fs = require('fs'); const { chromium } = require('playwright'); const { execFileSync } = require('child_process');
(async () => {
  const p = process.argv[2], n = L.slug(p), b = await chromium.launch(), tmp = L.RB + 'out/'; fs.mkdirSync(tmp, { recursive: true }); fs.mkdirSync(L.RB + 'pics', { recursive: true });
  for (const w of [390, 1440]) {
    const f = []; for (const [t, k] of [['before', L.OLD], ['after', L.newWorker()]]) {
      const c = await L.ctxFor(b, w, undefined, { reducedMotion: 'reduce' }); await L.route(c, k); const pg = await L.open(c, p); await pg.waitForTimeout(1200);
      await pg.addStyleTag({ content: '.ae-chat-ph,elevenlabs-convai{visibility:hidden!important}' }); // the chat ball turns all the time
      const x = tmp + n + '-' + w + '-' + t + '.png'; await pg.screenshot({ path: x, fullPage: true, animations: 'disabled' }); f.push(x); await c.close();
    }
    console.log(execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFont
a,b=[Image.open(x).convert('RGB') for x in sys.argv[1:3]]
W,H=max(a.width,b.width),max(a.height,b.height)
A,B=[Image.new('RGB',(W,H),'white') for _ in 'ab']; A.paste(a); B.paste(b)
d=ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>24 else 0); n=sum(d.histogram()[255:])
o=Image.new('RGB',(W*2+40,H+60),'#ccd2d8'); o.paste(A,(0,60)); o.paste(B,(W+40,60)); q=ImageDraw.Draw(o)
try: ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
except Exception: ft=None
q.text((16,14),'Before',fill='#1E2328',font=ft); q.text((W+56,14),'After',fill='#1E2328',font=ft)
import os
for Q in (84,78,72,66,60,54):
  o.save(sys.argv[3],quality=Q,optimize=True)
  if os.path.getsize(sys.argv[3])<1450000: break
print('quality',Q,os.path.getsize(sys.argv[3])//1024,'KB')
print(sys.argv[3],a.size,b.size,'points that differ:',n,'(%.3f%%)'%(100*n/(W*H)),'area',d.getbbox())`, f[0], f[1], L.RB + 'pics/' + n + '-' + w + '.jpg']).toString().trim());
  }
  await b.close();
})();
