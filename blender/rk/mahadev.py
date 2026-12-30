# rk/mahadev.py: Shiva as tall as the sky, a body made of nebula and stars with an edge of white light (on rk/titan.py; faces -Y; body units 1.69 tall).
#   S = Mahadev(); S.T.at(loc, yaw, scale); S.pose(open=0..1 eyes, hand='give'|'abhaya' or 0..1, t); S.toe() = the tip of the great toe that presses the mountain
#   S.K value sockets (rim, inner, vein, low, wash, mark); S.eye_k; S.light(t, k) moves the strands of light; S.ganga(t, k) the river of light from his hair
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from . import core, mats, people, titan, macro as M
from .titan import V, Titan, beads, tubes, collar, resample, link, smooth, s3, attr, arr
EYE = (.0329, -.1218, 1.5737)


def dark_rim(name, col, rim, k, p=3.5, rough=.5, base=.0):
    """A nearly black thing whose edge catches the light of his body."""
    m = mats.principled(name, col, rough); n = M.NT(m); lw = n('LayerWeight'); lw.inputs[0].default_value = .5; v = titan.value(n, k); n.p.inputs['Emission Color'].default_value = (*rim, 1); n.s(n.p.inputs['Emission Strength'], n.m('MULTIPLY', n.m('ADD', n.m('POWER', lw.outputs['Facing'], p), base), v)); return m, v


class Mahadev:
    def __init__(self, g='shiv', levels=2, light=520):
        self.g = g; T = self.T = Titan('shv', g, levels); self.skin, self.K = titan.cosmic_skin('shvskin', mark=(0, 1.6300, -.10, 4.)); T.body.data.materials.append(self.skin); self._lids()
        self.eye_m, self.eye_k = titan.glow('shveye', (1., .68, .28), 6.)
        for s in (-1, 1): e = bpy.data.objects.new('seye', titan.M_sphere(.0124, 24)); e.location = (EYE[0] * s, EYE[1], EYE[2]); e.data.materials.append(self.eye_m); link(e, g); T.hang(e, 'Head')
        self.rud, self.rud_k = dark_rim('rudra', (.010, .010, .022), (.28, .42, 1.), .9, 2.6); self.dark, _ = dark_rim('jata', (.006, .007, .018), (.22, .34, 1.), .55, 2.4, .6, .015); self.steel, _ = dark_rim('steel', (.10, .13, .20), (.50, .68, 1.), 1.1, 2.0, .3, .02); self.steel.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .8
        self._malas(); self._jata(); self._naga(); self._skin(); self._trident(); self._light(light); self.pose()

    def _lids(self):
        """Shape key 'shut': the upper lids roll down over the eyeballs."""
        me = self.T.body.data; c = arr(me); o = self.T.body; o.shape_key_add(name='Basis'); k = o.shape_key_add(name='shut'); q = c.copy(); R = .0120
        for s in (-1, 1):
            C = np.array([EYE[0] * s, EYE[1], EYE[2]]); d = c - C; r = np.linalg.norm(d, axis=1) / R; el = np.degrees(np.arctan2(d[:, 2], -d[:, 1])); side = np.abs(d[:, 0]) / R; w = s3((1.95 - r) / .55) * (d[:, 1] < 0) * (el > 4) * s3((1.75 - side) / .5)
            e2 = np.where(el < 95, -16 + (95 + 16) * np.clip((el - 18) / 77, 0, 1) ** .9, el); a = np.radians(el + (e2 - el) * w); h = np.hypot(d[:, 1], d[:, 2]) + w * .0004; m = w > 0; q[m, 1] = C[1] - (h * np.cos(a))[m]; q[m, 2] = C[2] + (h * np.sin(a))[m]
        k.data.foreach_set('co', q.astype(np.float32).ravel()); self.shut = k

    def _malas(self):
        T = self.T; h = T.hang; g = self.g
        ring = lambda R, d, z, st, r: h(beads('mala', resample(collar(T, R, d, z, 118, lift=r * .8), st), r, self.rud, g, 2), 'Spine2')
        ring(.085, .060, 1.440, .0205, .0112); ring(.110, .135, 1.430, .0215, .0116); ring(.125, .260, 1.420, .0225, .0122); hm, _ = T.ray((0, -.6, 1.155), (0, 1, 0)); h(beads('drop', [hm + V((0, -.012, -.012)), hm + V((0, -.014, -.042))], [.0155, .012], self.rud, g, 3), 'Spine2')
        def band(bone, us, r, name):
            b = T.rig.data.bones[bone]; a, e = b.head_local, b.tail_local; ax = (e - a).normalized(); s = ax.cross(V((0, 1, .02))).normalized(); w = ax.cross(s); P = []
            for u in us:
                c = a.lerp(e, u); D = [s * math.cos(q) + w * math.sin(q) for q in [2 * math.pi * i / 48 for i in range(48)]]; rr = []
                for d in D: q, _ = T.ray(c + d * .2, -d); rr.append((q - c).length if q and (q - c).length < .13 else None)
                m = np.median([x for x in rr if x]); pts = np.array([tuple(c + d * (min(x or m, m * 1.4) + r * .75)) for d, x in zip(D, rr)]); P.append(resample(np.r_[pts, pts[:1]], r * 1.86)[:-1])
            h(beads(name, np.concatenate(P), r, self.rud, g, 2), bone)
        for s in ('Left', 'Right'): band(s + 'Arm', (.40, .475), .0112, 'arm' + s); band(s + 'ForeArm', (.80, .87, .94), .0088, 'wr' + s)
        band('RightLeg', (.905,), .0085, 'ank'); band('LeftLeg', (.905,), .0085, 'ankl')

    def _jata(self):
        """Matted locks drawn back into a high knot, the crescent on it, long locks behind the shoulders."""
        T = self.T; g = self.g; rs = np.random.RandomState(3); P, R = [], []; top = np.array([0, -.020, 1.735])
        for i in range(120):   # from the hairline up into the knot
            a = 2 * math.pi * (i + .5 * rs.rand()) / 120; d = V((math.sin(a), -math.cos(a), 0)); front = max(0, math.cos(a)); z = 1.560 + .100 * front ** .8 + .012 * rs.rand(); q, nn = T.ray(V((0, -.045, z)) + d * .3, -d)
            if q is None: continue
            p0 = np.array(q) - np.array(nn) * .004; knot = top + np.array([math.sin(a) * .030, -math.cos(a) * .030, -.030]); p1 = p0 + np.array(nn) * .022 + np.array([0, 0, .030]); p2 = knot + (p0 - top) * .28 + np.array([0, 0, -.008]); u = np.linspace(0, 1, 14)[:, None]; c = p0 * (1 - u) ** 3 + 3 * p1 * u * (1 - u) ** 2 + 3 * p2 * u * u * (1 - u) + knot * u ** 3
            for k in range(1, 13):    # keep them on the skull
                w = V(c[k]); o_ = V((0, -.045, 1.60)); dd = (w - o_).normalized(); q, _ = T.ray(o_ + dd * .4, -dd)
                if q is not None and (w - o_).length < (q - o_).length + .006: c[k] = tuple(o_ + dd * ((q - o_).length + .006))
            c += rs.randn(14, 3) * .0012; P.append(c); R.append(np.interp(np.linspace(0, 1, 14), [0, .15, 1], [.0035, .0078, .0060]))
        for k in range(7):   # the coiled knot
            n = 60; th = np.linspace(0, 2 * math.pi * 1.6, n) + k * .9; z = np.linspace(0, 1, n); rr = (.050 - .030 * z ** 1.6) * (1 + .06 * math.sin(k * 2.)); P.append(np.stack([np.sin(th) * rr, -.020 - np.cos(th) * rr, 1.700 + .112 * z + .010 * np.sin(th * 1.5 + k)], -1)); R.append(np.interp(z, [0, .5, 1], [.015, .0165, .006]))
        for i in range(90):   # long locks behind the shoulders
            s = 1 if i % 2 else -1; a = rs.rand(); p0 = np.array([s * (.030 + .050 * a), .020 + .020 * rs.rand(), 1.60 - .07 * rs.rand()]); L = .34 + .26 * rs.rand(); x1 = s * (.070 + .150 * rs.rand()); u = np.linspace(0, 1, 18)[:, None]; e = np.array([x1, .125 + .06 * rs.rand(), p0[2] - L]); m = np.array([s * (.085 + .06 * rs.rand()), .075, 1.50]); c = p0 * (1 - u) ** 2 + 2 * m * u * (1 - u) + e * u * u; c[:, 0] += .010 * np.sin(u[:, 0] * 9 + i); c[:, 1] += .006 * np.cos(u[:, 0] * 11 + i * 2); P.append(c); R.append(np.interp(np.linspace(0, 1, 18), [0, .2, 1], [.006, .0085, .0025]))
        T.hang(tubes('jata', P, R, self.dark, g, 7), 'Head')
        # crescent: a thin moon tilted on the knot
        bm = bmesh.new(); n = 40; out = []
        for i in range(n + 1): a = math.radians(-112 + 224 * i / n); w = .0135 * math.cos(math.radians(-90 + 180 * i / n)) ** .8 + 1e-5; out.append((a, w))
        r0 = .040; v = [[bm.verts.new((math.sin(a) * (r0 - w * k0), dy * (w / .0135), -math.cos(a) * (r0 - w * k0))) for a, w in out] for k0, dy in ((0, 0), (.5, -.0045), (1, 0), (.5, .0045))]
        [bm.faces.new((v[j][i], v[j][i + 1], v[(j + 1) % 4][i + 1], v[(j + 1) % 4][i])) for i in range(n) for j in range(4)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('moon'); bm.to_mesh(me); bm.free(); smooth(me); self.moon_m, self.moon_k = titan.glow('moon', (1., .82, .50), 4.5); me.materials.append(self.moon_m); o = link(bpy.data.objects.new('moon', me), g); o.location = (.034, -.100, 1.712); o.rotation_mode = 'XYZ'; o.rotation_euler = (0, math.radians(28), math.radians(10)); bpy.context.view_layer.update(); T.hang(o, 'Head')

    def _naga(self):
        """A black cobra round his neck, its hood raised over his right shoulder, gold marks alight."""
        T = self.T; g = self.g; blk, _ = dark_rim('naga', (.006, .005, .007), (.40, .45, .9), .35, 3., .32); gold, self.naga_k = titan.glow('nagagold', (1., .60, .16), 1.6)
        pts = [(.150, -.118, 1.300), (.128, -.128, 1.360), (.095, -.100, 1.425), (.085, -.030, 1.468), (.030, .042, 1.482), (-.050, .038, 1.480), (-.098, -.020, 1.452), (-.075, -.100, 1.410), (.0, -.146, 1.375), (.072, -.120, 1.405), (.100, -.040, 1.445), (.050, .060, 1.468), (-.060, .070, 1.470), (-.135, .030, 1.455), (-.165, -.020, 1.470), (-.172, -.030, 1.530), (-.166, -.034, 1.590), (-.160, -.060, 1.636), (-.158, -.096, 1.650)]
        P = np.array(pts); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; m = [M.mono(d, P[:, k]) if hasattr(M, 'mono') else None for k in range(3)] if False else None; s = np.linspace(0, d[-1], 170); C = np.stack([np.interp(s, d, P[:, k]) for k in range(3)], -1)
        for _ in range(26): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
        u = np.linspace(0, 1, len(C)); r = np.interp(u, [0, .12, .5, .80, .86, 1], [.004, .013, .0175, .0165, .013, .012]); hood = np.exp(-((u - .905) / .050) ** 2); wide = r * (1 + 3.3 * hood); thin = r * (1 - .32 * hood); T_ = np.gradient(C, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); Xd = np.array([1., 0, 0]); VV = []; S_ = 20
        head = u > .955; wide = np.where(head, np.interp(u, [.955, .975, 1], [.014, .0165, .006]), wide); thin = np.where(head, np.interp(u, [.955, .975, 1], [.010, .0110, .004]), thin); fr = []
        for i in range(len(C)):
            blend = s3(np.clip((u[i] - .78) / .08, 0, 1)); w0 = np.cross(T_[i], [.13, .31, .94]); w0 /= np.linalg.norm(w0); w1 = Xd - T_[i] * T_[i].dot(Xd); w1 /= np.linalg.norm(w1) + 1e-9; w = w0 * (1 - blend) + w1 * blend; w /= np.linalg.norm(w); b = np.cross(T_[i], w); a = np.linspace(0, 2 * np.pi, S_, endpoint=False)[:, None]; VV.append(C[i] + np.cos(a) * w * wide[i] + np.sin(a) * b * thin[i]); fr.append((w, b))
        f = [(i * S_ + k, i * S_ + (k + 1) % S_, (i + 1) * S_ + (k + 1) % S_, (i + 1) * S_ + k) for i in range(len(C) - 1) for k in range(S_)]; me = bpy.data.meshes.new('naga'); me.from_pydata(np.concatenate(VV).tolist(), [], f + [tuple(range((len(C) - 1) * S_, len(C) * S_))]); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); smooth(me); me.materials.append(blk); T.hang(link(bpy.data.objects.new('naga', me), g), 'Spine2')
        i = int(np.argmin(np.abs(u - .905))); w, b = fr[i]; b = b if b[1] < 0 else -b; up = T_[i]; c = C[i] + b * (thin[i] + .0028); L = lambda x, z: c + w * x + up * z; ring = lambda x, z, q: [L(x + q * math.cos(a), z + q * math.sin(a)) for a in np.linspace(0, 2 * np.pi, 20)]; cur = [L(x, z) for x, z in [(-.0205 + .001025 * k, .004 + .032 * math.sin(math.pi * k / 40) ** .8) for k in range(41)]]
        marks = [ring(-.0205, -.006, .0098), ring(.0205, -.006, .0098), cur]; T.hang(tubes('nagamark', marks, [.0019] * 3, gold, g, 6), 'Spine2'); hd = C[-9]; T.hang(beads('nagaeye', [hd + np.array([s * .012, -.006, .005]) for s in (-1, 1)], .0032, gold, g), 'Spine2')

    def _skin(self):
        """The tiger skin: his own hips and thighs lifted off the body, so it follows any pose."""
        T = self.T; o = T.body.copy(); o.data = T.body.data.copy(); o.shape_key_clear(); o.name = 'tiger'; link(o, self.g); titan.cut(o, lambda c: (c[:, 2] > .690 + .030 * np.sin(c[:, 0] * 40) + .02 * np.sin(c[:, 1] * 60)) & (c[:, 2] < .985 + .012 * np.sin(c[:, 0] * 25)) & (np.abs(c[:, 0]) < .23))
        me = o.data; c = arr(me); n = titan.nrm(me)
        for _ in range(3): pass
        titan.setco(me, c + n * (.012 + .005 * np.sin(c[:, 2:3] * 90 + np.sin(c[:, :1] * 30) * 2) + .010 * s3((.80 - c[:, 2:3]) / .1))); me.materials.clear(); m, _ = dark_rim('tiger', (.10, .045, .015), (.30, .40, 1.), .45, 3., .85); nt = M.NT(m); P = titan._rest(nt); mp = nt('Mapping', Vector=P); mp.inputs['Scale'].default_value = (2.2, 2.2, 9.); z = nt('TexNoise', Scale=4.2, Detail=3., Distortion=1.6, Vector=mp.outputs[0]); st = nt.rng(z.outputs[0], .50, .56); nt.l(nt.mix(st, (.12, .055, .022), (.006, .005, .008)), nt.p.inputs['Base Color']); me.materials.append(m); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .008; so.offset = 1

    def _trident(self):
        before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(core.ROOT, 'assets/glb/trident.glb')); new = [o for o in bpy.data.objects if o not in before]; ms = [o for o in new if o.type == 'MESH']; bpy.context.view_layer.update(); P = [np.array([tuple(o.matrix_world @ v.co) for v in o.data.vertices]) for o in ms]; Q = np.concatenate(P); lo, hi = Q.min(0), Q.max(0); k = 1.95 / (hi[2] - lo[2]); c = (lo + hi) / 2
        self.tri = link(bpy.data.objects.new('trishul', None), self.g)
        for o, p in zip(ms, P):
            p = (p - np.array([c[0], c[1], lo[2]])) * k; p = np.stack([p[:, 1] * 1.25, -p[:, 0] * 1.25, p[:, 2]], -1); me = bpy.data.meshes.new('tri'); me.from_pydata(p.tolist(), [], [tuple(q.vertices) for q in o.data.polygons]); smooth(me); me.materials.append(self.steel); q = link(bpy.data.objects.new('tri', me), self.g); q.parent = self.tri
        for o in new: bpy.data.objects.remove(o)
        d = core.lathe('damaru', [(0, -.050), (.040, -.050), (.043, -.046), (.040, -.042), (.012, 0), (.040, .042), (.043, .046), (.040, .050), (0, .050)], self.dark, self.g, segs=40, part=False); d.parent = self.tri; d.location = (.030, -.035, 1.40); d.rotation_euler = (0, math.radians(72), .2)

    # ---- strands of light
    def _light(self, n):
        rs = np.random.RandomState(12); self.lm, self.lk = titan.strand_light('strands', (.50, .70, 1.), 3.2, .85); s = np.where(np.arange(n) % 2, 1., -1.); a = rs.rand(n); el = np.radians(-62 + 112 * rs.rand(n)); L = (.45 + .95 * rs.rand(n) ** 1.6); y = .10 + .10 * rs.rand(n)
        self.sr = np.stack([s * (.05 + .14 * a), y, 1.02 + .50 * rs.rand(n)], -1); self.sd = np.stack([s * np.cos(el), .15 * (rs.rand(n) - .3), np.sin(el)], -1); self.sl = L; self.sp = rs.rand(n, 4) * 6.28; self.sk = 26; self.strand = M.strands('strands', np.zeros((n, self.sk, 3)) + self.sr[:, None], .0011 * (.5 + rs.rand(n)), self.lm, self.g, None, .15); self.T.hang(self.strand, 'Spine2') if False else setattr(self.strand, 'parent', self.T.root)
        m = 420; self.gr = rs.rand(m, 6); self.gm, self.gk = titan.strand_light('ganga', (.55, .76, 1.), 2.6, .42, 1.6); self.gan = M.strands('ganga', np.zeros((m, 60, 3)), .0010 * (.5 + rs.rand(m)), self.gm, self.g, None, .5); self.gan.parent = self.T.root
    def light(self, t, k=1.):
        u = np.linspace(0, 1, self.sk)[None, :, None]; p = self.sp; L = self.sl[:, None, None] * k; c = self.sr[:, None] + self.sd[:, None] * L * u; w = .050 * u ** 1.3 * L ** .5; sg = np.sign(self.sr[:, 0])[:, None]
        q = u[..., 0]; c = c + w * np.stack([np.sin(q * 7 + p[:, :1] - t * 1.6), np.cos(q * 6 + p[:, 1:2] - t * 1.2), np.sin(q * 9 + p[:, 2:3] - t * 2.0) + .5 * np.sin(q * 21 + p[:, 3:4] - t * 3.1)], -1); c[..., 2] += .20 * (q ** 2) * np.sin(p[:, 3:4]); c[..., 2] = c[..., 2]; M.strand_pos(self.strand, c)
    PATH = np.array([(.02, -.02, 1.80), (.22, .03, 1.98), (.50, .10, 2.02), (.82, .16, 1.93), (1.18, .24, 1.92), (1.60, .36, 2.06), (2.15, .55, 2.40)])
    def ganga(self, t, k=1.):
        u = np.linspace(0, 1, 60); a = np.linspace(0, 1, len(self.PATH)); C = np.stack([np.interp(u, a, self.PATH[:, j]) for j in range(3)], -1)
        for _ in range(16): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
        r = self.gr; w = .012 + .125 * u ** .9; th = r[:, :1] * 6.28 + 1.3 * u[None] * (r[:, 1:2] - .5) * 4 + t * .35; rr = np.sqrt(r[:, 2:3]) * w[None]; X = C[None] * 1. + np.stack([.25 * rr * np.cos(th), rr * np.sin(th) * .8, rr * np.cos(th)], -1); X[..., 2] += .018 * np.sin(u[None] * 14 + r[:, 3:4] * 1.5 - t * 2.4) * u[None]; X[..., 1] += .015 * np.cos(u[None] * 11 + r[:, 4:5] * 6 - t * 2.) * u[None]; e = np.clip(k * 1.05 * (.75 + .25 * r[:, 5:6]), 0, 1); self.gan.hide_render = k < .02
        i = np.clip(u[None] * e, 0, 1) * 59; i0 = np.floor(i).astype(int); i1 = np.minimum(i0 + 1, 59); f = (i - i0)[..., None]; X = np.take_along_axis(X, i0[..., None], 1) * (1 - f) + np.take_along_axis(X, i1[..., None], 1) * f; M.strand_pos(self.gan, X)

    def pose(self, open=1., hand=1., t=0., press=0., breathe=1.):
        """Lalitasana on the open sky: the left leg folded across, the right leg down, its great toe pointing. hand 0 = held out palm up, 1 = abhaya. press lowers the foot."""
        T = self.T; W = T.R; P = lambda p: W @ V(p); D = lambda d: (W.to_3x3() @ V(d)).normalized(); X = D((1, 0, 0)); b = .006 * math.sin(t * 1.4) * breathe; T.begin(); T.hips(P((0, 0, 1.0)))
        T.turn('Spine', X, -.03); T.turn('Spine2', X, -.02 - b); T.turn('Head', X, .06); T.turn('Head', D((0, 0, 1)), .03 * math.sin(t * .5))
        T.leg('Right', P((-.135, -.300, .590 - .03 * press)), P((-.20, -1.4, 1.25))); T.aim('RightFoot', 'RightToeBase', T.pos('RightFoot') + D((.02, -.56 - .1 * press, -.80))); [T.turn('RightToeBase', X, -.20) for _ in (1,)]
        T.leg('Left', P((.010, -.385, .965)), P((1.4, -.55, .95))); T.aim('LeftFoot', 'LeftToeBase', T.pos('LeftFoot') + D((-.80, -.25, -.30)))
        h = s3(hand); m = lambda a, c: tuple(p + (q - p) * h for p, q in zip(a, c)); T.arm('Right', P(m((-.350, -.430, 1.190), (-.360, -.285, 1.405))), P((-.75, .10, .95)), D(m((-.25, -.95, .05), (-.04, -.12, 1.))), D(m((.05, .05, 1.), (.05, -1., .05))), 0.); T.fingers('Right', .16 - .10 * h, -.05, .05)
        T.arm('Left', P((.545, -.150, 1.360 + b)), P((.42, .20, .80)), D((1., -.16, .12)), D((-.05, -1., .02)), 0.); T.fingers('Left', (1.15, 1.20, 1.22, 1.25), .45); T.apply(); self.shut.value = 1 - open
        H = T.pos('LeftHand'); mid = T.pos('LeftHandMiddle1'); g_ = H.lerp(mid, .92) + D((0, -1, 0)) * .030 * T.s; self.tri.matrix_world = Matrix.Translation(g_) @ W.to_quaternion().to_matrix().to_4x4() @ Matrix.Scale(T.s, 4) @ Matrix.Translation((0, 0, -.86)); return self
    def toe(self): return self.T.world('RightToeBase', (-.200, -.132, .010))
