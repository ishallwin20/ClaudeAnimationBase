# rk/titan.py: colossal realistic figures from the CC0 Blender Studio human base mesh (assets/bl/feet/human_base_meshes_v1.4.1.blend, body_male_realistic),
# given a Mixamo-named skeleton here so every people.Person pose call works on it: begin/hips/turn/aim/arm/leg/apply, in WORLD space.
#   b = Titan('rav', levels=2); b.at((0, 0, 0)); b.begin(); b.hips(...); b.arm('Left', wrist, pole, fingers, palm); b.leg('Left', ankle, pole, toe); b.apply()
#   b.hang(obj, 'Spine2')  rides a bone (obj placed on the REST body, 1.69 tall, facing -Y);  b.ray(o, d) hits the rest skin
#   Head(name): the pack's animation head with a mouth you can open: shape keys roar, snarl; teeth, glowing eyes, tripundra, hair, beard, moustache
#   rim_skin(): a dark body burning at its edges with glowing veins;  cosmic_skin(): a body made of nebula and stars with an edge of white light
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
from . import core, mats, people, macro as M
V = Vector
PACK = people.FEET

# rest joints of GEO-body_male_realistic (left side, x mirrored for the right); measured along the mesh
J = dict(Hips=(0, -.005, .93), Spine=(0, -.022, 1.03), Spine1=(0, -.018, 1.14), Spine2=(0, .0, 1.26), Neck=(0, -.005, 1.435), Head=(0, -.045, 1.525), HeadTop=(0, -.045, 1.685),
         Shoulder=(.030, .0, 1.395), Arm=(.182, .013, 1.350), ForeArm=(.292, .006, 1.085), Hand=(.374, -.068, .880),
         UpLeg=(.098, -.008, .895), Leg=(.135, -.005, .485), Foot=(.172, .052, .085), ToeBase=(.212, -.062, .022), ToeEnd=(.232, -.130, .012))
FING = dict(Thumb=[(.376, -.092, .862), (.370, -.134, .838), (.370, -.160, .818), (.366, -.176, .800)],
            Index=[(.405, -.119, .818), (.419, -.150, .780), (.420, -.162, .756), (.416, -.170, .742)],
            Middle=[(.413, -.105, .812), (.430, -.128, .759), (.432, -.137, .737), (.428, -.146, .719)],
            Ring=[(.416, -.092, .806), (.430, -.100, .754), (.427, -.107, .730), (.424, -.117, .713)],
            Pinky=[(.413, -.073, .796), (.420, -.063, .755), (.424, -.062, .736), (.422, -.060, .720)])


def pack(*names):
    with bpy.data.libraries.load(PACK) as (a, b): b.objects = list(names)
    return [bpy.data.objects[o.name] for o in b.objects]


def baked(o, levels):
    """The object's mesh with its multires sculpt applied at a level (vertex groups survive)."""
    for m in o.modifiers:
        if m.type == 'MULTIRES': m.levels = m.render_levels = min(levels, m.total_levels)
        if m.type == 'ARMATURE': m.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); return bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)


def arr(me): a = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def nrm(me): a = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('normal', a); return a.reshape(-1, 3)
def setco(me, c): me.vertices.foreach_set('co', np.asarray(c, np.float32).ravel()); me.update()
def attr(me, name, a, kind=None):
    a = np.asarray(a, np.float32); kind = kind or ('FLOAT_VECTOR' if a.ndim == 2 else 'FLOAT'); q = me.attributes.get(name) or me.attributes.new(name, kind, 'POINT'); q.data.foreach_set('vector' if a.ndim == 2 else 'value', a.ravel())
def smooth(me): me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()
def cavity(me, it=(4, 26)):
    """attribute 'cav': > 0 on ridges, < 0 in creases, so an unlit glowing skin still shows its muscles."""
    c = arr(me); n = nrm(me); E = np.empty(len(me.edges) * 2, np.int64); me.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); deg = np.bincount(E.ravel(), minlength=len(c)).astype(np.float32)[:, None] + 1; out = 0
    s = c.copy(); k = 0
    for want, w in zip(it, (1., .55)):
        while k < want: q = s.copy(); np.add.at(q, E[:, 0], s[E[:, 1]]); np.add.at(q, E[:, 1], s[E[:, 0]]); s = q / deg; k += 1
        d = ((c - s) * n).sum(1); out = out + w * d / (np.abs(d).mean() * 3 + 1e-9)
    attr(me, 'cav', np.clip(out, -1.5, 1.5)); return out


def s3(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)


class Titan(people.Person):
    def __init__(self, name='titan', g='titan', levels=2, head=True, edit=None):
        c = core.coll(g); self.name = name; self.g = g
        o = pack('GEO-body_male_realistic')[0]; o.location = (0, 0, 0); o.name = name + '_body'; c.objects.link(o)
        if edit: edit(o)
        ad = bpy.data.armatures.new(name + '_rig'); rig = self.rig = bpy.data.objects.new(name + '_rig', ad); c.objects.link(rig)
        bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = rig; rig.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); eb = ad.edit_bones
        def bone(n, a, b, par): e = eb.new(n); e.head = a; e.tail = b; e.parent = eb[par] if par else None; return n
        bone('Hips', J['Hips'], J['Spine'], None); bone('Spine', J['Spine'], J['Spine1'], 'Hips'); bone('Spine1', J['Spine1'], J['Spine2'], 'Spine'); bone('Spine2', J['Spine2'], J['Neck'], 'Spine1'); bone('Neck', J['Neck'], J['Head'], 'Spine2'); bone('Head', J['Head'], J['HeadTop'], 'Neck')
        for s, k in (('Left', 1), ('Right', -1)):
            X = lambda p: (p[0] * k, p[1], p[2])
            bone(s + 'Shoulder', X(J['Shoulder']), X(J['Arm']), 'Spine2'); bone(s + 'Arm', X(J['Arm']), X(J['ForeArm']), s + 'Shoulder'); bone(s + 'ForeArm', X(J['ForeArm']), X(J['Hand']), s + 'Arm'); bone(s + 'Hand', X(J['Hand']), X(FING['Middle'][0]), s + 'ForeArm')
            for f, p in FING.items():
                for i in range(3): bone('%sHand%s%d' % (s, f, i + 1), X(p[i]), X(p[i + 1]), '%sHand' % s if i == 0 else '%sHand%s%d' % (s, f, i))
            bone(s + 'UpLeg', X(J['UpLeg']), X(J['Leg']), 'Hips'); bone(s + 'Leg', X(J['Leg']), X(J['Foot']), s + 'UpLeg'); bone(s + 'Foot', X(J['Foot']), X(J['ToeBase']), s + 'Leg'); bone(s + 'ToeBase', X(J['ToeBase']), X(J['ToeEnd']), s + 'Foot')
        bpy.ops.object.mode_set(mode='OBJECT')
        mr = [m for m in o.modifiers if m.type == 'MULTIRES'][0]; mr.show_viewport = False
        o.select_set(True); bpy.context.view_layer.objects.active = rig; bpy.ops.object.parent_set(type='ARMATURE_AUTO'); mr.show_viewport = True
        me = baked(o, levels); o.modifiers.clear(); o.data = me; smooth(me); attr(me, 'rest', arr(me)); cavity(me); me.materials.clear()
        md = o.modifiers.new('arm', 'ARMATURE'); md.object = rig; md.use_deform_preserve_volume = True
        self.body = o; self.mesh = {'body': o}; self.bvh = BVHTree.FromPolygons([tuple(p) for p in arr(me)], [tuple(p.vertices) for p in me.polygons]) if levels < 2 else BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get())
        self.eyes = []
        self.root = bpy.data.objects.new(name + '_root', None); c.objects.link(self.root)
        for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
        bpy.context.view_layer.update(); self.W0 = rig.matrix_world.copy(); bones = rig.data.bones; self.B = {b.name: b.name for b in bones}
        self.order = [b.name for b in bones]; self.par = {b.name: (b.parent.name if b.parent else None) for b in bones}
        self.rel = {b.name: ((b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local.copy()) for b in bones}
        self.s = 1.; self.S = Matrix(); rig.parent = self.root; self.at((0, 0, 0)); self.begin(); D = lambda a, b: (self.pos(b) - self.pos(a)).length
        self.L = {s: (D(s + 'Arm', s + 'ForeArm'), D(s + 'ForeArm', s + 'Hand')) for s in ('Left', 'Right')}; self.LL = {s: (D(s + 'UpLeg', s + 'Leg'), D(s + 'Leg', s + 'Foot')) for s in ('Left', 'Right')}

    def at(self, loc, yaw=0., scale=None):
        if scale: self.s = scale; self.S = Matrix.Scale(scale, 4)
        super().at(loc, yaw)
    def turn(self, b, axis, ang):
        if b in self.B: super().turn(b, axis, ang)
    def fingers(self, side, curl, thumb=0., spread=0.):
        """Curl every finger (radians a joint) without touching the wrist."""
        H = side + 'Hand'
        for i, f in enumerate(('Index', 'Middle', 'Ring', 'Pinky')):
            c = curl[i] if isinstance(curl, (tuple, list)) else curl
            if spread: self.turn(H + f + '1', self.palm(side), spread * (i - 1.5) * (-1 if side == 'Left' else 1))
            for j in (1, 2, 3):
                n = self.palm(side); a = H + f + str(j); d = (self._m(a).to_3x3() @ V((0, 1, 0))); d = (self.W.to_3x3() @ d).normalized(); self.turn(a, d.cross(n), c * (1.15 if j == 2 else .9))
        for j in (1, 2, 3):
            if thumb: n = self.palm(side); a = H + 'Thumb%d' % j; d = (self.W.to_3x3() @ (self._m(a).to_3x3() @ V((0, 1, 0)))).normalized(); self.turn(a, d.cross(n), thumb)
    def hang(self, ob, bone):
        """Parent an object, placed on the rest body, to a bone."""
        ob.parent = self.rig; ob.parent_type = 'BONE'; ob.parent_bone = bone; b = self.rig.data.bones[bone]
        ob.matrix_parent_inverse = (b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted(); return ob
    def ray(self, o, d):
        h = self.bvh.ray_cast(V(o), V(d).normalized()); return (h[0], h[1]) if h[0] else (None, None)
    def world(self, bone, p):
        """Where a point of the rest body is now, if it rides this bone."""
        return self.W @ (self._m(bone) @ self.rig.data.bones[bone].matrix_local.inverted() @ V(p))
    def frozen(self, name, keep=None, g=None):
        """The posed skin as a static mesh (world space); keep(rest) -> bool mask of vertices."""
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(self.body.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); me.transform(self.body.matrix_world)
        if keep is not None:
            a = np.empty(len(me.vertices) * 3, np.float32); me.attributes['rest'].data.foreach_get('vector', a); k = keep(a.reshape(-1, 3)); bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[v for v, q in zip(bm.verts, k) if not q], context='VERTS'); bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new(name, me); core.coll(g or self.g).objects.link(ob); return ob


def cut(o, keep):
    """Delete the vertices of a mesh object whose rest point fails keep((n,3)) -> mask."""
    me = o.data; k = keep(arr(me)); bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[v for v, q in zip(bm.verts, k) if not q], context='VERTS'); bm.to_mesh(me); bm.free()


# ------------------------------------------------------------------ skins
def _rest(n): a = n('Attribute'); a.attribute_name = 'rest'; return a.outputs['Vector']


def cracks(n, P, scale, width, warp=.5, seed=0.):
    """Glowing vein mask 0..1 along the borders of warped voronoi cells."""
    z = n('TexNoise', Scale=scale * .9, Detail=3., Vector=P); ad = n('VectorMath', {'operation': 'MULTIPLY_ADD'}); n.s(ad.inputs[0], z.outputs['Color']); ad.inputs[1].default_value = (warp / scale,) * 3; n.s(ad.inputs[2], P)
    v = n('TexVoronoi', {'feature': 'DISTANCE_TO_EDGE'}, Scale=scale, Vector=ad.outputs[0]); d = n.m('DIVIDE', width, n.m('ADD', v.outputs['Distance'], width)); return n.m('POWER', d, 2.2)


def value(n, v, name=None): x = n('Value'); x.outputs[0].default_value = v; x.label = name or ''; return x.outputs[0]


def rim_skin(name='ravskin', base=(.060, .007, .005), rim=(1., .055, .030), vein=(1., .20, .06), rough=.42, face=False):
    """A dark body whose edges burn. Returns (material, dict of value sockets: rim, vein, body)."""
    m = mats.principled(name, base, rough); n = M.NT(m); P = _rest(n); K = dict(rim=value(n, 2.2, 'rim'), vein=value(n, 1., 'vein'), body=value(n, .03, 'body'))
    lw = n('LayerWeight'); lw.inputs[0].default_value = .5; f = lw.outputs['Facing']
    cv = n('Attribute'); cv.attribute_name = 'cav'; ridge = n.rng(cv.outputs['Fac'], .05, 1.1); crease = n.rng(cv.outputs['Fac'], -.9, .1, .10, 1.)
    edge = n.m('MULTIPLY', n.m('ADD', n.m('ADD', n.m('POWER', f, 5.), n.m('MULTIPLY', n.m('POWER', f, 1.8), .11)), n.m('MULTIPLY', ridge, .045)), crease)
    z = n('TexNoise', Scale=5., Detail=4., Vector=P); patch = n.rng(z.outputs[0], .46, .66)
    ve = n.m('MULTIPLY', cracks(n, P, 7., .016, .9), n.m('ADD', n.m('MULTIPLY', patch, 1.), .10)); fine = n.m('MULTIPLY', cracks(n, P, 26., .02, .6), n.m('MULTIPLY', patch, .22))
    sp = n('TexVoronoi', Scale=60., Vector=P); dots = n.m('MULTIPLY', n.m('LESS_THAN', sp.outputs['Distance'], .11), n.m('GREATER_THAN', n('SeparateColor', Color=sp.outputs['Color']).outputs[0], .86))
    def lit(col, k): e = n('Emission', Color=col); n.s(e.inputs[1], k); return e.outputs[0]
    def plus(a, b): x = n('AddShader'); n.l(a, x.inputs[0]); n.l(b, x.inputs[1]); return x.outputs[0]
    sh = plus(n.p.outputs[0], lit(rim, n.m('MULTIPLY', edge, K['rim']))); sh = plus(sh, lit(vein, n.m('MULTIPLY', n.m('ADD', ve, fine), K['vein']))); sh = plus(sh, lit(rim, n.m('MULTIPLY', K['body'], crease))); sh = plus(sh, lit((1., .35, .10), n.m('MULTIPLY', dots, n.m('MULTIPLY', K['vein'], 2.2))))
    b = n('TexNoise', Scale=70., Detail=5., Vector=P); n.l(n.bump(b.outputs[0], .25, .003), n.p.inputs['Normal'])
    if face:   # tripundra with a third eye, war paint round the eyes and lips (rest coordinates of Head)
        s = n('SeparateXYZ', Vector=P); x, y, zz = s.outputs; front = n.m('LESS_THAN', y, -.085); ax = n.m('ABSOLUTE', x)
        bars = None
        for c in (.3455, .3565, .3675):
            q = n.m('ABSOLUTE', n.m('SUBTRACT', zz, n.m('ADD', c, n.m('MULTIPLY', n.m('MULTIPLY', ax, ax), -4.)))); b1 = n.m('MULTIPLY', n.rng(q, .0022, .0034, 1., 0.), n.rng(ax, .022, .027, 1., 0.)); bars = b1 if bars is None else n.m('MAXIMUM', bars, b1)
        ey = n.m('ADD', n.m('POWER', n.m('DIVIDE', ax, .0062), 2.), n.m('POWER', n.m('ABSOLUTE', n.m('DIVIDE', n.m('SUBTRACT', zz, .3565), .0195)), 1.6)); hole = n.rng(ey, 1.0, 1.7); core_ = n.rng(ey, .30, .62, 1., 0.)
        mk = n.m('MULTIPLY', n.m('MAXIMUM', n.m('MULTIPLY', bars, hole), core_), front); K['mark'] = value(n, 3.2, 'mark'); sh = plus(sh, lit((1., .42, .07), n.m('MULTIPLY', mk, K['mark'])))
        a = n('Attribute'); a.attribute_name = 'dark'; dk = a.outputs['Fac']; n.l(n.mix(dk, (*base,), (.004, .002, .002)), n.p.inputs['Base Color']); mx = n('MixShader'); blk = n('BsdfPrincipled'); blk.inputs['Base Color'].default_value = (.006, .003, .003, 1); blk.inputs['Roughness'].default_value = .5; n.s(mx.inputs[0], n.m('MULTIPLY', dk, .92)); n.l(sh, mx.inputs[1]); n.l(blk.outputs[0], mx.inputs[2]); sh = plus(mx.outputs[0], lit((1., .42, .07), n.m('MULTIPLY', mk, K['mark'])))
    n.l(sh, n.out.inputs['Surface']); return m, K


def cosmic_skin(name='cosmic', scale=1., mark=None):
    """A body you look into: nebula and stars under an edge of white light. Sockets: rim, inner, vein (lightning in the skin), low (veins climb from the feet up to this rest height), mark."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); P = _rest(n)
    K = dict(rim=value(n, 3., 'rim'), inner=value(n, 1., 'inner'), vein=value(n, .5, 'vein'), low=value(n, 2., 'low'), wash=value(n, 0., 'wash'))
    lw = n('LayerWeight'); lw.inputs[0].default_value = .5; f = lw.outputs['Facing']
    cv = n('Attribute'); cv.attribute_name = 'cav'; ridge = n.rng(cv.outputs['Fac'], .10, 1.2); crease = n.rng(cv.outputs['Fac'], -.9, .15, .22, 1.)
    edge = n.m('ADD', n.m('ADD', n.m('POWER', f, 6.), n.m('MULTIPLY', n.m('POWER', f, 2.4), .055)), n.m('MULTIPLY', ridge, .022))
    w = n('TexNoise', Scale=2.2 * scale, Detail=2., Vector=P); ad = n('VectorMath', {'operation': 'MULTIPLY_ADD'}); n.s(ad.inputs[0], w.outputs['Color']); ad.inputs[1].default_value = (.45,) * 3; n.s(ad.inputs[2], P); Q = ad.outputs[0]
    z1 = n('TexNoise', Scale=5.2 * scale, Detail=9., Roughness=.62, Vector=Q); z2 = n('TexNoise', Scale=3.1 * scale, Detail=6., Vector=Q); mp = n('Mapping', Vector=Q); mp.inputs['Location'].default_value = (3.1, 1.7, 5.2); z3 = n('TexNoise', Scale=2.3 * scale, Detail=5., Vector=mp.outputs[0])
    hue = n.ramp(z3.outputs[0], [(.34, (.010, .055, .30)), (.46, (.035, .050, .42)), (.55, (.20, .030, .40)), (.66, (.62, .030, .34))])
    dens = n.rng(z1.outputs[0], .34, .74, .10, 1.7); shade = n.rng(z2.outputs[0], .30, .62, .22, 1.)
    neb = n('Emission', Color=hue); n.s(neb.inputs[1], n.m('MULTIPLY', n.m('MULTIPLY', n.m('MULTIPLY', dens, shade), K['inner']), crease))
    def stars(sc, r, k, th):
        v = n('TexVoronoi', Scale=sc, Vector=P); d = n.rng(v.outputs['Distance'], 0., r, 1., 0.); c = n('SeparateColor', Color=v.outputs['Color']); return n.m('MULTIPLY', n.m('MULTIPLY', n.m('MULTIPLY', d, d), n.rng(c.outputs[0], th, 1., 0., 1.)), k)
    st = n('Emission', Color=(.80, .90, 1.)); n.s(st.inputs[1], n.m('MULTIPLY', n.m('ADD', stars(70., .16, 5., .55), stars(26., .085, 10., .70)), K['inner']))
    ve = n.m('MULTIPLY', n.m('ADD', cracks(n, P, 8., .012, 1.), n.m('MULTIPLY', cracks(n, P, 21., .014, .8), .5)), K['vein']); s = n('SeparateXYZ', Vector=P); ve = n.m('MULTIPLY', ve, n.rng(n.m('SUBTRACT', s.outputs[2], K['low']), -.12, .05, 1., 0.))
    vm = n('Emission', Color=(.78, .86, 1.)); n.s(vm.inputs[1], ve); rm = n('Emission', Color=(.52, .68, 1.)); n.s(rm.inputs[1], n.m('MULTIPLY', edge, K['rim'])); ws = n('Emission', Color=(.45, .60, 1.)); n.s(ws.inputs[1], K['wash'])
    def plus(a, b): x = n('AddShader'); n.l(a, x.inputs[0]); n.l(b, x.inputs[1]); return x.outputs[0]
    sh = plus(plus(plus(neb.outputs[0], st.outputs[0]), plus(vm.outputs[0], rm.outputs[0])), ws.outputs[0])
    if mark:   # three lines of ash and a third eye in light, centred on the forehead of the rest body
        cx, cz, yf, k = mark; x, y, zz = s.outputs; ax = n.m('ABSOLUTE', n.m('SUBTRACT', x, cx)); front = n.m('LESS_THAN', y, yf); bars = None
        for c in (-.0125, 0., .0125):
            q = n.m('ABSOLUTE', n.m('SUBTRACT', zz, cz + c)); b1 = n.m('MULTIPLY', n.rng(q, .0011, .0021, 1., 0.), n.rng(ax, .026, .030, 1., 0.)); bars = b1 if bars is None else n.m('MAXIMUM', bars, b1)
        dz = n.m('ABSOLUTE', n.m('DIVIDE', n.m('SUBTRACT', zz, cz), .0215)); lens = n.m('SUBTRACT', n.m('MULTIPLY', n.m('SUBTRACT', 1., n.m('MULTIPLY', dz, dz)), .0095), ax)   # > 0 inside the eye's outline
        line = n.rng(n.m('ABSOLUTE', lens), .0009, .0019, 1., 0.); pup = n.m('ADD', n.m('POWER', n.m('DIVIDE', ax, .0030), 2.), n.m('POWER', n.m('DIVIDE', n.m('SUBTRACT', zz, cz), .0062), 2.))
        mk = n.m('MAXIMUM', n.m('MULTIPLY', bars, n.rng(lens, -.0030, -.0018, 1., 0.)), n.m('MULTIPLY', line, n.m('LESS_THAN', dz, 1.02))); mk = n.m('MULTIPLY', n.m('MAXIMUM', mk, n.rng(pup, .7, 1.2, 1., 0.)), front); K['mark'] = value(n, k, 'mark')
        e = n('Emission', Color=(1., .62, .20)); n.s(e.inputs[1], n.m('MULTIPLY', mk, K['mark'])); sh = plus(sh, e.outputs[0])
    n.l(sh, n.out.inputs['Surface']); return m, K


def glow(name, col, k):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); e = n('Emission', Color=col); v = value(n, k); n.s(e.inputs[1], v); n.l(e.outputs[0], n.out.inputs['Surface']); return m, v


def hair_mat(name='ravhair', col=(.010, .006, .005), ember=1., rim=(1., .10, .04), k=.12):
    m = mats.principled(name, col, .38); n = M.NT(m); n.p.inputs['Specular IOR Level'].default_value = .7; g = n('NewGeometry'); v = n('TexVoronoi', Scale=95., Vector=n('TexCoord').outputs['Object']); d = n.m('MULTIPLY', n.m('LESS_THAN', v.outputs['Distance'], .16), n.m('GREATER_THAN', n('SeparateColor', Color=v.outputs['Color']).outputs[1], .93))
    s = value(n, ember); n.p.inputs['Emission Color'].default_value = (1., .30, .09, 1); n.s(n.p.inputs['Emission Strength'], n.m('MULTIPLY', d, n.m('MULTIPLY', s, 5.))); return m, s


# ------------------------------------------------------------------ the demon's head
def _brush(c, at, r, d, sym=True):
    out = c.copy()
    for k in ((1, -1) if sym else (1,)):
        q = c - np.array([at[0] * k, at[1], at[2]]); w = np.exp(-((q / np.array(r)) ** 2).sum(1)); out += w[:, None] * np.array([d[0] * k, d[1], d[2]])
    return out


class Head:
    """Local frame: origin at the neck joint, facing -Y; about .32 tall. keys: roar (jaw down, lips back), snarl. .objs all parts. mouth(roar, snarl) sets them."""
    ORG = np.array([0, .005, .130], np.float32); TMJ = V((0, -.030, .275)); EYE = (.0358, -.1151, .3094)
    def __init__(self, name, g, skin, strands=4200, hair=None, gold=None, crown=True, halo=False, seed=1, long=.40, levels=1, beard=2600):
        self.g = g; self.name = name; self.objs = []; self.rs = np.random.RandomState(seed); self.root = bpy.data.objects.new(name, None); core.coll(g).objects.link(self.root)
        src = pack('GEO-head_animation_realistic')[0]; me0 = src.data; low = self._lower(me0); vg = src.vertex_groups.new(name='low'); [vg.add([int(i)], float(w), 'REPLACE') for i, w in enumerate(low) if w > 1e-4]
        core.sc.collection.objects.link(src); me = baked(src, levels); bpy.data.objects.remove(src); q_ = arr(me); bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < .112], context='VERTS'); bm.to_mesh(me); bm.free(); smooth(me); c0 = arr(me); lw = np.zeros(len(c0), np.float32)
        for i, v in enumerate(me.vertices): lw[i] = sum(q.weight for q in v.groups)
        c = self._demon(c0.copy()); attr(me, 'rest', c0); cavity(me); ax = np.abs(c0[:, 0]); d = np.sqrt(((ax - .037) / .031) ** 2 + ((c0[:, 2] - .311) / .021) ** 2); dark = s3((1.35 - d) / .7) * (c0[:, 1] < -.07)
        inside = (c0[:, 1] > -.139) & (c0[:, 1] < -.03) & (c0[:, 2] > .200) & (c0[:, 2] < .2685) & (ax < .034); attr(me, 'dark', np.clip(dark * .9, 0, 1)); self.inside = inside; self.lw = lw
        me.materials.clear(); me.materials.append(skin); setco(me, c - self.ORG); o = self.head = bpy.data.objects.new(name + '_h', me); self._add(o)
        o.shape_key_add(name='Basis'); K = o.shape_key_add(name='roar'); K.data.foreach_set('co', (self.jaw(c, lw, .52, 1.) - self.ORG).astype(np.float32).ravel()); K = o.shape_key_add(name='snarl'); K.data.foreach_set('co', (self.jaw(c, lw, .13, .9) - self.ORG).astype(np.float32).ravel()); self.c = c
        ss_ = o.modifiers.new('ss', 'SUBSURF'); ss_.levels = 0; ss_.render_levels = 1
        self.eye_m, self.eye_k = glow(name + 'eye', (1., .46, .08), 5.); dk = mats.principled(name + 'sock', (.004, .002, .002), .3)
        for s in (-1, 1):
            e = bpy.data.objects.new(name + '_e', M_sphere(.0137, 24)); e.location = V((self.EYE[0] * s, self.EYE[1] + .0012, self.EYE[2])) - V(self.ORG); e.data.materials.append(self.eye_m); self._add(e)
        self._teeth(); self.hm = hair or hair_mat(name + 'hair')[0]; self.gold = gold or M.gold(name + 'gold', .28, (.80, .40, .11))
        self._hair(strands, long); self._beard(beard)
        if crown: self._crown(halo)
        self.mouth(0, 0)

    def _add(self, o): core.coll(self.g).objects.link(o); o.parent = self.root; self.objs.append(o); return o
    def _lower(self, me):
        """Which vertices ride the jaw: 1 on the lower lip, chin and floor of the mouth, 0 on the upper lip and skull, a smooth blend between (Laplace on the mesh)."""
        c = arr(me); n = nrm(me); E = np.array([e.vertices for e in me.edges]); ax = np.abs(c[:, 0]); y, z = c[:, 1], c[:, 2]; fix = np.full(len(c), np.nan)
        import heapq
        adj = [[] for _ in c]; [(adj[a].append((b, float(np.linalg.norm(c[a] - c[b])))), adj[b].append((a, float(np.linalg.norm(c[a] - c[b]))))) for a, b in E]
        def walk(seeds):
            D = np.full(len(c), 9.); q = [(0., int(i)) for i in seeds]; D[seeds] = 0
            while q:
                d, i = heapq.heappop(q)
                if d > D[i] or d > .11: continue
                for k, l in adj[i]:
                    if d + l < D[k]: D[k] = d + l; heapq.heappush(q, (d + l, k))
            return D
        mid = ax < .004; lo = np.where(mid & (((y < -.143) & (z > .2190) & (z < .2275)) | ((n[:, 2] > .7) & (z > .20) & (z < .209) & (y > -.128) & (y < -.05))))[0]; hi = np.where(mid & (((y < -.146) & (z > .2300) & (z < .242)) | ((n[:, 2] < -.7) & (z > .258) & (z < .268) & (y > -.135) & (y < -.05))))[0]
        DL, DU = walk(lo), walk(hi); near = (np.minimum(DL, DU) < .060) & (z > .196) & (z < .272) & (ax < .040) & (y < -.03); fix[near & (DL < DU - .007)] = 1; fix[near & (DU < DL - .007)] = 0
        fix[(y < -.085) & (z < .212) & (z > .178) & (ax < .055)] = 1; fix[z > .275] = 0; fix[(y > -.02)] = 0; fix[z < .150] = 0; fix[(z < .178) & (y > -.07)] = 0
        w = np.where(np.isnan(fix), .5, fix); free = np.isnan(fix); deg = np.bincount(E.ravel(), minlength=len(c)).astype(float)
        for _ in range(900): s = np.bincount(E[:, 0], w[E[:, 1]], len(c)) + np.bincount(E[:, 1], w[E[:, 0]], len(c)); w = np.where(free, s / deg, w)
        return w
    def _demon(self, c):
        """Heavy brow with the inner ends pulled down, hooked nose, wide nostrils, hollow cheeks, strong jaw."""
        c = _brush(c, (.0145, -.145, .327), (.014, .03, .010), (-.001, -.0085, -.0075)); c = _brush(c, (.044, -.128, .333), (.017, .03, .010), (.001, -.0055, .0040)); c = _brush(c, (0, -.142, .330), (.011, .03, .012), (0, -.005, -.002), False)
        c = _brush(c, (0, -.163, .268), (.011, .016, .013), (0, -.0060, -.0085), False); c = _brush(c, (0, -.153, .290), (.008, .016, .012), (0, -.0065, 0), False); c = _brush(c, (.014, -.143, .261), (.008, .013, .008), (.0045, .000, .0025))
        c = _brush(c, (.030, -.138, .3178), (.015, .03, .0055), (0, -.0010, -.0060))      # narrowed lids
        c = _brush(c, (.055, -.098, .277), (.016, .03, .012), (.006, -.006, .001)); c = _brush(c, (.050, -.090, .222), (.014, .03, .016), (-.005, .004, 0)); c = _brush(c, (0, -.130, .188), (.022, .03, .016), (0, -.008, -.004), False); c = _brush(c, (.055, -.040, .195), (.016, .04, .020), (.006, 0, -.002))
        return c
    def jaw(self, c, lw, ang, lip):
        """Swing the jaw about the hinge by ang (radians) and pull the lips back from the teeth."""
        q = c - np.array(self.TMJ); cs, sn = math.cos(ang), math.sin(ang); R = np.stack([q[:, 0], q[:, 1] * cs - q[:, 2] * sn, q[:, 1] * sn + q[:, 2] * cs], -1); out = c + (R - q) * lw[:, None]
        ax = np.abs(c[:, 0]); up = (1 - lw); f = np.exp(-(((ax - .012) / .014) ** 2 + ((c[:, 2] - .238) / .010) ** 2)) * (c[:, 1] < -.115) * up
        out[:, 2] += f * .0085 * lip; out[:, 1] += f * .0010 * lip; cr = np.exp(-(((ax - .026) / .010) ** 2 + ((c[:, 2] - .2295) / .010) ** 2)) * (c[:, 1] < -.10); out[:, 0] += np.sign(c[:, 0]) * cr * .005 * lip; out[:, 2] += cr * .003 * lip
        nl = np.exp(-(((ax - .022) / .009) ** 2 + ((c[:, 2] - .258) / .012) ** 2)) * (c[:, 1] < -.10); out[:, 1] -= nl * .0045 * lip; out[:, 2] += nl * .0035 * lip; bw = np.exp(-(((ax - .014) / .014) ** 2 + ((c[:, 2] - .327) / .010) ** 2)) * (c[:, 1] < -.10); out[:, 2] -= bw * .003 * lip
        fl = np.exp(-(((ax) / .018) ** 2 + ((c[:, 2] - .218) / .010) ** 2)) * (c[:, 1] < -.115) * lw; out[:, 2] -= fl * .004 * lip; return out
    def _teeth(self):
        T = pack('Jaw - Realistic')[0]; me = T.data; c = arr(me); bpy.data.objects.remove(T); m = mats.principled(self.name + 'teeth', (.55, .36, .20), .30); n = M.NT(m); n.p.inputs['Emission Color'].default_value = (1., .20, .06, 1); n.p.inputs['Emission Strength'].default_value = .10
        bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); comp = -np.ones(len(c), int); k = 0
        for v in bm.verts:
            if comp[v.index] < 0:
                st = [v]; comp[v.index] = k
                while st:
                    x = st.pop()
                    for e in x.link_edges:
                        o = e.other_vert(x)
                        if comp[o.index] < 0: comp[o.index] = k; st.append(o)
                k += 1
        bm.free(); zc = np.array([c[comp == i, 2].mean() for i in range(k)]); upper = zc[comp] > .003; big = np.array([np.ptp(c[comp == i, 0]) > .03 for i in range(k)]); flesh = mats.principled(self.name + 'gum', (.16, .012, .010), .35); f_ = flesh.node_tree.nodes['Principled BSDF']; f_.inputs['Emission Color'].default_value = (1., .05, .02, 1); f_.inputs['Emission Strength'].default_value = .16; self.jawset = (k, int(upper.sum()))
        y0 = c[:, 1].min(); c = c + np.array([0, -.1325 - y0, .2300]); red, _ = glow(self.name + 'throat', (1., .10, .03), 1.3)
        fv = np.array([p.vertices[0] for p in me.polygons]); F = [tuple(p.vertices) for p in me.polygons]
        for nm, mask in (('up', upper), ('lo', ~upper)):
            idx = np.where(mask)[0]; mp = -np.ones(len(c), int); mp[idx] = np.arange(len(idx)); f = [tuple(mp[list(q)]) for q, a in zip(F, fv) if mask[a]]; mm = bpy.data.meshes.new(nm); mm.from_pydata((c[idx] - self.ORG).tolist(), [], f); smooth(mm); mm.materials.append(m); mm.materials.append(flesh); mm.polygons.foreach_set('material_index', [int(big[comp[q[0]]]) for q, a in zip(F, fv) if mask[a]]); o = self._add(bpy.data.objects.new(self.name + '_t' + nm, mm))
            if nm == 'lo': o.shape_key_add(name='Basis'); self._jk(o, c[idx])
        # fangs
        for nm, s in (('up', -1), ('lo', 1)):
            bm = bmesh.new()
            for sd in (-1, 1):
                x0 = (.0150 if nm == 'up' else .0175) * sd; L = .0190 if nm == 'up' else .0160; z0 = .2365 if nm == 'up' else .2170; rg = None
                for i in range(8):
                    u = i / 7; r = .0038 * (1 - u) ** .7 + 1e-5; cx = V((x0 + .002 * sd * u * u * 2, (-.1360 if nm == 'up' else -.1300) - .0035 * math.sin(u * 2.2), z0 + s * L * u)); q = [bm.verts.new(cx + V((math.cos(a) * r, math.sin(a) * r, 0))) for a in [j * math.pi / 5 for j in range(10)]]
                    if rg: [bm.faces.new((rg[j], rg[(j + 1) % 10], q[(j + 1) % 10], q[j])) for j in range(10)]
                    rg = q
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); mm = bpy.data.meshes.new('fang'); bm.to_mesh(mm); bm.free(); smooth(mm); mm.materials.append(m); cc = arr(mm).copy(); setco(mm, cc - self.ORG); o = self._add(bpy.data.objects.new(self.name + '_f' + nm, mm))
            if nm == 'lo': o.shape_key_add(name='Basis'); self._jk(o, cc)
        t = bpy.data.objects.new(self.name + '_throat', M_sphere(.020, 20)); t.scale = (1., 1.5, .9); t.location = V((0, -.066, .226)) - V(self.ORG); t.data.materials.append(red); self._add(t)
    def _jk(self, o, c, w=1.):
        for nm, a in (('roar', .52), ('snarl', .13)): k = o.shape_key_add(name=nm); k.data.foreach_set('co', (self.jaw(c, np.ones(len(c), np.float32) * w, a, 0.) - self.ORG).astype(np.float32).ravel())
    def mouth(self, roar=0., snarl=0.):
        for o in self.objs:
            if o.type == 'MESH' and o.data.shape_keys:
                for k, v in (('roar', roar), ('snarl', snarl)): o.data.shape_keys.key_blocks[k].value = v
        if hasattr(self, 'bd'):
            P0, w = self.bd; a = .52 * roar + .13 * snarl; P = P0.reshape(-1, 3); q = self.jaw(P + self.ORG, np.repeat(w, P0.shape[1]), a, 0.) - self.ORG; M.strand_pos(self.beard, q)
    # ---- hair: strands grown from the skin
    def _roots(self, n, test):
        me = self.head.data; c = self.c; F = np.array([p.vertices[:3] for p in me.polygons]); cen = c[F].mean(1); nn = np.empty(len(F) * 3, np.float32); me.polygons.foreach_get('normal', nn); nn = nn.reshape(-1, 3); ar = np.empty(len(F), np.float32); me.polygons.foreach_get('area', ar)
        p = ar * test(cen); p = p / p.sum(); i = self.rs.choice(len(F), n, p=p); u = self.rs.rand(n, 3); u /= u.sum(1, keepdims=True); return (c[F[i]] * u[..., None]).sum(1), nn[i], i
    def _hair(self, n, long, k=26):
        def scalp(c): z, y, ax = c[:, 2], c[:, 1], np.abs(c[:, 0]); line = .396 - .30 * np.clip(y + .10, 0, .13) - .9 * np.clip(ax - .045, 0, .1) * (y < -.03); return ((z > line) | ((y > .000) & (z > .285)) | ((y > .03) & (z > .19))) * 1.
        P, N, _ = self._roots(n, scalp); rs = self.rs; u = np.linspace(0, 1, k)[None, :, None]; ln = long * (.70 + .45 * rs.rand(n)); side = np.sign(P[:, 0] + 1e-6); ax = np.abs(P[:, 0])
        # comb back over the skull, fall beside and behind the neck, spread on the shoulders
        fr_ = (rs.rand(n) < .24) & (P[:, 1] < .02); r1, r2, r3 = rs.rand(3, n)
        T = np.stack([side * np.where(fr_, .088 + .018 * r1, .080 + .050 * r1 + .10 * ax), np.where(fr_, -.030 - .030 * r2, .045 + .060 * r2), np.where(fr_, .205, .225)], -1); E = np.stack([side * np.where(fr_, .070 + .045 * r1, .075 + .125 * r1), np.where(fr_, -.118 - .030 * r2, .118 + .050 * r2), np.where(fr_, .115 - .16 * r3, .235 - ln * .90)], -1)
        A = P + N * .030 + np.stack([side * .012, np.full(n, .022), np.full(n, .014)], -1); b = lambda a, q, d, e, u: a * (1 - u) ** 3 + 3 * q * u * (1 - u) ** 2 + 3 * d * u * u * (1 - u) + e * u ** 3
        C = b(P[:, None], A[:, None], T[:, None], E[:, None], u); cl = rs.randint(0, 150, n); ph = rs.RandomState(5).rand(150, 3) * 6.28 if hasattr(rs, 'RandomState') else np.random.RandomState(5).rand(150, 3) * 6.28
        am = (.0035 + .0135 * u) * (.6 + .8 * np.random.RandomState(6).rand(150)[cl])[:, None, None]; fr = 26 + 10 * np.random.RandomState(7).rand(150)[cl][:, None]; q = u[..., 0] * fr; j = rs.rand(n, 1) * .9
        C = C + am * np.stack([np.cos(q + ph[cl, :1] + j), np.sin(q + ph[cl, :1] + j), .35 * np.sin(q * .7 + ph[cl, 1:2])], -1); C += (rs.rand(n, 1, 3) - .5) * .010 * u
        self.hair = self._str('hair', C, .00085)
    def _str(self, nm, C, r): o = M.strands(self.name + '_' + nm, C - self.ORG, r, self.hm, self.g, None, .35); o.parent = self.root; self.objs.append(o); return o
    def _beard(self, n, k=16):
        rs = self.rs
        def chin(c): z, y, ax = c[:, 2], c[:, 1], np.abs(c[:, 0]); a = (y < -.030) & (z < .224) & (z > .150) & ~((ax < .024) & (z > .205)) & (ax > -1); side = (z >= .224) & (z < .268) & (ax > .055) & (y < -.010) & (y > -.075); return (a | side) * (1. + 1.5 * ((ax < .035) & (z < .21)))
        P, N, i = self._roots(n, chin); u = np.linspace(0, 1, k)[None, :, None]; ax = np.abs(P[:, 0]); ln = (.150 - 1.35 * np.clip(ax - .012, 0, .08)) * (.75 + .4 * rs.rand(n)); ln = np.clip(ln, .022, None)
        E = P + np.stack([-P[:, 0] * .55 + .010 * (rs.rand(n) - .5), -.018 - .022 * rs.rand(n), -ln], -1); A = P + N * .022 + np.array([0, -.006, -.010]); B = (P + E) / 2 + np.stack([0 * ax, np.full(n, -.022), np.zeros(n)], -1)
        C = P[:, None] * (1 - u) ** 3 + 3 * A[:, None] * u * (1 - u) ** 2 + 3 * B[:, None] * u * u * (1 - u) + E[:, None] * u ** 3; cl = rs.randint(0, 60, n); ph = np.random.RandomState(8).rand(60, 2) * 6.28; q = u[..., 0] * 13 + ph[cl, :1] + rs.rand(n, 1); C = C + .0055 * u * np.stack([np.cos(q), np.sin(q), 0 * q], -1)
        q = lambda s0, s1, m: None
        w = np.clip(self.lw[np.array([p.vertices[0] for p in self.head.data.polygons])[i]], 0, 1); w = np.where(P[:, 2] < .222, np.maximum(w, s3((.066 - ax) / .03)), w); self.beard = self._str('beard', C, .00095); self.bd = ((C - self.ORG).astype(np.float32), w.astype(np.float32))
        # moustache: two thick horns that sweep out and curl up
        m = 420; s = np.where(np.arange(m) % 2, 1., -1.); a = rs.rand(m); th = rs.rand(m) * 6.28; rr = np.sqrt(rs.rand(m)); path = np.array([(.003, -.1530, .2462), (.020, -.1500, .2395), (.042, -.1330, .2310), (.066, -.1160, .2420), (.078, -.1130, .2660)]); kn = np.linspace(0, 1, 5); uu = np.linspace(0, 1, 18); st = a * .35
        X = []
        for i in range(m):
            v = st[i] + (1 - st[i]) * uu; c_ = np.stack([np.interp(v, kn, path[:, j]) for j in range(3)], -1); c_ = c_ + np.stack([.0 * v, .0 * v, .012 * np.sin(v * 3.14) * 0], -1); wd = .0085 * np.sin(np.clip(v * 1.05 + .16, 0, 1) * 3.14) ** .8; c_ = c_ + np.stack([0 * wd, wd * rr[i] * math.cos(th[i]) * .7, wd * rr[i] * math.sin(th[i])], -1); c_[:, 0] *= s[i]; X.append(c_)
        X = np.array(X); X[:, 1:-1] = (X[:, :-2] + X[:, 1:-1] * 2 + X[:, 2:]) / 4; X[:, 1:-1] = (X[:, :-2] + X[:, 1:-1] * 2 + X[:, 2:]) / 4; self.stache = self._str('stache', X, .0010)
        br = 260; s = np.where(np.arange(br) % 2, 1., -1.); t = rs.rand(br); X = []       # brows: thick, inner ends low
        for i in range(br):
            x = .011 + .046 * t[i]; z = .3235 + .016 * s3(t[i] * 1.25) - .010 * max(0, t[i] - .8) * 5 * .4 + .0065 * (rs.rand() - .5); y = -.1475 + 7.5 * x * x - .0025; d = np.array([.013, .0035, .0055]); v = np.linspace(0, 1, 6)[:, None]; c_ = np.array([x, y, z]) + d * v + np.array([0, -.002, 0]) * np.sin(v * 3.14); c_[:, 0] *= s[i]; X.append(c_)
        X = np.array(X)
        bv = BVHTree.FromPolygons([tuple(p) for p in self.c], [tuple(p.vertices) for p in self.head.data.polygons])
        for i in range(br):
            h = bv.ray_cast(V((X[i, 0, 0], -.4, X[i, 0, 2])), V((0, 1, 0)))
            if h[0]: X[i, :, 1] += h[0].y - X[i, 0, 1] - .0005
        self.brow = self._str('brow', X, .0008)
    def _crown(self, halo):
        """A gold band with beaded edges and rubies, spear points all round; halo: a ring set with arrowheads standing behind."""
        G = self.gold; red = M.gem_mat(self.name + 'ruby', (.55, .012, .012)); bm = bmesh.new(); z0 = .376; tilt = -.16; cc = self.c[np.abs(self.c[:, 2] - z0 - .012 + tilt * (self.c[:, 1] + .034) * 0) < .008]; a0, b0 = np.abs(cc[:, 0]).max() + .004, (cc[:, 1].max() - cc[:, 1].min()) / 2 + .004; cy = (cc[:, 1].max() + cc[:, 1].min()) / 2
        def P(th, z, k=1.): x, y = a0 * k * math.sin(th), -b0 * k * math.cos(th); return V((x, cy + y, z0 + z + (y) * tilt))
        N_ = 96; prof = [(0, 1.0), (.003, 1.035), (.008, 1.04), (.011, 1.01), (.030, 1.02), (.034, 1.05), (.039, 1.055), (.043, 1.02), (.043, .97), (0, .96)]
        R = [[bm.verts.new(P(2 * math.pi * i / N_, z, k)) for z, k in prof] for i in range(N_)]
        for i in range(N_):
            for j in range(len(prof)): bm.faces.new((R[i][j], R[(i + 1) % N_][j], R[(i + 1) % N_][(j + 1) % len(prof)], R[i][(j + 1) % len(prof)]))
        def spear(th, h, w, z=.040):
            o = P(th, z, 1.02); t = V((math.cos(th), math.sin(th), 0)); nn = V((math.sin(th), -math.cos(th), 0)); up = (V((0, 0, 1)) + nn * .16).normalized()
            for u0, w0, u1, w1 in ((0, .16, .45, .13), (.45, .5, .52, .5), (.45, 1., 1., .0)):
                a = [o + up * h * u0 + t * w * w0 * s for s in (-1, 1)]; b = [o + up * h * u1 + t * w * (w1 + .001) * s for s in (-1, 1)]; ca, cb = o + up * h * u0 + nn * w * w0 * .38, o + up * h * (u0 + (u1 - u0) * .25) + nn * w * w0 * .42; cc = o + up * h * u1 + nn * w * w1 * .3; ka, kb = o + up * h * u0 - nn * w * w0 * .3, o + up * h * u1 - nn * w * w1 * .2
                v = [bm.verts.new(q) for q in (a[0], a[1], b[1], b[0], ca, cc, ka, kb)]; [bm.faces.new([v[i] for i in f]) for f in ((0, 4, 5, 3), (4, 1, 2, 5), (1, 6, 7, 2), (6, 0, 3, 7), (0, 6, 1, 4), (3, 5, 2, 7))]
        for i in range(24):
            th = 2 * math.pi * i / 24; big = i % 4 == 0; k = 1.25 if i == 0 else 1.; spear(th, (.125 if big else .070 if i % 2 == 0 else .045) * k, (.017 if big else .010 if i % 2 == 0 else .007))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('crown'); bm.to_mesh(me); bm.free(); me.materials.append(G); setco(me, arr(me) - self.ORG); self._add(bpy.data.objects.new(self.name + '_crown', me))
        def balls(nm, pts, r, mat):
            b = bmesh.new()
            for p, q in zip(pts, r): bmesh.ops.create_icosphere(b, subdivisions=2, radius=q, matrix=Matrix.Translation(p - V(self.ORG)))
            m = bpy.data.meshes.new(nm); b.to_mesh(m); b.free(); smooth(m); m.materials.append(mat); self._add(bpy.data.objects.new(self.name + nm, m))
        balls('_bead', [P(2 * math.pi * i / 84, z, 1.055) for i in range(84) for z in (.0055, .0365)], [.0021] * 168, G); balls('_gem', [P(2 * math.pi * i / 24, .021, 1.045) for i in range(24)], [.0072 if i % 4 == 0 else .0046 for i in range(24)], red)
        if halo:
            bm = bmesh.new(); c = V((0, .070, .425)); S, Q = 96, 10
            for rad, r in ((.128, .0052), (.108, .0030)):
                R = [[bm.verts.new(c + V((math.sin(a) * (rad + r * math.cos(b)), r * math.sin(b), math.cos(a) * (rad + r * math.cos(b))))) for b in [2 * math.pi * j / Q for j in range(Q)]] for a in [2 * math.pi * i / S for i in range(S)]]
                [bm.faces.new((R[i][j], R[(i + 1) % S][j], R[(i + 1) % S][(j + 1) % Q], R[i][(j + 1) % Q])) for i in range(S) for j in range(Q)]
            for i in range(28):
                a = 2 * math.pi * i / 28; d = V((math.sin(a), 0, math.cos(a))); t = V((math.cos(a), 0, -math.sin(a))); o = c + d * .131; h = .034 if i % 2 == 0 else .022; w = h * .32
                v = [bm.verts.new(q) for q in (o + t * w * .25, o - t * w * .25, o + d * h * .35 - t * w, o + d * h, o + d * h * .35 + t * w, o + d * h * .45 + V((0, -.004, 0)), o + d * h * .45 + V((0, .004, 0)))]
                for k in (5, 6): [bm.faces.new((v[p], v[q], v[k])) for p, q in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 0))]
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('halo'); bm.to_mesh(me); bm.free(); me.materials.append(G); setco(me, arr(me) - self.ORG); self._add(bpy.data.objects.new(self.name + '_halo', me))


def M_sphere(r, s=24):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=s, v_segments=s // 2, radius=r); me = bpy.data.meshes.new('ball'); bm.to_mesh(me); bm.free(); smooth(me); return me


# ------------------------------------------------------------------ ornaments
def link(o, g): core.coll(g).objects.link(o); return o
def ico(sub=1):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.); v = np.array([q.co for q in bm.verts], np.float32); f = np.array([[q.index for q in p.verts] for p in bm.faces]); bm.free(); return v, f
def beads(name, P, r, mat, g, sub=2):
    """Many balls in one mesh: P (n,3), r a number or (n,)."""
    P = np.asarray(P, np.float32); v, f = ico(sub); n = len(P); r = np.broadcast_to(np.asarray(r, np.float32), (n,)); X = (P[:, None] + v[None] * r[:, None, None]).reshape(-1, 3); Fc = (f[None] + (np.arange(n) * len(v))[:, None, None]).reshape(-1, 3)
    me = bpy.data.meshes.new(name); me.from_pydata(X.tolist(), [], Fc.tolist()); smooth(me); me.materials.append(mat); return link(bpy.data.objects.new(name, me), g)
def tubes(name, paths, radii, mat, g, sides=8, closed=False):
    """Tubes along point lists; radii one number or one array per path."""
    VV, FF = [], []
    for P, r in zip(paths, radii):
        P = np.asarray(P, float); n = len(P); r = np.broadcast_to(np.asarray(r, float), (n,)); T = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; u = np.cross(T[0], [.13, .31, .94]); u /= np.linalg.norm(u); b0 = sum(len(q) for q in VV)
        for i in range(n):
            u = u - T[i] * u.dot(T[i]); u /= np.linalg.norm(u) + 1e-9; w = np.cross(T[i], u); a = np.linspace(0, 2 * np.pi, sides, endpoint=False)[:, None]; VV.append(P[i] + (np.cos(a) * u + np.sin(a) * w) * r[i])
        base = sum(len(q) for q in VV) - n * sides
        for i in range(n if closed else n - 1):
            j = (i + 1) % n
            for k in range(sides): FF.append((base + i * sides + k, base + i * sides + (k + 1) % sides, base + j * sides + (k + 1) % sides, base + j * sides + k))
    me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(VV).tolist(), [], FF); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); smooth(me); me.materials.append(mat); return link(bpy.data.objects.new(name, me), g)
def resample(P, step):
    P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(2, int(d[-1] / step)); s = np.linspace(0, d[-1], n); return np.stack([np.interp(s, d, P[:, k]) for k in range(3)], -1)


def cuff(T, bone, u0, u1, mat, gem, name, grow=1.10, rows=2):
    """A wide ornamented band fitted round a limb between fractions u0..u1 of a bone, ridden by that bone."""
    b = T.rig.data.bones[bone]; a, e = b.head_local, b.tail_local; ax = (e - a).normalized(); s = ax.cross(V((0, 1, .02))).normalized(); w = ax.cross(s); N_ = 56; prof = [(0, .0), (.02, .0045), (.12, .0055), (.18, .001), (.5, .0035), (.82, .001), (.88, .0055), (.98, .0045), (1, 0)]
    def rad(c, d): h, _ = T.ray(c + d * .22, -d); return (h - c).length if h and (h - c).length < .14 else None
    ang = [2 * math.pi * i / N_ for i in range(N_)]; D = [s * math.cos(q) + w * math.sin(q) for q in ang]; R = []
    for u, h in prof:
        c = a.lerp(e, u0 + (u1 - u0) * u); rr = [rad(c, d) for d in D]; m = np.median([x for x in rr if x]); rr = np.array([x or m for x in rr]); rr = np.minimum(rr, m * 1.35); rr = (np.roll(rr, 1) + rr + np.roll(rr, -1)) / 3; R.append([c + d * (x * grow + h) for d, x in zip(D, rr)])
    bm = bmesh.new(); G = [[bm.verts.new(p) for p in r] for r in R]; [bm.faces.new((G[j][i], G[j][(i + 1) % N_], G[j + 1][(i + 1) % N_], G[j + 1][i])) for j in range(len(G) - 1) for i in range(N_)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); smooth(me); me.materials.append(mat); o = link(bpy.data.objects.new(name, me), T.g); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .003; so.offset = -1
    pts = [R[k][i] for k in (2, 6) for i in range(N_)]; b1 = beads(name + 'b', pts, .0030, mat, T.g, 1); pts = [R[4][i] for i in range(0, N_, 7)]; b2 = beads(name + 'g', pts, .0062, gem, T.g, 2); out = [o, b1, b2]; [T.hang(q, bone) for q in out]; return out


def collar(T, R, drop, z=1.405, spread=100, n=90, lift=.010):
    """A garland's path laid on the chest: radius R round the neck, hanging `drop` lower in front."""
    out = []
    for q in np.linspace(-spread, spread, n):
        a = math.radians(q); x = R * math.sin(a); zz = z - drop * max(0, math.cos(a)) ** 1.6 + (.020 * (abs(q) / 90) ** 2); h, nn = T.ray((x, -.6, zz), (0, 1, 0))
        if h is None: continue
        out.append(tuple(h + nn * lift))
    P = np.array(out); 
    for _ in range(3): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    return P


def strand_light(name, col, k, alpha=.55, spark=0.):
    """Threads of light: brightest at the root, fading to nothing, each with its own strength (EEVEE draws a strand at least a pixel wide, so thin ones must fade by alpha)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); h = n('HairInfo'); u = h.outputs['Intercept']; e = n('Emission', Color=col); v = value(n, k); a = n.m('MULTIPLY', n.m('MULTIPLY', n.m('POWER', n.m('SUBTRACT', 1., u), 1.3), n.rng(u, 0., .06)), n.m('POWER', h.outputs['Random'], 1.8)); a = n.m('MULTIPLY', a, alpha)
    if spark:
        z = n('TexNoise', Scale=46., Vector=n('NewGeometry').outputs['Position']); a = n.m('MULTIPLY', a, n.rng(z.outputs[0], .40, .66, .10, 1. + spark))
    n.s(e.inputs[1], v); t = n('BsdfTransparent'); x = n('MixShader'); n.s(x.inputs[0], n.m('MINIMUM', a, 1.)); n.l(t.outputs[0], x.inputs[1]); n.l(e.outputs[0], x.inputs[2]); n.l(x.outputs[0], n.out.inputs['Surface']); m.surface_render_method = 'DITHERED'; return m, v
