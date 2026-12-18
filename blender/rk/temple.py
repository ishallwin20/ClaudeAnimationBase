# rk/temple.py: a Nagara (north Indian) temple in stone, built in code, facing -Y with its deity at the origin:
#   jagati (stepped platform + steps), sanctum (adhishthana mouldings, walls with one door, bhadra niches, cornice),
#   a hollow curvilinear shikhara of stepped courses (bhumi-amalakas at the corners, urushringas on three faces,
#   a shukanasa over the door), the crown (griva, ribbed amalaka, brass kalasha, a waving saffron flag),
#   the antarala (vestibule) and an open mandapa of 16 pillars under a stepped phamsana roof.
# build() returns the key heights; every stone part lands in core.PARTS so core.rise() can build it course by course
# and section() can cut the whole temple open along its axis. ~440 parts, ~2 s to build. Tower top ~21 m, kalasha ~25 m.
# Change the proportions with configure(sh=, tower_h=, courses=...) before build().
import bpy, bmesh, math
from mathutils import Vector, Matrix
from . import core, mats
from .core import box, lathe, ring, coll, obj_from_bm, PARTS

PL = 1.0          # top of the jagati (platform)
SH = 3.2          # sanctum outer half-width
SW = 1.0          # sanctum wall thickness
FL = PL + .2      # sanctum floor
DOOR_W, DOOR_H = 1.1, 2.7
WALL_TOP = 7.4
TOWER_H, COURSES = 13.0, 15
MANDAPA_L, MANDAPA_HW = 9.0, 4.8
ANTARALA_L = 2.4


def configure(**kw):
    """Override the proportions (names as above, lower case: sh, sw, wall_top, tower_h, courses, mandapa_l...)."""
    g = globals()
    for k, v in kw.items(): g[k.upper()] = v
    g['FL'] = g['PL'] + .2


def IN(): return SH - SW


def front():
    """y of the mandapa's open front (the steps start here)."""
    return -SH - ANTARALA_L - MANDAPA_L


def jagati():
    P = mats.palette(); yf = front() - 2.8; yb = SH + 3.0     # -17.4 .. 6.2
    for i, (dz, inset) in enumerate(((.35, 0), (.35, .25), (.3, .5))):
        z0 = sum(d for d, _ in ((.35, 0), (.35, .25), (.3, .5))[:i])
        box('jag%d' % i, (0, (yf + yb) / 2, z0 + dz / 2), (2 * MANDAPA_HW + 4.8 - 2 * inset, (yb - yf) - 2 * inset, dz), P.SAND_P, bevel=.05)
    for i in range(5):
        box('step%d' % i, (0, yf - .3 * (4 - i) - .3, (i + .5) * .2), (3.4, .6 + .6 * (4 - i), .2), P.SAND_P, bevel=.02)


def sanctum():
    P = mats.palette()
    for i, (z0, h, o) in enumerate(((PL, .35, .35), (PL + .35, .3, .2), (PL + .65, .35, .28))):
        ring('adh%d' % i, 0, 0, z0, h, SH + o, SH + o, SW + o, P.SAND_P, proj=.35, pw=.42)
    z0 = PL + 1.0; h = WALL_TOP - z0
    side = (2 * SH - DOOR_W) / 2
    for sx in (-1, 1):
        box('wf%d' % sx, (sx * (DOOR_W / 2 + side / 2), -SH + SW / 2, z0 + h / 2), (side, SW, h), P.SAND, bevel=.03)
    box('lintel', (0, -SH + SW / 2, (FL + DOOR_H + WALL_TOP) / 2), (DOOR_W + .02, SW, WALL_TOP - FL - DOOR_H), P.SAND, bevel=.03)
    box('wb', (0, SH - SW / 2, z0 + h / 2), (2 * SH, SW, h), P.SAND, bevel=.03)
    for sx in (-1, 1):
        box('ws%d' % sx, (sx * (SH - SW / 2), 0, z0 + h / 2), (SW, 2 * SH - 2 * SW, h), P.SAND, bevel=.03)
    for sx, sy in ((0, 1), (-1, 0), (1, 0)):
        c = Vector((sx * (SH + .2), sy * (SH + .2), z0 + h / 2)); s = (2.6 if sx == 0 else .4, .4 if sx == 0 else 2.6, h)
        box('bh%d%d' % (sx, sy), c, s, P.SAND, bevel=.03)
        nc = Vector((sx * (SH + .42), sy * (SH + .42), z0 + 2.4)); ns = (1.0 if sx == 0 else .12, .12 if sx == 0 else 1.0, 1.9)
        box('niche%d%d' % (sx, sy), nc, ns, P.INNER, part=True)
        box('nichetop%d%d' % (sx, sy), nc + Vector((0, 0, 1.25)), (1.5 if sx == 0 else .5, .5 if sx == 0 else 1.5, .45), P.SAND, bevel=.05)
    for sx in (-1, 1):
        box('jamb%d' % sx, (sx * (DOOR_W / 2 + .22), -SH - .1, FL + DOOR_H / 2 + .1), (.42, .45, DOOR_H + .2), P.SAND, bevel=.04)
    box('doorlintel', (0, -SH - .1, FL + DOOR_H + .35), (DOOR_W + 1.3, .5, .5), P.SAND, bevel=.04)
    box('threshold', (0, -SH + SW / 2, FL + .08), (DOOR_W, SW + .2, .16), P.GRAN)
    ring('corn0', 0, 0, WALL_TOP, .3, SH + .35, SH + .35, SW + .35, P.SAND_P, proj=.3, pw=.42)
    ring('corn1', 0, 0, WALL_TOP + .3, .25, SH + .15, SH + .15, SW + .15, P.SAND_P)
    box('sfloor', (0, 0, PL + .1), (2 * IN(), 2 * IN(), .2), P.GRAN)
    box('sceil', (0, 0, PL + 5.6), (2 * IN(), 2 * IN(), .3), P.INNER)


def shikhara():
    """The tower: COURSES courses stepping in along a Latina curve over TOWER_H m, hollow inside. Returns its top z."""
    P = mats.palette()
    z = WALL_TOP + .55; N = COURSES; H = TOWER_H
    for k in range(N):
        u = k / N
        hw = SH + .1 - 1.75 * u ** 1.7
        hc = H / N
        t = min(1.0, hw - .4)
        ring('sk%02d' % k, 0, 0, z, hc * .78, hw, hw, t, P.SAND, proj=.32 * (1 - u * .5), pw=.38)
        ring('sb%02d' % k, 0, 0, z + hc * .78, hc * .22, hw - .1, hw - .1, t - .1, P.SAND_P)
        if k % 3 == 2:
            for sx in (-1, 1):
                for sy in (-1, 1):
                    lathe('bam%02d%d%d' % (k, sx, sy), [(0, 0), (.28, .02), (.36, .12), (.36, .22), (.28, .32), (0, .34)], P.SAND_P,
                          loc=(sx * (hw - .05), sy * (hw - .05), z + hc - .2), segs=16)
        z += hc
    top = z
    for sx, sy in ((0, 1), (-1, 0), (1, 0)):
        bz = WALL_TOP + .55; n = 7
        for k in range(n):
            u = k / n; hw = 1.25 - .75 * u ** 1.5; hc = .62
            cx, cy = sx * (SH + .25 - .35 * u), sy * (SH + .25 - .35 * u)
            box('uru%d%d_%d' % (sx, sy, k), (cx, cy, bz + hc * .4), (2 * hw if sx == 0 else 2 * hw * .8, 2 * hw * .8 if sx == 0 else 2 * hw, hc * .8), P.SAND, bevel=.03)
            bz += hc
        lathe('uruam%d%d' % (sx, sy), [(0, 0), (.5, .03), (.62, .18), (.6, .32), (.45, .42), (0, .45)], P.SAND_P, loc=(cx, cy, bz), segs=20)
        lathe('urukal%d%d' % (sx, sy), [(0, 0), (.12, 0), (.2, .12), (.12, .3), (.05, .38), (0, .45)], P.BRASS, loc=(cx, cy, bz + .45), segs=16)
    box('shuk0', (0, -SH - .6, WALL_TOP + 1.6), (3.2, 1.6, 2.6), P.SAND, bevel=.04)
    box('shuk1', (0, -SH - 1.0, WALL_TOP + 3.3), (2.2, 1.0, 1.2), P.SAND, bevel=.04)
    lathe('shukdisc', [(0, 0), (.9, 0), (.9, .25), (0, .25)], P.SAND_P, loc=(0, -SH - 1.55, WALL_TOP + 2.0), segs=32)
    bpy.data.objects['shukdisc'].rotation_euler = (math.pi / 2, 0, 0)
    return top


def crown(top):
    """Griva, the ribbed amalaka, the kalasha and the flag, in collection 'crown' (they stay whole in a section).
    Returns the kalasha's top z."""
    P = mats.palette()
    lathe('griva', [(1.35, 0), (1.35, .45), (1.1, .5), (1.1, .6)], P.SAND_P, loc=(0, 0, top), segs=40)
    z = top + .6; R = 1.75
    lathe('amalaka_core', [(0, 0), (1.2, .02), (R - .1, .35), (R - .1, .65), (1.2, .98), (0, 1.0)], P.SAND_P, loc=(0, 0, z), segs=48)
    for i in range(32):
        a = 2 * math.pi * i / 32
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=1)
        bmesh.ops.scale(bm, vec=(.17, .17, .5), verts=bm.verts)
        o = obj_from_bm('rib%02d' % i, bm, P.SAND_P, 'crown', loc=(math.cos(a) * (R - .08), math.sin(a) * (R - .08), z + .5), smooth=True)
        o.rotation_euler = (0, 0, a); PARTS.append((o, z))
    lathe('amalaka_top', [(1.2, 0), (1.0, .12), (.6, .2), (.5, .3), (0, .32)], P.SAND_P, loc=(0, 0, z + 1.0), segs=32)
    z += 1.32
    lathe('kalasha', [(0, 0), (.32, 0), (.38, .08), (.62, .45), (.66, .62), (.55, .85), (.22, 1.05), (.18, 1.2), (.32, 1.32),
                      (.18, 1.42), (.12, 1.7), (.06, 1.95), (0, 2.05)], P.BRASS, loc=(0, 0, z), segs=48)
    lathe('flagpole', [(.025, 0), (.025, 3.2), (0, 3.25)], mats.principled('wood', (.25, .15, .08), .7), loc=(.9, .9, top - 1.0), segs=8)
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=24, y_segments=8, size=.5)
    bmesh.ops.scale(bm, vec=(1.6, .7, 1), verts=bm.verts)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'X'))
    o = obj_from_bm('flag', bm, P.SAFFRON, 'crown', loc=(.9 + .8, .9, top + 1.85)); PARTS.append((o, top))
    w = o.modifiers.new('wave', 'WAVE'); w.use_normal = False; w.height = .12; w.width = .9; w.speed = .12; w.use_y = False
    for nm in ('griva', 'amalaka_core', 'amalaka_top', 'kalasha', 'flagpole'):
        o = bpy.data.objects[nm]; coll('temple').objects.unlink(o); coll('crown').objects.link(o)
    return z + 2.05


def antarala():
    P = mats.palette()
    y0, y1 = -SH, -SH - ANTARALA_L
    yc, L_ = (y0 + y1) / 2, y0 - y1
    for i, (z0, h, o) in enumerate(((PL, .35, .3), (PL + .35, .3, .15), (PL + .65, .35, .22))):
        for sx in (-1, 1): box('aadh%d%d' % (i, sx), (sx * (2.0 + o / 2 - .5), yc, z0 + h / 2), (1.0 + o, L_, h), P.SAND_P, bevel=.03)
    for sx in (-1, 1):
        box('aw%d' % sx, (sx * 1.65, yc, PL + 1.0 + 2.6), (.7, L_, 5.2), P.SAND, bevel=.03)
    box('afloor', (0, yc, PL + .1), (2.6, L_, .2), P.GRAN)
    box('aroof', (0, yc, PL + 6.4), (4.2, L_ + .2, .8), P.SAND_P, bevel=.04)
    box('aceil', (0, yc, PL + 4.5), (2.6, L_, .3), P.INNER)
    box('afill', (0, yc, PL + 5.4), (2.6, L_, 1.6), P.SAND_P)


def pillar(name, x, y, h, base_z, mat=None, cname='temple'):
    """A carved pillar: square base, an octagonal shaft with bands and a pot (ghata), a bracket capital."""
    P = mats.palette(); mat = mat or P.SAND_P
    box(name + 'b', (x, y, base_z + .2), (.75, .75, .4), mat, cname, bevel=.04)
    lathe(name + 's', [(0, 0), (.3, 0), (.3, h * .18), (.26, h * .2), (.27, h * .5), (.33, h * .52), (.33, h * .6), (.25, h * .62),
                       (.25, h * .8), (.36, h * .86), (.24, h * .9), (.24, h - .42), (0, h - .42)], mat, cname, loc=(x, y, base_z + .4), segs=8, smooth=False)
    box(name + 'c', (x, y, base_z + .4 + h - .3), (1.1, .55, .28), mat, cname, bevel=.03)
    box(name + 'c2', (x, y, base_z + .4 + h - .3), (.55, 1.1, .28), mat, cname, bevel=.03)


def mandapa():
    P = mats.palette()
    y0 = -SH - ANTARALA_L; y1 = y0 - MANDAPA_L
    yc = (y0 + y1) / 2; hw = MANDAPA_HW
    box('mfloor', (0, yc, PL + .1), (2 * hw, y0 - y1, .2), P.GRAN)
    for sx in (-1, 1):
        box('mpar%d' % sx, (sx * (hw - .25), yc, PL + .7), (.5, y0 - y1, 1.0), P.SAND, bevel=.04)
        box('mseat%d' % sx, (sx * (hw - .5), yc, PL + 1.25), (1.0, y0 - y1, .12), P.SAND_P, bevel=.02)
    for sx in (-1, 1):
        box('mpf%d' % sx, (sx * (hw - 1.3), y1 + .25, PL + .7), (2.6, .5, 1.0), P.SAND, bevel=.04)
    ph = 4.3
    xs = (-3.9, -1.3, 1.3, 3.9); ys = [y0 - .8 - i * (y0 - y1 - 1.6) / 3 for i in range(4)]
    for i, x in enumerate(xs):
        for j, y in enumerate(ys): pillar('pil%d%d' % (i, j), x, y, ph, PL + .2)
    for x in xs: box('beamy%.1f' % x, (x, yc, PL + .6 + ph + .1), (.5, y0 - y1, .4), P.SAND_P, bevel=.02)
    zc = PL + .6 + ph + .3
    box('mceil', (0, yc, zc + .15), (2 * hw, y0 - y1, .3), P.INNER)
    box('chhadya', (0, yc, zc + .45), (2 * hw + 1.4, y0 - y1 + 1.4, .25), P.SAND_P, bevel=.08)
    z = zc + .6
    for k in range(7):
        u = k / 7; w = (2 * hw + .4) * (1 - .78 * u); l = (y0 - y1 + .4) * (1 - .78 * u)
        box('mroof%d' % k, (0, yc, z + .22), (w, l, .44), P.SAND, bevel=.06)
        box('mroofb%d' % k, (0, yc, z + .5), (w - .35, l - .35, .12), P.SAND_P)
        z += .56
    lathe('ghanta', [(1.3, 0), (1.25, .3), (1.0, .7), (.55, 1.0), (.4, 1.1), (0, 1.15)], P.SAND_P, loc=(0, yc, z), segs=32)
    lathe('mkal', [(0, 0), (.2, 0), (.32, .25), (.25, .45), (.1, .55), (.06, .8), (0, .85)], P.BRASS, loc=(0, yc, z + 1.15), segs=24)


def build(mandapa_on=True):
    """The whole temple. Returns dict(top=tower top z, peak=kalasha top z, floor=FL)."""
    jagati(); sanctum(); top = shikhara(); peak = crown(top); antarala()
    if mandapa_on: mandapa()
    return dict(top=top, peak=peak, floor=FL)


def section(cut_mat=None, plane_no=(1, 0, 0), plane_co=(0, 0, 0), cname='section'):
    """Cut the temple open: every part in collection 'temple' joined per material, bisected by the plane (the half on
    the normal's negative side is kept), the cut faces capped in cut_mat. Crown and deity stay whole. Show collection
    'section' instead of 'temple' in the cutaway shot."""
    cut_mat = cut_mat or mats.palette().CUT
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); by = {}
    for o, _ in PARTS:
        if o.users_collection[0].name != 'temple': continue
        by.setdefault(o.data.materials[0].name, []).append(o)
    out = []
    for mname, objs in by.items():
        bm = bmesh.new()
        for o in objs:
            tmp = bmesh.new(); tmp.from_object(o, dg); tmp.transform(o.matrix_world)
            me = bpy.data.meshes.new('tmp'); tmp.to_mesh(me); tmp.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        res = bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-4, plane_co=plane_co, plane_no=plane_no, clear_inner=True)
        cut_edges = [e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
        new = bmesh.ops.holes_fill(bm, edges=cut_edges, sides=0)
        for f in new['faces']: f.material_index = 1
        me = bpy.data.meshes.new('sec_' + mname); bm.to_mesh(me); bm.free()
        me.materials.append(mats.MATS[mname]); me.materials.append(cut_mat)
        o = bpy.data.objects.new('sec_' + mname, me); coll(cname).objects.link(o); out.append(o)
    return out
