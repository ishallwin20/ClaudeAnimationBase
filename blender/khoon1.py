# blender/khoon1.py: "ख़ून की गवाह · भाग 1" (reel/khoon-1). Every shot is its own small Blender scene, built only when it is asked for, so shots
# render side by side (tools/khoon1_render.sh). Times are reel seconds, following src/scenes/khoon1_vo.js. 24 fps plates.
#   blender -b --factory-startup -P blender/khoon1.py -- --shot=s01 --mid=.1/.5/.9 --pct=30 --out=out/khoon_bl/s01
#   blender -b --factory-startup -P blender/khoon1.py -- --shot=s01 --render            (its plates -> out/khoon1_plates)
import os, sys, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from mathutils import Vector, Matrix
from rk import core, toy, mats, mosquito as mq, ghar, people, bedroom
from rk.core import K, A, box, lathe
from rk.squirrel import every
from rk.macro import NT
V = Vector; D2R = math.pi / 180; DT = 1 / 24; END = 56.4
_s = open(os.path.join(core.ROOT, 'src/scenes/khoon1_vo.js')).read(); LN = json.loads(_s[_s.index('{'):_s.rindex('}') + 1])['lines']
SHOTS = {}
def shot(name, t0, t1):
    def d(fn): SHOTS[name] = (t0, t1, fn); return fn
    return d
def ss(t, a=0., b=1.): x = max(0., min(1., (t - a) / (b - a))); return x * x * (3 - 2 * x)
def mix(a, b, k): return a + (b - a) * k
def keys(t, *k):
    """Eased interpolation through (time, value or tuple) pairs."""
    if t <= k[0][0]: return k[0][1]
    for (a, x), (b, y) in zip(k, k[1:]):
        if t <= b: q = ss(t, a, b); return tuple(mix(i, j, q) for i, j in zip(x, y)) if isinstance(x, (tuple, list)) else mix(x, y, q)
    return k[-1][1]
def beat(t, ts, d=.35): return max([math.exp(-((t - q) / d) * 3) * min(1, (t - q) / .04) if t >= q else 0 for q in ts] + [0])

WARM = (1, .60, .30); COOL = (.42, .62, 1); PALE = (.74, .85, 1); GOLD = (1, .80, .55)
def camw(t, pos, at, width, fstop=None, focus=None, interp='SINE'): d = (V(at) - V(pos)).length; cam(t, pos, at, lens=d * 20.25 / width, fstop=fstop, focus=focus, interp=interp)
def move(t0, t1, p0, a0, w0, p1, a1, w1, f=.35, **k): camw(t0, p0, a0, w0, fstop=f, **k); camw(t1 - DT, p1, a1, w1, **k)
def L(name, loc, at, e, size=1., col=(1, 1, 1), vol=0.): o = toy.area(name, loc, at, e, size=size, col=col); o.data.volume_factor = vol; return o
def sky(c, k=1.): b = core.sc.world.node_tree.nodes['Background']; b.inputs['Color'].default_value = (*c, 1); b.inputs['Strength'].default_value = k
def bokeh(pts, g='bokeh'):
    """Far lights that the lens turns into discs: (x, y, z, r, colour, strength)."""
    for i, (x, y, z, r, c, s) in enumerate(pts): P, F, _ = mq._ell((x, y, z), (r, r, r), 16, 10); o = mq._mesh('bk%d' % i, P, F, mats.emit_mat('bkm%d' % i, c, s), g); o.visible_shadow = False
def table(col=(.13, .080, .055), scale=.045): m = mats.pbr_mat('table', 'Wood066', scale, col, 1.25, 1.3); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .04; return box('table', (0, 6, -.5), (60, 40, 1), m, 'table', part=False)


# ================================================================== 1 · frame 0: the witness
@shot('s01', 0, 2.48)
def s01(t0, t1):
    core.expo(0, .15); sky((.012, .030, .050), .9); table(); m = mq.Mosquito()
    bokeh([(-6, 17, 2.4, .42, (1, .45, .13), 7), (3.0, 20, 4.4, .50, (1, .42, .12), 5), (7.2, 24, 1.8, .5, (.25, .55, 1), 3), (-1.6, 26, 6.8, .5, (.25, .55, 1), 2.4), (-10, 30, 5.6, .7, (1, .5, .2), 3), (5.4, 15, 7.0, .26, (1, .5, .2), 3)])
    L('key', (-2.6, -3.2, 2.0), (0, -.2, .35), 150, 1.4, GOLD); L('rim', (2.4, 2.6, 2.4), (0, .1, .35), 330, 1.0, COOL); L('rim2', (-2.6, 2.2, 1.0), (0, .1, .35), 130, .8, (.35, .75, .9)); L('eye', (1.0, -3.0, .9), (0, -.3, .33), 34, .5, PALE)
    def f(t): m.pose(t, full=1, glow=1.7 + 1.6 * beat(t, (.12, 1.42, 1.72)), head=keys(t, (0, (-4, -3, -7)), (.55, (-4, -3, -7)), (.85, (-12, 2, 13)), (1.6, (-12, 2, 13)), (1.85, (-8, -4, -10)), (3, (-8, -4, -11))), prob=22, ant=((keys(t, (0, 30), (.8, 16), (1.5, 34), (2.5, 24)), 34), (keys(t, (0, 24), (.8, 36), (1.6, 20), (2.5, 30)), keys(t, (0, 38), (1.5, 22), (2.5, 34)))), rot=(-5, keys(t, (.5, 0), (.85, 3), (1.6, 3), (1.9, -2)), 0))
    every(f); move(t0, t1, (-1.25, -2.30, .40), (.03, -.16, .245), .86, (-.95, -2.2, .46), (.01, -.22, .255), .68, .42)
    camw(t0, (-1.25, -2.30, .40), (.03, -.16, .245), .86, fstop=.42, focus=2.36); camw(t1 - DT, (-.95, -2.2, .46), (.01, -.22, .255), .68, fstop=.42, focus=2.12)


# 2 · along her body to the belly: she pats it
@shot('s02', 2.48, 5.40)
def s02(t0, t1):
    core.expo(0, .15); sky((.012, .030, .050), .9); table(); m = mq.Mosquito(); bokeh([(16, -7, 2.8, .5, (1, .45, .13), 6), (19, 3, 5.2, .6, (1, .45, .13), 5), (24, 9, 2.4, .6, (.25, .55, 1), 3), (17, 7, 7.4, .4, (.25, .55, 1), 3)])
    L('key', (-3.0, -1.6, 2.2), (0, .3, .35), 100, 1.2, GOLD); L('rim', (2.4, 1.9, 2.0), (0, .3, .35), 300, 1.0, COOL); L('back', (1.6, .4, .25), (0, .35, .3), 40, .5, (1, .25, .15))
    def f(t):
        p = [V((-.155, .46, .37)), V((-.40, .20, .10))]; k = keys(t, (3.95, 0.), (4.25, 1.), (4.42, .75), (4.56, 1.), (4.72, .75), (4.86, 1.), (5.4, 1.)); q = p[1].lerp(p[0], k); m.pose(t, full=1, glow=1.35 + 1.9 * beat(t, (2.6, 3.35, 4.25, 4.56, 4.86), .5), feet={'mR': q} if t > 3.9 else {}, head=(keys(t, (3.6, 0), (4.1, -34)), 4, 0), prob=16, abd=keys(t, (2.5, 0), (4.2, 3)))
    every(f); camw(t0, (-2.35, -1.25, .62), (-.02, -.12, .37), .80, fstop=.40); camw(3.55, (-2.5, .35, .52), (-.02, .33, .345), .80); camw(t1 - DT, (-2.3, .85, .46), (-.02, .38, .345), .66)


# 4a · she lands on the warm hand
def hand_set(vein=1.):
    core.expo(0, .2); sky((.010, .026, .050), .9); S = ghar.Skin(vein=vein); bokeh([(-9, 22, 5.0, .7, (1, .45, .13), 6), (4, 26, 3.0, .8, (1, .42, .12), 3.5), (10, 28, 7.4, .8, (.25, .55, 1), 2.4)]); m = mq.Mosquito()
    L('key', (-6.5, 5.5, 2.6), (0, 0, .2), 1350, 1.6, (1, .74, .52)); L('rim', (5.5, 6.5, 4.5), (0, 0, .3), 620, 2.2, COOL); L('fill', (-2, -6, 4.5), (0, 0, .2), 160, 3, (.55, .70, 1)); return S, m
@shot('s04a', 8.56, 10.28)
def s04a(t0, t1):
    S, m = hand_set(); z0 = S.z(0, 0) + mq.STAND + .02
    def f(t): q = ss(t, t0 - .5, 9.35); fl = 1 - ss(t, 9.28, 9.5); p = V((mix(3.2, 0, q), mix(3.4, 0, q), z0 + 2.4 * (1 - q) ** 1.3 + .05 * math.sin(t * 9) * fl)); m.pose(t, at=p, rot=(mix(-18, -3, q), 9 * (1 - q) * math.sin(t * 6), mix(-30, 0, q)), fly=fl, full=0, head=keys(t, (9.6, (0, 0, 0)), (9.85, (0, 16, 0)), (10.2, (0, 16, 8))), prob=10, crouch=.05 * beat(t, (9.40,), .3))
    every(f); move(t0, t1, (-3.4, -4.6, 1.15), (.35, .2, .75), 3.3, (-2.9, -3.9, .85), (.0, .0, .42), 2.15, .42)


# 4b · dinner
BX, BY = 0., -.40
@shot('s04b', 10.28, 12.40)
def s04b(t0, t1):
    S, m = hand_set(); z0 = S.z(0, 0) + mq.STAND + .02; last = [None]
    def f(t):
        b = ss(t, 10.42, 10.85); fu = ss(t, 11.0, 12.45) * .95; m.pose(t, at=(0, 0, z0), rot=(9 * b, 0, 0), bite=b, crouch=.055 * b, full=fu, glow=.5 + 1.3 * fu, head=(0, 10 + 8 * b, 0), prob=10, ant=((22, 26), (22, 26)), abd=-5 * fu)
        k = round(b, 2)
        if k != last[0]: last[0] = k; w = m.prob.matrix_world @ V((0, -m.PL * .93, 0)); S.bite(w.x, w.y, k)
    every(f); move(t0, t1, (-3.3, -1.3, .62), (0, .02, .40), 1.75, (-3.0, -.55, .55), (0, .16, .38), 1.38, .36)



# ================================================================== the house by night, and what the hand was doing
def person(name, glb, h, col=None, tone=(.60, .47, .39), age=0., face=False):
    p = people.Person(name, glb, h, g=name); people.soften(p); ghar.skin_tone(p, tone, age)
    if not face: ghar.faceless(p, mul=tone)
    if col:
        for k, o in p.mesh.items():
            if k.startswith('outfit') or 'utfit' in k: people.plain(o, col)
    return p
MAN, WOMAN, TEEN = 'indian_overweight_man_striped_shirt', 'indian_woman_in_saree', 'indian_teenager'
KURTA = (.72, .69, .62); KHAKI = (.30, .215, .105)
def the_killer(name='kil'):
    """The killer: no face, no hair. He is somebody we know, so the picture must not say who."""
    k = person(name, MAN, 1.72, KURTA, (.60, .47, .39), age=1.); ghar.bald(k); return k
def ring(p, side='Right', finger='Ring'):
    """A gold ring with a green stone: on the hand that presses the pillow, and on a dead man's hand in the morning."""
    a, b = p.pos(side + 'Hand' + finger + '1'), p.pos(side + 'Hand' + finger + '2'); c = a.lerp(b, .52); ax = (b - a).normalized(); up = -p.palm(side); up = (up - ax * up.dot(ax)).normalized(); g = mats.principled('ringg', (.86, .56, .16), .28, 1.); q = mats.principled('emer', (.01, .30, .12), .08); th = np.linspace(0, 2 * math.pi, 40); x = ax.cross(up)
    P = np.array([c + (x * math.cos(t_) + up * math.sin(t_)) * .0102 for t_ in th]); A_, F_, _, _ = mq._tube(P, np.full(40, .0016), 10, cap=False); o = mq._mesh('ring', A_, F_, g, p.name); s = mq._ell((0, 0, 0), (.0046, .0056, .0032), 16, 10); st = mq._mesh('stone', [c + up * .0112 + x * v[0] + ax * v[1] + up * v[2] for v in s[0]], s[1], q, p.name); return [o, st]

def night_room(candle=True, bars=1.):
    R = bedroom.room(wall=(.30, .42, .44), floor=(.30, .33, .36)); box('ceil', (0, 0, 2.95), (4.8, 7.8, .1), R['wall'], 'room', part=False); sky((.03, .07, .13), .9); core.expo(0, .95); s = core.Sun(angle=1.2); s(0, 90, 30, 0); s.obj.rotation_euler = (0, math.radians(56), math.radians(8)); s.data.energy = 5.5 * bars; s.data.color = (.45, .66, 1); s.data.animation_data_clear(); return R

class Crime:
    """The bed, the man under the pillow and the man on top of it."""
    def __init__(self, killer=True, victim=True, quilt=True):
        self.B = bedroom.bed(sheet=(.55, .60, .68), wood=(.24, .14, .09)); self.pl = bedroom.cushion('smother', (0, 0, 0), (.66, .44, .17), ghar.cloth('smo', (.40, .45, .46)), 'smother', puff=.62, seed=8); self.pl.location = (0, .66, .86); self.k = self.v = None
        if victim:
            v = self.v = person('vic', MAN, 1.70, KHAKI, (.48, .37, .30)); v.lie((0, -1.02, .635)); v.begin(); v.apply(); bpy.context.view_layer.update()
            if quilt: bedroom.blanket(v.objs(), bedroom.quilt_mat('raz', (.12, .05, .06), (.55, .42, .24), (.05, .12, .14)), y0=-1.0, y1=.12, x=.66)
        if killer: self.k = the_killer(); self.k.at((-.80, .70, 0), 90)
    def pose(self, t, press=1., fight=1.):
        w = math.sin; q = fight; j = .012 * q * (w(t * 23) + .6 * w(t * 37 + 1)); self.pl.location = (.0 + j * .5, .60, .752 + .008 * q * w(t * 19)); self.pl.rotation_euler = (0, .05 * q * w(t * 21), .05 * q * w(t * 13))
        if self.k:
            k = self.k; k.begin(); k.hips((-.68, .64, .86)); k.turn('Spine', (0, 1, 0), .50); k.turn('Spine1', (0, 1, 0), .42); k.turn('Neck', (0, 1, 0), .15); z = .838 + .008 * q * w(t * 19)
            k.arm('Right', (-.16 + j * .4, .50, z), (-.5, .05, 1.5), fingers=(1, .12, -.16), palm=(.10, 0, -1), curl=.16, spread=0); k.arm('Left', (-.13 + j * .4, .74, z), (-.5, 1.25, 1.5), fingers=(1, -.10, -.16), palm=(.10, 0, -1), curl=.16); k.apply()
        if self.v:
            v = self.v; v.begin(); a = q; v.arm('Left', (.47 + .03 * a * w(t * 9), .08 + .05 * a * w(t * 7 + 1), .665 + .02 * a * abs(w(t * 9))), (1.0, .3, .5), fingers=(.55, -.8, -.12 + .2 * a * w(t * 9)), palm=(0, 0, -1), curl=[.16 + .55 * a * (.5 + .5 * w(t * 11 + i * .9)) for i in range(4)], thumb=.1 + .2 * a); v.apply()


# 3 · two in the morning: the fan dies, the light is gone, and she is hungry
@shot('s03', 5.40, 8.56)
def s03(t0, t1):
    R = night_room(); hub = ghar.fan((.55, .55, 2.42), col=(.17, .115, .075)); m = mq.Mosquito(scales=.8); box('moonsky', (3.6, .4, 2.0), (.02, 6, 5), mats.emit_mat('msky', (.10, .22, .42), 1.5), 'sky', part=False).visible_shadow = False; P, F, _ = mq._ell((3.5, .72, 2.22), (.02, .13, .13), 32, 20); mq._mesh('moon', P, F, mats.emit_mat('moonm', (.85, .93, 1), 9), 'sky').visible_shadow = False
    L('mk', (-.7, -1.7, 1.9), (.25, -.75, 1.6), 2.2, .3, GOLD); L('mr', (.9, .0, 2.1), (.25, -.75, 1.6), 9, .4, COOL); L('soft', (-1.6, -1.0, 1.0), (.6, .6, 2.6), 34, 1.5, (.35, .60, .95))
    def f(t):
        u = max(0, 1 - (t - t0) / 2.1); hub.rotation_euler.z = -7.5 * 2.1 / 2.6 * (1 - u ** 2.6); q = ss(t, 5.7, 6.9); g = ss(t, 7.75, 8.62); p = V((1.25, .15, 1.95)).lerp(V((.215, -.80, 1.585)), q) + V((.010 * math.sin(t * 7), 0, .010 * math.sin(t * 9))); p = p.lerp(V((-.16, -1.22, 1.33)), g ** 1.5)
        m.pose(t, at=p, rot=(-10 - 10 * g, 9 * math.sin(t * 5), mix(-62, -34, q)), fly=1, k=.105, full=.0, head=(keys(t, (6.9, 0), (7.2, 16), (7.6, -12), (7.9, 0)), keys(t, (7.0, 6), (7.9, -6)), keys(t, (7.0, 0), (7.3, 12), (7.7, -10), (8.0, 0))), ant=((26 + 10 * math.sin(t * 9), 34), (26 - 10 * math.sin(t * 9), 34)))
    every(f); camw(t0, (-.22, -1.34, 1.36), (.62, .30, 2.02), 2.3, fstop=2.2, focus=1.6); camw(6.9, (-.18, -1.30, 1.37), (.56, .22, 1.93), 2.2, fstop=2.2, focus=.72); camw(7.8, (-.16, -1.28, 1.38), (.52, .18, 1.88), 2.15, fstop=2.2, focus=.70); camw(t1 - DT, (-.14, -1.26, 1.38), (.50, .16, 1.86), 2.1, fstop=2.2, focus=.17)


# 5 · the hand is pressing a pillow
@shot('s05', 12.40, 15.20)
def s05(t0, t1):
    night_room(bars=.8); C = Crime(); m = mq.Mosquito(scales=.7); C.pose(12.4); bpy.context.view_layer.update(); rg = ring(C.k); W0 = C.k.pos('RightHand'); par = [(o, o.matrix_world.copy()) for o in rg]
    core.expo(0, .25); L('key', (.9, .1, 1.75), (0, .66, .9), 9, .22, WARM); L('rim', (-.2, 1.9, 1.7), (0, .66, .9), 22, .5, COOL); L('fill', (-.2, -.8, 1.9), (0, .6, .8), 4, .8, (.45, .65, 1))
    dg = bpy.context.evaluated_depsgraph_get(); hb = C.k.mesh['AvatarBody']
    def f(t):
        C.pose(t); bpy.context.view_layer.update(); k = C.k; w, a, b = k.pos('RightHand'), k.pos('RightHandMiddle1'), k.pos('RightHandIndex1'); n = -k.palm('Right'); p = w.lerp(a, .56).lerp(b, .25); r, hit, no, _ = [None] * 4
        he = hb.evaluated_get(bpy.context.evaluated_depsgraph_get()); Mi = he.matrix_world.inverted(); ok, loc, nn, _i = he.ray_cast(Mi @ (p + n * .06), (Mi.to_3x3() @ -n).normalized()); hit = he.matrix_world @ loc if ok else p + n * .012; no = (he.matrix_world.to_3x3() @ nn).normalized() if ok else n; no = no.lerp(n, .5)
        kk = .0088; m.pose(t, matrix=mq.Mosquito.on(hit, no, (-.75, .35, 0), lift=mq.STAND * kk), k=kk, full=1., glow=3.0, bite=1 - ss(t, 13.0, 13.25), head=(0, keys(t, (12.9, 0), (13.15, -14)), 0), crouch=0)
        d = W0 - w
        for o, M0 in par: o.matrix_world = Matrix.Translation(w - W0) @ M0
        q = ss(t, 12.62, 14.5); wd = .034 * (.84 / .034) ** q; at_ = hit.lerp(V((.20, .40, .70)), ss(q, .15, 1)); dr = V((.55, -.62, .50)).normalized().lerp(V((.52, -.62, .72)).normalized(), q).normalized(); dist = .10 * (1.9 / .10) ** q; cam.obj.location = at_ + dr * dist; cam.tgt.location = at_; cam.data.lens = dist * 20.25 / wd; cam.data.dof.focus_distance = dist; cam.data.dof.aperture_fstop = mix(11, 3.5, q)
    every(f)


# 6 · someone was breathing. Then he was not
@shot('s06', 15.20, 21.10)
def s06(t0, t1):
    night_room(bars=.5); core.expo(0, .15); sky((.03, .07, .13), .6); C = Crime(); L('key', (1.15, -.5, 1.25), (.46, .04, .68), 4.5, .22, WARM); L('rim', (.6, 1.6, 1.4), (.4, .1, .68), 24, .5, COOL); L('wl', (1.2, -.9, .95), (.54, -.15, .65), 2.6, .12, PALE); wm = mats.principled('whis', (.86, .87, .90), .34, .7); cd = mats.principled('cord', (.42, .04, .04), .8)
    # the whistle on its red cord round his wrist: nobody asks, in the morning, where the watchman is
    wh = bpy.data.objects.new('whistle', None); core.coll('w').objects.link(wh); a = lathe('wbody', [(0, -.009), (.0105, -.009), (.0118, -.006), (.0118, .006), (.0105, .009), (0, .009)], wm, 'w', segs=40, part=False); b = box('wmouth', (.016, .0075, 0), (.030, .0085, .015), wm, 'w', bevel=.002, part=False); c = box('wslot', (.004, .0118, 0), (.006, .004, .012), mats.principled('blk', (.01, .01, .01), .9), 'w', part=False)
    for o in (a, b, c): o.parent = wh
    wh.scale = (1.5,) * 3; wh.location = (.545, -.150, .646); zz = -V((.72, -.52, .46)).normalized(); xx = -V((.6, .8, -.10)); xx = (xx - zz * xx.dot(zz)).normalized(); wh.rotation_mode = 'QUATERNION'; wh.rotation_quaternion = Matrix((xx, zz.cross(xx), zz)).transposed().to_quaternion(); cords = [None]
    def f(t):
        fi = 1 - ss(t, 17.7, 18.9); C.pose(t, fight=fi if t < 19 else 0); v = C.v
        if t > 17.6: v.begin(); u = ss(t, 17.8, 19.0); w = math.sin; v.arm('Left', (.47 + .03 * fi * w(t * 9), .08 + .05 * fi * w(t * 7 + 1), .665 + .02 * fi * abs(w(t * 9))), (1.0, .3, .5), fingers=(.55, -.8, -.12 + .2 * fi * w(t * 9)), palm=(0, 0, -1), curl=[mix(.16 + .55 * fi * (.5 + .5 * w(t * 11 + i * .9)), .20 + .05 * i, u) for i in range(4)], thumb=.1 + .2 * fi); v.apply()
        bpy.context.view_layer.update(); h, e = v.pos('LeftHand'), v.pos('LeftForeArm'); ax = (h - e).normalized(); x = ax.cross(V((0, 0, 1))).normalized(); y = x.cross(ax); cc = h - ax * .012; P = [cc + (x * math.cos(q) * .031 + y * math.sin(q) * .024) for q in np.linspace(-1.2, 5.0, 26)]; P += [P[-1].lerp(wh.location, k) + V((0, 0, .010 * math.sin(k * 3.1))) for k in np.linspace(.15, 1, 8)]; A_, F_, _, _ = mq._tube(np.array(P), np.full(len(P), .0016), 7)
        if cords[0] is None: cords[0] = mq._mesh('cord', A_, F_, cd, 'w')
        else: cords[0].data.vertices.foreach_set('co', A_.astype(np.float32).ravel()); cords[0].data.update()
    every(f); camw(t0, (1.36, -.62, 1.00), (.44, .02, .665), .46, fstop=2.2); camw(17.6, (1.28, -.62, .92), (.47, -.03, .66), .36, fstop=2.2); camw(t1 - DT, (1.18, -.62, .86), (.505, -.085, .66), .255, fstop=2.0)


# 7 · every trace wiped away
@shot('s07', 21.10, 23.20)
def s07(t0, t1):
    R = night_room(bars=.5); lathe('st', [(.16, 0), (.17, .03), (.03, .06), (.03, .45), (.27, .47), (.275, .488), (.27, .50), (0, .50)], R['wood'], 'room', loc=(1.2, 1.6, 0), segs=64, part=False); st = mats.principled('steel', (.72, .73, .75), .16, 1.); lathe('glass', [(.026, 0), (.028, .002), (.036, .105), (.0375, .108), (.036, .109), (.027, .006), (0, .006)], st, 'gl', loc=(1.16, 1.50, .50), segs=64, part=False); k = the_killer(); k.at((1.27, 1.04, -.5), 180); lt, fl = ghar.candle((1.17, 1.72, .50), energy=3.2)
    cl = ghar.cloth('rag', (.62, .60, .54)); rag = mq._ell((0, 0, 0), (.040, .036, .050), 110, 80, lambda P: P * (1 + .42 * (ghar._fbm(P[:, :1] + P[:, 1:2] * 2, P[:, 2:], .040, 3) - .5) + .16 * (1 - np.abs(ghar._noise(P[:, :1] * 1.2 + P[:, 2:] * .6, P[:, 1:2] + P[:, 2:] * .4, .022, 5) - .5) * 2) ** 2)); rg = mq._mesh('ragm', rag[0], rag[1], cl, 'rag'); L('rim', (.4, 2.6, 1.3), (1.2, 1.5, .55), 14, .4, COOL); L('key', (.42, 1.42, 1.02), (1.2, 1.46, .56), 9, .3, WARM); rr = [None]
    def f(t):
        w = math.sin; a = (t - t0) * 7.5; z = .560 + .026 * w(a); k.begin(); k.hips((1.27, 1.08, .32)); k.turn('Spine', (-1, 0, 0), .30); k.arm('Right', (1.243, 1.418 + .006 * math.cos(a), z - .004), (1.85, 1.0, .35), fingers=(-.10, .97, .06), palm=(-1, -.10, -.05), curl=(.48, .46, .44, .42), thumb=.30); k.apply(); bpy.context.view_layer.update(); rg.location = sum((k.pos('RightHand' + n) for n in ('Index2', 'Middle2', 'Ring2', 'Middle3', 'Middle1')), V()) / 5 + k.palm('Right') * .022; rg.rotation_euler = (.12 * w(a), .10 * w(a), .4)
        if rr[0] is None: rr[0] = (ring(k), k.pos('RightHand').copy(), None); rr[0] = (rr[0][0], rr[0][1], [o.matrix_world.copy() for o in rr[0][0]])
        for o, M0 in zip(rr[0][0], rr[0][2]): o.matrix_world = Matrix.Translation(k.pos('RightHand') - rr[0][1]) @ M0
    every(f); cam.data.clip_start = .40; move(t0, t1, (.70, 1.02, .73), (1.20, 1.47, .555), .30, (.76, 1.06, .70), (1.195, 1.47, .558), .245, 4.0)


# 8 · the torch passes over the wall, and over her; and she is on it
@shot('s08a', 23.20, 24.98)
def s08a(t0, t1):
    core.expo(0, .5); sky((.030, .075, .130), 1.1); L('moon', (-1.6, -1.8, 1.7), (0, 0, 0), 11, .5, (.40, .62, 1)); wm = mats.pbr_mat('wl', 'PaintedPlaster017', .9, (.42, .56, .55), 1.1, 1.2); box('wall', (0, .05, 0), (4, .1, 4), wm, 'wall', part=False); m = mq.Mosquito(scales=.6); kk = .034; rl = core.point_light('belly', (.09, -.010, .004), .06, (1, .03, .02), .004, 'wall')
    # a calendar and a clock that stopped at two
    pp = mats.principled('pap', (.80, .76, .66), .9); box('cal', (-.31, -.004, .20), (.22, .004, .30), pp, 'wall', part=False); box('calh', (-.31, -.007, .30), (.20, .003, .085), mats.principled('calr', (.62, .08, .06), .8), 'wall', part=False); dk = mats.principled('ink', (.05, .05, .06), .8)
    for i in range(35): box('d%d' % i, (-.39 + (i % 7) * .0268, -.0068, .225 - (i // 7) * .026), (.010, .001, .010), dk, 'wall', part=False)
    s = bpy.data.lights.new('torch', 'SPOT'); so = bpy.data.objects.new('torch', s); core.sc.collection.objects.link(so); s.energy = 190; s.color = (1, .93, .78); s.spot_size = 17 * D2R; s.spot_blend = .22; s.shadow_soft_size = .008; so.location = (.75, -1.55, .30); so.rotation_mode = 'QUATERNION'; s.volume_factor = 0
    def f(t):
        x = keys(t, (t0 - .3, (-.62, .26)), (23.95, (.06, .03)), (24.25, (.10, .00)), (24.98, (.80, .22))); so.rotation_quaternion = (V((x[0], 0, x[1])) - so.location).to_track_quat('-Z', 'Y'); m.pose(t, matrix=mq.Mosquito.on((.09, 0, .02), (0, -1, 0), (-.25, 0, 1), lift=mq.STAND * kk), k=kk, full=1, glow=3.2, head=(0, 0, 0))
    every(f); move(t0, t1, (.02, -1.5, .05), (.0, 0, .06), .74, (.06, -1.3, .02), (.05, 0, .02), .46, 5)
@shot('s08b', 24.98, 26.22)
def s08b(t0, t1):
    core.expo(0, .35); sky((.012, .030, .055), .5); wm = mats.pbr_mat('wl', 'PaintedPlaster017', .055, (.50, .64, .62), 1.1, .8); box('wall', (0, .5, 0), (60, 1, 60), wm, 'wall', part=False); m = mq.Mosquito(); s = bpy.data.lights.new('torch', 'SPOT'); so = bpy.data.objects.new('torch', s); core.sc.collection.objects.link(so); s.energy = 9500; s.color = (1, .92, .74); s.spot_size = 30 * D2R; s.spot_blend = .3; s.shadow_soft_size = .03; so.location = (-7.6, -1.75, -3.2); so.rotation_mode = 'QUATERNION'; so.rotation_quaternion = (V((1.3, 0, .55)) - so.location).to_track_quat('-Z', 'Y'); L('c', (4, -5, 4), (0, 0, 0), 200, 2, COOL); core.point_light('belly', (.05, -.10, -.42), 9, (1, .03, .02), .08, 'wall')
    def f(t): h = keys(t, (25.05, (0, 0, 0)), (25.30, (34, 4, 10)), (25.6, (34, 4, 10)), (25.85, (34, 0, -12))); m.pose(t, matrix=mq.Mosquito.on((0, 0, 0), (0, -1, 0), (.12, 0, 1)), full=1, glow=1.6 + 1.6 * beat(t, (25.25, 25.6)), head=h, prob=14, ant=((30, 30), (30, 30)), buzz=beat(t, (25.3,), .3))
    every(f); camw(t0, (-4.6, -5.2, -.9), (1.1, 0, .35), 4.4, fstop=.8, focus=6.6); camw(25.22, (-3.4, -3.3, -.9), (.36, -.2, .16), 2.35, fstop=.6, focus=4.7); camw(t1 - DT, (-3.2, -3.0, -1.0), (.34, -.2, .14), 2.1, fstop=.6, focus=4.4)


# ================================================================== what her eyes make of us
@shot('see', 90, 91)
def see(t0, t1):
    """The picture in every facet: a man with no face and a torch, leaning in -> out/khoon_bl/see/*.jpg"""
    core.expo(0, .2); sky((.015, .035, .055), 1.); k = the_killer(); k.at((0, 0, 0), 0); L('key', (-.9, -1.4, 2.1), (0, 0, 1.55), 40, .4, WARM); L('rim', (.9, .8, 2.0), (0, 0, 1.5), 60, .5, COOL); tm = mats.emit_mat('to', (1, .9, .7), 16); P, F, _ = mq._ell((0, 0, 0), (.030, .012, .030), 24, 14); to = mq._mesh('torch', P, F, tm, 'to')
    def f(t): u = t - t0; a = ss(u, 0, 1); k.begin(); k.hips((0, 0, .95)); k.turn('Spine', (1, 0, 0), .10 + .34 * a); k.turn('Neck', (0, 1, 0), .30 * math.sin(u * 5)); k.arm('Right', (-.30, -.42 - .15 * a, 1.42), (-.8, .2, 1.1), fingers=(.1, -1, .1), palm=(1, 0, 0), curl=1.1); k.arm('Left', (.27, -.06, .86), (.8, .5, 1.1), fingers=(0, -.2, -1), palm=(-1, 0, 0), curl=.35); k.apply(); bpy.context.view_layer.update(); to.location = k.pos('RightHandMiddle1') + V((.02, -.05, .02))
    every(f); r_ = core.sc.render; r_.resolution_x = r_.resolution_y = 256; r_.resolution_percentage = 100; core.sc.eevee.taa_render_samples = 12; camw(t0, (0, -2.2, 1.55), (0, 0, 1.42), .95, fstop=8); os.makedirs(os.path.join(core.ROOT, 'out/khoon_bl/see'), exist_ok=True)
    for i in range(24): core.sc.frame_set(core.F(t0) + i); r_.filepath = os.path.join(core.ROOT, 'out/khoon_bl/see/%02d.jpg' % i); bpy.ops.render.render(write_still=True)
    print('RENDER DONE'); sys.exit(0)

# 9a · we can't see faces: the same smooth-faced man in every facet of her eye
@shot('s09a', 26.22, 28.62)
def s09a(t0, t1):
    core.expo(0, .25); sky((.012, .030, .050), .8); m = mq.Mosquito(); im = [bpy.data.images.load(os.path.join(core.ROOT, 'out/khoon_bl/see/%02d.jpg' % i)) for i in range(24)]
    L('key', (-2.2, -3.0, 2.2), (0, -.3, .3), 60, .8, GOLD); L('rim', (1.6, 1.0, 2.2), (0, -.25, .3), 160, .8, COOL); L('low', (-1.8, -1.2, -.9), (0, -.3, .3), 26, .6, (.3, .75, .85))
    def f(t): u = (t - t0) / (t1 - t0); m.see(keys(t, (26.3, .0), (26.75, .85), (30, .85)), im[int(min(23, max(0, u * 24)))]); m.pose(t, full=1, glow=1.6, head=(0, 0, 0), breathe=.3)
    f(27.); bpy.context.view_layer.update(); e = m.head.matrix_world @ (V((0, -.058, -.008)) + V((-.030, -.014, .002)) + V((-.050 * .66, -.058 * .72, .066 * .16))); every(f); camw(t0, (-1.25, -1.75, .52), (-.01, -.30, .285), .40, fstop=.30); camw(26.95, (-.98, -1.28, .42), e, .080, fstop=.9); camw(t1 - DT, (-.90, -1.22, .40), e, .048, fstop=.9)

# 9b · only the taste
@shot('s09b', 28.62, 30.62)
def s09b(t0, t1):
    core.expo(0, .2); sky((.012, .030, .050), .9); table(); m = mq.Mosquito(); bokeh([(16, -7, 2.8, .5, (1, .45, .13), 6), (19, 3, 5.2, .6, (1, .45, .13), 5), (17, -2, 7.4, .4, (.25, .55, 1), 3)]); L('key', (-3.0, -2.6, 2.2), (0, -.4, .3), 110, 1.0, GOLD); L('rim', (2.4, 1.2, 1.6), (0, -.5, .25), 260, .9, COOL)
    bm = mats.principled('drop', (.40, .004, .008), .06, coat=1.); b = bm.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (.8, .004, .01, 1); b.inputs['Emission Strength'].default_value = .5; P, F, _ = mq._ell((0, 0, 0), (.034, .034, .040), 40, 28, lambda P: P * np.array([1, 1, 1]) * (1 - .28 * np.clip(P[:, 2:] / .04, 0, 1))); d = mq._mesh('drop', P, F, bm, 'drop')
    def f(t):
        m.pose(t, full=1, glow=1.5, head=keys(t, (28.6, (0, 4, 0)), (29.5, (0, 0, 6)), (30.4, (0, -6, -6))), prob=keys(t, (28.6, 13), (30.2, 6)), rub=ss(t, 29.55, 29.95)); bpy.context.view_layer.update(); w = m.prob.matrix_world @ V((0, -m.PL * 1.0, 0)); g = 1 - ss(t, 29.7, 30.15); s_ = .75 + .25 * ss(t, 28.6, 29.4); d.location = w + V((0, 0, -.030 * s_)); d.scale = (s_ * g + .001, s_ * g + .001, (s_ + .06 * math.sin(t * 11)) * g + .001)
    every(f); move(t0, t1, (-1.8, -2.0, .34), (0, -.80, .165), .50, (-1.85, -1.9, .42), (0, -.58, .24), .80, .36)


# ================================================================== the morning
PLACE = [(WOMAN, 1.58, (-.86, .42), 90, (.46, .45, .42), 'arm'), (MAN, 1.72, (-.90, -.55), 82, (.44, .40, .33), 'neck'), (TEEN, 1.62, (.88, -.55), -96, (.16, .26, .36), 'ankle'), (WOMAN, 1.55, (.86, .40), -90, (.38, .27, .24), 'hand'), (MAN, 1.68, (.02, -1.56), 180, (.27, .30, .29), 'neck')]
class Mourner:
    def __init__(self, i): glb, h, xy, yaw, col, self.where = PLACE[i]; self.i, self.xy, self.yaw = i, xy, yaw; self.p = person('mo%d' % i, glb, h, col, face=False)
    def pose(self, t, scr=0., bow=.42):
        p, y = self.p, self.yaw * D2R; f = V((math.sin(y), -math.cos(y), 0)); s = V((math.cos(y), math.sin(y), 0)); o = V((*self.xy, 0)); w = math.sin; ph = self.i * 1.7; ax = V((0, 0, 1)).cross(f); sob = .012 * w(t * 8 + ph) * (1 - scr)       # s = his left
        p.at(o - V((0, 0, .75)), self.yaw); p.begin(); p.hips(o + V((0, 0, .17)));
        for sd, k in (('Left', 1), ('Right', -1)): p.leg(sd, o + f * (.30 + .05 * k) - s * (.13 * k) + V((0, 0, .06)), o + s * k * 1.2 + f * .5 + V((0, 0, .25)), toe=(-s * k * .8 + f * .5) * .2)
        p.turn('Spine', ax, .10 + bow * .35 + sob); p.turn('Spine1', ax, bow * .4 + sob); p.turn('Neck', ax, bow * .5); q = scr; c = w(t * 31 + ph); kn = lambda k: o + f * .20 + s * k * .22 + V((0, 0, .26))
        la, ra = kn(1), kn(-1); lf, rf, lp, rp = f, f, V((0, 0, -1)), V((0, 0, -1)); lpo, rpo = o + s * .9 + V((0, 0, .5)), o - s * .9 + V((0, 0, .5)); u = V((0, 0, 1))
        if self.where in ('arm', 'hand'): la = la.lerp(o + f * .34 + s * .04 + u * .44, q); lf = f.lerp(-s, .8 * q); d = .10 if self.where == 'arm' else -.01; T_ = o + f * .36 + s * (d + .06) + u * .505 + s * .030 * c * q; ra = ra.lerp(T_ - s * .10 + u * .03, q); rf = f.lerp(s + f * .1 - u * .25, q); rp = V((0, 0, -1))
        elif self.where == 'neck': n_ = p.pos('Neck'); T_ = n_ - s * .085 + u * (.06 + .030 * c * q) - f * .01; ra = ra.lerp(T_ - s * .05 - u * .10 + f * .05, q); rf = f.lerp(u + s * .35 - f * .2, q); rp = V((0, 0, -1)).lerp(s, q)
        elif self.where == 'ankle': T_ = o + f * .33 + s * .05 + u * .13 + f * .032 * c * q; ra = ra.lerp(T_ - f * .08 + u * .08 - s * .06, q); rf = f.lerp(f * .8 - u * .6 + s * .3, q); rp = V((0, 0, -1))
        elif self.where == 'back': n_ = p.pos('Neck'); ra = ra.lerp(n_ - s * .13 + u * .06 - f * .03 + u * .028 * c * q, q); rf = f.lerp(-u * .8 - f * .9 + s * .3, q); rp = V((0, 0, -1)).lerp(-f - u * .3, q); rpo = rpo.lerp(o - s * .5 + f * .6 + u * 1.5, q)
        p.arm('Left', la, lpo, lf, lp, curl=.25); p.arm('Right', ra, rpo, rf, rp, curl=(.25 + .55 * q, .25 + .55 * q, .25 + .6 * q, .25 + .65 * q), thumb=.2 * q); p.apply()

def day(ev=.05, body=True, five=True):
    R = bedroom.room(wall=(.36, .48, .47), floor=(.33, .37, .36), W=4.8, D=7.0); core.expo(0, ev); sky((.45, .62, .68), .42); s = core.Sun(angle=1.6); s.data.energy = 4.2; s.data.color = (1, .84, .62); s.obj.rotation_euler = (math.radians(8), math.radians(46), 0); L('sky', (0, 0, 2.85), (0, 0, 0), 30, 3.2, (.72, .90, 1)); box('chatai', (0, 0, .012), (1.10, 2.4, .024), bedroom.cloth_mat('chat', (.70, .48, .22), 1.6), 'mat', part=False)
    if body:
        b = person('body', MAN, 1.72, KURTA, (.60, .50, .43), age=1.); b.lie((0, -.86, .125), 0); b.begin()
        for sd, k_ in (('Left', 1), ('Right', -1)): b.arm(sd, (k_ * .16, .16, .285), (k_ * .7, .25, .15), fingers=(-k_ * .8, .1, 0), palm=(0, 0, -1), curl=.12)
        b.apply(); bpy.context.view_layer.update(); body_ = people.freeze(b.objs(), 'frozen', 'body', drop=False); fl = box('slab', (0, 0, .02), (3, 3, .01), None, 'slab', part=False); q, top = ghar.drape([fl, body_], ghar.cloth('kafan'), (-.46, .46, -1.06, 1.06)); [setattr(o, 'hide_render', True) for o in b.objs() + [body_, fl]]; [setattr(o, 'hide_viewport', True) for o in b.objs() + [body_, fl]]; rs = random.Random(4)
        P = [(.215 * math.cos(a), .30 + .43 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 62, endpoint=False)] + [(rs.uniform(-.40, .40), rs.uniform(-.98, -.25)) for _ in range(16)] + [(rs.uniform(-.40, .40), rs.uniform(.82, 1.0)) for _ in range(5)]; ghar.gainda([(x, y, top(x, y) + .012) for x, y in P]); lathe('diya', [(0, 0), (.030, .004), (.048, .022), (.050, .026), (.042, .022), (0, .012)], mats.principled('clay', (.46, .20, .10), .8), 'diya', loc=(.0, 1.30, .002), segs=40, part=False); lt, fl_ = ghar.candle((.0, 1.30, -.06), g='dl', energy=3.5)
    return R

# 10 · from the fan: a white sheet and five people round it
@shot('s10', 30.62, 33.68)
def s10(t0, t1):
    day(); M_ = [Mourner(i) for i in range(5)]; hub = ghar.fan((.0, -.62, 2.30), col=(.17, .115, .075)); hub.rotation_euler.z = math.radians(-62); m = mq.Mosquito(scales=.7); L('bl', (.9, -1.2, 2.9), (.1, -.7, 2.35), 5, .3, (1, .92, .8))
    def f(t):
        for x in M_: x.pose(t, 0)
        m.pose(t, at=(.20, -.93, 2.33 + mq.STAND * .13), rot=(4, 0, 205), k=.13, full=1, glow=1.5, head=(keys(t, (31, 0), (31.4, 20), (32.4, 20), (32.8, -18)), 34, 0), prob=16)
    every(f); cam.data.clip_start = .02; move(t0, t1, (.30, -1.62, 2.88), (.02, -.30, .5), 1.75, (.18, -1.30, 2.84), (.0, -.16, .4), 1.95, 5.5, focus=1.9)

# 11 · "heart attack": the dead man's hand, his ring, and a small red bump nobody looks at
@shot('s11', 33.68, 35.28)
def s11(t0, t1):
    day(body=False); b = person('body', MAN, 1.72, KURTA, (.58, .52, .47), age=1.); b.lie((0, -.86, .125), 0); b.begin(); b.arm('Right', (-.40, .10, .085), (-.8, .3, .1), fingers=(-.10, -1, -.06), palm=(0, 0, -1), curl=.14); b.apply(); bpy.context.view_layer.update(); ring(b); slab = box('slab', (0, 0, .026), (1.6, 2.6, .01), ghar.cloth('kafan'), 'slab', part=False); q, top = ghar.drape([slab] + b.objs(), ghar.cloth('kafan2'), (-.30, .50, -1.06, 1.06))
    w, a, i_ = b.pos('RightHand'), b.pos('RightHandMiddle1'), b.pos('RightHandIndex1'); n = -b.palm('Right'); p = w.lerp(a, .56).lerp(i_, .25); dg = bpy.context.evaluated_depsgraph_get(); he = b.mesh['AvatarBody'].evaluated_get(dg); Mi = he.matrix_world.inverted(); ok, loc, nn, _i = he.ray_cast(Mi @ (p + n * .06), (Mi.to_3x3() @ -n).normalized()); hit = he.matrix_world @ loc if ok else p + n * .012
    bp = mats.principled('bump', (.50, .105, .075), .5); bp.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .3; P, F, _ = mq._ell((0, 0, 0), (.0058, .0058, .0030), 28, 18); o = mq._mesh('bump', P, F, bp, 'body'); o.location = hit; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = n.to_track_quat('Z', 'Y'); rs = random.Random(3); ghar.gainda([(rs.uniform(-.62, -.36), rs.uniform(-.28, .22), .048) for _ in range(9)] + [(-.30, .02, .16), (-.27, -.10, .15)]); ms = [Mourner(0)]
    def f(t): [x.pose(t, 0) for x in ms]
    every(f); move(t0, t1, (-.62, -.52, .42), tuple(p + V((.0, -.015, 0))), .33, (-.58, -.44, .36), tuple(p + V((.0, -.012, 0))), .24, 4)


def edge(ev=.2):
    """The rim of the fan's blade, by day, with the room far below."""
    core.expo(0, ev); sky((.13, .24, .26), .85); m = mats.principled('blade', (.25, .20, .13), .60); box('bl', (0, 14, -.4), (90, 30, .8), m, 'bl', part=False); rs = random.Random(5); bokeh([(-6, 26, 5, 1.1, (.95, .92, .80), 1.6), (5, 30, 8, 1.4, (.80, .92, .95), 1.3), (11, 34, 3.5, 1.2, (1, .62, .2), 1.5), (-12, 32, 9.5, 1.2, (.7, .9, .9), 1.0)]); L('key', (-2.8, -3.0, 2.6), (0, -.1, .35), 170, 1.6, (1, .94, .84)); L('rim', (2.4, 2.8, 2.6), (0, .1, .4), 330, 1.2, (.85, .95, 1)); return mq.Mosquito()

# 12 · she screams
@shot('s12', 35.28, 37.32)
def s12(t0, t1):
    m = edge()
    def f(t): q = ss(t, 36.15, 36.35); y = q * (1 + .25 * math.sin(t * 47)); m.pose(t, full=1, glow=1.5 + q, head=(6 * math.sin(t * 9) * q, keys(t, (35.4, 8), (36.1, 10), (36.3, -16)), 9 * math.sin(t * 13) * q), prob=keys(t, (36.1, 24), (36.3, -4)) + 9 * q * math.sin(t * 44), ant=((24 + 14 * y, 30 + 18 * y), (24 + 14 * y, 30 + 18 * y)), buzz=q, rot=(-8 * q, 0, 0), feet={'fR': (-.30 - .05 * q, -.46, .30 * q + .06 * q * math.sin(t * 39)), 'fL': (.30 + .05 * q, -.46, .30 * q + .06 * q * math.sin(t * 41))} if q > .01 else {})
    every(f); camw(t0, (-.75, -2.7, .46), (.0, -.12, .30), 1.25, fstop=.5); camw(36.1, (-.65, -2.6, .46), (.0, -.14, .30), 1.15, fstop=.5); camw(36.4, (-.35, -1.95, .34), (.0, -.24, .31), .76, fstop=.5); camw(t1 - DT, (-.28, -1.8, .32), (.0, -.24, .31), .66, fstop=.5)

# 13 · what they heard
CLAP = 38.20
@shot('s13', 37.32, 39.12)
def s13(t0, t1):
    bedroom.room(wall=(.34, .46, .45), floor=(.33, .37, .36)); core.expo(0, .1); sky((.45, .62, .68), .5); L('key', (-1.0, -1.4, 2.2), (0, 0, 1.4), 60, .7, (1, .93, .82)); L('rim', (1.2, 1.0, 2.2), (0, 0, 1.4), 60, .8, (.8, .92, 1)); k = person('cl', MAN, 1.72, (.44, .40, .33)); k.at((0, .30, 0), 0); m = mq.Mosquito(scales=.7); C = V((0, -.16, 1.42))
    def f(t):
        q = ss(t, 37.5, 37.95); sl = max(0, min(1, (t - 38.06) / (CLAP - 38.06))) ** 2; x = mix(.17, .30, q) * (1 - sl) + .016 * sl + .010 * beat(t, (CLAP,), .2); k.begin(); k.hips((0, .30, .95)); k.turn('Spine', (1, 0, 0), .16 + .10 * sl); k.turn('Neck', (1, 0, 0), .10)
        for sd, s_ in (('Left', 1), ('Right', -1)): k.arm(sd, C + V((s_ * x, .085, -.085)), V((s_ * .9, .4, 1.0)), fingers=(-s_ * .10 * (1 - sl), -.62, .80), palm=(-s_, 0, 0), curl=.10 - .06 * sl)
        k.apply(); u = ss(t, 38.02, 38.17); m.pose(t, at=C + V((.012 * math.sin(t * 7), -.06, .012 * math.sin(t * 11) + .75 * u)), rot=(-10, 8 * math.sin(t * 5), 20 * math.sin(t * 3)), fly=1, full=1, glow=2.4, k=.115, head=(0, 6, 0))
    every(f); move(t0, t1, (.02, -1.0, 1.34), (0, -.16, 1.415), .36, (.0, -.86, 1.32), (0, -.16, 1.415), .31, 4, focus=.76)


# 14 · the detective
@shot('s14a', 39.12, 40.16)
def s14a(t0, t1):
    m = edge()
    def f(t): m.pose(t, full=1, glow=1.6, rub=ss(t, 39.3, 39.6), head=keys(t, (39.2, (0, 4, 0)), (39.5, (-14, 0, 12)), (40.2, (-14, 0, 14))), prob=20, ant=((26, 30), (26, 30)))
    every(f); move(t0, t1, (-1.6, -2.5, .52), (.0, -.10, .31), 1.25, (-1.5, -2.35, .50), (.0, -.12, .31), 1.12, .5)
@shot('s14b', 40.16, 41.62)
def s14b(t0, t1):
    core.expo(0, .25); sky((.13, .24, .26), .9); S = ghar.Skin(vein=.8, hairs=80); L('key', (-7, 1.5, 4.2), (0, 0, .3), 1700, 1.6, (1, .90, .76)); L('rim', (6, 6, 5), (0, 0, .3), 700, 2.4, (.8, .94, 1)); bokeh([(-5, 26, 7, 1.2, (.9, .95, .9), 1.4), (8, 28, 5, 1.2, (1, .7, .3), 1.2)]); pr = [-1]
    def f(t):
        k = round(.25 + .75 * ss(t, 40.2, 41.45) + .05 * math.sin(t * 9), 2)
        if k != pr[0]: pr[0] = k; S.welt(0, 0, k, 1.9, .85)
    every(f); move(t0, t1, (-3.6, -6.2, 3.1), (0, 0, .25), 5.6, (-3.0, -5.2, 2.5), (0, 0, .35), 4.0, .5)
@shot('s14c', 41.62, 43.62)
def s14c(t0, t1):
    m = edge()
    def f(t): m.pose(t, full=1, glow=1.6 + 1.2 * beat(t, (43.0,)), rub=1 - ss(t, 42.9, 43.1), head=keys(t, (41.7, (10, 0, -10)), (42.6, (10, 0, -12)), (42.9, (-6, -4, 14)), (43.6, (-6, -4, 16))), prob=18, ant=((keys(t, (42.6, 30), (42.9, 16)), 30), (keys(t, (42.6, 22), (42.9, 36)), 30)))
    every(f); move(t0, t1, (-.95, -2.1, .44), (.02, -.24, .30), .92, (-.75, -1.95, .42), (.01, -.26, .30), .74, .45)


# 15-16 · she looks down
def ring_of_five(t0, t1, scr, cams, only=None):
    day(body=True); M_ = [Mourner(i) for i in range(5) if only is None or i in only]
    def f(t): [x.pose(t, scr(x.i, t)) for x in M_]
    every(f); cams()
@shot('s15', 43.62, 44.70)
def s15(t0, t1): ring_of_five(t0, t1, lambda i, t: 0, lambda: move(t0, t1, (.10, -.75, 2.86), (.0, -.28, .3), 2.25, (.04, -.62, 2.5), (.0, -.28, .3), 2.0, 6))
@shot('s16a', 44.70, 45.20)
def s16a(t0, t1): ring_of_five(t0, t1, lambda i, t: 1, lambda: move(t0, t1, (-.16, .95, .95), (-.58, .46, .50), .42, (-.20, .90, .92), (-.58, .46, .50), .38, 3.5), (0,))
@shot('s16b', 45.20, 45.70)
def s16b(t0, t1): ring_of_five(t0, t1, lambda i, t: 1, lambda: move(t0, t1, (-.30, -1.42, 1.02), (-.80, -.66, .74), .40, (-.33, -1.37, 1.00), (-.80, -.66, .74), .36, 3.5), (1,))
@shot('s16c', 45.70, 46.12)
def s16c(t0, t1): ring_of_five(t0, t1, lambda i, t: 1, lambda: move(t0, t1, (.20, -.12, .92), (.56, .38, .50), .40, (.24, -.08, .90), (.56, .38, .50), .36, 3.5), (3,))
@shot('s16d', 46.12, 48.46)
def s16d(t0, t1): ring_of_five(t0, t1, lambda i, t: 1, lambda: move(t0, t1, (.02, -.62, 2.5), (.0, -.30, .3), 1.85, (.0, -.55, 2.85), (.0, -.30, .3), 2.25, 6))


# 17 · somebody picks up the racket
CLICK = 50.22
@shot('s17', 48.46, 50.94)
def s17(t0, t1):
    bedroom.room(wall=(.16, .25, .27), floor=(.24, .28, .28)); core.expo(0, .3); sky((.20, .30, .36), .5); L('key', (1.3, -.7, 1.9), (0, .1, 1.3), 13, .5, (1, .86, .68)); L('rim', (-1.0, 1.4, 2.1), (0, .2, 1.4), 75, .6, (.55, .80, 1)); L('rim2', (1.1, 1.3, 1.9), (0, .2, 1.4), 30, .5, (.55, .80, 1)); k = person('rk', TEEN, 1.66, (.24, .30, .38)); k.at((0, .28, 0), 0); R = ghar.racket(); R.root.rotation_mode = 'QUATERNION'; bl = core.point_light('blu', (0, .02, 1.42), 0, (.40, .58, 1), .06, 'racket')
    def f(t):
        q = ss(t, 48.60, 49.75); w = V((-.14, -.04, mix(.66, 1.045, q) + .003 * math.sin(t * 6))); T_ = Matrix.Rotation(mix(-.62, .07, q), 3, 'Y'); fi, pn = T_ @ V((.70, -.71, 0)), T_ @ V((.71, .70, 0)); k.begin(); k.hips((0, .28, .92)); k.turn('Neck', (1, 0, 0), .10 + .06 * q); k.arm('Right', w, V((-.8, .5, .6)), fingers=fi, palm=pn, curl=(1.25, 1.3, 1.32, 1.35), thumb=.55); k.arm('Left', (.26, .24, .86), (.6, .8, 1.1), (0, -.2, -1), (-1, 0, 0), curl=.3); k.apply()
        R.hold(k); on = t >= CLICK; R.led.default_value = 14 if on else 0; e = (1.5 * math.exp(-(t - CLICK) * 5) + .6) if on else 0; R.arc(t, e); bl.data.energy = 2.2 * e * (.55 + .45 * random.Random(int(t * 24)).random())
    every(f); camw(t0, (.14, -1.10, .92), (-.04, -.02, .98), .54, fstop=3.2, focus=1.05); camw(49.8, (.02, -1.02, 1.24), (-.03, -.05, 1.33), .44, fstop=3.2, focus=.97); camw(t1 - DT, (.0, -.94, 1.30), (-.02, -.05, 1.38), .37, fstop=3.2, focus=.88)

# 18 · it comes for her
@shot('s18', 50.94, 52.40)
def s18(t0, t1):
    bedroom.room(wall=(.16, .24, .28), floor=(.20, .25, .26)); core.expo(0, .35); sky((.14, .22, .30), .5); L('mk', (-.5, -1.1, 1.9), (0, -.5, 1.40), 2.2, .2, (1, .85, .7)); L('key', (1.0, -.6, 2.4), (0, .6, 1.4), 14, .6, (1, .9, .78)); L('rim', (-1.0, 1.6, 2.2), (0, .4, 1.4), 60, .7, (.6, .82, 1)); k = person('rk', TEEN, 1.66, (.24, .30, .38)); R = ghar.racket(); R.root.rotation_mode = 'QUATERNION'; m = mq.Mosquito(scales=.7)
    def f(t):
        a = ss(t, 51.0, 51.55); b = max(0, min(1, (t - 51.70) / .62)) ** 1.7; o = .80 - .92 * b; k.at((.0, o, 0), 0); k.begin(); k.hips((0, o, .92)); k.turn('Spine', (1, 0, 0), -.10 * a + .30 * b); w = V((-.16, o - .32, 1.10)).lerp(V((-.34, o - .16, 1.52)), a).lerp(V((-.07, o - .52, 1.00)), b); T_ = Matrix.Rotation(mix(.04, -.55, a) * (1 - b) + .06 * b, 3, 'Y') @ Matrix.Rotation(-.45 * a * (1 - b) + .18 * b, 3, 'X'); k.arm('Right', w, V((-.9, o + .1, .9)), fingers=T_ @ V((.70, -.71, 0)), palm=T_ @ V((.71, .70, 0)), curl=(1.25, 1.3, 1.32, 1.35), thumb=.55); k.arm('Left', (.30, o - .1, .95), (.7, o + .4, 1.1), (0, -.4, -1), (-1, 0, 0), curl=.3); k.apply()
        R.hold(k); R.led.default_value = 14; R.arc(t, .7 + .8 * b)
        m.pose(t, at=(.035 + .012 * math.sin(t * 8), -.52, 1.375 + .008 * math.sin(t * 10) - .02 * b), rot=(-6, 10 * math.sin(t * 6), 180 + 25 * math.sin(t * 4) * (1 - b)), fly=1, full=1, glow=3.4, k=.050, head=(0, -6, 0))
    every(f); move(t0, t1, (.03, -.98, 1.28), (.02, .3, 1.40), .66, (.02, -.92, 1.28), (.02, .3, 1.42), .60, 4, focus=.45)


# 19 · a hair's breadth away, and time has nearly stopped
@shot('s19', 52.40, 56.40)
def s19(t0, t1):
    core.expo(0, .25); sky((.012, .022, .055), .9); m = mq.Mosquito(); wm = mats.principled('wire', (.55, .58, .64), .30, 1.); O = []; X = .10; Y = -1.02
    for i in range(-7, 8): O.append(core.rod('w%d' % i, (i * .87 + .03, Y, -8), (i * .87 + .03, Y, 9), .050, wm, 'grid', segs=24))
    for i in range(-8, 9): O.append(core.rod('h%d' % i, (-9, Y - .92, i * 2.1 - .95), (9, Y - .92, i * 2.1 - .95), .050, wm, 'grid', segs=24))
    [setattr(p, 'use_smooth', True) for o in O for p in o.data.polygons]; bokeh([(-7, 22, 6, 1.0, (.25, .40, 1), 1.6), (8, 26, 9, 1.2, (.5, .3, 1), 1.2), (4, 24, 1.5, .8, (.3, .5, 1), 1.6)]); am = mats.emit_mat('arc', (.42, .58, 1.), 26); ar = [mq._mesh('a%d' % i, [(0, 0, 0), (0, 0, .001), (.001, 0, 0)], [(0, 1, 2)], am, 'arc') for i in range(6)]; [setattr(o, 'visible_shadow', False) for o in ar]; bl = core.point_light('bl', (.1, -1.3, .5), 60, (.40, .56, 1), .3, 'arc'); L('key', (-3, .5, 2.6), (0, 0, .4), 90, 1.2, (.5, .62, 1)); L('rim', (2.4, 2.4, 1.6), (0, .1, .4), 220, 1., (.55, .45, 1)); L('warm', (-2.2, -2.8, -.4), (0, -.1, .4), 26, .8, (1, .72, .5))
    def f(t):
        u = (t - t0) / (t1 - t0); rs = random.Random(int(t * 12)); m.pose(t0 + (t - t0) * .16, at=(0, .10 - .16 * u, .46), rot=(-30, 6 - 10 * u, 6), fly=1, full=1, glow=2.0 + .8 * math.sin(t * 6), head=(0, -14, 8), prob=2, ant=((40, 40), (40, 40))); bpy.context.view_layer.update(); tip = m.prob.matrix_world @ V((0, -m.PL, 0)); bl.data.energy = 40 + 70 * rs.random()
        for i, o in enumerate(ar):
            a = V((rs.choice((-.84, .03, .90)), Y, tip.z + rs.gauss(0, .55))); b = tip if i < 2 else V((a.x + .87 * rs.choice((-1, 1)), Y, a.z + rs.gauss(0, .3))); n = 14; P = np.array([a.lerp(b, q / (n - 1)) + (V((rs.gauss(0, .035), rs.gauss(0, .035), rs.gauss(0, .035))) if 0 < q < n - 1 else V()) for q in range(n)]); A_, F_, _, _ = mq._tube(P, np.full(n, .006 + .006 * rs.random()), 6); nm = bpy.data.meshes.new('arc'); nm.from_pydata([tuple(p) for p in A_], [], [tuple(int(j) for j in q) for q in F_]); nm.materials.append(am); old = o.data; o.data = nm; bpy.data.meshes.remove(old); h = rs.random() < .25; o.hide_render = o.hide_viewport = h
    every(f); move(t0, t1, (-3.6, -2.5, .80), (.02, -.46, .16), 2.35, (-3.3, -2.6, .72), (.02, -.44, .20), 2.0, .55)


def slim(limit):
    """Memory: people from the same GLB share their textures, and no texture is bigger on the GPU than the shot can show."""
    seen = {}
    for im in list(bpy.data.images):
        if im.type != 'IMAGE' or im.source not in ('FILE',) or not im.packed_file: continue
        k = (im.name.split('.')[0], im.packed_file.size, im.colorspace_settings.name)
        if k in seen: im.user_remap(seen[k]); bpy.data.images.remove(im)
        else: seen[k] = im
    bpy.context.preferences.system.gl_texture_limit = 'CLAMP_%d' % limit; print('SLIM', len(seen), 'images', sorted(((im.size[0], im.name) for im in seen.values()), reverse=True)[:6], flush=True)


# ================================================================== the runner
name = A.get('shot')
if not name: T_ = float(A.get('stills', '0').split(',')[0]); name = next(k for k, (a, b, f) in SHOTS.items() if a - 1e-6 <= T_ < b)
t0_, t1_, fn = SHOTS[name]; S_ = core.setup(END, spp=int(A.get('spp', 20))); toy.sc = S_; cam = core.Cam(lens=50, fstop=.4); cam.data.clip_start = .004; S_.eevee.shadow_pool_size = '512'
S_.world = bpy.data.worlds.new('w'); S_.world.use_nodes = True
for k_, v_ in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6)): setattr(S_.eevee, k_, v_)
import time; _t = time.time(); fn(t0_, t1_); slim(1024 if name in ('s10', 's15', 's16d') else 2048); print('BUILT %s %.1fs' % (name, time.time() - _t), flush=True)
if 'mid' in A: A['stills'] = ','.join('%.2f' % (t0_ + (t1_ - t0_ - DT) * float(q)) for q in A['mid'].split('/'))
if 'render' in A: A['frames'] = '%.4f:%.4f' % (t0_, t1_ - DT)
if name[:2] not in ('s0',) or name in ('s03', 's05', 's06', 's07'): people.bake_subsurf()
core.run('out/khoon1_plates', END, cam)
