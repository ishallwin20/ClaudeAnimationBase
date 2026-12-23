# Sound for "The Ramayan without a single person" (reel/ramayan-objects): effects made in code on the exact hits of the eight
# shots, and the score cut from Lyria cues (assets/robj_cue_{a,b,c,d}.mp3), one cue a shot. Needs a Python with numpy, run
# from the repo root, e.g. Blender's: <Blender.app>/Contents/Resources/<v>/python/bin/python3.13 tools/robj_sfx.py
#   -> assets/robj_sfx.wav (effects alone), assets/robj_mix.wav (effects + score, 63 s)
import numpy as np, subprocess, wave
SR = 48000; T = 63.0; N = int(SR * T); r = np.random.RandomState(7); L = np.zeros(N); R = np.zeros(N)
S1, S2, S3, S4, S5, S6, S7, S8, CARD = 0, 7, 13.5, 20, 26, 32.5, 41, 49.5, 59   # the shots' starts
ss = lambda x: (lambda y: y * y * (3 - 2 * y))(np.clip(x, 0, 1)); ax = lambda d: np.arange(int(SR * d)) / SR


def filt(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4), len(x))


def add(x, at, g=1., pan=0.):
    i = int(at * SR); j = max(0, -i); i = max(0, i); m = min(len(x) - j, N - i)
    if m > 0: L[i:i + m] += x[j:j + m] * g * (1 - max(0, pan)); R[i:i + m] += x[j:j + m] * g * (1 + min(0, pan))


def nz(d, lo, hi): y = filt(r.randn(int(SR * d)), lo, hi); return y / (np.abs(y).max() + 1e-9)
def bell(f, d, dec=3.2): x = ax(d); return sum(a * np.sin(2 * np.pi * f * k * x + k) * np.exp(-x * (dec + k * 1.5)) for k, a in ((1, 1), (2.76, .7), (5.4, .45), (8.93, .28), (1.004, .8), (2.79, .5))) / 3
def boom(d=1.8, f=52, dec=3.): x = ax(d); return np.sin(2 * np.pi * (f * x + 26 * (1 - np.exp(-x * 9)) / 9)) * np.exp(-x * dec)
def tok(f, d=.25, dec=38): x = ax(d); return (np.sin(2 * np.pi * f * x) + .5 * np.sin(2 * np.pi * f * 2.41 * x) * np.exp(-x * 30)) * np.exp(-x * dec)
def bed(d, lo, hi, a, b, fi=.3, fo=.3, g=1., pan=0.): x = ax(b - a); y = nz(b - a, lo, hi) * ss(x / fi) * ss((b - a - x) / fo); add(y, a, g, pan)
def whoosh(d, lo, hi, pk=.5): x = ax(d) / d; e = np.where(x < pk, ss(x / pk), ss((1 - x) / (1 - pk))) ** 1.5; return (nz(d, lo, (lo + hi) / 2) * (1 - e * .6) + nz(d, (lo + hi) / 3, hi) * e) * e


def bird(at, g, pan, base=3200):
    for k in range(r.randint(2, 5)):
        d = r.uniform(.05, .13); x = ax(d); f = base * r.uniform(.85, 1.25); add(np.sin(2 * np.pi * (f * x + r.uniform(-1, 1) * 5200 * x * x + 30 * np.sin(2 * np.pi * 32 * x) / 32)) * np.sin(np.pi * x / d) ** 1.4, at + k * r.uniform(.10, .19), g * r.uniform(.5, 1), pan)


def flap(at, n, rate, g, pan=0.):
    for k in range(n): d = .075; add(nz(d, 220, 2400) * np.sin(np.pi * ax(d) / d) ** 1.2, at + k / rate + r.uniform(-.01, .01), g * (1 - .6 * k / n), pan + .1 * r.randn())


def splash(at, g, pan=0.):
    x = ax(2.6); add(boom(1.7, 44, 2.6), at, .85 * g, pan * .4); add(nz(2.6, 90, 1500) * np.exp(-x * 2.6) * ss(x / .02), at, .75 * g, pan); add(nz(2.6, 1200, 9000) * np.exp(-x * 1.9) * ss(x / .10), at + .03, .34 * g, -pan)
    for k in range(60): add(tok(r.uniform(700, 2600), .05, 90), at + .35 + r.rand() ** 1.5 * 1.6, .035 * g * r.rand(), r.uniform(-.8, .8))


# ---------------------------------------------------------------- 1 the bow
TB = 3.55
bed(0, 900, 6500, 0, TB, .02, .06, .030); bed(0, 1500, 9000, 0, TB, .02, .06, .018, .5)          # the fountains
for at, p in ((.15, -.6), (.75, .5), (1.25, -.3), (1.9, .7), (2.5, -.7)): bird(at, .045, p)
flap(.05, 7, 10, .05, -.5); flap(1.2, 5, 10, .04, .3)
def creak(a, b, f0, f1, g):   # wood under load: stick-slip pulses through the bow's own resonances
    t = a
    while t < b:
        q = (t - a) / (b - a); x = ax(.055); y = sum(k * np.sin(2 * np.pi * f * (1 + .25 * q) * x + r.rand() * 6) * np.exp(-x * d) for f, k, d in ((310, 1, 70), (560, .8, 90), (1130, .5, 130), (2150, .3, 190))); add(y, t, g * (.35 + .65 * q) * r.uniform(.6, 1), -.15); t += 1 / (f0 + (f1 - f0) * q ** 1.5) * r.uniform(.8, 1.25)
creak(.5, 1.05, 24, 34, .045); creak(1.5, 2.2, 22, 40, .06); creak(2.55, 3.30, 26, 74, .10)
add(bell(2350, 1.6, 4), 3.22, .06, -.2); add(whoosh(1.0, 200, 3000, .92), 2.32, .10)
x = ax(3.6); add(boom(2.6, 40, 1.7), TB, 1.0); add(boom(1.2, 78, 5), TB, .5); add(nz(.5, 400, 9000) * np.exp(-ax(.5) * 22), TB, 1.0); add(nz(3.6, 28, 190) * np.exp(-x * .95) * (.7 + .3 * np.sin(x * 9 + 2 * np.sin(x * 5))) * ss(x / .03), TB, .95); add(nz(3.6, 150, 1400) * np.exp(-x * 2.0) * ss(x / .02), TB, .42)
for k in range(5): add(tok(r.uniform(260, 700), .12, 55), TB + .012 * k + .01 * r.rand(), .5, r.uniform(-.5, .5))
x = ax(.8); add(np.sin(2 * np.pi * (150 * x - 60 * x * x)) * np.exp(-x * 5) * np.sin(2 * np.pi * 23 * x) ** 2, TB + .02, .18, .4)      # the string lets go
for k in range(120): add(tok(r.uniform(1500, 5200), .05, 110), TB + .15 + 2.0 * r.rand() ** 1.6, .045 * r.rand(), r.uniform(-.9, .9))      # splinters, jasmine buds
flap(TB + .15, 26, 15, .10, -.3); flap(TB + .22, 24, 17, .09, .4)
add(whoosh(2.4, 60, 700, .35), 4.2, .13); add(np.sin(2 * np.pi * (92 * ax(2.6) - 9 * ax(2.6) ** 2)) * np.sin(np.pi * ax(2.6) / 2.6) ** 2, 4.1, .11)       # the day goes
bed(0, 180, 1100, 5.2, 7.6, .8, .6, .020)
# ---------------------------------------------------------------- 2 the padukas
add(nz(.16, 500, 4200) * np.exp(-ax(.16) * 26), S2 + 1.25, .07); add(tok(430, .2, 26), S2 + 1.25, .035)
for k, at in enumerate((1.42, 2.40, 3.76)): add(whoosh(1.15, 380, 4600, .5), S2 + at, (.032, .055, .055)[k], (.6, -.3, .3)[k])                               # the chowrie, back and forth
bed(0, 90, 420, S2, S3, .8, .8, .022); add(whoosh(1.5, 90, 900, .9), S3 - 1.5, .10); add(bell(1318, 2.2, 3), S3 - .06, .05)
# ---------------------------------------------------------------- 3 the golden deer
bed(0, 300, 2600, S3, S4 - 1.2, .4, .5, .016)
for at, p in ((.5, .6), (1.3, -.6), (2.4, .3), (3.0, -.5)): bird(S3 + at, .030, p, 2700)
def rustle(d, g=9): x = ax(d); return filt(r.randn(len(x)) * (r.rand(len(x)) > .6), 900, 6500) * np.exp(-x * g)
add(rustle(.55, 7), S3 + 2.50, .32, -.1); add(tok(150, .2, 30), S3 + 2.52, .12); add(rustle(.3, 12), S3 + 2.72, .16, .2)
add(whoosh(.16, 700, 5000, .3), S3 + 3.55, .05, .3); add(whoosh(.22, 700, 6000, .3), S3 + 3.88, .08, .3)                                  # the ear flicks
for k in range(9): add(boom(.22, 70, 22), S3 + 5.0 + .095 * k * (1 + .02 * k), .42 * (1 - k / 11), -.3 + .1 * k); add(rustle(.2, 14), S3 + 5.0 + .095 * k, .22 * (1 - k / 11), -.3 + .1 * k)
add(whoosh(1.1, 250, 6500, .22), S3 + 4.92, .26, .2)
for k in range(26): add(bell(r.choice([1760, 2093, 2349, 2794, 3520, 4186]), 1.6, 4.5), S3 + 5.25 + 1.9 * r.rand(), .016 + .012 * r.rand(), r.uniform(-.9, .9))     # its spots stay, as stars
add(whoosh(1.05, 500, 7000, .86), S3 + 5.25, .13)                                                                                       # they swirl in and make one pearl
for k in range(22): u = k / 22; add(bell(1568 * 2 ** (u * 1.5), .7, 8), S3 + 5.62 + .60 * u ** .8, .010 + .014 * u, .7 * np.sin(k * 1.9) * (1 - u))
add(bell(1046.5, 3.2, 1.7), S3 + 6.22, .085); add(bell(2093, 2.4, 2.4), S3 + 6.23, .035)
# ---------------------------------------------------------------- 4 Sita's jewels
add(tok(1900, .06, 80), S4 + .62, .05); add(bell(2637, 1.6, 3.4), S4 + .62, .045, .1)                                                   # it settles under the ruby
bed(0, 160, 1500, S4, S5, .8, .25, .036, -.2); bed(0, 400, 2600, S4, S5, 1., .25, .018, .4)
for k in range(46): add(bell(r.uniform(2300, 6200), .9, 7), S4 + 5.6 * r.rand(), .010 + .022 * r.rand() ** 2, r.uniform(-.9, .9))
for k in range(3): add(whoosh(.95, 45, 520, .45), S4 + .85 + .82 * k, .26 * (.7, 1, .7)[k], (-.5, 0, .5)[k])                               # vast wings
add(boom(2.4, 38, 1.4) * ss(ax(2.4) / .5), S4 + 1.3, .22); flap(S4 + 2.7, 12, 7.5, .05, .4)                                             # the silk
for k in range(34): u = k / 34; add(bell(3900 + 500 * np.sin(k), .35, 14), S4 + 3.9 + 2.1 * u, .012 + .022 * u, .3 - .3 * u)                   # the anklet turning
# ---------------------------------------------------------------- 5 the anklet
def ghung(at, g, n=5):
    for k in range(n): add(bell(r.uniform(3300, 5600), .5, 9), at + .025 * r.rand(), g * r.uniform(.4, 1), r.uniform(-.4, .4))
for at, g in ((.34, .10), (.68, .07)): ghung(S5 + at, g, 8); add(tok(520, .12, 40), S5 + at, 1.2 * g); add(bell(1180, 1.2, 5), S5 + at, .5 * g)
t = .72
while t < 1.55: ghung(S5 + t, .030, 2); t += .052 + .03 * r.rand()
t = 1.55; dt = .16                                                                                                                       # it topples and rings down, faster and faster
while t < 3.0: q = (t - 1.55) / 1.45; ghung(S5 + t, .050 * (1 - .6 * q), 3); add(bell(1420, .5, 9), S5 + t, .030 * (1 - .7 * q)); t += dt; dt = max(.024, dt * .885)
add(bell(1180, 3., 2.2), S5 + 3.0, .030); bed(0, 200, 1500, S5, S6, .2, .5, .018)
x = ax(.16); add(np.sin(2 * np.pi * (620 * x + 2600 * x * x)) * np.exp(-x * 26), S5 + 4.55, .16); add(bell(1760, 3.4, 1.8), S5 + 4.56, .055); ghung(S5 + 4.57, .018, 3)     # one tear
for k in range(26): u = k / 26; add(bell(880 * 2 ** (u * 1.584), 1.1, 5), S5 + 5.16 + .84 * u, .010 + .016 * u, .6 * (-1) ** k * np.sin(np.pi * u))      # the glow runs round the hoop both ways
for k in range(9): ghung(S5 + 5.12 + .085 * k, .030 * (1 - k / 9), 3)                                                                    # its bells draw in and fall silent
add(whoosh(1.5, 180, 3600, .6), S5 + 5.05, .10); add(bell(1318.5, 3.0, 1.8), S5 + 6.06, .075); add(bell(659.3, 3.0, 1.5), S5 + 6.06, .05)          # the plate opens: Ram's ring
# ---------------------------------------------------------------- 6 the ring, then fire
CUT = S6 + 3.75
for f0, p, rate, g in ((4300, -.5, 2.1, .010), (4850, .5, 1.7, .008)): x = ax(3.7); add(np.sin(2 * np.pi * f0 * x) * (np.sin(2 * np.pi * 28 * x) > 0) * np.clip(np.sin(2 * np.pi * rate * x + p * 4), 0, 1) ** 2 * ss(x / .4) * ss((3.7 - x) / .1), S6, g, p)
add(whoosh(.7, 400, 3800, .8), S6 + .05, .05)
for at, g in ((.72, 1), (1.30, .55), (1.62, .3)): add(bell(1480 + 90 * g, 2.4), S6 + at, .24 * g); add(rustle(.6), S6 + at, .26 * g, -.2)
x = ax(3.75); add(nz(3.75, 250, 2600) * np.exp(-(3.75 - x) * 3.0), S6, .30)
add(boom(1.9, 46, 2.4), CUT, .85); add(nz(1.2, 90, 1500) * np.exp(-ax(1.2) * 3.5) * ss(ax(1.2) / .03), CUT, .7)
x = ax(S7 - CUT + 1.1); e = ss(x / .15) * (.65 + .5 * ss((x - 1.2) / 2)) * ss((S7 - CUT + 1.1 - x) / 1.75); add(nz(len(x) / SR, 45, 520) * e, CUT, .55); add(nz(len(x) / SR, 500, 3400) * e, CUT, .13)
for k in range(230): d = int(SR * r.uniform(.003, .018)); add(r.randn(d) * np.exp(-np.arange(d) / d * 5), CUT + r.rand() * 4.7, r.uniform(.03, .16) * r.rand(), r.uniform(-.8, .8))
for at, g in ((1.3, .5), (2.0, .42), (2.9, .55), (3.8, .5)): add(boom(1.6, 46), CUT + at, g); add(nz(.9, 80, 1100) * np.exp(-ax(.9) * 4) * ss(ax(.9) / .05), CUT + at, .34, r.uniform(-.4, .4))
x = ax(1.0); add(nz(1.0, 60, 700) * ss(x / .85) ** 1.5 * ss((1.0 - x) / .12), CUT - .85, .42); add(nz(1.0, 600, 4200) * ss(x / .85) ** 1.5 * ss((1.0 - x) / .12), CUT - .85, .11)      # it catches: small flames first
for k in range(46): d = int(SR * r.uniform(.003, .014)); add(r.randn(d) * np.exp(-np.arange(d) / d * 5), CUT - .82 + .82 * r.rand() ** .6, r.uniform(.02, .10) * r.rand(), r.uniform(-.5, .5))
# ---------------------------------------------------------------- 7 the bridge
add(whoosh(2.0, 90, 1500, .5), S7 - .72, .11); bed(0, 420, 3600, S7 - .35, S7 + 1.7, 1.2, .2, .030)               # straight back over the water: the fire falls away, the sea comes up
bed(0, 60, 420, S7 - .5, S7 + 1.65, 1.1, .15, .075); bed(0, 80, 900, S7 + 1.45, S8 + 1.2, .15, 1.2, .085); bed(0, 900, 6000, S7 + 1.45, S8 + .6, .15, 1., .024, .4)
add(whoosh(.42, 60, 900, .85), S7 + 1.38, .32)
for at, g, p in ((1.79, 1., -.1), (2.52, .72, .5), (3.22, 1., 0)): splash(S7 + at, g, p)
for k in range(17): u = k / 17; splash(S7 + 3.85 + 3.2 * u ** .85, .30 * (1 - .72 * u) * r.uniform(.7, 1.1), r.uniform(-.7, .7))                                    # the rest of the line, further and further below
add(whoosh(3.2, 120, 1600, .5), S7 + 3.8, .13)
# ---------------------------------------------------------------- 8 the padukas again
bed(0, 250, 1800, S8 + .4, S8 + 9.2, 1., .8, .013)
for at, p in ((1.0, .6), (1.6, -.6), (2.2, .4), (2.8, -.4), (7.6, .6), (8.3, -.5), (8.9, .3)): bird(S8 + at, .034, p, 2900)
flap(S8 + .7, 10, 6, .035, .6); flap(S8 + 1.5, 9, 6.5, .030, -.6)                                                                      # the flags
add(rustle(.7, 5), S8 + 4.15, .07, -.2); add(rustle(.6, 6), S8 + 5.35, .06, .2)
for at, f in ((5.1, 168), (6.35, 158)): add(tok(f, .4, 17), S8 + at, .40); add(tok(f * 3.1, .15, 40), S8 + at, .12); add(boom(.5, 60, 9), S8 + at, .16); add(rustle(.35, 10), S8 + at + .01, .10)
add(bell(660, 5., .9), S8 + 6.50, .11); add(bell(990, 4., 1.2), S8 + 6.52, .05, .3)
add(bell(880, 4., 1.1), CARD + .15, .06)
# the quiet shots are ridden up so the small sounds tell their part over the score
G = [(0, 1.3), (3.40, 1.3), (3.50, 1), (6.4, 1), (7.2, 3.0), (13.0, 3.0), (13.6, 2.6), (18.35, 2.6), (18.5, 1.25), (19.6, 1.6), (20.3, 2.4), (25.9, 2.4), (26.1, 2.7), (32.2, 2.7), (32.7, 2.3), (35.9, 1.5), (36.2, 1), (41.2, 1), (41.6, 2.0), (42.3, 1.6), (42.7, 1), (49., 1), (50.2, 2.0), (63, 2.0)]
sfx = np.stack([L, R], 1) * np.interp(np.arange(N) / SR, [a for a, _ in G], [b for _, b in G])[:, None]


# ================================================================ the score
def load(p): raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
CU = {k: load('assets/robj_cue_%s.mp3' % k) for k in 'abcd'}
def onset(x, near, w=.35):   # the strongest attack around a time, so a cue starts on its own beat
    m = np.abs(x.mean(1)); h = 480; e = m[:len(m) // h * h].reshape(-1, h).mean(1); d = e[2:] - e[:-2]; a, b = max(0, int((near - w) * 100)), int((near + w) * 100); return (a + int(np.argmax(d[a:b]))) / 100.
mus = np.zeros((N, 2))
def cue(k, src, at, dur, db, fi=.03, fo=.1, snap=False):
    x = CU[k]
    if snap: s0 = src; src = onset(x, src); print('cue %s snapped %.2f -> %.2f' % (k, s0, src))
    y = x[int(src * SR):int((src + dur) * SR)].copy(); y *= 10 ** (db / 20) / (np.sqrt((y ** 2).mean()) + 1e-9); q = np.arange(len(y)) / SR; y *= (ss(q / fi) * ss((len(y) / SR - q) / fo))[:, None]; i = int(at * SR); m = min(len(y), N - i); mus[i:i + m] += y[:m]
cue('a', 16.0, 0, 3.32, -17, .004, .05, True)                          # the bright court; it stops dead before the break
cue('b', 1.0, 4.9, 8.5, -21, 1.2, .8)                                  # the home theme alone, over the padukas
cue('c', .5, 13.45, 3.97, -20, .15, .06)                               # the deer; it stops when the ear flicks
cue('c', 12.0, 19.0, 7.1, -18.5, 1.3, .5)                              # the jewels fall
cue('b', 9.35, 27.7, 4.7, -23, .4, .6)                                 # the theme again, for the tear
cue('c', 54.6, 32.45, 3.80, -18, 1.4, .04)                             # the ring begins to glow
cue('d', .0, 36.25, 5.75, -14.5, .003, 1.5, True)                      # fire; it falls away with the city
cue('d', 25.6, 42.78, 8.6, -14.5, .004, 1.2, True)                     # the bridge
cue('b', 18.9, 49.9, 3.6, -23, .9, 1.0)                                # sunrise, waiting; then real silence before the feet
cue('b', 50.35, 55.80, 7.2, -15, .35, .3)                              # home
mix = sfx * .95 + mus * 1.0; mix = np.tanh(mix * 1.15) / 1.15; fade = ss((T - np.arange(N) / SR) / .35)[:, None]
def save(p, x):
    x = x * fade; f = wave.open(p, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); f.close()
save('assets/robj_sfx.wav', sfx / max(1, np.abs(sfx).max() / .95)); save('assets/robj_mix.wav', mix / np.abs(mix).max() * .95)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)
print('sec  sfx mus mix'); print('\n'.join('  '.join('%2d %4.0f %4.0f %4.0f' % (s, db(sfx[s * SR:(s + 1) * SR]), db(mus[s * SR:(s + 1) * SR]), db(mix[s * SR:(s + 1) * SR])) for s in range(a, min(a + 4, 63))) for a in range(0, 63, 4)))
