# The two joins of "The Ramayan without a single person" that need more than a plain dissolve. Needs numpy (Blender's Python), run from the repo root.
#   ring -> burning ring: lays the burning loop (plates 6b) over the glowing gold ring (6a), same camera, same pixels: first through the ring's hole, then outside it
# usage: tools/robj_ring.py <dir of 6a> <dir of 6b> <out dir> ; frames named p%05d.jpg, 24 a second of shot 6
import sys, os, subprocess, numpy as np
A, B, O = sys.argv[1:4]; W, H = 1080, 1920; IN0, IN1, OUT0, OUT1 = 3.42, 3.95, 3.60, 4.30
ss = lambda x: (lambda y: y * y * (3 - 2 * y))(np.clip(x, 0, 1))
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout, np.uint8).reshape(H, W, 3).astype(np.float32)
y, x = np.mgrid[0:H, 0:W].astype(np.float32); rho = np.hypot(x - W / 2, y - H / 2)
os.makedirs(O, exist_ok=True); n = 0
for f in range(int(IN0 * 24), int(OUT1 * 24) + 2):
    t = f / 24; d = 3.2 - .25 * ss((t - 3.75) / .9) if t > 3.75 else 3.2; k = H / (.72 * d)          # pixels a unit at the ring
    m = ss((rho - .42 * k) / (.12 * k)); w = (ss((t - IN0) / (IN1 - IN0)) * (1 - m) + ss((t - OUT0) / (OUT1 - OUT0)) * m)[..., None]
    nm = 'p%05d.jpg' % f; a = (rd(os.path.join(A, nm)) / 255) ** 2.2 if w.min() < 1 else 0.; b = (rd(os.path.join(B, nm)) / 255) ** 2.2 if w.max() > 0 else 0.
    o = np.clip((a * (1 - w) + b * w) ** (1 / 2.2) * 255 + .5, 0, 255).astype(np.uint8)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-i', '-', '-q:v', '1', '-pix_fmt', 'yuvj420p', os.path.join(O, nm)], input=o.tobytes()); n += 1
print('merged', n, 'frames', int(IN0 * 24), '-', int(OUT1 * 24) + 1)
