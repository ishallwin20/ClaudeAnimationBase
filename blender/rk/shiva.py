# rk/shiva.py: Shiva, the owner's statue (lord_shiva_statue_3d_model_free.glb: angry, his hair in the wind), made able to act up close.
# The scan has no eyeballs, only a smeared texture over a dented socket: the sockets are smoothed, the smear is painted over with skin,
# and real eyes are set in (painted iris, wet highlight, lids that move). Also a third eye that opens and burns, and a mouth that
# presses its lips or smiles.   sh = Shiva(); sh.root (1.9 tall, feet on z = sh.FLOOR, faces -Y)
#   sh.face(lid=1, look=(0, 0), third=0, bite=0, smile=0, glow=0, calm=0)   per frame; calm 1 undoes the statue's scowl; lid 0 shut .. 1 open .. 1.25 wide; look in eye radii
import bpy, math
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats
from .virabhadra import statue
V = Vector
def s3(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)


class Shiva:
    CX = .0545; EYES = ((-1, .0236, .7168), (1, .0854, .7168)); THIRD = (.0545, .7500); MOUTH = (.0545, .6520); FLOOR = -.80
    def __init__(self, g='shiva', plinth=False):
        self.g = g; o = self.body = statue('shiva', 'lord_shiva_statue_3d_model_free', g); me = o.data; n = len(me.vertices)
        self.root = bpy.data.objects.new('shivaroot', None); core.coll(g).objects.link(self.root); o.parent = self.root
        co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
        # 1. smooth the sockets (the smear had been sculpted in as dents)
        w = np.zeros(n, np.float32)
        for s, x, z in self.EYES: w = np.maximum(w, s3((1.25 - np.sqrt(((co[:, 0] - x) / .020) ** 2 + ((co[:, 2] - z + .001) / .0125) ** 2)) / .5) * (co[:, 1] < -.13) * s3((z + .0105 - co[:, 2]) / .004))
        # the scan is split along its seams: smooth over welded points, or the skin tears open
        _, first, weld = np.unique(np.round(co * 2e4).astype(np.int64), axis=0, return_index=True, return_inverse=True); weld = weld.ravel(); nw = len(first); P = co[first].copy(); W = np.zeros(nw, np.float32); np.maximum.at(W, weld, w)
        ed = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get('vertices', ed); ed = weld[ed.reshape(-1, 2)]; ed = np.unique(np.sort(ed, 1), axis=0); ed = ed[(ed[:, 0] != ed[:, 1]) & ((W[ed[:, 0]] > 0) | (W[ed[:, 1]] > 0))]; deg = np.maximum(1, np.bincount(ed.ravel(), minlength=nw)).astype(np.float32); act = (np.bincount(ed.ravel(), minlength=nw) > 0)
        for _ in range(140):
            acc = np.stack([np.bincount(ed[:, 0], P[ed[:, 1], k], nw) + np.bincount(ed[:, 1], P[ed[:, 0], k], nw) for k in range(3)], 1).astype(np.float32); P += (acc / deg[:, None] - P) * (W * .6 * act)[:, None]
        for s, x, z in self.EYES: q = s3((1.15 - np.sqrt(((P[:, 0] - x) / .0150) ** 2 + ((P[:, 2] - z) / .0078) ** 2)) / .55) * (P[:, 1] < -.13); P[:, 1] += .0062 * q     # room for the eyeball
        co = np.where((w > 0)[:, None] | (np.abs(P[weld] - co).max(1) > 1e-4)[:, None], P[weld], co).astype(np.float32)
        me.vertices.foreach_set('co', co.ravel()); me.update(); self.co = co
        a = me.attributes.new('co0', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', co.ravel()); self._skin(o.material_slots[0].material); self._keys(o, co); self._eyes(); self.face()

    def _skin(self, m):
        """Camphor-white rather than salmon, and the smear round the eyes and in the third eye painted over."""
        N = m.node_tree.nodes; L = m.node_tree.links; p = next(x for x in N if x.type == 'BSDF_PRINCIPLED'); src = p.inputs['Base Color'].links[0].from_socket
        def M(op, a, b=0., c=None, clamp=False):
            q = N.new('ShaderNodeMath'); q.operation = op; q.use_clamp = clamp
            for i, v in enumerate((a, b) if c is None else (a, b, c)):
                if isinstance(v, (int, float)): q.inputs[i].default_value = v
                else: L.new(v, q.inputs[i])
            return q.outputs[0]
        def mix(f, a, b, mode='MIX'):
            x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode
            for i, v in ((0, f), (6, a), (7, b)):
                if isinstance(v, (int, float)): x.inputs[i].default_value = v
                elif isinstance(v, tuple): x.inputs[i].default_value = (*v, 1)
                else: L.new(v, x.inputs[i])
            return x.outputs[2]
        at = N.new('ShaderNodeAttribute'); at.attribute_name = 'co0'; sp = N.new('ShaderNodeSeparateXYZ'); L.new(at.outputs['Vector'], sp.inputs[0]); X, Y, Z = sp.outputs
        def ell(cx, cz, rx, rz, soft): dx = M('DIVIDE', M('SUBTRACT', X, cx), rx); dz = M('DIVIDE', M('SUBTRACT', Z, cz), rz); return M('DIVIDE', M('SUBTRACT', 1. + soft, M('SQRT', M('ADD', M('MULTIPLY', dx, dx), M('MULTIPLY', dz, dz)))), soft, clamp=True)
        front = M('LESS_THAN', Y, -.13); hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .66; hs.inputs['Value'].default_value = 1.08; L.new(src, hs.inputs['Color']); col = hs.outputs[0]
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 260; nz.inputs['Detail'].default_value = 5; L.new(at.outputs['Vector'], nz.inputs['Vector']); grain = M('MULTIPLY_ADD', nz.outputs['Fac'], .22, .89)
        sk = mix(1., (.56, .385, .31), grain, 'MULTIPLY'); eyes = None
        for s, x, z in self.EYES:
            below = M('MULTIPLY', M('SUBTRACT', z + .0098, Z), 260., clamp=True); e = M('MULTIPLY', ell(x, z - .0015, .0185, .0108, .35), below); eyes = e if eyes is None else M('MAXIMUM', eyes, e)
        shade = None
        for s, x, z in self.EYES: q = ell(x, z + .001, .0135, .0072, .75); shade = q if shade is None else M('MAXIMUM', shade, q)
        sk = mix(M('MULTIPLY', shade, .62), sk, (.085, .040, .030)); col = mix(M('MULTIPLY', eyes, front), col, sk)        # kohl-dark round the lids
        # the third eye: a clean lens with a red-gold rim; `third` opens it (white-hot)
        self.third = N.new('ShaderNodeValue'); self.third.outputs[0].default_value = 0.; tv = self.third.outputs[0]; (tx, tz) = self.THIRD
        brow = ell(tx, tz + .001, .0085, .0195, .45); prof = M('SUBTRACT', 1., M('POWER', M('DIVIDE', M('ABSOLUTE', M('SUBTRACT', Z, tz + .002)), .0150), 2.), clamp=True); lens = lambda wx: M('SUBTRACT', M('MULTIPLY', prof, wx), M('ADD', M('ABSOLUTE', M('SUBTRACT', X, tx)), .0001))
        col = mix(M('MULTIPLY', brow, front), col, mix(1., (.70, .60, .53), grain, 'MULTIPLY'))
        rim = M('MULTIPLY', lens(.0044), 1600., clamp=True); inn = M('MULTIPLY', lens(.0034), 1600., clamp=True); col = mix(M('MULTIPLY', rim, front), col, (.23, .035, .012)); col = mix(M('MULTIPLY', inn, front), col, (.70, .47, .33))
        slit = M('MULTIPLY', lens(M('ADD', M('MULTIPLY', tv, .0030), .00045)), 2200., clamp=True); col = mix(M('MULTIPLY', slit, front), col, (.10, .015, .008)); L.new(col, p.inputs['Base Color'])
        ec = mix(M('MULTIPLY', M('MULTIPLY', slit, front), M('GREATER_THAN', tv, .01)), (0., 0., 0.), (1., .42, .10)); L.new(ec, p.inputs['Emission Color']); L.new(M('MULTIPLY', tv, 14.), p.inputs['Emission Strength'])
        for l in list(p.inputs['Metallic'].links): L.remove(l)
        p.inputs['Metallic'].default_value = 0.; L.new(M('MULTIPLY_ADD', eyes, -.05, .62), p.inputs['Roughness'])
        for q in N:
            if q.type == 'NORMAL_MAP': L.new(M('SUBTRACT', 1., M('MULTIPLY', M('MAXIMUM', eyes, brow), front), clamp=True), q.inputs['Strength'])

    def _keys(self, o, co):
        o.shape_key_add(name='Basis'); mx, mz = self.MOUTH; fr = co[:, 1] < -.14; self.kb = {}
        x = co[:, 0] - mx; z = co[:, 2] - mz
        def key(nm, d): k = o.shape_key_add(name=nm); k.data.foreach_set('co', (co + d).astype(np.float32).ravel()); k.slider_max = 1.5; self.kb[nm] = k
        g = lambda ax, rx, az, rz: np.exp(-((np.abs(x) - ax) / rx) ** 2 - ((z - az) / rz) ** 2) * fr
        d = np.zeros_like(co); c = g(.0270, .0085, .000, .0085); d[:, 2] += .0052 * c; d[:, 0] += np.sign(x) * .0024 * c; d[:, 1] += .0014 * c; ch = g(.0350, .0110, .017, .012); d[:, 2] += .0022 * ch; d[:, 1] -= .0014 * ch; m = np.exp(-(x / .012) ** 2 - ((z + .003) / .007) ** 2) * fr; d[:, 2] -= .0006 * m; key('smile', d)
        d = np.zeros_like(co); lo = np.exp(-(x / .014) ** 2 - ((z + .0055) / .0050) ** 2) * fr; d[:, 2] += .0048 * lo; d[:, 1] += .0040 * lo; c = g(.0270, .0080, 0, .0080); d[:, 2] -= .0024 * c; ch = np.exp(-(x / .016) ** 2 - ((z + .022) / .010) ** 2) * fr; d[:, 2] += .0025 * ch; d[:, 1] -= .0014 * ch; key('bite', d)
        # calm: the inner ends of the brows rise, the outer ends sink, the frown between them opens
        zz = co[:, 2]; d = np.zeros_like(co); inn = np.exp(-((np.abs(x) - .0130) / .0125) ** 2 - ((zz - .7335) / .0075) ** 2) * fr; out = np.exp(-((np.abs(x) - .0430) / .0120) ** 2 - ((zz - .7400) / .0080) ** 2) * fr; mid = np.exp(-(x / .009) ** 2 - ((zz - .7290) / .008) ** 2) * fr
        d[:, 2] += .0074 * inn - .0040 * out + .0024 * mid; d[:, 1] += .0012 * mid; d[:, 0] += np.sign(x) * .0010 * inn; key('calm', d)

    # ---- the eyes: an almond window on a sphere, a painted iris, and lids as skin-coloured shells that slide over it
    R = .0150; HW = .0142
    def _curve(self, u, s, lid):
        """u -1 outer .. 1 inner corner -> (x offset outward-positive, upper z, lower z)."""
        x = -u * self.HW; k = max(0., 1 - abs(u) ** 2.2); sl = -.0022 * u                     # the inner corner sits low: a glare
        return x, sl + .0060 * k ** .75 * lid - .0030 * (1 - lid) * k, sl - .0043 * k ** .85
    def _eyes(self):
        m = bpy.data.materials.new('sh_eye'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']; p.inputs['Roughness'].default_value = .10; p.inputs['Coat Weight'].default_value = .6
        uv = N.new('ShaderNodeAttribute'); uv.attribute_name = 'e'; sp = N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs['Vector'], sp.inputs[0])
        def M(op, a, b=0.):
            q = N.new('ShaderNodeMath'); q.operation = op
            for i, v in enumerate((a, b)):
                if isinstance(v, (int, float)): q.inputs[i].default_value = v
                else: L.new(v, q.inputs[i])
            return q.outputs[0]
        r = M('SQRT', M('ADD', M('MULTIPLY', sp.outputs[0], sp.outputs[0]), M('MULTIPLY', sp.outputs[1], sp.outputs[1]))); cr = N.new('ShaderNodeValToRGB'); L.new(r, cr.inputs[0]); e = cr.color_ramp.elements
        for i, (a, c) in enumerate(((.0, (.004, .003, .003)), (.185, (.004, .003, .003)), (.215, (.085, .034, .012)), (.36, (.150, .062, .020)), (.425, (.020, .009, .006)), (.47, (.020, .009, .006)), (.52, (.66, .60, .55)), (1., (.60, .50, .46)))):
            q = e[i] if i < 2 else e.new(a); q.position = a; q.color = (*c, 1)
        ph = N.new('ShaderNodeTexNoise'); ph.inputs['Scale'].default_value = 7.; ph.inputs['Detail'].default_value = 4; an = M('ARCTAN2', sp.outputs[1], sp.outputs[0]); cx = N.new('ShaderNodeCombineXYZ'); L.new(M('MULTIPLY', an, 1.6), cx.inputs[0]); L.new(M('MULTIPLY', r, .5), cx.inputs[1]); L.new(cx.outputs[0], ph.inputs['Vector'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .55; L.new(cr.outputs[0], mx.inputs[6]); L.new(ph.outputs['Fac'], mx.inputs[7]); mg = M('MULTIPLY', M('LESS_THAN', r, .43), .9); L.new(mg, mx.inputs[0]); L.new(mx.outputs[2], p.inputs['Base Color'])
        self.glow = N.new('ShaderNodeValue'); self.glow.outputs[0].default_value = 0.; gr = N.new('ShaderNodeValToRGB'); L.new(r, gr.inputs[0]); g = gr.color_ramp.elements; g[0].position = .16; g[0].color = (0, 0, 0, 1); g[1].position = .24; g[1].color = (1, .30, .04, 1); q = g.new(.42); q.color = (.55, .07, .01, 1); q = g.new(.5); q.color = (.0, .0, .0, 1); L.new(gr.outputs[0], p.inputs['Emission Color']); L.new(self.glow.outputs[0], p.inputs['Emission Strength'])
        skin = mats.principled('sh_lid', (.36, .215, .165), .55); lash = mats.principled('sh_lash', (.010, .007, .006), .6); self.eo = []
        nu, nv = 33, 13
        for s, x, z in self.EYES:
            T = {}
            f = [(i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j) for i in range(nu - 1) for j in range(nv - 1)]
            for nm, mt in (('ball', m), ('up', skin), ('lo', skin), ('lash', lash)):
                me = bpy.data.meshes.new('sh_' + nm); me.from_pydata([(0, 0, 0)] * (nu * nv), [], f); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mt); ob = bpy.data.objects.new('sh_' + nm, me); core.coll(self.g).objects.link(ob); ob.parent = self.root; T[nm] = ob
            T['ball'].data.attributes.new('e', 'FLOAT_VECTOR', 'POINT'); self.eo.append((s, x, z, T))
        self.n = (nu, nv)
    Y0 = -.1690                                            # the front of the eyeball
    def face(self, lid=1., look=(0., 0.), third=0., bite=0., smile=0., glow=0., calm=0., apart=.05):
        nu, nv = self.n; self.kb['smile'].value = smile; self.kb['bite'].value = bite; self.kb['calm'].value = calm; self.third.outputs[0].default_value = third; self.glow.outputs[0].default_value = glow; R = self.R; cy = self.Y0 + R
        def on(ox, oz, up=0.):                              # a point on the eyeball (raised by `up`), from its x/z offset
            q = max(0., 1 - (ox * ox + oz * oz) / (R * R)); return V((ox, cy - (R + up) * math.sqrt(q), oz)) + V((ox, 0, oz)) * (up / R)
        for s, x, z, T in self.eo:
            B, U, D, H, E = [], [], [], [], []
            for i in range(nu):
                u = -1 + 2 * i / (nu - 1); ox, zu, zl = self._curve(u, s, lid); ox *= s; zu += .0022 * u * calm; zl += .0016 * u * calm                       # u = -1 is the outer corner
                k = max(0., 1 - abs(u) ** 2.2)
                for j in range(nv):
                    v = j / (nv - 1); oz = zl - .0006 + (zu - zl + .0012) * v; p = on(ox, oz); B.append(p); E += [(ox - (look[0] + s * apart) * R) / R * 1.02, (oz - .0006 - look[1] * R) / R * 1.02, 0]
                    top = .0089 - .0022 * u * (1 - calm) - .0016 * abs(u) ** 3; oz = zu + (top - zu) * v; th = .0012 * k * (1 - v) + .0010 * k * math.sin(math.pi * v); q = on(ox, zu + (top - zu) * v * .55, th); q.y += .0008 * v; U.append(V((ox, q.y - (.0004 if v < .1 else 0) + .0040 * v * v * k, oz)))
                    bot = zl - .0052 * (k ** .5) - .0006; oz = zl + (bot - zl) * v; q = on(ox, zl + (bot - zl) * v * .5, .0007 * k * (1 - v)); D.append(V((ox, q.y + .0026 * v * v, oz)))
                    a = 2 * math.pi * j / (nv - 1); r = .00050 * (k ** .5) * (1.25 if u < 0 else .9) + .00006; q = on(ox, zu, .0014); H.append(q + V((0, math.cos(a) * r, math.sin(a) * r * 1.2)))
            for nm, P in (('ball', B), ('up', U), ('lo', D), ('lash', H)):
                me = T[nm].data; me.vertices.foreach_set('co', np.array([(p.x + x, p.y, p.z + z) for p in P], np.float32).ravel()); me.update()
            T['ball'].data.attributes['e'].data.foreach_set('vector', np.array(E, np.float32))
