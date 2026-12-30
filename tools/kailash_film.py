# kailash_film.py <plates dir> <out.mp4> <mix.wav> [--step=1] [--w=1080] [--from= --to= --an=1 for a part without sound]: lays the plates down in order (shot 4's lightning melts into shot 5), film grain, a small watermark, sound.
import sys, os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
P, OUT, WAV = sys.argv[1:4]; o = dict(a[2:].split('=') for a in sys.argv[4:]); st = int(o.get('step', 1)); W = int(o.get('w', 1080)); H = W * 16 // 9; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); rs = np.random.RandomState(1)
def im(k, f):
    q = os.path.join(P, '%s%05d.jpg' % (k, f)); a = Image.open(q).convert('RGB'); return np.asarray(a if a.size == (W, H) else a.resize((W, H), Image.LANCZOS), np.float32)
def frame(f):
    if 460 <= f < 468: u = (f - 459.5) / 8; a, b = im('x', f), im('q', f); return 255 - (255 - a * np.cos(u * np.pi / 2)) * (255 - b * np.sin(u * np.pi / 2)) / 255      # light over light: a screen dissolve
    return im('p', f)
lay = Image.new('L', (W, H), 0); d = ImageDraw.Draw(lay); font = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts', o['font']) if 'font' in o else '/System/Library/Fonts/Avenir Next.ttc', int(W * .026)); d.text((W * .5, H * .772), '@therishikatha', 255, font=font, anchor='mm'); wm = np.asarray(lay, np.float32)[..., None] / 255 * .34
G = [rs.randn(H, W, 1).astype(np.float32) * .6 + rs.randn(H, W, 3).astype(np.float32) * .25 for _ in range(7)]
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(24 / st), '-i', '-', '-i', WAV, '-t', '40.5', '-c:v', 'libx264', '-preset', 'slow', '-crf', o.get('crf', '16'), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', *(['-an'] if 'an' in o else ['-c:a', 'aac', '-b:a', '256k']), '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
for f in range(int(o.get('from', 0)), int(o.get('to', 972)), st):
    a = frame(f); lum = a.mean(-1, keepdims=True) / 255; a = a + G[f % 7] * (2.2 + 5. * lum * (1 - lum)); fade = np.clip((971 - f) / 6, 0, 1) * (1 if f > 0 else 1); a = a * (1 - wm * fade) + 235 * wm * fade; ff.stdin.write(np.clip(a + .5, 0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); print('film', ff.wait(), OUT)
