# rk/mosquito.py: Machhrani, the heroine of "ख़ून की गवाह": a female tiger mosquito built for extreme close-up, and made to act.
# 1 unit = her body length (about 6 mm). She faces -Y, up is +Z, the middle of the thorax is the origin; she stands with her feet STAND below it.
#   m = Mosquito()                    real anatomy: ~800 domed facets an eye, scales in black and silver (the lyre on her back, banded legs), whorled
#                                     antennae, a sheathed proboscis with the needle inside, halteres, veined wings
#   m.pose(t, at=, rot=, head=(yaw, pitch, roll), prob=, ant=, full=0..1, glow=, bite=0..1, fly=0..1, rub=0..1, hind=0..1, abd=, feet=)
#                                     everything from one function of time (call it through squirrel.every); degrees
#   m.on(point, normal, fwd)          the matrix that stands her on a surface: pose(matrix=...)
# full swells the belly (a shape key) and lets the blood show through its skin; glow is how strongly it burns. bite bows the sheath and leaves the needle.
# m.eye_image(img) puts a picture into every facet of the eyes (what she sees). First used by reel/khoon-1.
import bpy, math
import numpy as np
from mathutils import Vector, Matrix, Euler
from . import core
from .macro import NT
V = Vector; D2R = math.pi / 180
STAND = .34


# ------------------------------------------------------------------ meshes from numpy
def _mesh(name, P, F, mat, g, smooth=True, col=None, mem=None, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in P], [], [tuple(int(i) for i in f) for f in F]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if col is not None:
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); c = np.ones((len(P), 4), np.float32); c[:, :3] = col; c[:, 3] = 1 if mem is None else mem; a.data.foreach_set('color', c.ravel())
    if uv is not None:
        l = me.uv_layers.new(name='UVMap'); ix = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', ix); l.data.foreach_set('uv', np.asarray(uv, np.float32)[ix].ravel())
    if mat: me.materials.append(mat)
    o = bpy.data.objects.new(name, me); core.coll(g).objects.link(o); return o


def _norm(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)


def _tube(P, r, segs=14, cap=True):
    """A tube through points P (n, 3) with radii r (n) or (n, 2): vertices, quads, and per-vertex (u along, unit normal)."""
    P = np.asarray(P, float); n = len(P); r = np.asarray(r, float); r = np.stack([r, r], 1) if r.ndim == 1 else r
    T = _norm(np.gradient(P, axis=0)); up = np.array([0, 0, 1.]) if abs(T[0][2]) < .9 else np.array([0, 1., 0]); X = _norm(np.cross(T[0], up)); Vs, Ns, U = [], [], []; a = np.arange(segs) * 2 * math.pi / segs
    for i in range(n):
        X = _norm(X - T[i] * X.dot(T[i])); Y = np.cross(T[i], X); d = np.outer(np.cos(a), X) + np.outer(np.sin(a), Y); Vs.append(P[i] + np.outer(np.cos(a) * r[i, 0], X) + np.outer(np.sin(a) * r[i, 1], Y)); Ns.append(d); U.append(np.full(segs, i / (n - 1)))
    F = [(i * segs + j, i * segs + (j + 1) % segs, (i + 1) * segs + (j + 1) % segs, (i + 1) * segs + j) for i in range(n - 1) for j in range(segs)]; Vs = np.concatenate(Vs); Ns = np.concatenate(Ns); U = np.concatenate(U)
    if cap:
        Vs = np.concatenate([Vs, P[:1], P[-1:]]); Ns = np.concatenate([Ns, -T[:1], T[-1:]]); U = np.concatenate([U, [0], [1]]); a0, b0 = len(Vs) - 2, len(Vs) - 1
        F += [(a0, (j + 1) % segs, j) for j in range(segs)] + [(b0, (n - 1) * segs + j, (n - 1) * segs + (j + 1) % segs) for j in range(segs)]
    return Vs, F, U, Ns


def _ell(c, r, nu=48, nv=32, fn=None):
    """An ellipsoid with its poles on Y; fn(P) may push the points about."""
    c, r = np.array(c, float), np.array(r, float); th = np.linspace(0, math.pi, nv); ph = np.arange(nu) * 2 * math.pi / nu
    D = np.stack([np.outer(np.sin(th), np.cos(ph)), np.outer(-np.cos(th), np.ones(nu)), np.outer(np.sin(th), np.sin(ph))], -1).reshape(-1, 3); P = c + D * r
    if fn is not None: P = fn(P)
    F = [(i * nu + j, (i + 1) * nu + j, (i + 1) * nu + (j + 1) % nu, i * nu + (j + 1) % nu) for i in range(nv - 1) for j in range(nu)]
    return P, F, _norm(D / r)


def _scatter(P, F, n, rs, keep=None):
    """n random points on a mesh, by area: positions, normals."""
    T = np.array([t for f in F for t in ((f[0], f[1], f[2]), (f[0], f[2], f[-1])) if len(f) == 4] or F) if len(F[0]) == 4 else np.array([f[:3] for f in F])
    A, B, C = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; N = np.cross(B - A, C - A); a = np.linalg.norm(N, axis=1); i = rs.choice(len(T), n, p=a / a.sum()); u, v = rs.rand(n), rs.rand(n); k = u + v > 1; u[k], v[k] = 1 - u[k], 1 - v[k]
    Q = A[i] + (B[i] - A[i]) * u[:, None] + (C[i] - A[i]) * v[:, None]; M = _norm(N[i])
    if keep is not None: k = keep(Q, M); Q, M = Q[k], M[k]
    return Q, M


def _blades(Q, N, flow, L, w, lift, rs, bend=.35, jit=.35):
    """Flat scales: kites lying along `flow` on the surface, lifted by `lift` radians. L, w: arrays or numbers. Returns vertices (n*4), faces."""
    n = len(Q); L = np.broadcast_to(L, n) * (1 + jit * (rs.rand(n) - .5)); w = np.broadcast_to(w, n) * (1 + jit * (rs.rand(n) - .5)); f = np.broadcast_to(flow, (n, 3)) + rs.normal(0, .16, (n, 3)); f = _norm(f - N * (f * N).sum(1, keepdims=True)); s = np.cross(N, f)
    lf = (lift * (1 + .6 * (rs.rand(n) - .5)))[:, None] if np.ndim(lift) else lift * (1 + .6 * (rs.rand(n, 1) - .5)); up = N * np.sin(lf); al = f * np.cos(lf); mid = Q + (al + up) * (L * .55)[:, None]; tip = Q + (al + up * (1 - bend)) * L[:, None]
    P = np.stack([Q - f * .1 * L[:, None], mid + s * (w / 2)[:, None], tip, mid - s * (w / 2)[:, None]], 1).reshape(-1, 3); return P, [(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3) for i in range(n)]


def _hairs(Q, D, L, w):
    """Tapered three-sided hairs from Q along D."""
    n = len(Q); L = np.broadcast_to(L, n)[:, None]; D = _norm(D); a = _norm(np.cross(D, np.array([.31, .53, .79]))); b = np.cross(D, a); r = np.broadcast_to(w, n)[:, None]
    P = np.stack([Q + a * r, Q - .5 * a * r + .87 * b * r, Q - .5 * a * r - .87 * b * r, Q + D * L], 1).reshape(-1, 3); return P, [t for i in range(n) for t in ((i * 4, i * 4 + 1, i * 4 + 3), (i * 4 + 1, i * 4 + 2, i * 4 + 3), (i * 4 + 2, i * 4, i * 4 + 3))]


# ------------------------------------------------------------------ materials
DARK = np.array([.030, .021, .017]); BROWN = np.array([.085, .050, .030]); SILVER = np.array([.80, .80, .76])


def _mats(tag):
    M = {}
    def P(name, rough, spec=.5, **kw):
        m = bpy.data.materials.new(tag + name); m.use_nodes = True; n = NT(m); n.p.inputs['Roughness'].default_value = rough; n.p.inputs['Specular IOR Level'].default_value = spec; M[name] = m; return m, n
    m, n = P('chitin', .34); a = n('Attribute', dict(attribute_name='Col')); n.l(a.outputs['Color'], n.p.inputs['Base Color']); tc = n('TexCoord'); nz = n('TexNoise', Scale=70., Detail=4.); n.l(tc.outputs['Object'], nz.inputs['Vector']); b = n('Bump', Strength=.35, Distance=.004); n.l(nz.outputs[0], b.inputs['Height']); n.l(b.outputs[0], n.p.inputs['Normal']); n.p.inputs['Coat Weight'].default_value = .25
    m, n = P('scale', .42, .6); a = n('Attribute', dict(attribute_name='Col')); n.l(a.outputs['Color'], n.p.inputs['Base Color']); n.p.inputs['Sheen Weight'].default_value = .3
    m, n = P('hair', .5, .4); n.p.inputs['Base Color'].default_value = (.045, .030, .022, 1)
    # the eyes: near-black facets with an oil-slick sheen; 'see' mixes in the picture she is looking at, one copy in every facet
    m, n = P('eye', .13, .9); lw = n('LayerWeight', Blend=.42); r = n('ValToRGB'); n.l(lw.outputs['Facing'], r.inputs[0]); e = r.color_ramp.elements; e[0].position = .0; e[0].color = (.030, .006, .010, 1); e[1].position = 1.; e[1].color = (.05, .22, .60, 1)
    for p, c in ((.26, (.16, .012, .020, 1)), (.48, (.03, .26, .13, 1)), (.72, (.36, .22, .03, 1))): q = e.new(p); q.color = c
    n.l(r.outputs[0], n.p.inputs['Base Color']); n.p.inputs['Coat Weight'].default_value = .8; n.p.inputs['Coat Roughness'].default_value = .08
    uv = n('UVMap'); im = n('TexImage'); im.name = 'see_img'; im.extension = 'EXTEND'; n.l(uv.outputs[0], im.inputs['Vector']); k = n('Value'); k.name = 'see'; k.outputs[0].default_value = 0; n.l(im.outputs[0], n.p.inputs['Emission Color']); n.l(k.outputs[0], n.p.inputs['Emission Strength'])
    # the belly: dark plates (Col alpha 0) and stretched skin (alpha 1) with the blood behind it
    m, n = P('belly', .30, .55); a = n('Attribute', dict(attribute_name='Col')); tc = n('TexCoord'); n.p.inputs['Coat Weight'].default_value = .5; n.p.inputs['Coat Roughness'].default_value = .12
    full = n('Value'); full.name = 'full'; glow = n('Value'); glow.name = 'glow'; drift = n('CombineXYZ'); drift.name = 'drift'; mp = n('Mapping'); n.l(tc.outputs['Object'], mp.inputs['Vector']); n.l(drift.outputs[0], mp.inputs['Location'])
    nz = n('TexNoise', Scale=9., Detail=5., Distortion=1.4); n.l(mp.outputs[0], nz.inputs['Vector']); lw = n('LayerWeight', Blend=.35)
    def math_(op, x, y, clamp=False):
        q = n('Math', dict(operation=op, use_clamp=clamp))
        for i, v_ in enumerate((x, y)):
            if isinstance(v_, (int, float)): q.inputs[i].default_value = v_
            else: n.l(v_, q.inputs[i])
        return q.outputs[0]
    core_ = math_('POWER', math_('SUBTRACT', 1., lw.outputs['Facing']), 1.5); wet = math_('MULTIPLY', a.outputs['Alpha'], full.outputs[0], True); body = math_('MULTIPLY', core_, math_('ADD', math_('MULTIPLY', nz.outputs[0], 2.1), -.50), True)
    mx = n('Mix', dict(data_type='RGBA')); n.l(wet, mx.inputs[0]); n.l(a.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = (.13, .002, .004, 1); n.l(mx.outputs[2], n.p.inputs['Base Color'])
    rr = n('ValToRGB'); n.l(body, rr.inputs[0]); e = rr.color_ramp.elements; e[0].color = (.05, .0, .001, 1); e[1].color = (1., .045, .012, 1); q = e.new(.45); q.color = (.42, .001, .004, 1); q = e.new(.72); q.color = (.86, .004, .004, 1); n.l(rr.outputs[0], n.p.inputs['Emission Color'])
    n.l(math_('MULTIPLY', math_('MULTIPLY', wet, math_('ADD', body, .04)), glow.outputs[0]), n.p.inputs['Emission Strength'])
    # wings: clear film, brown veins
    m, n = P('wing', .16, .8); a = n('Attribute', dict(attribute_name='Col')); n.l(a.outputs['Color'], n.p.inputs['Base Color']); n.l(a.outputs['Alpha'], n.p.inputs['Alpha']); lw = n('LayerWeight', Blend=.3); r = n('ValToRGB'); n.l(lw.outputs['Facing'], r.inputs[0]); e = r.color_ramp.elements; e[0].color = (.10, .30, .42, 1); e[1].color = (.55, .22, .40, 1); q = e.new(.5); q.color = (.45, .42, .12, 1); n.l(r.outputs[0], n.p.inputs['Emission Color']); n.p.inputs['Emission Strength'].default_value = .05; m.surface_render_method = 'BLENDED'
    m = bpy.data.materials.new(tag + 'blur'); m.use_nodes = True; M['blur'] = m; n = NT(m, clear=True); out = n('OutputMaterial'); tr = n('BsdfTransparent'); em = n('Emission'); em.inputs[0].default_value = (.62, .72, .86, 1); em.name = 'lum'; em.inputs[1].default_value = .35; a = n('Attribute', dict(attribute_name='Col')); k = n('Value'); k.name = 'k'; ms = n('MixShader'); n.l(math_x(n, a.outputs['Alpha'], k.outputs[0]), ms.inputs[0]); n.l(tr.outputs[0], ms.inputs[1]); n.l(em.outputs[0], ms.inputs[2]); n.l(ms.outputs[0], out.inputs[0]); m.surface_render_method = 'BLENDED'
    m, n = P('needle', .12, .9); n.p.inputs['Base Color'].default_value = (.55, .20, .06, 1); n.p.inputs['Metallic'].default_value = .55
    return M


def math_x(n, a, b):
    q = n('Math', dict(operation='MULTIPLY', use_clamp=True)); n.l(a, q.inputs[0]); n.l(b, q.inputs[1]); return q.outputs[0]


# ------------------------------------------------------------------ the belly: one surface, thin or full
def _belly(u, ph, full):
    """u 0 (waist) .. 1 (tip), ph 0 = top. Position arrays."""
    L = .58 + .05 * full; y = .13 + L * u; sag = np.where(u > 0, u, 0) ** 1.4; z = -.015 - .13 * sag + .03 * full * np.sin(math.pi * np.clip(u, 0, 1)); s = np.sin(math.pi * np.clip(u * .93 + .055, 0, 1))
    r0 = .030 + .038 * s ** .6 - .012 * u; r1 = .030 + .128 * np.clip(s, 0, 1) ** .75 * (1 - .28 * u); r = r0 + (r1 - r0) * full
    q = (u * 8) % 1.; gro = np.exp(-((np.minimum(q, 1 - q)) / .085) ** 2); r = r * (1 - (.10 - .045 * full) * gro) * np.where(u > .985, .5, 1.)
    return np.stack([r * np.sin(ph) * (1 - .06 * full), y, z + r * np.cos(ph) * (1.05 + .05 * full)], -1)
def _belly_paint(u, ph):
    """Colour and skin amount: dark plates above and thin ones below, silver bands at each joint and silver spots down the sides."""
    q = (u * 8) % 1.; a = np.abs((ph + math.pi) % (2 * math.pi) - math.pi); ss = lambda x, lo, hi: (lambda k: k * k * (3 - 2 * k))(np.clip((x - lo) / (hi - lo), 0, 1))
    plate = (1 - ss(a, .95, 1.22)) * ss(q, .02, .10) * (1 - ss(q, .80, .92)); under = ss(a, 2.62, 2.86) * ss(q, .08, .2) * (1 - ss(q, .72, .85)); d = np.clip(np.maximum(plate, under * .75) + ss(u, .93, .97), 0, 1); c = (DARK * 1.1)[None] * d[:, None] + (np.array([.33, .17, .11]))[None] * (1 - d[:, None]); return c, 1 - d


class Mosquito:
    def __init__(self, g='mosq', seed=7, facets=820, scales=1., headk=1.30):
        self.g = g; M = self.M = _mats(g + '_'); rs = np.random.RandomState(seed); self.t = 0; E = self._empty
        self.root = E('root', (0, 0, 0)); self.head = E('head', (0, -.205, -.040), self.root); self.head.scale = (headk,) * 3
        # ---- thorax: a hump, higher at the front
        def hump(P): P = P.copy(); f = np.clip((-P[:, 1] + .05) / .2, 0, 1); P[:, 2] += .022 * f * np.clip(P[:, 2] / .12, 0, 1); P[:, 0] *= 1 - .10 * np.clip((P[:, 1]) / .18, 0, 1); return P
        P, F, _ = _ell((0, 0, 0), (.118, .185, .142), 64, 44, hump); self._put(_mesh('thorax', P, F, M['chitin'], g, col=np.tile(DARK * 1.4, (len(P), 1))), self.root)
        Q, N = _scatter(P, F, int(5200 * scales), rs); X, Y, Z = Q.T; ax = np.abs(X)
        lyre = (np.exp(-((ax - (.020 + .0 * Y)) / .0045) ** 2) * (Y < .10) + np.exp(-((ax - (.066 + .030 * np.sin((Y + .10) * 9))) / .0075) ** 2)) * (Z > .035); pleura = (np.sin(Y * 46 + 1) * np.sin(Z * 52 + Y * 20) > .42) * (Z < .03) * (Z > -.12); white = np.clip(np.maximum(lyre, pleura * 1.), 0, 1)[:, None]
        c = (DARK * 1.2 + (BROWN - DARK) * rs.rand(len(Q), 1) * .8) * (1 - white) + SILVER * white * (.75 + .25 * rs.rand(len(Q), 1)); W = white[:, 0]; B, BF = _blades(Q, N, (0, 1, -.15), .030 - .004 * W, .0105 + .003 * W, .22, rs); self._put(_mesh('thorax_scales', B, BF, M['scale'], g, smooth=False, col=np.repeat(c, 4, 0)), self.root)
        Q, N = _scatter(P, F, int(240 * scales), rs, lambda q, n: (q[:, 2] > .02)); H, HF = _hairs(Q, N + np.array([0, .9, .15]) + rs.normal(0, .15, (len(Q), 3)), .055 + .05 * rs.rand(len(Q)), .0016); self._put(_mesh('thorax_hair', H, HF, M['hair'], g), self.root)
        P, F, _ = _ell((0, .155, .058), (.052, .040, .030), 32, 20); self._put(_mesh('scutellum', P, F, M['chitin'], g, col=np.tile(BROWN, (len(P), 1))), self.root); Q, N = _scatter(P, F, 160, rs, lambda q, n: n[:, 2] > 0); B, BF = _blades(Q, N, (0, 1, 0), .026, .011, .3, rs); self._put(_mesh('scut_sc', B, BF, M['scale'], g, smooth=False, col=np.tile(SILVER * .9, (len(B), 1))), self.root)
        P, F, U, _ = _tube([(0, -.13, -.028), (0, -.17, -.034), (0, -.225, -.042)], [.045, .024, .026], 16); self._put(_mesh('neck', P, F, M['chitin'], g, col=np.tile(BROWN, (len(P), 1))), self.root)
        # ---- head
        hc = np.array([0, -.058, -.008]); P, F, _ = _ell(hc, (.060, .062, .062), 40, 28); self._put(_mesh('skull', P, F, M['chitin'], g, col=np.tile(DARK * 1.5, (len(P), 1))), self.head)
        Q, N = _scatter(P, F, int(1100 * scales), rs, lambda q, n: (q[:, 1] > -.095) | (np.abs(q[:, 0]) < .015)); wh = ((np.abs(Q[:, 0]) < .010) | (np.abs(np.abs(Q[:, 0]) - .045) < .006))[:, None] * 1.; B, BF = _blades(Q, N, (0, -.7, -.5), .024, .010, .35, rs); self._put(_mesh('head_scales', B, BF, M['scale'], g, smooth=False, col=np.repeat(DARK * 1.3 * (1 - wh) + SILVER * wh, 4, 0)), self.head)
        Q, N = _scatter(P, F, 46, rs, lambda q, n: (q[:, 2] > .028) & (q[:, 1] > -.09)); H, HF = _hairs(Q, N + np.array([0, -1.1, .3]), .05 + .02 * rs.rand(len(Q)), .0014); self._put(_mesh('head_hair', H, HF, M['hair'], g), self.head)
        self._eyes(hc, facets)
        P, F, _ = _ell((0, -.128, -.022), (.020, .030, .019), 28, 18); self._put(_mesh('clypeus', P, F, M['chitin'], g, col=np.tile(BROWN * .7, (len(P), 1))), self.head)
        # ---- the needle in its sheath
        self.prob = E('prob', (0, -.142, -.034), self.head); self.PL = .42; n = 26; s = np.linspace(0, 1, n); rad = .0118 * (1 + .10 * np.sin(s * 9)) * (1 - .12 * s); rad[-4:] = (.0135, .0145, .0125, .006)
        def sheath(b): y = -self.PL * (s - .16 * b * s * np.sin(math.pi * s) * 0); return np.stack([0 * s, y * (1 - .0 * b), -.155 * b * np.sin(math.pi * np.clip(s, 0, 1)) ** 1.2 * (1 - .25 * s)], 1)
        A0, A1 = _tube(sheath(0), rad, 14), _tube(sheath(1), rad, 14); o = self._put(_mesh('sheath', A0[0], A0[1], M['chitin'], g, col=np.tile(DARK * 1.1, (len(A0[0]), 1))), self.prob); self._key(o, 'bow', A1[0])
        k = rs.randint(0, 14 * n, int(1250 * scales)); k = k[(k // 14) < n - 3]; w_ = ((np.abs(k // 14 / n - .55) < .07))[:, None] * 1.; st = rs.get_state(); fl = np.gradient(sheath(0), axis=0)[k // 14]; B0, BF = _blades(A0[0][k], A0[3][k], _norm(fl), .021, .0075, .2, rs); rs.set_state(st); fl = np.gradient(sheath(1), axis=0)[k // 14]; B1, _ = _blades(A1[0][k], A1[3][k], _norm(fl), .021, .0075, .2, rs)
        o2 = self._put(_mesh('sheath_sc', B0, BF, M['scale'], g, smooth=False, col=np.repeat(DARK * 1.2 * (1 - w_) + SILVER * .6 * w_, 4, 0)), self.prob); self._key(o2, 'bow', B1); self.bow = [o.data.shape_keys.key_blocks['bow'], o2.data.shape_keys.key_blocks['bow']]
        P, F, _, _ = _tube([(0, -.0, 0), (0, -self.PL * .96, 0), (0, -self.PL * 1.02, 0)], [.0050, .0036, .0004], 10); self.needle = self._put(_mesh('needle', P, F, M['needle'], g), self.prob)
        for sx in (-1, 1):
            Pp = np.array([(sx * .018, -.130, -.026), (sx * .026, -.168, -.024), (sx * .029, -.215, -.030)]); P, F, U, N = _tube(Pp, [.0085, .0105, .0085], 12); self._put(_mesh('palp', P, F, M['chitin'], g, col=np.tile(DARK, (len(P), 1))), self.head); Q, N = _scatter(P, F, 220, rs); wh = (Q[:, 1] < -.186)[:, None] * 1.; B, BF = _blades(Q, N, (0, -1, 0), .018, .008, .25, rs); self._put(_mesh('palp_sc', B, BF, M['scale'], g, smooth=False, col=np.repeat(DARK * 1.2 * (1 - wh) + SILVER * wh, 4, 0)), self.head)
        # ---- antennae: 13 joints, a whorl of long hairs at each
        self.ant = {}
        for sx in (-1, 1):
            e = self.ant[sx] = E('ant%d' % sx, (sx * .026, -.108, .022), self.head); P, F, _ = _ell((0, 0, 0), (.021, .017, .021), 28, 18); self._put(_mesh('pedicel', P, F, M['chitin'], g, col=np.tile(BROWN * .9, (len(P), 1))), e)
            s = np.linspace(0, 1, 40); L = .40; C = np.stack([sx * .10 * s ** 1.6 * L / .4, -L * s, .075 * np.sin(s * 2.2) - .035 * s ** 2], 1); P, F, U, N = _tube(C, .0052 * (1 - .55 * s), 10); jo = np.where(((U * 13) % 1) < .22, 1., 0.)[:, None]; self._put(_mesh('flagellum', P, F, M['chitin'], g, col=BROWN * 1.6 * jo + DARK * 1.3 * (1 - jo)), e)
            Hq, Hd, Hl = [], [], []; T = _norm(np.gradient(C, axis=0))
            for j in range(13):
                i = min(39, int((j + .15) / 13 * 39)); a0 = rs.rand() * 6;
                for q in range(11): a = a0 + q * 2 * math.pi / 11; b = np.cross(T[i], [0, 0, 1.]); b /= np.linalg.norm(b); up = np.cross(b, T[i]); Hq.append(C[i]); Hd.append(math.cos(a) * b + math.sin(a) * up + T[i] * (.55 + .3 * rs.rand())); Hl.append((.088 - .036 * j / 13) * (.8 + .4 * rs.rand()))
            i = rs.randint(2, 39, 420); a = rs.rand(420) * 6.3; b = _norm(np.cross(T[i], np.array([0, 0, 1.]))); up = np.cross(b, T[i]); Hq += list(C[i]); Hd += list(np.cos(a)[:, None] * b + np.sin(a)[:, None] * up + T[i] * .7); Hl += [.014] * 420
            H, HF = _hairs(np.array(Hq), np.array(Hd), np.array(Hl), np.where(np.array(Hl) > .02, .00125, .0008)); self._put(_mesh('ant_hair', H, HF, M['hair'], g), e)
        # ---- belly
        self.abd = E('abd', (0, .13, -.015), self.root); nu, nv = 150, 56; u = np.repeat(np.linspace(0, 1, nu), nv); ph = np.tile(np.arange(nv) * 2 * math.pi / nv, nu); off = np.array([0, .13, -.015]); F = [(i * nv + j, (i + 1) * nv + j, (i + 1) * nv + (j + 1) % nv, i * nv + (j + 1) % nv) for i in range(nu - 1) for j in range(nv)] + [tuple(range((nu - 1) * nv, nu * nv))]
        c, mem = _belly_paint(u, ph); o = self.belly = self._put(_mesh('belly', _belly(u, ph, 0.) - off, F, M['belly'], g, col=c, mem=mem), self.abd); self._key(o, 'full', _belly(u, ph, 1.) - off); ks = [o.data.shape_keys.key_blocks['full']]
        m_ = int(3000 * scales); uu, pp = rs.rand(m_), (rs.rand(m_) - .5) * 2.9; q = (uu * 8) % 1.; side = np.abs(pp) > 1.02; band = q < .20; keep = (~side) | (side & (np.abs(q - .30) < .15)); uu, pp, side, band = uu[keep], pp[keep], side[keep], band[keep]; wh = (band | side)[:, None] * 1.; cc = np.repeat(DARK * (1 + .8 * rs.rand(len(uu), 1)) * (1 - wh) + SILVER * wh, 4, 0); R = []
        for f in (0., 1.):
            p0 = _belly(uu, pp, f); e = 1e-3; du = _belly(uu + e, pp, f) - p0; dp = _belly(uu, pp + e, f) - p0; N = _norm(np.cross(du, dp)); N *= np.sign((N * (p0 - np.array([0, 0, 0]) - np.stack([0 * uu, p0[:, 1], -.015 - .13 * uu ** 1.4], 1))).sum(1, keepdims=True)); st = np.random.RandomState(seed + 3); R.append(_blades(p0 + N * .001, N, _norm(du), .030, .0135, .16, st))
        o = self._put(_mesh('belly_sc', R[0][0] - off, R[0][1], M['scale'], g, smooth=False, col=cc), self.abd); self._key(o, 'full', R[1][0] - off); ks.append(o.data.shape_keys.key_blocks['full']); self.fullk = ks
        # ---- wings (at rest, folded over the back) and their blur in flight; halteres
        self.wing, self.fan = {}, {}
        for sx in (-1, 1):
            e = self.wing[sx] = E('wing%d' % sx, (sx * .062, .030, .108), self.root); self._put(self._wing(rs), e); f = self.fan[sx] = self._fan(sx); f.parent = self.root; f.location = (sx * .062, .010, .108)
            P, F, _, _ = _tube([(sx * .085, .115, .045), (sx * .120, .135, .050), (sx * .142, .148, .046)], [.0045, .004, .005], 8); self._put(_mesh('halt', P, F, M['chitin'], g, col=np.tile(SILVER * .5, (len(P), 1))), self.root); P, F, _ = _ell((sx * .150, .153, .044), (.013, .015, .012), 16, 10); self._put(_mesh('halt_k', P, F, M['chitin'], g, col=np.tile(SILVER * .55, (len(P), 1))), self.root)
        # ---- legs: coxa on the body, then femur, tibia and the five-jointed foot, posed by IK
        self.legs = {}
        for k, (cy, lf, lt, ls) in dict(f=(-.105, .34, .35, .40), m=(-.015, .38, .39, .46), h=(.070, .42, .47, .60)).items():
            for sx in (-1, 1):
                P, F, _ = _ell((sx * .050, cy, -.118), (.026, .030, .048), 20, 14); self._put(_mesh('coxa', P, F, M['chitin'], g, col=np.tile(BROWN * .8, (len(P), 1))), self.root); self.legs[k + ('R' if sx < 0 else 'L')] = dict(hip=V((sx * .056, cy, -.150)), l=(lf, lt, ls), sx=sx, k=k, seg=[self._seg(k, 'femur', lf, .0165, .0105, rs), self._seg(k, 'tibia', lt, .0105, .0085, rs), self._foot(k, ls, rs)])
        self.see(0)

    # ---------------- building blocks
    def _empty(self, n, loc, parent=None): o = bpy.data.objects.new('%s_%s' % (self.g, n), None); core.coll(self.g).objects.link(o); o.empty_display_size = .02; o.parent = parent; o.location = loc; o.rotation_mode = 'XYZ'; return o
    def _put(self, o, parent): o.parent = parent; return o
    def _key(self, o, name, P):
        if not o.data.shape_keys: o.shape_key_add(name='Basis')
        k = o.shape_key_add(name=name); k.data.foreach_set('co', np.asarray(P, np.float32).ravel()); return k

    def _eyes(self, hc, n):
        """Two wrap-round compound eyes: a dark shell and a lattice of little domes; every dome carries the whole of UV 0..1."""
        th = np.linspace(0, .5 * math.pi * .98, 5); Dv = [(0., 0., 1.)] + [(math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a)) for a in th[1:] for b in np.arange(12) * math.pi / 6]; Dv = np.array(Dv); Df = [(0, 1 + j, 1 + (j + 1) % 12) for j in range(12)] + [(1 + 12 * i + j, 1 + 12 * (i + 1) + j, 1 + 12 * (i + 1) + (j + 1) % 12, 1 + 12 * i + (j + 1) % 12) for i in range(3) for j in range(12)]
        for sx in (-1, 1):
            c, r = hc + np.array([sx * .030, -.014, .002]), np.array([.050, .058, .066]); P, F, _ = _ell(c, r * .985, 36, 26); self._put(_mesh('eye_in', P, F, self.M['eye'], self.g, uv=np.full((len(P), 2), .5)), self.head)
            i = np.arange(n) + .5; z = 1 - 2 * i / n; a = math.pi * (1 + 5 ** .5) * i; D = np.stack([np.sqrt(1 - z * z) * np.cos(a), np.sqrt(1 - z * z) * np.sin(a), z], 1); C = c + D * r; k = (sx * C[:, 0] > .008) & (C[:, 1] < hc[1] + .030); D, C = D[k], C[k]; N = _norm(D / r); s = .0585 * math.sqrt(4 * math.pi / n) * .545
            X = _norm(np.cross(np.array([0, 0, 1.]), N)); Y = np.cross(N, X); P = (C[:, None] + s * (X[:, None] * Dv[None, :, :1] + Y[:, None] * Dv[None, :, 1:2] + N[:, None] * (Dv[None, :, 2:] * .62 - .06))).reshape(-1, 3); m = len(Dv); F = [tuple(q + m * j for q in f) for j in range(len(C)) for f in Df]; uv = np.tile(.5 + .5 * Dv[:, :2] * (1.02 / 1.0), (len(C), 1)); self._put(_mesh('eye', P, F, self.M['eye'], self.g, uv=uv), self.head)

    def _wing(self, rs, L=.66, w=.155):
        """A folded wing lying back along +Y, with veins and a fringe."""
        nx, ny = 60, 16; s = np.linspace(0, 1, nx); half = w / 2 * np.clip(np.sin(math.pi * np.clip(s, 0, 1) ** .62) ** .55, 0, 1) * (.35 + .65 * np.clip(s / .3, 0, 1)); P, c, al = [], [], []
        for i in range(nx):
            for j in range(ny):
                q = 2 * j / (ny - 1) - 1; P.append((q * half[i], s[i] * L, .010 * math.sin(s[i] * 5) + .006 * math.cos(q * 9)))
        P = np.array(P); F = [(i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1) for i in range(nx - 1) for j in range(ny - 1)]; film = _mesh('film', P, F, self.M['wing'], self.g, col=np.tile((.55, .52, .46), (len(P), 1)), mem=np.full(len(P), .16))
        VP, VF, VC = [], [], []
        def vein(q0, q1, s0=0., s1=1., r=.0030):
            n = 24; t = np.linspace(s0, s1, n); h = np.interp(t, s, half); q = q0 + (q1 - q0) * (t - s0) / max(1e-6, s1 - s0); X = q * h; C = np.stack([X, t * L, .010 * np.sin(t * 5) + .006 * np.cos(q * 9) + .0008], 1); A, B, _, N = _tube(C, np.full(n, r) * (1 - .4 * t), 6); o = sum(len(x) for x in VP); VP.append(A); VF.extend([tuple(k + o for k in f) for f in B]); return C, N, A
        cs = [vein(-1, -1, 0, 1, .0042), vein(1, 1, 0, 1, .0030), vein(-.8, -.62, .05, .97), vein(-.55, -.25, .05, .62), vein(-.25, -.42, .62, .98), vein(-.25, -.05, .62, .985), vein(-.1, .28, .06, .97), vein(.2, .62, .08, .93), vein(.45, .92, .10, .72)]
        P = np.concatenate(VP); o = _mesh('veins', P, VF, self.M['chitin'], self.g, col=np.tile(BROWN * 1.1, (len(P), 1))); o.parent = film; Q, D = [], []
        for C, N, A in cs: i = rs.randint(0, len(A) - 2, 150); Q.append(A[i]); D.append(N[i])
        Q, D = np.concatenate(Q), np.concatenate(D); B, BF = _blades(Q, D, (0, 1, 0), .017, .0045, .4, rs); o = _mesh('vein_sc', B, BF, self.M['scale'], self.g, smooth=False, col=np.tile(DARK * 1.5, (len(B), 1))); o.parent = film
        i = rs.rand(520) * .72 + .27; h = np.interp(i, s, half); sg = np.where(rs.rand(520) < .8, 1, -1); H, HF = _hairs(np.stack([sg * h, i * L, .010 * np.sin(i * 5)], 1), np.stack([sg * 1., .9 + 0 * i, 0 * i], 1), .020, .0011); o = _mesh('fringe', H, HF, self.M['hair'], self.g); o.parent = film; return film

    def _fan(self, sx):
        """The wing as the eye sees it in flight: a smear, denser where it turns round."""
        na, nr = 90, 22; P, F, A = [], [], []; sk = np.random.RandomState(7 + sx); sk = np.convolve(sk.rand(na + 8), np.ones(9) / 9, 'valid')
        for i in range(na):
            u = i / (na - 1); a = (-52 + 112 * u) * D2R
            for j in range(nr):
                s = j / (nr - 1); R = .70 * s; w = .17 * math.sin(math.pi * min(1, s ** .7 * .96 + .02)) ** .6; P.append((sx * R * math.cos(a), .10 * s + (w * .5 - .02) * math.sin(u * 5) * .25, R * math.sin(a))); e_ = min(u, 1 - u); edge = math.exp(-((e_ - .07) / .055) ** 2); fade = min(1, e_ / .05); A.append((.055 + .20 * edge + .30 * (sk[i] - .38)) * fade * max(0, 1 - max(0, (s - .72) / .28) ** 2) * min(1, s / .22))
        F = [(i * nr + j, (i + 1) * nr + j, (i + 1) * nr + j + 1, i * nr + j + 1) for i in range(na - 1) for j in range(nr - 1)]; o = _mesh('fan', P, F, self.M['blur'], self.g, col=np.ones((len(P), 3)), mem=np.array(A)); o.rotation_mode = 'XYZ'; o.visible_shadow = False; return o

    def _leg_scales(self, P, F, L, bands, rs, n):
        Q, N = _scatter(np.asarray(P), F, n, rs); s = Q[:, 2] / L; wh = np.zeros(len(Q))
        for a, b in bands: wh = np.maximum(wh, (s > a) & (s < b))
        wh = wh[:, None]; return _blades(Q, N, (0, 0, 1), .021, .0070, .13, rs), np.repeat(DARK * (1.1 + .9 * rs.rand(len(Q), 1)) * (1 - wh) + SILVER * wh, 4, 0)
    def _seg(self, k, n, L, r0, r1, rs):
        """A leg piece along +Z from 0 to L."""
        s = np.linspace(0, 1, 16); r = (r0 + (r1 - r0) * s) * (1 + .18 * np.exp(-(s / .06) ** 2) + .25 * np.exp(-((1 - s) / .05) ** 2)) * np.where(n == 'femur', .72 + .28 * np.sin(math.pi * np.clip(s * .8 + .25, 0, 1)), 1.); P, F, _, _ = _tube(np.stack([0 * s, 0 * s, s * L], 1), r, 12); o = _mesh(n, P, F, self.M['chitin'], self.g, col=np.tile(DARK * 1.2, (len(P), 1)))
        (B, BF), c = self._leg_scales(P, F, L, ((.0, .10), (.93, 1.0)) if n == 'femur' else ((.0, .05),), rs, 620); b = _mesh(n + '_sc', B, BF, self.M['scale'], self.g, smooth=False, col=c); b.parent = o; q = rs.rand(46); a = rs.rand(46) * 6.3; H, HF = _hairs(np.stack([0 * q, 0 * q, q * L], 1), np.stack([np.cos(a), np.sin(a), .8 + 0 * q], 1), .038, .0014); h = _mesh(n + '_h', H, HF, self.M['hair'], self.g); h.parent = o; o.parent = self.root; o.rotation_mode = 'QUATERNION'; return o
    def _foot(self, k, L, rs):
        """The tarsus: five joints along +Z that curve towards +X (down onto the surface), white rings, two claws."""
        s = np.linspace(0, 1, 34); cv = {'h': -.20, 'm': .05, 'f': .05}[k]; C = np.stack([cv * L * s ** 2.2, 0 * s, s * L], 1); j = np.array([0, .46, .68, .84, .93, 1.]); r = .0085 * (1 - .32 * s) * (1 + .28 * np.exp(-(np.abs(s[:, None] - j[None]).min(1) / .012) ** 2)); P, F, _, _ = _tube(C, r, 10); o = _mesh('tarsus', P, F, self.M['chitin'], self.g, col=np.tile(DARK * 1.2, (len(P), 1)))
        (B, BF), c = self._leg_scales(P, F, L, ((0, .10), (.46, .54), (.68, .75), (.84, .90)) + (((.93, 1.),) if k == 'h' else ()), rs, 640); b = _mesh('tarsus_sc', B, BF, self.M['scale'], self.g, smooth=False, col=c); b.parent = o
        for y in (-1, 1): e = C[-1]; A, G, _, _ = _tube([e, e + np.array([.004, y * .008, .012]), e + np.array([.014, y * .011, .016])], [.0032, .0026, .0004], 6); q = _mesh('claw', A, G, self.M['hair'], self.g); q.parent = o
        o.parent = self.root; o.rotation_mode = 'QUATERNION'; return o

    # ---------------- acting
    def node(self, mat, n): return self.M[mat].node_tree.nodes[n]
    def see(self, k, img=None):
        if img is not None: self.node('eye', 'see_img').image = img
        self.node('eye', 'see').outputs[0].default_value = k
    def objs(self): return [o for o in core.objs(self.g) if o.type == 'MESH']
    def drink(self, col, k=1.):
        """What is in her belly: blend the blood towards another colour (whisky, cola, tea). Call it every frame."""
        nt = self.M['belly'].node_tree; r = [n for n in nt.nodes if n.type == 'VALTORGB'][0].color_ramp.elements; mx = [n for n in nt.nodes if n.type == 'MIX'][0].inputs[7]
        if not hasattr(self, '_blood'): self._blood = ([tuple(e.color) for e in r], tuple(mx.default_value))
        for e, b, s in zip(r, self._blood[0], (.05, .42, .86, 1.)): e.color = tuple(b[i] + (min(1, col[i] * s + (.10 if s == 1. else 0)) - b[i]) * k for i in range(3)) + (1,)
        mx.default_value = tuple(self._blood[1][i] + (col[i] * .13 - self._blood[1][i]) * k for i in range(3)) + (1,)
    def bib(self, a=(.84, .82, .76), b=(.62, .05, .05)):
        """A checked napkin tied round her neck: she is about to eat."""
        nu, nv = 61, 61; u, v = [q.ravel() for q in np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv))]; hw = .135 * (1 - v) ** .8 + .012; x = u * hw; z = -.050 - .225 * v + .085 * u * u * (1 - v) ** 2; y = -.190 - .050 * np.sin(v * 2.6) + .075 * u * u * (1 - .5 * v) + .010 * np.sin(u * 7 + v * 4) * (.3 + v)
        c = np.array(a)[None] * np.ones((nu * nv, 1)); s1 = (np.floor((u * hw / .135 + 5) * 3.6) % 2)[:, None]; s2 = (np.floor(v * 8.) % 2)[:, None]; c = c * (1 - .5 * (s1 + s2)) + np.array(b)[None] * .5 * (s1 + s2); F = [(i * nu + j, i * nu + j + 1, (i + 1) * nu + j + 1, (i + 1) * nu + j) for i in range(nv - 1) for j in range(nu - 1)]
        m = bpy.data.materials.new(self.g + '_bib'); m.use_nodes = True; n = NT(m); at = n('Attribute', dict(attribute_name='Col')); n.l(at.outputs['Color'], n.p.inputs['Base Color']); n.p.inputs['Roughness'].default_value = .85; n.p.inputs['Specular IOR Level'].default_value = .15; tc = n('TexCoord'); w = n('TexNoise', Scale=140.); n.l(tc.outputs['Object'], w.inputs['Vector']); bp = n('Bump', Strength=.25, Distance=.003); n.l(w.outputs[0], bp.inputs['Height']); n.l(bp.outputs[0], n.p.inputs['Normal'])
        o = self._put(_mesh('bib', np.stack([x, y, z], 1), F, m, self.g, col=c), self.root); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .006; a_ = np.linspace(0, 2 * math.pi, 40); P, F, _, _ = _tube(np.stack([.058 * np.cos(a_), -.176 + .012 * np.sin(a_), -.034 + .058 * np.sin(a_)], 1), np.full(40, .0095), 10, cap=False); O = [o, self._put(_mesh('bibr', P, F, m, self.g, col=np.tile(a, (len(P), 1))), self.root)]
        for sx in (-1, 1): P, F, _, _ = _tube([(0, -.150, .030), (sx * .035, -.130, .075), (sx * .085, -.105, .098)], [.010, .020, .004], 12); O.append(self._put(_mesh('bibk', P * np.array([1, 1, 1]), F, m, self.g, col=np.tile(b, (len(P), 1))), self.root))
        self.bibs = O; return O
    def belly_at(self, u, ph, full=1., out=0.):
        """A world point on her belly (u 0 waist .. 1 tip, ph 0 = top), `out` off the skin."""
        p = _belly(np.array([u]), np.array([ph]), full)[0] - np.array([0, .13, -.015]); q = V(p); c = V((0, p[1], p[2] * 0 - .13 * u ** 1.4)); return self.abd.matrix_world @ (q + (q - c).normalized() * out)
    def copy(self, X, g='kin'):
        """A linked duplicate of her as she stands now, moved by the matrix X; returns its parent empty (turn it, shake it)."""
        bpy.context.view_layer.update(); e = bpy.data.objects.new(g, None); core.coll(g).objects.link(e); Ri = self.root.matrix_world.inverted()
        for o in self.objs():
            if o.hide_render: continue
            d = o.copy(); d.parent = e; d.matrix_parent_inverse = Matrix(); core.coll(g).objects.link(d); M = Ri @ o.matrix_world; d.rotation_mode = 'QUATERNION'; d.matrix_basis = M
        e.matrix_world = X; return e

    @staticmethod
    def on(p, n=(0, 0, 1), fwd=(0, -1, 0), lift=STAND):
        """Stand on the surface at p with normal n, looking along fwd."""
        n = V(n).normalized(); f = V(fwd); f = (f - n * f.dot(n)).normalized(); x = n.cross(-f).normalized() * -1; x = (-f).cross(n).normalized(); return Matrix.Translation(V(p) + n * lift) @ Matrix((x, -f, n)).transposed().to_4x4()

    def pose(self, t, at=(0, 0, STAND), rot=(0, 0, 0), matrix=None, k=1., head=(0, 0, 0), prob=8., ant=((14, 10), (14, 10)), full=0., glow=1.2, bite=0., fly=0., rub=0., hind=1., abd=0., feet=None, crouch=0., breathe=1., buzz=None):
        """rot = (pitch nose-down, roll, yaw) in degrees. ant = ((out, up) right, (out, up) left). feet: {leg: world point} overrides where a foot stands."""
        w = math.sin; self.t = t; R = matrix if matrix is not None else Matrix.Translation(V(at)) @ Matrix.Rotation(rot[2] * D2R, 4, 'Z') @ Matrix.Rotation(rot[0] * D2R, 4, 'X') @ Matrix.Rotation(rot[1] * D2R, 4, 'Y')
        still = 1 - fly; bob = breathe * still * .004 * w(t * 5.1); B = R @ Matrix.Translation((0, 0, bob - crouch)); self.R = B @ Matrix.Scale(k, 4); self.root.matrix_world = self.R
        tw = lambda a, s: a * (w(t * 7.3 + s) * .5 + w(t * 17.1 + s * 2.3) * .3 + w(t * 31 + s) * .2)
        self.head.rotation_euler = ((head[1] + 40 * bite) * D2R, (head[2]) * D2R, (head[0]) * D2R); self.prob.rotation_euler = ((prob + 34 * bite) * D2R, 0, 0)
        for sx, (o, u) in zip((-1, 1), ant): self.ant[sx].rotation_euler = ((-u + tw(2.6, sx)) * D2R, 0, sx * (o + tw(3.2, sx + 5)) * D2R)
        for q in self.bow: q.value = bite
        for q in self.fullk: q.value = full
        self.abd.rotation_euler = ((-abd + breathe * 1.2 * w(t * 4.3)) * D2R, 0, 0); pump = 1 + .035 * bite * w(t * 15); self.abd.scale = (pump, 1, pump)
        self.node('belly', 'full').outputs[0].default_value = min(1, .15 * (full > 0) + full); self.node('belly', 'glow').outputs[0].default_value = glow; d = self.node('belly', 'drift').inputs; d[0].default_value = .05 * t; d[1].default_value = .03 * w(t * .9); d[2].default_value = .08 * t
        fl = fly > .02
        for sx in (-1, 1):
            f = self.fan[sx]; f.hide_render = f.hide_viewport = not fl; j = (hash((round(t * 48), sx)) % 100) / 100; f.rotation_euler = (0, (j - .5) * .16, sx * (-.12 + .06 * w(t * 40 + sx))); bz = 0 if buzz is None else buzz
            e = self.wing[sx]; e.rotation_euler = (3 * D2R + bz * .10 * w(t * 190 + sx), sx * (6 + 66 * fly) * D2R * (1 if not fl else 1), sx * -(5.5 + 70 * fly) * D2R + sx * bz * .22 * w(t * 160)); hide = fly > .6
            for o in e.children_recursive: o.hide_render = o.hide_viewport = hide
        self.node('blur', 'k').outputs[0].default_value = min(1, fly * 1.1)
        self._legs(t, rub, hind, feet or {}, fly, bob - crouch)

    def _legs(self, t, rub, hind, feet, fly, dz):
        Ri = self.R.inverted(); w = math.sin
        base = dict(f=(.30, -.36), m=(.46, .06), h=(.33, .50))
        for n, L in self.legs.items():
            sx, k = L['sx'], L['k']; hip = L['hip']; lf, lt, ls = L['l']; bx, by = base[k]; G = -STAND - dz
            if n in feet: A = Ri @ V(feet[n]); toe = V((sx * .5, -1 if k == 'f' else 1 if k == 'h' else .1, 0)).normalized()
            else: A = V((sx * bx * .82, by * .85, G + .012)); toe = V((sx * .62, {'f': -.8, 'm': .22, 'h': .8}[k], -.012)).normalized()
            pole = V((sx * .35, {'f': -.25, 'm': .0, 'h': .22}[k], 1.)); bend = V((0, 0, -1))
            if k == 'h' and n not in feet and hind:                               # the hind legs curve up behind her, the way they do
                q = hind; A2 = V((sx * .24, .52, .20 + .016 * w(t * 2.1 + sx))); toe2 = V((sx * .10, .62, .52 + .05 * w(t * 1.7 + sx * 2))).normalized(); A = A.lerp(A2, q); toe = toe.lerp(toe2, q).normalized(); pole = pole.lerp(V((sx * .5, -.1, 1)), q)
            if k == 'f' and rub and n not in feet:                                # rubbing her hands in front of her face
                a = t * 17 + (0 if sx < 0 else math.pi); A2 = V((sx * .055, -.44 + .030 * math.cos(a), -.17 + .035 * w(a))); toe2 = V((-sx * .20, -.55, -.35 + .20 * w(a))).normalized(); A = A.lerp(A2, rub); toe = toe.lerp(toe2, rub).normalized()
            if fly: A2 = V((sx * (.20 + .05 * (k == 'm')), {'f': -.22, 'm': .16, 'h': .44}[k], -.36 + .02 * w(t * 9 + sx + len(n)))); toe2 = V((sx * .18, .60 if k != 'f' else .25, -.75 if k != 'h' else -.30)).normalized(); A = A.lerp(A2, fly); toe = toe.lerp(toe2, fly).normalized(); pole = pole.lerp(V((sx * .6, .1, .9)), fly)
            d_ = A - hip; d = min(d_.length, (lf + lt) * .995); u = d_.normalized(); x = (lf * lf - lt * lt + d * d) / (2 * d); h = math.sqrt(max(0, lf * lf - x * x)); pv = (pole - u * pole.dot(u)).normalized(); K_ = hip + u * x + pv * h; A = hip + u * d
            for o, p0, p1 in zip(L['seg'][:2], (hip, K_), (K_, A)): o.location = p0; o.rotation_quaternion = (p1 - p0).to_track_quat('Z', 'Y')
            z = toe; xa = (bend - z * bend.dot(z)).normalized(); ya = z.cross(xa); o = L['seg'][2]; o.location = A; o.rotation_quaternion = Matrix((xa, ya, z)).transposed().to_quaternion()
