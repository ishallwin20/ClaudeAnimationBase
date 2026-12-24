# blender/dwarka.py: "The sea swallowed KRISHNA's entire city. Except ONE house." (ad 163). Every shot is its own small Blender scene, built only when it is
# asked for (tools/dwarka_render.sh). Times are reel seconds. The kit is rk/dwarka.py.
#   blender -b --factory-startup -P blender/dwarka.py -- --shot=s01 --mid=0/.5/.95 --pct=35 --out=out/dwarka_bl/s01
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector
from rk import core, mats, people, macro as M, dwarka as DW
from rk.core import FPS, A
V = Vector; D2R = math.pi / 180; SHOTS = {}; TL = core.load_tl('out/dwarka_bl/tl.json'); cam = None
def shot(name, t0, t1):
    def d(fn): SHOTS[name] = (t0, t1, fn); return fn
    return d
ss = lambda x: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., x)))
def kf(t, keys):
    """Eased values through [(t, v), ...]; v a number or a tuple."""
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t < b: u = ss((t - a) / max(1e-6, b - a)); return tuple(x + (y - x) * u for x, y in zip(va, vb)) if isinstance(va, tuple) else va + (vb - va) * u
    return keys[-1][1]
frames = lambda fn: (people.on_frame(fn), fn(0.))
def follow(t0, t1, fn, n=10):
    """Key the camera from a function of time."""
    g = fn
    def fn(t):
        d = g(t)
        if isinstance(d.get('focus'), tuple): d['focus'] = (V(d['focus']) - V(d['pos'])).length
        return d
    k = max(2, int((t1 - t0) * n)); [cam(t0 + (t1 - 1 / FPS - t0) * i / k, interp='LINEAR', **fn(t0 + (t1 - 1 / FPS - t0) * i / k)) for i in range(k + 1)]
DAWN = -124.             # turns the dawn sky so that its sun stands just right of straight ahead (+Y)
def sun(az, el, en, col, angle=1.2, spec=.08): S = core.Sun(angle=angle); S(0, az, el, en, col=col); S.data.specular_factor = spec; return S


# ------------------------------------------------------------------ the one house in the open sea (shots 1, 2, 10b, 11)
def opensea(level, push=lambda t: 0., at=60., n=210, clear=.72, R=26., lit=1., en=900., amp=1., wide=38., over=3.2, deep=(.006, .060, .078), col=(1., .60, .24)):
    DW.house(lit); L = DW.lamps(en=en, col=col); C = DW.City(n, r0=R + 18) if n else None; DW.pave(); w = DW.Well(R, mat=DW.sea_mat(clear=clear, deep=deep), amp=amp, over=over)
    if C: w.towers(C)
    def f(t): lv = level(t); w(t, lv, push(t), at, wide); DW.Drown.set(lv, R + 6.)
    frames(f); return w, C, L


# 1 · the sea swallows the city, except one house
@shot('s01', 0., TL['S2'])
def s01(t0, t1):
    core.expo(0, .22); M.hdri('evening_road_01_puresky', .22, 150); sun(205, 24, 1.9, (.66, .80, 1.)); lv = lambda t: kf(t, [(-.3, 17.), (2.7, 27.), (9, 27.4)]); opensea(lv, en=1700., deep=(.004, .048, .066))
    follow(t0, t1, lambda t: dict(pos=kf(t, [(-.6, (-34, -112, 108)), (TL['EXCEPT'], (-16, -88, 86)), (t1 + .4, (-7, -62, 64))]), at=kf(t, [(-.6, (0, -14, 4)), (t1, (0, -8, 8))]), lens=kf(t, [(0, 31.), (t1, 35.)]), fstop=16))


# 2 · at its door: the wall of water leans in, and falls back
@shot('s02', TL['S2'], TL['S3'])
def s02(t0, t1):
    core.expo(0, .30); M.hdri('evening_road_01_puresky', .22, 150); sun(205, 30, 1.5, (.62, .78, 1.)); s = TL['STILL']
    opensea(lambda t: 30., lambda t: kf(t, [(s - 1.6, 0.), (s + .25, 1.15), (s + 1.25, -.12), (s + 2.2, 0.)]), at=8., en=520., clear=.2, n=0, deep=(.004, .040, .056), col=(1., .74, .46))
    follow(t0, t1, lambda t: dict(pos=kf(t, [(t0, (-13.6, -17.5, 4.4)), (t1, (-12.4, -18.6, 5.2))]), at=kf(t, [(t0, (12., -2., 12.)), (s, (13., -1., 15.5)), (t1, (12., -1., 14.))]), lens=18, fstop=9))


# 3 · he asks the sea for land: the water steps back, and a city stands there
@shot('s03', TL['S3'], TL['S4'])
def s03(t0, t1):
    from rk import yagna
    core.expo(0, -.25); M.hdri('kloppenheim_06_puresky', .8, DAWN); sun(172, 9, 3.6, (1., .62, .32), 2., .8); sun(-30, 30, .5, (.70, .76, 1.), 20., 0.); DW.palette(False, 460., (.95, .60, .36)); T = yagna.Tailor(); k, f = DW.krishna(T); T.done(); k.rotation_euler.z = math.pi
    B = lambda X, Y: -14. * DW.ssn(Y, 5, 40) - 26. * DW.ssn(Y, 470, 620) + .0 * X; DW.bed((-300, 300, -14, 900), B); C = DW.City(170, 0, 700, 30., 5, box=(-250, 250, 62, 430)); W = DW.Flat((-300, 300, -4, 900), B, amp=.8, mat=DW.sea_mat('s3sea', deep=(.02, .06, .08), clear=.0, haze=600., hcol=(.95, .62, .38)))
    a, b, c = TL['ASKED'], TL['STEPPED'], TL['ROSE']; lv = lambda t: kf(t, [(b - 1.1, -.5), (c - .75, -17.)])
    def fn(t): W(t, lv(t)); C.put(lambda x, y: (-14.2 - 46. * (1 - ss((t - (c - 1.25) - (y - 62) / 1100. - abs(x) / 800.) / 1.45)), 0, 0)); f.rotation_euler.z = .06 * math.sin(t * 2.6)
    frames(fn); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0, (.75, -5.6, 1.05)), (t1, (.55, -7.4, 1.25))]), at=kf(t, [(t0, (.45, 20, 3.4)), (c - .6, (.4, 20, 4.4)), (t1, (.3, 20, 7.6))]), lens=30, focus=(0, 0, 1.4), fstop=8))


# 4 · he leaves: a feather on the sand; the sea comes back for it (1 unit = 10 cm)
@shot('s04', TL['S4'], TL['S5'])
def s04(t0, t1):
    core.expo(0, -.20); M.hdri('kloppenheim_06_puresky', .75, DAWN); sun(150, 18, 3.6, (1., .68, .40), 1.5, .8); B = lambda X, Y: -.085 * Y + .10 * np.sin(Y * 1.9 + .8 * np.sin(X * .5)) * np.exp(-((Y - 2) / 14.) ** 2) + 0 * X; DW.bed((-30, 30, -14, 70), B, mats.pbr_mat('sand4', 'Ground054', .16, (.86, .68, .50), .62, 1.4), rough_=.35, f=.35, ny=420, nx=220, pw=1.3)
    F = DW.feather('hero', 'feather', 9.); W = DW.Flat((-30, 30, -14, 70), B, nx=300, ny=460, amp=.55, pw=1.4, lo=3, hi=16, mat=DW.sea_mat('s4sea', deep=(.02, .10, .11), clear=.75, rough=.06)); c = TL['BACK']; lv = lambda t: kf(t, [(t0, -2.0), (c - 1.35, -1.7), (c + .15, .62), (t1 + .3, 1.0)])
    def fn(t):
        L = lv(t); W(t, L, lambda X, Y: (.35 * DW.fb(X * .22 + 0 * Y, Y * .10 + 0 * X, 0 * X * Y + t * .3, 1., 3), .25 * np.exp(-((L + .085 * Y) / .8) ** 2))); q = ss((t - t0 + .55) / 1.35); fl = max(.16, L + .06); dr = max(0., t - c)
        F.location = (-5.2 + 1.6 * (1 - q) * math.sin(t * 4.2) - .5 * dr, -.8 + 1.7 * dr, fl + 6.5 * (1 - q) ** 1.2); F.rotation_euler = (.5 * (1 - q) * math.sin(t * 5) + .10 * math.sin(t * 3) * min(1, dr * 2), -.35 * (1 - q), math.radians(16) + .45 * (1 - q) + .22 * dr)
    frames(fn); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0, (.4, -15., 8.2)), (t1, (.2, -13.4, 6.6))]), at=kf(t, [(t0, (0, 4.4, .4)), (t1, (0, 6.4, .8))]), lens=33, focus=(0, -.4, .3), fstop=2.2))


# 5 · Arjuna leads the people out; the ground behind them goes under
@shot('s05', TL['S5'], TL['S6'])
def s05(t0, t1):
    from rk import yagna
    core.expo(0, .10); M.hdri('evening_road_01_puresky', .20, -118); sun(196, 24, 2.2, (1., .82, .62), 2., .5); sun(20, 40, .55, (.6, .75, 1.), 20., 0.); DW.palette(False, 330., (.24, .33, .40)); T = yagna.Tailor(); P = DW.March(T, 110, 3.9, 3.4, 40.); ar = [T.mesh(DW.walking(i / 8, R=(-.16, -.20, -.10)), 'king', 0, 0) for i in range(8)]; o = P.add(ar, (.4, 1.0), 1.98, 1.25, .1, 0.); T.done()
    bow = M.tube('bow', np.stack([.0 * np.linspace(-1, 1, 24), -.30 * (1 - np.linspace(-1, 1, 24) ** 2) + .05, np.linspace(-.95, .95, 24)], -1), .022, M.gold('bowg', .3), 'march', o); bow.location = (-.33, -.22, 1.02); bow.rotation_euler = (.10, .10, .2)
    DW.pave(500); DW.City(120, 0, 420, 30., 9, box=(-190, 190, 16, 330)); [setattr(x, 'hide_render', True) for x in core.objs('city') if x.name.startswith('hall') and abs(x.location.x) < 17]; W = DW.Flat((-190, 190, -4, 420), lambda X, Y: 0 * X * Y, nx=300, ny=520, amp=1.2, pw=1.6, mat=DW.sea_mat('s5sea', deep=(.012, .075, .092), clear=0., haze=420., hcol=(.30, .42, .50))); u = TL['UNDER']; fr = lambda t: kf(t, [(t0 - .5, 170.), (TL['STEP'], 88.), (u, 40.), (t1 + .3, 33.)])
    def surge(t):
        y0 = fr(t)
        def h(X, Y): q = Y - y0 - 9. * DW.fb(X * .045 + 0 * Y, 0 * X * Y + t * .35, 0 * X * Y, 1., 7) - .0018 * X * X; b = DW.ssn(q, 0, 7); return 3.2 * DW.ssn(q, -.5, .5) + 18. * b * (1 - .25 * DW.ssn(q, 12, 45)) + 15. * DW.ssn(q, 25, 160), .50 * np.exp(-((q - 7.5) / 3.) ** 2) + .52 * np.exp(-((q - .5) / 2.) ** 2) + .20 * DW.ssn(q, 0, 10), np.clip(.34 * np.exp(-((q - 6.2) / 2.) ** 2) + .16 * DW.ssn(q, 0, 4) * np.exp(-np.maximum(q - 6, 0) / 6.) * (1 + 2.2 * DW.fb(X * .11 + 0 * Y, Y * .11 + 0 * X, 0 * X * Y - t * .5, 1., 9)), 0, 1)
        return h
    frames(lambda t: (P.at(t - t0), W(t, -3., surge(t)))); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0, (3.0, -8.2, 1.7)), (t1, (2.6, -15.8, 4.6))]), at=kf(t, [(t0, (-.4, 16, 5.0)), (t1, (-.2, 20, 6.8))]), lens=28, focus=(0, 0, 1.5), fstop=5.6))


# ------------------------------------------------------------------ the sea bed off Dwarka today (1 unit = 10 cm)
SEA = (.007, .150, .200)      # what the water turns everything into with distance
def seabed():
    from rk import shore, setu, yagna
    core.expo(0, .25); U = shore.Undersea(dist=48., top=17., col=SEA); sun(20, 58, 2.6, (.75, 1., .92), 3., .3); [setu.fog(bpy.data.materials[k], q, SEA) for k, q in ((next(m.name for m in bpy.data.materials if m.name.startswith('ceiling')), 46.), (U.B.mat.name, 150.))]; M.world([(0, SEA), (1, (.02, .40, .50))], 1.); st = DW.dive_stone(dist=52., col=SEA); sp = M.spot('torch', (0, -8, 4), (0, 10, -4), 42000., (1., .93, .80), 42, .7, .4); return U, st, sp
def torch(sp, p, at): sp.location = p; sp.rotation_euler = (V(at) - V(p)).to_track_quat('-Z', 'Y').to_euler()


# 6a · cut blocks
@shot('s06a', TL['S6'], TL['S6B'])
def s06a(t0, t1):
    U, st, sp = seabed(); r = random.Random(4); a = DW.ell('ell', st); a.location = (.6, 3.6, -3.2); a.rotation_euler = (math.radians(20), math.radians(-6), math.radians(16)); a.scale = (1.15,) * 3
    for i, (x, y, z, q, sx) in enumerate(((-7.6, 9.5, -4.3, 8, 11), (7.4, 11.5, -4.2, -6, 11), (-3.6, 16.5, -4.4, 5, 12), (9.6, 19.5, -4.2, 3, 11), (-13, 19, -4.2, -8, 12), (2.6, 24.5, -4.4, -3, 12), (-9.2, 28, -4.2, 6, 11), (13.5, 29, -4.3, 8, 12), (-1, 33, -4.2, 2, 12))): b = DW.block('blk%d' % i, st, (sx, 5.6 + (i % 3) * .4, 2.6 + (i % 2) * .6), seed=i); b.location = (x, y, z); b.rotation_euler = (math.radians(r.uniform(-4, 4)), math.radians(r.uniform(-3, 3)), math.radians(q))
    def fn(t): q = (t - t0) / (t1 - t0); U.put(t, lambda x: (-1.5, -4.5, 1.5), [(t0 + .15 + k * 1.2, 1.) for k in range(4)]); torch(sp, (3.5, -9 + 5 * q, 9.), (kf(t, [(t0, -9.), (t0 + 1.3, .6), (t1, 2.2)]), 4 + 5 * q, -3.6))
    frames(fn); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0, (2.6, -14., 10.6)), (t1, (.8, -8.6, 7.4))]), at=kf(t, [(t0, (0, 11, -2.2)), (t1, (.3, 9.5, -2.6))]), lens=26, focus=(.6, 4, -3), fstop=5.6))


# 6b · stone anchors
@shot('s06b', TL['S6B'], TL['S7'])
def s06b(t0, t1):
    U, st, sp = seabed(); r = random.Random(8); a = DW.anchor('anch', st); a.location = (-1.6, 9., -5.6); a.rotation_euler = (math.radians(64), math.radians(9), math.radians(-14))
    for i in range(26):
        k = i % 4; x, y = r.uniform(-17, 17), 20 + i * 1.3; o = (DW.anchor('a%d' % i, st) if k == 0 else DW.grapnel('g%d' % i, st) if k in (1, 3) else DW.ringstone('r%d' % i, st)); o.location = (x, y, -4.7); o.rotation_euler = ((math.radians(r.uniform(-14, 10)), math.radians(r.uniform(-14, 14)), 0) if k == 2 else (math.radians(82 + r.uniform(-10, 10)), 0, 0)); o.rotation_euler.z = r.uniform(0, 6.28) if k != 2 else 0.; o.scale = (.72,) * 3 if k == 0 else (1.05,) * 3
    o = DW.ringstone('hero2', st); o.location = (7.2, 6.5, -4.5); o.rotation_euler = (math.radians(18), math.radians(-22), 0); o = DW.grapnel('hero3', st); o.location = (-9., 6., -4.4); o.rotation_euler = (math.radians(84), 0, math.radians(-52))
    def fn(t): q = (t - t0) / (t1 - t0); U.put(t, lambda x: (-9, 18, -2.), [(t0 + k * .8, .5) for k in range(4)]); torch(sp, (3., -5 + 3 * q, 8.), (-1.0 + 1.5 * math.sin(t * .8), 14, kf(t, [(t0, -3.), (t0 + 1.2, 3.), (t1, 1.)])))
    frames(fn); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0, (1.8, -9.0, 4.2)), (t1, (1.0, -11.6, 11.2))]), at=kf(t, [(t0, (-1.0, 12, 1.4)), (t1, (-.4, 17, -1.2))]), lens=25, focus=(-1, 12, 0), fstop=4.))


# 7 · one set of stones, two answers
@shot('s07', TL['S7'], TL['S8'])
def s07(t0, t1):
    from rk import setu
    U, st, sp = seabed(); sp.data.energy = 22000.; r = random.Random(6); col = SEA; DW.palette(False, 70., col); h = bpy.data.objects.new('pal', DW.hall(0)); core.coll('pal').objects.link(h); h.scale = (.72,) * 3; h.rotation_euler.z = math.radians(24); PL = [core.point_light('pl%d' % i, p, 1., (1., .60, .22), 1., 'pal') for i, p in enumerate(((-7, 13, 1), (13, 14, 3), (3, 13, 9)))]; up = M.spot('pup', (3, 17, -3.5), (3.5, 28, 14), 1., (1., .66, .30), 70, .8, 1.); x_ = TL['PIVOT']
    wd = setu.fog(mats.principled('hull', (.050, .026, .014), .7), 60., col); b = DW.boat('ship', wd, 'ship', 30.); b.rotation_euler.z = math.radians(16); rope = M.tube('rope', np.linspace((0, 0, 0), (1, 0, 0), 24), .11, setu.fog(mats.principled('ropem', (.40, .30, .17), .9), 60., col), 'ship'); from rk import squirrel as SQ; RG = SQ.Grid('ropeg', 26, 8, rope.data.materials[0], 'ship'); rope.hide_render = True
    for i in range(15): b_ = DW.block('blk%d' % i, st, (r.uniform(9, 11.5), r.uniform(4.6, 5.6), r.uniform(2.2, 2.9)), seed=i); b_.location = (-12.4 + (i % 5) * 6.2 * 1.0 + (3.1 if (i // 5) % 2 else 0), 9 + (i // 5) * 7.5 + r.uniform(-.8, .8), -4.2); b_.rotation_euler = (math.radians(r.uniform(-5, 5)), math.radians(r.uniform(-4, 4)), math.radians(r.uniform(-9, 9))); b_.scale = (.52, 1, 1)
    an = DW.anchor('an', st); an.location = (-5.4, 4.6, -5.3); an.rotation_euler = (math.radians(68), math.radians(5), math.radians(-12)); an.scale = (.52,) * 3; top = V((-5.2, 7.4, 3.0))
    def fn(t):
        U.put(t, lambda x: (9, 22, -3.), [(t0 + k * 1.1, .5) for k in range(6)]); y = kf(t, [(TL['ONEA'] - .75, 0.), (TL['ONEA'] + .65, 1.), (x_, 1.), (x_ + .8, 0.)]); n = kf(t, [(x_ + .1, 0.), (TL['NO'] + .1, 1.)]); h.location = (3.5, 27, -4.8 - 30 * (1 - y)); h.hide_render = y < .01; [setattr(l.data, 'energy', 5200. * y + .01) for l in PL]; up.data.energy = 30000. * y + .01
        b.location = (24. - 20.5 * n, 24., 15.4 + .5 * math.sin(t * 1.5)); b.rotation_euler.x = .06 * math.sin(t * 1.3); P0 = V(b.location) + V((-11., -3., -1.)); s = np.linspace(0, 1, 26)[:, None]; C = np.array(top)[None] * (1 - s) + np.array(P0)[None] * s; C[:, 2] -= 2.2 * (1 - .6 * n) * np.sin(math.pi * s[:, 0]); a = np.linspace(0, 6.283, 9)[:-1]; RG.put(C[:, None] + .13 * np.stack([np.cos(a), np.sin(a), 0 * a], -1)[None]); [setattr(o, 'hide_render', n < .01) for o in (b, *b.children, RG.o)]; torch(sp, (2, -7, 9.), (-1.5, 9, -4.))
    frames(fn); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0, (1.0, -13., 6.2)), (x_, (.4, -10.8, 5.0)), (t1, (.2, -11.4, 4.0))]), at=kf(t, [(t0, (0, 14, 1.6)), (x_, (0, 14, 3.0)), (t1, (0, 14, 4.8))]), lens=24, focus=(0, 14, 0), fstop=8.))


# 10b · the tide climbs towards the house from every side, and goes back
@shot('s10b', TL['S10B'], TL['S11'])
def s10b(t0, t1):
    core.expo(0, .22); M.hdri('evening_road_01_puresky', .25, 150); sun(205, 24, 1.9, (.66, .80, 1.)); g = TL['GOES']; opensea(lambda t: kf(t, [(t0 - .3, 22.), (g - .25, 28.5), (t1 + .3, 12.)]), lambda t: kf(t, [(t0 - .3, .0), (g - .2, .42), (g + .75, -.15), (t1, 0.)]), en=1700., wide=4000., deep=(.004, .048, .066))
    follow(t0, t1, lambda t: dict(pos=kf(t, [(t0, (20, -58, 58)), (t1, (26, -72, 66))]), at=(0, -4, 11), lens=31, fstop=16))


# 11 · sunrise: the house, a calm sea
@shot('s11', TL['S11'], TL['CARD'] + .5)
def s11(t0, t1):
    core.expo(0, -.10); M.hdri('kloppenheim_06_puresky', .8, DAWN); sun(172, 9, 3.0, (1., .66, .36), 2., .8); sun(-52, 22, 1.7, (1., .76, .52), 6., 0.); opensea(lambda t: 13., en=1300., amp=.5, clear=.5, deep=(.012, .075, .085))
    follow(t0, t1, lambda t: dict(pos=kf(t, [(t0, (-16, -92, 50)), (t1, (-4, -76, 40))]), at=kf(t, [(t0, (0, 0, 21)), (t1, (0, 0, 23))]), lens=29, fstop=16))


def main():
    global cam
    n = A['shot']; t0, t1, fn = SHOTS[n]; core.setup(t1, spp=int(A.get('spp', 16))); ee = core.sc.eevee
    for k, v in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('shadow_pool_size', '1024')):
        try: setattr(ee, k, v)
        except Exception as e: print('eevee opt', k, e)
    if 'rt' in A: ee.use_raytracing = A['rt'] == '1'
    if 'rs' in A: ee.ray_tracing_options.resolution_scale = A['rs']
    cam = core.Cam(clip_end=5000); random.seed(163); fn(t0, t1); print('BUILT', n, len(bpy.data.objects), flush=True); people.bake_subsurf()
    if 'mid' in A: A['stills'] = ','.join('%.2f' % (t0 + (t1 - 1 / FPS - t0) * float(x)) for x in A['mid'].split('/'))
    if 'render' in A: A['frames'] = '%f:%f' % (t0, t1 - 1 / FPS)
    core.run(A.get('out', 'out/dwarka_plates'), t1, cam)
main()
