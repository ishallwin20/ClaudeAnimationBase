# vira.py: "SHIVA tore out ONE lock of his hair." (ad 160, Virabhadra, Bhagavata 4.5-4.7) as a Blender scene, rendered as plates.
#   blender -b --factory-startup -P blender/vira.py -- --stills=0 --pct=40 --out=out/vira_bl/st      (--look=face|body: the giant alone)
# Nothing is keyed: pose(t) sets the whole scene for reel time t, so no shot leaks into the next and three Blenders can split the reel.
import os, sys, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, noise
from rk import core, mats, storm, people, virabhadra, yagna
from rk.core import F, FPS, A
V = Vector; T = core.load_tl('out/vira_bl/tl.json') if os.path.exists(os.path.join(core.ROOT, 'out/vira_bl/tl.json')) else {'CARD': 60.}
sc = core.setup(T['CARD'] + .6, spp=int(A.get('spp', 20))); LOOK = A.get('look')
SKY = storm.StormSky(glow=(0, 1, .16)); VB = virabhadra.Virabhadra(); cam = core.Cam(lens=24, fstop=16, clip_end=3000)
def ss(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)
def E(t, a, b): return ss((t - a) / (b - a))
def L(a, b, u): return V(a) + (V(b) - V(a)) * u
def mixf(a, b, u): return a + (b - a) * u
from rk import shiva; import numpy as np
if not LOOK:
    SH = shiva.Shiva(); rs = np.random.RandomState(3); P_ = mats.principled
    def strands(name, n, r, ln, wd, wave, g, D=(-.30, -.05, -.85), **k): q = rs.rand(n); return virabhadra.Tongues(name, r * rs.randn(n, 3), np.array(D) + .06 * rs.randn(n, 3), ln * (.6 + .5 * q), wd * (.6 + .8 * q), g, rise=-.35, wave=wave, rings=26, root=0., **k)
    HOTM = virabhadra.fire_mat('yfirelock', 1., (9., 6.2, 3.0), (5., 2.0, .30), (1.4, .20, .01))[0]; DARK = P_('lickm', (.030, .022, .020), .5)
    LOCK = strands('lock', 130, .0035, .20, .0011, .085, 'lock', seed=5, mat=HOTM, speed=1.1); LICK = strands('lick', 60, .006, .15, .0016, .16, 'lick', seed=9, speed=2.0, mat=DARK)
    # the yagna
    GROUND = yagna.ground(); ALTAR = yagna.Altar((0, 19, 0), 3.4, n=200, h=3.6); yagna.pandal((-8.6, 8.6), (13, 20, 27, 34), 6.0)
    TL_ = yagna.Tailor(); mk = TL_.mesh; RUN = [TL_.runner(k, c, s, 10) for k, c, s in (('deva', 0, 0), ('rishi', 1, 1), ('deva', 3, 2), ('deva', 2, 0))]
    C1 = yagna.Crowd('c1'); C1b = yagna.Crowd('c1b'); COURT = yagna.Crowd('court'); FEAR = yagna.Crowd('fear'); BOW = yagna.Crowd('bow')
    for i, (p, xy, yw, k) in enumerate([('run', (-3.0, 12.6), 22, 'deva'), ('run', (3.4, 13.4), -26, 'deva'), ('run', (-5.2, 16.0), 35, 'rishi'), ('fall', (4.4, 18.2), 195, 'deva'), ('shield', (-3.4, 20.2), 170, 'deva'), ('run', (6.3, 17.0), -36, 'rishi'), ('shield', (2.7, 23.0), 186, 'rishi'), ('crouch', (-4.6, 19.0), 110, 'rishi'), ('run', (-6.4, 23.0), 30, 'deva'), ('run', (5.6, 25.0), -20, 'deva'), ('run', (-2.2, 27.5), 10, 'rishi'), ('shield', (7.0, 29.0), 200, 'deva'), ('fall', (-5.8, 28.0), 160, 'rishi'), ('run', (3.2, 31.0), -12, 'deva')]):
        C1.add((RUN[1] if k == 'rishi' else RUN[(0, 2, 3)[i % 3]]) if p == 'run' else mk(p, k, i % 5, i % 3), xy, yw, 1.75 + .07 * (i % 3), 3.0 if p == 'run' else 0, i * .37)
    for i, (x, y, yw) in enumerate([(-1.1, 10.5, 4), (1.5, 12.0, -6), (.2, 14.5, 0), (-2.8, 13.0, 8), (3.2, 14.6, -9), (-1.7, 17.0, 3), (2.2, 18.0, -4), (-4.4, 17.4, 10), (4.9, 18.6, -12), (.4, 20.0, 0)]): C1b.add(RUN[i % 4], (x, y), yw, 1.75 + .06 * (i % 3), 4.1, i * .31)
    for c, ps in ((COURT, ('stand', 'laugh', 'sit', 'stand', 'sit', 'laugh')), (FEAR, ('lookup', 'shield', 'lookup', 'lookup', 'crouch', 'lookup'))):
        for i in range(18):
            sd = -1 if i % 2 else 1; r = i // 6; x = sd * (4.0 + 1.35 * r + .3 * (i % 3)); y = 15.4 + (i % 6) * 2.05 + .5 * r
            if c is COURT and i == 1: continue                                             # Shiva's seat, left empty
            c.add(mk(ps[(i * 5 + r) % 6], ('deva', 'rishi', 'deva')[(i + r) % 3], (i * 3) % 5, i % 3), (x, y), (-sd * 62 + (20 if c is COURT else 0)) if c is COURT else -sd * 25, 1.78 + .05 * (i % 3))
    DK = yagna.Crowd('daksha'); DK.o = DK.add(mk('point', 'king', 2, 2), (1.1, 15.0), -28, 1.92); DK2 = yagna.Crowd('daksha2'); DK2.o = DK2.add(mk('stand', 'king', 2, 2), (0, 13.6), 0, 1.92); DK3 = yagna.Crowd('daksha3'); hb = mk('sit', 'deva', 2, 2, False); DK3.o = DK3.add(hb, (0, 11.5), 108, 1.92)
    PUSH = yagna.Crowd('pushan'); PUSH.o = PUSH.add(mk('laugh', 'deva', 3, 0), (0, 13.0), -16, 1.85)
    GOAT = yagna.goat_head(); GOAT.parent = DK3.o; GOAT.location = V(hb['neck']) + V((0, -.035, .045)); GOAT.scale = (1.12,) * 3
    bm = __import__('bmesh').new()
    for i in range(34): a = 2 * math.pi * i / 34; __import__('bmesh').ops.create_icosphere(bm, subdivisions=3, radius=.030 + .003 * math.sin(i * 5), matrix=__import__('mathutils').Matrix.Translation(V(hb['neck']) + V((math.cos(a) * .150, -.045 + math.sin(a) * .150, .020 + .050 * math.sin(a) + (.10 * math.sin(a) if math.sin(a) < 0 else 0)))))
    mg_ = core.obj_from_bm('gmala', bm, mats.stone_mat('gmalam', (.78, .25, .015), .85, 120., .8, .4), 'goat', smooth=True); mg_.parent = DK3.o
    # the empty seat, Sati, the post, the crown, the teeth, the weapons
    SEAT = V((-4.6, 17.4, 0)); core.box('seat', SEAT + V((0, 0, .16)), (1.25, 1.1, .32), P_('seatw', (.20, .09, .035), .6), 'seat', bevel=.03, part=False); core.box('seatc', SEAT + V((0, 0, .36)), (1.05, .92, .10), P_('seatr', (.42, .03, .025), .85), 'seat', bevel=.05, part=False); core.box('seatt', SEAT + V((0, 0, .325)), (1.29, 1.14, .035), P_('seatg', (.75, .45, .12), .4, .9), 'seat', part=False)
    [core.lathe('leg%d' % i, [(.07, 0), (.05, .06), (.08, .13), (.06, .17)], P_('seatg2', (.75, .45, .12), .4, .9), 'seat', loc=SEAT + V((x, y, 0)), segs=16, part=False) for i, (x, y) in enumerate(((-.6, -.5), (.6, -.5), (-.6, .5), (.6, .5)))]
    SATI, SGLOW = yagna.veiled(); SATI.location = (0, 14.6, 0); yagna.yupa((0, 13.2, 0)); PROF = [(.108, 0), (.120, .025), (.110, .05), (.116, .075), (.098, .15), (.100, .18), (.072, .26), (.074, .285), (.030, .36), (.034, .39), (.001, .455)]
    CROWN = core.lathe('crown', PROF, P_('crowng', (.70, .42, .12), .32, .95), 'crown', segs=36, part=False); core.lathe('crownin', [(.100, .01), (.060, .2), (.001, .24)], P_('crownd', (.05, .03, .01), .8), 'crown', segs=24, part=False).parent = CROWN
    TEETH = []; tm = P_('toothm', (.74, .66, .50), .28)
    for i in range(9): o = core.lathe('tooth', [(.0002, -.013), (.0014, -.010), (.0030, -.002), (.0036, .001), (.0050, .005), (.0053, .009), (.0044, .0118), (.0026, .0128), (.0002, .0126)], tm, 'teeth', segs=20, part=False); o.data.transform(__import__('mathutils').Matrix.Diagonal((1.25 if i % 3 else .95, .80, 1, 1))); TEETH.append(o)
    WM = virabhadra.weapons(P_('wsteel', (.42, .45, .50), .30, .95), P_('wgold', (.60, .36, .10), .35, .9)); WPN = []
    for i in range(16): o = bpy.data.objects.new('wpn', WM[('sword', 'trishul', 'axe', 'spear')[i % 4]]); core.coll('wpns').objects.link(o); o.scale = (1.35,) * 3; o.rotation_mode = 'QUATERNION'; WPN.append(o)
    # grains
    HOT = virabhadra.fire_mat('yfirespk', 1.)[0]; em = lambda n, c, k: mats.emit_mat('yfire' + n, c, k)
    EMB = yagna.Motes('embers', 420, em('emb', (1, .34, .05), 9), 'embers'); SPK = [yagna.Motes('spark%d' % i, 90, em('spk%d' % i, (1, .62, .22), 26), 'sparks') for i in range(16)]; SNOW = yagna.Motes('snowf', 1500, em('snow', (.62, .74, .95), .55), 'snowfall'); GOLD = yagna.Motes('goldm', 420, em('gold', (1, .62, .20), 10), 'goldm')
    # Kailash: a mound of snow where Shiva stands, the peak behind
    KO = V((0, -2000, 0)); SZ = 2.4; import bmesh
    def gh(x, y): r = math.hypot(x, y); return SZ * ss(1 - (r - 1.6) / 6.5) + .55 * noise.noise(V((x * .09, y * .09, 3))) * ss((r - 2) / 5) + .10 * noise.noise(V((x * .6, y * .6, 1))) * ss((r - 1.2) / 3) + .035 * noise.noise(V((x * 2.6 + y * .7, y * 1.1, 7))) * ss((r - .9) / 1.5) + .012 * noise.noise(V((x * 7 + y * 2, y * 3.1, 2))) * ss((r - .9) / 1.) + .0009 * max(0, r - 14) ** 2 * (y > 0) * .3
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=460, y_segments=460, size=75)
    for v in bm.verts: q = v.co; k = (q.length / 75) ** 1.15; q.x *= k; q.y *= k; q.z = gh(q.x, q.y)
    SN = core.obj_from_bm('snow', bm, mats.stone_mat('snowm', (.50, .57, .66), .8, 14., .45, .16), 'kailash', loc=KO, smooth=True); yagna.peak(at=KO + V((0, 560, -14)))
    rk = mats.stone_mat('krock', (.070, .066, .070), .85, 2.2, .7, .4); rr = np.random.RandomState(5)
    for i in range(26):
        a = rr.rand() * 6.28; r = 5.5 + 20 * rr.rand(); x, y = math.cos(a) * r, math.sin(a) * r; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.); sd = V((i * 9.1, 0, 0)); sc_ = .35 + 1.1 * rr.rand() ** 2
        if abs(x) < 3 and y < 0: continue
        for v in bm.verts: v.co *= 1 + .45 * noise.noise(v.co * 1.1 + sd) + .16 * noise.noise(v.co * 3.1 + sd)
        o = core.obj_from_bm('krock', bm, rk, 'kailash', loc=KO + V((x, y, gh(x, y) - .1)), smooth=False); o.scale = (sc_ * 1.3, sc_, sc_ * (.5 + .5 * rr.rand()))
    for i, (p, x, y, yw) in enumerate([('kneel', -.9, -7.2, 178), ('pranam', .9, -7.6, 184), ('namaste', -2.4, -8.4, 170), ('namaste', 2.5, -8.8, 190), ('kneel', .1, -9.4, 180), ('pranam', -3.6, -7.4, 165), ('kneel', 3.8, -7.8, 196), ('namaste', -1.5, -10.6, 176), ('namaste', 1.4, -10.9, 184), ('namaste', -4.5, -10.2, 168), ('namaste', 4.6, -10.6, 192), ('kneel', -5.6, -8.6, 160), ('kneel', 5.7, -9.0, 200), ('namaste', 0, -12.4, 180)]): BOW.add(mk(p, ('deva', 'deva', 'rishi')[i % 3], (i * 2) % 5, i % 3), KO + V((x, y, gh(x, y) - .03)), yw, 1.8)
    TL_.done(); [setattr(o, 'hide_render', True) for o in core.objs('csrc')]
    # lightning, the cracks in the snow, the fire he climbs out of
    B1 = storm.bolt('b1', KO + V((-46, 260, 190)), KO + V((-60, 240, 20)), .8, 3, 'b1'); B2 = storm.bolt('b2', KO + V((40, 230, 200)), KO + V((22, 200, 25)), .7, 8, 'b2'); LB = [storm.bolt('lb%d' % i, (-.02 - .02 * i, -.17, .74), (-.17 + .07 * i, -.24, .50 + .02 * i), .00022, 20 + i, 'lb%d' % i, (1., .80, .55), 40.) for i in range(4)]
    CR = V((0, -4.6, 0)); CR.z = gh(0, -4.6); CKS = [storm.bolt('crack%d' % i, KO + CR + V((0, 0, .02)), KO + CR + V((math.cos(a) * 3.6, math.sin(a) * 3.0, .0)), .009, 40 + i, 'cracks', (1, .36, .05), 22.) for i, a in enumerate([k * 2 * math.pi / 9 + .2 for k in range(9)])]
    for o in CKS:
        for sp in o.data.splines:
            for pt in sp.points: q = V(pt.co[:3]) - KO; pt.co = (*(KO + V((q.x, q.y, gh(q.x, q.y) + .015))), 1)
    a_ = rs.rand(260) * 6.28; r_ = np.sqrt(rs.rand(260)); BIRTH = virabhadra.Tongues('yfirebirth', np.stack([np.cos(a_) * r_ * 7, np.sin(a_) * r_ * 3.5, 0 * a_ - .5], 1), np.stack([np.cos(a_) * .12, np.sin(a_) * .1, .6 + 0 * a_], 1), 7 * (.3 + .7 * rs.rand(260)) * (1.1 - r_ * .6), .20 + .55 * rs.rand(260), 'birth', rise=.9, wave=.09, seed=4, speed=2.2)
    # one god's face, for the wink
    BH = people.Person('bhaga', 'indian_overweight_man_striped_shirt', 1.8, g='bhaga'); WINK = people.wink_key(BH, 'Left'); BH.at((0, 0, 0)); BH.begin(); BH.apply(); bpy.context.view_layer.update(); EY = (lambda ps: sum(ps, V()) / len(ps))([o.matrix_world @ (sum((V(c) for c in o.bound_box), V()) / 8) for o in (BH.mesh['AvatarLeftEyeball'], BH.mesh['AvatarRightEyeball'])])
    for o in BH.objs():
        if 'outfit' in o.name.lower(): o.hide_render = True
    core.lathe('bmukut', [(.100, 0), (.112, .02), (.104, .04), (.110, .06), (.095, .12), (.07, .22)], P_('bgold', (.70, .42, .12), .30, .95), 'bhaga', loc=EY + V((0, .078, .052)), segs=96, part=False).rotation_euler = (-.10, 0, 0)
    for i in range(40): a = 2 * math.pi * i / 40; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=.0052 if i != 30 else .011); core.obj_from_bm('bpearl', bm, P_('bpearl', (.80, .74, .66), .2) if i != 30 else P_('bruby', (.45, .01, .015), .1), 'bhaga', loc=EY + V((math.cos(a) * .1125, .078 + math.sin(a) * .1125, .070 + .011 * math.sin(a))), smooth=True)
    HAND = virabhadra.Body('hand', g='hand'); ASH = P_('ashskin', (.50, .345, .285), .6); ARMO = []
    for k_ in list(HAND.mesh):
        for sd in ('Right', 'Left'): ARMO.append((sd, HAND.only(k_, [b for b in HAND.B if b.startswith(sd) and ('Arm' in b or 'Hand' in b)], 'arm' + sd)))
        HAND.mesh[k_].hide_render = True
    for sd, o in ARMO: o.data.materials.clear(); o.data.materials.append(ASH); [o.data.attributes.remove(o.data.attributes[a]) for a in ('custom_normal', 'sharp_edge', 'sharp_face') if a in o.data.attributes]; m_ = o.modifiers.new('ss', 'SUBSURF'); m_.render_levels = 2; m_.levels = 0; [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    bm = bmesh.new()
    for r_, z_ in ((.036, 0.), (.0375, .017)): [bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.0082, matrix=__import__('mathutils').Matrix.Translation((math.cos(a) * r_, math.sin(a) * r_, z_))) for a in [2 * math.pi * k / 16 + z_ * 11 for k in range(16)]]
    RUD = core.obj_from_bm('rud', bm, mats.stone_mat('rudm', (.17, .055, .028), .7, 90., .6, .4), 'rud', smooth=True); RUD.rotation_mode = 'QUATERNION'
    def arm_of(sd, mat):
        for a, o in ARMO: o.hide_render = a != sd; o.data.materials[0] = mat
    def fist(k):                                            # Shiva's own hand, closed round the root of the lock at k
        arm_of('Right', ASH); HAND.at((.0545, .02, -.93)); HAND.begin(); w = k + V((-.088, -.022, -.012)); s_ = HAND.pos('RightArm'); HAND.arm('Right', w, s_ + V((-.40, -.12, -.10)), (1, -.22, .30), (.30, 1, -.45), curl=1.42, thumb=.85); HAND.apply(); e = HAND.pos('RightForeArm'); h_ = HAND.pos('RightHand'); RUD.location = h_ + (e - h_).normalized() * .055; RUD.rotation_quaternion = (e - h_).to_track_quat('Z', 'Y')
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=90, y_segments=90, size=.95)
    for v in bm.verts: r_ = max(abs(v.co.x), abs(v.co.y)) / .95; v.co.z = .30 * (1 - r_ ** 2.2) + .05 * noise.noise(v.co * 5) + .02 * noise.noise(v.co * 17) - .03
    core.obj_from_bm('ash', bm, mats.stone_mat('ashm', (.105, .098, .092), .95, 9., .8, .5), 'ash', loc=(0, 19, .68), smooth=True)
def area(n, size, col):
    l = bpy.data.lights.new(n, 'AREA'); l.size = size; l.color = col; o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; return o
KEY, RIM, FILL, RIM2 = (area(n, 8, (1, 1, 1)) for n in ('key', 'rim', 'fill', 'rim2')); COOL, WARM, EMBER = (.60, .78, 1), (1, .66, .36), (1, .30, .08)
def lit(o, loc, at, e, size, col): o.location = loc; o.rotation_quaternion = (V(at) - V(loc)).to_track_quat('-Z', 'Y'); o.data.energy = e; o.data.size = size; o.data.color = col
FOG = storm.Fog(SKY, [m for m in bpy.data.materials if m.use_nodes and not m.name.startswith(('vhair', 'yfire', 'b1', 'b2', 'lb', 'crack')) and any(n.type == 'OUTPUT_MATERIAL' and n.inputs['Surface'].links for n in m.node_tree.nodes)])
def sky(k, flash=.8, warm=0., tint=(1, 1, 1)): SKY.bg.inputs[1].default_value = k; SKY.fl.outputs[0].default_value = flash; SKY.wm.outputs[0].default_value = warm; SKY.tint.outputs[0].default_value = (*tint, 1)
def fog(col, d, low=0., hz=10.): FOG.low.outputs[0].default_value = low; FOG.hz.outputs[0].default_value = hz; FOG.c.outputs[0].default_value = (*col, 1); SKY.fog.outputs[0].default_value = (*col, 1); FOG.d.outputs[0].default_value = d
def ev(x): sc.view_settings.exposure = x
PEND = []
def look(p, at, lens, f=16., focus=None):
    if PEND: a_, b_, v_, z_, t_ = PEND.pop(); SNOW.fall(t_, a_, b_, v_, z_, near=(p, .16 * b_[0]))
    cam.obj.location = p; cam.tgt.location = at; cam.data.lens = lens; cam.data.dof.focus_distance = focus or (V(at) - V(p)).length; cam.data.dof.aperture_fstop = f
def shake(t, k): return V((noise.noise(V((t * 9, 1, 0))), noise.noise(V((t * 9, 5, 0))), noise.noise(V((t * 9, 9, 0))))) * k
def giant(loc, h, rot=(0, 0, 0)): VB.root.location = V(loc) + V((0, 0, h / 2)); VB.root.scale = (h / 1.9,) * 3; VB.root.rotation_euler = tuple(math.radians(a) for a in rot)

ALLC = ['vira', 'shiva', 'lock', 'lick', 'yagna', 'c1', 'c1b', 'court', 'fear', 'bow', 'daksha', 'daksha2', 'daksha3', 'pushan', 'goat', 'seat', 'veiled', 'yupa', 'crown', 'teeth', 'wpns', 'embers', 'sparks', 'snowfall', 'goldm', 'kailash', 'b1', 'b2', 'lb0', 'lb1', 'lb2', 'lb3', 'cracks', 'birth', 'bhaga', 'hand', 'rud', 'ash']
def on(*g):
    for n in ALLC:
        c = bpy.data.collections.get(n)
        if c: h = n not in g; (c.hide_render != h) and setattr(c, 'hide_render', h)
def shiva_at(loc, h=2.1, yaw=0.): SH.root.location = V(loc) + V((0, 0, .80 * h / 1.9)); SH.root.scale = (h / 1.9,) * 3; SH.root.rotation_euler = (0, 0, math.radians(yaw))
def shiva_studio(): SH.root.location = (0, 0, 0); SH.root.scale = (1, 1, 1); SH.root.rotation_euler = (0, 0, 0)
Q = V((.0545, -.16, .705)); GOLDSKY = dict(k=.80, flash=.9, warm=1., tint=(1.75, .70, .30))

def pose(t):
    if LOOK:
        VB.pose(t); [setattr(o[0], 'hide_render', 'noarms' in A) for o in VB.arms]; giant((0, 0, -.95), 1.9); sky(.5, .5); fog((.03, .03, .04), 1e4); ev(0)
        q = V(VB.warp([(-.0155, -.15, .71)])[0].tolist()) if LOOK == 'face' else V((0, 0, .05)); lit(KEY, q + V((-1.2, -1.6, 1.2)), q, 26 if LOOK == 'face' else 90, .8, WARM); lit(RIM, q + V((1.3, 1.2, 1.2)), q, 60, .8, COOL); lit(RIM2, q + V((-1.4, 1.2, .8)), q, 60, .8, EMBER); lit(FILL, q + V((1.6, -1.6, 0)), q, 8, 2, COOL)
        d = 1.05 if LOOK == 'face' else 4.6; look(q + V((.25 * d, -d, -.10 * d)), q, 58 if LOOK == 'face' else 50, 16); return
    X = T; LOCK.obj.scale = (1, 1, 1)
    for k_ in SPK: k_.burst(-1, (0, 0, 0))                              # old sparks never leak into this shot
    # defaults, so that no shot leaks into another
    SH.face(); WINK(0.); SGLOW.default_value = 0.; PUSH.o.scale = (1.85 / 1.87,) * 3; DK2.o.location = (0, 13.6, 0); DK2.o.rotation_euler = (0, 0, 0); GOAT.rotation_euler = (0, 0, 0)
    def fire(k=1., e=3600): ALTAR.fire(t, k, e)
    def dark_yagna(k=.62): sky(k, 1.7, .8, (1.05, .27, .13)); fog((.050, .011, .005), 230, 9., 7.)
    def gold_yagna(): sky(**GOLDSKY); fog((.42, .19, .055), 80, 1.4, 6.); ev(.05)
    def storm_k(k=.6, fl=.8, f=(.030, .042, .062), d=700): sky(k, fl, .1, (.55, .72, 1.05)); fog(f, d)
    EMB.k = GOLD.k = .42
    def snowfall(at, box=(16, 16, 10), v=(-7, -2, -3.2), size=.022): PEND.clear(); PEND.append((at, box, v, size * .32, t))

    if t < X['S1b']:                                                    # 1 the hook: a god as tall as the sky stands over the sacrifice
        on('vira', 'yagna', 'c1', 'embers'); u = t / 4.; VB.pose(t, 1.); VB.eye.default_value = 1.2; giant((0, 62, -42), 82, (9, 0, 0)); fire(); dark_yagna(); ev(.15); C1.at(t); EMB.rise(t, (0, 12, .5), (16, 18, 1), 1.8, .035)
        look(L((.55, .2, .62), (.35, 1.6, .75), u) + shake(t, .02), L((0, 30, 8.6), (0, 30, 9.4), u), 24, 16, 19)
        lit(KEY, (-20, 24, 3), (0, 54, 26), 52000, 9, EMBER); lit(RIM, (46, 98, 74), (0, 62, 34), 330000, 10, COOL); lit(RIM2, (-50, 96, 52), (0, 62, 32), 620000, 10, (1, .32, .08)); lit(FILL, (16, 16, 30), (0, 54, 36), 6500, 8, COOL)
    elif t < X['S2']:                                                   # 1b the gods run straight at us
        on('vira', 'yagna', 'c1b', 'embers'); u = (t - X['S1b']) / 2.3; VB.pose(t, 1.); VB.eye.default_value = 1.4; giant((0, 66, -46), 82, (9, 0, 0)); fire(); dark_yagna(); ev(.35); C1b.at(t, X['S1b']); EMB.rise(t, (0, 9, .5), (12, 14, 1), 1.8, .03)
        look(L((.1, .6, .42), (.0, 1.2, .50), u) + shake(t, .05), L((0, 14, 2.5), (0, 14, 2.9), u), 28, 11, 7)
        lit(KEY, (-9, 3, 6), (0, 9, 1), 900, 3, (1, .52, .26)); lit(RIM, (46, 98, 74), (0, 62, 34), 330000, 10, COOL); lit(RIM2, (0, 26, 9), (0, 9, 1), 5200, 5, (1, .36, .10)); lit(FILL, (-20, 24, 3), (0, 54, 30), 52000, 9, EMBER)
    elif t < X['S3']:                                                   # 2 Kailash: his back, the storm
        on('shiva', 'kailash', 'snowfall', *(['b1'] if .30 < t - X['S2'] < .42 or .50 < t - X['S2'] < .56 else ['b2'] if 1.62 < t - X['S2'] < 1.74 else [])); u = (t - X['S2']) / 2.5; fl = max(math.exp(-max(0, t - X['S2'] - .3) * 5) * (t > X['S2'] + .3), math.exp(-max(0, t - X['S2'] - 1.62) * 5) * (t > X['S2'] + 1.62)); shiva_at(KO + V((0, 0, SZ)), 2.1, 180); storm_k(.55 + .9 * fl, .8 + 2 * fl); ev(.2); snowfall(KO + V((0, -2, SZ + 2)))
        look(KO + L((.7, -7.4, SZ + .15), (.45, -6.3, SZ + .30), ss(u)), KO + L((0, 6, SZ + 2.35), (0, 6, SZ + 2.0), u), 30, 11, 7)
        lit(KEY, KO + V((-7, 9, 8)), KO + V((0, 0, SZ + 1.3)), 1500 + 5000 * fl, 2.5, COOL); lit(RIM, KO + V((7, 7, 7)), KO + V((0, 0, SZ + 1.3)), 1900, 2.5, COOL); lit(RIM2, KO + V((-90, 330, 190)), KO + V((0, 560, 120)), 5.5e6 * (1 + 2 * fl), 60, COOL); lit(FILL, KO + V((3, -9, 5)), KO + V((0, 0, SZ + 1)), 90, 4, COOL)
    elif t < X['S3b']:                                                  # 3 Daksha, in front of everyone; the seat left empty
        gold_yagna(); fire(.8, 2600); GOLD.rise(t, (0, 14, .3), (14, 16, 2), .5, .014); cut = X['EVERY'] - 1.15
        lit(KEY, (-11, 9, 6), (0, 16, 1), 1500, 3, (1, .68, .36)); lit(RIM, (9, 32, 10), (0, 16, 1), 11000, 3, (1, .66, .30)); lit(RIM2, (-10, 31, 8), (0, 16, 1), 8000, 3, (1, .56, .22)); lit(FILL, (5, 5, 4), (0, 15, 1), 110, 4, (1, .82, .62))
        if t < cut: on('yagna', 'court', 'daksha', 'goldm', 'seat'); u = (t - X['S3']) / (cut - X['S3']); look(L((-1.3, 9.9, .75), (-.7, 10.7, .85), ss(u)), L((.75, 15, 1.40), (.85, 15, 1.45), u), 34, 5.6, 5.0)
        else: on('yagna', 'court', 'goldm', 'seat'); u = (t - cut) / (X['S3b'] - cut); look(L((1.6, 11.4, 1.5), (-.9, 12.6, 1.15), ss(u)), L((-4.0, 17.4, .95), (-4.5, 17.4, .75), ss(u)), 32, 5.6)
    elif t < X['S4']:                                                   # 3b she could not bear it: light from within, and she is gone
        on('yagna', 'veiled', 'goldm'); u = (t - X['S3b']) / (X['S4'] - X['S3b']); k = ss((u - .15) / .75); fire(.55, 900); sky(.30, .4, 1., (1.1, .60, .36)); fog((.10, .045, .018), 60, 1., 5.); ev(.1); SGLOW.default_value = .3 + 9 * k ** 2; GOLD.rise(t, (0, 14.55, .3), (.7, .6, .6), .9 + .8 * k, .010 + .010 * k)
        look(L((0, 11.6, .62), (0, 12.3, .66), u), (0, 14.6, .60), 50, 4, 2.6); lit(KEY, (-2.5, 13.0, 2.2), (0, 14.6, .6), 9, .8, (1, .52, .28)); lit(RIM, (1.6, 16.6, 1.8), (0, 14.6, .7), 260, .8, (1, .56, .22)); lit(RIM2, (-1.6, 16.6, 1.4), (0, 14.6, .7), 200, .8, (1, .50, .18)); lit(FILL, (0, 14.9, .5), (0, 12, .4), 34 * k, .4, (1, .62, .25))
    elif t < X['S5']:                                                   # 4 Shiva hears
        shiva_studio(); sky(.42, 1.0, .2, (.55, .75, 1.1)); fog((.010, .016, .026), 1e4); ev(.1); q = Q; dt = t - X['TORE']; hot = ss((t - X['TORE']) / .7); jolt = math.exp(-max(0, dt) * 7) * (dt > 0)
        lit(KEY, q + V((-.9, -1.0, .55)), q, 9, .35, COOL); lit(RIM, q + V((.8, .9, .7)), q, 46, .4, COOL); lit(RIM2, q + V((-.9, .8, .3)), q, 16, .4, EMBER); LICK.obj.location = q + V((-.092, -.02, .055)); snowfall(q, (1.6, 1.6, 1.2), (-2.2, -.4, -.7), .0016)
        if t < X['S4b']:                                                # his eyes lift
            on('shiva', 'lick', 'snowfall'); u = (t - X['S4']) / (X['S4b'] - X['S4']); LICK.update(t); SH.face(lid=mixf(.12, 1.06, ss((t - X['S4'] - .30) / .38)), look=(0, mixf(-.35, 0, ss((t - X['S4'] - .30) / .38)))); lit(FILL, q + V((.5, -.9, -.3)), q, 1., .3, WARM); look(q + L((.02, -.80, .0), (.015, -.70, .01), u), q + V((0, 0, .012)), 70, 5.6)
        elif t < X['TORE'] - .30:                                       # he bites his lip
            on('shiva', 'lick'); LICK.update(t); SH.face(bite=1.25 * ss((t - X['BIT'] + .12) / .28)); m = V((.0545, -.17, .655)); lit(FILL, q + V((.4, -.9, -.4)), m, 1.6, .3, WARM); look(m + V((.05, -.42, -.01)) + shake(t, .0012), m + V((0, 0, .004)), 85, 8)
        elif t < X['S4c']:                                              # he tears it out
            on('shiva', 'snowfall', 'hand', 'rud', *(['lock', 'lb0'] if dt > .12 and int(t * 12) % 3 == 0 else ['lock'] if dt > 0 else ['lick'])); LICK.update(t); LOCK.update(t, 1.15); SH.face(lid=1.18, bite=1.1, third=.55 * hot, glow=.5 * hot); k = q + L((-.100, -.045, .075), (-.118, -.24, .035), ss(dt / .45)); LOCK.obj.location = k + V((-.004, .040, -.012)); fist(k); lit(FILL, k + V((.03, -.10, -.24)), q, 1.1 * hot, .12, (1, .42, .10)); ev(.1 + .5 * jolt); bpy.data.objects['lb0'].location = k + V((.055, .17, -.735))
            look(q + V((-.05, -.98, -.03)) + shake(t, .004 + .05 * jolt), q + V((-.030, 0, -.012)) + shake(t + 5, .03 * jolt), 52, 5.6, .90)
        else:                                                           # the lock burns like lightning; his face behind it
            z = t - X['S4c']; b = int(t * 12); on('shiva', 'lock', 'embers', 'lb%d' % (b % 4), *(['lb%d' % ((b * 3 + 1) % 4)] if b % 2 else [])); SH.face(lid=1.18, bite=1., third=1., glow=.9); k = q + V((-.052, -.30, .165)); LOCK.obj.location = k; LOCK.update(t, 1.75); ev(-.15); lit(FILL, k + V((.02, .05, -.20)), q, 1.0 + .6 * (b % 2), .12, (1, .46, .14)); EMB.rise(t, q + V((-.08, -.30, -.10)), (.12, .10, .15), .14, .0011, .02, 1.2)
            for i in range(4): bpy.data.objects['lb%d' % i].location = k + V((.045, .17, -.78))
            look(q + L((-.10, -.82, -.03), (-.085, -.74, -.03), z / 1.7) + shake(t, .006), q + V((-.050, -.10, -.010)), 56, 4, .48)
    elif t < X['S5b']:                                                  # 5 he throws it down
        hit = X['THREW'] + .42; d = t - hit; c = KO + CR; on('kailash', 'snowfall', 'sparks', *(['lock'] if d < .02 else ['cracks'] if d > .03 else [])); LOCK.update(t, 1.1); LOCK.obj.location = c + V((0, 0, .66 + 1.75 * max(0, min(1, -d / .70)) ** .8)); LOCK.obj.scale = (3.4,) * 3; k = math.exp(-max(0, d) * 3.2) * (d > 0); storm_k(.34, .5); ev(.1 + 1.0 * k); snowfall(c + V((0, 0, 1)), (6, 6, 4), (-3, -1, -1.6), .010)
        SPK[0].burst(d, c + V((0, 0, .05)), 5.5, .0055, .9, 7., .9, .035); SPK[1].burst(d - .03, c + V((0, 0, .05)), 3.5, .007, 1.4, 7., 1., .035)
        look(c + L((.35, -2.3, .46), (.28, -2.0, .40), (t - X['S5']) / 1.3) + shake(t, .10 * k), c + L((0, .3, .62), (0, .6, .36), ss((t - X['S5']) / .7)), 32, 5.6, 2.2)
        lit(KEY, KO + V((-5, 4, 6)), c, 500, 2, COOL); lit(RIM, KO + V((5, 5, 6)), c, 700, 2, COOL); lit(RIM2, KO + V((-90, 330, 190)), KO + V((0, 560, 120)), 5e6, 60, COOL); lit(FILL, LOCK.obj.location + V((0, -.12, -.30)) if d < 0 else c + V((0, .10, .7)), c, 5 if d < 0 else 150 * k + 20, .15, (1, .42, .10))
    elif t < X['S6']:                                                   # and it stood up
        LOCK.obj.scale = (1, 1, 1); u = (t - X['S5b']) / (X['S6'] - X['S5b']); g = 1 - (1 - min(1, u * 1.15)) ** 3; c = KO + V((0, 16, 0)); on('vira', 'kailash', 'cracks', 'birth', 'embers'); BIRTH.obj.location = c + V((0, -3, .3)); BIRTH.update(t, .4 + 1.0 * ss(u * 2)); VB.pose(t, .0, 1.); VB.eye.default_value = 0.; giant(c + V((0, 5, mixf(-36, -2.5, g))), 38, (4, 0, 0)); storm_k(.30, .4, (.030, .016, .012), 260); ev(.25); EMB.rise(t, c + V((0, -5, 0)), (16, 8, 1), 6., .055)
        look(KO + V((.3, -8.6, .85 + .55)) + shake(t, .10), c + L((0, 0, 3.), (0, 0, 21.), ss(u * 1.05)), 20, 16, 20)
        lit(KEY, c + V((-7, -8, 2)), c + V((0, 4, 14)), 15000, 5, EMBER); lit(RIM, c + V((18, 30, 34)), c + V((0, 5, 20)), 76000, 5, COOL); lit(RIM2, c + V((-18, 28, 26)), c + V((0, 5, 20)), 95000, 5, (1, .32, .08)); lit(FILL, c + V((8, -9, 3)), c + V((0, 4, 14)), 9000, 5, EMBER)
    elif t < X['S6b']:                                                  # 6 three eyes open in the dark
        on('vira', 'embers'); u = (t - X['S6']) / (X['S6b'] - X['S6']); o = ss((t - X['S6'] - .22) / .22); VB.pose(t, .25); VB.eye.default_value = 2.6 * o * (1 - .5 * math.exp(-max(0, t - X['S6'] - .44) * 9)); giant((0, 0, -.95), 1.9); sky(.05, .3, 0, (.4, .5, .8)); fog((.004, .004, .006), 1e4); ev(.1); q = V(VB.warp([(-.0155, -.15, .72)])[0].tolist()); k = ss((t - X['S6'] - .55) / .6)
        EMB.rise(t, q + V((0, -.25, -.3)), (.9, .3, .3), .35, .0022, .05, 1.5); look(q + L((.06, -1.02, -.13), (.05, -.86, -.11), u), q + V((0, 0, .006)), 60, 16)
        lit(KEY, q + V((-1.0, -1.0, -.7)), q, 9 * k, .7, EMBER); lit(RIM, q + V((1.2, 1.2, 1.1)), q, 8 + 44 * k, .8, COOL); lit(RIM2, q + V((-1.3, 1.2, .8)), q, 6 + 50 * k, .8, EMBER); lit(FILL, q + V((1.4, -1.5, .4)), q, 3 * k, 1.5, COOL)
    elif t < X['S7']:                                                   # as tall as the sky; a thousand arms
        c = KO + V((0, 66, -28)); u = (t - X['S6b']) / (X['S7'] - X['S6b']); sp = 1.08 * ss((t - X['S6c'] - .05) / 1.05); b = math.exp(-max(0, t - X['THOU']) * 4) * (t > X['THOU']); on('vira', 'shiva', 'kailash', 'snowfall', 'embers', *(['b1'] if .0 < t - X['THOU'] < .10 else [])); VB.pose(t, sp); VB.eye.default_value = 1.6; giant(c, 86, (4, 0, 0)); shiva_at(KO + V((0, 0, SZ)), 2.1, 180); sky(.55 + .6 * b, 1.2 + 2 * b, .5, (.80, .50, .55)); fog((.045, .026, .026), 420, 3., 9.); ev(.2); snowfall(KO + V((0, -4, SZ + 2))); EMB.rise(t, KO + V((0, 20, 4)), (60, 20, 10), 7., .13)
        look(KO + L((.5, -10.6, SZ - .1), (.35, -9.2, SZ + .05), ss(u)) + shake(t, .02 + .10 * b), KO + L((0, 30, 17.5), (0, 30, 19.0), u), 23, 16, 14)
        lit(KEY, c + V((-26, -38, 34)), c + V((0, -6, 58)), 60000, 9, EMBER); lit(RIM, c + V((48, 36, 118)), c + V((0, 0, 70)), 420000 * (1 + b), 10, COOL); lit(RIM2, c + V((-52, 34, 96)), c + V((0, 0, 66)), 620000, 10, (1, .32, .08)); lit(FILL, KO + V((2.6, 4.2, 6)), KO + V((0, 0, SZ + 1.2)), 2600, .8, (1, .62, .34))
    elif t < X['S7b']:                                                  # 7 "What should I do?": he bends down over Shiva's shoulder
        u = (t - X['S7']) / (X['S7b'] - X['S7']); c = KO + V((0, 21, -20.5)); on('vira', 'shiva', 'kailash', 'snowfall', 'embers'); VB.pose(t, 1.); VB.eye.default_value = 1.5; giant(c, 40, (mixf(10, 20, ss(u * 1.2)), 0, 0)); shiva_at(KO + V((0, 0, SZ)), 2.1, 180); sky(.45, 1., .5, (.80, .50, .55)); fog((.040, .024, .026), 260, 2., 9.); ev(.2); snowfall(KO + V((0, -2, SZ + 2)), (10, 10, 6)); EMB.rise(t, KO + V((0, 8, 1)), (16, 8, 4), 3., .03)
        look(KO + V((1.05, -2.35, SZ + 1.55)), KO + L((-.35, 10, SZ + 6.0), (-.35, 10, SZ + 5.0), ss(u)), 27, 8, 13)
        h = c + V((0, -8, 34)); lit(KEY, KO + V((-6, 6, 5)), h, 9000, 3, EMBER); lit(RIM, c + V((20, 16, 46)), h, 60000, 5, COOL); lit(RIM2, c + V((-20, 15, 40)), h, 90000, 5, (1, .32, .08)); lit(FILL, KO + V((3, 5, 7)), KO + V((0, 0, SZ + 1.6)), 500, 1, (1, .5, .25))
    elif t < X['S8']:                                                   # "End Daksha."
        on('shiva', 'lick', 'embers', 'snowfall'); u = (t - X['S7b']) / (X['S8'] - X['S7b']); shiva_studio(); LICK.update(t); q = Q; SH.face(lid=mixf(.92, 1.10, ss((t - X['END1']) / .4)), look=(0, .16), bite=.35, third=.9 * ss((t - X['END1'] + .1) / .5), glow=.45 * ss((t - X['END1']) / .6)); LICK.obj.location = q + V((-.092, -.02, .055)); sky(.42, 1., .3, (.60, .62, .95)); fog((.010, .012, .020), 1e4); ev(.1); EMB.rise(t, q + V((0, -.2, -.3)), (.7, .3, .3), .30, .0018, .05, 1.5); snowfall(q, (1.6, 1.6, 1.2), (-2.2, -.4, -.7), .0016)
        look(q + L((-.10, -.80, -.13), (-.075, -.64, -.10), ss(u)), q + V((0, 0, .010)), 66, 5.6); lit(KEY, q + V((-.7, -1.0, -.45)), q, 8 + 1.5 * noise.noise(V((t * 6, 0, 0))), .3, (1, .46, .17)); lit(RIM, q + V((.8, .9, .7)), q, 46, .4, COOL); lit(RIM2, q + V((-.9, .8, .3)), q, 18, .4, EMBER); lit(FILL, q + V((.8, -.9, .5)), q, 3.2, .3, COOL)
    elif t < X['S9']:                                                   # 8 the sky goes black
        u = (t - X['S8']) / (X['S9'] - X['S8']); k = ss((t - X['BLACK'] + 1.1) / 1.1); bl = t >= X['BLACK'] - .02; on('yagna', 'fear' if bl else 'court', 'embers', *(['vira'] if bl else [])); w = lambda a, b: tuple(mixf(x, y, k) for x, y in zip(a, b)); sky(mixf(.80, .40, k), mixf(.9, 1.6, k), 1 - .2 * k, w((1.75, .70, .30), (1.05, .27, .13))); fog(w((.42, .19, .055), (.028, .008, .005)), mixf(80, 130, k), 2 + 5 * k, 7.); ev(mixf(.05, .2, k)); fire(mixf(.8, .55 + .35 * abs(math.sin(t * 9)), k), 2600); EMB.rise(t, (0, 15, .5), (16, 18, 1), 1.8, .03 * k + .001)
        if bl: VB.pose(t, 1.); VB.eye.default_value = 2.2 * ss((t - X['BLACK'] - .15) / .3); giant((0, 74, -36), 84, (8, 0, 0))
        look(L((.5, 4.6, .8), (.3, 6.2, .9), u) + shake(t, .05 * k), L((0, 19, 3.4), (0, 19, 6.2), ss(u)), 24, 16, 14)
        lit(KEY, (-14, 4, 9), (0, 16, 1), 2200 * (1 - k) + 250, 3, (1, .70, .38)); lit(RIM, (9, 32, 10), (0, 16, 1), mixf(9000, 1500, k), 4, w((1, .70, .36), (.60, .78, 1))); lit(RIM2, (-10, 31, 8), (0, 16, 1), mixf(6000, 5000, k), 4, w((1, .62, .30), (1, .32, .08))); lit(FILL, (-40, 100, 60), (0, 74, 34), 420000 * k, 10, (1, .32, .08))
    elif t < X['S9b']:                                                  # 9 the one who laughed
        k = ss((t - X['LAUGH'] - .45) / .35); u = (t - X['S9']) / (X['S9b'] - X['S9']); w = lambda a, b: tuple(mixf(x, y, k) for x, y in zip(a, b)); on('yagna', 'pushan', 'court' if k < .5 else 'embers', *(['vira'] if k > .4 else [])); sky(mixf(.8, .4, k), 1., 1., w((1.75, .70, .30), (1.05, .27, .13))); fog(w((.42, .19, .055), (.030, .008, .005)), mixf(70, 150, k), 1.5, 6.); ev(.1); fire(.7, 1800); EMB.rise(t, (0, 13, .3), (6, 6, 1), 1.6, .02); s_ = 1.85 / 1.87 * (1 + .008 * math.sin(t * 26) * (1 - k)); PUSH.o.scale = (s_, s_, s_); PUSH.o.rotation_euler = (.03 * math.sin(t * 13) * (1 - k), 0, math.radians(-16))
        if k > .4: VB.pose(t, 1.); VB.eye.default_value = 2.2; giant((0, 50, -33), 58, (13, 0, 0))
        look(L((-.75, 10.4, .55), (-.6, 10.75, .62), u) + shake(t, .02 * k), L((.02, 13, 1.30), (.05, 13, 1.72), k), 32, 5.6 if k < .4 else 11, 2.6); lit(KEY, (-3.5, 10, 3), (0, 13, 1.4), mixf(95, 25, k), 1., (1, .72, .40)); lit(RIM, (2, 15.5, 3.2), (0, 13, 1.4), 420, 1., w((1, .72, .40), (.60, .78, 1))); lit(RIM2, (-2, 15.4, 2.6), (0, 13, 1.4), mixf(200, 620, k), 1., w((1, .72, .4), (1, .28, .06))); lit(FILL, (-14, 20, 12), (0, 36, 18), 30000 * k, 5, EMBER)
    elif t < X['S10']:                                                  # his teeth
        d = t - X['S9b']; on('yagna', 'crown', 'teeth', 'sparks'); fire(.8, 2600); dark_yagna(.5); ev(.3); c = V((0, 13, 0)); CROWN.scale = (1, 1, 1); a = min(1., d / .5); CROWN.location = c + V((.08 + .05 * a, .32, .115)); CROWN.rotation_mode = 'XYZ'; CROWN.rotation_euler = (math.radians(96), math.radians(12 * math.sin(d * 9) * math.exp(-d * 3)), math.radians(38 - 25 * a)); rr2 = np.random.RandomState(8)
        for i, o in enumerate(TEETH):
            r = rr2.rand(6); z = d - .02 - .05 * i; h0 = .42; tf = math.sqrt(2 * h0 / 9.8); x, y = (r[0] - .52) * .15, (r[1] - .62) * .15
            if z < 0: o.location = (0, 0, -9); continue
            if z < tf: hz = h0 - 4.9 * z * z; q = z / tf * .6
            else: b = z - tf; v0 = 1.05 * (.6 + .5 * r[2]); hz = max(0, v0 * b - 4.9 * b * b); b2 = b - 2 * v0 / 9.8; hz = max(hz, .4 * v0 * b2 - 4.9 * b2 * b2 if b2 > 0 else 0); q = .6 + .4 * min(1, b / (2.8 * v0 / 9.8))
            o.location = c + V((x * q * 1.5, y * q * 1.5, .0070 + max(0, hz))); o.rotation_euler = (1.45 * q + r[3] * 9 * (1 - q), r[4] * 9 * (1 - q), r[5] * 6.28 + 5 * (1 - q)); o.scale = (1.5,) * 3
        SPK[2].burst(d, c + V((0, .1, .3)), 1.6, .0016, .3, 6, .6, .02); look(c + L((-.06, -.44, .155), (-.04, -.37, .125), d / 1.1), c + V((.012, .03, .030)), 50, 5.6, .40)
        lit(KEY, c + V((-.7, .5, .55)), c, 9, .15, (1, .50, .20)); lit(RIM, c + V((.7, .9, .6)), c, 16, .2, COOL); lit(RIM2, c + V((-.3, 1.1, .3)), c, 8, .2, EMBER); lit(FILL, c + V((.5, -.8, .8)), c, 2.2, .4, COOL)
    elif t < X['S11']:                                                  # 10 the one who had signalled with his eyes; then a light comes for him
        on('bhaga'); q = EY; k = ss((t - X['S10b'] + .25) / .4); d = t - X['SIG'] - .10; WINK(max(ss(d / .10) * (1 - ss((d - .22) / .13)), ss((d - .52) / .10) * (1 - ss((d - .70) / .13)))); w = lambda a, b: tuple(mixf(x, y, k) for x, y in zip(a, b)); sky(mixf(.9, .10, k), .8, 1., w((1.35, .92, .55), (1.05, .27, .13))); fog(w((.5, .30, .12), (.02, .006, .004)), 1e4); ev(.1); u = (t - X['S10']) / (X['S11'] - X['S10'])
        look(q + L((.05, -.56, .0), (.02, -.40, -.002), ss(u)) + shake(t, .004 * k), q + V((0, 0, .004 + .006 * (1 - u))), 85, 16); a = ss((t - X['S10b']) / .5); dk = 1 - ss((t - X['EYES'] - .02) / .22); ev(.1 - 9 * (1 - dk))
        lit(KEY, q + L((-.7, -.9, .6), (-.16, -.8, -.03), k), q, mixf(9, .7 + 1.5 * a, k), mixf(.4, .07, k), w((1, .80, .56), (1, .30, .05))); lit(FILL, q + L((.9, -.8, .2), (.10, -.8, -.03), k), q, mixf(2.2, .6 + 1.1 * a, k), mixf(.5, .07, k), w((1, .85, .7), (1, .30, .05))); lit(RIM, q + V((.8, .8, .5)), q, mixf(18, 6, k), .4, w((1, .7, .4), (.6, .78, 1))); lit(RIM2, q + L((-.8, .8, .4), (-.03, -.8, .11), k), q, mixf(12, .5 + 1.1 * a, k), mixf(.4, .07, k), (1, .32, .06))
    elif t < X['S12']:                                                  # 11 no weapon could cut Daksha
        d = t - X['S11']; u = d / (X['S12'] - X['S11']); c = V((0, 13.6, 1.25)); on('vira', 'yagna', 'daksha2', 'wpns', 'sparks', 'embers'); VB.pose(t, 1.); VB.eye.default_value = 1.8; giant((0, 52, -34), 60, (12, 0, 0)); fire(1., 3600); dark_yagna(); ev(.25); EMB.rise(t, (0, 13, .3), (8, 8, 1), 2., .024); near = 0.
        for i, o in enumerate(WPN):
            r = np.random.RandomState(60 + i).rand(8); ti = .42 + 1.72 * (i / 16) ** .8; z = d - ti; a = mixf(-1.2, 1.2, r[0]); src = c + V((math.sin(a) * 9, 5.5 * (1 if i % 3 else -1.) * (.4 + r[1]), 5 + 4 * r[2])); dr = (src - c).normalized(); p1 = c + V((dr.x * .30, dr.y * .24, -.45 + 1.15 * r[3])); near = max(near, math.exp(-abs(z) * 14) if z > 0 else 0)
            if z < 0: o.location = p1 + dr * (1.15 - z * 22); o.rotation_quaternion = (-dr).to_track_quat('Z', 'Y')
            else: v = (dr + V((r[4] - .5, r[5] - .5, .5 + .5 * r[6]))) * 4.2; o.location = p1 + dr * 1.15 + v * z + V((0, 0, -4.9 * z * z)); o.rotation_quaternion = __import__('mathutils').Quaternion(V((r[4] - .5, r[5] - .5, r[7] - .5)).normalized(), z * 17) @ (-dr).to_track_quat('Z', 'Y')
            SPK[i].burst(z, p1, 5., .0055, .4, 9.8, .55, .035)
        look(L((-.9, 9.6, .55), (-.6, 10.3, .62), u) + shake(t, .015 + .06 * near), L((0, 13.6, 1.75), (0, 13.6, 1.62), u), 28, 11, 3.6)
        lit(KEY, (-3.5, 10.4, 2.4), (0, 13.6, 1.2), 90, 1., (1, .60, .32)); lit(RIM, (2.4, 16, 3.4), (0, 13.6, 1.3), 520, 1., COOL); lit(RIM2, (-2.4, 16, 2.6), (0, 13.6, 1.3), 620, 1., (1, .32, .08)); lit(FILL, (0, 11.6, 1.6), (0, 13.6, 1.4), 75 * near, .3, (1, .62, .28))
    elif t < X['S12b']:                                                 # 12 the post by the altar
        u = (t - X['S12']) / (X['S12b'] - X['S12']); on('vira', 'yagna', 'yupa', 'embers'); VB.pose(t, 1.); VB.eye.default_value = 2.4 * ss((u - .18) / .2); giant((0, 50, mixf(-38, -33.5, ss(u))), 60, (mixf(5, 15, ss(u)), 0, 0)); fire(.45, 900); sky(.32, 1., .8, (1.05, .27, .13)); fog((.030, .008, .005), 130, 6., 6.); ev(.15); EMB.rise(t, (0, 13, .3), (7, 7, 1), 1.2, .018)
        bpy.data.objects['rope'].rotation_euler = (0, 0, 0); look(L((.75, 9.3, .75), (.45, 10.4, .62), ss(u)), L((.05, 13.2, 1.45), (.0, 13.2, 1.95), ss(u)), 28, 8, 3.4)
        lit(KEY, (-2.6, 11.4, 2.6), (0, 13.2, 1.3), 55, .6, (1, .62, .34)); lit(RIM, (1.8, 15, 3), (0, 13.2, 1.3), 260, .6, COOL); lit(RIM2, (-1.8, 15, 2.2), (0, 13.2, 1.2), 300, .6, (1, .32, .08)); lit(FILL, (-10, 18, 9), (0, 34, 18), 20000 * ss((u - .15) / .3), 5, EMBER)
    elif t < X['S13']:                                                  # and threw it in the fire: his crown goes in, the fire goes up
        d = t - X['S12b']; hit = X['FIRE'] - X['S12b'] - .05; z = d - hit; on('yagna', 'embers', 'sparks', *(['crown'] if z < .06 else [])); k = 1 + 1.5 * ss(z / .25) * math.exp(-max(0, z - .3) * 1.4); fire(k * .8, 3000 * k); dark_yagna(.4); ev(.1); EMB.rise(t, (0, 19, 1.), (3, 3, 1), 3.5, .035); c = V((0, 19, .7)); a = min(1, d / hit); CROWN.rotation_mode = 'XYZ'; CROWN.scale = (2.2,) * 3; CROWN.location = L((-1.9, 15.6, 2.0), (0, 19, 1.0), a) + V((0, 0, 1.9 * 4 * a * (1 - a) * .6)); CROWN.rotation_euler = (d * 7.5, d * 3.1, 0)
        SPK[4].burst(z, c, 7, .011, 1.2, 7, 1., .035); SPK[5].burst(z - .04, c, 5, .012, 1.6, 7, 1.1, .035); SPK[6].burst(z - .1, c, 8, .009, 1.4, 7, 1., .035); look(L((-.7, 11.0, 1.3), (-.5, 11.8, 1.3), d / 1.7) + shake(t, .08 * math.exp(-max(0, z) * 3) * (z > 0)), L((0, 19, 2.2), (0, 19, 2.7), ss(d)), 32, 11)
        lit(KEY, (-4, 12, 4), (0, 17, 1.6), 420, 1, (1, .6, .34)); lit(RIM, (4, 25, 6), (0, 18, 2), 1500, 2, COOL); lit(RIM2, (-4, 25, 5), (0, 18, 2), 1500, 2, (1, .32, .08)); lit(FILL, (4, 12, 4), (0, 17, 1.5), 60, 2, COOL)
    elif t < X['S13b']:                                                 # 13 dawn on Kailash: the gods come back
        u = (t - X['S13']) / (X['S13b'] - X['S13']); on('shiva', 'kailash', 'bow', 'goldm'); shiva_at(KO + V((0, 0, SZ)), 2.6, 0); SH.face(lid=.8, calm=1.); sky(.72, .8, 1., (1.75, .86, .40)); fog((.44, .20, .075), 900, 1.4, 14.); ev(-.25); GOLD.rise(t, KO + V((0, -6, .5)), (14, 14, 2), .5, .012)
        look(KO + L((1.1, -17.6, 1.05), (.55, -15.4, 1.50), ss(u)), KO + L((0, 6, 4.6), (0, 6, 4.4), u), 32, 11, 13)
        lit(KEY, KO + V((-16, -6, 10)), KO + V((0, -4, 2)), 2300, 3, (1, .52, .22)); lit(RIM, KO + V((10, 10, 9)), KO + V((0, -4, 2)), 5200, 3, (1, .56, .24)); lit(RIM2, KO + V((-150, 260, 190)), KO + V((0, 560, 130)), 1.3e7, 60, (1, .56, .24)); lit(FILL, KO + V((8, -16, 7)), KO + V((0, -4, 1)), 260, 5, (.62, .74, 1))
    elif t < X['S15'] or t >= X['S16']:                                 # 13b, 14, 16 his face
        end = t >= X['S16']; ch = X['S14'] <= t < X['S15']
        q = Q; shiva_studio(); LICK.update(t); LICK.obj.location = q + V((-.092, -.02, .055)); sky(.80, .7, 1., (1.50, .90, .52)); fog((.5, .28, .14), 1e4); ev(.05); GOLD.rise(t, q + V((0, .1, -.3)), (1.2, .7, .5), .10, .0016, .05, 3.)
        lit(KEY, q + V((-.9, -1.0, .5)), q, 8.5, .45, (1, .78, .54)); lit(RIM, q + V((.8, .9, .7)), q, 40, .4, (1, .74, .46)); lit(RIM2, q + V((-.9, .8, .4)), q, 26, .4, (1, .66, .36)); lit(FILL, q + V((.9, -.9, 0)), q, 3.4, .6, (.72, .84, 1))
        if not end and not ch:                                          # and Shiva... smiled
            on('shiva', 'lick', 'goldm'); u = (t - X['S13b']) / (X['S14'] - X['S13b']); k = ss((t - X['SMILE'] + .12) / .55); SH.face(lid=mixf(.50, .74, k), look=(0, mixf(-.18, -.06, k)), smile=.95 * k, calm=mixf(.45, 1., k)); look(q + L((-.05, -.78, .02), (-.03, -.66, .015), ss(u)), q + V((0, 0, .006)), 66, 5.6)
        elif ch:                                                        # "they are like children": over his shoulder, how small they are
            u = (t - X['S14']) / (X['S15'] - X['S14']); on('shiva', 'kailash', 'bow', 'goldm'); shiva_at(KO + V((0, 0, SZ)), 2.25, 0); fog((.52, .29, .14), 210, 1., 9.); ev(-.2); GOLD.rise(t, KO + V((0, -6, .5)), (14, 14, 2), .5, .012); look(KO + L((1.25, 2.9, SZ + 2.75), (1.0, 2.5, SZ + 2.70), ss(u)), KO + V((-.15, -7.4, .8)), 30, 8, 10); lit(KEY, KO + V((-12, -14, 8)), KO + V((0, -7, 1)), 1900, 3, (1, .54, .24)); lit(RIM, KO + V((9, -15, 8)), KO + V((0, -7, 1)), 1900, 3, (1, .54, .24)); lit(RIM2, KO + V((-3, -4, 7)), KO + V((0, 0, SZ + 1.6)), 420, 1, (1, .70, .40)); lit(FILL, KO + V((4, 5, 6)), KO + V((0, 0, SZ + 1.6)), 70, 2, (.62, .74, 1))
        else:                                                           # 16 would you have forgiven him?
            on('shiva', 'lick', 'goldm'); u = min(1, (t - X['S16']) / (X['CARD'] - X['S16'])); bl = ss((t - X['S16'] - 1.35) / .09) * (1 - ss((t - X['S16'] - 1.50) / .12)); SH.face(lid=.86 * (1 - bl), look=(0, .0), smile=.40, calm=.85); look(q + L((.0, -.66, .012), (.0, -.52, .012), ss(u)), q + V((0, 0, .012)), 70, 5.6)
    elif t < X['S15b']:                                                 # 15 his life back: a hand stirs in the dust
        on('yagna', 'hand', 'goldm'); u = (t - X['S15']) / (X['S15b'] - X['S15']); k = ss((t - X['LIFE'] + .55) / .6); fire(.001, 0); sky(.75, .6, 1., (1.50, .86, .48)); fog((.40, .23, .11), 60); ev(.05); c = V((0, 12, 0)); arm_of('Left', TL_.skin[2]); HAND.at((-.55, 12.0, -1.36)); HAND.begin(); sh_ = HAND.pos('LeftArm'); HAND.arm('Left', V((.16, 11.94, .040 + .012 * k)), sh_ + V((.2, .6, .02)), (1, -.10, -.02 + .05 * k), (0, -.25, 1), curl=mixf(.16, .46, k) - .24 * ss((t - X['LIFE'] - .35) / .4)); HAND.apply()
        GOLD.rise(t, c + V((.25, 0, -.1 + .1 * (1 - k))), (.6, .4, .25), .35, .0022 * k + .0002, .05, 1.8); look(L((.62, 11.30, .30), (.55, 11.40, .25), ss(u)), (.22, 11.95, .060), 46, 5.6)
        lit(KEY, (-.6, 12.9, .8), (.25, 12, .05), 16, .2, (1, .72, .42)); lit(RIM, (1.2, 12.9, .7), (.25, 12, .05), 14, .2, (1, .70, .40)); lit(RIM2, (.27, 12.05, 1.3), (.27, 12, .05), 30 * k, .15, (1, .74, .40)); lit(FILL, (.3, 10.8, .8), (.25, 12, .05), 3, .4, (.75, .85, 1))
    elif t < X['S15c']:                                                 # but his head was ash
        on('yagna', 'goldm', 'crown', 'ash'); u = (t - X['S15b']) / (X['S15c'] - X['S15b']); fire(.001, 0); sky(.75, .6, 1., (1.50, .86, .48)); fog((.40, .23, .11), 90); ev(.05); GOLD.rise(t, (0, 19, .7), (1.2, 1.2, .2), .6, .006, .2); CROWN.scale = (1.35,) * 3; CROWN.rotation_mode = 'XYZ'; CROWN.location = (.06, 18.72, 1.00); CROWN.rotation_euler = (1.15, .3, .7)
        look(L((-.9, 16.2, 2.5), (-.7, 16.6, 2.3), ss(u)), (0, 18.8, .86), 40, 5.6); lit(KEY, (-3, 20, 3.4), (0, 19, .7), 260, .6, (1, .74, .44)); lit(RIM, (3, 22, 3), (0, 19, .7), 320, .6, (1, .70, .40)); lit(RIM2, (-2, 22, 2), (0, 19, .7), 160, .6, (1, .62, .3)); lit(FILL, (1, 15.5, 3), (0, 19, .7), 50, 1, (.75, .85, 1))
    else:                                                               # so he got... a goat's
        on('yagna', 'daksha3', 'goat', 'goldm'); u = (t - X['S15c']) / (X['S16'] - X['S15c']); k = ss((t - X['GOAT'] + .34) / .50); fire(.35, 700); sky(.85, .6, 1., (1.55, .84, .42)); fog((.46, .24, .09), 70, 1., 5.); ev(.05); GOLD.rise(t, (0, 12, .2), (4, 4, 1), .4, .005); GOAT.rotation_euler = (.12 * (1 - k), 0, math.radians(12 - 98 * k))
        tl = ss((t - X['GOAT'] + .62) / .72); look(L((-.50, 10.25, .50), (-.40, 9.85, 1.10), tl) + V((0, .25 * u, 0)), L((.34, 11.6, .08), (.05, 11.45, 1.10), tl), 46, 5.6, 1.35); lit(KEY, (-2.2, 9.6, 1.9), (0, 11.5, 1.), 10 + 26 * k, .6, (1, .76, .50)); lit(RIM, (1.6, 13.4, 2.0), (0, 11.5, 1.), 150, .5, (1, .72, .42)); lit(RIM2, (-1.6, 13.4, 1.7), (0, 11.5, 1.), 190, .5, (1, .66, .34)); lit(FILL, (1.8, 9.8, 1.0), (0, 11.5, 1.), 5, 1, (.75, .85, 1))
people.on_frame(pose); core.run('out/vira_plates', T['CARD'] + .6, cam)
