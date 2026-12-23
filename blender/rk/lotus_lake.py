# rk/lotus_lake.py: a lotus lake under a three-peaked mountain (Trikuta, Bhagavata 8.2), for animals and gods in the water:
#   Water(...)       the surface (z = 0): swell, ring waves and churn computed per frame, foam where it is beaten: w.ring(t0, x, y, a), w.churn(x, y, r, a), w(t)
#   Spray(n)         drops thrown up: s.burst(t0, at, n, v), s.drip(fn) then s(t)
#   lotus(), pads()  golden lotuses (8.2.14-19: "shining golden lotus flowers") and floating leaves
#   trikuta()        the mountain with its three peaks, hazed
import bpy, bmesh, math
import numpy as np
from mathutils import Vector
from . import core, mats, macro as M
from .surasa import _fbm
V = Vector


class Water:
    def __init__(s, g='lake', size=160, n=250, col=(.010, .032, .036), swell=.018, rough=.07, seed=2, centre=(0, 0)):
        u = np.linspace(-1, 1, n); ax = np.sinh(u * 4.2) / math.sinh(4.2) * size; X, Y = np.meshgrid(ax + centre[0], ax + centre[1], indexing='ij'); s.X, s.Y = X.ravel(), Y.ravel(); s.n = n; s.swell = swell; s.R = []; s.C = []; r = np.random.RandomState(seed); s.w = [(r.uniform(0, 6.28), r.uniform(.7, 3.6), r.uniform(0, 6.28), r.uniform(.6, 1.)) for _ in range(9)]
        i = np.arange(n * n).reshape(n, n); q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); me = bpy.data.meshes.new('water'); me.from_pydata(np.stack([s.X, s.Y, 0 * s.X], -1).tolist(), [], q.tolist()); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); s.fo = me.attributes.new('foam', 'FLOAT', 'POINT')
        m = mats.principled('water', col, rough); p = M.NT(m); p.p.inputs['IOR'].default_value = 1.33; tc = p('TexCoord').outputs['Object']; tm = p('Value'); tm.outputs[0].driver_add('default_value').driver.expression = 'frame/24*.35'
        a = p('TexNoise', {'noise_dimensions': '4D'}, Scale=2.6, Detail=6., Vector=tc); p.l(tm.outputs[0], a.inputs['W']); b = p('TexNoise', {'noise_dimensions': '4D'}, Scale=11., Detail=4., Vector=tc); p.l(tm.outputs[0], b.inputs['W']); nb = p.bump(b.outputs[0], .10, .02, p.bump(a.outputs[0], .22, .06)); p.l(nb, p.p.inputs['Normal'])
        f = p('Attribute'); f.attribute_name = 'foam'; fn = p('TexNoise', Scale=7., Detail=9., Vector=tc); k = p.m('MULTIPLY', f.outputs['Fac'], p.rng(fn.outputs[0], .40, .62, .0, 1.), clamp=True); p.l(p.mix(k, (*col, 1), (.80, .86, .88, 1)), p.p.inputs['Base Color']); p.l(p.rng(k, 0, 1, rough, .75), p.p.inputs['Roughness'])
        me.materials.append(m); s.o = bpy.data.objects.new('water', me); core.coll(g).objects.link(s.o); s.mat = m
    def ring(s, t0, x, y, a=.08, v=1.5, w=.35, life=3.5): s.R.append((t0, x, y, a, v, w, life))
    def churn(s, x, y, r, a, fn=None): s.C.append((x, y, r, a, fn or (lambda t: 1.)))
    def __call__(s, t):
        z = np.zeros_like(s.X); foam = np.zeros_like(z); far = np.exp(-((s.X ** 2 + s.Y ** 2) / 60 ** 2))
        for a, f, ph, k in s.w: z += s.swell * k / f * np.sin((s.X * math.cos(a) + s.Y * math.sin(a)) * f + t * math.sqrt(9.8 * f) * .55 + ph)
        for t0, x, y, a, v, w, life in s.R:
            q = t - t0
            if 0 < q < life: d = np.hypot(s.X - x, s.Y - y); e = np.exp(-((d - v * q) / w) ** 2) * (1 - q / life) ** 1.4 / (1 + .5 * q); z += a * e * np.cos((d - v * q) / w * 2.4); foam += np.clip(a * 6, 0, 1) * e * .8
        for x, y, r, a, fn in s.C:
            k = fn(t); d = np.hypot(s.X - x, s.Y - y); e = np.exp(-(d / r) ** 2)
            if k > .01: z += a * k * e * (np.sin(s.X * 3.1 + t * 7.) * np.sin(s.Y * 2.7 - t * 6.1) + .6 * np.sin(s.X * 6.3 - t * 9.) * np.sin(s.Y * 7.1 + t * 11.)); foam += k * e * 1.2
        s.o.data.vertices.foreach_set('co', np.stack([s.X, s.Y, z * far], -1).astype(np.float32).ravel()); s.fo.data.foreach_set('value', np.clip(foam, 0, 1).astype(np.float32)); s.o.data.update()


class Spray:
    def __init__(s, n=2600, g='lake', size=.016, seed=5, glow=.12):
        n = int(n * 2.4); size *= .42
        m = mats.principled('drops', (.86, .93, .97), .12); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (.85, .93, 1, 1); b.inputs['Emission Strength'].default_value = glow
        s.n = n; s.S = M.Swarm('spray', *M.ico(1., 1), n, m, g, shadow=False); s.r = np.random.RandomState(seed); s.B = []; s.used = 0; s.size = size; s.P0 = np.zeros((n, 3)); s.V0 = np.zeros((n, 3)); s.T0 = np.full(n, 1e9); s.L = np.ones(n); s.Z = s.r.uniform(.35, 1.5, n) ** 1.6; s.D = None
    def burst(s, t0, at, n=500, v=5., spread=.5, up=1., r=.25, dur=.18):
        n = int(n * 2.4)
        i = np.arange(s.used, min(s.n, s.used + n)); s.used += n; k = len(i); a = s.r.rand(k) * 6.28; sp = v * s.r.uniform(.25, 1, k); s.P0[i] = np.array(at) + np.stack([np.cos(a), np.sin(a), 0 * a], -1) * (r * s.r.rand(k))[:, None]; s.V0[i] = np.stack([np.cos(a) * spread, np.sin(a) * spread, up * s.r.uniform(.5, 1, k)], -1) * sp[:, None]; s.T0[i] = t0 + s.r.rand(k) * dur
    def stream(s, t0, t1, fn, n=600, v=.5, jit=.05):
        """Drops that fall from a moving point: fn(t) -> where they leave."""
        n = int(n * 2.4)
        i = np.arange(s.used, min(s.n, s.used + n)); s.used += n; k = len(i); T = np.sort(t0 + (t1 - t0) * s.r.rand(k)); s.T0[i] = T; s.V0[i] = s.r.normal(size=(k, 3)) * v * .35; s.P0[i] = np.array([tuple(fn(t)) for t in T]) + s.r.normal(size=(k, 3)) * jit
    def __call__(s, t):
        q = t - s.T0; P = s.P0 + s.V0 * q[:, None]; P[:, 2] -= 4.9 * q * q; ok = (q > 0) & (P[:, 2] > -.05); P[~ok] = (0, 0, -50); vz = s.V0[:, 2] - 9.8 * np.clip(q, 0, 9); vel = s.V0.copy(); vel[:, 2] = vz; sp = np.linalg.norm(vel, axis=1) + 1e-6
        z = s.size * s.Z * ok; st = 1 + np.clip(sp * .42, 0, 3.2); rot = np.stack([0 * sp, np.arccos(np.clip(vel[:, 2] / sp, -1, 1)), np.arctan2(vel[:, 1], vel[:, 0])], -1); s.S.put(P, rot, np.stack([z, z, z * st], -1))


def lotus_mesh(R=.17, op=1., seed=1, tip=(.95, .30, .34), base=(1.0, .66, .20)):
    """One golden lotus, pink at the tips: (verts, faces, colours). op = how far open (.5 a bud, 1 full)."""
    r = np.random.RandomState(seed); Vs, Fs, Cs, o = [], [], [], 0
    for ring, (n, tilt, k) in enumerate(((9, 18, 1.), (9, 38, .94), (7, 58, .82), (6, 74, .62))):
        for i in range(n):
            v, f = M.petal_mesh(R * k, R * .27 * k, .75, .22, 8, 4, seed=ring * 9 + i); a = 6.283 * (i + .5 * (ring % 2)) / n + r.uniform(-.06, .06); e = math.radians(90 - (90 - tilt) * op + r.uniform(-4, 4)); u = np.clip(v[:, 0] / (R * k), 0, 1); x = v[:, 0] * math.cos(e) - v[:, 2] * math.sin(e) + R * .10; z = v[:, 0] * math.sin(e) + v[:, 2] * math.cos(e)
            Vs.append(np.stack([x * math.cos(a) - v[:, 1] * math.sin(a), x * math.sin(a) + v[:, 1] * math.cos(a), z], -1)); Fs += [tuple(j + o for j in q) for q in f]; Cs.append(np.array(base) + (np.array(tip) - np.array(base)) * (u ** 2.2)[:, None]); o += len(v)
    return np.concatenate(Vs), Fs, np.concatenate(Cs)
def lotus_mat():
    if 'lotusm' in mats.MATS: return mats.MATS['lotusm']
    m = M.col_mat('lotusm', .42, .35, noise=.05); mats.MATS['lotusm'] = m; return m
def lotus(name='lotus', g='lake', R=.17, op=1., seed=1, stem=.0, **kw):
    v, f, c = lotus_mesh(R, op, seed, **kw); me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f); a = me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype(np.float32).ravel()); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); me.materials.append(lotus_mat()); o = bpy.data.objects.new(name, me); core.coll(g).objects.link(o)
    h = core.lathe(name + '_h', [(R * .10, 0), (R * .22, R * .30), (R * .21, R * .34), (0, R * .35)], mats.principled('lhub', (.80, .58, .10), .6), g, segs=24, part=False); h.parent = o
    if stem: st = M.tube(name + '_s', np.array([(0, 0, .01), (.01, .01, -stem * .5), (-.015, 0, -stem)]), R * .055, mats.principled('lstem', (.10, .22, .05), .5), g); st.parent = o
    return o
def pads(n, box, g='lake', seed=3, keep=None, r=(.16, .42)):
    """Lotus leaves flat on the water inside box = (x0, x1, y0, y1); keep(x, y) -> False leaves a gap."""
    s = np.random.RandomState(seed); k = 73; a = np.linspace(.13, 6.283 - .13, k); v = [(0, 0, .008)]; f = [(0, i, i + 1) for i in range(1, k)]; P = []
    for j, q_ in enumerate((.30, .62, .90, 1.)):       # shallow ribs from the middle, a lip turned up at the rim
        v += [(math.cos(q) * q_ * (1 + .025 * math.sin(q * 7) * q_), math.sin(q) * q_ * (1 + .025 * math.sin(q * 7) * q_), (.012 * abs(math.sin(q * 9)) * q_ + (0, .0, .012, .075)[j] + .02 * q_ * math.sin(q * 3))) for q in a]
        if j: f += [(1 + (j - 1) * k + i, 1 + j * k + i, 2 + j * k + i, 2 + (j - 1) * k + i) for i in range(k - 1)]
    while len(P) < n:
        x, y = s.uniform(box[0], box[1]), s.uniform(box[2], box[3])
        if keep is None or keep(x, y): P.append((x, y, .026 + (.005 * len(P)) % .02))
    m = mats.MATS.get('padm') or M.col_mat('padm', .34, .10, noise=.35); mats.MATS['padm'] = m; S = M.Swarm('pads', np.array(v, np.float32), f, n, m, g, np.array([(.018, .075, .022), (.028, .105, .026), (.050, .120, .028), (.090, .080, .022)])[s.randint(0, 4, n)]); S.put(np.array(P), np.stack([s.uniform(-.05, .05, n), s.uniform(-.05, .05, n), s.rand(n) * 6.28], -1), s.uniform(*r, n)); return np.array(P)
def lotuses(n, box, g='lake', seed=6, keep=None):
    s = np.random.RandomState(seed); src = [lotus('lsrc%d' % i, 'lsrc', R=.15 + .02 * i, op=o, seed=i) for i, o in enumerate((.95, .75, .45))]; out = []
    while len(out) < n:
        x, y = s.uniform(box[0], box[1]), s.uniform(box[2], box[3])
        if keep and not keep(x, y): continue
        q = src[s.randint(0, 3)]; o = q.copy(); core.coll(g).objects.link(o); h = q.children[0].copy(); core.coll(g).objects.link(h); h.parent = o; o.location = (x, y, s.uniform(.03, .20)); o.rotation_euler = (s.uniform(-.2, .2), s.uniform(-.2, .2), s.rand() * 6.28); o.scale = (s.uniform(.85, 1.35),) * 3; out.append(o)
    for q in src: [bpy.data.objects.remove(c) for c in list(q.children)]; bpy.data.objects.remove(q)
    return out


def trikuta(at=(0, 620), g='mount', col=(.16, .15, .20), haze=(.30, .25, .33), k=.46, size=900, h=330, n=300):
    """Three peaks in a row, hazed toward `haze` (k = how much, more at the foot)."""
    u = np.linspace(-1, 1, n); X, Y = np.meshgrid(u * size, u * size * .5, indexing='ij'); d = _fbm((X * .006, Y * .006, 0 * X), 1., 4, 5, True); z = np.zeros_like(X)
    for x, a, w in ((-250, .74, 190), (30, 1.0, 230), (330, .66, 200)): z = np.maximum(z, a * np.clip(1 - np.hypot(X - x, Y * 1.3) / (w * 1.75), 0, 1) ** 1.25)
    z = h * (z * (.62 + .62 * d) + .05 * d) - 6; i = np.arange(n * n).reshape(n, n); q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); me = bpy.data.meshes.new('trikuta'); me.from_pydata(np.stack([X + at[0], Y + at[1], z], -1).reshape(-1, 3).tolist(), [], q.tolist()); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool))
    m = mats.principled('trik', col, .95); p = M.NT(m); z_ = p('SeparateXYZ', Vector=p('NewGeometry').outputs['Position']).outputs['Z']; f = p.m('ADD', p.rng(z_, 0., h * .8, 1. - k, 0.), k, clamp=True); e = p('Emission', Color=(*haze, 1)); mx = p('MixShader'); p.l(f, mx.inputs[0]); out = p.p.outputs[0].links[0].to_socket; p.l(p.p.outputs[0], mx.inputs[1]); p.l(e.outputs[0], mx.inputs[2]); p.l(mx.outputs[0], out); me.materials.append(m); o = bpy.data.objects.new('trikuta', me); core.coll(g).objects.link(o); o.visible_shadow = False; return o
