# rk/toy.py: the clay-toy kit (Cycles): gods as soft felt/clay designer toys on a flat pastel sweep, the look of the
# owner's IG refs (Dec 2026) made in code. Felt/clay materials (fibre in the albedo, which the denoiser keeps), metaball
# bodies that melt like clay (Clay), raycast snapping of faces and jewellery onto the clay (Surface), beads on strings,
# ropes, lathe pieces, plaques, a paper cyclorama, soft studio light and a canvas-grain finish. Figures: rk/toy_cast.py;
# the runner: blender/toy_wall.py. Rule (owner, 18 Dec): every hand and limb reads against a different colour; never
# lay a limb on a same-coloured part or hide it behind a prop.
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Quaternion, Matrix
from mathutils.bvhtree import BVHTree

A = dict(a.lstrip('-').split('=', 1) if '=' in a else (a.lstrip('-'), '1')
         for a in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []))
sc = None


def lin(h):
    """'#rrggbb' (sRGB) -> linear rgb"""
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


def setup(w=None, h=None, spp=128, look='Medium High Contrast', ev=-.75):
    global sc
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = True
    sc.cycles.device = 'GPU'; sc.cycles.samples = int(A.get('spp', spp)); sc.cycles.use_denoising = True
    sc.cycles.use_adaptive_sampling = True; sc.cycles.max_bounces = 8
    sc.render.resolution_x, sc.render.resolution_y = int(A.get('w', w or 1290)), int(A.get('h', h or 2796))
    sc.render.resolution_percentage = int(A.get('pct', 100))
    sc.view_settings.view_transform = A.get('vt', 'Standard'); sc.view_settings.look = A.get('look', look)
    sc.view_settings.exposure = float(A.get('ev', ev))
    sc.render.image_settings.file_format = 'PNG'
    sc.render.film_transparent = False
    return sc


def link(o, cname=None):
    sc.collection.objects.link(o); return o


# ------------------------------------------------------------------ materials
def felt(name, hexcol, rough=.8, sheen=.45, fuzz=.55, scale=170., var=.08, sss=.0, sheen_tint=None, metal=0., fiber=float(A.get('fib', .16))):
    """Matte flocked clay: base colour with a slow mottle, sheen for the velvet edge glow, a fine fibre bump."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; col = lin(hexcol) if isinstance(hexcol, str) else hexcol
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Sheen Roughness'].default_value = .45
    st = sheen_tint or tuple(min(1, c * .75 + .25) for c in col)
    b.inputs['Sheen Tint'].default_value = (*st, 1)
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (col[0] * .3 + .05, col[1] * .3 + .03, col[2] * .3 + .02)
        b.inputs['Subsurface Scale'].default_value = .05
    tc = N.new('ShaderNodeTexCoord')
    # slow mottle in the colour
    mo = N.new('ShaderNodeTexNoise'); mo.inputs['Scale'].default_value = 3.; mo.inputs['Detail'].default_value = 2
    L.new(tc.outputs['Object'], mo.inputs['Vector'])
    ramp = N.new('ShaderNodeMapRange'); ramp.inputs['To Min'].default_value = 1 - var; ramp.inputs['To Max'].default_value = 1 + var * .5
    L.new(mo.outputs['Fac'], ramp.inputs['Value'])
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
    mul.inputs['A'].default_value = (*col, 1)
    cv = N.new('ShaderNodeCombineColor'); [L.new(ramp.outputs['Result'], cv.inputs[i]) for i in range(3)]
    L.new(cv.outputs['Color'], mul.inputs['B'])
    L.new(mul.outputs['Result'], b.inputs['Base Color'])
    # the fibre: fine noise + finer noise
    if fuzz:
        n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = scale; n1.inputs['Detail'].default_value = 3
        n1.inputs['Roughness'].default_value = .7
        L.new(tc.outputs['Object'], n1.inputs['Vector'])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = fuzz; bp.inputs['Distance'].default_value = .004
        L.new(n1.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
        # the fibre in the colour too: the denoiser keeps albedo detail but smooths bump detail away
        n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = scale * float(A.get('fs', .6)); n2.inputs['Detail'].default_value = 8; n2.inputs['Roughness'].default_value = .75
        L.new(tc.outputs['Object'], n2.inputs['Vector'])
        fr = N.new('ShaderNodeMapRange'); fr.inputs['From Min'].default_value = .3; fr.inputs['From Max'].default_value = .7
        fr.inputs['To Min'].default_value = 1 - fiber; fr.inputs['To Max'].default_value = 1 + fiber * .4
        L.new(n2.outputs['Fac'], fr.inputs['Value'])
        cv2 = N.new('ShaderNodeCombineColor'); [L.new(fr.outputs['Result'], cv2.inputs[i]) for i in range(3)]
        m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs['Factor'].default_value = 1
        L.new(mul.outputs['Result'], m2.inputs['A']); L.new(cv2.outputs['Color'], m2.inputs['B'])
        L.new(m2.outputs['Result'], b.inputs['Base Color'])
    return m


def gold(name='gold', hexcol='#E2B23C', rough=.42, metal=.55):
    return felt(name, hexcol, rough=rough, sheen=.2, fuzz=.08, scale=600, var=.05, metal=metal)


def gloss(name, hexcol, rough=.25):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(hexcol), 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = .3
    return m


# ------------------------------------------------------------------ metaball clay
class Clay:
    """One metaball family = one material; its elements melt into each other like clay."""
    def __init__(self, name, mat, res=.012, thresh=.6):
        mb = bpy.data.metaballs.new(name); mb.resolution = float(A.get('mres', res * 2.5)); mb.render_resolution = res
        mb.threshold = thresh; mb.materials.append(mat)
        self.o = link(bpy.data.objects.new(name, mb)); self.mb = mb

    def ball(self, co, r, size=None, rot=None, stiff=2., neg=False, typ=None):
        e = self.mb.elements.new()
        e.co = co; e.radius = r; e.stiffness = stiff; e.use_negative = neg
        if size:
            e.type = typ or 'ELLIPSOID'; e.size_x, e.size_y, e.size_z = size
        elif typ: e.type = typ
        if rot is not None:
            e.rotation = rot if isinstance(rot, Quaternion) else Quaternion(Vector((1, 0, 0)), 0) @ \
                (Matrix.Rotation(rot[2], 3, 'Z') @ Matrix.Rotation(rot[1], 3, 'Y') @ Matrix.Rotation(rot[0], 3, 'X')).to_quaternion()
        return e

    def seg(self, a, b, r, stiff=2.):
        """A capsule from a to b."""
        a, b = Vector(a), Vector(b); d = b - a
        e = self.mb.elements.new(); e.type = 'CAPSULE'; e.co = (a + b) / 2; e.radius = r; e.stiffness = stiff
        e.size_x = d.length / 2; e.rotation = d.to_track_quat('X', 'Z'); return e

    def tube(self, pts, r0, r1=None, step=.03, stiff=2.):
        """Balls along a smooth path (catmull-rom through pts), radius r0 -> r1."""
        r1 = r0 if r1 is None else r1
        path = smooth_path(pts, step)
        for i, p in enumerate(path):
            k = i / max(1, len(path) - 1); self.ball(p, r0 + (r1 - r0) * k, stiff=stiff)
        return path


def smooth_path(pts, step=.03):
    P = [Vector(p) for p in pts]
    P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        n = max(2, int((p2 - p1).length / step))
        for j in range(n):
            t = j / n
            out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-2]); return out


# ------------------------------------------------------------------ meshes
def mesh_obj(name, bm, mat, smooth=True, subd=0):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = link(bpy.data.objects.new(name, me))
    if mat: me.materials.append(mat)
    if subd:
        m = o.modifiers.new('sub', 'SUBSURF'); m.levels = subd; m.render_levels = subd
    return o


def blob(name, loc, scale, mat, rot=(0, 0, 0), segs=48):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=segs // 2, radius=1)
    o = mesh_obj(name, bm, mat); o.location = loc; o.scale = scale; o.rotation_euler = rot; return o


def lathe(name, prof, mat, loc=(0, 0, 0), segs=96, smooth=True):
    bm = bmesh.new(); rings = []
    for r, z in prof:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / segs), r * math.sin(2 * math.pi * i / segs), z)) for i in range(segs)])
    for a_, b_ in zip(rings, rings[1:]):
        for i in range(segs):
            j = (i + 1) % segs; bm.faces.new((a_[i], a_[j], b_[j], b_[i]))
    if prof[0][0] > 0: bm.faces.new(list(reversed(rings[0])))
    if prof[-1][0] > 0: bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = mesh_obj(name, bm, mat, smooth); o.location = loc; return o


def torus(name, loc, R, r, mat, rot=(0, 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=16, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = scale
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(mat)
    for c in o.users_collection:
        if c != sc.collection: c.objects.unlink(o)
    if o.name not in sc.collection.objects: sc.collection.objects.link(o)
    return o


def beads(name, pts, r, mat, gap=1.0, step=None, jitter=0., segs=16):
    """Spheres of radius r strung along a smooth path through pts (pearls, rudraksha, marigolds)."""
    path = smooth_path(pts, .005)
    bm = bmesh.new(); acc = 0; last = path[0]; spots = [path[0]]
    sp = step or 2 * r * gap
    for p in path[1:]:
        acc += (p - last).length; last = p
        if acc >= sp: spots.append(p); acc = 0
    rnd = random.Random(len(spots))
    for p in spots:
        rr = r * (1 + jitter * (rnd.random() - .5))
        g = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=segs // 2, radius=rr)
        bmesh.ops.translate(bm, vec=p, verts=g['verts'])
    return mesh_obj(name, bm, mat)


def rope(name, pts, r, mat, step=.01, r1=None, segs=16, flat=1.):
    """A tube along a smooth path (trunk-like ropes, snakes, the noose, cloth rolls). flat < 1 squashes it into a band."""
    if len(pts) < 2: print('ROPE SKIPPED', name); return None
    path = smooth_path(pts, step); r1 = r if r1 is None else r1
    bm = bmesh.new(); rings = []
    for i, p in enumerate(path):
        t = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        up = Vector((0, -1, 0)) if abs(t.y) < .9 else Vector((0, 0, 1))
        n = t.cross(up).normalized(); bnorm = t.cross(n).normalized()
        rr = r + (r1 - r) * i / max(1, len(path) - 1)
        rings.append([bm.verts.new(p + (n * math.cos(a) + bnorm * math.sin(a) * flat) * rr)
                      for a in [2 * math.pi * k / segs for k in range(segs)]])
    for a_, b_ in zip(rings, rings[1:]):
        for k in range(segs):
            j = (k + 1) % segs; bm.faces.new((a_[k], a_[j], b_[j], b_[k]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj(name, bm, mat)


# ------------------------------------------------------------------ surface snapping
class Surface:
    """Raycast onto evaluated objects (the metaball body), to sit jewellery and faces on the clay."""
    def __init__(self, objs):
        dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new()
        for o in objs:
            oe = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(oe, depsgraph=dg)
            me.transform(o.matrix_world); bm.from_mesh(me); bpy.data.meshes.remove(me)
        self.bvh = BVHTree.FromBMesh(bm); bm.free()

    def hit(self, x, z, y0=-8., d=(0, 1, 0)):
        loc, nor, i, dist = self.bvh.ray_cast(Vector((x, y0, z)), Vector(d))
        return loc, nor

    def top(self, x, y, z0=20.):
        loc, nor, i, dist = self.bvh.ray_cast(Vector((x, y, z0)), Vector((0, 0, -1)))
        return loc

    def on(self, pts, off=0.):
        """Project (x, z) points onto the surface from the front, offset along the normal."""
        out = []
        for x, z in pts:
            loc, nor = self.hit(x, z)
            if loc is None: continue
            out.append(loc + nor * off)
        return out


# ------------------------------------------------------------------ stage
def cyclorama(hexcol, y_wall=3., R=2.5, w=40., floor_front=-14., top=30., fuzz=.12):
    """A paper sweep: floor toward the camera bending up into a wall behind."""
    bm = bmesh.new(); prof = [(floor_front, 0)]
    for i in range(1, 24):
        a = (i / 24) * math.pi / 2
        prof.append((y_wall - R + R * math.sin(a), R - R * math.cos(a)))
    prof.append((y_wall, top))
    cols = []
    for x in (-w / 2, w / 2):
        cols.append([bm.verts.new((x, y, z)) for y, z in prof])
    for i in range(len(prof) - 1):
        bm.faces.new((cols[0][i], cols[1][i], cols[1][i + 1], cols[0][i + 1]))
    m = felt('paper', hexcol, rough=.95, sheen=.1, fuzz=fuzz, scale=60, var=.04)
    return mesh_obj('cyc', bm, m)


def area(name, loc, target, energy, size=3., col=(1, 1, 1)):
    ld = bpy.data.lights.new(name, 'AREA'); ld.energy = energy; ld.size = size; ld.color = col; ld.shape = 'DISK'
    o = link(bpy.data.objects.new(name, ld)); o.location = loc
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y')
    return o


def studio(key=1.0, world_hex='#f3ece4', wk=.12):
    area('key', (-5, -7, 7), (0, 0, 1.4), 3000 * key, size=4., col=(1, .95, .88))
    area('fill', (6, -6, 2.5), (0, 0, 1.4), 220 * key, size=6., col=(.9, .94, 1))
    area('rim', (2.5, 5, 6), (0, 0, 1.8), 900 * key, size=3.)
    w = bpy.data.worlds.new('w'); w.use_nodes = True; sc.world = w
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (*lin(world_hex), 1); bg.inputs['Strength'].default_value = wk


def camera(loc, target, lens=60., width=None, shift=0.):
    """width: the visible width (scene units) at the target, whatever the frame's shape; shift lifts the view (subject lower)."""
    cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24
    if width:
        cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 36; cd.lens = 36 * (Vector(target) - Vector(loc)).length / width
    cd.shift_y = shift
    o = link(bpy.data.objects.new('cam', cd)); o.location = loc
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y')
    sc.camera = o; return o


# ------------------------------------------------------------------ finish
def canvas_grain(path, k=.06, weave=.035, seed=7):
    """The print look: a fine canvas weave and grain multiplied over the render."""
    import numpy as np
    img = bpy.data.images.load(path); w, h = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)
    rng = np.random.default_rng(seed)
    g = rng.normal(0, 1, (h, w)).astype(np.float32)
    # soften the grain a touch (3-tap blur) so it reads as paper, not sensor noise
    g = (g + np.roll(g, 1, 0) + np.roll(g, 1, 1)) / 3
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    s = w / 1080
    wv = np.sin(xx / (2.1 * s)) * np.sin(yy / (2.3 * s)) + .5 * np.sin((xx + yy) / (5.7 * s))
    fac = 1 + k * g * .5 + weave * wv * .5
    px[..., :3] = np.clip(px[..., :3] * fac[..., None], 0, 1)
    img.pixels[:] = px.ravel(); img.filepath_raw = path; img.file_format = 'PNG'; img.save()


def render(path):
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)
    if 'nograin' not in A: canvas_grain(path)
    print('RENDERED', path)


def plaque(name, outline, y, thick, mat, bevel=.015):
    """A flat piece cut from an (x, z) outline, standing at depth y, thick in y (crown crests, leaves, flags)."""
    bm = bmesh.new(); vs = [bm.verts.new((x, y, z)) for x, z in outline]
    f = bm.faces.new(vs); r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, thick, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = mesh_obj(name, bm, mat, smooth=False)
    if bevel:
        m = o.modifiers.new('bev', 'BEVEL'); m.width = bevel; m.segments = 3; m.limit_method = 'ANGLE'
    return o


def arch(w, h, n=24, base=0.):
    """A pointed arch outline (x, z) of width w and height h."""
    pts = [(-w / 2, base)]
    for i in range(n + 1):
        t = i / n; a = t * math.pi
        x = -w / 2 * math.cos(a); z = base + h * (math.sin(a) ** .7) * (.55 + .45 * (1 - abs(1 - 2 * t)) ** 3)
        pts.append((x, z))
    pts.append((w / 2, base)); return pts[1:-1]


def cuff(name, a, b, t, r, rr, mat):
    """A ring around the segment a->b at fraction t (bangles, armlets, anklets)."""
    a, b = Vector(a), Vector(b); d = (b - a).normalized()
    o = torus(name, a + (b - a) * t, r, rr, mat)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); return o


def spots(name, hexcol, spot_hex, scale=7., size=.28, fuzz=.5, stripes=False):
    """Felt with dark spots (a leopard/tiger skin) or stripes, in the albedo."""
    m = felt(name, hexcol, fuzz=fuzz); nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; src = b.inputs['Base Color'].links[0].from_socket
    tc = [n for n in N if n.bl_idname == 'ShaderNodeTexCoord'][0]
    if stripes:
        w = N.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = scale; w.inputs['Distortion'].default_value = 6
        w.inputs['Detail'].default_value = 1; L.new(tc.outputs['Object'], w.inputs['Vector'])
        mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .78; mr.inputs['From Max'].default_value = .82
        L.new(w.outputs['Fac'], mr.inputs['Value']); fac = mr.outputs['Result']
    else:
        v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE' if False else 'F1'; v.inputs['Scale'].default_value = scale
        L.new(tc.outputs['Object'], v.inputs['Vector'])
        mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = size; mr.inputs['From Max'].default_value = size - .04
        L.new(v.outputs['Distance'], mr.inputs['Value']); fac = mr.outputs['Result']
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    L.new(fac, mx.inputs['Factor']); L.new(src, mx.inputs['A']); mx.inputs['B'].default_value = (*lin(spot_hex), 1)
    L.new(mx.outputs['Result'], b.inputs['Base Color'])
    return m


def common():
    """The shared toy palette: gold, pearls, eyes, ink, gems."""
    return dict(
        gold=gold(), pearl=felt('pearl', '#F6EFE2', rough=.5, sheen=.5, fuzz=.05),
        ivory=felt('ivory', '#FBF4E4', rough=.5, sheen=.3, fuzz=.03), white=felt('white', '#FBF8F2', rough=.6, sheen=.2, fuzz=0),
        black=gloss('black', '#1C1720', rough=.3), brow=felt('brow', '#2A2228', fuzz=.2),
        red=felt('red', '#D7262E', fuzz=.05, rough=.5), ruby=gloss('ruby', '#C81E3A', .2), emerald=gloss('emer', '#1E8E5A', .2),
        lip=felt('lip', '#B8384A', fuzz=.05), blush=felt('blush', '#F0767A', fuzz=.1),
        ash=felt('ash', '#F4F1EA', fuzz=.05, rough=.7),
    )


# ------------------------------------------------------------------ faces (on a Surface, from the front)
def eye_open(S, x, z, M, name, w=.085, h=.075, look=(0, 0), pupil=.6):
    loc, nor = S.hit(x, z)
    if loc is None: print('MISS', name); return
    blob(name + 'w', loc, (w, .04, h), M['white'])
    blob(name + 'p', loc + nor * .03 + Vector((look[0], 0, look[1])), (w * pupil, .03, h * pupil * 1.05), M['black'])


def eye_closed(S, x, z, M, name, w=.09, r=.017, lash=True):
    """A calm closed eye: a lid line curving down (u), with a few lashes."""
    pts = S.on([(x - w, z + .01), (x - w * .5, z - w * .28), (x, z - w * .38), (x + w * .5, z - w * .28), (x + w, z + .01)], .012)
    rope(name, pts, r, M['brow'], r1=r * .8)


def brow(S, x, z, M, name, w=.12, arch=.05, r=.024, s=1):
    """s = +1 for the figure's left (screen right). The inner end is at x."""
    pts = S.on([(x, z + arch * .55), (x + s * w * .5, z + arch), (x + s * w, z)], .015)
    rope(name, pts, r, M['brow'], r1=r * .7)


def smile(S, x, z, M, name, w=.08, depth=.025, r=.014, mat='lip'):
    pts = S.on([(x - w, z + depth * .4), (x - w * .5, z - depth * .5), (x, z - depth), (x + w * .5, z - depth * .5), (x + w, z + depth * .4)], .006)
    rope(name, pts, r, M[mat])


def onto(S, name, x, z, scale, mat, off=0., rot=(0, 0, 0)):
    loc, nor = S.hit(x, z)
    if loc is None: print('MISS', name); return None
    return blob(name, loc + nor * off, scale, mat, rot=rot)


def crescent(R=.3, r=.26, shift=.12, n=40):
    """An (x, z) crescent outline, horns to the right: a disc minus a disc shifted right (the moon on Shiva's jata)."""
    x = (R * R - r * r + shift * shift) / (2 * shift); z = math.sqrt(max(0, R * R - x * x))
    a0 = math.atan2(z, x); b0 = math.atan2(z, x - shift); out = []
    for i in range(n + 1):
        a = a0 + (2 * math.pi - 2 * a0) * i / n; out.append((R * math.cos(a), R * math.sin(a)))
    for i in range(1, n):
        b = (2 * math.pi - b0) - (2 * math.pi - 2 * b0) * i / n; out.append((shift + r * math.cos(b), r * math.sin(b)))
    return out


def curls(name, SH, SK, mat, x0, x1, z0, z1, step=.12, r=.13, top=None, seed=5):
    """Pom-pom curls over a hair surface SH (seen from the front, and from above when top=(y0, y1)); skipped where the
    skin surface SK is in front, so no curl pokes through the face."""
    rnd = random.Random(seed); bm = bmesh.new(); n = 0
    def add(p, rr):
        nonlocal n
        g = bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=10, radius=rr); bmesh.ops.translate(bm, vec=p, verts=g['verts']); n += 1
    x = x0
    while x <= x1 + 1e-6:
        z = z0
        while z <= z1 + 1e-6:
            jx, jz = (rnd.random() - .5) * step * .5, (rnd.random() - .5) * step * .5
            loc, nor = SH.hit(x + jx, z + jz)
            if loc is not None:
                sl, _ = SK.hit(x + jx, z + jz) if SK else (None, None)
                if sl is None or sl.y > loc.y + .01:
                    add(loc + nor * r * .35, r * (.85 + .3 * rnd.random()))
            z += step
        x += step
    if top:
        x = x0
        while x <= x1 + 1e-6:
            y = top[0]
            while y <= top[1] + 1e-6:
                loc = SH.top(x + (rnd.random() - .5) * step * .5, y + (rnd.random() - .5) * step * .5)
                if loc is not None: add(loc + Vector((0, 0, r * .3)), r * (.85 + .3 * rnd.random()))
                y += step
            x += step
    print('CURLS', name, n)
    return mesh_obj(name, bm, mat)


# ------------------------------------------------------------------ motion: loops for live wallpapers
# Every motion is a function of loop time t (s) that is at rest at t = KEY (the still: the iPhone Live Photo's key frame
# and wallpaper.png), and repeats every LOOP seconds, so the Android loop is seamless.
FPS, LOOP, KEY = 30, 4., 1.5
ANIM = []


def wave(t, k=1, phase=0.):
    """A loop-safe sine: 0 at t = KEY (phase 0), k cycles per LOOP."""
    return math.sin(2 * math.pi * k * (t - KEY) / LOOP + phase)


def blink(t, at=.6, half=.08):
    """1 (open) except a quick blink around t = at."""
    return 1 - .92 * max(0., 1 - abs(t - at) / half)


def pivot(name, p, objs):
    """An empty at p carrying objs (their world placement kept): rotate it to swing them about p."""
    e = bpy.data.objects.new(name, None); e.location = p; link(e); bpy.context.view_layer.update()
    for o in objs:
        if o is None: continue
        mw = o.matrix_world.copy(); o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted(); o.matrix_world = mw
    return e


def anim(obj, path, idx, fn):
    """Drive obj.path[idx] = fn(t) over the loop (keyed per frame by apply_anim)."""
    if obj is not None: ANIM.append((obj, path, idx, fn))


def blinker(objs, at=.6):
    for o in objs:
        if o is not None: anim(o, 'scale', 2, (lambda s0: lambda t: s0 * blink(t, at))(o.scale[2]))


def apply_anim(n=None):
    """Key every ANIM entry on each frame of the loop (frame f = loop time (f-1)/FPS), linear in between."""
    n = n or int(LOOP * FPS)
    sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, n
    for f in range(1, n + 1):
        t = (f - 1) / FPS
        for o, path, idx, fn in ANIM:
            getattr(o, path)[idx] = fn(t); o.keyframe_insert(path, index=idx, frame=f)
    for o, path, idx, fn in ANIM:
        ad = o.animation_data
        if not (ad and ad.action): continue
        try: fcs = list(ad.action.fcurves)
        except AttributeError:
            fcs = [fc for L_ in ad.action.layers for st in L_.strips for cb in st.channelbags for fc in cb.fcurves]
        for fc in fcs:
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
