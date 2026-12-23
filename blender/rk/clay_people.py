# rk/clay_people.py: claymation people (the Laika/Coraline stop-motion look) built in code: metaball clay heads with
# real eyeballs (a painted iris that turns with the ball, lids that open, blink and droop), brows and mouths that key
# per shot, sculpted hair, hands with curling fingers, feet (turned backwards for a chudail), clothes as clay, and the
# expression API Face.expr(t, ...). Built at the origin facing -Y (the camera side), Z up, metres; place a character by
# keying its root empty. First reel: reel/chudail-ulte-pair (Munna, Dadi, the chudail). Materials come from rk/toy.py
# (felt = matte clay with a fibre in the albedo). Every Clay family needs its own name base (no dots: Blender merges
# metaball objects whose names share the part before the first dot).
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler, Quaternion
from . import core, toy
from .core import K

D2R = math.pi / 180


def put(o, cname):
    """Move an object into collection cname (out of the scene root)."""
    for c in list(o.users_collection): c.objects.unlink(o)
    core.coll(cname).objects.link(o); return o


def empty(name, loc=(0, 0, 0), parent=None, cname='cast'):
    e = bpy.data.objects.new(name, None); e.location = loc; e.empty_display_size = .05
    core.coll(cname).objects.link(e)
    if parent: e.parent = parent
    return e


def parent_keep(o, p):
    """Parent o to p keeping o's world placement."""
    bpy.context.view_layer.update(); mw = o.matrix_world.copy(); o.parent = p
    o.matrix_parent_inverse = p.matrix_world.inverted(); o.matrix_world = mw


TRUE = 1 / .575   # a lone metaball element shows ~.575 of its radius (threshold .6, stiffness 2)


class Clay(toy.Clay):
    """toy.Clay with true sizes: e() an ellipsoid of half-sizes `size`, b() a ball of radius r, s() a capsule of radius r
    (what you see when the element stands alone; neighbours melt together and swell where they overlap)."""
    def e(self, co, size, rot=None, neg=False, stiff=2.):
        return self.ball(co, TRUE, size=tuple(x for x in size), rot=rot, stiff=stiff, neg=neg)

    def b(self, co, r, neg=False, stiff=2.):
        return self.ball(co, r * TRUE, stiff=stiff, neg=neg)

    def s(self, a, b, r, stiff=2.):
        return self.seg(a, b, r * TRUE, stiff=stiff)


def clay(name, mat, cname, res=.004, thresh=.6):
    c = Clay(name, mat, res=res, thresh=thresh); put(c.o, cname); return c


def skin(name, hexcol, sss=.12):
    """Clay skin: matte, a soft fingerprint bump, a little light through it."""
    return toy.felt(name, hexcol, rough=.62, sheen=.18, fuzz=.18, scale=90., var=.07, sss=sss, fiber=.05)


def cloth(name, hexcol, weave=1.):
    return toy.felt(name, hexcol, rough=.85, sheen=.35, fuzz=.5 * weave, scale=260., var=.10, fiber=.14)


def weather(m, pores=0., spots=None, cracks=None, darks=(), pore_scale=220.):
    """Age or ruin a clay skin: layers added over a felt() material, in object space (the skull's object = the head's
    own space). pores: a fine pitted bump; spots (hex, scale, amount): freckles or age spots; cracks (hex, scale,
    amount): dark veins that also cut the bump; darks [(centre, radius, amount, hex)]: soft stains (eye sockets)."""
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    tc = [n for n in N if n.bl_idname == 'ShaderNodeTexCoord'][0].outputs['Object']
    col = b.inputs['Base Color'].links[0].from_socket
    nl = b.inputs['Normal'].links; nrm = nl[0].from_socket if nl else None
    def rng(sock, a, c, x, y):
        r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'
        for k, v in zip(('From Min', 'From Max', 'To Min', 'To Max'), (a, c, x, y)): r.inputs[k].default_value = v
        L.new(sock, r.inputs['Value']); return r.outputs['Result']
    def tint(fac, hexc):
        nonlocal col
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(fac, x.inputs['Factor'])
        L.new(col, x.inputs['A']); x.inputs['B'].default_value = (*toy.lin(hexc), 1); col = x.outputs['Result']
    def bump(h, k, d):
        nonlocal nrm
        x = N.new('ShaderNodeBump'); x.inputs['Strength'].default_value = k; x.inputs['Distance'].default_value = d
        L.new(h, x.inputs['Height'])
        if nrm: L.new(nrm, x.inputs['Normal'])
        nrm = x.outputs['Normal']
    if pores:
        v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = pore_scale; L.new(tc, v.inputs['Vector'])
        bump(rng(v.outputs['Distance'], .0, .45, 0, 1), pores, .0012)
    if spots:
        v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = spots[1]; L.new(tc, v.inputs['Vector'])
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = spots[1] * .22; L.new(tc, n.inputs['Vector'])
        k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'
        L.new(rng(v.outputs['Distance'], .12, .3, spots[2], 0), k.inputs[0]); L.new(rng(n.outputs['Fac'], .48, .58, 0, 1), k.inputs[1])
        tint(k.outputs[0], spots[0])
    if cracks:
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = cracks[1] * .9; n.inputs['Detail'].default_value = 3; L.new(tc, n.inputs['Vector'])
        w = N.new('ShaderNodeVectorMath'); w.operation = 'MULTIPLY_ADD'; w.inputs[1].default_value = (.05,) * 3
        L.new(n.outputs['Color'], w.inputs[0]); L.new(tc, w.inputs[2])
        v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = cracks[1]; L.new(w.outputs['Vector'], v.inputs['Vector'])
        tint(rng(v.outputs['Distance'], .0, .045, cracks[2], 0), cracks[0]); bump(rng(v.outputs['Distance'], 0, .04, 0, 1), min(1, 1.1 * cracks[2]), .003)
    for c, r, k, hexc in darks:
        d = N.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = c; L.new(tc, d.inputs[0])
        tint(rng(d.outputs['Value'], r * .55, r, k, 0), hexc)
    L.new(col, b.inputs['Base Color'])
    if nrm: L.new(nrm, b.inputs['Normal'])
    return m


def glossy(name, hexcol, rough=.18, coat=.6):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*toy.lin(hexcol), 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; return m


def hair_mat(name, hexcol, grooves=60., sheen=.3):
    """Sculpted clay hair: tool grooves (a distorted wave) in the bump and a little in the colour."""
    m = toy.felt(name, hexcol, rough=.55, sheen=sheen, fuzz=0, var=.06)
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    tc = [n for n in N if n.bl_idname == 'ShaderNodeTexCoord'][0]
    w = N.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'X'
    w.inputs['Scale'].default_value = grooves; w.inputs['Distortion'].default_value = 7; w.inputs['Detail'].default_value = 3
    w.inputs['Detail Scale'].default_value = 1.5
    L.new(tc.outputs['Object'], w.inputs['Vector'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .002
    L.new(w.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def eye_mat(name, iris_hex, pupil=.34, iris=.58, glow=0., ring_hex='#1a0f08', sclera_hex='#F2ECE2'):
    """An eyeball's material: sclera, a limbal ring, the iris with radial streaks and the pupil, painted by the angle
    from the ball's local -Y axis (so the iris turns with the ball). iris/pupil: their radii as a share of the ball's.
    glow > 0 makes the iris emit (the chudail)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .12; b.inputs['Coat Weight'].default_value = 1.
    b.inputs['Coat Roughness'].default_value = .03
    tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeVectorMath'); nz.operation = 'NORMALIZE'
    L.new(tc.outputs['Object'], nz.inputs[0])
    sp = N.new('ShaderNodeSeparateXYZ'); L.new(nz.outputs['Vector'], sp.inputs[0])
    # r = distance from the front axis on the unit sphere: sqrt(x^2 + z^2), only on the front (y < 0)
    r2 = N.new('ShaderNodeVectorMath'); r2.operation = 'LENGTH'
    cx = N.new('ShaderNodeCombineXYZ'); L.new(sp.outputs['X'], cx.inputs['X']); L.new(sp.outputs['Z'], cx.inputs['Z'])
    L.new(cx.outputs['Vector'], r2.inputs[0])
    back = N.new('ShaderNodeMath'); back.operation = 'GREATER_THAN'; back.inputs[1].default_value = 0.
    L.new(sp.outputs['Y'], back.inputs[0])
    rr = N.new('ShaderNodeMath'); rr.operation = 'MAXIMUM'; L.new(r2.outputs['Value'], rr.inputs[0]); L.new(back.outputs[0], rr.inputs[1])
    ramp = N.new('ShaderNodeValToRGB'); cr = ramp.color_ramp; cr.interpolation = 'EASE'
    ic = toy.lin(iris_hex); dk = tuple(c * .45 for c in ic)
    stops = [(0., (.008, .006, .006)), (pupil - .015, (.008, .006, .006)), (pupil + .01, dk), (pupil + .08, ic),
             (iris - .06, tuple(min(1, c * 1.25) for c in ic)), (iris - .01, toy.lin(ring_hex)), (iris + .02, toy.lin(sclera_hex)),
             (1., tuple(c * .92 for c in toy.lin(sclera_hex)))]
    cr.elements[0].position = stops[0][0]; cr.elements[0].color = (*stops[0][1], 1)
    cr.elements[1].position = stops[-1][0]; cr.elements[1].color = (*stops[-1][1], 1)
    for p_, c_ in stops[1:-1]:
        e = cr.elements.new(p_); e.color = (*c_, 1)
    L.new(rr.outputs[0], ramp.inputs['Fac'])
    # radial streaks in the iris
    at = N.new('ShaderNodeMath'); at.operation = 'ARCTAN2'; L.new(sp.outputs['Z'], at.inputs[0]); L.new(sp.outputs['X'], at.inputs[1])
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 9.; cxa = N.new('ShaderNodeCombineXYZ')
    L.new(at.outputs[0], cxa.inputs['X']); L.new(cxa.outputs['Vector'], ns.inputs['Vector'])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .7; mr.inputs['To Max'].default_value = 1.3
    L.new(ns.outputs['Fac'], mr.inputs['Value'])
    inI = N.new('ShaderNodeMapRange'); inI.inputs['From Min'].default_value = iris - .02; inI.inputs['From Max'].default_value = iris - .05
    L.new(rr.outputs[0], inI.inputs['Value'])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'FLOAT'; L.new(inI.outputs['Result'], mix.inputs['Factor'])
    mix.inputs['A'].default_value = 1.; L.new(mr.outputs['Result'], mix.inputs['B'])
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1.
    L.new(ramp.outputs['Color'], mul.inputs['A']); cc = N.new('ShaderNodeCombineColor')
    for i in range(3): L.new(mix.outputs['Result'], cc.inputs[i])
    L.new(cc.outputs['Color'], mul.inputs['B']); L.new(mul.outputs['Result'], b.inputs['Base Color'])
    if glow:
        # the iris emits; the pupil and sclera don't
        g = N.new('ShaderNodeMapRange'); g.inputs['From Min'].default_value = pupil; g.inputs['From Max'].default_value = pupil + .04
        L.new(rr.outputs[0], g.inputs['Value'])
        g2 = N.new('ShaderNodeMapRange'); g2.inputs['From Min'].default_value = iris - .02; g2.inputs['From Max'].default_value = iris + .01
        g2.inputs['To Min'].default_value = 1.; g2.inputs['To Max'].default_value = 0.
        L.new(rr.outputs[0], g2.inputs['Value'])
        gm = N.new('ShaderNodeMath'); gm.operation = 'MULTIPLY'; L.new(g.outputs['Result'], gm.inputs[0]); L.new(g2.outputs['Result'], gm.inputs[1])
        gs = N.new('ShaderNodeMath'); gs.operation = 'MULTIPLY'; gs.inputs[1].default_value = glow; L.new(gm.outputs[0], gs.inputs[0])
        L.new(mul.outputs['Result'], b.inputs['Emission Color']); L.new(gs.outputs[0], b.inputs['Emission Strength'])
        m['glow_node'] = gs.name
    return m


# ------------------------------------------------------------------ meshes
def uv_sphere(name, r, mat, cname, segs=48, part=None):
    """A sphere; part='upper'/'lower' keeps only that half (eyelid shells)."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=segs // 2, radius=r)
    if part:
        kill = [v for v in bm.verts if (v.co.z < -1e-5 if part == 'upper' else v.co.z > 1e-5)]
        bmesh.ops.delete(bm, geom=kill, context='VERTS')
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); me.materials.append(mat); core.coll(cname).objects.link(o); return o


def rope(name, pts, r, mat, cname, r1=None, segs=12):
    o = toy.rope(name, pts, r, mat, r1=r1, segs=segs)
    if o: put(o, cname)
    return o


def blob(name, loc, scale, mat, cname, rot=(0, 0, 0), segs=32):
    o = toy.blob(name, loc, scale, mat, rot=rot, segs=segs); put(o, cname); return o


# ------------------------------------------------------------------ the eye rig
class Eye:
    """An eyeball in a socket. The socket empty sits at the eye's centre, its -Y the eye's forward; the ball turns in
    it (look), the upper and lower lids are hemisphere shells of the skin that rotate about the socket's X axis.
    lid angles (degrees): upper 0 = half shut, -60 = wide open, +90 = closed; lower 70 = open, 30 = squint up."""
    def __init__(self, name, c, r, mats, cname, parent, tilt=0., lidk=1.07):
        self.r = r
        self.sock = empty(name + '_sock', c, parent, cname); self.sock.rotation_euler = (0, tilt * D2R, 0)
        self.ball = uv_sphere(name + '_ball', r, mats['eye'], cname); self.ball.parent = self.sock
        self.ball.rotation_mode = 'XYZ'
        self.up = uv_sphere(name + '_lidU', r * lidk, mats['lid'], cname, part='upper'); self.up.parent = self.sock
        self.lo = uv_sphere(name + '_lidL', r * (lidk - .015), mats['lid'], cname, part='lower'); self.lo.parent = self.sock
        for o in (self.up, self.lo):
            o.rotation_mode = 'XYZ'
            s = o.modifiers.new('thick', 'SOLIDIFY'); s.thickness = r * .16; s.offset = 1; s.use_rim = True
            sub = o.modifiers.new('sub', 'SUBSURF'); sub.levels = 1; sub.render_levels = 2
        self.set(-55, 72, (0, 0))

    def set(self, up, lo, look=(0, 0)):
        self.up.rotation_euler = (up * D2R, 0, 0); self.lo.rotation_euler = (lo * D2R, 0, 0)
        self.ball.rotation_euler = (look[1] * D2R, 0, look[0] * D2R)

    def key(self, t, up, lo, look=(0, 0), interp='SINE'):
        self.set(up, lo, look)
        for o in (self.up, self.lo, self.ball): K(o, 'rotation_euler', t, tuple(o.rotation_euler), interp)


class Face:
    """A head's moving features: two Eyes, two brows on pivots, mouth variants, a jaw/mouth blob that opens with the
    voice, and the head pivot (neck) for turns and tilts. Keys go through expr()."""
    def __init__(self):
        self.eyes = []; self.brows = []; self.mouths = {}; self.jaw = None; self.pivot = None; self.cur_mouth = None
        self.tears = []

    def expr(self, t, up=None, lo=None, look=(0, 0), brow=(0, 0), mouth=None, interp='SINE', head=None, asym=0.):
        """up/lo: lid angles (both eyes); look: (yaw, pitch) degrees (+yaw = to the face's left = screen right when it
        faces the camera, +pitch = up); brow: (raise in brow-heights, inner tilt degrees: + = worried, - = angry);
        mouth: a variant name; head: (yaw, pitch, roll) degrees of the head pivot; asym: lids differ L/R by this."""
        up = -55 if up is None else up; lo = 72 if lo is None else lo
        for i, e in enumerate(self.eyes):
            e.key(t, up + (asym if i else -asym), lo, look, interp)
        for i, (pv, base, side) in enumerate(self.brows):
            pv.location = (base[0], base[1], base[2] + brow[0] * .012 * self.scale)
            pv.rotation_euler = (0, side * brow[1] * D2R, 0)
            K(pv, 'location', t, tuple(pv.location), interp); K(pv, 'rotation_euler', t, tuple(pv.rotation_euler), interp)
        if mouth:
            for k, o in self.mouths.items():
                v = (k != mouth)
                o.hide_render = v; o.keyframe_insert('hide_render', frame=core.F(t))
                o.hide_viewport = v; o.keyframe_insert('hide_viewport', frame=core.F(t))
        if head is not None and self.pivot:
            self.pivot.rotation_euler = (head[1] * D2R, head[2] * D2R, head[0] * D2R)
            K(self.pivot, 'rotation_euler', t, tuple(self.pivot.rotation_euler), interp)

    def blink(self, t, up=-55, lo=72, look=(0, 0), d=.16):
        """A blink centred on t (lids from up/lo to shut and back)."""
        for e in self.eyes:
            e.key(t - d, up, lo, look); e.key(t - d * .3, 92, 62, look); e.key(t + d * .2, 92, 62, look); e.key(t + d, up, lo, look)

    def talk(self, env, t0, t1, k=1., closed=.15):
        """Open the jaw blob with a voice envelope env(t) in 0..1 between t0 and t1 (keys at the render fps)."""
        if not self.jaw: return
        s0 = tuple(self.jaw['s0']); f = 1 / core.FPS; t = t0
        while t <= t1 + 1e-6:
            o = closed + (1 - closed) * min(1, env(t) * k)
            self.jaw.scale = (s0[0] * (.85 + .15 * o), s0[1], s0[2] * o); K(self.jaw, 'scale', t, tuple(self.jaw.scale), 'LINEAR')
            t += f
        self.jaw.scale = (s0[0] * .85, s0[1], s0[2] * closed); K(self.jaw, 'scale', t1 + f, tuple(self.jaw.scale), 'CONSTANT')


def build_head(name, P, cname):
    """A clay head at the origin (neck base at 0, face to -Y) from a parameter dict P; returns (Face, root, parts).
    P keys: carve [((x, y, z), (half-sizes), negative?)] extra clay; skin (mat), lid (mat), eye (mat), brow (mat), mouth (mat), H (head centre z), cr (cranium radii a, b, c),
    jaw (radii), jawz, chin, nose ('kid'|'old'|'fine'), ear, er (eye radius), ex, ez (eye placement), etilt, brow_w,
    brow_r, wrinkles (0..1), cheek (0..1)."""
    S = P.get('scale', 1.)
    root = empty(name + '_root', (0, 0, 0), None, cname)
    pv = empty(name + '_neck', (0, 0, 0), root, cname); pv.rotation_mode = 'XYZ'
    H = P['H']; a, b, c = P['cr']
    hc = clay(name + '_skull', P['skin'], cname, res=P.get('res', .0035))
    hc.e((0, 0, H), (a, b, c))
    ja, jb, jc = P['jaw']
    hc.e((0, -b * .22, H - c * P.get('jawz', .42)), (ja, jb, jc))
    if P.get('cheek'):
        for s in (-1, 1): hc.e((s * a * .42, -b * .5, H - c * .3), (a * .3 * P['cheek'], b * .3, c * .25 * P['cheek']))
    if P.get('chin'): hc.e((0, -b * .55, H - c * .8), (a * .22, b * .22, c * .16 * P['chin']))
    hc.e((0, -b * .68, H + c * .14), (a * .6, b * .26, c * .13))       # brow ridge
    er_ = P.get('ear', 1.)
    for s in (-1, 1): hc.e((s * a * .97, b * .05, H - c * .12), (a * .1 * er_, b * .14 * er_, c * .22 * er_))
    hc.s((0, b * .05, -c * .3), (0, 0, H - c * .6), P.get('neck', a * .36))
    nz = H - c * P.get('nosez', .16)
    if P.get('nose') == 'old':
        hc.s((0, -b * .92, nz + c * .24), (0, -b * 1.1, nz - c * .02), a * .07)
        hc.e((0, -b * 1.08, nz - c * .05), (a * .12, b * .11, c * .085))
    elif P.get('nose') == 'fine':
        hc.s((0, -b * .9, nz + c * .2), (0, -b * 1.03, nz - c * .02), a * .05)
        hc.e((0, -b * 1.02, nz - c * .05), (a * .085, b * .085, c * .065))
    else:
        hc.s((0, -b * .92, nz + c * .2), (0, -b * 1.02, nz), a * .055)
        hc.e((0, -b * 1.0, nz - c * .01), (a * .13, b * .13, c * .1))
    for s in (-1, 1): hc.e((s * a * .085, -b * .94, nz - c * .05), (a * .06, b * .07, c * .05))
    for co, size, neg in P.get('carve', ()): hc.e(co, size, neg=neg)      # extra lumps and hollows (sockets, gaunt cheeks)
    put(hc.o, cname); hc.o.parent = pv
    face = Face(); face.pivot = pv; face.scale = S
    bpy.context.view_layer.update()
    Sf = toy.Surface([hc.o])
    # eyes: centre inside the surface so the ball shows ~60%
    er = P['er']; ex = P['ex']; ez = H + P.get('ez', 0)
    for s in (-1, 1):
        loc, nor = Sf.hit(s * ex, ez)
        if loc is None: loc = Vector((s * ex, -b * .8, ez))
        cen = Vector((s * ex, loc.y + er * P.get('sink', .5), ez))
        # carve the socket a touch so the lids sit in the clay
        e = Eye(name + ('_eL' if s > 0 else '_eR'), cen, er, P, cname, pv, tilt=-s * P.get('etilt', 0))
        face.eyes.append(e)
    # brows on pivots at their inner ends
    bw = P.get('brow_w', ex * 1.25); bz = ez + er * P.get('brow_z', 1.3)
    for s in (-1, 1):
        x0 = s * ex * .32
        loc, nor = Sf.hit(x0, bz)
        if loc is None: continue
        bp = empty(name + '_brow%d' % s, (x0, loc.y - .002, bz), pv, cname); bp.rotation_mode = 'XYZ'
        pts = []
        for k in range(7):
            u = k / 6; x = x0 + s * bw * u; z = bz + .25 * er * math.sin(math.pi * min(1, u * 1.15)) - er * .25 * u
            l2, n2 = Sf.hit(x, z)
            if l2 is not None: pts.append(l2 + n2 * .004 - Vector((x0, loc.y - .002, bz)))
        br = rope(name + '_bw%d' % s, pts, P.get('brow_r', er * .16), P['brow'], cname, r1=P.get('brow_r', er * .16) * .6)
        if br: br.parent = bp
        face.brows.append((bp, tuple(bp.location), s))
    # mouths: variants on the surface (snapped), one shown at a time; the jaw blob opens with the voice
    mz = H - c * P.get('mouthz', .52); mw = P.get('mouth_w', a * .22)
    def curve(nm, prof, r=P.get('lip_r', er * .12)):
        pts = []
        for x, dz in prof:
            l2, n2 = Sf.hit(x * mw, mz + dz * mw)
            if l2 is not None: pts.append(l2 + n2 * .003)
        o = rope(name + '_m_' + nm, pts, r, P['mouth'], cname); o.parent = pv; face.mouths[nm] = o
    curve('flat', [(-1, .02), (-.5, -.02), (0, -.03), (.5, -.02), (1, .02)])
    curve('frown', [(-1, -.22), (-.5, -.04), (0, .02), (.5, -.04), (1, -.22)])
    curve('worry', [(-1, -.12), (-.6, .04), (-.2, -.05), (.2, -.05), (.6, .04), (1, -.12)])
    curve('smile', [(-1.15, .2), (-.5, -.12), (0, -.18), (.5, -.12), (1.15, .2)])
    curve('grin', [(-1.4, .35), (-.7, -.08), (0, -.16), (.7, -.08), (1.4, .35)])
    l2, n2 = Sf.hit(0, mz - mw * .1)
    if l2 is not None:
        jw = blob(name + '_jaw', l2 + n2 * -.002, (mw * .62, mw * .25, mw * .42), P['mouthin'], cname)
        jw.parent = pv; jw['s0'] = tuple(jw.scale); face.jaw = jw; face.mouths['open'] = jw
    face.surface = Sf; face.skull = hc; face.H = H; face.cr = (a, b, c)
    face.expr(0, mouth='flat')
    return face, root, hc


# ------------------------------------------------------------------ hands and feet
def hand(name, mat, cname, r=.01, L=.075, curl=(20, 20, 20, 20), thumb=(30, 20), spread=8., side=1, nails=None,
         bony=0., palm=None, wrist=.3):
    """A clay hand at the origin: the wrist at 0, fingers along +Z, the palm facing -Y. side=1 a right hand (thumb on
    -X when the palm faces the camera), -1 a left. curl: degrees per finger (index..little), applied at each knuckle;
    nails: a material for (long) nails. Returns (root empty, clay)."""
    root = empty(name, (0, 0, 0), None, cname); root.rotation_mode = 'XYZ'
    cl = clay(name + '_c', mat, cname, res=r * .3)
    pw = palm or (r * 4.4, r * 1.5, L * .55)
    cl.e((0, 0, pw[2] * .55), (pw[0] * .5, pw[1], pw[2] * .55))
    cl.s((0, 0, -wrist * L), (0, 0, pw[2] * .2), r * 1.6)
    lens = (1., 1.1, 1.02, .82)
    nail_pts = []
    for i in range(4):
        x = side * (-.36 + .24 * i) * pw[0] * (1 + .02 * spread)
        ang = (-.5 + i / 3) * spread * D2R * side
        p = Vector((x, 0, pw[2] * .98)); d = Vector((math.sin(ang), 0, math.cos(ang)))
        seglen = L * .23 * lens[i]; rr = r * (1. - .06 * i)
        for k in range(3):
            # curl bends the finger toward -Y (into the palm)
            a_ = curl[i] * D2R * (k + 1) * .8
            dd = (d * math.cos(a_) + Vector((0, -1, 0)) * math.sin(a_)).normalized()
            q = p + dd * seglen * (1 - .14 * k)
            cl.s(p, q, rr * (1 - .12 * k) * (1 + bony * .15 * (k == 0)))
            if bony: cl.b(p, rr * (1.1 + .25 * bony))
            p = q
        nail_pts.append((p, dd))
    # thumb from the palm's thumb side
    tb = Vector((-side * pw[0] * .5, -pw[1] * .4, pw[2] * .3)); td = Vector((-side * .8, -.55, .5)).normalized()
    p = tb
    for k in range(2):
        a_ = thumb[k] * D2R
        dd = (td * math.cos(a_) + Vector((side * .5, -.3, .8)).normalized() * math.sin(a_)).normalized()
        q = p + dd * L * .2; cl.s(p, q, r * 1.15 * (1 - .1 * k)); p = q
    nail_pts.append((p, dd))
    cl.o.parent = root
    if nails:
        for j, (p, dd) in enumerate(nail_pts):
            n = blob(name + '_nail%d' % j, p + dd * r * .7, (r * .75, r * .5, r * 1.4), nails, cname)
            n.rotation_mode = 'QUATERNION'; n.rotation_quaternion = dd.to_track_quat('Z', 'Y'); n.parent = root
    return root, cl


def foot(name, mat, cname, r=.045, L=.2, backward=False, shin=.35, toes=True, toe_mat=None):
    """A bare clay foot and shin at the origin: the ankle at (0, 0, r), the shin up to z = shin, the foot pointing -Y
    (toward the camera); backward=True turns the foot (and toes) to +Y under a shin that still faces forward."""
    root = empty(name, (0, 0, 0), None, cname); root.rotation_mode = 'XYZ'
    cl = clay(name + '_c', mat, cname, res=r * .12)
    sgn = 1 if backward else -1
    cl.s((0, 0, r * 1.1), (0, .006, shin), r * .62)
    cl.e((0, .012, shin * .62), (r * .78, r * .8, shin * .26))      # calf
    cl.e((0, -sgn * r * .45, r * .6), (r * .62, r * .72, r * .58))  # heel
    cl.e((0, sgn * L * .3, r * .42), (r * .68, L * .38, r * .4))      # arch to the ball
    cl.e((0, sgn * L * .62, r * .3), (r * .8, L * .2, r * .3))
    for s in (-1, 1): cl.b((s * r * .6, 0, r * 1.0), r * .28)                 # ankle bones
    if toes:
        for i in range(5):
            x = (-.9 + .45 * i) * r * (1 if not backward else -1)
            rr = r * (.36 if i == 0 else .27 - .025 * i)
            cl.b((x * .82, sgn * (L * .8 - abs(i - 0) * .004), r * .22), rr * .72)
    cl.o.parent = root
    return root, cl
