# kailash_tex.py: the pictures of light used by rk/cosmos.py, made of noise and points (no photographs, no AI): a night sky of indigo and violet
# cloud with an ember nebula and stars, a spiral galaxy of ~400,000 suns, smoke puffs. Run with any Python that has numpy, scipy and PIL:
#   <python> tools/kailash_tex.py out/kailash/tex
import sys, os, numpy as np
from scipy import ndimage as nd
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)

def spec(h, w, beta, seed, lo=0):
    """1/f^beta noise, 0 mean, unit deviation."""
    r = np.random.RandomState(seed); fy = np.fft.fftfreq(h)[:, None] * h; fx = np.fft.rfftfreq(w)[None] * w; f = np.sqrt(fy ** 2 + (fx * h / w) ** 2); f[0, 0] = 1; a = f ** (-beta / 2.); a[f < lo] = 0; x = np.fft.irfft2(np.fft.rfft2(r.randn(h, w)) * a, (h, w)); return (x - x.mean()) / x.std()
def warp(img, dx, dy): h, w = img.shape; y, x = np.mgrid[0:h, 0:w].astype(np.float32); return nd.map_coordinates(img, [y + dy, x + dx], order=1, mode='wrap')
def ss(x, a, b): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def splat(h, w, x, y, c, sig):
    """Points as soft dots, summed: c (n,3)."""
    out = np.zeros((h, w, 3), np.float32); i = (y.astype(int) % h) * w + (x.astype(int) % w); ok = (x >= 0) & (x < w) & (y >= 0) & (y < h)
    for k in range(3): out[..., k] = np.bincount(i[ok], c[ok, k], h * w).reshape(h, w)
    return out if not sig else nd.gaussian_filter(out, (sig, sig, 0)) * (2 * np.pi * sig * sig) ** .75
def save(name, a, alpha=None, gamma=2.2):
    a = np.clip(a, 0, 1) ** (1 / gamma); q = (a * 255 + np.random.rand(*a.shape) - .5).clip(0, 255).astype(np.uint8)
    if alpha is not None: q = np.dstack([q, (np.clip(alpha, 0, 1) * 255).astype(np.uint8)])
    Image.fromarray(q).save(os.path.join(OUT, name + '.png')); print(name, q.shape)

# ---- the sky (portrait, painted wide so the camera can travel)
H, W = 3000, 3000; a = spec(H, W, 3.7, 1, 2); b = spec(H, W, 3.6, 2, 2); c = spec(H, W, 3.2, 3, 2); d = spec(H, W, 3.4, 4, 2)
sx = spec(H, W, 3.6, 5); w1 = warp(c, 170 * a + 120 * sx, 70 * b); streak = nd.map_coordinates(w1, np.mgrid[0:H, 0:W].astype(np.float32) * np.array([1.25, .62])[:, None, None] % (H - 1), order=1, mode='wrap')
streak = nd.gaussian_filter(streak, 2.5); v = ss(streak + .55 * a, -.5, 3.0); fil = ss(np.abs(warp(d, 140 * b, 140 * a)), .9, 0.) ** 3 * ss(a, -.2, 1.5); y, x = np.mgrid[0:H, 0:W] / H
sky = np.array([.0035, .0065, .026]) * (1 + .5 * b[..., None] * .4) + v[..., None] ** 1.5 * np.array([.120, .070, .300]) * .95 + ss(b, -.4, 3.0)[..., None] ** 1.7 * np.array([.018, .040, .22]) * .9 + fil[..., None] * np.array([.10, .06, .22]) * .5
ex, ey = .80, .52; em = ss(nd.gaussian_filter(warp(spec(H, W, 3.1, 9, 2), 160 * a, 200 * b), 2.) + 2.0 - 6.5 * np.hypot((x - ex) * 1.25, (y - ey) * .85) * 1.9, .4, 2.6); sky += (em ** 2.2 * (.35 + .65 * ss(spec(H, W, 3.0, 11, 3), -1.2, 1.4)))[..., None] * np.array([.50, .16, .085]) * .62
r = np.random.RandomState(7); n = 16000; mag = r.rand(n) ** 7; col = np.stack([.75 + .25 * r.rand(n), .85 + .1 * r.rand(n), np.ones(n)], -1); px, py = r.rand(2, n) * H
st = splat(H, W, px, py, col * (mag * 1.6 + .05)[:, None], .8); big = mag > .55; st += splat(H, W, px[big], py[big], col[big] * mag[big, None] * .9, 3.2)
for i in np.where(mag > .90)[0]:   # a few with cross flares
    X, Y = int(px[i]), int(py[i])
    for k in range(-34, 35):
        g = np.exp(-abs(k) / 9.) * mag[i] * .9
        if 0 <= X + k < W: st[Y, X + k] += g * col[i]
        if 0 <= Y + k < H: st[Y + k, X] += g * col[i]
save('sky', sky + st)

# ---- the galaxy behind Shiva: a rose core, blue arms, dust, suns
N = 2048; cx = cy = N / 2; r = np.random.RandomState(21); n = 420000; rad = (r.gamma(2.1, .135, n)); arm = r.randint(0, 3, n); pitch = 2.35; th = arm * 2 * np.pi / 3 + np.log(rad / .05 + 1) * pitch + r.randn(n) * (.20 + .26 * np.exp(-rad * 4)); jitter = r.randn(2, n) * .012
X = cx + (rad * np.cos(th) + jitter[0]) * N * .47; Y = cy + (rad * np.sin(th) + jitter[1]) * N * .47
nz = spec(N, N, 2.6, 22, 4); clump = ss(nz, -.6, 1.6); k = clump[Y.astype(int).clip(0, N - 1), X.astype(int).clip(0, N - 1)] ** 1.5 + .06; mix = ss(rad, .10, .42)[:, None]; hot = np.array([1., .50, .62]); cold = np.array([.30, .55, 1.]); q = (hot * (1 - mix) + cold * mix) * (.5 + .9 * r.rand(n, 1) ** 4) * k[:, None] * ((r.rand(n, 1) < .05) * 9 + 1)
g = splat(N, N, X, Y, q * .13, .9) + splat(N, N, X, Y, q * .0016, 7.) + splat(N, N, X, Y, q * .00016, 26.)
yy, xx = np.mgrid[0:N, 0:N]; R = np.hypot(xx - cx, yy - cy) / (N * .47); A = np.arctan2(yy - cy, xx - cx); w2 = warp(spec(N, N, 2.8, 23, 5), 60 * nz, 60 * spec(N, N, 3., 24, 3)); spiral = .5 + .5 * np.cos(3 * (A - np.log(R / .05 + 1) * pitch)); gas = ss(w2 + 1.5 * spiral - 2.1 * R, -.2, 2.3)
g += (gas ** 1.7 * np.exp(-(R / .36) ** 2))[..., None] * np.array([1., .28, .52]) * .95 + (gas ** 1.6 * np.exp(-((R - .42) / .22) ** 2))[..., None] * np.array([.13, .24, .80]) * .36 + (np.exp(-(R / .14) ** 2) * (.5 + .5 * ss(w2, -1, 1.5)))[..., None] * np.array([1., .66, .60]) * .55
dust = ss(np.abs(warp(nz, 40 * w2, 40 * w2)), .35, 0.) * np.exp(-((R - .22) / .20) ** 2); g *= (1 - .65 * dust)[..., None]; g *= ss(R, 1.0, .72)[..., None]; save('galaxy', g)
# a stream of dust for the river of stars
n = 60000; u = r.rand(n); X = u * N; Y = N * .125 + r.randn(n) * N * .035 * (.4 + u); q = np.stack([.6 + .4 * r.rand(n), .75 + .2 * r.rand(n), np.ones(n)], -1) * (r.rand(n, 1) ** 6 * 2 + .05); save('stream', splat(N // 4, N, X, Y, q * .5, .8) + splat(N // 4, N, X, Y, q * .006, 6.))
# ---- smoke puffs
for i in range(6):
    N = 512; a = spec(N, N, 3.2, 40 + i); b = spec(N, N, 2.5, 60 + i); q = warp(b, 26 * a, 26 * spec(N, N, 3.2, 80 + i)); y, x = np.mgrid[-1:1:N * 1j, -1:1:N * 1j]; rr = np.hypot(x, y) + .16 * a; al = ss(rr, .92, .15) * ss(q + .9 * (1 - rr), -.9, 1.9); lum = .55 + .45 * ss(q * .8 - .35 * y, -1.3, 1.5); al *= ss(np.hypot(x, y), .98, .80); save('puff%d' % i, np.dstack([lum] * 3), al, 1.)
