# rk/beasts.py: rigged animals from the owner's GLB library, posed in world space like rk/people.py (both by Animal Animator, CC BY 4.0: credit
# them and link animalanimator.com):
#   Elephant(h=3.0)  a bull with a 16-joint trunk. trunk([(u, elevation, azimuth), ...]) bends it: u runs 0 (root) to 1 (tip), elevation in degrees
#                    above the horizon, azimuth in degrees off the way he faces (+ = his left). Its ears are drawn in, so the African bull reads as Indian.
#   Croc(L=4.2)      a crocodile. jaw(k): 0 shut, 1 the model's own gape, up to 1.5; swim(t) bends the body and tail from side to side.
# Pose per frame: b.place(loc, yaw, pitch, roll); b.begin(); ...; b.apply(). Both face -Y at yaw 0, feet on z = 0. First used by ad 162.
import bpy, math, re, os
from mathutils import Vector, Matrix, Quaternion
from . import core, people
V = Vector; D2R = math.pi / 180


class Beast(people.Person):
    def __init__(self, name, glb, g, height=None, length=None):
        before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(people.GLB, glb + '.glb')); new = [o for o in bpy.data.objects if o not in before]
        self.name = name; self.rig = [o for o in new if o.type == 'ARMATURE'][0]; self.rig.animation_data_clear(); self.mesh = {}; c = core.coll(g)
        for o in list(new):
            if o.type == 'MESH' and o.name.startswith('Icosphere'): bpy.data.objects.remove(o); new.remove(o); continue
            for uc in list(o.users_collection): uc.objects.unlink(o)
            c.objects.link(o)
            if o.type == 'MESH': k = o.material_slots[0].name.split('.')[0]; self.mesh[k + str(sum(1 for q in self.mesh if q.startswith(k)) or '')] = o; [setattr(p, 'use_smooth', True) for p in o.data.polygons]
        self.root = bpy.data.objects.new(name + '_root', None); c.objects.link(self.root)
        for pb in self.rig.pose.bones: pb.matrix_basis.identity(); pb.rotation_mode = 'QUATERNION'
        bpy.context.view_layer.update(); self.W0 = self.rig.matrix_world.copy(); bones = self.rig.data.bones
        self.B = {re.sub(r'_\d+$', '', b.name).replace('DEF-', ''): b.name for b in bones}; self.order = [b.name for b in bones]; self.par = {b.name: (b.parent.name if b.parent else None) for b in bones}
        self.rel = {b.name: ((b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local.copy()) for b in bones}
        dg = bpy.context.evaluated_depsgraph_get(); P = [(o.evaluated_get(dg).matrix_world @ v.co) for o in self.mesh.values() for v in list(o.evaluated_get(dg).data.vertices)[::7]]
        lo = [min(p[i] for p in P) for i in range(3)]; hi = [max(p[i] for p in P) for i in range(3)]; self.s = height / (hi[2] - lo[2]) if height else length / (hi[1] - lo[1]); self.S = Matrix.Scale(self.s, 4)
        for o in [q for q in new if q.parent is None and q is not self.root]: mw = o.matrix_world.copy(); o.parent = self.root; o.matrix_parent_inverse = Matrix(); o.matrix_basis = mw
        self.place((0, 0, 0)); self.begin()
    def place(self, loc, yaw=0., pitch=0., roll=0.):
        """pitch lifts the head end, roll leans to its left (degrees)."""
        self.Q = Matrix.Rotation(yaw * D2R, 4, 'Z') @ Matrix.Rotation(-pitch * D2R, 4, 'X') @ Matrix.Rotation(roll * D2R, 4, 'Y'); self.R = Matrix.Translation(V(loc)) @ self.Q @ self.S; self.root.matrix_world = self.R; self.W = self.R @ self.W0; self.Wi = self.W.inverted()
    def dir(self, el, az=0.):
        """A world direction: el degrees up, az degrees to its left of the way it faces."""
        e, a = el * D2R, az * D2R; return self.Q.to_3x3() @ V((math.cos(e) * math.sin(a), -math.cos(e) * math.cos(a), math.sin(e)))
    def side(self): return self.Q.to_3x3() @ V((1, 0, 0))
    def grow(self, b, k): n = self.B[b]; self.basis[n] = self.basis[n] @ Matrix.Scale(k, 4); self._c = {}


def _mix(keys, u):
    if u <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if u <= b[0]: k = (u - a[0]) / max(1e-6, b[0] - a[0]); k = k * k * (3 - 2 * k); return tuple(x + (y - x) * k for x, y in zip(a[1:], b[1:]))
    return keys[-1][1:]


class Elephant(Beast):
    N = 16
    def __init__(self, name='gaj', g='beasts', h=3.0, ears=.66):
        super().__init__(name, 'african_elephant_bull_-_rigged__animated', g, height=h); self.ears = ears
    def begin(self):
        super().begin()
        if getattr(self, 'ears', 0): [self.grow('ear_root.' + s, self.ears) for s in 'LR']
    def flap(self, a):
        """Ears forward by a degrees."""
        for s, sg in (('L', -1), ('R', 1)): self.turn('ear_root.' + s, self.Q.to_3x3() @ V((0, 0, 1)), sg * a * D2R)
    def head(self, nod=0., turn=0.):
        """nod lifts the head (degrees), turn looks to its left."""
        for b, k in (('neck_01', .3), ('neck_02', .3), ('head', .4)): self.turn(b, self.side(), -nod * k * D2R); self.turn(b, self.Q.to_3x3() @ V((0, 0, 1)), turn * k * D2R)
    def trunk(self, keys):
        for i in range(1, self.N + 1):
            b = 'trunk_%02d' % i; ch = 'trunk_%02d' % (i + 1) if i < self.N else 'trunk_finger_up'; e, a = _mix(keys, (i - 1) / (self.N - 1)); self.aim(b, ch, self.pos(b) + self.dir(e, a))
    def tip(self): return self.pos('trunk_finger_up')
    def lids(self, k):
        """k 0 open, 1 shut."""
        for s in 'LR': self.turn('lid_upper.' + s, self.side(), 26 * k * D2R); self.turn('lid_lower.' + s, self.side(), -12 * k * D2R)


class Croc(Beast):
    def __init__(self, name='graha', g='beasts', L=4.2): super().__init__(name, 'nile_crocodile_crocodylus_niloticus_animated', g, length=L)
    def jaw(self, k, up=0.): self.turn('Mandible', self.side(), (1 - k) * -24 * D2R); up and self.turn('Skull', self.side(), -up * D2R)
    def swim(self, t, a=9., f=1.6):
        z = self.Q.to_3x3() @ V((0, 0, 1)); [self.turn('Caudal_%02d' % i, z, a * D2R * math.sin(t * f * 6.28 - i * .55)) for i in range(1, 11)]
        for i, b in enumerate(('Dorsal_01', 'Dorsal_02', 'Dorsal_03')): self.turn(b, z, a * .35 * D2R * math.sin(t * f * 6.28 + i * .5))
