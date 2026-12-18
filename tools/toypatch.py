# tools/toypatch.py: paste a re-rendered box onto every frame of a clay-toy loop.
#   python3 tools/toypatch.py <loop dir> <box render dir> x0,y0,x1,y1 [inset=12]
# The box dir comes from blender/toy_wall.py --anim --border=x0,y0,x1,y1 --work=<box dir>; the paste is inset a few
# pixels so the denoiser's edge at the border never shows. Cycles' noise is fixed per pixel, so the seam is invisible.
import os, sys
from PIL import Image
loop, boxes, box = sys.argv[1], sys.argv[2], [int(v) for v in sys.argv[3].split(',')]
k = int(sys.argv[4]) if len(sys.argv) > 4 else 12
b = (box[0] + k, box[1] + k, box[2] - k, box[3] - k)
n = 0
for f in sorted(os.listdir(boxes)):
    if not f.endswith('.png'): continue
    dst = os.path.join(loop, f); im = Image.open(dst).convert('RGB')
    im.paste(Image.open(os.path.join(boxes, f)).convert('RGB').crop(b), b[:2]); im.save(dst); n += 1
print('patched', n, 'frames of', loop, 'box', b)
