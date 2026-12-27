# rk/lothal.py: a Harappan port, to the measurements in S. R. Rao, Lothal: A Harappan Port Town (ASI Memoir 78). Metres, z up, x east, y north; the wharf's top is z 0.
#   Mason, house, ruin       mud-brick houses with flat roofs, parapets, beams, awnings (12 kinds), and the low walls that are left of them
#   dock_walls, warehouse    the brick basin (218 x 37 m, a 12.5 m inlet in its north wall) and the podium with its cubical blocks: `old` = the 12 found, else all 64 under a timber hall
#   Land, Water              one terrain with the basin, the gully and the river cut into it, and the water that fills them: water(t, river, front) runs down the dock from the inlet
#   ship                     a 19 m trader: one mast, a square striped sail, a reed cabin, two steering oars (after the terracotta models)
#   Town                     streets of houses that come up out of the ground, nearest first; Porters: people on the wharf
# First used by reel/lothal.
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector
from . import core, mats, macro as M, dwarka as DW, kovil as KV, setu, squirrel as SQ
from .macro import NT
V = Vector; fb, ssn = DW.fb, DW.ssn
DOCK = (0., 36.6, -109., 109.); GAP = (12.2, 24.7); FLOOR = -4.0; FULL = -1.15


# ------------------------------------------------------------------ materials
_P = {}
def palette(haze=1100., hcol=(.66, .52, .40)):
    if _P: return _P
    P = mats.principled
    def straw(name, a, b):
        m = P(name, a, .9); n = NT(m); co = n('TexCoord').outputs['Object']; mp = n('Mapping', Vector=co); mp.inputs['Scale'].default_value = (1.2, 14., 14.); z = n('TexNoise', Scale=2.2, Detail=5., Vector=mp.outputs[0]).outputs[0]; n.l(n.mix(n.rng(z, .35, .68), a, b), n.p.inputs['Base Color']); n.l(n.bump(z, .8, .05), n.p.inputs['Normal']); return m
    _P.update(mud=soil('lomud', a=(.345, .245, .155), b=(.265, .182, .112), crack=.6), lime=mats.pbr_mat('lolime', 'Plaster003', .28, (.86, .70, .52), 1., .8, var=.16), brick=KV.brick_mat('lobrick', .06, rest=False, soot=.12), wood=mats.pbr_mat('lowood', 'Wood066', .5, (.52, .40, .30), 1., 1.),
              thatch=straw('lothatch', (.17, .115, .055), (.42, .31, .16)), dark=P('lodark', (.022, .016, .012), .95), red=P('lored', (.50, .085, .035), .85), blue=P('loblue', (.055, .13, .27), .85), white=P('lowhite', (.74, .66, .53), .85), pot=P('lopot', (.42, .15, .07), .7), leaf=P('loleaf', (.075, .115, .025), .7))
    for m in _P.values(): setu.fog(m, haze, hcol)
    return _P


def soil(name, sc=1., a=(.355, .250, .155), b=(.185, .125, .078), crack=.75, cell=1.9, deep=1.1):
    """Trodden grey-brown earth of the Bhal: patches, grit, fine cracks. sc = units per metre."""
    m = mats.principled(name, a, .95); n = NT(m); co = n('NewGeometry').outputs['Position'] if sc != 1. else n('TexCoord').outputs['Object']; z = n('TexNoise', Scale=.42 / sc, Detail=9., Roughness=.66, Vector=co).outputs[0]; f = n('TexNoise', Scale=7. / sc, Detail=8., Roughness=.72, Vector=co).outputs[0]; w = n('TexNoise', Scale=1.26 * cell / sc, Detail=3., Vector=co); wv = n('VectorMath', {'operation': 'ADD'}); n.l(co, wv.inputs[0]); sv = n('VectorMath', {'operation': 'SCALE'}); n.l(w.outputs['Color'], sv.inputs[0]); sv.inputs['Scale'].default_value = .61 * sc / cell; n.l(sv.outputs[0], wv.inputs[1]); vo = n('TexVoronoi', {'feature': 'DISTANCE_TO_EDGE'}, Scale=cell / sc, Vector=wv.outputs[0]).outputs['Distance']; ck = n.m('MULTIPLY', n.rng(vo, .035, .004), n.m('MULTIPLY', n.rng(z, .46, .60), crack))
    gr = n('TexVoronoi', Scale=15. / sc, Vector=co); pb = n.m('MULTIPLY', n.rng(gr.outputs['Distance'], .22, .12), n.rng(n('SeparateColor', Color=gr.outputs['Color']).outputs[0], .72, .76)); c = n.mix(n.rng(z, .34, .66), a, b); c = n.mix(n.m('MULTIPLY', n.rng(f, .42, .72), .55), c, n.mix(1., c, (.52, .47, .42), 'MULTIPLY')); c = n.mix(n.m('MULTIPLY', pb, .6), c, (.44, .33, .24)); c = n.mix(ck, c, (.050, .034, .022)); n.l(c, n.p.inputs['Base Color'])
    h = n.m('ADD', n.m('ADD', n.m('MULTIPLY', f, .55), n.m('MULTIPLY', z, .8)), n.m('SUBTRACT', n.m('MULTIPLY', pb, .35), n.m('MULTIPLY', ck, deep))); n.l(n.bump(h, .75, .055 * sc), n.p.inputs['Normal']); n.p.inputs['Specular IOR Level'].default_value = .15; return m


class Mason(DW.Mason):
    KEYS = ('mud', 'lime', 'brick', 'wood', 'thatch', 'dark', 'red', 'blue', 'white', 'pot', 'leaf')
    def mesh(s, name):
        me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(s.P).tolist(), [], s.Q); P = palette(); [me.materials.append(P[k]) for k in s.KEYS]; me.polygons.foreach_set('material_index', s.K); me.polygons.foreach_set('use_smooth', s.S); me.update(); return me
    def obj(s, name, g, loc=(0, 0, 0)): o = bpy.data.objects.new(name, s.mesh(name)); o.location = loc; core.coll(g).objects.link(o); return o
    def sheet(s, key, P, th=.08):
        """A tilted cloth or thatch: four corners, a little thick."""
        P = np.array(P, float); s.add(key, np.concatenate([P, P - np.array((0, 0, th))]), ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)))
    def jar(s, at, k=1., key='pot'): s.turn(key, [(r * k, z * k) for r, z in ((0, 0), (.16, 0), (.34, .22), (.38, .45), (.30, .68), (.17, .80), (.21, .88), (.15, .88), (.0, .80))], at, 10)


def house(seed):
    r = random.Random(seed); m = Mason(); k = r.choice(('mud', 'mud', 'lime')); W, D, H = r.uniform(8.5, 13), r.uniform(7.5, 11), r.uniform(3.0, 3.6)
    def block(x, y, z, w, d, h):
        if z == 0: m.box('brick', (x, y, .25), (w + .35, d + .35, 1.3))
        m.box(k, (x, y, z + h / 2), (w, d, h))
        for a, b, c, e in ((x, y - d / 2 + .15, w, .3), (x, y + d / 2 - .15, w, .3), (x - w / 2 + .15, y, .3, d), (x + w / 2 - .15, y, .3, d)): m.box(k, (a, b, z + h + .28), (c, e, .56))
        [m.box('wood', (x - w / 2 + .8 + i * 1.45, y, z + h - .30), (.17, d + .75, .17)) for i in range(int((w - .8) / 1.45))]
        for sx in (-1, 1): [m.box('dark', (x + sx * w / 2, y + r.uniform(-.3, .3) * d, z + h * .62), (.12, .55, .5)) for _ in range(2)]
        for sy in (-1, 1): m.box('dark', (x + r.uniform(-.1, .1) * w + .5, y + sy * d / 2, z + 1.02), (1.05, .14, 2.05)); m.box('wood', (x + .5, y + sy * (d / 2 + .04), z + 2.2), (1.7, .16, .2)); m.box('dark', (x - w * .3, y + sy * d / 2, z + h * .6), (.6, .12, .5))
    block(0, 0, 0, W, D, H); u = r.random()
    if u < .62: w2, d2 = W * r.uniform(.42, .62), D * r.uniform(.6, .98); block((W - w2) / 2 * r.choice((-1, 1)), (D - d2) / 2 * r.choice((-1, 1)), H, w2, d2, r.uniform(2.5, 2.9))
    if r.random() < .6:
        c = r.choice(('thatch', 'thatch', 'red', 'blue', 'white')); a = r.uniform(3, W - 2); m.sheet(c, ((-a / 2, -D / 2, 2.75), (a / 2, -D / 2, 2.75), (a / 2, -D / 2 - 2.3, 2.2), (-a / 2, -D / 2 - 2.3, 2.2))); [m.box('wood', (q * a / 2 * .94, -D / 2 - 2.2, 1.1), (.13, .13, 2.2)) for q in (-1, 1)]
    if u >= .62 and r.random() < .6: a = W * .4; [m.box('wood', (x, y, H + 1.0), (.12, .12, 2.)) for x in (-a / 2, a / 2) for y in (-1.6, 1.6)]; m.sheet(r.choice(('thatch', 'white', 'red')), ((-a / 2 - .3, -2, H + 2.1), (a / 2 + .3, -2, H + 2.1), (a / 2 + .3, 2, H + 1.9), (-a / 2 - .3, 2, H + 1.9)))
    [m.jar((r.uniform(-.38, .38) * W, r.uniform(-.38, .38) * D, H), r.uniform(.8, 1.3)) for _ in range(3)]; return m.mesh('house%d' % seed)
def ruin(seed):
    """What is left: walls to the knee, one room paved."""
    r = random.Random(seed); m = Mason(); W, D = r.uniform(8, 12), r.uniform(7, 10); c1, c2 = r.uniform(-.2, .2) * W, r.uniform(-.2, .2) * D
    for a, b, w, d in ((0, -D / 2, W, .55), (0, D / 2, W, .55), (-W / 2, 0, .55, D), (W / 2, 0, .55, D), (c1, 0, .5, D), (W / 4, c2, W / 2, .5)):
        n = max(2, int(max(w, d) / 1.6))
        for i in range(n):
            if r.random() < .12: continue
            q = (i + .5) / n - .5; h = r.uniform(.35, .95); m.box('brick' if r.random() < .6 else 'mud', (a + (q * w if w > d else 0), b + (q * d if d >= w else 0), h / 2 - .1), (w / n + .02 if w > d else w, d / n + .02 if d >= w else d, h + .2))
    m.box('brick', (c1 / 2 + W * .3, c2 - D * .22, .05), (W * .3, D * .3, .16)); return m.mesh('ruin%d' % seed)


# ------------------------------------------------------------------ the dock and the warehouse
def dock_walls(g='dock', top=0.):
    x0, x1, y0, y1 = DOCK; m = Mason(); z = lambda a, b: ((a + b) / 2, b - a); zc, zh = z(FLOOR - .8, top)
    for i, (t, zz) in enumerate(((1.1, top), (1.45, top - 1.5), (1.85, top - 2.8))):
        c, h = z(FLOOR - .8, zz); m.box('brick', (x0 - t / 2, 0, c), (t, y1 - y0 + 2 * t, h)); m.box('brick', (x1 + t / 2, 0, c), (t, y1 - y0 + 2 * t, h)); m.box('brick', ((x0 + x1) / 2, y0 - t / 2, c), (x1 - x0, t, h))
        for a, b in ((x0, GAP[0]), (GAP[1], x1)): m.box('brick', ((a + b) / 2, y1 + t / 2, c), (b - a, t, h))
    m.box('brick', (18.4, y1 + .6, FLOOR + .1), (12.6, 1.8, 1.2)); return m.obj('dockwalls', g)
def wharf(g='dock'):
    """The mud-brick platform between the dock and the town."""
    m = Mason(); m.box('mud', (-13.2, 2, -.62), (24.2, 240, 1.2)); [m.box('wood', (-1.9, y, .45), (.32, .32, 1.3)) for y in np.arange(-74, 106, 13.)]; return m.obj('wharf', g)
WH = (-51., -85.)          # the middle of the warehouse podium
def warehouse(old=True, g='ware', roof=True):
    r = random.Random(4); m = Mason(); T = 4.1
    if old:
        m.box('mud', (0, 0, T / 2 - .4), (49, 41, T + .8)); m.box('brick', (24.7, 0, .7), (.5, 41, 2.2))
        for i in range(4):
            for j in range(3): x, y = -14 + i * 4.88, 14 - j * 4.88; h = r.uniform(.75, 1.05); m.box('mud', (x, y, T + h / 2), (3.66, 3.66, h)); [m.box('brick', (x + r.uniform(-1.2, 1.2), y + r.uniform(-1.2, 1.2), T + h + .02), (r.uniform(.5, 1.6), r.uniform(.5, 1.6), .10)) for _ in range(5)]
    else:
        for i in range(8):
            for j in range(8):
                x, y = -17.1 + i * 4.88, -17.1 + j * 4.88; m.box('mud', (x, y, T + .55), (3.66, 3.66, 1.1)); [m.box('wood', (x + a * 1.5, y + b * 1.5, T + 3.0), (.22, .22, 4.0)) for a in (-1, 1) for b in (-1, 1)]
                for _ in range(r.randrange(2, 5)): a, b = r.uniform(-1, 1), r.uniform(-1, 1); m.jar((x + a, y + b, T + 1.1), r.uniform(1., 1.5)) if r.random() < .5 else m.box(r.choice(('white', 'white', 'red', 'blue')), (x + a, y + b, T + 1.55), (1.1, .8, .9))
        if roof:
            for i in range(4): x = -14.7 + i * 9.76; [m.sheet('thatch', ((x, -20.6, T + 7.2), (x, 20.6, T + 7.2), (x + s * 5.0, 20.6, T + 4.9), (x + s * 5.0, -20.6, T + 4.9)), .3) for s in (-1, 1)]
        [m.box('mud', (24.5 + i * 1.15, -9, T - .35 - i * .42 - 1.5), (1.2, 7, 3.)) for i in range(9)]
    return m.obj('ware_old' if old else 'ware_new', g, (*WH, 0))


def cargo(g='goods', n=150, seed=3):
    """What stands on a working wharf: bales, jars, stacked timber, baskets, sheds of thatch."""
    r = random.Random(seed); m = Mason()
    for y in np.arange(-98, 108, 17.):
        x = r.uniform(-19, -15); w, d = r.uniform(4, 6), r.uniform(5, 8); c = r.choice(('thatch', 'thatch', 'red', 'white', 'blue')); m.sheet(c, ((x - w / 2, y - d / 2, 3.2), (x + w / 2, y - d / 2, 2.6), (x + w / 2, y + d / 2, 2.6), (x - w / 2, y + d / 2, 3.2)), .12); [m.box('wood', (x + a * w * .46, y + b * d * .46, 1.4), (.15, .15, 2.8)) for a in (-1, 1) for b in (-1, 1)]
    for i in range(n):
        x, y = (r.uniform(-21, -13) if i % 3 else r.uniform(-7.5, -3.4)), r.uniform(-104, 106); q = r.random()
        if q < .45: [m.jar((x + a * .8, y + b * .8, 0), r.uniform(1., 1.5)) for a in range(r.randrange(1, 4)) for b in range(r.randrange(1, 3))]
        elif q < .82: k = r.choice(('white', 'white', 'red', 'blue', 'thatch')); [m.box(k, (x + a * 1.1, y + b * .85, .42 + c * .8), (1.0, .78, .78)) for c in range(r.randrange(1, 3)) for a in range(2) for b in range(r.randrange(1, 4))]
        else: [m.box('wood', (x + a * .36, y, .18 + c * .33), (.3, 5.5, .3)) for a in range(4) for c in range(2)]
    return m.obj('goods', g)
def palm(seed=0):
    """A date palm."""
    r = random.Random(seed); m = Mason(); H = r.uniform(6.5, 10); m.turn('wood', [(.30, 0), (.22, H * .3), (.20, H * .8), (.30, H)], (0, 0, 0), 8)
    for i in range(24):
        a = i * 2.4 + r.uniform(-.2, .2); e = r.uniform(-.2, 1.1); L = r.uniform(3.0, 4.0); p = None
        for k in range(6):
            u = k / 5; q = V((math.cos(a) * L * u * math.cos(e * (1 - u * .6)), math.sin(a) * L * u * math.cos(e * (1 - u * .6)), H + L * (math.sin(e) * u - .75 * u * u))); w = .50 * math.sin(math.pi * min(1, .12 + u * .88)) + .03; sd = V((-math.sin(a), math.cos(a), 0)) * w; dr = V((0, 0, -.22 * w))
            if p: m.add('leaf', [p[0], p[1], p[2], q + sd + dr, q, q - sd + dr], ((0, 3, 4, 1), (1, 4, 5, 2)))
            p = (q + sd + dr, q, q - sd + dr)
    return m.mesh('palm%d' % seed)


# ------------------------------------------------------------------ land and water
RIV = np.array([(-420., -900.), (-330., -200.), (-300., 120.), (-215., 330.), (40., 620.), (130., 1100.), (-160., 2600.)])
def _near(X, Y, P):
    d = np.full(np.broadcast(X, Y).shape, 1e9)
    for (ax, ay), (bx, by) in zip(P, P[1:]): L = (bx - ax) ** 2 + (by - ay) ** 2; u = np.clip(((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / L, 0, 1); d = np.minimum(d, np.hypot(X - ax - u * (bx - ax), Y - ay - u * (by - ay)))
    return d
def ground(X, Y):
    z = 0 * X * Y; h = -.38 + .42 * fb(X * .02 + z, Y * .02 + z, z, 1., 5, 4) * ssn(np.maximum(np.abs(X - 18) - 24, np.abs(Y) - 112), 0, 30)
    h = np.minimum(h, -5.2 + 5.0 * ssn(_near(X, Y, RIV), 52 + .035 * np.maximum(0, Y), 78 + .05 * np.maximum(0, Y)))
    h = np.minimum(h, -4.6 + 4.4 * ssn(np.abs(Y - 168 - 7 * np.sin(X / 60.)), 15, 24) + 9 * ssn(X, 66, 90)); q = (X > GAP[0] - .6) & (X < GAP[1] + .6) & (Y > 108) & (Y < 156); h = np.where(q, np.minimum(h, -3.5), h)
    return np.where((X > -.6) & (X < 37.2) & (Y > -109.6) & (Y < 109.6), FLOOR + .10 * fb(X * .2 + z, Y * .2 + z, z, 1., 8, 4), h)
def _axes():
    f = lambda *p: np.unique(np.round(np.concatenate(p), 3)); a = np.arange
    return f(a(-1.2, 38, .6), a(-90, 90, 2.4), a(-420, 420, 7.), a(-1500, 1500, 36.))[None], f(a(-111, 112, 1.1), a(112, 200, 1.6), a(-190, 420, 6.), a(420, 2600, 34.))[:, None]
def land_mat(haze=1100., hcol=(.66, .52, .40)):
    """Dry, cracked and pale now; dark, wet by the water and green in its fields then (`past`, a keyed value)."""
    m = mats.pbr_mat('loland', 'Ground054', .16, (1.30, 1.06, .78), 1., .9, var=.2); n = NT(m); c = n.p.inputs['Base Color'].links[0].from_socket; g = n('NewGeometry').outputs['Position']; k = n('Value'); k.label = 'past'; k = k.outputs[0]; x = n('SeparateXYZ', Vector=g)
    a = n('TexNoise', Scale=.012, Detail=6., Roughness=.6, Vector=g).outputs[0]; b = n('TexNoise', Scale=.35, Detail=8., Vector=g).outputs[0]; far = n.rng(n.m('MAXIMUM', n.m('SUBTRACT', x.outputs[0], 44.), n.m('SUBTRACT', x.outputs[1], 196.)), 0, 30)
    e = n('TexNoise', Scale=.055, Detail=9., Roughness=.7, Vector=g).outputs[0]; c = n.mix(n.m('MULTIPLY', n.rng(e, .42, .66), .72), c, n.mix(1., c, (.40, .36, .30), 'MULTIPLY')); scr = n('TexVoronoi', Scale=.42, Vector=g).outputs['Distance']; c = n.mix(n.m('MULTIPLY', n.m('MULTIPLY', n.rng(scr, .42, .22), n.rng(a, .44, .56)), .75), c, n.mix(b, (.10, .095, .035), (.24, .19, .08)))
    gr = n.mix(b, (.040, .085, .016), (.14, .18, .045)); c = n.mix(n.m('MULTIPLY', n.m('MULTIPLY', k, far), n.rng(a, .30, .48)), c, gr); wet = n.rng(x.outputs[2], -.9, -1.6); c = n.mix(n.m('MULTIPLY', wet, n.m('ADD', .35, n.m('MULTIPLY', k, .4))), c, n.mix(1., c, (.42, .38, .34), 'MULTIPLY')); n.l(c, n.p.inputs['Base Color']); setu.fog(m, haze, hcol); return m, k.node.outputs[0]
class Land:
    def __init__(s, g='land'): X, Y = _axes(); Z = ground(X, Y); m, s.past = land_mat(); s.G = SQ.Grid('land', Y.size, X.size, m, g, closed=False); s.G.put(np.stack([X + 0 * Z, Y + 0 * Z, Z], -1))
class Water:
    """water(t, river, front): the river's level, and how far (0..1) the flood has run down the dock from the inlet to a level of `full`."""
    def __init__(s, g='water', amp=.10, mat=None):
        s.X, s.Y = _axes(); s.B = ground(s.X, s.Y); s.G, s.f, s.g = DW._sheet('lowater', s.Y.size, s.X.size, mat or DW.sea_mat('lowatm', (.020, .062, .060), clear=0., rough=.07, haze=1100., hcol=(.66, .52, .40)), g, False); s.W = DW.Waves(amp, 5, wind=-80., lo=2.2, hi=26.); s.n = fb(s.X * .16 + 0 * s.Y, s.Y * .16 + 0 * s.X, 0 * s.X * s.Y, 1., 4, 4); s.dock = (s.X > -.9) & (s.X < 37.5) & (s.Y < 109.8) & (s.Y > -110)
    def __call__(s, t, river, front=1., full=FULL, still=1.):
        z, _, _ = s.W(s.X, s.Y, t); go = front * 262. - (110. - s.Y) - 8 * s.n * (front < 1); u = ssn(go, 0, 26.) * (.62 + .38 * ssn(front, .55, 1.)); lv = np.where(s.dock, FLOOR - .7 + (full - FLOOR + .7) * u, river); d = lv - s.B; run = np.where(s.dock, np.exp(-((go - 9.) / 9.) ** 2) * (front < .999), 0.)
        h = np.where(d < .03, s.B - .5, lv + z * still * np.clip(d, 0, 1) + run * (.55 + .8 * fb(s.X * .3 + 0 * s.Y, s.Y * .3 - t * 2, 0 * s.X * s.Y + t * 1.5, 1., 6, 3))); fo = np.clip(1.0 * run + .42 * np.exp(-((d - .10) / .22) ** 2) * ~s.dock + .16 * s.dock * (1 - ssn(front, .9, 1.)) * (s.n + .6), 0, 1)
        s.G.put(np.stack([s.X + 0 * h, s.Y + 0 * h, h], -1)); s.f.data.foreach_set('value', fo.astype(np.float32).ravel()); s.g.data.foreach_set('value', (.35 * run).astype(np.float32).ravel()); s.G.o.data.update()


# ------------------------------------------------------------------ ships
def ship(name, g, L=19., sail=1., stripe='red', seed=0):
    """Sails set (sail 1) or furled (0). Built along +X, the prow at +X; the waterline is z 0."""
    P = palette(); r = random.Random(seed); root = bpy.data.objects.new(name, None); core.coll(g).objects.link(root); n, k = 30, 15; Q = []
    for i in range(n):
        u = i / (n - 1) * 2 - 1; w = L * .145 * (1 - abs(u) ** 2.8) ** .75 + .05; top = L * (.070 + .055 * u ** 2 + .10 * max(0, u - .55) ** 1.3 + .05 * max(0, -u - .6)); bot = -L * .055 * (1 - abs(u) ** 5) - .02
        for j in range(k): a = (j / (k - 1) - .5) * math.pi; Q.append((u * L / 2 * (1 + .10 * max(0, top / L - .07) / .07), w * math.sin(a), top + (bot - top) * max(0., math.cos(a)) ** .55))
    bm = bmesh.new(); v = [bm.verts.new(p) for p in Q]; [bm.faces.new((v[i * k + j], v[i * k + j + 1], v[(i + 1) * k + j + 1], v[(i + 1) * k + j])) for i in range(n - 1) for j in range(k - 1)]
    dk = [(bm.verts.new((v[i * k].co.x, v[i * k].co.y * .96, L * .045)), bm.verts.new((v[i * k].co.x, -v[i * k].co.y * .96, L * .045))) for i in range(2, n - 2)]; [bm.faces.new((dk[i][0], dk[i + 1][0], dk[i + 1][1], dk[i][1])) for i in range(len(dk) - 1)]; o = core.obj_from_bm(name + 'h', bm, P['wood'], g, smooth=True); o.parent = root
    for s in (0, k - 1): M.tube(name + 'gw%d' % s, np.array([Q[i * k + s] for i in range(n)]), .11, P['wood'], g, root)
    M.tube(name + 'mast', np.linspace((.6, 0, 0), (.6, 0, L * .62), 6), .15, P['wood'], g, root); hy, yw = L * .56, L * .25; M.tube(name + 'yard', np.linspace((.75, -yw, hy), (.75, yw, hy), 8), .10, P['wood'], g, root)
    for a in ((L * .49, 0, L * .15), (-L * .47, 0, L * .12)): M.tube(name + 'st%d' % int(a[0]), np.linspace((.6, 0, L * .61), a, 4), .035, P['dark'], g, root)
    for s in (-1, 1): M.tube(name + 'oar%d' % s, np.linspace((-L * .36, s * L * .09, L * .15), (-L * .50, s * L * .15, -L * .05), 6), .10, P['wood'], g, root, radii=[.07, .07, .08, .1, .22, .26])
    m = Mason(); z = L * .045; m.box('thatch', (-L * .20, 0, z + .75), (L * .19, L * .15, 1.5)); [m.sheet('thatch', ((-L * .31, 0, z + 2.3), (-L * .09, 0, z + 2.3), (-L * .09, s * L * .10, z + 1.45), (-L * .31, s * L * .10, z + 1.45)), .12) for s in (-1, 1)]
    for _ in range(9): x, y = r.uniform(.14, .33) * L * r.choice((1, 1, -.05)), r.uniform(-.07, .07) * L; m.jar((x, y, z), 1.3) if r.random() < .5 else m.box(r.choice(('white', 'red', 'blue')), (x, y, z + .4), (1.1, .8, .8))
    b = m.obj(name + 'cargo', g); b.parent = root; ny, nz = 25, 13
    if sail > .5:
        H = L * .40; me = bpy.data.meshes.new(name + 'sail'); vv = [(.85 + 1.7 * math.sin(math.pi * (.12 + .80 * a / (nz - 1))) * (1 - .45 * abs(b_ / (ny - 1) * 2 - 1) ** 2), (b_ / (ny - 1) * 2 - 1) * yw * (.94 - .05 * a / (nz - 1)), hy - H * a / (nz - 1)) for a in range(nz) for b_ in range(ny)]; ff = [(a * ny + c, a * ny + c + 1, (a + 1) * ny + c + 1, (a + 1) * ny + c) for a in range(nz - 1) for c in range(ny - 1)]
        me.from_pydata(vv, [], ff); me.materials.append(P['white']); me.materials.append(P[stripe]); me.polygons.foreach_set('material_index', [1 if (c // 3) % 2 else 0 for a in range(nz - 1) for c in range(ny - 1)]); me.polygons.foreach_set('use_smooth', [True] * len(ff)); s_ = bpy.data.objects.new(name + 'sail', me); core.coll(g).objects.link(s_); s_.parent = root
    else: M.tube(name + 'furl', np.linspace((.95, -yw * .95, hy - .25), (.95, yw * .95, hy - .25), 14), .28, P['white'], g, root, radii=[.18 + .12 * abs(math.sin(i * 1.7)) for i in range(14)])
    return root


# ------------------------------------------------------------------ her stones (1 unit = 10 cm)
def nmat(name, a, b, sc=1.2, rough=.85, bump=.5, d=.06, c=None):
    m = mats.principled(name, a, rough); n = NT(m); co = n('TexCoord').outputs['Object']; ri = n('ObjectInfo').outputs['Random']; z = n('TexNoise', Scale=sc, Detail=9., Roughness=.68, Vector=co).outputs[0]; f = n('TexNoise', Scale=sc * 9, Detail=6., Vector=co).outputs[0]; k = n.mix(n.rng(z, .34, .66), a, b); k = n.mix(n.m('MULTIPLY', ri, .55), k, n.mix(1., k, (.50, .46, .44), 'MULTIPLY'))
    if c: k = n.mix(n.rng(f, .60, .72), k, c)
    n.l(k, n.p.inputs['Base Color']); n.l(n.bump(n.m('ADD', z, n.m('MULTIPLY', f, .35)), bump, d), n.p.inputs['Normal']); n.p.inputs['Specular IOR Level'].default_value = .25; return m
def vermilion_stone(name='verm'):
    """Sandstone, thick with years of vermilion from the top down."""
    m = mats.principled(name, (.4, .3, .2), .8); n = NT(m); co = n('TexCoord').outputs['Object']; x = n('SeparateXYZ', Vector=co).outputs[2]; z = n('TexNoise', Scale=.9, Detail=8., Roughness=.65, Vector=co).outputs[0]; f = n('TexNoise', Scale=9., Detail=7., Vector=co).outputs[0]; st = n.mix(z, (.36, .25, .16), (.56, .42, .28)); vm = n.mix(f, (.40, .030, .008), (.74, .105, .012)); k = n.rng(n.m('ADD', n.m('MULTIPLY', x, .30), n.m('MULTIPLY', z, 1.5)), .95, 1.32); n.l(n.mix(k, st, vm), n.p.inputs['Base Color']); n.l(n.rng(k, 0, 1, .85, .50), n.p.inputs['Roughness']); n.l(n.bump(n.m('ADD', z, n.m('MULTIPLY', f, .5)), .7, .07), n.p.inputs['Normal']); return m
class Shrine:
    """The goddess: five worn grinding stones, vermilion, a red chunri and marigolds, in a horseshoe of old bricks. `.gods` = what is moved, `.ring` = what stays; everything hangs on `.root`."""
    def __init__(s, g='shrine', ring=True, seed=2, lamp=True):
        r = random.Random(seed); s.root = bpy.data.objects.new('shrine', None); core.coll(g).objects.link(s.root); s.gods = []; s.ring = []; ve = vermilion_stone(); bk = nmat('oldbrick', (.36, .135, .070), (.22, .085, .050), 1.1, .92, .8, .08, (.46, .38, .30))
        def add(o, L): o.parent = s.root; L.append(o); return o
        if ring:
            for c in range(3):
                for i in range(15):
                    u = (i + .5 * (c % 2)) / 14; a = math.radians(-52 + 284 * u)
                    if u > 1 or (c == 2 and r.random() < .30): continue
                    o = core.box('bk', (0, 0, 0), (2.75, 1.38, .68), bk, g, bevel=.09, part=False); o.location = (5.1 * math.cos(a) + r.uniform(-.12, .12), 4.4 * math.sin(a) + .6, .32 + c * .70); o.rotation_euler = (r.uniform(-.05, .05), r.uniform(-.05, .05), a + math.pi / 2 + r.uniform(-.12, .12)); add(o, s.ring)
        for q, (x, y, h, w, tl) in enumerate(((0, 1.0, 3.7, 1.0, .05), (-2.0, .7, 2.5, .80, .13), (2.05, .8, 2.9, .78, -.12), (-1.15, -.75, 1.55, .74, .16), (1.15, -.6, 1.9, .70, -.08))):
            n, sg = 26, 48; rr = np.random.RandomState(20 + q); u = np.linspace(0, 1, n)[:, None]; th = np.linspace(0, 2 * math.pi, sg, endpoint=False)[None]; R = w * (1 - np.clip(u * 1.02 - .02, 0, 1) ** (3.6 + rr.rand() * 2)) ** .5 * (.88 + .12 * np.sin(u * 3)); R = R * (1 + .07 * np.sin(2 * th + rr.rand() * 6) + .045 * np.sin(3 * th + 4 * u + rr.rand() * 6) + .03 * np.sin(5 * u * 6 + th)); R = R * (1 - .10 * (np.cos(th - 1.5 * math.pi) > .55))
            o = SQ.Grid('stone%d' % q, n, sg, ve, g).o; o.data.vertices.foreach_set('co', np.stack([R * np.cos(th), R * np.sin(th), -.3 + (h + .3) * u + 0 * th], -1).astype(np.float32).ravel()); o.data.update(); o.location = (x, y, 0); o.rotation_euler = (r.uniform(-.09, .09), tl, r.uniform(0, .5)); add(o, s.gods)
        # the chunri over the tallest stone: red, a gold edge
        rd = mats.principled('chunri', (.60, .012, .020), .7); rd.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value = .4; go = M.gold('chgold', .35, (.95, .62, .20), .4); nu, nv = 60, 26; me = bpy.data.meshes.new('ch'); vv = []
        for j in range(nv):
            q = j / (nv - 1)
            for i in range(nu): a = math.radians(-(180 - 34 * min(1, q * 2.2)) + 2 * (180 - 34 * min(1, q * 2.2)) * i / (nu - 1)) + math.pi / 2; R = 1.10 * min(1, q / .24) ** .5 + .50 * max(0, q - .3) + .20 * max(0, q - .15) * math.sin(a * 8 + 1 + q * 2) + .06 * q * math.sin(a * 19); vv.append((R * math.cos(a), 1.0 + R * .95 * math.sin(a), 3.98 - .32 * min(1, q / .24) ** 2 - 3.9 * max(0, q - .20) + .05 * math.sin(a * 5) * q))
        ff = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]; me.from_pydata(vv, [], ff); me.materials.append(rd); me.materials.append(go); me.polygons.foreach_set('material_index', [1 if j >= nv - 3 or i < 2 or i > nu - 4 else 0 for j in range(nv - 1) for i in range(nu - 1)]); me.polygons.foreach_set('use_smooth', [True] * len(ff)); o = bpy.data.objects.new('ch', me); core.coll(g).objects.link(o); add(o, s.gods)
        fm = nmat('mgold', (.92, .30, .012), (.80, .16, .008), 3., .7, .2, .02); fy = nmat('mgoldy', (.95, .52, .03), (.90, .36, .015), 3., .7, .2, .02); MG = []
        for i in range(4): v, f = M.marigold(i, .42); mm = bpy.data.meshes.new('mg%d' % i); mm.from_pydata([tuple(p) for p in v], [], [tuple(int(k) for k in q) for q in f]); mm.materials.append(fy if i == 3 else fm); MG.append(mm)
        for i in range(34): a = math.radians(196 + 148 * i / 33); o = M.put(MG[i % 4], (2.55 * math.cos(a), .2 + 2.1 * math.sin(a), .35 + .10 * r.random()), (r.uniform(-.5, .5), r.uniform(-.5, .5), r.uniform(0, 6)), 1., g); add(o, s.gods)
        for i in range(16): o = M.put(MG[i % 4], (r.uniform(-4, 4), r.uniform(-4.6, -1.8), .18), (r.uniform(-.8, .8), r.uniform(-.8, .8), r.uniform(0, 6)), r.uniform(.5, .9), g); add(o, s.ring)
        s.lamp = None
        if lamp:
            from . import lamps
            s.lamp = lamps.Hero('ldiya', (0, 0), g, energy=2.4, yaw=.4); s.lamp.root.scale = (13,) * 3; s.lamp.root.location = (1.5, -4.5, .12); s.lamp.root.parent = s.root; s.lamp.light.data['base'] = 420.; s.lamp.E = 420.; s.lamp.light.data.shadow_soft_size = .15
    def show(s, L, on): [setattr(o, 'hide_render', not on) for o in L]


def pagdi(o, me, m, g, seed=0):
    """A wound cotton turban on a Tailor figure (o = the object, me = its mesh with 'neck')."""
    r = random.Random(seed); nk = V(me['neck']); ti = r.uniform(-.16, .16); L = []
    for k in range(4):
        a = np.linspace(0, 2 * math.pi, 41); R_ = (.112, .108, .094, .070)[k]; z = (.285, .322, .358, .388)[k]; sg = (-1) ** k; P = np.stack([R_ * np.cos(a), R_ * 1.12 * np.sin(a) - .02, z + sg * .020 * np.sin(a + r.uniform(0, 6)) + ti * R_ * np.cos(a)], -1); L.append(M.tube('pag', P, (.036, .036, .034, .032)[k], m, g, o))
    L.append(core.lathe('pag', [(0, -.05), (.10, -.03), (.10, .04), (.06, .085), (0, .10)], m, g, segs=28, part=False)); L[-1].parent = o; L[-1].location = (0, -.02, .315)
    for x in L: x.location = V(x.location) + nk
    return L


# ------------------------------------------------------------------ clay sealings (1 unit = 10 cm)
def sealing(seed=0, res=110, path='assets/lothal/seal.jpg', size=.42):
    """A lump of clay pressed by a seal: the relief is a real Indus impression (Archaeological Survey photograph, 1958, public domain)."""
    import os
    im = bpy.data.images.get('sealimg') or bpy.data.images.load(os.path.join(core.ROOT, path)); im.name = 'sealimg'; w, h = im.size; A_ = np.array(im.pixels[:], np.float32).reshape(h, w, 4)[..., :3].mean(-1); A_ = A_[int(h * .11):int(h * .89), int(w * .11):int(w * .89)]
    for ax in (0, 1): A_ = (np.roll(A_, 1, ax) + 2 * A_ + np.roll(A_, -1, ax)) / 4
    u = np.linspace(-1, 1, res); U, Vv = np.meshgrid(u, u); r = np.random.RandomState(seed); ph = r.uniform(0, 6, 4); th = np.arctan2(Vv, U); q = (np.abs(U) ** 3.2 + np.abs(Vv) ** 3.2) ** (1 / 3.2); edge = 1 + .07 * np.sin(2 * th + ph[0]) + .05 * np.sin(3 * th + ph[1]) + .03 * np.sin(7 * th + ph[2]); X, Y = U * edge * size * 1.25, Vv * edge * size * 1.25
    s = np.clip(((U / .74) + 1) / 2, 0, 1), np.clip(((Vv / .74) + 1) / 2, 0, 1); S = A_[(s[1] * (A_.shape[0] - 1)).astype(int), (s[0] * (A_.shape[1] - 1)).astype(int)]; ins = ssn(.78 - np.maximum(np.abs(U), np.abs(Vv)), 0, .05); lump = .26 * (1 - np.clip(q, 0, 1) ** 5) + .012 * np.sin(9 * U + ph[3]) * np.cos(7 * Vv + ph[0]); Z = size * (lump * 1.25 - .055 * ins + .115 * (S - .45) * ins) - 2.2 * size * np.clip(q - .97, 0, 1)
    me = bpy.data.meshes.new('sealing%d' % seed); f = [(i * res + j, i * res + j + 1, (i + 1) * res + j + 1, (i + 1) * res + j) for i in range(res - 1) for j in range(res - 1)]; me.from_pydata(np.stack([X, Y, Z], -1).reshape(-1, 3).tolist(), [], f); me.polygons.foreach_set('use_smooth', [True] * len(f)); return me


# ------------------------------------------------------------------ her place today, and what is gone (ghosts of light)
def deri(g='deri', loc=(0, 0, 0)):
    """A small whitewashed wayside shrine of coastal Gujarat: a niche, a stepped top, a red flag. Metres; faces -Y. Returns (root, flag function)."""
    lw = nmat('limewash', (.74, .69, .60), (.55, .48, .40), 1.4, .9, .4, .01); o_ = bpy.data.objects.new('deri', None); core.coll(g).objects.link(o_); o_.location = loc
    def b(c, d, m=lw, bv=.02): o = core.box('db', (0, 0, 0), d, m, g, bevel=bv, part=False); o.location = c; o.parent = o_; return o
    b((0, 0, .15), (1.9, 1.7, .30)); b((0, 0, .38), (1.6, 1.4, .18)); b((-.54, 0, .95), (.22, 1.1, 1.0)); b((.54, 0, .95), (.22, 1.1, 1.0)); b((0, .45, .95), (1.1, .2, 1.0)); b((0, 0, 1.52), (1.5, 1.3, .16))
    for i, (w, h) in enumerate(((1.15, .26), (.90, .24), (.64, .22), (.38, .20))): b((0, 0, 1.60 + sum((.26, .24, .22, .20)[:i]) + h / 2), (w, w * .9, h), bv=.05)
    M.tube('pole', np.linspace((0, .1, 2.4), (0, .1, 4.3), 4), .018, mats.principled('pole', (.12, .07, .04), .7), g, o_); rd = mats.principled('dhaja', (.62, .015, .015), .75, 0., (.62, .015, .015), .06); F = SQ.Grid('dhaja', 12, 26, rd, g, closed=False); F.o.parent = o_; a, c = np.linspace(0, 1, 26)[None], np.linspace(0, 1, 12)[:, None]
    def flag(t): w = .22 * a * np.sin(a * 7 - t * 6.5 + c * .8) + .06 * a * np.sin(a * 13 - t * 9); F.put(np.stack([.02 + 1.15 * a * (1 - .0 * c) + 0 * c, .1 + w, 4.26 - .16 * a - (.62 * (1 - .75 * a)) * c - .05 * a * np.sin(t * 3)], -1))
    flag(0.); return o_, flag
def ghost_mat(name, col=(.20, .75, 1.), k=1.6, body=.10):
    """Light in the shape of a thing: bright at its edges. Returns (material, the keyed strength)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = NT(m); n.N.remove(n.p); e = n('Emission'); e.inputs[0].default_value = (*col, 1); v = n('Value'); v.outputs[0].default_value = 1.; fr = n('LayerWeight', Blend=.35).outputs['Facing']; q = n.m('ADD', body, n.m('POWER', fr, 2.2)); n.l(n.m('MULTIPLY', n.m('MULTIPLY', q, k), v.outputs[0]), e.inputs[1]); tr = n('BsdfTransparent'); ad = n('AddShader'); n.l(tr.outputs[0], ad.inputs[0]); n.l(e.outputs[0], ad.inputs[1]); n.l(ad.outputs[0], n.out.inputs[0]); m.surface_render_method = 'BLENDED'; return m, v.outputs[0]


# ------------------------------------------------------------------ the town
class Town:
    """Houses on a grid of streets west of the wharf. rise(t, t0, dur): they come up out of the ground, the ones by the dock first."""
    def __init__(s, seed=5, g='town'):
        r = random.Random(seed); H = [house(i) for i in range(12)]; R = [ruin(40 + i) for i in range(5)]; s.H, s.R = [], []; core.coll(g)
        for x in np.arange(-33, -250, -15.5):
            for y in np.arange(-150, 150, 13.4):
                if abs(x - WH[0]) < 33 and abs(y - WH[1]) < 28: continue
                if int(round((y + 150) / 13.4)) % 6 == 3 or r.random() < .05: continue
                px, py = x + r.uniform(-1.2, 1.2) - (5 if x < -95 else 0), y + r.uniform(-.8, .8); up = 2.2 if (y < 6 and x > -150) else 0.; o = bpy.data.objects.new('h', r.choice(H)); core.coll(g).objects.link(o); o.rotation_euler.z = r.choice((0, 1, 2, 3)) * math.pi / 2 + r.uniform(-.03, .03); q = r.uniform(.92, 1.12); o.scale = (q, q, q); o.location = (px, py, up - .35); s.H.append((o, px, py, up - .35, math.hypot(px + 6, (py + 40) * .8), r.random()))
                if math.hypot(px, py + 40) < 150: w = bpy.data.objects.new('r', r.choice(R)); core.coll(g).objects.link(w); w.rotation_euler.z = o.rotation_euler.z; w.location = (px, py, -.3); s.R.append((w, s.H[-1]))
        PM = [palm(i) for i in range(5)]; s.T = []
        for i in range(150):
            x, y = (r.uniform(-240, -28), r.uniform(-150, 150)) if i % 3 else (r.uniform(48, 200), r.uniform(-120, 145))
            if (-80 < x < -20 and -112 < y < -58): continue
            o = bpy.data.objects.new('palm', PM[i % 5]); core.coll(g).objects.link(o); o.location = (x, y, -.4); o.rotation_euler.z = r.uniform(0, 6); s.T.append((o, math.hypot(x + 6, (y + 40) * .8), r.uniform(.85, 1.25), r.random()))
    def rise(s, t, t0, dur=2.6, h=7.6):
        for o, d, q, k in s.T: u = ssn(t, t0 + .35 + dur * (.7 * min(1, d / 230.) + .2 * k), t0 + 1.0 + dur * (.7 * min(1, d / 230.) + .2 * k)); u = float(u); o.scale = (q * max(u, .001),) * 3; o.hide_render = bool(u <= 0)
        for o, x, y, z, d, k in s.H: q = ssn(t, t0 + dur * (.78 * min(1, d / 230.) + .10 * k), t0 + dur * (.78 * min(1, d / 230.) + .10 * k) + .55); o.location.z = float(z - h * (1 - q)); o.hide_render = bool(q <= 0)
        for w, (o, *_x) in s.R: w.hide_render = bool(not o.hide_render and o.location.z > -5.5)


class Porters:
    """People on the wharf, walking both ways."""
    def __init__(s, T, n=56, seed=8, g='people'):
        r = random.Random(seed); K = 8; core.coll(g); kinds = (('deva', 1, 0), ('deva', 0, 1), ('deva', 2, 1), ('deva', 1, 2)); cy = [[T.mesh(DW.walking(i / K, mk=0, shaven=j % 2), k, c, sk) for i in range(K)] for j, (k, c, sk) in enumerate(kinds)]; s.F = []
        for i in range(n): o = bpy.data.objects.new('porter', cy[0][0]); core.coll(g).objects.link(o); h = r.choice((1.6, 1.7, 1.75)) / 1.87; o.scale = (h,) * 3; w = r.choice((-1, 1)); s.F.append((o, cy[r.randrange(4)], r.uniform(-12.2, -8.3), r.uniform(-104 + (w > 0) * 19, 104 - (w < 0) * 19), w, r.uniform(1., 1.5), r.random()))      # the clear lane between the goods; 12 s of walking stays on the wharf
    def at(s, t):
        for o, me, x, y, w, v, ph in s.F: o.data = me[int(((t * v / 1.0 + ph) % 1) * 8) % 8]; o.location = (x, y - w * v * t, 0.); o.rotation_euler.z = 0. if w > 0 else math.pi
