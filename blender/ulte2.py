# blender/ulte2.py: "उल्टे पैर", the 2nd cut (48.5 s): the hook paid off in 7 s (Maa's face, her backward feet, her garlanded
# photo), the frightening churel, brighter light, lips that move. The first cut is blender/ulte.py. Times follow
# src/scenes/ulte2_vo.js. 12 fps plates → out/ulte2_plates.
#   blender -b --factory-startup -P blender/ulte2.py -- --portrait          (once: the photo of the living Maa)
#   blender -b --factory-startup -P blender/ulte2.py -- --stills=0.5,3 --pct=40 --out=out/ulte2_bl
#   blender -b --factory-startup -P blender/ulte2.py -- --frames=0:48.5 --pct=67 --spp=20
import os, sys, json, math, wave, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from rk import core, toy, hut, clay_people as cp, clay_cast as cc
from rk.core import K, show, A

core.FPS = 12
D2R = math.pi / 180
src = open(os.path.join(core.ROOT, 'src/scenes/ulte2_vo.js')).read()
VO = json.loads(src[src.index('{'):src.rindex('}') + 1])
LN = {k: v for k, v in VO['lines'].items()}
END = 48.5
sc = core.setup(END, spp=int(A.get('spp', 32))); toy.sc = sc
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'

# ------------------------------------------------------------------ voice envelopes (lip movement)
def envelope(path, fps=12):
    w = wave.open(path); sr = w.getframerate(); ch = w.getnchannels(); n = w.getnframes()
    data = w.readframes(n); w.close()
    import array
    a = array.array('h', data)
    step = int(sr / fps); out = []
    for i in range(0, n, step):
        seg = a[i * ch:(i + step) * ch:ch]
        out.append((sum(x * x for x in seg[::8]) / max(1, len(seg[::8]))) ** .5 / 32768)
    mx = max(out) or 1
    return [min(1, v / mx * 1.6) for v in out]


VOWAV = os.path.join(core.ROOT, 'assets/ulte2_vo.wav')
ENV = envelope(VOWAV) if os.path.exists(VOWAV) else []
env = lambda t: ENV[min(len(ENV) - 1, max(0, int(round(t * 12))))] if ENV else 0


# --portrait: the living Maa, smiling, for the garlanded photo on the wall → assets/ulte2_portrait.jpg
if 'portrait' in A:
    m = cc.mats(); m['c_skin'] = cp.weather(cp.skin('live_skin', '#B97F58'), pores=.3); m['c_lid'] = cp.skin('live_lid', '#A56E4A')
    m['c_eye'] = cp.eye_mat('live_eye', '#4A2814', pupil=.34, iris=.7); m['c_wrinkle'] = m['c_lid']; m['c_lip'] = toy.felt('live_lip', '#9A3A34', fuzz=.05)
    P_ = cc.chudail(); P_['face'].expr(0, up=-32, lo=66, look=(0, 0), brow=(.5, 4), mouth='smile', head=(4, 0, 3))
    toy.area('k', (-.6, -1.2, .7), (0, 0, .12), 34, size=.6, col=(1, .9, .76)); toy.area('f', (.8, -1, .2), (0, 0, .1), 5, size=.8, col=(1, .8, .6))
    w_ = bpy.data.worlds.new('w'); w_.use_nodes = True; sc.world = w_; w_.node_tree.nodes['Background'].inputs['Color'].default_value = (.12, .07, .04, 1)
    cam = core.Cam(lens=50, fstop=8); cam(0, (0, -1.1, .12), (0, 0, .1), lens=92)
    sc.render.resolution_x, sc.render.resolution_y = 600, 760; sc.render.resolution_percentage = 100
    sc.frame_set(1); sc.render.filepath = os.path.join(core.ROOT, 'assets/ulte2_portrait.jpg'); bpy.ops.render.render(write_still=True); sys.exit(0)

# ------------------------------------------------------------------ the world
Hh = hut.build()
_m = cc.mats()       # skin detail for the close-ups: freckles on the boy, age spots and cracked clay on Dadi
cp.weather(_m['m_skin'], pores=.35, spots=('#8A5230', 60, .38), darks=[((s * .054, -.105, .15), .05, .3, '#7A3A28') for s in (-1, 1)])
cp.weather(_m['d_skin'], pores=.55, spots=('#5E3A24', 42, .7), cracks=('#6B4228', 30, .16), darks=[((s * .045, -.09, .15), .05, .55, '#4A2A1E') for s in (-1, 1)])
MU = cc.munna(); DA = cc.dadi(); CH = cc.churel()
MH = cc.munna_hands(); LEGS = cc.munna_legs()
DH_mouth = cc.dadi_hand('dadi_hm', curl=(12, 10, 10, 12), thumb=(10, 10), side=1)       # over Munna's mouth
DH_grip = cc.dadi_hand('dadi_hg', curl=(70, 75, 78, 80), thumb=(60, 40), side=-1)      # gripping his wrist
CHH = cc.chudail_hand('maa_h', curl=(15, 12, 18, 22), thumb=(20, 10), side=-1)          # reaching in at the door
mf, df, cf = MU['face'], DA['face'], CH['face']
cam = core.Cam(lens=50, fstop=2.8)
moon = Hh['moon']; lamp = Hh['lamp']; light = Hh['light']; door = Hh['door']; bolt = Hh['bolt']
OFF = (0, 30, -20)         # parking spot for whatever a shot doesn't use

ALL = {'mu': MU['root'], 'da': DA['root'], 'ch': CH['root'], 'mhr': MH['r'], 'mhl': MH['l'], 'legs': LEGS['root'],
       'dhm': DH_mouth, 'dhg': DH_grip, 'chh': CHH}


def place(t, **kw):
    """Key every movable root at t: those named get (loc, rot_degrees); the rest are parked off stage."""
    for k, o in ALL.items():
        o.rotation_mode = 'XYZ'
        if k in kw:
            loc, rot = kw[k]
            K(o, 'location', t, loc, 'CONSTANT'); K(o, 'rotation_euler', t, tuple(r * D2R for r in rot), 'CONSTANT')
        else:
            K(o, 'location', t, OFF, 'CONSTANT')


def move(o, t, loc=None, rot=None, interp='SINE'):
    if loc is not None: K(o, 'location', t, loc, interp)
    if rot is not None: K(o, 'rotation_euler', t, tuple(r * D2R for r in rot), interp)


def lightk(t, diya=None, moon_e=None, moon_dir=None, interp='CONSTANT'):
    if diya is not None: K(light.data, '["base"]', t, diya, interp)
    if moon_e is not None: K(moon.data, 'energy', t, moon_e, interp)
    if moon_dir is not None: K(moon.obj, 'rotation_euler', t, (math.radians(90 - moon_dir[1]), 0, math.radians(moon_dir[0])), interp)


def end(t):
    return t - 1 / core.FPS


def camw(t, pos, at, width, fstop=None, interp='SINE'):
    """Key the camera with the frame's WIDTH at the target (portrait: the sensor's 36 mm is the frame's height)."""
    d = (Vector(at) - Vector(pos)).length
    cam(t, pos, at, lens=d * 20.25 / width, fstop=fstop, interp=interp)


bl = bpy.data.lights.new('bounce', 'AREA'); bl.size = .8; bl.color = (.55, .68, 1); bl.energy = 0
BOUNCE = bpy.data.objects.new('bounce', bl); sc.collection.objects.link(BOUNCE); BOUNCE.rotation_mode = 'QUATERNION'
wl = bpy.data.lights.new('warmfill', 'AREA'); wl.size = .6; wl.color = (1, .6, .3); wl.energy = 0
WARM = bpy.data.objects.new('warmfill', wl); sc.collection.objects.link(WARM); WARM.rotation_mode = 'QUATERNION'


def fill(t, o, pos, at, e):
    """Key a fill light (BOUNCE: cool moon bounce; WARM: the diya's glow off the walls) at pos aimed at at."""
    K(o, 'location', t, pos, 'CONSTANT'); K(o, 'rotation_quaternion', t, tuple((Vector(at) - Vector(pos)).to_track_quat('-Z', 'Y')), 'CONSTANT')
    K(o.data, 'energy', t, e, 'CONSTANT')


def ev(t, v):
    core.expo(t, v)


def aim(fingers, palm):
    """Euler (degrees) that points a hand's fingers along `fingers` with its palm facing `palm` (world vectors)."""
    from mathutils import Matrix
    Z = Vector(fingers).normalized(); Y = -Vector(palm).normalized(); Y = (Y - Z * Y.dot(Z)).normalized(); X = Y.cross(Z)
    e = Matrix((X, Y, Z)).transposed().to_euler('XYZ'); return tuple(v / D2R for v in e)



TOES = []          # real toes for the reveal (the kit's melt into the clay): a splayed forefoot, five toes, pale nails
_nail = cp.glossy('toenail', '#E0B090', .4, .3)
for s_, f_ in zip((-1, 1), LEGS['feet']):
    bits = [cp.blob('ball%d' % s_, (0, .088, .013), (.03, .036, .014), _m['m_skin'], 'munna_legs')]
    for i_ in range(5):
        r_ = .0115 if i_ == 0 else .0085 - .0006 * i_; x_ = -s_ * (.021 - .0112 * i_); y_ = .13 - .0045 * i_ * (i_ > 1)
        bits.append(cp.blob('toe%d_%d' % (s_, i_), (x_, y_, r_ * .95), (r_ * .82, r_ * 1.6, r_), _m['m_skin'], 'munna_legs'))
        bits.append(cp.blob('tn%d_%d' % (s_, i_), (x_, y_ + r_ * .75, r_ * 1.75), (r_ * .5, r_ * .55, r_ * .2), _nail, 'munna_legs', rot=(-.35, 0, 0)))
    for b_ in bits: b_.parent = f_
    TOES += bits
AMB = (1, .42, .05)
mu_eye = cc.M['m_eye']
CUTS = []
capt = lambda i, n: [c for c in VO['caps'] if c['id'] == i][n]['a']

# the garlanded photo on the wall: she has been dead for years
FR = cp.empty('photo', (0, 0, 0), None, 'photo'); PX, PZ = .95, 1.42
pim = bpy.data.materials.new('photo_m'); pim.use_nodes = True; _n = pim.node_tree
_t = _n.nodes.new('ShaderNodeTexImage'); _t.image = bpy.data.images.load(os.path.join(core.ROOT, 'assets/ulte2_portrait.jpg'))
_n.links.new(_t.outputs['Color'], _n.nodes['Principled BSDF'].inputs['Base Color']); _n.nodes['Principled BSDF'].inputs['Roughness'].default_value = .35
import bmesh
_b = bmesh.new(); _u = _b.loops.layers.uv.new('uv')
_f = _b.faces.new([_b.verts.new(v) for v in ((.15, 0, -.19), (-.15, 0, -.19), (-.15, 0, .19), (.15, 0, .19))])
for l_, uv in zip(_f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l_[_u].uv = uv
_me = bpy.data.meshes.new('photo_p'); _b.to_mesh(_me); _b.free(); _me.materials.append(pim)
_o = bpy.data.objects.new('photo_p', _me); core.coll('photo').objects.link(_o); _o.location = (PX, .035, PZ)
for c_, s_ in (((0, 0, .205), (.36, .035, .035)), ((0, 0, -.205), (.36, .035, .035)), ((.165, 0, 0), (.035, .035, .44)), ((-.165, 0, 0), (.035, .035, .44))):
    hut.box('pf%.2f%.2f' % (c_[0], c_[2]), (PX + c_[0], .035, PZ + c_[2]), s_, Hh['M']['wood_dk'], 'photo', bevel=.006)
mari = [toy.felt('mari%d' % i, h, fuzz=.6, scale=400) for i, h in enumerate(('#E8851A', '#F2B32A'))]
gp = [(PX - .18, .07, PZ + .2), (PX - .165, .075, PZ - .05), (PX, .08, PZ - .26), (PX + .165, .075, PZ - .05), (PX + .18, .07, PZ + .2)]
for i, m_ in enumerate(mari):
    path = toy.smooth_path(gp, .03)[i::2]
    for k, p_ in enumerate(path): cp.blob('mg%d_%d' % (i, k), p_, (.02, .017, .018), m_, 'photo', rot=(k * .7, k, 0), segs=12)

# lighting set-ups
def room(t, diya=26, at=(.3, .8, 0), subj=(0, 1.1, .8), e=1.0, warm=4, cool=3):
    """Inside: the diya, a warm fill off the walls, a cool rim from the door side; brighter than the first cut."""
    K(lamp, 'location', t, at, 'CONSTANT'); lightk(t, diya=diya, moon_e=3.5, moon_dir=(8, 18)); ev(t, e)
    fill(t, WARM, (subj[0] + .5, subj[1] - .4, subj[2] - .25), subj, warm); fill(t, BOUNCE, (subj[0] - .7, subj[1] - .1, subj[2] + .35), subj, cool)
def night(t, subj, e=.55, key=(-.45, .5, .1), k=9, rim=5, moon_e=4, moon_dir=(40, 26)):
    """Outside: a hard cool key from one side and low, a warm lick (the diya through the door) on the other."""
    lightk(t, diya=16, moon_e=moon_e, moon_dir=moon_dir); ev(t, e)
    fill(t, BOUNCE, tuple(Vector(subj) + Vector(key)), subj, k); fill(t, WARM, (subj[0] + .34, subj[1] + .3, subj[2] - .34), subj, rim)
def cut(t): CUTS.append(t); return t
def zoomcam(t0, t1, p0, a0, w0, p1, a1, w1, f=2.8): camw(t0, p0, a0, w0, fstop=f); camw(end(t1), p1, a1, w1)

EY = 1.42 + .145         # her eye height over the root's 1.42
cf.expr(0, up=-62, lo=72, head=(0, 0, 0))

# 1 · 0: Maa's face, out of the dark; the head cocks
t0, t1 = cut(0), 1.85; place(t0, ch=((0, -.95, 1.42), (0, 0, 180))); night(t0, (0, -.85, EY))
zoomcam(t0, t1, (.03, -.36, EY - .03), (0, -.95, EY - .02), .27, (.02, -.42, EY - .03), (0, -.95, EY - .02), .23, 5)
camw(.85, (.03, -.39, EY - .03), (0, -.95, EY - .02), .25); camw(1.15, (.02, -.4, EY - .03), (-.035, -.95, EY - .02), .245); camw(end(1.85), (.02, -.42, EY - .03), (-.035, -.95, EY - .02), .225)
cf.expr(t0, up=-62, lo=72, look=(0, 0), brow=(.3, -14), head=(0, -3, 0)); cf.expr(.85, up=-62, lo=72, brow=(.3, -14), head=(0, -3, 0))
cf.expr(1.12, up=-80, lo=80, brow=(1, -18), head=(0, -5, 17)); cf.setjaw(t0, .12); cf.setjaw(.85, .12); cf.setjaw(1.15, .55)
# 2 · her feet: down the front of the saree to the heels
t0, t1 = cut(1.85), 4.33; place(t0, ch=((0, -.95, 1.42), (0, 0, 180))); night(t0, (0, -.9, .12), e=.9, key=(-.5, .6, .5), k=9, rim=4)
camw(t0, (.34, -.1, .62), (0, -.92, .6), .62, fstop=4); camw(2.75, (.3, -.22, .4), (0, -.9, .12), .46); camw(end(t1), (.26, -.32, .36), (0, -.88, .09), .36)
# 3 · dead ten years: her photo on the wall, garlanded
t0, t1 = cut(4.33), 5.9; place(t0); room(t0, diya=20, at=(.75, .45, 0), subj=(PX, .06, PZ), e=1.0, warm=5, cool=.6); fill(t0, WARM, (PX - .35, .9, PZ + .15), (PX, .04, PZ), 9)
zoomcam(t0, t1, (PX - .22, 1.05, PZ - .06), (PX, .03, PZ - .02), .56, (PX - .14, .95, PZ - .04), (PX, .03, PZ), .44, 4)
# 4 · Munna, terrified
t0, t1 = cut(5.9), 7.0; place(t0, mu=((0, 1.1, .6), (0, 0, 0))); room(t0, at=(.2, .82, 0))
zoomcam(t0, t1, (.07, .58, .8), (.0, 1.1, .775), .37, (.05, .62, .79), (.0, 1.1, .775), .33, 5)
mf.expr(t0, up=-70, lo=78, look=(6, 6), brow=(1.4, 16), mouth='worry', head=(0, 2, 0)); mf.expr(6.5, up=-84, lo=82, look=(-4, 2), brow=(1.8, 20), head=(-5, 4, -3))
# 5 · three knocks shake the door
t0, t1 = cut(7.0), 7.65; KN = (7.05, 7.25, 7.45)
place(t0, mu=((.36, .85, .5), (0, 0, 0))); room(t0, diya=34, at=(-.25, .7, 0), e=1.3, cool=0); fill(t0, WARM, (-.7, 1.5, 1.3), (0, 0, .9), 38)
zoomcam(t0, t1, (.3, 2.0, .95), (0, 0, .92), 1.15, (.28, 1.9, .95), (0, 0, .92), 1.05, 4)
for tk in KN:
    K(door, 'rotation_euler', tk - .08, (0, 0, 0), 'LINEAR'); K(door, 'rotation_euler', tk, (0, 0, 1.6 * D2R), 'LINEAR'); K(door, 'rotation_euler', tk + .09, (0, 0, 0), 'CONSTANT')
# 6 · "Munna... open the door": her eye at the crack
PL = bpy.data.objects['plank3']; px0 = tuple(PL.location)
def crack(t, on): K(PL, 'location', t, (px0[0] + (.034 if on else 0), px0[1], px0[2]), 'CONSTANT')
crack(0, False)
def eyeshot(t0, t1, w0, w1):
    crack(t0, True); crack(t1, False); place(t0, ch=((-.028, -.125, 1.05), (0, 0, 180)))
    room(t0, diya=20, at=(.2, .5, 0), subj=(.0, .0, 1.2), e=1.0, warm=6, cool=0); fill(t0, WARM, (.05, .5, 1.05), (0, -.02, 1.19), 5)
    zoomcam(t0, t1, (.09, .62, 1.17), (.012, .0, 1.19), w0, (.05, .58, 1.18), (.012, .0, 1.2), w1, 5)
t0, t1 = cut(7.65), 9.62; eyeshot(t0, t1, .3, .22)
cf.expr(t0, up=-40, lo=70, look=(0, 0), brow=(0, -10), head=(0, 0, 0)); cf.expr(8.5, up=-40, lo=70, look=(0, 0), head=(0, 0, 0)); cf.expr(8.75, up=-75, lo=80, look=(14, -4), head=(0, 0, 0))
cf.jawtalk(env, LN['maa1']['a'], LN['maa1']['end'])
# 7 · Dadi clamps his mouth
t0, t1 = cut(9.62), 11.15; place(t0, mu=((0, 1.1, .6), (0, 0, 0)), da=((.13, 1.24, .63), (0, 0, -10)), dhm=((.075, .965, .675), aim((-1, 0, -.15), (0, 1, 0)))); room(t0)
zoomcam(t0, t1, (-.12, .52, .82), (.06, 1.14, .785), .46, (-.1, .58, .81), (.06, 1.14, .785), .4, 2.8)
mf.expr(t0, up=-84, lo=82, look=(-14, 0), brow=(1.8, 18), mouth='flat', head=(0, 4, -4)); mf.expr(10.4, up=-84, lo=82, look=(16, 4), brow=(1.8, 18), head=(5, 4, -4))
df.expr(t0, up=-50, lo=70, look=(-20, -4), brow=(.2, -12), mouth='open', head=(-16, -4, 6)); df.talk(env, LN['dadi1']['a'], t1, k=1.2)
move(DH_mouth, t0, (.17, .92, .66), aim((-1, 0, -.15), (0, 1, 0))); move(DH_mouth, t0 + .25, (.075, .965, .675), aim((-1, 0, -.15), (0, 1, 0)))
# 8 · Dadi: "she died the moment you were born... she's a chudail now"
def dadi_cu(t0, t1, w0, w1, line, e0, e1):
    place(t0, da=((.13, 1.24, .63), (0, 0, -10)), mu=((-.12, 1.13, .55), (0, 0, 0))); room(t0, subj=(.13, 1.2, .8))
    zoomcam(t0, t1, (.36, .74, .8), (.13, 1.22, .785), w0, (.33, .8, .79), (.13, 1.22, .785), w1, 2.6)
    df.expr(t0, mouth='open', **e0); df.expr(end(t1), **e1)
    df.talk(env, max(t0, LN[line]['a']), min(t1 - .09, LN[line]['end']), k=1.25)
t0, t1 = cut(11.15), 13.36
dadi_cu(t0, t1, .34, .3, 'dadi1', dict(up=-48, lo=70, look=(12, -2), brow=(.8, 6), head=(-10, -2, 4)), dict(up=-52, lo=72, look=(12, -6), brow=(1.2, 10), head=(-14, -6, 5)))
t0, t1 = cut(13.36), 15.06          # "chudail": her whole shape at the door, down the lane
place(t0, ch=((.02, -.78, 1.42), (0, 0, 0))); night(t0, (0, -.7, 1.3), e=.5, key=(-1.3, -1.2, .5), k=45, rim=0, moon_dir=(32, 24))
zoomcam(t0, t1, (.5, -3.3, .75), (0, -.5, 1.0), 1.75, (.3, -2.4, .95), (0, -.6, 1.2), 1.05, 4)
cf.expr(t0, up=-62, lo=72, look=(0, 0), brow=(.3, -14), head=(0, -8, 0)); cf.expr(14.3, up=-62, lo=72, head=(0, -8, 0)); cf.expr(14.6, up=-62, lo=72, head=(0, -6, -20)); cf.setjaw(t0, .1); cf.setjaw(14.3, .1); cf.setjaw(14.6, .7)
# 9 · "then ask Dadi..."
t0, t1 = cut(15.06), 16.03; eyeshot(t0, t1, .24, .19)
cf.expr(t0, up=-50, lo=66, look=(-14, 0), brow=(0, -12), head=(0, 0, 0)); cf.expr(15.8, up=-30, lo=60, look=(12, 0), head=(0, 0, 0)); cf.jawtalk(env, LN['maa2']['a'], t1)
# 10 · "...why she never lets you take off your jootis"
def feet_shot(t0, t1, w0, w1, dx=0):
    place(t0, legs=((.02, .86, 0), (0, 0, 0))); K(lamp, 'location', t0, (.3, .6, 0), 'CONSTANT')
    lightk(t0, diya=20, moon_e=3.5, moon_dir=(4, 14)); ev(t0, .9); fill(t0, WARM, (.5, .4, .45), (0, .86, .1), 4); fill(t0, BOUNCE, (-.5, .5, .4), (0, .86, .1), 2)
    zoomcam(t0, t1, (.24 + dx, .4, .2), (.02, .86, .07), w0, (.2 + dx, .5, .17), (.02, .86, .07), w1, 3.2)
t0, t1 = cut(16.03), 18.93; feet_shot(t0, t1, .42, .28)
# 11 · he turns to Dadi; she looks away
t0, t1 = cut(18.93), 21.38; place(t0, mu=((-.05, 1.1, .6), (0, 0, 0)), da=((.24, 1.24, .63), (0, 0, -15))); room(t0, subj=(.1, 1.15, .8))
zoomcam(t0, t1, (.02, .48, .82), (.1, 1.18, .79), .58, (.03, .54, .82), (.1, 1.18, .79), .5, 3)
mf.expr(t0, up=-62, lo=76, look=(0, -6), brow=(1, 12), mouth='flat', head=(0, -4, 0)); mf.expr(19.5, up=-66, lo=76, look=(26, 2), brow=(1.2, 16), head=(24, 0, 0))
df.expr(t0, up=-40, lo=68, look=(-20, -4), brow=(.6, 12), mouth='frown', head=(-14, -4, 0)); df.expr(19.9, up=-40, lo=68, look=(-20, -4), brow=(.6, 12), head=(-14, -4, 0)); df.expr(20.3, up=-15, lo=64, look=(28, -20), brow=(1, 16), head=(22, -12, 4))
# 12 · he looks down
t0, t1 = cut(21.38), 23.75; place(t0, mu=((0, 1.1, .6), (0, 0, 0))); room(t0, at=(.2, .82, 0))
zoomcam(t0, t1, (.08, .6, .74), (.0, 1.1, .775), .36, (.06, .64, .73), (.0, 1.1, .775), .32, 5)
mf.expr(t0, up=-60, lo=74, look=(10, 2), brow=(1, 12), mouth='worry', head=(4, 0, 0)); mf.blink(21.9, up=-60, lo=74, look=(4, 0)); mf.expr(22.7, up=-46, lo=80, look=(0, -20), brow=(1.4, 18), head=(0, 14, 0))
# 13 · the knot; Dadi's grip
t0, t1 = cut(23.75), 25.95
feet_shot(t0, t1, .44, .4, .1)
place(t0, legs=((.02, .86, 0), (0, 0, 0)), mhr=((.075, .8, .125), (-60, 0, 150)), mhl=((-.055, .8, .13), (-60, 0, -150)), dhg=((.4, .95, .3), (0, -70, 0)))
move(MH['r'], t0, (.075, .8, .125)); move(MH['r'], 24.6, (.09, .82, .1)); move(MH['r'], 25.2, (.11, .8, .14))
move(DH_grip, t0, (.4, .95, .3), (0, -70, 0)); move(DH_grip, 25.2, (.4, .95, .3), (0, -70, 0)); move(DH_grip, 25.42, (.16, .84, .21), (0, -70, 0))
# 14 · "my feet too...": his face over the flame, then the feet
t0, t1 = cut(25.95), 27.72; place(t0, mu=((0, 1.1, .6), (0, 0, 0))); room(t0, diya=34, at=(.1, .85, .12), e=.9)
zoomcam(t0, t1, (.03, .6, .7), (.0, 1.1, .77), .32, (.02, .66, .7), (.0, 1.1, .775), .29, 5)
mf.expr(t0, up=-62, lo=80, look=(0, -20), brow=(1, 14), mouth='flat', head=(0, 16, 0)); mf.expr(26.9, up=-62, lo=80, look=(0, -20), brow=(1, 14), head=(0, 16, 0)); mf.expr(27.35, up=-88, lo=86, look=(0, -16), brow=(2.2, 22), mouth='open', head=(0, 10, 0))
mf.jaw.scale = tuple(mf.jaw['s0']); K(mf.jaw, 'scale', 27.35, tuple(mf.jaw['s0']), 'CONSTANT')
t0, t1 = cut(27.72), 29.75
place(t0, legs=((.02, .86, 0), (0, 0, 0)))
_j = LEGS['jooti'] + LEGS['cords'][0] + LEGS['cords'][1]; show(_j, 0, True); show(_j, t0, False); show(TOES, 0, False); show(TOES, t0, True)
K(lamp, 'location', t0, (.34, .68, 0), 'CONSTANT'); lightk(t0, diya=9, moon_e=3.5, moon_dir=(4, 14)); ev(t0, .5); fill(t0, WARM, (.6, .5, .4), (0, .9, .08), 4); fill(t0, BOUNCE, (-.4, 1.2, .5), (0, .9, .08), 4)
zoomcam(t0, t1, (.52, .78, .52), (.03, .92, .035), .42, (.4, .84, .42), (.04, .935, .04), .3, 6)
# 15 · "you are mine, Munna": her grief
t0, t1 = cut(29.75), 32.0; place(t0, ch=((0, -.95, 1.42), (0, 0, 180))); night(t0, (0, -.85, EY))
zoomcam(t0, t1, (.1, -.2, EY + .02), (0, -.95, EY - .05), .44, (.08, -.26, EY), (-.015, -.95, EY - .04), .37, 5)
cf.expr(t0, up=-50, lo=70, look=(0, 0), brow=(1.4, 20), head=(0, 0, 6)); cf.expr(31.5, up=-55, lo=70, brow=(1.4, 22), head=(4, -4, 10)); cf.jawtalk(env, LN['maa3']['a'], t1, .8)
t0, t1 = cut(32.0), 34.95; place(t0, ch=((0, -.95, 1.42), (0, 0, 180))); night(t0, (0, -.85, EY))
zoomcam(t0, t1, (.03, -.38, EY - .03), (0, -.95, EY - .025), .26, (.02, -.42, EY - .03), (0, -.95, EY - .025), .215, 5)
cf.expr(t0, up=-55, lo=70, brow=(1.4, 22), head=(0, -2, 0)); cf.expr(33.7, up=-55, lo=70, brow=(1.2, 16), head=(0, -2, 0)); cf.expr(34.05, up=-80, lo=80, brow=(.4, -18), head=(0, 4, 0)); cf.jawtalk(env, t0, LN['maa3']['end'], 1.1)
for o in cf.tears: K(o, 'hide_render', 0, True); K(o, 'hide_render', t0, False); K(o, 'hide_render', t1, True)
# 16 · Dadi: "I raised you human"
t0, t1 = cut(34.95), 38.05
dadi_cu(t0, t1, .32, .27, 'dadi3', dict(up=-36, lo=66, look=(10, -4), brow=(1.4, 18), head=(-10, -4, 6)), dict(up=-26, lo=64, look=(8, -14), brow=(1.6, 22), head=(-10, -10, 8)))
# 17 · the bolt slides by itself; the door swings; she is standing there
t0, t1 = cut(38.05), 39.75; place(t0); room(t0, diya=26, at=(.6, .6, 0), subj=(.36, .08, 1.12), e=1.1, cool=0); fill(t0, WARM, (.75, 1.0, 1.5), (.36, .08, 1.12), 22)
zoomcam(t0, t1, (.8, .6, 1.18), (.36, .08, 1.12), .36, (.76, .56, 1.17), (.34, .08, 1.12), .28, 4)
K(bolt, 'location', 38.4, (0, 0, 0), 'SINE'); K(bolt, 'location', 38.95, (-.07, 0, 0), 'LINEAR'); K(bolt, 'location', 39.15, (-.065, 0, 0), 'SINE'); K(bolt, 'location', 39.45, (-.13, 0, 0), 'CONSTANT')
t0, t1 = cut(39.75), 41.45; place(t0, ch=((.03, -.5, 1.38), (0, 0, 180)), mu=((.27, 1.0, .6), (0, 0, 0)))
room(t0, diya=22, at=(-.35, .8, 0), subj=(0, -.2, 1.2), e=1.1, warm=8, cool=5); lightk(t0, moon_e=6, moon_dir=(4, 20))
zoomcam(t0, t1, (.16, 1.95, 1.0), (.02, 0, 1.02), 1.35, (.12, 1.6, 1.05), (.02, 0, 1.15), 1.0, 4)
K(door, 'rotation_euler', t0, (0, 0, 0), 'SINE'); K(door, 'rotation_euler', 40.7, (0, 0, 78 * D2R), 'CONSTANT')
cf.expr(t0, up=-62, lo=72, look=(0, -8), brow=(.3, -14), head=(0, 4, 0)); cf.expr(40.7, up=-62, lo=72, look=(0, -8), head=(0, 4, 0)); cf.expr(40.95, up=-80, lo=80, look=(0, -8), head=(0, 4, 16)); cf.setjaw(t0, 0); cf.setjaw(40.7, 0); cf.setjaw(41.0, .6)
# 18 · two hands
t0, t1 = cut(41.45), 44.45
place(t0, mu=((.0, .95, .6), (0, 0, 70)), da=((.06, 1.42, .62), (0, 0, 150)), chh=((-.12, .42, .72), (-75, 0, 10)), dhg=((.13, 1.07, .57), aim((-.15, -1, -.12), (-1, 0, -.3))))
room(t0, diya=24, at=(.3, 1.2, 0), subj=(0, .95, .75), e=1.0, warm=5, cool=3)
zoomcam(t0, t1, (1.1, .84, .9), (-.02, .84, .84), .64, (1.0, .84, .89), (-.02, .85, .85), .58, 5)
move(CHH, t0, (-.06, .36, .78), (-75, 0, 10)); move(CHH, 42.6, (-.06, .6, .79), (-75, 0, 10))
mf.expr(t0, up=-74, lo=78, look=(-30, 0), brow=(1.6, 18), mouth='worry', head=(-14, 0, 0)); mf.expr(43.2, up=-74, lo=78, look=(-30, 0), brow=(1.6, 18), head=(-14, 0, 0)); mf.expr(43.7, up=-74, lo=78, look=(30, -4), brow=(1.6, 18), head=(16, 0, 0))
df.expr(t0, up=-40, lo=68, look=(10, -6), brow=(1.0, 14), mouth='worry', head=(0, -6, 0))
# 19 · Munna; his eyes catch her light (and the reel loops back to hers)
t0, t1 = cut(44.45), END; place(t0, mu=((0, 1.1, .6), (0, 0, 0))); room(t0, at=(.25, .8, 0), e=.75, warm=2.5, cool=1.5)
zoomcam(t0, t1 + .09, (.04, .58, .8), (.0, 1.1, .775), .36, (.02, .7, .785), (.018, 1.1, .775), .29, 5)
gs = mu_eye.node_tree.nodes[mu_eye['glow_node']]; _b = mu_eye.node_tree.nodes['Principled BSDF']
for _l in list(_b.inputs['Emission Color'].links): mu_eye.node_tree.links.remove(_l)
_b.inputs['Emission Color'].default_value = (*AMB, 1); K(gs.inputs[1], 'default_value', 0, .0001, 'CONSTANT'); K(gs.inputs[1], 'default_value', 46.7, .0001, 'LINEAR'); K(gs.inputs[1], 'default_value', 47.3, 3.0, 'CONSTANT')
mf.expr(t0, up=-70, lo=78, look=(0, 0), brow=(1.4, 16), mouth='flat', head=(0, 0, 0)); mf.blink(45.4, up=-70, lo=78); mf.expr(46.5, up=-60, lo=74, brow=(.8, 10), head=(0, 0, 0)); mf.expr(47.3, up=-50, lo=70, look=(0, 0), brow=(-.4, -12), head=(0, -4, 10))

# inside haze only inside; fog only outside
OUT_SHOTS = [(0, 4.33), (13.36, 15.06), (29.75, 34.95)]
haze = Hh['haze_in']; show([haze, Hh['fog'], Hh['moon_disc']], 0, True)
for _p in Hh['prints']: show(list(_p.children), 0, False)       # the old trail read as puddles
for a, b in ((0, 4.33), (29.75, 34.95)): show([Hh['fog'], Hh['moon_disc']], a, False); show([Hh['fog'], Hh['moon_disc']], b, True)
for a, b in OUT_SHOTS: show([haze], a, False); show([haze], b, True)

# ------------------------------------------------------------------ seal the cuts: whatever was keyed before a cut holds
# until it (the last key before each cut becomes CONSTANT), so nothing glides toward the next shot's values
def seal_cuts():
    frames = sorted(core.F(t) for t in CUTS if t > 0)
    ids = list(bpy.data.objects) + list(bpy.data.lights) + list(bpy.data.cameras) + [sc]
    for idb in ids:
        ad = getattr(idb, 'animation_data', None)
        if not ad or not ad.action: continue
        for fc in core.fcurves_of(ad.action):
            kps = sorted(fc.keyframe_points, key=lambda k: k.co[0])
            for cf in frames:
                before = [k for k in kps if k.co[0] < cf - .01]; after = [k for k in kps if k.co[0] >= cf - .01]
                if before and after: before[-1].interpolation = 'CONSTANT'


seal_cuts()
core.run('out/ulte2_plates', END, cam)
