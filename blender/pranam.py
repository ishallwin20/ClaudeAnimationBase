# pranam.py: "You've been touching feet WRONG" (ad 156) as a Blender scene, rendered as plates for the cine.js overlay.
#   node tools/bl_tl.mjs pranam ; blender -b --factory-startup -P blender/pranam.py -- --stills=0,3,8 --pct=30 --out=out/pranam_bl/st
#   ... -- --frames=0:48.5     (plates)      ... -- --track     (src/scenes/pranam_track.js)
# Maa stands at the origin facing -Y (alta and payal on bare feet); her son faces her from -Y. So HER right foot is at -X
# and HIS right hand is at +X: hands straight down land on the opposite feet; crossed (Manu 2.72), right meets right.
import os, sys, math, random, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix, Quaternion
from rk import core, mats, world, people, props, lamps
from rk.core import K, show, F, FPS, A, box, lathe, coll, obj_from_bm
V = Vector
T = core.load_tl('out/pranam_bl/tl.json')
sc = core.setup(T['CARD'], spp=int(A.get('spp', 24)))
P = mats.palette(); random.seed(156)
core.PART_COLLS = set()

# ------------------------------------------------------------------ the courtyard
FLOOR = mats.pbr_mat('floor', 'Tiles144', .62, (1.0, .93, .86), 1.0, .8, var=.12)
WALL = mats.pbr_mat('wall', 'PaintedPlaster017', .5, (1.0, .66, .34), 1.0, .8, var=.12)
WOOD = mats.pbr_mat('wood', 'Wood066', .9, (.5, .27, .15), 1.0, 1.0)
STONE = mats.stone_mat('plainstone', (.50, .32, .17), .88, 7., .45, .4)
LEAF = mats.principled('leaf', (.05, .16, .03), .55)
MARI2 = mats.principled('mari2', (.95, .36, .01), .8); MARI1 = mats.principled('mari1', (.9, .2, .01), .8)
ROSE = mats.principled('rose', (.7, .03, .08), .7)
box('floor', (0, -2, -.05), (16, 16, .1), FLOOR, 'floor', part=False)
D = 1.75    # the facade's plane
box('wallL', (-3.0, D + .15, 2), (4.2, .3, 4), WALL, 'set', part=False); box('wallR', (3.0, D + .15, 2), (4.2, .3, 4), WALL, 'set', part=False)
box('wallT', (0, D + .15, 3.35), (1.9, .3, 1.3), WALL, 'set', part=False)
box('step', (0, D - .18, .07), (2.3, .5, .14), STONE, 'set', bevel=.015, part=False)
for s in (-1, 1):
    box('jamb%d' % s, (s * .82, D - .03, 1.25), (.26, .3, 2.5), STONE, 'set', bevel=.02, part=False)
    box('jamb2%d' % s, (s * .66, D + .0, 1.22), (.08, .24, 2.4), STONE, 'set', bevel=.012, part=False)
    box('leafd%d' % s, (s * .31, D + .1, 1.24), (.61, .06, 2.3), WOOD, 'set', bevel=.008, part=False)
    for r in range(4):
        box('pan%d%d' % (s, r), (s * .31, D + .06, .42 + r * .56), (.44, .05, .42), WOOD, 'set', bevel=.02, part=False)
        for cx in (-.27, .27):
            for cz in (-.24, .24):
                bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=.017)
                obj_from_bm('stud', bm, P.BRASS, 'set', loc=(s * .31 + cx, D + .06, .42 + r * .56 + cz), smooth=True)
    # pillars and a niche with a lamp each side
    x = s * 1.95
    box('pb%d' % s, (x, 1.1, .2), (.46, .46, .4), STONE, 'set', bevel=.02, part=False)
    lathe('ps%d' % s, [(.17, .4), (.17, .5), (.13, .56), (.125, 1.2), (.15, 1.25), (.15, 1.35), (.125, 1.4), (.12, 2.2), (.17, 2.3), (.21, 2.42), (.0, 2.42)], STONE, 'set', loc=(x, 1.1, 0), segs=16, part=False)
    box('pc%d' % s, (x, 1.1, 2.52), (.6, .6, .2), STONE, 'set', bevel=.02, part=False)
box('trans', (0, D + .08, 2.52), (1.7, .1, .34), WOOD, 'set', part=False); box('back', (0, D + .16, 1.3), (1.7, .02, 2.8), mats.principled('dark', (.01, .008, .006), 1.), 'set', part=False)
box('lint', (0, D - .06, 2.6), (2.1, .36, .24), STONE, 'set', bevel=.02, part=False)
box('beam', (0, 1.1, 2.75), (6, .4, .28), STONE, 'set', bevel=.02, part=False)
box('sideR', (3.7, -1, 1.6), (.3, 6, 3.2), WALL, 'set', part=False)
for i in range(3):       # arched recesses on the side wall (the wide shots look at them)
    y = -2.9 + i * 1.75
    bm = bmesh.new(); pts = [(-.5, .0), (.5, .0)] + [(.5 * math.cos(a), 1.5 + .62 * math.sin(a)) for a in [math.pi * j / 20 for j in range(21)]]
    vs = [bm.verts.new((0, px, pz)) for px, pz in pts]; f = bm.faces.new(vs); ex = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ex['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.x -= .04
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj_from_bm('arch%d' % i, bm, mats.MATS.get('archin') or mats.pbr_mat('archin', 'PaintedPlaster017', .6, (.55, .22, .1), 1., .8), 'set', loc=(3.56, y, .25))


def flower_mesh(mat, r=.034, seed=0):
    """A marigold: rings of ruffled petals."""
    bm = bmesh.new(); rnd = random.Random(seed)
    for ring, (n, rr, z, tilt) in enumerate(((18, 1., 0, .2), (17, .92, .14, .5), (14, .75, .28, .8), (11, .55, .4, 1.05), (8, .36, .48, 1.25), (5, .18, .54, 1.45))):
        for i in range(n):
            a = 2 * math.pi * (i + .5 * ring) / n + rnd.uniform(-.1, .1); d = V((math.cos(a), math.sin(a), 0)); s = V((-d.y, d.x, 0))
            b0 = d * r * rr * .35 + V((0, 0, r * z)); up = V((0, 0, 1)); o = d * math.cos(tilt) + up * math.sin(tilt)
            w = r * .24; pts = [b0 - s * w * .4, b0 + s * w * .4, b0 + o * r * .5 + s * w, b0 + o * r * .72 + s * w * .5 + up * r * .06, b0 + o * r * .72 - s * w * .5 + up * r * .1, b0 + o * r * .5 - s * w]
            bm.faces.new([bm.verts.new(p) for p in pts])
    me = bpy.data.meshes.new('fl'); bm.to_mesh(me); bm.free(); me.materials.append(mat); return me


FL = [flower_mesh(MARI1, seed=1), flower_mesh(MARI2, seed=2)]
def flower(loc, k=1., g='set', i=0, rot=None):
    o = bpy.data.objects.new('mg', FL[i % 2]); coll(g).objects.link(o); o.location = loc; o.scale = (k,) * 3
    o.rotation_euler = rot or (random.uniform(-.6, .6), random.uniform(-.6, .6), random.random() * 6.3); return o
def garland(a, b, sag, n, g='set', k=1.):
    a, b = V(a), V(b)
    for i in range(n):
        u = i / (n - 1); p = a.lerp(b, u); p.z -= sag * 4 * u * (1 - u); flower(p, k, g, i // 2, (random.uniform(1.1, 1.9), 0, random.random() * 6))
for i in range(4): garland((-.9 + i * .45, D - .26, 2.5), (-.45 + i * .45, D - .26, 2.5), .16, 12)
for s in (-1, 1): garland((s * .92, D - .26, 2.5), (s * .94, D - .27, 1.15), 0, 24)
def leaf_mesh(l=.13, w=.03):
    bm = bmesh.new(); n = 6; L_ = []; R_ = []
    for i in range(n + 1):
        u = i / n; ww = w * math.sin(math.pi * min(1, u * .96 + .03)) ** .7; z = -l * u; y = -.02 * math.sin(u * 3)
        L_.append(bm.verts.new((-ww, y + .006, z))); R_.append(bm.verts.new((ww, y + .006, z)))
    for i in range(n): bm.faces.new((L_[i], R_[i], R_[i + 1], L_[i + 1]))
    me = bpy.data.meshes.new('lf'); bm.to_mesh(me); bm.free(); me.materials.append(LEAF); return me
LM = leaf_mesh()
for i in range(15):
    o = bpy.data.objects.new('mango', LM); coll('set').objects.link(o); u = i / 14; o.location = (-.88 + 1.76 * u, D - .245, 2.49); o.rotation_euler = (0, random.uniform(-.15, .15), random.uniform(-.4, .4))
# the tulsi vrindavan, right of the door
TX, TY = 1.25, .55
for i, (w, h, z) in enumerate(((.62, .12, 0), (.48, .5, .12), (.58, .1, .62), (.5, .16, .72))): box('tv%d' % i, (TX + .85, TY - .2, z + h / 2), (w, w, h), STONE if i != 1 else WALL, 'set', bevel=.015, part=False)
bm = bmesh.new(); tm = bpy.data.meshes.new('tulsi'); rnd = random.Random(7)
for i in range(700):
    a = rnd.random() * 6.28; h = rnd.random(); r = (.05 + .24 * math.sin(math.pi * min(1, h * .8 + .15))) * math.sqrt(rnd.random()); c = V((math.cos(a) * r, math.sin(a) * r, .1 + h * .62))
    q = Quaternion((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(); l = .028
    bm.faces.new([bm.verts.new(c + q @ V(p)) for p in ((0, -l, 0), (l * .55, 0, .004), (0, l, 0), (-l * .55, 0, .004))])
bm.to_mesh(tm); bm.free(); tm.materials.append(LEAF); o = bpy.data.objects.new('tulsi', tm); coll('set').objects.link(o); o.location = (TX + .85, TY - .2, .85)
LAMPS = [props.standing_lamp('A', (-1.2, D - .5, 0), 'set', energy=14), props.standing_lamp('B', (1.2, D - .5, 0), 'set', energy=14)]
core.flicker(LAMPS, 14.)
# petals on the floor (none under the feet)
def petal_mesh(mat, l=.016):
    """A cupped teardrop petal with a soft notch."""
    bm = bmesh.new(); n = 26; c = bm.verts.new((0, .1 * l, .0)); rim = []
    for i in range(n):
        a = 2 * math.pi * i / n; w = .62 + .12 * math.sin(a); y = math.sin(a); x = math.cos(a) * w * (1 - .42 * max(0, -y)); y -= .10 * math.exp(-((a - math.pi / 2) / .22) ** 2)
        rim.append(bm.verts.new((x * l, y * l, .30 * l * (x * x + .35 * y * y))))
    for i in range(n): bm.faces.new((c, rim[i], rim[(i + 1) % n]))
    me = bpy.data.meshes.new('pt'); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    for p_ in me.polygons: p_.use_smooth = True
    return me
PM = [petal_mesh(MARI1), petal_mesh(MARI2), petal_mesh(ROSE, .02)]
for i in range(330):
    x, y = random.gauss(0, .75), random.gauss(-.15, .8)
    if (abs(x) < .16 and -.24 < y < .1) or (abs(abs(x) - .1) < .09 and -.95 < y < -.45): continue
    o = bpy.data.objects.new('petal', random.choice(PM)); coll('petals').objects.link(o); o.location = (x, y, .003); o.rotation_euler = (random.uniform(-.2, .2), random.uniform(-.2, .2), random.random() * 6.3)
# falling petals: the crossing (S3-4) and the blessing (S9)
FALL = []
for i in range(46):
    o = bpy.data.objects.new('fall', PM[i % 3]); coll('fall').objects.link(o); FALL.append((o, random.uniform(-.55, .55), random.uniform(-.38, .45), random.random(), random.uniform(.8, 1.25), random.random() * 6.3))

# ------------------------------------------------------------------ the people
MOM = people.Person('mom', 'indian_woman_in_saree', 1.62)
BOY = people.Person('boy', 'indian_teenager', 1.72)
DAD = people.Person('dad', 'indian_overweight_man_striped_shirt', 1.72, g='dad')
for p in (MOM, BOY, DAD): people.soften(p)
for p in (BOY, DAD): bpy.data.objects.remove(p.mesh.pop('outfit_shoes'))
people.recolor(MOM.mesh['outfit'], float(A.get('hue', .5)), 1.05, 1.1)
d_ = BOY.mesh['outfit_top'].modifiers.new('over', 'DISPLACE'); d_.strength = .014; d_.mid_level = 0
SLEEVES = BOY.only('outfit_top', ('LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm'), 'sleeves')
people.plain(DAD.mesh['outfit_top'], (.80, .70, .52)); people.plain(DAD.mesh['outfit_bottom'], (.62, .55, .44))
_s = MOM.mesh['outfit'].modifiers.new('ss', 'SUBSURF'); _s.levels = _s.render_levels = 1      # a smooth hem
MOMZ = .10      # the saree's hem clears her feet
SKM, SKB = (.50, .255, .145), (.47, .235, .13)
HOT = people.foot_mat('footM', SKM, alta=True, hot=True); SKBM = people.foot_mat('footB', SKB); SKDM = people.foot_mat('footD', (.5, .27, .16))
FX = .088
MFEET = [people.bare_foot('mfR', 'Right', HOT, (-FX, 0, 0), -6), people.bare_foot('mfL', 'Left', HOT, (FX, 0, 0), 6)]
PAY = [people.payal('payR', (-FX, 0, 0), yaw=-6), people.payal('payL', (FX, 0, 0), yaw=6)]
BY = -.76       # where the boy's ankles are
BFEET = [people.bare_foot('bf%s' % s, s, SKBM, (x, BY, 0), 180 + a, 1.08, cut=.10) for s, x, a in (('Right', .1, -7), ('Left', -.1, 7))]
DFEET = [people.bare_foot('df%s' % s, s, SKDM, (x, .078, 0), a, 1.08, g='dad', cut=.135) for s, x, a in (('Right', -.125, -9), ('Left', .125, 9))]
for o in DFEET:      # the ankle slims as it goes up inside the trousers, or it pokes through the cloth
    for v in o.data.vertices:
        u = max(0, min(1, (v.co.z - .058) / .03)); k_ = 1 - .38 * u * u * (3 - 2 * u); v.co.x *= k_; v.co.y = -.008 + (v.co.y + .008) * k_
PHONE = box('phone', (0, 0, 0), (.072, .15, .009), mats.principled('phone', (.02, .02, .025), .25), 'phone', bevel=.004, part=False)
SCREEN = box('screen', (0, 0, 0), (.064, .138, .002), mats.emit_mat('screen', (.55, .75, 1.), 1.6), 'phone', part=False)

ss = lambda x: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., x)))
def kf(t, keys):
    """Eased interpolation of numbers, tuples or dicts between keys [(t, v), ...]."""
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t < b: return _mix(va, vb, ss((t - a) / max(1e-6, b - a)))
    return keys[-1][1]
def _mix(a, b, u):
    if isinstance(a, dict): return {k: _mix(a[k], b[k], u) for k in a}
    if isinstance(a, (tuple, list)): return tuple(_mix(x, y, u) for x, y in zip(a, b))
    return a + (b - a) * u
def H(w, f, p, pole, c=.12): return dict(w=w, f=f, p=p, pole=pole, c=c)
# wrists, fingers' direction, palm normal, elbow pole. ON = palms resting on her toes and insteps
wy, wz = -.262, .083
def on(x, fx, z=0., pole=(0, 0, 0)): return H((x, wy, wz + z), (fx, 1, .20), (fx * .2, .2, -1), pole, .10)
R_ST, L_ST = on(.10, -.04, pole=(.6, -.6, .6)), on(-.10, .04, pole=(-.6, -.6, .6))         # straight: his right on HER LEFT
R_X, L_X = on(-.062, -.22, pole=(.7, -.5, .9)), on(.062, .22, pole=(-.7, -.7, .3))          # crossed: right on right
R_V, L_V = on(-.062, -.22, pole=(.8, -.6, -.4)), on(.066, .22, z=.045, pole=(-1, -.3, .2)); L_V['f'] = (.22, 1, -.025); XV = dict(sh=(0, -.60, .36), roll=25)      # the same from his own eyes: the left arm passes 8 cm OVER the right, both hands in view
def lift(h, x, z, y=0.): return H((h['w'][0] + x, h['w'][1] + y, h['w'][2] + z), h['f'], h['p'], h['pole'], .2)
UP = V((0, 0, 1))
def pose_boy(root, hips, pitch, head, R, L, feet=True, sh=None, fy=None, kx=1.6, roll=0.):
    fy = BY if fy is None else fy
    for o in BFEET: o.location.y = fy
    B = BOY; B.at((0, BY, 0), 180); B.begin(); B.hips(hips)
    X = V((-1, 0, 0))      # he faces +Y: leaning forward turns about -X
    for b, k in (('Hips', .42), ('Spine', .2), ('Spine1', .2), ('Spine2', .18)): B.turn(b, X, math.radians(pitch) * k)
    if roll: B.turn('Spine2', V((0, 1, 0)), math.radians(roll))      # one shoulder higher: his crossed arms pass over each other, not through
    if sh: B.hips(B.pos('Hips') + V(sh) - (B.pos('LeftArm') + B.pos('RightArm')) / 2)     # put his shoulders at sh
    for b in ('Neck', 'Head'): B.turn(b, X, math.radians(head) * .5)
    for s, h in (('Right', R), ('Left', L)): B.arm(s, h['w'], h['pole'], h['f'], h['p'], h['c'])
    if feet:
        for s, x in (('Right', .1), ('Left', -.1)): B.leg(s, (x, fy, .095), (x * kx, .4, .55), (0, .14, -.06))
    B.apply()
def pose_mom(t, rh=None, lh=None, lean=0., head=0., turn=0.):
    M = MOM; M.at((0, .035, MOMZ), 0); M.begin(); X = V((1, 0, 0))
    M.hips(M.pos('Hips') + V((0, 0, .003 * math.sin(t * 1.7))))
    for b in ('Spine', 'Spine1', 'Spine2'): M.turn(b, X, math.radians(lean) / 3)
    for b in ('Neck', 'Head'): M.turn(b, X, math.radians(head) / 2)
    if turn: M.turn('Head', UP, math.radians(turn))
    rest = lambda s: H((s * .235, .02, .80), (s * .05, -.12, -1), (-s, 0, 0), (s * .6, .6, 1.0), .25)
    for s, h, sg in (('Right', rh, -1), ('Left', lh, 1)):
        h = h or rest(sg); M.arm(s, h['w'], h['pole'], h['f'], h['p'], h['c'])
    M.apply()
def pose_dad(t):
    M = DAD; M.at((0, .03, 0), 0); M.begin()
    for s, sg in (('Right', -1), ('Left', 1)): M.arm(s, (sg * .29, -.02, .84), (sg * .8, .7, 1.1), (sg * .05, -.1, -1), (-sg, .1, 0), .25)
    M.apply()

# the hands alone, seen from his eyes: his shoulders placed below the lens (only his arms are shown)
def pov(R, L, sh=(0, -.615, .40), roll=0.): pose_boy(None, (0, -.86, .2), 30, 0, R, L, feet=False, sh=sh, roll=roll)
REST_R = H((.17, -.5, .30), (-.1, 1, -.1), (-.2, -.1, -1), (.7, -.6, .5), .2); REST_L = H((-.17, -.5, .30), (.1, 1, -.1), (.2, -.1, -1), (-.7, -.6, .5), .2)
BOWH = (0, -1.02, .70); BOWS = (0, -.565, .46); BOWF = dict(fy=-1.0, kx=4.5)
HIPS0 = None

def frame(t):
    global HIPS0
    t = next((c for c in (T[k] for k in T if k[0] == 'S' and k[1:].isdigit()) if 0 < c - t <= .5 / FPS + 1e-6), t)      # the camera cuts on the nearest frame: the pose must cut with it
    pose_dad(t); mk = {}
    if HIPS0 is None: BOY.at((0, BY, 0), 180); BOY.begin(); HIPS0 = tuple(BOY.pos('Hips') + V((0, 0, .035)))
    side = lambda s: H((s * .25, BY + .02, .80), (0, .1, -1), (-s, 0, 0), (s * .7, BY - .7, 1.0), .25)
    ph = None
    if t < T['S3']:                                   # straight hands: they press on her feet, a small pulse
        b = .004 * math.sin(t * 3); 
        q = kf(t, [(.15, 0.), (T['WRONG'] - .08, 1.)]); n = lambda h, x: _mix(lift(h, x, .10, -.125), lift(h, 0, .002), q)      # frame 0: her red toes in view, his hands reaching
        pov(n(R_ST, .015), n(L_ST, -.015), sh=(0, -.68 + .065 * q, .43 - .03 * q))
        if t > T['S2']:
            k = kf(t, [(T['RIGHTH'] - .2, 0.), (T['RIGHTH'] + .15, .035), (T['LEFTF'] - .35, .035), (T['LEFTF'], 0.)])
            pov(lift(R_ST, 0, .002 + k), lift(L_ST, 0, .002))
    elif t < T['S5']:                                 # they rise, cross in the light, and land: right on right, left on left
        c = T['CROSS']
        fl = .010 * math.sin(t * 2.6)      # the right goes under, the left over: they never swap heights
        R = kf(t, [(T['S3'], R_ST), (T['S3'] + .55, lift(R_ST, .02, .085, -.03)), (c + .35, lift(R_V, -.01, .075 + fl * .5, -.01)), (T['R2'] - .25, lift(R_V, 0, .06)), (T['R2'] + .1, R_V)])
        L = kf(t, [(T['S3'], L_ST), (T['S3'] + .55, lift(L_ST, -.02, .19, -.03)), (c + .3, lift(L_V, .01, .17 + fl, -.02)), (T['L2'] - .35, lift(L_V, 0, .10)), (T['L2'] + .05, L_V)])
        pov(R, L, **XV)
    elif t < T['S6']:                                 # the lazy tap: phone in the left hand, a dip, two fingers near her knee
        a = T['TAP'] - .12
        q = kf(t, [(a - .55, 0.), (a, 1.), (a + .16, 1.), (a + .62, 0.)])
        Rk = H((.09, -.30, .56), (0, 1, .1), (0, 0, -1), (.7, -.9, .9), .25); ch = H((.12, BY + .24, 1.28), (-.7, .1, .7), (-.2, -1, .1), (.7, -.7, .9), .3)
        R = kf(t, [(a - .5, side(1)), (a, Rk), (a + .14, Rk), (a + .62, ch)])
        PL = H((-.13, BY + .36, 1.16), (.25, .75, .62), (.2, -.62, .75), (-.7, -.7, .8), .38); PL2 = H((-.16, BY + .52, .98), (.25, .75, .62), (.2, -.62, .75), (-.7, -.7, .8), .38)
        pose_boy(None, (HIPS0[0], HIPS0[1] - .13 * q, HIPS0[2] - .06 * q), 3 + 46 * q, 22 - 10 * q, R, kf(q, [(0, PL), (1, PL2)])); ph = 1
    elif t < T['S7']:                                 # one fingertip dabs red-hot iron, and jerks away
        d = T['IRON']; fg = dict(f=(.02, 1, -.52), p=(0, -.52, -1), pole=(.3, -1.2, .9), c=(.0, 1.05, 1.15, 1.2))
        touch = dict(w=(-.10, -.285, .128), **fg); near = dict(w=(-.10, -.305, .180), **fg); away = dict(w=(-.088, -.52, .36), f=(.02, .8, .5), p=(0, .4, -1), pole=(.3, -1.2, .9), c=(.2, .4, .4, .4))
        R = kf(t, [(T['S6'], away), (T['S6'] + .9, near), (T['DONT'] + .1, near), (T['DONT'] + .25, touch), (T['DONT'] + .36, near), (d - .35, near), (d - .12, touch), (d - .04, touch), (d + .1, away)])
        pov(R, H((-.2, -.95, .25), (0, -.3, -1), (0, 0, -1), (-.8, -.8, .5)), sh=(-.22, -.60, .46))
    elif t < T['S8']:                                 # whole palms, gently
        a = T['LAY']; R = kf(t, [(T['S7'], lift(R_V, 0, .055, -.02)), (a + .85, R_V)]); L = kf(t, [(T['S7'], lift(L_V, 0, .10, -.02)), (a + 1.0, L_V)]); pov(R, L, **XV)
    elif t < T['S9']:                                 # the full bow, from the side
        k = kf(t, [(T['S8'], 0.), (T['S8'] + 1.25, 1.)]); m = kf(t, [(T['LONG'] - .3, 0.), (T['S9'], 1.)])
        up = lambda s: H((s * .10, -.42, .62), (-s * .2, .9, -.5), (0, -.4, -1), (s * .8, -.7, .8), .18)
        pose_boy(None, BOWH, 62 + 52 * k, 2 - 22 * k + 10 * m, _mix(up(1), R_X, k), _mix(up(-1), L_X, k), sh=_mix((0, -.68, 1.0), (0, -.565, .47 - .02 * m), k), **BOWF)
    elif t < T['S10']:                                # half risen, hands joined, her hand comes down on his head
        N = lambda s: H((s * .016, -.46, .76), (0, .8, .8), (-s, 0, 0), (s * .8, -.5, .3), .03)
        k = kf(t, [(T['S9'], 0.), (T['S9'] + 1.3, 1.)])
        pose_boy(None, _mix((0, -.98, .78), (0, -.95, .84), k), 74 - 14 * k, 12 - 12 * k, N(1), N(-1))
    elif t < T['S13']: pass
    elif t < T['S14']:
        m = kf(t, [(T['S13'], 0.), (T['MAAS'] + .4, 1.)]); pose_boy(None, BOWH, 110 + 5 * m, -26 + 18 * m, R_X, L_X, sh=(0, -.575, .50 - .05 * m), **BOWF)
    else:                                             # cross your hands: wrists over wrists, held up to the lens
        z = kf(t, [(T['S14'], 0.), (T['S14'] + 1.1, 1.)]); w = .012 * math.sin(t * 2.2)
        a = (H((.17, -.40, .36), (-.1, 1, .1), (0, .1, -1), (.7, -.7, .4), .12), H((-.045, -.34, .455 + w), (-.38, 1, .1), (0, .1, -1), (.7, -.7, .5), .08))
        b = (H((-.17, -.40, .36), (.1, 1, .1), (0, .1, -1), (-.7, -.7, .4), .12), H((.045, -.34, .40 - w), (.38, 1, .1), (0, .1, -1), (-.7, -.7, .2), .08))
        pov(_mix(a[0], a[1], z), _mix(b[0], b[1], z))
    # Maa
    if T['S9'] <= t < T['S10']:
        cr = BOY.crown(); hp = BOY.pos('Head'); hd = hp.lerp(cr, .62) + V((0, .02, .118)); k = kf(t, [(T['S9'] + .7, 0.), (T['JEETE'] - .35, 1.)])
        a = H((-.24, -.30, 1.05), (-.05, -1, -.1), (.1, 0, -1), (-.7, .4, .9), .18); b = H((hd.x - .02, hd.y + .115, hd.z + .012), (.12, -1, -.42), (.05, .3, -1), (-.7, .4, .9), .17)
        pose_mom(t, rh=_mix(a, b, k), lean=13, head=20)
    elif T['S5'] <= t < T['S6']: pose_mom(t, head=16 * ss((t - T['TAP'] + .1) / .4), turn=-10 * ss((t - T['TAP'] - .2) / .4))
    else: pose_mom(t, head=8 if t > T['S8'] else 0)
    if ph:
        h = BOY.pos('LeftHand'); f = (BOY.pos('LeftHandMiddle1') - h).normalized(); n = BOY.palm('Left'); s = f.cross(n).normalized()
        M = Matrix((s, f, n)).transposed().to_4x4(); c = h + f * .11 + n * .028; M.translation = c; PHONE.matrix_world = M; M2 = M.copy(); M2.translation = c + n * .0055; SCREEN.matrix_world = M2
    for o, x, y, p_, sp, r in FALL:
        u = (t * .33 * sp + p_) % 1; o.location = (x + .06 * math.sin(t * 1.7 + r), y + .04 * math.cos(t * 1.3 + r), (.46 if t < T['S5'] else 1.7) * (1 - 1.02 * u)); o.rotation_euler = (t * 2 * sp + r, t * 1.4 + r, r)
people.on_frame(frame)

# ------------------------------------------------------------------ the guru's padukas on a low stool (their own corner)
G0 = V((-1.55, .75, 0))
box('stool', G0 + V((0, 0, .27)), (.62, .42, .05), WOOD, 'guru', bevel=.012, part=False)
for sx in (-1, 1):
    for sy in (-1, 1): lathe('leg%d%d' % (sx, sy), [(.022, 0), (.03, .05), (.02, .1), (.03, .16), (.024, .25), (0, .25)], WOOD, 'guru', loc=G0 + V((sx * .26, sy * .16, 0)), segs=16, part=False)
CLOTH = mats.stone_mat('cloth', (.62, .115, .006), .95, 90., .25, .12)
box('cloth', G0 + V((0, 0, .3)), (.54, .44, .008), CLOTH, 'guru', bevel=.003, part=False); box('cloth2', G0 + V((0, -.217, .235)), (.54, .006, .13), CLOTH, 'guru', bevel=.002, part=False)
PAD = mats.pbr_mat('padwood', 'Wood066', 5., (.62, .36, .2), .8, .8)
for sx in (-1, 1):
    bm = bmesh.new(); n = 40; out = []
    for i in range(n):
        a = 2 * math.pi * i / n; y = math.sin(a) * .125; w = .042 + .010 * math.sin(a - math.pi) * 1. - .008 * math.cos(2 * a); out.append((math.cos(a) * w, y))
    lo = [bm.verts.new((x, y, .034)) for x, y in out]; hi = [bm.verts.new((x, y, .052)) for x, y in out]
    bm.faces.new(list(reversed(lo))); bm.faces.new(hi)
    for i in range(n): bm.faces.new((lo[i], lo[(i + 1) % n], hi[(i + 1) % n], hi[i]))
    o = obj_from_bm('pad%d' % sx, bm, PAD, 'guru', loc=G0 + V((sx * .062, 0, .304))); m = o.modifiers.new('b', 'BEVEL'); m.width = .005; m.segments = 3; m.limit_method = 'ANGLE'
    for y in (-.07, .075): box('padh%d' % sx, G0 + V((sx * .062, y, .322)), (.066, .034, .036), PAD, 'guru', bevel=.006, part=False)
    lathe('padk%d' % sx, [(.006, 0), (.006, .022), (.013, .03), (.015, .038), (.009, .046), (0, .047)], P.BRASS, 'guru', loc=G0 + V((sx * .062 - sx * .008, -.08, .355)), segs=20, part=False)
for i in range(26):
    a = 2 * math.pi * i / 26; flower(G0 + V((math.cos(a) * .2, math.sin(a) * .165, .315)), .8, 'guru', i, (random.uniform(-.3, .3), 0, a))
GL = props.diya_stand('g', G0 + V((.45, -.1, 0)), 'guru', h=.4, energy=8); core.flicker([GL], 8., 3)

# ------------------------------------------------------------------ dusk: a thousand lamps round her
S_L = .62
def ringpts(n, r0, gap):
    pts = []; r = r0
    while len(pts) < n:
        m = max(6, int(2 * math.pi * r / gap))
        for i in range(m):
            a = 2 * math.pi * i / m + r * 7; x, y = r * math.cos(a) + random.uniform(-.03, .03), r * math.sin(a) + random.uniform(-.03, .03)
            if y > 1.05 or (abs(x) < .28 and -1.28 < y < -.72): continue
            pts.append((x, y))
            if len(pts) == n: break
        r += gap
    return pts
FIELDS = {}
for nm, n in (('father', 100), ('mother', 1000)):
    pts = ringpts(n, .62, .24 if nm == 'mother' else .33); o, fm = lamps.field('f_' + nm, [(x / S_L, y / S_L) for x, y in pts], 'f_' + nm, strength=9., lod=1 if nm == 'mother' else 0)
    o.scale = (S_L,) * 3; o.location.z = .002; FIELDS[nm] = (o, max(math.hypot(x, y) for x, y in pts) / S_L)
DUSKL = []
for i in range(8):
    a = 2 * math.pi * i / 8; l = core.point_light('dl%d' % i, (1.15 * math.cos(a), 1.15 * math.sin(a), .22), 6, (1, .5, .17), .25, 'duskl'); DUSKL.append(l)

# ------------------------------------------------------------------ shots
SKY = world.Sky(); SUN = core.Sun(angle=1.2); cam = core.Cam(lens=45, fstop=4)
fill = bpy.data.lights.new('fill', 'AREA'); fill.energy = 0; fill.size = 2.; fill.color = (1, .82, .62); FILL = bpy.data.objects.new('fill', fill); coll('duskl').objects.link(FILL); FILL.location = (-1.6, -2.6, 2.3); FILL.rotation_euler = (V((0, 0, .8)) - FILL.location).to_track_quat('-Z', 'Y').to_euler()
ALLP = {n: core.objs(n) for n in ('floor', 'set', 'petals', 'fall', 'people', 'dad', 'phone', 'guru', 'f_father', 'f_mother', 'duskl')}
arms = [BOY.mesh['AvatarBody'], SLEEVES]; boyall = BOY.objs() + BFEET; show([SLEEVES], 0, False); momall = MOM.objs() + MFEET + PAY
cuts = [0, T['S2'], T['S3'], T['S5'], T['S6'], T['S7'], T['S8'], T['S9'], T['S10'], T['S11'], T['S12'], T['S13'], T['S14'], T['CARD'] + 2]
day = {'floor', 'set', 'petals'}
VIS = [day | {'pov'}, day | {'pov'}, day | {'pov', 'fall'}, day | {'boy', 'phone'}, day | {'pov'}, day | {'pov'}, day | {'boy'}, day | {'boy', 'fall'}, day | {'guru', 'nomom'},
       {'floor', 'set', 'dad', 'f_father', 'duskl', 'nomom'}, {'floor', 'set', 'f_mother', 'duskl'}, {'floor', 'set', 'f_mother', 'duskl', 'boy'}, day | {'pov'}]
for i, vis in enumerate(VIS):
    t = cuts[i]
    for g, ob in ALLP.items():
        if g != 'people': show(ob, t, g in vis)
    show(momall, t, 'nomom' not in vis); show(boyall, t, 'boy' in vis)
    show([SLEEVES], t, 'pov' in vis)
    if 'pov' in vis: show(arms, t, True)
def E(i): return cuts[i + 1] - 1 / FPS
def morning(t, az=-52, el=33, e=4.6, sky=.55, ev=.15, hz=0.):
    SUN(t, az, el, e, col=(1, .84, .62)); SKY.set(t, sky, 'day', 40); core.expo(t, ev)
    for l in DUSKL: K(l.data, 'energy', t, 0)
def dusk(t, ev=.6):
    SUN(t, 60, 12, .25, col=(.5, .6, 1.)); SKY.set(t, .07, 'eve', 120); core.expo(t, ev)
hot = HOT.node_tree.nodes['hot'].outputs[0]; K(hot, 'default_value', 0, 0.)
FT = (0, -.13, .05)
# S1 hook, S2 close: his eyes on his own hands
s = 0; morning(s); cam(s, (.0, -.60, .92), (0, -.155, .05), lens=52, fstop=5.6); cam(E(0), (.0, -.57, .84), (0, -.155, .05))
s = cuts[1]; cam(s, (.50, -.52, .34), (.055, -.16, .075), lens=52, fstop=4.5); cam(E(1), (.42, -.50, .30), (.06, -.16, .07), lens=54)
# S3 the crossing
s = cuts[2]; morning(s, ev=.2); cam(s, (0, -.66, .92), (0, -.17, .08), lens=46, fstop=5.6); cam(E(2), (0, -.60, .84), (0, -.16, .05), lens=50)
# S5 the lazy tap, side on
s = cuts[3]; morning(s, -40, 38); cam(s, (-2.75, -1.05, 1.12), (0, -.36, .92), lens=37, fstop=2.8); cam(E(3), (-2.45, -.98, 1.1), (0, -.36, .90))
# S6 red-hot iron, low and close
s = cuts[4]; morning(s, -52, 30, 1.6, .22, .0); cam(s, (-.74, -.36, .22), (-.08, -.185, .115), lens=44, fstop=4); cam(E(4), (-.66, -.33, .19), (-.08, -.18, .11))
K(hot, 'default_value', s + .2, 0., 'SINE'); K(hot, 'default_value', T['DONT'], .55, 'SINE'); K(hot, 'default_value', T['IRON'] - .1, .95); K(hot, 'default_value', cuts[5], 0.)
# S7 whole palms
s = cuts[5]; morning(s, ev=.2); cam(s, (.05, -.53, .80), (0, -.14, .05), lens=54, fstop=5.6); cam(E(5), (.03, -.48, .70), (0, -.13, .05), lens=56)
# S8 the bow in the sun
s = cuts[6]; morning(s, -78, 24, 5.5, .4, .2, .02); cam(s, (-2.45, -.95, .62), (0, -.60, .60), lens=37, fstop=2.8); cam(E(6), (-1.95, -.80, .42), (0, -.54, .44))
# S9 the blessing
s = cuts[7]; morning(s, -38, 32, 4.6, .7, .25, .01); K(fill, 'energy', s, 26); cam(s, (-1.85, -.95, 1.02), (0, -.28, 1.12), lens=38, fstop=2.8); cam(T['JEETE'] - .5, (-1.45, -.80, 1.05), (0, -.25, 1.14), lens=40); cam(E(7), (-1.25, -.72, 1.05), (0, -.24, 1.15), lens=42)
# S10 the padukas
s = cuts[8]; morning(s, -60, 26, 4.2, .4, .1, .0); cam(s, G0 + V((.50, -1.10, .80)), G0 + V((.02, 0, .36)), lens=38, fstop=3.2); cam(E(8), G0 + V((.06, -.66, .78)), G0 + V((.0, 0, .34)), lens=52)
# S11 the father among a hundred lamps; S12 the mother, a thousand
s = cuts[9]; dusk(s); fo, fR = FIELDS['father']; mo, mR = FIELDS['mother']
cam(s, (-.5, -2.3, 1.15), (0, 0, 1.05), lens=36, fstop=4); cam(T['HUNDRED'] - .3, (-.4, -2.6, 1.5), (0, 0, .95)); cam(E(9), (-.3, -3.6, 3.0), (0, -.2, .6), lens=36, fstop=8)
lamps.field_R(fo, 0, 0.); lamps.field_R(fo, T['HUNDRED'] - .35, 0.); lamps.field_R(fo, T['HUNDRED'] + .45, fR + .1)
for l in DUSKL + []:
    K(l.data, 'energy', s, 1.5, 'SINE'); K(l.data, 'energy', T['HUNDRED'] + .3, 6); K(l.data, 'energy', cuts[10], 1.5, 'SINE'); K(l.data, 'energy', T['THOUSAND'] - .3, 2, 'SINE'); K(l.data, 'energy', T['THOUSAND'] + .5, 9); K(l.data, 'energy', cuts[12], 0)
K(fill, 'energy', 0, 0); K(fill, 'energy', cuts[8], 0); K(fill, 'energy', s, 80); K(fill, 'energy', cuts[12], 0)
s = cuts[10]; dusk(s, .7); cam(s, (.32, -1.75, 1.35), (0, 0, 1.32), lens=42, fstop=3.5); cam(T['THOUSAND'] - .35, (.25, -2.1, 1.5), (0, 0, 1.2)); cam(T['THOUSAND'] + 1.0, (0, -5.6, 5.6), (0, -.9, .3), lens=36, fstop=11); cam(E(10), (0, -6.4, 6.6), (0, -1.0, .2))
lamps.field_R(mo, 0, 0.); lamps.field_R(mo, T['THOUSAND'] - .3, 0.); lamps.field_R(mo, T['THOUSAND'] + 1.0, mR + .2)
# S13 the bow among the lamps
s = cuts[11]; dusk(s, .7); cam(s, (-2.6, -2.2, 1.25), (0, -.36, .70), lens=36, fstop=4); cam(E(11), (-2.15, -1.75, .85), (0, -.36, .70))
# S14 cross your hands
s = cuts[12]; morning(s, ev=.2); cam(s, (0, -.66, .95), (0, -.26, .25), lens=40, fstop=5.6); cam(T['CARD'] + 1, (0, -.64, .92), (0, -.27, .28), lens=42)

print('BUILT', len(bpy.data.objects), 'objects')
people.bake_subsurf()
sc.eevee.shadow_pool_size = '1024'      # the lamp shots overflow the default 512 MB: walls lose their shadows and shimmer
core.run('out/pranam_plates', T['CARD'], cam, track={'rf': (-FX, -.12, .07), 'lf': (FX, -.12, .07), 'spark': (-.10, -.16, .06), 'door': (0, 0, 1.2)}, track_js='src/scenes/pranam_track.js')
