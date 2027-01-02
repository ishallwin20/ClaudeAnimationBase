# blender/narasimha.py: reel/narasimha-pillar, "You are INSIDE the pillar." Everything is seen from inside the stone, through the Lord's own eyes. Metres; the
# pillar stands at the origin, the hall runs away to -Y, its great door is at y = -11.
#   blender -b --factory-startup -P blender/narasimha.py -- --shot=pillar --stills=0 --pct=40 --spp=12 --out=out/nara_bl/pillar
import os, sys, math, functools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector as V, Matrix
from rk import core, mats, macro as M, toy, titan, prahlad, yagna, setu, squirrel as SQ, narasimha as N
from rk.core import A
from rk.hiranya import King
from rk.pillar_hall import inside, hall, leaves, lamps, halves, shard_mat
ss = lambda x, a=0., b=1.: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., (x - a) / (b - a))))
SHOTS = {}
def shot(name, end):
    def d(fn): SHOTS[name] = (end, fn); return fn
    return d


def shake(t, k, f=1.): return V((math.sin(t * 61 * f) + .6 * math.sin(t * 97 * f + 1), math.sin(t * 71 * f + 2) * .6, math.sin(t * 83 * f + 4) + .5 * math.sin(t * 131 * f))) * k
def breath(t): return .008 * math.sin(t * 2 * math.pi / 3.2)
def boy(at, yaw=180., hands=True): p = prahlad.Prahlad(); hands and p.pray(); put_boy(p, at, yaw); return p
def put_boy(p, at, yaw=180., walk=None, bow=0.):
    w = 0 if walk is None else 2 * math.pi * walk; x, y, z = at; p.root.location = (x, y, z + p.h - (.010 * abs(math.sin(w)) if walk is not None else 0)); p.root.rotation_euler = (bow, .030 * math.sin(w) if walk is not None else 0., math.radians(yaw) + (.05 * math.sin(w) if walk is not None else 0.))
    for i, ft in enumerate(p.fig.feet): a = w + math.pi * i; ft.location = ((i * 2 - 1) * .060, -.055 * math.cos(a) if walk is not None else 0., -p.h + (.030 * max(0, math.sin(a)) if walk is not None else 0.))
def hall_light():
    M.area('dusk', (0, -12.6, 3.0), (0, -2, 1.2), 3.2, 420, (1, .20, .10)); M.spot('kingrim', (-2.2, -6.2, 4.4), (.3, -3.7, 2.2), 1100, (1, .36, .12), 40); M.spot('kingkey', (1.9, -1.9, 2.5), (.30, -3.75, 2.3), 190, (1, .70, .48), 46)
def boy_light(at=(0, -2.15, .95)):
    a = V(at); return M.area('boykey', a + V((-.9, .9, .8)), a, .5, 34, (1, .88, .70)), M.area('boyrim', a + V((1.0, -.85, .75)), a, .4, 26, (1, .50, .20))
def holy(): return core.point_light('holy', (.0, .62, .62), 15.0, (1, .60, .20), .25), core.point_light('holy2', (-.35, .25, 1.9), 7.0, (1, .60, .20), .2)         # the light inside the stone is his own
def grit(name, n, at, box, v, spread, size, seed=1, **k): return N.Shards(name, n, at, box, v, spread, size, shard_mat(), seed=seed, **k)
def court(q=1.):
    """Crowned figures for the far hall."""
    T = yagna.Tailor(); C = yagna.Crowd('court'); return T, C
FIST = (.07, -1.14, 1.68)


@shot('pillar', 5.7)
def s_pillar():      # its first .6 s play at the very end of the reel: t0 = .6 is frame 0
    inside(); hall(); k = King(); p = boy((-.02, -2.15, 0)); hall_light(); boy_light(); h = holy(); e = N.Look(27, 3.2); h0 = p.head
    h0.expr(0, look=(0, 9), head=(0, -7, 3), smile=.42, bup=.30, wide=.15); h0.expr(3.0, look=(0, 9), head=(0, -7, 3), smile=.42, bup=.30, wide=.15); h0.blink(2.5); h0.expr(4.2, look=(0, 13), head=(0, -10, -2), smile=.55, bup=.36, wide=.10); h0.blink(4.9)
    def pose(t):
        u = t - .6; k.stand((.02, -3.55, 0), 176, 1.62, t, draw=1. + .05 * math.sin(u * 2.4) * ss(abs(u), 0, 1), look=(.05 * math.sin(u * .8), .30 + .02 * math.sin(u * 1.3)))
        e.put((.012 * math.sin(u * .9), .42 - .05 * ss(u, 0, 5), 1.22 + breath(u)), (.01 * math.sin(u * .7), -2., 1.20 + .03 * ss(u, 1, 5)), .5 * math.sin(u * .8), focus=2.45, shift=-.022); put_boy(p, (-.02, -2.15, 0), 180 + 1.5 * math.sin(u * .9)); f = .85 + .15 * math.sin(t * 2 * math.pi / 1.14); inside.veins.default_value = 9 * f; h[0].data.energy = 15 * f
    return pose, e


@shot('yes', 4.)
def s_yes():
    inside(); hall(); k = King(); p = boy((-.02, -2.15, 0)); hall_light(); boy_light(); h = holy(); e = N.Look(40, 2.4); q = p.head; a = dict(smile=.45, bup=.28, wide=.10)
    q.expr(0, look=(0, 9), head=(0, -8, 2), **a); q.blink(.55); q.expr(.9, look=(0, 9), head=(0, -8, 2), **a); q.expr(1.25, look=(0, 13), head=(0, 5, 1), smile=.6, bup=.34, wide=.05); q.expr(1.6, look=(0, 8), head=(0, -9, 0), smile=.7, bup=.36, wide=.05); q.expr(1.95, look=(0, 11), head=(0, 1, -1), smile=.75, bup=.36, wide=.05); q.expr(2.4, look=(0, 9), head=(0, -8, -3), smile=.85, bup=.38, wide=.05); q.blink(3.1)
    def pose(t):
        k.stand((.02, -3.55, 0), 176, 1.62, t, draw=1., look=(0, .30)); e.put((.008 * math.sin(t), .10 - .10 * ss(t, 0, 4), 1.15 + breath(t)), (-.015, -2.15, 1.04), .4 * math.sin(t), focus=2.10 - .10 * ss(t, 0, 4)); put_boy(p, (-.02, -2.15, 0), 180 + 1.2 * math.sin(t))
    return pose, e


@shot('strike', 2.8)
def s_strike():
    inside(); hall(); k = King(); p = boy((.50, -2.45, 0)); hall_light(); boy_light((.5, -2.45, .95)); h = holy(); e = N.Look(27, 3.2); q = p.head; q.expr(0, look=(4, 6), head=(6, -6, 2), smile=.35, bup=.35, wide=.2); g = grit('g', 500, (0, -1.0, 1.35), (.5, .15, .9), (0, 1.1, .3), (.5, .8, .7), .012); HIT = 2.30; M.area('fistkey', (.10, .25, 1.95), (-.05, -1.6, 1.45), .3, 22, (1, .66, .34))
    def pose(t):
        a = ss(t, .0, 1.35); hit = max(0., min(1., (t - 2.08) / (HIT - 2.08))) ** 1.9; rec = ss(t, HIT + .08, HIT + .5) * .25; y = -3.5 + 1.15 * a + .42 * hit; k.stand((.05 * a, y, 0), 180, 1.62, t, sink=.45 * ss(t, 1.3, 2.1), draw=.75 + .4 * ss(t, 1.2, 2.02), look=(0, .20), hit=hit - rec, target=FIST, step=(t / 1.35 * 1.0 if t < 1.35 else None), lean=.12 + .22 * ss(t, 1.3, 2.1))
        z = max(0, t - HIT); j = math.exp(-z * 5) * (t >= HIT); e.put(V((0, .42 - .74 * ss(t, .9, 2.28) + .20 * j, 1.24 - .04 * ss(t, .9, 2.1))) + shake(t, .022 * j), (.05 * ss(t, .9, 2.1), -2., 1.34 + .52 * ss(t, .9, 2.1)), 1.5 * j, focus=2.4 - .6 * ss(t, .6, 1.9) - .95 * hit, shift=-.022); g.put(t - HIT); inside.veins.default_value = 9 + 26 * (t >= HIT); inside.grow.default_value = 3.2 * z; h[0].data.energy = 15 + 90 * j
    return pose, e


@shot('wake', 3.4)
def s_wake():
    inside(); hall(); k = King(); p = boy((.46, -2.5, 0)); hall_light(); boy_light((.46, -2.5, .95)); h = holy(); e = N.Look(27, 3.2); q = p.head; q.expr(0, look=(-3, 8), head=(-4, -8, 0), smile=.3, bup=.5, wide=.5); q.expr(2, look=(-3, 8), head=(-4, -9, 0), smile=.7, bup=.45, wide=.4); g = grit('g', 700, (0, -.55, 2.5), (1.5, 1.0, .5), (0, 0, -.2), (.2, .2, .3), .011, 3); g2 = grit('g2', 260, (0, -.95, 1.35), (.5, .1, .9), (0, .7, .4), (.5, .6, .6), .014, 5)
    def pose(t):
        r = ss(t, .1, 2.6); k.stand((.05 - .17 * ss(t, .2, 1.5), -2.3 - .45 * ss(t, 0, .5) - .95 * ss(t, .15, 1.5), 0), 180, 1.62, t, draw=.9 * (1 - ss(t, .1, .9)), look=(.75 * math.sin(max(0, t - .7) * 2.3), .05 - .25 * ss(t, 1.3, 2.4)), lean=-.05, step=(-(t - .15) / 1.35 if .15 < t < 1.5 else None), guard=ss(t, 1.0, 1.9))
        j = .006 + .012 * math.exp(-t * 3) + .012 * ss(t, 1.5, 3.4); e.put(V((0, -.10 + .66 * ss(t, 0, .9), 1.22 + .09 * r)) + shake(t, j), (0, -2., 1.66 - .32 * ss(t, .1, 1.6)), 1.2 * math.sin(t * 9) * j * 40, focus=2.6, shift=-.022); g.put(t - .15); g2.put(t + .5); inside.grow.default_value = 1.2 + 2.2 * ss(t, 0, 1.6); f = .8 + .2 * math.sin(t * 2 * math.pi / .55); inside.veins.default_value = (16 + 12 * r) * f; h[0].data.energy = (15 + 55 * r) * f; h[1].data.energy = 7 + 30 * r
        lamps(lambda i: 1 - ss(t, 1.15 + .22 * (2 - i // 2), 1.35 + .22 * (2 - i // 2)))
    return pose, e


@shot('grip', 5.2)
def s_grip():
    o = inside(); hall(); k = King(); p = boy((.46, -2.6, 0)); hall_light(); boy_light((.46, -2.6, .95)); h = holy(); e = N.Look(25, 4.); HV = halves(o); a = N.Arms(1.6); q = p.head; q.expr(0, look=(-3, 8), head=(-4, -9, 0), smile=.7, bup=.45, wide=.4); lamps(lambda i: 0.); g = grit('g', 900, (0, -.75, 2.3), (1.3, .7, .6), (0, .1, -.2), (.3, .3, .3), .014, 3); g2 = grit('g2', 500, (0, -.95, 1.35), (.3, .2, 2.0), (0, -.6, .3), (1.0, .7, .7), .022, 8)
    M.area('armkey', (.9, .5, 2.3), (0, -.6, 1.2), .6, 32, (1, .86, .66)); M.area('armfill', (-.9, .7, 1.9), (0, -.6, 1.2), .7, 12, (1, .74, .48)); inside.grow.default_value = 3.6
    def pose(t):
        up = ss(t, .25, 1.25); gr = ss(t, 1.25, 1.75); op = .10 * ss(t, 1.9, 2.5) + .16 * ss(t, 2.8, 3.3) + .62 * ss(t, 3.7, 5.2) ** 1.6; st = (ss(t, 1.8, 2.2) - .5 * ss(t, 2.45, 2.75)) + .5 * ss(t, 2.75, 3.1)
        for ob, sg, _ in HV: ob.location = (sg * (.9 + op), .6, 0); ob.rotation_euler = (0, 0, -sg * .22 * op)
        H = {}
        for sd, q_ in (('Right', 1), ('Left', -1)):
            m = V((-q_ * .30, -.05, .78)).lerp(V((-q_ * .27, -.34, 1.30)), up); w = m.lerp(V((-q_ * (.30 + op), -.66, 1.26 + .08 * q_)), gr); fd = V((q_ * .10, -.30, 1)).lerp(V((-q_ * .22, -1, .42)), gr); pd = V((q_ * .25, 1, .2)).lerp(V((-q_ * 1, .18, -.1)), gr); H[sd] = (w, (-q_ * 1.2, .2, .55), fd, pd)
        a.put(H, a.shoulders((0, .30 - .36 * gr, 1.0 - .34 * gr)), 0., curl=.16 + .10 * math.sin(t * 5) * up * (1 - gr) + .52 * gr, claw=1., spread=.16 - .06 * gr)
        j = .003 + .010 * st * (t > 1.8) + .010 * ss(t, 3.6, 5); e.put(V((0, .52 - .10 * ss(t, 3.5, 5.2), 1.44)) + shake(t, j), (0, -1.6, 1.18), .6 * math.sin(t * 2), focus=1.05 + .9 * ss(t, 3.4, 4.6)); g.put(t - 1.95); g2.put(t - 2.85); k.stand((-.12, -3.9 - .8 * ss(t, 1.8, 4.6), 0), 180, 1.62, t, draw=0., look=(0, .0), lean=-.10, step=(-(t - 1.8) / 1.4 if 1.8 < t < 4.6 else None), guard=1.)
        inside.veins.default_value = 24 + 8 * math.sin(t * 7); h[0].data.energy = 46 + 60 * op; h[1].data.energy = 22
    return pose, e


@shot('burst', 6.)
def s_burst():
    o = inside(); hall(); k = King(); p = boy((1.25, -3.0, 0), 150); hall_light(); e = N.Look(24, 5.); HV = halves(o); a = N.Arms(1.75); q = p.head; q.expr(0, look=(0, 14), head=(0, -14, 0), smile=.8, bup=.4, wide=.3); lamps(lambda i: 0.); T, C = court(); rs = np.random.RandomState(5); R_ = [T.runner('deva', c, 1) for c in (2, 4)]
    for i in range(12): sg = (-1) ** i; C.add(R_[i % 2], (sg * rs.uniform(1.0, 2.1), -3.8 - .42 * i, 0), (5 * sg if i % 3 else 24 * sg), 1.9, rs.uniform(1.5, 2.3), rs.rand())
    T.done(); S1 = grit('s1', 1500, (0, -.9, 1.6), (1.6, .5, 2.8), (0, -5.2, 2.2), (2.4, 2.6, 1.8), .045, 3); S2 = grit('s2', 60, (0, -.95, 1.5), (1.5, .3, 2.4), (0, -6.2, 1.6), (2.6, 1.8, 1.4), .13, 7); D = [setu.Dust('d%d' % i, .10 + .12 * i, (x, y, .1), .42, 7, 200, (.62, .50, .40), seed=i) for i, (x, y) in enumerate(((-1.2, -2.4), (1.3, -2.6), (0, -3.6)))]
    gl = core.point_light('glory', (0, 0, 3), 900, (1, .80, .50), .5); key = M.area('hk', (0, 0, 3), (0, -3, 2), .8, 4.5, (1, .88, .68)); kf = M.spot('kf', (1.6, -2, 4.6), (0, -5, 1.9), 620, (1, .74, .46), 46); kf.data.energy = 1100; cold = M.area('moon', (0, -12.8, 5), (0, -5, 0), 2.5, 500, (.45, .40, 1.))
    def pose(t):
        b = ss(t, .0, .85); for_ = ss(t, .6, 5.8); ey = V((0, .40, 1.44)).lerp(V((0, -1.7, 4.1)), b) + V((.16 * math.sin(t * 2.4), -3.3 * for_, -.35 * for_ + .09 * abs(math.sin(t * 2.4)))); ky = -4.9 - 5.75 * ss(t, .2, 5.4); tg = V((0, -3.0, 1.25)).lerp(V((.10 * math.sin(t), ky + .1, 1.35)), ss(t, .25, 1.0)); j = .035 * math.exp(-t * 2.2) + .014 * math.exp(-((t - 3.0) / .18) ** 2); e.put(ey + shake(t, j), tg, 1.8 * math.sin(t * 2.4), focus=(tg - ey).length)
        for ob, sg, _ in HV: f = ss(t, 0, .8); ob.location = (sg * (1.68 + 1.9 * f), .6 - .5 * f, -.9 * f ** 2); ob.rotation_euler = (-.5 * f, sg * 1.1 * f, -sg * .22 - sg * .7 * f)
        cl = .10 + .30 * (.5 + .5 * math.sin(t * 2.4)); H = {}
        for sd, q_ in (('Right', 1), ('Left', -1)): sw = math.sin(t * 2.4 + (0 if q_ > 0 else math.pi)); w = e.body(q_ * (.52 + .24 * (1 - b)), -.47 + .07 * sw, .90 + .10 * sw); f3 = e.M.to_3x3(); H[sd] = (w, e.body(q_ * 1.5, -1.3, .2), f3 @ V((-q_ * .05, .62, -1)), f3 @ V((-q_ * .30, -1, -.5)))
        a.put(H, a.shoulders(e.body(0, -.66, .12)), 0., curl=cl, claw=1., spread=.20); S1.put(t + .02); S2.put(t + .02); [d.put(t, ey) for d in D]; C.at(t); gl.location = ey + V((0, .5, .6)); key.location = ey + V((.8, .6, .5)); key.rotation_euler = (V(e.body(0, -.4, .9)) - key.location).to_track_quat('-Z', 'Y').to_euler(); gl.data.energy = 210; kf.location = (1.6, ky + 2.6, 4.6); kf.rotation_euler = (V((0, ky, 1.9)) - kf.location).to_track_quat('-Z', 'Y').to_euler()
        k.stand((.0, ky, 0), 180, 1.62, t, draw=0., look=(0, -.28), lean=-.16, step=-t * 1.15, guard=1., sink=.25); leaves(min(1., max(0., (t - 2.75) / .25)) ** 2)
    return pose, e


@shot('door', 3.2)
def s_door():
    hall(); leaves(1.); lamps(lambda i: 0.); k = King(); e = N.Look(25, 5.6); w = bpy.context.scene.world; M.area('floorbounce', (0, -8.5, .3), (0, -11, 2), 1.5, 10, (1, .45, .2)); sh = N.shadow_shape(); L = M.spot('glory', (0, -4.3, 2.0), (0, -11.2, 2.3), 4200, (1, .74, .42), 50, .9, .03); M.area('krim', (-1.8, -9.6, 3.4), (0, -10.7, 1.6), .5, 30, (.5, .45, 1.))
    def pose(t):
        r = ss(t, -.35, 2.3); sh.scale = (.26, 1, .26); sh.location = (.015 * math.sin(t * 3), -6.2, 1.15 + 1.16 * r + .012 * math.sin(t * 8)); d = ss(t, 2.55, 3.2) ** 2; e.put(V((0, -6.35 - 2.5 * d, 2.5 - .3 * d)) + shake(t, .004 + .015 * d), (0, -11.2, 2.05 + .12 * r - .2 * d), 1.0 * math.sin(t * 2), focus=4.4 - 2.3 * d); k.stand((0, -10.62, .0), 180, 1.62, t, draw=.25 * r, look=(0, -.10 - .28 * r), lean=-.14, guard=1. - .75 * ss(t, 1.3, 2.2), sink=.25 + .65 * ss(t, .6, 2.4))
    return pose, e


@shot('walk', 6.)
def s_walk():
    hall(); e = N.Look(30, 3.6); lamps(lambda i: .30 + .45 * (i > 1)); p = boy((0, -7.4, 0)); a = N.Arms(1.5); T, C = court(); rs = np.random.RandomState(2)
    PN = [T.mesh('pranam', 'deva', c, 2) for c in (1, 3)] + [T.mesh('kneel', 'deva', c, s_) for c, s_ in ((0, 2), (3, 0))] + [T.mesh('namaste', 'deva', 1, 2), T.mesh('crouch', 'deva', 4, 0)]
    for i, (x, y, yaw, m) in enumerate(((-1.95, -7.6, 165, 2), (2.0, -7.9, 195, 3), (-2.35, -9.3, 170, 0), (2.3, -9.7, 190, 1), (-3.3, -5.15, 150, 5), (3.35, -5.1, 210, 5), (-1.5, -10.3, 175, 4), (1.55, -10.5, 185, 4), (-3.3, -10.2, 170, 2), (3.3, -10.3, 190, 3), (.75, -11.0, 180, 0), (-.8, -11.1, 180, 1))): C.add(PN[m], (x, y, 0), yaw, 1.85)
    T.done(); q = p.head; q.expr(0, look=(0, 9), head=(0, -8, 0), smile=.25, bup=.35, wide=.25); q.blink(1.2); q.expr(2.5, look=(0, 11), head=(0, -10, 0), smile=.45, bup=.38, wide=.2); q.blink(3.4); q.expr(5.4, look=(0, 15), head=(0, -14, 2), smile=.7, bup=.42, wide=.1); q.blink(5.3)
    M.area('night', (0, -12.8, 3.4), (0, -6, .5), 3.0, 620, (.36, .42, 1.)); M.spot('shaft', (-.6, -12.2, 5.2), (0, -5.5, .2), 1500, (.60, .66, 1.), 26); bk, br = boy_light(); warm = core.point_light('warm', (.3, -.6, 2.6), 95, (1, .72, .40), .4); rub = grit('rub', 420, (0, -3.2, .6), (5.5, 4., .2), (0, 0, 0), (.3, .3, .1), .055, 4)
    def pose(t):
        u = ss(t, .5, 5.6); y = -7.4 + 4.35 * (t - .5) / 5.1 if .5 < t < 5.6 else (-7.4 if t <= .5 else -3.05); wk = (t - .5) * 1.25 if .5 < t < 5.6 else None; put_boy(p, (.05 * math.sin(t * .9), y, 0), 180, wk); bk.location = (-.9, y + .9, 1.75); br.location = (1., y - .85, 1.7); rub.put(3.)
        for l in (bk, br): l.rotation_euler = (V((0, y, .95)) - l.location).to_track_quat('-Z', 'Y').to_euler()
        ht = .018 * math.sin(t * 2 * math.pi / 1.5) * (1 - .6 * u); e.put((0, -.30, 2.15 + ht), (0, y * .5 - 2.2, .98 + .05 * u), .5 * math.sin(t * .8), focus=abs(y + .3) * 1.02); tr = .05 * math.sin(t * 23) * (1 - u); H = {}
        for sd, q_ in (('Right', 1), ('Left', -1)): H[sd] = (V((-q_ * .27, -.84, 1.42 + ht)), (-q_ * 1.6, .2, .9), (-q_ * .02, -1, -.10), (0, -.12, -1))
        a.put(H, a.shoulders((0, -.12, 1.62)), 0., curl=.62 - .34 * u + tr, claw=1. - .15 * u, spread=.10)
    return pose, e


@shot('bless', 5.6)
def s_bless():
    hall(); e = N.Look(34, 2.8); lamps(lambda i: .8); p = boy((0, -2.15, .32)); a = N.Arms(1.55, fur=.55); q = p.head; core.box('step', (0, -2.25, .16), (1.5, .9, .32), mats.pbr_mat('hallstone', 'Tiles144', .8, (.34, .22, .16), 1., 1.2), 'hall', bevel=.02)
    q.expr(0, look=(0, 16), head=(0, -17, 0), smile=.6, bup=.42, wide=.18); q.blink(.5); q.expr(1.9, look=(0, 20), head=(0, -18, -2), smile=.65, bup=.44, wide=.2); q.expr(2.75, look=(0, 12), head=(0, -9, 0), smile=.8, bup=.40, wide=0); q.expr(3.25, look=(0, 0), head=(0, -6, 3), smile=1., bup=.42, wide=0, blink=1.); q.expr(5.6, look=(0, 0), head=(0, -8, 6), smile=1., bup=.44, wide=0, blink=1.)
    M.area('night', (0, -12.8, 3.4), (0, -6, .5), 3.0, 420, (.36, .42, 1.)); bk, br = boy_light((0, -2.15, 1.3)); bk.data.energy = 30; br.data.energy = 34; M.area('handkey', (.9, -1.2, 2.7), (-.1, -1.9, 1.6), .5, 26, (1, .84, .62)); gl = core.point_light('grace', (-.05, -1.72, 1.86), 0., (1, .80, .46), .08); mo = M.dust('motes', 150, (1.6, 1.4, 1.6), (0, -2.3, 1.6), .0016, titan.glow('motem', (1, .72, .32), 7.)[0], 'fx', drift=(.02, 0, .07))
    def pose(t):
        put_boy(p, (.0, -2.15, .32), 180 + 1.0 * math.sin(t), bow=-.03 * ss(t, 3, 4)); d1, dn = ss(t, .1, 1.35), ss(t, 1.95, 3.0); touch = ss(t, 2.6, 3.1); pat = .006 * math.sin((t - 3.1) * 2.6) * touch; w = V((-.55, -1.1, 2.0)).lerp(V((-.21, -1.60, 1.70)), d1).lerp(V((-.190 + pat * 1.5, -2.065, 1.612 + pat * .4)), dn); e.put((.03 * math.sin(t * .7), -1.06 - .10 * ss(t, 2.5, 5.5), 1.52 + breath(t)), (-.015, -2.15, 1.40), .5 * math.sin(t * .7), focus=1.06 - .08 * ss(t, 2.5, 5.5))
        sh_ = V((-.12 - .32 * dn, -1.02 - .56 * dn, 1.86 + .02 * dn))      # the other arm is raised out of sight
        a.put({'Left': (sh_ + V((.10, .08, .84)), sh_ + V((1.2, .6, .5)), (0, 0, 1), (0, -1, 0)), 'Right': (w, (-1.3, -.6 - .9 * dn, 1.9 + .3 * dn), (.20 + .72 * dn, -1 + .62 * dn, .12 - .26 * dn), (.05 - .22 * dn, -.18 + .02 * dn, -1))}, a.shoulders(sh_), 0., curl=.30 - .10 * ss(t, .9, 2.0) + .06 * touch, claw=1 - .90 * ss(t, 1.15, 2.05), spread=.10); gl.data.energy = 9 * ss(t, 2.6, 4.2); mo(t)
    return pose, e


name = A.get('shot', 'pillar'); end, fn = SHOTS[name]; core.setup(end, spp=12); toy.sc = core.sc; ee = core.sc.eevee
for k_, v_ in (('shadow_pool_size', '1024'), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('motion_blur_steps', 1), ('volumetric_samples', 48)):
    try: setattr(ee, k_, v_)
    except Exception as x: print('eevee opt', k_, x)
core.sc.render.use_motion_blur = 'nomb' not in A; core.sc.render.motion_blur_shutter = .34; core.sc.render.use_persistent_data = True
pose, eye = fn(); SQ.every(pose); pose(0.); print('DBG BUILT', name, flush=True)
if A.get('dbgcam'):
    c = [float(x) for x in A['dbgcam'].split(',')]; put = eye.put; eye.put = lambda *a, **k: (put(*a, **k), setattr(eye.obj, 'location', V(c[:3])), setattr(eye.obj, 'rotation_quaternion', (V(c[3:6]) - V(c[:3])).to_track_quat('-Z', 'Y')), setattr(eye.data, 'lens', c[6] if len(c) > 6 else 30), setattr(eye.data, 'shift_y', 0), setattr(eye.data.dof, 'use_dof', False))[0]
if 'part' in A:       # --part=i/n: every n-th frame, so two processes can share a shot
    i, n = map(int, A['part'].split('/')); a, b = (float(x) for x in A.get('frames', '0:%f' % end).split(':')); OUT = os.path.join(core.ROOT, A['out']); os.makedirs(OUT, exist_ok=True); stp = int(A.get('step', 1))
    for f in range(core.F(a), core.F(b) + 1, stp):
        fnm = os.path.join(OUT, 'p%05d.jpg' % (f - 1))
        if ((f - 1) // stp) % n != i or (os.path.exists(fnm) and 'force' not in A): continue
        core.sc.frame_set(f); core.sc.render.filepath = fnm; bpy.ops.render.render(write_still=True)
    print('RENDER DONE')
else: core.run('out/nara_bl/' + name, end)
