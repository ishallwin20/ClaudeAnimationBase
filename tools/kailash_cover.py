# kailash_cover.py <plate.jpg> <cover.png>: the ten heads under the mountain, the title inside the 3:4 grid crop (y 240-1680)
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); im = Image.open(sys.argv[1]).convert('RGB').resize((1080, 1920), Image.LANCZOS); a = np.asarray(im, np.float32); y = np.arange(1920)[:, None, None]
a = a * (1 - .72 * np.clip((690 - y) / 260, 0, 1)); im = Image.fromarray(a.astype(np.uint8)); F = lambda s: ImageFont.truetype(os.path.join(R, 'assets/fonts/Marcellus-Regular.ttf'), s)
rows = [('RAVANA', 168, 335, (255, 214, 140)), ('LIFTED KAILASH', 104, 478, (255, 244, 228)), ('Shiva used one toe.', 62, 582, (170, 200, 255))]
glow = Image.new('RGB', im.size); g = ImageDraw.Draw(glow); [g.text((540, y0), t, tuple(int(c * k) for c, k in zip((255, 90, 40) if i < 2 else (60, 100, 255), (1, 1, 1))), font=F(s), anchor='mm') for i, (t, s, y0, c) in enumerate(rows)]
b = np.asarray(im, np.float32); b = 255 - (255 - b) * (1 - np.asarray(glow.filter(ImageFilter.GaussianBlur(26)), np.float32) / 255 * .75); im = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
for t, s, y0, c in rows: d.text((540, y0 + 4), t, (20, 4, 2), font=F(s), anchor='mm', stroke_width=3, stroke_fill=(20, 4, 2)); d.text((540, y0), t, c, font=F(s), anchor='mm', stroke_width=1, stroke_fill=c); x = d.textbbox((540, y0), t, font=F(s), anchor='mm'); assert x[0] > 60 and x[2] < 1020 and x[1] > 240, (t, x)
im.save(sys.argv[2]); print(sys.argv[2])
