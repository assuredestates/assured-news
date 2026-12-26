"""One picture showing the pack in use. Usage: python3 preview.py <pack folder>"""
import sys, os
D = os.path.abspath(sys.argv[1]); S = os.path.dirname(os.path.abspath(__file__))
def prof(kind, name, cover, w, h, pic, x, y, r, note=''):
    return (f'<section><h2>{name}</h2><div class="w" style="width:{w}px;height:{h + (y + pic - h if y + pic > h else 0) + 14}px"><div class="cv" style="width:{w}px;height:{h}px;background-image:url(file://{D}/{cover})"></div>'
            f'<img src="file://{D}/profile-pictures/assured-estates-profile-charcoal-orange-1080.png" style="left:{x}px;top:{y}px;width:{pic}px;height:{pic}px;border-radius:{r}"></div></section>')
h = '<div class="g">' + prof('fb', 'Facebook', 'covers/facebook-cover-1640x624.jpg', 760, 289, 150, 30, 232, '50%') + prof('x', 'X', 'covers/x-header-1500x600.jpg', 760, 253, 150, 30, 196, '50%') + \
    prof('li', 'LinkedIn company page', 'covers/linkedin-company-4512x764.jpg', 760, 129, 116, 34, 70, '4px') + prof('lp', 'LinkedIn, your personal page', 'covers/linkedin-personal-1584x396.jpg', 760, 190, 0, 0, 0, '50%') + \
    f'<section><h2>YouTube</h2><div class="w" style="height:146px"><div class="cv" style="width:760px;height:126px;background-image:url(file://{D}/covers/youtube-banner-2560x1440.jpg);background-position:50% 50%"></div></div></section>' + \
    f'<section><h2>Google</h2><div style="display:flex;gap:20px"><div class="cv" style="width:430px;height:242px;background-image:url(file://{D}/google/google-cover-2048x1152.jpg)"></div><img class="q" src="file://{D}/google/google-profile-picture-720.png"></div></section>' + '</div>' + \
    '<h2 style="margin-top:44px">Profile picture for Instagram, TikTok, WhatsApp and everywhere else</h2><div class="r">' + ''.join(f'<figure><img src="file://{D}/profile-pictures/assured-estates-profile-{k}-1080.png"><figcaption>{t}</figcaption></figure>' for k, t in (('charcoal-orange', 'Main one'), ('charcoal', 'Plain charcoal'), ('orange', 'Orange'))) + \
    f'<img class="s" src="file://{D}/logo/on-background/assured-estates-stacked-on-white.png"><img class="s" src="file://{D}/logo/on-background/assured-estates-stacked-on-orange.png"></div>'
open(os.path.join(os.path.dirname(D), 'work', 'preview.html'), 'w').write(f'''<!doctype html><meta charset="utf-8"><style>@font-face{{font-family:"DM Sans";src:url(file://{S}/dm-sans-v17-latin.woff2);font-weight:100 1000}}
*{{box-sizing:border-box;margin:0}}body{{width:1680px;background:#F4F1ED;padding:52px 60px 60px;font-family:"DM Sans";color:#23262B}}h2{{font:700 24px "DM Sans";margin-bottom:16px}}
.g{{display:grid;grid-template-columns:760px 760px;gap:44px 40px}}.w{{position:relative}}.w img{{position:absolute;border:5px solid #F4F1ED}}.w img[style*="width:0px"]{{display:none}}.cv{{background-size:cover;background-position:50% 50%}}
.q{{width:242px;height:242px}}.r{{display:flex;gap:28px;align-items:flex-start}}figure img{{width:216px;height:216px;border-radius:50%;display:block}}figcaption{{font:500 20px "DM Sans";text-align:center;margin-top:12px}}.s{{width:400px;height:210px}}</style>{h}''')
