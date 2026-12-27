# blender/lothal.py: "They moved a GODDESS to dig this mound." (reel/lothal). Every shot is its own small Blender scene, built only when it is asked for
# (tools/lothal_render.sh). Times are reel seconds. The kit is rk/lothal.py; every measurement is from S. R. Rao's report (STORYBOARD.md).
#   blender -b --factory-startup -P blender/lothal.py -- --shot=s07 --mid=0/.5/.95 --pct=35 --out=out/lothal_bl/s07
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector
from rk import core, mats, world, people, macro as M, dwarka as DW, lothal as LO
from rk.core import FPS, A, K
V = Vector; SHOTS = {}; TL = core.load_tl('out/lothal_bl/tl.json'); cam = None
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
def spline(t, keys):
    """A smooth path through [(t, tuple), ...] that never stops at a key."""
    T = [k[0] for k in keys]; P = np.array([k[1] for k in keys], float); t = max(T[0], min(T[-1], t)); i = max(0, min(len(T) - 2, int(np.searchsorted(T, t, 'right')) - 1)); g = lambda j: (P[min(j + 1, len(T) - 1)] - P[max(j - 1, 0)]) / (T[min(j + 1, len(T) - 1)] - T[max(j - 1, 0)]) * (0 if j in (0, len(T) - 1) else 1)
    h = T[i + 1] - T[i]; u = (t - T[i]) / h; return tuple((2 * u ** 3 - 3 * u ** 2 + 1) * P[i] + (u ** 3 - 2 * u ** 2 + u) * h * g(i) + (-2 * u ** 3 + 3 * u ** 2) * P[i + 1] + (u ** 3 - u ** 2) * h * g(i + 1))
frames = lambda fn: (people.on_frame(fn), fn(0.))
def follow(t0, t1, fn, n=10):
    """Key the camera from a function of time."""
    k = max(2, int((t1 - t0) * n))
    for i in range(k + 1):
        t = t0 + (t1 - 1 / FPS - t0) * i / k; d = fn(t)
        if isinstance(d.get('focus'), tuple): d['focus'] = (V(d['focus']) - V(d['pos'])).length
        cam(t, interp='LINEAR', **d)
DAWN = -124.             # turns the dawn sky so that its sun stands just right of straight ahead (+Y)


# ------------------------------------------------------------------ the mound (1 unit = 10 cm): her stones on its top, the trench behind
PIT = (-26., 22., 34., 92.)
def mound(past=False):
    from rk import squirrel as SQ
    X = np.linspace(-170, 170, 300)[None]; Y = (-60 + 330 * np.linspace(0, 1, 360) ** 1.35)[:, None]; r2 = (X / 150.) ** 2 + ((Y - 20) / 150.) ** 2; Z = -26 * DW.ssn(r2, .12, 1.6) + 2.0 * DW.fb(X * .03 + 0 * Y, Y * .03 + 0 * X, 0 * X * Y, 1., 5, 5) * DW.ssn(np.hypot(X, Y), 7, 30) + .16 * DW.fb(X * .5 + 0 * Y, Y * .5 + 0 * X, 0 * X * Y, 1., 7, 4)
    x0, x1, y0, y1 = PIT; ed = np.minimum(np.minimum(X - x0, x1 - X), np.minimum(Y - y0, y1 - Y)) + 1.2 * DW.fb(X * .2 + 0 * Y, Y * .2 + 0 * X, 0 * X * Y, 1., 3, 4); Z = Z + (-34 * DW.ssn(ed, -.4, 1.6) if not past else 0) + (0 if past else 6.5 * np.exp(-((np.hypot((X - 44) / 1.5, Y - 60) - 0) / 14.) ** 2) * (1 + .3 * DW.fb(X * .3 + 0 * Y, Y * .3 + 0 * X, 0 * X * Y, 1., 9, 4)))
    G = SQ.Grid('mound', 360, 300, LO.soil('moundsoil', 10., crack=.55, cell=6.5, deep=.38), 'mound', closed=False); G.put(np.stack([X + 0 * Z, Y + 0 * Z, Z], -1)); return lambda x, y: float(Z[np.abs(Y[:, 0] - y).argmin(), np.abs(X[0] - x).argmin()])
def tools(h):
    """Spades, a pick, baskets, a ladder that has slipped."""
    wd = LO.nmat('toolwood', (.22, .12, .06), (.34, .21, .11), .8, .75, .4, .03); ir = mats.principled('iron', (.045, .040, .038), .55, .6); bs = LO.nmat('basket', (.34, .23, .11), (.20, .13, .06), 3., .9, 1., .08); g = 'tools'
    def lad(p, q, w=3.6, n=11):
        p, q = V(p), V(q); [M.tube('lr%d' % s, np.linspace(p + V((s * w / 2, 0, 0)), q + V((s * w / 2, 0, 0)), 5), .30, wd, g) for s in (-1, 1)]; [M.tube('lg%d' % i, np.linspace(p.lerp(q, (i + .5) / n) + V((-w / 2, 0, 0)), p.lerp(q, (i + .5) / n) + V((w / 2, 0, 0)), 3), .2, wd, g) for i in range(n) if i != 6]
    lad((-8, 40, -34), (-15, 33.5, 14))
    for (x, y, yaw, k) in ((9, 24, 2.75, 0), (-13, 21, 2.3, 1), (17, 17, -.6, 0)):
        z = h(x, y) + .5; d = V((math.cos(yaw), math.sin(yaw), .0)); M.tube('hd', np.linspace(V((x, y, z)), V((x, y, z)) + d * 11, 4), .24, wd, g)
        if k: e = V((x, y, z)); sd = V((-d.y, d.x, 0)); M.tube('pk', np.array([e + sd * a * 3.4 + d * (.25 * a * a) for a in np.linspace(-1, 1, 9)]), .3, ir, g, radii=[.08, .2, .3, .4, .45, .4, .3, .2, .08])
        else: o = core.box('sp', (0, 0, 0), (3.4, 2.6, .16), ir, g, bevel=.05, part=False); o.location = V((x, y, z)) - d * 1.3; o.rotation_euler = (.15, .1, yaw)
    for x, y, tip in ((-6.5, 25, .30), (12.5, 26, .12), (-19, 28, .2)): o = core.lathe('bask', [(0, 0), (1.5, 0), (2.3, .7), (2.7, 1.5), (2.55, 1.5), (2.1, .75), (1.4, .2), (0, .2)], bs, g, segs=36, part=False); o.location = (x, y, h(x, y) + (.15)); o.rotation_euler = (tip, 0, x)
def men(spots, h, col=(.020, .016, .016), rim=1.1, g='men'):
    """Workers standing back, dark against the light: turbans, a stick or a spade in some hands. spots = [(x, y, yaw, height, what)]."""
    from rk import yagna
    from rk.garuda import rimmed
    T = yagna.Tailor(); m = rimmed('mendark', col, (1., .55, .26), rim, 7.); r = random.Random(3); pz = [dict(yagna.POSES['stand'], mk=0, shaven=1, head=a, twist=b, lean=c, hips=.97, R=R, L=L_, aL=aL) for a, b, c, R, L_, aL in ((.30, .2, .06, (-.14, -.12, -.50), (.14, -.12, -.50), (.14, .06, .10)), (.15, -.3, 0., (.10, -.30, -.16), (.14, -.10, -.50), (.17, -.08, .10)), (.50, .1, .12, (-.10, -.30, -.40), (.10, -.30, -.40), (.12, .02, .10)), (.05, .35, -.04, (-.24, -.06, -.30), (.24, -.06, -.30), (.18, .10, .10)))]
    for i, (x, y, yaw, k, what) in enumerate(spots):
        me_ = me = T.mesh(pz[i % 4], 'rishi', i % 3, i % 3); o = bpy.data.objects.new('man%d' % i, DW.silhouette(me, m)); core.coll(g).objects.link(o); q = 10 * k; o.scale = (q,) * 3; o.location = (x, y, h(x, y) - .3); o.rotation_euler.z = yaw
        LO.pagdi(o, me_, m, g, i)
        if what: M.tube('stick%d' % i, np.linspace((-.34, -.22, 0), (-.30, -.26, 1.45), 4), .016, m, g, o)
        if what == 2: b_ = core.box('blade', (0, 0, 0), (.24, .02, .30), m, g, part=False); b_.parent = o; b_.location = (-.30, -.26, 1.58)
    T.done()


# 1 · her stones at dusk, men with spades behind; then only the empty ring; the lamp goes out
@shot('s01', 0., TL['S2'])
def s01(t0, t1):
    from rk import lamps
    D, X = TL['DAYS'] - .12, TL['DEAD']; M.hdri('kloppenheim_06_puresky', .34, DAWN + 6); core.expo(0, .25); core.expo(D - 2 / FPS, .25); core.expo(D, -.75); h = mound(); S = LO.Shrine(); tools(h); men([(-10.5, 29, .30, .95, 2), (-15.5, 33, .45, .90, 0), (11.5, 30, -.35, .97, 2), (16.5, 27, -.5, .92, 1)], h, rim=.55)
    k1 = core.Sun(angle=3.); k1.data.specular_factor = .3; k1(0, 158, 11, 5.2, 'CONSTANT', (1., .50, .22)); k1(D, 158, 7, 1.0, 'CONSTANT', (.75, .50, .50)); M.area('fill', (-16, -26, 18), (0, 0, 2), 14, 3400, (1., .66, .42)); S.lamp.snuff(X - .02, .16); lamps.puff('smk', tuple(V((1.5, -4.5, 1.4))), X + .08, 'shrine', 1.6, .8)
    dst = M.dust('dst', 260, (44, 34, 16), (0, 12, 7), .028, mats.emit_mat('dstm', (1., .62, .32), 1.5), 'dst', 4, (1.6, .4, .2)); fd = dst if callable(dst) else (lambda t: None)
    def fn(t): S.show(S.gods, t < D); fd(t)
    frames(fn); follow(t0, t1, lambda t: dict(pos=kf(t, [(-.5, (-4.8, -19.5, 5.4)), (D, (-2.4, -16.4, 5.0)), (t1 + .5, (-.6, -14.6, 5.2))]), at=kf(t, [(-.5, (.2, 4, 3.6)), (t1, (.5, 3, 2.9))]), lens=31., focus=(0, .4, 2.), fstop=4.))


# 2 · the tools lie where they fell; the men will not come near
@shot('s02', TL['S2'], TL['S3'])
def s02(t0, t1):
    M.hdri('kloppenheim_06_puresky', .26, DAWN + 6); q = TL['ANGRY']; core.expo(0, .0); h = mound(); tools(h); men([(-27, 104, .25, .93, 0), (-20.5, 110, .1, .97, 1), (-17, 102, .3, .88, 0), (-3, 106, -.1, .95, 2), (3.5, 112, .2, .90, 0), (17, 103, -.3, .98, 1), (22, 109, -.1, .89, 0), (29, 104, -.4, .94, 0)], h, rim=1.8); S = LO.Shrine(lamp=False); S.show(S.gods, False)
    k1 = core.Sun(angle=3.); k1(0, 164, 9, 2.6, 'CONSTANT', (1., .50, .26)); M.area('fill', (-20, -10, 30), (0, 30, 0), 24, 9000, (.62, .70, 1.)); fl = core.Sun(angle=6.); [fl(t, -30, 50, e, 'LINEAR', (.70, .80, 1.)) for t, e in ((0, 0.), (q - .10, 0.), (q - .04, 3.2), (q + .06, .4), (q + .12, 2.4), (q + .5, 0.))]
    dst = M.dust('dst', 300, (70, 70, 30), (0, 55, 8), .055, mats.emit_mat('dstm', (1., .58, .30), 1.2), 'dst', 4, (3.2, .4, .2)); frames(dst if callable(dst) else (lambda t: None))
    follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .5, (13., 2.5, 8.8)), (t1 + .5, (4., 6., 10.5))]), at=kf(t, [(t0, (-2, 40, 4.)), (t1, (-2, 60, 6.4))]), lens=27., focus=(-3., 27., 1.), fstop=5.6))


# 3 · her stones, close, in the evening sun; and for a moment, light off water
@shot('s03', TL['S3'], TL['S4'])
def s03(t0, t1):
    M.hdri('kloppenheim_06_puresky', .55, DAWN - 40); core.expo(0, -.15); h = mound(True); S = LO.Shrine(); k1 = core.Sun(angle=1.6); k1(0, 58, 21, 4.6, 'CONSTANT', (1., .68, .40)); k1.data.specular_factor = .4; M.area('fill', (-14, -12, 9), (0, 0, 2), 9, 900, (.70, .82, 1.)); q = TL['SEA'] - .35
    sp = [M.spot('w%d' % i, (-7 + 3.2 * i, -11, 12 + i), (0, 0, 2), 0., (.22, .80, 1.), 34, 1., .4) for i in range(5)]; sp = [x if hasattr(x, 'data') else x[0] for x in sp]
    def fn(t):
        k = ss((t - q) / .5)
        for i, l in enumerate(sp): l.data.energy = 11000 * k * max(0., .5 + .5 * math.sin(t * (4.1 + i * .7) + i * 2.1)) ** 2; l.rotation_euler = (V((math.sin(t * 1.7 + i * 1.3) * 3.4, .6, 1.6 + 1.3 * math.sin(t * 2.3 + i)))- V(l.location)).to_track_quat('-Z', 'Y').to_euler()
    frames(fn); a = lambda t: kf(t, [(t0 - .6, -26.), (t1 + .6, 16.)]); R = lambda t: kf(t, [(t0, 13.4), (t1, 10.6)])
    follow(t0, t1, lambda t: dict(pos=(R(t) * math.sin(math.radians(a(t))), -R(t) * math.cos(math.radians(a(t))), kf(t, [(t0, 3.2), (t1, 4.6)])), at=(.1, .5, kf(t, [(t0, 1.9), (t1, 2.3)])), lens=37., focus=(0, -.2, 2.2), fstop=2.6))


# 5 · the ground cut open (metres): she is carried off, and the earth goes down under her place
@shot('s05', TL['S5'], TL['S6'])
def s05(t0, t1):
    from rk import kovil as KV
    M.hdri('kloppenheim_06_puresky', .45, DAWN + 6); core.expo(0, .05); k1 = core.Sun(angle=2.); k1(0, 158, 14, 4.6, 'CONSTANT', (1., .58, .30)); fk = M.area('face', (-3.4, -5.2, 2.6), (0, .4, -1.2), 3.2, 520, (1., .84, .66)); fk = fk if hasattr(fk, 'data') else fk[0]; H, G, E = TL['HOME'], TL['DUG'], TL['SITTING']
    mt = KV.strata_mat('lostrata', [(-3.4, (.16, .10, .062)), (-2.95, (.30, .19, .11)), (-2.42, (.045, .034, .030)), (-2.20, (.38, .15, .075)), (-1.55, (.36, .27, .18)), (-1.05, (.22, .145, .085)), (-.42, (.42, .33, .22)), (9, (.27, .185, .11))], shells=((-1.55, -1.30),)); SL = KV.Slab(x=(-9, 9), face=.35, back=22., deep=-8., mat=mt, nx=300, ny=90, nz=90)
    dep = lambda t: 2.42 * kf(t, [(G - .10, 0.), (E + .15, 1.)]); top = lambda t: (lambda X, Y: .04 * np.sin(X * 1.3) - .012 * X * X - dep(t) * DW.ssn(1.18 - np.maximum(np.abs(X) , np.abs(Y - .9) * .95), -.03, .10))
    S = LO.Shrine(); S.root.scale = (.1,) * 3; mv = lambda t: 0.; lift = lambda t: ss((t - t0 + .10) / .75); wx = lambda t: 1.45 * max(0., t - t0 - .50) + 0.
    from rk import yagna
    TT = yagna.Tailor(); WK = [[TT.mesh(DW.walking(i / 8, mk=0, shaven=j, R=(-.02, -.34, -.28), L=(.02, -.34, -.28)), 'rishi', 1 - j, j) for i in range(8)] for j in range(2)]; ST = [TT.mesh(dict(yagna.POSES['stand'], mk=0, shaven=j, lean=.12, R=(-.02, -.34, -.28), L=(.02, -.34, -.28)), 'rishi', 1 - j, j) for j in range(2)]; from rk.garuda import rimmed; dm = rimmed('beardark', (.022, .017, .015), (1., .55, .26), .8, 7.); n0 = [V(ST[j]['neck']) for j in range(2)]; WN = [[V(x['neck']) for x in w] for w in WK]; WK = [[DW.silhouette(x, dm) for x in w] for w in WK]; ST0 = ST; ST = [DW.silhouette(x, dm) for x in ST]; BR = [bpy.data.objects.new('bear%d' % j, ST[j]) for j in range(2)]; [core.coll('bear').objects.link(o) for o in BR]; bd = core.box('board', (0, 0, 0), (1.9, .62, .05), LO.nmat('boardw', (.24, .13, .065), (.36, .22, .11), 3., .75, .4, .01), 'bear', bevel=.01, part=False); TT.done(); tq = mats.principled('pagdi', (.62, .10, .03), .85)
    PG = [LO.pagdi(o, ST0[j], dm, 'bear', j) for j, o in enumerate(BR)]; [setattr(o, 'scale', (.93,) * 3) for o in BR]; PL = [[V(x.location) for x in L] for L in PG]
    def carry(t):
        w = t - t0 - .50; bd.location = (wx(t), .95, .02 + .86 * lift(t))
        for j, o in enumerate(BR): fi = int((max(0, w) * 1.35 + .5 * j) % 1 * 8) % 8; o.data = WK[j][fi] if w > 0 else ST[j]; dn = (WN[j][fi] if w > 0 else n0[j]) - n0[j]; [setattr(x, 'location', p + dn) for x, p in zip(PG[j], PL[j])]; o.location = (wx(t) + (1.12 if j else -1.12), .95, .03); o.rotation_euler.z = math.pi / 2 if (w > 0 or j == 0) else -math.pi / 2
    br = LO.nmat('cutbrick', (.42, .19, .10), (.30, .13, .07), 6., .9, .7, .01); r = random.Random(4)
    for sx in (-1, 1):
        for i in range(4):
            for j in range(7): o = core.box('cb', (0, 0, 0), (.27, .2, .062), br, 'cut', bevel=.008, part=False); o.location = (sx * (1.36 + .29 * i) + (j % 2) * .14 * sx, .33 + r.uniform(-.015, .015), -2.86 + j * .07)
    me = [LO.sealing(i, 60) for i in range(3)]; cl = LO.nmat('clay5', (.42, .25, .14), (.30, .17, .10), 8., .9, .4, .004); [m.materials.append(cl) for m in me]
    for i in range(50): o = bpy.data.objects.new('sl%d' % i, me[i % 3]); core.coll('seals').objects.link(o); o.location = (r.uniform(-.62, .62), r.uniform(.45, 1.25), -2.41 + r.uniform(0, .02)); o.scale = (.12,) * 3; o.rotation_euler = (r.uniform(-.4, .4), r.uniform(-.4, .4), r.uniform(0, 6))
    gl = core.point_light('gl', (0, .75, -1.95), 0., (1., .66, .30), .2); cd = [core.box('clod', (0, 0, 0), (.05, .05, .04), br if i % 4 == 0 else LO.nmat('clodm', (.27, .185, .11), (.18, .12, .07), 9.) if i == 1 else bpy.data.materials.get('clodm') or br, 'clods', bevel=.01, part=False) for i in range(90)]; rr = np.random.RandomState(5).rand(90, 6)
    def fn(t):
        SL.put(top(t)); q = mv(t); [setattr(o, 'location', V(o['l0']) + V((10 * wx(t), 0, 8.6 * lift(t)))) for o in S.gods]; S.lamp.root.location = (1.5, -4.5 , .12 - 400 * lift(t)); carry(t); [setattr(o, 'location', V(o['l0']) + V((0, 0, -40 * ss((t - G + .15) / .3)))) for o in S.ring]; fk.location.z = 2.6 - dep(t) * .8; gl.data.energy = 34 * ss((t - E + .35) / .4)
        for i, o in enumerate(cd): u = t - (G - .05 + (E - G + .1) * rr[i, 0]); on = 0 < u < .75; o.hide_render = not on; o.location = (rr[i, 1] * 1.6 - .8 + (rr[i, 3] - .5) * 5 * max(u, 0), .5 + rr[i, 2] - 1.4 * max(u, 0), -dep(t) + (4.2 + 2 * rr[i, 4]) * max(u, 0) - 4.9 * max(u, 0) ** 2); o.rotation_euler = (u * 9 * rr[i, 1], u * 7, 0); o.scale = (.6 + 1.6 * rr[i, 5],) * 3
    for o in S.gods + S.ring: o['l0'] = tuple(o.location)
    S.root.location = (0, .95, .06); frames(fn); z = lambda t: -dep(t - .10)
    follow(t0, t1, lambda t: dict(pos=(kf(t, [(t0, -.9), (t1, .25)]), kf(t, [(t0, -3.2), (G, -3.0), (t1, -2.3)]), 1.1 + z(t) * .86), at=(0., .7, .22 + z(t) * .93), lens=29., focus=(0, .5, z(t)), fstop=7.))


# 6 · fifty sealings in three feet of earth (1 unit = 10 cm)
@shot('s06', TL['S6'], TL['S7'])
def s06(t0, t1):
    from rk import squirrel as SQ
    M.hdri('evening_road_01_puresky', .16, 40); core.expo(0, .25); r = random.Random(12); a, b, c = TL['FIFTY'], TL['HOURS'], TL['PRESSED']; X = np.linspace(-14, 14, 280)[None]; Y = np.linspace(-12, 26, 340)[:, None]; Z = .55 * DW.fb(X * .22 + 0 * Y, Y * .22 + 0 * X, 0 * X * Y, 1., 5, 6) + .10 * DW.fb(X * 2.2 + 0 * Y, Y * 2.2 + 0 * X, 0 * X * Y, 1., 8, 4); h = lambda x, y: float(Z[np.abs(Y[:, 0] - y).argmin(), np.abs(X[0] - x).argmin()])
    G = SQ.Grid('earth', 340, 280, LO.nmat('ashsoil', (.200, .125, .075), (.085, .055, .036), 1.5, .95, .9, .10, (.36, .27, .18)), 'earth', closed=False); G.put(np.stack([X + 0 * Z, Y + 0 * Z, Z], -1)); cl = LO.nmat('clay', (.50, .30, .17), (.36, .20, .115), 1.6, .82, .35, .02); me = [LO.sealing(i, 120) for i in range(6)]; hero = LO.sealing(9, 300, size=.50); [m.materials.append(cl) for m in me + [hero]]
    P = [(0., -.2)]; k = 0
    while len(P) < 50 and k < 9000:
        k += 1; p = (r.uniform(-4.4, 4.4), r.uniform(-4.2, 4.8))
        if min(math.dist(p, q) for q in P) > .98 and math.dist(p, P[0]) > 1.35: P.append(p)
    print('SEALINGS', len(P)); O = []
    for i, p in enumerate(P): o = bpy.data.objects.new('s%d' % i, hero if i == 0 else me[i % 6]); core.coll('seals').objects.link(o); q = 1.35 if i == 0 else r.uniform(.95, 1.25); o.scale = (q,) * 3; o.rotation_euler = (.34, 0, 0) if i == 0 else (r.uniform(-.3, .45), r.uniform(-.35, .35), r.uniform(-.9, .9)); O.append((o, p, h(*p) + (.30 if i == 0 else .06), a - .38 + (b - a + .1) * ((math.dist(p, P[0]) / 6.4) * .8 + .2 * r.random())))
    M.area('key', (-9, 3, 5.5), (0, 0, 0), 3.2, 2600, (1., .72, .44)); M.area('rim', (7, 11, 6), (0, 0, 0), 4, 900, (.55, .72, 1.)); rk = M.area('rake', (3.4, .6, 1.3), (0, -.2, .3), .9, 0., (1., .80, .55)); rk = rk if hasattr(rk, 'data') else rk[0]
    dst = M.dust('dst', 200, (16, 16, 7), (0, 1, 3), .012, mats.emit_mat('dstm', (1., .70, .42), 1.4), 'dst', 4, (.5, .2, .25)); fd = dst if callable(dst) else (lambda t: None)
    def fn(t):
        fd(t); rk.data.energy = 130 * ss((t - c + .8) / .8)
        for o, p, z, w in O: q = float(DW.ssn(t, w, w + .32)); o.location = (p[0], p[1], z - .62 * (1 - q) + .22 * math.sin(math.pi * q)); o.hide_render = bool(q <= 0)
    frames(fn); follow(t0, t1, lambda t: dict(pos=spline(t, [(t0, (-1.2, -8.6, 9.4)), (b, (.2, -7.6, 8.6)), (c, (.55, -4.0, 3.4)), (t1, (.25, -2.55, 1.95))]), at=spline(t, [(t0, (0, .3, 0)), (b, (0, .2, 0)), (c, (0, -.15, .3)), (t1, (0, -.16, .36))]), lens=33., fstop=kf(t, [(t0, 8.), (c, 3.2)])))


# 7, 8 · one take: over her empty ring to the dry dock in front of it; then the water comes and Lothal stands up
@shot('s07', TL['S7'], TL['S9'])
def s07(t0, t1):
    from rk import yagna
    L = TL['LOTHAL']; a, b = L - .55, L + 1.4; sky = world.Sky(); [sky.set(t, k, 'dawn', q, interp='SINE') for t, k, q in ((0, .50, DAWN + 82), (a, .50, DAWN + 78), (b, .72, DAWN))]
    su = core.Sun(angle=1.5); su.data.specular_factor = .25; su(0, -72, 30, 3.0, 'SINE', (1., .82, .62)); su(a, -72, 30, 3.0, 'SINE', (1., .82, .62)); su(b, -160, 15, 4.6, 'SINE', (1., .62, .32)); core.expo(0, -.45, 'SINE'); core.expo(a, -.45, 'SINE'); core.expo(b, -.45, 'SINE')
    land = LO.Land(); K(land.past, 'default_value', a, 0., 'SINE'); K(land.past, 'default_value', b, 1., 'SINE'); LO.dock_walls(); LO.wharf(); W = LO.Water(); town = LO.Town(); LO.warehouse(True); new = LO.warehouse(False); gd = LO.cargo(); S0 = LO.Shrine(lamp=False); S0.show(S0.gods, False); S0.root.scale = (.24,) * 3; S0.root.location = (-43.4, -80.5, 4.12); S0.root.rotation_euler.z = math.pi / 2
    T = yagna.Tailor(); P = LO.Porters(T, 80); T.done(); r = random.Random(2)
    BY = (-88, -62, -36, -10, 18, 46, 76); berth = [LO.ship('b%d' % i, 'ships', r.uniform(17, 20), 1. if i in (2, 5) else 0., r.choice(('red', 'blue')), i) for i in range(7)]; sail = [LO.ship('s%d' % i, 'ships', 20., 1., ('red', 'blue', 'red')[i], 20 + i) for i in range(3)]
    S = TL['SHIPS']; path = [(-150., 172.), (-60., 168.), (-8., 166.), (14., 154.), (18.4, 128.), (18.8, 96.), (21., 52.), (24., 0.), (25., -40.)]; seg = np.r_[0, np.cumsum([math.dist(p, q) for p, q in zip(path, path[1:])])]; Fr = lambda t: ss((t - L + .25) / 1.9)
    def fn(t):
        W(t, LO.FLOOR - 1.6 + 2.85 * ss((t - L + .45) / 1.5), min(1., Fr(t)) if t < L + 1.62 else 1.); town.rise(t, L + .0, 2.3); u = ss((t - L - .15) / .9); new.location.z = -14. * (1 - u); new.hide_render = u <= 0; S0.show(S0.ring, u <= 0); v = ss((t - L - .7) / .6); gd.location.z = -4.5 * (1 - v); gd.hide_render = v <= 0
        up = t > L + 1.25; [setattr(o, 'hide_render', not up) for o in core.objs('people')]; P.at(t - t0)
        for i, o in enumerate(berth): w = next((x / 60 for x in range(200) if Fr(L - .25 + x / 60) * 262 > 110 - BY[i] + 14), 3.) + L - .25; k = ss((t - w) / .7); o.location = (4.6 + .1 * math.sin(i), BY[i], LO.FULL + .12 * math.sin(t * 1.3 + i) - 15. * (1 - k)); o.rotation_euler = (.03 * math.sin(t * 1.1 + i), 0, math.pi / 2 * (1 if i % 2 else -1)); [setattr(c, 'hide_render', k <= 0) for c in o.children]
        for i, o in enumerate(sail):
            s = (seg[4] + 44 - i * 58) + (t - S) * 15.; s = max(0., min(seg[-1], s)); x, y = (float(np.interp(s, seg, [p[j] for p in path])) for j in (0, 1)); x2, y2 = (float(np.interp(min(seg[-1], s + 9), seg, [p[j] for p in path])) for j in (0, 1)); yaw = math.atan2(y2 - y, x2 - x) if s < seg[-1] - 9 else -math.pi / 2; o.location = (x, y, LO.FULL + .1 * math.sin(t * 1.2 + i)); o.rotation_euler = (.04 * math.sin(t * 1.2 + i * 2), 0, yaw); [setattr(c, 'hide_render', t < L + .9) for c in o.children]
    frames(fn)
    C = [(t0 - .3, (-68., -101., 23.)), (TL['S7B'] - .1, (-55., -108., 22.)), (TL['LONGER'] - .1, (-14., -132., 22.)), (L, (-3., -150., 31.)), (S, (-6., -142., 29.)), (t1, (-9., -118., 19.))]; AT = [(t0 - .3, (-57.5, -80., 4.)), (TL['S7B'] - .1, (-45., -77., 3.)), (TL['LONGER'] - .1, (12., -44., -5.)), (L, (12., -34., -7.)), (S, (3., -18., -6.)), (t1, (-1., 14., -4.))]
    follow(t0, t1, lambda t: dict(pos=spline(t, C), at=spline(t, AT), lens=kf(t, [(t0, 25.), (TL['LONGER'], 21.), (t1, 21.)]), fstop=22.))


# ------------------------------------------------------------------ her new place by the dock: 11 at night, among what is gone; 12 at dawn
def newplace(night):
    from rk import lamps
    LO.Land(); LO.dock_walls(); LO.wharf(); d, flag = LO.deri(loc=(-4.6, -98., 0.)); S = LO.Shrine(ring=False); S.root.scale = (.145,) * 3; S.root.location = (-4.6, -97.86, .47); S.lamp.root.location = (.0, -4.6, .0); S.lamp.light.data['base'] = 16. if night else 8.; S.lamp.E = 16. if night else 8.; town = LO.Town(); town.rise(-10., 0.); LO.warehouse(True); return d, flag, S
@shot('s11', TL['S11'], TL['S12'])
def s11(t0, t1):
    from rk import lamps
    lamps.night_sky(light=.22); core.expo(0, .35); k1 = core.Sun(angle=2.); k1(0, 118, 34, .26, 'CONSTANT', (.55, .70, 1.)); d, flag, S = newplace(True); g1, g2, q = TL['GONE1'], TL['GONE2'], TL['SHE']
    gs, vs = LO.ghost_mat('gship', (.30, .80, 1.), .85, .10); gw, vw = LO.ghost_mat('gsea', (.05, .40, .75), .42, .05); SH = [LO.ship('g%d' % i, 'ghosts', 20., 1. if i % 2 else 0., 'red', i) for i in range(7)]
    for o in core.objs('ghosts'):
        if o.type in ('MESH', 'CURVE'): o.data.materials.clear(); o.data.materials.append(gs); o.visible_shadow = False; [p for p in ([o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons))] if o.type == 'MESH' else [])]
    W = LO.Water(mat=gw, amp=.22); W.G.o.visible_shadow = False
    for v, a, k in ((vs, g1 - .55, 1.15), (vw, g2 - .50, 1.0)): K(v, 'default_value', 0, 1., 'SINE'); K(v, 'default_value', a, 1., 'SINE'); K(v, 'default_value', a + k, 0., 'CONSTANT')
    S.lamp.half(t0 - .5, .3); S.lamp.light_up(q - .08, .5, 1.6)
    def fn(t):
        flag(t); W(t, -1.0, 1., -.9 - 2.6 * ss((t - g2 + .5) / 1.2)); [setattr(o, 'location', (9. + 16 * (i % 2), -66 + 27 * i - (t - t0) * 1.6 * (1 if i % 2 else 0), -.9 + .15 * math.sin(t + i) + 5. * ss((t - g1 + .5) / 1.4))) or setattr(o, 'rotation_euler', (.03 * math.sin(t * 1.2 + i), 0, -math.pi / 2)) for i, o in enumerate(SH)]
    frames(fn); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .5, (-3.0, -106.2, 2.7)), (t1 + .6, (-3.7, -103.4, 1.75))]), at=kf(t, [(t0, (1.6, -80, 2.3)), (g2, (-1.0, -88, 1.9)), (t1, (-3.7, -96, 1.45))]), lens=24., focus=(-4.6, -98.4, 1.), fstop=5.6))
@shot('s12', TL['S12'], TL['END'])
def s12(t0, t1):
    M.hdri('kloppenheim_06_puresky', .50, DAWN); core.expo(0, -.15); k1 = core.Sun(angle=1.6); k1(0, 164, 8, 5.0, 'CONSTANT', (1., .62, .32)); M.area('fill', (-8, -106, 5), (-4.6, -98, 1), 3, 260, (1., .82, .64)); d, flag, S = newplace(False); W = LO.Water(amp=.06); frames(lambda t: (flag(t), W(t, -6.5, 1., -2.9)))
    follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .5, (-3.7, -101.4, 1.25)), (TL['NAME'], (-2.6, -108.6, 1.5)), (t1 + .5, (-2.55, -109.4, 1.5))]), at=kf(t, [(t0, (-4.4, -96, 1.75)), (TL['NAME'], (-3.7, -92, 3.15)), (t1, (-3.7, -92, 3.15))]), lens=25., focus=(-4.6, -98.2, 1.), fstop=5.6))


def main():
    global cam
    n = A['shot']; t0, t1, fn = SHOTS[n]; core.setup(t1, spp=int(A.get('spp', 16))); ee = core.sc.eevee
    for k, v in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('shadow_pool_size', '1024')):
        try: setattr(ee, k, v)
        except Exception as e: print('eevee opt', k, e)
    if 'rt' in A: ee.use_raytracing = A['rt'] == '1'
    cam = core.Cam(clip_end=5000); random.seed(163); fn(t0, t1); print('BUILT', n, len(bpy.data.objects), flush=True); people.bake_subsurf()
    if 'mid' in A: A['stills'] = ','.join('%.2f' % (t0 + (t1 - 1 / FPS - t0) * float(x)) for x in A['mid'].split('/'))
    if 'render' in A: A['frames'] = '%f:%f' % (t0, t1 - 1 / FPS)
    core.run(A.get('out', 'out/lothal_plates'), t1, cam)
main()
