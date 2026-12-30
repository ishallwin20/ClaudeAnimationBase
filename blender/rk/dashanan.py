# rk/dashanan.py: Ravana as a titan of dark flesh and burning edges (built on rk/titan.py; faces -Y, body units 1.69 tall, scaled by .at).
#   R = Dashanan(); R.pose(q) with q a dict from POSES (mix(a, b, u) blends two); R.fan(k) 0..1 spreads ten heads and twenty arms;
#   R.palm() -> where the mountain rests; R.K value sockets (rim, vein, body, mark); R.mouth(roar, snarl)
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from . import core, mats, people, titan, macro as M
from .titan import V, Titan, Head, beads, tubes, cuff, collar, resample, link, smooth, s3

HS = .985; HEAD_AT = V((0, -.0135, 1.412))     # the head's scale and where its neck joint sits on the rest body
#            hips            feet (x, y) L/R        knees out       lean   wrists x, y, z above hips   elbows     head pitch
POSES = dict(
    squat=dict(hip=(0, .07, .56), fl=(.40, -.02), fr=(-.40, -.02), kl=(1.0, -.75, .55), kr=(-1.0, -.75, .55), lean=.16, w=(.455, -.10, .660), el=(.9, .15, .1), hp=.10, kd=0., arch=.0),
    stand=dict(hip=(0, .02, .80), fl=(.30, .02), fr=(-.30, -.02), kl=(.7, -.9, .5), kr=(-.7, -.9, .5), lean=.02, w=(.420, -.05, .790), el=(.95, .10, .1), hp=.0, kd=0., arch=-.06),
    crush=dict(hip=(0, .10, .50), fl=(.40, -.20), fr=(-.34, .26), kl=(.8, -1.1, .6), kr=(-.6, -.9, -.2), lean=.24, w=(.430, -.08, .585), el=(.9, .2, -.2), hp=.10, kd=0., arch=.0),
    low=dict(hip=(0, .11, .435), fl=(.42, -.22), fr=(-.36, .28), kl=(.85, -1.1, .6), kr=(-.62, -.9, -.2), lean=.30, w=(.430, -.08, .560), el=(.9, .2, -.2), hp=.12, kd=0., arch=.0),
    kneel=dict(hip=(0, .06, .435), fl=(.26, .42), fr=(-.26, .42), kl=(.45, -.9, -.45), kr=(-.45, -.9, -.45), lean=.10, w=(.430, -.08, .600), el=(.9, .2, -.2), hp=.04, kd=1., arch=.0))


def mix(a, b, u):
    f = lambda x, y: tuple(i + (j - i) * u for i, j in zip(x, y)) if isinstance(x, tuple) else x + (y - x) * u
    return {k: f(a[k], b[k]) for k in a}


class Dashanan:
    def __init__(self, g='rav', strands=4200, extras=True, levels=2):
        self.g = g; T = self.T = Titan('rav', g, levels); self.skin, self.K = titan.rim_skin('ravskin'); self.fskin, self.FK = titan.rim_skin('ravface', face=True); T.body.data.materials.append(self.skin)
        self.gold = M.gold('ravgold', .30, (.80, .36, .09)); self.gem = M.gem_mat('ravgem', (.55, .010, .010)); self.hair, self.ember = titan.hair_mat('ravhair'); self.leather = self._leather()
        self._gear(); titan.cut(T.body, lambda c: ~((c[:, 2] > 1.462) & (np.abs(c[:, 0]) < .15)))
        self.head = Head('rh', g, self.fskin, strands, self.hair, self.gold, True, True, seed=1); r = self.head.root; r.scale = (HS,) * 3; r.location = HEAD_AT; T.hang(r, 'Head'); r.rotation_mode = 'XYZ'
        self.sides = []; self.arms = []; self._pads()
        if extras: self._heads(); self._arms()
        self.eye = [self.head.eye_k] + [h.eye_k for h in getattr(self, 'proto', [])]; self.scale = 1.; self.pose(POSES['squat']); self.fan(0)

    def _leather(self):
        m = mats.principled('leather', (.030, .013, .009), .48); n = M.NT(m); P = n('TexCoord').outputs['Object']; z = n('TexNoise', Scale=60., Detail=6., Vector=P); v = n('TexVoronoi', Scale=130., Vector=P); n.l(n.bump(n.m('ADD', z.outputs[0], v.outputs['Distance']), .35, .004), n.p.inputs['Normal']); lw = n('LayerWeight'); lw.inputs[0].default_value = .5
        n.p.inputs['Emission Color'].default_value = (1., .07, .03, 1); n.s(n.p.inputs['Emission Strength'], n.m('MULTIPLY', n.m('POWER', lw.outputs['Facing'], 4.), .8)); return m

    def _gear(self):
        T, G, J = self.T, self.gold, self.gem; hang = T.hang; self.armgear = {}
        # the great collar: three rows, a plate, a fringe of leaves; two long chains with a sun medallion
        rows = [collar(T, .105, .055), collar(T, .125, .085), collar(T, .150, .118)]
        for i, p in enumerate(rows): hang(beads('col%d' % i, resample(p, .0088), .0046 + .0006 * i, G, self.g), 'Spine2')
        q = resample(collar(T, .138, .102, lift=.008), .021); hang(beads('colgem', q, .0062, J, self.g), 'Spine2')
        p = resample(rows[2], .0125); bm = bmesh.new()
        for i, c in enumerate(p):
            h, nn = T.ray((c[0], -.6, c[2] - .016), (0, 1, 0))
            if h is None: continue
            L = .026 + .008 * (i % 2); a = V(c) + V((0, -.002, 0)); d = (h + nn * .009 - a).normalized(); t = d.cross(nn).normalized(); v = [bm.verts.new(x) for x in (a, a + d * L * .55 + t * .0042, a + d * L, a + d * L * .55 - t * .0042, a + d * L * .5 + nn * .004)]; [bm.faces.new((v[i0], v[i1], v[4])) for i0, i1 in ((0, 1), (1, 2), (2, 3), (3, 0))]
        me = bpy.data.meshes.new('fringe'); bm.to_mesh(me); bm.free(); me.materials.append(G); hang(link(bpy.data.objects.new('fringe', me), self.g), 'Spine2')
        for k, (R, d) in enumerate(((.120, .235), (.100, .300))): hang(beads('chain%d' % k, resample(collar(T, R, d, lift=.007), .0075 if k else .010), .0034 if k else .0046, G, self.g), 'Spine2')
        h, nn = T.ray((0, -.6, 1.100), (0, 1, 0)); o = core.lathe('medal', [(0, .010), (.010, .010), (.013, .006), (.020, .0075), (.024, .004), (.030, .005), (.032, 0), (0, 0)], G, self.g, segs=40, part=False); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = nn.to_track_quat('Z', 'Y'); o.location = h + nn * .004; bpy.context.view_layer.update(); hang(o, 'Spine2'); hang(beads('medgem', [h + nn * .013], .0085, J, self.g, 3), 'Spine2')
        for s in ('Left', 'Right'):
            self.armgear[s] = cuff(T, s + 'Arm', .40, .56, G, J, 'armlet' + s, 1.03) + cuff(T, s + 'Arm', .60, .66, G, J, 'armb' + s, 1.03) + cuff(T, s + 'ForeArm', .72, .95, G, J, 'cuff' + s, 1.05); cuff(T, s + 'Leg', .80, .93, G, J, 'anklet' + s, 1.05)
        # belt
        N_ = 80; prof = [(-.030, .004), (-.024, .010), (-.016, .008), (0, .012), (.016, .008), (.024, .010), (.030, .004)]; bm = bmesh.new(); R = []
        for z, h_ in prof:
            row = []
            for i in range(N_):
                a = 2 * math.pi * i / N_; d = V((math.sin(a), -math.cos(a), 0)); c = V((0, -.022, 1.000 + z)); h, _ = T.ray(c + d * .5, -d); row.append(bm.verts.new(c + d * (((h - c).length if h and (h - c).length < .20 else math.hypot(.155 * math.sin(a), .108 * math.cos(a))) + h_)))
            R.append(row)
        [bm.faces.new((R[j][i], R[j][(i + 1) % N_], R[j + 1][(i + 1) % N_], R[j + 1][i])) for j in range(len(R) - 1) for i in range(N_)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); self.beltring = [v.co.copy() for v in R[0]]; me = bpy.data.meshes.new('belt'); bm.to_mesh(me)
        pts = [v.co.copy() for r in (R[1], R[5]) for v in r]; gp = [v.co.copy() for v in R[3]][::5]; bm.free(); smooth(me); me.materials.append(G); hang(link(bpy.data.objects.new('belt', me), self.g), 'Hips'); hang(beads('beltb', pts, .0036, G, self.g, 1), 'Hips'); hang(beads('beltg', gp, .0075, J, self.g), 'Hips')
        h, nn = T.ray((0, -.6, 1.0), (0, 1, 0)); o = core.lathe('buckle', [(0, .020), (.016, .019), (.022, .012), (.034, .015), (.040, .007), (.050, .009), (.054, 0), (0, 0)], G, self.g, segs=48, part=False); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = V((0, -1, 0)).to_track_quat('Z', 'Y'); o.location = h + V((0, -.012, 0)); bpy.context.view_layer.update(); hang(o, 'Hips'); hang(beads('buckleg', [h + V((0, -.032, 0))], .013, J, self.g, 3), 'Hips')

    def _pads(self):
        """Layered leather over the shoulders with gold hems and studs, moulded on the LIFTING pose (his arms stay up)."""
        T = self.T; self.pose(POSES['stand']); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); bv = titan.BVHTree.FromObject(T.body, dg)
        for k, s in ((1, 'Left'), (-1, 'Right')):
            sh = T.pos(s + 'Arm'); ax = (T.pos(s + 'ForeArm') - sh).normalized(); up = V((0, 0, 1)); fw = V((0, -1, 0)); c = sh + ax * -.035 + V((0, 0, -.020)); pole = (up * .85 + ax * .75).normalized(); e1 = (ax - pole * ax.dot(pole)).normalized(); e2 = pole.cross(e1); studs, hems = [], []
            for lay, (b0, b1, lift) in enumerate(((.0, 1.02, .020), (.72, 1.38, .012), (1.14, 1.68, .007))):
                A_, B_ = 40, 9; W = np.zeros((B_ + 1, A_ + 1, 3)); a0 = math.radians(150)
                for j in range(B_ + 1):
                    for i in range(A_ + 1):
                        a = -a0 + 2 * a0 * i / A_; b = b0 + (b1 - b0) * j / B_; d = (pole * math.cos(b) + (e1 * math.cos(a) + e2 * math.sin(a)) * math.sin(b)).normalized(); h = bv.ray_cast(c + d * .35, -d); R = (h[0] - c).length if h[0] else .09; W[j, i] = tuple(c + d * (min(R, .150) + lift + .012 * (j / B_) ** 3))
                for _ in range(7): W[1:-1, 1:-1] = (W[:-2, 1:-1] + W[2:, 1:-1] + W[1:-1, :-2] + W[1:-1, 2:]) / 4; W[-1, 1:-1] = (W[-1, :-2] + 2 * W[-1, 1:-1] + W[-1, 2:]) / 4
                f = [(j * (A_ + 1) + i, j * (A_ + 1) + i + 1, (j + 1) * (A_ + 1) + i + 1, (j + 1) * (A_ + 1) + i) for j in range(B_) for i in range(A_)]; me = bpy.data.meshes.new('pad'); me.from_pydata(W.reshape(-1, 3).tolist(), [], f); smooth(me); me.materials.append(self.leather); o = link(bpy.data.objects.new('pad%s%d' % (s, lay), me), self.g)
                so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .006; so.offset = 0; self._stick(o, 'Spine2'); hems.append(W[-1].copy()); q = W[-2] + (W[-2] - np.array(c)) / np.linalg.norm(W[-2] - np.array(c), axis=1, keepdims=True) * .006; studs += resample(q, .0125).tolist()
            self._stick(tubes('hem' + s, hems, [.0032] * 3, self.gold, self.g), 'Spine2'); self._stick(beads('stud' + s, studs, .0034, self.gold, self.g, 1), 'Spine2')
    def _stick(self, o, bone):
        """Parent an object placed on the body as it is posed NOW."""
        T = self.T; b = T.rig.data.bones[bone]; o.parent = T.rig; o.parent_type = 'BONE'; o.parent_bone = bone; o.matrix_parent_inverse = (T.W @ T._m(bone) @ Matrix.Translation((0, b.length, 0))).inverted()

    def _heads(self):
        self.proto = []; cols = []
        for i, (r, sn) in enumerate(((1., 0.), (.25, 1.), (.75, .3))):
            g = 'ravside%d' % i; h = Head('sh%d' % i, g, self.fskin, 1500, self.hair, self.gold, True, False, seed=10 + i, levels=0 if i else 1, beard=1000, long=.30); h.mouth(r, sn); self.proto.append(h); c = core.COLL[g]; core.sc.collection.children.unlink(c); cols.append(c)
        order = [0, 1, 2, 0, 1, 2, 0, 2, 1]
        for i in range(9):
            e = bpy.data.objects.new('side%d' % i, None); e.instance_type = 'COLLECTION'; e.instance_collection = cols[order[i]]; link(e, self.g); e.rotation_mode = 'XYZ'; self.T.hang(e, 'Spine2'); self.sides.append(e)

    def _arms(self):
        """Nine more arms a side: three frozen poses, hung at the shoulder and fanned out by fan()."""
        T = self.T; T.at((0, 0, 0)); P = []
        for i, (w, el, f, pl, cu) in enumerate((((.52, -.13, 1.50), (.9, .3, -.6), (.75, -.35, .5), (0, -.2, 1), .22), ((.60, -.10, 1.40), (.7, .3, -.9), (.9, -.3, .3), (0, -.3, 1), .32), ((.56, -.18, 1.44), (.8, .4, -.7), (.6, -.6, .55), (.2, -.3, 1), .16))):
            for s, k in (('Left', 1), ('Right', -1)):
                T.begin(); T.arm(s, (w[0] * k, w[1], w[2]), (el[0] * k, el[1], el[2]), (f[0] * k, f[1], f[2]), (pl[0] * k, pl[1], pl[2]), 0.); T.fingers(s, cu, .10); T.apply(); bpy.context.view_layer.update(); J0 = V((.172 * k, .010, 1.352))
                ob = T.frozen('xarm%d%s' % (i, s), lambda c: (c[:, 0] * k > .150) & (c[:, 0] * k - .165 > (1.10 - c[:, 2]) * .33 - .045 * 0) & (c[:, 2] > .60) & ((c[:, 2] > 1.12) | (c[:, 0] * k > .235)), self.g); dg = bpy.context.evaluated_depsgraph_get(); parts = [ob]
                for q in self.armgear[s]: me = bpy.data.meshes.new_from_object(q.evaluated_get(dg)); me.transform(q.matrix_world); parts.append(link(bpy.data.objects.new('x', me), self.g))
                bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in parts]; bpy.context.view_layer.objects.active = ob; bpy.ops.object.join(); ob.data.transform(Matrix.Translation(-J0)); P.append((i, k, ob.data, J0)); core.COLL[self.g].objects.unlink(ob); bpy.data.objects.remove(ob)
        for j in range(9):
            for k in (1, -1):
                me, J0 = [(d, q) for i, kk, d, q in P if i == j % 3 and kk == k][0]; o = link(bpy.data.objects.new('arm%d%d' % (j, k), me), self.g); o.rotation_mode = 'XYZ'; T.hang(o, 'Spine2'); self.arms.append((o, j, k, J0))
        T.begin(); T.apply()

    def fan(self, k, t=0., arms=None):
        """Ten heads and twenty arms: k 0 hidden .. 1 spread. Each one arrives a little after the last."""
        a = k if arms is None else arms
        for i, e in enumerate(self.sides):
            n = i // 2 + 1; sd = 1 if i % 2 == 0 else -1                    # five to his left, four to his right, as he has ten
            u = s3(np.clip((k * 1.45 - .10 * (n - 1)) / .60, 0, 1)); u = float(u); w = .010 * math.sin(t * 2.3 + i * 1.7) * u; x = sd * (.158 * n - .006 * n * n) * u; e.hide_render = u < .02
            e.location = (x, .030 + .028 * n + .05 * (1 - u), 1.405 + .012 * n - .0085 * n * n + w); q = .50 + .42 * u - .030 * (n - 1); e.scale = (q * HS,) * 3; e.rotation_euler = (.05 * math.sin(t * 1.9 + i * 2.1) * u + .06, sd * (.030 + .045 * n) * u, -sd * -.10 * n * u + .06 * math.sin(t * 1.3 + i))
        for o, j, kk, J0 in self.arms:
            u = float(s3(np.clip((a * 1.5 - .055 * j) / .75, 0, 1))); o.hide_render = u < .02; o.location = J0 + V((0, .018 + .012 * j, -.004 * j)); ang = (.30 - .20 * j) * u + .025 * math.sin(t * 2.1 + j * 1.3 + kk) * u
            o.scale = (.35 + (.62 - .010 * j) * u,) * 3; o.rotation_euler = (.0, -kk * ang, -kk * (.10 + .05 * j) * u)

    def mouth(self, roar=0., snarl=0.): self.head.mouth(roar, snarl)
    def at(self, loc, yaw=0., scale=1.): self.T.at(loc, yaw, scale); self.scale = scale
    def pose(self, q, t=0., shake=0., look=(0, 0), roll=0.):
        """q as in POSES (body units). shake 0..1 = the strain; look = (yaw, pitch) of the head."""
        T = self.T; W = T.R; sc = T.s; P = lambda p: W @ V(p); D = lambda d: (W.to_3x3() @ V(d)).normalized(); n = lambda f, p: shake * .0035 * (math.sin(t * f + p) + math.sin(t * f * 1.73 + p * 2.1)); T.begin()
        hx = V(q['hip']) + V((n(41, 0), n(37, 1), n(47, 2))); T.hips(P(hx)); X = D((1, 0, 0)); Zv = D((0, 0, 1))
        for b, k in (('Spine', .40), ('Spine1', .35), ('Spine2', .25)): T.turn(b, X, q['lean'] * k + q['arch'] * k); T.turn(b, D((0, 1, 0)), roll * k)
        T.turn('Neck', X, q['hp'] * .4 - q['lean'] * .5 + look[1] * .4); T.turn('Head', X, q['hp'] * .6 - q['lean'] * .4 + look[1] * .6); T.turn('Neck', Zv, look[0] * .4); T.turn('Head', Zv, look[0] * .6)
        for s, k, f, kn in (('Left', 1, q['fl'], q['kl']), ('Right', -1, q['fr'], q['kr'])):
            kd = q['kd']; T.leg(s, P((f[0], f[1] + .05, .085 + .02 * kd)), P((kn[0] * 1., hx[1] + kn[1], kn[2])), None); a = P((f[0], f[1] + .05, .085)); out = V((.30 * k, -.95, -.42)) * (1 - kd) + V((.05 * k, .45, -.90)) * kd; T.aim(s + 'Foot', s + 'ToeBase', T.pos(s + 'Foot') + D(out)); 
            T.aim(s + 'ToeBase', s + 'ToeBase', T.pos(s + 'ToeBase') + D((0, -1, 0))) if False else None
            w = q['w']; T.turn(s + 'Shoulder', D((0, 1, 0)), -k * .16); wr = P((k * w[0] + n(53, 3 + k), hx[1] + w[1], hx[2] + w[2] + n(43, 5 * k))); T.arm(s, wr, P((k * q['el'][0], hx[1] + q['el'][1], hx[2] + q['el'][2])), D((k * .86, -.22, .30)), D((-.12 * k, -.10, 1)), 0.); T.fingers(s, (-.10, -.06, -.04, -.02), -.08, .05)
        T.apply(); self.q = q

    def palm(self, s='Left'): return self.T.pos(s + 'HandMiddle1')


# ------------------------------------------------------------------ the dhoti: a pleated skirt, simulated once over the acting, played back from a file
class Dhoti:
    NA, NR, LEN = 168, 54, .60
    def __init__(self, D_or_T, g='rav', path=None):
        T = self.T = D_or_T.T if hasattr(D_or_T, 'T') else D_or_T; NA, NR = self.NA, self.NR; P = np.zeros((NR, NA, 3)); pl = np.zeros((NR, NA)); a = np.arange(NA) * 2 * np.pi / NA; c = V((0, -.022, .990)); r0 = []
        for q in a: d = V((math.sin(q), -math.cos(q), 0)); h, _ = T.ray(c + d * .5, -d); r0.append((h - c).length if h and (h - c).length < .20 else math.hypot(.155 * math.sin(q), .108 * math.cos(q)))
        r0 = np.array(r0) + .012; k = 28
        for j in range(NR):
            v = j / (NR - 1); fold = np.cos(a * k + .5 * np.sin(a * 5)); rr = r0 * (1 + .95 * v ** .8) + .030 * v ** .6 + fold * .016 * min(1, v * 4); P[j] = np.stack([np.sin(a) * rr, -.022 - np.cos(a) * rr, .990 - self.LEN * v * (1 - .06 * v) + 0 * a], -1); pl[j] = .5 - .5 * fold
        self.P0 = P.reshape(-1, 3); F = [(j * NA + i, j * NA + (i + 1) % NA, (j + 1) * NA + (i + 1) % NA, (j + 1) * NA + i) for j in range(NR - 1) for i in range(NA)]; me = bpy.data.meshes.new('dhoti'); me.from_pydata(self.P0.tolist(), [], F); smooth(me); titan.attr(me, 'pl', pl.ravel()); titan.attr(me, 'vv', np.repeat(np.linspace(0, 1, NR), NA)); titan.attr(me, 'aa', np.tile(a / (2 * np.pi), NR)); self.obj = link(bpy.data.objects.new('dhoti', me), g); self.data = None
        if path: z = np.load(path); self.data, self.t0, self.fps = z['P'].astype(np.float32), float(z['t0']), float(z['fps']); self.mat(); so = self.obj.modifiers.new('ss', 'SUBSURF'); so.levels = 0; so.render_levels = 1
    def mat(self):
        m = mats.principled('dhoti', (.13, .012, .010), .55); n = M.NT(m); at = lambda q: (lambda a: (setattr(a, 'attribute_name', q), a.outputs['Fac'])[1])(n('Attribute')); pl, v, a = at('pl'), at('vv'), at('aa'); self.k = titan.value(n, 1.)
        uv = n('CombineXYZ', X=n.m('MULTIPLY', a, 62.), Y=n.m('MULTIPLY', v, 17.)); vo = n('TexVoronoi', Scale=1., Randomness=.0, Vector=uv.outputs[0]); buti = n.rng(vo.outputs['Distance'], .16, .24, 1., 0.); hem = n.m('MAXIMUM', n.rng(v, .925, .935), n.m('MULTIPLY', n.rng(v, .875, .88), n.rng(v, .895, .90, 1., 0.))); gold = n.m('MAXIMUM', buti, hem); n.l(n.mix(gold, (.13, .012, .010), (.62, .27, .06)), n.p.inputs['Base Color']); n.l(n.m('MULTIPLY', gold, .85), n.p.inputs['Metallic']); n.l(n.rng(gold, 0., 1., .62, .34), n.p.inputs['Roughness'])
        z = n('TexNoise', Scale=1., Detail=4., Vector=n('CombineXYZ', X=n.m('MULTIPLY', a, 26.), Y=n.m('MULTIPLY', v, 1.5)).outputs[0]); mol = n.m('MULTIPLY', n.m('MULTIPLY', n.m('POWER', pl, 2.2), n.rng(z.outputs[0], .47, .74)), n.rng(v, .02, .45, .15, 1.)); lw = n('LayerWeight'); lw.inputs[0].default_value = .5; ed = n.m('MULTIPLY', n.m('POWER', lw.outputs['Facing'], 5.), .5); n.p.inputs['Emission Color'].default_value = (1., .24, .045, 1); n.s(n.p.inputs['Emission Strength'], n.m('MULTIPLY', n.m('ADD', n.m('MULTIPLY', mol, 2.6), ed), self.k)); self.obj.data.materials.append(m); self.m = m; return m
    def put(self, t):
        f = np.clip((t - self.t0) * self.fps, 0, len(self.data) - 1.001); i = int(f); P = self.data[i] * (1 - (f - i)) + self.data[i + 1] * (f - i); self.obj.data.vertices.foreach_set('co', P.ravel()); self.obj.data.update()
    def bake(self, act, t0, t1, path, warm=36, sub=1):
        """act(t) poses self.T; the cloth starts from the rest body and is led into the first pose during `warm` frames."""
        T = self.T; sc = core.sc; o = self.obj; me = o.data; vg = o.vertex_groups.new(name='pin'); vg.add(list(range(self.NA * 2)), 1., 'REPLACE'); hg = o.vertex_groups.new(name='Hips'); hg.add(list(range(len(me.vertices))), 1., 'REPLACE'); md = o.modifiers.new('arm', 'ARMATURE'); md.object = T.rig
        cl = o.modifiers.new('cloth', 'CLOTH'); s = cl.settings; s.quality = 7; s.mass = .22; s.tension_stiffness = s.compression_stiffness = 14; s.shear_stiffness = 6; s.bending_stiffness = .25; s.air_damping = 1.6; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1.; cl.collision_settings.distance_min = .010; cl.collision_settings.collision_quality = 3; cl.collision_settings.use_self_collision = False
        cm = T.body.modifiers.new('col', 'COLLISION'); T.body.collision.thickness_outer = .010; T.body.collision.thickness_inner = .03; T.body.collision.cloth_friction = 6
        bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, .012)); fl = bpy.context.object; fl.modifiers.new('col', 'COLLISION'); fl.collision.thickness_outer = .010
        n = int(round((t1 - t0) * 24)) + 1; sc.frame_start, sc.frame_end = 1, warm + n; cl.point_cache.frame_start = 1; cl.point_cache.frame_end = warm + n; out = []
        for f in range(1, warm + n + 1):
            act(t0 + max(0, f - warm - 1) / 24., s3(np.clip((f - 1) / (warm * .7), 0, 1))); sc.frame_set(f)
            if f > warm:
                dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); q = np.empty(len(e.data.vertices) * 3, np.float32); e.data.vertices.foreach_get('co', q); out.append(q.reshape(-1, 3))
        X = np.stack(out); np.savez_compressed(path, P=X.astype(np.float16), t0=t0, fps=24.); print('DBG baked', path, X.shape, X.min((0, 1)), X.max((0, 1)), 'nan', np.isnan(X).any())
