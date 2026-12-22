# rk/surasa.py: Surasa, mother of the serpents, in the terrible form she took to test Hanuman (Valmiki, Sundara 1.146-167: a vast
# mouth, fearful tusks, red-brown eyes, a long tongue, "like hell"). Sculpted as a distance field (numpy) and meshed by OpenVDB, with
# one jaw bone: maw.jaw(t, k), k = 0 shut, 1 wide open. Built at the origin facing -Y, about 2.4 units wide at the hood 3.6;
# parent or scale maw.root. The cobra hood is our design (she is the nagas' mother), not the text.
import bpy, math, random
import numpy as np
from mathutils import Vector, noise
from . import core, mats
from .core import K
V = Vector
HINGE = V((0, .55, .02)); SHUT = 40.                    # the jaw's hinge, and the degrees between open and shut


def _fbm(P, s, seed, oct_=4, ridged=False):
    """Fractal value noise on numpy arrays (sculpting detail)."""
    out = 0; amp = .5; rs = np.random.RandomState(seed)
    for _ in range(oct_):
        T = rs.rand(32, 32, 32).astype(np.float32); q = [np.asarray(c) * s + 7.3 for c in P]; i = [np.floor(c).astype(int) for c in q]; f = [(c - j) for c, j in zip(q, i)]; f = [u * u * (3 - 2 * u) for u in f]; v = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): v = v + T[(i[0] + a) % 32, (i[1] + b) % 32, (i[2] + c) % 32] * (f[0] if a else 1 - f[0]) * (f[1] if b else 1 - f[1]) * (f[2] if c else 1 - f[2])
        out = out + amp * (1 - np.abs(2 * v - 1) if ridged else v); amp *= .5; s *= 2.03
    return out


def _sdf(P):
    x, y, z = P; ax = np.sqrt(x * x + 1e-5)
    def ell(c, r):
        q = ((ax - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]); k0 = np.sqrt(sum(a * a for a in q)); k1 = np.sqrt(sum((a / b) ** 2 for a, b in zip(q, r))); return k0 * (k0 - 1) / np.maximum(k1, 1e-5)
    def cap(a, b, ra, rb=None):
        rb = ra if rb is None else rb; a = np.array(a); d = np.array(b) - a; pa = (ax - a[0], y - a[1], z - a[2]); h = np.clip(sum(p * q for p, q in zip(pa, d)) / d.dot(d), 0, 1)
        return np.sqrt(sum((p - q * h) ** 2 for p, q in zip(pa, d))) - (ra + (rb - ra) * h)
    def U(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
    def S(a, b, k): return -U(-a, b, k)
    d = ell((0, .25, .70), (.76, .96, .80))                                 # skull
    d = U(d, ell((0, -.10, -.90), (.62, .92, .22)), .22); d = U(d, cap((0, -.70, -.92), (0, -.98, -1.02), .16, .07), .14)   # a sharp chin                    # jaw
    d = U(d, cap((.62, .30, .35), (.64, .12, -.72), .20, .15), .16)         # the muscle at the jaw's hinge
    d = U(d, cap((.10, -.80, .90), (.66, -.46, 1.16), .12, .05), .26)       # brow, inner end low
    d = U(d, cap((.50, -.60, .46), (.80, -.02, .58), .10, .07), .07)        # cheekbone
    d = U(d, ell((0, -.74, .66), (.11, .16, .13)), .10)                     # a flat snake's nose
    d = U(d, cap((0, -.70, .78), (0, -.45, 1.22), .09, .06), .12)
    d = U(d, ell((0, -.12, -.10), (.74, .66, .86)), .14)                    # cheeks: a closed wall round the mouth
    lip = np.sqrt((np.sqrt((ax / .66) ** 2 + ((z + .12) / .66) ** 2) - 1) ** 2 * .42 + (y + .62 - .30 * ax * ax) ** 2) - .068
    d = U(d, lip, .06)
    d = U(d, cap((0, .55, -.45), (0, 1.0, -3.2), .74, .95), .35)            # neck
    hood = ell((0, 1.0, -.15), (2.35, .17, 2.25)); ribs = .022 * np.cos(np.arctan2(z + 2.2, ax) * 46); d = U(d, hood + ribs, .28)
    folds = np.sqrt((ax / .66) ** 2 + ((z + .12) / .66) ** 2); d = d + .016 * np.sin(folds * 46) * np.exp(-((folds - 1.38) / .22) ** 2) * (y < .1)   # skin folds round the lips
    near = np.abs(d) < .25; n1 = np.zeros_like(d); Q = [np.broadcast_to(c, d.shape)[near] for c in (x, y * 1.0, z)]
    n1[near] = .085 * (_fbm(Q, 3.2, 1, 4, True) - .62) + .030 * (_fbm(Q, 11., 2, 3, True) - .55); d = d - n1
    cav = np.minimum(ell((0, -.35, -.12), (.56, 1.05, .56)), U(cap((0, .3, -.12), (0, 1.0, -.55), .34, .27), cap((0, 1.0, -.55), (0, 1.05, -3.2), .27), .1))
    cav = cav + .018 * np.sin(y * 24 + 2 * z) * (y > .05)                   # rings down the gullet
    d = S(d, cav, .07); d = S(d, ell((.31, -.74, .84), (.20, .34, .150)), .07); d = S(d, ell((.80, -.42, .10), (.17, .34, .26)), .12); d = S(d, ell((.72, -.30, 1.10), (.12, .3, .16)), .12)   # hollow sockets, cheeks and temples; d = S(d, ell((.05, -.92, .62), (.032, .12, .055)), .02)
    return d, cav


def _hide():
    """Wet, scaled, sea-dark hide; the mouth's flesh by the 'flesh' attribute."""
    m = bpy.data.materials.new('hide'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); at = N.new('ShaderNodeAttribute'); at.attribute_name = 'flesh'
    def nz(s, d=8):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = d; L.new(tc.outputs['Object'], n.inputs['Vector']); return n.outputs['Fac']
    def ramp(f, stops):
        r = N.new('ShaderNodeValToRGB'); L.new(f, r.inputs[0]); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for q, (a, c) in zip(e, stops): q.position = a; q.color = (*c, 1)
        return r.outputs[0]
    skin = ramp(nz(2.6), [(.30, (.030, .040, .042)), (.50, (.120, .140, .130)), (.72, (.240, .245, .205))]); fl = ramp(nz(4.), [(.3, (.16, .010, .012)), (.7, (.46, .060, .045))])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(at.outputs['Fac'], mx.inputs[0]); dk = N.new('ShaderNodeAttribute'); dk.attribute_name = 'dark'; dm = N.new('ShaderNodeMix'); dm.data_type = 'RGBA'; L.new(dk.outputs['Fac'], dm.inputs[0]); L.new(skin, dm.inputs[6]); dm.inputs[7].default_value = (.004, .004, .005, 1); L.new(dm.outputs[2], mx.inputs[6]); L.new(fl, mx.inputs[7]); L.new(mx.outputs[2], p.inputs['Base Color'])
    vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 44; L.new(tc.outputs['Object'], vo.inputs['Vector'])
    b1 = N.new('ShaderNodeBump'); b1.inputs['Distance'].default_value = .022; L.new(vo.outputs['Distance'], b1.inputs['Height']); b1.invert = True
    iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1.; L.new(at.outputs['Fac'], iv.inputs[1]); ml = N.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = .75; L.new(iv.outputs[0], ml.inputs[0]); L.new(ml.outputs[0], b1.inputs['Strength'])
    b2 = N.new('ShaderNodeBump'); b2.inputs['Distance'].default_value = .05; b2.inputs['Strength'].default_value = .6; L.new(nz(9., 10), b2.inputs['Height']); L.new(b1.outputs[0], b2.inputs['Normal']); L.new(b2.outputs[0], p.inputs['Normal'])
    rr = N.new('ShaderNodeMapRange'); L.new(nz(6.), rr.inputs[0]); rr.inputs[1].default_value = .3; rr.inputs[2].default_value = .7; rr.inputs[3].default_value = .36; rr.inputs[4].default_value = .74; L.new(rr.outputs[0], p.inputs['Roughness'])
    return m


def _tongue_mat():
    m = bpy.data.materials.new('tongue'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']; p.inputs['Roughness'].default_value = .34; tc = N.new('ShaderNodeTexCoord')
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 5; n.inputs['Detail'].default_value = 8; L.new(tc.outputs['Object'], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); L.new(n.outputs['Fac'], r.inputs[0])
    r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = (.07, .008, .014, 1); r.color_ramp.elements[1].position = .7; r.color_ramp.elements[1].color = (.30, .040, .045, 1); L.new(r.outputs[0], p.inputs['Base Color'])
    v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 60; L.new(tc.outputs['Object'], v.inputs['Vector']); b = N.new('ShaderNodeBump'); b.invert = True; b.inputs['Strength'].default_value = .7; b.inputs['Distance'].default_value = .012; L.new(v.outputs['Distance'], b.inputs['Height'])
    b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .5; b2.inputs['Distance'].default_value = .05; L.new(n.outputs['Fac'], b2.inputs['Height']); L.new(b.outputs[0], b2.inputs['Normal']); L.new(b2.outputs[0], p.inputs['Normal']); return m


class Maw:
    def __init__(self, g='surasa', vox=.018):
        import openvdb as vdb
        lo = np.array([-2.5, -1.25, -3.0]); hi = np.array([2.5, 1.45, 2.3]); n = ((hi - lo) / vox).astype(int)
        ax = [np.float32(lo[i] + vox * np.arange(n[i])) for i in range(3)]; d, _ = _sdf(np.meshgrid(*ax, indexing='ij'))
        gr = vdb.FloatGrid(1.); gr.copyFromArray(np.clip(d, -.2, .2).astype(np.float32)); pts, quads = gr.convertToQuads(isovalue=0.)
        co = lo + pts * vox; _, cav = _sdf(co.T); fle = np.clip((.075 - np.abs(cav)) / .05, 0, 1) * np.clip((-co[:, 1] * 0 + 1), 0, 1)
        me = bpy.data.meshes.new('maw'); me.from_pydata(co.tolist(), [], quads[:, ::-1].tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        a = me.attributes.new('flesh', 'FLOAT', 'POINT'); a.data.foreach_set('value', fle.astype(np.float32)); 
        X = np.abs(co[:, 0]); q = np.sqrt(((X - .31) / .25) ** 2 + ((co[:, 2] - .83) / .20) ** 2); dk = np.clip((1.12 - q) / .40, 0, 1) * (co[:, 1] < .2)
        crease = np.clip((_fbm(co.T, 4.5, 21, 4, True) - .70) / .12, 0, 1) * .85                     # black veins
        soot = np.clip((-.95 - co[:, 2]) / 1.1, 0, .92)                                                     # the neck and the hood sink into the dark
        a = me.attributes.new('dark', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.maximum.reduce([dk, crease, soot, np.clip((co[:, 1] - .55) / .4, 0, .94)]).astype(np.float32)); me.validate()
        self.skin = o = bpy.data.objects.new('maw', me); core.coll(g).objects.link(o); me.materials.append(_hide())
        self.root = bpy.data.objects.new('mawroot', None); core.coll(g).objects.link(self.root)
        # the jaw: a bone at the hinge; vertices below the mouth's middle follow it, fading out at the hinge and down the neck
        ar = bpy.data.armatures.new('jaw'); self.rig = r = bpy.data.objects.new('jaw', ar); core.coll(g).objects.link(r); r.parent = self.root
        bpy.context.view_layer.objects.active = r; bpy.ops.object.mode_set(mode='EDIT')
        for nm, h, t in (('base', V((0, .55, .5)), V((0, .55, 1.))), ('jaw', HINGE, HINGE + V((0, -1, 0)))): b = ar.edit_bones.new(nm); b.head = h; b.tail = t
        bpy.ops.object.mode_set(mode='OBJECT'); r.pose.bones['jaw'].rotation_mode = 'XYZ'
        s = lambda u: np.clip(u, 0, 1) ** 2 * (3 - 2 * np.clip(u, 0, 1))
        w = s((.12 - co[:, 2]) / .42) * s((.62 - co[:, 1]) / .75) * s((co[:, 2] + 2.0) / .8); self.w = w
        vg = o.vertex_groups.new(name='jaw'); vb = o.vertex_groups.new(name='base')
        for i, k in enumerate(np.round(w, 2)):
            if k > 0: vg.add([i], float(k), 'REPLACE')
            if k < 1: vb.add([i], float(1 - k), 'REPLACE')
        md = o.modifiers.new('jaw', 'ARMATURE'); md.object = r; o.parent = r
        self._teeth(g); self._tongue(g); self._eyes(g); self._hair(g)

    def _bone(self, o, jaw):
        o.parent = self.rig
        if jaw: vg = o.vertex_groups.new(name='jaw'); vg.add(range(len(o.data.vertices)), 1., 'REPLACE'); m = o.modifiers.new('j', 'ARMATURE'); m.object = self.rig

    def _teeth(self, g):
        import bmesh
        m = bpy.data.materials.new('teeth'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']; p.inputs['Roughness'].default_value = .32
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 7; tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); L.new(n.outputs['Fac'], r.inputs[0])
        r.color_ramp.elements[0].color = (.10, .055, .025, 1); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].color = (.66, .58, .42, 1); r.color_ramp.elements[1].position = .60; L.new(r.outputs[0], p.inputs['Base Color'])
        rnd = random.Random(5)
        for jaw in (0, 1):
            bm = bmesh.new()
            for row in (0, 1):
                cnt = 23 if row == 0 else 15
                for i in range(cnt):
                    u = (i + .5) / cnt; a = math.radians(6 + 168 * u + rnd.uniform(-2.5, 2.5)); s = -1 if jaw else 1; rx = .60 - .10 * row - .05 * jaw; X = math.cos(a); Z = math.sin(a)
                    base = V((X * rx, -.625 + .30 * X * X * .36 * (1 - row) + .20 * row + .07 * jaw, -.12 + s * Z * rx)); fang = row == 0 and i in ((6, 16) if jaw == 0 else (5, 9, 14))
                    ln = (rnd.uniform(.56, .66) if fang else rnd.uniform(.20, .42) * (.45 + .55 * Z)) * (1 if row == 0 else .6); rad = .050 if fang else rnd.uniform(.022, .032)
                    dr = V((-X * .30 + rnd.uniform(-.13, .13), rnd.uniform(-.12, .10), -s * (.55 + .5 * Z))).normalized(); prev = None; side = dr.cross(V((0, 1, 0))).normalized(); up = side.cross(dr); K_ = 9
                    for j in range(K_ + 1):
                        q = j / K_; c = base - dr * .13 + dr * (ln + .13) * q + V((0, .20 * ln * 2 * q * q, 0)); rr = rad * (1 - q) ** .72 * min(1, .55 + j * .25) + .0015
                        rg = [bm.verts.new(c + (side * math.cos(t) + up * math.sin(t)) * rr) for t in [2 * math.pi * k / 10 for k in range(10)]]
                        if prev: [bm.faces.new((prev[k], prev[(k + 1) % 10], rg[(k + 1) % 10], rg[k])) for k in range(10)]
                        prev = rg
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = core.obj_from_bm('teeth%d' % jaw, bm, m, g, smooth=True); self._bone(o, jaw)

    def _tongue(self, g):
        import bmesh
        m = _tongue_mat(); bm = bmesh.new()
        spine = [V(p) for p in ((0, .75, -.52), (0, .3, -.50), (0, -.15, -.40), (0, -.60, -.46), (0, -1.02, -.62), (0, -1.26, -1.00), (0, -1.32, -1.32))]
        def at(P, u):
            x = u * (len(P) - 1); i = min(int(x), len(P) - 2); f = x - i; g_ = lambda k: P[max(0, min(len(P) - 1, k))]; a, b, c, d = g_(i - 1), g_(i), g_(i + 1), g_(i + 2)
            return .5 * ((2 * b) + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
        def tube(P, wf, n=40):
            prev = None
            for j in range(n + 1):
                u = j / n; c = at(P, u); t = (at(P, min(1, u + .01)) - at(P, max(0, u - .01))).normalized(); nn = V((1, 0, 0)); up = t.cross(nn).normalized(); w, h = wf(u)
                rg = [bm.verts.new(c + nn * math.cos(q) * w + up * math.sin(q) * h * (1 - .5 * math.exp(-(math.cos(q) / .25) ** 2) * (math.sin(q) < 0))) for q in [2 * math.pi * k / 20 for k in range(20)]]
                if prev: [bm.faces.new((prev[k], prev[(k + 1) % 20], rg[(k + 1) % 20], rg[k])) for k in range(20)]
                prev = rg
        tube(spine, lambda u: (.25 - .15 * u ** 2, .10 - .05 * u))
        for s in (-1, 1): tube([V((s * .045, -1.30, -1.22)), V((s * .07, -1.33, -1.36)), V((s * .16, -1.36, -1.52)), V((s * .21, -1.44, -1.62))], lambda u: (.062 * (1 - u) + .006, .046 * (1 - u) + .004), 14)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); self.tongue = core.obj_from_bm('tongue', bm, m, g, smooth=True); self._bone(self.tongue, 1)

    def _eyes(self, g):
        """Red-brown eyes with a slit, that burn: K(maw.eye, 'default_value', t, strength)."""
        m = bpy.data.materials.new('eye'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']; p.inputs['Roughness'].default_value = .08
        tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
        def M(op, a, b): q = N.new('ShaderNodeMath'); q.operation = op; [L.new(v, q.inputs[i]) if hasattr(v, 'links') else setattr(q.inputs[i], 'default_value', v) for i, v in enumerate((a, b))]; return q.outputs[0]
        x2 = M('POWER', M('ABSOLUTE', sp.outputs[0], 0), 2); z2 = M('POWER', M('ABSOLUTE', sp.outputs[2], 0), 2); r = M('SQRT', M('ADD', x2, z2), 0); sl = M('SQRT', M('ADD', M('MULTIPLY', x2, 60.), z2), 0)
        cr = N.new('ShaderNodeValToRGB'); L.new(M('DIVIDE', r, .078), cr.inputs[0]); e = cr.color_ramp.elements; e[0].color = (1., .26, .02, 1); e[1].position = .62; e[1].color = (.22, .006, .002, 1); q = e.new(.70); q.color = (.02, .004, .002, 1)
        pu = M('GREATER_THAN', sl, .050); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(pu, mx.inputs[0]); mx.inputs[6].default_value = (0, 0, 0, 1); L.new(cr.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], p.inputs['Base Color']); L.new(mx.outputs[2], p.inputs['Emission Color'])
        v = N.new('ShaderNodeValue'); v.outputs[0].default_value = 5.; L.new(v.outputs[0], p.inputs['Emission Strength']); self.eye = v.outputs[0]
        for s in (-1, 1):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=.078); o = bpy.context.object; o.name = 'eye%d' % s
            for c in list(o.users_collection): c.objects.unlink(o)
            core.coll(g).objects.link(o); [setattr(f, 'use_smooth', True) for f in o.data.polygons]; o.data.materials.append(m); o.location = (s * .30, -.50, .83); o.rotation_euler = (math.radians(12), 0, math.radians(s * 6)); o.parent = self.rig

    def _hair(self, g, n=1100):
        """Wet ropes of hair from the scalp, falling over the hood and shoulders like snakes."""
        rnd = random.Random(9); cu = bpy.data.curves.new('hair', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1.; cu.bevel_resolution = 1; cu.resolution_u = 5
        for i in range(n):
            a = math.radians(rnd.uniform(-8, 188)); f = rnd.random(); X = math.cos(a); Z = math.sin(a); y0 = -.42 + .75 * f
            k = math.sqrt(max(.05, 1 - ((y0 - .25) / 1.0) ** 2)); p = V((X * .84 * k, y0, .66 + Z * .72 * k)); sg = 1 if X >= 0 else -1
            ln = rnd.uniform(1.8, 4.2); face = i % 9 == 0; v = V((X * .9 + sg * .30, .30, .16 * Z + .02)).normalized()
            if face: p = V((sg * rnd.uniform(.04, .60), -.50, 1.34 - .2 * rnd.random())); v = V((sg * rnd.uniform(.1, .7), -.75, -.1)).normalized(); ln *= .62; s = cu.splines.new('BEZIER'); m_ = 9; s.bezier_points.add(m_ - 1); ph = rnd.random() * 6; r0 = rnd.choice((.005, .008, .012, .020))
            for j, b in enumerate(s.bezier_points):
                u = j / (m_ - 1); b.co = p; b.radius = r0 * (1 - u ** 2.2) + .002; b.handle_left_type = b.handle_right_type = 'AUTO'
                w = V((math.sin(ph + u * 9), .5 * math.cos(ph * 2 + u * 8), .3 * math.cos(ph + u * 7))) * rnd.uniform(.25, .60)
                p = p + (v + w).normalized() * ln / m_; v = (v + V((sg * (.06 if not face else .02), .02 if not face else .10, -.52))).normalized()
                if face: p.y = min(p.y, -.80 - .12 * math.sin(min(1, u * 1.4) * math.pi)); continue
                q = abs(p.x) / 1.8; lim = .62 if q < 1 else -9; p.y = min(p.y, lim + .1 * f) if q < 1 else p.y
        m = mats.principled('hair', (.010, .012, .014), .34); cu.materials.append(m); o = bpy.data.objects.new('hair', cu); core.coll(g).objects.link(o); o.parent = self.rig; self.hair = o

    def jaw(self, t, k, interp='SINE'): K(self.rig.pose.bones['jaw'], 'rotation_euler', t, math.radians(SHUT * (1 - k)), interp, index=0)
    def place(self, t, loc, scale=1., rot=(0, 0, 0), interp='SINE'):
        K(self.root, 'location', t, loc, interp); K(self.root, 'scale', t, (scale,) * 3, interp); K(self.root, 'rotation_euler', t, tuple(math.radians(a) for a in rot), interp)
