# blender/sabhome.py: "Someone you love is wearing THIS mala?" (reel/sabarimala-home). Every shot is its own small scene, built only when it is asked for
# (tools/sabhome_render.sh). Times are reel seconds, from out/sabhome_bl/tl.json.
#   blender -b --factory-startup -P blender/sabhome.py -- --shot=s01 --mid=0/.5/.95 --pct=35 --out=out/sabhome_bl/s01
import os, sys, math, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from mathutils import Vector, Matrix
from rk import core, mats, people, macro as M, sabari as SB, street, lamps, mandir, ghar, bedroom
from rk.core import K, F, FPS, A, box, lathe, coll
V = Vector; D2R = math.pi / 180; TL = core.load_tl('out/sabhome_bl/tl.json'); SHOTS = {}; ss = SB.ss
def shot(name, a, b):
    def d(fn): SHOTS[name] = (a if isinstance(a, float) else TL[a], TL[b], fn); return fn
    return d
def _mix(a, b, u): return tuple(_mix(x, y, u) for x, y in zip(a, b)) if isinstance(a, (tuple, list)) else a + (b - a) * u
def kf(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t < b: return _mix(va, vb, ss((t - a) / max(1e-6, b - a)))
    return keys[-1][1]
frames = lambda fn: (people.on_frame(fn), fn(0.))
def move(t0, t1, a, b, **k): cam(t0, *a, **k); cam(t1 - 1 / FPS, *b, **k)
def follow(t0, t1, fn, step=.125):
    n = max(2, int((t1 - t0) / step)); [cam(t, **fn(t)) for t in [t0 + (t1 - 1 / FPS - t0) * i / n for i in range(n + 1)]]
def wife(name='amma'):
    """The woman of the house (the owner's GLB), her sari dyed a deep temple red."""
    p = people.Person(name, 'indian_woman_in_saree', 1.60, name); people.soften(p, sss=.05); ghar.skin_tone(p, (.86, .66, .54)); return p


# ---------------------------------------------------------------- 1 · someone you love, at the door
@shot('s01', 0., 'S1B')
def s01(t0, t1):
    core.expo(0, .30); SB.home(lane=False); M.world([(0, (.10, .12, .17)), (1, (.30, .36, .50))], .5); p = SB.Pilgrim('appa', smile=.75)
    M.area('key', (-1.35, -1.75, 2.15), (0, .1, 1.45), .9, 62, (1, .80, .58)); M.area('eye', (.55, -1.6, 1.5), (0, .1, 1.45), .7, 9, (1, .88, .74)); M.area('rim', (1.0, 1.1, 2.1), (0, .2, 1.5), .45, 46, (1, .62, .28)); core.point_light('in', (-.9, 3.4, 1.9), 95, (1, .58, .26), .25); core.point_light('in2', (1.3, 4.3, 1.1), 40, (1, .50, .20), .2)
    # the puja shelf on the far wall: two boards, brass lamps standing on them (out of focus, but standing on something)
    fm = mats.emit_mat('bk', (1, .55, .18), 20.); WS = mats.principled('shelfw', (.16, .055, .025), .5); BR = mats.principled('shelfb', (.80, .52, .18), .32, 1.)
    for z, w in ((1.62, .92), (1.90, .92)): core.box('shelf', (1.07, 4.94, z), (w, .34, .035), WS, 'home', part=False)
    for x in (.63, 1.51): core.box('shelfs', (x, 4.94, 1.76), (.035, .34, .60), WS, 'home', part=False)
    for z, xs in ((1.6375, (.80, .98, 1.16, 1.34)), (1.9175, (.89, 1.07, 1.25))):
        for x in xs: core.lathe('dl', [(0, 0), (.040, 0), (.044, .008), (.012, .022), (.012, .055), (.046, .078), (.050, .092), (.036, .088), (0, .080)], BR, 'home', loc=(x, 4.86, z), segs=20, part=False); SB._flame((x, 4.86, z + .088), fm, 'home', .017)
    def f(t): p.pose((0, .16, 0), 0, arms={'Right': 'bundle', 'Left': 'hang'}, head=(kf(t, [(0, 3.), (1.2, 0.)]), kf(t, [(0, 1.), (TL['THIS'], 3.)]), 0), t=t)
    frames(f); move(t0, t1, ((.05, -1.42, 1.34), (.0, .1, 1.255)), ((.02, -1.02, 1.30), (.0, .1, 1.165)), lens=37, fstop=2.2)


# ---------------------------------------------------------------- 1b · his bare feet leave; the chappals stay
CH = (.12, -.30, .0)
@shot('s01b', 'S1B', 'S2')
def s01b(t0, t1):
    core.expo(0, .75); SB.home(); SB.dawn_sky(); p = SB.Pilgrim('appa', beard=False, hem=.90); SB.chappals(CH, 180, 0); core.point_light('in', (-.5, 1.2, 1.7), 16, (1, .66, .38), .3); M.area('sk', (.0, -2.6, 3.4), (0, -.5, 0), 1.6, 40, (.72, .80, 1))
    def f(t): u = t - t0; p.walk((.02, -.98 - u * .92, -.14), 0, .10 + u * .92 / 1.22, stride=.305, arms={'Right': 'bundle'}, t=t)
    frames(f); move(t0, t1, ((-.10, .60, .235), (.06, -1.2, .12)), ((-.07, .47, .205), (.075, -1.2, .10)), lens=25, fstop=2.8, focus=.95)


# ---------------------------------------------------------------- 2, 3 · forty-five pairs
class Pairs:
    """5 x 9 pairs on a dark floor; the first one lies where his did. set(i, light 0..1, red 0..1)."""
    def __init__(s):
        FL = mats.pbr_mat('pfloor', 'Tiles144', .5, (.10, .088, .082), .55, .8, var=.3); box('pf', (0, 0, -.05), (30, 30, .1), FL, 'pairs', part=False); from rk import akshara
        gm = akshara.add_mat('ppool', lambda n, co: n.m('POWER', n.rng(SB._len(n, co), 1., 0., 0., 1.), 1.6)); s.O, s.P, s.pool = [], [], []; r = random.Random(8); k = 0; s.first = 27
        for j in range(9):
            for i in range(5):
                x, y = (i - 2) * .47, (4 - j) * .385; s.P.append(np.array((x, y))); s.O.append(SB.chappals((x, y, 0), 180 + (0 if k == s.first else r.uniform(-14, 14)), 0 if k == s.first else r.randrange(8), 'pairs', seed=k)); q = bpy.data.objects.new('pool', _disc(gm)); coll('pairs').objects.link(q); q.location = (x, y, .0016 + k * 1e-5); q.scale = (.21, .20, 1); q.visible_shadow = False; s.pool.append(q); k += 1
        s.P = np.array(s.P); s.col = [tuple(o[0].color)[:3] for o in s.O]
    def show(s, i, on):
        for o in s.O[i]: o.location.z = 0. if on else -3.
    def set(s, i, l, r):
        for o in s.O[i]: o.color = (*s.col[i], .03 + .97 * l); o.pass_index = int(1000 * min(1., r)); o.update_tag()
        s.pool[i].color = (.105 * l + .30 * r, .068 * l + .010 * r, .036 * l + .004 * r, 1.)
_D = {}
def _disc(m):
    if m.name not in _D: import bmesh; bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=40, radius=1.); me = bpy.data.meshes.new('disc'); bm.to_mesh(me); bm.free(); me.materials.append(m); _D[m.name] = me
    return _D[m.name]
def pairs_light(): M.world([(0, (.016, .018, .026)), (.2, (.05, .06, .09)), (1, (.16, .19, .27))], .30); L = [M.area('top', (.8, 1.6, 3.4), (0, -.2, 0), 1.6, 120, (1, .84, .64)), M.area('cool', (-2.6, -1.8, 2.2), (0, 0, 0), 1.6, 30, (.55, .70, 1.))]; [setattr(l.data, 'specular_factor', .06) for l in L]
TOPC = ((0, .72, 5.65), (0, .70, 0))
@shot('s02', 'S2', 'S3')
def s02(t0, t1):
    core.expo(0, .35); P = Pairs(); pairs_light(); f0 = P.P[P.first]; d = np.abs(P.P - f0); order = np.argsort(np.hypot(d[:, 0], d[:, 1] * .9)); rank = np.empty(45, int); rank[order] = np.arange(45); a, b = TL['N45'] - .12, TL['NEVER'] - .25; at = a + (b - a) * (rank / 44) ** .72
    def f(t): [(P.show(i, i == P.first or t > at[i] - .02), P.set(i, 1. if i == P.first else ss((t - at[i]) / .16) * (1 + .5 * math.exp(-max(0, t - at[i]) * 7)), 0.)) for i in range(45)]
    frames(f); fx, fy = f0; cam(t0, (fx - .19, fy + .77, .205), (fx - .045, fy - .90, .10), lens=25, fstop=2.8, focus=.80); cam(t0 + .50, (fx - .16, fy + .72, .27), (fx - .01, fy - .30, .04), lens=26, focus=.80); cam(TL['NEVER'] + .1, (TOPC[0][0], TOPC[0][1] + .28, 5.45), TOPC[1], lens=35, focus=5.1, fstop=8); cam(t1 - 1 / FPS, *TOPC, lens=35, fstop=8)
@shot('s03', 'S3', 'S4')
def s03(t0, t1):
    core.expo(0, .35); P = Pairs(); pairs_light(); one = 13; P.col[one] = SB.CHAP_COLS[2]; h = TL['HEART'] + .10; beats = (t0 + .10, TL['N44'], TL['N44'] + .78, h); f0 = P.P[22]; dist = np.hypot(*(P.P - f0).T)
    def f(t):
        for i in range(45):
            if i == one: P.set(i, 1., 0.); continue
            r = 0.
            for b in beats: q = t - b - dist[i] * .055; r += (math.exp(-q * 5.5) * ss(q / .05) + .7 * math.exp(-max(0, q - .20) * 6) * ss((q - .20) / .05)) * (q > 0) * (.8 if b < h else 1.25)
            red = ss((t - TL['N44'] + .1 - dist[i] * .05) / .3); out = ss((t - h - .34 - dist[i] * .05) / .55); P.set(i, (1 - .62 * red) * (1 - .93 * out), max(r, .10 * red) * (1 - .90 * out) + .030 * out)
    frames(f); cam(t0, *TOPC, lens=35, fstop=8); cam(t1 - 1 / FPS, (0, .72, 5.42), (0, .70, 0), lens=35, fstop=8)


# ---------------------------------------------------------------- 4 · before he leaves
@shot('s04', 'S4', 'S5')
def s04(t0, t1):
    core.expo(0, .30); SB.home(lane=False); M.world([(0, (.10, .12, .17)), (1, (.30, .36, .50))], .5); p = SB.Pilgrim('appa', smile=.4); w = wife(); st = ghar.strip((0, 0, 0)); st.scale = (1.15,) * 3
    M.area('key', (-1.7, -1.7, 2.2), (0, 0, 1.3), .9, 74, (1, .80, .58)); M.area('fill', (1.9, -2.2, 1.6), (0, 0, 1.2), 1.2, 16, (.70, .80, 1)); M.area('fw', (.7, -.9, 1.9), (-.1, .4, 1.4), .5, 11, (1, .82, .62)); core.point_light('in', (-.8, 3.2, 1.9), 100, (1, .58, .26), .25); core.point_light('in2', (1.2, 1.6, 2.4), 42, (1, .62, .30), .2)
    def f(t):
        u = ss((t - t0 - .15) / .75); p.pose((.27, -.40, 0), 128, arms={'Right': 'hang', 'Left': 'bundle'}, head=(-14 * u - 4, 6 * u, 0), t=t)
        w.at((-.20, .20, 0), 38); w.begin(); w.turn('Neck', (0, 0, 1), .10); w.turn('Head', (1, 0, 0), .05); R = Matrix.Rotation(38 * D2R, 3, 'Z'); S_ = w.pos('RightArm'); w.arm('Right', S_ + R @ V((.13, -.30 - .04 * u, -.20 + .10 * u)), S_ + R @ V((-.45, .05, -.6)), R @ V((.25, -1, .35)), R @ V((.20, -.1, 1)), (.25, .75, .95, 1.0), thumb=.45); S_ = w.pos('LeftArm'); w.arm('Left', S_ + R @ V((.07, -.04, -.47)), S_ + R @ V((.4, .5, -.2)), R @ V((0, -.2, -1)), R @ V((-1, 0, 0)), .3); w.apply()
        a, b = w.pos('RightHandThumb3'), w.pos('RightHandIndex2'); c = (a + b) / 2; st.matrix_world = Matrix.Translation(c + R @ V((.012, -.030, .028))) @ (R @ Matrix.Rotation(1.05, 3, 'X') @ Matrix.Rotation(.35, 3, 'Z')).to_4x4() @ Matrix.Scale(1.15, 4)
    frames(f); move(t0, t1, ((-.55, -2.15, 1.42), (.09, -.05, 1.24)), ((-.46, -1.86, 1.42), (.08, -.05, 1.25)), lens=33, fstop=2.8)


# ---------------------------------------------------------------- 5 · one: his medicines
@shot('s05', 'S5', 'S6')
def s05(t0, t1):
    core.expo(0, .25); g = 'table'; box('tb', (0, 0, -.02), (3, 3, .04), mats.pbr_mat('oxt', 'Tiles144', .9, (.30, .050, .026), .45, .3), g, part=False); CL = bedroom.cloth_mat('tcl', (1.5, 1.42, 1.25), 7., .3, .9); c = box('cl', (0, .03, .0012), (.50, .52, .0024), CL, g, part=False); c.hide_render = True; bl = SB.banana_leaf(); bl.location = (0, .045, .0); bl.rotation_euler = (0, 0, .06)
    M.world([(0, (.10, .10, .12)), (1, (.22, .23, .28))], .40); M.area('key', (-.75, .55, .95), (0, .02, 0), .32, 27, (1, .82, .60)); M.area('fill', (.8, -.5, .8), (0, .02, 0), .6, 5.5, (.80, .87, 1)); sp = M.spot('sp', (.02, -.12, .85), (0, -.005, 0), 0., (1, .90, .74), 15, .8, .03)
    iru = SB.irumudi('iru'); iru.location = (.0, .30, .062); iru.rotation_euler = (0, 0, 1.45); iru.scale = (.78,) * 3; co = SB.coconut(); co.location = (-.170, .145, .056); co.rotation_euler = (.5, .3, 0); co2 = SB.coconut(seed=1); co2.location = (.185, .185, .056); co2.rotation_euler = (.2, -.6, 1); AU = M.gold('tbr', .3, (.80, .50, .17)); lathe('di', [(0, 0), (.030, .002), (.034, .008), (.016, .014), (.018, .020), (.050, .034), (.054, .042), (.048, .040), (.030, .030), (0, .028)], AU, g, loc=(.150, .062, .0025), segs=56, part=False); fl = SB._flame((.150, .018, .046), mats.emit_mat('tfl', (1, .5, .14), 14.), g, .0062); L = core.point_light('dl', (.150, .010, .075), .9, (1, .56, .2), .012)
    ghar.gainda([(-.075 + .035 * i + .005 * math.sin(i * 5), .205 + .006 * math.cos(i * 3), .014) for i in range(6)], 'tgen', .016, 3)
    rz, cg, tm = SB.razor(), SB.cigarettes(), SB.tumbler(); strip = ghar.strip((0, 0, .003), .10); strip.scale = (1.5,) * 3; m_ = TL['MANY']; bp = TL['NOT']
    def f(t):
        go = lambda a, d=.42: (lambda q: q * q * q * .75)(max(0., (t - a) / d)); a, b, c = go(m_ - .30), go(m_ - .06), go(m_ + .20)
        rz.location = (-.120 - a * 1.1, .010 + a * .06, .0095); rz.rotation_euler = (0, 0, .45 + a * 1.4); cg.location = (.120 + b * 1.1, -.055 - b * .05, .0085); cg.rotation_euler = (0, 0, -.42 - b * 1.2); tm.location = (-.095 - c * 1.1, .105 - c * .10, .0085); tm.rotation_euler = (0, 0, c)
        k = ss((t - m_ - .1) / .5); hop = max(0., math.sin(math.pi * min(1., max(0., (t - bp + .10) / .30)))) ; strip.location = (0, -.016, .0115 + .014 * hop); strip.rotation_euler = (-.10 * hop, 0, .10 + .06 * math.sin(max(0, min(1, (t - bp + .1) / .3)) * 6.28)); sp.data.energy = 2.2 * k + 3.4 * math.exp(-max(0., t - bp) * 3) * (t > bp); fl.scale = (1, 1, 1 + .12 * math.sin(t * 17) + .08 * math.sin(t * 29)); L.data.energy = .9 * (1 + .10 * math.sin(t * 19))
    frames(f); cam(t0, (0, -.52, .50), (0, .050, .0), lens=35, fstop=4); cam(m_ + .1, (0, -.47, .475), (0, .040, .0), lens=35, fstop=4); cam(t1 - 1 / FPS, (0, -.33, .36), (0, .012, .0), lens=35, fstop=3.4)


# ---------------------------------------------------------------- 6 · two: his legs
@shot('s06', 'S6', 'S6B')
def s06(t0, t1):
    core.expo(0, .25); street.town(); M.world([(-.05, (.34, .22, .16)), (0, (.98, .60, .38)), (.10, (.92, .66, .52)), (.30, (.52, .58, .72)), (.7, (.24, .38, .64)), (1, (.16, .28, .54))], .80); s = core.Sun(1.); s(0, 62, 13, 5.2, col=(1, .66, .38)); p = SB.Pilgrim('appa', bundle=None, smile=.5); x = .75; M.area('kf', (x - 1.6, 1., 1.6), (x, 3, .7), 1.2, 0., (1, .85, .68)); fl = bpy.data.objects['kf']; Y = lambda t: 11.4 - (t - t0) * 1.32
    def f(t): fl.location = (x - 1.5, Y(t) - 2.0, 1.5); fl.data.energy = 46; p.walk((x, Y(t), 0), 0, (t - t0) * 1.32 / 1.36 + .20, stride=.34, lean=4, t=t, head=(0, 2, 0))
    frames(f); follow(t0, t1, lambda t: (lambda u: dict(pos=(x - .30 - .24 * u, Y(t) - .92 - 1.38 * u, .15 + .77 * u), at=(x, Y(t), .15 + .99 * u), lens=26, fstop=3.2))(ss((t - TL['NOW'] + .95) / 1.0)))


# ---------------------------------------------------------------- 6b, 8b · the hill
def hillset(sky, day):
    H = SB.Hill()
    if day: M.world([(-.05, (.030, .034, .055)), (.02, (.95, .46, .20)), (.14, (.80, .42, .30)), (.30, (.40, .30, .42)), (.52, (.15, .19, .38)), (1, (.040, .065, .18))], .60)
    else: M.world([(-.05, (.012, .016, .030)), (.02, (.060, .070, .125)), (.14, (.030, .042, .095)), (.5, (.010, .016, .045)), (1, (.005, .008, .026))], 1.)
    s = core.Sun(2.); s(0, 74 if day else 58, 20 if day else 32, 2.2 if day else 1.5, col=(1, .62, .46) if day else (.50, .66, 1.)); GR = mats.pbr_mat('hfg', 'Ground054', .5, (.20, .17, .13), 1., 1.2, var=.3); box('hf', (0, 0, -.04), (40, 14, .1), GR, 'fg', part=False); return H
@shot('s06b', 'S6B', 'S7')
def s06b(t0, t1):
    core.expo(0, .75); H = hillset(None, False); p = SB.Pilgrim('appa', beard=False); M.area('rim', (-2.4, 3.9, 2.2), (-.46, 2.7, 1.1), .6, 110, (1, .56, .24)); M.area('rm2', (1.6, 4.0, 2.4), (-.46, 2.7, 1.1), .6, 60, (.55, .70, 1)); M.area('bk', (1.2, -.2, 2.4), (-.46, 2.7, 1.1), 1.2, 34, (.6, .74, 1))
    def f(t): p.pose((-.46, 2.7, .01), 180, arms={'Right': 'bundle'}, head=(0, -kf(t, [(t0, 2.), (t1, 13.)]), 0), t=t); H(t)
    frames(f); move(t0, t1, ((.12, -1.5, .92), (0, 60, 14.0)), ((.10, -1.15, .90), (0, 60, 16.6)), lens=34, fstop=5.6, focus=30)
@shot('s08b', 'S8B', 'S9')
def s08b(t0, t1):
    core.expo(0, .45); H = hillset(None, True); p = SB.Pilgrim('appa', beard=False); RK = mats.pbr_mat('rk', 'Rock030', .6, (.34, .30, .27), 1., 1.3); import rk.sculpt as sc
    fn = lambda P: sc.ell(P, (0, 0, .0), (.62, .40, .44)) + .05 * np.sin(P[0] * 5 + 1) * np.sin(P[1] * 6) + .02 * np.sin(P[0] * 13 + P[2] * 9); r = sc.field_mesh('rock', fn, (-.9, -.7, -.1), (.9, .7, .6), .03, RK, 'fg', key=(fn, 1)); r.location = (-.42, 2.9, 0); M.area('rim', (-2.4, 4.0, 1.9), (-.42, 2.8, .8), .6, 90, (1, .56, .28)); M.area('rm2', (1.7, 4.1, 2.1), (-.42, 2.8, .8), .6, 60, (1, .70, .50)); M.area('bk', (1.3, -.3, 2.2), (-.42, 2.8, .8), 1.2, 40, (.75, .82, 1))
    b = p.bundle; 
    def f(t): p.sit((-.42, 2.98, .0), 180, seat=.43, fwd=.36, head=(4, -9, 0), lean=2, t=t); b.matrix_world = Matrix.Translation((.56, 2.75, .055)) @ Matrix.Rotation(1.3, 4, 'Z'); H(t)
    frames(f); move(t0, t1, ((.10, -1.25, .86), (0, 60, 15.6)), ((.06, -.90, .88), (0, 60, 16.8)), lens=34, fstop=5.6, focus=30)


# ---------------------------------------------------------------- 7 · three: his doctor
@shot('s07', 'S7', 'S8')
def s07(t0, t1):
    core.expo(0, .25); g = 'clinic'; box('w', (0, 2.4, 1.6), (8, .1, 3.6), mats.pbr_mat('cw', 'PaintedPlaster017', .5, (.50, .72, .68), 1., .7, var=.15), g, part=False); box('win', (-.95, 2.33, 1.75), (.9, .04, 1.1), mats.emit_mat('cwin', (.86, .94, 1.), 2.6), g, part=False); [box('wb', (-.95 + x, 2.30, 1.75), (.035, .04, 1.1), mats.principled('cwb', (.75, .75, .72), .6), g, part=False) for x in (-.45, 0, .45)]; box('ch', (.75, 2.32, 1.72), (.62, .03, .86), mats.principled('chart', (.82, .80, .74), .8), g, part=False); [box('cl', (.75, 2.30, 2.0 - .11 * i), (.44 - .05 * (i % 3), .02, .028), mats.principled('chl', (.55, .08, .07) if i == 0 else (.20, .24, .28), .8), g, part=False) for i in range(6)]
    M.world([(0, (.25, .30, .32)), (1, (.50, .56, .60))], .45); M.area('key', (-1.5, -1.3, 2.1), (0, 0, 1.3), .9, 56, (1, .94, .86)); M.area('fill', (1.7, -1.6, 1.5), (0, 0, 1.3), 1., 14, (.80, .90, 1)); M.area('rim', (-.9, 1.4, 2.1), (0, 0, 1.4), .5, 24, (.85, .93, 1))
    p = SB.Pilgrim('appa', bundle=None, smile=.25); d = people.Person('doc', 'indian_teenager', 1.74, 'doc'); people.soften(d, sss=.05); ghar.skin_tone(d, (.90, .70, .58)); people.plain(d.mesh['outfit_top'], (.80, .82, .84)); st, BK = SB.stethoscope(); spot = p.ray((.082, -1, 1.262), (0, 1, 0), ('outfit_top',)); q0 = spot[0].copy(); tb = None; cu = {}
    P_ = SB.smooth([(0, -.0205, .028), (.02, -.040, .075), (.09, -.10, .10), (.20, -.17, .02), (.34, -.18, -.12), (.52, -.12, -.20)], 10); T = M.tube('sttube', P_, .0046, BK, 'steth'); T.parent = st
    beats = (TL['ATTACK'] - .05, TL['STENT'] - .05, TL['SURG'] - .05)
    def f(t):
        k = ss((t - t0 - .10) / .55); nod = 5 * ss((t - TL['ASKD']) / .25) * math.sin(max(0, t - TL['ASKD']) * 6.0) * math.exp(-max(0, t - TL['ASKD']) * 1.4); br = .004 * math.sin((t - t0) * 2.1); p.pose((0, 0, 0), 0, head=(kf(t, [(TL['ASKD'] - .5, 7.), (TL['ASKD'], 13.)]), 6 + nod, 0), lean=-.4 * math.sin((t - t0) * 2.1), t=t)
        c = q0 + V((.06, -.10, -.04)) * (1 - k) + V((0, -.004 - br, 0)); st.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(-.16, 4, 'Z'); d.at((.70, -.46, 0), -72); d.begin(); d.hips(d.pos('Hips') + V((0, 0, -.02))); w = c + V((.118, -.070, -.022)); S_ = d.pos('RightArm'); d.arm('Right', w, S_ + V((.25, -.3, -.8)), V((-1, .30, .16)), V((-.10, 1, .10)), (.55, .62, .80, .95), thumb=.42); d.apply()
    frames(f); move(t0, t1, ((-.24, -1.36, 1.40), (.03, 0, 1.42)), ((-.18, -1.18, 1.42), (.02, 0, 1.432)), lens=40, fstop=2.6)


# ---------------------------------------------------------------- 8, 9 · the stair in the forest
def forest(lit=1., n=40, below=22):
    S = SB.Stair(n, below, lit=lit); M.world([(0, (.030, .045, .060)), (.3, (.050, .080, .120)), (1, (.025, .045, .095))], .75); m = M.area('moon', (-5, 6, 12), (0, 2, 1), 2.2, 520, (.50, .66, 1.)); from rk import props; props.haze_box((0, 3, 4), (22, 44, 16), 'fx', .018); return S
def _nospec():
    for n in ('rim', 'key'):
        if n in bpy.data.objects: bpy.data.objects[n].data.specular_factor = .12
def parapet(S, y): return (S.W / 2 + .02, y, y / S.run * S.rise + .10 + (S.ph + .34) / 2)
def banana(g='bana'):
    m = mats.principled('bana', (.78, .50, .045), .5); w = mats.principled('banaf', (.86, .78, .55), .6); e = bpy.data.objects.new('bana', None); coll(g).objects.link(e); q = np.linspace(-.8, .55, 16); P = np.stack([.10 * np.cos(q) - .09, 0 * q, .10 * np.sin(q)], -1); a = M.tube('bn', P, .017, m, g, segs=6, radii=np.interp(np.linspace(0, 1, 16), [0, .12, .5, 1], [.006, .014, .0175, .0165])); b = M.tube('bf', P[-2:] + (P[-1] - P[-2]) * np.array([[1.], [2.6]]), .0135, w, g, segs=12); [setattr(o, 'parent', e) for o in (a, b)]
    for k in range(3): an = k * 2.1; c = P[-1]; M.tube('pe', SB.smooth([c, c + np.array([.022 * math.cos(an), .022 * math.sin(an), .004]), c + np.array([.040 * math.cos(an), .040 * math.sin(an), -.030])], 6), .008, m, g, parent=e, radii=np.linspace(.010, .003, 13))
    return e
def bares(n=3, seed=0): return [SB.Pilgrim('b%d' % i, 'bare', (1.70, 1.62, 1.76, 1.66, 1.72)[i], bundle=((.05, .09, .32), (.62, .17, .015), (.40, .04, .03), (.05, .09, .32), (.62, .17, .015))[i], cloth=(SB.BLACK, (.03, .055, .20), (.42, .11, .015), SB.BLACK, (.03, .055, .20))[i], bag=((.03, .06, .22) if i % 3 == 1 else None), seed=i + 1 + seed, skin=((.30, .165, .095), (.22, .115, .065), (.34, .20, .12), (.25, .135, .08), (.31, .175, .10))[i]) for i in range(n)]
@shot('s08', 'S8', 'S8B')
def s08(t0, t1):
    core.expo(0, .65); S = forest(); p = SB.Pilgrim('appa', smile=.6); B = bares(3); bn = banana(); y = 1.9; px, py, pz = parapet(S, y); gz = (py / S.run) * S.rise; seat = pz - gz; M.area('key', (px - 1.9, y - 1.7, gz + 2.3), (px, y, gz + .9), .6, 80, (1, .76, .48)); M.area('rim', (px + .7, y + 1.5, gz + 2.1), (px, y, gz + 1.), .4, 24, (.6, .76, 1)); b = p.bundle; ea, re = TL['EAT'], TL['REST']; _nospec()
    def f(t):
        u = ss((t - ea + .35) / .45); v = ss((t - re + .10) / .5); eat = u * (1 - .75 * v); br = math.sin((t - re) * 2.4) * v
        up = ((.055, -.255, -.010), (-.55, -.05, -.6), (.55, .10, .80), (.55, .75, .1), (.80, .85, .90, .95)); p.sit((px, py, gz), -62, seat=seat, fwd=.38, arms={'Right': ('mix', 'lap', up, eat), 'Left': 'lap'}, head=(-6 + 6 * v, 7 * u - 15 * v, 0), lean=10 - 9 * v - 1.2 * br, t=t); h = p.p.pos('RightHandMiddle2'); th = p.p.pos('RightHandIndex1'); R = Matrix.Rotation(-62 * D2R, 3, 'Z'); bn.matrix_world = Matrix.Translation(th.lerp(h, .55) + R @ V((.012, -.016, .024))) @ (R @ Matrix.Rotation(-.25, 3, 'X')).to_4x4() @ Matrix.Scale(.92, 4)
        b.matrix_world = Matrix.Translation((px + .20, py + .62, pz + .16 * .4 + .10)) @ Matrix.Rotation(.36, 4, 'X') @ Matrix.Rotation(.2, 4, 'Z')
        for i, (x, i0, s_) in enumerate(((-.35, -9, .62), (-1.15, -5, .55), (-.75, 3, .58))): B[i].climb((x, *S.tread(i0)), 180, (t - t0) * s_ + i * .31, S.rise, S.run, arms={('Right', 'Left', 'Right')[i]: 'bundle'}, lean=8, t=t)
    frames(f); move(t0, t1, ((.02, y - 2.75, gz + 1.10), (px - .42, y, gz + .84)), ((.20, y - 2.30, gz + 1.12), (px - .34, y, gz + .86)), lens=33, fstop=2.8, focus=2.8)
@shot('s09', 'S9', 'SIT')
def s09(t0, t1):
    core.expo(0, .65); S = forest(below=34); p = SB.Pilgrim('appa'); p.HANG0 = .14; st = TL['STOP']; ti = TL['TIGHT']; x = .25; L0 = 0
    def ph(t): return .62 * (t - t0) if t < ti - .25 else .62 * (ti - .25 - t0) + .62 * .55 * (1 - math.exp(-(t - ti + .25) / .55))
    end = ph(9e9); M.area('key', (-1.5, 3.4, 3.1), (x, .8, 1.6), .7, 105, (1, .78, .52)); M.area('flr', (.2, 1.2, 4.2), (x, -1.5, 0), 1.6, 120, (1, .72, .46)); M.area('red', (1.4, 2.6, 2.0), (x, .8, 1.6), .6, 10, (.6, .76, 1)); c0 = V((x, 2 * end * S.run, 2 * end * S.rise)); B = bares(2)
    def f(t):
        u = ss((t - ti + .15) / .40); p.climb((x, *S.tread(0)), 180, ph(t), S.rise, S.run, arms={'Left': 'bundle', 'Right': ('mix', 'hang', 'heart', u)}, lean=8 + 9 * u, head=(5 * u, 4 + 11 * u, 4 * u), t=t)
        for i, (xx, i0) in enumerate(((-1.05, -15), (1.05, -19))): B[i].climb((xx, *S.tread(i0)), 180, (t - t0) * .5 + i * .4, S.rise, S.run, arms={'Right': 'bundle'}, lean=8, t=t)
    frames(f); z0 = c0.z; cam(t0, (x - .30, c0.y + 1.95, z0 + 1.95), (x, c0.y - .75, z0 + 1.12), lens=33, fstop=2.2); cam(ti, (x - .22, c0.y + 1.80, z0 + 1.62), (x, c0.y - .25, z0 + 1.16), lens=33, fstop=2.8, focus=1.95); cam(t1 - 1 / FPS, (x - .20, c0.y + 1.55, z0 + 1.46), (x, c0.y - .10, z0 + 1.24), lens=33, fstop=2.8, focus=1.62)
@shot('s09b', 'SIT', 'S10')
def s09b(t0, t1):
    core.expo(0, .65); S = forest(); p = SB.Pilgrim('appa'); B = bares(2); y = 1.9; px, py, pz = parapet(S, y); gz = (py / S.run) * S.rise; seat = pz - gz; M.area('key', (px - 1.8, y - 1.5, gz + 2.2), (px, y, gz + .9), .6, 82, (1, .82, .60)); M.area('rim', (px + .6, y + 1.5, gz + 2.0), (px, y, gz + 1.), .4, 30, (.6, .78, 1)); b = p.bundle; _nospec(); g = 'emc'; WT = mats.principled('emcw', (.40, .42, .42), .8); GN = mats.emit_mat('emcg', (.005, .42, .08), 1.1); ex, ey = px - .02, y + 2.2; ez = ey / S.run * S.rise
    box('post', (ex, ey, ez + 1.4), (.06, .06, 2.8), WT, g, part=False); box('sg', (ex, ey - .05, ez + 2.45), (.62, .06, .62), WT, g, bevel=.02, part=False); [box('cr', (ex, ey - .09, ez + 2.45), s_, GN, g, part=False) for s_ in ((.42, .03, .13), (.13, .03, .42))]; core.point_light('gl', (ex - .1, ey - .6, ez + 2.3), 9, (.20, 1., .45), .2, g)
    def f(t):
        u = ss((t - t0 + .05) / .55); br = math.sin((t - t0) * 4.2) * .9; p.sit((px, py, gz), -62, seat=seat + .16 * (1 - u), fwd=.38, arms={'Right': 'heart', 'Left': 'lap'}, head=(-4, 13 - 5 * ss((t - TL['CALL']) / .8), 0), lean=17 - 7 * u + br * .8, t=t); b.matrix_world = Matrix.Translation((px + .20, py + .62, pz + .16 * .4 + .10)) @ Matrix.Rotation(.36, 4, 'X') @ Matrix.Rotation(.2, 4, 'Z')
        for i, (x, i0, s_) in enumerate(((-.95, 3, .5), (-1.2, 9, .46))): B[i].climb((x, *S.tread(i0)), 180, (t - t0) * s_ + i * .31, S.rise, S.run, arms={'Right': 'bundle'}, lean=8, t=t)
    frames(f); move(t0, t1, ((-.10, y - 2.75, gz + 1.20), (px - .34, y, gz + 1.10)), ((.02, y - 2.45, gz + 1.20), (px - .30, y, gz + 1.09)), lens=31, fstop=3.2, focus=2.9)


# ---------------------------------------------------------------- 10 · the eighteen steps, and what is written above them
def steps():
    S = SB.Steps18(); M.world([(-.05, (.22, .13, .10)), (0, (.95, .42, .16)), (.13, (.70, .36, .26)), (.32, (.26, .22, .38)), (.60, (.075, .10, .26)), (1, (.025, .045, .15))], .75); s = core.Sun(1.); s(0, -42, 17, 2.6, col=(1, .60, .30)); M.area('ff', (.6, -4.5, 4.2), (0, 2.4, 2.4), 2.4, 260, (1, .74, .46)); fm = mats.emit_mat('stfl', (1, .5, .14), 18.)
    for sg in (-1, 1):
        for i in range(0, 18, 2): y, z = i * S.run + .2, (i + 1) * S.rise; SB._flame((sg * (S.W / 2 + .21), y, z + .62), fm, 'steps', .020); 
        for i in (2, 8, 14): core.point_light('stp', (sg * (S.W / 2 - .1), i * S.run, (i + 1) * S.rise + .75), 26, (1, .56, .22), .15, 'steps')
    return S
@shot('s10', 'S10', 'S10B')
def s10(t0, t1):
    core.expo(0, .05); S = steps(); B = bares(5)
    def f(t):
        for i, (x, i0, s_, a) in enumerate(((-.62, 0, .62, 'Right'), (.52, 3, .66, 'Left'), (-.30, 7, .60, 'Right'), (.70, 10, .62, 'Right'), (-.75, 12, .64, 'Left'))): B[i].climb((x, *S.tread(i0)), 180, (t - t0) * s_ + i * .23, S.rise, S.run, arms={a: 'bundle'}, lean=15, t=t)
    frames(f); move(t0, t1, ((.35, -4.7, 1.05), (0, 1.3, 2.35)), ((.18, -3.4, 1.55), (0, 2.2, 3.55)), lens=27, fstop=5.6)
@shot('s10b', 'S10B', 'S10C')
def s10b(t0, t1):
    core.expo(0, .05); S = steps(); w = TL['TAT']; c = S.bc; M.area('bl', (1.6, c.y - 3.2, c.z + .4), c, 1.2, 16, (1, .82, .60)); L = core.point_light('lg', (0, c.y - .9, c.z), 0., (1, .72, .34), .5)
    def f(t): k = ss((t - w + .05) / .28); g = k * (.85 + .9 * math.exp(-max(0, t - w) * 3)); [setattr(o, 'color', (.95 * g, .43 * g, .075 * g, 1)) for o in S.letters]; L.data.energy = 34 * k
    frames(f); move(t0, t1, ((.30, c.y - 6.2, c.z - 2.3), (0, c.y, c.z - .62)), ((.05, c.y - 4.9, c.z - 1.35), (0, c.y, c.z - .34)), lens=34, fstop=4)
@shot('s10c', 'S10C', 'S11')
def s10c(t0, t1):
    core.expo(0, .30); g = 'court'; M.world([(0, (.05, .06, .09)), (1, (.16, .20, .32))], .55); p = SB.Pilgrim('appa', smile=.55); M.area('gold', (.25, 2.0, 2.7), (0, 0, 1.5), 1.3, 95, (1, .66, .28)); M.area('fl', (-1.4, .9, 1.4), (0, 0, 1.4), .8, 9, (1, .80, .60)); M.area('rm', (1.1, -1.4, 2.2), (0, 0, 1.5), .5, 48, (.55, .70, 1)); fm = mats.emit_mat('bk', (1, .55, .18), 24.); r = random.Random(4); [SB._flame((r.uniform(-1.9, 1.9), r.uniform(-7, -4), r.uniform(.6, 2.7)), fm, g, .030) for _ in range(46)]; lk = bpy.data.objects['gold']
    def f(t): u = ss((t - t0) / .8); lk.data.energy = 40 + 85 * u; p.pose((0, 0, 0), 180, arms={'Right': 'bundle'}, head=(0, -9 - 5 * u, 0), t=t)
    frames(f); move(t0, t1, ((-.24, 1.12, 1.62), (0, 0, 1.52)), ((-.17, .92, 1.62), (0, 0, 1.52)), lens=38, fstop=2.)


# ---------------------------------------------------------------- 11 · the one he's climbing to see
@shot('s11', 'S11', 'S11B')
def s11(t0, t1):
    core.expo(0, .0); B = SB.sanctum(); M.world([(0, (.02, .02, .03)), (1, (.03, .035, .05))], .5); p = SB.Pilgrim('appa', beard=False); from rk import props; props.haze_box((0, -2.5, 1.8), (9, 8, 5), 'fx', .035)
    def f(t): B(kf(t, [(t0, .55), (TL['SEE'], 1.05)]) + .03 * math.sin(t * 9)); p.pose((0, -2.35 + .10 * (t - t0), 0), 180, arms={'Right': 'bundle'}, head=(0, -3, 0), t=t)
    frames(f); move(t0, t1, ((0, -5.3, 1.30), (0, 0, 1.42)), ((0, -4.7, 1.32), (0, 0, 1.44)), lens=33, fstop=4, focus=3.)
@shot('s11b', 'S11B', 'S12')
def s11b(t0, t1):
    core.expo(0, .15); g = 'court'; M.world([(0, (.03, .035, .05)), (1, (.08, .10, .16))], .5); p = SB.Pilgrim('appa', smile=.7, eyes=1.); M.area('gold', (.35, -1.9, 1.5), (0, 0, 1.35), .8, 40, (1, .64, .27)); M.area('rm', (-1.1, 1.2, 2.1), (0, 0, 1.4), .5, 40, (1, .60, .28)); M.area('rm2', (1.2, 1.1, 1.9), (0, 0, 1.4), .5, 24, (.55, .70, 1)); fm = mats.emit_mat('bk', (1, .55, .18), 24.); r = random.Random(4); [SB._flame((r.uniform(-1.9, 1.9), r.uniform(4, 7), r.uniform(.6, 2.7)), fm, g, .030) for _ in range(46)]; from rk import akshara; gm = akshara.add_mat('lglow', lambda n, co: n.m('POWER', n.rng(SB._len(n, co), 1., 0., 0., 1.), 2.2)); gl = bpy.data.objects.new('lgl', _disc(gm)); coll(g).objects.link(gl); gl.visible_shadow = False; L = core.point_light('ll', (0, -.3, 1.2), 0., (1, .66, .28), .06); lg = bpy.data.objects['gold']
    def f(t): u = ss((t - TL['ALSO']) / (TL['CLIMB'] - TL['ALSO'] + .2)); p.pose((0, 0, 0), 0, arms={'Right': 'bundle'}, head=(0, 6, 0), t=t); q = p.locket.matrix_world.translation; k = u * (1 + .10 * math.sin(t * 8)); gl.matrix_world = Matrix.Translation(q + V((0, -.030, -.024))) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Scale(.135, 4); gl.color = (.52 * k, .27 * k, .08 * k, 1); L.location = q + V((0, -.10, -.02)); L.data.energy = 1.7 * k; lg.data.energy = 26 + 30 * u
    frames(f); move(t0, t1, ((.05, -1.60, 1.30), (0, 0, 1.25)), ((.03, -1.36, 1.28), (0, 0, 1.235)), lens=38, fstop=2.2)


# ---------------------------------------------------------------- 12, 13 · home
@shot('s12', 'S12', 'S13')
def s12(t0, t1):
    core.expo(0, .80); SB.home(); SB.dawn_sky(1.1, 15., 10.); p = SB.Pilgrim('appa', beard=False, hem=.90); core.point_light('in', (-.5, 1.2, 1.7), 22, (1, .66, .38), .3); M.area('sk', (.0, -2.6, 3.4), (0, -.5, 0), 1.6, 44, (.72, .80, 1)); C = SB.chappals(CH, 180, 0); h = TL['HOME'] - t0; [setattr(o, 'scale', (1.06, 1.08, 1.22)) for o in C]; X = {}
    for sd, o in zip(('Right', 'Left'), sorted(C, key=lambda o: -o.location.x)): X[sd] = (o.location.x, o.location.y, .0145, math.degrees(o.rotation_euler.z))
    falls = {'Right': [(-9, (.17, -2.42, -.14)), (h - .92, (.20, -1.62, -.14)), (h, (X['Right'][0], X['Right'][1] - .068, X['Right'][2]))], 'Left': [(-9, (.02, -2.02, -.14)), (h - .46, (.05, -1.10, -.14)), (h + .46, (X['Left'][0], X['Left'][1] - .068, X['Left'][2]))]}; DUR = .44
    def foot(sd, u):
        F_ = falls[sd]; cur = F_[0][1]
        for tl, q in F_[1:]:
            if u >= tl: cur = q
            elif u > tl - DUR: e = (u - tl + DUR) / DUR; a, b = V(cur), V(q); m = a.lerp(b, ss(e)); m.z = a.z + (b.z - a.z) * ss(e * 1.5) + (.085 if q[2] > 0 else .07) * math.sin(math.pi * e); return m, 30 * (1 - ss(e / .55)) + (14 * math.sin(math.pi * e) if q[2] > 0 else -8 * math.sin(math.pi * e) * e)
            else: return V(cur), 28 * ss((u - tl + DUR + .16) / .16) if u > tl - DUR - .16 else 0.
        return V(cur), 0.
    def f(t):
        u = t - t0; (L, a), (R, b) = foot('Left', u), foot('Right', u); fin = ss((u - h) / .5); by = (L.y + R.y) / 2 - .02; bx = (L.x + R.x) / 2; bz = min(L.z, R.z) + .5 * max(0, abs(L.z - R.z) - .02) * .3; bz = kf(u, [(h - .30, -.14), (h + .30, .0145)]); p.pose((bx, by + .03, bz), 180, (0, 0, -.022 * (1 - fin)), {sd: ((bx - q.x) / p.k, (by + .03 - q.y) / p.k, (q.z - bz) / p.k, up, 6) for sd, q, up in (('Left', L, a), ('Right', R, b))}, {'Right': 'bundle'}, 4 * (1 - fin), t=t)
    frames(f); move(t0, t1, ((-.10, .60, .235), (.06, -1.2, .12)), ((-.07, .50, .215), (.085, -1.2, .115)), lens=25, fstop=3.2, focus=.95)
@shot('s13', 'S13', 'CARD')
def s13(t0, t1):
    core.expo(0, .35); SB.home(lane=False); M.hdri('kloofendal_48d_partly_cloudy_puresky', .45, 52); p = SB.Pilgrim('appa', smile=1.1, bundle=None); w = wife(); people.smile(w, .8) if False else None; M.area('key', (-1.7, -2.2, 2.3), (0, 0, 1.4), 1.0, 92, (1, .84, .64)); M.area('fill', (1.8, -2.4, 1.6), (0, 0, 1.3), 1.2, 22, (.85, .90, 1)); core.point_light('in', (-.8, 3.2, 1.9), 130, (1, .60, .30), .25); fall = mandir.PetalFall(46, (0, -.10, 2.0), (1.5, .60, 2.4), size=.020)
    def f(t):
        u = ss((t - t0) / .8); p.pose((.17, -.18, 0), -8, arms={'Right': 'heart', 'Left': 'hang'}, head=(-6 + 2 * u, 3, 0), t=t); w.at((-.27, .10, 0), 14); w.begin(); w.turn('Neck', (0, 0, 1), .18 + .16 * u); w.turn('Head', (0, 0, 1), .22 + .14 * u); w.turn('Head', (1, 0, 0), .02); R = Matrix.Rotation(14 * D2R, 3, 'Z')
        S_ = w.pos('LeftArm'); q = p.p.pos('RightArm'); w.arm('Left', q + V((-.045, -.055, -.12)), S_ + V((.05, .25, -.6)), V((.75, -.25, .30)), V((.5, .8, -.2)), .22, thumb=.2); S_ = w.pos('RightArm'); w.arm('Right', S_ + R @ V((-.07, -.05, -.47)), S_ + R @ V((-.4, .5, -.2)), R @ V((0, -.2, -1)), R @ V((1, 0, 0)), .3); w.apply(); fall(t)
    frames(f); cam(t0, (-.02, -1.75, 1.40), (.0, 0, 1.30), lens=35, fstop=2.8); cam(t1 + .4, (-.02, -2.15, 1.38), (.0, 0, 1.24), lens=35, fstop=2.8)


def main():
    global cam
    n = A['shot']; t0, t1, fn = SHOTS[n]; core.setup(t1 + .5, spp=int(A.get('spp', 16))); ee = core.sc.eevee
    for k, v in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('shadow_pool_size', '1024')):
        try: setattr(ee, k, v)
        except Exception as e: print('eevee opt', k, e)
    cam = core.Cam(clip_end=4000); random.seed(18); fn(t0, t1); [setattr(o.data, 'volume_factor', 0.) for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'AREA']; print('BUILT', n, len(bpy.data.objects), flush=True); people.bake_subsurf(); end = t1 + (.45 if n == 's13' else 0)
    if 'mid' in A: A['stills'] = ','.join('%.2f' % (t0 + (t1 - t0) * float(x)) for x in A['mid'].split('/'))
    if 'render' in A: A['frames'] = '%f:%f' % (t0, end - 1 / FPS)
    core.run(A.get('out', 'out/sabhome_plates'), t1, cam)
main()
