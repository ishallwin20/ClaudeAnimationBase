# rk/garuda.py: Vishnu coming down on Garuda, made to be seen against the light (silhouettes with a gold rim; no good model of either exists):
#   Garuda(...)   great feathered wings on hinges, a beaked, crowned head, a body; flap(t, a) beats them
#   vishnu(...)   a four-armed crowned figure from two Tailor poses, joined
#   Chakra(...)   the Sudarshana: a toothed ring of light that spins
# First used by ad 162 (Gajendra). Bhagavata 8.3.31-33: he comes on Garuda with the disc, gets down, and pulls Gajendra out.
import bpy, math
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, macro as M, yagna
V = Vector


def rimmed(name, col=(.030, .016, .010), rim=(1., .56, .18), k=2.2, p_=3.):
    """Dark, with a gold edge where it turns away (a backlit figure)."""
    m = mats.principled(name, col, .7); n = M.NT(m); f = n('LayerWeight', Blend=.32).outputs['Facing']; n.l(n.m('MULTIPLY', n.m('POWER', f, p_), k), n.p.inputs['Emission Strength']); n.p.inputs['Emission Color'].default_value = (*rim, 1); return m


class Garuda:
    def __init__(s, g='garuda', span=7., rim=2.2):
        s.root = M.empty('garuda', g); s.w = []; s.t = []; F = rimmed('feather', k=rim); B = rimmed('gbody', (.045, .022, .012), k=rim * .8); r = np.random.RandomState(3)
        for sg in (-1, 1):
            h = M.empty('wing%d' % sg, g, (sg * .34, .10, .55)); h.parent = s.root; tp = M.empty('tipw%d' % sg, g, (sg * span * .40, 0, .50)); tp.parent = h
            def feathers(nm, n, x0, x1, z0, z1, a0, a1, L0, L1, w, par, off, y):
                u = np.linspace(0, 1, n); P = np.stack([sg * (x0 + (x1 - x0) * u), 0 * u + y, z0 + (z1 - z0) * u], -1) - np.array(off); a = np.radians(a0 + (a1 - a0) * u ** 1.15); an = np.where(sg > 0, a, math.pi - a); S = M.Swarm(nm, *M.petal_mesh(1., .105, .10, -.10, 10, 4), n, F, g); L = L0 + (L1 - L0) * np.sin(u * 1.9) / math.sin(1.9) if L1 > L0 else L0 + (L1 - L0) * u
                S.put(P, np.stack([0 * u + math.pi / 2 + r.uniform(-.05, .05, n), -an, 0 * u], -1), np.stack([L, L * w, L], -1)); S.obj.parent = par
            feathers('sec', 17, .15, span * .42, -.02, .50, -88, -68, span * .27, span * .33, 1.15, h, (0, 0, 0), .04); feathers('cov', 20, .10, span * .42, .06, .58, -86, -60, span * .15, span * .17, 1.35, h, (0, 0, 0), -.02); feathers('cov2', 22, .08, span * .42, .12, .62, -84, -52, span * .08, span * .09, 1.6, h, (0, 0, 0), -.06)
            o_ = (span * .40 * sg, 0, .50); feathers('pri', 13, span * .40, span * .60, .50, .66, -66, 34, span * .34, span * .46, .95, tp, o_, .02); feathers('pcv', 13, span * .40, span * .60, .56, .70, -58, 26, span * .17, span * .20, 1.4, tp, o_, -.04)
            a = M.tube('warm', np.array([(0, 0, 0), (sg * span * .12, 0, .22), (sg * span * .27, 0, .34), (sg * span * .42, 0, .56)]), .12, B, g, radii=np.array([.20, .16, .12, .09])); a.parent = h; a = M.tube('wtip', np.array([(0, 0, 0), (sg * span * .10, 0, .12), (sg * span * .20, 0, .16)]), .08, B, g, radii=np.array([.09, .07, .03])); a.parent = tp; s.w.append((h, sg)); s.t.append((tp, sg))
        L = lambda nm, pr, at=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1): (lambda o: (setattr(o, 'parent', s.root), setattr(o, 'rotation_euler', rot), setattr(o, 'scale', sc), o)[-1])(core.lathe(nm, pr, B, g, loc=at, segs=40, part=False))
        L('gchest', [(0, -.55), (.22, -.50), (.36, -.20), (.40, .15), (.34, .42), (.16, .60), (.12, .72)]); L('ghead', [(.10, 0), (.17, .08), (.18, .18), (.14, .28), (0, .34)], (0, -.03, .68)); L('gbeak', [(.075, 0), (.05, .10), (.022, .19), (0, .24)], (0, -.17, .84), (math.radians(112), 0, 0)); L('gcrown', [(.15, 0), (.17, .04), (.13, .10), (.14, .14), (.08, .26), (.03, .36), (0, .42)], (0, -.02, .94))
        for i in range(9): f = M.Swarm('tail', *M.petal_mesh(1., .11, .08, -.06, 8, 4), 1, F, g); f.put(np.array([(0, .12, -.45)]), np.array([(math.pi / 2, math.radians(90 + (i - 4) * 9), 0)]), np.array([(1.5, 1.6, 1.5)])); f.obj.parent = s.root
        for sg in (-1, 1): a = M.tube('garm', np.array([(sg * .34, -.02, .38), (sg * .62, -.18, .10), (sg * .40, -.42, .02)]), .08, B, g); a.parent = s.root
    def flap(s, t, a=26., f=.8, base=8.):
        q = math.sin(t * f * 6.283); [setattr(h, 'rotation_euler', (0, -sg * math.radians(base + a * q), 0)) for h, sg in s.w]; q2 = math.sin(t * f * 6.283 - .9); [setattr(h, 'rotation_euler', (0, -sg * math.radians(a * .75 * q2 - 4), 0)) for h, sg in s.t]


def vishnu(g='vishnu', mat=None, h=1.85):
    """Four arms: the lower pair open and giving, the upper pair raised with the disc and the conch. Facing -Y, feet at z = 0. Returns (object, right upper hand, left upper hand)."""
    T = yagna.Tailor(); base = dict(hips=.93, lean=.0, twist=0, aR=(-.10, -.02, .08), aL=(.10, .0, .08), head=.04, mk=1.35, shaven=1); lo = dict(base, R=(-.20, -.30, -.30), L=(.20, -.26, -.34), pole=(.7, .3, -.4)); up = dict(base, R=(-.36, -.08, .16), L=(.36, -.08, .16), pole=(1., .1, -.5)); m = mat or rimmed('vdark', (.020, .022, .040), k=2.4); ob = []
    for i, q in enumerate((lo, up)): me = T.mesh(q, 'king', 0, 0).copy(); [me.materials.__setitem__(j, m) for j in range(len(me.materials))]; o = bpy.data.objects.new('vishnu%d' % i, me); core.coll(g).objects.link(o); ob.append(o)
    ob[1].parent = ob[0]; T.done(); sh = 1.42; return ob[0], V((-.52, -.10, sh + .20)), V((.52, -.10, sh + .20))


class Chakra:
    def __init__(s, g='vishnu', R=.26, k=30., col=(1., .74, .30)):
        s.o = M.empty('chakra', g); m = mats.emit_mat('chk', col, k); q = np.linspace(0, 6.283, 64); a = M.tube('ck_r', np.stack([R * np.cos(q), 0 * q, R * np.sin(q)], -1), R * .07, m, g, closed=True); a.parent = s.o; a = M.tube('ck_i', np.stack([R * .35 * np.cos(q), 0 * q, R * .35 * np.sin(q)], -1), R * .05, m, g, closed=True); a.parent = s.o; a = np.arange(20) * 6.283 / 20
        t = M.Swarm('ck_t', np.array([(0, -.02, -.055), (0, .02, -.055), (0, .02, .055), (0, -.02, .055), (.16, 0, .03)]) * R / .26, [(0, 1, 2, 3), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], 20, m, g, smooth=False); t.put(np.stack([R * np.cos(a), 0 * a, R * np.sin(a)], -1), np.stack([0 * a, -a, 0 * a], -1)); t.obj.parent = s.o
        for i in range(8): b = i * 6.283 / 8; w = core.rod('ck_s', (0, 0, 0), (R * math.cos(b), 0, R * math.sin(b)), R * .025, m, g); w.parent = s.o
        for o in s.o.children: o.visible_shadow = False
        s.l = core.point_light('ckl', (0, 0, 0), 60, (1, .72, .34), .1, g); s.l.parent = s.o
    def __call__(s, t, spin=9.): s.o.rotation_euler = (0, -t * spin, 0)
