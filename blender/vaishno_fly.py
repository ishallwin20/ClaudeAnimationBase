# vaishno_fly.py: the flight, the light and the figures of ad 166 (loaded by blender/vaishno.py; everything is a function of reel time t).
import os, math, json, random, time
import bpy
import numpy as np
from mathutils import Vector as V, Matrix
from rk import core, yatra as Y
from rk.core import A
from rk.yatra import ss
a3 = lambda *p: np.array(p, float)
lerp = lambda a, b, u: a + (b - a) * ss(u)


def light(T):
    """One table for the whole yatra: early morning, day, late afternoon, night, sunrise."""
    mk = lambda az, el, sun, sc, zen, hor, glow, haze, dist, stars, lamps, ev, sky, cloud: dict(az=az, el=el, sun=sun, suncol=sc, zen=zen, hor=hor, glow=glow, haze=haze, dist=dist, stars=stars, lamps=lamps, ev=ev, sky=sky, cloud=cloud)
    morn = mk(150, 23, 8.0, (1, .74, .46), (.10, .26, .60), (.70, .62, .54), (1.0, .66, .36), (.42, .47, .54), 9500, 0, .10, -.10, .72, (1., .86, .72))
    day = mk(268, 52, 5.6, (1, .91, .76), (.11, .28, .66), (.56, .68, .80), (.95, .86, .70), (.40, .50, .60), 4200, 0, 0, .0, 1.15, (1., .98, .95))
    noon = mk(238, 34, 5.6, (1, .84, .62), (.11, .27, .62), (.64, .64, .64), (1., .74, .46), (.46, .48, .50), 4000, 0, 0, -.05, 1.0, (1., .95, .9))
    gold = mk(232, 15, 6.0, (1, .54, .25), (.13, .18, .42), (.80, .46, .26), (1.5, .62, .20), (.50, .34, .26), 3200, 0, .55, .05, .85, (1.1, .60, .38))
    night = mk(215, 40, 1.5, (.46, .62, 1.), (.010, .021, .066), (.034, .056, .125), (.05, .07, .13), (.010, .018, .042), 3600, 1., 1., .75, 1.0, (.030, .042, .085))
    blue = mk(98, -2, .30, (.6, .66, 1.), (.030, .060, .17), (.34, .23, .26), (.95, .42, .20), (.12, .12, .19), 3400, .25, .85, .45, .95, (.30, .20, .24))
    rise = mk(126, 13, 5.2, (1, .60, .30), (.11, .20, .44), (.88, .52, .32), (1.7, .78, .28), (.56, .40, .31), 3600, 0, .35, .0, .85, (1.25, .70, .46))
    full = mk(142, 19, 7.6, (1, .70, .42), (.13, .26, .54), (.90, .64, .44), (1.6, .86, .38), (.56, .47, .41), 8000, 0, .12, -.10, .76, (1.2, .82, .60))
    return Y.Light([(0, morn), (T['KATRA_E'], morn), (T['BANG'] + 1, day), (T['CHAR'], day), (T['CHAR'] + 1.5, noon), (T['WAS_E'], noon), (T['ARDH'] + .9, gold), (T['IN1'] + 1.5, gold), (T['IN1'] + 2.2, night), (T['FORG'] - .5, night), (T['FORG'], blue), (T['FORGIVE'], blue), (T['SHE'] + .5, rise), (T['LAST_E'] + 1., full), (T['END'] + 5, full)])


class Film:
    def __init__(s, B):
        s.B = B; T = s.T = B.T; W = s.W = B.lay_out(); s.I = json.loads(bpy.context.scene['W_']); s.sc = core.sc = bpy.context.scene; s.L = light(T); s.lamps = np.array(s.sc['lamps']).reshape(-1, 4); s.cb = np.array(s.sc['cable']).reshape(-1, 3); s.O = bpy.data.objects; s.me = bpy.data.meshes
        s.maa, s.bhai = s.O['maa'], s.O['bhai']; F = object.__new__(Y.Yatris); F.W = W; F.F = []; r = random.Random(3); s.Y = F; s.crowd(); s.town = [(o, np.array(o.matrix_world.translation)) for c in ('town', 'posts', 'ardh', 'bhaw') for o in bpy.data.collections[c].objects]; s.still = [(o, np.array(o.location)) for o in bpy.data.collections['yatris'].objects if o.name.startswith('still')]
        def sp(n): q = object.__new__(Y.Sprites); q.o = s.O[n]; q.n = len(q.o.data.polygons); return q
        s.glow, s.motes, s.beams, s.spray = sp('glow'), sp('motes'), sp('beams'), sp('spray'); s.line = s.O['maaline']; s.rng = np.random.default_rng(4); s.R = s.rng.normal(size=(1500, 3)); s.U = s.rng.uniform(size=(1500, 4)); cd = bpy.data.cameras.new('cam'); cd.sensor_width = 36; cd.sensor_fit = 'AUTO'; cd.clip_start = .08; cd.clip_end = 60000; s.cam = bpy.data.objects.new('cam', cd); s.sc.collection.objects.link(s.cam); s.sc.camera = s.cam
        s.C1 = s.curve(3000., -3000., 1); s.C2 = s.curve(3000., -3400., 2); s.route(); s.stops = [W.T[W.ub], a3(*W.shrine, W.T[W.uc, 2]), a3(*(W.T[W.ua, :2] + W.gu * 11), W.T[W.ua, 2]), a3(*(W.plaza + W.gb * 15), W.pz), a3(*W.bh, W.bz)]
    def curve(s, x, y, k):
        if k == 1: v = np.linspace(0, 1, 170); return np.stack([1.5 * np.sin(v * 7.) * (.3 + v), v * 34, .7 * np.sin(v * 5.) - .2 * v], -1) + a3(x, y, 500)
        v = np.linspace(0, 1, 150); return np.stack([.5 * np.sin(v * 4.), v * 19, 0 * v], -1) + a3(x, y, 500)
    def crowd(s):          # the same draw as yatra.Yatris made when building
        W = s.W; r = random.Random(3); dense = ((W.ub - 40, W.ub + 40, 22), (W.ua - 60, W.ua + 70, 60), (W.ua + 90, W.ua + 260, 90), (W.uh - 90, W.uh, 50), (W.n - 120, W.n - 30, 26)); n = 400
        for i in range(n + sum(d[2] for d in dense)):
            if i < n: u = 20 + (i + r.random()) / n * (W.n - 40)
            else:
                q = i - n
                for a, b, k in dense:
                    if q < k: u = r.uniform(a, b); break
                    q -= k
            up = r.random() < .82; o = s.O['yatri%d' % i]; r.uniform(.93, 1.06); s.Y.F.append((o, r.choice(Y.WHO), u, (.95 if up else -1.05) * r.uniform(.85, 1.2), (r.uniform(.2, 1.9) if up else r.uniform(-1.9, -.5)), r.random()))

    # ---------------------------------------------------------------- the path of the eye
    def route(s):
        T, W, I = s.T, s.W, s.I; at = W.at; K = []; k = lambda t, p, q, L=24: K.append((t, np.array(p, float), np.array(q, float), L)); uh, ub, uc, ua, ue = W.uh, W.ub, W.uc, W.ua, W.ue
        # 1 the whole mountain, then down into the bazaar
        k(0, (-268, -1035, 575), (48, 175, 246), 27.5); k(2.6, (-272, -1000, 552), (44, 175, 240), 27.5); k(4.9, (-296, -905, 470), (16, 120, 195), 26.5); k(T['KATRA'] - .40, at(228, -4, 74), at(330, 0, 6), 24); k(T['KATRA'] + .45, at(270, .3, 12), at(330, 0, 3), 23)
        s.cu = ([0, T['KATRA'] + .45, T['KATRA'] + 1.3, T['BHAIRON'] + .5, T['WALKED'] + .3, T['HE'] - .1, T['KATRA_E'] - .05], [270, 270, 289, 303, 321, 340, 362])
        for x in np.arange(T['KATRA'] + 1.3, T['KATRA_E'] + .05, .36): u_ = float(np.interp(x, *s.cu)); k(x, at(u_, .15 + .85 * ss((x - 11.9) / .7) * (1 - ss((x - 12.8) / .45)), np.interp(x, [8, 9.5, 12.4, 13.3], [3.4, 2.6, 2.6, 3.9])), at(u_ + 13, -.1, np.interp(x, [8, 9.5, 12.4, 13.3], [2.3, 2.1, 2.2, 4.4])), 24)          # hold to the middle of the street as it bends
        # 2 Banganga
        k(T['KATRA_E'] + .14, at(375, 0, 7.5), at(393, 0, 6.5), 23); k(T['KATRA_E'] + .30, at(386, 0, 13.5), at(408, 0, 7.5), 23); k(T['KATRA_E'] + .46, at(uh + 6, 0, 19), at(uh + 40, 0, 7), 23)
        c, st = W.T[ub], a3(*I['spring']); nb = W.side[ub] * I['bs']; d2 = np.array((-nb[1], nb[0])); d2 = d2 * np.sign((d2 * W.dir(ub)[:2]).sum()); loc = lambda x, y, z: c + a3(*(d2 * x + nb * y), z); s.loc = loc
        k(T['BANG'] - .12, at(uh + 62, 1, 21), at(uh + 150, 0, 6), 22); k(T['BANG'] + .28, at(uh + 142, -2, 25), at(uh + 236, 6, 2), 22); k(T['BANG'] + .75, loc(-27, -6, 11), loc(0, 6, 0), 23); k(T['THIRSTY'] - .1, loc(-12.5, -5.2, 5.6), loc(0, 6.5, -.6), 24); k(T['ARROW'] - .1, loc(-7.5, -4.6, 4.3), loc(0, 7., -.8), 25); k(T['WATER'] + .1, loc(-4.6, -1.5, 3.7), loc(.4, 10., -1.2), 25); k(T['BANG_E'] + .15, loc(-1.5, .2, 3.6), loc(.8, 11, -.6), 25)
        # 3 Charan Paduka: her feet, her turn, what she saw
        ft = a3(*I['feet']); f = W.T[uc, :2] - W.shrine; f /= np.hypot(*f); r2 = np.array((-f[1], f[0])); r2 = r2 * np.sign((r2 * -W.dir(uc)[:2]).sum()); lo = lambda x, y, z: ft + a3(*(r2 * x + f * y), z); s.lo = lo; m = lo(0, -.75, 0); s.maaC = lo(0, 1.9, -.99)
        s.maaC = lo(0, 1.65, -.98); eye = lo(1.35, 3.35, 1.95); s.uB = uc - 14
        for q in range(12, 25):          # the furthest place down the road that she can see
            b_ = W.at(uc - q, .2, .2); L_ = eye + (b_ - eye) * np.linspace(.12, .96, 60)[:, None]
            if (L_[:, 2] - W.h(L_[:, 0], L_[:, 1]) > .15).all(): s.uB = uc - q
        print('Bhairon stands', uc - s.uB, 'back'); s.bC = W.at(s.uB - .1, .1, .1); bh = s.bC + a3(0, 0, 1.15)
        k(T['BANG_E'] + .75, loc(14, 20, 36), ft, 22); k(T['CHAR'] + .25, lo(-3.0, 13, 6.5), lo(0, 0, .8), 23); k(T['CHAR'] + 1.0, lo(-1.7, 4.4, 2.4), lo(0, .2, .1), 24); k(T['CHAR'] + 1.7, lo(-1.8, .9, 1.7), lo(.1, .1, .05), 24); k(T['TURNED'] + .55, lo(-1.9, -1.15, 1.55), lo(.25, 2.4, 1.15), 26); k(T['COMING'] - .1, lo(-1.2, -.7, 1.65), lo(1.4, 3.2, 1.1), 27)
        k(T['WAS'] - .22, lo(.95, 2.5, 1.85), bh, 32); k(T['WAS'] + .16, eye, bh, 84); k(T['WAS_E'] + .06, eye, bh, 150); k(T['WAS_E'] + .20, eye + a3(0, 0, .05), bh, 150)
        # 4 up the switchbacks to the cave of nine months
        g = W.gu; e = W.T[ua, :2] + g * 11.; al = W.dir(ua)[:2] / np.hypot(*W.dir(ua)[:2]); mo = lambda x, y, z: a3(*(e + al * x - g * y), W.T[ua, 2] + z); tA = T['ARDH'] + .85
        k(T['WAS_E'] + .40, eye + a3(0, 0, 40), mo(0, 0, 2), 26)          # straight up out of the trees first
        k(T['WAS_E'] + .68, W.T[uc] + a3(-6, -34, 84), mo(0, 0, 2), 26); k(T['ARDH'] + .15, mo(10, 118, 34), mo(0, 0, 4), 25); k(tA, mo(-5, 34, 11), mo(0, 0, 3.0), 24); k(T['CAVE'], mo(-1.6, 13, 3.6), mo(0, -2, 1.9), 23); k(T['IN1'] - .12, mo(0, 2.6, 1.7), mo(0, -6, 1.6), 23); s.mo = mo; k(T['IN1'] - .04, mo(0, .3, 1.65), mo(0, -8, 1.6), 23)
        s.K1 = K; K = []; k = lambda t, p, q, L=24: K.append((t, np.array(p, float), np.array(q, float), L)); C = s.C1; c1 = lambda v, z=-.35: C[int(v * 169)] + a3(0, 0, z); t0, t1 = T['IN1'], T['OUT1']; tm = T['CRAWL'] - .3
        k(t0 - .3, c1(.02), c1(.14), 19); k(t0 + .5, c1(.15), c1(.33), 19); k(t0 + 1.1, c1(.235, -.25), c1(.43, -.1), 21); k(tm, c1(.30, -.2), c1(.45, -.1), 22); k(tm + .75, c1(.47, .55), c1(.62, -.3), 20); k(tm + 1.6, c1(.62, -.55), c1(.76, -.5), 18); k(t1 - .75, c1(.76, -.6), c1(.88, -.4), 18); k(t1 + .1, c1(.95, -.3), c1(.995, -.1), 19); s.K2 = K
        # 5 the night climb
        K = []; k = lambda t, p, q, L=24: K.append((t, np.array(p, float), np.array(q, float), L)); u0 = ua + 96
        k(t1 - .1, at(u0 - 18, .4, 1.6), at(u0 + 12, .5, 1.7), 24); k(T['TIRED'] + .5, at(u0 + 2, .2, 2.0), at(u0 + 30, .4, 2.2), 24); k(T['SO'], at(u0 + 22, -.6, 2.5), at(u0 + 60, .2, 3.2), 24); k(T['JAI'] - .05, at(u0 + 44, -.9, 3.0), at(u0 + 84, 0, 4.0), 24); k(T['JAI'] + .75, at(u0 + 72, 0, 4.6), at(u0 + 130, 0, 8), 23); un = W.n - u0; k(T['JAI'] + 1.12, at(u0 + .13 * un, 0, 60), at(u0 + .185 * un, 0, 6), 22); k(T['JAI'] + 1.50, at(u0 + .33 * un, 0, 88), at(u0 + .415 * un, 0, 6), 22); k(T['JAI'] + 1.88, at(u0 + .58 * un, 0, 92), at(u0 + .76 * un, 0, 4), 22)
        g = W.gb; pc = W.plaza; ab = np.array((-g[1], g[0])); pz = W.pz; co = lambda x, y, z: a3(*(pc + ab * x + g * y), pz + z); s.co = co
        k(T['BHAW'] + .32, co(20, -88, 52), co(0, 6, 3), 24); k(T['BHAW'] + 1.15, co(9, -26, 10), co(0, 8, 2.6), 25); k(T['STOPPED'], co(3.0, -10.4, 3.2), co(-.2, 7, 2.0), 27); k(T['TURN2'], co(2.3, -8.4, 2.4), co(-.8, 7, 1.7), 29); k(T['CUT'], co(1.9, -7.4, 2.1), co(-1.2, 7, 1.7), 30); k(T['STRIKE'], co(1.7, -6.8, 1.9), co(-1.4, 6, 1.7), 31); k(T['STRIKE'] + .55, co(1.6, -6.5, 1.9), co(-.6, 3, 2.3), 32)
        hl = a3(*W.bh, W.bz + 6); k(T['STRIKE'] + 1.05, co(3, -5, 5.6), a3(*(W.plaza * .5 + W.bh * .5), W.bz - 22), 28); k(T['HILL'], co(4, -4, 8.5), hl, 33); k(T['FELL_E'] - .5, co(5, -1, 9.), hl, 40); k(T['FELL_E'] + .25, co(1.5, 5, 2.8), co(0, 24, 2.2), 26); k(T['IN2'] - .15, co(0, 12.6, 1.8), co(0, 22, 1.8), 25); k(T['IN2'] - .02, co(0, 14.8, 1.8), co(0, 24, 1.8), 25); s.K3 = K
        # 6 the three pindis
        K = []; k = lambda t, p, q, L=24: K.append((t, np.array(p, float), np.array(q, float), L)); C = s.C2; c2 = lambda v, z=0.: C[int(v * 149)] + a3(0, 0, z); al_ = a3(*I['alt'])
        k(T['IN2'] - .3, c2(.06, -.1), c2(.4), 20); k(T['IN2'] + .9, c2(.27, -.15), al_ + a3(0, 0, .2), 21); k(T['STATUE'] + .1, c2(.42, .05), al_ + a3(0, 0, .15), 23); k(T['THREE'], al_ + a3(.25, -4.8, .55), al_ + a3(0, 0, .12), 25); k(T['KALI'] + .2, al_ + a3(.50, -3.3, .42), al_ + a3(.55, 0, .08), 27); k(T['LAKSHMI'] + .2, al_ + a3(.05, -3.1, .40), al_ + a3(0, 0, .10), 27); k(T['SARAS'] + .2, al_ + a3(-.40, -3.2, .42), al_ + a3(-.55, 0, .08), 27); k(T['OUT2'] + .2, al_ + a3(0, -3.9, .55), al_ + a3(0, 0, .15), 26); s.K4 = K
        # 7 up to the hill, dawn, and the whole road below
        K = []; k = lambda t, p, q, L=24: K.append((t, np.array(p, float), np.array(q, float), L)); y = I['byaw']; fr = np.array((math.sin(y), -math.cos(y))); rt = np.array((-fr[1], fr[0])); bb = lambda x, yy, z: a3(*(W.bh + rt * x + fr * yy), W.bz + z); s.bb = bb; o = T['OUT2']
        k(o - .2, co(0, 12, 2.2), hl, 26); k(o + .35, co(-2, -6, 14), hl, 26); k(T['FORG'] + 1.15, bb(16, 62, 22), bb(0, 8, 3), 25); k(T['FORGIVE'] - .2, bb(5.6, 17.6, 1.9), bb(0, 11.3, 1.15), 32); k(T['SHE'], bb(4.6, 16.4, 1.55), bb(0, 11.2, 1.15), 36); k(T['FORG_E'] + .3, bb(4.4, 17.2, 1.7), bb(0, 10.7, 1.6), 32); k(T['LAST'] + .9, bb(-9, 28, 7), bb(0, 2, 7), 25); k(T['LASTW'] + .6, bb(-24, 30, 17), bb(0, 0, 7), 25)
        # the last pull: back to where the reel began
        k(T['LAST_E'] - .45, bb(-42, -6, 34), bb(0, 0, 5), 25); k(T['LAST_E'] + .35, a3(-120, 235, 625), bb(4, 0, -10), 25); k(T['LAST_E'] + 1.35, a3(-238, -560, 640), a3(24, 235, 300), 26.5); k(T['ASK'] + 1.1, a3(-268, -985, 585), a3(46, 178, 248), 27.5); k(T['ASK_E'], a3(-268, -1035, 577), a3(48, 175, 246), 27.5); k(T['END'] + 2, a3(-270, -1090, 582), a3(48, 175, 246), 27.5); s.K5 = K
        ed = dict(end=T['END'] + 2, bank=.6); s.parts = [(-9, T['IN1'], Y.Flight(s.K1, W, floor=1.2, free=((T['KATRA'] + .2, T['KATRA_E'] + .4), (T['THIRSTY'] - .8, T['BANG_E'] + .3), (T['CHAR'] + .7, T['WAS_E'] + .3), (tA + .3, 99)), **ed)), (T['IN1'], T['OUT1'], Y.Flight(s.K2, None, sig=4., **ed)), (T['OUT1'], T['IN2'], Y.Flight(s.K3, W, floor=1.2, free=((0, T['JAI'] + .8), (T['BHAW'] + 1., 99)), **ed)), (T['IN2'], T['OUT2'], Y.Flight(s.K4, None, sig=5., **ed)), (T['OUT2'], 1e9, Y.Flight(s.K5, W, floor=2., free=((T['FORG'] + .9, T['LAST'] + .5),), **ed))]

    # ---------------------------------------------------------------- the figures
    def spirit(s, o, mesh, p, yaw, k=1., alpha=1.):
        on = p is not None and alpha > .01; o.hide_render = bool(not on)
        if not on: return
        o.data = s.me[mesh]; o.location = p; o.rotation_euler = (0, 0, yaw)
        for m in o.data.materials: N = m.node_tree.nodes; N['k'].outputs[0].default_value = k; N['alpha'].outputs[0].default_value = alpha
    def figures(s, t, P):
        T, W, I = s.T, s.W, s.I; f2 = s.B.face; mp = mb = None; mk = bk = 1.; ma = ba = 1.; mm = 'maa_stand'; bm = 'bstand'; my = by = 0.; s.gold = 0.; sc = 1.
        walk = lambda u, sp, ph=0: int(((u / sp + ph) % 1) * 10)
        if t < T['KATRA_E'] + 1.: 
            cu = float(np.interp(t, *s.cu)); lead = np.interp(t, [T['KATRA'] + .9, T['BHAIRON'] + .4, T['WALKED'] + .3, T['HE'] + .2, T['KATRA_E'] + .8], [15, 9.5, 7.2, 8.5, 14]); u = cu + lead + max(0, t - T['KATRA_E'] + .05) * 24; mp = W.at(u, -.35, .10); d = W.dir(u); my = f2(d); mm = 'maa_w%d' % walk(u, 3.2); ma = ss((t - T['KATRA'] - .7) / .5)
            if t < T['WALKED'] - .2: ub_ = 307.5; bm = 'bstand'
            else: ub_ = cu - .4 + 6.6 * ss((t - T['HE'] + .15) / .8) + max(0, t - T['KATRA_E']) * 22; bm = 'bw%d' % walk(ub_, 3.2)
            i = W.dir(ub_); mb = W.at(ub_, 1.0 if t < T['WALKED'] else -.9, .10) if T['BHAIRON'] - .8 < t < T['WALKED'] - .2 or t > T['HE'] - .2 else None; by = f2(i); ba = ss((t - T['BHAIRON'] + .8) / .4)
        elif t < T['BANG_E'] + .6:
            nb = W.side[W.ub] * I['bs']; dp = (W.T[W.ub, 2] - s.W.zs[I['bj']]); mp = s.loc(-.3, W.HALF + 1.1, -.45); my = f2(nb); mm = 'maa_stand' if t < T['ARROW'] - .75 else 'maa_draw' if t < T['ARROW'] + .22 else 'maa_loose' if t < T['WATER'] + .4 else 'maa_stand'
        elif t < T['ARDH']:
            q = (t - T['TURNED']) / .85; mp = s.maaC; dv = s.lo(9, 1.5, 0) - s.lo(0, 1.5, 0); bk_ = s.bC - s.maaC; my = f2(s.lo(0, 9, 0)[:2] - s.lo(0, 0, 0)[:2]); mm = 'maa_stand' if q < 0 else 'maa_back%d' % min(3, int(q * 4)); 
            my += ss((q - .35) / 1.1) * (((f2(bk_[:2]) - my + math.pi) % (2 * math.pi)) - math.pi) * .55
            mb = s.bC; by = f2(W.dir(s.uB)); u = max(0, t - T['WAS'] + .5) * .9; mb = W.at(s.uB - 1. + u, .1, .1); bm = 'bw%d' % walk(u, 2.2); ba = ss((t - T['COMING'] + .7) / .2)
        elif T['IN1'] < t < T['OUT1']: mp = a3(*I['seat']); my = 0.12; mm = 'maa_sit'
        elif T['OUT1'] <= t < T['JAI'] + 1.3: u = s.W.ua + 96 + 34 + 13 * (t - T['OUT1']); mp = W.at(u, -.2, .1); my = f2(W.dir(u)); mm = 'maa_w%d' % walk(u, 2.6); mk = .8
        elif T['BHAW'] - .2 < t < T['FELL_E'] + .4:
            q = ss((t - T['TURN2'] - .10) / .62); y0 = 1.2 + 5.6 * np.clip((t - T['BHAW'] - .2) / (T['STOPPED'] + .2 - T['BHAW'] - .2), 0, 1); mp = s.co(-.5, y0, .10); yg = f2(W.gb); my = yg + math.pi * q; mm = ('maa_w%d' % walk(y0, 1.9)) if t < T['STOPPED'] + .15 else 'maa_stand' if t < T['CUT'] - .1 else 'maa_cut0' if t < T['STRIKE'] - .07 else 'maa_cut1' if t < T['STRIKE'] + .02 else 'maa_cut2'; mk = 1. + 1.6 * math.exp(-max(0, t - T['STRIKE']) * 2.4) * (t > T['STRIKE'] - .05); sc = 1. + .22 * ss((t - T['TURN2'] - .2) / .9)
            yb = -4.5 + 3. * np.clip((t - T['BHAW']) / 2.6, 0, 1); mb = s.co(-.2, yb, .10); by = yg; bm = ('bw%d' % walk(yb, 2.2)) if t < T['STOPPED'] + .5 else 'bstand' if t < T['STRIKE'] else 'bfall'; ba = 1 - ss((t - T['STRIKE'] - .10) / .40)
        elif T['FORG'] + .6 < t < T['LAST_E']:
            mp = s.bb(-.1, 9.9, .16); my = I['byaw']; mm = 'maa_bless' if t > T['FORGIVE'] - .3 else 'maa_stand'; mb = s.bb(.1, 12.4, .16); by = I['byaw'] + math.pi; bm = 'bkneel'; s.gold = ss((t - T['SHE'] - .02) / .55); ba = ma = 1 - ss((t - T['LAST'] - .35) / .7)
        gm, dm = bpy.data.materials['bhai_gold'], bpy.data.materials['bhai_dark']; m = gm if s.gold > .5 else dm; w = s.me[bm]; [w.materials.__setitem__(i, m) for i in range(len(w.materials)) if w.materials[i] != m]; s.spirit(s.bhai, bm, mb, by, 1. if s.gold <= .5 else .2 + .9 * s.gold, ba); s.spirit(s.maa, mm, mp, my, mk * .85, ma); s.maa.scale = (sc,) * 3; s.mp = None if mp is None or ma < .02 else np.array(mp, float); s.mb = None if mb is None or ba < .02 else np.array(mb, float); s.ma, s.ba = ma, ba; L = s.O['maalight']; nt = float(s.L.get('lamps', t)[0]) if not s.cave else 1.; L.location = (0, 0, -50) if s.mp is None else tuple(s.mp + a3(0, 0, 1.6)); L.data.energy = 0 if s.mp is None else (60 + 170 * nt) * ma * mk * (.16 if s.cave else 1.)

    # ---------------------------------------------------------------- everything that glows
    def sparks(s, t, P):
        T, W, I = s.T, s.W, s.I; G, B, H = [], [], []; spr = None; add = lambda p, z, c: G.append((*p, z, *c)); day = 1 - float(s.L.get('stars', t)[0]); lk = float(s.L.get('lamps', t)[0]); ev = 2. ** -float(s.L.get('ev', t)[0]); R, U = s.R, s.U
        if not s.cave and lk > .3:
            d = np.linalg.norm(s.lamps[:, :3] - P, axis=1); z = np.clip(.60 + d * .0085, .60, 9.); b = .55 * lk * np.clip(d / 30, .16, 1.) * np.clip((d - 4) / 5, 0, 1); [add((q[0], q[1], q[2] + 4.1), a, (b_ * 1., b_ * .56, b_ * .20)) for q, a, b_, dd in zip(s.lamps, z, b, d) if dd < 2600]
        if s.cave: [add(p, .30 + .02 * math.sin(t * 23 + i * 2.1), (1.5, .62, .16)) for i, p in enumerate(I['flames'])]; [add(a3(*p) + a3(0, 0, .02), .055, (14, 7.5, 2.6)) for p in I['flames']]
        if s.mp is not None:
            k = s.ma * (.42 + .5 * lk) * (.55 if s.cave else 1.); bk = s.mp - P; bk[2] = 0; dd = max(np.linalg.norm(bk), 1e-3); bk = bk / dd * .75; k *= float(np.clip((dd - .8) / 2.4, .25, 1))          # the halo stands behind her, or its card cuts her in two
            add(s.mp + bk + a3(0, 0, 1.0), 2.5, (k * .85, k * .42, k * .11)); add(s.mp + bk + a3(0, 0, 1.1), 1.2, (k * .7, k * .42, k * .16))
        if s.mp is not None:            # gold dust round her, left behind as she walks
            n = 90; life = (U[:n, 0] + t * (.25 + .3 * U[:n, 1])) % 1; q = s.mp + np.c_[R[:n, 0] * .42, R[:n, 1] * .42, .2 + 1.7 * U[:n, 2] + life * 1.2]; a = np.sin(life * math.pi) * s.ma * (1.2 if day > .5 else 2.4); [H.append((*q[i], .009 + .015 * U[i, 3], a[i] * 2.4, a[i] * 1.35, a[i] * .42)) for i in range(n)]
        if s.mb is not None and s.gold < .5:   # and ash round him
            n = 60; life = (U[200:200 + n, 0] + t * .45) % 1; q = s.mb + np.c_[R[200:200 + n, 0] * .4, R[200:200 + n, 1] * .4, .1 + 1.5 * U[200:200 + n, 2] + life * .9]; a = np.sin(life * math.pi) * s.ba; [H.append((*q[i], .018, a[i] * 1.6, a[i] * .22, a[i] * .05)) for i in range(n)]
        # the hook: a light runs up the road and each stop answers
        hk = t < T['KATRA'] + .2
        if hk:
            h = (W.uh - 140) + (W.n - W.uh + 140) * ss((t + .75) / 3.7); Y.set_line(s.line, h, 0, 3.4 * (1 - ss((t - T['HOOK_E'] + .5) / .6))); q = W.at(min(h, W.n - 4), 0, 3); add(q, 26, (1.6, .95, .34)); add(q, 8, (5, 3.4, 1.6))
        elif t > T['LAST_E']: h = W.n - (W.n - W.uh + 130) * ss((t - T['LAST_E'] - .4) / 3.6); s.line.hide_render = False; Y.set_line(s.line, W.n + 50, h, 2.6 * ss((t - T['LAST_E'] - .2) / .6))
        else: s.line.hide_render = True
        if hk or t > T['LAST_E']:
            for i, p in enumerate(s.stops):
                u_ = (W.ub, W.uc, W.ua, W.ue, W.n)[i]; k = ss((t - .35 - .52 * i) / .35) if hk else ss((t - T['LAST_E'] - .3 - .42 * (4 - i)) / .4); k *= (1 - ss((t - T['HOOK_E'] + .4) / .5)) if hk else 1.
                if k <= 0: continue
                z = (210. if i == 3 else 70.) if hk or t > T['LAST_E'] + .8 else 26.; B.append((*(np.array(p) + a3(0, 0, z * .75)), 8. if hk or t > T['LAST_E'] + .8 else 3., z, 1.5 * k, .84 * k, .28 * k)); add(np.array(p) + a3(0, 0, 4), 22, (1.7 * k, .95 * k, .32 * k)); add(np.array(p) + a3(0, 0, 4), 7, (4 * k, 2.8 * k, 1.3 * k))
        # the arrow and the spring
        ta, tw = T['ARROW'] + .22, T['WATER'] - .28
        if T['ARROW'] - .75 < t < T['BANG_E'] + 1.3:
            sp = a3(*I['spring']); a = s.mp + a3(0, 0, 1.45) + (sp - s.mp) * .1 if s.mp is not None else sp; q = np.clip((t - ta) / (tw - ta), 0, 1); q = q ** 1.6
            if t < tw: k = ss((t - T['ARROW'] + .75) / .8); p = a + (sp - a) * q + a3(0, 0, 1.2 * math.sin(q * math.pi)); add(p, .9, (1.7 * k, 1. * k, .35 * k)); add(p, .25, (9 * k, 7 * k, 4 * k)); [add(p - (sp - a) * .02 * j * (q > 0), .34 - .02 * j, (2.4 * k * (1 - j / 12), 1.3 * k * (1 - j / 12), .4 * k)) for j in range(1, 12)]
            else:
                e = t - tw; k = math.exp(-e * 3.2); add(sp, 5.5, (2.2 * k, 1.9 * k, 1.4 * k)); n = 1150; nb = W.side[W.ub] * I['bs']; age = e - U[:n, 0] * 1.1; cyc = np.where(age > 0, age % 1.1, -1); th = U[:n, 1] * 6.283; sd = (.25 + 1.75 * U[:n, 2] ** 1.5) * (1 + .7 * k); vz = (5.0 + 3.6 * (1 - U[:n, 2]) * (.6 + .4 * U[:n, 3])) * (.7 + .5 * ss(e / .25)); vx, vy = np.cos(th) * sd - nb[0] * 1.5, np.sin(th) * sd - nb[1] * 1.5
                q = sp + np.c_[vx * cyc, vy * cyc, vz * cyc - 5.6 * cyc ** 2]; w = np.where((cyc > 0) & (q[:, 2] > sp[2] - 1.9))[0]; vel = np.c_[vx, vy, vz - 11.2 * cyc] + 1e-3; sl = np.linalg.norm(vel, axis=1); gl = (.10 + .30 * U[:n, 3] ** 3) * np.clip(1.3 - cyc, .15, 1); spr = (q[w], np.c_[.030 + .045 * cyc[w] + .03 * U[w, 3], .06 + .040 * sl[w]], np.c_[gl[w] * .86, gl[w] * .97, gl[w] * 1.03], vel[w] / sl[w][:, None])
                for i in range(34): c_ = (e * .9 + U[i, 0]) % 1; add(sp + a3(R[i, 0] * .35 - nb[0] * 1.3 * c_, R[i, 1] * .35 - nb[1] * 1.3 * c_, 3.0 * math.sin(c_ * 2.6) - .4), .45 + .75 * c_, tuple(np.array((.15, .175, .19)) * (1 - c_) * ss(e / .3)))
        if T['CHAR'] - .5 < t < T['WAS_E'] + .6: k = .5 + .15 * math.sin(t * 5); add(a3(*I['feet']) + a3(0, 0, .05), 1.5, (k * .8, k * .42, k * .10))
        # the stroke, his embers, the head that flies to the hill
        ts = T['STRIKE']
        if ts - .10 < t < ts + 1.5:
            e = t - ts; pv = s.co(-.45, 6.6, 1.65); n = 240; hd = -.6 + 3.9 * np.clip((e + .10) / .16, 0, 1); g_, ab = W.gb, np.array((-W.gb[1], W.gb[0]))
            for j in range(n):
                q = j / (n - 1); an = -.6 + q * 3.9
                if an <= hd: rr = 7.2; k = math.exp(-max(0, e) * 5.5) * (.35 + .65 * q); p = s.co(3.9 - 8.6 * q, -1.25 + 13. * (q - .5) ** 2, 3.0 - 2.75 * q); tp = math.sin(q * math.pi) ** .7; add(p, .34 * tp + .02, (.9 * k, .46 * k, .13 * k)); add(p, .085 * tp + .01, (12 * k, 9 * k, 5 * k))
            if e > 0: n = 420; q = s.co(-.2, -1.5, 1.2) + np.c_[R[300:300 + n] * a3(.25, .25, .5)] + np.c_[R[600:600 + n, :2] * 2.4 * e, (1.2 + 2.2 * U[:n, 1]) * e]; a = np.clip(1.4 - e / (.5 + U[:n, 0]), 0, 1); [H.append((*q[i], .03 + .03 * U[i, 2], 7 * a[i], 2.2 * a[i], .4 * a[i])) for i in range(n)]
        t1, t2 = ts + .42, T['HILL'] + .18
        if t1 < t < T['FELL_E'] + .6:
            a, b = s.co(-.2, -1.5, 2.1), a3(*W.bh, W.bz + 3); fl = lambda q: a + (b - a) * q + a3(0, 0, 46 * math.sin(q * math.pi))
            if t < t2: q = ((t - t1) / (t2 - t1)) ** 1.25; p = fl(q); z = 1.1 + 5.5 * q; add(p, z * 1.6, (1.9, .72, .16)); add(p, z * .5, (11, 6.5, 2.6)); [add(fl(max(0, q - .006 * j)), z * (1 - j / 34) * .8, (1.5 * (1 - j / 34) ** 2, .5 * (1 - j / 34) ** 2, .10)) for j in range(1, 34)]
            else: e = t - t2; k = math.exp(-e * 2.); add(b, 20 + 40 * (1 - k), (2.4 * k, 1.1 * k, .34 * k)); add(b + a3(0, 0, 2), 9, (1.5, .75, .24)); B.append((*(b + a3(0, 0, 24)), 4., 34, .55, .28, .09))
        if T['SHE'] < t < T['LAST_E'] + .5:
            e = t - T['SHE']; k = math.exp(-e * 2.4); p = s.bb(0, 11.4, 1.2); add(p, 3 + 3 * e, (.50 * k, .27 * k, .09 * k)); n = 420; q0 = np.c_[R[:n, 0] * .5, R[:n, 1] * .5, U[:n, 0] * 1.5]; e2 = max(0, t - T['LAST'] - .1); go = ss((e2 - U[:n, 1] * .9) / 1.7)[:, None]; tg = s.bb(0, -3.4, 13.); q = p + a3(0, 0, -1.) + q0 * (1 + .5 * e); q = q * (1 - go) + (tg + R[:n] * a3(1.6, 1.6, 3.) * (1 - go * .5)) * go + a3(0, 0, 5) * np.sin(go * math.pi); a = ss(e / .4) * (1 - ss((e2 - 2.2) / 1.)); [H.append((*q[i], .018 + .03 * U[i, 2], 3.6 * a, 2.1 * a, .7 * a)) for i in range(n)]
        for sp_, L, w in ((s.glow, G, 1), (s.motes, H, 1)):
            X = np.array(L, float).reshape(-1, 7); sp_.put(X[:, :3], X[:, 3], X[:, 4:] * ev, P)
        s.spray.put(*((spr[0], spr[1], spr[2] * ev, P, spr[3]) if spr else (np.zeros((0, 3)), 1., (0, 0, 0), P)))
        X = np.array(B, float).reshape(-1, 8); s.beams.put(X[:, :3], X[:, 3:5], X[:, 5:] * ev, P)

    def frame(s, t):
        T, W = s.T, s.W; s.cave = 1 if T['IN1'] <= t < T['OUT1'] else 2 if T['IN2'] <= t < T['OUT2'] else 0; fl = next(f for a, b, f in s.parts if a <= t < b); e = t - T['STRIKE']; P, f = fl.put(s.cam, t, .010 * math.exp(-max(0, e) * 5) * (0 < e < 1.) if e > 0 else 0.); s.P = P
        dk = 0.
        for x, a, b in ((T['IN1'], .16, .42), (T['OUT1'], .30, .40), (T['IN2'], .14, .5), (T['OUT2'], .34, .45)): q = (x - t) / a if t < x else (t - x) / b; dk = max(dk, 1 - ss(q)) if q < 1 else dk
        hush = ss((t - T['BHAW'] - 1.2) / 1.2) * (1 - ss((t - T['STRIKE'] - .3) / 1.2)); s.L.set(t, .40 - 9. * dk ** 1.5 - .25 * hush - 1.1 * ss((t - T['WAS'] + .25) / .3) * (1 - ss((t - T['WAS_E'] - .2) / .3))); A_ = Y.air_group().nodes
        if hush > 0 and not s.cave: A_['lamps'].outputs[0].default_value *= 1 - .72 * hush
        if s.cave: s.O['sun'].data.energy = 0; s.sc.world.node_tree.nodes['bg'].inputs[1].default_value = .0; A_['dist'].outputs[0].default_value = 1e6; s.sc.view_settings.exposure = .55 - 9. * dk ** 1.5
        for c, k in (('cave1', 1), ('cave2', 2)): bpy.data.collections[c].hide_render = s.cave != k
        for c in ('land', 'town', 'forest', 'posts', 'bang', 'char', 'ardh', 'bhaw', 'bhai', 'yatris'): bpy.data.collections[c].hide_render = bool(s.cave)
        for i, o in enumerate([o for o in bpy.data.collections['cave%d' % s.cave].objects if o.type == 'LIGHT'] if s.cave else []):
            q = 1 + .12 * math.sin(t * 17 + i * 1.7) * math.sin(t * 7.3 + i)
            if 'moon' in o.name: n = (t - T['NINE'] + .15) / 1.9 * 9; q = (.45 + .3 * max(0, math.sin(n * math.pi)) ** 1.5) if 0 < n < 9 else .5          # nine moons go by over her
            o.data.energy = o['e'] * q
        o = s.O['cave_torch']; o.data.energy = 0. if not s.cave else 7. if s.cave == 1 else 5.; o.location = tuple(P + np.array(f) * .5 + a3(.15, 0, .25)) if s.cave else (0, 0, -50)
        bpy.data.materials['water'].node_tree.nodes['time'].outputs[0].default_value = t * 2.2; s.figures(t, P)
        if not s.cave:
            fr = np.array(f)
            for o, q in s.town:          # in the street, only the houses in view
                e_ = q - P; d_ = np.linalg.norm(e_); h_ = bool(T['KATRA'] + .6 < t < T['LAST_E'] and (d_ > 420 or (d_ > 45 and e_ @ fr < d_ * .3)))
                if o.hide_render != h_: o.hide_render = h_
            for o, q in s.still:
                h_ = bool(np.linalg.norm(q - P) > 170)
                if o.hide_render != h_: o.hide_render = h_
            far = (150 if t < T['JAI'] + .9 or t > T['BHAW'] else 60) if 5 < t < T['LAST_E'] + .4 else 0; gone = [(W.n - 46, W.n + 9)] if T['BHAW'] - .5 < t < T['FELL_E'] + 1 else [(W.uc - 44, W.uc + 7)] if T['CHAR'] < t < T['ARDH'] else []; s.Y.put(t, P, far, gone); Y.lod(P, 95., 1900., f); near = np.linalg.norm(P - s.stops[4]) < 420
            for i in range(3): s.O['cabin%d' % i].location = s.cb[0] + (s.cb[-1] - s.cb[0]) * 0 + a3(*[np.interp((8 + i * 11 + t * .22 * (1 if i % 2 else -1)) % 39, np.arange(40), s.cb[:, j]) for j in range(3)])
        s.cheer(t); s.sparks(t, P)
    def cheer(s, t):
        """At "Jai Mata Di" the walkers near the eye throw up their arms."""
        T = s.T; k = T['JAI'] - .12 < t < T['JAI'] + 1.6
        if not k: return
        for i, (o, who, u0, v, lane, ph) in enumerate(s.Y.F):
            if o.hide_render: continue
            if (np.linalg.norm(np.array(o.location) - s.P) < 120) and i % 5: o.data = s.me['%s_cheer%d' % (who, int(t * 5 + ph * 2) % 2)]


def main(B):
    T = B.T; sc = core.sc = bpy.context.scene; F = Film(B); ee = sc.eevee
    for k, v in (('taa_render_samples', int(A.get('spp', 20))), ('use_raytracing', True), ('use_shadows', True), ('use_fast_gi', True), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('shadow_pool_size', '512')):
        try: setattr(ee, k, v)
        except Exception as e: print('opt', k, e)
    if 'wb' in A: sc.render.engine = 'BLENDER_WORKBENCH'; sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'MATERIAL'; sc.display.shading.show_shadows = False; sc.display.render_aa = 'OFF'; sc.display.shading.show_object_outline = False
    sc.world.sun_threshold = 0; sc.world.use_sun_shadow = False; bpy.data.objects['sun'].data.shadow_maximum_resolution = .03          # the sky's own hidden sun cost two thirds of every frame
    sc.render.resolution_percentage = int(A.get('pct', 100)); sc.render.use_motion_blur = 'mb' in A; sc.render.motion_blur_shutter = .55; sc.view_settings.look = A.get('look', 'AgX - Punchy'); sc.render.use_persistent_data = True
    def warp(t):          # --warp=a,b,x: the opening glide slowed to make room for a line (the same curve as plateT in vaishno_tl.js)
        if 'warp' not in A: return t
        a, b, x = map(float, A['warp'].split(',')); v = min(1., max(0., (t - a) / (b - a))); r = .15; k = 1 / (1 - r); return t - x * (k * v * v / (2 * r) if v < r else 1 - k * (1 - v) ** 2 / (2 * r) if v > 1 - r else k * (v - r / 2))
    bpy.app.handlers.frame_change_pre.clear(); bpy.app.handlers.frame_change_pre.append(lambda s_, *_: F.frame(warp((s_.frame_current - 1 + s_.frame_subframe) / core.FPS)))
    if A.get('dbgcam'):
        v = [float(x) for x in A['dbgcam'].split(',')]; put = Y.Flight.put
        def fix(self, cam, t, shake=0.): P, Q = V(v[:3]), V(v[3:6]); f = (Q - P).normalized(); cam.location = P; cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = f.to_track_quat('-Z', 'Y'); cam.data.lens = v[6] if len(v) > 6 else 24; return np.array(P), f
        Y.Flight.put = fix
    if 'track' in A:          # where the stops, the pindis and the point of flight land on screen, per frame -> src/scenes/vaishno_track.js
        from bpy_extras.object_utils import world_to_camera_view as wv
        P0 = [np.array(p, float) for p in F.stops]; hi = (46, 46, 46, 190, 46); al = np.array(F.I['alt']); pts = {k: P0[i] + a3(0, 0, hi[i]) for i, k in enumerate(('bang', 'char', 'ardh', 'bhaw', 'bhai'))}; pts.update(kali=al + a3(.98, 0, .92), laks=al + a3(0, 0, 1.0), sara=al + a3(-.98, 0, .92)); out = {k: [] for k in (*pts, 'cam', 'pan')}; last = None
        for f in range(1, core.F(T['CARD'] + .5) + 1):
            t = (f - 1) / core.FPS; fl = next(x for a_, b_, x in F.parts if a_ <= t < b_); P, Q = fl.put(F.cam, t); bpy.context.view_layer.update(); g_ = lambda p: (lambda v: [round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), round(v.z, 1)])(wv(sc, F.cam, V(p)))
            for k, p in pts.items(): out[k].append(g_(p))
            v = P - fl.at(t - 1 / 24)[0]; sp = float(np.linalg.norm(v)); al_ = 6. if t < 6.4 or t > T['LAST_E'] else 1.; c = g_(P + v / max(sp, 1e-6) * 50) if sp > .05 else [540, 960, 1]
            if c[2] < 5: c = [540, 960, 1]
            M = np.array(F.cam.matrix_world.to_3x3()); fw = -M[:, 2]; px = F.cam.data.lens / 36 * 1920          # how far the picture slides in one frame when the camera turns
            if last is not None and last[0] is fl: q = M.T @ last[1]; out['pan'].append([round(math.atan2(q[0], max(-q[2], 1e-3)) * px), round(-math.atan2(q[1], max(-q[2], 1e-3)) * px)])
            else: out['pan'].append([0, 0])
            last = (fl, fw)
            out['cam'].append([round(sp / al_, 2), max(-600, min(1700, c[0])), max(-600, min(2500, c[1]))])
        open(os.path.join(core.ROOT, 'out/vaishno_bl/track_raw.js'), 'w').write('// written by blender --track: screen positions per frame [x, y, depth]; cam: [speed, x, y of the point of flight]\nconst TRACK = %s;\n' % json.dumps(out)); print('TRACK written', len(out['cam'])); return
    core.run('out/vaishno_plates', T['CARD'] + .6, None)
