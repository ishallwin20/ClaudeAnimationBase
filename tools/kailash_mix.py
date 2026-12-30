# kailash_mix.py <score.mp3 as wav 48k stereo> <out dir>: the sound of "Ravana lifts Kailash": the Lyria take cut to the edit + synthesized effects, one 40.5 s mix.
import sys, os, numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 40.5; N = int(SR * DUR); rs = np.random.RandomState(7); sc = wavfile.read(sys.argv[1])[1].astype(np.float64) / 32768; OUT = sys.argv[2]
T = np.arange(N) / SR
def env(pts): return np.interp(T, [p[0] for p in pts], [p[1] for p in pts])
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x, axis=0)
def brown(n): x = np.cumsum(rs.randn(n)); x = hp(x, 18); return x / np.abs(x).max()
L = np.zeros((N, 2)); WET = np.zeros((N, 2))
def put(x, t, g=1., pan=0., wet=.25):
    i = int(t * SR); x = np.asarray(x); x = x[:, None] * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.2 if x.ndim == 1 else x
    if i < 0: x = x[-i:]; i = 0
    m = min(len(x), N - i)
    if m > 0: L[i:i + m] += x[:m] * g; WET[i:i + m] += x[:m] * g * wet
def tt(d): return np.arange(int(d * SR)) / SR


# ---- the score: (start in the film, end, start in the take, gain dB); 60 ms equal-power joins
CUTS = [(0., 4.52, 0., 0.), (4.52, 13.62, 20.93, 0.), (13.62, 20.08, 72.70, 0.), (20.08, 35.46, 83.04, 0.), (35.46, 40.5, 71.22, 0.)]
M = np.zeros((N, 2)); X = .06
for a, b, s, g in CUTS:
    i0 = int(max(0, a - X / 2) * SR); i1 = min(N, int((b + X / 2) * SR)); j = int((s - (a - i0 / SR)) * SR); seg = sc[j:j + i1 - i0].copy(); n = int(X * SR); r = np.sin(np.linspace(0, np.pi / 2, n))[:, None]
    if a > 0: seg[:n] *= r
    if b < DUR: seg[-n:] *= r[::-1]
    M[i0:i0 + len(seg)] += seg
# lift the quiet, celestial passages; let the drums breathe under the hits
db = lambda v: 10 ** (v / 20); M *= env([(0, db(-1)), (13.5, db(0)), (13.9, db(9)), (16.8, db(11)), (17.85, db(7)), (18.05, db(1)), (18.9, db(2)), (20.0, db(4)), (20.12, db(-1)), (25.9, db(-1)), (26.2, 1), (30.8, db(-1)), (31.8, db(-3)), (32.0, db(1.5)), (35.4, db(1)), (35.6, db(1)), (36.2, db(-3)), (36.9, db(1)), (37.8, db(11)), (39.6, db(13)), (40.15, db(8)), (40.48, 0)])[:, None]


# ---- effects
def impact(t, g=1., sub=(95, 27), d=3.2, crack=1.):
    u = tt(d); f = sub[1] + (sub[0] - sub[1]) * np.exp(-u * 7); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u * 1.5) * (1 - np.exp(-u * 900)); s = np.tanh(s * 1.8) * .8; b = lp(rs.randn(len(u)), 420) * np.exp(-u * 5) * 2.2; c = bp(rs.randn(len(u)), 900, 6500) * np.exp(-u * 26) * crack; r = lp(brown(len(u)), 160) * np.exp(-u * 1.1) * 1.4; put(s + b * .8 + c * .55 + r, t, g, 0, .35)
def riser(t0, t1, g=.4, f=(200, 5200)):
    u = tt(t1 - t0); k = (u / u[-1]); x = rs.randn(len(u)); y = np.zeros_like(x); H = 2048; w = np.hanning(H)
    for i in range(0, len(x) - H, H // 2): q = k[i]; c = f[0] * (f[1] / f[0]) ** q; S_ = np.fft.rfft(x[i:i + H] * w); fr = np.fft.rfftfreq(H, 1 / SR); y[i:i + H] += np.fft.irfft(S_ * np.exp(-(np.log((fr + 1) / c) / .55) ** 2)) * w
    put(y * k ** 2.6 * 2.2, t0, g, 0, .3)
def whoosh(t0, d, g=.5, c=(300, 1400, 200), pan=(0, 0)):
    u = tt(d); k = u / d; x = rs.randn(len(u)); y = np.zeros_like(x); H = 2048; w = np.hanning(H); fr = np.fft.rfftfreq(H, 1 / SR)
    for i in range(0, len(x) - H, H // 2): f0 = np.interp(k[i], [0, .5, 1], c); y[i:i + H] += np.fft.irfft(np.fft.rfft(x[i:i + H] * w) * np.exp(-(np.log((fr + 1) / f0) / .7) ** 2)) * w
    y *= np.sin(np.pi * k) ** 1.5 * 2.; p = np.interp(k, [0, 1], pan); put(np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)], -1) * 1.2, t0, g, 0, .3)
def crackle(t0, t1, rate, g, bright=1., pan=.8):
    t = t0
    while t < t1:
        t += rs.exponential(1 / rate); d = rs.uniform(.03, .22); u = tt(d); x = bp(rs.randn(len(u)), 700 * bright, 9500) * (rs.rand(len(u)) < .25) * 2.4; q = np.repeat(rs.rand(int(d * 90) + 2) ** 2.5, SR // 90)[:len(u)]; q = np.pad(q, (0, len(u) - len(q))); hum = signal.sawtooth(2 * np.pi * 100 * u) * .25 * bright; put((x + hum * q) * q * np.exp(-u / d * 2.2), t, g * rs.uniform(.3, 1.), rs.uniform(-pan, pan), .35)
def thunder(t, g=.6): u = tt(3.); x = lp(rs.randn(len(u)), 900) * np.exp(-u * 3.2) * 1.6 + lp(brown(len(u)), 130) * np.exp(-u * 1.1) * 1.6; m = 1 + .7 * lp(rs.randn(len(u)), 9) * 30; put(x * np.clip(m, .1, 2.2), t, g, rs.uniform(-.4, .4), .5)
def roar(t0, d, g=.6, f0=72, voices=4, rise=1.25):
    u = tt(d); e = np.clip(u / .12, 0, 1) * np.clip((d - u) / (.45 * d), 0, 1) ** 1.3; out = np.zeros((len(u), 2))
    for v in range(voices):
        f = f0 * rs.uniform(.82, 1.25) * np.interp(u / d, [0, .25, .7, 1], [.85, rise, rise * .95, .7]) * (1 + .035 * lp(rs.randn(len(u)), 14) * 40); ph = np.cumsum(f) / SR; src = signal.sawtooth(2 * np.pi * ph) * (1 + .5 * np.sign(np.sin(np.pi * ph))) + .55 * rs.randn(len(u)); y = 0; k = rs.uniform(.9, 1.1)
        for F, B, A in ((560, 130, 1.), (980, 170, .85), (2350, 300, .38), (3300, 420, .2)): y = y + bp(src, (F - B) * k, (F + B) * k, 1) * A
        y = np.tanh(y * 1.6) * .5 + lp(src, 160) * .22; p = rs.uniform(-.55, .55) if voices > 2 else 0; out += np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)], -1)
    put(out / voices ** .6 * e[:, None], t0, g, 0, .45)
def bell(t, f=196, g=.3, d=6.): u = tt(d); x = sum(a * np.sin(2 * np.pi * f * r * u + p) * np.exp(-u * q) for r, a, q, p in ((.5, .5, .5, 0), (1, 1, .7, 0), (1.19, .55, .9, 1), (1.5, .35, 1.2, 2), (2., .5, 1.4, 0), (2.74, .3, 2.2, 1), (4.07, .16, 3.6, 0), (5.4, .1, 5., 0))); put(x * (1 - np.exp(-u * 700)) * .35, t, g, 0, .7)
def rocks(t0, t1, rate, g):
    t = t0
    while t < t1: t += rs.exponential(1 / rate); d = rs.uniform(.05, .30); u = tt(d); f = rs.uniform(110, 900); x = bp(rs.randn(len(u)), f * .6, f * 2.2, 1) * np.exp(-u * rs.uniform(18, 60)) * 2.4; put(x, t, g * rs.uniform(.15, 1.) ** 1.6, rs.uniform(-.8, .8), .35)
def heart(t, g): u = tt(.5); [put(np.sin(2 * np.pi * np.cumsum(34 + 40 * np.exp(-u * 30)) / SR) * np.exp(-u * 11), t + o, g * k, 0, .1) for o, k in ((0, 1.), (.19, .7))]
def pad(t0, d, fs, g, att=1., rel=1.2):
    u = tt(d); y = np.zeros((len(u), 2))
    for f in fs:
        for k in range(5): q = f * (1 + rs.uniform(-.004, .004)); ph = rs.rand() * 6.28; vb = .0035 * np.sin(2 * np.pi * rs.uniform(4.2, 5.6) * u + ph); s = signal.sawtooth(2 * np.pi * np.cumsum(q * (1 + vb)) / SR + ph); s = bp(s, 330, 620, 1) + .55 * bp(s, 700, 1050, 1) + .12 * bp(s, 2300, 3100, 1); p = rs.uniform(-.8, .8); y += np.stack([s * np.cos((p + 1) * np.pi / 4), s * np.sin((p + 1) * np.pi / 4)], -1)
    put(y / len(fs) * np.clip(u / att, 0, 1)[:, None] ** 1.5 * np.clip((d - u) / rel, 0, 1)[:, None], t0, g, 0, .8)

bed = lambda e, f, g: put(np.stack([lp(brown(N), f), lp(brown(N), f)], -1) * env(e)[:, None], 0, g, 0, .1)
air = bp(rs.randn(N, 2), 260, 1100, 1) * (1 + .6 * np.sin(2 * np.pi * .23 * T + 1) * np.sin(2 * np.pi * .11 * T))[:, None]; put(air * env([(0, 1.), (2.4, .9), (3.4, 0), (13.9, 0), (14.6, .30), (17.6, .45), (18.2, .1), (19, 0), (27.8, 0), (29.2, .5), (31.8, .4), (32.1, 0), (36.6, 0), (38.4, .5), (40., .35), (40.4, 0)])[:, None], 0, .085, 0, .2)
bed([(0, .25), (2.4, .3), (3.5, .9), (4.4, .3), (6.6, .7), (7.3, 1.), (7.44, 1.5), (9, 1.), (11.2, .7), (12.4, 1.1), (13.5, 1.3), (13.75, 0), (17.9, .1), (18.1, 1.), (19.1, .7), (20.1, 1.4), (22.2, .8), (22.4, 1.3), (25.8, 1.), (26., 1.5), (27.8, .8), (31.8, .55), (32.05, 1.7), (34.5, .9), (35.5, 1.4), (36.8, .7), (38.6, .3), (40.3, 0)], 120, .85)
riser(2.2, 3.5, .30, (2600, 120)); [heart(t, g) for t, g in ((3.85, .5), (4.62, .55), (5.32, .62), (5.92, .70), (6.42, .78), (6.86, .86), (7.18, .9))]
crackle(4.75, 7.4, 7, .16); thunder(5.05, .42); thunder(6.05, .6); roar(5.7, 1.65, .34, 52, 2, 1.1); riser(5.9, 7.41, .55)
impact(7.42, 1.05); roar(7.50, 1.9, .62, 70, 3); rocks(7.44, 13.6, 16, .42); crackle(7.4, 9.4, 26, .20); crackle(9.4, 12, 10, .13); crackle(12, 13.6, 18, .17); whoosh(7.46, 1.5, .55, (900, 500, 150)); roar(12.0, 1.7, .60, 66, 3, 1.35); thunder(12.45, .55); riser(12.5, 13.62, .45, (150, 3800)); whoosh(13.0, .75, .4, (200, 700, 90))
bell(15.03, 293.66, .20); pad(13.8, 4.4, (146.83, 220., 293.66, 440.), .10, 1.4, .5); whoosh(15.7, 1.9, .26, (500, 1100, 240), (-.3, .3)); riser(16.9, 18.07, .30, (300, 7000))
impact(18.09, 1.1, (120, 25), 4., 1.3); bell(18.09, 146.83, .42, 7.); crackle(18.1, 19.4, 42, .22, 1.5); thunder(18.25, .7); crackle(19.4, 21.8, 26, .19, 1.4)
rocks(19.4, 26., 15, .40); impact(20.08, .95, (105, 28), 2.6); roar(20.12, 1.2, .42, 60, 2, 1.05); thunder(20.5, .5); roar(22.28, 3.75, .80, 74, 9, 1.4); impact(22.30, .8, (110, 30), 2.); [whoosh(22.75 + .14 * i, .42, .30, (400, 1700, 500), (-.8 * (-1) ** i, .8 * (-1) ** i)) for i in range(9)]; [whoosh(23.7 + .10 * i, .38, .20, (300, 1200, 300), (.7 * (-1) ** i, -.7 * (-1) ** i)) for i in range(9)]; crackle(22.3, 26, 20, .17); riser(24.9, 25.95, .45)
impact(25.96, 1.05); whoosh(26.0, 2.9, .55, (260, 1000, 180)); crackle(26, 28, 18, .14); crackle(28, 32, 7, .08); rocks(26, 28.5, 12, .30); roar(26.0, 1.6, .40, 70, 7, 1.1); bell(29.6, 146.83, .16); riser(30.6, 32.02, .55, (160, 6000))
impact(32.05, 1.25, (130, 24), 4.2, 1.4); thunder(32.1, .8); crackle(32.05, 35.4, 22, .17); rocks(32.1, 36.5, 20, .46); roar(32.25, 2.3, .66, 66, 8, 1.15); roar(34.75, 2.1, .80, 78, 10, 1.45); riser(34.2, 35.47, .5); impact(35.50, 1.1, (120, 26), 3.4); whoosh(36.0, 2.6, .55, (240, 1000, 160)); crackle(35.5, 38, 14, .12)
bell(38.55, 146.83, .32); pad(36.6, 3.85, (73.42, 146.83, 220., 293.66, 369.99), .17, 1.6, .55)


# ---- a big stone room, then the mix
n = int(2.8 * SR); ir = rs.randn(n, 2) * np.exp(-np.arange(n) / SR * 2.5)[:, None]; ir = lp(hp(ir, 130), 4200); ir /= np.sqrt((ir ** 2).sum(0)); rev = np.stack([signal.fftconvolve(WET[:, c], ir[:, c])[:N] for c in (0, 1)], -1); FX = L + rev * .55
FX = np.tanh(FX * .62) / .62; duck = np.ones(N)
for t, g in ((7.42, .4), (18.09, .4), (20.08, .25), (25.96, .3), (32.05, .4), (35.5, .3)): duck *= 1 - g * np.exp(-np.clip(T - t, 0, None) / .22) * (T >= t)
Y = M * .84 * duck[:, None] + FX * .50; Y = hp(Y, 24); Y *= env([(0, 0), (.03, 1), (40.02, 1), (40.46, 0)])[:, None]
pk = signal.filtfilt(np.ones(240) / 240, 1, np.maximum(np.abs(Y).max(1), signal.convolve(np.abs(Y).max(1), np.ones(1), 'same'))); lim = .80; k = 1 / np.maximum(1, np.abs(Y).max(1) / lim); w = 480; import scipy.ndimage as nd; k = nd.minimum_filter1d(k, w); k = nd.uniform_filter1d(k, w); Y = np.clip(Y * k[:, None], -.89, .89)
for name, a in (('mix', Y), ('fx', FX * .5), ('music', M * .84)): wavfile.write(os.path.join(OUT, name + '.wav'), SR, (np.clip(a, -1, 1) * 32767).astype(np.int16))
r = lambda a: ' '.join('%.0f' % (20 * np.log10(np.sqrt((a[i * SR:(i + 1) * SR] ** 2).mean()) + 1e-6)) for i in range(40)); print('mix  ', r(Y)); print('fx   ', r(FX * .5)); print('music', r(M * .84)); print('peak %.2f  worst limiting %.1f dB' % (np.abs(Y).max(), 20 * np.log10(k.min())))
