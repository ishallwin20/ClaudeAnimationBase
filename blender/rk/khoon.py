# rk/khoon.py: the sets and people of the series "ख़ून की गवाह" (first built for reel/khoon-1, shared from part 2 on). Metres, except the macro sets.
#   ss mix keys beat               easing; camw(t, pos, at, width) frames by the width seen at `at`; move() a two-key camera; L() an area light; bokeh(); sky()
#   person(name, glb, h, col)      a faceless GLB person; the_killer(): no hair either; ring(p): the gold ring with the green stone
#   night_room() Crime()           the bedroom at two in the morning, the bed, the man under the pillow and the man on top of it
#   day(dark=) Mourner(i)          the morning: a shrouded body, marigolds, five mourners round it (PLACE); dark= the same room as a mosquito senses it
#   lineup(lit) stand()            a police line-up in her imagination: a wall with height marks, a lamp over each of the five (SUSPECTS)
#   edge()                         the rim of the fan's blade by day; skin_set(): a patch of somebody's skin under a lamp
#   slim(px)                       share textures between people from one GLB and cap their size on the GPU
# The runner sets khoon.cam. The planted clues are listed in STORYBOARD.md on the series' branches: read them before changing a hand or a head.
import math, os, random
import bpy
import numpy as np
from mathutils import Vector, Matrix
from . import core, toy, mats, mosquito as mq, ghar, people, bedroom
from .core import box, lathe
V = Vector; D2R = math.pi / 180; DT = 1 / 24; cam = None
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


# ------------------------------------------------------------------ the house by night, and what the hand was doing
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


# ------------------------------------------------------------------ the morning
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

def day(ev=.05, body=True, dark=False):
    R = bedroom.room(wall=(.36, .48, .47), floor=(.33, .37, .36), W=4.8, D=7.0); core.expo(0, ev); sky((.020, .050, .105) if dark else (.45, .62, .68), .55 if dark else .42); s = core.Sun(angle=1.6); s.data.energy = 0 if dark else 4.2; s.data.color = (1, .84, .62); s.obj.rotation_euler = (math.radians(8), math.radians(46), 0); L('sky', (0, 0, 2.85), (0, 0, 0), 16 if dark else 30, 3.2, (.20, .42, 1) if dark else (.72, .90, 1)); box('chatai', (0, 0, .012), (1.10, 2.4, .024), bedroom.cloth_mat('chat', (.70, .48, .22), 1.6), 'mat', part=False)
    if body:
        b = person('body', MAN, 1.72, KURTA, (.60, .50, .43), age=1.); b.lie((0, -.86, .125), 0); b.begin()
        for sd, k_ in (('Left', 1), ('Right', -1)): b.arm(sd, (k_ * .16, .16, .285), (k_ * .7, .25, .15), fingers=(-k_ * .8, .1, 0), palm=(0, 0, -1), curl=.12)
        b.apply(); bpy.context.view_layer.update(); body_ = people.freeze(b.objs(), 'frozen', 'body', drop=False); fl = box('slab', (0, 0, .02), (3, 3, .01), None, 'slab', part=False); q, top = ghar.drape([fl, body_], ghar.cloth('kafan'), (-.46, .46, -1.06, 1.06)); [setattr(o, 'hide_render', True) for o in b.objs() + [body_, fl]]; [setattr(o, 'hide_viewport', True) for o in b.objs() + [body_, fl]]; rs = random.Random(4)
        P = [(.215 * math.cos(a), .30 + .43 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 62, endpoint=False)] + [(rs.uniform(-.40, .40), rs.uniform(-.98, -.25)) for _ in range(16)] + [(rs.uniform(-.40, .40), rs.uniform(.82, 1.0)) for _ in range(5)]; ghar.gainda([(x, y, top(x, y) + .012) for x, y in P]); lathe('diya', [(0, 0), (.030, .004), (.048, .022), (.050, .026), (.042, .022), (0, .012)], mats.principled('clay', (.46, .20, .10), .8), 'diya', loc=(.0, 1.30, .002), segs=40, part=False); lt, fl_ = ghar.candle((.0, 1.30, -.06), g='dl', energy=.6 if dark else 3.5)
    return R

def edge(ev=.2):
    """The rim of the fan's blade, by day, with the room far below."""
    core.expo(0, ev); sky((.13, .24, .26), .85); m = mats.principled('blade', (.25, .20, .13), .60); box('bl', (0, 14, -.4), (90, 30, .8), m, 'bl', part=False); rs = random.Random(5); bokeh([(-6, 26, 5, 1.1, (.95, .92, .80), 1.6), (5, 30, 8, 1.4, (.80, .92, .95), 1.3), (11, 34, 3.5, 1.2, (1, .62, .2), 1.5), (-12, 32, 9.5, 1.2, (.7, .9, .9), 1.0)]); L('key', (-2.8, -3.0, 2.6), (0, -.1, .35), 170, 1.6, (1, .94, .84)); L('rim', (2.4, 2.8, 2.6), (0, .1, .4), 330, 1.2, (.85, .95, 1)); return mq.Mosquito()


def slim(limit):
    """Memory: people from the same GLB share their textures, and no texture is bigger on the GPU than the shot can show."""
    seen = {}
    for im in list(bpy.data.images):
        if im.type != 'IMAGE' or im.source not in ('FILE',) or not im.packed_file: continue
        k = (im.name.split('.')[0], im.packed_file.size, im.colorspace_settings.name)
        if k in seen: im.user_remap(seen[k]); bpy.data.images.remove(im)
        else: seen[k] = im
    bpy.context.preferences.system.gl_texture_limit = 'CLAMP_%d' % limit; print('SLIM', len(seen), 'images', sorted(((im.size[0], im.name) for im in seen.values()), reverse=True)[:6], flush=True)


# ------------------------------------------------------------------ the line-up in her head
SUSPECTS = dict(beta=(MAN, 1.74, (.44, .40, .33)), pota=(TEEN, 1.62, (.16, .26, .36)), chhota=(MAN, 1.70, (.27, .30, .29)), bahu=(WOMAN, 1.60, (.46, .45, .42)), bua=(WOMAN, 1.56, (.38, .27, .24)))
SPOT = dict(beta=-.86, pota=-.43, chhota=0., bahu=.43, bua=.86)
def stand(p, x, y, h, bow=.06, t=0., ph=0.):
    """On both feet, arms down, facing the lens (-Y)."""
    k = h / 1.7; w = .004 * math.sin(t * 1.7 + ph); p.at((x, y, 0), 0); p.begin(); p.turn('Spine', (0, 1, 0), w); p.turn('Neck', (1, 0, 0), bow)
    for sd, s in (('Left', 1), ('Right', -1)): p.arm(sd, (x + s * .235 * k, y - .03, .80 * k), (x + s * .55, y + .5, 1.1 * k), fingers=(-s * .06, -.14, -1), palm=(-s, .15, 0), curl=.28, thumb=.1)
    p.apply()
class lineup:
    """The wall, five lamps and whoever is called (`who`). .lamp(name, k) dims one; .p[name] the people."""
    def __init__(self, who=tuple(SPOT), lit=1., ev=.1, marks=True):
        core.expo(0, ev); sky((.016, .040, .060), .8); wm = mats.pbr_mat('lwall', 'PaintedPlaster017', .5, (.40, .54, .53), 1.1, .7); box('lw', (0, .62, 2.), (9, .1, 7), wm, 'lineup', part=False); box('lf', (0, -3, -.05), (9, 8, .1), mats.principled('lfloor', (.030, .042, .048), .55), 'lineup', part=False)
        ink = mats.principled('link', (.012, .018, .020), .9); f = bpy.data.fonts.load(os.path.join(core.ROOT, 'assets/fonts/Andika-Bold.ttf'))
        for i in range(11 if marks else 0):
            z = 1.0 + i * .1; big = i % 5 == 0; box('m%d' % i, (0, .566, z), (9 if big else 9, .004, .016 if big else .007), ink, 'lineup', part=False)
            if big or i % 5 != 0 and i % 2 == 0:
                for sx in (-1.24, 1.24):
                    c = bpy.data.curves.new('n', 'FONT'); c.body = str(int(100 + i * 10)); c.size = .085; c.align_x = 'CENTER'
                    c.font = f
                    o = bpy.data.objects.new('n', c); core.coll('lineup').objects.link(o); o.location = (sx, .560, z + .016); o.rotation_euler = (math.pi / 2, 0, 0); c.materials.append(ink)
        self.p, self.lt, self.bulb = {}, {}, {}; sh = mats.principled('shade', (.06, .16, .16), .45, .3)
        for n, x in SPOT.items():
            lathe('shade', [(.018, .16), (.03, .15), (.155, .0), (.150, .0), (.026, .14), (0, .14)], sh, 'lineup', loc=(x, -.12, 2.42), segs=48, part=False); core.rod('cord', (x, -.12, 2.58), (x, -.12, 6), .005, sh, 'lineup'); bm = mats.emit_mat('bulb_' + n, (1, .74, .42), 1.); q = mq._ell((x, -.12, 2.445), (.042, .042, .048), 20, 14); mq._mesh('bulb', q[0], q[1], bm, 'lineup').visible_shadow = False
            s = bpy.data.lights.new('lamp_' + n, 'SPOT'); o = bpy.data.objects.new('lamp_' + n, s); core.coll('lineup').objects.link(o); o.location = (x, -.30, 2.44); s.color = (1, .78, .50); s.spot_size = 62 * D2R; s.spot_blend = .55; s.shadow_soft_size = .16; s.volume_factor = 0; o.rotation_euler = (-.10, 0, 0); a = L('lk_' + n, (x, -1.35, 2.35), (x, 0, 1.45), 1., .55, (1, .80, .56)); a.data.spread = 60 * D2R; self.lt[n] = (s, a.data); self.bulb[n] = bm.node_tree.nodes['Emission'].inputs['Strength']; self.lamp(n, lit if not isinstance(lit, dict) else lit.get(n, 0))
        for n in who: g_, h, col = SUSPECTS[n]; self.p[n] = person(n, g_, h, col, face=False); stand(self.p[n], SPOT[n], 0., h)
        L('lrim', (0, .50, 3.6), (0, -.1, 1.5), 34, 2.6, (.42, .72, 1)); L('lfill', (0, -4.5, 1.6), (0, 0, 1.2), 24, 3., (.40, .66, .85)); L('lwash', (0, -1.2, 4.2), (0, .6, 1.6), 20, 2.4, (.40, .72, .85))
    def lamp(self, n, k): self.lt[n][0].energy = 60 * k; self.lt[n][1].energy = 30 * k; self.bulb[n].default_value = .02 + 16 * k
    def pose(self, t):
        for i, (n, p) in enumerate(self.p.items()): stand(p, SPOT[n], 0., SUSPECTS[n][1], .06 + .02 * math.sin(t * 1.3 + i * 2), t, i * 1.9)


def skin_set(tone=(.40, .185, .095), hairs=80, vein=.8, seed=3, key=(1, .74, .48)):
    """Somebody's skin under a lamp, dark behind: Skin and Mosquito."""
    core.expo(0, .25); sky((.012, .032, .050), .9); S = ghar.Skin(vein=vein, hairs=hairs, seed=seed, col=tone); bokeh([(-8, 22, 5.6, .8, (1, .55, .20), 5), (3.6, 26, 4.0, .9, (1, .50, .16), 3.5), (10, 28, 8.4, .8, (.25, .55, 1), 2.4), (-2.5, 30, 9.5, .7, (.25, .55, 1), 2.)])
    L('key', (-5.5, -2.5, 6.0), (0, 0, .3), 900, 1.6, key); L('rim', (5.5, 6.0, 4.5), (0, 0, .3), 700, 2.0, COOL); L('fill', (-1, -7, 2.5), (0, 0, .3), 120, 3, (.55, .70, 1)); return S, mq.Mosquito()
