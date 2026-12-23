# rk/setu.py: Ram Setu from the ground, and the vanaras who built it. 1 unit = 10 cm; the causeway runs along +Y with the sea at z = SEA.
#   Causeway(y0, y1)   flat-topped boulders packed like cobbles, rubble and sand in the cracks; .z(x, y) is the height of the stone there
#   Vanara(name, ...)  a monkey warrior on the man_body rig: fur on every limb (skinned in numpy), sculpted bare feet, a monkey head, a tail,
#                      a cloth; .walk(t, ...) strides along carrying a mountain peak, .foot_down(k) gives the time and place of each footfall
#   sea(), fog(), Dust (a footfall's puff and thrown sand), peak() (the hilltop he carries, trees in flower on it)
# First used by reel/squirrel-setu.
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix, noise
from . import core, mats, macro as M, people, virabhadra, sculpt as SC, squirrel as SQ
from .macro import NT
from .surasa import _fbm as fbm
V = Vector; SEA = -16.; HAZE = (.62, .70, .76)
ssn = SQ.ssn


def fog(m, dist, col=HAZE):
    """Distance haze inside a material: at `dist` units 63 % of the colour is haze."""
    n = NT(m); src = n.out.inputs[0].links[0].from_socket; d = n('CameraData').outputs['View Distance']; e = n('Emission'); e.inputs[0].default_value = (*col, 1)
    k = n.m('SUBTRACT', 1., n.m('POWER', 2.71828, n.m('MULTIPLY', n.m('DIVIDE', d, dist), -1.))); mx = n('MixShader'); n.l(n.m('MULTIPLY', k, n('LightPath').outputs['Is Camera Ray']), mx.inputs[0]); n.l(src, mx.inputs[1]); n.l(e.outputs[0], mx.inputs[2]); n.l(mx.outputs[0], n.out.inputs[0]); return m


# ------------------------------------------------------------------ stone, sand, sea
def stone(name='setustone', tint=(1.75, 1.50, 1.28), sandy=.75):
    """Granite in the sun: a scan at two scales, a colour per rock ('col'), and pale sand lying wherever the stone is flat."""
    m = mats.pbr_mat(name, 'Rock030', .13, tint, .95, 1.5); n = NT(m); p = n.p; a = n('Attribute'); a.attribute_name = 'col'; c0 = p.inputs['Base Color'].links[0].from_socket; co = n('NewGeometry').outputs['Position']
    big = n('TexNoise', Scale=.35, Detail=8., Roughness=.62, Vector=co); fine = n('TexNoise', Scale=9., Detail=6., Roughness=.7, Vector=co); c = n.mix(1., c0, a.outputs['Color'], 'MULTIPLY'); c = n.mix(n.rng(big.outputs[0], .35, .68, 0., .55), c, (.30, .235, .17)); c = n.mix(n.rng(fine.outputs[0], .52, .72, 0., .35), c, (.10, .085, .075))
    nz = n('SeparateXYZ', Vector=n('NewGeometry').outputs['Normal']).outputs[2]; s = n.m('MULTIPLY', n.rng(nz, .80, .97), n.rng(n.m('ADD', n.m('MULTIPLY', big.outputs[0], .7), n.m('MULTIPLY', fine.outputs[0], .3)), .50, .60)); c = n.mix(n.m('MULTIPLY', s, sandy), c, (.62, .48, .31)); n.l(c, p.inputs['Base Color'])
    old = p.inputs['Normal'].links[0].from_socket; n.l(n.bump(fine.outputs[0], .55, .05, old), p.inputs['Normal']); return m


def rock(seed, sub=4, flat=.42):
    """A boulder about 1 unit in radius, faceted by cuts, its top planed to z = flat. (verts, faces)"""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.); P = np.array([v.co[:] for v in bm.verts]); f = [tuple(q.index for q in p.verts) for p in bm.faces]; bm.free(); r = np.random.RandomState(seed)
    for _ in range(11): n_ = r.normal(size=3); n_ /= np.linalg.norm(n_); d = r.uniform(.62, .88); k = P @ n_ - d; P = P - n_[None] * (np.maximum(k, 0) * .9)[:, None]
    o = r.uniform(0, 50, 3); q = (P + o).astype(np.float32); d = .20 * (fbm((q[:, 0], q[:, 1], q[:, 2]), 1.6, seed, 5) - .47); P = P * (1 + d[:, None])
    if flat is not None: over = np.maximum(P[:, 2] - flat, 0); P[:, 2] -= over * .90
    q = (P + o).astype(np.float32); d = .035 * (fbm((q[:, 0], q[:, 1], q[:, 2]), 7., seed + 9, 4) - .47); return (P * (1 + d[:, None])).astype(np.float32), f


class Causeway:
    """Boulders from y0 to y1, W either side. gaps = [(y, half width)]: places where the stones have not met yet and the sea shows through."""
    def __init__(self, y0=-30, y1=420, W=62, gaps=(), seed=4, g='setu', near=230):
        rs = np.random.RandomState(seed); self.mat = fog(stone(), 5200.); H = self.H = {}; self.cell = .5; self.x0, self.y0 = -W - 12, y0 - 14; nx, ny = int((2 * W + 24) / self.cell), int((y1 - y0 + 28) / self.cell); self.h = np.full((nx, ny), -14., np.float32)
        P = []; tries = 0; cellm = {}
        for rad, n in ((9.5, 420), (6.5, 1500), (4.2, 3800), (2.8, 5200)):        # dart throwing: big stones first, smaller ones between them
            for _ in range(n * int(max(1, (y1 - y0) / 220))):
                r = rad * rs.uniform(.82, 1.18); x, y = rs.uniform(-W, W), rs.uniform(y0, y1)
                if any(abs(y - gy + .10 * x * math.sin(gy)) < gw + r * .80 for gy, gw in gaps): continue
                key = (int(x // 20), int(y // 20)); hit = False
                for i in (-1, 0, 1):
                    for j in (-1, 0, 1):
                        for (a, b, c) in cellm.get((key[0] + i, key[1] + j), ()):
                            if (a - x) ** 2 + (b - y) ** 2 < ((c + r) * .86) ** 2: hit = True; break
                        if hit: break
                    if hit: break
                if hit: continue
                cellm.setdefault(key, []).append((x, y, r)); P.append((x, y, r))
        P = np.array(P); self.P = P; n = len(P); vid = rs.randint(0, 7, n); lod = P[:, 1] > near; self.S = []
        for v in range(7):
            for far in (0, 1):
                k = np.nonzero((vid == v) & (lod == far))[0]
                if not len(k): continue
                va, fa = rock(v + 1, 2 if far else 4); r = P[k, 2]; edge = ssn(np.abs(P[k, 0]) / W, .72, 1.05); z = -.52 * r + rs.uniform(-.35, .35, len(k)) - edge * r * .9; loc = np.stack([P[k, 0], P[k, 1], z], -1); rot = np.stack([rs.normal(0, .045, len(k)), rs.normal(0, .045, len(k)), rs.uniform(0, 6.28, len(k))], -1); sc = np.stack([r * 1.08, r * 1.08, r * rs.uniform(1.12, 1.24, len(k))], -1); c = rs.uniform(.72, 1.22, (len(k), 1)) * np.array([[1., .96, .90]]) * rs.uniform(.94, 1.06, (len(k), 3))
                S = M.Swarm('cob%d%d' % (v, far), va, fa, len(k), self.mat, g, c, smooth=True); S.put(loc, rot, sc); self.S.append(S); q = np.empty(len(S.obj.data.vertices) * 3, np.float32); S.obj.data.vertices.foreach_get('co', q); self._raise(q.reshape(-1, 3))
        for _ in range(3): b = np.maximum.reduce([np.roll(self.h, s_, ax) for ax in (0, 1) for s_ in (-1, 1)]); self.h = np.where(self.h < -13.9, b, self.h)
        # rubble in the cracks, and grit on the stones
        nr = int(9000 * (min(y1, near) - y0) / 260); x, y = rs.uniform(-34, 34, nr), rs.uniform(y0, min(y1, near), nr); s = .12 + 1.5 * rs.rand(nr) ** 3.2; zz = self.z(x, y); low = zz < -1.6; s = np.where(low, np.minimum(s * 1.8 + .3, np.maximum(-zz * .62, .3)), np.minimum(s, .16) * .7); keep = (zz > -12) & (low | (rs.rand(nr) < .45)); keep &= ~np.any([np.abs(y - gy + .10 * x * math.sin(gy)) < gw for gy, gw in gaps] or [np.zeros(nr, bool)], axis=0); x, y, s, zz = x[keep], y[keep], s[keep], zz[keep]
        for v in range(4): va, fa = rock(30 + v, 2, None); k = np.arange(len(x)) % 4 == v; S = M.Swarm('rub%d' % v, va, fa, int(k.sum()), self.mat, g, rs.uniform(.6, 1.35, (int(k.sum()), 1)) * np.array([[1., .95, .88]])); S.put(np.stack([x[k], y[k], zz[k] + s[k] * .25], -1), rs.rand(int(k.sum()), 3) * 6.28, s[k]); q = np.empty(len(S.obj.data.vertices) * 3, np.float32); S.obj.data.vertices.foreach_get('co', q); self._raise(q.reshape(-1, 3))
    def _raise(self, q):
        i = ((q[:, 0] - self.x0) / self.cell).astype(int); j = ((q[:, 1] - self.y0) / self.cell).astype(int); ok = (i >= 0) & (j >= 0) & (i < self.h.shape[0]) & (j < self.h.shape[1]); np.maximum.at(self.h, (i[ok], j[ok]), q[ok, 2])
    def z(self, x, y):
        x, y = np.asarray(x, float), np.asarray(y, float); a = np.clip((x - self.x0) / self.cell - .5, 0, self.h.shape[0] - 2); b = np.clip((y - self.y0) / self.cell - .5, 0, self.h.shape[1] - 2); i, j = a.astype(int), b.astype(int); u, w = a - i, b - j; h = self.h
        return h[i, j] * (1 - u) * (1 - w) + h[i + 1, j] * u * (1 - w) + h[i, j + 1] * (1 - u) * w + h[i + 1, j + 1] * u * w


def sea(wave=.55, col=(.010, .165, .185), g='sea', haze=5200., seed=5, level=SEA, at=(-1610, -500)):
    """The morning sea, turquoise near the stones; storm.Ocean scaled to our units."""
    from .storm import Ocean
    O = Ocean(g, size=46, rep=7, res=8, wave=wave, chop=1.15, wind=9, col=col, seed=seed, speed=1.); o = O.obj; o.scale = (10, 10, 10); o.location = (*at, level); O.mod.foam_coverage = -.02
    for q in O.mat.node_tree.nodes:
        if q.type == 'TEX_NOISE': q.inputs['Scale'].default_value *= .22
        if q.type == 'BUMP': q.inputs['Distance'].default_value = 1.6; q.inputs['Strength'].default_value = .30
    p = O.mat.node_tree.nodes['Principled BSDF']; p.inputs['Subsurface Weight'].default_value = .35; p.inputs['Subsurface Radius'].default_value = (.6, 3., 3.2); p.inputs['Subsurface Scale'].default_value = 1.; fog(O.mat, haze)
    f = core.box('farsea', (0, 34000 if at[1] > -900 else 0, level - 6.), (90000, 64000, 1.), mats.principled('farsea', (.012, .120, .160), .22), g, part=False); fog(mats.MATS['farsea'], haze); O.far = f; return O


# ------------------------------------------------------------------ what a vanara carries
def peak(name, seed=1, r=7., trees=9, g='peaks', bloom=((.90, .20, .05), (.95, .55, .08), (.88, .36, .46))):
    """A hilltop torn out of the ground: rock, a cap of grass, trees in flower. One empty at the middle of its flat underside."""
    e = M.empty(name, g); rs = np.random.RandomState(seed); rm = mats.MATS.get('peakstone') or fog(stone('peakstone', (1.45, 1.22, 1.0), 0.), 5200.); va, fa = rock(60 + seed, 4, None); va = va * np.array([1.05, 1., 1.05]); va[:, 2] = np.where(va[:, 2] < -.42, -.42 + (va[:, 2] + .42) * .35, va[:, 2]); S = M.Swarm(name + 'r', va, fa, 1, rm, g, np.ones((1, 3)), smooth=True); S.put([(0, 0, r * .55)], [(0, 0, rs.uniform(0, 6))], r); S.obj.parent = e
    gm = mats.MATS.get('leafmass') or fog(M.col_mat('leafmass', .6, .35, noise=.1), 5200.); pv, pf = M.petal_mesh(.55, .30, .5, .3, 2, 2); tv = []; col = []; pos = []
    d = rs.normal(size=(2600, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; d[:, 2] = np.abs(d[:, 2]) * .8 + .28; d /= np.linalg.norm(d, axis=1)[:, None]; lp = d * r * np.array([1.0, .96, 1.0]) * rs.uniform(.95, 1.04, (2600, 1)) + [0, 0, r * .55]; pos.append(lp); col.append(np.array([(.10, .17, .035), (.16, .20, .05), (.06, .12, .025)])[rs.randint(0, 3, 2600)] * rs.uniform(.7, 1.2, (2600, 1)))
    bm = mats.MATS.get('peakbark') or fog(mats.pbr_mat('peakbark', 'Wood066', .3, (.34, .25, .19), 1., 1.3), 5200.)
    for k in range(trees):
        a, q = rs.uniform(0, 6.28), rs.uniform(0, .62); b = V((math.cos(a) * r * q, math.sin(a) * r * q, r * (.55 + math.sqrt(max(0, 1 - q * q)) * .97))); h = r * rs.uniform(.55, 1.0); tip = b + V((rs.normal(0, .12) * h, rs.normal(0, .12) * h, h)); t = core.rod(name + 't%d' % k, b - V((0, 0, .5)), tip, r * .022, bm, g); t.parent = e; m = 420; q_ = rs.normal(size=(m, 3)) * np.array([.30, .30, .24]) * h + np.array(tip); pos.append(q_); c = np.array(bloom[k % len(bloom)]); col.append(np.where(rs.rand(m, 1) < .62, c, np.array([.09, .17, .035])) * rs.uniform(.7, 1.2, (m, 1)))
    pos, col = np.concatenate(pos), np.concatenate(col); L = M.Swarm(name + 'l', pv, pf, len(pos), gm, g, col); L.put(pos, rs.rand(len(pos), 3) * 6.28, r / 7 * rs.uniform(.8, 1.5, len(pos))); L.obj.parent = e; return e


# ------------------------------------------------------------------ the vanara
def _head_field(P):
    x, y, z = P; ax = np.abs(x); Q = (ax, y, z); ell, U, S, cap = SC.ell, SC.U, SC.S, SC.cap
    d = ell(Q, (0, .012, .118), (.094, .112, .108)); d = U(d, ell(Q, (0, -.098, .062), (.056, .066, .046)), .028); d = U(d, cap(Q, (0, -.100, .137), (.056, -.082, .134), .021, .015), .018); d = U(d, ell(Q, (.050, -.070, .078), (.034, .034, .034)), .022); d = U(d, ell(Q, (0, .02, .01), (.066, .072, .07)), .04)
    d = S(d, SC.ball(Q, (.035, -.118, .108), .019), .012); d = U(d, SC.ball(Q, (.035, -.097, .107), .0175), .003); d = U(d, ell(Q, (0, -.163, .078), (.019, .010, .011)), .012); d = S(d, SC.ball(Q, (.0085, -.171, .076), .0048), .003)
    m = np.sqrt((z - .044 - .10 * ax * ax / .05) ** 2 + (np.maximum(np.abs(y + .14) - .05, 0)) ** 2) - .0028; d = S(d, np.maximum(m, ax - .043), .004); e = ell(Q, (.103, .018, .112), (.016, .030, .036)); e = S(e, ell(Q, (.116, .010, .112), (.012, .019, .024)), .006); return U(d, e, .008)


class Vanara:
    """k = metres to units (12.5 = a giant of 2.3 m). coat = fur colour; fur = strands on the body."""
    def __init__(self, name, k=12.5, coat=(.30, .175, .080), cloth=(.42, .035, .020), face=(.30, .135, .095), fur=60000, load=None, g=None, seed=1):
        g = self.g = g or name; self.k = k; B = self.B = virabhadra.Body(name, g); rs = np.random.RandomState(seed); self.rs = rs; core.sc.view_layers[0].update()
        skin = mats.principled(name + 'skin', tuple(c * .40 for c in coat), .85); fm = self.fm = fog(SQ.fur_mat(name + 'fur', 1.35, .30, .6, .30), 5200.); fs = fog(people.foot_mat(name + 'foot', tuple(c * .9 for c in face)), 5200.); fog(skin, 5200.)
        # one skin without the model's head and shoes
        for q, o in list(B.mesh.items()):
            bm = bmesh.new(); bm.from_mesh(o.data); dl = bm.verts.layers.deform.active; idx = {i.index: i.name.split(':')[-1] for i in o.vertex_groups}
            def w(v, names): return sum(x for i, x in v[dl].items() if idx[i].startswith(names)) if dl else 0
            dead = [v for v in bm.verts if w(v, ('Head',)) > .75 or w(v, ('LeftFoot', 'RightFoot', 'LeftToe', 'RightToe')) > .85]; bmesh.ops.delete(bm, geom=dead, context='VERTS'); bm.to_mesh(o.data); bm.free(); o.data.materials.clear(); o.data.materials.append(skin); s = o.modifiers.new('ss', 'SUBSURF'); s.levels = s.render_levels = 1
        people.bake_subsurf(); core.sc.view_layers[0].update(); self.R0 = {n: B.W @ B._m(n) for n in B.order}; self.inv = np.array([np.array(self.R0[n].inverted()) for n in B.order]); self.bi = {n: i for i, n in enumerate(B.order)}
        dg = bpy.context.evaluated_depsgraph_get(); co, nr, wt = [], [], []; tris = []; off = 0
        for o in B.mesh.values():
            e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); mw = np.array(e.matrix_world); q = np.array([v.co for v in me.vertices]) @ mw[:3, :3].T + mw[:3, 3]; W_ = np.zeros((len(q), len(B.order)), np.float32); gi = {i.index: self.bi[i.name] for i in o.vertex_groups if i.name in self.bi}
            for v in o.data.vertices:
                for y_ in v.groups:
                    if y_.group in gi: W_[v.index, gi[y_.group]] = y_.weight
            tris.append(np.array([t.vertices[:] for t in me.loop_triangles]) + off); off += len(q); co.append(q); wt.append(W_); e.to_mesh_clear()
        co, wt, tris = np.concatenate(co), np.concatenate(wt), np.concatenate(tris); wt /= wt.sum(1, keepdims=True) + 1e-9
        # the cloth: a wrap cut from the hips' own skin, pushed out
        self._cloth(name, cloth, g)
        a, b, c = co[tris[:, 0]], co[tris[:, 1]], co[tris[:, 2]]; fn = np.cross(b - a, c - a); ar = np.linalg.norm(fn, axis=1); fn /= ar[:, None] + 1e-12; cen = (a + b + c) / 3; ar = ar * (np.where((cen[:, 2] > .82) & (cen[:, 2] < 1.02) & (np.abs(cen[:, 0]) < .24), .15, 1.)) * np.where(np.abs(cen[:, 0]) > .60, .5, 1.)
        n = fur; t = rs.choice(len(tris), n, p=ar / ar.sum()); u, v = rs.rand(n), rs.rand(n); s_ = u + v > 1; u, v = np.where(s_, 1 - u, u), np.where(s_, 1 - v, v); p = a[t] + (b[t] - a[t]) * u[:, None] + (c[t] - a[t]) * v[:, None]; N = fn[t]
        arm = np.abs(p[:, 0]) > .20; lay = np.where((arm & (p[:, 2] > 1.05))[:, None], np.stack([np.sign(p[:, 0]), 0 * u, -.55 + 0 * u], -1), np.array([[0, .10, -1.]])); lay = lay + rs.normal(0, .16, (n, 3)); lay -= N * (lay * N).sum(1)[:, None]; lay /= np.linalg.norm(lay, axis=1)[:, None]
        ln = (np.where(p[:, 2] < .55, .036, .046) * rs.uniform(.6, 1.35, n))[:, None, None]; q = np.linspace(0, 1, 5)[None, :, None]; self.F0 = (p[:, None] + ln * (lay[:, None] * q * .92 + N[:, None] * .40 * np.sin(q * 2.1))).astype(np.float32)
        w = wt[tris[t, 0]]; self.wi = np.argsort(-w, 1)[:, :3]; self.ww = np.take_along_axis(w, self.wi, 1); self.ww /= self.ww.sum(1, keepdims=True)
        col = np.asarray(coat)[None] * rs.uniform(.55, 1.4, (n, 1)); pale = (ssn(-N[:, 1], .2, .9) * (np.abs(p[:, 0]) < .2) * (p[:, 2] > .9))[:, None]; col = col * (1 - .6 * pale) + np.array([.55, .42, .27]) * .6 * pale; self.fur = M.strands(name + 'fur', self.F0 * k, .0021 * k * math.sqrt(90000 / max(n, 1)) ** .8, fm, g, col, taper=.12)
        # head, on the head bone (metres, origin at the bone)
        self.head = M.empty(name + 'H', g); hm = mats.principled(name + 'head', face, .55); hn = NT(hm); at = hn('Attribute'); at.attribute_name = 'paint'; hn.l(at.outputs['Color'], hn.p.inputs['Base Color']); fog(hm, 5200.); fc, cc = np.array(face), np.array(coat) * .55
        def paint(c):
            c = np.stack(c, 1) if isinstance(c, (list, tuple)) else c; fr = ssn(-c[:, 1] - .8 * np.abs(c[:, 0]) + .2 * (c[:, 2] - .1), .052, .085) * ssn(.150 - c[:, 2], 0, .012); o = np.ones((len(c), 4)); o[:, :3] = cc + (fc - cc) * fr[:, None]; return o
        ho = SC.field_mesh('vanarahead', _head_field, (-.14, -.20, -.08), (.14, .15, .25), .0032, hm, g, paint=paint, key=('gown', 'vh3', face, coat)); ho.parent = self.head; ho.name = name + 'headm'
        ey = mats.principled(name + 'eye', (.075, .026, .008), .08, 0., None, 0., 1.); pu = mats.principled(name + 'pupil', (.004, .003, .003), .05)
        for sx in (-1, 1):
            for r, y, mt in ((.0150, -.1000, ey), (.0096, -.1066, pu)): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=14, radius=r); e = core.obj_from_bm(name + 'e', bm, mt, g, loc=(sx * .0345, y, .107), smooth=True); e.parent = self.head
        hv = np.empty(len(ho.data.vertices) * 3, np.float32); ho.data.vertices.foreach_get('co', hv); hv = hv.reshape(-1, 3); hnn = np.empty_like(hv).ravel(); ho.data.vertices.foreach_get('normal', hnn); hnn = hnn.reshape(-1, 3); hnn = hnn * (1 if ((hv - [0, .01, .1]) * hnn).sum() > 0 else -1); print('DBG head normals', float(((hv - [0, .01, .1]) * hnn).sum(1).mean())); face_ = (ssn(-hv[:, 1] - .8 * np.abs(hv[:, 0]) + .2 * (hv[:, 2] - .1), .040, .070) > .5) & (hv[:, 2] < .152); ear = (np.abs(hv[:, 0]) > .098); ok = np.nonzero(~face_ & (~ear | (rs.rand(len(hv)) < .2)))[0]; nh = max(1500, fur // 4); i = ok[rs.randint(0, len(ok), nh)]; p, N = hv[i] + rs.normal(0, .0015, (nh, 3)), hnn[i]
        cheek = ssn(np.abs(p[:, 0]), .05, .09) * ssn(.12 - p[:, 2], 0, .05); lay = np.stack([np.sign(p[:, 0]) * (.35 + .5 * cheek), .75 + 0 * cheek, .10 - .9 * cheek], -1) + rs.normal(0, .15, (nh, 3)); lay -= N * (lay * N).sum(1)[:, None]; lay /= np.linalg.norm(lay, axis=1)[:, None] + 1e-9; ln = ((.030 + .040 * cheek) * rs.uniform(.6, 1.3, nh))[:, None, None]; hp = p[:, None] + ln * (lay[:, None] * q * .85 + N[:, None] * .55 * np.sin(q * 2.)); hc = np.asarray(coat)[None] * rs.uniform(.6, 1.5, (nh, 1)); hf = M.strands(name + 'hfur', hp, .0011, fm, g, hc, taper=.12); hf.parent = self.head
        # sculpted feet with fur over the instep
        self.feet = {}
        for sd in ('Left', 'Right'):
            f = people.bare_foot(name + 'ft' + sd, sd, fs, (0, 0, 0), g=g); f.rotation_mode = 'QUATERNION'; fv = np.array([v.co for v in f.data.vertices]); fnn = np.array([v.normal for v in f.data.vertices]); top = np.nonzero((fv[:, 1] > -.115) & (fnn[:, 2] > -.05) & (fv[:, 2] > .035))[0]; m = max(800, fur // 7); i = top[rs.randint(0, len(top), m)]; N = fnn[i]; p = fv[i] + rs.normal(0, .001, (m, 3)); hi = ssn(p[:, 2], .06, .13)[:, None]; lay = np.array([[0, -.8, -.3]]) * (1 - hi) + np.array([[0, -.15, -1.]]) * hi + rs.normal(0, .2, (m, 3)); lay -= N * (lay * N).sum(1)[:, None]; lay /= np.linalg.norm(lay, axis=1)[:, None] + 1e-9; ln = ((.018 + .026 * hi[:, 0]) * rs.uniform(.6, 1.3, m))[:, None, None]
            ff = M.strands(name + 'ff' + sd, p[:, None] + ln * (lay[:, None] * q + N[:, None] * .42 * np.sin(q * 2.)), .0010, fm, g, np.asarray(coat)[None] * rs.uniform(.5, 1.3, (m, 1)), taper=.12); ff.parent = f; self.feet[sd] = f; kd = core.lathe(name + 'kd' + sd, [(.0640, 0), (.0690, .003), (.0710, .009), (.0690, .015), (.0640, .018), (.060, .009), (.0640, 0)], self.gd, g, segs=48, part=False); kd.parent = f; kd.location = (0, .006, .128); kd.rotation_euler = (.16, 0, 0); self.footh = max(fv[:, 2])
        # tail
        nt = max(1500, fur // 5); self.tail = SQ.Grid(name + 'tail', 28, 12, skin, g); self.tu, self.ta, self.tl, self.tw = rs.uniform(0, 1, nt), rs.uniform(0, 6.283, nt), rs.uniform(.6, 1.3, nt), rs.normal(0, .15, nt); self.tf = M.strands(name + 'tfur', (rs.rand(nt, 4, 3).astype(np.float32) * 2 - 1) * 1.5 * k, .0024 * k, fm, g, np.asarray(coat)[None] * rs.uniform(.5, 1.3, (nt, 1)), taper=.12); self.load = load; self.ph = rs.uniform(0, 6)
    def _cloth(self, name, col, g):
        """A short dhoti: the hips' own skin pushed out into pleats, clean hems with a gold border, a sash, and pleated flaps before and behind."""
        m = mats.pbr_mat(name + 'cloth', 'Fabric030', 6., tuple(c * 4.2 for c in col), 1., 1.); n = NT(m); a = n('Attribute'); a.attribute_name = 'hem'; c0 = n.p.inputs['Base Color'].links[0].from_socket; n.l(n.mix(a.outputs['Fac'], c0, (.62, .36, .08)), n.p.inputs['Base Color']); n.p.inputs['Sheen Weight'].default_value = .2; fog(m, 5200.); self.cm = m
        for q, o in list(self.B.mesh.items()):
            mw = o.matrix_world; mi = mw.inverted(); bm = bmesh.new(); bm.from_mesh(o.data)
            if not any(.70 < (mw @ v.co).z < 1.0 and abs((mw @ v.co).x) < .3 for v in bm.verts): bm.free(); continue
            for z, sg in ((.69, -1), (1.06, 1)): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=mi @ V((0, 0, z)), plane_no=(mi.to_3x3() @ V((0, 0, sg))).normalized(), clear_outer=True)
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if abs((mw @ v.co).x) > .32], context='VERTS')
            if not len(bm.verts): bm.free(); continue
            bm.normal_update(); hem = []
            for v in bm.verts:
                w = mw @ v.co; nn = (mw.to_3x3() @ v.normal).normalized(); sx = 1 if w.x > 0 else -1; th = math.atan2(w.y - .06, w.x - sx * .10 * min(1, max(0, (.95 - w.z) / .12))); k = min(1, max(0, (1.04 - w.z) / .32)); w = w + nn * (.018 + .020 * k + .011 * k * math.sin(11 * th + 3 * math.sin(2 * th))); hem.append(1. if w.z < .712 else 0.); v.co = mi @ w
            c = o.copy(); c.data = o.data.copy(); c.name = name + 'cloth'; core.coll(g).objects.link(c); bm.to_mesh(c.data); bm.free(); c.data.materials.clear(); c.data.materials.append(m); at = c.data.attributes.new('hem', 'FLOAT', 'POINT'); at.data.foreach_set('value', hem); s = c.modifiers.new('s', 'SOLIDIFY'); s.thickness = .008 / max(mw.to_scale().x, 1e-6)
        self.sash = SQ.Grid(name + 'sash', 7, 40, m, g); self.flaps = [SQ.Grid(name + 'flap%d' % i, 16, 26, m, g, closed=False) for i in range(2)]
        for o_ in self.flaps:
            at = o_.o.data.attributes.new('hem', 'FLOAT', 'POINT'); at.data.foreach_set('value', [1. if i > 13 else 0. for i in range(16) for _ in range(26)])
        at = self.sash.o.data.attributes.new('hem', 'FLOAT', 'POINT'); at.data.foreach_set('value', [1. if i in (1, 5) else 0. for i in range(7) for _ in range(40)])
        gd = mats.MATS.get('kada') or fog(M.gold('kada', .34, scale=.6), 5200.); self.gd = gd
    def _drape(self, t, c):
        B, k, w = self.B, self.k, self.W; X = B.W @ B._m(B.B['Hips']) @ self.R0[B.B['Hips']].inverted(); f = lambda P: (np.asarray(P) @ np.array(X)[:3, :3].T + np.array(X)[:3, 3]); a = np.linspace(0, 2 * math.pi, 40, endpoint=False); z = np.linspace(0, 1, 7)[:, None]; bul = np.sin(z * math.pi) * .014 + .006 * np.sin(a[None] * 9 + z * 9)
        self.sash.put(f(np.stack([(.178 + bul) * np.cos(a)[None], .055 + (.132 + bul) * np.sin(a)[None], 1.005 + .075 * z + 0 * bul], -1).reshape(-1, 3)))
        for i, (o, sy) in enumerate(zip(self.flaps, (-1, 1))):
            u, v = np.linspace(0, 1, 16)[:, None], np.linspace(-1, 1, 26)[None]; sw = .10 * math.sin(4 * math.pi * c + i * 2) + .04 * math.sin(t * 7 + i); x = v * (.060 + .035 * u) + .04 * math.sin(2 * math.pi * c + .6) * u ** 1.5; y = .055 + sy * (.150 + .055 * u + sw * u ** 1.6 * .9 + .013 * np.sin(v * 13 + u * 1.5) * (.5 + u)); o.put(f(np.stack([x + 0 * y, y + 0 * x, 1.05 - .46 * u + 0 * v + .02 * np.abs(v) * u], -1).reshape(-1, 3)))
    # ---- walking
    def plan(self, y0, v=12., x=0., dirn=1, ground=None, S=9.6, duty=.62, wide=1.35, phase=0.):
        """y0 = where he is at t = 0; v = speed; dirn 1 = with us (+Y), -1 = towards us; S = length of a step; ground(x, y) -> z."""
        self.W = dict(y0=y0, v=v, x=x, d=dirn, g=ground or (lambda x, y: 0.), S=S, u=duty, w=wide, p=phase); self.C = 2 * S / v; return self
    def foot(self, sd, t):
        """World sole position (under the ankle), pitch (degrees, + = heel up) and how far through the swing (0 = planted)."""
        w = self.W; off = w['p'] + (0. if sd == 'Left' else .5); c = t / self.C + off; k = math.floor(c); u = c - k; pl = lambda k_: w['y0'] + w['d'] * w['v'] * self.C * (k_ - off + w['u'] / 2); x = w['x'] + (1 if sd == 'Left' else -1) * w['d'] * -1 * w['w']; gz = lambda y: float(w['g'](x, y)); z0, z1 = gz(pl(k)), gz(pl(k + 1))
        if u < w['u']: return V((x, pl(k), z0)), 34 * ssn(u / w['u'], .62, 1.) - 14 * (1 - ssn(u / w['u'], 0., .10)), 0.
        q = (u - w['u']) / (1 - w['u']); e = float(ssn(q)); return V((x, pl(k) + (pl(k + 1) - pl(k)) * e, z0 + (z1 - z0) * e + 2.9 * math.sin(math.pi * q ** .85))), 34 * (1 - ssn(q, 0, .55)) - 14 * ssn(q, .55, 1.), q
    def falls(self, a, b):
        """Every footfall between a and b: [(time, side, sole position)]."""
        out = []
        for sd in ('Left', 'Right'):
            off = self.W['p'] + (0. if sd == 'Left' else .5)
            for k in range(math.floor(a / self.C + off) - 1, math.ceil(b / self.C + off) + 2):
                t = (k - off) * self.C
                if a <= t <= b: out.append((t, sd, self.foot(sd, t + .02)[0]))
        return sorted(out, key=lambda q: q[0])
    def walk(self, t, look=0.):
        w, B, k = self.W, self.B, self.k; y = w['y0'] + w['d'] * w['v'] * t; c = t / self.C + w['p']; yaw = 180 if w['d'] > 0 else 0; fwd = V((0, w['d'], 0)); gz = np.mean([w['g'](w['x'] + s, y + q) for s in (-1.5, 1.5) for q in (-4, 0, 4)]); bob = .28 * math.cos(4 * math.pi * (c - w['u'] / 2)); sway = .42 * math.cos(2 * math.pi * (c - w['u'] / 2)) * (1 if w['d'] < 0 else -1)
        B.S = Matrix.Scale(k, 4); B.at((w['x'], y, gz), yaw); B.begin(); X = V((-w['d'], 0, 0)) * -1; B.hips(B.pos('Hips') + V((sway, 0, bob - .055 * k)))
        for b in ('Spine', 'Spine1', 'Spine2'): B.turn(b, X, math.radians(3.2) * (-w['d']))
        for sd in ('Left', 'Right'):
            p, pit, q = self.foot(sd, t); a = math.radians(pit); toe = p + fwd * 1.5; ank = toe - fwd * 1.5 * math.cos(a) + V((0, 0, 1.5 * math.sin(a) if a > 0 else 0)) + V((0, 0, .098 * k)) * 1. ; old = B.LL[sd]; B.LL[sd] = tuple(x * k for x in old); B.leg(sd, ank, ank + fwd * 30 + V((0, 0, 8)), None); B.LL[sd] = old; an = B.pos(sd + 'Foot'); f = self.feet[sd]; f.location = an - V((0, 0, .098 * k)) @ Matrix.Identity(3) if False else an + (Matrix.Rotation(-a * (1 if w['d'] > 0 else -1), 3, 'X') @ V((0, 0, -.098 * k))); f.rotation_quaternion = (Matrix.Rotation(-a * (1 if w['d'] > 0 else -1), 3, 'X') @ Matrix.Rotation(math.radians(yaw), 3, 'Z')).to_quaternion(); f.scale = (k, k, k)
        c_ = (B.pos('LeftArm') + B.pos('RightArm')) / 2; side = (B.pos('LeftArm') - B.pos('RightArm')).normalized(); hz = c_ + V((0, 0, .455 * k)) + fwd * .04 * k
        for sd, sg in (('Left', 1), ('Right', -1)): old = B.L[sd]; B.L[sd] = tuple(x * k for x in old); B.arm(sd, hz + side * sg * .33 * k, c_ + side * sg * 1.2 * k + V((0, 0, .1 * k)) - fwd * .1 * k, V((0, 0, .5)) - fwd * .7 + side * sg * .4, V((0, 0, 1.)), .10); B.L[sd] = old
        B.apply(); self._skin(t); self._drape(t, c)
        if self.load: self.load.location = hz + V((0, 0, .055 * k)); self.load.rotation_euler = (.02 * math.sin(t * 5 + self.ph), .03 * math.sin(2 * math.pi * c), self.ph)
        hb = B.W @ B._m(B.B['Head']); R = (Matrix.Rotation(math.radians(yaw), 3, 'Z') @ Matrix.Rotation(math.radians(10 + look), 3, 'X')).to_quaternion(); self.head.rotation_mode = 'QUATERNION'; self.head.location = hb.translation - fwd * -.02 * k; self.head.rotation_quaternion = R; self.head.scale = (k, k, k)
        # tail: a long lazy S behind him
        h = B.pos('Hips') - fwd * .10 * k + V((0, 0, -.02 * k)); s = np.linspace(0, 1, 28); sw = np.sin(2 * math.pi * (c * 1.) - s * 2.6 + self.ph); C = np.array(h)[None] + np.stack([sw * s * .34 * k, -w['d'] * k * (.62 * s ** .8 - .22 * s ** 3), k * (-.34 * np.sin(s * 2.6) + .62 * s ** 3)], -1); T, Sd, Up = SQ._frames(C, (0, 0, 1)); r = np.interp(s, [0, .1, .85, 1], [.030, .024, .017, .001]) * k; a = np.linspace(0, 2 * math.pi, 12, endpoint=False); self.tail.put(C[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * Sd[:, None] + np.sin(a)[None, :, None] * Up[:, None]))
        q = np.linspace(0, 1, 4)[None]; us = np.clip(self.tu[:, None] + q * .040, 0, 1).ravel(); at = lambda A: np.stack([np.interp(us, s, A[:, i]) for i in range(3)], -1); wv = np.repeat(self.ta, 4)[:, None]; l = (self.tl[:, None] * np.sin(q * 2.) * .020 * k * np.interp(self.tu, [0, .8, 1], [1, 1.2, 2.2])[:, None]).ravel(); o = np.array(h); self.tf.location = o; M.strand_pos(self.tf, (at(C) - o + (np.interp(us, s, r) + l)[:, None] * (np.cos(wv) * at(Sd) + np.sin(wv) * at(Up))).reshape(-1, 4, 3))
    def _skin(self, t):
        B = self.B; X = np.array([np.array(B.W @ B._m(n)) for n in B.order]) @ self.inv; A = (X[self.wi][:, :, :3] * self.ww[:, :, None, None]).sum(1); P = np.einsum('nij,nkj->nki', A[:, :, :3], self.F0) + A[:, None, :, 3]; o = np.array(B.root.matrix_world.translation); self.fur.location = o; M.strand_pos(self.fur, P - o)
    def objs(self): return core.objs(self.g)


# ------------------------------------------------------------------ dust, thrown sand, falling petals
def puff_mat(name, seed, col):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = NT(m, True); uv = n('TexCoord').outputs['UV']; c = n('VectorMath', {'operation': 'DISTANCE'}); n.l(uv, c.inputs[0]); c.inputs[1].default_value = (.5, .5, 0); mp = n('Mapping', Vector=uv); mp.inputs['Location'].default_value = (seed * 2.31, seed * 1.7, 0); z = n('TexNoise', Scale=3.2, Detail=9., Roughness=.62, Distortion=.6, Vector=mp.outputs[0]); a = n.m('MULTIPLY', n.rng(c.outputs['Value'], .06, .5, 1., 0.), n.rng(z.outputs[0], .30, .72)); k = n('Value'); k.outputs[0].default_value = 0.
    e = n('Emission', Color=n.ramp(z.outputs[0], [(.35, tuple(x * .55 for x in col)), (.75, col)]), Strength=1.); mx = n('MixShader'); n.l(n.m('MULTIPLY', a, k.outputs[0]), mx.inputs[0]); n.l(n('BsdfTransparent').outputs[0], mx.inputs[1]); n.l(e.outputs[0], mx.inputs[2]); n.l(mx.outputs[0], n('OutputMaterial').inputs[0]); m.surface_render_method = 'BLENDED'; return m, k.outputs[0]


class Dust:
    """One footfall: a ring of dust and sand thrown up. put(t, eye) with t0 = the moment it lands."""
    def __init__(self, name, t0, at, k=1., n=9, grit=900, col=(.80, .66, .47), g='dust', seed=0):
        self.t0, self.at, self.k = t0, V(at), k; rs = np.random.RandomState(seed); self.C = []
        for i in range(n):
            m, ks = puff_mat('%s%d' % (name, i), seed * 13 + i, col); me = bpy.data.meshes.new(name); me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)]); ul = me.uv_layers.new(); [setattr(ul.data[j], 'uv', q) for j, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m); o = M.link(bpy.data.objects.new(name, me), g); o.visible_shadow = False; self.C.append((o, ks, 6.283 * i / n + rs.uniform(-.3, .3), rs.uniform(.6, 1.2), rs.uniform(.7, 1.3)))
        gm = mats.MATS.get('gritm') or M.col_mat('gritm', .85, 0., noise=0.); va, fa = rock(90, 1, None); grit *= 2; self.S = M.Swarm(name + 'g', va, fa, grit, gm, g, np.array([(.50, .36, .21), (.34, .25, .16), (.62, .48, .31)])[rs.randint(0, 3, grit)]); a = rs.uniform(0, 6.283, grit); u = rs.rand(grit); self.v = np.stack([np.cos(a) * (3 + 11 * u), np.sin(a) * (3 + 11 * u), 4 + 15 * rs.rand(grit) ** 1.5], -1) * math.sqrt(k); self.sz = (.010 + .040 * rs.rand(grit) ** 5) * k ** .5; self.r = rs.rand(grit, 3) * 6.28; self.p0 = np.stack([np.cos(a), np.sin(a) * 1.3, 0 * a], -1) * .6 * k
    def put(self, t, eye):
        q = t - self.t0; live = 0 <= q < 1.8; P = np.array(self.at) + self.p0 + self.v * max(q, 0); P[:, 2] -= .5 * 34 * max(q, 0) ** 2; self.S.put(P, self.r + q * 9, np.where((P[:, 2] > self.at.z - 1.5) & live & (q > .012), self.sz, 0.))
        for o, ks, a, s, w in self.C: g = 1 - math.exp(-max(q, 0) * 4.2); o.location = self.at + V((math.cos(a) * 3.6 * g * s, math.sin(a) * 3.6 * g * s, .5 + 1.5 * g * w)) * self.k; z = (.5 + 2.6 * g * w) * self.k; o.scale = (z, z * .8, 1); o.rotation_euler = (V(eye) - o.location).to_track_quat('Z', 'Y').to_euler(); ks.default_value = .40 * float(ssn(q, 0, .05) * (1 - ssn(q, .10, .95))) if live else 0.


class Petals:
    """Blossom shaken from the hilltops, falling all round a path: box (x, y, z sizes) carried along with the eye."""
    def __init__(self, n=420, box=(46, 90, 34), size=.55, g='petals', seed=3, cols=((.90, .20, .05), (.95, .55, .08), (.88, .36, .46), (.93, .88, .80))):
        rs = np.random.RandomState(seed); pv, pf = M.petal_mesh(size, size * .5, .4, .3, 4, 3); self.S = M.Swarm('petals', pv, pf, n, fog(M.col_mat('petalair', .55, .35, noise=.05), 5200.), g, np.array(cols)[rs.randint(0, len(cols), n)] * rs.uniform(.8, 1.15, (n, 1))); self.b = np.array(box, float); self.r = rs.rand(n, 6); self.sp = rs.uniform(.6, 1.3, n)
    def put(self, t, c):
        r, b = self.r, self.b; P = r[:, :3] * b + np.stack([np.sin(t * 2.2 + r[:, 3] * 6.28) * 1.4, 0 * r[:, 0] + t * 1.0, -t * 6.5 * self.sp], -1); c = np.array(c) + [0, b[1] * .35, b[2] * .32]; P = (P - c + b / 2) % b - b / 2 + c; near = np.linalg.norm(P - (c - [0, b[1] * .35, b[2] * .32]), axis=1) < 1.6; self.S.put(P, r[:, 3:6] * 6.28 + np.stack([t * 4 * r[:, 3], t * 3.1 * r[:, 4], t * 2 * r[:, 5]], -1), np.where(near, 0, 1.))


# ------------------------------------------------------------------ one great flat stone with a crack in it, close enough to touch
class Slab:
    """A boulder's top from x -7..7, y -6..16 with a crack running away from us; z(x, y); fill(k) pours sand into its near end (0..1); xc(y) = where the crack is."""
    Y0, Y1 = .42, 2.05
    def __init__(self, at=(0, 0, 0), g='slab', seed=3, w=.17, depth=1.5):
        self.at = V(at); c = .055; X, Y = np.meshgrid(np.arange(-8, 8, c, dtype=np.float32), np.arange(-7, 17, c, dtype=np.float32), indexing='ij'); self.X, self.Y, self.c = X, Y, c; N = lambda f, s, o=5: fbm((X, Y, X * 0), f, seed + s, o) - .47; edge = np.maximum(np.abs(X) / 7.2, np.abs(Y - 5) / 11.) + .10 * N(.3, 1); h = .55 * N(.16, 2) + .22 * N(.7, 3) + .055 * N(3.2, 4); h -= 5. * ssn(edge, .84, 1.06) ** 1.3
        d = X - self.xc(Y) + .10 * N(1.7, 5); ww = w * (1 + 1.1 * N(.8, 6)) * (.15 + .85 * ssn(Y, .35, 1.0)) * ssn(9.5 - Y, 0, 4) + .012; h -= depth * np.clip(1 - (np.abs(d) / (ww * 1.55)) ** 2.6, 0, 1) ** .8 * ssn(Y, .30, .75) * (.8 + .5 * N(1., 7)); h += .035 * np.exp(-(np.abs(d) - ww * 1.6) ** 2 / .004); self.h = h.astype(np.float32); nx, ny = X.shape; i = np.arange((nx - 1) * ny).reshape(nx - 1, ny)[:, :-1].ravel(); q = np.stack([i, i + ny, i + ny + 1, i + 1], 1)
        me = bpy.data.meshes.new(g); me.from_pydata(np.stack([X, Y, h], -1).reshape(-1, 3).tolist(), [], q.tolist()); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); m = stone('slabstone', (1.55, 1.36, 1.18), .55); p = m.node_tree.nodes['Principled BSDF']; me.materials.append(fog(m, 5200.)); a = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.ones(nx * ny * 4, np.float32)); self.o = M.link(bpy.data.objects.new(g, me), g); self.o.location = self.at
        # the sand that goes in: a ribbon that rises inside the crack
        from . import shore as SH
        self.R = SQ.Grid('fillsand', 70, 26, SH.sand_mat('fillsandm', tint=(1.25, 1.02, .78)), g, closed=False); self.R.o.location = self.at; rs = np.random.RandomState(8); self.rn = rs.rand(70, 26); self.w = w
        n = 5000; gm = mats.MATS.get('grain') or M.col_mat('grain', .7, .1, noise=.0); va, fa = M.ico(1., 1); self.sp = M.Swarm('spill', va, fa, n, gm, g, np.array([(.33, .235, .135), (.25, .175, .10), (.40, .295, .175), (.18, .125, .075)])[rs.randint(0, 4, n)]); y = rs.uniform(self.Y0 + .35, self.Y1 + .6, n); x = self.xc(y) + rs.normal(0, .42, n); self.sq = rs.rand(n); self.sL = np.stack([x, y, self._h(x, y) + .008], -1); self.sr = rs.rand(n, 3) * 6; self.ss = .004 + .010 * rs.rand(n) ** 3
    def xc(self, y): return .16 * np.sin(np.asarray(y) * 1.05 + .4) + .07 * np.sin(np.asarray(y) * 2.9)
    def _h(self, x, y): x, y = np.asarray(x, float), np.asarray(y, float); a = np.clip((x + 8) / self.c, 0, self.h.shape[0] - 2.); b = np.clip((y + 7) / self.c, 0, self.h.shape[1] - 2.); i, j = a.astype(int), b.astype(int); u, w = a - i, b - j; h = self.h; return h[i, j] * (1 - u) * (1 - w) + h[i + 1, j] * u * (1 - w) + h[i, j + 1] * (1 - u) * w + h[i + 1, j + 1] * u * w
    def z(self, x, y): return self._h(np.asarray(x) - self.at.x, np.asarray(y) - self.at.y) + self.at.z
    def fill(self, k):
        y = np.linspace(self.Y0, self.Y1, 70)[:, None]; v = np.linspace(-1, 1, 26)[None]; e = np.sin(np.clip((y - self.Y0) / (self.Y1 - self.Y0), 0, 1) * math.pi) ** .30; x = self.xc(y) + v * .36; top = np.minimum(self._h(self.xc(y) - .42, y), self._h(self.xc(y) + .42, y)); z = top - 1.6 + (1.6 + .035) * k * e - .05 * v ** 2 + .025 * self.rn * k; self.R.put(np.stack([x, y + 0 * v, z], -1).reshape(-1, 3)); self.sp.put(self.sL, self.sr, np.where(self.sq < k * 1.1, self.ss, 0))
