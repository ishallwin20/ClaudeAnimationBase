# rk/kovil.py: a small Tamil temple by the sea, as separate stones, so that a wave can break it and people can build it again. Metres, z up, facing -Y.
#   Parts()                  a Mason whose every box, dome and slab stays a part: put(off, rot, k) moves them all from numpy; rise(), smash() make the moves
#   vimana, mandapa          a square shrine (moulded plinth, walls in courses, pilasters, rolled eave, corner shrines, a domed crown) and a pillared porch
#   velstone                 the granite spear of Saluvankuppam: a tapering shaft, a ringed neck, a bud tip, on a brick platform
#   boulder, inscription     a granite boulder with one flat face, and Tamil words cut into it that fill with gold (`lit`)
#   strata_mat, Slab, Slice  the ground cut open: layers by height, a block whose top can rise, and a sea crossing it seen from the side
#   surge                    a wall of water for dwarka.Flat     lampstand     a tall brass lamp     kazhanju    little gold balls poured in a heap
# First used by reel/murugan-tsunami.
import bpy, bmesh, math, json, os
import numpy as np
from mathutils import Vector
from . import core, mats, macro as M, dwarka as DW, setu
from .macro import NT
V = Vector; fb, ssn = DW.fb, DW.ssn


# ------------------------------------------------------------------ materials; `rest` keeps a texture on a stone that flies
def at_rest(m):
    t = m.node_tree; a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'rest'
    for l in list(t.links):
        if l.from_node.type == 'TEX_COORD' and l.from_socket.name == 'Object': s = l.to_socket; t.links.remove(l); t.links.new(a.outputs['Vector'], s)
    return m
def brick_mat(name='kbrick', plaster=.45, wet=0., rest=True, soot=.35):
    """Big old bricks (41 x 7 cm) laid in lime, with what is left of a lime plaster. plaster 0..1 = how much still clings."""
    m = mats.principled(name, (.4, .15, .08), .88); n = NT(m); p = n.p
    if rest: a = n('Attribute'); a.attribute_name = 'rest'; co = a.outputs['Vector']
    else: co = n('TexCoord').outputs['Object']
    wo = n('TexNoise', Scale=2.6, Detail=4., Vector=co).outputs[0]; x = n('SeparateXYZ', Vector=co); u = n.m('ADD', n.m('ADD', x.outputs[0], x.outputs[1]), n.m('MULTIPLY', wo, .10)); c = n('CombineXYZ'); n.l(u, c.inputs[0]); n.l(n.m('ADD', x.outputs[2], n.m('MULTIPLY', wo, .055)), c.inputs[1])
    b = n('TexBrick', Vector=c.outputs[0]); b.inputs['Scale'].default_value = 1.; b.inputs['Brick Width'].default_value = .41; b.inputs['Row Height'].default_value = .088; b.inputs['Mortar Size'].default_value = .010; b.inputs['Mortar Smooth'].default_value = .4; b.inputs['Bias'].default_value = -.1
    b.inputs['Color1'].default_value = (.40, .155, .085, 1); b.inputs['Color2'].default_value = (.21, .082, .052, 1); b.inputs['Mortar'].default_value = (.33, .265, .20, 1)
    z = n('TexNoise', Scale=1.1, Detail=9., Roughness=.68, Vector=co).outputs[0]; f = n('TexNoise', Scale=11., Detail=6., Roughness=.7, Vector=co).outputs[0]; up = n.m('ABSOLUTE', n('SeparateXYZ', Vector=n('NewGeometry').outputs['Normal']).outputs[2]); flat = n.rng(up, .55, .8)
    k = n.mix(flat, b.outputs['Color'], (.36, .125, .062)); k = n.mix(n.m('MULTIPLY', n.rng(f, .35, .75), .5), k, n.mix(1., k, (.45, .40, .36), 'MULTIPLY')); pl = n.m('MULTIPLY', n.rng(z, 1.02 - plaster, 1.08 - plaster), 1.); k = n.mix(pl, k, n.mix(f, (.40, .345, .27), (.64, .575, .47)))
    so = n('TexNoise', Scale=.7, Detail=7., Vector=co); k = n.mix(n.m('MULTIPLY', n.rng(so.outputs[0], .52, .72), soot), k, (.045, .038, .034)); n.l(k, p.inputs['Base Color'])
    h = n.m('ADD', n.m('MULTIPLY', n.m('MAXIMUM', n.m('SUBTRACT', 1., b.outputs['Fac']), pl), .6), n.m('MULTIPLY', f, .5)); n.l(n.bump(h, .7, .02), p.inputs['Normal']); p.inputs['Roughness'].default_value = .88 - .5 * wet; p.inputs['Specular IOR Level'].default_value = .25 + .4 * wet; return m
def granite_mat(name='kgranite', tint=(4.6, 4.1, 3.5), sc=.42, rest=True, rough=1.05):
    m = mats.pbr_mat(name, 'Rock030', sc, tint, rough, .9, var=.16); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .25; return at_rest(m) if rest else m
def weed(m, k=.75, col=((.030, .060, .020), (.13, .15, .055))):
    """Green fur on whatever a stone turns up to the sky, in patches."""
    n = NT(m); c = n.p.inputs['Base Color'].links[0].from_socket; g = n('NewGeometry'); up = n('SeparateXYZ', Vector=g.outputs['Normal']).outputs[2]; z = n('TexNoise', Scale=2.2, Detail=9., Roughness=.7, Vector=g.outputs['Position']).outputs[0]; q = n.rng(n.m('ADD', n.m('MULTIPLY', up, .30), n.m('MULTIPLY', z, 1.25)), .74, 1.02); n.l(n.mix(n.m('MULTIPLY', q, k), c, n.mix(z, *col)), n.p.inputs['Base Color']); return m
_P = {}
def palette():
    if not _P: _P.update(brick=brick_mat(), plaster=brick_mat('kplaster', .70), granite=granite_mat(), pale=granite_mat('kpale', (6.2, 5.6, 4.8), .6), dark=mats.principled('kdark', (.020, .015, .012), .95), glow=mats.principled('kglow', (.5, .26, .08), .8, 0., (1., .40, .08), 2.4), gold=M.gold('kgold', .34, (.95, .60, .20), .3))
    return _P


# ------------------------------------------------------------------ stones that stay apart
class Parts(DW.Mason):
    KEYS = ('brick', 'plaster', 'granite', 'pale', 'dark', 'glow', 'gold')
    def __init__(s): super().__init__(); s.N = []; s.T = []
    def add(s, key, v, f, smooth=False): super().add(key, v, f, smooth); s.N.append(len(v)); s.T.append(key in ('glow', 'dark'))
    def build(s, name, g, loc=(0, 0, 0)):
        s.v0 = np.concatenate(s.P).astype(np.float32); s.id = np.repeat(np.arange(len(s.N)), s.N); s.k = len(s.N); s.c = np.stack([np.bincount(s.id, s.v0[:, i]) / np.array(s.N) for i in range(3)], -1); s.lo = np.full(s.k, 1e9); np.minimum.at(s.lo, s.id, s.v0[:, 2]); s.d = s.v0 - s.c[s.id]
        me = bpy.data.meshes.new(name); me.from_pydata(s.v0.tolist(), [], s.Q); P = palette(); [me.materials.append(P[k]) for k in s.KEYS]; me.polygons.foreach_set('material_index', s.K); me.polygons.foreach_set('use_smooth', s.S); a = me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', s.v0.ravel()); me.update()
        s.o = bpy.data.objects.new(name, me); s.o.location = loc; core.coll(g).objects.link(s.o); r = np.random.RandomState(len(s.N)); s.r = r.rand(s.k, 6); s.n3 = r.normal(size=(s.k, 3)); s.rad = np.zeros(s.k); np.maximum.at(s.rad, s.id, np.linalg.norm(s.d, axis=1)); return s
    def put(s, off=0., rot=None, k=1.):
        d = s.d * (np.broadcast_to(np.asarray(k, np.float32), (s.k,))[s.id][:, None]); d = np.einsum('nij,nj->ni', M.euler_mats(rot.astype(np.float32))[s.id], d) if rot is not None else d; P = d + (s.c + off)[s.id]; s.o.data.vertices.foreach_set('co', P.astype(np.float32).ravel()); s.o.data.update()
    def hide(s, on): s.o.hide_render = bool(on)
    def rise(s, t, t0, t1, drop=1.6, dur=.34):
        """The stones come down into place, course by course, between t0 and t1."""
        h = (s.lo - s.lo.min()) / max(1e-6, np.ptp(s.lo)); a = t0 + (t1 - t0 - dur) * np.clip(h + .06 * (s.r[:, 0] - .5), 0, 1); q = np.clip((t - a) / dur, 0, 1); e = 1 - (1 - q) ** 3; o = np.zeros((s.k, 3)); o[:, 2] = drop * (1 - e); o[:, :2] = (s.r[:, 1:3] - .5) * .5 * (1 - e)[:, None]; s.put(o, s.n3 * .35 * (1 - e)[:, None], np.where(q > 0, .35 + .65 * e, 0.))
    def smash(s, t, ts, way=(-1, 0), speed=16., push=7., keep=.0, floor=0., spin=2.2, lift=1.2):
        """A wall of water goes through at `speed` from ts on. Stones whose foot is below `keep` stay; the rest are thrown along `way` and lie where they land."""
        w = np.array((*way, 0.)); pr = s.c @ w; q = np.maximum(0., t - (ts + (pr - pr.min()) / speed + .10 * s.r[:, 0])); go = (s.lo >= keep) & (s.rad < 40); f = push * (.35 + .9 * s.r[:, 1]) * (.5 + .5 * np.clip((s.c[:, 2] - floor) / 4., 0, 1.3)); vz = lift * (s.r[:, 2] - .25) * 2; z0 = s.c[:, 2] - floor - .38 * s.rad; z0 = np.maximum(z0, .02)
        tl = (vz + np.sqrt(vz ** 2 + 4 * 4.9 * z0)) / 9.8; a = np.minimum(q, tl); o = (w[None] * (f * (1 - np.exp(-q * 1.6)) / 1.6)[:, None] + np.stack([s.n3[:, 0], s.n3[:, 1], 0 * f], -1) * (.8 * (1 - np.exp(-q * 2)))[:, None]) * go[:, None]; o[:, 2] += (vz * a - 4.9 * a ** 2) * go; s.put(o, s.n3 * (spin * np.minimum(a, .9))[:, None] * go[:, None], np.where(np.array(s.T) & (q > 0), 0., 1.))


sq4 = lambda w: np.array([(-w, -w), (w, -w), (w, w), (-w, w)], float)
def rsq(w, n=6, r=.28):
    """A square with rounded corners (the plan of an eave or a dome)."""
    q = []
    for cx, cy, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)): q += [(cx * w * (1 - r) + w * r * math.cos(math.radians(a0 + 90 * i / n)), cy * w * (1 - r) + w * r * math.sin(math.radians(a0 + 90 * i / n))) for i in range(n + 1)]
    return np.array(q)
def shell(p, key, out, prof, at, th=.18, bands=None, step=.75):
    """An eave or a dome as separate curved stones (closed solids th thick, as a share of the radius), so that it breaks into rubble and not into one big hat."""
    q = np.concatenate([a + (b - a) * np.linspace(0, 1, max(1, int(round(np.linalg.norm(b - a) / step))), endpoint=False)[:, None] for a, b in zip(out, np.roll(out, -1, 0))]); n = len(q); m = max(1, int(round(step / max(1e-6, np.linalg.norm(q[1] - q[0]))))) if n > 40 else (2 if n > 20 else 1); bands = bands or [(0, len(prof) - 1)]
    for b0, b1 in bands:
        L = prof[b0:b1 + 1]; k = len(L)
        for a in range(0, n, m):
            I = [(a + i) % n for i in range(min(m, n - a) + 1)]; w = len(I); O = np.concatenate([np.c_[q[I] * r, np.full(w, z)] for r, z in L]); J = np.concatenate([np.c_[q[I] * r * (1 - th), np.full(w, z)] for r, z in L]); N = k * w; f = [(i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j) for i in range(k - 1) for j in range(w - 1)]; f += [tuple(N + x for x in reversed(t)) for t in f]
            for i in range(k - 1): f += [(i * w, (i + 1) * w, N + (i + 1) * w, N + i * w), (i * w + w - 1, N + i * w + w - 1, N + (i + 1) * w + w - 1, (i + 1) * w + w - 1)]
            for j in range(w - 1): f += [(j + 1, j, N + j, N + j + 1), ((k - 1) * w + j, (k - 1) * w + j + 1, N + (k - 1) * w + j + 1, N + (k - 1) * w + j)]
            p.add(key, np.concatenate([O, J]) + np.array(at), f)
_wr = np.random.RandomState(11)
def wall(p, key, x0, x1, y, z0, h, th, along='x', n=6, L=.95, gap=None, rag=0.):
    """A wall in courses of long blocks, broken bond; gap = (a, b, top) leaves a door; rag 0..1 = how much of its top has fallen."""
    ch = h / n; st = key in ('granite', 'pale'); g = -.022 if st else .004
    for i in range(n):
        z = z0 + ch * (i + .5); a = x0 - (.5 * L if i % 2 else 0)
        while a < x1 - 1e-3:
            for lo, hi in ([(max(a, x0), min(a + L, x1))] if not gap or z > gap[2] else [(max(a, x0), min(a + L, gap[0])), (max(a, gap[1]), min(a + L, x1))]):
                if hi - lo > .05 and _wr.rand() > rag * ((i + 1) / n) ** 2.2: c, d = ((lo + hi) / 2, y + (_wr.uniform(-.018, .018) if st else _wr.uniform(-.008, .008)), z), (hi - lo + g, th, ch + g); p.box(key, c if along == 'x' else (c[1], c[0], z), d if along == 'x' else (d[1], d[0], d[2]))
            a += L
KALASHA = ((.0, 0), (.42, 0), (.50, .10), (.30, .22), (.72, .62), (.80, .90), (.62, 1.22), (.24, 1.45), (.40, 1.62), (.18, 1.80), (.12, 2.3), (.0, 2.8))
def kuta(p, key, x, y, z, s=.5, trim=None):
    """A little square shrine with a dome: what stands on the eaves of a Dravida tower."""
    p.box(key, (x, y, z + .42 * s), (1.5 * s, 1.5 * s, .84 * s)); p.box('dark', (x, y - .755 * s, z + .40 * s), (.5 * s, .03, .5 * s)); p.plan(trim or key, rsq(.95 * s, 3), [(1., 0), (1.08, .10 * s), (.86, .22 * s)], (x, y, z + .84 * s)); p.plan(key, rsq(.80 * s, 4), [(.92, 0), (1.04, .18 * s), (1., .45 * s), (.72, .78 * s), (.30, .98 * s), (.06, 1.02 * s)], (x, y, z + 1.02 * s)); p.turn(trim or key, [(r * .16 * s, q * .16 * s) for r, q in KALASHA], (x, y, z + 2.0 * s), 8)
def vimana(p, key='brick', trim=None, w=2.3, h=2.3, door=.52, lit=True, tiers=1, z=0., gold=True, plinth=.9, step=1., stairs=True):
    """w = half the width of the walls; the top of the finial is about z + plinth + h + 1.95 w (one tier)."""
    trim = trim or key; q = plinth
    for k, a, b in ((1.24, 0, .26), (1.16, .26, .46), (1.22, .46, .62), (1.10, .62, .84), (1.18, .84, 1.)): wall(p, trim if k > 1.2 else key, -w * k, w * k, -w * k + .16, z + a * q, (b - a) * q, .34, 'x', 1, 1.1); wall(p, trim if k > 1.2 else key, -w * k, w * k, w * k - .16, z + a * q, (b - a) * q, .34, 'x', 1, 1.1); wall(p, key, -w * k, w * k, -w * k + .16, z + a * q, (b - a) * q, .34, 'y', 1, 1.1); wall(p, key, -w * k, w * k, w * k - .16, z + a * q, (b - a) * q, .34, 'y', 1, 1.1)
    p.box(key, (0, 0, z + q * .5), (w * 2.0, w * 2.0, q * .98)); [p.box(trim, (0, -w * 1.24 - .15 - .27 * (3 - i), z + q * (i + 1) / 8.6), (door * 2.7, .30, q * (i + 1) / 4.3)) for i in range(4) if stairs]
    z1 = z + q; n = max(4, round(h / .36)); wall(p, key, -w, w, -w + .22, z1, h, .44, 'x', n, .95, (-door, door, z1 + h * .72)); wall(p, key, -w, w, w - .22, z1, h, .44, 'x', n); wall(p, key, -w, w, -w + .22, z1, h, .44, 'y', n); wall(p, key, -w, w, w - .22, z1, h, .44, 'y', n)
    p.box('glow' if lit else 'dark', (0, -w + .62, z1 + h * .36), (door * 2.05, .05, h * .73)); [p.box(trim, (sx * (door + .11), -w - .05, z1 + h * .37), (.22, .20, h * .76)) for sx in (-1, 1)]; p.box(trim, (0, -w - .06, z1 + h * .79), (door * 2 + .62, .24, h * .10))
    for sx in (-1, -.52, .52, 1):
        for a in (0, 1, 2, 3): x, y = sx * (w - .12), -w - .06; x, y = [(x, y), (-y, x), (-x, -y), (y, -x)][a]; p.box(trim, (x, y, z1 + h * .44), (.24, .24, h * .88)); p.box(trim, (x, y, z1 + h * .90), (.36, .36, h * .07))
    z2 = z1 + h; E = [(1., -.10), (1.16, -.05), (1.20, .06), (1.14, .22), (1.0, .36), (.93, .40)]; shell(p, trim, rsq(w * 1.06, 3, .10), [(k, a * w * .42 + .04) for k, a in E], (0, 0, z2), .40, step=.75 * step); z3 = z2 + .20 * w
    for i in range(tiers):
        f = 1 - .24 * i; W = w * f; s = .30 * W
        for a in range(4):
            x, y = -W * .80, -W * .80; x, y = [(x, y), (-y, x), (-x, -y), (y, -x)][a]; kuta(p, key, x, y, z3, s, trim); bx, by = [(0, -W * .84), (W * .84, 0), (0, W * .84), (-W * .84, 0)][a]; lx = a % 2 == 0; p.box(key, (bx, by, z3 + .42 * s), ((2.2, 1.2, .84) if lx else (1.2, 2.2, .84)) * np.array(s)); g = np.linspace(0, math.pi, 9); e = 1.35 * s
            pr = [(math.cos(q_) * .78 * s, z3 + .84 * s + math.sin(q_) * .95 * s) for q_ in g]; v = [((bx - e, by + c, d) if lx else (bx + c, by - e, d)) for c, d in pr] + [((bx + e, by + c, d) if lx else (bx + c, by + e, d)) for c, d in pr]; p.add(trim, v, [(j, j + 1, j + 10, j + 9) for j in range(8)] + [tuple(range(9)), tuple(range(17, 8, -1))])
        H = .62 * W; r_ = W * .66; [wall(p, key, -r_, r_, sg * (r_ - .15), z3, H, .30, ax, 3, .7) for sg in (-1, 1) for ax in 'xy']; shell(p, trim, rsq(W * .78, 3, .12), [(k, a * W * .34 + .02) for k, a in E], (0, 0, z3 + H), .52, step=.6 * step); z3 += H + .15 * W; w_ = W
    W = w_ * .52; [p.box(key, (sx * W * .375, sy * W * .375, z3 + .22 * W), (W * .75, W * .75, .5 * W)) for sx in (-1, 1) for sy in (-1, 1)]; [p.box('dark', (sx * W * .755 if a else 0, 0 if a else sx * W * .755, z3 + .22 * W), ((.03, .5 * W, .34 * W) if a else (.5 * W, .03, .34 * W))) for a in (0, 1) for sx in (-1, 1)]; z4 = z3 + .44 * W
    shell(p, trim, rsq(W, 5, .30), [(.90, 0), (1.20, .04 * W), (1.26, .18 * W), (1.18, .42 * W), (1.10, .72 * W), (.92, 1.02 * W), (.62, 1.28 * W), (.30, 1.42 * W), (.10, 1.46 * W)], (0, 0, z4), .22, [(0, 3), (3, 6), (6, 8)] if step == 1. else [(i, i + 1) for i in range(8)], .5 * step); p.turn('gold' if gold else trim, [(r * .26 * W, q_ * .26 * W) for r, q_ in KALASHA], (0, 0, z4 + 1.42 * W), 16); return z4 + 2.15 * W
def mandapa(p, key='granite', trim=None, at=(0, -4.6), nx=4, ny=2, dx=1.5, dy=1.7, h=2.3, z=0., base=.6):
    """A porch of squared pillars under slabs."""
    trim = trim or key; X = [(i - (nx - 1) / 2) * dx for i in range(nx)]; Y = [at[1] + (j - (ny - 1) / 2) * dy for j in range(ny)]; W, D = dx * (nx - 1) + 1., dy * (ny - 1) + 1.; [p.box(key, (at[0] - W / 2 + W * (i + .5) / 5, at[1], z + base / 2), (W / 5 + .005, D, base)) for i in range(5)]; [p.box(trim, (0, at[1] - D / 2 - .15 - .28 * (2 - i), z + base * (i + .5) / 3.3), (1.7, .30, base * (i + 1) / 3.3)) for i in range(3)]
    for x in X:
        for y in Y: c = at[0] + x; p.box(key, (c, y, z + base + .24), (.44, .44, .48)); a = np.linspace(0, 2 * math.pi, 9)[:-1] + math.pi / 8; p.plan(key, np.stack([np.cos(a), np.sin(a)], -1), [(.215, 0), (.205, h * .50)], (c, y, z + base + .48)); p.box(key, (c, y, z + base + .48 + h * .5 + .16), (.40, .40, .32)); p.box(trim, (c, y, z + base + h - .10), (.74, .42, .20))
    [p.box(key, (at[0], y, z + base + h + .13), (W, .40, .26)) for y in Y]; [p.box(trim, (at[0] - W / 2 + W * (i + .5) / 6, at[1], z + base + h + .36), (W / 6 + .003, D + .5, .20)) for i in range(6)]; p.plan(trim, np.array([(-1, -1), (1, -1), (1, 1), (-1, 1)]) * np.array((W / 2 + .20, D / 2 + .32)), [(1., .0), (1.06, .05), (1.03, .16), (.95, .24)], (at[0], at[1], z + base + h + .42)); return z + base + h + .7


# ------------------------------------------------------------------ the spear, the boulder, its writing
def velstone(at=(0, 0, 0), H=1.75, g='vel', platform=True, mat=None, seed=2):
    """A square granite shaft narrowing downwards into the paving, a neck with two rings, a bud for a tip."""
    m = mat or granite_mat('velgranite', (9.5, 8.7, 7.6), .9, rest=False); pr = [(.115, 0), (.125, .25), (.130, .50), (.132, .64), (.118, .685), (.140, .70), (.140, .725), (.112, .735), (.112, .755), (.138, .765), (.138, .785), (.106, .80), (.112, .84), (.110, .89), (.092, .94), (.058, .98), (.016, 1.)]
    n = 40; a = np.linspace(0, 2 * math.pi, n, endpoint=False); P = []
    q = np.array(pr); u = np.interp(np.linspace(0, len(pr) - 1, 120), np.arange(len(pr)), q[:, 1]); R = np.interp(np.linspace(0, len(pr) - 1, 120), np.arange(len(pr)), q[:, 0])
    for z, r in zip(u, R): e = 7. if z < .66 else 7. - 4.6 * min(1., (z - .66) / .12); c, s_ = np.cos(a), np.sin(a); k = (np.abs(c) ** e + np.abs(s_) ** e) ** (-1 / e); P.append(np.stack([r * k * c, r * k * s_ * .86, 0 * a + z * H], -1))
    P = np.array(P); nz = fb(P[..., 0] * 9 + seed, P[..., 1] * 9, P[..., 2] * 6, 1., 5, 5); P[..., :2] *= (1 + .13 * nz)[..., None]; k = len(P); f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)] + [tuple(range((k - 1) * n, k * n))]
    me = bpy.data.meshes.new('vel'); me.from_pydata(P.reshape(-1, 3).tolist(), [], f); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(f)); o = bpy.data.objects.new('vel', me); core.coll(g).objects.link(o); o.location = at; o.rotation_euler = (.02, .03, .1)
    if platform: p = Parts(); [wall(p, 'brick', -1.25 + .22 * i, 1.25 - .22 * i, y, -.42 + .21 * i, .21, .30, 'x', 1, .42) for i in range(2) for y in np.arange(-1.1 + .22 * i, 1.12 - .22 * i, .30)]; p.build('velbase', g, at)
    return o
def boulder(at=(0, 0, 0), s=(3.3, 2.3, 4.0), g='boulder', seed=5, face=-1.45, mat=None, sub=6):
    """A pale granite boulder; everything in front of y = face is planed off (with a little roughness left)."""
    P, f = setu.rock(seed, sub, None); P = P * np.array(s); 
    if face is not None: k = np.maximum(face - P[:, 1], 0); P[:, 1] += k * .97
    P[:, 1] += .05 * fb(P[:, 0] * .9, P[:, 1] * .9, P[:, 2] * .9, 1., 3); me = bpy.data.meshes.new('boulder'); me.from_pydata(P.tolist(), [], f); me.materials.append(mat or granite_mat('boulderm', (7.4, 6.4, 5.3), .30, rest=False)); me.polygons.foreach_set('use_smooth', [True] * len(f)); o = bpy.data.objects.new('boulder', me); core.coll(g).objects.link(o); o.location = at; return o
class Inscription:
    """rows = lists of Tamil words (from assets/vel/tamil.json) cut into the -Y face of `rock`. lit(k, sweep): 0 = a dark cut; gold up to `sweep` (0 the first row .. 1 the last)."""
    def __init__(s, rock, rows, em=.30, top=3.1, lead=.46, w=3.2, g='letters', path='assets/vel/tamil.json'):
        D = json.load(open(os.path.join(core.ROOT, path))); m = s.m = mats.principled('cut', (.050, .036, .028), .9); n = NT(m); s.k, s.s = n('Value'), n('Value'); s.k.outputs[0].default_value = 0.; s.s.outputs[0].default_value = 0.; a = n('Attribute'); a.attribute_name = 'ord'; q = n.rng(n.m('SUBTRACT', s.s.outputs[0], a.outputs['Fac']), 0., .10); n.p.inputs['Emission Color'].default_value = (1., .33, .02, 1); n.l(n.m('MULTIPLY', q, s.k.outputs[0]), n.p.inputs['Emission Strength'])
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); inv = rock.matrix_world.inverted(); s.O = []
        for r, words in enumerate(rows):
            W = sum(D[x]['w'] for x in words) * em + .16 * (len(words) - 1); k = min(1., w / W); x = -W * k / 2
            for i, wd in enumerate(words):
                e = em * k; d = D[wd]; cu = bpy.data.curves.new('ins', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cx = x + d['w'] * e / 2
                for L in d['loops']:
                    sp = cu.splines.new('POLY'); sp.points.add(len(L) - 1); sp.use_cyclic_u = True; [setattr(pt, 'co', (cx + u * e, top - r * lead + v * e, 0, 1)) for pt, (u, v) in zip(sp.points, L)]
                t = bpy.data.objects.new('ins', cu); core.sc.collection.objects.link(t); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); out = []
                for u, z, _ in co:
                    ok, h, nn, _i = rock.ray_cast(inv @ V((u, rock.location.y - 9, z)), inv.to_3x3() @ V((0, 1, 0))); p = rock.matrix_world @ h if ok else V((u, rock.location.y, z)); out.append((p.x, p.y - .006, p.z))
                me.vertices.foreach_set('co', np.array(out).ravel()); me.materials.clear(); me.materials.append(m); at = me.attributes.new('ord', 'FLOAT', 'POINT'); at.data.foreach_set('value', [(r + (p[0] + w / 2) / w) / len(rows) for p in out]); o = bpy.data.objects.new('ins', me); core.coll(g).objects.link(o); o.visible_shadow = False; s.O.append(o); x += d['w'] * e + .16 * k
    def lit(s, k, sweep=2.): s.k.outputs[0].default_value = k; s.s.outputs[0].default_value = sweep


# ------------------------------------------------------------------ the ground, cut open
SEASAND = (.66, .55, .38)
def strata_mat(name, layers, var=.16, rough=.92, f=.9, shells=()):
    """layers = [(z_top, colour), ...] from the deepest up; the last colour goes on for ever. shells = [(z0, z1)]: bands flecked with shell."""
    m = mats.principled(name, (.4, .3, .2), rough); n = NT(m); g = n('NewGeometry'); co = g.outputs['Position']; x = n('SeparateXYZ', Vector=co); wob = n('TexNoise', Scale=.55, Detail=5., Vector=co).outputs[0]; z = n.m('ADD', x.outputs[2], n.m('MULTIPLY', n.m('SUBTRACT', wob, .5), var * 2.2)); c = layers[0][1]
    for (a, _), (_, col) in zip(layers, layers[1:]): c = n.mix(n.rng(z, a - .035, a + .035), c, col)
    fi = n('TexNoise', Scale=9., Detail=8., Roughness=.72, Vector=co).outputs[0]; st = n('Mapping', Vector=co); st.inputs['Scale'].default_value = (.35, .35, 9.); li = n('TexNoise', Scale=1.2, Detail=4., Vector=st.outputs[0]).outputs[0]; c = n.mix(n.m('MULTIPLY', n.rng(li, .38, .70), .42), c, n.mix(1., c, (.60, .54, .48), 'MULTIPLY')); c = n.mix(n.m('MULTIPLY', n.rng(fi, .50, .80), .34), c, n.mix(1., c, (.48, .42, .36), 'MULTIPLY'))
    for a, b in shells: vo = n('TexVoronoi', Scale=15., Vector=co); k = n.m('MULTIPLY', n.rng(vo.outputs['Distance'], .20, .14), n.m('MULTIPLY', n.rng(z, a, a + .05), n.rng(z, b, b - .05))); k = n.m('MULTIPLY', k, n.rng(n('SeparateColor', Color=vo.outputs['Color']).outputs[0], .35, .40)); c = n.mix(k, c, (.88, .82, .72))
    n.l(c, n.p.inputs['Base Color']); n.l(n.bump(n.m('ADD', fi, n.m('MULTIPLY', li, .8)), .8, .045), n.p.inputs['Normal']); n.p.inputs['Specular IOR Level'].default_value = .18; return m
class Slab:
    """A block of ground with a clean front at y = face: put(top) where top(X, Y) is the height of the surface."""
    def __init__(s, x=(-11, 11), face=.35, back=26., deep=-9., mat=None, g='slab', nx=150, ny=70, nz=56):
        from . import squirrel as SQ
        s.X = np.linspace(*x, nx)[None]; s.Y = (face + (back - face) * np.linspace(0, 1, ny) ** 1.6)[:, None]; s.w = np.linspace(0, 1, nz)[:, None]; s.deep, s.face = deep, face; s.G = SQ.Grid('slab', nz + ny, nx, mat, g, closed=False); s.n = .10 * fb(s.X * 1.3 + 0 * s.w, s.w * 9 + 0 * s.X, 0 * s.X * s.w, 1., 3, 5); s.m = .10 * fb(s.X * .7 + 0 * s.Y, s.Y * .7 + 0 * s.X, 0 * s.X * s.Y, 1., 7, 4)
    def put(s, top):
        t = top(s.X, s.Y) + s.m; f = t[:1]; z = s.deep + (f - s.deep) * s.w; A = np.stack([s.X + 0 * z, s.face + s.n * (1 - s.w ** 8), z], -1); B = np.stack([s.X + 0 * t, s.Y + 0 * t, t], -1); s.G.put(np.concatenate([A, B]).reshape(-1, 3))
class Slice:
    """A sea crossing the block, cut by the same knife: put(t, top, ground): both f(X, Y); where the water is thinner than a hand it is not there."""
    def __init__(s, x=(-11, 16), face=.30, back=26., mat=None, g='slice', nx=200, ny=46, nz=26):
        s.X = np.linspace(*x, nx)[None]; s.Y = (face + (back - face) * np.linspace(0, 1, ny) ** 1.5)[:, None]; s.w = np.linspace(0, 1, nz)[:, None]; s.face, s.nz = face, nz; s.G, s.f, s.g = DW._sheet('slice', nz + ny, nx, mat or DW.sea_mat('slicesea', deep=(.010, .085, .100), clear=.30, rough=.12), g, False); s.W = DW.Waves(.55, 5, wind=180., lo=1.6, hi=14.)
    def put(s, t, top, ground, foam=1.):
        z, _, _ = s.W(s.X, s.Y, t, 1.3); b = ground(s.X, s.Y); h = top(s.X, s.Y); d = h - b; k = ssn(d, .05, .9); T = b + d + z * k * 1.6 + .55 * k * fb(s.X * .5 - t * 1.6 + 0 * s.Y, s.Y * .5 + 0 * s.X, 0 * s.X * s.Y + t, 1., 2); T = np.where(d < .05, b - .5, T); gx = np.abs(np.gradient(h, axis=1)) / (s.X[0, 1] - s.X[0, 0]); fo = np.clip(.75 * ssn(gx, .25, 1.3) + .30 * fb(s.X * .9 + 0 * s.Y, s.Y * .9 + 0 * s.X, 0 * s.X * s.Y + t * 1.4, 1., 9) + .5 * np.exp(-(d / .35) ** 2) + .16, 0, 1) * foam
        f, bb = T[:1], np.minimum(b[:1], T[:1]); zz = bb + (f - bb) * s.w; n2 = fb(s.X * 1.1 - t * 2 + 0 * s.w, zz * 1.1, 0 * zz + t, 1., 4); A = np.stack([s.X + 0 * zz, 0 * zz + s.face - .05 * n2, zz], -1); B = np.stack([s.X + 0 * T, s.Y + 0 * T, T], -1); s.G.put(np.concatenate([A, B]).reshape(-1, 3)); ff = np.clip(fo[:1] * (.35 + .65 * np.exp(-((1 - s.w) * (f - bb) / .7) ** 2)) + .42 * n2 + .55 * ssn(gx[:1], .3, 1.4), 0, 1) * foam
        s.f.data.foreach_set('value', np.concatenate([ff, fo]).astype(np.float32).ravel()); s.g.data.foreach_set('value', np.concatenate([.12 + .5 * s.w ** 2 + .12 * n2, .10 + 0 * fo]).astype(np.float32).ravel())
def surge(y0, H=13., t=0., foot=2.2, bow=.0018):
    """A wall of water whose front stands at y = y0 and comes to -Y (for dwarka.Flat): foot = the churning step before it."""
    def h(X, Y): q = Y - y0 - 5. * fb(X * .07 + 0 * Y, 0 * X * Y + t * .35, 0 * X * Y, 1., 7) - bow * X * X; b = ssn(q, 0, 5.5); r = .9 * fb(X * .35 + 0 * Y, Y * .35 + 0 * X, 0 * X * Y + t * 1.3, 1., 5); return foot * ssn(q, -.5, .5) + (H - foot) * b * (1 - .22 * ssn(q, 9, 40)) + r * b, .55 * np.exp(-((q - 5.6) / 2.2) ** 2) + .60 * np.exp(-((q - .4) / 1.6) ** 2) + .26 * ssn(q, 0, 8) + .3 * r * b, np.clip(.42 * np.exp(-((q - 4.6) / 1.6) ** 2) + .20 * ssn(q, 0, 3) * np.exp(-np.maximum(q - 5, 0) / 5.) * (1 + 2.2 * fb(X * .16 + 0 * Y, Y * .16 + 0 * X, 0 * X * Y - t * .5, 1., 9)), 0, 1)
    return h


# ------------------------------------------------------------------ the king's gift
def lampstand(at, H=1.15, g='lampst', mat=None):
    """A temple's standing lamp in brass: a stepped foot, a turned stem, a wide bowl with a lip. The flame goes at .top."""
    k = H / 1.15; b = mat or M.gold('lampbrass', .36, (.80, .50, .16), .5); o = core.lathe('lampst', [(r * k, z * k) for r, z in ((0, 0), (.24, 0), (.25, .03), (.20, .06), (.19, .10), (.11, .15), (.06, .20), (.045, .28), (.075, .33), (.075, .36), (.04, .41), (.032, .56), (.06, .61), (.06, .64), (.032, .69), (.03, .86), (.055, .92), (.10, .97), (.20, 1.03), (.235, 1.08), (.232, 1.095), (.20, 1.07), (.06, 1.02), (0, 1.015))], b, g, loc=at, segs=64, part=False); o['top'] = at[2] + 1.10 * k; return o
class Kazhanju:
    """n little gold balls that fall into a dish at `at` between t0 and t1 and stay in a heap."""
    def __init__(s, at, n=420, r=.014, R=.20, t0=0., t1=1.5, g='gold', seed=3, frm=1.1):
        q = np.random.RandomState(seed); va, fa = M.ico(1., 2); s.S = M.Swarm('kazh', va, fa, n, M.gold('kazhm', .22, (.98, .63, .18), .6), g); a = q.uniform(0, 6.28, n); d = R * np.sqrt(q.rand(n)) * (.55 + .45 * np.linspace(1, .5, n)); lay = np.sort(q.rand(n)); s.p = np.stack([d * np.cos(a), d * np.sin(a), r * .6 + .13 * lay * (1 - (d / R) ** 1.7 * .85)], -1) + np.array(at); s.t = t0 + (t1 - t0) * lay ** .85 + q.uniform(-.05, .05, n); s.j = q.normal(size=(n, 3)); s.h = frm; s.r = r * q.uniform(.8, 1.15, n); s.dish = None
    def put(s, t):
        T = math.sqrt(2 * s.h / 9.8); q = (t - s.t) / T; u = np.clip(q, 0, 1); b = np.clip(q - 1, 0, .5) / .5; P = s.p.copy(); P[:, 2] += s.h * (1 - u ** 2) + .035 * np.abs(s.j[:, 0]) * np.sin(b * math.pi); P[:, :2] += (s.j[:, :2] * .016) * (1 - u)[:, None] + (np.array((0., 0.)) - (s.p[:, :2] - s.p[:, :2].mean(0))) * (.72 * (1 - u))[:, None]; s.S.put(P, s.j * 2, np.where(q > -.02, s.r, 0.))
