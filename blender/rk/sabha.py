"""A royal hall (sabha) in macro units (1 = 10 cm). court(...): by day, white marble under a blue sky (what reel/ramayan-objects uses).
hall(...): the same place at sunrise: fluted pillars with lotus capitals and gold bands, a great round
window ringed with gold lotus petals that sits behind the hero like a halo, a polished floor that mirrors, rows of oil lamps,
petals, sun shafts through haze. Blue shadow against gold light. hall(...) builds it and returns a per-frame fn(t)."""
import math, random, bpy, numpy as np
from mathutils import Vector
from . import core, mats, macro as M
from .macro import NT
V = Vector


def pillar(name, loc, g, stone, gold, z0=-8.8, top=22., r=1.35, flutes=20):
    """One pillar: a lotus foot, a fluted shaft, gold bands, a lotus capital."""
    segs = flutes * 6; a = np.arange(segs) * 2 * np.pi / segs; fl = 1 - .075 * np.abs(np.cos(a * flutes / 2)) ** 3
    prof = [(1.75, 0, 0), (1.75, .5, 0), (1.62, .62, 0), (1.50, .9, 0), (1.72, 1.25, 0), (1.62, 1.6, 0), (1.22, 1.85, 0), (1.10, 2.1, 1), (1.02, 8.0, 1), (.98, 14.0, 1), (1.0, 14.3, 0), (1.25, 14.7, 0), (1.75, 15.6, 0), (2.1, 16.6, 0), (2.1, 17.2, 0), (1.5, 17.3, 0), (1.4, top - z0, 0)]
    P = np.array([[(r * q * (fl[j] if f else 1) * math.cos(a[j]), r * q * (fl[j] if f else 1) * math.sin(a[j]), z) for j in range(segs)] for q, z, f in prof]).reshape(-1, 3)
    Q = [(k * segs + i, k * segs + (i + 1) % segs, (k + 1) * segs + (i + 1) % segs, (k + 1) * segs + i) for k in range(len(prof) - 1) for i in range(segs)]
    me = bpy.data.meshes.new(name); me.from_pydata(P.tolist(), [], Q); me.materials.append(stone); me.polygons.foreach_set('use_smooth', [True] * len(Q)); o = bpy.data.objects.new(name, me); o.location = (loc[0], loc[1], z0); M.link(o, g)
    try: me.set_sharp_from_angle(angle=math.radians(38))
    except Exception: pass
    ring = lambda q, z, h: core.lathe(name + 'b', [(r * q, z), (r * q * 1.06, z + h * .15), (r * q * 1.02, z + h * .3), (r * q * 1.08, z + h * .5), (r * q * 1.02, z + h * .7), (r * q * 1.06, z + h * .85), (r * q, z + h)], gold, g, loc=(loc[0], loc[1], z0), segs=48, part=False)
    for q, z, h in ((1.12, 2.0, .45), (1.06, 6.6, .30), (1.06, 7.1, .30), (1.03, 12.6, .7)): ring(q, z, h)
    n = 14; S = M.Swarm(name + 'lp', *M.petal_mesh(1.5 * r, .34 * r, -.5, .32, 8, 5), n * 2, gold if False else stone, g); k = np.arange(n * 2); b = k * 2 * np.pi / n + (k >= n) * np.pi / n
    S.put(np.stack([loc[0] + r * 1.02 * np.cos(b), loc[1] + r * 1.02 * np.sin(b), np.where(k < n, z0 + 14.5, z0 + 14.9)], -1), np.stack([0 * b, np.full(2 * n, -1.05), b], -1)); return o


def halo_window(cx, y, cz, R, g, gold, wall, glow=3.4, petals=40):
    """A wall with a round window full of sunrise, ringed by gold rails, beads and lotus petals. Returns the glow's strength socket."""
    cu = bpy.data.curves.new('wall', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .8
    def spl(pts): s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); [setattr(s.points[i], 'co', (*p, 0, 1)) for i, p in enumerate(pts)]; s.use_cyclic_u = True
    spl([(-60, -40), (60, -40), (60, 60), (-60, 60)]); spl([(R * math.cos(a), R * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 129)[:-1]])
    o = bpy.data.objects.new('wall', cu); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (cx, y, cz); cu.materials.append(wall); M.link(o, g)
    a = np.linspace(0, 2 * np.pi, 257)[:-1]
    for r, w in ((R, .22), (R * 1.07, .12), (R * 1.32, .20), (R * 1.37, .10)): M.tube('hr', np.stack([cx + r * np.cos(a), 0 * a + y - .85, cz + r * np.sin(a)], -1), w, gold, g, None, True, 12)
    k = np.arange(petals); b = (k + .5) * 2 * np.pi / petals; S = M.Swarm('hp', *M.petal_mesh(R * .25, R * .066, -.6, -.10, 10, 6), petals, mats.principled('leaf_gold', (1., .47, .10), .42, .30), g); S.put(np.stack([cx + R * 1.07 * np.cos(b), 0 * b + y - .85, cz + R * 1.07 * np.sin(b)], -1), np.stack([np.full(petals, np.pi / 2), -b, 0 * b], -1))
    nb = petals * 3; b = np.arange(nb) * 2 * np.pi / nb; S = M.Swarm('hb', *M.ico(R * .012, 2), nb, gold, g); S.put(np.stack([cx + R * 1.035 * np.cos(b), 0 * b + y - 1., cz + R * 1.035 * np.sin(b)], -1), np.zeros((nb, 3)))
    m = bpy.data.materials.new('dawn'); m.use_nodes = True; n = NT(m, True); co = n('TexCoord').outputs['Object']; L = n('VectorMath', {'operation': 'LENGTH'}); n.l(co, L.inputs[0]); mp = n('Mapping', Vector=co); mp.inputs['Scale'].default_value = (.045, .045, .17); z = n('TexNoise', Scale=1.6, Detail=7., Roughness=.6, Vector=mp.outputs[0])
    d = n.m('ADD', n.m('DIVIDE', L.outputs['Value'], R), n.m('MULTIPLY', n.m('SUBTRACT', z.outputs[0], .5), 1.25)); e = n('Emission', Color=n.ramp(d, [(0, (1., .84, .46)), (.16, (1., .70, .26)), (.42, (1., .47, .095)), (.72, (.78, .215, .035)), (1, (.36, .070, .025))])); sn = n.rng(L.outputs['Value'], R * .10, R * .34, 3.4, 0.); e.inputs['Strength'].default_value = glow; n.l(n.m('ADD', glow, sn), e.inputs['Strength']); n.l(e.outputs[0], n('OutputMaterial').inputs[0])
    s = core.box('dawn', (cx, y + 6, cz), (R * 3.2, .1, R * 3.2), m, g, part=False); return e.inputs['Strength']


class Lamps:
    """Little brass oil lamps on the floor: bodies in one mesh, flames in another that flicker; blow(k) leans and shrinks them."""
    def __init__(s, P, g, brass, size=.42, seed=3):
        r = np.random.RandomState(seed); s.P = np.asarray(P, np.float32); s.n = len(P); s.sz = size * (.85 + .3 * r.rand(s.n)); s.w = r.rand(s.n, 3) * 6.28
        B = M.Swarm('lampb', *M.lathe_arr([(0, 0), (.42, 0), (.46, .07), (.24, .14), (.20, .26), (.34, .36), (.86, .56), (1., .72), (.94, .74), (.80, .60), (0, .52)], 24), s.n, brass, g); B.put(s.P, np.zeros((s.n, 3)), s.sz)
        fm = bpy.data.materials.new('lflame'); fm.use_nodes = True; n = NT(fm, True); a = n('Attribute'); a.attribute_name = 'col'; e = n('Emission', Color=a.outputs['Color'], Strength=16.); n.l(e.outputs[0], n('OutputMaterial').inputs[0])
        v, f = M.lathe_arr([(0, -.12), (.15, .02), (.20, .18), (.15, .42), (.06, .72), (0, .95)], 12); s.F = M.Swarm('lampf', v, f, s.n, fm, g, np.tile([1., .52, .13], (s.n, 1)), shadow=False)
    def __call__(s, t, blow=0.):
        fl = 1 + .13 * np.sin(t * 11 + s.w[:, 0]) + .10 * np.sin(t * 23 + s.w[:, 1]); k = 1 - .75 * blow
        s.F.put(s.P + np.stack([0 * fl, 0 * fl, s.sz * .74], -1), np.stack([.10 * np.sin(t * 5 + s.w[:, 2]) - .9 * blow, .10 * np.sin(t * 6 + s.w[:, 1]), 0 * fl], -1), np.stack([s.sz * (.9 + .1 * k), s.sz * (.9 + .1 * k), s.sz * fl * k], -1))


def floor(g, z=-8.8, tint=(.10, .085, .095), rough=.16):
    """Polished stone slabs; a planar probe makes them mirror everything, on screen or not."""
    m = mats.pbr_mat('sfloor', 'Tiles144', .06, tint, .3, .25); n = NT(m); z_ = n('TexNoise', Scale=.5, Detail=8., Vector=n('TexCoord').outputs['Object']); n.l(n.rng(z_.outputs[0], .3, .7, rough * .6, rough * 1.7), n.p.inputs['Roughness']); n.p.inputs['Specular IOR Level'].default_value = .9; o = core.box('floor', (0, 10, z - .5), (120, 110, 1), m, g, part=False)
    try:
        d = bpy.data.lightprobes.new('mirror', 'PLANE'); p = bpy.data.objects.new('mirror', d); p.location = (2, 8, z + .02); p.scale = (30, 40, 1); M.link(p, g)
    except Exception as x: print('no planar probe', x)
    return o


def shafts(cx, at, g, n=4, en=30000, col=(1, .74, .42), frm=(-15, 14, 20), step=(3.2, 2.2, 1.0), ang=6.5):
    """Parallel sun shafts from high windows."""
    return [M.spot('shaft%d' % k, V(frm) + V(step) * k, V(at) + V(step) * k * .9, en * (.7 + .3 * ((k * 7) % 3)), col, ang + (k * 5 % 3) * 1.6, .55, .1) for k in range(n)]


def hall(g, cx=2., y_win=34., z_win=7.4, R=7.6, z=-8.8, lamps=True, haze=.0032, seed=5, glow=1.15):
    st = mats.pbr_mat('pst', 'Tiles144', .10, (.34, .20, .17), .55, .35); wl = mats.pbr_mat('pwall', 'Tiles144', .07, (.20, .13, .16), 1., .8); G = mats.MATS.get('gold') or M.gold('gold', .24, (1., .60, .20)); rs = np.random.RandomState(seed)
    floor(g, z); W = halo_window(cx, y_win, z_win, R, g, G, wl, glow)
    for sx in (-1, 1):
        for k, y in enumerate((5., 14., 23., 31.)): pillar('pil', (cx + sx * (7.9 + .15 * k), y), g, st, G, z)
        core.box('beam', (cx + sx * 8.2, 18, z + 25), (3.4, 60, 3.), st, g, part=False)
    P = [(cx + sx * (5.75 + .25 * rs.rand() + .85 * q), y + q * .6, z) for sx in (-1, 1) for q in (0, 1) for y in np.arange(-6, 30, 1.9)]; L = Lamps(P, g, G) if lamps else None
    for y in (-3, 5, 14, 24):
        for sx in (-1, 1): core.point_light('lampl', (cx + sx * 5.9, y, z + 1.6), 420, (1, .50, .16), .5, g)
    PM = M.col_mat('spetal', .6, .3, noise=.1); n = 1500; pc = np.array([(1., .30, .012), (1., .50, .03), (.70, .035, .02), (.93, .84, .70)])[rs.choice(4, n, p=[.42, .26, .26, .06])]; S = M.Swarm('sp', *M.petal_mesh(.30, .115, .5, .3, 5, 3), n, PM, g, pc)
    side = np.where(rs.rand(n) < .5, -1, 1); q = 5.4 - 3.9 * rs.rand(n) ** 1.7; q[:n // 12] = 1.6 * rs.rand(n // 12)   # drifts along both sides, a clear walk down the middle
    S.put(np.stack([cx + side * q, -14 + 40 * rs.rand(n), z + .05 + .05 * rs.rand(n)], -1), np.stack([rs.normal(0, .3, n), rs.normal(0, .25, n), rs.rand(n) * 6.28], -1), .7 + .5 * rs.rand(n))
    hm, HV = mats.haze_mat('haze', haze, .55); core.box('hz', (cx, 12, 5), (34, 70, 30), hm, g, part=False)
    M.area('dawnl', (cx, y_win - 2.5, z_win), (cx, 0, -1), R * 1.4, 5200, (1, .52, .18))                                  # the window's light on floor and backs
    for sx in (-1, 1): q = M.area('cool', (cx + sx * 15, -4, 10), (cx + sx * 6, 14, 0), 9, 3000, (.16, .34, 1.)); q.data.shape = 'DISK'; q.data.specular_factor = .12
    q = M.area('ringl', (cx, y_win - 11, z_win - 2), (cx, y_win, z_win), 7, 5200, (1, .66, .30)); q.data.shape = 'DISK'   # blue in the shadows
    def f(t, blow=0.):
        if L: L(t, blow)
    f.win = W; f.haze = HV; return f


# ================================================================== the same court by day: white palace, blue sky, flags, blossom, doves
def ss_(x, a, b): q = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)


def marble(name, tint=(.80, .80, .82), rough=.22, scale=.22, slabs=0.):
    """White marble with faint grey-blue veins; slabs > 0 rules it into tiles that size."""
    m = mats.principled(name, tint, rough); n = NT(m); tc = n('TexCoord').outputs['Object']; mp = n('Mapping', Vector=tc); mp.inputs['Scale'].default_value = (scale,) * 3
    z = n('TexNoise', Scale=2.2, Detail=10., Roughness=.62, Distortion=2.2, Vector=mp.outputs[0]); v = n.m('ABSOLUTE', n.m('SUBTRACT', z.outputs[0], .5)); c = n.mix(n.rng(v, .0, .045, .55, 0.), tint, tuple(q * k for q, k in zip(tint, (.60, .66, .78))))
    if slabs: b = n('TexBrick', Vector=tc); b.offset = 0.; b.inputs['Scale'].default_value = 1 / slabs; b.inputs['Mortar Size'].default_value = .008; b.inputs['Brick Width'].default_value = 1.; b.inputs['Row Height'].default_value = 1.; c = n.mix(n.m('MULTIPLY', b.outputs['Fac'], .45), c, (.30, .34, .42))
    n.l(c, n.p.inputs['Base Color']); return m


def arch_pts(w=.5, h=1.7, n=9):
    """A pointed, waisted arch outline (chaitya): from bottom left, up and round, to bottom right."""
    P = [(-w, 0), (-w, h * .52)]
    for k in range(1, n): a = math.pi * k / n; r = 1 + .16 * math.sin(a) ** 6; P.append((-math.cos(a) * w * (1 + .10 * math.sin(2 * a) ** 2), h * .52 + math.sin(a) * w * 1.02 * r))
    return P + [(w, h * .52), (w, 0)]


def palace(cx, y, z, g, white, G, paint, blue):
    """Terraces of arched windows, each set back on the last, with corner pavilions and curved roofs under gold finials."""
    P = arch_pts(); k = len(P); pane = (np.array([(p[0], 0, p[1]) for p in P], np.float32), [tuple(range(k))[::-1]]); q = [(p[0] * 1.30, p[1] * 1.13) for p in P]
    fv = np.array([(p[0], -.0, p[1]) for p in P] + [(p[0], .0, p[1]) for p in q] + [(p[0], -.16, p[1]) for p in P] + [(p[0], -.16, p[1]) for p in q], np.float32); ff = []
    for i in range(k - 1): ff += [(2 * k + i, 2 * k + i + 1, 3 * k + i + 1, 3 * k + i), (i, i + 1, 2 * k + i + 1, 2 * k + i), (k + i, 3 * k + i, 3 * k + i + 1, k + i + 1)]
    W, PV, tops = [], [], []; T = [(62, 17, 0, 27), (49, 14.5, 8, 23), (37, 13, 16, 17), (25, 12, 24, 13), (13, 12, 32, 7)]; zz = z
    for ti, (hw, h, back, nw) in enumerate(T):
        yy = y + back; core.box('tier', (cx, yy + 9, zz + h / 2), (hw * 2, 18, h), white, g, part=False)
        for q_, m_, o_ in ((.0, white, 1.1), (.9, paint[ti % 2], .55), (1.35, white, .9)): core.box('corn', (cx, yy + 9 - .0, zz + h + q_ * .55 - .35), (hw * 2 + o_ * 2, 18 + o_ * 2, .5 if m_ is white else .42), m_, g, part=False)
        core.box('sill', (cx, yy + 9, zz + h * .13), (hw * 2 + .7, 18.7, .45), paint[(ti + 1) % 2], g, part=False)
        for i in range(nw):
            x = cx + (i - (nw - 1) / 2) * (hw * 2 / nw); W.append((x, yy - .04, zz + h * .18, h * .215 * (1.25 if i == nw // 2 else 1))); W += [(x + q_ * h * .078, yy - .04, zz + h * .66, h * .088) for q_ in (-1, 1)]; core.box('pilas', (x + hw / nw, yy - .15, zz + h * .5), (.42, .5, h), white, g, part=False)
        n = int(hw * 2 / 1.25); PV += [(cx + (i + .5 - n / 2) * hw * 2 / n, yy - .6, zz + h + .62) for i in range(n)]
        for q_ in ((-.62, 0, .62) if ti < 4 else (0,)):   # jharokhas: hanging bays with a curved roof
            bx = cx + round(q_ * nw / 2) * (hw * 2 / nw); bw = h * .46; bz = zz + h * .30
            core.box('jbase', (bx, yy - 1.0, bz - .3), (bw * 1.16, 2.8, .5), white, g, part=False); core.box('jrail', (bx, yy - 2.2, bz + h * .06), (bw * 1.06, .3, h * .12), white, g, part=False); core.box('jtop', (bx, yy - 1.0, bz + h * .45), (bw * 1.3, 3.4, .35), white, g, part=False); core.box('jback', (bx, yy - .12, bz + h * .2), (bw * .9, .3, h * .42), blue, g, part=False)
            for a_ in (-1, -.34, .34, 1): core.lathe('jcol', [(.34, 0), (.20, .5), (.17, h * .38), (.40, h * .44)], white, g, loc=(bx + a_ * bw * .48, yy - 2.2, bz), segs=10, part=False)
            core.lathe('jroof', [(bw * .60, 0), (bw * .62, .25), (bw * .52, bw * .20), (bw * .30, bw * .38), (bw * .09, bw * .50), (bw * .12, bw * .56), (0, bw * .78)], paint[0] if q_ else G, g, loc=(bx, yy - 1.0, bz + h * .47), segs=28, part=False)
        zz += h
        if ti < 4: tops += [(cx + s * (hw - d_), yy + 3.2, zz + .5, 2.3) for s in (-1, 1) for d_ in (3., 9.5)]
        else: tops += [(cx, yy + 6, zz + .5, 6.0)] + [(cx + s * 10.2, yy + 3, zz + .5, 2.2) for s in (-1, 1)]
    W = np.array(W); n = len(W); S = M.Swarm('pane', *pane, n, blue, g, smooth=False); S.put(W[:, :3], np.zeros((n, 3)), W[:, 3]); S = M.Swarm('wfr', fv, ff, n, white, g, smooth=False); S.put(W[:, :3], np.zeros((n, 3)), W[:, 3])
    PV = np.array(PV); S = M.Swarm('merlon', *M.petal_mesh(1.35, .50, .2, 0., 5, 4), len(PV), white, g); S.put(PV, np.tile([0, -np.pi / 2, np.pi / 2], (len(PV), 1)))
    poles = []
    for i, (x, yy, z0, r) in enumerate(tops):
        for sx in (-1, 1):
            for sy in (-1, 1): core.lathe('pvc', [(r * .13, 0), (r * .13, .1 * r), (r * .085, .2 * r), (r * .08, 1.25 * r), (r * .15, 1.4 * r)], white, g, loc=(x + sx * r * .68, yy + sy * r * .68, z0), segs=12, part=False)
        core.lathe('eave', [(r * 1.3, 1.38 * r), (r * 1.34, 1.44 * r), (r * 1.02, 1.56 * r), (r * .98, 1.60 * r)], white, g, loc=(x, yy, z0), segs=32, part=False)
        core.lathe('roof', [(r * a, b * r) for a, b in ((.98, 1.58), (1.04, 1.78), (.98, 2.05), (.80, 2.42), (.55, 2.78), (.32, 3.05), (.17, 3.2))], (G if r > 4 else paint[0]), g, loc=(x, yy, z0), segs=40, part=False)
        core.lathe('fin', [(r * a, b * r) for a, b in ((.24, 3.16), (.26, 3.24), (.10, 3.32), (.20, 3.46), (.22, 3.56), (.08, 3.70), (.11, 3.80), (.02, 4.05), (0, 4.5))], G, g, loc=(x, yy, z0), segs=20, part=False); poles.append((x, yy, z0 + 4.4 * r))
    return poles


class Tree:
    """A blossom tree from code: a crooked trunk, forking boughs, thousands of small petals in clouds at their ends."""
    def __init__(s, loc, h, g, cols, bark, mat, seed=1, n=5200, leaf=.42):
        r = np.random.RandomState(seed); tips = []; V_ = []
        def bough(p, d, L, rad, lev):
            k = 9; P = [np.array(p, float)]; d = np.array(d, float)
            for i in range(k): d = d + r.normal(0, .16, 3) + np.array([0, 0, .05]); d /= np.linalg.norm(d); P.append(P[-1] + d * L / k)
            M.tube('bough', np.array(P), rad, bark, g, None, False, 8, np.linspace(1, .62, k + 1))
            if lev == 0: tips.extend(P[4:]); return
            for j in range(3 if lev > 1 else 4): a = r.uniform(0, 6.28); q = d * .75 + np.array([math.cos(a), math.sin(a), r.uniform(.05, .6)]) * .85; bough(P[-1 - (j % 3) * 2], q / np.linalg.norm(q), L * r.uniform(.58, .78), rad * .55, lev - 1)
        bough(loc, (r.uniform(-.2, .2), r.uniform(-.2, .2), 1), h * .42, h * .030, 2); T = np.array(tips); C = T[r.randint(0, len(T), n)] + r.normal(0, h * .052, (n, 3)); s.C = C; s.r = r.rand(n, 4)
        s.S = M.Swarm('blos', *M.petal_mesh(leaf, leaf * .42, .4, .3, 3, 2), n, mat, g, np.array(cols)[r.randint(0, len(cols), n)] * (.75 + .35 * r.rand(n, 1))); s.S.put(C, s.r[:, :3] * 6.28, .7 + .6 * s.r[:, 3])


class Banners:
    """Long silk pennants on poles, waving; gust(k) makes them crack."""
    def __init__(s, items, g, G, nx=26, nz=5):
        s.it = []; s.nx, s.nz = nx, nz; s.i, s.j = np.meshgrid(np.arange(nx + 1) / nx, np.arange(nz + 1) / nz, indexing='ij')
        for k, (x, y, z0, top, L, H, col, d) in enumerate(items):
            if z0 is not None: core.lathe('pole', [(.11, z0), (.09, top + .3), (.20, top + .45), (.16, top + .75), (0, top + 1.2)], G, g, loc=(x, y, 0), segs=10, part=False)
            m = mats.MATS.get('silk%d' % (hash(col) % 9999)) or mats.principled('silk%d' % (hash(col) % 9999), col, .5); p = m.node_tree.nodes['Principled BSDF']; p.inputs['Subsurface Weight'].default_value = .35; p.inputs['Subsurface Radius'].default_value = (.4, .3, .3); p.inputs['Sheen Weight'].default_value = .4
            me = bpy.data.meshes.new('ban'); q = lambda a, b: a * (nz + 1) + b; me.from_pydata(np.zeros(((nx + 1) * (nz + 1), 3)).tolist(), [], [(q(a, b), q(a + 1, b), q(a + 1, b + 1), q(a, b + 1)) for a in range(nx) for b in range(nz)]); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * (nx * nz)); M.link(bpy.data.objects.new('ban', me), g); s.it.append((me, x, y, top, L, H, k * 1.7, d))
    def __call__(s, t, gust=0.):
        i, j = s.i, s.j
        for me, x, y, top, L, H, ph, d in s.it:
            w = (.11 + .10 * gust) * L * i ** .8 * np.sin(i * 7.5 - t * (4.2 + 1.2 * math.sin(ph)) + ph + j * .7); Z = top - H * (.5 + (j - .5) * (1 - .72 * i)) - .10 * L * i ** 1.5 * (1 - gust) + .06 * L * np.sin(i * 5 - t * 3.4 + ph) * i
            me.vertices.foreach_set('co', np.stack([x + d * i * L * .93, y + w, Z], -1).astype(np.float32).ravel()); me.update()


class Doves:
    """White doves: P0, velocity and a start time each; wings beat, two joints a side."""
    def __init__(s, n, g, mat, seed=2, size=1.):
        r = np.random.RandomState(seed); s.n = n; s.r = r.rand(n, 6); s.sz = size * (.8 + .4 * r.rand(n)); b = M.join([M.xf(M.ico(1., 2), s=(.15, .50, .15)), M.xf(M.ico(1., 1), (0, .50, .07), s=(.11, .14, .11)), (np.array([(-.07, -.40, 0), (.07, -.40, 0), (.24, -.92, .02), (0, -.98, .0), (-.24, -.92, .02)], np.float32), [(0, 1, 2, 3, 4)])])
        s.b = b[0]; w = [(.06, .24, 0), (.06, -.22, 0), (.62, .34, 0), (.62, -.20, 0), (1.05, .20, 0), (1.05, -.22, 0), (1.42, -.12, 0), (1.36, -.24, 0)]; s.w = np.array(w); f = list(b[1]); k = len(s.b)
        for q in (0, 8): f += [(k + q + a, k + q + a + 1, k + q + a + 3, k + q + a + 2) for a in (0, 2, 4)]
        s.k = k + 16; s.S = M.Swarm('dove', np.zeros((s.k, 3)), f, n, mat, g)
    def put(s, P, D, t, rate=15.):
        """P positions (n, 3), D directions of flight (n, 3)."""
        a = np.sin(t * rate * (.85 + .3 * s.r[:, 0]) + s.r[:, 1] * 6.28); X = np.zeros((s.n, s.k, 3)); X[:, :len(s.b)] = s.b
        for q, sg in ((0, 1), (8, -1)):
            for i, (x, y, _) in enumerate(s.w): a1 = .15 + .75 * a; a2 = a1 + .55 * np.sin(np.arcsin(np.clip(a, -1, 1)) - .8); x1 = min(x, .62); x2 = max(0, x - .62); X[:, len(s.b) + q + i] = np.stack([sg * (x1 * np.cos(a1) + x2 * np.cos(a2)), 0 * a + y, x1 * np.sin(a1) + x2 * np.sin(a2)], -1)
        F_ = D / (np.linalg.norm(D, axis=1, keepdims=True) + 1e-9); R_ = np.cross(F_, [0, 0, 1.]); R_ /= np.linalg.norm(R_, axis=1, keepdims=True) + 1e-9; U_ = np.cross(R_, F_); R = np.stack([R_, F_, U_], -1); X = np.einsum('nij,nkj->nki', R, X * s.sz[:, None, None]) + np.asarray(P)[:, None]
        s.S.obj.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); s.S.obj.data.update()


def court(g, cx=2., z=-8.8, tb=99., seed=5, sun=(-46, 40), hdr='kloofendal_48d_partly_cloudy_puresky', rot=0.):
    """The court by day. Returns fn(t, blow): flags, doves (they burst up at tb), water. fn.sun is the Sun, fn.bg the sky's strength."""
    rs = np.random.RandomState(seed); G = mats.MATS.get('gold') or M.gold('gold', .24, (1., .60, .20)); WH = marble('white', (.78, .77, .78), .5, .08); PIL = marble('pilm', (.76, .76, .79), .16, .16)
    TEAL = mats.principled('teal', (.010, .17, .23), .4); CORAL = mats.principled('coral', (.45, .040, .065), .45); BL = mats.principled('pane', (.010, .020, .055), .25); LAP = mats.principled('lapis', (.010, .035, .20), .15, 0., None, 0, 1.); RUB = mats.principled('rubyin', (.26, .008, .020), .15, 0., None, 0, 1.); BARK = mats.principled('bark', (.13, .085, .065), .9)
    floor_ = core.box('floor', (cx, 0, z - .5), (90, 260, 1), marble('floorm', (.50, .52, .58), .10, .05, 3.4), g, part=False)
    for sx in (-1, 1):
        for k, y in enumerate((6., 17.)):
            x = cx + sx * (8.1 + .4 * k); pillar('pil', (x, y), g, PIL, G, z); r = 1.35; b = np.arange(12) * 6.283 / 12 + .13
            for nm, L_, w_, m_, z_, q_, o_, tl_, cu_ in (('cap', 2.7, .60, PIL, 14.25, 1.20, 0, -.90, -.30), ('capg', 1.25, .42, G, 14.0, 1.12, .2618, -.86, -.25)):   # carved lotus petals round the capital, a gilded calyx under them
                S = M.Swarm(nm, *M.petal_mesh(L_, w_, cu_, .10, 10, 6), 12, m_, g); S.put(np.stack([x + r * q_ * np.cos(b + o_), y + r * q_ * np.sin(b + o_), 0 * b + z + z_], -1), np.stack([0 * b, np.full(12, tl_), b + o_], -1))
            for q, zz, h, m_ in ((1.12, 2.5, .22, LAP), (1.06, 6.34, .20, RUB), (1.06, 7.46, .20, RUB), (1.05, 6.92, .14, LAP), (1.03, 12.2, .30, LAP), (1.03, 13.36, .22, RUB), (1.42, 18.3, .30, LAP), (1.43, 18.7, .26, G), (1.42, 19.1, .30, RUB)): core.lathe('pb', [(1.35 * q * .96, zz), (1.35 * q, zz + .06), (1.35 * q, zz + h - .06), (1.35 * q * .96, zz + h)], m_, g, loc=(x, y, z), segs=48, part=False)
    # the lotus pool
    wt = mats.principled('pool', (.004, .17, .205), .035); n = NT(wt); mp = n('Mapping', Vector=n('TexCoord').outputs['Object']); rp = n('TexNoise', Scale=1.5, Detail=3., Vector=mp.outputs[0]); n.l(n.bump(rp.outputs[0], .10, .3), n.p.inputs['Normal']); n.p.inputs['Specular IOR Level'].default_value = .8
    core.box('pool', (cx, 64, z + .03), (8.4, 106, .1), wt, g, part=False)
    for sx in (-1, 1): core.box('rim', (cx + sx * 4.55, 64, z + .22), (.75, 107.5, .44), PIL, g, part=False); core.box('rimt', (cx + sx * 4.95, 64, z + .12), (.12, 107.7, .26), TEAL, g, part=False)
    core.box('rimf', (cx, 10.7, z + .22), (9.8, .75, .44), PIL, g, part=False)
    LP = mats.principled('lpad', (.030, .16, .050), .4); PK = M.col_mat('lotus', .5, .45, noise=.03); nl = 44; lx = cx + rs.uniform(-3.7, 3.7, nl); ly = 13 + 80 * rs.rand(nl) ** 1.3; S = M.Swarm('pads', *M.lathe_arr([(.9, 0), (1., .06), (.5, .03), (0, .0)], 18), nl, LP, g); S.put(np.stack([lx, ly, 0 * lx + z + .11], -1), np.stack([0 * lx, 0 * lx, rs.rand(nl) * 6], -1), .55 + .5 * rs.rand(nl))
    lot = M.join([M.xf(M.petal_mesh(.95, .30, .7, .55, 5, 3), rot=(0, -t_, a + o)) for t_, m_, o in ((.35, 9, 0), (.80, 8, .3), (1.15, 6, .1)) for a in np.arange(m_) * 6.283 / m_]); nb = 15; S = M.Swarm('lotus', *lot, nb, PK, g, np.array([(.92, .16, .36), (.95, .36, .52), (.95, .82, .84)])[rs.randint(0, 3, nb)]); S.put(np.stack([lx[:nb] + .3, ly[:nb], 0 * lx[:nb] + z + .2], -1), np.stack([0 * lx[:nb], 0 * lx[:nb], rs.rand(nb) * 6], -1), .75 + .3 * rs.rand(nb))
    poles = palace(cx, 150., z, g, WH, G, (TEAL, CORAL), BL)
    LM = M.col_mat('blosm', .6, .5, noise=.06); ln = NT(LM); la = ln('Attribute'); la.attribute_name = 'col'; ln.l(la.outputs['Color'], ln.p.inputs['Emission Color']); ln.p.inputs['Emission Strength'].default_value = .30; pink = [(.92, .15, .34), (.95, .30, .46), (.97, .52, .62)]; green = [(.045, .20, .035), (.09, .29, .045), (.17, .36, .06)]
    for k, (x, y, h, c) in enumerate(((-13.5, 27, 21, pink), (14.5, 31, 23, pink), (-19, 48, 25, green), (20, 52, 26, green), (-15.5, 70, 24, pink), (16.5, 76, 24, pink), (-29, 84, 30, green), (30, 86, 30, green))): Tree((cx + x, y, z), h, g, c, BARK, LM, seed + k, 15000 if k < 2 else 9000, .34 if k < 2 else .55)
    nh = 14000; hx = rs.choice([-1, 1], nh) * rs.uniform(9, 60, nh); hy = rs.uniform(126, 142, nh); S = M.Swarm('hedge', *M.petal_mesh(.8, .34, .4, .3, 3, 2), nh, LM, g, np.array(green + pink[:1])[rs.randint(0, 4, nh)] * (.7 + .4 * rs.rand(nh, 1))); S.put(np.stack([cx + hx, hy, z + 7 * rs.rand(nh) ** 1.4], -1), rs.rand(nh, 3) * 6.28)
    SILK = [(.78, .015, .16), (.01, .36, .44), (.95, .33, .015), (.02, .30, .12), (.42, .02, .34)]
    BN = Banners([(cx + sx * (9.6 + .5 * k), 24 + 13 * k, z, z + 19 + 1.2 * k, 8.5, 2.6, SILK[(k * 2 + (sx > 0)) % 5], -sx) for k in range(4) for sx in (-1, 1)] + [(x, y, None, zz + 3.4, 7.5, 2.2, SILK[i % 5], 1 if i % 2 else -1) for i, (x, y, zz) in enumerate(poles)], g, G)
    for x, y, zz in poles: core.lathe('fpole', [(.09, zz - .6), (.07, zz + 3.6), (0, zz + 3.9)], G, g, loc=(x, y, 0), segs=8, part=False)
    PM = M.col_mat('spetal', .6, .3, noise=.05); n_ = 900; pc = np.array([(.92, .15, .34), (.95, .42, .55), (.90, .22, .02), (.70, .02, .03)])[rs.choice(4, n_, p=[.36, .30, .20, .14])]; S = M.Swarm('sp', *M.petal_mesh(.30, .115, .5, .3, 5, 3), n_, PM, g, pc); side = np.where(rs.rand(n_) < .5, -1, 1); q = 6.4 - 3.9 * rs.rand(n_) ** 1.8; q[:n_ // 14] = 2.4 * rs.rand(n_ // 14); S.put(np.stack([cx + side * q, -14 + 24 * rs.rand(n_), z + .05 + .05 * rs.rand(n_)], -1), np.stack([rs.normal(0, .3, n_), rs.normal(0, .25, n_), rs.rand(n_) * 6.28], -1), .7 + .5 * rs.rand(n_))
    DW = mats.principled('dovew', (.93, .93, .95), .6); D1 = Doves(9, g, DW, 2, 1.5); D2 = Doves(46, g, DW, 7, 1.35); r2 = np.random.RandomState(8).rand(46, 6)
    bg, _ = M.hdri(hdr, .50, rot); wn = NT(core.sc.world); lp = wn('LightPath').outputs['Is Camera Ray']; day = wn('Value').outputs[0]; day.default_value = 1; wn.l(wn.m('MULTIPLY', day, wn.m('ADD', .44, wn.m('MULTIPLY', lp, .40))), bg.inputs[1])
    old = bg.inputs[0].links[0].from_socket; hs = wn('HueSaturation', Saturation=1.55, Value=1.); wn.l(old, hs.inputs['Color']); wn.l(hs.outputs[0], bg.inputs[0])   # a deeper blue than the scan's
    SU = core.Sun(.6); SU(0, sun[0], sun[1], 8.6, col=(1., .955, .90)); rf = core.box('shade', (cx, -84, z + 36), (260, 100, .5), WH, g, part=False); rf.visible_camera = False   # the hall's roof: only the nearest floor lies in cool shade
    hz = bpy.data.materials.new('air'); hz.use_nodes = True; hn = NT(hz, True); hm = hn('MixShader'); hm.inputs[0].default_value = .030; hn.l(hn('BsdfTransparent').outputs[0], hm.inputs[1]); he = hn('Emission', Color=(.42, .66, 1., 1), Strength=.75); hn.l(he.outputs[0], hm.inputs[2]); hn.l(hm.outputs[0], hn('OutputMaterial').inputs[0]); hz.surface_render_method = 'BLENDED'
    for y_ in (100., 145.): q = core.box('air', (cx, y_, 0), (1600, .02, 1200), hz, g, part=False); q.visible_shadow = False
    # fountains down the middle of the pool: every drop on its own arc
    WD = mats.principled('drops', (.90, .96, 1.), .12, 0., (.80, .92, 1.), .35); FY = (20., 33., 48., 65., 84.); nd = 1500; fr_ = np.random.RandomState(31).rand(len(FY) * nd, 5); FS = M.Swarm('spray', *M.ico(1., 1), len(FY) * nd, WD, g); fy = np.repeat(FY, nd); fk = np.repeat(1 + .16 * np.arange(len(FY)), nd)
    for y_ in FY: core.lathe('jet', [(.9, 0), (1.05, .18), (.8, .32), (.30, .40), (.16, 1.0), (.42, 1.25), (.10, 1.3)], PIL, g, loc=(cx, y_, z + .05), segs=28, part=False)
    try: d = bpy.data.lightprobes.new('mirror', 'PLANE'); p = bpy.data.objects.new('mirror', d); p.location = (cx, 30, z + .10); p.scale = (16, 50, 1); M.link(p, g)
    except Exception as x: print('no planar probe', x)
    def f(t, blow=0.):
        u = (fr_[:, 0] + t * .62) % 1.; a_ = fr_[:, 1] * 6.283; h_ = (4.6 + 1.0 * fr_[:, 2]) * fk; r_ = (.35 + 1.75 * fr_[:, 3]) * fk; FS.put(np.stack([cx + np.cos(a_) * r_ * u, fy + np.sin(a_) * r_ * u, z + 1.25 + h_ * 4 * u * (1 - u * 1.06)], -1), np.zeros((len(u), 3)), (.012 + .026 * fr_[:, 4] ** 2) * fk * (1 + .5 * u))
        BN(t, blow); mp.inputs['Location'].default_value = (.12 * t, -.35 * t, .15 * t); k = np.arange(9); D = np.stack([4.6 + 0 * k, .8 * np.sin(k), .5 * np.sin(t * .8 + k)], -1)      # a loose skein crossing the sky
        D1.put(np.stack([cx - 26 + 5.0 * t + 2.3 * k + 1.5 * np.sin(k * 2.1), 58 + 5 * np.sin(k * 1.3), 31 + 3.2 * np.sin(k * 1.7) + 1.6 * np.sin(t * .8 + k)], -1), D, t, 11.)
        q = max(0, t - tb - .06 - .0); a = r2[:, 0] * 6.28; vx = (7 + 9 * r2[:, 1]) * np.cos(a); vz = 9 + 10 * r2[:, 2]; P = np.stack([cx + (r2[:, 3] - .5) * 30 + vx * q, 40 + 30 * r2[:, 4] - 5 * q * r2[:, 5], z + .5 + vz * q - 1.1 * q * q], -1); P[:, 2] = np.where(q > 0, P[:, 2], -99); D2.put(P, np.stack([vx, -5 * r2[:, 5] - .01, vz - 2.2 * q], -1), t, 19.)   # and the flock the thunderclap sends up
    def light(t, k, interp='SINE'):   # k 1 = noon, 0 = the light gone out of the day (keys, so call it in order)
        SU(t, sun[0], sun[1], 8.6 * k ** 1.3, interp, (1., .955, .90)); core.K(day, 'default_value', t, k, interp); core.K(ln.p.inputs['Emission Strength'], 'default_value', t, .30 * k, interp); core.K(he.inputs['Strength'], 'default_value', t, .75 * k, interp); core.K(WD.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'], 'default_value', t, .35 * k, interp)
    f.sun, f.bg, f.light = SU, bg, light; return f
