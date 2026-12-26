# rk/sabari.py: Sabarimala. A pilgrim on his vratam (black shirt and mundu, a rudraksha mala with a locket, ash and sandal on the forehead, a beard
# grown for forty-one days, bare feet, the irumudi on his head) who stands, walks, climbs and sits; bare-backed pilgrims for a crowd; the eighteen gold
# steps with the tiger and the elephant and the blue board above them; a hill path at night; a house door with chappals left at it.
#   p = Pilgrim('appa'); p.pose(at, yaw, feet=..., arms={'Right': 'bundle', 'Left': 'hang'}, head=(0, 5)); p.walk(at, yaw, ph); p.sit(at, yaw)
# Metres, Z up; a figure faces -Y at yaw 0. Every pose is computed per frame (people.on_frame). First used by reel/sabarimala-home.
import bpy, bmesh, math, os, random, json
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
from . import core, mats, people, macro as M, sculpt as sc, bedroom, ghar, virabhadra
from .core import box, lathe, coll
from .macro import NT
V = Vector; D2R = math.pi / 180
ss = lambda x: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., x)))
BLACK = (.016, .015, .017); SAFFRON = (.62, .17, .015)


def smooth(P, n=8, closed=False):
    """A Catmull-Rom curve through the points."""
    P = np.asarray(P, float); m = len(P); out = []
    for i in range(m if closed else m - 1):
        a, b, c, d = (P[(i + k) % m] if closed else P[min(m - 1, max(0, i + k))] for k in (-1, 0, 1, 2))
        for j in range(n): u = j / n; out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    if not closed: out.append(P[-1])
    return np.array(out)
def even(P, n, closed=False):
    """n points at equal distances along a polyline."""
    Q = np.concatenate([P, P[:1]]) if closed else np.asarray(P); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); u = np.linspace(0, s[-1], n, endpoint=not closed); return np.stack([np.interp(u, s, Q[:, i]) for i in range(3)], -1)


# ------------------------------------------------------------------ cloth and beads
class Mundu:
    """A wrapped waistcloth rebuilt every frame from the leg joints. hem: 1 = at the ankles, .5 = folded up above the knee."""
    def __init__(s, name, mat, edge, g, hem=.95, w=1., n=132, m=52, seed=1):
        s.n, s.m, s.hem, s.w = n, m, hem, w; me = bpy.data.meshes.new(name); f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)]
        me.from_pydata([(0, 0, 0)] * (n * m), [], f); me.materials.append(mat); me.materials.append(edge); me.polygons.foreach_set('use_smooth', [True] * len(f)); me.polygons.foreach_set('material_index', np.repeat([1 if m - 5 <= j < m - 2 else 0 for j in range(m - 1)], n).astype(np.int32))
        s.o = bpy.data.objects.new(name, me); coll(g).objects.link(s.o); q = s.o.modifiers.new('th', 'SOLIDIFY'); q.thickness = .004; r = np.random.RandomState(seed); s.ph = r.rand(6) * 6.28
        s.u = np.linspace(0, hem, m); s.th = np.arange(n) / n * 2 * np.pi
    def put(s, p, k=1., sway=0.):
        J = lambda b: np.array(p.pos(b)); hp = J('Hips'); L = [J(q + 'UpLeg') for q in ('Left', 'Right')]; K = [J(q + 'Leg') for q in ('Left', 'Right')]; A = [J(q + 'Foot') for q in ('Left', 'Right')]; w = s.w * k
        up = np.array((p.W @ p._m(p.B['Spine'])).translation) - hp; up /= np.linalg.norm(up); wa = hp + up * .115 * k; paths = []
        for i in (0, 1):
            q = np.concatenate([np.linspace(wa + (L[i] - hp) * .45, L[i], 9)[:-1], np.linspace(L[i], K[i], 24)[:-1], np.linspace(K[i], A[i], 24)]); e = q.copy()
            for _ in range(22): q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4
            q[:3] = e[:3]; paths.append(q)
        uu = np.concatenate([np.linspace(0, .14, 9)[:-1], np.linspace(.14, .55, 24)[:-1], np.linspace(.55, 1, 24)]); C = np.stack([np.stack([np.interp(s.u, uu, q[:, i]) for i in range(3)], -1) for q in paths]); m_ = C.mean(0)      # (2, m, 3), (m, 3)
        T = np.gradient(m_, axis=0); Tp = np.concatenate([np.repeat(T[:1], 7, 0), T, np.repeat(T[-1:], 7, 0)]); T = np.stack([np.convolve(Tp[:, i], np.hanning(17)[1:-1] / np.hanning(17).sum(), 'valid') for i in range(3)], -1); T /= np.linalg.norm(T, axis=1)[:, None]; T[:3] = -up; sd = L[0] - L[1]; sd /= np.linalg.norm(sd); a = sd[None] - T * (T @ sd)[:, None]; a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(T, a)
        c, z = np.cos(s.th), np.sin(s.th); d = a[:, None] * c[None, :, None] + b[:, None] * z[None, :, None]; o = C - m_[None]; e = np.exp(np.clip(np.einsum('kmi,mni->kmn', o, d) * 34, -40, 40)); e /= e.sum(0); off = np.einsum('kmn,kmi->mni', e, o)
        r = np.interp(s.u, [0, .05, .14, .30, .55, .80, 1.], [.110, .115, .120, .119, .113, .113, .122]) * w; h_ = np.hanning(21)[1:-1]; h_ /= h_.sum(); r = np.convolve(np.pad(r, 9, 'edge'), h_, 'valid'); fl = np.interp(s.u, [0, .05, .14, .3, 1], [.86, .92, .98, 1., 1.])[:, None]; A_ = np.interp(s.u, [0, .06, .3, 1], [.0010, .0025, .0070, .0125])[:, None] * w; th = s.th[None]; u = s.u[:, None]; p_ = s.ph
        fold = A_ * (np.sin(7 * th + p_[0] + 1.6 * u) + .7 * np.sin(12 * th + p_[1] - 2.2 * u + 1.3 * np.sin(2 * th)) + .45 * np.sin(23 * th + p_[2] + 3 * u)); lap = .010 * w * np.exp(-((((th - 4.35 + .10 * u) + np.pi) % (2 * np.pi) - np.pi) / .05) ** 2) * (u > .02); hang = sway * u ** 2
        X = m_[:, None] + off + d * (r[:, None] * (1 - (1 - fl) * z[None] ** 2) + fold + lap)[..., None]; X[..., 2] += 0; X = X + np.array(hang)[..., None] * np.array([0, .05, 0]) if sway else X
        s.o.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); s.o.data.update()


def bead_mesh(r=.0062, seed=1, rough=.16):
    """One rudraksha: a furrowed, knobbly bead."""
    v, f = M.ico(1., 4); v = np.asarray(v, float); a = np.arctan2(v[:, 1], v[:, 0]); g = np.abs(np.sin(2.5 * a)) ** .35; n = .5 + .5 * np.sin(v[:, 0] * 13 + seed) * np.sin(v[:, 1] * 15 + 1.7 * seed) * np.sin(v[:, 2] * 12); return v * (r * (1 - rough * (1 - g) + rough * .55 * (n - .5)))[:, None] * np.array([1, 1, .92]), f
_LT = None
def om_locket(name, g, r=.017):
    """An oval gold locket with a raised OM, facing -Y, hung from the origin."""
    global _LT
    from . import akshara
    au = M.gold('locket', .26, (.92, .56, .17)); _LT = _LT or akshara.Letters('assets/sabhome/aksharas.json'); e = bpy.data.objects.new(name, None); coll(g).objects.link(e); O = [lathe(name + 'p', [(0, -.0014), (r * .92, -.0014), (r, -.0004), (r, .0012), (r * .90, .0022), (r * .86, .0010), (0, .0012)], au, g, segs=64, part=False)]
    o = bpy.data.objects.new(name + 'om', _LT.mesh('ॐ', em=r * 1.75, wide=r * 1.5, depth=.0007, bevel=.00025, mat=au)); coll(g).objects.link(o); o.location = (0, -r * .06, .0014); O.append(o); O.append(M.tube(name + 'b', np.array([(.0036 * math.cos(q), r + .0030 + .0036 * math.sin(q), .0004) for q in np.linspace(0, 6.283, 20)]), .0010, au, g, closed=True))
    for q in O: q.data.transform(Matrix.Translation((0, -r - .006, 0)) @ (Matrix.Translation(q.location) if q.location.length else Matrix())); q.location = (0, 0, 0); q.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X')); q.data.transform(Matrix.Scale(1.18, 4, (0, 0, 1))); q.parent = e
    return e


def bundle_mat(name, col, stripe=(.80, .52, .16)):
    """Handloom cotton: a slub weave, a thin woven check, and creases gathered to the knot (in the mesh)."""
    m = bedroom.cloth_mat(name, tuple(c * 2.2 for c in col), 7., .30, .9); n = NT(m); inp = n.p.inputs['Base Color']; src = inp.links[0].from_socket; sp = n('SeparateXYZ'); n.l(n('TexCoord').outputs['Object'], sp.inputs[0])
    line = lambda c, f, w: n.rng(n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', n.m('MULTIPLY', c, f)), .5)), w, w * .55)
    k = n.m('MAXIMUM', line(sp.outputs[0], 62., .085), line(n.m('ADD', sp.outputs[1], n.m('MULTIPLY', sp.outputs[2], -.55)), 62., .085)); n.l(n.mix(n.m('MULTIPLY', k, .34), src, (*stripe, 1)), inp); return m
def irumudi(name, col=SAFFRON, g='irumudi', seed=1, vox=.0032):
    """The two-part bundle: one half falls to the front of the head and one to the back, tied in the middle. The origin sits on the crown."""
    def f(P):
        x, y, z = P; F = sc.ell(P, (.006, -.128, .062), (.118, .078, .066)); F = sc.U(F, sc.ell(P, (-.022, -.140, .044), (.080, .066, .056)), .03); B = sc.ell(P, (-.006, .150, .040), (.128, .094, .086)); B = sc.U(B, sc.ell(P, (.030, .172, .010), (.086, .070, .072)), .03); m = sc.ell(P, (0, .004, .058), (.066, .115, .034)); d = sc.U(sc.U(F, B, .02), m, .040)
        ay = np.abs(y); ph = np.arctan2(x, ay - .010 + 1e-6); rr = np.hypot(x, ay); w = .9 * np.sin(z * 31 + seed) + .7 * np.sin(rr * 40 + 2 * seed); cr = 1 - np.abs(np.sin(ph * 5.5 + w + .8 * np.sign(y))); c2 = 1 - np.abs(np.sin(ph * 9.5 - 1.3 * w + 1.7))        # sharp creases running out from the tie
        d = d - .0110 * cr ** 3 * np.exp(-((rr - .085) / .075) ** 2) - .0060 * c2 ** 3 * np.exp(-((rr - .11) / .08) ** 2) + .0036 * np.sin(x * 47 + 3 * np.sin(y * 21 + seed)) * np.sin(z * 39 + y * 17) - .0040 * (1 - np.abs(np.sin(x * 21 + 2.4 * np.sin(z * 26 + seed) + y * 9))) ** 4
        return sc.S(d, sc.ell(P, (0, .005, -.080), (.090, .110, .108)), .010)
    m = bundle_mat('ir_%02d%02d%02d' % tuple(int(99 * min(.99, c)) for c in col), col); o = sc.field_mesh(name, f, (-.17, -.26, -.10), (.17, .29, .16), vox, m, g, key=(f, seed)); rp = mats.principled('ir_rope', (.55, .42, .24), .9); k = random.Random(seed); e = bpy.data.objects.new(name + '_e', None); coll(g).objects.link(e); o.parent = e
    for y in (-.012, .010): M.tube(name + 'r', np.array([(.068 * math.cos(q), y + .004 * math.sin(3 * q), .058 + .040 * math.sin(q)) for q in np.linspace(-.5, math.pi + .5, 30)]), .0042, rp, g, parent=e)
    def ear(P): x, y, z = P; u = np.clip((x) / .085, 0, 1); d = sc.ell(P, (.046, 0, .010), (.050, .034 * 1, .0105)); return d + .0035 * np.sin(y * 170 + 30 * x) * u        # the ears of the knot
    for i, (a_, t_) in enumerate(((.35, -.35), (2.7, -.30))): q = sc.field_mesh(name + 'ear%d' % i, ear, (-.01, -.05, -.02), (.11, .05, .04), .003, m, g, key=(ear, 2)); q.parent = e; q.location = (0, 0, .094); q.rotation_euler = (0, t_ * -1 + .1, a_)
    return e


# ------------------------------------------------------------------ the pilgrim
class Pilgrim:
    """kind 'appa': a father in black (the owner's GLB), with a face for close-ups. kind 'bare': a bare-backed man for a crowd seen from behind."""
    def __init__(s, name='appa', kind='appa', h=1.70, bundle=SAFFRON, cloth=BLACK, hem=None, beard=True, smile=0., eyes=0., mala=True, seed=1, skin=(.30, .165, .095), bag=None):
        s.kind, s.name = kind, name; g = s.g = name; s.k = h / 1.70
        if kind == 'appa':
            p = s.p = people.Person(name, 'indian_overweight_man_striped_shirt', h, g)
            if smile: people.smile(p, smile)
            if eyes: people.close_eyes(p, eyes)
            people.soften(p, sss=.05); ghar.skin_tone(p, (.80, .57, .44)); people.plain(p.mesh['outfit_top'], cloth); b = p.mesh['outfit_top'].material_slots[0].material.node_tree.nodes['Principled BSDF']; b.inputs['Specular IOR Level'].default_value = .18; b.inputs['Sheen Weight'].default_value = .22
            for l in list(b.inputs['Roughness'].links): p.mesh['outfit_top'].material_slots[0].material.node_tree.links.remove(l)
            b.inputs['Roughness'].default_value = .85
            for k in ('outfit_bottom', 'outfit_shoes'): bpy.data.objects.remove(p.mesh.pop(k))
            ab = p.mesh['AvatarBody']; p.at((0, 0, 0)); p.begin(); p.apply(); bpy.context.view_layer.update(); W = ab.matrix_world; bm = bmesh.new(); bm.from_mesh(ab.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if (W @ v.co).z < .5 * s.k], context='VERTS'); bm.to_mesh(ab.data); bm.free()      # the strip of skin between his trousers and his shoes
            s.fm = people.foot_mat(name + 'foot', (.31, .165, .095)); s.F = {q: people.bare_foot(name + q, q, s.fm, (0, 0, 0), 0, s.k * .98, g) for q in ('Left', 'Right')}; s.shin = {q: lathe(name + 'shin' + q, [(.0290, .140), (.0332, .160), (.0350, .19), (.043, .27), (.049, .35), (.049, .43), (.045, .51)], s.fm, g, segs=48, part=False) for q in ('Left', 'Right')}; [o.data.transform(Matrix.Diagonal((1., 1.16, 1., 1.))) for o in s.shin.values()]; hem = .97 if hem is None else hem; wd = 1.16
        else:
            p = s.p = virabhadra.Body(name, g); q = h / 1.87; p.s = q; p.S = Matrix.Scale(q, 4); p.L = {i: (a * q, b * q) for i, (a, b) in p.L.items()}; p.LL = {i: (a * q, b * q) for i, (a, b) in p.LL.items()}; p.at((0, 0, 0)); p.begin(); sk = mats.principled(name + 'skin', skin, .52); n = NT(sk); nz = n('TexNoise', Scale=5., Detail=5., Vector=n('TexCoord').outputs['Object']); n.l(n.mix(n.rng(nz.outputs[0], .35, .7, 0., .6), (*skin, 1), (*(c * .66 for c in skin), 1)), n.p.inputs['Base Color']); n.p.inputs['Subsurface Weight'].default_value = .06; n.p.inputs['Subsurface Radius'].default_value = (.012, .005, .003)
            hr = mats.principled('pilhair', (.012, .010, .010), .75); p.apply(); bpy.context.view_layer.update(); c = p.pos('Head'); s.F = None
            for o in p.mesh.values():
                o.data.materials.clear(); o.data.materials.append(sk); o.data.materials.append(hr); W = o.matrix_world
                for f in o.data.polygons:
                    q = W @ f.center - c
                    if q.z > .035 * s.k and q.length < .3 and (q.y > -.020 or q.z > .165 * s.k): f.material_index = 1
            hem = .50 if hem is None else hem; wd = 1.08; z0, z1 = p.pos('LeftLeg').z + .075 * s.k, p.pos('Hips').z + .070 * s.k; hx = abs(p.pos('LeftArm').x) - .02 * s.k
            for o in p.mesh.values():
                W = o.matrix_world; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if z0 < (W @ f.calc_center_median()).z < z1 and abs((W @ f.calc_center_median()).x) < hx], context='FACES'); bm.to_mesh(o.data); bm.free()
        s.mundu = Mundu(name + '_mundu', bedroom.cloth_mat(name + '_cl', tuple(c * 1.6 for c in cloth), 4., .25, .8), mats.principled(name + '_edge', tuple(min(1, c * 1.2 + e) for c, e in zip(cloth, (.10, .060, .012))), .6), g, hem, wd, seed=seed)
        s._rest(); s.head, s.chest = [], []                                                        # (object, rest matrix) carried by the head or the chest
        if mala: s._mala(seed)
        if kind == 'appa': s._tilak(); beard and s._beard()
        s.bundle = irumudi(name + '_iru', bundle, g, seed) if bundle else None; s.bk = 1.; s.bag = s._bag(bag) if bag else None; s.pose()
    # ---- fitting things to the resting body
    def _rest(s):
        p = s.p; p.at((0, 0, 0)); p.begin(); p.apply(); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); s.rest = {k: (p.W @ p._m(p.B[k])).copy() for k in ('Head', 'Spine2', 'Neck')}; s.T = {}
        for k, o in p.mesh.items():
            if s.kind == 'appa' and k not in ('AvatarHead', 'AvatarBody', 'outfit_top'): continue
            e = o.evaluated_get(dg); me = e.to_mesh(); s.T[k] = BVHTree.FromPolygons([e.matrix_world @ v.co for v in me.vertices], [tuple(f.vertices) for f in me.polygons]); e.to_mesh_clear()
    def ray(s, o, d, keys=None, far=2.):
        best = None
        for k, t in s.T.items():
            if keys and k not in keys: continue
            h, n, _, r = t.ray_cast(V(o), V(d).normalized(), far)
            if h is not None and (best is None or r < best[2]): best = (h, n if n.dot(V(d)) < 0 else -n, r)
        return best
    def _mala(s, seed):
        p = s.p; N = p.pos('Neck'); k = s.k; body = ('AvatarBody', 'outfit_top') if s.kind == 'appa' else None; bd = mats.principled('rudra', (.165, .058, .026), .52); n = NT(bd); at = n('TexNoise', Scale=420., Detail=3., Vector=n('TexCoord').outputs['Object']); n.l(n.mix(n.rng(at.outputs[0], .35, .65), (.21, .074, .032, 1), (.070, .022, .012, 1)), n.p.inputs['Base Color']); tu = mats.principled('tulsi', (.33, .19, .085), .6); dz = -.035 * k if s.kind == 'appa' else 0.
        def loop(drop, w, r, off):
            C = []
            for x, z in ((0, -drop), (.30 * w, -drop * .90), (.62 * w, -drop * .70), (.88 * w, -drop * .42), (1.02 * w, -drop * .14)): h = s.ray((x, -1, N.z + dz + z), (0, 1, 0), body); C.append(np.array(h[0] + h[1] * (r + off)))
            for y in (-.030, .012): h = s.ray((w * (1.02 if y < 0 else .96), N.y + y, N.z + .4), (0, 0, -1), body); C.append(np.array(h[0] + h[1] * (r + off)))
            for x, z in ((.70 * w, .018), (0, .026)): h = s.ray((x, 1, N.z + dz + z), (0, -1, 0), body); C.append(np.array(h[0] + h[1] * (r + off)))
            C = np.array(C); A = np.concatenate([C, (C * np.array([-1, 1, 1]))[1:-1][::-1]]); q = smooth(A, 10, True)
            for _ in range(6): q = (np.roll(q, 1, 0) + 2 * q + np.roll(q, -1, 0)) / 4
            return q
        s.beads = []; s.hang = []; s.hz = N.z - .03 * k; s.swung = 0.
        for drop, w, r, off, mt, gap, sd in ((.265 * k, .092 * k, .0066, .002, bd, 2.06, 1), (.185 * k, .080 * k, .0034, .003, tu, 2.15, 5)):
            q = loop(drop, w, r, off); L = np.linalg.norm(np.diff(np.concatenate([q, q[:1]]), axis=0), axis=1).sum(); n_ = int(L / (r * gap)); P = even(q, n_, True); T = np.roll(P, -1, 0) - np.roll(P, 1, 0); ro = np.stack([V(t).to_track_quat('Z', 'Y').to_euler() for t in T]); rs = np.random.RandomState(seed + sd); S = M.Swarm(s.name + '_beads', *(bead_mesh(r, sd) if r > .005 else M.ico(r, 3)), n_, mt, s.g); zz = rs.uniform(.93, 1.07, n_); S.put(P, ro, zz); s.chest.append((S.obj, Matrix())); s.beads.append(P); s.hang.append((S, P, ro, zz))
            if r > .005: s.drop = V(P[0])
        if s.kind == 'appa': e = om_locket(s.name + '_loc', s.g); h = s.ray((0, -1, s.drop.z - .025), (0, 1, 0), body); e0 = Matrix.Translation(s.drop + V((0, -.004, -.004))) @ Matrix.Rotation(math.atan2(-(h[0].y - s.drop.y) - .006, .030) * .8, 4, 'X'); s.chest.append((e, e0)); s.locket = e; s.chest_locket = e0
    HANG0 = .08                       # the chest may tip this far (sine) before the malas leave the shirt
    def _swing(s, C):
        """Bent forward, a mala hangs away from the chest: each bead comes out by its depth below the collar and by how far the chest is tipped."""
        g = (C.to_3x3().inverted() @ V((0, 0, -1))).normalized(); a = 1.6 * max(0., -g.y - s.HANG0); s.tip = -g.y
        if a == 0 and s.swung == 0: return
        s.swung = a; out = lambda z: a * np.maximum(0, s.hz - z) * np.clip((s.hz - z) / .16, 0, 1)
        for S, P, ro, zz in s.hang: Q = P.copy(); Q[:, 1] -= out(P[:, 2]) * (P[:, 1] < P[:, 1].mean() + .02); S.put(Q, ro, zz)
        m = s.chest_locket; s.locket.matrix_world = C @ Matrix.Translation((0, -float(out(m.translation.z)), 0)) @ m
    def _tilak(s):
        p = s.p; ey = (p.pos('LeftEye') + p.pos('RightEye')) / 2; k = s.k; ash = mats.principled('ash', (.80, .78, .73), .95); n = NT(ash); nz = n('TexNoise', Scale=900., Detail=3., Vector=n('TexCoord').outputs['Object']); n.l(n.rng(nz.outputs[0], .34, .56, .25, 1.), n.p.inputs['Alpha']); sd = mats.principled('sandal', (.72, .46, .17), .9); ku = mats.principled('kumkum', (.50, .015, .010), .85)
        def patch(nm, x0, x1, z0, z1, m, off, taper=0., rnd=False):
            a, b = 40, 8; Q = []
            for j in range(b + 1):
                for i in range(a + 1):
                    u, v = i / a * 2 - 1, j / b * 2 - 1
                    if rnd: u, v = u * math.sqrt(max(0, 1 - v * v / 2)), v * math.sqrt(max(0, 1 - (i / a * 2 - 1) ** 2 / 2))
                    zz = (z0 + z1) / 2 + v * (z1 - z0) / 2 * (1 - taper * abs(u) ** 3) + .0016 * u * u; h = s.ray((ey.x + (x0 + x1) / 2 + u * (x1 - x0) / 2, -1, ey.z + zz), (0, 1, 0), ('AvatarHead',)); Q.append(h[0] + h[1] * off)
            me = bpy.data.meshes.new(nm); me.from_pydata(Q, [], [(j * (a + 1) + i, j * (a + 1) + i + 1, (j + 1) * (a + 1) + i + 1, (j + 1) * (a + 1) + i) for j in range(b) for i in range(a)]); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new(nm, me); coll(s.g).objects.link(o); s.head.append((o, Matrix()))
        for i in range(3): z = (.0345 + .0088 * i) * k; patch('ash%d' % i, -.036 * k, .036 * k, z, z + .0056 * k, ash, .0006, .5)
        patch('sandal', -.0088 * k, .0088 * k, .0330 * k, .0525 * k, sd, .0011, rnd=True); patch('kum', -.0043 * k, .0043 * k, .0375 * k, .0465 * k, ku, .0017, rnd=True)
    def _beard(s, n=30000, seed=4):
        """Forty-one days without a razor: short hairs on the jaw, chin, cheeks and upper lip, laid down the way they grow."""
        p = s.p; o = p.mesh['AvatarHead']; tp = [p.mesh['AvatarTeethUpper'].matrix_world @ v.co for v in p.mesh['AvatarTeethUpper'].data.vertices]; mz = min(q.z for q in tp) + .003; dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); W = np.array(e.matrix_world); co = np.array([v.co for v in me.vertices]) @ W[:3, :3].T + W[:3, 3]; tr = np.array([t.vertices for t in me.loop_triangles]); e.to_mesh_clear(); r = np.random.RandomState(seed); k = s.k
        A, B, C = co[tr[:, 0]], co[tr[:, 1]], co[tr[:, 2]]; N = np.cross(B - A, C - A); ar = np.linalg.norm(N, axis=1) / 2 + 1e-12; N /= 2 * ar[:, None]; c = (A + B + C) / 3; hc = np.array(p.pos('Head')); out = c - np.array([0, hc[1] - .02, hc[2] + .06]); N *= np.sign((N * out).sum(1))[:, None]
        xm = np.abs(co[:, 0]).max(); ear = co[np.abs(co[:, 0]) > xm - .007 * k][:, 1].min()
        def dens(q):
            x = np.abs(q[:, 0]) / k; z = (q[:, 2] - mz) / k; y = (q[:, 1] - hc[1]) / k; f = np.clip((ear - .012 * k + .55 * np.clip(-z - .018, 0, 1) * k - q[:, 1]) / (.006 * k), 0, 1); top = np.interp(x, [0, .020, .032, .046, .060, .072, .09], [-.020, -.014, .002, .020, .040, .066, .080]); jaw = np.clip((top - z) / .012, 0, 1) * np.clip((z + .078 - .3 * np.clip(x - .02, 0, 1)) / .012, 0, 1); mo = np.clip((.0205 - z) / .003, 0, 1) * np.clip((z - .0072 + .14 * x) / .003, 0, 1) * np.clip((.034 - x) / .008, 0, 1) * np.clip((x + .004) / .006, .3, 1); gob = np.clip((.030 - x) / .004, 0, 1) * np.clip((x - .024) / .003, 0, 1) * (np.abs(z) < .018); return f * np.where((z > -.020) & (np.abs(q[:, 0]) > xm - .015 * k), 0, 1) * np.maximum(np.maximum(jaw, mo), gob * .9)
        w = ar * dens(c); i = r.choice(len(w), n * 2, p=w / w.sum()); u, v = r.rand(2, len(i)); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; q = A[i] + (B[i] - A[i]) * u[:, None] + (C[i] - A[i]) * v[:, None]; ok = r.rand(len(i)) < dens(q); q, nn = q[ok][:n], N[i][ok][:n]; m = len(q)
        g = np.stack([.25 * np.sign(q[:, 0]) * (q[:, 2] > mz + .004) * (np.abs(q[:, 0]) < .034 * k) * 3, -.15 + 0 * q[:, 0], -1 + 0 * q[:, 0]], -1); g -= nn * (g * nn).sum(1)[:, None]; g /= np.linalg.norm(g, axis=1)[:, None]; g += r.normal(0, .30, (m, 3)); L = r.uniform(.0022, .0056, m)[:, None] * k * np.interp((mz - q[:, 2]) / k, [-.03, .01, .05], [.62, 1., 1.25])[:, None]; t = np.linspace(0, 1, 5)
        P = q[:, None] + L[:, None] * t[None, :, None] * (nn[:, None] * (.50 - .30 * t[None, :, None]) + g[:, None] * (.45 + .45 * t[None, :, None])); hm = mats.principled('beard', (.010, .007, .006), .5); s.head.append((M.strands(s.name + '_beard', P, 0.000085 * k, hm, s.g, taper=.35), Matrix()))
        # a soft shadow of stubble on the skin under it
        ca = o.data.color_attributes.new('stub', 'FLOAT_COLOR', 'POINT'); q0 = np.array([o.matrix_world @ v.co for v in o.data.vertices]); d = dens(q0); a = np.ones((len(d), 4), np.float32); a[:, :3] = d[:, None]; ca.data.foreach_set('color', a.ravel()); nt = o.material_slots[0].material; n_ = NT(nt); inp = n_.p.inputs['Base Color']; src = inp.links[0].from_socket; at = n_('Attribute'); at.attribute_name = 'stub'; mx = n_('Mix', dict(data_type='RGBA', blend_type='MULTIPLY')); n_.l(n_.m('MULTIPLY', at.outputs['Fac'], .86), mx.inputs[0]); n_.l(src, mx.inputs[6]); mx.inputs[7].default_value = (.10, .085, .085, 1); n_.l(mx.outputs[2], inp)
    def _bag(s, col):
        """A cloth bag on a shoulder strap (built round the resting body, carried by the chest)."""
        m = bedroom.cloth_mat(s.name + '_bag', tuple(c * 1.8 for c in col), 5., .3, 1.); k = s.k; f = lambda P: sc.ell(P, (0, 0, 0), (.115, .055, .150)) + .004 * np.sin(P[0] * 60 + 2 * np.sin(P[2] * 30)) + .003 * np.sin(P[2] * 45 + P[0] * 20); o = sc.field_mesh(s.name + '_bag', f, (-.14, -.08, -.18), (.14, .08, .18), .006, m, s.g, key=(f, 1)); H = s.p.pos('Hips'); sh = s.p.pos('LeftArm'); s.chest.append((o, Matrix.Translation(H + V((-.19 * k, .08 * k, .04 * k))) @ Matrix.Rotation(.12, 4, 'Y'))); P = []
        for u in np.linspace(0, 1, 26): a = sh + V((-.05 * k, 0, 0)); b = H + V((-.17 * k, .09 * k, .17 * k)); q = a.lerp(b, u); h = s.ray((q.x, 1, q.z), (0, -1, 0)); P.append(np.array(h[0] + h[1] * .006) if h else np.array(q))
        s.chest.append((M.tube(s.name + '_strap', smooth(P[1:], 2), .008, m, s.g), Matrix())); return o
    # ---- posing: everything in his own space (x to his left, -y in front, metres for a 1.70 m man), then turned and moved
    def pose(s, at=(0, 0, 0), yaw=0., hip=(0, 0, 0), feet=None, arms=None, lean=0., twist=0., head=(0, 0, 0), knee=None, t=0., sway=0., roll=0.):
        """feet {'Left': (x, y, z, heel up in degrees, toe-out)}; arms {'Right': 'hang' | 'bundle' | 'heart' | 'lap' | (wrist from the shoulder, elbow pole, fingers, palm, curl)}; head (yaw, nod, roll) degrees."""
        p = s.p; k = s.k; R = Matrix.Rotation(yaw * D2R, 3, 'Z'); A = V(at); w = lambda x, y, z: A + R @ V((x * k, y * k, z * k)); d = lambda v: R @ V(v); p.at(at, yaw); p.begin(); br = .0025 * math.sin(t * 1.9); feet = feet or {'Left': (.105, 0, 0, 0, 8), 'Right': (-.105, 0, 0, 0, 8)}; arms = arms or {'Left': 'hang', 'Right': 'hang'}
        p.hips(p.pos('Hips') + d((hip[0] * k, hip[1] * k, hip[2] * k + br))); X = d((1, 0, 0)); Y = d((0, 1, 0)); Z = V((0, 0, 1))
        if roll: p.turn('Hips', Y, roll * D2R)
        for b, q in (('Spine', .35), ('Spine1', .35), ('Spine2', .30)): p.turn(b, X, lean * q * D2R); p.turn(b, Z, twist * q * D2R)
        hy, hn, hr = (*head, 0)[:3]
        for b, q in (('Neck', .4), ('Head', .6)): p.turn(b, X, hn * q * D2R); p.turn(b, Z, hy * q * D2R); hr and p.turn(b, Y, hr * q * D2R)
        for sd, sg in (('Left', 1), ('Right', -1)):
            fx, fy, fz, up, out = feet[sd]; Q = Matrix.Rotation(sg * out * D2R, 3, 'Z') @ Matrix.Rotation(up * D2R, 3, 'X'); ball = V((0, -.120, 0)); g0 = V((fx, fy, fz)); piv = g0 + Matrix.Rotation(sg * out * D2R, 3, 'Z') @ ball; o = piv + Q @ (-ball); an = o + Q @ V((0, 0, .082 if s.F else .075)); kn = knee or (sg * .10, -1.2, .15); u = p.pos(sd + 'UpLeg'); p.leg(sd, w(*an), u + d(kn), d(Q @ V((0, -.10, -.055 if s.F else -.045))))
            if s.F:
                s.F[sd].matrix_world = Matrix.Translation(w(*o)) @ (R @ Q).to_4x4() @ Matrix.Scale(k * .98, 4); an_ = w(*(o + Q @ V((.0030 * sg, .0015, .160)))); zz = (p.pos(sd + 'Leg') - an_).normalized(); xx = R @ (Q @ V((1, 0, 0))); xx = (xx - zz * xx.dot(zz)).normalized(); s.shin[sd].matrix_world = Matrix.Translation(an_) @ Matrix((xx, zz.cross(xx), zz)).transposed().to_4x4() @ Matrix.Scale(k * .98, 4) @ Matrix.Translation((0, 0, -.160))
        for sd, sg in (('Left', 1), ('Right', -1)):
            S_ = p.pos(sd + 'Arm'); a = s.armpose(arms.get(sd, 'hang'), sd, R)
            tg, po, fi, pa, cu = a; p.arm(sd, S_ + d(tg) * k, S_ + d(po) * k, d(fi), d(pa), cu, thumb=.10)
        p.apply(); W = lambda b: (p.W @ p._m(p.B[b])) @ s.rest[b].inverted(); H, C = W('Head'), W('Spine2')
        for o, m0 in s.head: o.matrix_world = H @ m0
        for o, m0 in s.chest: o.matrix_world = C @ m0
        if s.kind == 'appa': s._swing(C)
        if s.bundle: s.bundle.matrix_world = H @ Matrix.Translation(s.crown0() + V((0, .016 * k, -.022 * k))) @ Matrix.Scale(k * s.bk * (1. if s.kind == 'appa' else 1.02), 4)
        s.mundu.put(p, k, sway); return s
    def armpose(s, a, sd, R):
        """A named arm pose, a tuple, or ('mix', a, b, u), as (wrist from the shoulder, elbow pole, fingers, palm, curl)."""
        sg = 1 if sd == 'Left' else -1; p = s.p
        if isinstance(a, tuple) and a[0] == 'mix':
            A_, B_, u = s.armpose(a[1], sd, R), s.armpose(a[2], sd, R), ss(a[3]); T_ = lambda c: c if isinstance(c, tuple) else (c,) * 4; return tuple(tuple(x + (y - x) * u for x, y in zip(T_(i), T_(j))) for i, j in zip(A_, B_))
        if a == 'hang': return ((sg * .085, -.03, -.545), (sg * .5, .5, -.2), (0, -.16, -1), (-sg, 0, 0), .32)
        if a == 'heart': return ((-sg * .175, -.215, -.115), (sg * .45, -.10, -.75), (-sg * 1., -.10, .30), (0, 1, 0), .16) if s.kind == 'appa' else ((-sg * .16, -.215, -.115), (sg * .45, -.10, -.75), (-sg * 1., -.10, .30), (0, 1, 0), .16)
        if a == 'lap': return ((-sg * .02, -.36, -.33), (sg * .6, .1, -.5), (-sg * .35, -1, -.1), (0, 0, -1), .30)
        if a == 'bundle': c = (p.W @ p._m(p.B['Head'])) @ s.rest['Head'].inverted() @ s.crown0(); q = R.inverted() @ (c - p.pos(sd + 'Arm')) / s.k; return ((q.x + sg * .150, q.y - .040, q.z + .015), (sg * .95, -.35, .10), (-sg * .18, -.12, 1.), (-sg, .10, .1), .38)
        return a
    def crown0(s):
        if not hasattr(s, '_c0'): h = s.ray((0, s.rest['Head'].translation.y - (.0 if s.kind == 'appa' else .0), 3), (0, 0, -1), None, 4.); s._c0 = h[0].copy()
        return s._c0
    def walk(s, at, yaw, ph, stride=.30, arms=None, head=(0, 0, 0), lean=3., t=0.):
        """A barefoot walk on the flat; one cycle (ph 0..1) covers 4 x stride (metres for a 1.70 m man)."""
        F = {}
        for sd, o in (('Left', 0.), ('Right', .5)):
            u = (ph + o) % 1.; x = .085 if sd == 'Left' else -.085
            if u < .60: q = u / .60; y = -stride * (1 - 2 * q) * 1.2; F[sd] = (x, y, 0., 34 * ss((q - .62) / .38), 7)                     # on the ground: it moves back under him
            else: q = (u - .60) / .40; y = stride * 1.2 - 2.4 * stride * ss(q); F[sd] = (x, y, .075 * math.sin(math.pi * q) ** 1.2, 34 * (1 - ss(q / .7)) - 12 * math.sin(math.pi * q) * q, 7)
        bob = .016 * math.cos(4 * math.pi * ph) - .030; sw = math.sin(2 * math.pi * (ph + .07)); A_ = dict(arms or {})
        for sd, sg, q in (('Left', 1, -sw), ('Right', -1, sw)):
            if A_.get(sd, 'hang') == 'hang': A_[sd] = ((sg * .10, -.05 - .17 * q, -.535 + .030 * abs(q)), (sg * .45, .6, -.2), (0, -.2 - .25 * q, -1), (-sg, 0, 0), .34)
        return s.pose(at, yaw, (0, 0, bob), F, A_, lean, 4 * sw, head, t=t, sway=.35 * math.cos(2 * math.pi * ph) * 0)
    def climb(s, foot0, yaw, ph, rise=.17, run=.30, arms=None, head=(0, 0, 0), lean=14., wide=.10, t=0.):
        """Up a stair: foot0 = where the first step's tread is under him at ph 0 (the left foot stands there); each cycle takes him two steps up. Returns his place."""
        R = Matrix.Rotation(yaw * D2R, 3, 'Z'); n = math.floor(ph); f = ph - n; k = s.k; A0 = V(foot0) + R @ V((0, -2 * run * n, 0)) + V((0, 0, 2 * rise * n))
        def foot(u, base):            # u 0..1: planted on step `base` for the first .58, then swings two steps up
            if u < .58: return (-run * base, rise * base, 26 * ss((u - .44) / .14))
            q = (u - .58) / .42; e = ss(q); return (-run * (base + 2 * e), rise * (base + 2 * min(1., ss(q * 1.35))) + .085 * math.sin(math.pi * q), 26 * (1 - ss(q / .5)))
        L = foot(f, 0); q = (f + .5) % 1; Rr = foot(q, 1 if f >= .5 else -1); by = -run * (2 * f + .30); bz = rise * (2 * f - .32) + .012 * math.cos(4 * math.pi * f); at = A0 + R @ V((0, by * 1., 0)) + V((0, 0, bz)); F = {}
        for sd, (y, z, up), x in (('Left', L, wide), ('Right', Rr, -wide)): F[sd] = (x, (y - by) / k, (z - bz) / k, up, 6)
        return s.pose(at, yaw, (0, -.02, -.055), F, arms, lean, 3 * math.sin(2 * math.pi * f), head, t=t)
    def sit(s, at, yaw, seat=.42, arms=None, head=(0, 8, 0), lean=8., t=0., apart=.13, fwd=.40, drop=0.):
        """Seated on something `seat` high whose front edge is at `at`; his feet rest `drop` below at's ground."""
        hz = s.p; k = s.k; p0 = (s.rest['Head'].translation.z, ); H = s.hip0() / k; F = {'Left': (apart, -fwd, -drop, 0, 10), 'Right': (-apart, -fwd, -drop, 0, 10)}
        return s.pose(at, yaw, (0, .12, seat + .115 - H), F, arms or {'Left': 'lap', 'Right': 'lap'}, lean, 0, head, t=t, knee=None)
    def hip0(s):
        if not hasattr(s, '_h0'): s.p.at((0, 0, 0)); s.p.begin(); s._h0 = s.p.pos('Hips').z
        return s._h0


# ------------------------------------------------------------------ chappals: one pair, or forty-five of them
def _sole(side=1, L=.262, W=.094):
    """The outline of a sandal's sole, toes to -Y (side 1 = a left foot)."""
    P = []
    for i in range(56):
        a = i / 56 * 2 * math.pi; y = math.cos(a); x = math.sin(a); u = (y + 1) / 2                         # u 1 = the heel, 0 = the toes
        w = np.interp(u, [0, .10, .28, .50, .72, .90, 1], [.80, .98, 1.02, .82, .72, .74, .60]); c = np.interp(u, [0, .25, .5, 1], [.10, .02, -.05, 0]) * side; P.append((W / 2 * (np.sign(x) * abs(x) ** .82 * w + c * -1), L / 2 * np.sign(y) * abs(y) ** .94))
    return P
_CH = {}
def chappal_mesh(side=1):
    """A flat leather chappal: a layered sole, a worn footbed, a broad V strap and a toe loop. Material slots: 0 leather, 1 sole edge, 2 strap."""
    if side in _CH: return _CH[side]
    P = _sole(side); bm = bmesh.new()
    def layer(k0, z0, k1, z1, mi):
        a = [bm.verts.new((x * k0, y * k0, z0)) for x, y in P]; b = [bm.verts.new((x * k1, y * k1, z1)) for x, y in P]
        for i in range(len(P)): f = bm.faces.new((a[i], a[(i + 1) % len(P)], b[(i + 1) % len(P)], b[i])); f.material_index = mi; f.smooth = True
        return a, b
    layer(.97, 0, 1., .003, 1); layer(1., .003, 1., .010, 1); layer(1., .010, .985, .0125, 0); a, b = layer(.985, .0125, .95, .0130, 0); f = bm.faces.new(b); f.material_index = 0
    def strap(pts, w0, w1, th=.0028):
        Q = smooth(pts, 10); n = len(Q); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; prev = None
        for i in range(n):
            up = np.array([-Q[i][0] * 9 * 0, 0, 1.]); sd = np.cross(T[i], up); sd /= np.linalg.norm(sd) + 1e-9; nn = np.cross(sd, T[i]); w = w0 + (w1 - w0) * i / (n - 1); r = []
            for j in range(12): q = j / 12 * 2 * math.pi; r.append(bm.verts.new(Q[i] + sd * math.cos(q) * w + nn * math.sin(q) * th))
            if prev: 
                for j in range(12): f = bm.faces.new((prev[j], prev[(j + 1) % 12], r[(j + 1) % 12], r[j])); f.material_index = 2; f.smooth = True
            prev = r
    toe = (-.010 * side, -.082, .040)
    for sg in (-1, 1): strap([(sg * .044, .020, .008), (sg * .046, .004, .030), (sg * .032, -.030, .050), (sg * .012 - .006 * side, -.064, .050), toe], .0135, .0070)
    strap([toe, (-.011 * side, -.090, .026), (-.011 * side, -.092, .010)], .0050, .0040, .0036); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('chappal%d' % side); bm.to_mesh(me); bm.free()
    for i in range(3): me.materials.append(None)
    _CH[side] = me; return me
def chappal_mats():
    """Three materials that take their tint from the object's colour, their brightness from its alpha and a red glow from its pass index (0..1000)."""
    out = []
    for nm, k, r in (('ch_bed', 1., .62), ('ch_edge', .34, .8), ('ch_strap', .62, .5)):
        m = mats.pbr_mat(nm, 'Fabric030', 9., (1, 1, 1), r * 1.2, .35); n = NT(m); oi = n('ObjectInfo'); nz = n('TexNoise', Scale=26., Detail=4., Vector=n('TexCoord').outputs['Object']); c = n('Mix', dict(data_type='RGBA', blend_type='MULTIPLY')); c.inputs[0].default_value = 1.; n.l(oi.outputs['Color'], c.inputs[6]); v = n.m('MULTIPLY', n.m('MULTIPLY', oi.outputs['Alpha'], k), n.rng(nz.outputs[0], .3, .7, .70, 1.15)); cb = n('CombineXYZ'); [n.l(v, cb.inputs[i]) for i in range(3)]; n.l(cb.outputs[0], c.inputs[7]); n.l(c.outputs[2], n.p.inputs['Base Color']); n.p.inputs['Emission Color'].default_value = (1., .035, .012, 1); n.l(n.m('MULTIPLY', oi.outputs['Object Index'], .0011 * (1.5 if nm == 'ch_strap' else .8)), n.p.inputs['Emission Strength']); out.append(m)
    return out
CHAP_COLS = ((.30, .135, .055), (.055, .035, .030), (.42, .24, .11), (.075, .10, .20), (.20, .075, .045), (.12, .10, .085), (.36, .19, .14), (.10, .15, .11))
def chappals(loc, yaw=0., col=0, g='chappals', gap=.062, seed=0):
    """A pair left as he stepped out of them, toes to -Y at yaw 0. Returns the two objects."""
    ms = chappal_mats() if 'ch_bed' not in bpy.data.materials else [bpy.data.materials[k] for k in ('ch_bed', 'ch_edge', 'ch_strap')]; r = random.Random(seed); out = []; R = Matrix.Rotation(yaw * D2R, 3, 'Z')
    for sd in (1, -1):
        me = chappal_mesh(sd); [me.materials.__setitem__(i, m) for i, m in enumerate(ms)]; o = bpy.data.objects.new('chappal', me); coll(g).objects.link(o); o.location = V(loc) + R @ V((sd * gap + r.uniform(-.008, .008), r.uniform(-.022, .022), 0)); o.rotation_euler = (0, 0, (yaw + sd * 6 + r.uniform(-6, 6)) * D2R); o.color = (*CHAP_COLS[col % len(CHAP_COLS)], 1.); out.append(o)
    return out


# ------------------------------------------------------------------ the house: a door, a step, a lane at dawn
def home(lane=True):
    """The threshold is at y 0 (z 0), the room at y > 0, a stone step to y -.62, then the lane .14 lower, running away to -Y."""
    LI = mats.pbr_mat('limewall', 'PaintedPlaster017', .5, (.93, .80, .58), 1., 1.1, var=.2); IN = mats.pbr_mat('inwall', 'PaintedPlaster017', .5, (.55, .72, .66), 1., .8, var=.2); OX = mats.pbr_mat('oxide', 'Tiles144', .5, (.34, .050, .026), .42, .3); ST = mats.pbr_mat('stepst', 'Tiles144', .8, (.60, .54, .48), 1., 1., var=.25); WD = mats.pbr_mat('doorwood', 'Wood066', .9, (.40, .17, .075), .8, 1., var=.2); G_ = mats.pbr_mat('lanegr', 'Ground054', .45, (.86, .66, .50), 1., 1., var=.25); BR = M.gold('hbrass', .30, (.80, .50, .17)); g = 'home'; [setattr(m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'], 'default_value', q) for m, q in ((ST, .0), (G_, .08), (WD, .22))]; [ST.node_tree.links.remove(l) for l in list(ST.node_tree.nodes['Principled BSDF'].inputs['Roughness'].links)]; ST.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1.; ST.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.
    box('inflo', (0, 2.6, -.05), (5., 5.2, .1), OX, g, part=False); box('step', (0, -.31, -.07), (1.9, .62, .14), ST, g, bevel=.012, part=False); box('sill', (0, 0, .012), (1.36, .16, .035), WD, g, bevel=.008, part=False)
    for sg in (-1, 1): box('wal', (sg * 2.16, 0, 1.6), (2.9, .24, 3.5), LI, g, part=False); box('jamb', (sg * .66, -.04, 1.08), (.12, .24, 2.16), WD, g, bevel=.012, part=False); box('jin', (sg * .575, -.05, 1.08), (.022, .20, 2.10), BR, g, bevel=.004, part=False); box('sidew', (sg * 2.5, 2.6, 1.6), (.12, 5.2, 3.4), IN, g, part=False)
    box('over', (0, 0, 2.80), (1.5, .24, 1.1), LI, g, part=False); box('lint', (0, -.05, 2.20), (1.52, .26, .15), WD, g, bevel=.012, part=False); box('back', (0, 5.2, 1.6), (5., .12, 3.4), IN, g, part=False); box('ceil', (0, 2.6, 3.3), (5., 5.2, .1), IN, g, part=False)
    for sg in (-1, 1):                                        # the two leaves of the door, open into the room
        e = bpy.data.objects.new('leaf', None); coll(g).objects.link(e); e.location = (sg * .59, .06, 0); e.rotation_euler = (0, 0, sg * 8 * D2R); L = [box('lf', (0, .29, 1.06), (.045, .58, 2.08), WD, g, bevel=.006, part=False)] + [box('pn', (-sg * .026, .29, z), (.012, .42, h), WD, g, bevel=.005, part=False) for z, h in ((.42, .52), (1.10, .60), (1.76, .50))]; L += [lathe('stud', [(.016, 0), (.012, .008), (0, .012)], BR, g, segs=16, part=False) for _ in range(6)]
        for i, o in enumerate(L[4:]): o.location = (-sg * .034, .10 + .38 * (i % 2), .75 + .72 * (i // 2)); o.rotation_euler = (0, -sg * math.pi / 2, 0)
        for o in L: o.parent = e
    rs = random.Random(3); pts = [(x, -.17 + .012 * rs.random(), 2.10 - .085 * abs(math.sin(x * 7.8)) + .012 * rs.random()) for x in np.linspace(-.64, .64, 46)]; ghar.gainda(pts, 'toran', .020, 7); LF = mats.principled('mango', (.045, .15, .025), .45); v, f = M.petal_mesh(.15, .024, .25, .12, 8, 4)
    for i, x in enumerate(np.linspace(-.60, .60, 13)): o = bpy.data.objects.new('ml', bpy.data.meshes.new('ml')); o.data.from_pydata([tuple(q) for q in v], [], f); o.data.materials.append(LF); o.data.polygons.foreach_set('use_smooth', [True] * len(f)); coll(g).objects.link(o); o.location = (x, -.165, 2.10 - .085 * abs(math.sin(x * 7.8))); o.rotation_euler = (0, math.pi / 2 + rs.uniform(-.12, .12), math.pi / 2 + rs.uniform(-.4, .4))
    if not lane: return
    box('lane', (0, -40, -.19), (60, 80, .1), G_, g, part=False); from . import street
    for i, (x, y, w, d, h, c) in enumerate(((5.6, -8.5, 5., 6., 3.4, (.95, .62, .42)), (5.8, -16., 5., 7., 6.4, (.50, .70, .76)), (5.6, -25., 5., 8., 3.6, (.96, .80, .48)))): street.house(x, y, w, d, h, c, 1, i)
    for i, (x, y, w, d, h, c) in enumerate(((-5.4, -7.5, 5., 6., 3.4, (.62, .76, .60)), (-5.6, -15., 5., 7., 3.4, (.94, .60, .50)), (-5.6, -24., 5., 8., 6.4, (.92, .82, .62)))): street.house(x, y, w, d, h, c, -1, 10 + i)
    for x, y, h, R, sd in ((-2.4, -11.5, 5.2, 1.8, 1), (2.6, -20.5, 6.4, 2.4, 2), (-5.6, -36., 7.4, 3., 3), (-9., -50., 9., 4., 4)): street.tree(x, y, h, R, sd, 5200)
    # a tulsi in its painted square pot, by the lane
    TP = mats.pbr_mat('tulpot', 'PaintedPlaster017', .8, (.90, .36, .12), 1., .8); [box('tp', (-1.05, -1.75, z), (w, w, h), TP if i % 2 else LI, g, bevel=.01, part=False) for i, (z, w, h) in enumerate(((-.08, .56, .12), (.16, .40, .36), (.38, .50, .08)))]; r = np.random.RandomState(5); q = r.normal(size=(900, 3)) * np.array([.12, .12, .15]) + np.array([-1.05, -1.75, .68]); S = M.Swarm('tulsi', *M.petal_mesh(.045, .016, .2, .2, 3, 2), 900, M.col_mat('tulm', .5, .2, noise=.1), g, np.array([[.05, .15, .03], [.09, .20, .05], [.12, .08, .09]])[r.randint(0, 3, 900)]); S.put(q, r.rand(900, 3) * 6.28, .7 + .6 * r.rand(900))


def dawn_sky(k=1., el=9., az=6., en=4.2, disc=True):
    """First light at the end of the lane: a warm horizon, a low sun shining in through the door. k = how far the day has come."""
    M.world([(-.05, (.40, .20, .10)), (.0, (1.0, .50, .20)), (.10, (.98, .60, .36)), (.26, (.62, .56, .60)), (.55, (.28, .40, .62)), (1, (.12, .22, .46))], .85 * k); S = core.Sun(1.4); S(0, az, el, en * k, col=(1, .66, .36))
    if disc: from . import akshara; m = akshara.add_mat('sunglow', lambda n, co: n.m('POWER', n.rng(_len(n, co), 1., 0., 0., 1.), 3.2)); bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=64, radius=1.); o = core.obj_from_bm('sung', bm, m, 'home', loc=(140 * math.sin(az * D2R), -140, 140 * math.tan(el * .62 * D2R))); o.rotation_euler = (math.pi / 2, 0, 0); o.scale = (74, 74, 1); o.color = (2.6 * k, 1.2 * k, .42 * k, 1.); o.visible_shadow = False
    return S


# ------------------------------------------------------------------ the hill at night, and its river of lights
class Hill:
    """A forested hill `D` m away on +Y, H high; people climb it with lamps in one long line; a gold roof glows on the top. day 0 night .. 1 dawn. h(x, y) = height."""
    def __init__(s, D=330., H=150., R=150., n=700, seed=2, g='hill', trees=24000):
        s.D, s.H, s.R = D, H, R; r = np.random.RandomState(seed); GR = mats.principled('hillg', (.010, .020, .012), .95)
        nx, ny = 150, 130; X, Y = np.meshgrid(np.linspace(-460, 460, nx), np.linspace(-6, D + 300, ny)); Z = s.h(X, Y); me = bpy.data.meshes.new('hill'); me.from_pydata(np.stack([X, Y, Z], -1).reshape(-1, 3).tolist(), [], [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]); me.materials.append(GR); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new('hill', me); coll(g).objects.link(o); s.ground = o
        s.path = s._path(); y = 24 + (D + 96) * r.rand(trees) ** 1.7; x = r.uniform(-1, 1, trees) * np.interp(y, [24, 150], [70, 330]); dp = np.min(np.hypot(x[:, None] - s.path[None, ::6, 0], y[:, None] - s.path[None, ::6, 1]), 1); ok = dp > 3.2 + 3.5 * r.rand(trees); x, y = x[ok], y[ok]; m = len(x); v, f = M.ico(1., 2); v = np.asarray(v) * (1 + .30 * r.rand(len(v)))[:, None]; sz = r.uniform(3.0, 6.2, m) * np.interp(y, [24, 70, 160], [.24, .46, 1.]); S = M.Swarm('canopy', v, f, m, M.col_mat('canopy', .9, 0., noise=.3), g, np.array([[.016, .040, .016], [.026, .055, .018], [.012, .030, .018]])[r.randint(0, 3, m)], smooth=False); S.put(np.stack([x, y, s.h(x, y) + sz * .45], -1), r.rand(m, 3) * 6.28, np.stack([sz, sz, sz * .86], -1))
        s.n = n; s.u = np.sort(r.rand(n)); s.j = r.normal(size=(n, 2)) * .8; s.tw = r.rand(n) * 6.28; from . import akshara; s.lm = mats.emit_mat('hlamp', (1., .40, .085), 7.); s.S = M.Swarm('climbers', *M.ico(1., 1), n, s.lm, g, shadow=False)
        T = s.path[-1]; s.top = V((T[0], T[1], T[2])); AU = mats.emit_mat('roofglow', (1., .52, .14), 3.2); RF = M.gold('hroof', .3); z = T[2] + 3; box('sh', (T[0], T[1] + 9, z + 3), (15, 11, 8), AU, g, part=False)
        for w, zz, hh in ((24, z + 8, 5.5), (13, z + 13, 6.)): bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=4, radius1=w * .72, radius2=w * .10, depth=hh, matrix=Matrix.Translation((T[0], T[1] + 9, zz + hh / 2)) @ Matrix.Rotation(math.pi / 4, 4, 'Z')); ro = core.obj_from_bm('roof', bm, RF, g); ro.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1., .46, .10, 1); ro.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .55
        lathe('fin', [(0, 0), (.8, .4), (.3, 1.2), (.7, 2.2), (.1, 4.), (0, 4.6)], AU, g, loc=(T[0], T[1] + 9, z + 18.5), segs=12, part=False); gm = akshara.add_mat('hglow', lambda n_, co: n_.m('POWER', n_.rng(_len(n_, co), 1., 0., 0., 1.), 3.6)); bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=48, radius=1.); s.gl = core.obj_from_bm('hgl', bm, gm, g, loc=(T[0], T[1] - 2, z + 9)); s.gl.rotation_euler = (math.pi / 2, 0, 0); s.gl.scale = (120, 120, 120); s.gl.color = (.27, .105, .026, 1.); s.gl.visible_shadow = False
    def h(s, x, y):
        x, y = np.asarray(x, float), np.asarray(y, float); r = np.hypot(x * .92 + 14 * np.sin(y * .012), y - s.D) / s.R; n = 7 * np.sin(x * .021 + 1.3) * np.sin(y * .024) + 4 * np.sin(x * .047 + y * .031) + 2 * np.sin(x * .09 - y * .07); return (s.H * np.exp(-r ** 1.9 * 1.15) + 46 * np.exp(-((x - 260) / 130) ** 2 - ((y - s.D - 60) / 120) ** 2) + 38 * np.exp(-((x + 290) / 140) ** 2 - ((y - s.D - 90) / 130) ** 2) + n * np.clip((y - 30) / 80, 0, 1)) * np.clip((y - 8) / 60, 0, 1)
    def _path(s, n=900):
        u = np.linspace(0, 1, n); a = 2 * np.pi * 2.9 * u ** .92; y = 14 + (s.D - 22) * u ** .86; x = np.sin(a) * np.interp(u, [0, .10, .30, .62, .90, 1], [0, 15, 66, 50, 17, 0]) ; return np.stack([x, y, s.h(x, y) + 1.4], -1)
    def at(s, u): return V([np.interp(u, np.linspace(0, 1, len(s.path)), s.path[:, i]) for i in range(3)])
    def __call__(s, t, k=1., speed=.004):
        """The line climbs; k = how many of the lamps are lit (0..1, from the bottom)."""
        u = (s.u + t * speed) % 1; q = np.linspace(0, 1, len(s.path)); P = np.stack([np.interp(u, q, s.path[:, i]) for i in range(3)], -1); P[:, 0] += s.j[:, 0]; P[:, 1] += s.j[:, 1]; P[:, 2] += np.interp(P[:, 1], [22, 75], [.5, 6.8]); d = np.hypot(P[:, 0], P[:, 1]); z = np.interp(d, [15, 60, 330], [.07, .20, .62]) * (1 + .25 * np.sin(t * 7 + s.tw)) * (u < k); s.S.put(P, np.zeros((s.n, 3)), np.maximum(z, 1e-4))
def _len(n, co):
    v = n('VectorMath', dict(operation='LENGTH')); n.l(co, v.inputs[0]); return v.outputs['Value']


# ------------------------------------------------------------------ the stone stair through the forest
class Stair:
    """Granite steps going up along +Y, `W` wide, with a low parapet each side (its top is `ph` above the tread beside it), lamp posts and tall trees in mist."""
    rise, run, W, ph = .15, .40, 3.6, .44
    def __init__(s, n=44, below=26, g='stair', lit=1., seed=4, forest=True):
        ST = mats.pbr_mat('stst', 'Rock030', .55, (.50, .46, .43), 1., 1.2, var=.3); PR = mats.pbr_mat('parst', 'Tiles144', .7, (.44, .40, .37), 1., 1.1, var=.3); IR = mats.principled('iron', (.05, .055, .05), .5, .4); GL = mats.emit_mat('lampgl', (1., .70, .36), 22.); GR = mats.pbr_mat('forfl', 'Ground054', .35, (.30, .26, .18), 1., 1.2, var=.3); r = random.Random(seed); s.g = g; s.lamps = []
        for i in range(-below, n): box('st', (0, (i + .5) * s.run, (i + 1) * s.rise - .20), (s.W, s.run + .02, .40), ST, g, bevel=.012, part=False)
        y0, y1 = -below * s.run, n * s.run; L = math.hypot(y1 - y0, (y1 - y0) * s.rise / s.run); a = math.atan2(s.rise, s.run)
        for sg in (-1, 1):
            m = 14
            for i in range(m): yy = y0 + (i + .5) * (y1 - y0) / m; o = box('pr', (sg * (s.W / 2 + .19), yy, (yy / s.run) * s.rise + .10), (.38, (y1 - y0) / m * .985, s.ph + .34), PR, g, bevel=.02, part=False); o.data.transform(Matrix.Shear('YZ', 4, (0, 0))) ; [setattr(v, 'co', V((v.co.x, v.co.y, v.co.z + v.co.y * s.rise / s.run))) for v in o.data.vertices]
            gm = box('gr', (sg * 21.9, (y0 + y1) / 2, 0), (40, y1 - y0 + 30, .1), GR, g, part=False); [setattr(v, 'co', V((v.co.x, v.co.y, v.co.z + (v.co.y + (y0 + y1) / 2) * s.rise / s.run - .10))) for v in gm.data.vertices]
        for i, y in enumerate(np.arange(y0 + 2.2, y1, 5.2)):
            sg = 1 if i % 2 else -1; x = sg * (s.W / 2 + .62); z = y / s.run * s.rise; lathe('po', [(.07, -.3), (.05, .1), (.035, .3), (.030, 2.7), (.05, 2.74), (0, 2.76)], IR, g, loc=(x, y, z), segs=16, part=False); lathe('gl', [(0, 2.76), (.10, 2.80), (.135, 2.92), (.09, 3.06), (0, 3.08)], GL, g, loc=(x, y, z), segs=24, part=False); q = core.point_light('lp', (x - sg * .25, y, z + 2.78), 105 * lit, (1., .66, .34), .12, g); s.lamps.append(q)
        if forest:
            BK = mats.pbr_mat('fbark', 'Rock030', .8, (.24, .19, .14), 1., 1.6, var=.3); R_ = np.random.RandomState(seed)
            for i in range(54):
                sg = 1 if i % 2 else -1; x = sg * (2.9 + 14 * R_.rand() ** 1.5); y = R_.uniform(y0 - 4, y1 + 12); z = y / s.run * s.rise - .3; h = R_.uniform(9, 15); w = R_.uniform(.12, .30); M.tube('tk', np.array([(x + .35 * math.sin(u * 3 + i) * u, y + .3 * math.sin(u * 2.3 + 2 * i) * u, z + h * u) for u in np.linspace(0, 1, 8)]), w, BK, g, radii=np.linspace(w * 1.25, w * .6, 8), segs=9)
            n_ = 26000; i = R_.randint(0, 2, n_) * 2 - 1; x = i * (2.6 + 13 * R_.rand(n_) ** 1.2); y = R_.uniform(y0 - 4, y1 + 12, n_); hi = R_.rand(n_) < .42; z = y / s.run * s.rise + np.where(hi, R_.uniform(4.6, 10., n_), .5 * R_.rand(n_) ** 2 * (1 + .3 * np.abs(x))); S = M.Swarm('fl', *M.petal_mesh(.30, .085, .3, .25, 3, 2), n_, M.col_mat('flm', .55, .15, noise=.2), g, np.array([[.030, .085, .022], [.055, .125, .030], [.022, .060, .028]])[R_.randint(0, 3, n_)]); S.put(np.stack([x, y, z], -1), R_.rand(n_, 3) * 6.28, .6 + .9 * R_.rand(n_))
    def z(s, y): return (math.floor(y / s.run) + 1) * s.rise
    def tread(s, i): return ((i + .5) * s.run, (i + 1) * s.rise)


# ------------------------------------------------------------------ the eighteen steps
def temple_gold(name, r=.36, col=(.74, .46, .13), bump=.10):
    m = M.gold(name, r, col, 1.4, bump); n = NT(m); [n.T.links.remove(l) for l in list(n.p.inputs['Roughness'].links)] if hasattr(n, 'T') else [m.node_tree.links.remove(l) for l in list(n.p.inputs['Roughness'].links)]; z = n('TexNoise', Scale=38., Detail=3., Vector=n('TexCoord').outputs['Object']); n.l(n.rng(z.outputs[0], .35, .65, r * .88, r * 1.22), n.p.inputs['Roughness']); return m
def _tiger():
    def f(P):
        x, y, z = P; X = np.abs(x); d = sc.ell(P, (0, 0, 0), (.150, .150, .145)); d = sc.U(d, sc.ell((X, y, z), (.050, -.135, -.045), (.062, .062, .050)), .025); d = sc.U(d, sc.ell(P, (0, -.150, .000), (.030, .050, .030)), .02); d = sc.U(d, sc.ell(P, (0, -.110, -.095), (.055, .050, .028)), .02); d = sc.U(d, sc.ell((X, y, z), (.112, .010, .135), (.046, .022, .048)), .015); d = sc.S(d, sc.ell((X, y, z), (.112, -.018, .138), (.028, .018, .030)), .008); d = sc.S(d, sc.ell((X, y, z), (.062, -.150, .032), (.026, .030, .016)), .010); d = sc.U(d, sc.ell((X, y, z), (.062, -.122, .032), (.020, .022, .015)), .004); d = sc.S(d, sc.ell(P, (0, -.190, -.072), (.060, .050, .006)), .006); return sc.U(d, sc.ell(P, (0, .12, -.10), (.13, .16, .17)), .05)
    return f
def _eleph():
    def f(P):
        x, y, z = P; X = np.abs(x); d = sc.ell((X, y, z), (.045, 0, .030), (.125, .150, .150)); tr = [(0, -.13, -.02), (0, -.185, -.14), (0, -.195, -.28), (0, -.175, -.40), (0, -.205, -.46)]
        for a, b, r0, r1 in zip(tr, tr[1:], (.070, .055, .044, .036), (.055, .044, .036, .032)): d = sc.U(d, sc.cap(P, a, b, r0, r1), .025)
        d = d + .0018 * np.sin(z * 210) * (y < -.12) * (z < -.03); d = sc.U(d, sc.ell((X, y, z), (.185, .035, -.030), (.085, .022, .125)), .025); d = sc.U(d, sc.cap((X, y, z), (.066, -.130, -.075), (.082, -.225, -.110), .016, .007), .010); d = sc.S(d, sc.ell((X, y, z), (.098, -.128, .012), (.020, .020, .011)), .006); return sc.U(d, sc.ell(P, (0, .12, -.08), (.14, .16, .18)), .05)
    return f
class Steps18:
    """The Pathinettampadi: eighteen steps sheathed in gold going up along +Y, a sloping gold rail each side with a tiger (left) and an elephant at its foot,
    dark granite walls, the blue board over the top (its letters in .letters, lit through o.color), the flag-mast and the gold roof of the shrine behind."""
    rise, run, W, N = .235, .285, 2.75, 18
    def __init__(s, g='steps', seed=1):
        AU = s.au = temple_gold('padi'); AD = temple_gold('padid', .46, (.50, .30, .085), .14); GN = mats.pbr_mat('granw', 'Tiles144', .35, (.30, .29, .30), 1., 1.0, var=.35); YE = mats.principled('yrail', (.78, .46, .02), .45); GF = mats.pbr_mat('sfloor', 'Tiles144', .5, (.34, .33, .33), .55, .9, var=.3); r, d, W, N = s.rise, s.run, s.W, s.N; s.top = V((0, N * d, N * r)); s.g = g
        box('fl', (0, -9, -.05), (24, 18, .1), GF, g, part=False)
        for i in range(N):
            z, y = (i + 1) * r, i * d; box('tr', (0, y + d / 2 + .5, z - r / 2 - .012), (W, d + 1., r - .024), AD, g, part=False); box('nose', (0, y + d / 2 - .014, z - .014), (W, d + .05, .028), AU, g, bevel=.008, part=False)
            for zz, rr in ((z - .050, .007), (z - .066, .005), (z - r + .030, .008), (z - r + .046, .005)): core.rod('rb', (-W / 2, y - .001, zz), (W / 2, y - .001, zz), rr, AU, g, 8)
        q = np.linspace(0, 1, 34); sp = np.stack([.044 * (1 - .82 * q) * np.cos(q * 9.4) - .02, 0 * q, .040 * (1 - .82 * q) * np.sin(q * 9.4)], -1); st = np.stack([np.linspace(.024, .13, 16), np.zeros(16), .030 * np.sin(np.linspace(0, 6.28, 16))], -1); parts = []
        for P_, r_ in ((sp, .0050), (st, .0042)): T = np.gradient(P_, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; B = np.cross(T, [0, 1, 0]); a = np.arange(6) / 6 * 2 * np.pi; v = (P_[:, None] + r_ * (B[:, None] * np.cos(a)[None, :, None] + np.array([0, 1, 0]) * np.sin(a)[None, :, None])).reshape(-1, 3); parts.append((v, [(j * 6 + k, j * 6 + (k + 1) % 6, (j + 1) * 6 + (k + 1) % 6, (j + 1) * 6 + k) for j in range(len(P_) - 1) for k in range(6)]))
        m = int(W / .165); n = m * N; S = M.Swarm('scroll', *M.join(parts), n, AU, g); S.put([(-W / 2 + (k + .5) * W / m, i * d - .001, (i + .47) * r) for i in range(N) for k in range(m)], [(0, math.pi if k % 2 else 0, 0) for i in range(N) for k in range(m)])
        L = math.hypot(N * d, N * r); a = math.atan2(r, d)
        for sg in (-1, 1):
            x = sg * (W / 2 + .21)
            for w, h, z, mt in ((.40, .56, .13, AU), (.46, .05, .43, AU), (.30, .03, .47, AD)): o = box('rl', (0, 0, 0), (w, L + .1, h), mt, g, bevel=.015, part=False); o.location = (x, N * d / 2, N * r / 2 + z + .10); o.rotation_euler = (a, 0, 0)
            box('ped', (x, -.36, .34), (.50, .72, .68), AU, g, bevel=.02, part=False); box('pedc', (x, -.36, .70), (.56, .78, .05), AU, g, bevel=.015, part=False); dr = lathe('drum', [(0, -.24), (.27, -.24), (.29, -.225), (.29, .225), (.27, .24), (0, .24)], AU, g, segs=56, part=False); dr.rotation_euler = (0, math.pi / 2, 0); dr.location = (x, -.36, 1.00)
            for w in (-1, 1): t_ = lathe('boss', [(.12, 0), (.10, .012), (.06, .010), (.05, .028), (0, .034)], AU, g, segs=40, part=False); t_.rotation_euler = (0, w * math.pi / 2, 0); t_.location = (x + w * .24, -.36, 1.00); M.tube('dring', np.array([(x + w * .242, -.36 + .20 * math.cos(q_), 1.0 + .20 * math.sin(q_)) for q_ in np.linspace(0, 6.283, 48)]), .009, AU, g, closed=True)
            fn = _tiger() if sg < 0 else _eleph(); hd = sc.field_mesh('tiger' if sg < 0 else 'eleph', fn, (-.32, -.30, -.52), (.32, .32, .25), .0065, AU, g, key=((_tiger if sg < 0 else _eleph), 1)); hd.location = (x, -.40, 1.40); hd.scale = (1.15,) * 3
            for k in range(10):                                                       # granite courses beside the stair, each set back over the one below
                z = .30 + k * .60; y0 = max(-.25, (z - 1.75) * d / r); L_ = 7.4 - y0; nb = max(1, int(round(L_ / 1.15)))
                for j in range(nb): q_ = random.Random(k * 31 + j * 7 + sg); box('gb', (sg * (W / 2 + 2.45 + q_.uniform(-.012, .012)), y0 + (j + .5) * L_ / nb, z), (4., L_ / nb - .014, .588), GN, g, bevel=.018, part=False)
            for y in (-.9, -1.9): lathe('yp', [(.035, 0), (.035, 1.5), (.055, 1.52), (.055, 1.56), (.03, 1.58), (.045, 1.63), (.03, 1.68), (0, 1.70)], YE, g, loc=(sg * (W / 2 + .80), y, 0), segs=20, part=False)
            for z in (.35, 1.0, 1.42): core.rod('yr', (sg * (W / 2 + .80), -.9, z), (sg * (W / 2 + .80), -1.9, z), .022, YE, g, 12)
        # above: a terrace, the flag-mast, the board, the shrine's roof
        T = s.top; box('ter', (0, T.y + 6, T.z - .2), (14, 12, .4), GF, g, part=False); BL = mats.principled('board', (.010, .075, .30), .42); WH = s.wh = mats.principled('bletter', (.50, .49, .46), .7); n_ = NT(WH); oi = n_('ObjectInfo'); n_.l(oi.outputs['Color'], n_.p.inputs['Emission Color']); n_.p.inputs['Emission Strength'].default_value = 1.
        s.bc = V((0, T.y + 1.1, T.z + 3.05)); c = s.bc; box('bd', c, (2.75, .10, 1.36), BL, g, bevel=.01, part=False); [box('bf', (c.x + dx, c.y - .03, c.z + dz), sz, AU, g, bevel=.012, part=False) for dx, dz, sz in ((0, .72, (2.95, .13, .10)), (0, -.72, (2.95, .13, .10)), (1.42, 0, (.10, .13, 1.44)), (-1.42, 0, (.10, .13, 1.44)))]; from . import akshara; LT = akshara.Letters('assets/sabhome/aksharas.json'); s.letters = []
        for syl, z, em, wd in (('തത്ത്വമസി', .30, .60, 2.35), ('तत्त्वमसि', -.33, .68, 2.05)): o = bpy.data.objects.new('bl', LT.mesh(syl, em=em, wide=wd, depth=.010, bevel=.003, mat=WH)); coll(g).objects.link(o); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (c.x, c.y - .066, c.z + z); o.color = (0, 0, 0, 1); s.letters.append(o)
        for sg in (-1, 1): box('bp', (sg * 1.25, c.y + .06, T.z + 1.2), (.12, .12, 2.6), AU, g, bevel=.01, part=False)
        RD = mats.pbr_mat('tileroof', 'Bricks083', .5, (.50, .16, .09), 1., 1.2)
        lathe('mast', [(.34, 0), (.34, .3), (.24, .36), (.20, .5)] + [q_ for i in range(16) for q_ in ((.17, .5 + i * .62), (.17, 1.0 + i * .62), (.205, 1.04 + i * .62), (.205, 1.08 + i * .62))] + [(.05, 10.6), (0, 11.2)], AU, g, loc=(0, T.y + 3.0, T.z), segs=32, part=False)
        for w, z, h in ((7.4, 1.9, 1.7), (4.4, 3.8, 1.9)): bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=4, radius1=w * .72, radius2=w * .16, depth=h, matrix=Matrix.Translation((0, T.y + 8.2, T.z + z + h / 2)) @ Matrix.Rotation(math.pi / 4, 4, 'Z')); core.obj_from_bm('gr', bm, AU, g)
        box('gwall', (0, T.y + 8.2, T.z + 1.), (6.4, 5.4, 2.0), RD, g, part=False); M.area('rfl', (1.5, T.y + 2.2, T.z + 4.0), (0, T.y + 8., T.z + 3.4), 2.2, 420, (1, .66, .32), g); [lathe('fin', [(0, 0), (.20, .1), (.09, .35), (.18, .6), (.03, 1.05), (0, 1.2)], AU, g, loc=(x, T.y + 8.2, T.z + 5.6), segs=20, part=False) for x in (-.6, 0, .6)]
    def tread(s, i): return ((i + .5) * s.run, (i + 1) * s.rise)


# ------------------------------------------------------------------ the lit door of the sanctum (no murti: only light)
def sanctum(g='sanct'):
    """A gold door on +Y with lamps up both jambs and only light inside it. Returns set(k): 0 dim .. 1 blazing."""
    AU = temple_gold('sgold', .32, (.78, .47, .13)); ST = mats.pbr_mat('sst', 'Rock030', .5, (.16, .13, .12), 1., 1.2, var=.3); GF = mats.pbr_mat('sfl', 'Tiles144', .5, (.20, .16, .14), .62, .8, var=.2); GF.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .12; box('sf', (0, -3, -.05), (12, 14, .1), GF, g, part=False); fm = mats.emit_mat('sflame', (1., .50, .14), 16.); li = []
    for sg in (-1, 1):
        box('sw', (sg * 3.1, 0, 2.5), (4.4, .5, 5.4), ST, g, part=False)
        for i, (x, w, p, h) in enumerate(((.98, .20, .34, 2.9), (.80, .14, .22, 2.72), (.67, .10, .12, 2.60))): box('sj', (sg * x, -.25 - p / 2 + .10, h / 2), (w, p, h), AU, g, bevel=.015, part=False)
        for i in range(8): z = .55 + i * .30; lathe('cup', [(0, 0), (.035, .006), (.055, .030), (.050, .032), (0, .012)], AU, g, loc=(sg * .98, -.50, z), segs=24, part=False); li.append(_flame((sg * .98, -.53, z + .055), fm, g))
        for i in range(5): k = .32 - .03 * i; x, y = sg * (1.62 + .05 * i * 0), -1.15; lathe('tier', [(0, 0), (k, .01), (k + .02, .035), (k - .01, .03), (.04, .02), (.03, .30)], AU, g, loc=(x, y, .16 + i * .30), segs=36, part=False); [li.append(_flame((x + k * math.cos(q), y + k * math.sin(q), .225 + i * .30), fm, g)) for q in np.linspace(0, 6.283, 9 - i)[:-1]]
        lathe('tbase', [(.36, 0), (.34, .05), (.10, .09), (.05, .16), (.04, 1.8), (.07, 1.84), (0, 1.95)], AU, g, loc=(sg * 1.62, -1.15, 0), segs=36, part=False)
    for w, z, h, p in ((2.5, 2.98, .26, .36), (2.2, 3.20, .16, .28), (1.8, 3.38, .20, .22)): box('sl', (0, -.30, z), (w, p, h), AU, g, bevel=.02, part=False)
    box('sth', (0, -.3, .05), (1.9, .5, .10), AU, g, bevel=.015, part=False); box('top', (0, 0, 4.3), (2.4, .5, 1.8), ST, g, part=False); from . import akshara
    lm = akshara.add_mat('sblaze', lambda n, co: n.m('POWER', n.rng(_len(n, co), 1., 0., 0., 1.), 1.7)); B = []
    for y, sx, sz, c in ((.9, 2.3, 2.6, (1., .62, .24)), (.7, 1.0, 1.3, (1., .82, .52)), (-.45, 2.5, 3.0, (.50, .22, .06))): bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=64, radius=1.); o = core.obj_from_bm('bz', bm, lm, g, loc=(0, y, 1.45)); o.rotation_euler = (math.pi / 2, 0, 0); o.scale = (sx, sz, 1); o.visible_shadow = False; B.append((o, c))
    L = M.area('sin', (0, .55, 1.6), (0, -4, 1.2), 1.2, 100, (1., .66, .32), g); L2 = [core.point_light('sp', (sg * 1.4, -1.6, 1.5), 20, (1., .58, .24), .3, g) for sg in (-1, 1)]
    def set_(k):
        for o, c in B: o.color = (*(q * 1.5 * k for q in c), 1.)
        L.data.energy = 420 * k; [setattr(q.data, 'energy', 26 + 30 * k) for q in L2]
    set_(1.); return set_
def _flame(at, m, g, r=.013):
    return lathe('fl', [(0, 0), (r * .8, r * .7), (r, r * 1.6), (r * .6, r * 3.2), (0, r * 5.)], m, g, loc=at, segs=12, part=False)


# ------------------------------------------------------------------ what the vratam gives up, and what it doesn't
def razor(g='razor'):
    CH = mats.principled('chrome', (.82, .83, .85), .16, 1.); e = bpy.data.objects.new('razor', None); coll(g).objects.link(e); h = lathe('rh', [(0, 0), (.0052, .001), (.0058, .004)] + [(.0052 + .0006 * (i % 2), .008 + i * .0022) for i in range(30)] + [(.0040, .078), (.0036, .088), (0, .089)], CH, g, segs=28, part=False); h.rotation_euler = (math.pi / 2, 0, 0); h.location = (0, .045, .007)
    b = box('rb', (0, -.048, .010), (.044, .024, .0045), CH, g, bevel=.002, part=False); b2 = box('rb2', (0, -.048, .0070), (.041, .028, .0008), CH, g, part=False); [setattr(o, 'parent', e) for o in (h, b, b2)]; return e
def cigarettes(g='cig'):
    e = bpy.data.objects.new('cig', None); coll(g).objects.link(e); W = mats.principled('cpaper', (.84, .83, .80), .8); FT = mats.principled('cfilt', (.72, .38, .13), .8); PK = mats.principled('cpack', (.52, .03, .025), .45); O = [box('pk', (0, 0, .011), (.056, .088, .022), PK, g, bevel=.0015, part=False), box('pw', (0, .010, .0113), (.0564, .030, .0222), W, g, bevel=.0015, part=False)]
    for x, w in ((-.012, .0), (.004, .16)):
        c = bpy.data.objects.new('cgr', None); coll(g).objects.link(c); q = [lathe('cg', [(0, 0), (.0039, 0), (.0039, .060), (0, .060)], W, g, segs=20, part=False), lathe('cf', [(0, .060), (.0040, .060), (.0040, .084), (0, .084)], FT, g, segs=20, part=False)]; [setattr(o, 'parent', c) for o in q]; c.rotation_euler = (math.pi / 2, 0, w); c.location = (x, -.008, .013); O.append(c)
    for o in O: o.parent = e
    return e
def tumbler(g='glass'):
    """A small glass of something strong."""
    GL = mats.principled('tglass', (.80, .88, .92), .06); q = GL.node_tree.nodes['Principled BSDF']; q.inputs['Alpha'].default_value = .20; GL.surface_render_method = 'BLENDED'; WK = mats.principled('drink', (.62, .20, .018), .10); q = WK.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = (.85, .27, .02, 1); q.inputs['Emission Strength'].default_value = .16; RM = mats.principled('trim', (.86, .92, .95), .08); e = bpy.data.objects.new('tumbler', None); coll(g).objects.link(e)
    O = [lathe('tg', [(.031, 0), (.033, .003), (.037, .085), (.0385, .092)], GL, g, segs=64, part=False), lathe('td', [(0, .008), (.0305, .009), (.0335, .047), (0, .0472)], WK, g, segs=64, part=False), M.tube('tr', np.array([(.0385 * math.cos(a), .0385 * math.sin(a), .092) for a in np.linspace(0, 6.283, 64)]), .0011, RM, g, closed=True), lathe('tb', [(0, 0), (.031, 0), (.0318, .006), (0, .007)], RM, g, segs=48, part=False)]; [setattr(o, 'parent', e) for o in O]; return e
def banana_leaf(L=.66, w=.17, g='leafb', seed=4):
    """A cut banana leaf laid flat, its midrib along X: the plate of a Kerala house."""
    m = M.leaf_mat('banleaf', [(.075, .21, .030), (.11, .27, .040)], .38); me = M.leaf_mesh(seed, m, L, w, 80, 16, .02); P = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); P[:, 2] = .004 + .0035 * np.sin(P[:, 0] * 46) * (np.abs(P[:, 1]) / w) ** 2 + .002 * np.sin(P[:, 0] * 13 + 2) - .003 * np.exp(-(P[:, 1] / .008) ** 2); me.vertices.foreach_set('co', P.ravel()); o = bpy.data.objects.new('banleaf', me); coll(g).objects.link(o); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .0012; return o
def coconut(g='coco', r=.056, seed=1):
    """A husked coconut: a brown shell under short fibres, with its three eyes and a tuft."""
    m = mats.pbr_mat('coco', 'Fabric030', 9., (.62, .34, .16), .9, .5, var=.25); f = lambda P: sc.ell(P, (0, 0, 0), (r, r, r * 1.12)) - .0010 * np.abs(np.cos(1.5 * np.arctan2(P[1], P[0]))) ** 6; o = sc.field_mesh('coco', f, (-r * 1.25,) * 3, (r * 1.25,) * 3, .0022, m, g, key=(f, seed)); R_ = np.random.RandomState(seed); n = 5200; d = R_.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; b = d * np.array([r, r, r * 1.12]) * .996; up = np.array([0, 0, 1.]) - d * d[:, 2:]; up /= np.linalg.norm(up, axis=1)[:, None] + 1e-6; up += R_.normal(0, .16, (n, 3)); L = R_.uniform(.004, .008, n)[:, None] * (1 + 2.6 * (d[:, 2:] > .94)); t = np.linspace(0, 1, 4)[None, :, None]; P = b[:, None] + L[:, None] * t * (up[:, None] + d[:, None] * (.02 + .03 * t)); h = M.strands('cofib', P, .00022, mats.principled('cofib', (.46, .27, .12), .8), g, taper=.3); h.parent = o; return o
def stethoscope(g='steth'):
    """The chest piece (its face at the origin, looking along +Y) with the start of its tube: returns (root, tube object setter)."""
    CH = mats.principled('stch', (.80, .81, .83), .20, 1.); BK = mats.principled('stbk', (.012, .013, .016), .42); e = bpy.data.objects.new('steth', None); coll(g).objects.link(e); O = [lathe('sd', [(0, 0), (.0215, 0), (.0225, .002), (.0225, .006), (.0190, .009), (.010, .012), (.0085, .019), (.010, .022), (.0095, .026), (0, .027)], CH, g, segs=64, part=False), lathe('sr', [(.0205, -.0008), (.0238, 0), (.0240, .004), (.0225, .005)], BK, g, segs=64, part=False)]
    for o in O: o.rotation_euler = (math.pi / 2, 0, 0); o.parent = e
    st = core.rod('stem', (0, -.0205, 0), (.0, -.0205, .030), .0036, CH, g, 16); st.parent = e; return e, BK
