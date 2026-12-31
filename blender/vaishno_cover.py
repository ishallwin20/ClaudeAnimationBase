# vaishno_cover.py: the cover of ad 166 as a poster: the Bhawan on its rock, the stepped road winding up to it, two pilgrims in front, the
# Banganga on the left, snow peaks behind. One Cycles still with a clear sky (out/vaishno_cover/scene.png); the navy sky, gold clouds, sun disc,
# paper hills and the lettering are drawn by src/scenes/vaishno_cover.js.
#   Blender -b --factory-startup -P blender/vaishno_cover.py -- [--pct=40 --spp=48] [--out=out/vaishno_cover/scene.png]
import os, sys, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector as V
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'yatra_people.py')).read(); exec(src[:src.index('CAST = [')])          # the walking poses
from rk import yatra as Y, kailash as KA
from rk.kailash import grid, fbm, ridge, eroded, rock_snow
from rk.titan import s3; M = KA.M
A = core.A; sc = core.setup(1, 'CYCLES', 96, 100, 'AgX - Punchy'); RED = mats.principled('band', (.62, .015, .02), .7); a3 = lambda *p: np.array(p, float); rr = random.Random(5)
F_, ZC, SL = 2133., 5.4, .10          # focal length in pixels, the eye's height, the slope of the hillside
YT = 72.; ZT = SL * YT; HY = 1006 + F_ * (ZT - ZC) / YT          # the temple's foot sits on row 1006
# ---------------------------------------------------------------- the road
PT = np.array([(7.2, 6.), (5.0, 11.5), (2.55, 17.), (.1, 22.), (-1.9, 27.5), (-1.5, 33.), (1.6, 38.5), (4.3, 44.), (3.6, 49.5), (-1.6, 54.), (-8.2, 58.), (-11.2, 62.5), (-8., 66.5), (-3.2, 67.)], float)
def spline(P, n=60):
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(Q) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]; a, b, c, d = Q[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    P = np.vstack(o); s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; u = np.arange(0, s[-1], .1); return np.c_[np.interp(u, s, P[:, 0]), np.interp(u, s, P[:, 1])]
R_ = spline(PT); TG = np.gradient(R_, axis=0); TG /= np.linalg.norm(TG, axis=1)[:, None]; NR = np.c_[TG[:, 1], -TG[:, 0]]; HW = 1.55
road_z = lambda y: SL * y
def at(s, lat=0.): i = int(np.clip(s * 10, 0, len(R_) - 1)); return R_[i] + NR[i] * lat, TG[i]
def near(y): return float(np.argmin(np.abs(R_[:, 1] - y) + (np.arange(len(R_)) > 700) * 99)) / 10
ST = spline(np.array([(-9.4, 50.), (-7.4, 45.), (-8.2, 40.), (-6.2, 35.), (-6.9, 30.), (-5.3, 25.5), (-5.6, 21.5), (-4.0, 17.5), (-4.4, 13.5), (-3.2, 9.)], float))
def dist(X, Yy, P):
    q = np.stack([X.ravel(), Yy.ravel()], 1).astype(np.float32); d = np.full(len(q), 1e9, np.float32); P = P[::4].astype(np.float32)
    for i in range(0, len(q), 20000): d[i:i + 20000] = np.sqrt(((q[i:i + 20000, None] - P[None]) ** 2).sum(-1)).min(1)
    return d.reshape(X.shape)
# ---------------------------------------------------------------- the ground
u = np.linspace(0, 1, 760); ys = 4 + 96 * (u * .45 + u ** 2 * .55); xs = np.linspace(-1, 1, 620); X, Yg = np.meshgrid(xs, ys); X = X * (6 + Yg * .42)
dr, ds = dist(X, Yg, R_), dist(X, Yg, ST); off = s3((dr - HW - .25) / 2.6)
big = 1.5 * (ridge(X * .16 + 3, Yg * .13 + 1, 6, 11) - .42) + .9 * (ridge(X * .42 + Yg * .2, Yg * .30, 5, 23) - .4); fine = .10 * fbm(X * 1.6, Yg * 1.6, 5, 31)
def slabs(x, y, seed, tilt=.55):
    """Broken tilted blocks: in every cell of a jittered grid a plane of its own slope."""
    ix, iy = np.floor(x), np.floor(y); bd = np.full(x.shape, 9.); out = np.zeros(x.shape)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1): h = lambda k: KA._hash(ix + i, iy + j, seed + k); dx, dy = x - (ix + i + h(0)), y - (iy + j + h(1)); d = np.hypot(dx, dy); m = d < bd; out = np.where(m, h(2) - .5 + tilt * (dx * (h(3) - .25) * 2 + dy * (h(4) - .5) * 2), out); bd = np.where(m, d, bd)
    return out
wx, wy = X + .5 * fbm(X * .5, Yg * .5, 3, 71), Yg + .5 * fbm(X * .5 + 9, Yg * .5, 3, 72); crg = .95 * slabs(wx * .42 + wy * .18, wy * .36 - wx * .12, 7) + .42 * slabs(wx * 1.05, wy * .95 + wx * .3, 17) + .16 * slabs(wx * 2.6 + wy, wy * 2.4, 27)
right = 5.2 * s3((X - 5.5 - .06 * Yg) / 16) * s3((Yg - 14) / 26); left = 3.6 * s3((-X - 8.5 - .10 * Yg) / 13)
Z = road_z(Yg) + off * (big * (.55 + .5 * s3((dr - 3) / 6)) + fine + crg * (.45 + .55 * s3((dr - 2.4) / 4)) + right + left - .25) - (1 - off) * .30 - 1.05 * (1 - s3((ds - .35) / 1.9)); pl = 1 - s3((np.hypot(X * .8, (Yg - YT - 3) * .9) - 11) / 6); Z = Z * (1 - pl) + (ZT - .4) * pl
gy, gx = np.gradient(Z); sl = np.hypot(gx / np.gradient(X, axis=1), gy / np.gradient(Yg, axis=0)); grass = .66 - .42 * sl + .55 * fbm(X * .35, Yg * .35, 4, 41) - .5 * (1 - s3((ds - .6) / 1.2))
rock = mats.pbr_mat('slate', 'Rock030', .16, (.62, .70, .90), 1., 1.6, var=.2); n = M.NT(rock); lk = n.p.inputs['Base Color'].links[0].from_socket; at_ = n('Attribute'); at_.attribute_name = 'snow'; tx = n('TexNoise', Scale=9., Detail=9., Roughness=.7, Vector=n('NewGeometry').outputs['Position']).outputs[0]; gs = n.rng(n.m('ADD', at_.outputs['Fac'], n.m('MULTIPLY', n.m('SUBTRACT', tx, .5), 1.5)), .52, .66); gc = n.mix(n.rng(tx, .35, .65), (.055, .060, .014), (.30, .19, .035)); n.l(n.mix(gs, lk, gc), n.p.inputs['Base Color'])
grid('ground', X, Yg, Z, rock, 'set', dict(snow=np.clip(grass, 0, 1)))
def gz(x, y, X=X, ys=ys, Z=Z): j = int(np.argmin(np.abs(ys - y))); i = int(np.argmin(np.abs(X[j] - x))); return float(Z[j, i])
# the stream: white water in strands
M = KA.M; w = mats.principled('stream', (.30, .50, .62), .12); n = M.NT(w); uv = n('UVMap').outputs[0]; mp = n('Mapping', Vector=uv); mp.inputs['Scale'].default_value = (5., .8, 1); nz = n('TexNoise', Scale=2.2, Detail=8., Roughness=.7, Distortion=.9, Vector=mp.outputs[0]).outputs[0]; k_ = n.rng(nz, .47, .60); n.l(n.mix(k_, (.030, .105, .15), (.80, .88, .92)), n.p.inputs['Base Color']); n.l(n.bump(nz, .8, .08), n.p.inputs['Normal'])
sg = np.gradient(ST, axis=0); sg /= np.linalg.norm(sg, axis=1)[:, None]; sn = np.c_[sg[:, 1], -sg[:, 0]]; m_ = len(ST); q = np.linspace(-1, 1, 9); wd = .50 + .18 * np.sin(np.arange(m_) * .05); Pw = np.stack([np.stack([ST[:, 0] + sn[:, 0] * a * wd, ST[:, 1] + sn[:, 1] * a * wd, np.array([road_z(y) for y in ST[:, 1]]) - .66 + .10 * np.sin(np.arange(m_) * .13 + a * 2) + .05 * np.cos(a * 7)], -1) for a in q], 1)
me = bpy.data.meshes.new('stream'); me.from_pydata(Pw.reshape(-1, 3).tolist(), [], [(i * 9 + j, i * 9 + j + 1, i * 9 + j + 10, i * 9 + j + 9) for i in range(m_ - 1) for j in range(8)]); uvl = me.uv_layers.new(name='UVMap'); L = np.array([l.vertex_index for l in me.loops]); uvl.data.foreach_set('uv', np.c_[(L % 9) / 8, (L // 9) * .05].astype(np.float32).ravel()); me.materials.append(w); [setattr(p, 'use_smooth', True) for p in me.polygons]; Y.link(bpy.data.objects.new('stream', me), 'set')
br = mats.pbr_mat('boulders', 'Rock030', .5, (.55, .58, .66), 1., 1.3, var=.25)
for i in range(46):
    j = rr.randrange(len(ST)); sd = rr.choice((-1, 1)); p = ST[j] + sn[j] * sd * rr.uniform(.75, 1.7); s_ = rr.uniform(.18, .55) * (1 + .010 * p[1]); Y.boulder('b%d' % i, (s_, s_ * rr.uniform(.8, 1.2), s_ * .7), br, 'set', (*p, gz(*p) + s_ * .12), i, 3, .28, rr.uniform(0, 6))
for i in range(60):
    s0 = rr.uniform(4, 70); sd = rr.choice((-1, 1)); p, _ = at(s0, sd * rr.uniform(2.3, 5.)); s_ = rr.uniform(.18, .62)
    if dist(np.array([[p[0]]]), np.array([[p[1]]]), R_)[0, 0] > 2.2: Y.boulder('c%d' % i, (s_ * 1.2, s_, s_ * .7), br, 'set', (*p, gz(*p) + s_ * .1), i + 90, 3, .3, rr.uniform(0, 6))
# ---------------------------------------------------------------- the steps and their walls
def stones(name, B, mat, bev=.03):
    k = Y.Kit(); [k.box('stone', *b) for b in B]; me = k.mesh(name); me.materials.clear(); me.materials.append(mat); me.polygons.foreach_set('material_index', [0] * len(me.polygons)); o = Y.link(bpy.data.objects.new(name, me), 'set') or bpy.data.objects[name]; b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2; b.limit_method = 'NONE'; return o
def cut_stone(name, tint, lo=.72):
    m = mats.pbr_mat(name, 'Rock030', .9, tint, 1., .8); n = M.NT(m); lk = n.p.inputs['Base Color'].links[0].from_socket; rn = n('NewGeometry').outputs['Random Per Island']; n.l(n.mix(1., lk, n.mix(rn, (lo, lo * .97, lo * .93), (1.12, 1.08, 1.0)), 'MULTIPLY'), n.p.inputs['Base Color']); return m
tread, wallm = cut_stone('tread', (3.1, 2.7, 2.2)), cut_stone('wall', (2.7, 2.35, 1.95), .55); B, W = [], []; LEN = len(R_) / 10; st = .82
for i in range(int(LEN / st)):
    p, t = at((i + .5) * st); yaw = math.atan2(t[1], t[0]); z = road_z(p[1] + st * .5 * t[1]); c = 0.; nn = np.array((t[1], -t[0])); cuts = [-HW] + sorted(rr.uniform(-HW + .6, HW - .6) for _ in range(2)) + [HW]
    for a, b in zip(cuts, cuts[1:]):
        if b - a > .12: m = (a + b) / 2; B.append(((*(p + nn * m), z - .3 + rr.uniform(-.008, .008)), (st * 1.04, b - a - .02, .6), yaw + rr.uniform(-.008, .008)))
wl = .46
for sd in (-1, 1):
    for i in range(int(LEN / wl)):
        for c in range(3):
            p, t = at((i + .5 + .5 * (c % 2)) * wl, sd * (HW + .20)); f = 1. if p[1] < 30 else .72 if p[1] < 50 else .5; z = road_z(p[1]); W.append(((*p, z - .22 + c * .235 * f), (wl * rr.uniform(.88, 1.0), .40 * rr.uniform(.92, 1.08), .225 * f), math.atan2(t[1], t[0]) + rr.uniform(-.05, .05)))
        p, t = at((i + .5) * wl, sd * (HW + .20)); W.append(((*p, z + .235 * f * 2.05 - .10), (wl * .99, .52, .10), math.atan2(t[1], t[0]) + rr.uniform(-.02, .02))); W.append(((*p, z - .75), (wl, .34, 1.), math.atan2(t[1], t[0])))
# ---------------------------------------------------------------- posts with a bell and a pennant
def pennant(k, at_, w=1.1, h=.62, key='saffron', ph=0., d=1):
    n = 12; v = []; [v.extend([(at_[0] + d * w * i / n, at_[1] + .10 * math.sin(i * .75 + ph) * i / n, at_[2] - h * i / n * .42 - .05 * math.sin(i * .6 + ph)), (at_[0] + d * w * i / n, at_[1] + .10 * math.sin(i * .75 + ph + .3) * i / n, at_[2] - h + h * i / n * .42 - .05 * math.sin(i * .6 + ph))]) for i in range(n + 1)]; k.add(key, v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], True)
BELL = [(0, .40), (.05, .40), (.06, .36), (.11, .33), (.14, .24), (.155, .12), (.20, .03), (.215, 0), (.19, -.01), (.17, .02), (0, .10)]
def post(k, x, y, z, h=2.9, side=1, ph=0.):
    W.extend([((x, y, z - .55 + .3 * i_), (.66 - .02 * i_, .66 - .02 * i_, .29), .04 * (-1) ** i_) for i_ in range(4)] + [((x, y, z + .66), (.72, .72, .12), 0.), ((x, y, z + .76), (.50, .50, .12), 0.)]); k.turn('gold', [(.09, 0), (.13, .03), (.07, .10), (.055, .2), (.05, h - .2), (.09, h - .15), (.05, h - .06), (.10, h + .05), (.03, h + .16), (0, h + .30)], (x, y, z + .76), 14); k.box('gold', (x + side * .34, y, z + h * .72 + .76), (.72, .045, .045)); k.turn('gold', [(a * 1.25, b * 1.25) for a, b in BELL], (x + side * .52, y, z + h * .72 + .20), 18); k.box('gold', (x + side * .52, y, z + h * .72 + .72), (.02, .02, .12)); k.turn('gold', [(0, 0), (.035, .03), (0, .07)], (x + side * .52, y, z + h * .72 + .14), 8); pennant(k, (x + .04, y, z + h + .74), ph=ph)
k = Y.Kit()
for s0, sd, sg, h in ((near(14.2), 1, 1, 2.9), (near(23.5), -1, -1, 2.6), (near(35.), 1, 1, 2.8), (near(45.5), 1, 1, 3.1), (near(52.5), -1, -1, 3.1), (near(61.5), -1, -1, 3.2)): p, t = at(s0, sd * (HW + .55)); post(k, *p, road_z(p[1]) - .1, h, sg, s0)
# ---------------------------------------------------------------- the Bhawan
def archpts(w, h, n=26): r = w / 2; a = np.linspace(math.pi, 0, n); return [(-r, 0)] + [(r * math.cos(q), h - r + r * math.sin(q) * 1.12) for q in a] + [(r, 0)]
def arch(k, key, x, y, z, w, h, t, d):
    """A round-headed frame t thick, d deep, its face at y."""
    a, b = archpts(w, h), archpts(w + 2 * t, h + t); n = len(a); v = [(x + p[0], y, z + p[1]) for p in a] + [(x + p[0], y, z + p[1]) for p in b] + [(x + p[0], y + d, z + p[1]) for p in a] + [(x + p[0], y + d, z + p[1]) for p in b]; k.add(key, v, [f for i in range(n - 1) for f in ((i, i + 1, n + i + 1, n + i), (i, 2 * n + i, 2 * n + i + 1, i + 1), (n + i, n + i + 1, 3 * n + i + 1, 3 * n + i))])
def fill(k, key, x, y, z, w, h): a = archpts(w, h); k.add(key, [(x + p[0], y, z + p[1]) for p in a], [tuple(range(len(a)))])
def beads(k, P, r=.12, keys=('saffron', 'zari')):
    for i, p in enumerate(P): k.turn(keys[i % len(keys)], [(0, -r), (.7 * r, -.7 * r), (r, 0), (.7 * r, .7 * r), (0, r)], tuple(p), 8)
def swag(k, x0, x1, y, z, dip, r=.10, n=None): n = n or max(5, int(abs(x1 - x0) / (r * 1.7))); beads(k, [(x0 + (x1 - x0) * i / n, y, z - dip * (1 - (2 * i / n - 1) ** 2)) for i in range(n + 1)], r)
b, y0, z0 = Y.Kit(), YT, ZT
for i in range(7): b.box('stone', (0, y0 - 3.3 + .42 * i, z0 - .35 + .11 * i), (6.6 - .1 * i, 3.4, .5 + .22 * i))
b.box('stone', (0, y0 + 5.5, z0 + .2), (18.6, 13.4, 1.5)); b.box('marble', (0, y0 + 5.5, z0 + 1.02), (19., 13.8, .2)); z1 = z0 + 1.12; yf = y0 + 1.6
b.box('marble', (0, yf + 5, z1 + 2.6), (14.6, 9., 5.2))
for z, h, o, key in ((.18, .36, .5, 'stone'), (.42, .10, .42, 'gold'), (4.55, .16, .3, 'gold'), (4.86, .42, .5, 'red'), (5.12, .10, .62, 'gold'), (5.36, .36, .8, 'marble'), (5.60, .10, .95, 'gold')): b.box(key, (0, yf + 5, z1 + z), (14.6 + o, 9 + o, h))
for x in (-7.2, -5.2, -2.95, 2.95, 5.2, 7.2):
    b.turn('marble', [(.34, .3), (.36, .5), (.25, .62), (.23, 1.2), (.22, 3.9), (.30, 4.05), (.36, 4.3), (.36, 4.5)], (x, yf + .35, z1), 16); [b.turn('gold', [(.25, z), (.29, z + .05), (.25, z + .1)], (x, yf + .35, z1), 16) for z in (.62, 1.5, 3.55, 3.98)]
for sx in (-1, 1):
    x = sx * 4.08 + sx * 0; arch(b, 'gold', x, yf + .30, z1 + .6, 1.35, 3.1, .13, .3); arch(b, 'marble', x, yf + .36, z1 + .6, 1.61, 3.25, .16, .2); fill(b, 'cloth', x, yf + .44, z1 + .6, 1.35, 3.1); [b.box('zari', (x, yf + .42, z1 + z), (1.3, .03, .07)) for z in (.9, 1.0, 2.9)]; swag(b, x - .72, x + .72, yf + .18, z1 + 3.95, .42, .085)
    x = sx * 6.2; arch(b, 'gold', x, yf + .30, z1 + .6, 1.15, 3.0, .12, .3); fill(b, 'cloth', x, yf + .44, z1 + .6, 1.15, 3.0); [b.box('zari', (x, yf + .42, z1 + z), (1.1, .03, .07)) for z in (.9, 1.0, 2.9)]; swag(b, x - .62, x + .62, yf + .18, z1 + 3.95, .36, .085)
# the porch: a tall white gate with the arch of the cave
b.box('marble', (-2.05, yf - .3, z1 + 3.0), (1.05, 1.9, 6.)); b.box('marble', (2.05, yf - .3, z1 + 3.0), (1.05, 1.9, 6.)); b.box('marble', (0, yf - .3, z1 + 5.55), (5.15, 1.9, 1.5)); [b.box('gold', (sx * x, yf - 1.27, z1 + 2.6), (.09, .05, 4.6)) for sx in (-1, 1) for x in (1.68, 2.44)]
arch(b, 'marble', 0, yf - 1.30, z1 + .02, 2.75, 4.55, .42, .5); arch(b, 'gold', 0, yf - 1.36, z1 + .02, 2.65, 4.5, .12, .5); arch(b, 'red', 0, yf - 1.34, z1 + .02, 3.05, 4.72, .10, .3); b.box('red', (0, yf - 1.28, z1 + 5.62), (4.9, .12, .95)); b.box('gold', (0, yf - .3, z1 + 6.36), (5.5, 2.3, .14)); b.box('marble', (0, yf - .3, z1 + 6.56), (5.8, 2.5, .28)); b.box('gold', (0, yf - .3, z1 + 6.76), (6., 2.7, .10))
P = archpts(3.0, 4.72, 44); beads(b, [(p[0], yf - 1.5, z1 + p[1]) for p in P[1:-1]] + [(sx * 1.5, yf - 1.5, z1 + 3.2 - .19 * i) for sx in (-1, 1) for i in range(17)], .115); [swag(b, sx * .05, sx * 1.25, yf - 1.42, z1 + 4.05, .35, .075) for sx in (-1, 1)]; [swag(b, a, a + 1.8, yf - .15 if abs(a + .9) > 2.9 else yf - 1.6, z1 + (4.5 if abs(a + .9) > 2.9 else 6.25), .34, .10) for a in (-7.2, -5.4, -2.7, -.9, .9, 3.6, 5.4)]
gl = Y.Kit(); fill(gl, 'black', 0, yf + .42, z1 + .02, 2.8, 4.6); go_ = gl.obj('holy', 'set'); hm_ = bpy.data.materials.new('holy'); hm_.use_nodes = True; n = M.NT(hm_); P_ = n('SeparateXYZ', Vector=n('NewGeometry').outputs['Position']); dd = n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', P_.outputs[2], z1), .20), n.m('MULTIPLY', n.m('POWER', n.m('MULTIPLY', P_.outputs[0], .72), 2.), .35)); e = n('Emission'); n.l(n.mix(n.rng(dd, .05, .9), (1., .50, .10), (.16, .018, .003)), e.inputs[0]); n.l(n.rng(dd, 0., .95, 4.2, .25), e.inputs[1]); n.l(e.outputs[0], next(x for x in hm_.node_tree.nodes if x.type == 'OUTPUT_MATERIAL').inputs['Surface']); go_.data.materials.clear(); go_.data.materials.append(hm_); go_.data.polygons.foreach_set('material_index', [0] * len(go_.data.polygons))
# spires: the gold one over the cave, white ones trimmed with gold round it
b.box('marble', (0, yf + 4.2, z1 + 6.5), (6.4, 6.4, 2.)); b.box('gold', (0, yf + 4.2, z1 + 7.5), (6.8, 6.8, .16)); b.spire('gold', (0, yf + 4.2, z1 + 7.55), 4.3, 8.3, 'gold', 24); [b.spire('gold', (sx * x, yf + 4.2 - d, z1 + 7.55), w_, h_, 'gold', 14) for sx in (-1, 1) for x, d, w_, h_ in ((0, 1.7, 2.2, 5.0), (1.7, 1.2, 1.6, 3.5))]
for sx in (-1, 1):
    b.box('marble', (sx * 5.1, yf + 2.6, z1 + 6.1), (3.5, 3.5, 1.)); b.box('gold', (sx * 5.1, yf + 2.6, z1 + 6.65), (3.8, 3.8, .12)); b.spire('marble', (sx * 5.1, yf + 2.6, z1 + 6.7), 3.0, 4.6, 'gold', 16); b.spire('marble', (sx * 2.35, yf - .2, z1 + 6.8), 1.05, 1.9, 'gold', 10); b.spire('marble', (sx * 7.1, yf + .6, z1 + 5.65), .95, 1.7, 'gold', 10)
b.spire('gold', (0, yf - .2, z1 + 6.8), 1.7, 2.5, 'gold', 12); bz = z1 + 7.55 + 8.3 + 4.3 * .9; b.box('wood', (0, yf + 4.2, bz + .2), (.10, .10, 2.2)); pennant(b, (.05, yf + 4.2, bz + 1.3), 2.6, 1.35, 'cloth', .6)
for sx in (-1, 1):
    pennant(b, (sx * 5.1 + .04, yf + 2.6, z1 + 6.7 + 4.6 + 4.2), 1.7, .95, 'saffron', sx); b.box('wood', (sx * 5.1, yf + 2.6, z1 + 6.7 + 4.6 + 3.2), (.07, .07, 2.2))
    for x, y, h, ph in ((8.9, y0 - .2, 8.6, 0), (10.3, y0 + 1.6, 9.8, 1.)): b.turn('gold', [(.11, 0), (.09, h), (.16, h + .1), (0, h + .35)], (sx * x, y, z0 + .6), 10); pennant(b, (sx * x + .05, y, z0 + h + .5), 2.1, 1.15, 'saffron' if ph else 'cloth', ph + sx)
stones('treads', B, tread); stones('walls', W, wallm, .045)
b.obj('bhawan', 'set'); k.obj('posts', 'set'); Y.signboard('jmd', 0, 3.75, 'set', (0, yf - 1.36, z1 + 5.62))
g_p = bpy.data.materials['ygold'].node_tree.nodes['Principled BSDF']; g_p.inputs['Roughness'].default_value = .34; g_p.inputs['Metallic'].default_value = .45; g_p.inputs['Base Color'].default_value = (.95, .52, .09, 1)
crag = mats.pbr_mat('crag', 'Rock030', .13, (.42, .46, .56), 1., 1.4, var=.2); [Y.boulder('crag%d' % i, s_, crag, 'set', p, i + 3, 6, .42) for i, (s_, p) in enumerate((((9, 6, 7.5), (-9.5, YT + 15, ZT + 1.5)), ((10, 6, 8.5), (9.5, YT + 16, ZT + 1.5)), ((8, 5, 9), (0, YT + 18, ZT + 3)), ((6, 5, 4.5), (15.5, YT + 7, ZT)), ((5, 4, 3.6), (-16., YT + 6, ZT - .5))))]
warm = lambda nm, p, e, sz=.4: core.point_light(nm, p, e, (1, .62, .26), sz)
warm('cave', (0, yf - .5, z1 + 2.0), 900, .5); warm('cave2', (0, yf + .1, z1 + 3.6), 500, .3); [warm('foot%d' % i, (x, y0 - 1.2, z1 + .5), 260, .3) for i, x in enumerate((-6.4, -3.6, 3.6, 6.4))]
# ---------------------------------------------------------------- far hills and the three peaks
def fog(m, D, col, top, k=.9):
    """Air: far and low things fade into col."""
    n = M.NT(m); out = next(x for x in m.node_tree.nodes if x.type == 'OUTPUT_MATERIAL'); sh = out.inputs['Surface'].links[0].from_socket; z = n('SeparateXYZ', Vector=n('NewGeometry').outputs['Position']).outputs[2]; d = n('CameraData').outputs['View Distance']; f = n.m('MULTIPLY', n.m('MULTIPLY', n.m('SUBTRACT', 1., n.m('EXPONENT', n.m('DIVIDE', d, -D))), n.rng(z, top, 0., .12, 1.)), k); e = n('Emission'); e.inputs[0].default_value = (*col, 1); mx = n('MixShader'); n.l(f, mx.inputs[0]); n.l(sh, mx.inputs[1]); n.l(e.outputs[0], mx.inputs[2]); n.l(mx.outputs[0], out.inputs['Surface'])
xs = np.linspace(-1, 1, 620); ys = np.linspace(99, 300, 400); X, Yg = np.meshgrid(xs, ys); X = X * Yg * .33; q = np.abs(X) / (Yg * .25); Zh = 4 + (Yg - 120) * .04 + 7 + 24 * s3((q - .12) / .95) * (Yg / 200) + 16 * (eroded(X * .030 + 9, Yg * .030, 8, 5)) * (.35 + q * .6); Zh -= 26 * (1 - s3((Yg - 99) / 26)); hm = rock_snow('hills', (.030, .040, .058), (.095, .105, .125), (.020, .048, .034), .09, 2.); fog(hm, 520., (.10, .17, .26), 70.); grid('hills', X, Yg, Zh, hm, 'set', dict(snow=np.clip(.52 + .5 * fbm(X * .05, Yg * .05, 4, 8), 0, 1)))
xs = np.linspace(-1, 1, 1100); ys = np.linspace(420, 900, 700); X, Yg = np.meshgrid(xs, ys); X = X * Yg * .33; pk = lambda x0, y0_, h, w: h * np.exp(-(np.hypot((X - x0) * 1.0, (Yg - y0_) * .8) / w) ** 1.05)
env = np.maximum.reduce([pk(-88, 620, 178, 120), pk(14, 690, 235, 130), pk(112, 640, 200, 120), pk(-190, 700, 175, 120), pk(215, 720, 185, 120)]); er = eroded(X * .0105 + 4, Yg * .0105 + 2, 10, 17); rd = ridge(X * .016 + 1, Yg * .016 + 7, 7, 29); Zm = env * (.74 + .20 * er + .22 * (rd - .4)) + 7 * er
gy, gx = np.gradient(Zm); sl = np.hypot(gx / np.gradient(X, axis=1), gy / np.gradient(Yg, axis=0)); sm = rock_snow('peaks', (.050, .058, .078), (.13, .13, .15), (.50, .52, .58), .030, 1.5); fog(sm, 900., (.16, .25, .36), 120.); grid('peaks', X, Yg, Zm, sm, 'set', dict(snow=np.clip(.90 - .19 * sl + .45 * (Zm - 70) / 100 + .2 * fbm(X * .03, Yg * .03, 5, 3), 0, 1)))
# deodars on the slopes
def deodar(seed):
    q = random.Random(seed); v, f = [], []; nl = 13
    for l in range(nl):
        u = l / nl; z = .12 + .86 * u; R0 = .23 * (1 - u) ** .85 + .012; m = 13
        for i in range(m): a = (i + q.random() * .7) / m * 2 * math.pi; R1 = R0 * q.uniform(.72, 1.15); w_ = R1 * .30; ca, sa = math.cos(a), math.sin(a); dz = R1 * q.uniform(.30, .55); b0 = len(v); v += [(0, 0, z + .05), (ca * R1 * .6 - sa * w_, sa * R1 * .6 + ca * w_, z - dz * .5), (ca * R1, sa * R1, z - dz), (ca * R1 * .6 + sa * w_, sa * R1 * .6 - ca * w_, z - dz * .5)]; f += [(b0, b0 + 1, b0 + 2), (b0, b0 + 2, b0 + 3)]
    me = bpy.data.meshes.new('deodar%d' % seed); me.from_pydata(v, [], f); me.materials.append(dm); return me
dm = mats.principled('deodar', (.018, .052, .030), .85); n = M.NT(dm); rn = n('ObjectInfo').outputs['Random']; hz = n('SeparateXYZ', Vector=n('TexCoord').outputs['Object']).outputs[2]; n.l(n.mix(n.rng(hz, .1, 1.), n.mix(rn, (.010, .034, .024), (.022, .050, .024)), n.mix(rn, (.05, .10, .045), (.10, .12, .04))), n.p.inputs['Base Color']); DT = [deodar(i) for i in range(5)]
for i in range(900):
    y = rr.uniform(26, 98); x = rr.choice((-1, 1)) * (rr.random() ** .8 * (4 + y * .38) + 4.)
    if abs(x) < 13.5 and y > 60: continue
    if fbm(np.array([x * .13]), np.array([y * .10]), 3, 77)[0] < -.02: continue
    pxy = (np.array([[x]]), np.array([[y]]))
    if dist(*pxy, R_)[0, 0] < 3.6 or dist(*pxy, ST)[0, 0] < 1.9: continue
    h = rr.uniform(2.2, 4.6) * (1 if y > 45 else .7); t_ = Y.put_mesh('tree', DT[i % 5], 'set', (x, y, gz(x, y) - .15), rr.uniform(0, 6), h)
# ---------------------------------------------------------------- the people
Y.people(); far = []
for i in range(34):
    s0 = near(21.5) + (LEN - near(21.5) - 1) * ((i + rr.random() * .8) / 34) ** .92; lat = rr.uniform(-.95, .95); p, t = at(s0, lat); up = rr.random() < .9
    if 21.5 < p[1] < 33.5: continue          # Maa walks alone
    far.append(('%s_w%d' % (rr.choice(Y.WHO), rr.randrange(10)), (*p, road_z(p[1]) + .03), math.atan2(t[1], t[0]) + math.pi / 2 + (0 if up else math.pi)))
for i, x in enumerate((-2.3, -1.5, 1.7, 2.4, -.8)): far.append(('%s_pray' % Y.WHO[i], (x, y0 - 2.6 + .45 * (i % 3), z0 + .1 + .1 * (i % 3)), math.pi))
Y.standing(None, far, 'folk')
if 'nopeople' not in A:
    def cloth(name, o, zs, col, folds=.016, pad=.022, trim=(.95, .60, .10), n=120):
        """A wrap hung on a standing figure: at each height the hull of the body under it, with folds that deepen downwards."""
        vv = np.array([(o.matrix_world @ v.co)[:] for v in o.data.vertices]); a = np.linspace(0, 2 * math.pi, n, endpoint=False); D = np.c_[np.cos(a), np.sin(a)]; rows = []
        for z in zs: b_ = vv[np.abs(vv[:, 2] - z) < .035][:, :2]; c = b_.mean(0) if len(b_) else rows[-1][0]; rows.append((c, ((b_ - c) @ D.T).max(0) if len(b_) else rows[-1][1], z))
        C = np.array([r[0] for r in rows]); Rr_ = np.array([r[1] for r in rows]); Rr_ = np.maximum.accumulate(Rr_ * .985, 0) if False else Rr_
        for _ in range(3): Rr_[1:-1] = (Rr_[:-2] + 2 * Rr_[1:-1] + Rr_[2:]) / 4; C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
        q = np.linspace(0, 1, len(zs))[:, None]; Rr_ = Rr_ + pad + folds * q * (np.sin(a * 11 + 2.2 * q) + .6 * np.sin(a * 19 - 1.4 * q + 1)) + .012 * np.sin(q * 26 + 2.4 * np.sin(a * 2)) * (1 - q * .4); hem = .05 * np.sin(a * 2 + .6) + .02 * np.sin(a * 11); v = np.stack([C[:, None, 0] + Rr_ * np.cos(a), C[:, None, 1] + Rr_ * np.sin(a), np.array(zs)[:, None] + q ** 3 * hem], -1).reshape(-1, 3); m = len(zs)
        me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)]); [setattr(p, 'use_smooth', True) for p in me.polygons]; KA.attr(me, 'down', np.repeat(q.ravel(), n).astype(np.float32)); KA.attr(me, 'round', np.tile(a, m).astype(np.float32)); mt = mats.principled(name, col, .85); nn = M.NT(mt); dn = nn('Attribute'); dn.attribute_name = 'down'; ro = nn('Attribute'); ro.attribute_name = 'round'; dn, ro = dn.outputs['Fac'], ro.outputs['Fac']; band = lambda a_, b_: nn.m('MULTIPLY', nn.m('GREATER_THAN', dn, a_), nn.m('LESS_THAN', dn, b_)); dots = nn.m('GREATER_THAN', nn.m('MULTIPLY', nn.m('SINE', nn.m('MULTIPLY', ro, 22.)), nn.m('SINE', nn.m('MULTIPLY', dn, 44.))), .90); g_ = nn.m('MAXIMUM', nn.m('MAXIMUM', band(.86, .905), band(.93, .985)), nn.m('MULTIPLY', dots, nn.m('LESS_THAN', dn, .84))); nn.l(nn.mix(g_, col, trim), nn.p.inputs['Base Color']); nn.p.inputs['Sheen Weight'].default_value = .4; me.materials.append(mt); o2 = Y.link(bpy.data.objects.new(name, me), 'folk') or bpy.data.objects[name]; s_ = o2.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .012; u_ = o2.modifiers.new('u', 'SUBSURF'); u_.render_levels = 1; return o2
    def place(objs, p, t, z, turn=0.):
        yw = math.atan2(t[1], t[0]) + math.pi / 2 + turn
        for o in objs: o.rotation_euler = (0, 0, yw); o.location = (*p, z)
    L_ = person('lady', 'indian_woman_in_saree', 1.62 * 1.3, None); print('lady', list(L_.mesh)); walk(L_, .12, .25, 5.); bpy.context.view_layer.update(); lady = PP.freeze(L_.objs(), 'ladyF', 'folk', None, True); H = max(v.co.z for v in lady.data.vertices); sh = cloth('shawl', lady, np.linspace(H * .855, H * .47, 34), (.30, .006, .012)); s0 = near(19.2); p, t = at(s0, -.35); place([lady, sh], p, t, road_z(p[1]) + .06)
    T_ = person('teen', 'indian_teenager', 1.72 * 1.28, None); print('teen', list(T_.mesh)); PP.plain(T_.mesh['outfit_top'], (.86, .47, .035)); dq = T_.mesh['outfit_top'].modifiers.new('puff', 'DISPLACE'); dq.strength = .022 / T_.s; dq.mid_level = 0; walk(T_, .62, .27, 7.); bpy.context.view_layer.update(); teen = PP.freeze(T_.objs(), 'teenF', 'folk', None, True); H = max(v.co.z for v in teen.data.vertices); vv = np.array([v.co[:] for v in teen.data.vertices]); bk = lambda z: float(vv[(np.abs(vv[:, 2] - z) < .03) & (np.abs(vv[:, 0]) < .10)][:, 1].max())
    def rbox(name, c, d, col, rx=0., bev=.05): c, d, bev = (c[0] * 1.28, yb + (c[1] - yb) * 1.28, zb + (c[2] - zb) * 1.28), tuple(q_ * 1.28 for q_ in d), bev * 1.28; o = core.box(name, c, d, mats.principled(name, col, .75), 'folk', bev, False); o.rotation_euler = (rx, 0, 0); [setattr(m_, 'segments', 5) for m_ in o.modifiers if m_.type == 'BEVEL']; return o
    zb = H * .665; yb = bk(zb); parts = [rbox('pack', (0, yb + .10, zb), (.31, .21, .46), (.030, .075, .14), -.10, .07), rbox('pocket', (0, yb + .215, zb - .075), (.23, .08, .22), (.045, .11, .19), -.10, .035), rbox('lid', (0, yb + .10, zb + .215), (.29, .23, .10), (.020, .05, .10), -.10, .045)] + [rbox('strap%d' % i, (x, yb + .262, zb - .07), (.018, .012, .20), (.72, .42, .08), -.10, .004) for i, x in enumerate((-.07, .07))]
    k2 = Y.Kit(); k2.turn('cloth', [(0, 0), (.095, .0), (.108, .02), (.108, .52), (.095, .54), (0, .54)], (0, 0, 0), 20); roll = k2.obj('roll', 'folk'); roll.data.transform(__import__('mathutils').Matrix.Translation((-.27, yb + .15, zb - .385)) @ __import__('mathutils').Euler((0, math.pi / 2, 0)).to_matrix().to_4x4() @ __import__('mathutils').Matrix.Translation((0, 0, 0)))
    s0 = near(17.4); p, t = at(s0, .80); yw = math.atan2(t[1], t[0]) + math.pi / 2; grp = bpy.data.objects.new('teenG', None); Y.link(grp, 'folk'); grp = bpy.data.objects['teenG']
    for o in [teen, roll] + parts: o.parent = grp
    grp.location = (*p, road_z(p[1]) + .06); grp.rotation_euler = (0, 0, yw)
    # Maa, ahead of them on her own road, made of light
    me = bpy.data.meshes['maa_w3'].copy()
    for i_, m0 in enumerate(list(me.materials)):
        m1 = m0.copy(); me.materials[i_] = m1; n = M.NT(m1); ou = next(x for x in m1.node_tree.nodes if x.type == 'OUTPUT_MATERIAL'); s_h = ou.inputs['Surface'].links[0].from_socket; pb_ = next((x for x in m1.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None)
        if pb_ and 'outfit' in m0.name.lower(): [m1.node_tree.links.remove(l_) for l_ in list(pb_.inputs['Base Color'].links)]; pb_.inputs['Base Color'].default_value = (.70, .02, .02, 1)
        fr = n('LayerWeight'); fr.inputs[0].default_value = .42; e = n('Emission'); e.inputs[0].default_value = (1., .55, .14, 1); n.l(n.rng(fr.outputs['Facing'], .25, .85, .0 if 'hair' in m0.name.lower() else .03, .0 if 'hair' in m0.name.lower() else 2.2), e.inputs[1]); ad = n('AddShader'); n.l(s_h, ad.inputs[0]); n.l(e.outputs[0], ad.inputs[1]); n.l(ad.outputs[0], ou.inputs['Surface'])
    print('maa mats', [m_.name for m_ in me.materials]); s0 = near(27.); p, t = at(s0, -.1); mo = Y.put_mesh('maa', me, 'folk', (*p, road_z(p[1]) + .05), math.atan2(t[1], t[0]) + math.pi / 2, 1.25); core.point_light('maalight', (*(p - t * .1), road_z(p[1]) + 1.2), 130, (1, .66, .30), .5)
# ---------------------------------------------------------------- light and lens
sn_ = bpy.data.lights.new('sun', 'SUN'); sn_.energy = 7.; sn_.angle = .02; sn_.color = (1., .76, .47); so = bpy.data.objects.new('sun', sn_); sc.collection.objects.link(so); so.rotation_euler = V((-1.0, -.42, .72)).to_track_quat('Z', 'Y').to_euler()
wd_ = bpy.data.worlds.new('w'); sc.world = wd_; wd_.use_nodes = True; n = wd_.node_tree; bg = n.nodes['Background']; en = n.nodes.new('ShaderNodeTexEnvironment'); en.image = bpy.data.images.load(os.path.join(core.ROOT, 'assets/bl/hdri/kloofendal_48d_partly_cloudy_puresky.hdr')); hs = n.nodes.new('ShaderNodeMix'); hs.data_type = 'RGBA'; hs.blend_type = 'MULTIPLY'; hs.inputs[0].default_value = 1; n.links.new(en.outputs[0], hs.inputs[6]); hs.inputs[7].default_value = (.55, .75, 1.1, 1); n.links.new(hs.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = .55
cd = bpy.data.cameras.new('cam'); cd.sensor_width = 36; cd.sensor_fit = 'AUTO'; cd.lens = F_ / 1920 * 36; cd.shift_y = (HY - 960) / 1920; cd.clip_end = 3000; cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); cam.location = (0, 0, ZC); cam.rotation_euler = (math.pi / 2, 0, 0); sc.camera = cam
sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.exposure = float(A.get('ev', .25)); sc.cycles.sample_clamp_indirect = 4.
out = os.path.join(core.ROOT, A.get('out', 'out/vaishno_cover/scene.png')); os.makedirs(os.path.dirname(out), exist_ok=True); sc.render.filepath = out; bpy.ops.render.render(write_still=True); 
# the brush: a light Kuwahara pass, so it reads as an illustration and not as a render
im = bpy.data.images.load(out); w_, h_ = im.size; px = np.empty(w_ * h_ * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(h_, w_, 4); al = px[..., 3:]; C = np.concatenate([px[..., :3] * al, al], -1)
def box(a, r0): c = np.cumsum(np.cumsum(np.pad(a, ((r0 + 1, r0), (r0 + 1, r0), (0, 0)), 'edge').astype(np.float64), 0), 1); q_ = 2 * r0 + 1; return (c[q_:, q_:] - c[:-q_, q_:] - c[q_:, :-q_] + c[:-q_, :-q_]) / q_ ** 2
rd_ = max(1, round(2 * w_ / 1080)); mn = box(C, rd_); vr = np.maximum(box((C[..., :3].sum(-1, keepdims=True)) ** 2, rd_) - box(C[..., :3].sum(-1, keepdims=True), rd_) ** 2, 0)[..., 0]; best = np.full((h_, w_), 9e9); res = C.astype(np.float64).copy()
for dy in (-rd_, rd_):
    for dx in (-rd_, rd_): v_ = np.roll(vr, (dy, dx), (0, 1)); q_ = v_ < best; best = np.where(q_, v_, best); res[q_] = np.roll(mn, (dy, dx), (0, 1))[q_]
res = .38 * res + .62 * C; res[..., :3] += .35 * (res[..., :3] - box(res[..., :3], 5 * rd_)); al2 = np.clip(res[..., 3:], 0, 1); px[..., :3] = np.clip(res[..., :3] / np.maximum(al2, 1e-3), 0, 1); px[..., 3:] = al2; im.pixels.foreach_set(px.ravel()); im.filepath_raw = out.replace('.png', '_paint.png'); im.file_format = 'PNG'; im.save()
from bpy_extras.object_utils import world_to_camera_view as wv; q_ = wv(sc, cam, mo.matrix_world @ V((0, 0, .9))) if 'nopeople' not in A else V((0, 0, 0)); print('COVER', out, 'maa at', round(q_.x * 1080), round((1 - q_.y) * 1920), flush=True)
