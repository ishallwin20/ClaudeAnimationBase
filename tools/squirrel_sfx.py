# tools/squirrel_sfx.py: the whole sound of reel/squirrel-setu: synthesised effects + the Lyria score cut to the picture -> assets/squirrel_mix.wav (and _sfx.wav).
# Run it with Blender's own Python, which has numpy (after tools/squirrel_cut.py, whose out/squ_bl/tl.json holds the time of every shot):
#   /Applications/Blender.app/Contents/Resources/5.3/python/bin/python3.13 tools/squirrel_sfx.py
import numpy as np, wave, os, json, subprocess
SR = 48000; TL = json.load(open('out/squ_bl/tl.json')); END = TL['end']; N = int(SR * END); rs = np.random.RandomState(4); L = np.zeros(N + SR * 3); R = np.zeros(N + SR * 3); T = np.arange(N) / SR; PI = np.pi
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6); return np.fft.irfft(X * g, len(x))
def noise(d, lo, hi): return band(rs.normal(size=int(SR * d)), lo, hi)
def add(x, t, k=1., pan=0.):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(L), i + len(x)); x = x[:max(0, j - i)] * k; L[i:j] += x * np.sqrt((1 - pan) / 2) * 1.414; R[i:j] += x * np.sqrt((1 + pan) / 2) * 1.414
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def hump(n, p=2): return np.sin(np.linspace(0, PI, n)) ** p
def thud(k, low=46, d=.28, dark=False):
    n = int(SR * 1.1); t = np.arange(n) / SR; f = low * (1 + 1.6 * np.exp(-t * 26)); s = np.sin(2 * PI * np.cumsum(f) / SR) * env(n, .003, d)
    if dark: return np.tanh(s * 1.4 * k) + band(rs.normal(size=n), 90, 320) * env(n, .004, .10) * k * .5
    c = band(rs.normal(size=n), 160, 1500) * env(n, .001, .045) * .9; g = band(rs.normal(size=n), 1800, 7000) * env(n, .03, .22) * (rs.rand(n) > .985); g = np.convolve(g, np.exp(-np.arange(220) / 40.), 'same'); return np.tanh((s * 1.3 + c + g * .35) * k)
def tap(soft=1.): n = int(SR * .05); return noise(.05, 1500 * soft, 6500 * soft)[:n] * env(n, .0006, .008) + noise(.05, 260, 700)[:n] * env(n, .001, .012) * .8
def run(a, b, k=1., soft=1.):      # claws of a bounding run
    for f in np.arange(a, b, 1 / 2.9):
        for d, q, p in ((0, .34, -.25), (.12, .30, .25), (.15, .22, -.1), (.175, .20, .1)):
            if f + d < b: add(tap(soft), f + d, k * q * rs.uniform(.8, 1.15), p)
def whoosh(d, lo=300, hi=3200): x = noise(d, lo, hi); return x * hump(len(x))
def wood(f, d=.05): n = int(SR * .2); t = np.arange(n) / SR; return (np.sin(2 * PI * f * t) + .5 * np.sin(2 * PI * f * 2.7 * t)) * env(n, .0008, d) + noise(.2, 1500, 7000)[:n] * env(n, .0004, .004) * .8
def clack(k=1.): return wood(rs.uniform(1500, 1900), .014) * k
def pour(d, dens=.03, lo=2600, hi=9500): x = noise(d, lo, hi) * (rs.rand(int(SR * d)) < dens); return np.convolve(x, np.exp(-np.arange(120) / 22.), 'same') * hump(len(x), .8)
def splash(d=1., k=1.): n = int(SR * d); return (noise(d, 500, 8000) * env(n, .012, d * .28) + noise(d, 90, 600) * env(n, .006, d * .16) * 1.6) * k
def bloop(f0, f1, d=.12): n = int(SR * d); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * PI * np.cumsum(f) / SR) * hump(n, 1)
def bell(f, d=1.6): n = int(SR * d * 2); t = np.arange(n) / SR; return sum(a * np.sin(2 * PI * f * r * t) * np.exp(-t / (d * q)) for r, a, q in ((1, 1, .5), (2.0, .5, .35), (3.01, .28, .2), (5.4, .12, .08))) * np.minimum(1, t / .002)
def bed(a, b, x, k, f=.12, pan=0.): x = x * k; n = len(x); m = int(f * SR); x[:m] *= np.linspace(0, 1, m); x[-m:] *= np.linspace(1, 0, m); add(x, a, 1., pan)
def sea(a, b, k, lo=90, hi=900, f=.12): n = b - a; t = np.arange(int(SR * n)) / SR; [bed(a, b, noise(n, lo, hi) * (.55 + .45 * np.sin(2 * PI * t * .23 + p)), k, f, q) for p, q in ((1, -.6), (2.2, .6))]
def gull(t, k, pan): [add(sum(np.sin(2 * PI * h * np.cumsum(f_) / SR) / h for h in (1, 2, 3)) * hump(len(f_), .7), t + i * .24, k * (1 - .25 * i), pan) for i in range(3) for f_ in [np.interp(np.linspace(0, 1, int(SR * .19)), [0, .3, 1], [1150, 1650, 980 - 60 * i])]]

o = TL['burrow'] + .017; sea(0, TL['beach'], .11, 60, 700, .015)
for t, k in ((.521, .7), (1.207, .9), (1.893, .7)): add(thud(k, 44, .3, True), o + t, .95, .2); add(pour(.5, .012), o + t + .06, .22, -.1)
run(o + 2.44, TL['beach'], .7)
o = TL['beach']; sea(o, TL['under'], .06); run(o, o + 1.2); run(o + 2.8, o + 3.9); [add(thud(k), o + t, k * .75, p) for t, k, p in ((.512, .8, -.5), (1.152, .7, -.5), (1.792, .5, -.4), (2.432, .45, -.3), (3.072, .4, -.3))]
add(pour(.4, .10), o + 1.16, .6); add(whoosh(.22, 700, 5000), o + 1.14, .4)      # the skid
for i, t in enumerate(np.arange(1.40, 2.24, .121)): add(clack(), o + t, .55 * (1 if i % 2 else .8), .25 * (-1) ** i)
add(bloop(300, 620, .10), o + 1.36, .22); add(whoosh(.5), o + 2.20, .5); add(tap() * 1.6, o + 2.78, .8); add(clack(), o + 2.42, .6); add(clack(), o + 2.52, .5)
n = int(SR * .50); add(np.sin(2 * PI * np.cumsum(np.linspace(1500, 620, n)) / SR) * np.linspace(.2, 1, n) * hump(n, .5), o + 2.72, .10, .3); add(wood(270, .09), o + 3.22, .95, .35); add(thud(.5, 70, .1), o + 3.22, .95, .35); add(wood(250, .06), o + 3.53, .5, .4); add(wood(240, .05), o + 3.84, .3, .45); gull(o + .5, .035, -.6)
o = TL['wave']; run(o, o + .66); x = noise(.95, 70, 1800); add(x * np.linspace(.08, 1, len(x)) ** 2.2, o - .1, .55); add(splash(.9), TL['under'] - .05, .9)
o = TL['under']; d = TL['roll'] - o; bed(o, o + d, noise(d, 40, 260), .55, .1)
for t in np.concatenate([rs.uniform(.02, .5, 14), rs.uniform(1.32, 1.9, 16)]): f = rs.uniform(260, 900); add(bloop(f, f * 1.8, rs.uniform(.03, .08)), o + t, .11, rs.uniform(-.6, .6))
add(bloop(150, 230, .22), o + .82, .5, .2); add(bloop(210, 150, .18), o + 1.12, .45); add(whoosh(.28, 200, 1100), o + 1.40, .9, -.3); add(splash(.7, .9), TL['roll'] - .04, .7)
o = TL['roll']; sea(o, TL['run'], .06); run(o, o + .42, 1., .7); [add(whoosh(.46, 250, 2600), o + t, .55, p) for t, p in ((.42, -.3), (.90, .3))]; add(pour(1.1, .10, 1800, 7000), o + .42, .75); add(thud(.4, 80, .07), o + .46, .5); add(thud(.4, 80, .07), o + .95, .5)
def rattle(t, d, k, f=9.):
    for i in range(int(d * f * 2)): add(noise(.05, 3000, 11000) * env(int(SR * .05), .004, .014), t + i / f / 2, k * (.7 + .3 * (i % 2)), .3 * (-1) ** i)
rattle(o + 2.34, .4, .30); add(pour(.5, .05), o + 2.4, .4)
w = wave.open('assets/squirrel_run.wav'); q = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768.; n = min(len(q), int((TL['shake'] - TL['run'] + .06) * SR)); q = q[:n].copy(); q[-2400:] *= np.linspace(1, 0, 2400)[:, None]; i = int(TL['run'] * SR); L[i:i + n] += q[:, 0] * .95; R[i:i + n] += q[:, 1] * .95
o = TL['shake']; sea(o, TL['sole'] + 1.4, .05); run(o, o + .42); rattle(o + .55, 1.05, .5); add(pour(1.35, .12), o + .6, .7)
for i, t in enumerate((1.95, 2.12, 2.29, 2.46, 2.63)): (add(thud(.35, 130 + 12 * i, .04), o + t, .7, .2 * (-1) ** i), add(tap(.5), o + t, .7, .2 * (-1) ** i))
[add(thud(.6, 42, .3, True), o + t, .55, p) for t, p in ((.8, -.6), (1.7, .6), (2.9, -.6), (3.75, .6), (4.6, -.5))]; [add(clack(), o + t, .38, .4) for t in np.arange(2.98, 4.1, .15)]; gull(o + 3.4, .04, .5)
for i, s in enumerate(('again1', 'again2', 'again3')): d = TL[('again2', 'again3', 'sole')[i]] - TL[s]; add(thud(.9, 58 + 8 * i, .14), TL[s], .8); add(splash(.3), TL[s] + .02, .4); [add(whoosh(d / 4 * 1.3, 500, 5000), TL[s] + j * d / 4, .42, .5 * (-1) ** j) for j in range(1, 4)]; rattle(TL[s] + d * .76, d * .24, .5, 13)
o = TL['sole']; SL = o + 1.42; [(add(thud(.35, 130 + 12 * i, .04), o + t, .7, .2 * (-1) ** i), add(tap(.5), o + t, .7, .2 * (-1) ** i)) for i, t in enumerate((.08, .25, .42, .59))]; n = int(SR * .76); x = noise(.76, 35, 210) * np.linspace(0, 1, n) ** 1.6; add(x, o + .66, 1.3); add(noise(.30, 120, 900) * np.linspace(0, 1, int(SR * .30)) ** 3, SL - .30, .6)
add(thud(1.9, 34, .34), SL, 1.7, -.05); add(thud(1.2, 60, .22), SL + .003, .9, .1); add(np.convolve(noise(1.2, 2200, 9000) * (rs.rand(int(SR * 1.2)) > .993) * env(int(SR * 1.2), .05, .35), np.exp(-np.arange(160) / 30.), 'same'), SL + .06, .6); n = int(SR * 1.7); add(np.sin(2 * PI * 5200 * np.arange(n) / SR) * env(n, .05, .55), SL + .04, .022)
for t in (28.02, 28.62, 29.22): add(thud(.5, 52, .09, True), t, .15); add(thud(.4, 48, .08, True), t + .19, .11)      # a small heart
o = TL['ram']; sea(o + .3, TL['pool'], .035, 80, 600); add(noise(3.8, 250, 1300) * hump(int(SR * 3.8), 1), o + .5, .035); add(tap(.5), o + 3.3, .3, -.2); add(tap(.5), o + 3.5, .3, .2); add(whoosh(1.5, 200, 1800), o + 3.75, .30)
o = TL['high']; gull(o + .7, .03, -.5); gull(o + 2.7, .02, .6); add(whoosh(1.7, 1200, 6000), o + 1.75, .10); [add(bell(f, 1.4), o + 1.70 + i * .16, .05, .5 * (-1) ** i) for i, f in enumerate((1174.7, 1480., 1760., 2349.3))]
o = TL['pool']; [add(bloop(f, f * 1.7, .06), o + t, .22, p) for t, f, p in ((.05, 620, -.2), (.62, 800, .3), (1.32, 700, 0))]; [add(bell(f, 1.7), o + 2.25 + i * .28, .24, (-.3, 0, .3)[i]) for i, f in enumerate((587.3, 740., 880.))]; [add(clack(), o + t, .32, .35) for t in np.concatenate([np.arange(2.95, 4.35, .13)])]
o = TL['back']; add(thud(.5, 44, .3, True), o + .12, .5); sea(o, END, .11, 60, 700, .015)
S = np.stack([L[:N], R[:N]], 1); S /= np.abs(S).max(); S = np.tanh(S * 2.8) / np.tanh(2.8)

# ---- the score: pieces of two Lyria takes, laid on the picture. (take, from, reel time, length, loudness in dB, low-pass, fade in, fade out); the start snaps to the nearest hit
def load(i):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'assets/squirrel_score_%d.mp3' % i, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout; return np.frombuffer(p, '<i2').reshape(-1, 2).astype(float) / 32768.
TK = {1: load(1), 2: load(2)}
def snap(x, t, w=.24):
    a = int((t - w) * SR); m = x[max(0, a):int((t + w) * SR)].mean(1); h = 240; e = np.array([np.sqrt((m[i:i + 960] ** 2).mean()) for i in range(0, len(m) - 960, h)]); return max(0, a) / SR + (np.argmax(np.diff(np.log(e + 1e-3), prepend=np.log(e[0] + 1e-3))) * h) / SR
M = np.zeros((N + SR, 2)); CR = TL['beach'] + 1.30; HOP = TL['beach'] + 2.20
GAIN = {}
def lay(k, src, at, end, g=-15., lp=None, fi=.012, fo=.05, sn=True, gain=None):
    x = TK[k]; s = snap(x, src) if sn else src; q = x[int(s * SR):int((s + end - at) * SR)].copy(); a, b = int(fi * SR), int(fo * SR); q[:a] *= np.linspace(0, 1, a)[:, None]; q[-b:] *= np.linspace(1, 0, b)[:, None] ** .7
    if lp: q = np.stack([band(q[:, c], 20, lp) for c in (0, 1)], 1)
    g = gain or 10 ** (g / 20) / np.sqrt((q ** 2).mean()); GAIN[at] = g; i = int(at * SR); M[i:i + len(q)] += q * g; print('score take %d %.2f -> %.2f..%.2f  rms %.1f dB' % (k, s, at, end, 20 * np.log10(np.sqrt((q ** 2).mean()) * g + 1e-6))); return s
s0 = lay(1, 12.0, 0., TL['beach'], -17.5, fi=.002); a = lay(1, 17.0, TL['beach'], CR, -14.5); b = lay(1, 19.0, HOP, TL['under'], -14)
b2 = b + TL['under'] - HOP; lay(1, b2, TL['under'], TL['roll'], -17.5, 420, .05, .05, False); lay(1, b2 + TL['roll'] - TL['under'], TL['roll'], TL['run'], -15, sn=False)
lay(1, 80.0, TL['run'], TL['shake'], -13); lay(1, 5.0, TL['shake'], TL['shake'] + 2.86, -17); lay(1, 38.4, TL['shake'] + 2.86, TL['again1'], -13.5, fo=.03); lay(1, 98.6, TL['again1'], SL, -12.5, fo=.012)
lay(1, 107.6, TL['ram'] + .95, TL['high'] + .1, -20, fi=.5, fo=.5, sn=False); lay(1, 119.0, TL['high'] - .25, TL['pool'] + .8, -14.5, fi=.25, fo=1.6); lay(1, 109.8, TL['pool'] + .1, TL['back'], -18, fi=1., fo=.4, sn=False); lay(1, s0 - (END - TL['back'] - .02), TL['back'] + .02, END, fi=.03, fo=.002, sn=False, gain=GAIN[0.])      # runs straight into the first piece: the loop has no seam
M = M[:N]; mix = S * .80 + M * .82; mix = np.tanh(mix * 1.25) / np.tanh(1.25); mix *= .74 / np.abs(mix).max()      # about -13 LUFS
for nm, x in (('assets/squirrel_sfx.wav', S * .9), ('assets/squirrel_mix.wav', mix)): w = wave.open(nm, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)
for a, b in zip(list(TL)[:-2], list(TL)[1:-1]): i, j = int(TL[a] * SR), int(TL[b] * SR); print('%-7s %5.2f  sfx %6.1f  score %6.1f  mix %6.1f' % (a, TL[a], db(S[i:j] * .8), db(M[i:j] * .82), db(mix[i:j])))
