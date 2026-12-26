# blender/vel.py: "The sea destroyed MURUGAN's temple. TWICE." (reel/murugan-tsunami). Every shot is its own small Blender scene, built only when it is asked for
# (tools/vel_render.sh). Times are reel seconds. The kit is rk/kovil.py; the sea is rk/dwarka.py's.
#   blender -b --factory-startup -P blender/vel.py -- --shot=s01 --mid=0/.5/.95 --pct=35 --out=out/vel_bl/s01
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector
from rk import core, mats, people, macro as M, dwarka as DW, kovil as KV
from rk.core import FPS, A
V = Vector; D2R = math.pi / 180; SHOTS = {}; TL = core.load_tl('out/vel_bl/tl.json'); cam = None; fb, ssn = DW.fb, DW.ssn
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
def shake(t, ts, k=.10, d=.5): q = t - ts; e = k * math.exp(-q / d) if q > 0 else 0.; return np.array((e * math.sin(t * 61), e * math.sin(t * 47 + 1), e * math.sin(t * 53 + 2)))
DAWN = -124.             # turns the dawn sky so that its sun stands just right of straight ahead (+Y)
def sun(az, el, en, col, angle=1.2, spec=.08): S = core.Sun(angle=angle); S(0, az, el, en, col=col); S.data.specular_factor = spec; return S
wet = lambda name='wetsand', r=.38, tint=(.86, .68, .50), sc=.16: mats.pbr_mat(name, 'Ground054', sc, tint, r, 1.4)


# 1 · the wave behind the temple, and through it
@shot('s01', 0., TL['S1B'])
def s01(t0, t1):
    core.expo(0, .25); M.hdri('evening_road_01_puresky', .24, 150); sun(196, 26, 2.0, (.72, .84, 1.), 2., .5); sun(-28, 26, 1.1, (.72, .80, 1.), 20., .1); p = KV.Parts(); KV.vimana(p, 'brick', 'plaster', 2.3, 2.3); p.build('temple', 'temple', (0, 0, 0)); KV.velstone((0, -6.4, .42)); [core.point_light('dl%d' % i, q, e, (1., .55, .20), .25, 'temple') for i, (q, e) in enumerate((((0, -2.9, 1.7), 260.), ((0, -4.4, 1.2), 90.)))]
    DW.bed((-70, 70, -26, 160), lambda X, Y: 0 * X * Y, wet('s1sand', .5), rough_=.18, f=.12); W = DW.Flat((-70, 70, -26, 160), lambda X, Y: 0 * X * Y, nx=360, ny=620, amp=.7, pw=1.35, lo=3., hi=40., mat=DW.sea_mat('s1sea', deep=(.006, .044, .054), lit=(.030, .30, .31), clear=0., haze=300., hcol=(.20, .28, .34))); hit = TL['TWICE'] - .42
    from rk import shore; SP = [shore.Spray('sp%d' % i, 900, hit + d, (0, y, z), (0, -5.5, 6.5), (3.6, 2.6, 3.0), .085, None, 'spray', 3 + i, 9.8, 2.2, .35, (3.0, .5, 1.6)) for i, (d, y, z) in enumerate(((0., 2.0, 3.4), (.22, .6, 5.6), (.42, -2., 2.2)))]
    fr = lambda t: kf(t, [(-.8, 10.5), (hit, 2.6)]) if t < hit else 2.6 - 11.5 * (t - hit) - 2. * (t - hit) ** 2
    def fn(t): W(t, -.55, KV.surge(fr(t), 19., t)); p.smash(t, hit + .05, (0, -1), 15., 8., .9, 0., 2.0, 1.4); [q.put(t) for q in SP]
    frames(fn); follow(t0, t1, lambda t: dict(pos=tuple(np.array(kf(t, [(t0 - .3, (3.0, -17.4, 1.7)), (hit, (2.2, -15.2, 1.9)), (t1, (2.0, -16.4, 2.6))])) + shake(t, hit)), at=kf(t, [(t0 - .3, (.2, 0, 6.0)), (hit, (.1, 0, 5.4)), (t1, (0, 0, 5.0))]), lens=27, focus=(0, -3, 2), fstop=8))


# 1b · the water drains away, and something is standing there
def ruins(g='ruins', key='brick', seed=1, w=2.3, at=(0, 0, 0), keep=.72):
    p = KV.Parts(); KV.vimana(p, key, key, w, 2.3, lit=False, gold=False, step=.62); p.build('ruin', g, at); p.smash(50., 0., (.25, -1), 15., 3.2, keep, 0., 2.2, .8); return p
@shot('s01b', TL['S1B'], TL['S2'])
def s01b(t0, t1):
    core.expo(0, -.15); M.hdri('kloppenheim_06_puresky', .8, DAWN); sun(168, 10, 3.8, (1., .64, .34), 1.6, .8); sun(-34, 34, .9, (.70, .78, 1.), 20., 0.); ruins(); KV.velstone((0, -6.4, .42)); B = lambda X, Y: -.020 * (Y + 6) + .06 * np.sin(Y * 1.1 + 1.2 * np.sin(X * .4)); DW.bed((-60, 60, -14, 260), B, wet('s1bsand', .30), rough_=.12, f=.25, ny=520, nx=300, pw=1.7)
    W = DW.Flat((-60, 60, -14, 260), B, nx=300, ny=620, amp=.35, pw=1.7, lo=2., hi=24., mat=DW.sea_mat('s1bsea', deep=(.02, .10, .11), clear=.62, rough=.07)); g = TL['GAVE']; lv = lambda t: kf(t, [(t0 - .1, 1.75), (g + .1, .02), (t1 + .3, -.55)])
    frames(lambda t: W(t, lv(t), None, .28)); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0, (1.5, -11.2, 1.7)), (t1 + .3, (.7, -9.7, 1.15))]), at=kf(t, [(t0, (0, -5, 1.7)), (t1 + .3, (0, -5, 1.45))]), lens=30, focus=(0, -6.4, 1.3), fstop=3.2))


# ------------------------------------------------------------------ people on a beach, far off (never near, never when the water comes)
def onlookers(spots, g='folk'):
    """A few standing people as linked still copies: spots = [(x, y, z, yaw, kind)]."""
    K = []
    for i, (glb, h, a) in enumerate((('indian_overweight_man_striped_shirt', 1.70, .1), ('indian_woman_in_saree', 1.58, .1), ('indian_teenager', 1.66, .12))):
        p = people.Person('f%d' % i, glb, h, g, subsurf=0); people.soften(p); p.at((0, 0, 0), 0.); p.begin(); W = p.W
        for sd, sx in (('Left', 1), ('Right', -1)):
            s0 = p.pos(sd + 'Arm'); up = (1.35 if (i == 1 and sd == 'Right') else 0.); p.arm(sd, s0 + V((sx * .10, -.06, -.50)) if not up else s0 + V((-.05, -.22, .22)), V((sx * .5, .6, 0)) if not up else V((-1., -.2, -.4)))
        p.apply(); bpy.context.view_layer.update(); K.append(people.freeze(p.objs(), 'still%d' % i, g, .35))
    for q in K: q.hide_render = True
    O = []
    for i, (x, y, z, yaw, k) in enumerate(spots): o = bpy.data.objects.new('fk%d' % i, K[k % 3].data); core.coll(g).objects.link(o); o.location = (x, y, z); o.rotation_euler.z = math.radians(yaw); O.append(o)
    return O
def vallam(name, col, at, yaw, roll=0., L=7.2, g='boats', trim=(.85, .80, .66)):
    """A Coromandel fishing boat: a plain painted hull, a stripe, thwarts, no mast."""
    n, k = 30, 13; P, C = [], []; m = M.col_mat('hull' + name, .55, 0., noise=.3); u = np.linspace(-1, 1, n)
    for q in u:
        w = L * .115 * (1 - abs(q) ** 2.8) ** .75 + .015; top = L * (.095 + .085 * q ** 2 + .05 * max(0, q) ** 3); bot = -.02 + .10 * L * abs(q) ** 5 * .5
        for j in range(k): a = (j / (k - 1) - .5) * math.pi; P.append((q * L / 2 * (1 + .05 * (top / L) * abs(math.sin(a))), w * math.sin(a), top + (bot - top) * max(0., math.cos(a)) ** .55)); C.append((*(trim if abs(math.sin(a)) > .93 else col), 1.))
    f = [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for i in range(n - 1) for j in range(k - 1)]; me = bpy.data.meshes.new(name); me.from_pydata(P, [], f); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(f)); at_ = me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); at_.data.foreach_set('color', np.array(C, np.float32).ravel()); o = bpy.data.objects.new(name, me); core.coll(g).objects.link(o); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .05; o.location = at; o.rotation_euler = (math.radians(roll), 0, math.radians(yaw))
    for q in (-.45, -.05, .35): b = core.box('thw', (q * L / 2, 0, L * .085), (.22, L * .20, .05), mats.MATS.get('thwart') or mats.principled('thwart', (.40, .28, .16), .8), g, part=False); b.parent = o
    return o
def rowstones(g='row', n=46, y0=2., dy=2.7, x=lambda y: .012 * y, mat=None, z=lambda x, y: 0., k=1.):
    st = mat or KV.weed(KV.granite_mat('rowstone', (4.4, 4.0, 3.3), .045, rest=False), .45); r = random.Random(5); B = [DW.block('rb%d' % i, st, (22., 12., 11.), g, i) for i in range(5)]; O = []
    for b in B: b.hide_render = True
    for i in range(n): y = y0 + i * dy; o = bpy.data.objects.new('row%d' % i, B[i % 5].data); core.coll(g).objects.link(o); o.scale = (.1 * k * r.uniform(.70, 1.08), .1 * k * r.uniform(.75, 1.05), .1 * k * r.uniform(.60, 1.15)); X = x(y) + r.uniform(-.2, .2); o.location = (X, y, z(X, y) + (.18 + r.uniform(-.22, .16)) * k); o.rotation_euler = (math.radians(r.uniform(-7, 7)), math.radians(r.uniform(-9, 9)), math.radians(90 + r.uniform(-9, 9))); O.append(o)
    return O


# 2 · the sea goes out, half a kilometre
@shot('s02', TL['S2B'], TL['S3'])
def s02(t0, t1):
    core.expo(0, -.30); M.hdri('kloofendal_48d_partly_cloudy_puresky', .75, 60); sun(118, 34, 3.6, (1., .90, .76), 1., .5); B = lambda X, Y: 1.5 * (1 - ssn(Y, -40, 12)) - .021 * np.maximum(Y - 6, 0) + .35 * np.sin(Y * .16 + 1.6 * np.sin(X * .03) + 1.) * ssn(Y, 20, 70) - .5 * np.exp(-((X + 46 + 12 * np.sin(Y * .03)) / 9.) ** 2) * ssn(Y, 20, 60)
    from rk import setu
    DW.bed((-330, 330, -60, 900), B, setu.fog(wet('s2sand', .42, (1.02, .84, .62), .06), 1500., (.66, .76, .84)), rough_=.30, f=.04, nx=420, ny=620, pw=1.7); W = DW.Flat((-330, 330, -60, 900), B, nx=420, ny=700, amp=.45, pw=1.7, lo=5., hi=60., mat=DW.sea_mat('s2sea', deep=(.012, .115, .135), clear=.45, rough=.09, haze=1500., hcol=(.66, .76, .84)))
    zb = lambda x, y: float(np.asarray(B(np.array([[x]], float), np.array([[y]], float)))[0, 0]); rowstones(n=74, y0=22, dy=5.0, x=lambda y: -1 + .07 * y, z=zb, k=1.55)
    for i, (x, y, yaw, ro, c) in enumerate(((-17, 34, 70, 14, (.06, .24, .42)), (22, 40, 118, -16, (.55, .10, .06)), (-30, 62, 84, 12, (.70, .46, .06)), (30, 78, 98, 15, (.05, .34, .28)), (-9, -8, 172, 5, (.60, .14, .08)), (9, -12, 160, -4, (.08, .28, .50)))): vallam('v%d' % i, c, (x, y, zb(x, y) + .1), yaw, ro)
    r = random.Random(3); onlookers([(r.uniform(-24, 26), r.uniform(-3, 15), 0., 180 + r.uniform(-40, 40), i) for i in range(17)] + [(-3.5, 30, 0, 170, 0), (-1.8, 31, 0, 190, 1), (6, 38, 0, 150, 2)]); [setattr(o.location, 'z', zb(o.location.x, o.location.y)) for o in core.objs('folk')]
    b, h = TL['BACK'], TL['HALF']; lv = lambda t: kf(t, [(t0 - .2, .15), (t0 + .35, -.2), (h + .35, -8.6), (t1 + .5, -10.6)])
    frames(lambda t: W(t, lv(t))); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .3, (-9, -47, 12)), (t1 + .3, (-6, -40, 19))]), at=kf(t, [(t0 - .3, (0, 60, -2)), (t1 + .3, (2, 80, -5))]), lens=27, fstop=16))


# 3 · a straight line of stones; then a white line on the horizon
@shot('s03', TL['S3'], TL['WATER'] - .10)
def s03(t0, t1): seabed(t0, t1, True)
@shot('s03b', TL['WATER'] - .10, TL['S3C'])
def s03b(t0, t1): seabed(t0, t1, False)
def seabed(t0, t1, folk):
    from rk import setu
    core.expo(0, -.25); M.hdri('kloofendal_48d_partly_cloudy_puresky', .70, 60); sun(128, 30, 3.4, (1., .90, .78), 1., .6); HC = (.66, .75, .82); B = lambda X, Y: .10 * np.sin(Y * .9 + 1.4 * np.sin(X * .22)) + .30 * fb(X * .10 + 0 * Y, Y * .10 + 0 * X, 0 * X * Y, 1., 5) - .12 * np.exp(-((X + 1.9) / .9) ** 2); DW.bed((-170, 170, -10, 700), B, setu.fog(wet('s3sand', .34, (.98, .80, .60), .14), 900., HC), rough_=.10, f=.3, nx=460, ny=760, pw=2.2)
    W = DW.Flat((-330, 330, -10, 700), B, nx=420, ny=640, amp=.012, pw=2.2, lo=1.5, hi=9., mat=DW.sea_mat('s3sea', deep=(.05, .115, .125), clear=.55, rough=.05, haze=900., hcol=HC)); rowstones(); w = TL['WATER']; r = random.Random(8)
    if not folk:
        y0 = lambda t: kf(t, [(t0 - .6, 560.), (t1 + .2, 70.)])
        def fn(t): f = KV.surge(y0(t), 15., t, 5., .0002); W(t, -1.6, lambda X, Y: (lambda q: (q[0] * 1.1, q[1] * 2.2, q[2]))(f(X, Y)), .45)
        frames(fn); return follow(t0, t1, lambda t: dict(pos=(-1.35, -1.2 - .5 * (t - t0), .95), at=(.7, 40, 3.6), lens=30, focus=(.2, 7, .6), fstop=7))
    onlookers([(-4.4, 13, 0, 118, 0), (-3.4, 14.2, 0, 96, 1), (-6.2, 24, 0, 125, 2), (4.2, 30, 0, -110, 1), (5.0, 31, 0, -80, 0), (-8, 44, 0, 90, 2), (7, 52, 0, -100, 0), (-5, 61, 0, 100, 1)]); [setattr(o.location, 'z', -.03) for o in core.objs('folk')]
    W.G.o.hide_render = True; follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .3, (-2.7, -5.2, 1.15)), (t1, (-1.8, -3.0, 2.3))]), at=kf(t, [(t0 - .3, (.4, 14, .7)), (t1, (.5, 26, 1.7))]), lens=27, focus=(.2, 9, .6), fstop=7))


# 3c · for those it took: lamps on a dark sea
@shot('s03c', TL['S3C'], TL['S4'])
def s03c(t0, t1):
    from rk import lamps
    core.expo(0, .15); lamps.night_sky(light=.10, horizon=(.050, .075, .125), zenith=(.004, .007, .018), stars=.8); lamps.lake(); r = random.Random(4); P = []
    while len(P) < 1500:
        y = 3.2 + 110 * r.random() ** 1.7; x = r.uniform(-1, 1) * (2.2 + y * .55)
        if all((x - a) ** 2 + (y - b) ** 2 > .16 for a, b in P[-60:]): P.append((x, y))
    lamps.field('mem', P[:260] if False else [p for p in P if p[1] < 16], 'mem', strength=9., lod=0); lamps.field('far', [p for p in P if p[1] >= 16], 'mem', strength=16., lod=1)
    follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .5, (.3, -.2, .80)), (t1 + .5, (.1, .6, 1.15))]), at=kf(t, [(t0, (0, 14, .5)), (t1, (0, 14, .9))]), lens=32, focus=(0, 5.2, .1), fstop=2.4))


# 4 · where the sand had been: a rock with writing on it
ROWS = [['ஸ்வஸ்தி', 'ஸ்ரீ'], ['திருவிழ்ச்சில்'], ['சுப்பிரமணிய'], ['பொன்', 'கழஞ்சு'], ['நந்தா', 'விளக்கு']]
@shot('s04', TL['S4'], TL['S5'])
def s04(t0, t1):
    from rk import squirrel as SQ, setu
    core.expo(0, -.10); M.hdri('kloppenheim_06_puresky', .62, 30); SN = sun(-62, 24, 4.2, (1., .74, .48), 1.2, .3); sun(60, 40, .5, (.6, .74, 1.), 20., 0.); R = KV.boulder((0, 0, 1.55), (3.0, 2.3, 3.5)); I = KV.Inscription(R, ROWS, .40, 3.55, .56, 2.7)
    X = np.linspace(-26, 26, 300)[None]; Y = (-12 + 70 * np.linspace(0, 1, 330) ** 1.7)[:, None]; G = SQ.Grid('sand', 330, 300, wet('s4sand', .55, (1.02, .84, .62), .22), 'bed', closed=False); n1 = fb(X * .16 + 0 * Y, Y * .16 + 0 * X, 0 * X * Y, 1., 3); n2 = fb(X * .9 + 0 * Y, Y * .5 + 0 * X, 0 * X * Y, 1., 6); dr = TL['DRAG']; W = DW.Flat((-26, 26, -12, 58), lambda X, Y: 0 * X * Y, nx=260, ny=330, amp=.05, pw=1.7, lo=1.5, hi=8., mat=DW.sea_mat('s4sea', deep=(.055, .100, .095), clear=.5, rough=.07))
    pile = np.exp(-((X / 4.6) ** 2 + ((Y + .3) / 4.4) ** 2) ** 1.5); q = np.random.RandomState(4); va, fa = M.ico(1., 1); S = M.Swarm('grain', va, fa, 2600, mats.principled('grainm', (.46, .36, .24), .9), 'grain', None); gx, gz, gt, gv = q.uniform(-2.6, 2.6, 2600), q.uniform(.2, 1., 2600), q.uniform(0, 1, 2600), q.uniform(-1, 1, (2600, 3)); gs = .012 + .022 * q.rand(2600) ** 2
    SN.data.animation_data_clear(); BG = [(q, q.inputs['Strength'].default_value) for q in core.sc.world.node_tree.nodes if q.type == 'BACKGROUND']
    def H(t): u = kf(t, [(t0 - .3, 1.), (dr + 1.0, .16), (t1, .05)]); return .35 * n1 + .07 * n2 + pile * (3.9 * u + (1.1 * n1 + .5 * n2) * min(1., 2.5 * u)), u
    def fn(t):
        h, u = H(t); G.put(np.stack([X + 0 * h, Y + 0 * h, h], -1).reshape(-1, 3)); W.B = np.interp(W.X, X[0], np.arange(300)).astype(int) * 0. + _res(h, X, Y, W.X, W.Y); k = kf(t, [(t0, .55), (dr + .6, .20), (t1, -.35)]); W(t, k - .10)
        a = (gt + (t - t0) * 1.3) % 1.; top = 3.9 * u; on = (t < dr + 1.3); S.put(np.stack([gx + .1 * gv[:, 0], -1.52 - .25 * a - .1 * np.abs(gv[:, 1]), np.maximum(top * gz + .7 - 1.5 * a * a, 0) + .2], -1), gv * 3, gs * on * (1 - a * .4)); w = TL['WRIT']; dk = kf(t, [(w - .60, 1.), (w + .05, .16)]); SN.data.energy = 4.2 * dk; [setattr(q.inputs['Strength'], 'default_value', b * (.10 + .90 * dk)) for q, b in BG]; I.lit(kf(t, [(w - .45, 0.), (w - .1, 3.4), (t1, 2.8)]), kf(t, [(w - .5, -.1), (w + .45, 1.2)]))
    frames(fn); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .3, (-3.6, -10.6, 1.8)), (TL['WRIT'], (-1.0, -7.4, 1.9)), (t1 + .3, (-.5, -6.6, 2.1))]), at=kf(t, [(t0, (0, -1, 2.3)), (t1, (0, -1, 2.3))]), lens=29, focus=(0, -1.6, 2.2), fstop=4.5))
def _res(h, X, Y, X2, Y2):
    """Resample a sheet h(Y, X) onto another grid."""
    ix = np.interp(X2[0], X[0], np.arange(X.shape[1])); iy = np.interp(Y2[:, 0], Y[:, 0], np.arange(Y.shape[0])); a, b = np.minimum(ix.astype(int), X.shape[1] - 2), np.minimum(iy.astype(int), Y.shape[0] - 2); u, v = (ix - a)[None], (iy - b)[:, None]; return (h[b][:, a] * (1 - u) + h[b][:, a + 1] * u) * (1 - v) + (h[b + 1][:, a] * (1 - u) + h[b + 1][:, a + 1] * u) * v


# 5 · a king's gold; a lamp that must never go out
END5 = dict(pos=(3.2, -21.5, 2.3), at=(0, 0, 4.3), lens=28.)
def flame_at(p, h=.10, g='flame', en=26.):
    m = M.NT and mats.emit_mat('flm%d' % len(bpy.data.materials), (1., .40, .07), 6.); bm = bmesh.new(); n = 14; pr = [(0, 0), (.20, .06), (.27, .20), (.24, .38), (.15, .62), (.06, .85), (0, 1.)]; R = [[bm.verts.new((r * h * math.cos(a), r * h * math.sin(a), z * h)) for a in np.linspace(0, 6.283, n, endpoint=False)] if r else [bm.verts.new((0, 0, z * h))] for r, z in pr]
    for a, b in zip(R, R[1:]): [bm.faces.new(((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]) if len(a) > 1 and len(b) > 1 else (a[0], b[(i + 1) % n], b[i]) if len(a) == 1 else (a[i], a[(i + 1) % n], b[0]))) for i in range(n)]
    o = core.obj_from_bm('flame', bm, m, g, loc=p, smooth=True); o.visible_shadow = False; L = core.point_light('fl', (p[0], p[1], p[2] + h * .7), en, (1., .52, .18), .03, g)
    def put(t, k): f = 1 + .07 * math.sin(t * 23) * math.sin(t * 9.1); o.scale = (max(1e-4, k),) * 2 + (max(1e-4, k * f),); L.data.energy = en * k * (1 + .12 * math.sin(t * 19) * math.sin(t * 7.3)) + 1e-4
    return put
@shot('s05', TL['S5'], TL['S6'])
def s05(t0, t1):
    from rk import lamps
    core.expo(0, .10); lamps.night_sky(light=.16, horizon=(.060, .070, .120), zenith=(.006, .010, .026), stars=.9); sun(-42, 34, .75, (.60, .74, 1.), 2., .2); p = KV.Parts(); KV.vimana(p, 'granite', 'pale', 2.6, 2.5, tiers=1); KV.mandapa(p, 'granite', 'pale', (0, -5.2)); p.build('temple', 'temple'); KV.boulder((7.4, 3.5, 1.2), (4.2, 2.8, 3.4), face=None); KV.velstone((0, -10.2, .42)); DW.bed((-60, 60, -30, 160), lambda X, Y: 0 * X * Y, wet('s5sand', .85, (.9, .74, .56), .2), rough_=.10, f=.3)
    c = (.95, -14.6, 0.); KV.lampstand(c, 1.15); fl = [flame_at((c[0] + .19 * math.cos(a), c[1] + .19 * math.sin(a), 1.11), .115, 'flame', 9.) for a in (-1.57, -.31, .94, 2.2, 3.46)]; dish = core.lathe('dish', [(0, .02), (.10, .02), (.12, 0), (.14, .02), (.26, .07), (.31, .12), (.30, .125), (.25, .085), (0, .045)], M.gold('dishm', .34, (.80, .50, .16), .4), 'gold', loc=(.42, -15.1, .0), segs=72, part=False); K = KV.Kazhanju((.42, -15.1, .06), 520, .015, .23, t0 + .05, TL['GOLD'] + .25)
    path = [(sx * (1.75 + .12 * i), 5.2 - .82 * i) for i in range(8) for sx in (-1, 1)] + [(x, 5.75) for x in (-2.5, -2.0, 2.0, 2.5)]; f_, _ = lamps.field('path', path, 'temple', strength=8., lod=0); f_.location = (0, -12.9, .012); lamps.field_R(f_, 0, 0.); lamps.field_R(f_, TL['FOREVER'] - .7, 0.); lamps.field_R(f_, TL['FOREVER'] + .25, 8.)
    in_ = [core.point_light('in%d' % i, q, e, (1., .50, .17), .3, 'temple') for i, (q, e) in enumerate((((0, -3.6, 1.8), 220.), ((0, -5.2, 2.0), 160.), ((0, -7.2, 1.4), 60.), ((-3.4, -2.8, .5), 60.), ((3.4, -2.8, .5), 60.)))]; key = M.spot('gk', (-1.6, -17.4, 2.2), (.42, -15.1, .1), 260., (1., .80, .52), 40, .8, .3); L = TL['LAMP']; F_ = TL['FOREVER']; e0 = [l.data.energy for l in in_]
    def fn(t): K.put(t); [f(t, ss((t - L - .05 * i + .06) / .22)) for i, f in enumerate(fl)]; u = ss((t - F_ + .7) / .8); [setattr(l.data, 'energy', e * (.25 + 1.6 * u)) for l, e in zip(in_, e0)]; key.data.energy = 260. * (1 - .8 * ss((t - L + .3) / .5))
    frames(fn); a = dict(pos=(.55, -16.6, .62), at=(.46, -15.0, .10)); b = dict(pos=(1.15, -17.1, 1.32), at=(.85, -14.6, 1.02)); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .3, a['pos']), (TL['GOLD'] - .1, (.60, -16.4, .72)), (L + .15, b['pos']), (F_ - .45, (1.25, -17.3, 1.4)), (t1 + .1, END5['pos'])]), at=kf(t, [(t0, a['at']), (TL['GOLD'], a['at']), (L + .15, b['at']), (F_ - .45, (.7, -14, 1.2)), (t1 + .1, END5['at'])]), lens=kf(t, [(t0, 40.), (L, 38.), (t1 + .1, END5['lens'])]), focus=kf(t, [(t0, 1.6), (TL['GOLD'], 1.5), (L + .15, 2.5), (F_ - .3, 3.), (t1, 17.)]), fstop=kf(t, [(t0, 2.8), (F_, 2.8), (t1, 8.)])), 16)


# 6 · the same place, the same frame: nothing but sand
@shot('s06', TL['S6'], TL['S7'])
def s06(t0, t1):
    from rk import setu, shore
    core.expo(0, -.35); M.hdri('kloofendal_48d_partly_cloudy_puresky', .75, 200); sun(-38, 40, 4.0, (1., .90, .74), .8, .1); HC = (.74, .78, .80); D = lambda X, Y: 1.7 * np.exp(-((X - 1.0 + .10 * Y) / 9.) ** 2 - ((Y - 2.) / 9.) ** 2) + .5 * fb(X * .06 + 0 * Y, Y * .06 + 0 * X, 0 * X * Y, 1., 3) + .035 * np.sin((Y * .8 + X * .35 + 2.2 * fb(X * .12 + 0 * Y, Y * .12 + 0 * X, 0 * X * Y, 1., 8)) * 5.2) - .03 * np.maximum(Y - 24, 0)
    DW.bed((-90, 90, -30, 260), D, setu.fog(mats.pbr_mat('s6sand', 'Ground054', .22, (1.30, 1.10, .84), 1., 1.5), 700., HC), rough_=.05, f=.4, nx=520, ny=700, pw=1.6); KV.boulder((7.4, 3.5, .6), (4.2, 2.8, 3.4), face=None); W = DW.Flat((-300, 300, 40, 1500), lambda X, Y: 0 * X * Y - 5, nx=120, ny=260, amp=.3, mat=DW.sea_mat('s6sea', deep=(.02, .13, .17), clear=0., haze=1400., hcol=HC)); P = [shore.palm('pm%d' % i, (x, y, float(D(np.array([[x]], float), np.array([[y]], float))[0, 0])), h, (l, .05), 'palms', i) for i, (h, l, x, y) in enumerate(((8.2, .10, -8.5, 24), (6.6, -.12, -11, 27), (9.2, .06, -6.0, 31)))]
    q = np.random.RandomState(2); n = 2400; va, fa = M.ico(1., 1); S = M.Swarm('blow', va, fa, n, mats.principled('blowm', (.78, .66, .46), .9), 'blow', None, shadow=False); x0, y0, z0, v0 = q.uniform(-16, 16, n), q.uniform(-18, 8, n), .02 + .35 * q.rand(n) ** 3, q.uniform(4, 9, n); sz = .006 + .010 * q.rand(n)
    def fn(t): W(t, -1.6); x = (x0 + v0 * (t - t0) + 16) % 32 - 16; S.put(np.stack([x, y0, _z(D, x, y0) + z0], -1), 0 * np.stack([x, x, x], -1), np.stack([sz * 5, sz, sz], -1))
    frames(fn); follow(t0, t1, lambda t: dict(pos=tuple(np.array(END5['pos']) + np.array(kf(t, [(t0, (0, 0, 0)), (t1 + .3, (-.8, 3.4, .1))]))), at=tuple(np.array(END5['at']) + np.array(kf(t, [(t0, (0, 0, 0)), (t1 + .3, (0, 0, -1.6))]))), lens=END5['lens'], focus=(0, -4, 1), fstop=9))
def _z(D, x, y): return D(x, y) if np.ndim(D(x, y)) == 1 else np.diagonal(D(x[None], y[:, None]))


# ------------------------------------------------------------------ the ground cut open: sand, granite, sea sand, brick
LAY = [(-5.9, (.200, .125, .070)), (-3.72, (.30, .200, .115)), (-3.02, KV.SEASAND), (-1.9, (.33, .225, .130)), (9., (.56, .43, .27))]
def section():
    m = KV.strata_mat('strata', LAY, .14, shells=[(-3.72, -3.02)]); S = KV.Slab((-9, 9), -.10, 22., -13., m, nz=80); S.put(lambda X, Y: .5 * fb(X * .10 + 0 * Y, Y * .10 + 0 * X, 0 * X * Y, 1., 3) + 0 * X); r = random.Random(7)
    b = KV.Parts(); n = 9; KV.wall(b, 'brick', -2.6, 2.7, .05, -5.75, 2.05, .8, 'x', n, .82, (-.55, .55, -4.3), .75); [KV.wall(b, 'plaster', a - .22, a + .22, -.36, -5.75, 1.95, .16, 'x', n, .5, None, .5) for a in (-2.35, -.86, .86, 2.45)]; KV.wall(b, 'brick', -3.1, 3.2, -.10, -6.25, .52, 1.1, 'x', 3, .82); [b.box('brick', (r.uniform(-4.4, 4.6), .02, -3.72 + r.uniform(-.05, .16)), (.41, .4, .09)) for _ in range(9)]; b.box('dark', (0, .62, -5.0), (1.1, .1, 1.5)); b.build('bricks', 'ruin')
    g = KV.Parts(); KV.wall(g, 'granite', -3.4, 2.4, .02, -2.98, .92, .50, 'x', 3, 1.15, None, .8); KV.wall(g, 'pale', -3.7, 2.8, .0, -3.10, .16, .52, 'x', 1, 1.6); [g.box('pale', (x, -.02, -1.98 + h / 2), (.42, .5, h)) for x, h in ((-2.7, .62), (1.5, .34))]; g.build('granites', 'ruin')
    for i, (x, z, ro, L) in enumerate(((.2, -1.72, 9, 2.5), (3.6, -2.35, -38, 2.1), (-4.6, -2.2, 24, 1.7))): q = KV.Parts(); q.box('pale', (0, 0, 0), (L, .42, .40)); q.box('granite', (L * .34, 0, 0), (.5, .50, .48)); q.build('fallen%d' % i, 'ruin', (x, -.08, z)); q.o.rotation_euler = (.1, math.radians(ro), .05)
    return S
def curtain(top0=.9, g='curtain'):
    """The sand still standing in front of the cut: put(z) lets it sink to height z."""
    from rk import squirrel as SQ
    X = np.linspace(-9, 9, 220)[None]; w = np.linspace(0, 1, 130)[:, None]; G = SQ.Grid('curtain', 130, 220, mats.pbr_mat('cursand', 'Ground054', .34, (1.16, .94, .68), 1., 1.6), g, closed=False); n = fb(X * .45 + 0 * w, 0 * X * w, 0 * X * w, 1., 3); n2 = fb(X * 1.6 + 0 * w, w * 7 + 0 * X, 0 * X * w, 1., 8)
    def put(z): T = z + .9 * n - .015 * X ** 2; Z = -13. + (T + 13.) * w; y = -.75 - 1.5 * (1 - w) ** .7 * 1.2 - .20 * n2; y = np.where(w > .985, .45, y); G.put(np.stack([X + 0 * Z, y, Z], -1).reshape(-1, 3)); G.o.hide_render = bool(z < -12); return T
    return put
def pit_light():
    M.hdri('kloofendal_48d_partly_cloudy_puresky', .38, 200); sun(-46, 38, 3.3, (1., .84, .62), 1., .1)
@shot('s07', TL['S7'], TL['S7P'])
def s07(t0, t1):
    core.expo(0, -.10); pit_light(); section(); KV.boulder((5.6, 7.5, 1.0), (4.2, 2.8, 3.2), face=None); C = curtain(); g, b = TL['GRAN'], TL['BRICK']; sp = M.spot('pit', (-3.5, -7, 1.5), (0, 0, -3), 900., (1., .82, .58), 60, .8, .4); q = np.random.RandomState(6); n = 2600; va, fa = M.ico(1., 1); S = M.Swarm('fall', va, fa, n, mats.principled('fallm', (.56, .43, .27), .9), 'fall', None); x, a0, v = q.uniform(-4.5, 4.5, n), q.rand(n), q.normal(size=(n, 3)); sz = .010 + .022 * q.rand(n) ** 2
    zt = lambda t: kf(t, [(TL['DUG'] - .35, .75), (g - .1, -3.0), (TL['UNDER'] - .1, -3.35), (b - .02, -6.9), (t1 + .5, -7.4)])
    def fn(t): z = zt(t); C(z); mv = min(1., abs(zt(t + .05) - z) / .05 / 1.2); u = (a0 + t * 1.6) % 1.; S.put(np.stack([x, -.35 - .5 * u - .3 * np.abs(v[:, 0]), z + .5 - 2.4 * u ** 2 + .5 * a0], -1), v, sz * mv); sp.location.z = z + 4.5; sp.rotation_euler = (V((0, 0, z)) - V(sp.location)).to_track_quat('-Z', 'Y').to_euler()
    frames(fn); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .2, (1.6, -13.0, 2.6)), (TL['DUG'], (1.3, -11.6, 1.7)), (g + .15, (.8, -9.4, -1.5)), (TL['UNDER'] - .1, (.6, -9.1, -1.7)), (b + .1, (.3, -8.2, -4.2)), (t1, (.2, -7.6, -4.3))]), at=kf(t, [(t0 - .2, (.6, 3, 1.0)), (TL['DUG'], (.4, 2, .2)), (g + .15, (0, 0, -2.4)), (TL['UNDER'] - .1, (0, 0, -2.6)), (b + .1, (0, 0, -4.7)), (t1, (0, 0, -4.75))]), lens=28, focus=(0, -.2, kf(t, [(t0, 0.), (g, -2.4), (b, -4.7)])), fstop=7))


# 8 · what lay between them: sand from the bottom of the sea
@shot('s08', TL['S8'], TL['S8B'])
def s08(t0, t1):
    core.expo(0, -.05); pit_light(); section(); s = TL['LAYER']; sp = M.spot('sw', (-3, -4, -2.6), (0, 0, -3.3), 620., (1., .84, .58), 30, .9, .3); r = np.random.RandomState(3); n = 46; fan = [(0, 0, 0)] + [(math.sin(a) * q * .5, math.cos(a) * q * .55, .16 * math.sin(q * 2.6) + .018 * math.cos(a * 17)) for q in (.4, .75, 1.) for a in np.linspace(-1.05, 1.05, 23)]; ff = [(0, 1 + i, 2 + i) for i in range(22)] + [(1 + 23 * k + i, 1 + 23 * (k + 1) + i, 2 + 23 * (k + 1) + i, 2 + 23 * k + i) for k in range(2) for i in range(22)]
    S = M.Swarm('shell', fan, ff, n, M.col_mat('shellm', .4, .2, noise=.15), 'shell', np.array([(.90, .70, .58), (.95, .88, .78), (.78, .50, .42), (.92, .80, .60)])[r.randint(0, 4, n)]); S.put(np.stack([r.uniform(-3.4, 3.6, n), np.full(n, -.13), r.uniform(-3.62, -3.14, n)], -1), np.stack([math.pi / 2 + r.uniform(-.5, .5, n), r.uniform(-.4, .4, n), r.uniform(0, 6.28, n)], -1), r.uniform(.07, .19, n)); fn = lambda t: (setattr(sp, 'location', (kf(t, [(t0, -5.), (t1, 2.5)]), -4., -2.7)), setattr(sp, 'rotation_euler', (V((kf(t, [(t0, -3.6), (s + .4, .2), (t1, .6)]), 0, -3.3)) - V((kf(t, [(t0, -5.), (t1, 2.5)]), -4., -2.7))).to_track_quat('-Z', 'Y').to_euler())); frames(fn)
    follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .3, (-1.9, -4.4, -3.2)), (t1, (.4, -2.35, -3.3))]), at=kf(t, [(t0 - .3, (-.6, 0, -3.36)), (t1, (.4, 0, -3.36))]), lens=30, focus=(kf(t, [(t0, -.9), (t1, .4)]), -.1, -3.36), fstop=2.8))


# 8b · broken, built on top, broken, built again
@shot('s08b', TL['S8B'], TL['S9'])
def s08b(t0, t1):
    core.expo(0, -.10); M.hdri('kloppenheim_06_puresky', .75, 60); sun(-50, 30, 3.8, (1., .78, .54), 1.2, .2); sun(150, 22, 1.2, (.80, .84, 1.), 6., .3); L1, L2 = 1.0, 2.1; w1, w2 = TL['BROKEN'] - .22, TL['BROKE2'] - .02
    m = KV.strata_mat('hist', [(-1.1, (.130, .078, .044)), (-.02, (.23, .145, .080)), (.62, KV.SEASAND), (L1 + .02, (.26, .165, .095)), (L1 + .72, KV.SEASAND), (9., (.50, .38, .24))], .10, shells=[(0., .62), (L1 + .04, L1 + .70)]); S = KV.Slab((-11, 11), .55, 30., -15., m, nz=90); a, b, c = KV.Parts(), KV.Parts(), KV.Parts(); O = (0, 3.05, 0)
    KV.vimana(a, 'brick', 'plaster', 2.05, 2.0, plinth=1.05, stairs=False); KV.vimana(b, 'granite', 'pale', 2.15, 2.1, plinth=1.10, stairs=False); KV.vimana(c, 'granite', 'pale', 2.45, 2.4, plinth=1.1, stairs=False); a.build('A', 'temple', O); b.build('B', 'temple', (0, 3.05, L1)); c.build('C', 'temple', (0, 3.4, L2)); glow = [core.point_light('g%d' % i, (0, .55, z), 1., (1., .55, .20), .25, 'temple') for i, z in enumerate((1.7, 1.7 + L1, 1.8 + L2))]
    W = KV.Slice((-11, 17), .50, 30., DW.sea_mat('slicesea', deep=(.014, .100, .118), clear=.28, rough=.12, lit=(.05, .42, .44))); g = lambda t: kf(t, [(w1 + .25, 0.), (w1 + .75, L1), (w2 + .25, L1), (w2 + .70, L2)]); r1, r2 = (TL['BUILT'] - .22, TL['TOP'] + .05), (TL['BUILT2'] - .28, TL['AGAIN'] + .22); go = lambda t: (lambda q: q)(g(t))
    def top(t):
        def h(X, Y):
            z = np.full(np.broadcast(X, Y).shape, -3.)
            for w, H, G0 in ((w1, 9.5, 0.), (w2, 10.5, L1)):
                q = t - w
                if -.5 < q < 1.05: xf = 2.6 - 22. * q; e = 1 - ss((q - .30) / .62); z = np.maximum(z, G0 - .3 + (H * e + .2) * ssn(X + .10 * Y - xf, 0, 3.6) * (1 - .35 * ssn(X - xf, 5, 18)))
            return z
        return h
    def fn(t):
        G0 = g(t); gr = lambda X, Y: G0 + .22 * fb(X * .22 + 0 * Y, Y * .22 + 0 * X, 0 * X * Y + G0, 1., 3) * (1. if G0 > .01 else .4); S.put(gr); W.put(t, top(t), gr); a.smash(t, w1, (-1, .12), 24., 11., .80, 0., 2.4, 1.2)
        if t < w2 - .02: b.rise(t, *r1)
        else: b.smash(t, w2, (-1, .12), 24., 11., .86, 0., 2.4, 1.2)
        c.rise(t, *r2); b.hide(t < r1[0]); c.hide(t < r2[0]); [setattr(l.data, 'energy', 150. * k + .01) for l, k in zip(glow, (1 - ss((t - w1) / .15), ss((t - r1[1] + .3) / .3) * (1 - ss((t - w2) / .15)), ss((t - r2[1] + .25) / .3)))]
    frames(fn); follow(t0, t1, lambda t: dict(pos=tuple(np.array(kf(t, [(t0 - .2, (4.6, -13.6, 3.6)), (w2, (2.6, -15.2, 4.4)), (t1, (.8, -16.4, 5.2))])) + shake(t, w1, .09) + shake(t, w2, .10)), at=kf(t, [(t0, (0, 2, 3.3)), (w2, (0, 2, 4.0)), (t1, (0, 2, 4.9))]), lens=29, focus=(0, 1, 3), fstop=10), 16)


# 10 · the lamp goes out; one lights it again, and then everyone does
@shot('s10', TL['S10'], TL['CARD'] + .1)
def s10(t0, t1):
    from rk import lamps
    core.expo(0, .30); lamps.night_sky(light=.11, horizon=(.020, .030, .058), zenith=(.002, .004, .012), stars=1.); sun(-60, 30, .55, (.60, .74, 1.), 2., .3); ruins(at=(0, 7.5, 0), keep=.95); KV.boulder((7.6, 9.5, 1.0), (4.2, 2.8, 3.4), face=None); KV.velstone((0, 0, .42)); DW.bed((-70, 70, -24, 160), lambda X, Y: 0 * X * Y, wet('s10sand', .85, (.92, .75, .56), .2), rough_=.02, f=.3); o, lt, w, lc = TL['OUT'] - .26, TL['LIGHT'] + .22, TL['WRITE'], TL['LIGHT']
    H = lamps.Hero('hero', (.0, -2.1), 'lamp', 15., math.pi * .5); H.root.scale = (1.9,) * 3; H.snuff(o - .06, .16); lamps.puff('smk', tuple(V(H.root.location) + lamps.FLAME_AT * 1.9), o + .02, 'lamp', 1.6, .10) if False else None; H.light_up(lt + .12, .35, 1.); r = random.Random(9); P = []
    while len(P) < 2100:
        d = 1.0 + 30 * r.random() ** .74; a = r.uniform(0, 6.283); x, y = d * math.cos(a), -2.1 + d * math.sin(a)
        if (abs(x) < 1.7 and -1.7 < y < 1.7) or (abs(x) < 3.8 and 3.2 < y < 11.5) or (x - 7.6) ** 2 / 18 + (y - 9.5) ** 2 / 9 < 1.2 or y < -19: continue
        if all((x - p) ** 2 + (y - q) ** 2 > .115 for p, q in P): P.append((x, y))
    f, fm = lamps.field('all', [(x, y + 2.1) for x, y in P], 'lamp', strength=11., lod=0); f.location.y = -2.1; f.location.z = .015; lamps.field_R(f, 0, 0.); lamps.field_R(f, lt + .55, 0.); lamps.field_R(f, w + .1, 4.); lamps.field_R(f, TL['VETRI'] + .7, 15.); lamps.field_R(f, TL['ASK_E'] + 1.1, 40.); vs = M.spot('vs', (-1.6, -4.6, .25), (0, 0, 1.3), .01, (1., .60, .28), 24, .6, .15); warm = core.point_light('warm', (0, -6.5, 5.5), .01, (1., .52, .20), 2.5, 'lamp'); wa = core.point_light('warm2', (0, 4.0, 3.), .01, (1., .52, .20), 1.2, 'lamp')
    def fn(t): u = ss((t - w) / 2.2); warm.data.energy = 150. * u + .01; vs.data.energy = 150. * (1 + 2.6 * u) * ss((t - lt - .1) / .5) * (1 + .06 * math.sin(t * 17)) + .01; wa.data.energy = 26. * ss((t - TL['VETRI']) / 2.) + .01
    frames(fn); follow(t0, t1, lambda t: dict(pos=kf(t, [(t0 - .3, (.95, -4.6, .95)), (lc + .3, (.62, -4.1, .74)), (w + .1, (.7, -5.2, 1.15)), (TL['ASK_E'] + 1.6, (.9, -9.0, 2.0)), (t1 + 1., (.7, -10.2, 2.4))]), at=kf(t, [(t0 - .3, (0, -.6, .95)), (lc + .3, (0, -1.2, .62)), (w + .1, (0, -.6, 1.0)), (TL['ASK_E'] + 1.6, (0, 1.0, 1.75)), (t1 + 1., (0, 1.2, 1.85))]), lens=30, focus=(0, kf(t, [(t0, -1.9), (w, -1.9), (TL['ASK_E'] + 1.6, 0.)]), .5), fstop=kf(t, [(t0, 2.4), (w, 2.4), (TL['ASK_E'] + 1.6, 6.)])))


def main():
    global cam
    n = A['shot']; t0, t1, fn = SHOTS[n]; core.setup(t1, spp=int(A.get('spp', 14))); ee = core.sc.eevee
    for k, v in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('shadow_pool_size', '1024')):
        try: setattr(ee, k, v)
        except Exception as e: print('eevee opt', k, e)
    if 'rt' in A: ee.use_raytracing = A['rt'] == '1'
    cam = core.Cam(clip_end=5000); random.seed(164); fn(t0, t1); print('BUILT', n, len(bpy.data.objects), flush=True); people.bake_subsurf()
    if 'mid' in A: A['stills'] = ','.join('%.2f' % (t0 + (t1 - 1 / FPS - t0) * float(x)) for x in A['mid'].split('/'))
    if 'render' in A: A['frames'] = '%f:%f' % (t0, t1 - 1 / FPS)
    core.run(A.get('out', 'out/vel_plates'), t1, cam)
main()
