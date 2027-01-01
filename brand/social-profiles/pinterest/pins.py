"""Three Pinterest pins (1080x1350) in the social-set look, no page counter."""
import json, os, sys
sys.path.insert(0, '/mnt/project-files/social-media-christmas-new-year/source')
from common import *
OUT = '/home/user/social/out/pins'
os.makedirs(OUT, exist_ok=True)
JOBS = []
SHADE = 'background:linear-gradient(180deg,rgba(18,22,26,.62) 0%,rgba(18,22,26,0) 20%,rgba(18,22,26,0) 36%,rgba(18,22,26,.80) 62%,rgba(18,22,26,.95) 100%)'
TOWN_CSS = """
.tp{position:absolute;left:0;right:0;top:0;height:640px;overflow:hidden}
.tp .ph{height:640px}
.tp:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,22,26,.55) 0%,rgba(18,22,26,0) 26%,rgba(18,22,26,0) 55%,rgba(30,35,40,.92) 100%)}
.tn{position:absolute;left:80px;right:80px;top:500px;font:400 88px/1 Gilda;z-index:2}
.tb{position:absolute;left:80px;right:80px;top:676px}
.price{font:400 150px/1 Gilda;letter-spacing:-.015em;margin-top:6px}
.pl{display:flex;align-items:center;gap:22px;margin-top:22px}
.rows{margin-top:40px;border-top:1px solid rgba(255,255,255,.16)}
.rw{display:flex;justify-content:space-between;align-items:baseline;gap:30px;padding:20px 0;border-bottom:1px solid rgba(255,255,255,.16);font:400 29px/1.3 Inter;color:#E6EAEE}
.rw span:first-child{font:600 20px Inter;letter-spacing:.16em;text-transform:uppercase;color:var(--ls);flex:none;padding-top:4px}
.rw span:last-child{text-align:right}
.tsrc{position:absolute;left:80px;right:80px;bottom:58px;font:400 21px/1.4 Inter;color:#8E9AA6}
"""
def save(name, body, extra=''):
    f = f'{OUT}/{name}.html'
    open(f, 'w').write(page(body, extra_css=extra))
    JOBS.append({'html': f, 'png': f'{OUT}/{name}.png', 'w': 1080, 'h': 1350})

save('pin-01-market-reports',
     f'<div class="f dark">{photo("stoke2", "80% 40%")}<div class="shade" style="{SHADE}"></div>{logo()}'
     f'<div class="bottom"><div class="kick">House prices &middot; Staffordshire and the Midlands</div>'
     f'<h1>What homes really sold for near you</h1><div class="sub">Free sold-price reports for every town and postcode we cover, from HM Land Registry, updated every month.</div></div>'
     f'{foot("Free reports &rarr;", left="assuredestates.co.uk/market-reports")}</div>')

def town(name, slug, ph, pos, price, word, chv, typ, dear, cheap):
    save(f'pin-{slug}',
         f'<div class="f dark"><div class="tp">{photo(ph, pos)}</div>{logo()}<div class="tn">{name}</div>'
         f'<div class="tb"><div class="kick" style="margin-bottom:8px">Middle sold price</div><div class="price">{price}</div>'
         f'<div class="pl"><span class="chip">{word} {chv} on the year before</span></div>'
         f'<div class="rows"><div class="rw"><span>Most sold</span><span>{typ}</span></div>'
         f'<div class="rw"><span>Dearest</span><span>{dear}</span></div><div class="rw"><span>Lowest</span><span>{cheap}</span></div></div></div>'
         f'<div class="tsrc">Homes sold in the 12 months to October 2026. Source: HM Land Registry. Street by street: assuredestates.co.uk/house-prices/{slug}</div></div>',
         TOWN_CSS)

town('Stoke-on-Trent', 'stoke-on-trent', 'stoke', '50% 30%', '&pound;165,000', 'up', '3.1%', 'Semi-detached, &pound;172,000', 'ST3 Longton, &pound;177,000', 'ST1 Hanley, &pound;130,000')
town('Birmingham', 'birmingham', 'bham', '50% 50%', '&pound;232,000', 'up', '0.9%', 'Terraced, &pound;217,500', 'B17 Harborne, &pound;350,000', 'B1 City centre, &pound;163,750')
json.dump(JOBS, open(f'{OUT}/jobs.json', 'w'))
print(len(JOBS))
