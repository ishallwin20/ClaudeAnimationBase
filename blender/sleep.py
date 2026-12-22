# sleep.py: "Last night, you slept the WRONG WAY" (ad 158) as a Blender scene, rendered as plates for the cine.js overlay.
#   node tools/bl_tl.mjs sleep ; blender -b --factory-startup -P blender/sleep.py -- --stills=0,8,12 --pct=30 --out=out/sleep_bl/st
#   ... -- --frames=0:44.3   (plates)      ... -- --track     (src/scenes/sleep_track.js)
# North is +Y, east +X. The bedroom is at the origin, Sushruta's ward at WARD, the town round the origin (last shot only).
import os, sys, math, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix
from rk import core, mats, people, bedroom, props, lamps, world, temple
from rk.core import K, show, F, FPS, A, box, lathe, coll, obj_from_bm
V = Vector; TOP = bedroom.TOP
T = core.load_tl('out/sleep_bl/tl.json')
sc = core.setup(T['CARD'], spp=int(A.get('spp', 24)))
P = mats.palette(); random.seed(158)
ss = lambda x: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., x)))
def lerp(a, b, u): return V(a) + (V(b) - V(a)) * u
def dup(o, name, g, loc=(0, 0, 0), yaw=0., mesh=None):
    n = bpy.data.objects.new(name, mesh or o.data); coll(g).objects.link(n); n.location = loc; n.rotation_euler = (0, 0, math.radians(yaw)); return n

# ------------------------------------------------------------------ the bedroom
R = bedroom.room(floor=(.15, .16, .20)); BED = bedroom.bed(); C = bedroom.compass(1.20, size=.34, letters=1.23, side=1.155)
LAMP = bedroom.side_table((-1.17, 1.03), R['wood'], energy=26.)
bedroom.rug((.91, -.42), (.46, .92)); bedroom.chappals((.90, -.30), 12)
NG = core.point_light('nglow', (0, 1.55, .25), 7., (1, .03, .015), .2, 'compass'); WG = core.point_light('wglow', (-1.5, 0, .25), 0., (1, .03, .015), .2, 'compass')
WALLS = [o for o in core.objs('room') if o.name[:2] in ('wN', 'wS', 'wW', 'e1', 'e2', 'e3', 'e4', 'ba', 'si')]

BOY = people.Person('boy', 'indian_teenager', 1.70); people.soften(BOY); people.close_eyes(BOY)
bpy.data.objects.remove(BOY.mesh.pop('outfit_shoes')); people.plain(BOY.mesh['outfit_top'], (.62, .60, .55))
def sleep_pose(B, arms=True):
    B.lie((0, -.90, TOP + .115), 0); B.begin(); X = V((1, 0, 0)); B.turn('Head', (0, 1, 0), .20); B.turn('Head', X, -.06); h = B.pos('Hips')
    if arms:
        B.arm('Right', h + V((-.02, .24, .155)), h + V((-.6, .2, -.1)), (1, .25, -.12), (0, 0, -1), .22)
        B.arm('Left', B.pos('LeftArm') + V((.19, -.44, -.035)), B.pos('LeftArm') + V((.5, -.1, -.1)), (.10, -1, -.05), (-.3, 0, 1), .30)
    B.apply(); bpy.context.view_layer.update()
sleep_pose(BOY)
RAZAI = bedroom.quilt_mat('razai')
QUILT = bedroom.blanket([BED.mattress] + [BOY.mesh[k] for k in ('AvatarBody', 'outfit_top', 'outfit_bottom')], RAZAI, g='sleeper')
low = [o for o in BOY.objs()]
LOWBOY = people.freeze(low + [QUILT] + BED.parts, 'lowbed', 'proto', decimate=.30, drop=False)     # for the town
SLEEPER = people.freeze(BOY.objs(), 'sleeper', 'sleeper', drop=False)
for o in (SLEEPER, QUILT): o.parent = BED.pivot

# ------------------------------------------------------------------ outside: the ground, far hills, the star of Agastya
GR = mats.pbr_mat('lawn', 'Ground054', .5, (.10, .13, .17), 1., 1.)
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=2, y_segments=2, size=900); obj_from_bm('groundO', bm, GR, 'out', loc=(0, 0, -.12))
lamps.far_shore('out', 300, 620, 26, 5)
STAR = V((0, -900, 252)); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=3.4); obj_from_bm('agastya', bm, mats.emit_mat('agast', (1., .82, .50), 40.), 'star', loc=STAR, smooth=True)

# ------------------------------------------------------------------ Sushruta's ward: cots along the east wall, every head to the east
O = V((100, 0, 0)); g = 'ward'; NC, DY = 8, 1.9; HY = 2      # the hero patient lies in cot HY
STONE = mats.pbr_mat('wfloor', 'Tiles144', .5, (.52, .40, .30), 1., 1.); PLAS = mats.pbr_mat('wplas', 'PaintedPlaster017', .45, (.78, .58, .40), 1.1, 1.); TEAK = mats.pbr_mat('teak', 'Wood066', .9, (.36, .20, .11), .85, .9)
Y0, Y1 = -3.2, NC * DY + 1.; LY, MY = Y1 - Y0, (Y0 + Y1) / 2; H = 3.3; XE, XW = 3.15, -3.3
box('wf', O + V((0, MY, -.05)), (9, LY, .1), STONE, g, part=False); box('wc', O + V((0, MY, H + .1)), (7.2, LY + .6, .16), TEAK, g, part=False)
for i in range(NC + 2): box('beam%d' % i, O + V((0, (i - .5) * DY - .95, H - .06)), (6.6, .16, .2), TEAK, g, bevel=.01, part=False)
wz0, wz1, wh = 1.35, 2.45, .42                               # an arched-looking window over every cot
ys = [i * DY for i in range(NC)]; edges = [Y0] + [e for y in ys for e in (y - wh, y + wh)] + [Y1]
for i in range(0, len(edges), 2): box('we%d' % i, O + V((XE + .15, (edges[i] + edges[i + 1]) / 2, H / 2)), (.3, edges[i + 1] - edges[i], H), PLAS, g, part=False)
for i, y in enumerate(ys):
    box('wl%d' % i, O + V((XE + .15, y, wz0 / 2)), (.3, 2 * wh, wz0), PLAS, g, part=False); box('wu%d' % i, O + V((XE + .15, y, (wz1 + H) / 2)), (.3, 2 * wh, H - wz1), PLAS, g, part=False)
    box('sill%d' % i, O + V((XE + .02, y, wz0)), (.16, 2 * wh + .14, .05), TEAK, g, bevel=.008, part=False)
    for k in (-1, 0, 1): box('wb%d%d' % (i, k), O + V((XE + .18, y + k * .21, (wz0 + wz1) / 2)), (.03, .03, wz1 - wz0), TEAK, g, part=False)
box('wn', O + V((0, Y1 + .1, H / 2)), (7, .2, H), PLAS, g, part=False)
box('ws_', O + V((0, Y0 - .1, H / 2)), (7, .2, H), PLAS, g, part=False)
for i in range(NC): temple.pillar('wp%d' % i, O.x + XW + .5, (i + .5) * DY, H - .55, 0, TEAK, g)

MAN = people.Person('man', 'indian_overweight_man_striped_shirt', 1.70); people.soften(MAN); people.close_eyes(MAN); MOM = people.Person('mom', 'indian_woman_in_saree', 1.60); people.soften(MOM); people.close_eyes(MOM)
bpy.data.objects.remove(MAN.mesh.pop('outfit_shoes')); people.plain(MAN.mesh['outfit_top'], (.70, .60, .44))
GAUZE = bedroom.cloth_mat('gauze', (.98, .95, .88), 5., .2, .8)
people.head_bandage(MAN, GAUZE, .066, .094, .004)
COT = bedroom.bed(g='cot', W=1.0, L=2.0, sheet=(.82, .74, .60), wood=(.40, .22, .12)); cloths = [bedroom.quilt_mat('kh%d' % i, b, m, e) for i, (b, m, e) in enumerate((((.60, .48, .30), (.40, .12, .06), (.34, .08, .05)), ((.24, .30, .20), (.70, .58, .34), (.50, .28, .10)), ((.50, .20, .10), (.80, .62, .34), (.24, .08, .05))))]
COTM = people.freeze(COT.parts, 'cotm', 'proto', drop=True)
flat = COTM                                                    # quilts are laid over the whole cot
def lay(p, mat, y1, keys, pose):
    pose(p); q = bedroom.blanket([flat] + [p.mesh[k] for k in keys if k in p.mesh], mat, g='proto', x=.56, edge=.49, y0=-1.0, y1=y1, seed=len(p.name) + int(y1 * 10)); return q
pats = []
def down(p):                                                   # arms by the sides, under the cloth
    p.lie((0, -.90, TOP + .115), 0); p.begin(); p.turn('Head', (0, 1, 0), .25 if p is MAN else -.2)
    for s, sg in (('Left', 1), ('Right', -1)): a = p.pos(s + 'Arm'); p.arm(s, a + V((sg * .10, -.50, -.03)), a + V((sg * .6, -.2, 0)), (0, -1, 0), (0, 0, -1), .2)
    p.apply(); bpy.context.view_layer.update()
q = lay(MAN, cloths[0], .44, ('AvatarBody', 'outfit_top', 'outfit_bottom'), down); pats.append(people.freeze(MAN.objs() + [q], 'pat0', 'proto', drop=False)); bpy.data.objects.remove(q)
q = lay(MOM, cloths[1], .36, ('AvatarBody', 'outfit'), down); pats.append(people.freeze(MOM.objs() + [q], 'pat1', 'proto')); 
def down_boy(p): down(p)
people.plain(BOY.mesh['outfit_top'], (.62, .60, .55))
q = lay(BOY, cloths[2], .42, ('AvatarBody', 'outfit_top', 'outfit_bottom'), down_boy); pats.append(people.freeze(BOY.objs() + [q], 'pat2', 'proto', drop=False)); bpy.data.objects.remove(q)
CX = 2.02
def cot_at(i): return O + V((CX, ys[i], 0))
for i in range(NC):
    dup(COTM, 'cot%d' % i, 'ward', cot_at(i), -90)
    if i != HY: dup(pats[(i * 2 + 1) % 3], 'pt%d' % i, 'ward', cot_at(i), -90)
HP = dup(pats[0], 'pthero', 'wardhero', cot_at(HY), -90)        # still, in the wide shots
def palms(p, u):                                                # the hero patient: his hands come up from under the cloth and join
    p.R = Matrix.Translation(cot_at(HY)) @ Matrix.Rotation(math.radians(-90), 4, 'Z') @ Matrix.Translation(V((0, -.90, TOP + .115))) @ Matrix.Rotation(math.radians(-90), 4, 'X') @ p.S
    p.root.matrix_world = p.R; p.W = p.R @ p.W0; p.Wi = p.W.inverted(); p.begin(); r = Matrix.Rotation(math.radians(-90), 3, 'Z'); D = lambda *a: r @ V(a)
    p.turn('Head', D(0, 1, 0), .25 * (1 - u)); p.turn('Head', D(1, 0, 0), .16 * u)
    c = (p.pos('LeftArm') + p.pos('RightArm')) / 2
    for s, sg in (('Left', 1), ('Right', -1)):
        a = p.pos(s + 'Arm'); w0 = c + D(sg * .13, -.26, .17); w1 = c + D(sg * .028, -.13, .31); f0, f1 = D(-sg * .8, .5, .05), D(-sg * .05, .62, .80); n0, n1 = D(0, 0, -1), D(-sg, 0, 0)
        p.arm(s, lerp(w0, w1, u), a + D(sg * .55, -.30, -.02), lerp(f0, f1, u), lerp(n0, n1, u), .16 * (1 - u) + .03)
    p.apply()
def chest(p): p.lie((0, -.90, TOP + .115), 0); p.begin(); [p.arm(s, p.pos(s + 'Arm') + V((sg * .12, -.45, 0)), p.pos(s + 'Arm') + V((sg * .6, -.3, -.05)), (0, -1, 0), (0, 0, -1)) for s, sg in (('Left', 1), ('Right', -1))]; p.apply(); bpy.context.view_layer.update()
HQ = lay(MAN, cloths[0], .30, ('outfit_top', 'outfit_bottom'), chest); coll('palms').objects.link(HQ); core.COLL['proto'].objects.unlink(HQ); HQ.location = cot_at(HY); HQ.rotation_euler = (0, 0, math.radians(-90))
for o in MAN.objs():
    for uc in list(o.users_collection): uc.objects.unlink(o)
    coll('palms').objects.link(o)
bpy.data.collections['proto']; bpy.context.view_layer.layer_collection.children['proto'].exclude = True

WL = []                                                        # a brass lamp between every two cots
for i in range(NC): WL.append(props.diya_stand('w%d' % i, O + V((2.62, (i - .5) * DY, 0)), 'wlamps', h=.80, energy=1.))
_, FME = lamps.protos(); FM = lamps._mat_flame('wflame', 5.); FME = FME.copy(); FME.materials.clear(); FME.materials.append(FM)
for i in range(NC):
    o = bpy.data.objects['flamew%d' % i]; o.data = FME; o.location.z -= .045
    if i == HY:
        for n in ('diyaw%d', 'diyastandw%d', 'flamew%d', 'lampw%d'): bpy.data.objects[n % i].location.y -= .22
# a gold arrow on the floor at the foot of each cot, pointing east
ARM_ = [mats.emit_mat('arr%d' % i, (1., .40, .04), 0.) for i in range(NC)]
def arrow(name, L, w, mat, g, loc=(0, 0, 0), yaw=0., head=.42):
    bm = bmesh.new(); p = [(-L / 2, -w / 2), (L / 2 - L * head, -w / 2), (L / 2 - L * head, -w * 1.35), (L / 2, 0), (L / 2 - L * head, w * 1.35), (L / 2 - L * head, w / 2), (-L / 2, w / 2)]
    bm.faces.new([bm.verts.new((x, y, 0)) for x, y in p]); o = obj_from_bm(name, bm, mat, g, loc=loc); o.rotation_euler = (0, 0, math.radians(yaw)); o.visible_shadow = False; return o
for i in range(NC): arrow('ar%d' % i, .52, .10, ARM_[i], 'arrows', O + V((.45, ys[i], .012)))

# the sword that stands by the hero's cot: a straight double-edged khadga
STEEL = mats.principled('steel', (.78, .82, .88), .30, 1.); BR = mats.principled('hilt', (.80, .50, .18), .28, 1.)
SW = bpy.data.objects.new('sword', None); coll('sword').objects.link(SW)
bm = bmesh.new(); prof = [(0, .030), (.10, .026), (.45, .025), (.62, .034), (.70, .030), (.80, .0)]; rows = []
for z, w in prof: rows.append([bm.verts.new(v) for v in ((-w, 0, z), (0, -.0055 if w else 0, z), (w, 0, z), (0, .0055 if w else 0, z))])
for a, b in zip(rows, rows[1:]):
    for k in range(4): bm.faces.new((a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]))
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bl = obj_from_bm('blade', bm, STEEL, 'sword')
gr = lathe('grip', [(.0, -.185), (.020, -.18), (.028, -.165), (.016, -.15), (.013, -.12), (.017, -.075), (.013, -.03), (.020, -.012), (.0, -.01)], BR, 'sword', segs=32, part=False); gd = box('guard', (0, 0, -.004), (.135, .030, .018), BR, 'sword', bevel=.006, part=False)
for o in (bl, gr, gd): o.parent = SW
SP = O + V((XE - .26, ys[HY] - .66, .0)); SW.location = SP + V((0, 0, .83)); SW.rotation_euler = (math.radians(180), math.radians(5), math.radians(72))      # point down, leaning on the wall by the cot

# demons: flat cut-outs the camera never sees; a cold light behind them throws them across the cots and the wall
def demon(name, sc_, g='demons'):
    half = [(0, 1.87), (.03, 1.80), (.07, 1.86), (.13, 1.78), (.25, 1.83), (.34, 1.93), (.36, 2.03), (.31, 2.16), (.43, 2.05), (.45, 1.91), (.39, 1.78), (.28, 1.69), (.19, 1.66), (.31, 1.63), (.185, 1.54), (.17, 1.44), (.09, 1.33), (.11, 1.28), (.36, 1.25), (.44, 1.10), (.60, 1.22), (.78, 1.42), (.80, 1.60), (.75, 1.78), (.82, 1.66), (.86, 1.82), (.88, 1.64), (.98, 1.76), (.93, 1.58), (1.02, 1.62), (.90, 1.42), (.74, 1.14), (.52, .92), (.36, .98), (.30, .70), (.38, .30), (.30, 0), (0, 0)]
    bm = bmesh.new(); vs = [bm.verts.new((x, 0, z)) for x, z in half]; ls = [bm.verts.new((-x * (1. if z > 1.45 or z < .8 else .9), 0, z * (1 if x < .5 else .86))) for x, z in reversed(half[1:-1])]; bm.faces.new(vs + ls)
    o = obj_from_bm(name, bm, mats.principled('shadow', (0, 0, 0), 1.), g); o.scale = (sc_,) * 3; o.rotation_euler = (0, 0, math.radians(90)); o.visible_camera = False; o.visible_glossy = False; o.visible_diffuse = False; return o
DEM = [demon('d%d' % i, s) for i, s in enumerate((.44, .40, .36))]
def spot(name, loc, at, ang, col, g):
    d = bpy.data.lights.new(name, 'SPOT'); d.energy = 0; d.spot_size = math.radians(ang); d.spot_blend = .6; d.color = col; d.shadow_soft_size = .016; o = bpy.data.objects.new(name, d); coll(g).objects.link(o); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
MOONS = spot('moons', O + V((-3.0, ys[HY] - .6, .85)), O + V((3.1, ys[HY] + .5, 1.25)), 120, (.50, .68, 1.), 'demons')
GLOWM = mats.emit_mat('eastglow', (1., .56, .22), 0.); GLO = box('eastglow', O + V((XE + 1.6, MY, 1.9)), (.02, LY + 14, 5.), GLOWM, 'eastg', part=False); GLO.visible_shadow = False; GLO.visible_diffuse = False
hz, HZ = props.haze_box(O + V((0, MY, H / 2)), (6.4, LY - .2, H - .1), g='whaze', density=.02)
def area(name, loc, at, size, col, g):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = 0; d.size = size; d.color = col; o = bpy.data.objects.new(name, d); coll(g).objects.link(o); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
WFILL = area('wfill', O + V((-1.2, -1.6, 2.7)), O + V((1.6, 4.5, .6)), 2.2, (1., .74, .50), 'ward'); PFILL = area('pfill', cot_at(HY) + V((-1.2, -1.0, 1.7)), cot_at(HY) + V((.4, 0, .8)), .8, (1., .72, .46), 'ward')
SWL = area('swl', SP + V((-.75, .35, 1.15)), SP + V((0, 0, .45)), .35, (.85, .92, 1.), 'ward')
FACEL = area('facel', (-.1, -.9, 1.7), (-.62, 0, .7), .6, (.50, .68, 1.), 'room')

# ------------------------------------------------------------------ the phone: a compass whose dial turns
PH = bpy.data.objects.new('phone', None); coll('phone').objects.link(PH)
pb = box('pbody', (0, 0, 0), (.074, .156, .0085), mats.principled('pglass', (.02, .022, .028), .14), 'phone', bevel=.004, part=False); ps_ = box('pscr', (0, 0, .0044), (.068, .149, .0006), mats.principled('pscreen', (.004, .006, .014), .5, emit=(.012, .022, .06), estr=1.), 'phone', part=False)
DIAL = bpy.data.objects.new('dial', None); coll('phone').objects.link(DIAL); DIAL.parent = PH; DIAL.location = (0, .002, .0054); DIAL.scale = (.0242,) * 3
PC = bedroom.compass(1.20, g='pdial', size=.60, letters=.70, z=0.)
for o in core.objs('pdial'): o.parent = DIAL
NEEDLE = arrow('needle', .020, .0045, mats.emit_mat('needle', (1., .55, .12), 3.), 'phone', (0, .0500, .0056), 90, head=.8); 
for o in (pb, ps_, NEEDLE): o.parent = PH
for d in 'NESW': PC.heat(0, d, 'white', .8)
PPOS = V((0, .80, TOP + .148))                                   # where it lies on the pillow
def hand_phone(t):
    B = BOY; u = ss((t - T['LAY'] + .55) / 1.1); out = ss((t - T['LAY'] - .62) / .55); fl = .004 * math.sin(t * 2.1)
    ph = lerp((.02, .70, 1.02), PPOS, u) + V((fl, fl * .6, 0)) * (1 - u); PH.location = ph; PH.rotation_euler = (.10 * (1 - u), -.14 * (1 - u), .16 * (1 - u) + .03)
    B.at((.47, ph.y - .20, -.60 + .12 * (1 - u)), -90); B.begin()
    w = ph + V((.078, -.012, -.036)) + V((.60, -.04, 0)) * out + V((0, 0, .10)) * max(0, out - .5); B.arm('Right', w, w + V((.2, -.5, -.4)), (-1, .10, .04), (0, 0, 1), (.30, .24, .24, .34), thumb=.25)
    B.arm('Left', B.pos('LeftArm') + V((.1, .1, -.5)), B.pos('LeftArm') + V((.5, .3, -.2))); B.apply()
    a = 90. + (150 * math.exp(-max(0, t - T['S12']) * .55) * math.cos((t - T['S12']) * 2.3)) * (1 - ss((t - T['PILLOW'] + .25) / .55)); DIAL.rotation_euler = (0, 0, math.radians(a))

# ------------------------------------------------------------------ the town with its roofs off
DM = {d: mats.emit_mat('dm' + d, (1., .40, .04) if d in 'SE' else (1., .012, .006), 2.) for d in 'NESW'}; YAW = {'N': 0, 'W': 90, 'S': 180, 'E': -90}
PAL = [(.56, .66, .74), (.74, .56, .42), (.70, .62, .46), (.50, .62, .52), (.70, .50, .50)]
cwall = [mats.principled('cw%d' % i, c, .9) for i, c in enumerate(PAL)]; cfl = [mats.principled('cf%d' % i, c, .7) for i, c in enumerate(((.15, .16, .20), (.24, .15, .11), (.18, .20, .17)))]
TQ = [RAZAI, cloths[0], cloths[1], cloths[2]]; lowm = []
for m in TQ:
    me = LOWBOY.data.copy()
    for i, sl in enumerate(me.materials):
        if sl and sl.name.startswith('razai'): me.materials[i] = m
    lowm.append(me)
def shell(i):
    bm = bmesh.new()
    for c, s in (((0, 1.9, .9), (3.8, .16, 1.8)), ((0, -1.9, .9), (3.8, .16, 1.8)), ((-1.9, 0, .9), (.16, 3.96, 1.8)), ((1.9, .95, .9), (.16, 1.9, 1.8)), ((1.9, -1.55, .9), (.16, .8, 1.8))):
        r = bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=r['verts']); bmesh.ops.translate(bm, vec=c, verts=r['verts'])
    me = bpy.data.meshes.new('shell'); bm.to_mesh(me); bm.free(); me.materials.append(cwall[i]); return me
SH = [shell(i) for i in range(len(PAL))]; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1.9); me0 = bpy.data.meshes.new('cfloor'); bm.to_mesh(me0); bm.free()
FLO = []
for m in cfl: q = me0.copy(); q.materials.append(m); FLO.append(q)
rnd = random.Random(7); GX, GY = 9, 15; tl = 0
for ix in range(-GX, GX + 1):
    for iy in range(-GY, GY + 1):
        x = ix * 4.3 + (1.6 if ix > 1 else 0) - (1.6 if ix < -1 else 0); y = iy * 4.3 + 1.6 * math.floor((iy + 2) / 4); hero = ix == 0 and iy == 0
        d = 'N' if hero else rnd.choice('NNESSWWE'); n = 't%d_%d' % (ix, iy)
        if not hero and rnd.random() < .05: continue
        dup(None, n + 'w', 'town', (x, y, 0), rnd.choice((0, 180)), SH[0 if hero else rnd.randrange(len(SH))]); dup(None, n + 'f', 'town', (x, y, .005), 0, FLO[0 if hero else rnd.randrange(3)])
        dup(None, n + 'b', 'town', (x, y, 0), YAW[d], lowm[0 if hero else rnd.randrange(4)])
        q = V((0, 1.46, .03)); q.rotate(Matrix.Rotation(math.radians(YAW[d]), 3, 'Z')); arrow(n + 'a', .80, .24, DM[d], 'town', V((x, y, 0)) + q, YAW[d] + 90, .55)
        if rnd.random() < .16 and tl < 60: tl += 1; core.point_light(n + 'l', (x + rnd.choice((-1.4, 1.4)), y + rnd.choice((-1.4, 1.4)), 1.0), 16, (1, .55, .24), .15, 'town')
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=2, y_segments=2, size=160); obj_from_bm('tground', bm, mats.principled('street', (.045, .05, .065), .95), 'town', loc=(0, 0, -.02))

# ------------------------------------------------------------------ what moves by itself
def frame(t):
    t = next((c for c in (T['S%d' % i] for i in range(2, 14)) if 0 < c - t <= .5 / FPS + 1e-6), t)
    QUILT.scale.z = 1 + .010 * math.sin(t * 1.9)                 # breathing
    if T['S11'] <= t < T['S12']: palms(MAN, ss((t - T['LYING'] + .35) / 1.2))
    if T['S12'] <= t < T['S13']: hand_phone(t)
    if T['S7'] <= t < T['S12']:
        for i, l in enumerate(WL):
            w = 1 + .10 * math.sin(t * 11 + i * 2) * math.sin(t * 4.3 + i); k = 7.
            if T['S9'] <= t < T['S10']: k = 5. * (1 - .93 * ss((t - (T['NIGHT'] - .1 + .16 * (NC - 1 - i))) / .3)); 
            if t >= T['S10']: k = 2.2
            if T['S8'] <= t < T['S9']: k = 9.
            l.data.energy = k * w; FL[i].scale = (min(1, k / 3),) * 2 + (min(1, k / 3) * w * 1.1,)
    if T['S9'] <= t < T['S10']:                                  # the shadows creep along, reach for the bed, and flinch at the blade
        u = t - T['S9']; r = ss((t - T['SMELL'] + .1) / .8); fl = ss((t - T['BLOOD'] - .16) / .28); yb = ys[HY]
        for i, o in enumerate(DEM):
            ly = yb - .6; a = ss((t - (T['DEMONS'] - .95) - .30 * i) / 1.25); wy = (yb + .75, yb + 4.6, yb - 2.3)[i]; w0 = wy + (5.5, 6., -4.)[i]      # where the shadow stands on the wall
            x = (-1.50, -1.35, -1.55)[i] - .22 * r * (i == 0) + .5 * fl; kx = 6.15 / (x + 3.0); y = ly + (w0 + (wy - w0) * a + (4.5, 4., -4.)[i] * fl - ly) / kx
            hd = (2.25, 2.05, 1.9)[i] + .35 * r * (i == 0) - 1.5 * fl; zz = .85 + (hd - .85) / kx - 1.62 * DEM[i].scale.x                       # the head's height on the wall
            o.location = O + V((x, y, zz + .006 * math.sin(t * 2.6 + i))); o.rotation_euler = (0, .07 * math.sin(t * 1.7 + i * 2), math.radians(90))
FL = [bpy.data.objects['flamew%d' % i] for i in range(NC)]
people.on_frame(frame)

# ------------------------------------------------------------------ shots
SUN = core.Sun(angle=1.2); cam = core.Cam(lens=30, fstop=8, clip_end=3000); SKY = world.Heavens(); MOON = (.55, .72, 1.); DAWN = (1., .62, .30)
cuts = [0] + [T['S%d' % i] for i in range(2, 14)] + [T['CARD'] + 2]
def E(i): return cuts[i + 1] - 1 / FPS
ROOM = {'room', 'bed', 'sleeper', 'compass'}; WD = {'ward', 'wlamps', 'sword', 'whaze'}
VIS = [ROOM, ROOM, ROOM, ROOM, ROOM | {'out', 'star'}, ROOM | {'out'}, WD | {'wardhero', 'arrows'}, WD | {'wardhero'}, WD | {'wardhero', 'demons'}, WD | {'wardhero', 'eastg'}, WD | {'palms', 'eastg'}, {'room', 'bed', 'phone', 'pdial', 'hand'}, {'town'}]
G = {n: core.objs(n) for n in ('room', 'bed', 'sleeper', 'compass', 'out', 'star', 'ward', 'wlamps', 'wardhero', 'arrows', 'sword', 'whaze', 'demons', 'palms', 'eastg', 'phone', 'pdial', 'town')}; G['hand'] = BOY.objs()
for i, vis in enumerate(VIS):
    for n, ob in G.items():
        on = n in vis
        if i == 0 or on != (n in VIS[i - 1]): show(ob, cuts[i], on)
LS = [o for o in core.objs('compass') if o.name == 'LS']; show(LS, 0, False); show(LS, T['S2'], True); 
for i in (6, 11): show(LS, cuts[i], False)
for o in core.objs('room'):                                      # the bedside things leave the phone shot clear
    if o.name.startswith(('rug', 'sole', 'strap')): show([o], T['S12'], False)
def bedroom_light(t, moon=13., amb=.62, ev=.9, lamp=26., face=0., interp='CONSTANT'):
    SUN(t, 98, 34, moon, interp, col=MOON); SKY.set(t, 0, amb, 1., interp=interp); core.expo(t, ev, interp); K(LAMP.data, 'energy', t, lamp, interp); K(FACEL.data, 'energy', t, face, interp)
hgt = lambda width, lens: width * lens / 20.25
turn = BED.turn
for w in WALLS: K(w, 'location', 0, w.location.z, 'CONSTANT', index=2)
# S1 hook, then the head swings from north to west
bedroom_light(0)
for d in 'NESW': C.heat(0, d, 'red' if d == 'N' else 'dim')
turn(0, 0); turn(T['OR'] - .05, 0); turn(T['WEST'] + .08, 90, 'CONSTANT'); C.heat(T['WEST'], 'W', 'red')
K(NG.data, 'energy', 0, 7., 'CONSTANT'); K(NG.data, 'energy', T['NORTH'], 16., 'SINE'); K(NG.data, 'energy', T['NORTH'] + .6, 7.); K(WG.data, 'energy', 0, 0.); K(WG.data, 'energy', T['WEST'], 18., 'SINE'); K(WG.data, 'energy', T['WEST'] + .5, 8.)
cam(0, (0, -.13, hgt(3.2, 32)), (0, -.12, 0), lens=32, fstop=8); cam(T['NORTH'], (0, -.13, hgt(3.12, 32)), (0, -.12, 0), lens=32); cam(E(0), (0, -.13, hgt(3.62, 32)), (0, -.12, 0), lens=32)
# S2 low across the room
s = cuts[1]; bedroom_light(s, moon=11., amb=.5, ev=.85); cam(s, (1.25, -1.95, 3.35), (-.12, .22, .10), lens=25, fstop=5.6); cam(E(1), (.85, -1.65, 3.0), (-.16, .28, .10), lens=25)
for d, t in (('N', T['NN']), ('W', T['NW'])):
    C.heat(t - .04, d, 'red', 3.2, 'SINE'); C.heat(t + .5, d, 'red', 1.2)
C.heat(T['NEVER'] - .02, 'N', 'red', 2.6, 'SINE'); C.heat(T['NEVER'] + .5, 'N', 'red'); C.heat(T['NEVER'] - .02, 'W', 'red', 2.6, 'SINE'); C.heat(T['NEVER'] + .5, 'W', 'red')
# S3 his face goes cold
s = cuts[2]; bedroom_light(s, moon=7., amb=.45, ev=.9, lamp=26., face=5., interp='SINE'); bedroom_light(T['ILL'] - .1, moon=3.5, amb=.30, ev=.8, lamp=1.5, face=5., interp='CONSTANT')
cam(s, (-.10, -.92, 1.28), (-.62, .0, .72), lens=44, fstop=2.8); cam(E(2), (-.22, -.72, 1.16), (-.63, .0, .73), lens=46)
# S4 straight down: the bed turns to the south
s = cuts[3]; bedroom_light(s); turn(s, 90); turn(T['TURN'] - .10, 90); turn(E(3) - .15, 180, 'CONSTANT'); C.heat(s, 'N', 'dim'); C.heat(s, 'W', 'dim'); C.heat(E(3) - .25, 'S', 'gold')
K(NG.data, 'energy', s, 0.); K(WG.data, 'energy', s, 0.); cam(s, (0, -.13, hgt(3.0, 32)), (0, -.12, 0), lens=32, fstop=8); cam(E(3), (0, -.13, hgt(3.3, 32)), (0, -.12, 0), lens=32)
# S5 south: the walls sink, and there is the star
s = cuts[4]; SUN(s, 98, 34, 5., col=MOON); SKY.set(s, 0, 1.6); core.expo(s, 1.0); K(LAMP.data, 'energy', s, 14.); K(FACEL.data, 'energy', s, 0.)
for w in WALLS: z = w.location.z; K(w, 'location', s, z, 'SINE', index=2); K(w, 'location', s + .75, z - 3.3, 'CONSTANT', index=2); K(w, 'location', T['S12'], z, 'CONSTANT', index=2)
cam(s, (.45, 2.6, 2.35), (0, -3., 1.15), lens=25, fstop=8, focus=4.); cam(E(4), (.30, 2.35, 2.20), (0, -3., 1.75), lens=25, focus=4.)
# S6 east: the bed swings on, into the dawn
s = cuts[5]; SKY.set(s, .30, 1.2, interp='SINE'); SKY.set(E(5), .95, 1.25); SUN(s, 270, 5, 0., 'SINE', col=DAWN); SUN(E(5), 270, 7, 5., col=DAWN); core.expo(s, .75); K(LAMP.data, 'energy', s, 6.)
turn(s, 180); turn(T['INDRA'], 270, 'CONSTANT'); C.heat(T['INDRA'] - .1, 'E', 'gold'); cam(s, (-3.0, -.75, 1.65), (2.5, .05, 1.0), lens=27, fstop=8, focus=3.); cam(E(5), (-2.6, -.55, 1.55), (2.5, .05, 1.15), lens=27, focus=3.)
# S7 the ward
for m in ARM_: K([n for n in m.node_tree.nodes if n.type == 'EMISSION'][0].inputs['Strength'], 'default_value', 0, 0.)
for i, m in enumerate(ARM_):
    e = [n for n in m.node_tree.nodes if n.type == 'EMISSION'][0].inputs['Strength']; t0 = T['HEADS'] - .25 + i * .13; K(e, 'default_value', t0, 0., 'LINEAR'); K(e, 'default_value', t0 + .18, 4., 'SINE'); K(e, 'default_value', t0 + .7, 1.5); ao = [bpy.data.objects['ar%d' % i]]; show(ao, T['S7'], False); show(ao, t0, True); show(ao, T['S8'], False)
def ward_light(t, amb, col, ev, sun=0., fill=0., pf=0., haze=.02, moons=0., interp='CONSTANT'):
    SKY.set(t, 0, amb, 1., col, interp); core.expo(t, ev, interp); SUN(t, 90, 24, sun, interp, col=DAWN); K(WFILL.data, 'energy', t, fill, interp); K(PFILL.data, 'energy', t, pf, interp); K(HZ.inputs['Density'], 'default_value', t, haze, interp); K(MOONS.data, 'energy', t, moons, interp)
WARM, COLD = (.60, .42, .28), (.10, .17, .36)
s = cuts[6]; ward_light(s, .42, WARM, 1.35, fill=150); cam(s, O + V((-1.35, -2.9, 2.55)), O + V((1.75, 3.6, .55)), lens=24, fstop=5.6, focus=5.); cam(E(6), O + V((-.75, -1.3, 2.35)), O + V((1.85, 4.6, .55)), lens=24, focus=5.)
# S8 the sword
s = cuts[7]; ward_light(s, .20, WARM, .85, pf=10); q = SP + V((0, 0, .52)); cam(s, q + V((-1.05, -.34, .30)), q + V((0, .0, -.02)), lens=27, fstop=2.8, focus=1.12); cam(E(7), q + V((-.86, -.22, .16)), q + V((0, -.02, .02)), lens=27, focus=.88); K(SWL.data, 'energy', 0, 0.); K(SWL.data, 'energy', s, 0., 'SINE'); K(SWL.data, 'energy', T['WEAPON'] + .15, 13., 'SINE'); K(SWL.data, 'energy', E(7), 4., 'CONSTANT'); K(SWL.data, 'energy', cuts[8], 2., 'CONSTANT'); K(SWL.data, 'energy', T['BLOOD'] + .10, 2., 'SINE'); K(SWL.data, 'energy', T['BLOOD'] + .25, 40., 'SINE'); K(SWL.data, 'energy', E(8), 12.); K(SWL.data, 'energy', cuts[9], 0.)
# S9 demons
s = cuts[8]; ward_light(s, .30, COLD, .95, haze=.012, moons=0., interp='SINE'); ward_light(T['NIGHT'] + .5, .30, COLD, .85, haze=.012, moons=1150.)
h = cot_at(HY); cam(s, h + V((-3.3, -2.1, 2.05)), h + V((.75, .75, 1.22)), lens=24, fstop=5.6); cam(E(8), h + V((-2.9, -1.5, 1.95)), h + V((.80, .45, 1.22)), lens=24)
# S10 the dawn comes in
s = cuts[9]; ward_light(s, .12, COLD, .9, sun=0., haze=.05, interp='SINE'); ward_light(T['QEAST'] + .35, .30, (.66, .46, .32), 1.15, sun=34., fill=60, haze=.055); cam(s, O + V((-1.6, -2.3, 2.15)), O + V((1.75, 3.6, .85)), lens=24, fstop=5.6, focus=5.); cam(E(9), O + V((-1.3, -1.4, 2.05)), O + V((1.8, 4.2, .85)), lens=24, focus=5.)
ge = [n for n in GLOWM.node_tree.nodes if n.type == 'EMISSION'][0].inputs['Strength']; K(ge, 'default_value', s, .02, 'SINE'); K(ge, 'default_value', T['QEAST'] + .35, 2.6)
# S11 the patient joins his palms
s = cuts[10]; ward_light(s, .42, (.72, .50, .34), .75, sun=22., pf=34, haze=.045); cam(s, h + V((-.50, -1.45, 1.42)), h + V((.50, .0, .84)), lens=37, fstop=2.8); cam(E(10), h + V((-.36, -1.22, 1.36)), h + V((.52, .0, .86)), lens=39)
# S12 the phone
s = cuts[11]; bedroom_light(s, moon=9., amb=.6, ev=1.15, lamp=40.); turn(s, 0, 'CONSTANT'); PL = V((0, .66, TOP + .15))
cam(s, (.02, .62, 1.56), (.02, .685, 1.0), lens=41, fstop=8); cam(T['LAY'] - .3, (.02, .62, 1.54), (.02, .685, 1.0), lens=43); cam(E(11), (0, .76, 1.10), (0, .785, PPOS.z), lens=40, fstop=8)
PC.heat(T['PILLOW'] + .1, 'E', 'gold', 1.)
# S13 the town
s = cuts[12]; SUN(s, 98, 40, 2.4, col=MOON); SKY.set(s, 0, .30, 1., (.20, .28, .50)); core.expo(s, .85); cam(s, (0, -.13, hgt(4.6, 32)), (0, -.12, 0), lens=32, fstop=16); cam(T['AW'], (0, -.5, hgt(27, 32)), (0, -.4, 0), lens=32); cam(T['CARD'] + 1, (0, -.8, hgt(31, 32)), (0, -.6, 0), lens=32)
for d, k in (('N', 'AN'), ('S', 'AS'), ('E', 'AE'), ('W', 'AW')):
    e = [n for n in DM[d].node_tree.nodes if n.type == 'EMISSION'][0].inputs['Strength']; K(e, 'default_value', 0, 1.8); K(e, 'default_value', T[k] - .04, 1.8, 'SINE'); K(e, 'default_value', T[k] + .08, 12., 'SINE'); K(e, 'default_value', T[k] + .8, 2.6)

print('BUILT', len(bpy.data.objects), 'objects', sum(len(m.polygons) for m in bpy.data.meshes), 'unique polys')
people.bake_subsurf()
try: sc.eevee.shadow_pool_size = '1024'
except Exception as e: print(e)
if 'track' in A:
    from bpy_extras.object_utils import world_to_camera_view
    pts = {'star': lambda: STAR, 'blade': lambda: SP + V((0, 0, .45)), 'dial': lambda: PH.matrix_world @ V((0, .004, .006)), 'sun': lambda: V((900, 0, 40)), 'hero': lambda: V((0, 0, .5)), 'N': lambda: V((0, 1.476, .012)), 'W': lambda: V((-1.386, 0, .012)), 'E': lambda: V((1.386, 0, .012)), 'S': lambda: V((0, -1.476, .012)), 'face': lambda: V((-.64, 0, .8))}
    out = {k: [] for k in pts}
    for f in range(1, F(T['CARD']) + 12):
        sc.frame_set(f)
        for k, fn in pts.items(): v = world_to_camera_view(sc, sc.camera, V(fn())); out[k].append([round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), round(v.z, 2)])
    open(os.path.join(core.ROOT, 'src/scenes/sleep_track.js'), 'w').write('// written by blender/sleep.py --track: where 3D points land on screen, per frame [x, y, depth]\nconst TRACK = %s;\n' % json.dumps(out)); print('TRACK written')
else: core.run('out/sleep_plates', T['CARD'], cam)
