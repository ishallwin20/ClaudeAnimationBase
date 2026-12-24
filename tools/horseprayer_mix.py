#!/usr/bin/env python3
"""horseprayer_mix.py: the sound of "A saint hid a HORSE inside a PRAYER" (reel/horse-prayer) -> assets/horseprayer_mix.wav (-14 LUFS).
The idea: every one of the 32 squares owns a note (tools/horseprayer_tune.py), picked so the board is a melody twice, read across (verse 929) or by the horse (verse 930).
The chanting voice (Sarvam takes in assets/vo/horseprayer_chant) is re-sung on those notes with the WORLD vocoder and set on the landings; a veena doubles it; tanpura, mridangam,
hooves, bells and air are made here; the score under the hook and the ending is Lyria take 2 (D minor), cut to the beats.
Needs: pip install numpy scipy soundfile pyworld "setuptools<81" pyloudnorm.   python3 tools/horseprayer_mix.py"""
import json, subprocess, sys, warnings; warnings.filterwarnings('ignore')
import numpy as np, soundfile as sf, pyworld as pw, pyloudnorm as pyln
from scipy.signal import fftconvolve, butter, sosfiltfilt, sosfilt
SR = 48000; T = json.load(open('out/horseprayer_bl/tl.json')); TUNE = json.load(open('src/scenes/horseprayer_tune.json')); LAND, LIT, Q1 = T['LAND'], T['LIT'], T['Q1']
END = T['END']; N = int(END * SR); R = np.random.RandomState(929); hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12); tt = lambda d: np.arange(int(d * SR)) / SR
BUS = {k: np.zeros((N + 6 * SR, 2)) for k in ('sing', 'veena', 'drone', 'drum', 'fx', 'air')}


def at(bus, t, x, g=1., pan=0.):
    i = int(round(t * SR)); x = x[-i:] if i < 0 else x; i = max(0, i); x = x if x.ndim == 2 else np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2; n = min(len(x), len(BUS[bus]) - i)
    if n > 0: BUS[bus][i:i + n] += g * x[:n]
def fade(x, a=.004, b=.02): n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfiltfilt(butter(o, lo, 'highpass', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfiltfilt(butter(o, hi, 'lowpass', fs=SR, output='sos'), x, axis=0)
    return x


# ------------------------------------------------------------------ instruments
def veena(m, d=2.2, amp=1., slide=0., pos=.17):
    """A plucked string: partials shaped by where it is plucked, the high ones dying first, a slide (in semitones) into the note, a wooden body."""
    t = tt(d); f = hz(m + slide * np.exp(-t * 26) + .10 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t - .22, 0, .4)); ph = 2 * np.pi * np.cumsum(f) / SR; x = 0
    for n in range(1, 26):
        if hz(m) * n > 9000: break
        x = x + np.sin(n * np.pi * pos) / n ** .85 * np.exp(-t * (1.1 + .34 * n + .012 * n * n)) * np.sin(ph * n * np.sqrt(1 + .00018 * n * n) + R.rand() * 6)
    x = x + .10 * np.exp(-t * 180) * R.randn(len(t)) + .30 * np.exp(-t * 14) * np.sin(2 * np.pi * 196 * t); return amp * fade(x, .001, .1) * .5
def tanpura(d):
    """Four strings, over and over: the bright band that climbs through each pluck is the thread under the string (jivari)."""
    out = np.zeros(int((d + 6) * SR)); t = tt(5.); seq = [57 - 12, 50, 50, 38]; k = 0; s = 0.
    while s < d:
        f = hz(seq[k % 4]) * (1 + R.randn() * .0006); x = 0
        for n in range(1, 34):
            c = 3 + 15 * np.exp(-t * 1.1) + 5 * np.sin(t * 1.4); a = (.55 / n + .55 * np.exp(-((n - c) / 4.) ** 2) / np.sqrt(n)) * np.exp(-t * (.42 + .018 * n)); x = x + a * np.sin(2 * np.pi * f * n * t + R.rand() * 6)
        x = fade(x, .03, .8) * .2; i = int(s * SR); out[i:i + len(x)] += x[:len(out) - i]; s += .78; k += 1
    return out[:int(d * SR)]
def bell(m, d=3., amp=1., bright=1.):
    t = tt(d); x = sum(a * np.exp(-t * k) * np.sin(2 * np.pi * hz(m) * r * t * (1 + .0004 * i) + i) for i, (r, a, k) in enumerate([(.5, .35, .8), (1, 1, 1.3), (1.19, .35, 1.9), (2.0, .6 * bright, 2.2), (2.74, .42 * bright, 3.1), (3.76, .25 * bright, 4.4), (5.4, .16 * bright, 6.5)])); return amp * fade(x, .0015, .2) * .35
def thom(amp=1.): t = tt(.55); ph = 2 * np.pi * np.cumsum(68 + 46 * np.exp(-t * 26)) / SR; return amp * (np.sin(ph) * np.exp(-t * 8) + .25 * filt(R.randn(len(t)), None, 900) * np.exp(-t * 60))
def nam(amp=1., m=62, k=9.): t = tt(.42); f = hz(m); return amp * .55 * (sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t * (k + 4 * r)) for r, a in ((1, .5), (2, 1), (3, .55), (4, .35), (5, .2))) + .5 * filt(R.randn(len(t)), 1800) * np.exp(-t * 130))
def ki(amp=1.): t = tt(.10); return amp * .5 * filt(R.randn(len(t)), 700, 5200) * np.exp(-t * 85)
def hoof(amp=1., f=1.):
    """Ivory on polished stone."""
    t = tt(.35); x = sum(a * np.sin(2 * np.pi * q * f * t + q) * np.exp(-t * k) for q, a, k in ((1650, .8, 70), (2730, .6, 95), (4210, .35, 130), (820, .7, 48))) + .7 * np.sin(2 * np.pi * np.cumsum(70 + 90 * np.exp(-t * 60)) / SR) * np.exp(-t * 20) + .5 * filt(R.randn(len(t)), 1500) * np.exp(-t * 210); return amp * .5 * fade(x, .0006, .05)
def boom(amp=1., d=2.6): t = tt(d); return amp * (np.sin(2 * np.pi * np.cumsum(36 + 52 * np.exp(-t * 9)) / SR) * np.exp(-t * 1.9) + .5 * filt(R.randn(len(t)), 28, 220) * np.exp(-t * 3) * 3)
def whoosh(d, f0, f1, amp=1., peak=.6, q=.55):
    """Air: noise through a band that moves from f0 to f1 (Hz)."""
    n = 1024; h = 256; L = int(d * SR); x = R.randn(L + n * 2); w = np.hanning(n); fr = np.fft.rfftfreq(n, 1 / SR) + 1; out = np.zeros(L + 2 * n)
    for i in range(0, L + n, h): u = min(1, i / L); c = f0 * (f1 / f0) ** u; e = (u / peak) ** 2 if u < peak else ((1 - u) / (1 - peak)) ** 1.5; out[i:i + n] += np.fft.irfft(np.fft.rfft(x[i:i + n] * w) * np.exp(-(np.log(fr / c) / q) ** 2)) * w * e
    return amp * out[:L] * 1.6 * (1000 / max(120, np.sqrt(f0 * f1))) ** .35
def shimmer(ms, d=1.8, amp=1., gap=.05): x = np.zeros(int((d + 1.5) * SR)); [x.__iadd__(np.pad(bell(m, d, .5, .5), (int(i * gap * SR), len(x) - int(i * gap * SR) - int(d * SR)))) for i, m in enumerate(ms)]; return amp * x
def strings(ms, d, amp=1., a=.6, b=.8, hi=1500):
    t = tt(d); x = sum(sum(((hz(m) * (1 + e)) * t + p) % 1 - .5 for e, p in zip((-.0035, -.0012, .0011, .0032), R.rand(4))) for m in ms); x = filt(x, 60, hi) * np.clip(t / a, 0, 1) * np.clip((d - t) / b, 0, 1); return amp * x * .10


# ------------------------------------------------------------------ the voice, singing
FP = 5.
class Clip:
    def __init__(s, name): x, sr = sf.read('assets/vo/horseprayer_chant/%s.wav' % name); x = x if x.ndim == 1 else x[:, 0]; s.sr = sr; x = np.ascontiguousarray(x, np.float64); f, t = pw.harvest(x, sr, 70, 330, FP); s.f = pw.stonemask(x, f, t, sr); s.sp = pw.cheaptrick(x, s.f, t, sr); s.ap = pw.d4c(x, s.f, t, sr); s.med = np.median(s.f[s.f > 0])
    def sing(s, src, out, notes, prev=None, keep=.18):
        """src -> out: matching times (s) in the take and in the reel; notes [(reel time, midi), ...]. Returns (audio at SR, start)."""
        a, b = out[0], out[-1]; to = np.arange(a, b, FP / 1000); ts = np.interp(to, out, src); i = np.clip(ts * 1000 / FP, 0, len(s.f) - 1.001); i0 = i.astype(int); w = (i - i0)[:, None]
        sp = np.exp(np.log(s.sp[i0] + 1e-16) * (1 - w) + np.log(s.sp[i0 + 1] + 1e-16) * w); ap = s.ap[i0] * (1 - w) + s.ap[i0 + 1] * w; v = s.f[np.round(i).astype(int)] > 0; fs = s.f[np.round(i).astype(int)]
        tar = np.zeros(len(to)); last = prev if prev is not None else notes[0][1]; cur = float(last)
        for k, tk in enumerate(to): m = [q for q in notes if q[0] <= tk + .012] or notes[:1]; cur += (m[-1][1] - cur) * .24; age = tk - m[-1][0]; tar[k] = cur + .16 * np.sin(2 * np.pi * 5.4 * tk) * np.clip((age - .24) * 4, 0, 1)
        nat = np.zeros(len(to)); nat[v] = 12 * np.log2(fs[v] / s.med); f = np.where(v, hz(tar + keep * np.clip(nat, -3, 3) * .5), 0.); y = pw.synthesize(np.ascontiguousarray(f), np.ascontiguousarray(sp), np.ascontiguousarray(ap), s.sr, FP)
        k = int(len(y) * SR / s.sr); y = np.interp(np.arange(k) / SR, np.arange(len(y)) / s.sr, y); return fade(y, .006, .035), a
C = {n: Clip(n) for n in ('f1_1', 'g3', 'f1_3', 'f1_4', 't1', 'p2_2', 'p2_3', 'p2_4')}; print('voice pitch', {k: round(float(c.med)) for k, c in C.items()})
def lvl(y, r=.115): return y * r / (np.sqrt(np.mean(y[np.abs(y) > .1 * np.abs(y).max()] ** 2)) + 1e-9)
# verse 929, read across
ends = [1.70, 1.35, 1.48, 1.70]
for k, nm in enumerate(('f1_1', 'g3', 'f1_3', 'f1_4')):
    nt = [(q, m - 12) for q, m in zip(LIT[k * 8:k * 8 + 8], TUNE['read'][k * 8:k * 8 + 8])]; a = Q1[k]; src, out = ([0, .95, 1.249, 1.70], [a, a + .95, a + 1.05, a + 1.50]) if nm == 'f1_4' else ([0, ends[k]], [a, a + ends[k]]); y, s0 = C[nm].sing(src, out, nt); at('sing', s0, lvl(y))
# verse 930, on the landings: eight slow syllables, then the gallop
t1 = [(0, .15, .65), (.99, 1.02, 1.75), (2.09, 2.32, 3.05), (4.52, 4.70, 5.35), (5.6, 5.75, 6.4), (6.70, 6.90, 7.65), (7.93, 8.08, 8.7), (8.97, 9.35, 9.75)]; H = TUNE['horse']
for i, (s, p, e) in enumerate(t1): L = LAND[i]; room = (LAND[i + 1] - L if i < 7 else .75) * 1.02; d = min(e - p, room, .95); y, s0 = C['t1'].sing([s, p, e], [L - min(p - s, .20), L, L + d], [(L - .3, H[i] - 12)], H[i - 1] - 12 if i else None); at('sing', s0, lvl(y))
G = dict(p2_2=([0, .19, .385, .66, 1.05, 1.205, 1.65, 1.96, 2.36], [.05, .25, .40, .80, 1.11, 1.30, 1.80, 2.03]), p2_3=([0, .19, .595, .71, 1.08, 1.40, 1.57, 1.925, 2.36], [.07, .21, .64, .85, 1.24, 1.50, 1.64, 1.985]), p2_4=([0, .42, 1.03, 1.38, 1.60, 1.845, 2.10, 2.385, 2.75], [.15, .65, 1.12, 1.49, 1.69, 1.86, 2.25, 2.40]))
for k, (nm, (st, pc)) in enumerate(G.items()):
    i0 = 8 + k * 8; L = LAND[i0:i0 + 8]; src = [st[0]] + pc + [st[8]]; e = L[7] + (LAND[i0 + 8] - L[7] - .03 if k < 2 else 1.15); out = [L[0] - (pc[0] - st[0])] + L + [e]
    if k: src, out = src[1:], out[1:]; src[0] -= .02; out[0] -= .02
    y, s0 = C[nm].sing(src, out, [(l - .02, m - 12) for l, m in zip(L, H[i0:i0 + 8])], H[i0 - 1] - 12); at('sing', s0, lvl(y, .122 + .008 * k))
    if k == 2: y2, s1 = C[nm].sing(src, out, [(l - .02, m) for l, m in zip(L, H[i0:i0 + 8])], H[i0 - 1]); at('sing', s1, lvl(y2, .050))      # and an octave up for the last quarter
# ------------------------------------------------------------------ the veena plays the same squares
for i, (t, m) in enumerate(zip(LIT, TUNE['read'])): at('veena', t, veena(m + 12, 1.6), .16 + .05 * (i % 8 == 0), -.25)
for i, (t, m) in enumerate(zip(LAND, H)):
    pv = H[i - 1] if i else m; at('veena', t, veena(m + 12, 2.6 if i < 8 or i > 29 else 1.5, slide=np.clip(pv - m, -3, 3) * .7), (.34 if i < 8 else .26 + .0035 * i), .2); at('veena', t, veena(m, 2., pos=.11), .16, .2)
    at('fx', t, bell(m + 24, 1.6 if i < 8 else .9, .8), .050 if i < 8 else .036, -.2 + .4 * (i % 2)); at('fx', t, hoof(1., .92 + .16 * R.rand()), .30 if i else .55, (i % 3 - 1) * .3)
# tanpura all through, breathing under the voice
d = tanpura(END); e = np.interp(np.arange(len(d)) / SR, [0, .4, 2.7, 9., 13.5, 27.4, 35.8, 36.6, 44.3, 48.3, 53.3, 60., END], [0, .5, 1., 1., .8, .9, 1.1, .6, .75, .6, .5, .5, 0]); at('drone', 0, np.stack([d, np.roll(d, 380)], 1) * e[:, None], .20)
# ------------------------------------------------------------------ the gallop: mridangam in four strokes a leap, low strings under it, more of everything each quarter
for i in range(8, 32):
    a = LAND[i]; b = LAND[i + 1] if i < 31 else a + .4; q = (b - a) / 4; k = (i - 8) / 23; at('drum', a, thom(1.), .34 + .16 * k); at('drum', a, nam(1., 62), .16 + .10 * k, .25)
    if i < 31: at('drum', a + q * 2, nam(.9, 62, 14), .11 + .09 * k, .25); at('drum', a + q * 3, ki(1.), .13 + .10 * k, -.2); (i % 2 or k > .33) and at('drum', a + q, ki(.8), .08 + .09 * k, -.3)
    if k > .62 and i < 31: at('drum', a + q * 2, thom(.7), .16)
g0, g1, g2, g3 = LAND[8], LAND[16], LAND[24], LAND[31]; at('drone', g0 - .3, strings([38, 45], g1 - g0 + .5, 1., .5, .3, 700), .50); at('drone', g1, strings([36, 43, 48], (g2 - g1) + .1, 1., .15, .2, 1000), .46); at('drone', g2, strings([34, 41, 50, 53], (g3 - g2) * .62, 1., .15, .2, 1400), .44); at('drone', g2 + (g3 - g2) * .60, strings([33, 45, 52, 57], (g3 - g2) * .40 + .05, 1., .15, .05, 1900), .46)
at('drone', g3, strings([38, 45, 50, 57, 62], 2.6, 1., .02, 2.2, 1500), .50)


# ------------------------------------------------------------------ hits, air, light
F = lambda t, x, g=1., p=0.: at('fx', t, x, g, p); L0 = .42; Dm = [62, 65, 69, 74, 77]
# 1 the hook: it is already in the air; it lands, the letters ring
F(0, whoosh(.5, 500, 1900, 1., .5), .30, -.3); F(0, boom(.8, 1.6), .30); F(L0, hoof(1.2, .8), .8); F(L0, boom(1.), .50); F(L0, bell(62, 3.2, 1.), .30); F(L0 + .02, shimmer([74, 77, 81, 86, 89], 1.7, 1., .07), .11); F(T['HOOK_E'] - .80, whoosh(.8, 300, 2400, .8), .18); F(T['HOOK_E'] - .45, shimmer([69, 74, 77, 81], 1.4, 1., .06), .13)
# 2 the letters catch light; 3 the sandals
[F(t, bell(m + 36, .5, .5, .4), .014, R.uniform(-.7, .7)) for t, m in zip(LIT, TUNE['read'])]; F(T['S3'] - .25, whoosh(.7, 900, 260, .8), .16); F(T['SANDALS'] + .34, bell(62, 3.6, 1.), .13); F(T['SANDALS'] + .36, shimmer([74, 81, 86], 2., 1., .09), .05); F(T['TAKE'] - .03, bell(69, 3.4, .8), .11)
# 4 the piece is lowered on to the first letter
F(T['S4'] + .55, whoosh(LAND[0] - T['S4'] - .55, 1500, 300, .9, .75), .20); F(LAND[0], boom(.9, 2.), .40); F(LAND[0], bell(62, 2.6, .9), .20)
# 5 two, and one to the side
for t, m in ((T['TWO'] + .02, 74), (T['TWO'] + .30, 77), (T['ONE'] + .10, 81)): F(t, bell(m, 1.3, .8, .5), .13); F(t, ki(1.), .22)
for i in range(1, 32): d = LAND[i] - LAND[i - 1]; q = min(.42, d * .9); F(LAND[i] - q, whoosh(q, 700, 2200, .8, .55), .12 if i < 9 else .085, (-1) ** i * .4)
# 6 it is speaking
F(T['S6'] - .10, whoosh(1.1, 200, 1300, .8), .14); F(T['SPEAK'] - .06, shimmer([74, 77, 81, 86, 93], 2.2, 1., .055), .15); F(T['SPEAK'] - .04, bell(50, 3.4, 1.), .22); [F(T['SECOND'] + i * .06, bell(H[i] + 24, .8, .6, .5), .055, -.6 + .17 * i) for i in range(8)]; F(T['HIDDEN'] - .03, boom(.8, 2.2), .34); F(T['HIDDEN'], bell(57, 2.6, .8), .12)
# 7 the last square
F(LAND[8] - 1.0, whoosh(1.0, 160, 1500, 1., .92), .26); F(LAND[24] - .9, whoosh(.9, 200, 2600, 1., .92), .20); F(g3 - .7, whoosh(.7, 300, 3800, 1., .94), .26); F(g3, boom(1.25, 3.4), .50); F(g3, bell(50, 5., 1.), .34); F(g3, bell(62, 4.4, 1.), .28); F(g3 + .03, shimmer([74, 77, 81, 86, 89, 93, 98], 2.6, 1., .05), .14)
# 8 the web: the light runs the whole path again, on the horse's tune, as quick as a music box
for i, m in enumerate(H): F(g3 + 1.0 + i * .070, bell(m + 24, .7, .7, .35), .060, np.clip((i % 8 - 3.5) / 5, -1, 1))
F(T['EULER'] - .30, bell(62, 2.6, .8), .055)          # after the words, never on them
F(T['Y1759'] - .05, ki(1.2), .35); F(T['Y1759'] - .05, thom(.7), .30)
# 9 the stylus scratches the leaf
for i in range(26):
    t = T['S9'] + .12 + i * .147 + R.uniform(-.02, .02)
    if t < T['S10'] - .15: d = R.uniform(.05, .11); F(t, filt(R.randn(int(d * SR)), 2600, 7600) * np.hanning(int(d * SR)), .050, .15)
F(T['S9'] - .3, whoosh(.6, 1200, 300, .7), .14); F(T['Y400'] - .04, bell(50, 3., .9), .15)
# 10, 11 where it stopped; His name
F(T['S10'] - .25, whoosh(.6, 300, 1400, .7), .12); F(T['STOPPED'] + .10, hoof(1., .85), .34); F(T['STOPPED'] + .10, thom(.8), .30); z = T['NAME'] - .42; F(z - 1.1, whoosh(1.1, 180, 3000, 1., .93), .24); [F(z + c * .13, bell(m, 2.8, .9, .7), .19, -.4 + .27 * c) for c, m in enumerate((62, 65, 69, 74))]; F(z, boom(.9, 2.6), .40); F(z + .42, shimmer([74, 77, 81, 86, 93], 2.6, 1., .06), .12)
# 12 it bows
b0 = T['S12']; F(b0 + .92, hoof(.8, .9), .32, -.2); F(b0 + .98, hoof(.7, 1.), .26, -.2); F(b0 + 1.2, whoosh(1.0, 900, 260, .6), .10); F(b0 + 2.05, bell(50, 5., 1.), .30); F(b0 + 2.05, bell(62, 4.6, 1.), .20); F(b0 + 2.1, shimmer([81, 86, 89, 93], 2.4, 1., .10), .07)
# 13 the board to trace
F(T['S13'] - .1, whoosh(.5, 500, 2000, .7), .12); n13 = [veena(m + 12, 1.4) for m in H]; [at('veena', T['S13'] + .55 + i * .098, n13[i], .15, .1) for i in range(32)]; F(T['S13'] + .55 + 31 * .098, bell(62, 3., .9), .16)
air = filt(R.randn(N, 2), 90, 700) * .010; BUS['air'][:N] += air * np.interp(np.arange(N) / SR, [0, .3, END - .6, END], [0, 1, 1, 0])[:, None]


# ------------------------------------------------------------------ the score: Lyria take 2, [from, to, place at, fade in, fade out, gain]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'assets/horseprayer_score_2.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; L2 = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float); score = np.zeros((N, 2)); z = T['NAME'] - .42
for a, b, p, fi, fo, g in [(.24, 3.1, .0, .004, .6, .55), (19.69, 19.69 + T['S9'] - T['S8'] + .3, T['S8'], .25, .5, .95), (46.81, 46.81 + T['S10'] - T['S9'] + .3, T['S9'], .25, .5, 1.15), (57.77 - (z - T['S10']), 57.77, T['S10'], .3, .02, 1.25), (57.77, 57.77 + T['S13'] - z + .45, z, .003, .5, .85), (126.0, 126.0 + END - T['S13'], T['S13'], .45, .7, .42)]:
    x = L2[int(a * SR):int(b * SR)] * g; x = fade(x[:, 0], fi, fo)[:, None] * [1, 0] + fade(x[:, 1], fi, fo)[:, None] * [0, 1]; i = int(p * SR); n = min(len(x), N - i); score[i:i + n] += x[:n]
# ------------------------------------------------------------------ the hall, the voice, the balance
def room(d, hi, pre=.018): t = tt(d); x = R.randn(len(t), 2) * np.exp(-t * 6.9 / d)[:, None]; x[:int(pre * SR)] = 0; x = filt(x, 180, hi); return x / np.sqrt((x ** 2).sum(0))
hall = room(2.6, 5200); wet = lambda x, k: x + k * np.stack([fftconvolve(x[:, c], hall[:, c])[:len(x)] for c in (0, 1)], 1); B = {k: v[:N] for k, v in BUS.items()}
B['sing'] = wet(filt(B['sing'], 90, 9000), .42); B['veena'] = wet(B['veena'], .35); B['fx'] = wet(B['fx'], .30); B['drum'] = wet(B['drum'], .20)
vo, sr = sf.read('assets/horseprayer_vo.wav'); vo = vo if vo.ndim == 1 else vo.mean(1); vo = np.interp(np.arange(int(len(vo) * SR / sr)) / SR, np.arange(len(vo)) / sr, vo); vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]; vo = filt(vo, 75); vo *= .125 / np.sqrt(np.mean(vo[np.abs(vo) > .02] ** 2)); V2 = wet(np.stack([vo, vo], 1), .055)
env = np.sqrt(np.maximum(0, sosfilt(butter(1, 5, 'lowpass', fs=SR, output='sos'), vo ** 2))); duck = np.clip(env / .035, 0, 1); k = np.ones(int(.12 * SR)) / int(.12 * SR); duck = np.convolve(duck, k, 'same')[:, None]
mix = V2 + 1.05 * B['sing'] + B['veena'] * (1 - .35 * duck) + B['drone'] * (1 - .40 * duck) + B['drum'] + B['fx'] * (1 - .30 * duck) + B['air'] + score * (1 - .55 * duck)
mx = pyln.Meter(SR); mix *= 10 ** ((-14 - mx.integrated_loudness(mix)) / 20)
def limit(x, c=10 ** (-1.3 / 20)):   # a look-ahead limiter
    p = np.abs(x).max(1); n = int(.004 * SR); from_ = np.minimum(1, c / np.maximum(p, 1e-9)); from scipy.ndimage import minimum_filter1d, uniform_filter1d; g = uniform_filter1d(minimum_filter1d(from_, 2 * n + 1), 2 * n + 1); return x * g[:, None]
for _ in range(2): mix = limit(mix); mix *= 10 ** ((-14 - mx.integrated_loudness(mix)) / 20)
mix = limit(mix); mix[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))[:, None]; sf.write('assets/horseprayer_mix.wav', mix, SR, subtype='PCM_16')
print('LUFS %.1f  peak %.2f dB' % (mx.integrated_loudness(mix), 20 * np.log10(np.abs(mix).max())))
if '--stems' in sys.argv: sf.write('out/horseprayer_bl/sing.wav', B['sing'], SR); sf.write('out/horseprayer_bl/vo.wav', V2, SR)
S = ['S1', 'S2', 'S2B', 'S3', 'S4', 'S5', 'S6', 'S7', 'S7B', 'S7C', 'S8', 'S9', 'S10', 'S11', 'S12', 'S13']; tm = [0.] + [T[s] for s in S[1:]] + [END]; r = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[int(a * SR):int(b * SR)] ** 2)) + 1e-6)
for s, a, b in zip(S, tm, tm[1:]): print('%-4s %5.1f-%5.1f  mix %5.1f | vo %6.1f sing %6.1f veena %6.1f drone %6.1f drum %6.1f fx %6.1f score %6.1f' % (s, a, b, r(mix, a, b), *[r(q, a, b) for q in (V2, B['sing'], B['veena'], B['drone'], B['drum'], B['fx'], score)]))
