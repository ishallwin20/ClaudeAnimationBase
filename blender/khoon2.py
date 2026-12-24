# blender/khoon2.py: "ख़ून की गवाह · भाग 2" (reel/khoon-2). Every shot is its own small Blender scene, built only when it is asked for, so shots
# render side by side (tools/khoon2_render.sh). Times are reel seconds, following src/scenes/khoon2_vo.js. 24 fps plates. Sets: rk/khoon.py.
#   blender -b --factory-startup -P blender/khoon2.py -- --shot=s01 --mid=.1/.5/.9 --pct=30 --out=out/khoon2_bl/s01
#   blender -b --factory-startup -P blender/khoon2.py -- --shot=s01 --render            (its plates -> out/khoon2_plates)
import os, sys, math, random, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from mathutils import Vector, Matrix
from rk import core, toy, mats, mosquito as mq, ghar, people, bedroom, khoon as kh
from rk.core import K, A, box, lathe
from rk.squirrel import every
from rk.khoon import ss, mix, keys, beat, camw, move, L, sky, bokeh, table, person, Mourner, PLACE, MAN, WOMAN, TEEN, KURTA, WARM, COOL, PALE, GOLD
V = Vector; D2R = math.pi / 180; DT = 1 / 24; END = 63.0
SHOTS = {}
def shot(name, t0, t1):
    def d(fn): SHOTS[name] = (t0, t1, fn); return fn
    return d
WHISKY, COLA, SUGAR, BITTER, SLEEP, CHAI = (1., .42, .03), (.42, .15, .04), (1., .30, .50), (.35, .80, .05), (.30, .22, 1.), (.92, .50, .22)
FT = dict(fR=(-.246, -.306), fL=(.246, -.306), mR=(-.377, .051), mL=(.377, .051))
def planted(S, *but): return {k: V((x, y, S.z(x, y) + .012)) for k, (x, y) in FT.items() if k not in but}
def surf(x, z, y0=-1.2):
    """The first thing a ray from the lens side meets at (x, z)."""
    bpy.context.view_layer.update(); ok, p, n, *_ = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), V((x, y0, z)), V((0, 1, 0))); return p, n


# ================================================================== 1 · frame 0: one of these five
@shot('s01', 0, 2.35)
def s01(t0, t1):
    U = kh.lineup(ev=-.45); m = mq.Mosquito(scales=.8); L('mk', (-.5, -3.3, 1.75), (0, -2.75, 1.10), 1.5, .25, GOLD); L('mr', (.5, -2.3, 1.7), (0, -2.75, 1.10), 5, .3, COOL)
    def f(t): U.pose(t); q = ss(t, 0, 2.3); m.pose(t, at=(mix(-.045, -.02, q) + .008 * math.sin(t * 5), -2.75, mix(.985, 1.0, q) + .006 * math.sin(t * 8)), rot=(-14, 7 * math.sin(t * 4), 148 + 8 * math.sin(t * 2)), fly=1, full=1, glow=2.8 + beat(t, (1.95,)), k=.175, head=(keys(t, (.4, -20), (1.2, 24), (2.0, -10)), 0, 0), prob=14)
    every(f); move(t0, t1, (0, -3.60, 1.10), (0, 0, 1.02), 2.36, (0, -3.50, 1.12), (0, 0, 1.06), 2.14, 11, focus=1.9)

# 2 · and I am going to drink all five: her needle, and five smooth faces behind it
@shot('s02', 2.35, 5.25)
def s02(t0, t1):
    U = kh.lineup(ev=-.40); m = mq.Mosquito(); C = V((0, -1.15, 1.40)); L('mk', C + V((-.30, -.45, .35)), C, 1.1, .2, GOLD); L('mr', C + V((.35, .35, .25)), C, 4.2, .25, COOL); L('eye', C + V((.15, -.5, .1)), C, .25, .1, PALE); k = .10
    def f(t): U.pose(t); m.pose(t, at=C + V((.006 * math.sin(t * 5), 0, .005 * math.sin(t * 8))), rot=(-8, 6 * math.sin(t * 4), keys(t, (2.35, -40), (3.6, -28), (5.2, -18))), fly=1, full=1, glow=2.2, k=k, head=(keys(t, (3.6, 0), (3.9, 14)), keys(t, (3.6, 0), (3.95, -12), (4.6, 4)), keys(t, (3.7, 0), (4.1, 12))), prob=keys(t, (3.7, 22), (4.05, -4), (4.4, 10)), rub=0, ant=((30, 34), (30, 34)))
    every(f); camw(t0, C + V((-.10, -.50, .03)), C + V((0, -.02, -.010)), .205, fstop=7); camw(t1 - DT, C + V((-.03, -.40, .02)), C + V((-.004, -.035, -.008)), .140, fstop=7)


# ================================================================== 3 · but first: the racket
HIT = 6.62; DEAD = 7.20
@shot('s03', 5.25, 7.62)
def s03(t0, t1):
    core.expo(0, .25); sky((.012, .022, .055), .9); m = mq.Mosquito(); wm = mats.principled('wire', (.55, .58, .64), .30, 1.); O = []; Y = -1.02; g = bpy.data.objects.new('gridE', None); core.sc.collection.objects.link(g)
    for i in range(-8, 9): O.append(core.rod('w%d' % i, (i * .87 + .03, Y, -9), (i * .87 + .03, Y, 10), .050, wm, 'grid', segs=24))
    for i in range(-8, 9): O.append(core.rod('h%d' % i, (-10, Y + .92 * -1, i * 2.1 - .95), (10, Y - .92, i * 2.1 - .95), .050, wm, 'grid', segs=24))
    [setattr(p, 'use_smooth', True) for o in O for p in o.data.polygons]; [setattr(o, 'parent', g) for o in O]; bokeh([(-7, 22, 6, 1.0, (.25, .40, 1), 1.6), (8, 26, 9, 1.2, (.5, .3, 1), 1.2), (4, 24, 1.5, .8, (.3, .5, 1), 1.6)]); am = mats.emit_mat('arc', (.42, .58, 1.), 26); ar = [mq._mesh('a%d' % i, [(0, 0, 0), (0, 0, .001), (.001, 0, 0)], [(0, 1, 2)], am, 'arc') for i in range(8)]; [setattr(o, 'visible_shadow', False) for o in ar]; bl = core.point_light('bl', (.1, -1.3, .5), 60, (.40, .56, 1), .3, 'arc'); key = L('key', (-3, .5, 2.6), (0, 0, .4), 90, 1.2, (.5, .62, 1)); L('rim', (2.4, 2.4, 1.6), (0, .1, .4), 220, 1., (.55, .45, 1)); wl = L('warm', (-2.2, -2.8, -.4), (0, -.1, .4), 26, .8, (1, .72, .5))
    def f(t):
        rs = random.Random(int(t * 24)); g.location.y = -5.5 * (1 - min(1, max(0, (t - t0) / (HIT - t0)))) ** 1.5; on = 0 if t > DEAD else 1 if t < 6.95 else rs.choice((0, 0, 1)); co = ss(t, 5.9, 6.4) * (1 - ss(t, 7.36, 7.52)); peek = ss(t, 7.36, 7.52)
        m.pose(t if t < DEAD else t, at=(0, .10 + .10 * co, .46 + .012 * math.sin(t * 13)), rot=(-24 + 12 * co, 7 * math.sin(t * 9), 6), fly=1, full=1, glow=2.0, head=(keys(t, (7.38, 0), (7.52, -16)), -8 + 26 * co, 8 * (1 - peek)), prob=2 + 26 * co, ant=((40 - 22 * co, 40 - 26 * co), (40 - 22 * co, 40 - 26 * co)), feet={'fR': m.root.matrix_world @ V((-.075, -.36, .02)), 'fL': m.root.matrix_world @ V((.075, -.37, -.03))} if co > .5 else {}); bpy.context.view_layer.update()
        bl.data.energy = on * (60 + 160 * rs.random() * ss(t, 5.6, 6.6)); y = Y + g.location.y; wl.data.energy = 26 + 60 * (1 - on)
        for i, o in enumerate(ar):
            h = not on or rs.random() < .3 or i > 3 + 5 * ss(t, 5.8, 6.5); o.hide_render = o.hide_viewport = h
            if h: continue
            a = V((rs.choice((-1.71, -.84, .03, .90)), y, .45 + rs.gauss(0, 1.0))); b = V((a.x + .87 * rs.choice((-1, 1)), y, a.z + rs.gauss(0, .5))) if i > 2 or t < 6.4 else V((rs.gauss(0, .1), -.45, .30 + rs.gauss(0, .1))); n = 14; P = np.array([a.lerp(b, q / (n - 1)) + (V((rs.gauss(0, .04), rs.gauss(0, .04), rs.gauss(0, .04))) if 0 < q < n - 1 else V()) for q in range(n)]); A_, F_, _, _ = mq._tube(P, np.full(n, .007 + .007 * rs.random()), 6); nm = bpy.data.meshes.new('arc'); nm.from_pydata([tuple(p) for p in A_], [], [tuple(int(j) for j in q) for q in F_]); nm.materials.append(am); old = o.data; o.data = nm; bpy.data.meshes.remove(old)
    every(f); camw(t0, (-3.6, -2.5, .80), (.02, -.80, .30), 3.2, fstop=.55, focus=3.9); camw(6.5, (-2.9, -2.7, .66), (.02, -.30, .36), 1.75, fstop=.55, focus=3.7); camw(t1 - DT, (-2.5, -2.7, .56), (.02, -.22, .40), 1.35, fstop=.55, focus=3.5)

# 4 · nobody in this house ever charges it: she sits on the rim, he clicks
CLICKS = (8.30, 8.72, 9.05, 9.95, 10.2)
@shot('s04', 7.62, 10.90)
def s04(t0, t1):
    bedroom.room(wall=(.16, .25, .27), floor=(.24, .28, .28)); core.expo(0, .35); sky((.20, .30, .36), .5); L('key', (.9, -1.0, 2.0), (0, .0, 1.4), 15, .5, (1, .86, .68)); L('rim', (-1.0, 1.4, 2.1), (0, .2, 1.4), 75, .6, (.55, .80, 1)); L('rim2', (1.1, 1.3, 1.9), (0, .2, 1.4), 30, .5, (.55, .80, 1)); k = person('rk', TEEN, 1.66, (.24, .30, .38)); R = ghar.racket(); R.root.rotation_mode = 'QUATERNION'; m = mq.Mosquito(scales=.8)
    def f(t):
        c = beat(t, CLICKS, .16); k.at((0, .28, 0), 0); k.begin(); k.hips((0, .28, .92)); k.turn('Neck', (1, 0, 0), .10 + .05 * c); k.turn('Neck', (0, 1, 0), keys(t, (8.9, 0), (9.3, .20), (9.7, .20), (10.1, -.16))); sh = .006 * c; T_ = Matrix.Rotation(.07 + .02 * c, 3, 'Y'); k.arm('Right', V((-.14, -.06 - sh, .985 - sh)), V((-.8, .5, .6)), fingers=T_ @ V((.70, -.71, 0)), palm=T_ @ V((.71, .70, 0)), curl=(1.25, 1.3, 1.32, 1.35), thumb=.55 + .25 * c); k.arm('Left', (.26, .24, .86), (.6, .8, 1.1), (0, -.2, -1), (-1, 0, 0), curl=.3); k.apply()
        R.hold(k); R.led.default_value = 3.5 * beat(t, CLICKS[:3], .10); R.arc(t, 0); bpy.context.view_layer.update(); M = R.root.matrix_world; a = math.radians(97); p = M @ V((.098 * math.cos(a), 0, .43 + .125 * math.sin(a) + .0092)); n = (M.to_3x3() @ V((math.cos(a) * .6, 0, math.sin(a)))).normalized()
        m.pose(t, matrix=mq.Mosquito.on(p, n, (-.45, -1, 0), lift=mq.STAND * .088), k=.088, full=1, glow=2.0, rub=ss(t, 8.2, 8.5) * (1 - ss(t, 10.2, 10.4)), head=keys(t, (8.0, (0, 20, 0)), (8.3, (-8, 26, 10)), (9.2, (-8, 26, 10)), (9.5, (14, 8, -12)), (10.6, (14, 8, -14))), prob=16)
    every(f); camw(t0, (.10, -.98, 1.50), (.0, -.05, 1.46), .42, fstop=6, focus=.92); camw(t1 - DT, (.08, -.84, 1.55), (.0, -.05, 1.475), .32, fstop=6, focus=.79)


# ================================================================== 5 · the whole family lives here
FLASH = 14.25
@shot('s05', 10.90, 15.00)
def s05(t0, t1):
    core.expo(0, .2); sky((.10, .19, .21), .9); wm = mats.pbr_mat('wl', 'PaintedPlaster017', .055, (.42, .56, .54), 1.1, .8); box('ground', (0, 10, -.5), (90, 60, 1), wm, 'wall', part=False); m = mq.Mosquito(); rs = random.Random(8); kin = []
    L('key', (-6, -9, 8), (0, 2, 1.4), 4200, 3., (1, .86, .66)); L('rim', (7, 13, 9), (0, 3, 2.5), 3800, 3., COOL); L('fr', (3, -9, 3), (0, 2, 1.6), 1100, 3., (.70, .88, 1)); L('near', (-2, -3.4, 1.6), (0, -.2, .3), 60, 1., GOLD); bokeh([(-9, 34, 9, 1.6, (1, .62, .25), 3), (6, 38, 13, 2.0, (.3, .6, 1), 2.4), (14, 36, 6, 1.4, (1, .55, .2), 2.4)])
    ROW = ((.95, .0, 4, 3.5, .60), (2.2, .75, 4, 3.3, .95), (3.4, 1.65, 4, 3.6, 1.05), (4.6, 2.65, 3, 2.8, 1.25)); st = mats.principled('step', (.30, .20, .13), .7); [box('step%d' % i, (0, y + 2.0, z - 1.5), (5.6, 5.2, 3.0), st, 'wall', bevel=.04, part=False) for i, (y, z, *_) in enumerate(ROW) if z]; pos = [(x, y, z, k) for y, z, n, w, k0 in ROW for i in range(n) for x, k in [((i / (n - 1) - .5) * w + rs.uniform(-.10, .10), k0 * rs.uniform(.88, 1.08))]]
    for i, (h, an) in enumerate((((0, 6, 0), ((26, 34), (26, 34))), ((14, 0, 10), ((14, 26), (34, 40))), ((-12, 8, -9), ((34, 40), (18, 24))))): m.pose(i * 1.3, full=1, glow=1.4, head=h, prob=18, ant=an, at=(0, 0, 0)); kin += [(m.copy(Matrix()), *q) for q in pos[i::3]]
    ph = [rs.uniform(0, 6) for _ in kin]
    def f(t):
        for (e, x, y, z, k), a in zip(kin, ph): hop = max(0, math.sin(t * 3.1 + a)) ** 8 * .05; e.matrix_world = Matrix.Translation((x, y, z + mq.STAND * k + hop)) @ Matrix.Rotation(-x * .06 + .10 * round(math.sin(t * 1.9 + a) * 1.4), 4, 'Z') @ Matrix.Rotation(.05 * math.sin(t * 2.3 + a), 4, 'Y') @ Matrix.Scale(k, 4)
        m.pose(t, full=1, glow=1.8, head=keys(t, (11.0, (0, 8, 0)), (11.5, (-16, 4, 12)), (12.3, (-16, 4, 12)), (12.6, (30, -4, -8)), (13.3, (30, -4, -8)), (13.7, (0, -2, 8))), prob=18, ant=((26, 34), (26, 34)), rub=ss(t, 11.2, 11.5) * (1 - ss(t, 12.3, 12.5)))
    every(f); camw(t0, (-.7, -2.6, .50), (0, -.12, .30), 1.15, fstop=.6); camw(12.35, (-.6, -2.6, .50), (0, -.12, .30), 1.05, fstop=.6, focus=2.55); camw(13.55, (-.3, -10.5, 2.5), (0, 2.6, 1.05), 4.5, fstop=.9, focus=12.6); camw(t1 - DT, (-.2, -10.2, 2.5), (0, 2.6, 1.10), 4.2, fstop=.9, focus=12.3)


# ================================================================== 6 · the taste she remembers
@shot('s06', 15.00, 18.35)
def s06(t0, t1):
    core.expo(0, .2); sky((.012, .030, .050), .9); table(); m = mq.Mosquito(); bokeh([(16, -7, 2.8, .5, (1, .45, .13), 6), (19, 3, 5.2, .6, (1, .45, .13), 5), (17, -2, 7.4, .4, (.25, .55, 1), 3)]); L('key', (-3.0, -2.6, 2.2), (0, -.4, .3), 110, 1.0, GOLD); L('rim', (2.4, 1.2, 1.6), (0, -.5, .25), 260, .9, COOL)
    bm = mats.principled('drop', (.40, .004, .008), .06, coat=1.); b = bm.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (.8, .004, .01, 1); b.inputs['Emission Strength'].default_value = .5; P, F, _ = mq._ell((0, 0, 0), (.036, .036, .043), 40, 28, lambda P: P * (1 - .28 * np.clip(P[:, 2:] / .04, 0, 1))); d = mq._mesh('drop', P, F, bm, 'drop')
    def f(t):
        sh = ss(t, 16.30, 16.42) * (1 - ss(t, 17.0, 17.3)); w = math.sin(t * 58) * sh
        m.pose(t, full=1, glow=1.5 + sh, head=(7 * w, keys(t, (15, 4), (15.9, 8), (16.3, 4), (16.45, -14), (17.2, -6), (17.6, 6)), 10 * math.sin(t * 43) * sh + keys(t, (17.2, 0), (17.6, 14))), prob=keys(t, (15, 13), (16.3, 11), (16.45, 26), (17.5, 14)), ant=((26 + 16 * sh, 30 + 20 * sh), (26 + 16 * sh, 30 + 20 * sh)), buzz=sh); bpy.context.view_layer.update(); w_ = m.prob.matrix_world @ V((0, -m.PL, 0)); g = 1 - ss(t, 15.95, 16.3); s_ = .7 + .3 * ss(t, 15.0, 15.6); d.location = w_ + V((0, 0, -.030 * s_)); d.scale = (s_ * g + .001, s_ * g + .001, (s_ + .06 * math.sin(t * 11)) * g + .001)
    every(f); camw(t0, (-1.8, -2.0, .34), (0, -.72, .19), .62, fstop=.36); camw(16.25, (-1.8, -1.95, .38), (0, -.60, .22), .66); camw(16.5, (-1.35, -1.95, .42), (0, -.40, .27), .80); camw(t1 - DT, (-1.25, -1.95, .44), (0, -.36, .27), .72)

# 7 · a napkin
@shot('s07', 18.35, 20.75)
def s07(t0, t1):
    m = kh.edge(); m.bib()
    def f(t): m.pose(t, full=1, glow=1.7, rub=ss(t, 18.9, 19.15) * (1 - ss(t, 20.25, 20.4)), head=keys(t, (18.5, (0, 22, 0)), (18.9, (0, 0, 0)), (19.2, (-12, 0, 12)), (20.1, (-12, 2, 12)), (20.4, (6, -6, -8))), prob=keys(t, (18.9, 26), (20.2, 24), (20.45, 4)), ant=((26, 34), (26, 34)))
    every(f); camw(t0, (-.9, -2.9, .10), (.0, -.14, .06), 1.02, fstop=.55); camw(t1 - DT, (-.55, -2.4, .22), (.0, -.18, .17), .86, fstop=.55)


# ================================================================== 8-12 · five suspects
def suspect(n, t0, t1, at, w0=.50, w1=.39, side=.22, face=(-.4, -1, .1)):
    """One of them alone under the lamp; she drops onto the face."""
    U = kh.lineup(who=(n,), lit={n: 1.}, ev=.25); x0 = kh.SPOT[n]; h = kh.SUSPECTS[n][1]; hp = U.p[n].pos('Head'); p, no = surf(x0 + at[0], hp.z + at[1]); no = V(no).lerp(V((0, -1, .15)), .3).normalized(); m = mq.Mosquito(scales=.6); m.bib(); kk = .072; T = mix(t0, t1, .52); L('mr', (x0 + .5, -.7, h + .2), p, 1.2, .2, COOL)
    M1 = mq.Mosquito.on(p, no, face, lift=mq.STAND * kk * .9); a1 = M1.translation; q1 = M1.to_quaternion(); q0 = Matrix.Rotation(150 * D2R, 4, 'Z').to_quaternion()
    def f(t): U.pose(t); q = ss(t, t0 - .25, T); fl = 1 - ss(t, T - .10, T + .02); a = a1 + V((.30 * (1 - q), -.34 * (1 - q) ** 1.2, .26 * (1 - q) ** 1.4 + .01 * math.sin(t * 14) * fl)); m.pose(t, matrix=Matrix.Translation(a) @ q0.slerp(q1, q).to_matrix().to_4x4(), k=kk, fly=fl, full=1, glow=2.6, bite=ss(t, T + .12, T + .30), prob=12)
    every(f); c = V((x0, 0, hp.z + .02)); move(t0, t1, c + V((side, -1.45, .02)), c + V((.0, 0, -.035)), w0, c + V((side * .7, -1.25, .0)), c + V((.0, -.02, .0)), w1, 6)
@shot('a1', 20.75, 21.80)
def a1(t0, t1): suspect('beta', t0, t1, (-.03, .115))
@shot('a2', 23.05, 24.00)
def a2(t0, t1): suspect('pota', t0, t1, (.026, .035), side=-.22)
@shot('a3', 26.30, 27.32)
def a3(t0, t1): suspect('bua', t0, t1, (-.026, .012))
@shot('a4', 29.85, 30.66)
def a4(t0, t1): suspect('bahu', t0, t1, (.0, .055), side=-.22)

# what she tastes: needle out, and it goes to her head
HIC = (22.52, 22.84)
@shot('b1', 21.80, 23.05)
def b1(t0, t1):
    S, m = kh.skin_set((.40, .185, .095), 80, key=(1, .66, .34)); m.bib(); z0 = S.z(0, 0) + mq.STAND + .02
    def f(t):
        h = beat(t, HIC, .16); d = ss(t, 21.95, 22.35); S.bite(0, -.75, 1) if t < t0 + .05 else None; m.drink(WHISKY, ss(t, 21.6, 22.1)); m.pose(t, at=(.05 * math.sin(t * 3.4) * d, 0, z0 + .09 * h), rot=(-5 * d, 13 * math.sin(t * 4.2) * d, 7 * math.sin(t * 2.7) * d), full=1, glow=5 + 5 * h, bite=1 - ss(t, 21.75, 21.95), head=(18 * math.sin(t * 5.1) * d, 8 * d - 26 * h, 20 * math.sin(t * 3.9 + 1) * d), prob=18 + 10 * h, ant=((mix(26, 44, d), mix(28, -6, d)), (mix(26, 20, d), mix(28, 8, d))), feet=planted(S))
    every(f); move(t0, t1, (-2.3, -2.3, .75), (.0, -.02, .42), 1.50, (-1.9, -2.3, .72), (.0, -.06, .46), 1.22, .5)

def cube_cloud(n, seed, mat, g, size=.018, spread=.5, c=(0, -.7)):
    rs = random.Random(seed); return [box('gr%d' % i, (0, 0, 0), (size * rs.uniform(.7, 1.4),) * 3, mat, g, bevel=.002, part=False) for i in range(n)], [(c[0] + rs.gauss(0, spread), c[1] + rs.gauss(0, spread * .7), rs.uniform(0, 3), rs.uniform(0, 3)) for _ in range(n)]
@shot('b2', 24.00, 26.30)
def b2(t0, t1):
    S, m = kh.skin_set((.46, .225, .12), 26, vein=.45, seed=5, key=(1, .80, .60)); m.bib(); z0 = S.z(0, 0) + mq.STAND + .02; rs = random.Random(3); bm = mats.principled('bub', (.95, .80, .62), .08, coat=1.); bm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .72, .42, 1); bm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .8; q = mq._ell((0, 0, 0), (1, 1, 1), 14, 10); bu = [mq._mesh('b', q[0], q[1], bm, 'bub') for _ in range(64)]; bd = [(rs.uniform(.12, .92), rs.choice((-1, -1, -1, 1)), rs.random(), rs.uniform(.006, .015), rs.uniform(1.2, 2.6)) for _ in bu]
    def f(t):
        d = ss(t, 24.35, 24.7); r = random.Random(int(t * 11)); jy, jp, jr = [d * r.uniform(-1, 1) for _ in range(3)]; hop = d * .05 * abs(math.sin(t * 26)); m.drink(COLA, ss(t, 23.8, 24.4)); m.pose(t, at=(.012 * math.sin(t * 61) * d, 0, z0 + hop), rot=(3 * jp, 3 * jr, 7 * jy), full=1, glow=9, bite=1 - ss(t, 23.95, 24.15), head=(34 * jy, 14 * jp, 20 * jr), prob=16 + 8 * jp, rub=ss(t, 24.9, 25.0), ant=((26 + 18 * jy, 30 + 16 * jp), (26 - 18 * jy, 30 - 16 * jp)), buzz=d, feet=planted(S, 'fR', 'fL') if t > 24.9 else planted(S)); bpy.context.view_layer.update(); k = ss(t, 24.1, 24.8)
        for o, (u, sd, p0, r0, v) in zip(bu, bd): c = (p0 + t * v * .55) % 1.; o.location = m.belly_at(u, sd * mix(2.9, .9, c), 1., .004); s = r0 * k * min(1, c / .15) * min(1, (1 - c) / .12) * (.7 + .6 * c) + 1e-5; o.scale = (s,) * 3
    every(f); camw(t0, (-2.9, -1.5, .72), (.0, .08, .42), 1.55, fstop=.5); camw(24.9, (-2.8, -1.5, .70), (.0, .06, .42), 1.42); camw(t1 - DT, (-1.9, -2.4, .74), (.0, -.10, .42), 1.18)

@shot('b3', 27.32, 29.85)
def b3(t0, t1):
    S, m = kh.skin_set((.43, .205, .11), 14, vein=.35, seed=9, key=(1, .74, .62)); m.bib(); z0 = S.z(0, 0) + mq.STAND + .02; sm = mats.principled('sug', (.95, .93, .95), .12, coat=1.); b = sm.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .94, .97, 1); b.inputs['Emission Strength'].default_value = .55; G, gp = cube_cloud(150, 4, sm, 'sug', .026, .75); st = mats.principled('syr', (.80, .20, .26), .06, coat=1.); st.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .6; th = [None]; base = [None]
    for o, (x, y, a, c) in zip(G, gp): o.location = (x, y, S.z(x, y) + .010); o.rotation_euler = (a, c, a)
    def f(t):
        d = ss(t, 27.6, 28.1); sw = ss(t, 28.75, 29.25); m.drink(SUGAR, ss(t, 27.1, 27.7)); m.pose(t, at=(0, 0, z0), rot=(-7 * d - 9 * sw, 8 * math.sin(t * 2.6) * d * (1 - sw) - 10 * sw, 0), full=1, glow=4.5 + 1.6 * math.sin(t * 7), bite=1 - ss(t, 27.30, 27.6), head=(mix(10 * math.sin(t * 2.6) * d, 22, sw), -16 * d - 8 * sw, mix(12 * math.sin(t * 2.6 + .6) * d, -26, sw)), prob=8 + 10 * sw, ant=((30, 30 - 8 * sw), (30, 34)), feet={**planted(S, 'fL'), **({'fL': m.head.matrix_world @ V((.075, -.075, .085))} if sw > .15 else planted(S, 'fR', 'mR', 'mL'))}); bpy.context.view_layer.update(); tip = m.prob.matrix_world @ V((0, -m.PL * 1.0, 0))
        if base[0] is None: base[0] = V((tip.x, tip.y, S.z(tip.x, tip.y)))
        k = ss(t, 27.35, 28.45); w = .013 * (1 - k) + .0035; on = t < 28.5; n = 16; P = np.array([base[0].lerp(tip, q / (n - 1)) + V((0, 0, -.05 * k * math.sin(math.pi * q / (n - 1)))) for q in range(n)]); rr = np.array([w * (1 + 1.6 * abs(2 * q / (n - 1) - 1) ** 3) for q in range(n)]) * (1 if on else .02); A_, F_, _, _ = mq._tube(P, rr, 10)
        if th[0] is None: th[0] = mq._mesh('syr', A_, F_, st, 'syr')
        else: th[0].data.vertices.foreach_set('co', A_.astype(np.float32).ravel()); th[0].data.update()
    every(f); camw(t0, (-2.1, -2.7, .60), (.0, -.42, .30), 1.25, fstop=.5); camw(28.6, (-1.7, -2.7, .72), (.0, -.26, .42), 1.16); camw(t1 - DT, (-1.3, -2.8, .80), (.03, -.16, .46), 1.16)

@shot('b4', 30.66, 31.80)
def b4(t0, t1):
    S, m = kh.skin_set((.48, .24, .135), 12, vein=.35, seed=12, key=(1, .80, .62)); m.bib(); z0 = S.z(0, 0) + mq.STAND + .02; al = L('alarm', (-1.8, -3.4, 1.4), (0, -.2, .5), 0, .6, (1, .10, .05))
    def f(t): d = ss(t, 30.72, 30.80); j = math.sin(t * 64) * d * math.exp(-(t - 30.75) * 2.0); al.data.energy = 230 * d * (.65 + .35 * math.sin(t * 24)); m.drink(BITTER, d); m.pose(t, at=(0, 0, z0 + .07 * d), rot=(-9 * d, 1.2 * j, 0), full=1, glow=1.8 + 2.2 * d, bite=1 - d, head=(3 * j, -10 * d, 4 * j), prob=6, ant=((mix(24, 10, d), mix(26, 66, d)), (mix(24, 10, d), mix(26, 66, d))), feet=planted(S), breathe=1 - d)
    every(f); camw(t0, (-.9, -2.9, .74), (.0, -.15, .46), 1.35, fstop=.5); camw(30.84, (-.42, -1.95, .62), (.0, -.27, .53), .60, fstop=.5); camw(t1 - DT, (-.36, -1.85, .61), (.0, -.28, .53), .50, fstop=.5)

WAKE = 33.92
@shot('b5', 31.80, 34.12)
def b5(t0, t1):
    S, m = kh.skin_set((.48, .24, .135), 12, vein=.35, seed=12, key=(1, .74, .50)); m.bib(); z0 = S.z(0, 0) + mq.STAND + .02
    def f(t): w = ss(t, WAKE, WAKE + .06); d = keys(t, (32.0, 0.), (32.75, .45), (32.95, .30), (33.55, 1.), (WAKE - .02, 1.)) * (1 - w); m.drink(SLEEP, 1); m.pose(t, at=(0, 0, z0 + .07 * w), rot=(9 * d, -9 * d, 0), full=1, glow=5 + 2 * math.sin(t * 2.4), crouch=.115 * d, head=(-6 * d, 34 * d - 12 * w, -22 * d), prob=18 + 14 * d, ant=((mix(26, 34, d), mix(30, -34, d) + 24 * w), (mix(26, 40, d), mix(30, -26, d) + 24 * w)), feet=planted(S), breathe=1 + 1.5 * d)
    every(f); move(t0, t1, (-1.75, -2.7, .72), (.0, -.10, .42), 1.32, (-1.5, -2.6, .60), (.0, -.14, .36), 1.08, .5)


# ================================================================== 13 · one left. It must be him
@shot('c1', 34.12, 36.92)
def c1(t0, t1):
    U = kh.lineup(lit=dict(chhota=1.), ev=.2); m = mq.Mosquito(scales=.6); m.bib(); kk = .052; hp = U.p['chhota'].pos('Head'); L('mr', (.4, -1.0, hp.z + .2), (0, -.2, hp.z), 1.4, .2, COOL)
    def f(t): U.pose(t); q = ss(t, 34.2, 36.9); m.pose(t, at=(mix(.30, .030, q) + .008 * math.sin(t * 5), mix(-1.0, -.24, q), hp.z + mix(.25, .06, q) + .008 * math.sin(t * 9)), rot=(-10, 8 * math.sin(t * 4), mix(200, 180, q)), fly=1, full=1, glow=2.6 + beat(t, (34.8, 35.9, 36.45), .4), k=kk, prob=10)
    every(f); camw(t0, (0, -3.55, 1.40), (0, 0, 1.25), 2.35, fstop=5.6); camw(35.1, (0, -3.2, 1.42), (0, 0, 1.30), 1.95, fstop=5.6); camw(t1 - DT, (.05, -1.15, hp.z + .04), (0, -.05, hp.z + .015), .36, fstop=5.6)

@shot('c2', 36.92, 38.86)
def c2(t0, t1):
    S, m = kh.skin_set((.38, .172, .088), 0, vein=1., seed=3, key=(1, .62, .36)); m.bib(); z0 = S.z(0, 0) + mq.STAND + .02; last = [None]; rl = L('red', (-2.5, -1.2, 1.2), (0, 0, .3), 0, .8, (1, .08, .04))
    def f(t):
        b = ss(t, 37.05, 37.75); m.drink(CHAI, ss(t, 38.3, 38.9)); rl.data.energy = 60 * ss(t, 37.2, 38.6); m.pose(t, at=(0, 0, z0), rot=(9 * b, 0, 0), bite=b, crouch=.055 * b, full=1, glow=1.6 + 1.2 * beat(t, (37.1, 37.7, 38.2, 38.62), .3), head=(0, 10 + 8 * b, 0), prob=10, ant=((22, 26), (22, 26))); k = round(b, 2)
        if k != last[0]: last[0] = k; w = m.prob.matrix_world @ V((0, -m.PL * .93, 0)); S.bite(w.x, w.y, k)
    every(f); move(t0, t1, (-2.9, -2.1, .55), (0, -.28, .34), 1.25, (-1.9, -1.9, .30), (0, -.46, .16), .52, .4)

@shot('c3', 38.86, 41.50)
def c3(t0, t1):
    S, m = kh.skin_set((.38, .172, .088), 22, vein=1., seed=14, key=(1, .74, .48)); m.bib(); z0 = S.z(0, 0) + mq.STAND + .02; st = ghar.Plume(kh.cam.obj, n=16, col=(.90, .92, 1.), strength=.55, g='steam')
    def f(t):
        u = ss(t, 38.80, 39.0); m.drink(CHAI, 1); m.pose(t, at=(0, 0, z0), rot=(-3 * u, 0, 0), full=1, glow=5, head=(keys(t, (39.45, 0), (39.65, -24), (40.1, -24), (40.3, -8)), keys(t, (38.86, 18), (39.05, 2), (40.3, 2), (40.75, 14)), keys(t, (40.2, 0), (40.45, 9))), prob=keys(t, (38.86, 20), (39.1, 8)), ant=((26, keys(t, (40.2, 32), (40.8, 6))), (26, keys(t, (40.2, 32), (40.8, 6)))), feet=planted(S), breathe=.4); bpy.context.view_layer.update()
        st.puff(t, m.prob.matrix_world @ V((0, -m.PL, .01)), (0, -.1, 1), (38.0, 38.9, 39.8, 40.7), L=.42, r0=.03, r1=.17, up=.10, life=1.9, a=.50, blow=.9, wob=.035)
    every(f); camw(t0, (-1.0, -3.0, .72), (.0, -.28, .46), 1.20, fstop=.5); camw(t1 - DT, (-.85, -2.8, .70), (.0, -.30, .47), 1.04, fstop=.5)

# 14 · all five innocent: the last lamp goes out
OFF = 42.35
@shot('d1', 41.50, 43.00)
def d1(t0, t1):
    U = kh.lineup(lit=dict(chhota=1.), ev=.25); m = mq.Mosquito(scales=.8); m.bib(); L('mr', (.5, -2.3, 1.7), (0, -2.75, 1.10), 5, .3, COOL); mk = L('mk', (-.5, -3.3, 1.75), (0, -2.75, 1.10), 1.3, .25, GOLD)
    def f(t): U.pose(t); k = 1 if t < OFF else (.35 if .08 < t - OFF < .14 else 0); U.lamp('chhota', k); mk.data.energy = .3 + 1.0 * k; m.pose(t, at=(-.02 + .008 * math.sin(t * 5), -2.75, 1.0 + .006 * math.sin(t * 8)), rot=(-14, 7 * math.sin(t * 4), 176 + 6 * math.sin(t * 2)), fly=1, full=1, glow=2.8, k=.175, head=(keys(t, (41.8, -14), (42.2, 14)), 0, 0), prob=14)
    every(f); move(t0, t1, (0, -3.50, 1.12), (0, 0, 1.06), 2.16, (0, -3.60, 1.12), (0, 0, 1.04), 2.32, 11, focus=1.9)

# 15 · whose hand was it? Part 1's own plates, slowed to a halt on the ring (tools/khoon2_flash.sh)


# ================================================================== 16 · how a mosquito finds you in the dark
@shot('e1', 45.36, 47.30)
def e1(t0, t1):
    core.expo(0, .2); sky((.010, .028, .070), .8); k = person('br', MAN, 1.70, (.27, .30, .29), face=False); stand = kh.stand; L('rim', (1.4, 1.3, 2.3), (0, 0, 1.55), 60, .7, (.20, .50, 1)); L('rim2', (-1.2, 1.0, 1.8), (0, 0, 1.5), 22, .6, (.20, .45, 1)); m = mq.Mosquito(scales=.7); pl = ghar.Plume(kh.cam.obj, n=30, strength=2.4); wl = core.point_light('warm', (0, -.25, 1.5), 0, (1, .40, .12), .06, 'plume'); stand(k, 0, 0, 1.70); hp = k.pos('Head'); bpy.context.view_layer.update(); mo, _ = surf(0, hp.z - .005); B = (45.62, 46.85)
    def f(t):
        stand(k, 0, 0, 1.70, .02 - .05 * ss(t, 45.3, 45.6) + .09 * ss(t, 45.6, 46.2)); pl.puff(t, mo + V((0, -.012, 0)), (0, -1, .05), B, L=.34, r0=.014, r1=.085, up=.06, life=1.6, a=.42, blow=.55, wob=.030); wl.location = mo + V((0, -.16, 0)); wl.data.energy = 2.6 * max(ss(t, b, b + .3) * (1 - ss(t, b + .7, b + 1.6)) for b in B); q = ss(t, 45.9, 47.2)
        m.pose(t, at=mo + V((mix(-.17, -.085, q), mix(-.50, -.34, q), mix(-.02, -.045, q) + .008 * math.sin(t * 9))), rot=(-8, 7 * math.sin(t * 5), mix(215, 196, q)), fly=1, full=1, glow=2.6, k=.072, prob=10, ant=((30, 34), (30, 34)))
    every(f); c = mo + V((-.02, -.10, .035)); move(t0, t1, c + V((-.42, -1.15, .0)), c, .50, c + V((-.30, -1.05, -.02)), c + V((0, -.02, -.01)), .42, 6)

@shot('e2', 47.30, 50.50)
def e2(t0, t1):
    core.expo(0, .2); sky((.010, .028, .070), .8); m = mq.Mosquito(); bokeh([(-7, 22, 6, 1.1, (.20, .42, 1), 1.6), (8, 26, 9, 1.2, (.2, .4, 1), 1.4)]); L('rim', (2.4, 2.4, 1.8), (0, .1, .3), 300, 1.1, (.22, .50, 1)); L('rim2', (-2.6, 1.4, 1.6), (0, -.1, .3), 120, .9, (.25, .55, 1)); w = L('warm', (-.6, -2.4, .5), (0, -.3, .3), 0, .6, (1, .42, .12)); pl = ghar.Plume(kh.cam.obj, n=26, strength=1.6, g='pl'); B = (47.2, 48.8, 49.9)
    def f(t):
        k = max(ss(t, b + .1, b + .6) * (1 - ss(t, b + .8, b + 1.6)) for b in B); w.data.energy = 8 + 110 * k; pl.puff(t, (2.3, 1.6, .10), (-1, -.05, .12), B, L=3.4, r0=.14, r1=.62, up=.12, life=2.3, a=.50, blow=.9, wob=.20)
        m.pose(t, full=1, glow=1.6 + k, head=keys(t, (47.6, (0, 0, 0)), (48.0, (26, -4, 8)), (48.7, (26, -4, 8)), (49.2, (0, -8, 0)), (49.9, (0, 4, 0))), prob=18, ant=((26 + 9 * k, 36 + 18 * k), (26 + 9 * k, 36 + 18 * k)), rot=(-4, 0, 0), at=(0, 0, mq.STAND + .02))
    every(f); move(t0, t1, (-.9, -2.7, .46), (.0, -.14, .34), 1.18, (-.5, -2.2, .42), (.0, -.24, .33), .74, .5)


# ================================================================== 17 · one, two, three, four, five
COUNT = (50.667, 51.334, 52.187, 53.112, 53.741); SIX = 55.40; ORDER = (0, 1, 4, 2, 3)      # clockwise round the body, from the left at the head
def mouth_of_body(): return V((0, -.86 + 1.72 * .925, .33))
@shot('g1', 50.50, 57.10)
def g1(t0, t1):
    kh.day(ev=.2, dark=True); M_ = [Mourner(i) for i in range(5)]; ghar.strip((.30, 1.13, .030), .5); pl = [ghar.Plume(kh.cam.obj, n=18, strength=2.6, g='p%d' % i, seed=i + 2) for i in range(6)]; gl = [core.point_light('g%d' % i, (0, 0, 1), 0, (1, .42, .12), .06, 'plume') for i in range(6)]; L('edge', (-1.5, 1.8, 2.4), (0, 0, .3), 26, 1.2, (.25, .50, 1)); L('white', (.4, .2, 2.6), (0, .2, .2), 7, .8, (.60, .78, 1))
    def f(t):
        for x in M_: x.pose(t, 0, bow=.30)
        for n, i in enumerate(ORDER):
            x = M_[i]; y = x.yaw * D2R; fo = V((math.sin(y), -math.cos(y), 0)); hp = x.p.pos('Head') + fo * .125 + V((0, 0, .0)); B = [COUNT[n] - .05 + j * 2.35 for j in range(3)]; pl[n].puff(t, hp, fo * .8 + V((0, 0, .5)), B, L=.30, r0=.020, r1=.135, up=.10, life=1.9, a=.80, blow=.5, wob=.03); gl[n].location = hp + fo * .10 + V((0, 0, .10)); gl[n].data.energy = 2.4 * max(ss(t, b, b + .25) * (1 - ss(t, b + .7, b + 1.7)) for b in B)
        o = mouth_of_body(); B = (SIX, SIX + 1.75); pl[5].puff(t, o, (0, -.05, 1), B, L=.42, r0=.022, r1=.15, up=.10, life=2.0, a=.95, blow=.6, wob=.03); gl[5].location = o + V((0, 0, .12)); gl[5].data.energy = 3.4 * max(ss(t, b, b + .3) * (1 - ss(t, b + .8, b + 1.8)) for b in B)
    every(f); camw(t0, (.10, -.75, 2.86), (.0, -.22, .3), 2.30, fstop=8); camw(54.6, (.05, -.55, 2.72), (.0, -.16, .3), 2.08, fstop=8); camw(55.4, (.05, -.52, 2.70), (.0, -.14, .3), 2.05, fstop=8); camw(t1 - DT, (.02, .05, 2.05), (.0, .38, .3), 1.18, fstop=8)


# 18 · the sheet over his mouth
@shot('h1', 57.10, 63.00)
def h1(t0, t1):
    bedroom.room(wall=(.10, .18, .22), floor=(.10, .14, .16), W=4.8, D=7.0); core.expo(0, -.05); sky((.016, .040, .075), .5); b = person('body', MAN, 1.72, KURTA, (.60, .50, .43), age=0., face=True); b.lie((0, -.86, .125), 0); b.begin(); b.apply(); bpy.context.view_layer.update(); E_ = [b.mesh['Avatar%sEyeball' % s] for s in ('Left', 'Right')]; ey = sum((sum((o.matrix_world @ v.co for v in o.data.vertices), V()) / len(o.data.vertices) for o in E_), V()) / 2; mx, my = ey.x, ey.y - .064
    fl = box('slab', (0, 0, .02), (3, 3, .01), None, 'slab', part=False); ve = ghar.Veil([fl] + b.objs(), ghar.cloth('kafan', weave=0.), (-.30, .30, ey.y - .42, ey.y + .30), (mx, my), it=14, folds=.0040, gape=.0060, soft=my - .045); [setattr(o, 'hide_render', True) for o in b.objs() + [fl]]; [setattr(o, 'hide_viewport', True) for o in b.objs() + [fl]]
    ghar.genda([(x, y, ve.top(x, y) + .011) for x, y in [(.200 * math.cos(a), my + .040 + .185 * math.sin(a)) for a in np.linspace(math.pi * 1.04, 1.96 * math.pi, 16)]]); ghar.strip((.36, my + .10, .030), .9); lt, _ = ghar.candle((-.36, my + .22, .02), g='dl', energy=1.3); m = mq.Mosquito(scales=.8); m.bib(); kk = .034; mp = (mx + .046, my + .004)
    L('rake', (.60, my + .10, ve.top(mx, my) + .11), (mx, my, ve.top(mx, my) - .02), 4.2, .06, (.62, .80, 1)); L('back', (-.55, my + .30, ve.top(mx, my) + .10), (mx, my, ve.top(mx, my) - .02), 2.0, .10, WARM); L('fill', (0, my - .9, .9), (mx, my, .3), .8, .6, COOL); zc = ve.top(mx, my)
    def br(t): return keys(t, (57.35, 0.), (58.15, 1.), (58.45, 1.), (59.35, -1.), (59.8, 0.), (60.55, 1.), (60.85, 1.), (61.75, -1.), (62.2, 0.), (62.95, 1.))
    def f(t):
        k = br(t); ve.breathe(k); z = ve.z(*mp); e = .012; n = V((-(ve.z(mp[0] + e, mp[1]) - ve.z(mp[0] - e, mp[1])) / (2 * e), -(ve.z(mp[0], mp[1] + e) - ve.z(mp[0], mp[1] - e)) / (2 * e), 1)).normalized().lerp(V((0, 0, 1)), .5); st = ss(t, 58.1, 58.35)
        m.pose(t, matrix=mq.Mosquito.on((mp[0], mp[1], z), n, (-1, .62, 0), lift=mq.STAND * kk), k=kk, full=1, glow=5.5, head=(keys(t, (57.3, 24), (57.9, 24), (58.15, 0)), keys(t, (57.9, 0), (58.2, 12)), 0), prob=16, ant=((26, 30 + 26 * st), (26, 30 + 26 * st)), breathe=1 - st)
    every(f); camw(t0, (mx + .05, my - .14, zc + .66), (mx + .004, my + .026, zc - .01), .285, fstop=8); camw(t1 - DT, (mx + .05, my - .17, zc + .52), (mx + .008, my + .004, zc), .185, fstop=8)


# ================================================================== the runner
name = A.get('shot')
if not name: T_ = float(A.get('stills', '0').split(',')[0]); name = next(k for k, (a, b, f) in SHOTS.items() if a - 1e-6 <= T_ < b)
t0_, t1_, fn = SHOTS[name]; S_ = core.setup(END, spp=int(A.get('spp', 20))); toy.sc = S_; kh.cam = cam = core.Cam(lens=50, fstop=.4); cam.data.clip_start = .004; wide = name in ('s01', 's02', 'd1'); S_.eevee.shadow_pool_size = '1024' if wide else '512'; S_.eevee.shadow_resolution_scale = .7 if wide else 1.   # the line-up overflowed 512 MB: shadows blinked
S_.world = bpy.data.worlds.new('w'); S_.world.use_nodes = True
for k_, v_ in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6)): setattr(S_.eevee, k_, v_)
_t = time.time(); fn(t0_, t1_); kh.slim(1024 if name in ('s01', 's02', 'c1', 'd1', 'g1') else 2048); print('BUILT %s %.1fs' % (name, time.time() - _t), flush=True)
if 'mid' in A: A['stills'] = ','.join('%.2f' % (t0_ + (t1_ - t0_ - DT) * float(q)) for q in A['mid'].split('/'))
if 'render' in A: A['frames'] = '%.4f:%.4f' % (t0_, t1_ - DT)
if name in ('s01', 's02', 's04', 'a1', 'a2', 'a3', 'a4', 'c1', 'd1', 'e1', 'g1'): people.bake_subsurf()
core.run('out/khoon2_plates', END, cam)
