# tools/narasimha_sfx.py: the whole sound of reel/narasimha-pillar: synthesised effects + a Lyria score cut to the picture -> assets/narasimha_mix.wav (and _sfx.wav).
# Run it with Blender's own Python, which has numpy (after tools/narasimha_cut.py, whose out/nara_bl/tl.json holds the time of every shot):
#   /Applications/Blender.app/Contents/Resources/5.3/python/bin/python3.13 tools/narasimha_sfx.py
import numpy as np, wave, os, json, subprocess
SR = 48000; TL = json.load(open('out/nara_bl/tl.json')); END = TL['end']; N = int(SR * END); rs = np.random.RandomState(4); L = np.zeros(N + SR * 3); R = np.zeros(N + SR * 3); T = np.arange(N) / SR; PI = np.pi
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
def whoosh(d, lo=300, hi=3200): x = noise(d, lo, hi); return x * hump(len(x))
def wood(f, d=.05): n = int(SR * .2); t = np.arange(n) / SR; return (np.sin(2 * PI * f * t) + .5 * np.sin(2 * PI * f * 2.7 * t)) * env(n, .0008, d) + noise(.2, 1500, 7000)[:n] * env(n, .0004, .004) * .8
def pour(d, dens=.03, lo=2600, hi=9500): x = noise(d, lo, hi) * (rs.rand(int(SR * d)) < dens); return np.convolve(x, np.exp(-np.arange(120) / 22.), 'same') * hump(len(x), .8)
def bell(f, d=1.6): n = int(SR * d * 2); t = np.arange(n) / SR; return sum(a * np.sin(2 * PI * f * r * t) * np.exp(-t / (d * q)) for r, a, q in ((1, 1, .5), (2.0, .5, .35), (3.01, .28, .2), (5.4, .12, .08))) * np.minimum(1, t / .002)
def bed(a, b, x, k, f=.12, pan=0.): x = x * k; n = len(x); m = int(f * SR); x[:m] *= np.linspace(0, 1, m); x[-m:] *= np.linspace(1, 0, m); add(x, a, 1., pan)
def grind(d, k=1.):                # stone dragged over stone: low noise, torn into grains
    n = int(SR * d); t = np.arange(n) / SR; g = .45 + .55 * np.abs(band(rs.normal(size=n), 8, 46)) * 9; return np.tanh((band(rs.normal(size=n), 45, 340) * 2.2 + band(rs.normal(size=n), 500, 2600) * .5) * np.clip(g, 0, 2.4)) * hump(n, .5) * k
def crackle(d, dens, lo=900, hi=8000, dec=60.): n = int(SR * d); return np.convolve(noise(d, lo, hi)[:n] * (rs.rand(n) < dens), np.exp(-np.arange(400) / dec), 'same')
def roar(d, f0=(70, 118, 96, 58), k=1., rough=.7, seed=1):      # a lion bigger than a hall: a torn voice through a wide throat
    n = int(SR * d); t = np.arange(n) / SR; q = np.linspace(0, 1, len(f0)); f = np.interp(t / d, q, f0) * (1 + .05 * band(rs.normal(size=n), 3, 18) * 12); ph = 2 * PI * np.cumsum(f) / SR; v = sum(np.sin(ph * h + h) / h ** .75 for h in range(1, 22)); v = v * (1 - rough * .5 + rough * .5 * np.sin(ph / 2)) * (1 + .5 * np.sin(2 * PI * 27 * t + 3 * np.sin(2 * PI * 2.2 * t)))
    b = noise(d, 120, 3200)[:n] * (1 + .8 * np.sin(2 * PI * 31 * t)); x = v * .5 + b * 2.2; op = np.interp(t / d, (0, .12, .4, 1), (.4, 1, 1, .2)); y = band(x, 50, 190) * 1.1 + band(x, 260, 620) * 1.3 * op + band(x, 800, 1500) * .9 * op ** 2 + band(x, 2000, 3600) * .35 * op ** 2; return np.tanh(y * 1.1) * np.minimum(1, t / .07) * np.minimum(1, (d - t) / (d * .45)) ** 1.3 * k
def far(x, d=1.6, k=.35):          # the hall answers
    n = int(SR * d); ir = rs.normal(size=n) * np.exp(-np.arange(n) / SR / (d * .25)); ir = band(ir, 80, 3200); m = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m); y *= np.abs(x).max() / (np.abs(y).max() + 1e-9); z = np.zeros(m); z[:len(x)] = x; return z + y * k

HIT = TL['strike'] + 2.3 - 4 / 24
def heart(t, k=1.): add(thud(.8, 44, .22, True), t, .8 * k); add(thud(.6, 40, .18, True), t + .26, .5 * k)
# inside the stone: our heart, the lamps outside, a little grit
bed(0, HIT, noise(HIT, 38, 180), .13, .02); bed(0, HIT, noise(HIT, 300, 1400), .012, .02)
for i in range(12):
    t = .285 + 1.14 * i - 14 / 24
    if t > 0 and t < TL['strike']: heart(t, .9)
heart(TL['back'] + .285, .9); bed(TL['back'] - .25, END, noise(END - TL['back'] + .25, 38, 180), .13, .02)
add(crackle(1.2, .0016), 1.7, .5, -.4); add(crackle(.8, .0016), 3.5, .4, .5); [add(bell(f, 1.1), TL['yes'] + 1.55 + i * .14, .055, .2) for i, f in enumerate((1108.7, 1661.2))]
# he walks up, he swings
o = TL['strike'] - 4 / 24
for i, t in enumerate((.35, .69, 1.03, 1.36)): add(far(thud(.9, 58, .14), .7, .25), o + t, .40 + .12 * i, .3 * (-1) ** i); add(rs.normal(size=10) * 0, 0); add(bell(2217 + 130 * i, .10), o + t + .01, .05, .3 * (-1) ** i)
add(whoosh(.55, 90, 900), o + 1.62, .5); add(whoosh(.26, 300, 4200), o + 2.08, 1.1)
add(far(thud(2.4, 33, .40), 1.8, .4), HIT, 1.9); add(thud(1.4, 74, .16), HIT + .002, 1.1); add(crackle(1.1, .02, 1200, 9000) * env(int(SR * 1.1), .002, .30), HIT, 1.5); n = int(SR * 2.4); add(np.sin(2 * PI * 3100 * np.arange(n) / SR) * env(n, .03, .7), HIT + .02, .018)
# something wakes: cracks run through the stone, a growl comes up from nowhere, the lamps go out pair by pair
o = TL['wake']; d = TL['grip'] - o; bed(o, o + d + 1.2, noise(d + 1.2, 28, 120) * np.linspace(.3, 1, int(SR * (d + 1.2))), .55, .25)
for t in (.05, .32, .75, 1.3, 1.9, 2.5, 2.9): add(crackle(.32, .03, 700, 7000, 40.) * env(int(SR * .32), .002, .09), o + t, 1.3 * rs.uniform(.6, 1), rs.uniform(-.8, .8)); add(thud(.5, 90, .05), o + t, .4, rs.uniform(-.6, .6))
add(far(roar(2.9, (38, 52, 66, 60), .7, .9), 2., .6), o + .45, .75); [add(whoosh(.34, 200, 1500), o + 1.15 + .22 * i, .45, (-.4, .4, 0)[i]) for i in range(3)]
# hands on the stone: three heaves
o = TL['grip'] - 2 / 24; bed(o, TL['burst'], noise(TL['burst'] - o, 28, 110), .42, .2)
for t, p in ((.62, -.4), (.70, .4)): add(whoosh(.5, 120, 900), o + t - .2, .35, p)
for t, p in ((1.66, -.5), (1.74, .5)): add(tap(.5), o + t, 1.1, p); add(tap(.8), o + t + .03, .9, p); add(thud(.5, 80, .07), o + t, .8, p)
for t, L_, k in ((1.9, .62, .6), (2.8, .6, .8), (3.68, 1.56, 1.2)): add(grind(L_), o + t, k); add(pour(L_ + .4, .05, 1500, 8000), o + t + .1, .7 * k); add(roar(L_ + .1, (52, 60, 70), .6, .9), o + t, .55 * k)
# out
o = TL['burst']; add(thud(2.6, 30, .55), o, 2.1); add(thud(1.2, 62, .25), o, 1.2); add(crackle(1.6, .03, 400, 8000, 90.) * env(int(SR * 1.6), .002, .45), o, 1.7); add(far(roar(2.7, (74, 128, 112, 84, 52), 1., .75), 2.2, .5), o + .18, 1.5)
for i in range(16): t = .45 + rs.rand() * 1.1; add(thud(.5, rs.uniform(70, 130), .05), o + t, rs.uniform(.3, .75), rs.uniform(-.9, .9))
for i in range(26): t = .9 + i * .115; add(tap(.6), o + t, .30 * (1 - i / 34), rs.uniform(-.8, .8))
for i in range(4): add(far(thud(1., 42, .2, True), .8, .3), o + 1.3 + i * 1.05, .75, .3 * (-1) ** i)
add(whoosh(.4, 90, 1100), o + 2.62, .8); add(far(thud(1.8, 48, .26), 1.8, .5), o + 3.0, 1.6); add(wood(150, .12), o + 3.0, 1.2, -.2); add(wood(128, .14), o + 3.03, 1.2, .2); add(bell(311, .5), o + 3.01, .16)
# the shadow climbs; then nothing at all
o = TL['door']; d = TL['dark'] - o; bed(o, o + d, noise(d, 30, 130) * np.linspace(.25, 1, int(SR * d)) ** 1.5, .9, .004); add(roar(d - .05, (40, 46, 58, 72), .8, .95) * np.linspace(.4, 1.5, int(SR * (d - .05))), o + .05, .8)
for i in range(5): heart(o + .15 + i * .56, .5 + .1 * i)
for i in range(5): x = whoosh(.34, 500, 2600); add(x, o + .2 + i * .5, .10, .25)
add(whoosh(.5, 200, 5000) * np.linspace(0, 1, int(SR * .5)) ** 2, TL['dark'] - .5, 1.2)
DEAD = (TL['dark'] + .02, TL['walk'] + .12)
# a small boy on a stone floor
o = TL['walk']; bed(o + .1, TL['back'], noise(TL['back'] - o - .1, 160, 700), .018, .9)
for i in range(13):
    t = .5 + i * .4
    if t < 5.5: k = .55 + .55 * i / 13; add(far(band(tap(.35), 80, 1800), .9, .5), o + t, k, .12 * (-1) ** i); add(bell(2960 + 60 * (i % 3), .12), o + t + .02, .022 + .024 * i / 13, .12 * (-1) ** i)
for t, a in ((1.0, .10), (2.7, .08), (4.4, .055)): add(noise(1.3, 110, 620) * hump(int(SR * 1.3), 1.4), o + t, a)       # his breath, slowing
o = TL['bless']; add(noise(1.5, 110, 520) * hump(int(SR * 1.5), 1.4), o + .2, .05); add(whoosh(1.2, 160, 1100), o + .15, .12, .4)
for i in range(5): n = int(SR * .16); add(noise(.16, 2600, 9000)[:n] * hump(n, 1) + np.sin(2 * PI * np.linspace(3800, 2500, n) * np.arange(n) / SR) * hump(n, 1) * .12, o + 1.25 + i * .13, .20, .5 - .2 * i)      # the claws go in
add(whoosh(1.1, 160, 900), o + 1.95, .09, .2); add(band(tap(.3), 80, 1100), o + 3.0, .5); [add(bell(f, 2.2), o + 3.05 + i * .17, .07, (-.4, .4, 0, .2)[i]) for i, f in enumerate((554.4, 830.6, 1108.7, 1396.9))]; heart(o + 3.35, .35); heart(o + 4.55, .45)
S = np.stack([L[:N], R[:N]], 1); S /= np.abs(S).max(); S = np.tanh(S * 2.6) / np.tanh(2.6); i, j = int(DEAD[0] * SR), int(DEAD[1] * SR); S[i:j] = 0

# ---- the score: pieces of one Lyria take, laid on the picture: lay(from, reel time, end, loudness in dB)
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'assets/narasimha_score_1.mp3', '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout; X = np.frombuffer(p, '<i2').reshape(-1, 2).astype(float) / 32768.
M = np.zeros((N + SR, 2)); GAIN = {}
def lay(src, at, end, g=-15., fi=.02, fo=.06, gain=None, hp=0):
    q = X[int(src * SR):int((src + end - at) * SR)].copy(); q = np.stack([band(q[:, c], hp, 16000) for c in (0, 1)], 1) if hp else q; a, b = int(fi * SR), int(fo * SR); q[:a] *= np.linspace(0, 1, a)[:, None]; q[-b:] *= np.linspace(1, 0, b)[:, None]; g = gain or 10 ** (g / 20) / np.sqrt((q ** 2).mean()); GAIN[at] = g; i = int(at * SR); M[i:i + len(q)] += q * g; print('score %.2f -> %.2f..%.2f' % (src, at, end))
S0 = 4.6; lay(S0, 0., HIT, -16.5, fi=.002, fo=.03); up = 76. - (TL['burst'] - .02)
lay(up + HIT + .9, HIT + .9, TL['burst'] + .05, -19, fi=.9, fo=.06); lay(76.0, TL['burst'] - .02, TL['dark'] + .02, -13.5, fo=.02)
lay(111.3, TL['walk'] + .75, TL['walk'] + 5.55, -20, fi=.25, fo=.5, hp=230); lay(122.2, TL['walk'] + 5.2, TL['bless'] + 2.95, -20.5, fi=.35, fo=.45, hp=230); lay(115.9, TL['bless'] + 2.75, TL['back'] + .12, -16, fi=.35, fo=.5); lay(S0 - (END - TL['back']), TL['back'], END, fi=.25, fo=.002, gain=GAIN[0.])      # runs straight into the first piece: the loop has no seam
M = M[:N]; mix = S * .80 + M * .85; mix = np.tanh(mix * 1.25) / np.tanh(1.25); mix *= .80 / np.abs(mix).max()
for nm, x in (('assets/narasimha_sfx.wav', S * .9), ('assets/narasimha_mix.wav', mix)): w = wave.open(nm, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)
for a, b in zip(list(TL)[:-2], list(TL)[1:-1]): i, j = int(TL[a] * SR), int(TL[b] * SR); print('%-7s %5.2f  sfx %6.1f  score %6.1f  mix %6.1f' % (a, TL[a], db(S[i:j] * .8), db(M[i:j] * .85), db(mix[i:j])))
