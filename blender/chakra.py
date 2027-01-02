# chakra.py: the Chakravyuha (ad 169). One world, one camera. The army's cast comes from blender/chakra_protos.py (out/vyuha_bl/protos.blend).
#   Blender -b --factory-startup -P blender/chakra.py -- --stills=0 --pct=50 [--dbgcam=x,y,z,tx,ty,tz,lens]
import os, sys, math, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector as V, Matrix
from rk import core, mats, macro as M, yatra as Y, vyuha as W, vyuha_cast as VC, kailash as KL, people
from rk.core import A
from rk.kailash import fbm, grid
from rk.titan import link, attr
ROOT = core.ROOT; ss = W.ss; TAU = W.TAU; t0 = time.time(); sc = core.setup(90, spp=24, look='AgX - High Contrast'); ee = sc.eevee; ee.shadow_pool_size = '1024'; ee.shadow_ray_count = 1; ee.shadow_step_count = 6; ee.shadow_resolution_scale = .5; ee.use_raytracing = False
PAL = VC.more_colours(W.palette()); T = core.load_tl('out/chakra_bl/tl.json')


# ------------------------------------------------------------------ light: a morning that burns down to dusk
DAWN = dict(az=-17, el=10.5, sun=10.5, suncol=(1., .74, .43), zen=(.07, .21, .50), hor=(1.02, .62, .38), glow=(2.7, 1.30, .46), haze=(.52, .36, .27), dist=4600., stars=0., lamps=0., ev=-.08, sky=.60, cloud=(1.25, .86, .66))
L_ = lambda **k: dict(DAWN, **k)
LT = Y.Light([(0., DAWN), (26.5, DAWN),
    (32., L_(az=-62, el=24, sun=10., suncol=(1., .82, .56), zen=(.08, .24, .55), hor=(.86, .66, .46), glow=(1.9, 1.05, .46), haze=(.52, .42, .33), ev=-.02)),
    (39., L_(az=-95, el=36, sun=10., suncol=(1., .88, .68), zen=(.10, .26, .54), hor=(.80, .66, .48), glow=(1.5, 1.0, .55), haze=(.54, .44, .33), dist=2600., ev=-.10)),
    (45., L_(az=-98, el=30, sun=10., suncol=(1., .80, .52), zen=(.10, .20, .44), hor=(.90, .60, .36), glow=(2.0, 1.05, .42), haze=(.52, .37, .25), dist=2200., ev=-.10)),
    (50., L_(az=-112, el=21, sun=10., suncol=(1., .62, .32), zen=(.10, .13, .34), hor=(1.0, .46, .22), glow=(2.8, 1.10, .36), haze=(.50, .28, .17), dist=1800., ev=-.06)),
    (54., L_(az=-150, el=15.5, sun=10.5, suncol=(1., .50, .22), zen=(.09, .09, .27), hor=(1.0, .36, .17), glow=(3.2, 1.05, .30), haze=(.48, .22, .13), dist=1500., ev=-.02)),
    (60.5, L_(az=-150, el=13.5, sun=10., suncol=(1., .44, .18), zen=(.09, .07, .24), hor=(1.0, .30, .15), glow=(3.4, .95, .26), haze=(.46, .19, .12), dist=1500., ev=0.)),
    (66., L_(az=-150, el=6.5, sun=12., suncol=(1., .38, .15), zen=(.085, .07, .24), hor=(1.0, .30, .17), glow=(3.4, .95, .28), haze=(.42, .19, .16), dist=3800., stars=.05, ev=.16, cloud=(1.3, .40, .28))),
    (71., L_(az=-150, el=5.2, sun=16., suncol=(1., .42, .16), zen=(.060, .065, .22), hor=(.98, .33, .20), glow=(2.0, .62, .26), haze=(.34, .17, .20), dist=6500., stars=.25, ev=.55, cloud=(1.2, .38, .28))),
    (76., L_(az=-150, el=3.2, sun=9., suncol=(1., .36, .15), zen=(.050, .058, .21), hor=(.95, .32, .20), glow=(2.2, .70, .28), haze=(.34, .18, .20), dist=5500., stars=.4, ev=.60, cloud=(1.1, .36, .28))),
    (90., L_(az=-150, el=2.4, sun=5., suncol=(1., .32, .14), zen=(.045, .055, .20), hor=(.92, .32, .20), glow=(2.2, .70, .28), haze=(.34, .18, .20), dist=5500., stars=.45, ev=.60, cloud=(1.1, .36, .28)))]); Y.Light.build()


# ------------------------------------------------------------------ the plain of Kurukshetra
RINGS = [(112., 'inf', 6, 1.02, 1.25), (97., 'cav', 3, 2.0, 3.3), (83., 'arc', 5, 1.05, 1.25), (68.5, 'ele', 1, 6.4, 1.), (54., 'inf', 5, 1.02, 1.25), (40.5, 'car', 1, 7.4, 1.), (29., 'inf', 4, 1.02, 1.25)]
def ground():
    m = mats.pbr_mat('plain', 'Ground054', .22, (1.12, .90, .62), 1., .45, var=.12); n = M.NT(m); P = n('NewGeometry').outputs['Position']; q = n('SeparateXYZ', Vector=P); r = n.m('SQRT', n.m('ADD', n.m('POWER', q.outputs[0], 2.), n.m('POWER', q.outputs[1], 2.))); old = n.p.inputs['Base Color'].links[0].from_socket
    z = n('TexNoise', Scale=.018, Detail=8., Roughness=.62, Vector=P).outputs[0]; z2 = n('TexNoise', Scale=.16, Detail=7., Vector=P).outputs[0]; grass = n.rng(n.m('ADD', z, n.m('MULTIPLY', n.m('SUBTRACT', z2, .5), .45)), .40, .58); grass = n.m('MULTIPLY', grass, n.rng(r, 122., 150.)); c = n.mix(n.m('MULTIPLY', grass, .78), old, n.mix(z2, (.235, .215, .070), (.50, .40, .15)))
    tr = n.m('MULTIPLY', n.rng(r, 125., 112.), n.rng(z2, .30, .65, .55, 1.)); c = n.mix(n.m('MULTIPLY', tr, .80), c, (.74, .60, .43)); wob = n.m('ADD', q.outputs[0], n.m('ADD', n.m('MULTIPLY', n.m('SINE', n.m('MULTIPLY', q.outputs[1], .021)), 3.2), n.m('MULTIPLY', n.m('SUBTRACT', z2, .5), 7.))); ax = n.m('ABSOLUTE', n.m('SUBTRACT', wob, 1.2)); road = n.m('MULTIPLY', n.rng(ax, 7.5, 2.2), n.rng(q.outputs[1], -96., -112.)); rut = n.rng(n.m('ABSOLUTE', n.m('SUBTRACT', ax, 1.9)), .9, .2); c = n.mix(n.m('MULTIPLY', road, .86), c, n.mix(n.m('MULTIPLY', rut, .5), (.80, .63, .43), (.50, .36, .22)))
    n.l(c, n.p.inputs['Base Color']); n.p.inputs['Specular IOR Level'].default_value = .10
    x = np.r_[np.linspace(-3600, -520, 26), np.linspace(-500, 500, 170), np.linspace(520, 3600, 26)]; X, Yy = np.meshgrid(x, x); R = np.hypot(X, Yy); h = (fbm(X * .006, Yy * .006, 4, 3) * 5.) * ss((R - 160) / 260) + fbm(X * .05, Yy * .05, 3, 9) * .22; h -= np.maximum(h, 0) * .2; grid('plain', X, Yy, h, m, 'land'); return lambda x, y: np.interp(np.hypot(x, y), [160, 420], [0, 0])
def trees():
    """Groves far out on the plain, soft in the haze."""
    c = Y.protos(); r = np.random.default_rng(8); n = 2600; a = r.uniform(0, TAU, n * 3); d = 330 + 1900 * r.uniform(size=n * 3) ** 1.4; x, y = np.cos(a) * d, np.sin(a) * d; k = fbm(x * .006, y * .006, 4, 21) > .04; x, y = x[k][:n], y[k][:n]; m = len(x); pi = np.where(r.uniform(size=m) < .6, 1, 2); Y.points('groves', np.c_[x, y, np.zeros(m) - .3], pi, np.c_[np.zeros((m, 2)), r.uniform(0, 6.28, m)], r.uniform(1.2, 2.3, m), Y.scatter_tree(c['hi']), 'trees')
def tufts(n=70000):
    """Dry golden grass, thick round the track he races down."""
    r = np.random.default_rng(3); gm = mats.principled('tuft', (.50, .35, .12), .8); q = M.NT(gm); rd = q('ObjectInfo').outputs['Random']; q.l(q.mix(rd, (.62, .44, .15), (.88, .66, .28)), q.p.inputs['Base Color']); q.p.inputs['Subsurface Weight'].default_value = 0; col = bpy.data.collections.new('tufts')
    for i in range(4):
        v, f = [], []
        for j in range(26): a = r.uniform(0, TAU); o = np.array((math.cos(a), math.sin(a), 0)) * r.uniform(0, .22); h = r.uniform(.35, .95); ln = np.array((math.cos(a), math.sin(a), 0)) * r.uniform(.05, .35); s = np.array((-math.sin(a), math.cos(a), 0)) * .016; k = len(v); v += [o - s, o + s, o + ln * .4 + s * .8 + [0, 0, h * .6], o + ln * .4 - s * .8 + [0, 0, h * .6], o + ln + [0, 0, h]]; f += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]
        me = bpy.data.meshes.new('t%d' % i); me.from_pydata([tuple(p) for p in v], [], f); me.materials.append(gm); col.objects.link(bpy.data.objects.new('tuft%d' % i, me))
    x, y = r.uniform(-230, 230, n * 2), r.uniform(-430, -60, n * 2); k = (fbm(x * .03, y * .03, 4, 5) + .5 * r.uniform(size=n * 2) > .18) & (np.hypot(x, y) > 124) & (r.uniform(size=n * 2) < ss((175 + 25 * np.sin(y * .03) + 40 * fbm(x * .02, y * .02, 3, 8) - np.abs(x)) / 90) * ss((y + 440) / 120)) & (np.abs(x - 1.2 + 3.2 * np.sin(y * .021)) > 5.2); x, y = x[k][:n], y[k][:n]; m = len(x); Y.points('tuftp', np.c_[x, y, np.zeros(m)], r.integers(0, 4, m), np.c_[np.zeros((m, 2)), r.uniform(0, 6.28, m)], r.uniform(.45, 1.0, m), Y.scatter_tree(col), 'land')



# ------------------------------------------------------------------ where he is, every moment (the whole reel hangs on this)
C_ = lambda a: np.array((math.cos(math.radians(a)), math.sin(math.radians(a)))); road = lambda y: 1.2 - 3.2 * math.sin(y * .021)
HIT, FLASH = T['HIT'], T['BOWW'] + .22; FOOT = np.array((0., 0.)); SUND = np.array((math.sin(math.radians(-150)), math.cos(math.radians(-150)))); SIDE = np.array((-SUND[1], SUND[0])) * -1; WRECK = np.array((-2.9, 1.9)) * 1.05
def _where(t):
    if t < 8.: y = -198 + 9. * t; return (road(y), y)
    t0 = T['THEY'] - .05
    if t < t0: return (0., -165.)
    if t < HIT: q = (t - t0) / (HIT - t0); return (0., -165 + 47 * (.45 * q * q + .55 * q ** 3))
    if t < 27.2: return (0., -118 + 21. * (t - HIT) - 3.2 * (t - HIT) ** 2)
    if t < 31.5: return tuple(C_(-90 + 11.5 * (t - 27.2)) * (102.4 + 1.6 * min(1, (t - 27.2) / .5)))
    if t < 35.3: return tuple(C_(-90 - 7.2 * (35.9 - t)) * 104.2)
    if t < 40.: q = (t - 35.3) / 4.7; return tuple(C_(-94.3 + 20 * q) * (104.2 - 93.7 * (q * q * 1.6 - .6 * q ** 3)))
    q = min(t, 48.2) - 40.; a = -74.3 + math.degrees(1.12 * q); r = 10.5; P = C_(a) * r
    if t > 48.2: k = float(ss(np.array((t - 48.2) / 2.6))); E = C_(a + 64 * min(1, (t - 48.2) / 2.6)) * r; P = E * (1 - k) + WRECK * k
    return tuple(P)
FPS = 48; GT = np.arange(-2 * FPS, 92 * FPS) / FPS; GP = np.array([_where(max(t, 0.)) if t >= 0 else (road(-198 + 9 * t), -198 + 9 * t) for t in GT]); JUMPS = [0, int((8. + 2) * FPS), int((31.5 + 2) * FPS), len(GT)]
for a, b in zip(JUMPS, JUMPS[1:]): GP[a:b] = Y.blur(GP[a:b], 7.)
GV = np.gradient(GP, axis=0) * FPS; SPD = np.linalg.norm(GV, axis=1); [SPD.__setitem__(slice(j - 3, j + 3), 15.) for j in JUMPS[1:-1]]; GY = np.zeros(len(GT)); last = math.pi
for i, (v, sp) in enumerate(zip(GV, SPD)):
    if GT[i] < 22.5: last = math.pi if GT[i] > 8 else math.atan2(v[0], -v[1]) % TAU
    elif sp > .6 and sp != 15.: y = math.atan2(v[0], -v[1]); last += (y - last + math.pi) % TAU - math.pi
    GY[i] = last
for a, b in zip(JUMPS, JUMPS[1:]): GY[a:b] = Y.blur(GY[a:b], 5.)
GD = np.cumsum(SPD) / FPS; GR = np.cumsum(2.3 * np.clip(SPD / 9., 0, 1)) / FPS; GK = Y.blur(np.clip(SPD / 7., 0, 1), 9.)
def at_(G, t): i = (t + 2) * FPS; return np.array([np.interp(i, np.arange(len(G)), G[:, j]) for j in range(G.shape[1])]) if G.ndim > 1 else float(np.interp(i, np.arange(len(G)), G))
def near_him(t, side, back, up):
    """A point in his own frame: side to his right hand, back behind him."""
    p, y = at_(GP, t), at_(GY, t); f = np.array((math.sin(y), -math.cos(y))); r = np.array((f[1], -f[0])); q = p + r * side - f * back; return (q[0], q[1], up)


# ------------------------------------------------------------------ build
print('start', flush=True); ground(); trees(); tufts(); WH = W.Wheel(RINGS, spokes=12, curl=.62, r0=33., r1=109.); NS = WH.n; print('soldiers', NS, {u: int((WH.u == i).sum()) for i, u in enumerate(W.UNITS)}, flush=True)
# the Pandava host waits behind him, in white and blue
r_ = np.random.default_rng(4); PX = [(x + r_.normal(0, .15), -194 - j * 1.7 + r_.normal(0, .15), 6 if (i + j) % 13 else 7) for j in range(7) for i, x in enumerate(np.arange(-46, 46.1, 1.25)) if abs(x) > 2.5] + [(x, -184 - 2 * (i % 2), 8) for i, x in enumerate((-37, -28, -19, 19, 28, 37))]; PX = np.array(PX); NP_ = len(PX)
ARMY = W.Army(os.path.join(ROOT, 'out/vyuha_bl/protos.blend'), NS + NP_); R = W.Ratha(PAL); WA = W.Warriors(PAL); act = lambda n, **k: VC.Actor(WA, PAL, n, **k)
AB = act('abhi'); SU = act('krita', cloth='cream', kav='bronze', mk=.0, hair='hair'); SU.root.parent = R.root; SU.root.location = (-.10, -.62, .96)
m = W.Mason(PAL)
for i in range(4): x = (i - 1.5) * .92; [m.tube('leather', [(-.10 + sd * .08, -1.05, 2.02), (x * .6 + sd * .04, -2.4, 1.86), (x + sd * .11, -4.35, 1.80)], .010, 4) for sd in (-1, 1)]
REINS = m.obj('reins', 'ratha'); REINS.parent = R.root
def boar(m, top):
    """Jayadratha's standard: a silver boar."""
    c = np.array(top) + (0, 0, .52); el = lambda q, r, key='silver', ax=(0, 1, 0): m.turn(key, [(r[0] * math.sin(a), -r[1] * math.cos(a)) for a in np.linspace(0, math.pi, 9)], c + q, ax, 14); el((0, 0, 0), (.20, .36)); el((0, -.34, .02), (.14, .20)); m.turn('silver', [(.10, 0), (.07, .16), (.065, .20), (0, .20)], c + (0, -.46, -.02), (0, -1, -.25), 12); [m.tube('silver', [c + (sx * .11, sy, -.10), c + (sx * .12, sy - .03, -.32)], (.045, .028), 6) for sx in (-1, 1) for sy in (-.22, .22)]; [m.tube('ivory', [c + (sx * .07, -.58, -.04), c + (sx * .12, -.68, .02), c + (sx * .10, -.70, .12)], (.022, .016, .003), 6) for sx in (-1, 1)]; [m.turn('silver', [(.045, 0), (0, .12)], c + (sx * .08, -.24, .12), (sx * .4, .2, 1), 6) for sx in (-1, 1)]; m.tube('silver', [c + (0, .05 * i - .2, .19 - .01 * abs(i - 3)) for i in range(9)], .035, 6)
COAT = dict(white=W.coat('pc_white', (.72, .68, .62), (.60, .56, .50), cloth=(.06, .10, .30)), bay=W.coat('pc_bay', (.22, .09, .042), (.018, .012, .010)), dark=W.coat('pc_dark', (.060, .045, .040), (.012, .010, .010)), red=W.coat('pc_red', (.42, .17, .060), (.30, .16, .07))); PR = W.Pairs(COAT); car = lambda *a, **k: W.WarCar(PAL, PR, *a, **k)
JC = car('dark', 'indigo', 'silver', False, boar, body='indigo'); JA = act('jaya'); BC = car('white', 'blue', body='blue'); BH = act('bhima'); YC = car('white', 'ivory', 'gold', True, body='blue'); YU = act('yudh')
SIXN = ['drona', 'karna', 'kripa', 'ashwa', 'krita', 'briha']; SIXC = [car('red', 'ivory'), car('white', 'red'), car('bay', 'deep'), car('dark', 'red'), car('bay', 'cream'), car('white', 'deep')]; SIXA = [act(n) for n in SIXN]; A0 = np.array([15., -14., 92., 152., -152., -90.]); A1 = np.array([30., -30., 90., 150., -150., -90.])
for c, a in [(JC, JA), (BC, BH), (YC, YU), *zip(SIXC, SIXA)]: a.root.parent = c.root; a.root.location = (.0, .20, .96)
m = W.Mason(PAL); W.chhatra(m, (0, 0, 0), 8.5, 5.2); KING = m.obj('king_umbrella', 'army'); m = W.Mason(PAL); W.wheel(m, (0, 0, 0), .82, 1, 14); LOOSE = m.obj('loose_wheel', 'ratha'); LOOSE.rotation_mode = 'QUATERNION'
# light: the ring his bow makes, the other archer behind him, Shiva's trident, sparks
def glowmat(nm, col, k, fres=0.):
    """Light only, added to what is behind it; its strength is the node 'k'. fres: brighter at the edges, like a figure of light."""
    m = mats.principled(nm, (0, 0, 0)); n = M.NT(m); n.N.remove(n.p); v = n('Value'); v.name = 'k'; v.outputs[0].default_value = k; e = n('Emission'); e.inputs[0].default_value = (*col, 1); f = v.outputs[0]
    if fres: lw = n('LayerWeight'); lw.inputs[0].default_value = .35; f = n.m('MULTIPLY', f, n.m('ADD', .10, n.m('MULTIPLY', n.m('POWER', lw.outputs['Facing'], 2.2), fres)))
    n.l(f, e.inputs[1]); x = n('AddShader'); n.l(e.outputs[0], x.inputs[0]); n.l(n('BsdfTransparent').outputs[0], x.inputs[1]); n.l(x.outputs[0], n.out.inputs['Surface']); m.surface_render_method = 'BLENDED'; m.use_backface_culling = False; m['aired'] = 1; return m
def setk(o, k): o.hide_render = k <= .002; o.data.materials[0].node_tree.nodes['k'].outputs[0].default_value = max(k, 0)
gp = dict(PAL); gp['ring'] = glowmat('ringlight', (1., .62, .20), 6.); gp['ringh'] = glowmat('ringhaze', (1., .55, .16), .5); gp['tri'] = glowmat('trident', (.42, .66, 1.), 3.)
def solo(key, fn, nm): m = W.Mason({key: gp[key]}); fn(m); o = m.obj(nm, 'fx'); o.visible_shadow = False; return o
RING = solo('ring', lambda m: m.turn('ring', [(1.02 + .022 * math.cos(a), .022 * math.sin(a)) for a in np.linspace(0, TAU, 7)], (0, 0, 0), (0, 0, 1), 72), 'bowring'); HALO = solo('ringh', lambda m: m.turn('ringh', [(.80, 0), (1.18, 0)], (0, 0, 0), (0, 0, 1), 72), 'bowhalo'); [setattr(o, 'rotation_mode', 'QUATERNION') for o in (RING, HALO)]
def trident(m):
    q = np.linspace(0, 1, 16); m.tube('tri', [(0, 0, 0), (0, 0, 9.6)], .10, 8); m.tube('tri', [(0, 0, 9.4), (0, 0, 13.6)], (.16, .01), 8); [m.tube('tri', np.stack([sd * 1.55 * np.sin(q * 1.75) ** .8, 0 * q, 9.3 + 3.9 * q ** 1.5], -1), .14 * (1 - q) ** .6 + .01, 8) for sd in (-1, 1)]; m.tube('tri', [(-.55, 0, 8.3), (0, 0, 8.05), (.55, 0, 8.3)], .07, 6)
TRI = solo('tri', trident, 'trident'); GH = act('abhi', cloth='ivory', utt='ivory'); SPR = Y.Sprites('sparks', 420, power=2.0); SUNG = Y.Sprites('soul', 6, power=1.6, core_=.8)
ARR = W.Arrows(420, PAL['cream'], 1.05, .015); FARR = W.Arrows(200, PAL['cream'], 1.05, .015, name='arrows6'); SHARD = core.coll('fx'); TRAIL = W.Dust(190, 'trail', 1); RISE = W.Dust(900, 'rise', 2); BURST = W.Dust(420, 'burst', 3); FOG = W.Dust(220, 'hubdust', 4); Y.breathe_all(); POST = KL.Post(bloom=.24, size=.6, thr=1.3, fringe=.004, vig=.42)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.sensor_width = 36; cam.data.clip_start = .1; cam.data.clip_end = 6000


# ------------------------------------------------------------------ the great warriors' places
def six_at(i, t): k = float(ss(np.array((t - FLASH) / 1.5))); a = math.radians(A0[i] + (A1[i] - A0[i]) * k); r = 21 - 7.6 * k; return np.array((math.cos(a) * r, math.sin(a) * r)), a
def by_car(i, t, x, y, z):
    """A point in warrior i's car (x to his left, y behind him)."""
    p, a = six_at(i, t); yaw = math.atan2(-math.cos(a), math.sin(a)); c, s_ = math.cos(yaw), math.sin(yaw); return (p[0] + x * c - y * s_, p[1] + x * s_ + y * c, z)
def chasers(t):
    """Bhima and Yudhishthira: they wait beside him, rush at the gap, and are driven back. -> [(x, y, dist, k)]"""
    o = []
    for x, d in ((3.3, 0.), (-3.3, .25)):
        t0 = HIT - 1.0 + d; q = float(np.clip((t - t0) / (T['SHUTS'] - .4 + d * .6 - t0), 0, 1)); y0 = -172.; y = y0 + 46.5 * (q * q * (2.2 - 1.2 * q)); k = min(1., (t > t0) * (1.0 if q < .97 else 0.)); b = float(ss(np.array((t - T['HOLDS'] + .1) / 1.1))); y -= 9 * b; x2 = x * (1 + .10 * q); x2, y = (x * .70, -136.) if t > 62 else (x2, y); o.append((x2, y, y, max(k, .6 * (0 < b < .9))))
    return o


# ------------------------------------------------------------------ the camera: one flight
him = near_him; g2 = lambda t, z: (*at_(GP, t), z); SK = lambda d, z: (*(-SUND * d), z)
KN = [(0., (-3, -262, 84), (1, -106, 0), 23), (2.2, (-2, -243, 79), (1, -96, 0), 23), (4.6, (4, -206, 90), (2, -66, 0), 22.5),
  (6.6, (66, -130, 150), (0, -12, 0), 22), (8.2, (88, 14, 222), (0, 0, 0), 22), (9.7, (40, 78, 232), (0, -3, 0), 22.5), (11.1, (6, 118, 122), (0, -8, 0), 22), (12.5, (2, 78, 36), (0, -28, 2), 22),
  (13.8, (0, 16, 13), (0, -60, 5), 22), (15.0, (-1, -60, 10.5), (0, -128, 4), 24), (16.1, (-2.2, -126, 7), (0, -164, 2.6), 28), (17.3, (-3.3, -161.6, 3.0), (.05, -165.1, 2.5), 40), (19.4, (-3.1, -162.6, 2.75), (.05, -165.1, 2.45), 44), (20.6, (-3.5, -163.8, 2.7), (.05, -165.0, 2.45), 42),
  (21.7, (-3.5, -168.2, 2.95), (.05, -164.7, 2.5), 34), (22.15, (-.7, -171.6, 4.3), (.05, -163.4, 2.7), 31), (22.75, (-.6, -181.5, 4.2), (.1, -160, 2.9), 27), (23.6, (-.3, -185.5, 4.3), (0, -160, 3.0), 27),
  (24.7, him(24.7, .9, 15, 4.2), him(24.7, 0, -8, 2.6), 25), (25.7, him(25.7, .8, 9.5, 3.7), him(25.7, 0, -8, 2.5), 25), (26.35, (.5, -131., 3.6), (0, -108, 2.6), 24), (27.6, (.3, -140.5, 3.4), (0, -110, 2.9), 25),
  (29.35, (.1, -141, 3.2), (0, -116, 3.0), 27), (30.5, (-1.9, -122.4, 2.9), (.0, -116.3, 2.7), 40), (31.6, (-1.5, -122.7, 2.8), (.0, -116.3, 2.8), 40), (32.5, (.6, -131.5, 2.3), (0, -115, 5.6), 25), (33.5, (.2, -142, 4.6), (0, -115, 4.6), 24), (34.1, (-1, -138, 9.5), (0, -113, 4.0), 24), (34.9, (-4, -122, 15), him(35.5, 0, 0, 2), 24),
  (35.7, him(35.7, 1.5, 11, 8.), him(35.7, 0, -6, 2.2), 24), *[(t, him(t, .9, 8.2, 4.0), him(t, 0, -7, 2.5), 24) for t in (36.5, 37.2, 37.9, 38.6)], (39.4, him(39.4, -2.5, 6.5, 3.6), him(39.4, 0, -2, 2.5), 27),
  *[(x, (1.5 + 2. * (x - 40.1), -2.5 + 1.5 * (x - 40.1), 2.6), g2(x, 2.45), 33) for x in (40.1, 40.5, 40.9, 41.3)], (41.95, (8.5, .6, 2.7), by_car(0, 42, 0, -.5, 2.7), 36), (42.6, by_car(0, 42.6, 2.5, -3.3, 2.85), by_car(0, 42.6, -.05, .15, 2.5), 58), (43.9, by_car(0, 43.9, 2.8, -2.6, 2.85), by_car(0, 43.9, -.05, .10, 2.5), 56),
  (44.5, by_car(0, 44.5, 3.5, 1.6, 3.2), by_car(0, 44.5, .0, -2.5, 2.8), 36), (45.1, by_car(0, 45.1, 1.2, 4.9, 3.5), by_car(0, 45.1, .5, -9, 4.1), 25), (46.9, by_car(0, 46.9, 1.1, 5.0, 3.5), by_car(0, 46.9, .5, -9, 4.3), 25),
  (47.5, by_car(1, 47.5, -3.6, -3.9, 3.0), by_car(1, 47.5, 0, .1, 2.6), 36), (48.6, by_car(1, 48.6, -2.6, -3.2, 2.75), by_car(1, 48.6, 0, .1, 2.55), 56), (49.6, by_car(1, 49.6, -2.9, -3.1, 2.8), by_car(1, 49.6, 0, .1, 2.55), 56),
  (50.3, by_car(0, 50.3, 2.3, -3.3, 2.75), by_car(0, 50.3, 0, .1, 2.5), 58), (50.95, by_car(0, 50.95, 2.2, -3.4, 2.7), by_car(0, 50.95, 0, .1, 2.5), 58), (51.55, him(52., -3.3, .3, 2.7), him(52., 0, -.3, 2.35), 40), (51.95, him(52., -3.1, .2, 2.7), him(52., 0, -.3, 2.35), 42),
  (52.12, him(52., -3.0, .2, 2.75), him(52., 0, -.3, 2.35), 42), (52.45, (1.4, 2.8, 12), (-.4, 0, 1.2), 27), (53.1, (4, 5.5, 31), (-.1, -.2, 0), 22.5), (53.9, (3.4, 5.2, 27), (-.1, -.2, 0), 23.5), (54.7, SK(5.4, 1.75), (.1, 0, 1.15), 40), (55.8, (*(-SUND * 4.9 + SIDE * .9), 1.5), (.1, 0, 1.2), 40), (57.4, (*(-SUND * 4.8 + SIDE * .5), 1.3), (.1, 0, 1.25), 39),
  (58.6, SK(5.6, .95), (0, 0, 1.3), 31), (59.8, SK(7.2, .58), (0, 0, 2.05), 31), (61.5, SK(7.9, .50), (0, 0, 2.15), 32), (62.9, SK(8.3, .50), (0, 0, 2.25), 33),
  (64.0, (4.6, 8.0, 5.), (1.2, 2.1, 11.5), 26), (65.5, (8, 14, 46), (3, 5.3, 52), 23), (66.9, (16, 28, 96), (10, 17.6, 99), 22), (68.1, (44, 77, 108), (22, 38, 90), 22), (69.5, (78, 135, 86), (6, 10, 0), 22), (71.15, (71, 123, 80), (2, 4, 0), 22),
  (72.05, (14, 25, 26), (0, 0, 1), 23), (72.6, (8, 12, 20), (-1, -14, 2), 24), (73.2, (.5, -58, 17), (0, -116, 4), 23), (74.0, (.4, -117.5, 6.2), (0, -136, 3.0), 27), (75.3, (.1, -125.4, 3.3), (0, -136, 2.6), 34), (84., (.1, -126.2, 3.2), (0, -136, 2.6), 35)]
FL = Y.Flight(KN, end=86., sig=3.0, bank=.9)


# ------------------------------------------------------------------ how he moves
BL = lambda a, b, t: float(ss(np.array((t - a) / (b - a)))); ride = dict(aR=(-.20, .22, .10), aL=(.20, -.22, .10)); AIM = dict(W.AIM, hips=.95, twist=-.5, **ride)
EASY = dict(hips=.96, lean=.02, twist=0., pants=1, R=(-.16, -.20, -.40), L=(.16, -.30, -.26), aR=(-.18, .10, .10), aL=(.18, -.06, .10), head=-.06); POINT = dict(EASY, R=(-.10, -.55, .10), twist=.18, head=-.10); TURN = dict(EASY, R=(-.26, -.22, -.22), twist=-.16, head=.10)
CARK = [(0., AIM), (8., AIM), (8.1, EASY), (19.3, EASY), (19.9, POINT), (20.6, POINT), (21.4, TURN), (22.5, TURN), (23.2, EASY), (24.2, AIM), (90., AIM)]
FT = dict(pants=1, aR=(-.26, .16, .10), aL=(.24, -.20, .10)); F_AIM = dict(W.AIM, hips=.90, pants=1, **{k: FT[k] for k in ('aR', 'aL')}); F_HIT = dict(FT, hips=.88, lean=-.10, twist=.15, R=(-.34, -.20, .02), L=(.34, -.24, .14), head=-.12); F_DRAW = dict(FT, hips=.86, lean=.16, twist=.30, R=(.10, -.28, -.34), L=(.26, -.30, -.10), head=0.); F_SW = dict(FT, hips=.88, lean=.02, twist=-.15, R=(-.26, -.14, .46), L=(.26, -.38, .02), head=-.08); F_CUT = dict(FT, hips=.82, lean=.20, twist=.62, R=(.34, -.40, -.14), L=(.34, -.02, -.10), head=0.)
F_REC = dict(FT, hips=.86, lean=.10, twist=-.10, R=(-.40, -.22, .05), L=(.24, -.28, -.20), head=.05); F_LOW = dict(FT, hips=.64, lean=.75, twist=.35, R=(-.02, -.44, -.34), L=(.34, -.40, -.34), head=-.35); F_MID = dict(FT, hips=.84, lean=.22, twist=0., R=(-.22, -.44, .02), L=(.22, -.44, .02), head=-.15); F_UP = dict(FT, hips=.91, lean=-.05, twist=0., R=(-.25, -.07, .50), L=(.25, -.07, .50), head=-.05)
CB, SWW, CS, LI, LW = T['CUTB'], T['SWORD'], T['CUTS'], T['LIFTS'], T['LWHEEL']
FOOTK = [(50., F_AIM), (CB - .02, F_AIM), (CB + .16, F_HIT), (T['PICKS'] + .05, F_DRAW), (T['PICKS'] + .30, F_DRAW), (SWW + .05, F_SW), (57.1, F_SW), (57.38, F_CUT), (57.62, F_SW), (CS, F_CUT), (CS + .20, F_REC), (LI + .05, F_LOW), (LI + .25, F_LOW), (LW - .45, F_MID), (LW + .05, F_UP), (90., F_UP)]
FACE = math.atan2(-SUND[0], SUND[1])
def shot(t): q = (t * 2.9) % 1; return float(ss(np.array(q / .55))) if q < .72 else max(0., 1 - (q - .72) / .05)
def ride_kit(t):
    d = 0. if 8 < t < 23.9 else (1. if t < 8 or t < T['IN'] + .25 else shot(t))
    def kit(m, r, l, hd, ch):
        if 8 < t < 23.9: W.bow(m, l, (.75, .10, 1), (-.10, -1, .1), 1.6, 0.)
        else: nk = W.bow(m, l, (0, -.10, 1), (-.15, -1, 0), 1.75, d); d > .15 and m.tube('cream', [nk, np.array(l) + (np.array(l) - nk) * .25], .009, 5)
        W.quiver(m, ch(-.10, .20, 1.40), (-.45, .12, 1)); W.quiver(m, ch(.10, .20, 1.40), (.45, .12, 1))
    return kit
def foot_kit(t):
    def kit(m, r, l, hd, ch):
        r, l = np.array(r), np.array(l); W.quiver(m, ch(-.10, .20, 1.40), (-.45, .12, 1))
        if t < CB: nk = W.bow(m, l, (0, -.10, 1), (-.15, -1, 0), 1.75, shot(t) * .6 + .4); m.tube('cream', [nk, l + (l - nk) * .25], .009, 5)
        elif t < CB + 1.3:                                   # the bow in two pieces, spinning away
            q = t - CB; w = np.linspace(0, 1, 9)[:, None]
            for sd in (-1, 1): c = np.array((-.25 + sd * .9 * q - .3 * q, -.55 - 1.1 * q, 1.45 + sd * .32 + (2.0 + sd * .5) * q - 4.9 * q * q)); an = sd * 9 * q + 1.5; e = np.array((math.cos(an), .25, math.sin(an))); c[2] = max(c[2], .05); m.tube('gold', c + e * (w - .5) * .85 + np.array((0, -.14, 0)) * np.sin(w * 2.6), .024 * (1.1 - w[:, 0] * .8), 7)
        if T['PICKS'] - .1 < t < LI - .15: br = t > CS; d = r - np.array(ch(-.18, 0, 1.40)); d = d / np.linalg.norm(d) + np.array((0, -.15, .42)); VC.sword(m, r, d, 1.0, 1. if br else 0.)
        if CS < t < CS + 1.2: q = t - CS; c = np.array((.2 + 1.2 * q, -.9 - 1.0 * q, 1.6 + 2.6 * q - 4.9 * q * q)); an = 13 * q; e = np.array((math.cos(an), .1, math.sin(an))); c[2] = max(c[2], .04); s_ = np.array((-e[2], 0, e[0])); m.sheet('blade', np.stack([c - e * .30 + s_ * .03, c + e * .30, ])[None].repeat(2, 0) + np.array((0, 0, 0))) if 0 else m.tube('blade', [c - e * .30, c + e * .15, c + e * .32], (.026, .024, .002), 4)
    return kit


# ------------------------------------------------------------------ the ranks break, and close again
BREAK_R = np.array([112., 97., 83., 68.5, 54., 40.5, 29.])
def wake(P, yaw, t):
    """Push the men out of his way: those in his track are thrown aside. Returns P, yaw, tilt."""
    n = len(P); tilt = np.zeros(n); first = t < 30.4; mem = min(t - HIT + .5, 2.9) if first else 1.5
    if t < HIT - .25 or t > 41.: return P, yaw, tilt
    hold = 1. if not first else 1 - float(ss(np.array((t - 29.0) / 1.0))); tau = np.arange(-.20, max(mem, .1), .05 if not first else .04); S = np.array([at_(GP, t - q) for q in tau]); ok = np.array([(HIT - .6 < t - q < 27.9) if first else (35.2 < t - q < 41.) for q in tau]); S, tau = S[ok], tau[ok]
    if not len(S): return P, yaw, tilt
    c = S.mean(0); idx = np.where(np.linalg.norm(P[:, :2] - c, axis=1) < 90)[0]; D = P[idx, None, :2] - S[None]; d = np.linalg.norm(D, axis=2); V_ = np.array([at_(GV, t - q) for q in tau]); V_ /= np.maximum(np.linalg.norm(V_, axis=1), 1e-6)[:, None]; sd = V_[None, :, 0] * D[:, :, 1] - V_[None, :, 1] * D[:, :, 0]; L = np.stack([-V_[:, 1], V_[:, 0]], -1)
    j = d.argmin(1); i = np.arange(len(idx)); dm = d[i, j]; side = np.sign(sd[i, j] + 1e-6); off = np.abs(sd[i, j]); out = L[j] * side[:, None]; age = tau[j] + .12; G = 5.6 if first else 4.6; push = np.clip(G - off, 0, None) * (dm < G) * ss(age / .22) * (hold if first else 1 - ss((age - .75) / .7)); hit = (off < 2.7) & (dm < 3.0) & (age > 0)
    Q = P[idx].copy(); Q[:, :2] += out * push[:, None]; r = RND[idx]; a = np.clip(age, 0, 1.15 + .3 * r[:, 0]); fly = hit * hold; vz = 4.2 + 3.4 * r[:, 1]; z = np.maximum(0, vz * a - 5.2 * a * a) * fly; Q[:, :2] += out * (a * (2.2 + 3.0 * r[:, 2]))[:, None] * fly[:, None] + V_[j] * (a * 4.2 * r[:, 3])[:, None] * fly[:, None]; Q[:, 2] += z + .18 * fly; tl = -np.minimum(a * (4. + 3 * r[:, 4]), 1.5 + .0 * a) * fly; P = P.copy(); P[idx] = Q; tilt[idx] = tl; yw = yaw.copy(); yw[idx] += fly * (r[:, 5] - .5) * 2.4; lean = (push > .2) & ~hit; tilt[idx] += lean * .22 * np.minimum(push, 2) * .5; return P, yw, tilt
RND = np.random.default_rng(12).uniform(size=(NS + NP_, 6)); OPENR = np.array([11.0, 10.6, 10.2, 9.7, 9.2, 8.7, 8.2])
def turn_of(t): return float(np.interp(t, TT_, TA_))
TT_ = np.arange(-60, 90 * 24) / 24; TA_ = np.cumsum(np.interp(TT_, (-3, 5.5, 8.5, 12.5, 14.5, 64., 69.), (.055, .055, .125, .10, .050, .050, 0.))) / 24; TA_ -= np.interp(0., TT_, TA_)
def warm(t, k=1.): c = np.array(LT.get('suncol', t)); e = float(np.interp(t, (0, 26, 40, 52, 60, 70, 84), (1., 1., .92, .80, .70, .42, .30))); return tuple(c * np.array((1., .93, .84)) * e * k)


# ------------------------------------------------------------------ every frame
_LZ = {}
def lazy(a, t, every, *args, **k):
    """Pose an actor only as often as the eye can tell (every = frames between poses; 1 = always)."""
    q = int(round(t * 24)) // every
    if _LZ.get(a.root.name) != (q, every): _LZ[a.root.name] = (q, every); return a.put(*args, **k)
def frame(t):
    LT.set(t); d = A.get('dbgcam')
    if d: c = [float(x) for x in d.split(',')]; cam.rotation_mode = 'XYZ'; cam.location = c[:3]; cam.rotation_euler = (V(c[3:6]) - V(c[:3])).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = c[6]
    else: FL.put(cam, t, .0016 * BL(24., 25.5, t) * (1 - BL(40., 42., t)) + .006 * math.exp(-max(0, t - HIT) * 3) * (t > HIT) + .004 * math.exp(-max(0, t - CB) * 5) * (t > CB) + .004 * math.exp(-max(0, t - CS) * 5) * (t > CS))
    if t < .01: cam.location = (-3, -262, 84); cam.rotation_mode = 'XYZ'; cam.rotation_euler = (V((1, -106, 0)) - V((-3, -262, 84))).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 23
    bpy.context.view_layer.update(); C = np.array(cam.matrix_world)[:3, 3]; look = np.array(cam.matrix_world)[:3, 2] * -1; up = np.array((0, 0, 1.))
    # the army
    ang = turn_of(t); op = 1 - ss((t - OPENR + .9) / 1.3); op[0] = max(op[0], BL(HIT + .1, HIT + .5, t) * (1 - BL(T['SHUTS'] - .15, T['SHUTS'] + .55, t)) * .0); P, yaw, u, ph = WH.at(ang, ang / .055, op); P, yaw, tl = wake(P, yaw, t); PP = np.c_[PX[:, 0], PX[:, 1], np.zeros(NP_)]; ARMY.put(np.r_[P, PP], np.r_[yaw, np.full(NP_, math.pi)], np.r_[u, PX[:, 2].astype(int) if t > 6. else np.full(NP_, -1)], np.r_[ph, RND[NS:, 0]], C, near=28. if 12 < t < 68 else 60., sc=np.r_[WH.h, RND[NS:, 1] * .1 + .95], tilt=np.r_[tl, np.zeros(NP_)], look=look); KING.location = (0, 3.2 if t < 9 else 24.3, 0); KING.hide_render = 35 < t < 64
    # him
    p, yw = at_(GP, t), at_(GY, t); big = 2.1 - .6 * BL(1., 6., t) if t < 8 else 1.; k = at_(GK, t); foot = t > FLASH; gone = t > 63.9
    R.put(t + .55 if t < 8 else t, (p[0], p[1], 0), yw, run=at_(GR, t) + 1.265, dist=at_(GD, t), k=k); R.root.scale = (big,) * 3; R.show(True, not foot); REINS.hide_render = foot; SU.show(not foot)
    if foot: R.root.location = (WRECK[0], WRECK[1], -.05); R.root.rotation_euler = (.16, .30, 2.5); R.wh[0].hide_render = True; R.fl.hide_render = R.body.hide_render = False
    LOOSE.hide_render = not foot; S_ = AB.root
    if not foot:
        if S_.parent is not R.root: S_.parent = R.root
        S_.location = (.05, .22, .96); sp = 0. if t < 36 else BL(36., 37., t) * (1 - BL(49.5, 50.8, t)) * (.9 * math.sin(t * 3.1) + .5 * math.sin(t * 5.3)) + .35 * BL(40, 41, t) * (1 - BL(49., 50.5, t)) * math.sin(t * 8); S_.rotation_euler = (0, 0, sp); gust = .35 + .65 * k; lazy(AB, t, 6 if t < 14.5 else 1, VC.keys_pose(CARK, t), ride_kit(t), t, wind=(0, .35 + .65 * k, -.30 - .45 * (1 - k)), gust=gust); AB.show(True)
        if 6 < t < 54: lazy(SU, t, 12 if t < 16 or t > 23 else 3, dict(W.STAND, lean=.30, pants=1, hips=.52, kn=2, R=(-.02, -.42, -.02), L=(.02, -.42, -.02), aR=(-.24, -.16, .10), aL=(.24, -.16, .10)), lambda m, r, l, hd, ch: m.tube('leather', [np.array(r), np.array(l)], .012, 4), t)
        elif t < 6: lazy(SU, t, 999, dict(W.STAND, lean=.30, pants=1, hips=.86, R=(-.02, -.42, -.12), L=(.02, -.42, -.12)), None, 0.)
    else:
        S_.parent = None; AB.show(not gone); slow = 60.2 + (t - 60.2) * .38 if t > 60.2 else t
        if not gone: S_.location = (0, 0, 0); S_.rotation_euler = (0, 0, FACE + 1.05 * (1 - BL(CB + .1, CB + .6, t)) - .25 * BL(CB + .6, SWW, t) * (1 - BL(CS, LI, t))); rr, ll, hd, ch = AB.put(VC.keys_pose(FOOTK, t), foot_kit(t), slow, wind=(.85, .25, .05), gust=.8); mid = (np.array(rr) + np.array(ll)) / 2
        # the wheel: lying by his foot, then in his hands, then over his head
        q = BL(LI + .16, LI + .48, t); rz = Matrix.Rotation(FACE, 3, 'Z'); ly = np.array((.78, -1.02, .09)); flat = Matrix.Rotation(math.radians(90), 3, 'Y').to_quaternion(); stand = Matrix.Rotation(math.radians(90), 3, 'Z').to_quaternion()
        if t < LI + .16: LOOSE.location = rz @ V(ly); LOOSE.rotation_quaternion = rz.to_quaternion() @ flat
        elif not gone: e = BL(LI + .25, LW, t); c = mid + np.array((0, -.16 - .62 * (1 - e) ** 1.4 + .14 * e, .0 + .72 * e)); tipq = flat.slerp(stand, e ** .55); LOOSE.location = rz @ V(ly * (1 - q) + c * q); LOOSE.rotation_quaternion = rz.to_quaternion() @ tipq @ Matrix.Rotation(.5 * e + max(0, slow - 60.2) * .25, 3, 'X').to_quaternion()
        else: LOOSE.location = (.5, .4, .09); LOOSE.rotation_quaternion = flat
    # the ring his bow makes; the other archer, in light, behind him
    rk = BL(T['BOW'] - .6, T['BOW'] + .2, t) * (1 - BL(49.3, 50.3, t)); M_ = AB.root.matrix_world if not foot else None; bpy.context.view_layer.update()
    for o, kk in ((RING, 2.3), (HALO, .30)):
        setk(o, rk * kk * (.85 + .15 * math.sin(t * 37)))
        if rk > 0: c = np.array(R.root.matrix_world @ V((.05, .15, 2.45))); f = C - c; o.location = c; o.rotation_quaternion = V(f * np.array((1, 1, .4))).to_track_quat('Z', 'Y') @ Matrix.Rotation(.35 * math.sin(t * 5), 3, 'X').to_quaternion(); o.scale = (1 + .03 * math.sin(t * 23),) * 3
    gk = BL(T['BOY'] - .9, T['ARJUNA'] + .1, t) * (1 - BL(T['HOW'] - .35, T['HOW'] + .15, t)); [setattr(o, 'hide_render', gk < .01) for o in (GH.fig, GH.kit)]; GMAT.node_tree.nodes['k'].outputs[0].default_value = gk * .85
    if gk > .01: GH.root.location = (-3.5, -1.2, 1.2 + .8 * gk); GH.root.rotation_euler = (0, 0, math.radians(62)); GH.root.scale = (5.6,) * 3
    # Jayadratha shuts the gap
    q = BL(T['SHUTS'] - .9, T['JAYA'] + .1, t); JC.put(t, (-15 * (1 - q), -116.2 - .6 * q, 0), math.radians(75 * (1 - q)), 15 * q, .8 * (0 < q < .95)); on = T['BUT'] - .2 < t < 64; 
    for o in JC.root.children: o.hide_render = not on
    JA.show(on and True)
    if on and t < 36: w = BL(T['JAYA'] - .1, T['JAYA'] + .5, t); lazy(JA, t, 1 if 29.8 < t < 33 else 6, VC.lerp_pose(dict(W.STAND, grip=1.1), dict(W.STAND, twist=-.10, lean=.06, R=(-.34, -.10, .44), L=(.36, -.26, -.34), head=-.03), w), lambda m, r, l, hd, ch: (VC.sword(m, r, (-.25, -.15, 1), 1.05), W.shield(m, np.array(l) + (0, -.10, .02), (.15, -1, .1), .42)), t, wind=(.3, .6, -.2))
    tk = BL(T['BOON'] - .1, T['SHIVA'] + .25, t) * (1 - BL(33.9, 34.5, t)); setk(TRI, tk * 1.15 * (.9 + .1 * math.sin(t * 21))); TRI.location = (0, -112.6, -3.5 + 3.5 * tk); TRI.scale = (.92,) * 3
    for (x, y, di, kk), c_, a_, n_ in zip(chasers(t), (BC, YC), (BH, YU), (0, 1)):
        c_.put(t, (x, y, 0), math.pi, di, kk); [setattr(o, 'hide_render', t < 9.) for o in c_.root.children if o.type == 'MESH']; a_.show(t >= 9.); low = BL(70, 71, t)
        if 13 < t < 36 or 66 < t: lazy(a_, t, 2 if t > 73 else 6, VC.lerp_pose(dict(W.STAND, grip=1.1), dict(W.STAND, grip=1.1, head=.55, lean=.16, R=(-.12, -.26, -.34), L=(.12, -.26, -.34)), low), (lambda m, r, l, hd, ch: VC.gada(m, r, (-.25, -.25 - .5 * low, 1 - 1.5 * low))) if n_ == 0 else (lambda m, r, l, hd, ch: W.spear(m, r, (.02, -.06, 1), 2.6)), t)
    # the six
    for i, (c_, a_) in enumerate(zip(SIXC, SIXA)):
        pp, an = six_at(i, t); mv = FLASH < t < FLASH + 1.4; c_.put(t, (*pp, 0), math.atan2(-math.cos(an), math.sin(an)), 21 - np.linalg.norm(pp), .8 if mv else 0.); aim = BL(FLASH - .2, FLASH + .6, t) * (1 - BL(63.5, 64.5, t))
        if i < 2 and 41.7 < t < 51.2 or (i, round(t * 24) // (4 if FLASH - .2 < t < FLASH + .8 else 96)) != a_.parts:
            a_.parts = (i, round(t * 24) // (4 if FLASH - .2 < t < FLASH + .8 else 96)); base = dict(W.STAND, grip=1.1); a_.L['smile'] = .2 + .8 * BL(T['SMILES'] - .4, T['SMILES'] + .2, t) if i == 0 else 0
            if i == 0: base = VC.keys_pose([(41., dict(base, head=.02)), (T['SMILES'] + .1, dict(base, head=-.06, R=(-.14, -.34, -.14))), (43.6, dict(base, head=.03)), (49.8, dict(base, head=.0)), (T['TELLS'], dict(base, head=.10, R=(-.12, -.40, -.02), twist=-.12)), (T['BOWW'], dict(base, head=.04, R=(-.20, -.50, .08), twist=-.18))], t)
            if i == 1: base = VC.keys_pose([(47., dict(base, twist=.10)), (T['KARNA'] + .1, dict(base, twist=-.25, head=-.04, R=(-.14, -.36, -.12))), (T['HOW_E'] - 2., dict(base, twist=-.20, head=.03, R=(-.22, -.44, .00)))], t)
            a_.put(VC.lerp_pose(base, AIM, aim), (lambda m, r, l, hd, ch: W.bow(m, l, (0, -.10, 1), (-.15, -1, 0), 1.65, aim * .8)), t, wind=(.2, .5, -.3))
    # arrows
    PA, DA = [], []; n = 260
    if T['IN'] < t < 49.5:                                    # his: a stream ahead, then to every side
        a = ARR_R[:, 0] * .8; s0 = np.floor((t - a) / .8) * .8 + a; age = t - s0; keep = (s0 > T['IN'] + .2) & (s0 < 49.2); wide = ss((s0 - 35.5) / 2.); N0 = np.array([near_him(x, 0, 0, 2.5) for x in s0]); yy = np.array([at_(GY, x) for x in s0]) + (ARR_R[:, 1] - .5) * (.35 + wide * 1.1 + 5.0 * ss((s0 - 39.6) / 1.)); f = np.stack([np.sin(yy), -np.cos(yy), .02 + .16 * ARR_R[:, 2]], -1); X = N0 + f * (age * 62)[:, None]; X[:, 2] -= 4.9 * age * age; f = f.copy(); f[:, 2] -= 9.8 * age / 62; keep &= X[:, 2] > .1; PA.append(X[keep][:n]); DA.append(f[keep][:n])
    if 36.5 < t < 51.: a = ARR_R[:160, 3] * 1.1; s0 = np.floor((t - a) / 1.1) * 1.1 + a; age = t - s0; an = ARR_R[:160, 4] * TAU; c0 = at_(GP, t); r0 = 34.; src = np.stack([c0[0] * .6 + np.cos(an) * r0, c0[1] * .6 + np.sin(an) * r0, 0 * an + 2.2], -1); dst = np.stack([c0[0] + (ARR_R[:160, 5] - .5) * 9, c0[1] + (ARR_R[:160, 1] - .5) * 9, .1 + 0 * an], -1); q = age / 1.1; X = src + (dst - src) * q[:, None]; X[:, 2] += 9 * q * (1 - q); D = (dst - src) / 1.1; D[:, 2] += 9 * (1 - 2 * q) / 1.1; PA.append(X); DA.append(D)
    if PA: PA, DA = np.concatenate(PA), np.concatenate(DA); ok = np.linalg.norm(PA - C, axis=1) > (3.5 if t < 41.7 else 9.); PA, DA = PA[ok], DA[ok]
    ARR.put(PA if len(PA) else np.zeros((0, 3)), DA if len(DA) else np.zeros((0, 3)))
    PA, DA = [], []
    if FLASH + .4 < t < 60.6:                                 # the six shoot; most fall about his feet and stand there
        a = ARR_R[:170, 0]; s0 = FLASH + .5 + a * 7.2; age = np.clip(t - s0, 0, .36); on = t > s0; i6 = (ARR_R[:170, 1] * 6).astype(int); ar = np.radians(A1[i6]); src = np.stack([np.cos(ar) * 12.4, np.sin(ar) * 12.4, 0 * ar + 2.6], -1); an = ARR_R[:170, 2] * TAU; rr_ = 1.5 + 3.8 * ARR_R[:170, 3]; dst = np.stack([np.cos(an) * rr_, np.sin(an) * rr_, 0 * an - .12], -1); cs = (dst[:, :2] @ -SUND) / np.maximum(rr_, .1); on &= ~((cs > .55) & (rr_ > 2.)); q = age / .36; X = src + (dst - src) * q[:, None]; X[:, 2] += 1.6 * q * (1 - q); D = (dst - src); D[:, 2] += 1.6 * (1 - 2 * q); PA, DA = X[on], D[on]
        for tc, z in ((CB, 1.5), (CS, 1.75)):
            if tc - .16 < t < tc + .25: q = (t - tc) / .16; b = np.array((1., 0.)) * 0 + SIDE; PA = np.r_[PA, [(*(b * 7 * -q + (-SUND) * .6), z)]]; DA = np.r_[DA, [(*-b, -.02)]]
    elif t >= 60.6: a = ARR_R[:170, 0]; an = ARR_R[:170, 2] * TAU; rr_ = 1.5 + 3.8 * ARR_R[:170, 3]; i6 = (ARR_R[:170, 1] * 6).astype(int); ar = np.radians(A1[i6]); dst = np.stack([np.cos(an) * rr_, np.sin(an) * rr_, 0 * an - .12], -1); src = np.stack([np.cos(ar) * 12.4, np.sin(ar) * 12.4, 0 * ar + 2.6], -1); cs = (dst[:, :2] @ -SUND) / np.maximum(rr_, .1); on = ~((cs > .55) & (rr_ > 2.)); D = dst - src; D[:, 2] -= 1.6; PA, DA = dst[on], D[on]
    if len(PA): PA, DA = np.asarray(PA), np.asarray(DA); ok = np.linalg.norm(PA - C, axis=1) > 3.6; PA, DA = PA[ok], DA[ok]
    FARR.put(PA, DA)
    # sparks: where steel meets steel, where the wall broke, the boon; the light that leaves him
    X, Z, K = [np.zeros((0, 3))], [np.zeros(0)], [np.zeros((0, 3))]; r = SP_R
    for tc, c, n, v, col, life in ((HIT, (0, -115, 2.0), 150, 13., (1., .62, .24), .9), (CB, (*(-SUND * .6), 1.5), 90, 6., (1., .60, .22), .7), (CS, (*(-SUND * .7), 1.7), 90, 6., (1., .72, .40), .7)):
        a = t - tc
        if 0 < a < life: dv = r[:n, :3] * 2 - 1 + np.array((0, 0, .35)); dv /= np.linalg.norm(dv, axis=1)[:, None]; w = v * (.3 + r[:n, 3]); x = np.array(c) + dv * (w * a * (1 - .35 * a))[:, None]; x[:, 2] -= 4.9 * a * a; f = (1 - a / life) ** 1.5; X.append(x); Z.append(.011 + .016 * r[:n, 4]); K.append(np.array(col)[None] * (5 * f * (.4 + r[:n, 5]))[:, None])
    if tk > .01: n = 110; a = (r[:n, 0] + t * .5) % 1; an = r[:n, 1] * TAU; X.append(np.stack([np.cos(an) * (1.4 + 5 * r[:n, 2]), -114 + np.sin(an) * (1. + 3 * r[:n, 2]), .5 + a * 11], -1)); Z.append(.05 + .05 * r[:n, 3]); K.append(np.array((.5, .75, 1.3))[None] * (tk * 3.5 * np.sin(a * math.pi))[:, None])
    if t > 52.5: n = 90; a = (r[:n, 0] + t * .07) % 1; an = r[:n, 1] * TAU; w = 1 + 6 * r[:n, 2]; e = BL(52.5, 54, t) * (1 - BL(63.5, 65., t)); X.append(np.stack([np.cos(an) * w + .4 * np.sin(t + r[:n, 3] * 9), np.sin(an) * w, .2 + 5 * a], -1)); Z.append(np.full(n, .016)); K.append(np.array((1., .48, .16))[None] * (e * 2.6 * np.sin(a * math.pi))[:, None])
    SPR.put(np.concatenate(X), np.concatenate(Z), np.concatenate(K), C)
    s1 = BL(63.3, 64., t); hi = BL(63.4, 68.2, t); sl = [(*(-SUND * (-9 * hi)), 2.5 + 128 * hi)]; kl = s1 * (1 - BL(68.0, 69.2, t)); hub = BL(68.8, 70., t) * float(np.clip((C[2] - 14) / 25, 0, 1)); dd = np.linalg.norm(np.array(sl[0]) - C); SUNG.put([sl[0], sl[0], (0, 0, 2.2), (0, 0, 2.2)], np.array([.011 * dd + .12, .055 * dd + .3, 1.5, 2.1]), np.array([(1., .80, .45), (1., .55, .2), (1., .78, .42), (1., .50, .18)]) * np.array([2.2 * kl, .34 * kl, 3.4 * hub, 1.1 * hub])[:, None], C)
    # dust
    r = TRAIL.r; a = (r[:, 1] + t * .55) % 1; lag = .18 + a * 1.9; B = np.array([at_(GP, max(t - x, -1.9)) if not (t > 8 > t - x or t > 31.6 > t - x) else (999., 999.) for x in lag]) if t > 8 else np.stack([p[0] + 0 * a, p[1] - 4. - a * 46], -1); mv = np.array([at_(SPD, t - x) for x in lag]) if t > 8 else 15.; wd = (r[:, 2] - .5) * (2.2 + 6 * a); q = np.c_[B[:, 0] + wd, B[:, 1] + wd * (r[:, 5] - .5), .4 + a * (2.6 + 3.5 * r[:, 3])]; q[:, 2] *= big if t < 8 else 1; nr = np.clip((np.linalg.norm(q - C, axis=1) - 3.) / 6., 0, 1); TRAIL.put(q, (1.8 + 6.2 * a) if t < 8 else (1.1 + 3.4 * a), .36 * (1 - a) ** 1.1 * np.clip(a * 9, 0, 1) * np.clip(mv / 8., 0, 1) * nr, cam, warm(t))
    r = RISE.r; rad = np.array([g[0] for g in RINGS])[(r[:, 1] * 7).astype(int)] + (r[:, 2] - .5) * 12; an = r[:, 3] * TAU + ang * .8; a = (r[:, 4] + t * .10) % 1; q = np.stack([np.cos(an) * rad, np.sin(an) * rad, .8 + a * 7], -1); nr = np.clip((np.linalg.norm(q - C, axis=1) - 8.) / 16., 0, 1); RISE.put(q, 4.5 + 7 * a, .055 * np.sin(math.pi * a) * nr * (1 - .6 * BL(64, 69, t)), cam, warm(t))
    r = BURST.r; EV = [(HIT, (0, -113))] + [(x, at_(GP, x)) for x in BRK[1:]] + [(T['SHUTS'] + .45, (0, -118)), (T['HOLDS'] + .1, (4, -124)), (T['HOLDS'] + .1, (-4, -124)), (FLASH, tuple(WRECK))]; e = (r[:, 7] * len(EV)).astype(int); te = np.array([x[0] for x in EV])[e] + .25 * r[:, 6]; ce = np.array([x[1] for x in EV], float)[e]; a = t - te; life = 1.7 + 1.1 * r[:, 1]; on = (a > 0) & (a < life); q_ = np.clip(a / life, 0, 1); an = r[:, 2] * TAU; w = (1. + 9 * r[:, 3]) * (1 - np.exp(-np.maximum(a, 0) * 2.6)); q = np.c_[ce[:, 0] + np.cos(an) * w, ce[:, 1] + np.sin(an) * w, .6 + (1. + 4.5 * r[:, 4]) * (1 - np.exp(-np.maximum(a, 0) * 1.8))]; nr = np.clip((np.linalg.norm(q - C, axis=1) - 2.5) / 6., 0, 1); BURST.put(q, 1.2 + 3.8 * q_, on * .50 * (1 - q_) ** 1.3 * np.clip(a * 12, 0, 1) * nr, cam, warm(t))
    r = FOG.r; an = r[:, 1] * TAU + t * .03; w = 15 + 30 * r[:, 2]; q = np.stack([np.cos(an) * w, np.sin(an) * w, .6 + 4.5 * r[:, 3] ** 2], -1); nr = np.clip((np.linalg.norm(q - C, axis=1) - 7.) / 12., 0, 1); FOG.put(q, 4 + 6 * r[:, 4], .13 * BL(37, 40, t) * (1 - .5 * BL(64, 69, t)) * nr, cam, warm(t))


SP_R = np.random.default_rng(21).uniform(size=(200, 6)); ARR_R = np.random.default_rng(22).uniform(size=(260, 6)); rr = np.array([np.linalg.norm(at_(GP, t)) for t in np.arange(35.5, 40.2, .02)]); BRK = [HIT] + [35.5 + .02 * int(np.argmax(rr < x + 2.)) for x in BREAK_R[1:]]; print('breaks', [round(x, 2) for x in BRK])
GMAT = glowmat('archer', (1., .66, .24), 0., 3.2); GH.put(AIM, lambda m, r, l, hd, ch: (lambda nk: m.tube('cream', [nk, np.array(l) + (np.array(l) - nk) * .25], .012, 5))(W.bow(m, l, (0, -.10, 1), (-.15, -1, 0), 1.9, 1.)), 1.)
for o in (GH.fig, GH.kit):
    o.visible_shadow = False
    for i in range(len(o.data.materials)): o.data.materials[i] = GMAT
print('BUILT %.1fs' % (time.time() - t0), flush=True); 
if A.get('prof'):
    import cProfile, pstats; frame(1.); pr = cProfile.Profile(); pr.enable(); [frame(float(x)) for x in A['prof'].split(',')]; pr.disable(); pstats.Stats(pr).sort_stats('tottime').print_stats(16); sys.exit()
if 'track' in A:          # the six, him, Jayadratha on screen, and how fast the eye moves -> src/scenes/chakra_track.js
    from bpy_extras.object_utils import world_to_camera_view as wv
    pts = {'him': (0, 0, 1.2), 'jaya': (0, -116.4, 3.4), **{'six%d' % i: (*six_at(i, 54.)[0], 1.6) for i in range(6)}}; out = {k: [] for k in [*pts, 'cam']}; prev = None
    for f in range(int((T['CARD'] + .6) * 24)):
        P, fw = FL.put(cam, f / 24); bpy.context.view_layer.update(); nx = FL.at(f / 24 + 1 / 24)[0]; v = (np.array(nx) - np.array(P)) * 24; sp = float(np.linalg.norm(v)); fa = np.array(fw); turn = 0. if prev is None else float(np.linalg.norm(fa - prev)) * 24; prev = fa; w = V(v / sp * 200 + np.array(P)) if sp > .5 else V(np.array(P) + fa * 200); q = wv(sc, cam, w)
        x, y = (q.x * 1080, (1 - q.y) * 1920) if q.z > 0 else (540, 960); h = max(3., float(P[2])); out['cam'].append([round(sp / h * (1 if q.z > 0 else .5), 2), round(float(np.clip(x, -400, 1480))), round(float(np.clip(y, 0, 1920))), round(turn, 2)])
        for k, c in pts.items(): q = wv(sc, cam, V(c)); out[k].append([round(q.x * 1080), round((1 - q.y) * 1920), round(q.z, 1)])
    open(os.path.join(ROOT, 'src/scenes/chakra_track.js'), 'w').write('// written by blender/chakra.py --track: screen positions per frame [x, y, depth]; cam: [speed over height, x, y of the point of flight, turn rad/s]\nconst TRACK = ' + json.dumps(out) + ';\n'); print('TRACK', len(out['cam'])); sys.exit()
people.on_frame(frame); core.run('out/chakra_plates', T['CARD'] + .45, None)
