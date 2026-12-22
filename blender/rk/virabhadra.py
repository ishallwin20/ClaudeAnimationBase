# rk/virabhadra.py: Virabhadra, who rose from a lock of Shiva's hair (Bhagavata 4.5.3: a vast body that touches the sky, a thousand
# arms, the colour of a raincloud, three eyes like suns, fearful teeth, hair of blazing fire, a garland of skulls, weapons raised).
# He is "born of my body" (4.5.4), so he wears Shiva's own body and face (the owner's blue_lord_shiva.glb), darkened.
#   vb = Virabhadra(); vb.root.location / .scale (1.9 units tall, feet at -.95, facing -Y); vb.pose(t, spread) per frame; vb.eye (strength)
# Also reusable: statue() (a many-part GLB as one mesh), Body (the owner's man_body.fbx on the people.Person rig, bare hands that can
# grip), Tongues (a fire of flame tongues in one mesh, moved by numpy: hair, an altar fire, a torch), weapons(), skull().
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector, Matrix, noise
from . import core, mats, people
V = Vector


def ss(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)


def statue(name, glb, g):
    """A GLB made of many pieces -> one mesh object at the origin, transforms applied."""
    bpy.ops.object.select_all(action='DESELECT'); bpy.ops.import_scene.gltf(filepath=os.path.join(core.ROOT, 'assets/glb', glb + '.glb'))
    new = list(bpy.context.selected_objects); ms = [o for o in new if o.type == 'MESH']
    for o in ms: M = o.matrix_world.copy(); o.parent = None; o.matrix_world = M
    for o in new:
        if o.type != 'MESH': bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = name
    for c in list(o.users_collection): c.objects.unlink(o)
    core.coll(g).objects.link(o); return o


class Body(people.Person):
    """man_body.fbx (Mixamo bones) with Person's posing: begin/turn/aim/arm/leg/apply. Faces -Y, about 1.87 tall."""
    def __init__(self, name='body', g='body', fbx='man_body.fbx'):
        before = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=os.path.join(core.ROOT, 'assets/glb', fbx)); new = [o for o in bpy.data.objects if o not in before]
        self.name = name; self.rig = [o for o in new if o.type == 'ARMATURE'][0]; self.rig.animation_data_clear(); c = core.coll(g); self.mesh = {}
        for o in new:
            for uc in list(o.users_collection): uc.objects.unlink(o)
            c.objects.link(o)
            if o.type == 'MESH': self.mesh[o.name.split('.')[0]] = o; [setattr(p, 'use_smooth', True) for p in o.data.polygons]
        self.root = bpy.data.objects.new(name + '_root', None); c.objects.link(self.root)
        for pb in self.rig.pose.bones: pb.matrix_basis.identity(); pb.rotation_mode = 'QUATERNION'
        bpy.context.view_layer.update(); self.W0 = self.rig.matrix_world.copy(); bones = self.rig.data.bones; self.B = {b.name.split(':')[-1]: b.name for b in bones}
        self.order = [b.name for b in bones]; self.par = {b.name: (b.parent.name if b.parent else None) for b in bones}
        self.rel = {b.name: ((b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local.copy()) for b in bones}
        self.s = 1.; self.S = Matrix(); self.at((0, 0, 0)); self.begin()
        D = lambda a, b: (self.pos(b) - self.pos(a)).length
        self.L = {s: (D(s + 'Arm', s + 'ForeArm'), D(s + 'ForeArm', s + 'Hand')) for s in ('Left', 'Right')}; self.LL = {s: (D(s + 'UpLeg', s + 'Leg'), D(s + 'Leg', s + 'Foot')) for s in ('Left', 'Right')}
        for o in new:
            if o.parent is None and o is not self.root: mw = o.matrix_world.copy(); o.parent = self.root; o.matrix_parent_inverse = Matrix(); o.matrix_basis = mw
    def turn(self, b, axis, ang):
        if b in self.B: super().turn(b, axis, ang)         # this rig has no twist bones


# ------------------------------------------------------------------ fire
def fire_mat(name='tongues', strength=1., hot=(2.3, .80, .085), mid=(1.25, .23, .010), tip=(.40, .030, .002)):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; N.remove(N['Principled BSDF'])
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'u'; r = N.new('ShaderNodeValToRGB'); L.new(at.outputs['Fac'], r.inputs[0]); e = r.color_ramp.elements
    e[0].color = (*hot, 1); e[0].position = .10; e[1].color = (*tip, 1); e[1].position = .95; q = e.new(.45); q.color = (*mid, 1)
    em = N.new('ShaderNodeEmission'); v = N.new('ShaderNodeValue'); v.outputs[0].default_value = strength; L.new(r.outputs[0], em.inputs[0]); L.new(v.outputs[0], em.inputs[1])
    tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); a = N.new('ShaderNodeValToRGB'); L.new(at.outputs['Fac'], a.inputs[0]); a.color_ramp.elements[0].position = .30; a.color_ramp.elements[0].color = (1, 1, 1, 1); a.color_ramp.elements[1].position = 1.; a.color_ramp.elements[1].color = (.0, .0, .0, 1)
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; f1 = N.new('ShaderNodeMath'); f1.operation = 'SUBTRACT'; f1.inputs[0].default_value = 1.; L.new(lw.outputs['Facing'], f1.inputs[1]); f2 = N.new('ShaderNodeMath'); f2.operation = 'MULTIPLY'; f2.inputs[1].default_value = 1.15; f2.use_clamp = True; L.new(f1.outputs[0], f2.inputs[0]); f3 = N.new('ShaderNodeMath'); f3.operation = 'MULTIPLY'; L.new(f2.outputs[0], f3.inputs[0]); L.new(a.outputs[0], f3.inputs[1]); L.new(f3.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N['Material Output'].inputs[0])
    m.surface_render_method = 'DITHERED'; return m, v.outputs[0]


class Tongues:
    """n flame tongues: roots P (n,3), directions D (n,3), lengths, widths. update(t) makes them lick upwards (world +Z)."""
    def __init__(self, name, P, D, ln, wd, g, rise=1., wave=.16, seed=0, rings=13, sides=6, mat=None, speed=2.4, root=.4):
        self.P, self.D, self.ln, self.wd = (np.asarray(a, np.float32) for a in (P, D, ln, wd)); self.k = (rise, wave, speed); self.root0 = root; n = len(self.P); self.R, self.Sd = rings, sides
        rs = np.random.RandomState(seed); self.ph = rs.rand(n, 3).astype(np.float32) * 6.283; self.u = np.linspace(0, 1, rings, dtype=np.float32)
        f = [(i * rings * sides + j * sides + k, i * rings * sides + j * sides + (k + 1) % sides, i * rings * sides + (j + 1) * sides + (k + 1) % sides, i * rings * sides + (j + 1) * sides + k) for i in range(n) for j in range(rings - 1) for k in range(sides)]
        me = bpy.data.meshes.new(name); me.from_pydata([(0, 0, 0)] * (n * rings * sides), [], f); a = me.attributes.new('u', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.tile(np.repeat(self.u, sides), n)); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        self.obj = bpy.data.objects.new(name, me); core.coll(g).objects.link(self.obj); self.obj.visible_shadow = False
        if mat is None: mat, self.power = fire_mat(name)
        me.materials.append(mat); self.update(0)
    def update(self, t, k=1.):
        rise, wave, sp = self.k; u = self.u[None, :, None]; ln = (self.ln * k * (1 + .22 * np.sin(t * sp * 2.1 + self.ph[:, 0])))[:, None, None]; up = np.array([0, 0, 1], np.float32)
        C = self.P[:, None] + self.D[:, None] * ln * (u - .45 * u * u) + up * ln * rise * u * u * .75
        w = wave * ln * u; q = self.ph[:, None, :]; s = t * sp * 3
        C = C + np.concatenate([w * np.sin(7 * u + q[..., :1] - s), w * .6 * np.sin(6 * u + q[..., 1:2] - s * .9), w * .3 * np.sin(8 * u + q[..., 2:] - s)], -1)
        T = np.gradient(C, axis=1); T /= np.linalg.norm(T, axis=-1, keepdims=True) + 1e-9; A = np.cross(T, np.array([.13, 1., .07], np.float32)); A /= np.linalg.norm(A, axis=-1, keepdims=True) + 1e-9; B = np.cross(T, A)
        prof = (np.sin(np.pi * np.clip(u * .80 + .16, 0, 1)) ** 1.1) * (1 - u ** 3) * np.clip(u * 9 + self.root0, 0, 1); r = self.wd[:, None, None] * prof
        th = np.linspace(0, 2 * np.pi, self.Sd, endpoint=False, dtype=np.float32)[None, None, :, None]; X = C[:, :, None] + (A[:, :, None] * np.cos(th) + B[:, :, None] * np.sin(th) * .55) * r[:, :, None]
        self.obj.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); self.obj.data.update()


# ------------------------------------------------------------------ a skull, and the weapons
def skull(mat, vox=.035):
    """A human skull (no jaw) about 2 tall, facing -Y, by a small distance field."""
    import openvdb as vdb
    lo = np.array([-1.1, -1.35, -1.25]); n = (np.array([2.2, 2.6, 2.5]) / vox).astype(int); x, y, z = np.meshgrid(*[np.float32(lo[i] + vox * np.arange(n[i])) for i in range(3)], indexing='ij'); ax = np.sqrt(x * x + 1e-5)
    E = lambda c, r: (np.sqrt(((ax - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((z - c[2]) / r[2]) ** 2) - 1) * min(r)
    U = lambda a, b, k: np.minimum(a, b) - k * np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k * k)
    d = U(E((0, .10, .30), (.80, 1.0, .78)), E((0, -.48, -.42), (.50, .48, .60)), .25); d = U(d, E((.52, -.52, -.12), (.20, .34, .13)), .12)
    for h in (E((.31, -1.0, .02), (.22, .42, .20)), E((.04, -1.02, -.36), (.10, .30, .16))): d = np.maximum(d, -h)
    teeth = np.where((z < -.72) & (y < -.3), .05 * np.abs(np.sin(x * 26)), 0); d = np.maximum(d + teeth, -(z + 1.0))
    gr = vdb.FloatGrid(1.); gr.copyFromArray(np.clip(d, -.2, .2).astype(np.float32)); p, q = gr.convertToQuads(isovalue=0.); me = bpy.data.meshes.new('skull'); me.from_pydata((lo + p * vox).tolist(), [], q[:, ::-1].tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mat); return me


def weapons(steel, gold):
    """Weapon meshes with the grip at the origin, pointing along +Z: name -> mesh (sizes for a 1.9-unit body)."""
    out = {}
    def fin(name, bm, k=None):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(steel); me.materials.append(gold)
        if k: [setattr(p, 'material_index', 1) for p in me.polygons if k(p.center)]
        out[name] = me
    def tube(bm, pts, s=8):
        prev = None
        for j, (c, r) in enumerate(pts):
            t = (V(pts[min(j + 1, len(pts) - 1)][0]) - V(pts[max(j - 1, 0)][0])).normalized(); a = t.cross(V((.05, 1, .02))).normalized(); b = t.cross(a); rg = [bm.verts.new(V(c) + (a * math.cos(q) + b * math.sin(q)) * r) for q in [2 * math.pi * i / s for i in range(s)]]
            if prev: [bm.faces.new((prev[i], prev[(i + 1) % s], rg[(i + 1) % s], rg[i])) for i in range(s)]
            prev = rg
    def plate(bm, outl, th):
        a = [bm.verts.new((x, -th, z)) for x, z in outl]; b = [bm.verts.new((x, th, z)) for x, z in outl]; n = len(outl); bm.faces.new(a); bm.faces.new(b[::-1]); [bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n])) for i in range(n)]
    bm = bmesh.new(); L_ = [(-.030 + .05 * (u ** 2), .09 + .62 * u) for u in [i / 10 for i in range(11)]]; R_ = [(.030 + .05 * u ** 2 + .035 * math.sin(u * math.pi) - .075 * max(0, u - .8) * 5 * .3, .09 + .60 * u) for u in [i / 10 for i in range(11)]]
    plate(bm, L_ + [(.075, .80)] + R_[::-1], .006); tube(bm, [((0, 0, -.08), .013), ((0, 0, .08), .013)]); tube(bm, [((-.07, 0, .085), .012), ((.07, 0, .085), .012)]); fin('sword', bm, lambda c: c.z < .10)
    bm = bmesh.new(); tube(bm, [((0, 0, -.62), .011), ((0, 0, .62), .011)]); tube(bm, [((0, 0, .60), .018), ((0, 0, .70), .024), ((0, 0, .80), .020), ((0, 0, .97), .001)])
    for s in (-1, 1): tube(bm, [((0, 0, .64), .016), ((s * .07, 0, .65), .017), ((s * .115, 0, .71), .018), ((s * .115, 0, .79), .016), ((s * .085, 0, .90), .001)])
    fin('trishul', bm, lambda c: .585 < c.z < .625)
    bm = bmesh.new(); tube(bm, [((0, 0, -.30), .013), ((0, 0, .50), .013)]); plate(bm, [(.012, .34), (.10, .30), (.19, .22), (.215, .37), (.19, .52), (.10, .44), (.012, .42)], .010); fin('axe', bm, lambda c: abs(c.x) < .02)
    bm = bmesh.new(); tube(bm, [((0, 0, -.12), .014), ((0, 0, .38), .016), ((0, 0, .42), .05), ((0, 0, .47), .095), ((0, 0, .54), .115), ((0, 0, .61), .095), ((0, 0, .66), .05), ((0, 0, .72), .012), ((0, 0, .76), .001)], 24); fin('gada', bm, lambda c: True)
    bm = bmesh.new(); tube(bm, [((0, 0, -.70), .010), ((0, 0, .66), .010)]); plate(bm, [(0, .64), (.040, .72), (0, .92), (-.040, .72)], .008); fin('spear', bm)
    bm = bmesh.new(); n = 26
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + .5) / n; a2 = 2 * math.pi * (i + 1) / n; f = lambda a, r, y=0: bm.verts.new((math.cos(a) * r, y, .17 + math.sin(a) * r)); q = [f(a0, .10), f(a0, .150), f(a1, .185), f(a2, .150), f(a2, .10)]; bm.faces.new(q)
    fin('chakra', bm); return out


class Virabhadra:
    EYES = ((-.0452, .7362), (.0124, .7357)); THIRD = (-.0155, .7660); SHX = -.0155
    def __init__(self, g='vira', layers=10, seed=4, head=1.50):
        self.g = g; self.head = head; o = self.body = statue('vira', 'blue_lord_shiva', g); me = o.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[v for v in bm.verts if (v.co.z < -.78 and v.co.x > .17) or (v.co.z > .80 and v.co.x < -.088) or v.co.z > .872], context='VERTS'); bm.to_mesh(me); bm.free(); n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
        a = me.attributes.new('co0', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', co.ravel()); me.vertices.foreach_set('co', self.warp(co).ravel()); me.update()
        self.root = bpy.data.objects.new('viraroot', None); core.coll(g).objects.link(self.root); o.parent = self.root; self._skin(o.material_slots[0].material)
        self.steel = mats.principled('vsteel', (.075, .080, .090), .46, .9); self.gold = mats.principled('vgold', (.26, .13, .035), .45, .9); self.bone = mats.stone_mat('vbone', (.17, .135, .095), .8, 3., .3, .5)
        self._arms(layers, random.Random(seed)); self._hair(random.Random(seed + 1)); self._face(); self._skulls(); self.pose(0)

    def warp(self, p):
        """The head grows (he leans over us) and the shoulders widen; works on (n,3) arrays."""
        p = np.array(p, np.float32).reshape(-1, 3); s3 = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)); k = 1 + (self.head - 1) * s3((p[:, 2] - .56) / .09); c = np.array([self.SHX, -.05, .60]); q = c + (p - c) * k[:, None]
        w = 1 + .22 * s3((p[:, 2] - .05) / .35) * (1 - s3((p[:, 2] - .55) / .08)); q[:, 0] = self.SHX + (q[:, 0] - self.SHX) * w; q[:, 1] -= .05 * s3((p[:, 2] - .56) / .1); return q

    def _skin(self, m):
        N = m.node_tree.nodes; L = m.node_tree.links; p = next(x for x in N if x.type == 'BSDF_PRINCIPLED'); src = p.inputs['Base Color'].links[0].from_socket
        hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .42; hs.inputs['Value'].default_value = .26; L.new(src, hs.inputs['Color']); L.new(hs.outputs[0], p.inputs['Base Color'])
        for k in ('Metallic', 'Roughness'):
            for l in list(p.inputs[k].links): L.remove(l)
        p.inputs['Metallic'].default_value = 0; p.inputs['Roughness'].default_value = .50
        at = N.new('ShaderNodeAttribute'); at.attribute_name = 'co0'; sp = N.new('ShaderNodeSeparateXYZ'); L.new(at.outputs['Vector'], sp.inputs[0])
        def M(op, a, b=0., clamp=False):
            q = N.new('ShaderNodeMath'); q.operation = op; q.use_clamp = clamp
            for i, v in enumerate((a, b)):
                if isinstance(v, (int, float)): q.inputs[i].default_value = v
                else: L.new(v, q.inputs[i])
            return q.outputs[0]
        def ell(cx, cz, rx, rz, soft): ox = M('SUBTRACT', sp.outputs[0], cx); sl = 0. if rx < .004 else (-.26 if cx < self.SHX else .26); dx = M('DIVIDE', ox, rx); dz = M('DIVIDE', M('SUBTRACT', M('SUBTRACT', sp.outputs[2], cz), M('MULTIPLY', ox, sl)), rz); r = M('SQRT', M('ADD', M('MULTIPLY', dx, dx), M('MULTIPLY', dz, dz))); return M('MULTIPLY', M('SUBTRACT', 1 + soft, r), 1 / soft, True)
        fr = M('LESS_THAN', sp.outputs[1], -.13); e = None; halo = None
        for (x, z), rx, rz in ((self.EYES[0], .0105, .0040), (self.EYES[1], .0105, .0040), (self.THIRD, .0028, .0130)): a = ell(x, z, rx, rz, .35); b = ell(x, z, rx * 1.1, rz * 1.1, .8); e = a if e is None else M('MAXIMUM', e, a); halo = b if halo is None else M('MAXIMUM', halo, b)
        self.v = N.new('ShaderNodeValue'); self.v.outputs[0].default_value = 1.; self.eye = self.v.outputs[0]
        cr = N.new('ShaderNodeValToRGB'); L.new(M('MULTIPLY', M('ADD', M('MULTIPLY', e, .8), M('MULTIPLY', M('MULTIPLY', halo, halo), .2)), fr), cr.inputs[0]); q = cr.color_ramp.elements; q[0].color = (0, 0, 0, 1); q[0].position = .0; q[1].color = (1, .72, .30, 1); q[1].position = 1.; h = q.new(.2); h.color = (.55, .045, .004, 1)
        st = N.new('ShaderNodeTexNoise'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (210, 9, 12); L.new(at.outputs['Vector'], mp.inputs[0]); L.new(mp.outputs[0], st.inputs['Vector']); st.inputs['Detail'].default_value = 5; hr = M('MULTIPLY', M('SUBTRACT', sp.outputs[2], .803), 22., True); hk = M('MULTIPLY', M('MULTIPLY', hr, hr), M('MULTIPLY', M('SUBTRACT', st.outputs['Fac'], .40), 5., True)); hc = N.new('ShaderNodeVectorMath'); hc.operation = 'SCALE'; hc.inputs[0].default_value = (1.7, .36, .02); L.new(hk, hc.inputs['Scale']); es = N.new('ShaderNodeVectorMath'); es.operation = 'SCALE'; L.new(cr.outputs[0], es.inputs[0]); L.new(M('MULTIPLY', self.eye, 7.), es.inputs['Scale']); ad = N.new('ShaderNodeVectorMath'); L.new(es.outputs[0], ad.inputs[0]); L.new(hc.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = 1.

    # the arms: a few posed arm-and-weapon meshes, copied as linked objects in fans behind the shoulders
    def _arms(self, layers, rnd):
        b = Body('varm', g='varm_src'); W = weapons(self.steel, self.gold); names = ['sword', 'trishul', 'axe', 'gada', 'spear', 'chakra', None, None, None, None]; skin = mats.principled('varm', (.052, .060, .072), .52); N = skin.node_tree.nodes; L = skin.node_tree.links; tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 9; nz.inputs['Detail'].default_value = 8; L.new(tc.outputs['Object'], nz.inputs['Vector']); cr = N.new('ShaderNodeValToRGB'); L.new(nz.outputs['Fac'], cr.inputs[0]); cr.color_ramp.elements[0].position = .3; cr.color_ramp.elements[0].color = (.022, .027, .034, 1); cr.color_ramp.elements[1].position = .75; cr.color_ramp.elements[1].color = (.105, .115, .130, 1); oi = N.new('ShaderNodeObjectInfo'); mm = N.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'; mm.inputs[0].default_value = 1.; L.new(cr.outputs[0], mm.inputs[6]); L.new(oi.outputs['Color'], mm.inputs[7]); L.new(mm.outputs[2], N['Principled BSDF'].inputs['Base Color']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .012; nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 34; nz2.inputs['Detail'].default_value = 9; L.new(tc.outputs['Object'], nz2.inputs['Vector']); L.new(nz2.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], N['Principled BSDF'].inputs['Normal'])
        bones = {b.B[k] for k in b.B if k.startswith('Right') and ('Arm' in k or 'Hand' in k)}; var = []
        for i, w in enumerate(names):
            b.begin(); s = b.pos('RightArm'); bend = (.55, .25, .75, .40, .15, .65, .30, .85, .55, .10)[i]; l1, l2 = b.L['Right']; up = V((-math.cos(.15), 0, math.sin(.15))); fo = V((-math.cos(.15 + bend), -.18, math.sin(.15 + bend))).normalized(); T = s + up * l1 + fo * l2; grip = (fo + V((0, -.15, .9))).normalized()
            side = V((0, -1, 0)); b.arm('Right', T, s + up * l1 * 2 + V((0, .0, -.2)), fo, (0, -1, 0), curl=1.35 if w else (.30, .22, .28, .40), thumb=.7 if w else .15); b.apply(); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new()
            for o in b.mesh.values():                       # cut in the REST pose, outside the chest
                gi = {o.vertex_groups[k].index for k in bones if k in o.vertex_groups}; ev = o.evaluated_get(dg); tmp = bpy.data.meshes.new_from_object(ev); tmp.transform(ev.matrix_world); keep = [any(q.group in gi and q.weight > .3 for q in v.groups) and (o.matrix_world @ v.co).x < -.212 for v in o.data.vertices]; b1 = bmesh.new(); b1.from_mesh(tmp); b1.verts.ensure_lookup_table(); bmesh.ops.delete(b1, geom=[q for q, y in zip(list(b1.verts), keep) if not y], context='VERTS'); b1.to_mesh(tmp); b1.free(); bm.from_mesh(tmp)
            bmesh.ops.translate(bm, verts=bm.verts, vec=-s)
            for v in bm.verts: r = v.co.length; v.co *= 1.06; v.co.y *= 1.18; v.co.z = v.co.z                  # heavier arms
            sb = bmesh.ops.create_uvsphere(bm, u_segments=18, v_segments=12, radius=.082)                     # a round shoulder over the cut
            for v in sb['verts']: v.co = V((v.co.x * 1.15 - .040, v.co.y * .95, v.co.z * .92 - .004))
            for f in bm.faces: f.smooth = True; f.material_index = 0
            k0 = len(bm.verts); old = set(bm.faces); hand = (b.pos('RightHandMiddle1') * .75 + b.pos('RightHandMiddle2') * .25 - s) * 1.06 + V((0, -.035, 0)); wm = W[w].copy() if w else bpy.data.meshes.new('e'); wm.transform(Matrix.Translation(hand) @ grip.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(rnd.uniform(-.7, .7), 4, 'Z')); bm.from_mesh(wm); bm.faces.ensure_lookup_table()
            wf = [f for f in bm.faces if f not in old]                  # (bmesh reuses freed slots: new faces are not at the end)
            for f in wf: f.material_index += 1
            [setattr(f, 'smooth', w == 'gada') for f in wf]; me = bpy.data.meshes.new('varm%d' % i); bm.to_mesh(me); bm.free(); [me.materials.append(q) for q in (skin, self.steel, self.gold)]; var.append(me)
        for o in b.objs() + [b.rig, b.root]: bpy.data.objects.remove(o)
        self.arms = []
        for l in range(layers):
            cnt = 7 + int(1.3 * l); f = l / max(1, layers - 1)
            for i in range(cnt):
                for sd in (-1, 1):
                    q = (i + .5 + .32 * (l % 3 - 1) + rnd.uniform(-.12, .12)) / cnt; el = -48 + 116 * q; o = bpy.data.objects.new('varm', var[rnd.choice((6, 9, 6, 9, 9, 4, 1) if el > 34 else (0, 1, 2, 3, 4, 5, 6, 7, 8, 9))]); core.coll(self.g).objects.link(o); o.parent = self.root; o.rotation_mode = 'XYZ'; o.color = (*(1.05 - .72 * f,) * 3, 1)
                    self.arms.append((o, sd, el, l, V((self.SHX + sd * (.275 - .06 * f), .02 + .055 * l, .50 - .10 * f + .05 * math.sin(math.radians(el)))), (.70 + .22 * f) * rnd.uniform(.92, 1.08), rnd.uniform(-9, 9), rnd.random() * 6.28))

    def _hair(self, rnd):
        P, D, l, w = [], [], [], []
        for i in range(760):
            a = rnd.uniform(-1.75, 1.75); f = rnd.random() if i % 4 else rnd.random() * .14; X = math.sin(a); Z = math.cos(a); p = V((self.SHX + X * .080 * math.sqrt(max(.1, 1 - (f - .35) ** 2)), -.115 + .17 * f, .765 + .085 * max(-.7, Z))); d = V((X * 1.15, .05 + .45 * f - .10 * (f < .12), .35 + .55 * Z + .2 * rnd.random())).normalized(); q = self.warp([p])[0]
            P.append(q); D.append(d); big = rnd.random() ** 2; l.append((.16 + .30 * big) * (1. + .30 * max(0, Z)) * (.65 if f < .15 else 1)); w.append(.007 + .017 * big)
        self.hair = Tongues('vhair', P, D, l, w, self.g, rise=.95, wave=.13, seed=3); self.hair.obj.parent = self.root

    def _face(self):
        """Fangs at the corners of the mouth, and the moustache every image of Virabhadra wears."""
        cu = bpy.data.curves.new('vfang', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 3; mu = bpy.data.curves.new('vmous', 'CURVE'); mu.dimensions = '3D'; mu.bevel_depth = 1; mu.bevel_resolution = 2; cx = -.0155; rnd = random.Random(12)
        def sp(c, pts):
            q = self.warp([p for p, _ in pts]); s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 3
            for a, x, (_, r) in zip(s.points, q, pts): a.co = (*x, 1); a.radius = r * self.head
        for s in (-1, 1):
            sp(cu, [((cx + s * .0165, -.158, .6700), .0030), ((cx + s * .0180, -.169, .6640), .0032), ((cx + s * .0190, -.173, .6560), .0022), ((cx + s * .0185, -.172, .6470), .0003)])
            for j in range(120):
                e, f, q = rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(.72, 1.06); w = lambda k: rnd.uniform(-1, 1) * k
                sp(mu, [((cx + s * .0008, -.1712 + f * .0010, .6793 + e * .0030), .00030), ((cx + s * .013 * q, -.1738 + f * .0014, .6782 + e * .0042 + w(.0008)), .00052), ((cx + s * .029 * q, -.1652 + f * .0016, .6728 + e * .0044 + w(.0010)), .00050), ((cx + s * .043 * q, -.1520 + f * .0014, .6815 + e * .0030 + w(.0014)), .00040), ((cx + s * .051 * q + w(.0015), -.1435 + f * .0012, .6985 + e * .0016 + w(.003)), .00010)])
        for c, m in ((cu, mats.principled('vfang', (.72, .62, .44), .35)), (mu, mats.principled('vmous', (.012, .011, .012), .5))): o = bpy.data.objects.new(c.name, c); c.materials.append(m); core.coll(self.g).objects.link(o); o.parent = self.root

    def _skulls(self):
        me = skull(self.bone); from mathutils.bvhtree import BVHTree
        dg = bpy.context.evaluated_depsgraph_get(); T = BVHTree.FromObject(self.body, dg)
        for r, (wx, drop, n, k) in enumerate(((.17, .50, 25, .026), (.21, .74, 33, .030))):
            for i in range(n):
                a = math.pi * (i + .5) / n; x = self.SHX - wx * math.cos(a); z = .55 - drop * math.sin(a) ** .8 * .98; h, _, _, _ = T.ray_cast(V((x, -2, z)), V((0, 1, 0))); y = (h.y if h else -.16) - k * .75
                o = bpy.data.objects.new('vskull', me); core.coll(self.g).objects.link(o); o.parent = self.root; o.location = (x, min(y, -.10), z); o.scale = (k,) * 3; o.rotation_euler = (.12, math.radians((90 - math.degrees(a)) * .35), math.sin(i * 7) * .35)

    def pose(self, t, spread=1., rise=1.):
        """The arms fan open (spread 0 = hanging behind him, 1 = open) and sway; the fire licks."""
        for o, sd, el, l, p, k, tw, ph in self.arms:
            s = ss(max(0., min(1., spread * 1.5 - .5 * (el + 48) / 128))); e = -80 + (el + 80) * s + 3.2 * math.sin(t * 1.7 + ph); a = math.radians(e - 8.6)
            o.location = p; o.scale = (-k * 1. if sd > 0 else k, k, k); o.rotation_euler = (math.radians(tw * .5), (a if sd < 0 else -a), math.radians(sd * (4 + tw * .5)))
        self.hair.update(t, rise)
