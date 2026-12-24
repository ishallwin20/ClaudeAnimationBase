#!/usr/bin/env python3
"""horseprayer_leaf.py: the writing on the palm leaf: Paduka Sahasram 929 and 930 in Grantha, the script Tamil country wrote Sanskrit in (Devanagari shifted by
0x10A00, shaped by HarfBuzz), as white ink on black. python3 tools/horseprayer_leaf.py (needs uharfbuzz, fonttools, pillow)."""
import os, sys, random; sys.path.insert(0, os.path.dirname(__file__))
import uharfbuzz as hb
from PIL import Image, ImageDraw, ImageFilter
from aksharas import shape, loops
T = ["स्थिरागसां सदाराध्या विहताकततामता", "सत्पादुके सरासा मा रङ्गराजपदं नय", "स्थिता समयराजत्पागतरा मादके गवि", "दुरंहसां सन्नतादा साध्यातापकरासरा"]
g = lambda s: ''.join(chr(ord(c) + 0x10A00) if 0x900 <= ord(c) < 0x964 else c for c in s)
f = hb.Font(hb.Face(hb.Blob.from_file_path('assets/horseprayer/Grantha.ttf'))); up = f.face.upem; W, H = 6144, 808; im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); r = random.Random(4)
for k, s in enumerate(T):
    y0 = 172 + k * 187; words = g(s).split(); sh = [shape(f, w) for w in words]; X0, X1 = 420, W - 330; tot = sum(w for _, w in sh); gap = .55 * up; sc = min(150 / up, (X1 - X0 - 330) / (tot + gap * len(words))); x = X0
    for (gl, w) in sh:
        if x < 1720 < x + w * sc + 40 or 1720 <= x < 1960: x = max(x, 1975)               # words go round the string hole
        for ox, oy, v in gl:
            jx, jy, js = r.uniform(-3, 3), r.uniform(-5, 5), r.uniform(.96, 1.04)
            L = loops([(0, 0, v)]); big = max((abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(l, l[1:] + l[:1]))) for l in L), default=0)
            for l in sorted(L, key=lambda l: -abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(l, l[1:] + l[:1])))):
                A = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(l, l[1:] + l[:1])); d.polygon([(x + jx + (px * js + ox) * sc, y0 + jy - (py * js + oy) * sc) for px, py in l], fill=255 if A < 0 else 0)
        x += w * sc + gap * sc
    d.line([(x + 6, y0 - 92), (x + 6, y0 + 8)], fill=255, width=7)
    if k % 2: d.line([(x + 30, y0 - 92), (x + 30, y0 + 8)], fill=255, width=7)
d.ellipse([1812, 372, 1876, 436], fill=255); im = im.filter(ImageFilter.GaussianBlur(1.1)); im.save('assets/horseprayer/leaf.png'); im.resize((W // 4, H // 4)).save(sys.argv[1] if len(sys.argv) > 1 else 'out/leaf_small.png'); print('leaf.png', im.size)
