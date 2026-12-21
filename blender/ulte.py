# blender/ulte.py: "उल्टे पैर" (Backward Feet), a claymation horror reel in Hindi (reel/chudail-ulte-pair). The hut
# (rk/hut.py) and the cast (rk/clay_cast.py: Munna, Dadi, the chudail) are built once; each shot keys where they are,
# their faces, the camera and the lights on the voice's timeline (src/scenes/ulte_vo.js). Rendered at 12 fps, on twos
# like stop-motion: plates out/ulte_plates/p<frame>.jpg with frame = round(t * 12).
#   blender -b --factory-startup -P blender/ulte.py -- --stills=1.5,6 --pct=40 --out=out/ulte_bl/st
#   blender -b --factory-startup -P blender/ulte.py -- --frames=0:96
import os, sys, json, math, wave, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from rk import core, toy, hut, clay_people as cp, clay_cast as cc
from rk.core import K, show, A

core.FPS = 12
D2R = math.pi / 180
src = open(os.path.join(core.ROOT, 'src/scenes/ulte_vo.js')).read()
VO = json.loads(src[src.index('{'):src.rindex('}') + 1])
LN = {k: v for k, v in VO['lines'].items()}
END = 96.0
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


VOWAV = os.path.join(core.ROOT, 'assets/ulte_vo.wav')
ENV = envelope(VOWAV) if os.path.exists(VOWAV) else []
env = lambda t: ENV[min(len(ENV) - 1, max(0, int(round(t * 12))))] if ENV else 0

# ------------------------------------------------------------------ the world
Hh = hut.build()
MU = cc.munna(); DA = cc.dadi(); CH = cc.chudail()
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


# munna's eye glow at the very end (his eyes catch the same pale light as hers)
mu_eye = cc.M['m_eye']
CUTS = []

# ------------------------------------------------------------------ shots
# S1 hook 0 - 3.6: Munna, close, diya-lit from below, eyes down, then up at the door
t0, t1 = 0, 3.6; CUTS.append(t0)
place(t0, mu=((0, 1.1, .6), (0, 0, 0)))
lamp.location = (.2, .82, 0); K(lamp, 'location', t0, (.2, .82, 0), 'CONSTANT')
lightk(t0, diya=22, moon_e=2.5, moon_dir=(14, 22)); ev(t0, .4); fill(t0, WARM, (.5, .7, .5), (0, 1.1, .78), 1.5); fill(t0, BOUNCE, (-.6, .4, 1.0), (0, 1.1, .8), 1.2)
camw(t0, (.07, .58, .8), (.02, 1.1, .77), .36, fstop=2.2); camw(end(t1), (.05, .66, .79), (.02, 1.1, .77), .32)
mf.expr(t0, up=-35, lo=70, look=(-6, -14), brow=(.6, 14), mouth='worry', head=(0, -6, 3))
mf.expr(1.6, up=-35, lo=70, look=(-6, -14), brow=(.6, 14), head=(0, -6, 3))
mf.blink(2.0, up=-35, lo=70, look=(-6, -14))
mf.expr(2.7, up=-62, lo=74, look=(4, 4), brow=(1.2, 16), head=(0, 2, 0))

# S2 knock 3.6 - 9.6: behind Munna, the door ahead; moonlight through the gap and the cracks; three knocks shake it
t0, t1 = 3.6, 9.6; CUTS.append(t0)
place(t0, mu=((.05, 1.25, .6), (0, 0, 0)), da=((.55, 1.75, .5), (0, 0, -30)))
K(lamp, 'location', t0, (.45, 1.0, 0), 'CONSTANT')
lightk(t0, diya=16, moon_e=4, moon_dir=(6, 16)); ev(t0, .5); fill(t0, WARM, (.8, 1.6, .6), (0, 1.2, .7), 2); fill(t0, BOUNCE, (0, .6, 2.2), (0, .3, 0), 0)
camw(t0, (.5, 2.45, .95), (0, 0, .78), 1.7, fstop=4); camw(end(t1), (.42, 2.1, .92), (0, 0, .8), 1.5)
mf.expr(t0, up=-55, lo=72, look=(0, 0), head=(0, 0, 0))
for k, tk in enumerate((8.05, 8.45, 8.85)):
    K(door, 'rotation_euler', tk - .09, (0, 0, 0), 'LINEAR'); K(door, 'rotation_euler', tk, (0, 0, .8 * D2R), 'LINEAR')
    K(door, 'rotation_euler', tk + .09, (0, 0, -.2 * D2R), 'LINEAR'); K(door, 'rotation_euler', tk + .18, (0, 0, 0), 'CONSTANT')
mf.expr(8.0, up=-55, lo=72, head=(0, 0, 0)); mf.expr(8.3, up=-70, lo=76, head=(0, 4, 0))

# S3 maa1 9.6 - 13.5: outside. She stands at the door, her back to us, hair to the waist; fog, moon behind the hut
t0, t1 = 9.6, 13.5; CUTS.append(t0)
place(t0, ch=((.02, -.78, 1.42), (0, 0, 180)))
lightk(t0, moon_e=3.5, moon_dir=(40, 28)); ev(t0, .3); fill(t0, BOUNCE, (-1.5, -2.5, 1.8), (0, -.6, 1.2), 25); fill(t0, WARM, (0, 0, -9), (0, 0, -10), 0)
camw(t0, (-.55, -2.7, 1.15), (0, -.6, 1.2), 1.1, fstop=2.8); camw(end(t1), (-.42, -2.2, 1.18), (0, -.6, 1.22), .95)
cf.expr(t0, up=-30, lo=66, head=(0, 6, 0))

# S4 grab 13.5 - 17.5: Dadi's hand clamps his mouth from behind; her face by his ear
t0, t1 = 13.5, 17.5; CUTS.append(t0)
place(t0, mu=((0, 1.1, .6), (0, 0, 0)), da=((.13, 1.24, .63), (0, 0, -10)),
      dhm=((.075, .965, .675), aim((-1, 0, -.15), (0, 1, 0))))
K(lamp, 'location', t0, (.3, .8, 0), 'CONSTANT')
lightk(t0, diya=22, moon_e=2.5, moon_dir=(14, 22)); ev(t0, .4); fill(t0, WARM, (.5, .7, .5), (0, 1.1, .78), 1.5); fill(t0, BOUNCE, (-.6, .4, 1.0), (0, 1.1, .8), 1.2)
camw(t0, (-.12, .52, .82), (.06, 1.14, .78), .46, fstop=2.4); camw(end(t1), (-.1, .58, .81), (.06, 1.14, .78), .42)
mf.expr(t0, up=-75, lo=78, look=(-14, 0), brow=(1.6, 18), mouth='flat', head=(0, 4, -4))
df.expr(t0, up=-30, lo=68, look=(-25, -4), brow=(-.2, -10), mouth='flat', head=(-18, -4, 6))
mf.blink(16.3, up=-75, lo=78, look=(-14, 0))
move(DH_mouth, t0, (.16, .93, .66), aim((-1, 0, -.15), (0, 1, 0))); move(DH_mouth, t0 + .3, (.075, .965, .675), aim((-1, 0, -.15), (0, 1, 0)))

# S5 dadi1 17.5 - 19.9: Dadi, close: "First... look at her feet"
t0, t1 = 17.5, 19.9; CUTS.append(t0)
place(t0, da=((.13, 1.24, .63), (0, 0, -10)), mu=((0, 1.1, .6), (0, 0, 0)))
camw(t0, (.42, .82, .8), (.13, 1.22, .79), .32, fstop=2.2); camw(end(t1), (.4, .86, .8), (.13, 1.22, .79), .29)
df.expr(t0, up=-48, lo=70, look=(14, -2), brow=(.6, -6), head=(-12, -2, 4))
df.talk(env, LN['dadi1']['a'], LN['dadi1']['end'], k=1.2)
df.expr(19.3, up=-60, lo=72, look=(10, -16), brow=(1.0, -2), head=(-12, -8, 4))

# S6a lore 19.9 - 26.7: the hut from down the lane, the white fog, the woman at the door, small
t0, t1 = 19.9, 26.7; CUTS.append(t0)
place(t0, ch=((.02, -.78, 1.42), (0, 0, 180)))
lightk(t0, moon_e=3.5, moon_dir=(32, 22)); ev(t0, .2); fill(t0, BOUNCE, (0, 0, -9), (0, 0, -10), 0); fill(t0, WARM, (0, 0, -9), (0, 0, -10), 0)
camw(t0, (1.5, -6.4, .75), (0, -.4, 1.2), 3.6, fstop=5.6); camw(end(t1), (1.05, -4.8, .8), (0, -.4, 1.2), 3.0)

# S6b feet 26.7 - 29.5: low along the footprints to the door: every print turned back
t0, t1 = 26.7, 29.5; CUTS.append(t0)
place(t0)
lightk(t0, moon_e=4, moon_dir=(70, 14)); ev(t0, .3)
camw(t0, (.3, -4.1, .34), (0, -1.9, .0), 1.0, fstop=3.5); camw(end(t1), (.22, -3.4, .28), (0, -1.2, .0), .9)

# S7 peek 29.5 - 31.8: Munna on the floor, his cheek on the earth, one eye at the gap under the door
t0, t1 = 29.5, 31.8; CUTS.append(t0)
place(t0, mu=((0, .3, -.085), (0, 0, 0)))
K(lamp, 'location', t0, (.35, .55, 0), 'CONSTANT')
lightk(t0, diya=14, moon_e=4, moon_dir=(4, 12)); ev(t0, .5); fill(t0, WARM, (.6, .8, .4), (0, .2, .1), 1.2); fill(t0, BOUNCE, (0, 0, -9), (0, 0, -10), 0)
camw(t0, (-.2, .09, .06), (.0, .2, .1), .36, fstop=2.4); camw(end(t1), (-.18, .09, .06), (.0, .2, .1), .31)
mf.expr(t0, up=-62, lo=74, look=(0, -8), brow=(1, 12), mouth='flat', head=(0, -6, 0))
mf.blink(30.9, up=-62, lo=74, look=(0, -8))

# S8 POV 31.8 - 37.9: under the door: the moonlit earth, a red hem... two feet, heels toward us
t0, t1 = 31.8, 37.9; CUTS.append(t0)
place(t0, ch=((.0, -.46, 1.42), (0, 0, 180)))
lightk(t0, diya=4, moon_e=4, moon_dir=(24, 20)); ev(t0, .6); fill(t0, BOUNCE, (.3, -1.6, .25), (0, -.62, .06), 6); fill(t0, WARM, (0, 0, -9), (0, 0, -10), 0)
camw(t0, (.02, .24, .045), (.0, -.46, .06), .34, fstop=5); camw(end(t1), (.01, .2, .045), (.0, -.46, .06), .28)

# S9 voice + maa2 37.9 - 45.9: outside, her profile pressed to the door, her lips at the crack
t0, t1 = 37.9, 45.9; CUTS.append(t0)
place(t0, ch=((.06, -.56, 1.36), (0, 0, 180)))
lightk(t0, moon_e=3.2, moon_dir=(75, 24)); ev(t0, .3); fill(t0, BOUNCE, (-.6, -.3, 1.7), (.06, -.6, 1.5), 8)
camw(t0, (-.5, -.33, 1.52), (.05, -.62, 1.5), .46, fstop=2.4); camw(end(t1), (-.42, -.33, 1.52), (.05, -.62, 1.5), .4)
cf.expr(t0, up=-20, lo=64, look=(0, -8), brow=(.4, 10), mouth='flat', head=(0, 14, 0))
cf.talk(env, LN['maa2']['a'], LN['maa2']['end'], k=1.0)
cf.expr(43.6, up=-55, lo=70, look=(-30, -2), brow=(.6, 14), head=(-14, 10, 0))

# S10 remember 45.9 - 50.9: his feet in the tied leather jootis, cords knotted round and round
t0, t1 = 45.9, 50.9; CUTS.append(t0)
place(t0, legs=((.02, .86, 0), (0, 0, 0)), mu=((.0, 1.05, .55), (0, 0, 0)))
K(lamp, 'location', t0, (.28, .62, 0), 'CONSTANT')
lightk(t0, diya=18, moon_e=3, moon_dir=(4, 14)); ev(t0, .4); fill(t0, WARM, (.5, .5, .4), (0, .86, .1), 1); fill(t0, BOUNCE, (0, 0, -9), (0, 0, -10), 0)
camw(t0, (.22, .44, .14), (.02, .86, .06), .34, fstop=2.8); camw(end(t1), (.18, .52, .13), (.02, .86, .06), .28)

# S11 bath 50.9 - 55.2: he turns to Dadi; she won't look at him
t0, t1 = 50.9, 55.2; CUTS.append(t0)
place(t0, mu=((-.05, 1.1, .6), (0, 0, 0)), da=((.25, 1.26, .63), (0, 0, -15)))
K(lamp, 'location', t0, (.3, .78, 0), 'CONSTANT')
lightk(t0, diya=22, moon_e=2.5, moon_dir=(14, 22)); ev(t0, .4); fill(t0, WARM, (.5, .7, .5), (0, 1.1, .78), 1.5); fill(t0, BOUNCE, (-.6, .4, 1.0), (0, 1.1, .8), 1.2)
camw(t0, (.02, .48, .82), (.1, 1.18, .8), .6, fstop=2.8); camw(end(t1), (.03, .54, .82), (.1, 1.18, .8), .54)
mf.expr(t0, up=-60, lo=74, look=(0, -10), brow=(.8, 10), mouth='flat', head=(0, -4, 0))
mf.expr(51.8, up=-62, lo=74, look=(26, 2), brow=(1, 14), head=(22, 0, 0))
df.expr(t0, up=-30, lo=66, look=(-10, -14), brow=(.4, 10), mouth='frown', head=(-10, -6, 0))
df.expr(52.4, up=-15, lo=64, look=(30, -20), brow=(.8, 14), head=(20, -12, 4))

# S12 untie 55.2 - 58.2: his fingers pull the knot; Dadi's hand snaps round his wrist
t0, t1 = 55.2, 58.2; CUTS.append(t0)
place(t0, legs=((.02, .86, 0), (0, 0, 0)), mhr=((.07, .8, .16), (-60, 0, 150)), mhl=((-.06, .8, .17), (-60, 0, -150)),
      dhg=((.4, .95, .3), (0, -70, 0)))
lightk(t0, diya=18, moon_e=3, moon_dir=(4, 14)); ev(t0, .4); fill(t0, WARM, (.5, .5, .4), (0, .86, .1), 1)
camw(t0, (.36, .46, .32), (.05, .84, .1), .44, fstop=3.2); camw(end(t1), (.32, .5, .3), (.05, .84, .1), .4)
move(MH['r'], t0, (.07, .8, .16)); move(MH['r'], 56.4, (.09, .82, .13)); move(MH['r'], 57.0, (.11, .8, .17))
move(DH_grip, t0, (.4, .95, .3), (0, -70, 0)); move(DH_grip, 57.05, (.4, .95, .3), (0, -70, 0)); move(DH_grip, 57.35, (.16, .84, .21), (0, -70, 0))

# S13 lamp 58.2 - 60: the diya comes down to the foot
t0, t1 = 58.2, 60.0; CUTS.append(t0)
place(t0, legs=((.02, .86, 0), (0, 0, 0)))
lightk(t0, diya=18, moon_e=3); ev(t0, .4)
K(lamp, 'location', t0, (.2, .72, .3), 'SINE'); K(lamp, 'location', 59.6, (.2, .74, .02), 'SINE')
camw(t0, (.34, .3, .22), (.05, .82, .12), .46, fstop=3.2); camw(end(t1), (.3, .34, .18), (.05, .84, .08), .4)

# S14 reveal 60 - 63: the jooti is off: the heel in front, the toes pointing back
t0, t1 = 60.0, 63.0; CUTS.append(t0)
place(t0, legs=((.02, .86, 0), (0, 0, 0)))
K(lamp, 'location', t0, (.21, .76, 0), 'CONSTANT')
show([LEGS['jooti'][1]] + LEGS['cords'][1], 0, True); show([LEGS['jooti'][1]] + LEGS['cords'][1], t0, False)
lightk(t0, diya=24, moon_e=3); ev(t0, .4)
camw(t0, (.32, .6, .12), (.08, .88, .04), .3, fstop=2.8); camw(end(t1), (.27, .64, .1), (.08, .88, .04), .25)

# S15 maa3 63 - 70: outside, her face full on, the eyes lit pale, kohl running down
t0, t1 = 63.0, 70.0; CUTS.append(t0)
place(t0, ch=((.0, -.95, 1.42), (0, 0, 180)))
lightk(t0, moon_e=3.0, moon_dir=(40, 26)); ev(t0, .3); fill(t0, BOUNCE, (.35, -.4, 1.75), (0, -.95, 1.55), 8); fill(t0, WARM, (0, 0, -9), (0, 0, -10), 0)
camw(t0, (.05, -.42, 1.54), (.0, -.95, 1.55), .34, fstop=2.2); camw(end(t1), (.04, -.5, 1.54), (.0, -.95, 1.55), .3)
cf.expr(t0, up=-35, lo=66, look=(0, 0), brow=(1.0, 16), mouth='flat', head=(0, 0, 0))
cf.talk(env, LN['maa3']['a'], LN['maa3']['end'], k=1.0)
for o in cf.tears:
    K(o, 'hide_render', 64.5, True); K(o, 'hide_render', 65.0, False); K(o, 'hide_render', 70.0, True)

# S16 dadi3 70 - 74.3: Dadi, a tear: "I raised you human, ten years"
t0, t1 = 70.0, 74.3; CUTS.append(t0)
place(t0, da=((.13, 1.24, .63), (0, 0, -10)))
K(lamp, 'location', t0, (.3, .9, 0), 'CONSTANT')
lightk(t0, diya=22, moon_e=2.5, moon_dir=(14, 22)); ev(t0, .4); fill(t0, WARM, (.5, .7, .5), (.1, 1.2, .78), 1.5); fill(t0, BOUNCE, (-.6, .4, 1.0), (.1, 1.2, .8), 1.2)
camw(t0, (.34, .74, .8), (.12, 1.22, .8), .32, fstop=2.2); camw(end(t1), (.32, .8, .8), (.12, 1.22, .8), .29)
df.expr(t0, up=-30, lo=64, look=(10, -4), brow=(1.2, 16), mouth='worry', head=(-10, -4, 6))
df.talk(env, LN['dadi3']['a'], LN['dadi3']['end'], k=1.1)
tr = df.tears[0]
K(tr, 'hide_render', 70.4, False); K(tr, 'hide_render', 74.3, True)

# S17 latch 74.3 - 78.3: the bolt slides back by itself; the door swings in; moonlight floods the floor
t0, t1 = 74.3, 78.3; CUTS.append(t0)
place(t0)
lightk(t0, diya=16, moon_e=4, moon_dir=(4, 18)); ev(t0, .5); fill(t0, WARM, (.9, .7, 1.3), (.36, .08, 1.12), 2); fill(t0, BOUNCE, (0, 0, -9), (0, 0, -10), 0)
camw(t0, (.8, .6, 1.18), (.36, .08, 1.12), .34, fstop=3.5); camw(76.9, (.78, .58, 1.17), (.34, .08, 1.12), .31)
camw(77.0, (.95, 2.0, 1.0), (0, 0, .9), 1.5, fstop=4, interp='CONSTANT'); camw(end(t1), (.88, 1.85, .98), (0, 0, .9), 1.35)
K(bolt, 'location', 75.1, (0, 0, 0), 'SINE'); K(bolt, 'location', 75.9, (-.07, 0, 0), 'LINEAR'); K(bolt, 'location', 76.2, (-.065, 0, 0), 'SINE')
K(bolt, 'location', 76.6, (-.13, 0, 0), 'CONSTANT')
K(door, 'rotation_euler', 77.0, (0, 0, 0), 'SINE'); K(door, 'rotation_euler', 78.25, (0, 0, -32 * D2R), 'CONSTANT')

# S18 hands 78.3 - 86: from the side: the open door (left), Munna between, Dadi (right). Her pale hand reaches in;
# Dadi's hand holds his wrist
t0, t1 = 78.3, 86.0; CUTS.append(t0)
place(t0, mu=((.0, .95, .6), (0, 0, 70)), da=((.06, 1.42, .62), (0, 0, 150)),
      chh=((-.12, .42, .72), (-75, 0, 10)), dhg=((.07, 1.15, .44), (90, 0, 0)))
K(lamp, 'location', t0, (.3, 1.2, 0), 'CONSTANT')
lightk(t0, diya=16, moon_e=4, moon_dir=(4, 18)); ev(t0, .5); fill(t0, WARM, (.6, 1.4, .6), (0, .95, .75), 1.5)
camw(t0, (1.0, .9, .82), (-.04, .74, .74), .6, fstop=3.2); camw(end(t1), (.88, .9, .8), (-.04, .74, .74), .52)
move(CHH, t0, (-.12, .2, .72), (-75, 0, 10)); move(CHH, 80.4, (-.12, .48, .73), (-75, 0, 10))
mf.expr(t0, up=-70, lo=76, look=(-30, 0), brow=(1.4, 16), mouth='worry', head=(-14, 0, 0))
mf.expr(81.0, up=-70, lo=76, look=(30, -4), brow=(1.4, 16), head=(14, 0, 0))
mf.expr(83.2, up=-62, lo=74, look=(0, -12), brow=(1.2, 18), head=(0, -6, 0))
df.expr(t0, up=-40, lo=68, look=(10, -6), brow=(1.0, 14), mouth='worry', head=(0, -6, 0))

# S19 follow + end 86 - 96: Munna, close, half warm and half moon; at the last words his eyes catch the pale light
t0, t1 = 86.0, END; CUTS.append(t0)
place(t0, mu=((0, 1.1, .6), (0, 0, 0)))
K(lamp, 'location', t0, (.25, .8, 0), 'CONSTANT')
lightk(t0, diya=18, moon_e=4, moon_dir=(-8, 16)); ev(t0, .4); fill(t0, WARM, (.5, .7, .5), (0, 1.1, .78), 1.5); fill(t0, BOUNCE, (-.5, .35, .9), (0, 1.1, .78), 3)
gs = mu_eye.node_tree.nodes[mu_eye['glow_node']]; _b = mu_eye.node_tree.nodes['Principled BSDF']
for _l in list(_b.inputs['Emission Color'].links): mu_eye.node_tree.links.remove(_l)
_b.inputs['Emission Color'].default_value = (.72, .93, 1, 1); K(gs.inputs[1], 'default_value', 0, .0001, 'CONSTANT'); K(gs.inputs[1], 'default_value', 92.6, .0001, 'LINEAR'); K(gs.inputs[1], 'default_value', 93.6, 3.0, 'CONSTANT')
camw(t0, (.04, .58, .8), (.02, 1.1, .78), .36, fstop=2.2); camw(end(t1), (.03, .72, .79), (.02, 1.1, .78), .28)
mf.expr(t0, up=-62, lo=74, look=(0, 0), brow=(1.0, 14), mouth='flat', head=(0, 0, 0))
mf.blink(89.2); mf.expr(91.5, up=-62, lo=74, look=(0, 0), brow=(.4, 8), head=(0, -4, 0))
mf.expr(93.0, up=-40, lo=70, look=(0, -2), brow=(-.3, -6), head=(0, -8, 0))

# ------------------------------------------------------------------ per-shot defaults: hide what a shot doesn't need
# the inside haze only inside; the fog only outside shots
OUT_SHOTS = [(9.6, 13.5), (19.9, 29.5), (37.9, 45.9), (63.0, 70.0)]
haze, fog = Hh['haze_in'], Hh['fog']
show([haze, fog], 0, True)
for a, b in OUT_SHOTS:
    show([haze], a, False); show([haze], b, True)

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
core.run('out/ulte_plates', END, cam)
