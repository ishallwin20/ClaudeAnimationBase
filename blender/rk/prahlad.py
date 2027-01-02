# rk/prahlad.py: Prahlad, a small prince of about five, sculpted with rk/sculpt.py but with living skin and hair in place of clay: a bare chest with a soft
# belly, a yellow dhoti and sash with a gold hem, curls and a small topknot, the Vaishnava mark on his brow, tulsi beads, gold studs, bare feet.
#   p = Prahlad(); p.root.location = (0, 0, p.h)      the origin is the base of his neck; he faces -Y; p.h = its height when he stands
#   p.head.expr(t, look=(yaw, pitch), head=(yaw, pitch, roll), smile=.3, wide=.2, bup=.3, ...)   p.head.blink(t)   p.pray() joins his hands
import bpy, math
import numpy as np
from mathutils import Vector as V
from . import core, mats, toy, sculpt as sc, clay_people as cp, clay_family as cf, macro as M
from .sculpt import U, S, ell, ball, cap, ss, over, gown, crumple

P_ = dict(s=.114, H=.118, skull=((0, .18, .30), (1.0, 1.08, 1.0)), face=((0, -.16, -.34), (.80, .80, .72)), chin=(-.72, -.90, .145), cheek=1.22, ex=.405, ey=-.630, ez=-.02, re=.245, hu=.66, hl=.44, tilt=5., neck=.33, sock=.07, lid=1.14,
          brow=((.17, .47), (.40, .525), (.66, .43)), bw=.042, bh=.016, ridge=.03, nose=dict(br=.035, tip=.105, y=-1.05, z=-.265, al=.060), mz=-.545, mw=.215, mc=.045, lu=.070, ll=.090, lh=.045, slit=.004, ear=1.08, noise=.006, vox=.0135,
          lipc='#A8503F', blush='#C4482E', blushk=.30, bagc='#6A3322', bagk=.10, browc='#150D09', eye='#7A4218', iris=.66, pupil=.30, kohl=.7, wing=.35, sclera='#EFE8DE', teeth='kid')
SKIN = '#B97A4C'


def skin_mat(name='prskin', hexcol=SKIN):
    """Skin: soft, a little light through it, fine pores, uneven tone; the sculpt's 'paint' over it."""
    m = mats.principled(name, toy.lin(hexcol), .50); n = M.NT(m); P = n('TexCoord').outputs['Object']; p = n.p; z = n('TexNoise', Scale=14., Detail=4., Vector=P); c = toy.lin(hexcol)
    n.l(n.mix(n.rng(z.outputs[0], .35, .68), tuple(c), (c[0] * .86, c[1] * .74, c[2] * .68)), p.inputs['Base Color']); p.inputs['Subsurface Weight'].default_value = .22; p.inputs['Subsurface Radius'].default_value = (.016, .006, .003); p.inputs['Subsurface Scale'].default_value = .8; p.inputs['Specular IOR Level'].default_value = .36
    f = n('TexNoise', Scale=620., Detail=3., Vector=P); v = n('TexVoronoi', Scale=900., Vector=P); n.l(n.bump(n.m('ADD', f.outputs[0], n.m('MULTIPLY', v.outputs['Distance'], .6)), .10, .0006), p.inputs['Normal']); return sc.painted(m)


def silk(name, col, k=.45):
    """Woven silk with a soft sheen; 'paint' carries the gold hem."""
    m = mats.principled(name, col, k); n = M.NT(m); P = n('TexCoord').outputs['Object']; w = n('TexNoise', Scale=900., Detail=2., Vector=P); z = n('TexNoise', Scale=9., Detail=3., Vector=P); n.l(n.mix(z.outputs[0], tuple(c * .72 for c in col), tuple(min(1, c * 1.15) for c in col)), n.p.inputs['Base Color']); n.l(n.bump(w.outputs[0], .12, .0008), n.p.inputs['Normal']); n.p.inputs['Sheen Weight'].default_value = .35; return sc.painted(m)


class Prahlad:
    h = .90
    def __init__(s, name='prahlad', g='prahlad'):
        s.g = g; sk = s.skin = skin_mat(); hr = s.hair = mats.principled('prhair', (.016, .010, .008), .62); n = M.NT(hr); P = n('TexCoord').outputs['Object']; w = n('TexNoise', Scale=260., Detail=3., Vector=P); n.l(n.bump(w.outputs[0], .45, .0012), n.p.inputs['Normal']); n.p.inputs['Specular IOR Level'].default_value = .25; au = s.gold = M.gold('prgold', .26, (.90, .52, .16)); tu = mats.principled('prtulsi', (.30, .16, .07), .6); sand = mats.principled('prsandal', (.86, .70, .36), .9); ku = mats.principled('prkum', (.55, .02, .01), .8); yl = silk('prsilk', (.80, .36, .035)); gold_h = '#C98A2A'
        hd = s.head = sc.Head(name, P_, g, sk); s.fig = F = cf.Figure(name, hd, s.h, sk, sk, sr=(.0300, .0245, .0195), shoulder=(.100, .012, -.078), hk=dict(L=.086, r=.0092, curl=(5, 5, 6, 8), spread=3., thumb=(10, 8), skinc='#8A4A2C', nail='#E2B292', palmc='#D79A74')); s.root = F.root
        cf._cap(name + '_cap', hd, hr, g, front=.66, r=1.03); cf._locks(name + '_locks', hd, hr, g, n=620, seed=8, fringe=.60, side=.04, th=.046, curl=.7, lift=.10)
        H, z = hd.p['H'], hd.p['s']; top = V((0, .34 * z, H + 1.36 * z)); rs = np.random.RandomState(3); L = []
        for i in range(70): a = rs.uniform(0, 6.28); q = np.linspace(0, 1, 12); b = a + q * 3.4; r = .034 * np.sin(np.pi * (.15 + .8 * q)); L.append((np.stack([top.x + r * np.cos(b), top.y + r * np.sin(b), top.z + (-.020 + .056 * q) * (1 + .1 * rs.rand())], -1), .0055 * (1 - .6 * q ** 3)))
        sc.tubes(name + '_knot', L, hr, g, segs=8, parent=hd.pivot); t_ = M.tube(name + '_tie', np.array([(top.x + .031 * math.cos(q), top.y + .031 * math.sin(q), top.z - .016) for q in np.linspace(0, 6.283, 30)]), .0050, au, g, closed=True); t_.parent = hd.pivot
        # bare body: chest, belly, shoulders; a navel; the sash crosses from his left shoulder
        def body(Q):
            x, y, zz = Q; ax = np.sqrt(x * x + 1e-6); d = U(ell(Q, (0, .012, -.125), (.094, .062, .100)), ell(Q, (0, -.004, -.265), (.084, .074, .105)), .05); d = U(d, cap((ax, y, zz), (.030, .012, -.050), (.092, .012, -.076), .030, .031), .035); d = U(d, cap(Q, (0, .020, -.10), (0, .020, .05), .038, .037), .030); d = U(d, ell((ax, y, zz), (.040, -.040, -.116), (.036, .014, .030)), .04); d = S(d, ell(Q, (0, -.083, -.272), (.0055, .012, .0045)), .006); return d - .0012 * np.cos(x * 90) * ss(-y, .02, .06) * 0
        def bpaint(Q): x, y, zz = Q; pa = np.zeros((len(x), 4)); ax = np.abs(x); pa = over(pa, '#7A3E28', .8 * ss(.0062 - np.hypot(ax - .046, zz + .112), 0, .002) * (y < 0)); return over(pa, '#6A3322', .6 * ss(.008 - np.hypot(x, zz + .272), 0, .006) * (y < 0))
        F.add(sc.field_mesh(name + '_body', body, (-.15, -.11, -.40), (.15, .11, .06), .0036, sk, g, bpaint, key=('gown', 'prbody', 5)))
        def sash(Q):
            x, y, zz = Q; d = body(Q); ln = (zz + .20) * .74 - (x - .006) * .78; a = np.maximum(d - .0075 - .0022 * np.sin(ln * 330 + 6 * np.sin(zz * 17)) - .0016 * np.sin(ln * 610), -(d - .0005)); return np.maximum(a, np.maximum(np.abs(ln) - .034 - .004 * np.sin(zz * 31), zz - .0))
        F.add(sc.field_mesh(name + '_sash', sash, (-.15, -.12, -.36), (.16, .12, .01), .0032, yl, g, lambda Q: over(np.zeros((len(Q[0]), 4)), gold_h, ss(np.abs((Q[2] + .20) * .74 - (Q[0] - .006) * .78), .0245, .0265)), key=('gown', 'prsash', 7)))
        prof = [(-.318, .086, .078), (-.345, .093, .084), (-.42, .112, .096), (-.56, .140, .112), (-.68, .142, .114), (-.79, .134, .110)]; FL = [(17, .11, -.33, -.79, .2), (29, .05, -.40, -.79, 1.3)]
        def dh(Q):
            x, y, zz = Q; d = gown(Q, prof, FL, thick=.006) + crumple(Q, .006, 14., 5); pl = np.abs(x) < .030; d = d - (.010 * ss(.034 - np.abs(x), 0, .012) + .0035 * np.sin(x * 420) * ss(.032 - np.abs(x), 0, .01)) * (y < 0) * ss(-zz, .33, .37); sp = np.maximum(np.abs(x + .006) - .018 * ss(-zz, .55, .84), .02 - zz - .60); return np.maximum(d, -np.maximum(sp, np.abs(y) - .2) * 1.) if False else d
        F.add(sc.field_mesh(name + '_dhoti', dh, (-.19, -.16, -.80), (.19, .16, -.31), .0038, yl, g, lambda Q: over(over(np.zeros((len(Q[0]), 4)), gold_h, ss(.022 - np.abs(Q[2] + .767), 0, .003)), gold_h, ss(.0035 - np.abs(np.abs(Q[0]) - .026), 0, .0015) * (Q[1] < 0) * (Q[2] > -.755)), key=('gown', 'prdhoti', 8)))
        B = M.tube(name + '_belt', np.array([(.0905 * math.cos(q), .082 * math.sin(q), -.325) for q in np.linspace(0, 6.283, 60)]), .0062, au, g, closed=True); F.add(B)
        for q in (-1, 1): ft = sc.foot(name + '_foot%d' % q, sk, g, L=.140, shin=.10, calf=.8, side=q); ft.parent = F.root; ft.location = (q * .060, .0, -s.h); ft.rotation_euler = (0, 0, q * .14); F.feet.append(ft)
        for q in (-1, 1):
            l, nn = hd.at(q * 1.02, -.34); e = cp.blob(name + '_stud%d' % q, (q * 1.035 * z, .02 * z, H - .33 * z), (.0062, .0062, .0075), au, g); e.parent = hd.pivot
        # the mark: two sandal lines joined at the bridge, a red line between; it follows his brow
        def line(nm, pts, r, mt): c = sc.curve([(x, 0, zz) for x, zz in pts], 22)[:, [0, 2]]; q = [hd.at(a, b) for a, b in c]; hd.wear(sc.tubes(nm, [(np.array([tuple(a + b * .0003) for a, b in q]), np.full(len(q), r))], mt, g, segs=8, flat=1.))
        for q in (-1, 1): line(name + '_til%d' % q, [(q * .012, .22), (q * .070, .34), (q * .085, .52), (q * .095, .70)], .0021, sand)
        line(name + '_tilr', [(0, .36), (0, .52), (0, .68)], .0019, ku)
        # tulsi beads, two strings laid on the chest
        from mathutils.bvhtree import BVHTree
        bo = F.parts[0]; bv = BVHTree.FromPolygons([v.co for v in bo.data.vertices], [tuple(f.vertices) for f in bo.data.polygons]); s.bv = bv
        for k, (w, drop, r) in enumerate(((.052, .060, .0042), (.060, .105, .0050))):
            C = []
            for a in np.linspace(0, 2 * math.pi, 160, endpoint=False):
                x = w * math.sin(a); zz = -.030 - drop * (.5 + .5 * math.cos(a)) * (1 if math.cos(a) > -2 else 0); fr = math.cos(a) > -.25; zz = -.030 - drop * max(0, math.cos(a)) ** .8 if fr else -.026 + .010 * (-math.cos(a)); h = bv.ray_cast(V((x, -.4 if fr else .4, zz)), V((0, 1 if fr else -1, 0))); d_ = 1 if fr else -1; C.append(tuple(h[0] + (h[1] if h[1].y * d_ < 0 else -h[1]) * r * .9) if h[0] else (x, .012, zz))
            C = np.array(C)
            for _ in range(4): C = (np.roll(C, 1, 0) + 2 * C + np.roll(C, -1, 0)) / 4
            b = toy.beads(name + '_tulsi%d' % k, [tuple(c) for c in C], r, tu); cp.put(b, g); F.add(b)
        s.arms = []
    def pray(s, name='pray', lift=0., out=0.):
        """Hands joined before the chest."""
        y, z = -.150 - out, -.205 + lift
        for q in (1, -1): s.arms += s.fig.arm('%s%d' % (name, q), q, (-q * .150, -.030, -.215 + lift * .4), (-q * .0155, y + .020, z), (q * .05, -.22, 1), (q, 0, .05), bare=.03, flip=True, fr=(2.05, 1.9)); s._bangle(name + str(q), (-q * .150, -.030, -.215 + lift * .4), (-q * .0155, y + .020, z))
        return s.arms
    def _bangle(s, n, e, w): b = toy.cuff(s.g + n + '_kada', e, w, .80, .0205, .0036, s.gold); cp.put(b, s.g); s.fig.add(b); s.arms.append(b)
