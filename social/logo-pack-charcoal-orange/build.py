"""Assured Estates logo pack, charcoal and orange (24 December 2026), in the style of the sign boards.
Usage: python3 build.py <out folder>, then: node render.js <out folder>/../work/jobs.json"""
import json, os, re, sys
SRC = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.abspath(sys.argv[1]); WK = os.path.join(os.path.dirname(OUT), 'work')
INK, OR, CREAM, WHITE, BLACK = '#23262B', '#F47B20', '#FBF7F2', '#FFFFFF', '#000000'
HEAD2, HEAD, LINE = 'Your property,<br>sold properly.', 'Your property, sold properly.', 'Estate agency and property auctions across Staffordshire and the Midlands'
WEB, TEL = 'assuredestates.co.uk', '0121 815 0208'

def src(n):
    s = open(f'{SRC}/{n}', encoding='utf-8', errors='replace').read()
    return re.findall(r'<path d="([^"]+)"', s), [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
MARK = {'stacked': src('stacked-src.svg'), 'one-line': src('oneline-src.svg')}
def svg(kind, fill, style=''):
    p, (x, y, w, h) = MARK[kind]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.0f} {y:.0f} {w:.0f} {h:.0f}" role="img" aria-label="Assured Estates"'
            + (f' style="{style}"' if style else '') + f'><title>Assured Estates</title><g fill="{fill}">' + ''.join(f'<path d="{d}"/>' for d in p) + '</g></svg>')
for d in ('logo/see-through', 'logo/on-background', 'profile-pictures', 'covers', 'google'): os.makedirs(f'{OUT}/{d}', exist_ok=True)
os.makedirs(WK, exist_ok=True)
CSS = f'''@font-face{{font-family:Fraunces;src:url(file://{SRC}/fraunces-v40-latin.woff2);font-weight:100 900}}@font-face{{font-family:"DM Sans";src:url(file://{SRC}/dm-sans-v17-latin.woff2);font-weight:100 1000}}
*{{box-sizing:border-box;margin:0}}html,body{{background:transparent}}svg{{display:block}}
.c{{position:relative;overflow:hidden;background:{INK};color:#fff;font-family:"DM Sans"}}.c>*{{position:absolute}}
.ph{{background-size:cover;background-repeat:no-repeat}}.bar{{left:0;right:0;bottom:0;background:{OR}}}
h1{{font-family:Fraunces;font-weight:500;letter-spacing:-.014em;font-variation-settings:"opsz" 90;line-height:1.05}}
p{{font-weight:500;line-height:1.36;color:#F3EEE8;text-wrap:balance}}.t{{font-weight:700;color:{INK};white-space:nowrap;display:flex;align-items:center}}'''
jobs = []
def job(name, w, h, body, scale=1, clear=False):
    f = f'{WK}/{len(jobs):03d}.html'
    open(f, 'w').write(f'<!doctype html><meta charset="utf-8"><style>{CSS}</style>{body}')
    jobs.append(dict(html=f, out=f'{OUT}/{name}', w=w, h=h, scale=scale, clear=clear))

# 1. the logo on its own
for kind, px in (('stacked', 2400), ('one-line', 3200)):
    _, (_, _, w, h) = MARK[kind]
    for c, col in {'charcoal': INK, 'white': WHITE, 'orange': OR, 'black': BLACK}.items():
        n = f'logo/see-through/assured-estates-{kind}-{c}'
        open(f'{OUT}/{n}.svg', 'w').write(svg(kind, col))
        job(n + '.png', px, round(px * h / w), svg(kind, col, 'width:100%;height:100%'), clear=True)
# 2. the logo ready-made on a background
for kind, (W, H, lw) in {'stacked': (2400, 1260, 1300), 'one-line': (3200, 900, 2300)}.items():
    for b, (bg, fg) in {'charcoal': (INK, WHITE), 'white': (WHITE, INK), 'cream': (CREAM, INK), 'orange': (OR, INK)}.items():
        job(f'logo/on-background/assured-estates-{kind}-on-{b}.png', W, H, f'<div style="width:{W}px;height:{H}px;background:{bg};display:grid;place-items:center">{svg(kind, fg, f"width:{lw}px")}</div>')
# 3. profile pictures, safe inside a round crop
def prof(bg, fg, band, lw=850):
    lift = 60 if band else 0
    return (f'<div style="position:relative;width:1080px;height:1080px;background:{bg};overflow:hidden"><div style="position:absolute;left:{(1080 - lw) / 2}px;top:{540 - lift}px;width:{lw}px;transform:translateY(-50%)">{svg("stacked", fg, "width:100%")}</div>'
            + (f'<div style="position:absolute;left:0;right:0;bottom:0;height:236px;background:{band}"></div>' if band else '') + '</div>')
P = {'charcoal-orange': prof(INK, WHITE, OR), 'charcoal': prof(INK, WHITE, None), 'orange': prof(OR, INK, None)}
for n, b in P.items(): job(f'profile-pictures/assured-estates-profile-{n}-1080.png', 1080, 1080, b)
job('google/google-profile-picture-720.png', 1080, 1080, P['charcoal-orange'], scale=720 / 1080)
# 4. covers: the profile picture beside them already carries the name, so the cover carries the promise
def cover(W, H, bar, tx, ty, hs, ps, pw, photo, bx, bs, both=True, head_w=None, line=LINE, logo=0, gap=.34, one=False, side=0):
    k = [f'<div class="ph" style="right:0;top:0;width:{pw}px;height:{H - bar}px;background-image:url(file://{SRC}/{photo[0]}.jpg);background-position:{photo[1]}"></div>',
         f'<div class="bar" style="height:{bar}px"></div>' if bar else f'<div style="right:{pw}px;top:0;bottom:0;width:{side}px;background:{OR}"></div>']
    lg = f'<div style="width:{logo}px;margin-bottom:{hs * .62:.0f}px">{svg("stacked", WHITE, "width:100%")}</div>' if logo else ''
    k.append(f'<div style="left:{tx}px;top:{ty}px;width:{head_w or W}px;transform:translateY(-50%)">{lg}<h1 style="font-size:{hs}px;white-space:nowrap">{HEAD if one else HEAD2}</h1><p style="font-size:{ps}px;margin-top:{hs * gap:.0f}px">{line}</p></div>')
    if bs: k.append(f'<div class="t" style="right:{bx}px;bottom:0;height:{bar}px;font-size:{bs}px;gap:{bs * 2}px"><span>{WEB}</span>' + (f'<span>{TEL}</span>' if both else '') + '</div>')
    return f'<div class="c" style="width:{W}px;height:{H}px">{"".join(k)}</div>'
C = {
 # phones show only the middle 1109 px of a Facebook cover, with the profile picture over its bottom left
 'covers/facebook-cover-1640x624.jpg': (1640, 624, cover(1640, 624, 92, 300, 262, 82, 31, 640, ('modern', '60% 42%'), 292, 31, head_w=660)),
 # LinkedIn lays the company logo over the bottom left
 'covers/linkedin-company-1128x191.jpg': (1128, 191, cover(1128, 191, 14, 292, 90, 38, 16.5, 290, ('modern', '60% 40%'), 0, 0, head_w=520, gap=.3, one=True)),
 'covers/linkedin-personal-1584x396.jpg': (1584, 396, cover(1584, 396, 60, 470, 168, 60, 24, 460, ('modern', '60% 42%'), 60, 24, head_w=520)),
 # X shows headers at 5:2 on computers and trims them to 3:1 elsewhere, so nothing but colour sits in the top and bottom 50 px
 'covers/x-header-1500x600.jpg': (1500, 600, cover(1500, 600, 72, 90, 240, 84, 30, 620, ('modern', '60% 42%'), 0, 0, head_w=700)),
 # YouTube shows only the middle 1546 x 423 on phones and computers, the whole picture on a television
 'covers/youtube-banner-2560x1440.jpg': (2560, 1440, cover(2560, 1440, 0, 548, 720, 112, 33, 1130, ('modern', '60% 74%'), 0, 0, head_w=820, side=18)),
 'google/google-cover-2048x1152.jpg': (2048, 1152, cover(2048, 1152, 150, 116, 500, 128, 46, 850, ('modern', '62% 40%'), 116, 48, head_w=1000, logo=520)),
}
for n, (w, h, b) in C.items():
    job(n, w, h, b)
job('covers/linkedin-company-4512x764.jpg', 1128, 191, C['covers/linkedin-company-1128x191.jpg'][2], scale=4)
json.dump(jobs, open(f'{WK}/jobs.json', 'w')); print(len(jobs))
