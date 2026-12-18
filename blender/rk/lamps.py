# rk/lamps.py: floating clay diyas on leaf plates, a night lake to float them on, and a starry night sky.
#   night_sky()      world: a procedural gradient with stars for the camera, a night HDRI for the light
#   lake()           a big dark water plane with slow animated ripples (key lake_ripple(t, k) for wind)
#   protos()         the diya-on-a-leaf and flame meshes (instanced by field(), copied by Hero)
#   field()          thousands of floating lamps by geometry nodes; their flames show where r < R, and R is keyed
#                    (field_R(t, R)): key it down and the lamps go out from the edge inwards, up and they light outwards
#   Hero             one lamp as real objects with its own light: snuff(t), light(t), half(t), move(t, xy)
#   puff()           a small volume puff of smoke (a snuffed flame)
# First used by ad 152 (how many gods: 3,306 lamps down to one).
import bpy, bmesh, math, random
from mathutils import Vector
from . import core, mats
from .core import K, F, FPS, obj_from_bm, lathe

DIYA_R = .08


def _mat_flame(name, strength=26.):
    """A flame: white-gold where it faces the camera, orange at the edges; strength keyable at node 'k'; a per-object
    flicker (Object Info random + a frame driver)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    N.remove(N['Principled BSDF'])
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .45
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (1, .78, .38, 1); ramp.color_ramp.elements[1].color = (1, .28, .03, 1)
    L.new(lw.outputs['Facing'], ramp.inputs['Fac'])
    em = N.new('ShaderNodeEmission'); L.new(ramp.outputs['Color'], em.inputs['Color'])
    k = N.new('ShaderNodeValue'); k.name = 'k'; k.outputs[0].default_value = strength
    oi = N.new('ShaderNodeObjectInfo')
    tm = N.new('ShaderNodeValue'); tm.name = 'time'
    d = tm.outputs[0].driver_add('default_value').driver; d.expression = 'frame/24'
    ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 40.
    L.new(oi.outputs['Random'], ad.inputs[0]); L.new(tm.outputs[0], ad.inputs[2])
    nz = N.new('ShaderNodeTexNoise'); nz.noise_dimensions = '1D'; nz.inputs['Scale'].default_value = 3.
    L.new(ad.outputs[0], nz.inputs['W'])
    fl = N.new('ShaderNodeMapRange'); fl.inputs[3].default_value = .7; fl.inputs[4].default_value = 1.15
    L.new(nz.outputs['Fac'], fl.inputs[0])
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(k.outputs[0], mu.inputs[0]); L.new(fl.outputs[0], mu.inputs[1])
    L.new(mu.outputs[0], em.inputs['Strength'])
    L.new(em.outputs[0], N['Material Output'].inputs['Surface'])
    m['k'] = k.name
    return m


def glow_k(t, pool=None, oil=None, interp='SINE'):
    pm, om = glows()
    if pool is not None: K(pm.materials[0].node_tree.nodes['k'].outputs[0], 'default_value', t, pool, interp)
    if oil is not None: K(om.materials[0].node_tree.nodes['k'].outputs[0], 'default_value', t, oil, interp)


def flame_k(mat, t, v, interp='SINE'):
    K(mat.node_tree.nodes['k'].outputs[0], 'default_value', t, v, interp)


_PROTO = {}
def protos(lod=0):
    """(diya mesh, flame mesh, materials). The diya: a clay bowl with a pinched spout, oil, a wick, sitting on a
    round leaf plate (dona) of overlapping leaves; ~.3 m across. Built once, unlinked from the scene."""
    if lod in _PROTO: return _PROTO[lod]
    M = mats.MATS
    clay = M.get('clay') or mats.principled('clay', (.42, .17, .07), .78)
    clay_in = M.get('clay_in') or mats.principled('clay_in', (.25, .09, .04), .7)
    oil = M.get('oil') or mats.principled('oil', (.55, .36, .08), .12)
    leaf = M.get('leaf') or mats.principled('leaf', (.16, .26, .07), .62)
    leaf2 = M.get('leaf_dry') or mats.principled('leaf_dry', (.32, .3, .12), .7)
    marig = M.get('mari_f') or mats.principled('mari_f', (1, .36, .02), .75)
    wick = M.get('wick') or mats.principled('wick', (.9, .86, .75), .9)
    R = DIYA_R
    bm = bmesh.new()
    # the bowl (lathe), its spout pulled out along +X
    segs = 40 if lod == 0 else 12; prof = [(0, 0), (R * .55, 0), (R * .9, R * .18), (R, R * .42), (R * .97, R * .5), (R * .82, R * .44), (R * .55, R * .3), (0, R * .26)]
    rings = [[bm.verts.new((r * math.cos(2 * math.pi * i / segs), r * math.sin(2 * math.pi * i / segs), z)) for i in range(segs)] for r, z in prof]
    for a_, b_ in zip(rings, rings[1:]):
        for i in range(segs):
            j = (i + 1) % segs; bm.faces.new((a_[i], a_[j], b_[j], b_[i]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    for v in bm.verts:
        a = math.atan2(v.co.y, v.co.x); s = math.exp(-(a / .42) ** 2)
        if v.co.z > R * .3: v.co.x += s * R * .45 * (v.co.z / (R * .5)); v.co.y *= 1 - .45 * s * (v.co.z / (R * .5))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = True; f.material_index = 1 if (f.calc_center_median().z > R * .26 and f.normal.z > .3 and f.calc_center_median().length < R * .8) else 0
    # the oil pool
    oilr = [bm.verts.new((R * .78 * math.cos(2 * math.pi * i / 24), R * .78 * math.sin(2 * math.pi * i / 24), R * .36)) for i in range(24)]
    fo = bm.faces.new(oilr); fo.material_index = 2; fo.smooth = True
    # the wick, lying in the spout
    w = bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=.006, radius2=.004, depth=.05)['verts']
    for v in w:
        z = v.co.z; v.co.z = 0; v.co.x += z  # lie along X
        v.co.rotate(__import__('mathutils').Euler((0, -.5, 0)))
        v.co += Vector((R * .95, 0, R * .5))
    for f in bm.faces:
        if all(v in w for v in f.verts): f.material_index = 6
    # the leaf plate: 7 overlapping leaves round a disc, a little cupped, and three marigold petals' worth of flowers
    for k_ in range(8 if lod == 0 else 4):
        a = 2 * math.pi * k_ / (8 if lod == 0 else 4) + .2
        lv = []; NL = 11 if lod == 0 else 4
        L_, Wd = R * 2.0, R * (.95 if lod == 0 else 1.3)
        for i in range(NL):
            u = i / (NL - 1)
            for s in (-1, 1):
                x = u * L_; y = s * Wd * math.sin(math.pi * u) ** .8
                lv.append((x, y))
        verts = []
        for i in range(NL):
            for s in (0, 1):
                x, y = lv[i * 2 + s]
                z = -.012 + .04 * (x / L_) ** 2 + .004 * k_ % 3 * .002
                verts.append(bm.verts.new((x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), z + k_ * .0012)))
        for i in range(NL - 1):
            f = bm.faces.new((verts[i * 2], verts[i * 2 + 2], verts[i * 2 + 3], verts[i * 2 + 1])); f.material_index = 3 if k_ % 3 else 4; f.smooth = True
    for k_ in range(5 if lod == 0 else 0):     # marigold heads tucked round the bowl
        a = 2 * math.pi * k_ / 5 + .9
        s = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=R * .28)['verts']
        for v in s:
            v.co *= 1 + .16 * math.sin(v.co.x * 300 + k_) * math.sin(v.co.y * 300); v.co.z *= .65
            v.co += Vector((R * 1.32 * math.cos(a), R * 1.32 * math.sin(a), R * .05))
        for f in bm.faces:
            if all(v in s for v in f.verts): f.material_index = 5; f.smooth = True
    me = bpy.data.meshes.new('diya%d' % lod); bm.to_mesh(me); bm.free()
    for m_ in (clay, clay_in, oil, leaf, leaf2, marig, wick): me.materials.append(m_)
    # the flame: a teardrop
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16 if lod == 0 else 6, v_segments=12 if lod == 0 else 5, radius=.016)
    for v in bm.verts:
        z = v.co.z / .016
        if z > 0: k = max(0., 1 - z) ** .9; v.co.x *= .3 + .7 * k; v.co.y *= .3 + .7 * k; v.co.z *= 3.4
        else: v.co.z *= 1.1
    for f in bm.faces: f.smooth = True
    fme = bpy.data.meshes.new('flame%d' % lod); bm.to_mesh(fme); bm.free()
    fme.transform(__import__('mathutils').Matrix.Translation((0, 0, .016)))
    _PROTO[lod] = (me, fme)
    return _PROTO[lod]


FLAME_AT = Vector((DIYA_R * 1.22, 0, DIYA_R * .58))    # where the flame sits on the diya (the wick's tip)


def _glow_mat(name, col, strength, power=2.):
    """Additive light with a radial falloff (a pool of lamplight on the water, the lit oil): transparent elsewhere."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    N.remove(N['Principled BSDF'])
    tc = N.new('ShaderNodeTexCoord'); gr = N.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
    L.new(tc.outputs['Object'], gr.inputs['Vector'])
    pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = power; L.new(gr.outputs['Fac'], pw.inputs[0])
    k = N.new('ShaderNodeValue'); k.name = 'k'; k.outputs[0].default_value = strength
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(pw.outputs[0], mu.inputs[0]); L.new(k.outputs[0], mu.inputs[1])
    em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*col, 1); L.new(mu.outputs[0], em.inputs['Strength'])
    tr = N.new('ShaderNodeBsdfTransparent'); ad = N.new('ShaderNodeAddShader'); L.new(tr.outputs[0], ad.inputs[0]); L.new(em.outputs[0], ad.inputs[1])
    L.new(ad.outputs[0], N['Material Output'].inputs['Surface'])
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    return m


_GLOW = {}
def glows():
    """(pool mesh, oil-glow mesh): a disc on the water under a lamp (r .5 m) and a disc on the oil; the gradient runs on
    object coordinates, so each is a unit disc scaled by its object."""
    if _GLOW: return _GLOW['m']
    pm = _glow_mat('pool', (1, .42, .1), float(core.A.get('pool', .55)), 2.6)
    om = _glow_mat('oilglow', (1, .55, .18), 2.2, 1.)
    def disc(name, mat):
        bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=20, radius=1.)
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat); return me
    _GLOW['m'] = (disc('pool', pm), disc('oilg', om))
    return _GLOW['m']
POOL_S = (.3, .3, .3); OIL_S = (DIYA_R * .75, DIYA_R * .75, 1); OIL_AT = Vector((0, 0, DIYA_R * .37))


def _proto_colls(fmat, lod=0):
    me, fme = protos(lod)
    cd = bpy.data.collections.new('proto_diya'); cf = bpy.data.collections.new('proto_flame')
    d = bpy.data.objects.new('proto_diya', me); cd.objects.link(d)
    f = bpy.data.objects.new('proto_flame', fme.copy()); f.data.materials.append(fmat); f.location = FLAME_AT; f.visible_shadow = False
    cf.objects.link(f)
    pme, ome = glows()
    for nm, me_, sc_, at in (('proto_pool', pme, POOL_S, (0, 0, .004)), ('proto_oil', ome, OIL_S, OIL_AT)):
        o = bpy.data.objects.new(nm, me_); o.scale = sc_; o.location = at; o.visible_shadow = False; cf.objects.link(o)
    return cd, cf


def field(name, pts, g, strength=26., R0=1e4, lod=0):
    """Lamps at pts [(x, y)] floating at z = 0; flames lit where distance-from-origin < R (a modifier input, keyed by
    field_R). Returns (object, flame material). The flames flicker; the lamps bob and turn slowly."""
    fmat = _mat_flame(name + '_flame', strength)
    cd, cf = _proto_colls(fmat, lod)
    me = bpy.data.meshes.new(name + '_pts'); me.from_pydata([(x, y, 0) for x, y in pts], [], [])
    ar = me.attributes.new('r', 'FLOAT', 'POINT'); ar.data.foreach_set('value', [math.hypot(x, y) for x, y in pts])
    o = bpy.data.objects.new(name, me); core.coll(g).objects.link(o)
    ng = bpy.data.node_groups.new(name + '_gn', 'GeometryNodeTree')
    ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    sR = ng.interface.new_socket('R', in_out='INPUT', socket_type='NodeSocketFloat')
    ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    N = ng.nodes; L = ng.links
    gi = N.new('NodeGroupInput'); go = N.new('NodeGroupOutput')
    # bob: z += .01 sin(1.6 t + 6.3 rnd); turn: random yaw + a slow drift
    st = N.new('GeometryNodeInputSceneTime')
    rnd = N.new('FunctionNodeRandomValue'); rnd.data_type = 'FLOAT'
    rv = [o for o in rnd.outputs if o.type == 'VALUE' and o.enabled][0]
    ph = N.new('ShaderNodeMath'); ph.operation = 'MULTIPLY_ADD'; ph.inputs[1].default_value = 6.28
    L.new(rv, ph.inputs[0]); mt = N.new('ShaderNodeMath'); mt.operation = 'MULTIPLY'; mt.inputs[1].default_value = 1.6
    L.new(st.outputs['Seconds'], mt.inputs[0]); L.new(mt.outputs[0], ph.inputs[2])
    sn = N.new('ShaderNodeMath'); sn.operation = 'SINE'; L.new(ph.outputs[0], sn.inputs[0])
    amp = N.new('ShaderNodeMath'); amp.operation = 'MULTIPLY'; amp.inputs[1].default_value = .008; L.new(sn.outputs[0], amp.inputs[0])
    cz = N.new('ShaderNodeCombineXYZ'); L.new(amp.outputs[0], cz.inputs['Z'])
    sp = N.new('GeometryNodeSetPosition'); L.new(gi.outputs[0], sp.inputs['Geometry']); L.new(cz.outputs[0], sp.inputs['Offset'])
    yaw = N.new('ShaderNodeMath'); yaw.operation = 'MULTIPLY_ADD'; yaw.inputs[1].default_value = 6.28
    L.new(rv, yaw.inputs[0]); dr = N.new('ShaderNodeMath'); dr.operation = 'MULTIPLY'; dr.inputs[1].default_value = .04
    L.new(st.outputs['Seconds'], dr.inputs[0]); L.new(dr.outputs[0], yaw.inputs[2])
    tl = N.new('ShaderNodeMath'); tl.operation = 'MULTIPLY'; tl.inputs[1].default_value = .05; L.new(sn.outputs[0], tl.inputs[0])
    cr = N.new('ShaderNodeCombineXYZ'); L.new(tl.outputs[0], cr.inputs['X']); L.new(yaw.outputs[0], cr.inputs['Z'])
    e2r = N.new('FunctionNodeEulerToRotation'); L.new(cr.outputs[0], e2r.inputs[0])
    ci1 = N.new('GeometryNodeCollectionInfo'); ci1.inputs['Collection'].default_value = cd; ci1.inputs['Reset Children'].default_value = True
    ci2 = N.new('GeometryNodeCollectionInfo'); ci2.inputs['Collection'].default_value = cf; ci2.inputs['Reset Children'].default_value = False
    ip1 = N.new('GeometryNodeInstanceOnPoints'); L.new(sp.outputs[0], ip1.inputs['Points']); L.new(ci1.outputs[0], ip1.inputs['Instance']); L.new(e2r.outputs[0], ip1.inputs['Rotation'])
    na = N.new('GeometryNodeInputNamedAttribute'); na.data_type = 'FLOAT'; na.inputs['Name'].default_value = 'r'
    cmp = N.new('FunctionNodeCompare'); cmp.data_type = 'FLOAT'; cmp.operation = 'LESS_THAN'
    L.new(na.outputs[0], cmp.inputs['A']); L.new(gi.outputs['R'], cmp.inputs['B'])
    ip2 = N.new('GeometryNodeInstanceOnPoints'); L.new(sp.outputs[0], ip2.inputs['Points']); L.new(ci2.outputs[0], ip2.inputs['Instance'])
    L.new(e2r.outputs[0], ip2.inputs['Rotation']); L.new(cmp.outputs[0], ip2.inputs['Selection'])
    jn = N.new('GeometryNodeJoinGeometry'); L.new(ip1.outputs[0], jn.inputs[0]); L.new(ip2.outputs[0], jn.inputs[0])
    L.new(jn.outputs[0], go.inputs[0])
    md = o.modifiers.new('GN', 'NODES'); md.node_group = ng
    o['R_id'] = sR.identifier; _gn_in(md, sR.identifier).value = R0
    return o, fmat


def _gn_in(md, sid):
    """A geometry-nodes modifier input (Blender 5: md.properties.inputs.<Socket_n>.value; older: md[<Socket_n>])."""
    return getattr(md.properties.inputs, sid)


def field_R(o, t, R, interp='LINEAR'):
    sid = o['R_id']; md = o.modifiers['GN']; s = _gn_in(md, sid); s.value = float(R)
    path = s.path_from_id('value')
    o.keyframe_insert(path, frame=F(t))
    for fc in core.fcurves_of(o.animation_data.action):
        if fc.data_path == path:
            for kp in fc.keyframe_points:
                if abs(kp.co[0] - F(t)) < .01: kp.interpolation = interp; kp.easing = 'EASE_IN_OUT'


_HERO_MAT = None
class Hero:
    """One lamp as real objects (shared meshes) with a point light at its flame. snuff/light/half key the flame's
    scale and the light's energy; move keys its place on the water."""
    def __init__(self, name, xy, g, energy=2.2, yaw=None, z=0.):
        global _HERO_MAT
        me, fme = protos(); hn = sum(ord(c) * (i + 1) for i, c in enumerate(name))
        if _HERO_MAT is None: _HERO_MAT = _mat_flame('hero_flame', 26.)
        self.root = bpy.data.objects.new(name, None); core.coll(g).objects.link(self.root)
        self.root.location = (xy[0], xy[1], z); self.root.rotation_euler = (0, 0, random.random() * 6.28 if yaw is None else yaw)
        self.body = bpy.data.objects.new(name + '_d', me); core.coll(g).objects.link(self.body); self.body.parent = self.root
        self.flame = bpy.data.objects.new(name + '_f', fme); core.coll(g).objects.link(self.flame); self.flame.parent = self.root
        if not fme.materials: fme.materials.append(_HERO_MAT)
        self.flame.location = FLAME_AT; self.flame.visible_shadow = False
        pme, ome = glows(); self.glo = []
        for nm, me_, sc_, at in (('_pool', pme, POOL_S, (0, 0, .004)), ('_oil', ome, OIL_S, OIL_AT)):
            o = bpy.data.objects.new(name + nm, me_); o.scale = sc_; o.location = at; o.visible_shadow = False
            core.coll(g).objects.link(o); o.parent = self.root; self.glo.append((o, Vector(sc_)))
        ld = bpy.data.lights.new(name + '_l', 'POINT'); ld.energy = energy; ld.color = (1, .52, .18); ld.shadow_soft_size = .015
        self.light = bpy.data.objects.new(name + '_l', ld); core.coll(g).objects.link(self.light); self.light.parent = self.root
        self.light.location = FLAME_AT + Vector((0, 0, .035)); self.E = energy
        self.objs = [self.root, self.body, self.flame, self.light] + [o for o, _ in self.glo]
        # a flicker on the flame's shape (a driver on its scale) and the light
        for i in range(3):
            d = self.flame.driver_add('delta_scale', i).driver
            d.expression = ('1+.06*sin(frame*1.7+%d)*sin(frame*.61+%d)' % (hn % 7, i)) if i == 2 else '1+.03*sin(frame*2.3+%d)' % (hn % 5)
        d = ld.driver_add('energy').driver
        v = d.variables.new(); v.name = 'b'; v.targets[0].id_type = 'LIGHT'; v.targets[0].id = ld; v.targets[0].data_path = '["base"]'
        ld['base'] = energy
        d.expression = 'b*(0.85+0.15*sin(frame*1.3+%d)*sin(frame*.47+%d))' % (hn % 9, hn % 4)

    def _set(self, t, s, e, dur, interp='SINE'):
        dur = max(dur, 1.01 / FPS)     # both keys on one frame would leave only the second
        K(self.flame, 'scale', t, tuple(self.flame.scale), 'SINE')
        K(self.light.data, '["base"]', t, self.light.data['base'], 'SINE')
        K(self.flame, 'scale', t + dur, (s, s, s), 'CONSTANT'); K(self.light.data, '["base"]', t + dur, e, 'CONSTANT')
        for o, s0 in self.glo:
            K(o, 'scale', t, tuple(o.scale), 'SINE'); K(o, 'scale', t + dur, tuple(s0 * max(s, 1e-4)), 'CONSTANT')

    def snuff(self, t, dur=.18): self._set(t, 0., 0., dur)
    def light_up(self, t, dur=.3, k=1.): self._set(t, k, self.E * k, dur)
    def half(self, t, dur=.35): self._set(t, .5, self.E * .35, dur)

    def move(self, t, xy, z=None, interp='SINE'):
        loc = (xy[0], xy[1], self.root.location.z if z is None else z); K(self.root, 'location', t, loc, interp)

    def top(self):
        return tuple(Vector(self.root.location) + FLAME_AT + Vector((0, 0, .05)))


def puff(name, loc, t, g, dur=2.2, size=.08):
    """A small rising puff of grey smoke from t (a snuffed flame)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes
    N.remove(N['Principled BSDF']); pv = N.new('ShaderNodeVolumePrincipled'); pv.inputs['Color'].default_value = (.55, .55, .58, 1)
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6; nz.inputs['Detail'].default_value = 4
    gr = N.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
    tc = N.new('ShaderNodeTexCoord'); m.node_tree.links.new(tc.outputs['Object'], gr.inputs['Vector']); m.node_tree.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; m.node_tree.links.new(gr.outputs['Fac'], mu.inputs[0]); m.node_tree.links.new(nz.outputs['Fac'], mu.inputs[1])
    dk = N.new('ShaderNodeMath'); dk.operation = 'MULTIPLY'; dk.name = 'dk'; m.node_tree.links.new(mu.outputs[0], dk.inputs[0]); dk.inputs[1].default_value = 0
    m.node_tree.links.new(dk.outputs[0], pv.inputs['Density'])
    m.node_tree.links.new(pv.outputs[0], N['Material Output'].inputs['Volume'])
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=1)
    o = obj_from_bm(name, bm, m, g, loc=loc); o.scale = (size, size, size * 1.6)
    d = dk.inputs[1]
    K(d, 'default_value', t - .05, 0., 'SINE'); K(d, 'default_value', t + .25, 14., 'SINE'); K(d, 'default_value', t + dur, 0., 'CONSTANT')
    K(o, 'location', t, loc, 'LINEAR'); K(o, 'location', t + dur, (loc[0] + .05, loc[1], loc[2] + .45), 'LINEAR')
    K(o, 'scale', t, (size * .5, size * .5, size), 'LINEAR'); K(o, 'scale', t + dur, (size * 2.2, size * 2.2, size * 4), 'LINEAR')
    return o


def night_sky(hdri='qwantani_night_puresky', light=.35, horizon=(.03, .04, .075), zenith=(.003, .005, .013), stars=1.):
    """The world: what the camera sees is a gradient (horizon to zenith) with stars; what lights the set is a night
    HDRI at `light`. Returns (world, background strength node for the camera's sky)."""
    import os
    w = bpy.data.worlds.new('night'); core.sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links
    bgL = N['Background']
    env = N.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(core.ROOT, 'assets/bl/hdri', hdri + '.hdr'))
    L.new(env.outputs['Color'], bgL.inputs['Color']); bgL.inputs['Strength'].default_value = light
    tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sep.inputs[0])
    nrm = N.new('ShaderNodeVectorMath'); nrm.operation = 'NORMALIZE'; L.new(tc.outputs['Generated'], nrm.inputs[0])
    sz = N.new('ShaderNodeSeparateXYZ'); L.new(nrm.outputs[0], sz.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = .55; L.new(sz.outputs['Z'], mr.inputs[0])
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (*horizon, 1); ramp.color_ramp.elements[1].color = (*zenith, 1)
    ramp.color_ramp.interpolation = 'EASE'; L.new(mr.outputs[0], ramp.inputs['Fac'])
    vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 260; vo.feature = 'F1'; L.new(nrm.outputs[0], vo.inputs['Vector'])
    st = N.new('ShaderNodeMapRange'); st.inputs[1].default_value = .045; st.inputs[2].default_value = .0; L.new(vo.outputs['Distance'], st.inputs[0])
    pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 6; L.new(st.outputs[0], pw.inputs[0])
    br = N.new('ShaderNodeMath'); br.operation = 'MULTIPLY'; L.new(pw.outputs[0], br.inputs[0])
    cr = N.new('ShaderNodeMath'); cr.operation = 'POWER'; cr.inputs[1].default_value = 3; L.new(vo.outputs['Color'], cr.inputs[0])
    cm = N.new('ShaderNodeMath'); cm.operation = 'MULTIPLY'; cm.inputs[1].default_value = 2.5 * stars; L.new(cr.outputs[0], cm.inputs[0]); L.new(cm.outputs[0], br.inputs[1])
    hz = N.new('ShaderNodeMapRange'); hz.inputs[1].default_value = .02; hz.inputs[2].default_value = .2; L.new(sz.outputs['Z'], hz.inputs[0])
    sm = N.new('ShaderNodeMath'); sm.operation = 'MULTIPLY'; L.new(br.outputs[0], sm.inputs[0]); L.new(hz.outputs[0], sm.inputs[1])
    add = N.new('ShaderNodeMix'); add.data_type = 'RGBA'; add.blend_type = 'ADD'; add.inputs[0].default_value = 1
    L.new(ramp.outputs['Color'], add.inputs[6]); cc = N.new('ShaderNodeCombineColor')
    for s in ('Red', 'Green', 'Blue'): L.new(sm.outputs[0], cc.inputs[s])
    L.new(cc.outputs[0], add.inputs[7])
    bgC = N.new('ShaderNodeBackground'); L.new(add.outputs[2], bgC.inputs['Color']); bgC.inputs['Strength'].default_value = 1.
    lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); L.new(bgL.outputs[0], mx.inputs[1]); L.new(bgC.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N['World Output'].inputs['Surface'])
    return w, bgC


def lake(g='lake', size=900, col=(.006, .009, .016), rough=.06):
    """A still, dark lake (z = 0) with slow ripples; returns (object, bump node): key lake_ripple() for wind."""
    m = mats.principled('lake', col, rough); nt = m.node_tree; N = nt.nodes; L = nt.links; p = N['Principled BSDF']
    p.inputs['IOR'].default_value = 1.33
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1.6, 1)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.noise_dimensions = '4D'; nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 6
    nz.inputs['Roughness'].default_value = .55
    L.new(mp.outputs['Vector'], nz.inputs['Vector'])
    tm = N.new('ShaderNodeValue'); tm.name = 'time'; d = tm.outputs[0].driver_add('default_value').driver; d.expression = 'frame/24*.12'
    L.new(tm.outputs[0], nz.inputs['W'])
    b = N.new('ShaderNodeBump'); b.name = 'bump'; b.inputs['Strength'].default_value = .12; b.inputs['Distance'].default_value = .02
    L.new(nz.outputs['Fac'], b.inputs['Height']); L.new(b.outputs['Normal'], p.inputs['Normal'])
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size / 2)
    o = obj_from_bm('lake', bm, m, g)
    return o, b


def lake_ripple(b, t, k, interp='SINE'):
    K(b.inputs['Strength'], 'default_value', t, k, interp)


def far_shore(g='lake', r0=170, r1=420, h=26, seed=3):
    """Low dark hills in a ring round the lake, far off (silhouettes against the sky)."""
    from mathutils import noise
    bm = bmesh.new(); n = 360; m = 10; rows = []
    for j in range(m + 1):
        r = r0 + (r1 - r0) * j / m; row = []
        for i in range(n):
            a = 2 * math.pi * i / n; P = Vector((math.cos(a) * 3, math.sin(a) * 3, seed))
            hh = h * (.35 + .65 * (noise.noise(P) * .5 + .5)) * (.3 + .7 * (noise.noise(P * 3.1) * .5 + .5)) * math.sin(math.pi * j / m) ** .6
            row.append(bm.verts.new((r * math.cos(a), r * math.sin(a), hh - 1)))
        rows.append(row)
    for a_, b_ in zip(rows, rows[1:]):
        for i in range(n):
            k = (i + 1) % n; bm.faces.new((a_[i], a_[k], b_[k], b_[i]))
    mt = mats.principled('hills', (.01, .012, .015), .95)
    return obj_from_bm('hills', bm, mt, g, smooth=True)
