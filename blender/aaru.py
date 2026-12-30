# aaru.py: the picture of reel/aarushi (@crimes.lenore), the 2008 Noida double murder told through its evidence. Real case, real people: no
# faces, no bodies, no blood. Four people are four lights in a scale model of the flat (laid out from the CC BY-SA plan by Utcursch).
#   blender -b --factory-startup -P blender/aaru.py -- --shot=flat --mid=.05,.5,.95 --pct=32     stills at fractions of a shot
#   blender -b --factory-startup -P blender/aaru.py -- --shot=flat --render --pct=67 --spp=12    its plates, out/aaru_plates
import os, sys, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector as V
from rk import core, mats
from rk.core import K, A, FPS, box, lathe, rod, coll, obj_from_bm, point_light, show
T = core.load_tl('out/aaru_bl/tl.json'); E = 1 / FPS
SH = {'phone': (T['PHONE'], T['FLAT']), 'flat': (T['FLAT'], T['HUNT']), 'hunt': (T['HUNT'], T['ROOF']), 'roof': (T['ROOF'], T['WHO']), 'who': (T['WHO'], T['MESS']),
      'mess': (T['MESS'], T['T1']), 't1': (T['T1'], T['HC']), 't2': (T['T2'], T['PILLOW']), 'pillow': (T['PILLOW'], T['T3']), 't3': (T['T3'], T['BOTTLE']),
      'bottle': (T['BOTTLE'], T['NONE']), 'loop': (T['LOOP'], T['CARD'] + .4)}
S = A['shot']; a, b = SH[S]; z = b - E
sc = core.setup(b, spp=12, pct=67); sc.eevee.use_volumetric_shadows = False
W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; BG = W.node_tree.nodes['Background']; BG.inputs[0].default_value = (.10, .16, .30, 1); BG.inputs[1].default_value = .22
sc.view_settings.exposure = {'phone': .5, 'loop': .5, 'flat': 1.1, 'hunt': 1.2, 'who': 1.2, 'mess': .55, 't1': 1.2, 't2': .9, 'pillow': 1.1, 't3': .9, 'bottle': .7, 'roof': -.1}[S]
cam = core.Cam(lens=35, fstop=2.8); M = mats.principled; R = random.Random(8)

def area(name, loc, at, e, size=1., col=(1, 1, 1)):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = e; d.size = size; d.color = col; o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def spot(name, loc, at, e, deg=40, col=(1, 1, 1), blend=.5, size=.05):
    d = bpy.data.lights.new(name, 'SPOT'); d.energy = e; d.spot_size = math.radians(deg); d.spot_blend = blend; d.color = col; d.shadow_soft_size = size; o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def label(s, loc, size, mat, rot=(0, 0, 0), g='txt', font='Andika-Bold.ttf', align='CENTER'):
    c = bpy.data.curves.new(s, 'FONT'); c.body = s; c.size = size; c.font = bpy.data.fonts.load(os.path.join(core.ROOT, 'assets/fonts', font), check_existing=True); c.align_x = align; c.align_y = 'CENTER'; c.materials.append(mat); o = bpy.data.objects.new(s, c); o.location = loc; o.rotation_euler = rot; coll(g).objects.link(o); return o

# ------------------------------------------------------------------ the flat, 1 px of the plan = 1.84 cm
k_ = .0184; X = lambda px: (px - 532) * k_; Y = lambda py: (500 - py) * k_; H = 1.25; TH = .13
def flat():
    wall = M('wall', (.62, .64, .68), .9); cap = M('cap', (.93, .92, .88), .8); fl = M('floor', (.36, .37, .40), .55); wood = mats.pbr_mat('wood', 'Wood066', .9, (.42, .26, .16), .9, .6); cloth = M('cloth', (.72, .74, .80), .95); base = M('base', (.030, .034, .045), .9); dk = M('dark', (.10, .11, .13), .7)
    box('base', (0, 0, -.30), (60, 60, .2), base, 'flat', part=False)
    for x0, y0, x1, y1 in ((246, 148, 590, 312), (220, 312, 843, 687), (445, 687, 843, 850), (218, 850, 843, 932)): box('fl', (X((x0 + x1) / 2), Y((y0 + y1) / 2), -.08), ((x1 - x0) * k_, (y1 - y0) * k_, .16), fl, 'flat', part=False)
    def w(x0, y0, x1, y1, gaps=()):
        horiz = y0 == y1; p, q = (x0, x1) if horiz else (y0, y1); cuts = [p] + [g for G in gaps for g in G] + [q]
        for i in range(0, len(cuts), 2):
            s, e = cuts[i], cuts[i + 1]; L = (e - s) * k_ + (TH if i in (0, len(cuts) - 2) else 0); m_ = (s + e) / 2; c = (X(m_), Y(y0)) if horiz else (X(x0), Y(m_)); d = (L, TH) if horiz else (TH, L)
            box('w', (*c, H / 2), (*d, H), wall, 'flat', part=False); box('c', (*c, H + .012), (d[0] + .01, d[1] + .01, .03), cap, 'flat', part=False)
    w(246, 148, 590, 148); w(246, 148, 246, 312); w(590, 148, 590, 312); w(220, 312, 843, 312, ((456, 534),)); w(220, 312, 220, 687); w(843, 312, 843, 850)
    w(445, 312, 445, 530, ((322, 362),)); w(220, 530, 445, 530); w(545, 312, 545, 540, ((320, 360),)); w(545, 492, 843, 492, ((806, 836),)); w(545, 540, 843, 540, ((806, 836),))
    w(220, 687, 843, 687, ((456, 530), (551, 601))); w(445, 687, 445, 850); w(540, 687, 540, 850, ((798, 840),)); w(540, 850, 843, 850)
    def bed(x0, y0, x1, y1, head='n'):
        cx, cy, sx, sy = X((x0 + x1) / 2), Y((y0 + y1) / 2), (x1 - x0) * k_, (y1 - y0) * k_; box('bf', (cx, cy, .16), (sx, sy, .30), wood, 'flat', .02, False); box('bm', (cx, cy, .39), (sx * .95, sy * .95, .20), cloth, 'flat', .06, False)
        n = 2 if max(sx, sy) > 2 and min(sx, sy) > 1.8 else 1
        for i in range(n): box('pl', (cx + (i - (n - 1) / 2) * sx * .46, cy + sy * .36, .53), (sx * (.40 if n > 1 else .62), .34, .11), M('pillow%d' % i, (.93, .92, .90), .95), 'flat', .045, False)
    bed(303, 187, 423, 296); bed(560, 371, 640, 476); bed(648, 712, 784, 783)
    for x0, y0, x1, y1 in ((265, 267, 296, 296), (428, 261, 464, 296)): box('st', (X((x0 + x1) / 2), Y((y0 + y1) / 2), .24), ((x1 - x0) * k_, (y1 - y0) * k_, .48), wood, 'flat', .015, False)
    box('table', (X(368), Y(617), .70), (142 * k_, 72 * k_, .06), wood, 'flat', .03, False)
    for sx in (-1, 1):
        for sy in (-1, 1): box('leg', (X(368 + sx * 60), Y(617 + sy * 27), .34), (.07, .07, .68), wood, 'flat', part=False)
    for x, y in ((332, 566), (402, 566), (332, 668), (394, 668), (282, 611), (452, 617)): box('ch', (X(x), Y(y), .22), (.42, .42, .44), dk, 'flat', .04, False)
    box('desk', (X(700), Y(330), .36), (1.3, .5, .72), wood, 'flat', .015, False); box('wr', (X(238), Y(400), .5), (.5, 1.9, 1.0), wood, 'flat', .015, False); box('sofa', (X(740), Y(600), .24), (1.9, .8, .48), dk, 'flat', .08, False); box('sofb', (X(740), Y(577), .5), (1.9, .22, .5), dk, 'flat', .08, False)
    for i in range(5): box('step', (X(492), Y(856 + i * 15), -.05 - i * .10), (95 * k_, 15 * k_, .10), cap, 'flat', part=False)
    area('moon', (-7, 9, 13), (0, 0, 0), 680, 6, (.46, .62, 1.)); area('fill', (8, -9, 10), (0, 0, 0), 170, 8, (.60, .66, .95))
DOOR = {}
def doors(openk=0.):
    d = M('door', (.30, .17, .09), .6); g = M('grill', (.30, .32, .35), .4, .8)
    DOOR['in'] = box('d_in', (0, 0, 0), (74 * k_, .06, H * .96), d, 'flat', .01, False); DOOR['in'].location = (X(493), Y(687), H * .48)
    for nm, py in (('mid', 768), ('out', 845)):
        e = bpy.data.objects.new(nm, None); coll('flat').objects.link(e); e.location = (X(447), Y(py), 0); DOOR[nm] = e; L = 92 * k_
        for i in range(9): o = rod('b', (L * i / 8, 0, .02), (L * i / 8, 0, H * .95), .018, g, 'flat'); o.parent = e
        for zz in (.04, H * .5, H * .94): o = rod('b', (0, 0, zz), (L, 0, zz), .022, g, 'flat'); o.parent = e
PEOPLE = {'maa': (X(335), Y(240), .78), 'papa': (X(392), Y(240), .78), 'aarushi': (X(600), Y(425), .78), 'hemraj': (X(716), Y(748), .78)}
def lamp(n, e=120., col=(1, .56, .22)):
    p = PEOPLE[n]; m = mats.emit_mat('lm_' + n, col, 9.); o = lathe('l_' + n, [(.0, -.19)] + [(.19 * math.sin(math.pi * i / 16), -.19 * math.cos(math.pi * i / 16)) for i in range(1, 16)] + [(.0, .19)], m, 'flat', loc=p, segs=32, part=False)
    l = point_light('pl_' + n, (p[0], p[1], p[2] + .30), e, col, .12); em = [x for x in m.node_tree.nodes if x.type == 'EMISSION'] or [x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED']; s = em[0].inputs['Strength' if em[0].type == 'EMISSION' else 'Emission Strength']; return l, s, e
def off(L, t, d=.5, to=0.):
    l, s, e = L; K(l.data, 'energy', 0, e, 'LINEAR'); K(s, 'default_value', 0, 9., 'LINEAR'); K(l.data, 'energy', t, e, 'LINEAR'); K(s, 'default_value', t, 9., 'LINEAR'); K(l.data, 'energy', t + d, e * to, 'LINEAR'); K(s, 'default_value', t + d, 9. * to + .02, 'LINEAR'); o_ = [q for q in coll('flat').objects if q.name.startswith('l_') and s.id_data in [m.node_tree for m in q.data.materials]]; show(o_, 0, True); show(o_, max(E, t + d), False)

# ------------------------------------------------------------------ a candybar phone of 2008 (no real make), 1 unit = 1 dm
def phone():
    body = M('pb', (.035, .038, .045), .32); rim = M('pr', (.42, .44, .48), .30, .9); key = M('pk', (.16, .17, .19), .5); tx = mats.emit_mat('ptx', (.02, .05, .09), .0); glow = mats.emit_mat('scr', (.42, .72, 1.), 3.2); kt = M('kt', (.55, .75, .95), .5, emit=(.4, .7, 1.), estr=.8)
    P = bpy.data.objects.new('ph', None); coll('ph').objects.link(P)
    for o in (box('pbody', (0, 0, .075), (.47, 1.10, .13), body, 'ph', .05, False), box('prim', (0, 0, .070), (.485, 1.115, .05), rim, 'ph', .02, False), box('pscr', (0, .235, .1425), (.37, .44, .006), glow, 'ph', .004, False), box('nav', (0, -.085, .142), (.15, .11, .02), rim, 'ph', .02, False)): o.parent = P
    for r in range(4):
        for c in range(3):
            o = box('k', ((c - 1) * .128, -.205 - r * .083, .142), (.108, .060, .014), key, 'ph', .012, False); o.parent = P; q = label('123456789*0#'[r * 3 + c], ((c - 1) * .128, -.205 - r * .083, .1505), .040, kt, g='ph'); q.parent = P
    ink = M('ink', (.004, .012, .03), .6); S1 = [label('06:01', (0, .345, .1465), .115, ink, g='ph'), label('HOME', (0, .235, .1465), .082, ink, g='ph'), label('calling...', (0, .150, .1465), .046, ink, g='ph')]; S2 = [label('connected', (0, .155, .1465), .046, ink, g='ph')]; S3 = [label('call ended', (0, .235, .1465), .060, ink, g='ph')]
    for o in S1 + S2 + S3: o.parent = P
    L = area('scrl', (0, .235, .20), (0, .3, 3), 1.1, .36, (.45, .72, 1.)); return P, glow, L, S1, S2, S3
def table(col=(.20, .115, .065)):
    t_ = mats.pbr_mat('tbl', 'Wood066', .35, col, .75, .9); box('tbl', (0, 0, -.1), (40, 40, .2), t_, 'tb', part=False)
def glowk(m): n = [x for x in m.node_tree.nodes if x.type in ('EMISSION', 'BSDF_PRINCIPLED')][0]; return n.inputs['Strength' if n.type == 'EMISSION' else 'Emission Strength']

if S in ('phone', 'loop'):
    P, glow, L, S1, S2, S3 = phone(); table(); g = glowk(glow); BG.inputs[1].default_value = .10; rimL = area('rim', (-2.2, 2.6, 2.2), (0, 0, 0), 150, 1.4, (.50, .66, 1.)); area('warm', (2.8, -1.6, 2.4), (0, 0, 0), 60, 1.2, (1., .62, .34)); P.rotation_euler = (0, 0, math.radians(-9))
    pick, end = (2.62, 3.72) if S == 'phone' else (b + 9, b + 9)     # answered; cut off
    for o in S2: show([o], 0, False); show([o], pick, True); show([o], end, False)
    for o in S3: show([o], 0, False); show([o], end, True); show([o], end + .85, False)
    show([S1[2]], 0, True); show([S1[2]], pick, False); show(S1[:2], 0, True); show(S1[:2], end, False)
    t = a
    while t < min(pick, b):                                       # it buzzes, turning a little on the wood
        n = int((t - a) * FPS); on = (t - a) % 1.3 < .85; P.location = (.006 * math.sin(n * 2.4) * on, .004 * math.cos(n * 3.1) * on, 0); P.keyframe_insert('location', frame=core.F(t)); K(g, 'default_value', t, 1.25 if on else .8, 'LINEAR'); K(L.data, 'energy', t, 9. if on else 6., 'LINEAR'); t += E
    if S == 'phone':
        # nobody is seen: only a shadow comes over it
        h = M('sh', (.0, .0, .0), 1.); arm = box('arm', (0, 0, 0), (.55, 5., .5), h, 'arm', .2, False); arm.visible_camera = False
        for t_, p_ in ((a, (-4.2, 3.6, 1.5)), (1.9, (-4.2, 3.6, 1.5)), (2.55, (-1.15, 1.5, 1.05)), (3.6, (-1.15, 1.5, 1.05)), (4.4, (-4.2, 3.6, 1.5))): K(arm, 'location', t_, p_, 'SINE')
        K(g, 'default_value', end + .85, 1.1, 'LINEAR'); K(g, 'default_value', end + 1.0, .0, 'LINEAR'); K(L.data, 'energy', end + .85, 7., 'LINEAR'); K(L.data, 'energy', end + 1.0, .0, 'LINEAR')
        cam(a, (.08, -1.05, 1.95), (0, -.10, .05), lens=44, fstop=3.2); cam(end + .9, (.04, -.80, 1.72), (0, -.02, .05)); cam(z, (-.5, -1.35, 2.5), (0, -.08, 0))
    else: cam(a, (-.45, -1.30, 2.35), (0, -.08, .05), lens=44, fstop=3.2); cam(b, (.0, -.72, 1.62), (0, .02, .08))

elif S in ('flat', 'hunt', 'who', 'mess', 't1', 't3'):
    flat(); doors(); L = {n: lamp(n) for n in PEOPLE}; dead = ('aarushi', 'hemraj')
    if S == 'flat':
        off(L['aarushi'], 12.75, .45)
        cam(a, (0, -12.5, 20), (0, -1.2, 0), lens=36, fstop=9); cam(10.7, (.2, -10.5, 17.2), (.3, -.6, 0)); cam(z, (1.7, -5.0, 10.2), (1.6, .9, .2))
    elif S == 'hunt':
        off(L['aarushi'], 0, .05); off(L['hemraj'], a + .9, .5); cam(a, (2.4, -11.5, 12.5), (2.4, -4.0, .2), lens=36, fstop=8); cam(z, (3.4, -9.4, 9.0), (3.2, -4.6, .3))
    elif S == 'who':
        for n in dead: off(L[n], 0, .05)
        cam(a, (0, -6.5, 21.5), (0, -1.0, 0), lens=36, fstop=9); cam(z, (0, -5.5, 20.3), (0, -.9, 0))
    elif S == 'mess':
        for n in PEOPLE: off(L[n], 0, .05)
        area('day', (3, -6, 14), (0, 0, 0), 700, 9, (.85, .92, 1.)); sole = mats.emit_mat('sole', (1., .74, .25), 1.6); pts = []
        def path(ps, n):                                          # a visitor's walk: prints left and right along a line
            for (x0, y0), (x1, y1) in zip(ps, ps[1:]):
                p, q = V((X(x0), Y(y0), 0)), V((X(x1), Y(y1), 0)); d = (q - p); m_ = max(1, int(d.length / .42)); d.normalize(); s_ = V((-d.y, d.x, 0))
                for i in range(m_): pts.append((p + (q - p) * i / m_ + s_ * (.10 if i % 2 else -.10), math.atan2(d.y, d.x), n))
        door = (492, 840); hall = (492, 640)
        for n in range(20): j = lambda c, r_=26: (c[0] + R.uniform(-r_, r_), c[1] + R.uniform(-r_, r_)); room = [(600, 505), (620, 350), (740, 420), (690, 400)][n % 4]; path([door, j(hall, 40), j((495, 430), 32), (560, 340), j(room, 60), j((700, 420), 60)] if n % 3 == 0 else [door, j(hall, 40), j((330 if n % 2 else 660, 560), 60), j((560, 640), 60), j((790, 600), 40)] if n % 3 == 1 else [door, j(hall, 40), j((495, 400), 32), (495, 312), j((480, 220), 50), j((330, 170), 20)], n)
        for p, r_, n in pts:
            for (dx, sx, sy) in ((.055, .135, .085), (-.085, .075, .065)):
                bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=14, radius=.5); o = obj_from_bm('s', bm, sole, 'sole', loc=(p.x + dx * math.cos(r_), p.y + dx * math.sin(r_), .012)); o.scale = (sx, sy, 1); o.rotation_euler = (0, 0, r_); tt = a + .15 + n * .115 + R.uniform(0, .25); show([o], 0, False); show([o], tt, True)
        cam(a, (0, -6.0, 21.5), (0, -1.0, 0), lens=36, fstop=9); cam(z, (0, -5.0, 19.0), (.1, -.9, 0))
    elif S == 't1':
        for n in dead: off(L[n], 0, .05)
        cam(a, (-.9, -6.4, 15.5), (-.75, 2.2, .2), lens=36, fstop=8); cam(z, (-.6, -4.6, 13.0), (-.75, 2.6, .2))
    else:
        for n in dead: off(L[n], 0, .05)
        K(DOOR['out'], 'rotation_euler', 0, 0., 'SINE', index=2); K(DOOR['out'], 'rotation_euler', a + .9, 0., 'SINE', index=2); K(DOOR['out'], 'rotation_euler', a + 2.3, math.radians(-78), 'SINE', index=2)
        s_ = spot('stair', (X(492), Y(1130), 2.6), (X(492), Y(760), .2), 0, 46, (1, .80, .50), .4, .10); K(s_.data, 'energy', 0, 260., 'LINEAR'); K(s_.data, 'energy', a + .9, 260., 'LINEAR'); K(s_.data, 'energy', a + 2.3, 1500., 'LINEAR')
        cam(a, (-3.6, -13.6, 5.4), (-.6, -5.6, .4), lens=36, fstop=6); cam(z, (-1.8, -11.6, 3.6), (-.6, -5.2, .5))

elif S == 'roof':
    # the stair head: a locked iron door; the lock gives, and the morning comes in. The roof itself is empty but for one numbered marker
    con = mats.pbr_mat('con', 'Plaster003', .5, (.36, .35, .34), 1., 1.); iron = M('iron', (.17, .24, .25), .55, .3); br = M('br', (.62, .44, .16), .32, 1.); yl = M('yl', (.95, .66, .03), .6); wh = M('wh', (.75, .74, .70), .9)
    for c, s_ in (((-1.85, 0, 1.5), (2.7, .2, 3)), ((1.85, 0, 1.5), (2.7, .2, 3)), ((0, 0, 2.65), (1.1, .2, .9)), ((-3.1, -3, 1.5), (.2, 6, 3)), ((3.1, -3, 1.5), (.2, 6, 3))): box('wl', c, s_, con, 'rf', part=False)
    box('fl', (0, -3, -.1), (6.4, 6, .2), con, 'rf', part=False); box('rfl', (0, 9, -.12), (30, 18, .2), mats.pbr_mat('rfm', 'Plaster003', .35, (.62, .58, .52), 1., 1.2), 'rf', part=False); box('par', (0, 14, .45), (30, .25, 1.1), con, 'rf', part=False); box('ac', (-1.6, 8.6, .4), (1.0, .45, .75), wh, 'rf', .03, False)
    e = bpy.data.objects.new('hinge', None); coll('rf').objects.link(e); e.location = (-.55, 0, 0)
    for c, s_ in (((.55, 0, 1.1), (1.08, .05, 2.18)), ((.55, -.04, .5), (.9, .03, .06)), ((.55, -.04, 1.7), (.9, .03, .06)), ((.98, -.05, 1.1), (.22, .03, .07))): o = box('dr', c, s_, iron, 'rf', .008, False); o.parent = e
    lk = bpy.data.objects.new('lock', None); coll('rf').objects.link(lk); lk.location = (.47, -.10, 1.05)
    o = box('lkb', (0, 0, -.08), (.12, .05, .11), br, 'rf', .012, False); o.parent = lk
    for i in range(10): t0, t1 = math.pi * i / 10, math.pi * (i + 1) / 10; o = rod('sh', (.036 * math.cos(t0), 0, -.02 + .055 * math.sin(t0)), (.036 * math.cos(t1), 0, -.02 + .055 * math.sin(t1)), .009, M('stl', (.6, .62, .65), .3, 1.), 'rf'); o.parent = lk
    brk, op = a + 1.28, a + 1.75
    K(lk, 'location', a, (.47, -.10, 1.05), 'LINEAR'); K(lk, 'location', brk, (.47, -.10, 1.05), 'QUAD'); K(lk, 'location', brk + .42, (.52, -.34, .06), 'LINEAR'); K(lk, 'rotation_euler', brk, (0, 0, 0), 'LINEAR'); K(lk, 'rotation_euler', brk + .42, (1.4, .8, .5), 'LINEAR')
    K(e, 'rotation_euler', 0, 0., 'SINE', index=2); K(e, 'rotation_euler', op, 0., 'SINE', index=2); K(e, 'rotation_euler', op + 1.1, math.radians(100), 'SINE', index=2)
    mk = [box('mk', (.35, 7.2, .17), (.34, .03, .34), yl, 'rf', .01, False), label('2', (.35, 7.17, .17), .27, M('bk', (.01, .01, .01), .8), (math.pi / 2, 0, 0), 'rf')]
    BG.inputs[0].default_value = (.95, .80, .62, 1); K(BG.inputs[1], 'default_value', 0, .10, 'LINEAR'); K(BG.inputs[1], 'default_value', op, .10, 'LINEAR'); K(BG.inputs[1], 'default_value', op + 1.1, .55, 'LINEAR'); sn = core.Sun(1.5); sn(0, 156, 24, 5., col=(1, .82, .60)); spot('bulb', (.9, -2.4, 2.7), (.3, 0, 1.), 70, 70, (1, .72, .42), .8, .1)
    cam(a, (.62, -1.15, 1.22), (.47, 0, 1.02), lens=40, fstop=2.8); cam(brk, (.60, -1.05, 1.20), (.47, 0, 1.00)); cam(op + .2, (.15, -2.6, 1.5), (.05, 0, 1.15), focus=7.); cam(z, (.06, -.6, 1.45), (.2, 7, .45), focus=7.8)

elif S == 't2':
    # three empty chairs, three lamps: nobody was ever charged
    box('f', (0, 0, -.1), (40, 40, .2), M('f', (.13, .14, .16), .55), 'c', part=False); w_ = mats.pbr_mat('cw', 'Wood066', .9, (.36, .22, .13), .8, .8)
    for i, x in enumerate((-1.25, 0, 1.25)):
        for c, s_ in (((0, 0, .45), (.44, .44, .045)), ((0, .20, .80), (.42, .035, .20)), ((0, .20, .62), (.42, .03, .06))) + tuple(((sx * .19, sy * .19, .22 if sy < 0 else .46), (.04, .04, .44 if sy < 0 else .92)) for sx in (-1, 1) for sy in (-1, 1)): box('ch', (x + c[0], c[1], c[2]), s_, w_, 'c', .008, False)
        l = spot('s%d' % i, (x, .1, 3.3), (x, 0, 0), 0, 30, (1, .84, .62), .35, .04); o_ = a + 2.35 + i * .34; K(l.data, 'energy', 0, 900., 'LINEAR'); K(l.data, 'energy', o_, 900., 'LINEAR'); K(l.data, 'energy', o_ + .10, 4., 'LINEAR')
    box('bw', (0, 3.2, 3), (30, .2, 8), M('bw', (.16, .19, .24), .9), 'c', part=False); area('bk', (0, -4, 6), (0, 3, 1.5), 260, 4, (.45, .60, 1.)); cam(a, (0, -6.1, 2.2), (0, 0, .42), lens=36, fstop=5); cam(z, (0, -5.7, 1.9), (0, 0, .46))

elif S == 'pillow':
    from rk.bedroom import cushion, cloth_mat
    table((.16, .17, .19)); pc = cloth_mat('pc', (.36, .10, .46), 3.2); cushion('cu', (0, 0, .20), (1.75, 1.2, .55), pc, 'tb', puff=.6, seed=4); tg = M('tg', (.93, .88, .72), .8); ink = M('ink', (.03, .03, .04), .7)
    box('tag', (.62, -.74, .012), (.56, .32, .012), tg, 'tb', .004, False); label('EXHIBIT', (.62, -.68, .020), .075, ink); label('Z-20', (.62, -.79, .020), .125, ink); rod('st', (.40, -.60, .03), (.30, -.42, .16), .006, M('str', (.6, .1, .06), .8), 'tb')
    sp = spot('k', (-1.6, -1.2, 3.4), (0, 0, .2), 900, 46, (1, .93, .82), .5, .12); area('b', (2.4, 2.6, 1.8), (0, 0, .2), 110, 1.4, (.45, .60, 1.)); uv = spot('uv', (.2, -.3, 2.6), (-.18, -.06, .4), 0, 17, (.40, .20, 1.), .7, .05); r_ = T['PILLOW'] + 3.5
    K(uv.data, 'energy', 0, 0., 'LINEAR'); K(uv.data, 'energy', r_, 0., 'LINEAR'); K(uv.data, 'energy', r_ + .25, 420., 'LINEAR'); K(sp.data, 'energy', 0, 900., 'LINEAR'); K(sp.data, 'energy', r_, 900., 'LINEAR'); K(sp.data, 'energy', r_ + .25, 380., 'LINEAR')
    cam(a, (.7, -3.3, 3.3), (.05, -.30, .15), lens=36, fstop=4); cam(r_, (.3, -2.7, 3.1), (.04, -.26, .2)); cam(z, (-.3, -2.5, 3.0), (.04, -.24, .2))

elif S == 'bottle':
    table(); gl = M('glass', (.050, .020, .006), .10); gl.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .6; cp = M('cap', (.05, .05, .06), .35, .6); lb = M('lb', (.80, .74, .60), .85)
    lathe('bt', [(.0, .0), (.36, .0), (.39, .04), (.39, 1.62), (.36, 1.80), (.22, 2.02), (.145, 2.16), (.135, 2.62), (.155, 2.64), (.155, 2.72), (.0, 2.72)], gl, 'tb', segs=96, part=False); lathe('cp', [(.0, 2.70), (.165, 2.70), (.165, 2.98), (.150, 3.0), (.0, 3.0)], cp, 'tb', segs=64, part=False); lathe('lb', [(.394, .32), (.396, .33), (.396, .88), (.394, .89)], lb, 'tb', segs=96, part=False)
    # a fingertip's ridges, lit: an arch of nested loops wrapped on the glass
    fp = mats.emit_mat('fp', (1., .80, .30), 0.); g = glowk(fp)
    for i in range(1, 9):
        r0 = i * .0235; n = 40; ps = []
        for j in range(n + 1):
            t_ = 2 * math.pi * j / n; wob = 1 + .05 * math.sin(3 * t_ + i * .8) + .03 * math.sin(7 * t_ + i); x = r0 * .78 * wob * math.cos(t_); y = r0 * 1.12 * wob * math.sin(t_) + .006 * i * math.sin(t_ + .6); an = x / .39 - math.pi / 2 + .10; ps.append(V((.3935 * math.cos(an), .3935 * math.sin(an), 1.27 + y)))
        for j in range(n):
            if R.random() > .10: rod('fp', ps[j], ps[j + 1], .0036, fp, 'tb')
    t0 = T['BOTTLE'] + 3.35; K(g, 'default_value', 0, 0., 'LINEAR'); K(g, 'default_value', t0, 0., 'LINEAR'); K(g, 'default_value', t0 + .5, 3.2, 'LINEAR')
    area('b1', (-2.6, 1.6, 2.2), (0, 0, 1.3), 260, 1.0, (.55, .68, 1.)); area('b2', (2.6, .6, 2.6), (0, 0, 1.3), 200, .7, (1, .68, .36)); area('f', (.6, -4.5, 3.0), (0, 0, 1.2), 110, 1.6, (1, .9, .8)); box('bw', (0, 6, 5), (40, .2, 14), M('bw', (.10, .13, .18), .9), 'tb', part=False); area('bk', (0, 2.5, 5), (0, 6, 2.2), 240, 2, (.45, .60, 1.)); BG.inputs[1].default_value = .10
    cam(a, (1.0, -5.2, 2.0), (0, 0, 1.36), lens=40, fstop=2.4); cam(t0 - .2, (.5, -4.6, 1.7), (0, 0, 1.32), focus=4.2); cam(z, (.12, -2.7, 1.42), (.02, -.35, 1.22), focus=2.3)

TRK = {'maa': PEOPLE['maa'], 'papa': PEOPLE['papa'], 'aarushi': PEOPLE['aarushi'], 'hemraj': PEOPLE['hemraj'], 'gate': (X(492), Y(845), .7), 'inner': (X(492), Y(690), .7)}
print('BUILT', S)
if 'mid' in A: A['stills'] = ','.join('%.3f' % (a + (z - a) * float(x)) for x in A['mid'].split(','))
if 'render' in A: A['frames'] = '%f:%f' % (a, z)
if 'track' in A:
    import json; from bpy_extras.object_utils import world_to_camera_view as wcv
    out = {k: [] for k in TRK}
    for f in range(core.F(a), core.F(z) + 1):
        sc.frame_set(f); [out[k].append([round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), round(v.z, 2)]) for k, p in TRK.items() for v in [wcv(sc, sc.camera, V(p))]]
    json.dump({'f0': core.F(a) - 1, 'pts': out}, open(os.path.join(core.ROOT, 'out/aaru_bl/track_%s.json' % S), 'w')); print('TRACK', S)
else: core.run('out/aaru_plates', T['CARD'], cam)
