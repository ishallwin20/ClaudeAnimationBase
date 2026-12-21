# rk/hut.py: a village mud hut at night, for clay (claymation) stories. One wall with a plank door is shared by the
# two sides: inside (y > 0) a diya-lit room with mud walls, a packed-earth floor, a matka, a trunk, haze; outside
# (y < -WALL) a moonlit lane, a thatch eave over the door, a threshold, fog, a moon, far huts and a bare tree, and a
# trail of footprints (backward, for a chudail). The door leaf hinges inward; a gap under it and cracks between its
# planks let the moonlight in; an iron sankal (sliding bolt) latches it. First used by reel/chudail-ulte-pair.
#   H = hut.build()  -> dict: door (leaf pivot), bolt, diya (light, flame, lamp), moon (sun lamp), haze_in, fog, prints
import bpy, bmesh, math, random
from mathutils import Vector
from . import core, toy, mats
from .core import K
from . import clay_people as cp

WALL = .28            # wall thickness: the inside face at y = 0, the outside face at y = -WALL
DW, DH = .86, 1.72    # the door opening
GAP = .1              # the gap under the door


def box(name, c, s, mat, cname, bevel=.01):
    return core.box(name, c, s, mat, cname, bevel=bevel, part=False)


def mud(name, hexcol, scale=6., bump=.35):
    """Hand-smoothed mud plaster: a broad patchy colour, finger-smear bumps."""
    m = toy.felt(name, hexcol, rough=.92, sheen=.05, fuzz=0, var=.18)
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    tc = [n for n in N if n.bl_idname == 'ShaderNodeTexCoord'][0]
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = scale; n1.inputs['Detail'].default_value = 6; n1.inputs['Distortion'].default_value = .6
    L.new(tc.outputs['Object'], n1.inputs['Vector'])
    v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = scale * 2.2; L.new(tc.outputs['Object'], v.inputs['Vector'])
    mx = N.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = .4
    L.new(v.outputs['Distance'], mx.inputs[0]); L.new(n1.outputs['Fac'], mx.inputs[2])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
    L.new(mx.outputs[0], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def wood(name, hexcol, grain=18.):
    m = toy.felt(name, hexcol, rough=.8, sheen=.05, fuzz=0, var=.2)
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    tc = [n for n in N if n.bl_idname == 'ShaderNodeTexCoord'][0]
    w = N.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'Z'; w.inputs['Scale'].default_value = grain
    w.inputs['Distortion'].default_value = 9; w.inputs['Detail'].default_value = 4
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (6, 6, .6); L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], w.inputs['Vector'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .004
    L.new(w.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    cm = N.new('ShaderNodeMix'); cm.data_type = 'RGBA'; cm.blend_type = 'MULTIPLY'; cm.inputs['Factor'].default_value = .35
    src = b.inputs['Base Color'].links[0].from_socket; L.new(src, cm.inputs['A']); L.new(w.outputs['Color'], cm.inputs['B'])
    L.new(cm.outputs['Result'], b.inputs['Base Color'])
    return m


def build(seed=4):
    rnd = random.Random(seed)
    g_in, g_out, g_door = 'hut_in', 'hut_out', 'door'
    M = dict(wall_in=mud('wall_in', '#7A5236', 5.), wall_out=mud('wall_out', '#8A6A50', 4.), floor=mud('floor', '#6A4A34', 3., .5),
             wood=wood('wood', '#4A3424'), wood_dk=wood('wood_dk', '#33241A'), iron=toy.felt('iron', '#2A2624', rough=.5, sheen=.05, fuzz=.1, metal=.6),
             clay_pot=toy.felt('pot', '#8A4A2A', rough=.7, sheen=.1, fuzz=.1), thatch=cp.hair_mat('thatch', '#8A7448', grooves=30, sheen=.15),
             ground=mats.pbr_mat('lane', 'Ground054', scale=.6, tint=(.8, .78, .75), var=.15),
             print_mat=toy.felt('print', '#1E1712', rough=.35, sheen=0, fuzz=0), dark=toy.felt('dark', '#0A0807', fuzz=0),
             oil=cp.glossy('oil', '#3A2A10', .15, .5), cloth=cp.cloth('bedding', '#6A2E2A'))
    # ---- the front wall with its opening (inside face y = 0)
    W2 = 3.0
    box('wall_l', (-(DW / 2 + W2 / 2), -WALL / 2, 1.3), (W2, WALL, 2.6), M['wall_in'], g_in, bevel=.04)
    box('wall_r', ((DW / 2 + W2 / 2), -WALL / 2, 1.3), (W2, WALL, 2.6), M['wall_in'], g_in, bevel=.04)
    box('wall_t', (0, -WALL / 2, DH + (2.6 - DH) / 2), (DW, WALL, 2.6 - DH), M['wall_in'], g_in, bevel=.04)
    # the outside skin of the same wall (its own material, a hair proud so the lights don't fight)
    for nm, c, s in (('ow_l', (-(DW / 2 + W2 / 2), -WALL - .005, 1.3), (W2, .01, 2.6)), ('ow_r', ((DW / 2 + W2 / 2), -WALL - .005, 1.3), (W2, .01, 2.6)),
                     ('ow_t', (0, -WALL - .005, DH + (2.6 - DH) / 2), (DW, .01, 2.6 - DH))):
        box(nm, c, s, M['wall_out'], g_out, bevel=0)
    # frame
    for nm, c, s in (('fr_l', (-DW / 2 - .04, -WALL / 2, DH / 2), (.08, WALL + .04, DH)), ('fr_r', (DW / 2 + .04, -WALL / 2, DH / 2), (.08, WALL + .04, DH)),
                     ('fr_t', (0, -WALL / 2, DH + .05), (DW + .16, WALL + .04, .1))):
        box(nm, c, s, M['wood_dk'], g_door, bevel=.012)
    # ---- the door leaf: planks with cracks, two battens, hinged at -x on the inside face
    hinge = cp.empty('door_hinge', (-DW / 2 + .01, .04, 0), None, g_door); hinge.rotation_mode = 'XYZ'
    n = 6; pw = (DW - .02) / n
    for i in range(n):
        x = -DW / 2 + .01 + pw * (i + .5); crack = .006 if i in (1, 3, 4) else .002
        p = box('plank%d' % i, (x, .03, GAP + (DH - GAP - .01) / 2), (pw - crack, .04, DH - GAP - .01), M['wood'], g_door, bevel=.006)
        cp.parent_keep(p, hinge)
    for z in (GAP + .25, DH - .3):
        bt = box('batten%.1f' % z, (0, .065, z), (DW - .06, .03, .12), M['wood_dk'], g_door, bevel=.008); cp.parent_keep(bt, hinge)
    # the sankal: a bolt in two staples, one on the leaf, one on the frame (x > DW/2); bolt.location.x keys open/shut
    bz = 1.12
    st1 = toy.torus('staple1', (DW / 2 - .12, .09, bz), .022, .006, M['iron'], rot=(0, math.pi / 2, 0)); cp.put(st1, g_door); cp.parent_keep(st1, hinge)
    st2 = toy.torus('staple2', (DW / 2 + .06, .03, bz), .022, .006, M['iron'], rot=(0, math.pi / 2, 0)); cp.put(st2, g_door)
    bolt = cp.empty('bolt', (0, 0, 0), None, g_door)
    rod = core.rod('bolt_rod', (DW / 2 - .2, .09, bz), (DW / 2 + .1, .09, bz), .009, M['iron'], g_door, segs=12); cp.parent_keep(rod, bolt)
    knob = core.rod('bolt_knob', (DW / 2 - .05, .09, bz), (DW / 2 - .05, .14, bz), .008, M['iron'], g_door, segs=12); cp.parent_keep(knob, bolt)
    ring = toy.torus('bolt_ring', (DW / 2 - .05, .145, bz - .03), .025, .005, M['iron'], rot=(math.pi / 2, 0, 0)); cp.put(ring, g_door); cp.parent_keep(ring, bolt)
    bpy.context.view_layer.update(); cp.parent_keep(bolt, hinge)
    # ---- the room
    box('floor', (0, 2, -.05), (8, 4.2, .1), M['floor'], g_in, bevel=0)
    box('wall_back', (0, 3.8, 1.3), (8, .2, 2.6), M['wall_in'], g_in)
    box('wall_side_l', (-2.4, 2, 1.3), (.2, 4, 2.6), M['wall_in'], g_in)
    box('wall_side_r', (2.4, 2, 1.3), (.2, 4, 2.6), M['wall_in'], g_in)
    box('roof_in', (0, 2, 2.65), (8, 4.4, .1), M['wood_dk'], g_in, bevel=0)
    for x in (-1.5, -.5, .5, 1.5): box('rafter%.1f' % x, (x, 2, 2.55), (.09, 4.2, .09), M['wood_dk'], g_in, bevel=.01)
    pot = toy.lathe('matka', [(0, 0), (.08, .0), (.16, .08), (.2, .2), (.18, .32), (.09, .38), (.07, .42), (.09, .45), (.0, .45)], M['clay_pot'], loc=(-1.3, 1.1, 0))
    cp.put(pot, g_in)
    box('trunk', (1.4, 1.3, .2), (.7, .4, .4), M['wood_dk'], g_in, bevel=.02)
    box('trunk_lid', (1.4, 1.3, .42), (.72, .42, .05), M['wood'], g_in, bevel=.015)
    bed = toy.rope('bedding', [(-1.8, 2.2, .12), (-1.0, 2.25, .12)], .12, M['cloth']); cp.put(bed, g_in)
    # niche in the wall beside the door with a second, dim diya (a warm accent in wide shots)
    # ---- the diya on the floor (placed per shot: key diya['lamp'].location); its light, flame and oil glint
    lamp = cp.empty('diya', (.35, .6, 0), None, g_in)
    dy = toy.lathe('diya_cup', [(0, 0), (.025, 0), (.05, .012), (.062, .03), (.055, .034), (.04, .02), (0, .018)], M['clay_pot'], segs=48)
    cp.put(dy, g_in); dy.parent = lamp
    spout = cp.blob('diya_spout', (.05, 0, .026), (.022, .014, .008), M['clay_pot'], g_in); spout.parent = lamp
    oil = toy.lathe('diya_oil', [(0, .0), (.045, .0), (.0, .001)], M['oil'], loc=(0, 0, .024), segs=32); cp.put(oil, g_in); oil.parent = lamp
    fl_m = mats.emit_mat('flame_m', (1, .62, .22), 14)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=.007)
    for v in bm.verts:
        z = v.co.z; v.co.z = z * 2.6 + (.006 if z > 0 else 0); v.co.x *= (1 - max(0, z) * 40)
    flame = core.obj_from_bm('diya_flame', bm, fl_m, g_in, loc=(.058, 0, .045), smooth=True); flame.visible_shadow = False; flame.parent = lamp
    light = core.point_light('diya_light', (.058, 0, .07), 1.2, col=(1, .58, .25), size=.012, cname=g_in); light.parent = lamp
    core.flicker([light], base=1.2)
    # ---- haze inside (moon slits); fog outside
    hz_m = mats.haze_mat('haze_in', .02)[0]
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(4.6, 3.6, 2.5), verts=bm.verts)
    haze_in = core.obj_from_bm('haze_in', bm, hz_m, g_in, loc=(0, 1.85, 1.26))
    fog_m = mats.haze_mat('fog', .22, .3)[0]
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(14, 12, 1.6), verts=bm.verts)
    fog = core.obj_from_bm('fog', bm, fog_m, g_out, loc=(0, -6.4, .8))
    # ---- outside: the lane, the threshold, the eave, far huts, a bare tree, the moon
    box('lane', (0, -10, -.05), (30, 20, .1), M['ground'], g_out, bevel=0)
    box('step', (0, -WALL - .12, .008), (DW + .4, .24, .016), M['wall_out'], g_out, bevel=.005)
    eave = box('eave', (0, -WALL - .45, 2.55), (5, 1.1, .16), M['thatch'], g_out, bevel=.05); eave.rotation_euler = (math.radians(-18), 0, 0)
    roll = toy.rope('eave_roll', [(-2.5, -WALL - .96, 2.37), (0, -WALL - .99, 2.35), (2.5, -WALL - .96, 2.37)], .07, M['thatch'], flat=.6); cp.put(roll, g_out)
    for i, (x, y, w, h) in enumerate(((-6, -9, 2.6, 1.8), (-2.5, -12, 2.2, 1.6), (4.5, -10, 3, 2.0), (8, -13, 2.4, 1.7))):
        box('farhut%d' % i, (x, y, h / 2), (w, 1.8, h), M['wall_out'], g_out, bevel=.05)
        rf = box('farroof%d' % i, (x, y, h + .3), (w + .5, 2.2, .5), M['thatch'], g_out, bevel=.1); rf.rotation_euler = (0, 0, rnd.uniform(-.1, .1))
    tree_pts = [(-3.2, -5.5, 0), (-3.1, -5.5, 1.8), (-3.4, -5.4, 3.2)]
    tr = toy.rope('tree', tree_pts, .16, M['wood_dk'], r1=.06); cp.put(tr, g_out)
    for k, (dx, dz, dl) in enumerate(((.9, 3.0, .5), (-.8, 2.6, .4), (.5, 3.5, .3), (-.4, 3.8, .2))):
        br = toy.rope('branch%d' % k, [(-3.2, -5.45, dz - .6), (-3.2 + dx * .5, -5.45, dz), (-3.2 + dx, -5.4, dz + dl)], .05, M['wood_dk'], r1=.012); cp.put(br, g_out)
    moon_m = mats.emit_mat('moon_m', (.85, .92, 1), 9)
    mo = core.lathe('moon', [(0, 0), (1.0, 0)], moon_m, g_out, loc=(0, 0, 0), segs=48, part=False)
    mo.location = (-7, -38, 13); mo.rotation_euler = (math.radians(90), 0, 0)
    moon = core.Sun(angle=.5, col=(.6, .72, 1))
    moon.obj.name = 'moonlight'
    w = bpy.data.worlds.new('night'); w.use_nodes = True; core.sc.world = w
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.006, .009, .02, 1); bg.inputs['Strength'].default_value = 1
    # ---- the footprints: a trail to the door, every print turned backward (toes away from the door)
    prints = []
    for k in range(9):
        s = 1 if k % 2 else -1; y = -WALL - .55 - k * .42; x = s * .09 + rnd.uniform(-.02, .02)
        pr = cp.empty('print%d' % k, (x, y, .001), None, g_out); pr.rotation_euler = (0, 0, rnd.uniform(-.12, .12) + math.pi)
        sole = cp.blob('print%d_sole' % k, (0, .02, 0), (.042, .1, .006), M['print_mat'], g_out); sole.parent = pr
        heel = cp.blob('print%d_heel' % k, (0, -.075, 0), (.038, .045, .006), M['print_mat'], g_out); heel.parent = pr
        for j in range(5):
            tx = (-.032 + .016 * j) * s * -1; ty = .135 - abs(j - 1.2) * .008
            to = cp.blob('print%d_toe%d' % (k, j), (tx, ty, 0), (.011 - .001 * j, .012, .005), M['print_mat'], g_out); to.parent = pr
        prints.append(pr)
    return dict(door=hinge, bolt=bolt, lamp=lamp, light=light, flame=flame, moon=moon, moon_disc=mo, haze_in=haze_in, fog=fog,
                prints=prints, M=M, world=w)
