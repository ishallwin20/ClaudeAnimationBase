# rk/avatar_ram.py: Ram in the forest years, seen from the ground against the sun: a dark figure with a gold edge, matted hair in a knot, bark cloth, a bow on
# his shoulder, no ornaments, no face shown. The hand he holds out is lit and close.   R = Ram(k); R.crouch(at, t, hand, lean) ; R.wrist = where the light falls
# First used by reel/squirrel-setu.
import bpy, bmesh, math
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, macro as M, squirrel as SQ, sculpt as SC, setu, virabhadra
from .macro import NT
V = Vector


def lit_hand_mat(name='ramskin', skin=(.090, .118, .185), rim=(1., .56, .20)):
    """Skin close to the point 'wrist' (node, world), a dark rimmed shape everywhere else."""
    m = mats.principled(name, skin, .55); n = NT(m); c = n('CombineXYZ'); c.name = 'wrist'; d = n('VectorMath', {'operation': 'DISTANCE'}); n.l(n('NewGeometry').outputs['Position'], d.inputs[0]); n.l(c.outputs[0], d.inputs[1]); k = n.rng(d.outputs['Value'], 1.15, 2.3); sc_ = n('Value'); sc_.name = 'litk'; sc_.outputs[0].default_value = 1.; k = n.rng(n.m('DIVIDE', d.outputs['Value'], sc_.outputs[0]), 1.15, 2.3); hc = n('CombineXYZ'); hc.name = 'headc'; hd = n('VectorMath', {'operation': 'DISTANCE'}); n.l(n('NewGeometry').outputs['Position'], hd.inputs[0]); n.l(hc.outputs[0], hd.inputs[1]); nof = n.rng(hd.outputs['Value'], 1.7, 2.3); f = n('LayerWeight', Blend=.32).outputs['Facing']; pal = n('TexNoise', Scale=2.2, Detail=5., Vector=n('TexCoord').outputs['Object'])
    n.l(n.mix(nof, (.0012, .0010, .0012), n.mix(k, n.mix(n.rng(pal.outputs[0], .3, .7), skin, tuple(x * 1.35 for x in skin)), (.008, .0065, .007))), n.p.inputs['Base Color']); n.l(n.m('SUBTRACT', .25, n.m('MULTIPLY', k, .25)), n.p.inputs['Subsurface Weight']); n.p.inputs['Emission Color'].default_value = (*rim, 1); n.l(n.m('MULTIPLY', nof, n.m('MULTIPLY', n.m('POWER', f, 3.4), n.m('ADD', .30, n.m('MULTIPLY', k, 1.1)))), n.p.inputs['Emission Strength']); n.p.inputs['Subsurface Radius'].default_value = (.12, .04, .03); n.l(n.m('MULTIPLY', nof, .25), n.p.inputs['Specular IOR Level'])
    z = n('TexNoise', Scale=26., Detail=6., Vector=n('NewGeometry').outputs['Position']); n.l(n.bump(z.outputs[0], .10, .02), n.p.inputs['Normal']); return m


class Ram:
    def __init__(self, k=10., g='ram', arm_only=False):
        from .garuda import rimmed
        self.k, self.g = k, g; B = self.B = virabhadra.Body('ram', g); core.sc.view_layers[0].update(); self.R0 = {n: B.W @ B._m(n) for n in B.order}; self.m = lit_hand_mat(); dk = self.dk = rimmed('ramdark', (.012, .009, .009), k=1.3)
        for q, o in B.mesh.items(): o.data.materials.clear(); o.data.materials.append(self.m); x = o.modifiers.new('ss', 'SUBSURF'); x.levels = x.render_levels = 2
        self.head = M.empty('ramH', g); ell, U, cap = SC.ell, SC.U, SC.cap
        hair = lambda P: U(U(ell(P, (0, .015, .125), (.098, .118, .110)), U(ell(P, (0, .030, .275), (.062, .062, .066)), ell(P, (0, .030, .222), (.050, .050, .030)), .015), .03), U(cap((np.abs(P[0]), P[1], P[2]), (.080, .03, .10), (.105, .015, -.15), .036, .014), cap((np.abs(P[0]), P[1], P[2]), (.055, .08, .10), (.070, .11, -.22), .040, .016), .03), .03) + .006 * np.sin(P[2] * 90 + P[0] * 40)
        o = SC.field_mesh('ramhair', hair, (-.2, -.2, -.3), (.2, .25, .4), .007, dk, g, key=('gown', 'ramh1')); o.parent = self.head; self.gd = None
        self._dress(g); self.C = 1.
        self.bow = self._bow(dk)
    def _dress(self, g):
        """A pleated ochre dhoti to the ankles, a wide pleated fall in front, a waistband, and an uttariya from the left shoulder to the right hip."""
        m = self.cm = mats.pbr_mat('ramcloth', 'Fabric030', 5., (3.0, .62, .02), 1., 1.2); n = NT(m); a = n('Attribute'); a.attribute_name = 'hem'; c0 = n.p.inputs['Base Color'].links[0].from_socket; c1 = n.mix(a.outputs['Fac'], c0, (.78, .46, .10)); n.l(c1, n.p.inputs['Base Color']); f = n('LayerWeight', Blend=.32).outputs['Facing']; n.p.inputs['Emission Color'].default_value = (1., .50, .14, 1); n.l(n.m('MULTIPLY', n.m('POWER', f, 3.), .40), n.p.inputs['Emission Strength']); n.p.inputs['Sheen Weight'].default_value = .3;
        def wrap(tag, planes, keep, push):
            for q, o in list(self.B.mesh.items()):
                mw = o.matrix_world; mi = mw.inverted(); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if keep((mw @ e.verts[0].co)) or keep((mw @ e.verts[1].co))], cuts=2, use_grid_fill=True, smooth=.6)
                for co, no in planes: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=mi @ V(co), plane_no=(mi.to_3x3() @ V(no)).normalized(), clear_outer=True)
                bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep(mw @ v.co)], context='VERTS')
                if len(bm.verts) < 12: bm.free(); continue
                bm.normal_update(); hem = []; new = []
                for v in bm.verts: w, h = push(mw @ v.co, (mw.to_3x3() @ v.normal).normalized()); new.append(mi @ w); hem.append(h)
                for v, w in zip(bm.verts, new): v.co = w
                c = o.copy(); c.data = o.data.copy(); c.name = 'ram' + tag; core.coll(g).objects.link(c); bm.to_mesh(c.data); bm.free(); c.data.materials.clear(); c.data.materials.append(m); at = c.data.attributes.new('hem', 'FLOAT', 'POINT'); at.data.foreach_set('value', hem); x = c.modifiers.new('s', 'SOLIDIFY'); x.thickness = .008 / max(mw.to_scale().x, 1e-6)
        def dh(w, nn): sx = 1 if w.x > 0 else -1; th = math.atan2(w.y - .06, w.x - sx * .10 * min(1, max(0, (.95 - w.z) / .12))); k = min(1, max(0, (1.04 - w.z) / .45)); return w + nn * (.020 + .034 * k + .013 * k * math.sin(12 * th + 3 * math.sin(2 * th) + w.z * 4)), (1. if w.z < .15 else 0.)
        wrap('dhoti', [((0, 0, .11), (0, 0, -1)), ((0, 0, 1.07), (0, 0, 1))], lambda w: .10 < w.z < 1.08 and abs(w.x) < .32, dh)
        # the uttariya: a band right round the body in a slanted plane, laid on the skin by rays from inside, and bound to the nearest skin
        from mathutils.bvhtree import BVHTree
        vs, ps, wt = [], [], []; bi = {n_: i for i, n_ in enumerate(self.B.order)}
        for o in self.B.mesh.values():
            mw = o.matrix_world; k0 = len(vs); gi = {i.index: bi[i.name] for i in o.vertex_groups if i.name in bi}; vs += [mw @ v.co for v in o.data.vertices]; ps += [[k0 + i for i in p.vertices] for p in o.data.polygons]
            for v in o.data.vertices:
                w = np.zeros(len(bi))
                for y in v.groups:
                    if y.group in gi: w[gi[y.group]] = y.weight
                wt.append(w)
        T = BVHTree.FromPolygons(vs, ps); A = np.array(vs); wt = np.array(wt); wt /= wt.sum(1, keepdims=True) + 1e-9; m_ = V((.826, 0, -.563)); u1 = V((.563, 0, .826)); C = V((-.012, .045, 1.275)); nr, nc = 15, 110; Rd = np.zeros((nr, nc)); ph = np.linspace(0, 2 * math.pi, nc, endpoint=False); wd = np.linspace(-.072, .072, nr)
        for i, w in enumerate(wd):
            for j, q in enumerate(ph):
                d_ = u1 * math.cos(q) + V((0, -1, 0)) * math.sin(q); o_ = C + m_ * w; far = .10
                for _ in range(12):
                    if far > .285: break
                    h = T.ray_cast(o_ + d_ * (far + .002), d_, .30 - far)
                    if h[0] is None: break
                    far = (h[0] - o_).length
                Rd[i, j] = far
        Rd = np.maximum(Rd, np.median(Rd, 0)[None] * .97); kr = np.exp(-np.linspace(-2, 2, 9) ** 2); kr /= kr.sum(); Rd = np.stack([np.convolve(np.concatenate([x[-4:], x, x[:4]]), kr, 'valid') for x in np.maximum.reduce([Rd, np.roll(Rd, 1, 1), np.roll(Rd, -1, 1)])]); Rd = Rd + .016 + .008 * np.sin(np.linspace(0, 5.5 * 2 * math.pi, nr))[:, None] * np.sin(np.linspace(0, math.pi, nr))[:, None] + .004 * np.sin(ph * 5 + wd[:, None] * 60)
        self.U0 = np.array([[list(C + m_ * w + (u1 * math.cos(q) + V((0, -1, 0)) * math.sin(q)) * Rd[i, j]) for j, q in enumerate(ph)] for i, w in enumerate(wd)]).reshape(-1, 3); nn = ((self.U0[:, None] - A[None]) ** 2).sum(2).argsort(1)[:, :6]; self.Uw = wt[nn].mean(1); self.Uw = self.Uw.reshape(nr, nc, -1); self.Uw = self.Uw.mean(0, keepdims=True).repeat(nr, 0).reshape(nr * nc, -1); self.inv = np.array([np.array(self.R0[n_].inverted()) for n_ in self.B.order]); self.utt = SQ.Grid('ramuttariya', nr, nc, m, g); at = self.utt.o.data.attributes.new('hem', 'FLOAT', 'POINT'); at.data.foreach_set('value', [1. if i in (0, 1, nr - 2, nr - 1) else 0. for i in range(nr) for _ in range(nc)])
        self.sash = SQ.Grid('ramsash', 9, 48, m, g); self.flaps = [SQ.Grid('ramfall%d' % i, 26, 60, m, g, closed=False) for i in range(2)]
        for q in self.flaps: at = q.o.data.attributes.new('hem', 'FLOAT', 'POINT'); at.data.foreach_set('value', [1. if i > 23 else 0. for i in range(26) for _ in range(60)])
    def _drape(self, t):
        X = np.array([np.array(self.B.W @ self.B._m(n)) for n in self.B.order]) @ self.inv; A = np.einsum('nb,bij->nij', self.Uw, X); self.utt.put(np.einsum('nij,nj->ni', A[:, :3, :3], self.U0) + A[:, :3, 3])
        B = self.B; H = B.B['Hips']; X = np.array(B.W @ B._m(H) @ self.R0[H].inverted()); f = lambda P: np.asarray(P) @ X[:3, :3].T + X[:3, 3]; a = np.linspace(0, 2 * math.pi, 48, endpoint=False); z = np.linspace(0, 1, 9)[:, None]; bul = np.sin(z * math.pi) * .018 + .007 * np.sin(a[None] * 7 + z * 11)
        self.sash.put(f(np.stack([(.186 + bul) * np.cos(a)[None], .055 + (.142 + bul) * np.sin(a)[None], .985 + .105 * z + 0 * bul], -1).reshape(-1, 3)))
        for i, (o, sy, wd) in enumerate(zip(self.flaps, (-1, 1), (.215, .20))):
            u, v = np.linspace(0, 1, 26)[:, None], np.linspace(-1, 1, 60)[None]; x = v * wd * (.86 + .22 * u) + .02 * math.sin(t * 1.3 + i) * u; y = .055 + sy * (np.sqrt(np.maximum(.170 ** 2 * (1 - (v * .93) ** 2), 0)) + .035 + .10 * u + .016 * np.sin(v * 26 + u * 1.2) * (.35 + u)); o.put(f(np.stack([x + 0 * y, y + 0 * x, 1.06 - .60 * u + 0 * v], -1).reshape(-1, 3)))
    def _bow(self, m):
        s = np.linspace(-1, 1, 60); P = np.stack([.22 - .30 * np.cos(s * math.pi / 2) ** .8 - .05 * np.exp(-(s / .10) ** 2) * -1 + .10 * np.abs(s) ** 6, 0 * s, s * .88], -1); a = M.tube('rambow', P, 1., m, self.g, None, False, 10, .0155 - .008 * np.abs(s)); b = M.tube('ramstring', np.stack([np.full(2, P[0, 0]), np.zeros(2), np.array([-.86, .86])], -1), .003, m, self.g, a); e = M.empty('ramBow', self.g); a.parent = e; return e
    def crouch(self, at, t, wrist, fingers=(0, -1, -.05), palm=(0, 0, 1), hz=4.6, lean=46., side='Left', curl=.14, spread=0., look=24., other=None, front=None):
        """at = the ground point between his feet; he faces -Y, on both knees (front='Left' | 'Right': that knee up); `wrist` (world) is where the open hand goes."""
        B, k = self.B, self.k; at = V(at); B.S = Matrix.Scale(k, 4); B.at(at, 0); B.begin(); X = V((1, 0, 0)); B.hips(at + V((0, .6, hz)))
        for b, w in (('Spine', .4), ('Spine1', .33), ('Spine2', .27)): B.turn(b, X, math.radians(lean) * w)
        sc = lambda L: tuple(x * k for x in L); keep = (dict(B.L), dict(B.LL)); B.L = {s: sc(v) for s, v in B.L.items()}; B.LL = {s: sc(v) for s, v in B.LL.items()}
        fs = 1 if front == 'Left' else -1
        if front is None: [B.leg(q, at + V((x * 1.1, 4.3, .9)), at + V((x * 2.6, -30, -6)), None) for q, x in (('Left', 1), ('Right', -1))]
        else:
            bk = 'Right' if front == 'Left' else 'Left'; B.leg(front, at + V((fs * 2.1, -1.6, 1.0)), at + V((fs * 9., -30, 12)), None); B.leg(bk, at + V((-fs * 1.4, 3.6, .9)), at + V((-fs * 1.8, -9, -14)), None)
        o = 'Right' if side == 'Left' else 'Left'; sg = 1 if side == 'Left' else -1; pole = B.pos(side + 'Arm') + V((sg * 9, 4, -1)); B._limb(side + 'Arm', side + 'ForeArm', side + 'Hand', B.L[side], V(wrist), pole); hd = side + 'Hand'; B.aim(hd, hd + 'Middle1', B.pos(hd) + V(fingers).normalized()); ax = (B.pos(hd + 'Middle1') - B.pos(hd)).normalized(); n0 = B.palm(side); n0 = (n0 - ax * n0.dot(ax)).normalized(); w0 = V(palm); w0 = (w0 - ax * w0.dot(ax)).normalized(); ang = math.atan2(n0.cross(w0).dot(ax), n0.dot(w0))
        B.turn(side + 'Arm', (B.pos(side + 'ForeArm') - B.pos(side + 'Arm')).normalized(), ang * .22); B.turn(side + 'ForeArm', (B.pos(hd) - B.pos(side + 'ForeArm')).normalized(), ang * .45); B.arm(side, V(wrist), pole, V(fingers), V(palm), curl, spread=spread)      # the roll is shared by the whole arm, or the wrist pinches
        if other: B.arm(o, V(other[0]), B.pos(o + 'Arm') + V((-sg * 9, 2, 0)), V(other[1]), V(other[2]), other[3])
        else: kn = B.pos(o + 'Leg'); B.arm(o, kn + V((0, -.2, 1.1)), kn + V((-sg * 9, 0, 6)), V((0, -1, -.5)), V((0, -.2, -1)), .25)
        B.L, B.LL = keep; B.turn('Neck', X, math.radians(-look * .3)); B.apply(); hb = B.W @ B._m(B.B['Head']); H = hb @ self.R0[B.B['Head']].inverted(); R = H.to_3x3().normalized(); self.head.rotation_mode = 'QUATERNION'; self.head.location = hb.translation; self.head.rotation_quaternion = R.to_quaternion(); self.head.scale = (k, k, k)
        self._drape(t); w = B.pos(side + 'HandMiddle1'); q = self.m.node_tree.nodes['wrist']; [setattr(q.inputs[i], 'default_value', w[i]) for i in range(3)]; hc = hb.translation + R @ V((0, -.03 * k, .10 * k)); q = self.m.node_tree.nodes['headc']; [setattr(q.inputs[i], 'default_value', hc[i]) for i in range(3)]
        s2 = B.W @ B._m(B.B['Spine2']); S2 = (s2 @ self.R0[B.B['Spine2']].inverted()).to_3x3().normalized(); self.bow.rotation_mode = 'QUATERNION'; self.bow.location = s2.translation + S2 @ V((-1.9, 1.6, 1.2)); self.bow.rotation_quaternion = (S2 @ Matrix.Rotation(-.42, 3, 'Y') @ Matrix.Rotation(.5, 3, 'Z')).to_quaternion(); self.bow.scale = (k, k, k); return w
