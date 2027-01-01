"""Adds the copyright line to our own PDFs. Usage: python3 stamp.py <in.pdf> <out.pdf> <style>
style: guide (buying guide), code (bidder code), short (complaints), landlord (cover left alone).
The short line goes on every page; the full notice goes on the last page (not for "short")."""
import io, sys
import pikepdf
from pypdf import PdfReader, PdfWriter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

YEAR = "2026"  # the year these PDFs were first published
SHORT = f"© {YEAR} Assured Estates Group Limited"
FULL = SHORT + ". All rights reserved. Please don't copy or republish this without our written permission."
src, dst, style = sys.argv[1:4]
pdfmetrics.registerFont(TTFont("L", "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"))
# x and y of the short line, x and y of the full notice (points from bottom left), text size
AT = {"guide": (262, 16.4, 40, 29, 5.6), "code": (54, 16, 54, 28, 6), "short": (54, 16, None, None, 6), "landlord": (54, 19, 54, 19, 6.5)}
x, y, fx, fy, size = AT[style]
w = PdfWriter(clone_from=src)
last = len(w.pages) - 1
for i, p in enumerate(w.pages):
    if style == "landlord" and i == 0:
        continue
    b = io.BytesIO()
    c = canvas.Canvas(b, pagesize=(float(p.mediabox.width), float(p.mediabox.height)))
    c.setFont("L", size)
    c.setFillColorRGB(0.36, 0.38, 0.40)
    full = i == last and fx is not None
    if full:
        c.drawString(fx, fy, FULL)
    else:
        c.drawString(x, y, SHORT)
    c.save()
    p.merge_page(PdfReader(io.BytesIO(b.getvalue())).pages[0])
    p.compress_content_streams()
out = io.BytesIO()
w.write(out)
out.seek(0)
with pikepdf.open(out) as q:
    q.save(dst, object_stream_mode=pikepdf.ObjectStreamMode.generate, compress_streams=True, recompress_flate=True)
