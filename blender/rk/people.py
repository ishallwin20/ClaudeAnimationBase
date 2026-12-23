# rk/people.py: real-looking people from the owner's rigged GLBs (assets/glb: indian_teenager, indian_woman_in_saree,
# indian_overweight_man_striped_shirt; one shared Mixamo-style skeleton), posed in WORLD space from Python every frame.
#   p = Person('mom', 'indian_woman_in_saree', height=1.6); p.at((0, 0, 0), yaw=0)       (a model faces -Y at yaw 0)
#   p.begin(); p.hips((0, -.1, .8)); p.turn('Spine1', (1,0,0), .3); p.arm('Right', target, pole, fingers, palm)
#   p.leg('Left', ankle, pole); p.head(...); p.apply()
# on_frame(fn) calls fn(t) before every frame is rendered. bare_foot() gives sculpted bare feet (Blender Studio's CC0
# human base meshes, assets/bl/feet) with skin, optional alta and a red-hot switch; payal() an anklet of bells.
import bpy, bmesh, math, os, re
from mathutils import Vector, Matrix, Quaternion
from . import core, mats
from .core import FPS

GLB = os.path.join(core.ROOT, 'assets/glb')
FEET = os.path.join(core.ROOT, 'assets/bl/feet/human_base_meshes_v1.4.1.blend')
V = Vector


def on_frame(fn):
    """fn(reel seconds) runs before each frame evaluates (poses are computed, not keyed)."""
    def h(scene, *_): fn((scene.frame_current - 1) / FPS)
    bpy.app.handlers.frame_change_pre.append(h); return h


class Person:
    def __init__(self, name, glb, height=1.65, g='people', subsurf=2):
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.join(GLB, glb + '.glb'))
        new = [o for o in bpy.data.objects if o not in before]
        self.name = name; self.rig = [o for o in new if o.type == 'ARMATURE'][0]
        self.rig.animation_data_clear()
        self.mesh = {}
        c = core.coll(g)
        for o in list(new):
            if o.type == 'MESH' and o.name.startswith('Icosphere'): bpy.data.objects.remove(o); new.remove(o); continue
            for uc in list(o.users_collection): uc.objects.unlink(o)
            c.objects.link(o)
            if o.type == 'MESH':
                key = o.material_slots[0].name.split('.')[0]; self.mesh[key] = o; o.name = name + '_' + key
                m = o.material_slots[0].material
                if m.users > 1: m = m.copy(); o.material_slots[0].material = m
                for p_ in o.data.polygons: p_.use_smooth = True
                if key.startswith('outfit'):       # weld the UV-seam splits, or a displaced cloth cracks open there
                    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(o.data); bm.free()
                if subsurf and key in ('AvatarBody',):
                    s = o.modifiers.new('ss', 'SUBSURF'); s.levels = s.render_levels = subsurf
        self.root = bpy.data.objects.new(name + '_root', None); c.objects.link(self.root)
        for pb in self.rig.pose.bones: pb.matrix_basis.identity(); pb.rotation_mode = 'QUATERNION'
        bpy.context.view_layer.update()
        self.W0 = self.rig.matrix_world.copy()
        self.B = {re.sub(r'_\d+$', '', b.name): b.name for b in self.rig.data.bones}
        bones = self.rig.data.bones
        self.order = [b.name for b in bones]      # parents come first
        self.par = {b.name: (b.parent.name if b.parent else None) for b in bones}
        self.rel = {b.name: ((b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local.copy()) for b in bones}
        # the end bones (HeadTop_End, *4) carry no weights and sit at the origin: measure the head's top on the mesh
        hm = self.mesh['AvatarHead']; dg = bpy.context.evaluated_depsgraph_get(); he = hm.evaluated_get(dg)
        top = max((he.matrix_world @ v.co).z for v in he.data.vertices)
        self.s = height / top; self.tops = [o for o in new if o.parent is None and o is not self.root]
        self.S = Matrix.Scale(self.s, 4)
        for o in self.tops:
            mw = o.matrix_world.copy(); o.parent = self.root; o.matrix_parent_inverse = Matrix(); o.matrix_basis = mw
        self.at((0, 0, 0)); self.begin()
        self._crown = self._m(self.B['Head']).inverted() @ (self.Wi @ V((0, self.pos('Head').y, height)))
        self.L = {s: ((self.pos(s + 'ForeArm') - self.pos(s + 'Arm')).length, (self.pos(s + 'Hand') - self.pos(s + 'ForeArm')).length) for s in ('Left', 'Right')}
        self.LL = {s: ((self.pos(s + 'Leg') - self.pos(s + 'UpLeg')).length, (self.pos(s + 'Foot') - self.pos(s + 'Leg')).length) for s in ('Left', 'Right')}

    def only(self, key, bones, name):
        """A copy of a mesh keeping only the vertices carried mostly by these bones (sleeves for a point-of-view shot)."""
        o = self.mesh[key].copy(); o.data = o.data.copy(); o.name = self.name + '_' + name
        self.mesh[key].users_collection[0].objects.link(o)
        idx = {o.vertex_groups[self.B[b]].index for b in bones if self.B[b] in o.vertex_groups}
        bm = bmesh.new(); bm.from_mesh(o.data); dl = bm.verts.layers.deform.active
        dead = [v for v in bm.verts if sum(w for g, w in v[dl].items() if g in idx) < .6]
        bmesh.ops.delete(bm, geom=dead, context='VERTS'); bm.to_mesh(o.data); bm.free(); return o

    def objs(self): return list(self.mesh.values())

    def at(self, loc, yaw=0.):
        """Stand at loc, turned by yaw degrees (0 = facing -Y)."""
        self.R = Matrix.Translation(V(loc)) @ Matrix.Rotation(math.radians(yaw), 4, 'Z') @ self.S
        self.root.matrix_world = self.R; self.W = self.R @ self.W0; self.Wi = self.W.inverted()

    def lie(self, loc, yaw=0.):
        """Lie on the back with the heels' end at loc, face up; the head points to +Y (north) at yaw 0, turned by yaw degrees."""
        self.R = Matrix.Translation(V(loc)) @ Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Rotation(math.radians(-90), 4, 'X') @ self.S
        self.root.matrix_world = self.R; self.W = self.R @ self.W0; self.Wi = self.W.inverted()

    # ---- forward kinematics in world space
    def begin(self): self.basis = {n: Matrix() for n in self.order}; self._c = {}
    def _m(self, n):
        if n not in self._c:
            p = self.par[n]; self._c[n] = (self._m(p) if p else Matrix()) @ self.rel[n] @ self.basis[n]
        return self._c[n]
    def pos(self, b): return self.W @ self._m(self.B[b]).translation
    def crown(self): return self.W @ (self._m(self.B['Head']) @ self._crown)
    def spin(self, b, q):
        """Rotate bone b about its own head by the world-space quaternion q (its children follow)."""
        n = self.B[b]; wr = self.W.to_quaternion(); qa = wr.inverted() @ q @ wr
        m = self._m(n); rot = Matrix.Translation(m.translation) @ qa.to_matrix().to_4x4() @ Matrix.Translation(-m.translation)
        p = self.par[n]; self.basis[n] = ((self._m(p) if p else Matrix()) @ self.rel[n]).inverted() @ (rot @ m); self._c = {}
    def turn(self, b, axis, ang): self.spin(b, Quaternion(V(axis).normalized(), ang))
    def aim(self, b, child, target):
        h = self.pos(b); a = (self.pos(child) - h).normalized(); d = (V(target) - h).normalized()
        self.spin(b, a.rotation_difference(d))
    def hips(self, p):
        """Move the hips (and all of the body) so the hip joint sits at world point p."""
        n = self.B['Hips']; m = self._m(n); d = self.Wi.to_3x3() @ (V(p) - self.pos('Hips'))
        q = self.par[n]; self.basis[n] = ((self._m(q) if q else Matrix()) @ self.rel[n]).inverted() @ (Matrix.Translation(d) @ m); self._c = {}

    def _limb(self, a, b, c, L, T, pole):
        s = self.pos(a); l1, l2 = L; d_ = V(T) - s; d = min(d_.length, (l1 + l2) * .998); u = d_.normalized()
        x = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(0, l1 * l1 - x * x))
        pv = V(pole) - s; pv = (pv - u * pv.dot(u)).normalized()
        self.aim(a, b, s + u * x + pv * h); self.aim(b, c, s + u * d)

    def arm(self, side, T, pole, fingers=None, palm=None, curl=.12, thumb=0., spread=0.):
        """Reach the wrist to T; the elbow leans to `pole`; fingers = the way the hand points, palm = the way it faces."""
        self._limb(side + 'Arm', side + 'ForeArm', side + 'Hand', self.L[side], T, pole)
        H = side + 'Hand'
        if fingers is not None:
            h = self.pos(H); self.aim(H, H + 'Middle1', h + V(fingers).normalized())
        if palm is not None:
            ax = (self.pos(H + 'Middle1') - self.pos(H)).normalized()
            n = self.palm(side); w = V(palm); n = (n - ax * n.dot(ax)).normalized(); w = (w - ax * w.dot(ax)).normalized()
            ang = math.atan2(n.cross(w).dot(ax), n.dot(w))
            fa = (self.pos(H) - self.pos(side + 'ForeArm')).normalized(); f = fa.dot(ax)
            # share the roll with the forearm's twist bones, then finish at the wrist
            for tb, k in ((side + 'ForeArm1', .33), (side + 'ForeArm2', .33)):
                self.turn(tb, fa, ang * k * max(0, f))
            if fingers is not None: self.aim(H, H + 'Middle1', self.pos(H) + V(fingers).normalized())
            ax = (self.pos(H + 'Middle1') - self.pos(H)).normalized(); n = self.palm(side); n = (n - ax * n.dot(ax)).normalized()
            w = V(palm); w = (w - ax * w.dot(ax)).normalized()
            self.turn(H, ax, math.atan2(n.cross(w).dot(ax), n.dot(w)))
        for i, f in enumerate(('Index', 'Middle', 'Ring', 'Pinky')):
            c = curl[i] if isinstance(curl, (tuple, list)) else curl
            for j in (1, 2, 3):
                n = self.palm(side); fd = (self.pos(H + f + str(min(3, j + 1))) - self.pos(H + f + str(min(2, j)))).normalized()
                self.turn(H + f + str(j), fd.cross(n), c * (1.15 if j == 2 else .9))
        if thumb: 
            n = self.palm(side); fd = (self.pos(H + 'Thumb3') - self.pos(H + 'Thumb2')).normalized()
            for j in (1, 2): self.turn(H + 'Thumb%d' % j, fd.cross(n), thumb)

    def palm(self, side):
        """The palm's outward normal (world)."""
        H = side + 'Hand'; a = self.pos(H + 'Middle1') - self.pos(H); b = self.pos(H + 'Index1') - self.pos(H + 'Pinky1')
        n = a.cross(b).normalized(); return n if side == 'Left' else -n

    def leg(self, side, ankle, pole, toe=None):
        self._limb(side + 'UpLeg', side + 'Leg', side + 'Foot', self.LL[side], ankle, pole)
        if toe is not None: self.aim(side + 'Foot', side + 'ToeBase', V(ankle) + V(toe))

    def apply(self):
        for n in self.order: self.rig.pose.bones[n].matrix_basis = self.basis[n]


# ------------------------------------------------------------------ materials
def soften(p, rough=.62, sss=.0):
    """Matte the model's materials; skin gets a little subsurface warmth."""
    for k, o in p.mesh.items():
        m = o.material_slots[0].material; b = m.node_tree.nodes.get('Principled BSDF')
        if not b: continue
        for l in list(b.inputs['Metallic'].links): m.node_tree.links.remove(l)
        b.inputs['Metallic'].default_value = 0
        if k in ('AvatarBody', 'AvatarHead'):
            b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.012, .005, .003); b.inputs['Subsurface Scale'].default_value = .6
            for l in list(b.inputs['Roughness'].links): m.node_tree.links.remove(l)
            b.inputs['Roughness'].default_value = .55 if k == 'AvatarBody' else .7; b.inputs['Specular IOR Level'].default_value = .28 if k == 'AvatarBody' else .14


def recolor(o, hue=.5, sat=1., val=1., mul=None):
    """Turn a textured material's hue (.5 = unchanged) and saturation; mul multiplies it by a colour."""
    m = o.material_slots[0].material; nt = m.node_tree; b = nt.nodes['Principled BSDF']; inp = b.inputs['Base Color']
    src = inp.links[0].from_socket
    h = nt.nodes.new('ShaderNodeHueSaturation'); h.inputs['Hue'].default_value = hue; h.inputs['Saturation'].default_value = sat; h.inputs['Value'].default_value = val
    nt.links.new(src, h.inputs['Color']); out = h.outputs[0]
    if mul:
        x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1
        nt.links.new(out, x.inputs[6]); x.inputs[7].default_value = (*mul, 1); out = x.outputs[2]
    nt.links.new(out, inp)


def plain(o, col):
    """Replace a cloth's print with one colour (its folds stay in the normal map)."""
    m = o.material_slots[0].material; b = m.node_tree.nodes['Principled BSDF']; inp = b.inputs['Base Color']
    for l in list(inp.links): m.node_tree.links.remove(l)
    inp.default_value = (*col, 1)


def close_eyes(p, k=1., sides=('Left', 'Right')):
    """Shut the eyes (k = 1; .5 = drowsy). The GLB heads have no blink shapes, so the upper lid and its lashes are rolled down
    round the eyeball in the mesh itself. Call once, right after Person(), before at()/lie() and bake_subsurf()."""
    bpy.context.view_layer.update()
    for side in sides:
        e = p.mesh['Avatar%sEyeball' % side]; ps = [e.matrix_world @ v.co for v in e.data.vertices]
        C = V([(min(q[i] for q in ps) + max(q[i] for q in ps)) / 2 for i in range(3)]); R = (max(q.x for q in ps) - min(q.x for q in ps)) / 2
        for key in ('AvatarHead', 'AvatarEyelashes'):
            o = p.mesh[key]; M = o.matrix_world; Mi = M.inverted()
            for v in o.data.vertices:
                d = M @ v.co - C; r = d.length / R
                if d.y >= 0 or r > 2.6 or abs(d.x) > R * 1.75: continue
                az = math.degrees(math.atan2(d.x, -d.y)); el = math.degrees(math.atan2(d.z, math.hypot(d.x, d.y))); q = min(1., (az / 52) ** 2)
                up, lo = 12 - 15 * q, -25 + 13 * q; shut = lo - 1
                if el < lo + (up - lo) * .45: continue                     # the lower lid stays
                w = 1. if el <= up else max(0., 1 - (el - up) / (52 - up)); w *= max(0., min(1., (66 - abs(az)) / 14)); w *= max(0., min(1., (2.6 - r) / .8))
                e2 = math.radians(el + (shut - up) * w * k); a = math.radians(az); r2 = r + (max(r, 1.36) - r) * w * (r > 1.2)
                n = V((math.sin(a) * math.cos(e2), -math.cos(a) * math.cos(e2), math.sin(e2))) * r2 * R
                v.co = Mi @ (C + n)
            o.data.update()


def smile(p, k=1.):
    """A closed-mouth smile carved into the head mesh (these GLBs have no mouth shapes): the corners go up and out, the cheeks lift, the
    lower lids rise a little. The mouth is found from the upper teeth. Call once, right after Person() (before or after close_eyes)."""
    bpy.context.view_layer.update(); o = p.mesh['AvatarHead']; M = o.matrix_world; Mi = M.inverted(); t = p.mesh['AvatarTeethUpper']; ps = [t.matrix_world @ v.co for v in t.data.vertices]
    cx = (min(q.x for q in ps) + max(q.x for q in ps)) / 2; mz = min(q.z for q in ps) + .004; g = lambda d, s_: math.exp(-(d / s_) ** 2)
    for v in o.data.vertices:
        q = M @ v.co; x = q.x - cx; a = abs(x); z = q.z - mz; sg = 1 if x > 0 else -1
        if q.y > p.mesh['AvatarLeftEyeball'].matrix_world.translation.y + 9 or a > .075 or abs(z) > .075: continue
        c = g(a - .027, .013) * g(z, .013); ch = g(a - .040, .016) * g(z - .022, .016); mid = g(a, .016) * g(z, .010)
        v.co = Mi @ (q + V((sg * (.0050 * c + .0015 * ch), -.0035 * ch + .0020 * c, .0085 * c + .0050 * ch - .0012 * mid)) * k)
    o.data.update()


def wink_key(p, side='Left'):
    """A shape key that shuts one eye: returns set(k), k 0 open .. 1 shut. Call right after Person(), like close_eyes."""
    ms = [p.mesh[k] for k in ('AvatarHead', 'AvatarEyelashes')]; was = [[v.co.copy() for v in o.data.vertices] for o in ms]; close_eyes(p, 1., (side,)); ks = []
    for o, w in zip(ms, was):
        shut = [v.co.copy() for v in o.data.vertices]
        for v, c in zip(o.data.vertices, w): v.co = c
        if not o.data.shape_keys: o.shape_key_add(name='Basis')
        k = o.shape_key_add(name='wink' + side); ks.append(k)
        for a, c in zip(k.data, shut): a.co = c
    def set_(k):
        for q in ks: q.value = k
    return set_


def freeze(objs, name, g, decimate=None, drop=True):
    """The objects as they stand now (posed, with modifiers) as ONE static mesh with its origin at the world origin: a sleeper, a
    crowd member. No armature is left, so it costs nothing per frame and can be copied as linked duplicates."""
    dg = bpy.context.evaluated_depsgraph_get(); new = []
    for o in objs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); me.transform(o.evaluated_get(dg).matrix_world)
        for u in list(me.uv_layers)[1:]: me.uv_layers.remove(u)
        if me.uv_layers: me.uv_layers[0].name = 'UVMap'
        n = bpy.data.objects.new(name, me); core.coll(g).objects.link(n); new.append(n)
        if decimate and len(me.polygons) > 400: m = n.modifiers.new('d', 'DECIMATE'); m.ratio = decimate
    with bpy.context.temp_override(object=new[0], active_object=new[0], selected_objects=new, selected_editable_objects=new):
        if decimate:
            for n in new:
                for m in list(n.modifiers):
                    with bpy.context.temp_override(object=n, active_object=n, selected_objects=[n]): bpy.ops.object.modifier_apply(modifier=m.name)
        if len(new) > 1: bpy.ops.object.join()
    if drop:
        for o in objs: bpy.data.objects.remove(o)
    return new[0]


def head_bandage(p, mat, lo=.052, hi=.100, thick=.006):
    """A cloth strip round the forehead, cut from the head's own mesh (call at rest, before posing). Heights are measured down
    from the crown, metres."""
    bpy.context.view_layer.update(); s = p.mesh['AvatarHead']; o = s.copy(); o.data = s.data.copy(); o.name = p.name + '_bandage'; s.users_collection[0].objects.link(o)
    M = o.matrix_world; top = max((M @ v.co).z for v in o.data.vertices); bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=1, use_grid_fill=True)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not lo < top - (M @ v.co).z + .10 * ((M @ v.co).y + .02) < hi], context='VERTS'); bm.to_mesh(o.data); bm.free()
    o.data.materials.clear(); o.data.materials.append(mat); d = o.modifiers.new('over', 'DISPLACE'); d.strength = thick / p.s; d.mid_level = 0
    p.mesh['bandage'] = o; return o


# ------------------------------------------------------------------ bare feet
_FOOT = None
def _foot_mesh():
    global _FOOT
    if _FOOT is None:
        with bpy.data.libraries.load(FEET) as (a, b): b.objects = ['Foot - Realistic']
        o = b.objects[0]; core.sc.collection.objects.link(o); o.parent = None; o.matrix_world = Matrix()
        for m in o.modifiers:
            if m.type == 'MULTIRES': m.levels = m.render_levels = m.total_levels
        dg = bpy.context.evaluated_depsgraph_get(); _FOOT = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); _FOOT.materials.clear()
        zs = min(v.co.z for v in _FOOT.vertices)
        for v in _FOOT.vertices: v.co.z -= zs       # the sole on z = 0, the ankle over the origin, toes to -Y (a LEFT foot)
        core.sc.collection.objects.unlink(o)
    return _FOOT


def foot_mat(name, skin, alta=False, hot=False):
    """Skin with a warm drift, pinker toes and heel; alta = the red border and toe tips; hot = a red-hot-iron mix
    (node 'hot', 0..1)."""
    m = mats.principled(name, skin, .5); N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']
    b.inputs['Subsurface Weight'].default_value = .12; b.inputs['Subsurface Radius'].default_value = (.012, .005, .003); b.inputs['Subsurface Scale'].default_value = .5
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 28; nz.inputs['Detail'].default_value = 5; L.new(tc.outputs['Object'], nz.inputs['Vector'])
    def rng(src, a, b_, c=0., d=1.):
        r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; L.new(src, r.inputs[0])
        for i, v in enumerate((a, b_, c, d)): r.inputs[i + 1].default_value = v
        return r.outputs[0]
    def mix(f, a, col, mode='MIX', a_sock=True):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode
        if isinstance(f, float): x.inputs[0].default_value = f
        else: L.new(f, x.inputs[0])
        if isinstance(a, tuple): x.inputs[6].default_value = (*a, 1)
        else: L.new(a, x.inputs[6])
        x.inputs[7].default_value = (*col, 1); return x.outputs[2]
    c = mix(rng(nz.outputs[0], .35, .7, 0, .5), tuple(skin), tuple(s * k for s, k in zip(skin, (.86, .78, .74))))
    c = mix(rng(sp.outputs[1], -.13, -.19, 0, .35), c, tuple(s * k for s, k in zip(skin, (1.05, .72, .66))))
    if alta:
        # height of the red line wobbles a touch, as if put on with cotton
        ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; L.new(nz.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .004; L.new(sp.outputs[2], ad.inputs[2])
        side = rng(ad.outputs[0], .0235, .0205); tips = rng(sp.outputs[1], -.168, -.1705)
        mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; L.new(side, mx.inputs[0]); L.new(tips, mx.inputs[1])
        c = mix(mx.outputs[0], c, (.42, .008, .015))
    L.new(c, b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .002
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 420; L.new(tc.outputs['Object'], n2.inputs['Vector']); L.new(n2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    if hot:
        k = N.new('ShaderNodeValue'); k.name = 'hot'; k.outputs[0].default_value = 0
        n3 = N.new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value = 16; n3.inputs['Detail'].default_value = 6; L.new(tc.outputs['Object'], n3.inputs['Vector'])
        ramp = N.new('ShaderNodeValToRGB'); L.new(n3.outputs[0], ramp.inputs[0]); e = ramp.color_ramp.elements
        e[0].position = .3; e[0].color = (.16, .001, .0, 1); e[1].position = .75; e[1].color = (1, .075, .002, 1)
        em = N.new('ShaderNodeEmission'); L.new(ramp.outputs[0], em.inputs[0]); em.inputs[1].default_value = 1.7
        ms = N.new('ShaderNodeMixShader'); L.new(k.outputs[0], ms.inputs[0]); L.new(b.outputs[0], ms.inputs[1]); L.new(em.outputs[0], ms.inputs[2])
        L.new(ms.outputs[0], N['Material Output'].inputs['Surface'])
    return m


def bare_foot(name, side, mat, loc, yaw=0., k=1., g='people', cut=None):
    """cut = trim the ankle above this height (m) when trousers cover it. One bare foot standing at loc (under the ankle), pointing to -Y at yaw 0. side 'Left' | 'Right' (the owner's)."""
    me = _foot_mesh().copy()
    if cut:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > cut], context='VERTS'); bm.to_mesh(me); bm.free()
    if side == 'Right':
        me.transform(Matrix.Scale(-1, 4, (1, 0, 0))); me.flip_normals()
    for p_ in me.polygons: p_.use_smooth = True
    me.materials.append(mat); o = bpy.data.objects.new(name, me); core.coll(g).objects.link(o)
    o.location = loc; o.rotation_euler = (0, 0, math.radians(yaw)); o.scale = (k, k, k); return o


def payal(name, at, r=(.033, .041), z=.098, mat=None, g='people', n=22, yaw=0.):
    """A silver anklet: a chain ring sloping to the front, and little bells hanging from it."""
    mat = mat or mats.principled('silver', (.82, .82, .84), .28, 1.); bm = bmesh.new()
    for i in range(n * 2):
        a = math.pi * i / n; p = V((math.cos(a) * r[0], math.sin(a) * r[1] + .004, z + .012 * math.sin(a)))
        bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=.0028, matrix=Matrix.Translation(p))
        if i % 2 == 0: bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=.0042, matrix=Matrix.Translation(p + V((math.cos(a) * .002, math.sin(a) * .002, -.0075))))
    o = core.obj_from_bm(name, bm, mat, g, loc=at, smooth=True); o.rotation_euler = (0, 0, math.radians(yaw)); return o


def bake_subsurf():
    """Bake every SUBSURF modifier into its mesh at rest (before the armature). Left live, Blender rebuilds the subdivision
    tables of a skinned mesh for EVERY frame: ~12 s a frame lost on a sari and two bodies, whatever the resolution."""
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'SUBSURF' for m in o.modifiers)]:
        if o.data.shape_keys: o.shape_key_clear()
        if o.data.users > 1: o.data = o.data.copy()
        for m in [m for m in o.modifiers if m.type == 'SUBSURF']:
            m.levels = m.render_levels
            with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]):
                bpy.ops.object.modifier_move_to_index(modifier=m.name, index=0); bpy.ops.object.modifier_apply(modifier=m.name)
        print('BAKED', o.name, len(o.data.polygons), flush=True)
