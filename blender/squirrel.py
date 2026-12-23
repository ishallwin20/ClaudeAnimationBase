# blender/squirrel.py: "POV: you're the SMALLEST builder of Ram Setu" (reel/squirrel-setu). Seen through the squirrel's eyes; 1 unit = 10 cm.
#   blender -b --factory-startup -P blender/squirrel.py -- --shot=run --stills=0,1.5,2.6 --pct=30 --spp=10 --out=out/squ_bl/run
#   blender -b --factory-startup -P blender/squirrel.py -- --shot=run --frames=0:5 --out=out/squ_bl/run_plates       (--part=0/2 renders every second frame)
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector as V, Euler, Matrix
from rk import core, mats, macro as M, squirrel as SQ, setu, shore as SH, avatar_ram
from rk.core import A, FPS
ss = lambda x, a=0., b=1.: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., (x - a) / (b - a)))); bump = lambda t, t0, k=7., w=34.: math.exp(-(t - t0) * k) * math.sin((t - t0) * w) if t > t0 else 0.
SHOTS = {}
def shot(name, end):
    def d(fn): SHOTS[name] = (end, fn); return fn
    return d
def morning(rot=0, sky=.85, sun=4.8, az=212, el=24):
    bg, mp = M.hdri('kloofendal_48d_partly_cloudy_puresky', sky, rot); s = core.Sun(.7); s(0, az, el, sun, col=(1, .83, .60)); return s


class Path:
    """Where the squirrel's head goes: y from a speed profile, x from keys, z over the real stones."""
    def __init__(self, C, speed, xs, leaps, end, dt=1 / 240):
        self.dt = dt; t = np.arange(0, end + .3, dt); v = np.interp(t, [a for a, _ in speed], [b for _, b in speed]); self.y = np.concatenate([[0], np.cumsum(v[:-1] * dt)]); kx = np.array(xs, float); self.x = np.interp(t, kx[:, 0], kx[:, 1]); k = np.exp(-np.linspace(-2, 2, 61) ** 2); k /= k.sum(); self.x = np.convolve(np.pad(self.x, 30, 'edge'), k, 'valid')
        h = np.max([C.z(self.x + a, self.y) for a in (-.45, 0, .45)], 0); ok = h > -2.6; self.edges = [(float(t[i]), float(t[j])) for i, j in zip(np.nonzero(ok[:-1] & ~ok[1:])[0], np.nonzero(~ok[:-1] & ok[1:])[0] + 1) if t[j] - t[i] > .12] if ok[0] else []; h = np.interp(t, t[ok], h[ok]); w = 34; h = np.array([h[max(0, i - w // 2):i + w].max() for i in range(len(h))])      # stay above what is coming
        for a, b, up in leaps:
            i, j = int(a / dt), int(b / dt); q = np.linspace(0, 1, j - i); h[i:j] = h[i - 1] + (h[j + 8] - h[i - 1]) * q + 4 * up * q * (1 - q)
        k = np.exp(-np.linspace(-2, 2, 25) ** 2); k /= k.sum(); self.t = t; self.C = C; self.z = np.convolve(np.pad(h, 12, 'edge'), k, 'valid')
    def check(self, eye=.8, end=None):
        """Print where the lens would touch stone (within half a unit ahead or beside)."""
        zc = self.z + eye; g = np.max([self.C.z(self.x + a, self.y + b) for a in (-.4, 0, .4) for b in (0, .35, .7)], 0); bad = self.t[(zc - g < .22) & (self.t < (end or 1e9))]; print('DBG gaps', [(round(a, 2), round(b, 2)) for a, b in self.edges], 'lens touches stone at', sorted(set(np.round(bad, 1).tolist())) or 'never')
    def __call__(self, t): i = max(0., t / self.dt); j = min(int(i), len(self.y) - 2); u = i - j; g = lambda a: a[j] * (1 - u) + a[j + 1] * u; return g(self.x), g(self.y), g(self.z)


def gallop(P, E, t, f=2.9, air=0., k=1., wet=0., sandy=0.):
    """Both forepaws of a bounding run, seen from the eye; air 1 = stretched out in a leap."""
    for sd, sg, off in (('L', -1, 0.), ('R', 1, .055)):
        p = 2 * math.pi * (t * f + off); fw = .52 + .50 * math.cos(p) * k; low = math.sin(p) > 0; hgt = -.70 if low else -.70 + .30 * abs(math.sin(p)); fw = fw * (1 - air) + (1.02 + .05 * sg) * air; hgt = hgt * (1 - air) + (-.20 + .05 * math.sin(t * 9 + sg)) * air; x = sg * (.155 + .12 * air)
        P.put(sd, E.body(sg * .185, -.08, .42), E.body(x, fw, -hgt), E.body(x * (1.25 if air else 1.05), fw + 1, -hgt + (.25 - .45 * air)) - E.body(x, fw, -hgt), curl=.04 + .22 * (not low) * (1 - air), spread=1.05 + .35 * air, wet=wet, sandy=sandy)


def vana(n, i, pk, fur=9500, **k):
    c = [((.30, .175, .080), (.42, .035, .020)), ((.20, .105, .052), (.46, .20, .020)), ((.36, .235, .125), (.045, .13, .20)), ((.24, .14, .08), (.10, .20, .06)), ((.33, .16, .06), (.30, .05, .16))][i % 5]
    return setu.Vanara(n, load=pk, fur=9000 if 'lite' in A else fur, seed=i + 2, coat=c[0], cloth=c[1], **k)
def rest(P, E, t, z=0., fw=.80, **k):      # both forepaws set down in front, breathing
    for sd, sg in (('L', -1), ('R', 1)): sh = E.body(sg * .185, -.08, .42, .1); f = E.body(0, 1, 0, 0) - E.M.translation; r = f.cross(V((0, 0, 1))); w = E.M.translation + f * (fw + .04 * sg) + r * sg * .165; P.put(sd, sh, (w.x, w.y, z), f + r * sg * .15, curl=.08, **k)


def chin(P, E, t, up=0., wet=0., sandy=0., wig=1.):      # sitting up, hands held together under the chin, fingers fidgeting (up 1 = held out to look at)
    fw, dn, x0 = .66 + .16 * up, .43 - .30 * up, .088 + .05 * up; f = E.body(0, 1, 0, 1) - E.M.translation; r = V((E.M.to_3x3() @ V((1, 0, 0)))); u = r.cross(f)
    for sd, sg in (('L', -1), ('R', 1)): c = .34 + .16 * math.sin(t * 13 + sg) * wig; P.put(sd, E.body(sg * .30, -.05, .62, 1), E.body(sg * x0, fw, dn + .012 * math.sin(t * 9 + sg) * wig, 1), f * .75 + u * (.35 + .5 * up) - r * sg * (.55 - .35 * up), up=u * .8 - f * .5 + r * sg * .3, curl=c * (1 - .55 * up), spread=1. + .3 * up, wet=wet, sandy=sandy, bend=r * sg - u * .8)


# ------------------------------------------------------------------ 1. out of the burrow (t < 0 is the end of the reel, before the loop)
@shot('burrow', 3.7)
def s_burrow():
    YAW = -74.; f = V((math.sin(-YAW * math.pi / 180), math.cos(YAW * math.pi / 180), 0)); B = SH.Beach(box=(-14, 150, -70, 70), slopex=.075, x_from=26., clear=[(6, 2, 9), (15, 0, 6)], tufts=30, seed=5, litter=1.5); O = setu.sea(level=-6.2, at=(-1000, -1610)); morning(rot=70, az=118, el=27)
    z0 = float(B.z(0, 0)); SH.burrow((0, 0, z0 + 1.25), YAW); E = SQ.Eye(lens=16.5, fstop=1.3); P = SQ.Paws(); G = SH.Gulls(6, (150, 10, 46), 50, 6.); SH.palm('p1', (60, 34, float(B.z(60, 34))), 74, (-.1, -.12), seed=2); SH.palm('p2', (74, -40, float(B.z(74, -40))), 84, (.05, .14), seed=5)
    gz = lambda x, y: float(B.z(x, y)); pk = [setu.peak('pk%d' % i, i + 1, r, 7) for i, r in enumerate((13., 11., 9.5))]
    A_ = [vana('va', 0, pk[0]).plan(17.5 - 1.5 + .5, 12, 66, 1, gz), vana('vb', 1, pk[1]).plan(-14, 11, 84, 1, gz, phase=.3), vana('vc', 2, pk[2], 60000).plan(4.6 - 14 * 1.42, 14, 15.5, 1, gz, phase=.12)]
    for v in A_[:1]: v.W['y0'] = 18
    F = [(q, p) for q, s, p in A_[2].falls(.4, 2.4)]; D = [SH.Spray('crumb%d' % i, 260, q + .02, (f.x * -1.0, f.y * -1.0, z0 + 2.9), (f.x * -.5, f.y * -.5, -1.), (.5, .5, .6), .045, mats.MATS.get('crumb') or mats.principled('crumb', (.17, .105, .06), .9), seed=i, box=(1.3, 1.3, .15), spawn=.3) for i, (q, p) in enumerate(F)]; DU = [setu.Dust('db%d' % i, q, p, .9, 6, 300, seed=i) for i, (q, p) in enumerate(F)]
    core.point_light('fill', tuple(-f * 2.2 + V((0, 0, z0 + 1.5))), 55, (1, .72, .45), .8)
    def pose(t):
        t -= .6       # the first .6 s belong to the END of the reel: the eyes open here again, and the loop closes
        go = ss(t, 2.42, 3.1); d = -4.6 + 13 * go ** 2.2; sh = sum(.055 * bump(t, q, 6, 30) for q, _ in F); p = f * d; near = float(B.z(p.x, p.y)) if d > -1 else z0 - .55 + .55 * ss(d, -3, -1)
        E.put((p.x, p.y, near + .86 + .018 * math.sin(t * 5) + sh + .22 * math.sin(go * 9) * go), YAW + 2.5 * math.sin(t * 1.1 + .4), 13 - 15 * go + 40 * sh, 60 * sh + 3 * math.sin(t * .9), focus=9)
        (gallop(P, E, t, 2.9, 0, k=go) if go > .02 else chin(P, E, t))
        for v in A_: v.walk(max(t, -1.))
        for q in D + DU: (q.put(t) if isinstance(q, SH.Spray) else q.put(t, E.obj.location))
        G.put(t)
    return pose


# ------------------------------------------------------------------ 2. across the beach: feet, a crab with opinions, a coconut
@shot('beach', 3.9)
def s_beach():
    END = 3.9; T_CR, T_HOP, T_CO = 1.30, 2.22, 3.22; YC = 38.5; B = SH.Beach(box=(-60, 60, -14, 168), seed=8, clear=[(0, y, 4) for y in range(-10, 110, 5)], tufts=34, litter=1.6); C = setu.Causeway(150, 420, W=40, near=151); setu.sea(level=-7.); morning(); E = SQ.Eye(lens=16.5, fstop=1.6); P = SQ.Paws(); G = SH.Gulls(8, (10, 230, 66), 80, 8.)
    class Z:      # sand only: the path never reaches the stones
        z = staticmethod(lambda x, y: B.z(x, y))
    path = Path(Z, [(0, 27), (1.12, 27), (T_CR, 2), (T_CR + .12, -5), (T_CR + .35, 0), (T_HOP - .16, .6), (T_HOP, 13), (2.8, 16), (3.0, 25), (END, 25)], [(0, 0), (.6, .5), (1.2, 0), (2.7, .2), (3.1, .4), (3.5, -2.0), (4, -2.2)], [(T_HOP, T_HOP + .56, 1.7)], END); path.check(end=END); yc = path(T_CR + .35)[1] + 3.6
    gz = lambda x, y: float(B.z(x, y)) if y < 150 else 0.; pk = [setu.peak('pk%d' % i, i + 1, r, 7) for i, r in enumerate((12., 10., 13., 11.))]
    A_ = [vana('va', 0, pk[0], 60000).plan(-9, 15, -4.6, 1, gz, wide=1.6, phase=.1), vana('vb', 1, pk[1]).plan(64, 10, 13, 1, gz, phase=.35), vana('vc', 2, pk[2]).plan(108, 9, -15, 1, gz), vana('vd', 3, pk[3]).plan(150, 9, 4, 1, gz, phase=.6)]
    for i, (x, y, h, l) in enumerate(((-26, 44, 74, (.10, .05)), (30, 70, 86, (-.12, .06)), (-38, 104, 80, (.16, 0)), (44, 128, 78, (-.08, -.1)))): SH.palm('p%d' % i, (x, y, float(B.z(x, y))), h, l, seed=i + 1)
    K_ = SH.Crab(1.7); BF = SH.Butterfly(); N = SH.coconut(r=1.15); xn, yn, _ = path(T_CO + .16); yn += 3.0; xn += 2.2; zn = float(B.z(xn, yn)) + 1.1; D = [setu.Dust('db%d' % i, q, p, .8, 6, 350, seed=i) for i, (q, s, p) in enumerate(A_[0].falls(.05, 3.8))]; DN = setu.Dust('dn', T_CO, (xn, yn, zn - 1.1), .55, 6, 500, seed=40); SP = SH.Spray('skid', 700, T_CR - .12, (path(T_CR)[0], path(T_CR)[1] + .9, float(B.z(0, path(T_CR)[1]))), (0, 9, 5), (3, 3, 2.4), .035, mats.principled('skidm', (.50, .37, .22), .9), seed=3, spawn=.16, box=(.5, .3, .05)); print('DBG crab at', yc, 'coconut', xn, yn)
    def pose(t):
        x, y, z = path(t); dx = (path(t + .04)[0] - path(t - .04)[0]) / .08; still = ss(t, T_CR - .12, T_CR + .1) * (1 - ss(t, T_HOP - .12, T_HOP)); air = ss(t, T_HOP - .02, T_HOP + .10) * (1 - ss(t, T_HOP + .42, T_HOP + .56)); go = 1 - still; fr = 2.9; jolt = .10 * sum(bump(t, q.t0) for q in D) + .13 * bump(t, T_CO)
        bob = .16 * math.sin(2 * math.pi * fr * t + .8) * (1 - air) * go; up = 12 * ss(t, .15, .5) * (1 - ss(t, .8, 1.1)); E.put((x, y, z + .80 + bob + jolt - .10 * still), -dx * 2.0 + 4 * math.sin(t * 9) * still * (1 - ss(t, 1.7, 1.9)), -7 + 3.2 * math.sin(2 * math.pi * fr * t + 2.1) * (1 - air) * go + up + 5 * still - 30 * air * ss(t, T_HOP + .04, T_HOP + .26) * (1 - ss(t, T_HOP + .34, T_HOP + .5)) + 30 * jolt, -dx * 2.4 * go + 5 * math.sin(t * 5.2) * still, focus=5 - 1.4 * still)
        (gallop(P, E, t, fr, air) if go > .4 else rest(P, E, t, z + .05, .80))
        cl = ss(t, T_CR - .02, T_CR + .16); kd = ss(t, T_HOP + .1, T_HOP + .3); K_.put((.05 + 1.1 * (1 - ss(t, 1.02, T_CR)) + .25 * math.sin(t * 13) * cl * (1 - kd), yc, float(B.z(0, yc))), 10 * math.sin(t * 11) * cl, claws=.2 + .8 * cl, snap=.5 + .5 * math.sin((t - T_CR) * 26) if cl > .5 else .3, walk=t * 1.2 + 1.5 * cl * math.sin(t * 13), t=t)
        d = max(0, T_CO - t); q = max(0, t - T_CO); h = .5 * 90 * d * d if d > 0 else abs(math.sin(min(q, .62) / .31 * math.pi)) * 1.5 * math.exp(-q * 3.4); N.location = (xn + 1.6 * q, yn - .6 * q, zn + h); N.rotation_euler = (q * 5, q * 4 + d, 0); BF.put((x + 2.2 * math.sin(t * 1.7), y + 6 + 1.2 * math.sin(t * 4), z + 3.1 + .8 * math.sin(t * 3)), t, 160)
        for v in A_: v.walk(t)
        for q in D + [DN]: q.put(t, E.obj.location)
        SP.put(t); G.put(t)
    return pose


# ------------------------------------------------------------------ 3. into the sea, under it, and over and over in the sand
@shot('wave', 1.25)
def s_wave():
    B = SH.Beach(box=(-50, 50, -8, 90), slope=.085, amp=.5, seed=11, clear=[(0, y, 3) for y in range(-8, 30, 4)], tufts=0, litter=1.); LV = -2.55; B.wet(LV + .55); W = SH.Wave(level=LV); setu.sea(level=LV - .5, wave=.3); morning(); E = SQ.Eye(lens=16.5, fstop=1.6); P = SQ.Paws(); G = SH.Gulls(7, (0, 150, 46), 60, 7.); yc = lambda t: 33 - 15 * t; T_IN = .93; at = lambda t: 24.5 * t; C = setu.Causeway(20, 300, W=20, near=40)
    for o in core.objs('setu'): o.location.x = 62; o.location.z = -1.5
    pk = [setu.peak('pk%d' % i, i + 1, 11, 6) for i in range(2)]; A_ = [vana('va', 1, pk[0]).plan(60, 9, 50, 1, lambda x, y: -1.4), vana('vb', 3, pk[1]).plan(100, 9, 68, 1, lambda x, y: -1.4)]; SP = [SH.Spray('sp%d' % i, 1500, t0, (0, yc(t0) - 1.0, LV + 2.4), (0, -7, 8), (9, 3, 4), .11, seed=i, spawn=.35, box=(16, .5, .3)) for i, t0 in enumerate((.30, .62, .86))]
    def pose(t):
        a = ss(t, .62, .84); y = at(t); z = float(B.z(0, y)) * (1 - a) + a * (float(B.z(0, at(.62))) + 1.3 * math.sin(math.pi * min(1, (t - .62) / .62)) if t > .62 else 0); E.put((0, y, z + .8 + .16 * math.sin(18.2 * t + .8) * (1 - a)), 3 * math.sin(t * 3), -6 + 7 * a, 4 * math.sin(t * 5), focus=6); gallop(P, E, t, 2.9, a); W.put(t, yc(t)); G.put(t)
        for v in A_: v.walk(t)
        for q in SP: q.put(t)
    return pose


@shot('under', 2.3)
def s_under():
    U = SH.Undersea(); s = core.Sun(3.); s(0, 200, 62, 2.4, col=(.72, 1., .92)); E = SQ.Eye(lens=16.5, fstop=1.2); P = SQ.Paws(); F = [SH.Fish()] + [SH.Fish('f%d' % i, L, 'fish', c, b) for i, (L, c, b) in enumerate(((1.0, '#D9571E', '#F4E3C2'), (.85, '#E8B21A', '#2B3A6B'), (.9, '#D9571E', '#F4E3C2'), (1.2, '#2F6FB5', '#F2C744')))]
    for f in F: setu.fog(f.o.data.materials[0], 34, (.018, .30, .34))
    fill = core.point_light('uwfill', (0, 0, 0), 14, (.75, 1, .95), .5)
    def head(t): a = ss(t, 0, .5); b = ss(t, 1.62, 2.3); return V((.2 * math.sin(t * 2), -2.5 + 3.1 * a + .5 * t + 1.6 * b, 1.5 - 2.4 * a + .15 * math.sin(t * 4) + 9.2 * b ** 1.6))
    def pose(t):
        h = head(t); b = ss(t, 1.55, 2.0); E.put(h, 6 * math.sin(t * 2.1) * (1 - b), -22 * (1 - ss(t, 0, .55)) + 3 * math.sin(t * 3) + 56 * b, 7 * math.sin(t * 2.6), focus=2.3 + 4 * b)
        for sd, sg, of in (('L', -1, 0.), ('R', 1, 2.2)): p = t * 7.5 + of; fw = .72 + .22 * math.cos(p); dn = .42 + .16 * math.sin(p); P.put(sd, E.body(sg * .185, -.08, .42, 1), E.body(sg * (.22 + .07 * math.sin(p)), fw, dn, 1), E.body(sg * .28, fw + 1, dn + .45 * math.sin(p), 1) - E.body(sg * .22, fw, dn, 1), curl=.05, spread=1.4, wet=.35)
        c = E.M.translation; fwd = (E.M.to_3x3() @ V((0, 0, -1))); a = ss(t, .30, .85); g = ss(t, 1.42, 1.75); tgt = V((c.x + .12, c.y + 1.35, c.z + .02)); st = V((4.6, 9.5, .6)); p = st.lerp(tgt, a) + V((-7. * g ** 2, 1.5 * g, .9 * g)); lk = (V((c.x, c.y, c.z)) - p).normalized(); lk.rotate(Euler((0, 0, .75 * math.sin((t - .62) * 5.2)))); look = lk.lerp(V((-1, .1, .1)), ss(t, 1.38, 1.5)); fill.location = c + V((-.5, .1, .5)); F[0].put(p, look, t, 1., .34 * math.sin(t * 6) * a * (1 - g), 13 + 10 * g)
        for i, f in enumerate(F[1:]): q = t * 1.5 + i * .5; f.put((-7 + 3.8 * q + i * .9, 7.5 + 2.1 * i + .8 * math.sin(q * 2), -2.2 + 1.25 * i + .3 * math.sin(q * 3)), (1, .12 * math.cos(q * 2), 0), t + i)
        U.put(t, lambda u: tuple(head(u) + V((0, .25, -.32))), ((.02, .55), (1.32, .8)))
    return pose


@shot('roll', 3.0)
def s_roll():
    T1, T2 = .42, 1.42; B = SH.Beach(box=(-50, 50, -8, 120), seed=14, amp=.8, clear=[(0, y, 3.5) for y in range(-8, 30, 3)], tufts=26, litter=1.4); setu.sea(level=-7., at=(-1610, -500)); C = setu.Causeway(112, 380, W=30, near=113); morning(); E = SQ.Eye(lens=16.5, fstop=1.5); P = SQ.Paws(); G = SH.Gulls(7, (0, 190, 60), 70, 8.); gz = lambda x, y: float(B.z(x, y)) if y < 112 else 0.
    for i, (x, y, h, l) in enumerate(((-24, 52, 74, (.10, .05)), (32, 78, 86, (-.12, .06)))): SH.palm('p%d' % i, (x, y, float(B.z(x, y))), h, l, seed=i + 1)
    pk = [setu.peak('pk%d' % i, i + 1, r, 7) for i, r in enumerate((12., 10., 11.))]; A_ = [vana('va', 0, pk[0]).plan(30, 9, -11, 1, gz), vana('vb', 1, pk[1]).plan(52, 9, 12, 1, gz, phase=.4), vana('vc', 3, pk[2]).plan(95, 9, -4, 1, gz, phase=.7)]; sm = mats.principled('flysand', (.50, .37, .22), .9); X0 = path_x = 0.
    pos = lambda t: V((2.4 * ss(t, T1, T2) * (1 - 0), 14 * min(t, T1) + 3 * ss(t, T1, T2), 0)); SP = [SH.Spray('fs%d' % i, 900, t0, tuple(pos(t0) + V((0, 1.1, float(B.z(0, pos(t0).y)) + .1))), (3, 2.5, 6.5), (5, 3.5, 3), .042, sm, seed=i, spawn=.30, box=(.8, .8, .05), life=1.3) for i, t0 in enumerate((T1, T1 + .3, T1 + .62))]; WT = SH.Spray('drip', 500, 0., tuple(pos(.1) + V((0, .9, .8 + float(B.z(0, 1))))), (0, 5, 2), (3, 3, 2), .035, seed=9, spawn=.5, box=(.6, .6, .2)); K_ = SH.Crab(1.7); shk = lambda t: bump(t, 2.36, 5, 62)
    def pose(t):
        p = pos(t); r = ss(t, T1, T2); q = ss(t, T1 - .1, T1 + .08) * (1 - ss(t, T2 - .12, T2 + .06)); go = 1 - ss(t, T1 - .06, T1 + .1); zz = float(B.z(p.x, p.y)); sit = ss(t, T2, T2 + .3); E.put((p.x, p.y, zz + .80 - .30 * q + .55 * sit + .10 * math.sin(18.2 * t) * go), 5 * math.sin(t * 2) * sit + 14 * shk(t) * .5, -7 - 6 * q + 7 * sit, 720 * r + 9 * shk(t), focus=6 - 4.3 * sit)
        if go > .3: gallop(P, E, t, 2.9, 0., wet=1.)
        else: chin(P, E, t, up=sit * (.55 + .45 * ss(t, T2 + .2, T2 + .55)), wet=1 - .75 * r, sandy=ss(t, T1 + .1, T2) * (1.), wig=1.6)
        for v in A_: v.walk(t)
        for s_ in SP + [WT]: s_.put(t)
        K_.put((-3.6 + .25 * math.sin(t * 6), 11.5 + 3, float(B.z(-3.6, 14.5))), -14, claws=.5 + .5 * math.sin(t * 9), snap=.5 + .5 * math.sin(t * 17), t=t); G.put(t)
    return pose


@shot('run', 5.6)
def run():
    END = 5.6
    T_LEAP, T_LAND, T_SLAM = 2.30, 3.02, 3.50
    C = setu.Causeway(-26, 420, gaps=[(63.5, 5.2)]); setu.sea(); morning(); E = SQ.Eye(lens=16.5, fstop=1.6); P = SQ.Paws()
    path = Path(C, [(0, 25), (2.28, 25), (2.36, 17), (3.0, 17), (3.05, 23), (3.36, 21), (3.70, 3.6), (4.4, 1.6), (6, 5.5)], [(0, 0), (.9, -.5), (1.5, .2), (2.3, 0), (3.1, .1), (3.46, .1), (3.86, 2.7), (4.6, 2.9), (6, 1.6)], [(T_LEAP, T_LAND, 2.0)], END); path.check(end=END)
    y15, ys = path(1.5)[1], path(T_SLAM)[1]; gz = lambda x, y: max(-.6, float(np.max(C.z(np.array([x - .5, x, x + .5, x]), np.array([y, y - .7, y, y + .9])))))
    pk = [setu.peak('pk%d' % i, i + 1, r, 7) for i, r in enumerate((11., 13., 9., 12.))]; full = 'lite' not in A; mk = lambda n, i, fur, **k: setu.Vanara(n, load=pk[i], fur=fur if full else 9000, seed=i + 2, **k)
    a = mk('va', 0, 90000).plan(y15 - 18, 12, .1, 1, gz, wide=2.0, phase=.18); b = mk('vb', 1, 90000, coat=(.20, .105, .052), cloth=(.46, .20, .020)).plan(ys + 5.2 + 12 * T_SLAM + 5.95, 12, -1.3, -1, gz, wide=1.7, phase=3 - T_SLAM / 1.6)
    c = mk('vc', 2, 26000, coat=(.42, .30, .17), cloth=(.045, .13, .20)).plan(86, 9, -12.5, 1, gz); d = mk('vd', 3, 26000, coat=(.24, .14, .08), cloth=(.10, .20, .06)).plan(118, 10, 12, 1, gz, phase=.4); AB = [a, b, c, d]
    print('DBG plan', round(y15, 1), round(ys, 1), 'B lands', [(round(q, 2), s, [round(z, 1) for z in p]) for q, s, p in b.falls(2.6, 4.6)], 'A', [(round(q, 2), s, [round(z, 1) for z in p]) for q, s, p in a.falls(.2, 2.2)], 'path', [round(z, 2) for z in path(T_SLAM)])
    D = [setu.Dust('db%d' % i, q, p, 1.25 if abs(q - T_SLAM) < .1 else .8, grit=1300 if abs(q - T_SLAM) < .1 else 500, seed=i) for i, (q, s, p) in enumerate(b.falls(2.6, 4.6))] + [setu.Dust('da%d' % i, q, p, .7, 7, 400, seed=9 + i) for i, (q, s, p) in enumerate(a.falls(.1, 2.0))]; PT = setu.Petals()
    def pose(t):
        x, y, z = path(t); dx = (path(t + .04)[0] - path(t - .04)[0]) / .08; air = ss(t, T_LEAP - .10, T_LEAP + .10) * (1 - ss(t, T_LAND - .14, T_LAND)); go = 1 - ss(t, 3.42, 3.75); f = 2.9; up = ss(t, 3.50, 3.74) * (1 - ss(t, 3.98, 4.34))
        bob = (.16 * math.sin(2 * math.pi * f * t + .8) * (1 - air) * go); land = -.34 * math.exp(-((t - T_LAND - .07) / .07) ** 2); jolt = .20 * bump(t, T_SLAM) + .10 * sum(bump(t, q.t0) for q in D[-3:] if q.t0 < 2)
        yaw = -dx * 2.2 * (1 - .75 * ss(t, 3.4, 3.5)) * go + 13 * up + 3 * math.sin(t * 1.7) - 9 * ss(t, 4.75, 5.05) * (1 - ss(t, 5.3, 5.6)); pit = -9 + 3.4 * math.sin(2 * math.pi * f * t + 2.1) * (1 - air) * go - 9 * air * ss(t, T_LEAP + .2, T_LAND) + 6 * math.exp(-((t - T_LEAP) / .16) ** 2) + 4 * jolt * 10 * .5 + 8 * ss(t, .85, 1.35) * (1 - ss(t, 1.45, 1.8)) + 47 * up + 10 * ss(t, 4.3, 4.8); rol = -dx * 2.6 * ss(t, 0, .1) * (1 - ss(t, 3.7, 3.95)) + 1.6 * math.sin(2 * math.pi * f * t * .5) * go + 5 * jolt
        E.put((x, y, z + .80 + bob + land + jolt + .035 * math.sin(t * 15) * (1 - go)), yaw, pit, rol, focus=5.5 + 6 * up)
        if go > .02: gallop(P, E, t, f, air, k=.35 + .65 * go)
        else:
            for sd, sg in (('L', -1), ('R', 1)): sh = E.body(sg * .185, -.08, .42, .1); P.put(sd, sh, (sh.x + sg * -.02, sh.y + .80, z + .07), (sg * .15, 1, -.05), curl=.08)
        a.W['x'] = .1 if t < 2.45 else -17.       # once we have overtaken him he keeps to the left
        for q in AB: q.walk(t)
        for q in D: q.put(t, (x, y, z + .8))
        PT.put(t, (x, y, z))
    return pose



# ------------------------------------------------------------------ 5. one crack
def stage(T0=0., crab=(1.5, 5.2), far=()):
    """The place where the squirrel works: a great flat stone on the causeway, its crack, giants passing. The stone's top is z = 0."""
    C = setu.Causeway(-26, 420, seed=9); D = -3.6; [setattr(o.location, 'z', D) for o in core.objs('setu')]; S = setu.Slab(); O = setu.sea(level=setu.SEA + D); K_ = SH.Crab(1.35); K_.at_ = (crab[0], crab[1], float(S.z(*crab)) + .02); gz = lambda x, y: float(C.z(x, y)) + D; return C, S, K_, gz


def pats(P, E, S, t, beats, up=0.):        # two sandy hands patting the filled crack, in turn
    for sd, sg, bt in (('L', -1, beats[0::2]), ('R', 1, beats[1::2])):
        h = .30 - .27 * max([math.exp(-((t - b) / .055) ** 2) for b in bt] or [0]); y = 1.02 + .10 * sg; x = float(S.xc(y)) + sg * .15; z = float(max(S.z(x - .15, y), S.z(x + .15, y))); P.put(sd, E.body(sg * .185, -.08, .42, .2), V((x, y - .10, z + .07 + h + up)), V((-.18 * sg, 1, -.30 + .5 * h)), curl=.04, spread=1.25, sandy=.55)


@shot('shake', 4.3)
def s_shake():
    C, S, K_, gz = stage(); morning(); E = SQ.Eye(lens=16.5, fstop=1.6); P = SQ.Paws(); G = SH.Gulls(7, (0, 260, 70), 90, 9.); pk = [setu.peak('pk%d' % i, i + 1, r, 7) for i, r in enumerate((12., 10., 11., 13.))]; A_ = [vana('va', 0, pk[0]).plan(-2, 9, -13, 1, gz), vana('vb', 1, pk[1]).plan(24, 9, 14, 1, gz, phase=.4), vana('vc', 2, pk[2]).plan(70, 9, -6, 1, gz, phase=.7), vana('vd', 3, pk[3]).plan(120, 9, 9, 1, gz, phase=.2)]
    TS, TE = .55, 1.65; gm = mats.principled('flysand', (.56, .42, .26), .9); FALL = [SH.Spray('fall%d' % i, 1500, TS + .05, (float(S.xc(1.2)), 1.12, .52), (0, .3, -.4), (.45, .55, .5), .022, gm, seed=i, spawn=1.0, box=(.20, .22, .08), life=.42, grav=22) for i in range(2)] + [SH.Spray('fly%d' % i, 900, TS + .02 + .3 * i, (0, .75, .55), (0, 2.2, 2.6), (3.6, 2., 1.6), .024, gm, seed=9 + i, spawn=.35, box=(.35, .2, .12), life=.8) for i in range(3)]; B1 = [1.95, 2.12, 2.29, 2.46, 2.63]; PF = [SH.Spray('pat%d' % i, 160, b, (float(S.xc(1.1)), 1.25, float(S.z(.4, 1.2)) + .05), (0, .6, 1.5), (1.3, .9, .5), .014, gm, seed=30 + i, spawn=.03, box=(.2, .2, .02), life=.4) for i, b in enumerate(B1)]
    def pose(t):
        k = ss(t, TS, TS + .1) * (1 - ss(t, TE - .15, TE)); q = 2 * math.pi * 9.; up = ss(t, 2.85, 3.35); arr = 1 - ss(t, 0, .42); E.put((.05 * math.sin(t * q) * k, -.02 - 2.6 * arr ** 1.4, 1.02 + .06 * abs(math.sin(t * q)) * k + .14 * math.sin(t * 16) * arr + .16 * up + sum(-.05 * math.exp(-((t - b) / .06) ** 2) for b in B1)), 9 * math.sin(t * q) * k + 9 * math.sin((t - 3.3) * 2.) * up, -38 + 6 * arr + 45 * up + 2.5 * math.sin(t * q * 2) * k, 11 * math.sin(t * q + .8) * k + 3 * math.sin(t * 1.4), focus=1.5 + 6 * up)
        if t < .40: gallop(P, E, t, 2.9, 0, k=.4 + .6 * arr, sandy=1.)
        elif t < 1.85:
            for sd, sg in (('L', -1), ('R', 1)): w = V((float(S.xc(1.1)) + sg * (.17 + .03 * math.sin(t * q * 1.0)) + .05 * math.sin(t * q + sg) * k, .82, .50 + .04 * math.sin(t * q * 1.3 + sg) * k)); P.put(sd, E.body(sg * .22, -.08, .42, .2), w, V((-.35 * sg, 1, -.62)), curl=.10 + .25 * abs(math.sin(t * q)) * k, spread=1.35, sandy=1 - .55 * ss(t, TS, TE), bend=V((sg, 0, -.3)))
        elif up < .55: pats(P, E, S, t, B1, .25 * up)
        else: rest(P, E, t, .10, .66, sandy=.45)
        S.fill(ss(t, TS + .15, TE + .2)); K_.put(K_.at_, 14 + 5 * math.sin(t * 3), claws=.15 + .85 * ss(t, 2.9, 3.2), snap=.5 + .5 * math.sin(t * 22) if t > 2.9 else .2, t=t, look=.2); G.put(t)
        for v in A_: v.walk(t)
        for z in FALL + PF: z.put(t)
    return pose


# ------------------------------------------------------------------ 7. a sole
@shot('sole', 2.5)
def s_sole():
    TL = 1.42; C, S, K_, gz = stage(crab=(-1.7, 4.2)); morning(); E = SQ.Eye(lens=16.5, fstop=1.8); P = SQ.Paws(); fur = 90000 if 'lite' not in A else 12000; pk = [setu.peak('pk%d' % i, i + 1, r, 7) for i, r in enumerate((13., 10., 12.))]; sl = lambda x, y: max(float(S.z(x, y)), float(C.z(x, y)) - 3.6) if abs(x) < 6 and -5 < y < 15 else gz(x, y); A_ = [setu.Vanara('va', load=pk[0], fur=fur, seed=2), vana('vb', 1, pk[1]).plan(40, 9, 14, 1, gz, phase=.4), vana('vc', 2, pk[2]).plan(80, 9, -7, 1, gz, phase=.7)]
    v = A_[0]; f0 = v.foot
    def foot(sd, t):
        p, a, q = f0(sd, t)
        if sd == 'Left' and .45 < t < TL: k = ss(t, .48, .80); e = ss(t, .86, TL) ** 1.7; p = p.lerp(V((LD.x - .15 * (1 - e), LD.y - 1.5 * (1 - e), LD.z + 3.9 * (1 - e))), k); a = a * (1 - k) - 9 * (1 - e) * k
        return p, a, q
    v.plan(0, 13., .35 + 1.35, 1, sl); ph = (-TL / v.C) % 1.; v.plan(2.0 - 13. * TL - v.W['S'] * v.W['u'], 13., .35 + 1.35, 1, sl, phase=ph); F = v.falls(.2, 2.4); LD = next(p for q, s_, p in F if abs(q - TL) < .05); v.foot = foot; print('DBG falls', [(round(q, 2), s_, [round(x, 1) for x in p]) for q, s_, p in F]); D = [setu.Dust('d%d' % i, q, p, 1.1, grit=1300, seed=i) for i, (q, s_, p) in enumerate(F)]; B1 = [.08, .25, .42, .59]; core.sc.eevee
    def pose(t):
        up = ss(t, .72, 1.0) * (1 - ss(t, TL - .10, TL + .02)); j = bump(t, TL, 6, 40); hide_ = ss(t, TL + .16, TL + .34); back = ss(t, TL - .22, TL + .05); E.put((0, -.02 - .85 * back, 1.02 + .20 * up + .22 * j - .25 * hide_), 3 * math.sin(t * 2), -38 + 40 * ss(t, .60, .78) + 48 * ss(t, .66, .88) * (1 - ss(t, 1.06, TL)) + 60 * j, 6 * j * 10 * .6 + 2 * math.sin(t * 3), focus=1.6 + 2.2 * ss(t, .6, .9))
        if t < .70: pats(P, E, S, t, B1)
        elif hide_ <= .01: rest(P, E, t, .10, .62, sandy=.45)
        else:
            f = E.body(0, 1, 0, 1) - E.M.translation; r = E.M.to_3x3() @ V((1, 0, 0)); u = r.cross(f)
            for sd, sg in (('L', -1), ('R', 1)): P.put(sd, E.body(sg * .26, -.05, .45, 1), E.body(sg * (.30 - .17 * hide_), .42 - .10 * hide_, .30 - .16 * hide_, 1), u + r * sg * -.22 + f * .05, up=f, curl=.10, spread=1.0, sandy=.45, bend=r * sg - u)
        S.fill(1.); K_.put(K_.at_, -20 + 40 * ss(t, .7, .9), claws=.2 + .8 * ss(t, .75, .95), snap=.5 + .5 * math.sin(t * 25), walk=3 * ss(t, .9, 1.4), t=t)
        for q in A_: q.walk(t)
        for q in D: q.put(t, E.obj.location)
    return pose


# ------------------------------------------------------------------ 8. a hand
@shot('ram', 5.0)
def s_ram():
    C, S, K_, gz = stage(crab=(-2.3, 3.6)); bg, mp = M.hdri('kloofendal_48d_partly_cloudy_puresky', .80, 0); s = core.Sun(1.2); s(0, 180, 34, 5.4, col=(1, .74, .44)); E = SQ.Eye(lens=16.5, fstop=1.8); P = SQ.Paws(); R = avatar_ram.Ram(); BF = SH.Butterfly(); AT = V((0, 7.0, -3.2)); PT = setu.Petals(120, (30, 40, 24), .34, cols=((.95, .62, .16), (.93, .88, .80))); sundir = V((.10, .80, .60)).normalized(); DU = [setu.Dust('d%d' % i, -.55, (x, y, 0), 1.2, 9, 10, seed=i) for i, (x, y) in enumerate(((-1.6, 3.), (1.8, 4.)))]
    gm = bpy.data.materials.new('sunglow'); gm.use_nodes = True; n = M.NT(gm, True); uv = n('TexCoord').outputs['Object']; d = n('VectorMath', {'operation': 'LENGTH'}); n.l(uv, d.inputs[0]); a = n.m('ADD', n.m('MULTIPLY', n.m('POWER', n.rng(d.outputs['Value'], 0, 1, 1, 0, False), 3.2), .95), n.rng(d.outputs['Value'], .07, .12, 1., 0.), None, True); em = n('Emission', Color=(1., .80, .48), Strength=2.6); mx = n('MixShader'); n.l(a, mx.inputs[0]); n.l(n('BsdfTransparent').outputs[0], mx.inputs[1]); n.l(em.outputs[0], mx.inputs[2]); n.l(mx.outputs[0], n('OutputMaterial').inputs[0]); gm.surface_render_method = 'BLENDED'; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1); gl = core.obj_from_bm('sunglow', bm, gm, 'sunglow'); gl.visible_shadow = False; gl.scale = (75, 75, 1)
    T_H, T_ON, T_UP = 2.0, 3.15, 3.95
    def pose(t):
        op = ss(t, .35, .95); h = ss(t, T_H - .55, T_H + .15); on = ss(t, T_ON, T_ON + .55); lift = ss(t, T_UP, 5.05) ** 1.3; wr = V((1.35, 5.2, 1.9)).lerp(V((.42, 2.75, .52)), h) + V((0, .5, 7.5)) * lift; wp = R.crouch(AT, t, wr, (-.10, -1, -.10 + .10 * on), (0, -.05, 1), lean=44 + 3 * h - 16 * lift, hz=4.6 + 1.5 * lift, look=20 + 6 * math.sin(t * .8), curl=.10 + .10 * on)
        pal = wp + V((0, .10, .42)); st = V((0, -.35 + .25 * on, 0)); p = V((0, -.77, .80)).lerp(V((.05, .3, 1.0)), ss(t, 2.55, 3.15)).lerp(V((pal.x - .04, pal.y - .42, pal.z + .62)), on); E.put(p + V((0, 0, .02 * math.sin(t * 5) + .10 * math.sin(on * math.pi) * 2)), 3 * math.sin(t * 1.3) - 24 * ss(t, T_UP - .05, T_UP + .45), -4 + 34 * ss(t, .75, 1.45) * (1 - .62 * ss(t, 2.3, 2.9)) - 12 * on * (1 - lift) + 62 * ss(t, T_UP - .02, T_UP + .48), 2.5 * math.sin(t * .9), focus=5.5 - 3 * ss(t, 2.3, 2.9) + 3 * lift)
        if t < .97:
            f = E.body(0, 1, 0, 1) - E.M.translation; r = E.M.to_3x3() @ V((1, 0, 0)); u = r.cross(f)
            for sd, sg in (('L', -1), ('R', 1)): P.put(sd, E.body(sg * .26, -.05, .45, 1), E.body(sg * (.13 + .30 * op), .32 + .06 * op, .14 + .62 * op, 1), u + r * sg * -.22 * (1 - op) + f * .05, up=f, curl=.10 + .3 * op, spread=1. + .3 * math.sin(min(t, .5) * 6), sandy=.45, bend=r * sg - u)
        elif on < .02: rest(P, E, t, .10, .62 + .20 * ss(t, 2.5, 3.1), sandy=.35)
        else:
            for sd, sg in (('L', -1), ('R', 1)): w = V((pal.x + sg * .15, pal.y - .02 - .30 * (sg > 0) * (1 - on), pal.z + .05 + .35 * math.sin(math.pi * min(1, on * 1.0)) * (1 - on))); P.put(sd, E.body(sg * .185, -.08, .42, .1), w, V((sg * .15, 1, -.05)), curl=.08, sandy=.30)
        gl.location = E.obj.location + sundir * 130; gl.rotation_euler = (-sundir).to_track_quat('Z', 'Y').to_euler()
        S.fill(1.); K_.put(K_.at_, 25, claws=.10, snap=0, t=t * .3); BF.put((-1.5 + .55 * math.sin(t * 1.3), 3.4 + .4 * math.sin(t * 2.1), 2.0 + .5 * math.sin(t * 1.7) + 7 * lift), t, 200); PT.put(t * .35, (0, 0, 1))
        for q in DU: q.put(t * .55, E.obj.location)
    return pose


# ------------------------------------------------------------------ 8b. as high as his heart: the whole bridge, and three fingers
@shot('high', 4.4)
def s_high():
    C = setu.Causeway(-26, 420, W=30, seed=9, near=150); setu.sea(); bg, mp = M.hdri('kloofendal_48d_partly_cloudy_puresky', .82, 0); s = core.Sun(1.); s(0, 186, 26, 5.2, col=(1, .74, .44)); E = SQ.Eye(lens=16.5, fstop=1.8); P = SQ.Paws(); G = SH.Gulls(9, (0, 120, 40), 60, 6.); gz = lambda x, y: float(C.z(x, y)); pk = [setu.peak('pk%d' % i, i + 1, 9 + 3 * ((i * 7) % 3) / 2, 5) for i in range(8)]
    A_ = [vana('v%d' % i, i, pk[i], 7000).plan(62 + 40 * i, 9, (-1) ** i * (8 + (i * 5) % 9), 1, gz, phase=.27 * i) for i in range(8)]; H0 = V((0, 0, 66)); WL = core.point_light('blessing', (0, 0, 0), 0, (1, .66, .25), .4); SPK = M.Swarm('motes', *M.ico(1., 1), 260, mats.MATS.get('motem') or mats.principled('motem', (1, .7, .3), .5, 0., (1., .62, .18), 9.), 'motes', None, shadow=False); rs = np.random.RandomState(2); mr = rs.rand(260, 6); R = avatar_ram.Ram(); PT = setu.Petals(170, (46, 60, 34), .42, cols=((.95, .62, .16), (.93, .88, .80), (.88, .36, .46)))
    T1 = 1.75; R.m.node_tree.nodes['litk'].outputs[0].default_value = 5.
    def pose(t):
        rise = (1 - ss(t, -.3, .9)) * -7; b = V((0, 0, rise + .10 * math.sin(t * 1.4))); pal = H0 + b; q = ss(t, T1 - .7, T1) ; go = ss(t, T1, T1 + 1.9)
        # he stands behind us; his left palm holds us, his right hand comes over from the front of our brow and passes back along the spine
        R.k = 10.; wr = pal + V((-.02, -.62 - 1.75 * go + .5 * (1 - q), 1.98 + 9.0 * (1 - q) - .16 * math.sin(go * math.pi) - .25 * go))
        R_pose(R, pal, wr, t); E.put(pal + V((0, -.42, .66)), 5 * math.sin(t * .9), -25 + 62 * (1 - ss(t, 0, .75)) + 17 * ss(t, T1 - .6, T1 + .1) - 14 * ss(t, T1 + .7, T1 + 1.9), 2 * math.sin(t * .8), focus=7 - 4.6 * q * (1 - ss(go, .4, .8)))
        for sd, sg in (('L', -1), ('R', 1)): P.put(sd, E.body(sg * .185, -.08, .42, .1), pal + V((sg * .16, .10, .06)), V((sg * .15, 1, -.10)), curl=.10, sandy=.28)
        for v in A_: v.walk(t)
        G.put(t); PT.put(t * .4, pal); tip = wr + V((-.05, 1.7, -.55)); WL.location = tip + V((0, .1, -.15)); WL.data.energy = 60 * q * (1 - ss(t, T1 + 1.5, T1 + 2.2)); u = t - (T1 - .1) - mr[:, 0] * 1.9; a_ = 6.28 * mr[:, 1]; r_ = .1 + .9 * mr[:, 2] * np.clip(u, 0, 2); sy = pal.y + 1.1 - .9 * mr[:, 0]; SPK.put(np.stack([pal.x + r_ * np.cos(a_), sy + 0 * r_ + .4 * u, pal.z + 1.35 + r_ * np.sin(a_) * .5 + .25 * u], -1), mr[:, 3:6] * 6, np.where((u > 0) & (u < 1.3), .012 * (.4 + mr[:, 3]) * np.sin(np.clip(u / 1.3, 0, 1) * 3.14159), 0.))
    return pose
def R_pose(R, pal, wr, t):
    """Only his two hands matter here: the body stands turned away below and behind the lens."""
    B, k = R.B, 10.; at = V((pal.x, pal.y - 3.4, pal.z - 12.2)); B.S = Matrix.Scale(k, 4); B.at(at, 180); B.begin(); keep = dict(B.L); B.L = {s: tuple(x * k for x in v) for s, v in B.L.items()}
    B.arm('Left', pal + V((-.35, -.95, -.42)), V((pal.x - 9, pal.y - 4, pal.z - 7)), V((.35, 1, .02)), V((0, 0, 1)), .10); B.arm('Right', wr, V((pal.x + 9, pal.y - 4, pal.z + 1)), V((-.10, 1, -.30)), V((0, -.3, -1)), (.10, .12, .14, 1.1)); B.L = keep; B.apply(); w = pal; q = R.m.node_tree.nodes['wrist']; [setattr(q.inputs[i], 'default_value', w[i]) for i in range(3)]
    for o in [R.head] + list(R.head.children) + [R.bow] + list(R.bow.children_recursive) + [R.sash.o] + [f.o for f in R.flaps]: o.hide_render = True


# ------------------------------------------------------------------ 9. a rock pool
@shot('pool', 4.6)
def s_pool():
    """The reflection is a real squirrel standing in an upside-down world under the water: what we see is a window, rippled."""
    morning(sky=.9); E = SQ.Eye(lens=17.5, fstop=2.0); W = SQ.Whole(n=.8 if 'lite' in A else 1.); K_ = SH.Crab(1.1); rs = np.random.RandomState(5); m = setu.stone('poolstone', (1.5, 1.32, 1.15), .5); c = np.linspace(0, 2 * math.pi, 220, endpoint=False)[None]; u = np.linspace(0, 1, 90)[:, None]; R0 = 1.72 + .22 * np.sin(c * 3 + 1) + .13 * np.sin(c * 5) + .06 * np.sin(c * 11); r = R0 * (1 + 3.6 * u ** 1.5); X, Y = r * np.cos(c), r * np.sin(c) * 1.5; n_ = SH.fbm((X.astype(np.float32), Y.astype(np.float32), (X * 0).astype(np.float32)), .9, 3, 5) - .47; Z = -.16 + .50 * np.sin(np.minimum(u * 7, 1) * math.pi / 2) + .5 * n_ * np.minimum(1, u * 5) - .10 * (u < .012); G = SQ.Grid('rim', 90, 220, m, 'pool'); G.put(np.stack([X, Y, Z], -1).reshape(-1, 3)); a = G.o.data.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.ones(90 * 220 * 4, np.float32))
    sk = bpy.data.materials.new('mirrorsky'); sk.use_nodes = True; n = M.NT(sk, True); co = n('NewGeometry').outputs['Position']; z = n('TexNoise', Scale=.055, Detail=8., Roughness=.6, Vector=co); e = n('Emission', Color=n.ramp(z.outputs[0], [(.44, (.10, .25, .50)), (.56, (.30, .47, .68)), (.66, (.88, .90, .92))]), Strength=.85); o_ = n('OutputMaterial'); n.l(e.outputs[0], o_.inputs[0]); core.box('msky', (0, 0, -40), (400, 400, .1), sk, 'pool', part=False); core.point_light('pf', (.8, -2.2, 1.2), 90, (1, .93, .82), .8, 'pool')
    wm = mats.principled('poolwater', (.01, .05, .06), .05); w = M.NT(wm); co = w('NewGeometry').outputs['Position']; tv = w('Value'); d = w('VectorMath', {'operation': 'LENGTH'}); w.l(co, d.inputs[0]); rip = w.m('SINE', w.m('SUBTRACT', w.m('MULTIPLY', d.outputs['Value'], 15.), w.m('MULTIPLY', tv.outputs[0], 9.))); amp = w('Value'); w.l(w.bump(w.m('MULTIPLY', rip, amp.outputs[0]), .5, .05), w.p.inputs['Normal']); mx = w('MixShader'); lw = w('LayerWeight', Blend=.2); w.l(w.m('ADD', .10, w.m('MULTIPLY', w.m('MULTIPLY', w.rng(rip, .55, 1.), amp.outputs[0]), .35)), mx.inputs[0]); w.l(w('BsdfTransparent').outputs[0], mx.inputs[1]); w.l(w.p.outputs[0], mx.inputs[2]); w.l(mx.outputs[0], w.out.inputs[0]); wm.surface_render_method = 'BLENDED'; wp = core.box('water', (0, 0, -.1), (9, 12, .002), wm, 'pool', part=False); wp.visible_shadow = False
    P = SQ.Paws(); TT, TG = 1.55, 2.25; K0 = (.62, 2.55, .46)
    def pose(t):
        tn = ss(t, TT, TT + .55); tv.outputs[0].default_value = t; amp.outputs[0].default_value = .9 * math.exp(-t * 1.6) + .10; g = [ss(t, TG + .28 * i, TG + .28 * i + .12) * (1 - .92 * ss(t, TG + .75 + .1 * i, TG + 1.5)) for i in range(3)]; bl = max(math.exp(-((t - b) / .05) ** 2) for b in (.85, 3.55)); W.put((-.06, -.02, -2.10), 168 * tn, 14 * tn + 10 * math.sin(t * 1.9) * (1 - tn), t, g, ss(t, TG + .1, TG + .9), 13 * math.sin(t * 2.6) * (1 - tn) + 8 * tn, 8 * math.sin(t * 1.4) + 6, puff=ss(t, TG, TG + .3) * (1 - .6 * ss(t, 3.2, 4)), blink=bl); W.E.rotation_euler = (-.50, 0, 0); W.E.scale = (1.22,) * 3
        E.put((0, -1.55, .92 - .10 * ss(t, 0, .6)), 1.5 * math.sin(t), -36 - 3 * ss(t, 0, .8), 1.5 * math.sin(t * .9), focus=2.35)
        for sd, sg in (('L', -1), ('R', 1)): P.put(sd, E.body(sg * .22, -.08, .42, .1), V((sg * .30, -.98, .30)), V((-sg * .10, 1, -.15)), curl=.14, sandy=.12)
        cl = ss(t, TG + .5, TG + .75); K_.put(K0, 25, claws=.15 + .75 * cl, snap=.5 + .5 * math.sin(t * 24) if cl > .5 else .1, t=t)
    return pose


if __name__ == '__main__':
    end, fn = SHOTS[A.get('shot', 'run')]; sc = core.setup(end, spp=16); ee = sc.eevee
    for k, v in (('shadow_step_count', 6), ('shadow_ray_count', 1), ('shadow_pool_size', '1024'), ('motion_blur_steps', 1)):
        try: setattr(ee, k, v)
        except Exception as x: print('eevee opt', k, x)
    sc.render.use_motion_blur = 'nomb' not in A; sc.render.motion_blur_shutter = .34; sc.render.use_persistent_data = True
    pose = fn(); SQ.every(pose); pose(float(A.get('at', 0))); print('DBG BUILT', flush=True)
    if 'part' in A:       # --part=i/n: this process renders every n-th frame, so two can share a shot
        i, n = map(int, A['part'].split('/')); a, b = (float(x) for x in A['frames'].split(':')); OUT = os.path.join(core.ROOT, A['out']); os.makedirs(OUT, exist_ok=True)
        for f in range(core.F(a), core.F(b) + 1, int(A.get('step', 1))):
            fnm = os.path.join(OUT, 'p%05d.jpg' % (f - 1))
            if ((f - 1) // int(A.get('step', 1))) % n != i or (os.path.exists(fnm) and 'force' not in A): continue
            sc.frame_set(f); sc.render.filepath = fnm; bpy.ops.render.render(write_still=True)
        print('RENDER DONE')
    else: core.run('out/squ_bl/' + A.get('shot', 'run'), end)
