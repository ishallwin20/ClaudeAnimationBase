# rk/dwarka.py: Dwarka, Krishna's city in the sea, and the sea that took it. Metres, z up, the house at the origin facing -Y.
#   Mason()                    collects boxes, columns, lathes and towers into one mesh with several materials (fast: no object per stone)
#   storey, chhatri, shikhara, hall   the parts of an old Indian palace: post and lintel, deep eaves, kiosks, a curved spire with an amalaka and a gold kalasha
#   house()                    the One House: three lamp-lit storeys under a spire, steps, a door full of light (34 m)
#   city(...)                  palaces round it, seven designs as linked copies; .put(dz) moves them (they rise, or drown)
#   Drown                      one shared node group: everything below the water level melts into the sea's colour, except inside the well
#   Well                       a sea with a round hole in it, wall, lip and all, set every frame: w(t, level, push)
#   Flat                       a sea over a sloping bed, with foam where it meets the sand, and a surge that can run up it
#   anchor(), block(), ell()   what the divers measured (Gaur, Sundaresh & Tripati 2004), 1 unit = 10 cm for the undersea kit
# First used by ad 163.
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector
from . import core, mats, macro as M
from .surasa import _fbm
V = Vector
fb = lambda x, y, z, f, s=1, o=4: _fbm((np.asarray(x, np.float32), np.asarray(y, np.float32), np.asarray(z, np.float32)), f, s, o) - .47
ssn = lambda x, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((np.asarray(x) - a) / (b - a), 0, 1))


# ------------------------------------------------------------------ below the water line
class Drown:
    """Drown.group() goes on every material that can be under water. level(z), hole(r): inside radius r round the origin it is air."""
    g = None
    @classmethod
    def group(c, near=(.050, .30, .30), deep=(.004, .038, .058), fade=24.):
        if c.g: return c.g
        t = c.g = bpy.data.node_groups.new('drown', 'ShaderNodeTree'); I = t.interface; I.new_socket('S', in_out='INPUT', socket_type='NodeSocketShader'); I.new_socket('S', in_out='OUTPUT', socket_type='NodeSocketShader')
        n = M.NT(t); a, b = t.nodes.new('NodeGroupInput'), t.nodes.new('NodeGroupOutput'); c.lv, c.ho, c.k = (t.nodes.new('ShaderNodeValue') for _ in range(3)); c.lv.outputs[0].default_value = -1e4; c.ho.outputs[0].default_value = 0.; c.k.outputs[0].default_value = 1.
        x = n('SeparateXYZ', Vector=n('NewGeometry').outputs['Position']); r = n.m('SQRT', n.m('ADD', n.m('MULTIPLY', x.outputs[0], x.outputs[0]), n.m('MULTIPLY', x.outputs[1], x.outputs[1])))
        d = n.m('MAXIMUM', n.m('SUBTRACT', c.lv.outputs[0], x.outputs[2]), 0.); q = n.m('SUBTRACT', 1., n.m('POWER', 2.71828, n.m('MULTIPLY', d, -1. / fade))); air = n.rng(n.m('SUBTRACT', r, c.ho.outputs[0]), -9., 5.); q = n.m('MULTIPLY', q, air)
        e = n('Emission'); n.l(n.mix(q, near, deep), e.inputs[0]); n.l(c.k.outputs[0], e.inputs[1]); m = n('MixShader'); n.l(n.m('MINIMUM', n.m('ADD', q, n.m('MULTIPLY', n.m('MULTIPLY', n.rng(d, 0., .4), air), .16)), 1.), m.inputs[0]); n.l(a.outputs[0], m.inputs[1]); n.l(e.outputs[0], m.inputs[2]); n.l(m.outputs[0], b.inputs[0]); return t
    @classmethod
    def on(c, m):
        n = M.NT(m); src = n.out.inputs[0].links[0].from_socket; g = m.node_tree.nodes.new('ShaderNodeGroup'); g.node_tree = c.group(); n.l(src, g.inputs[0]); n.l(g.outputs[0], n.out.inputs[0]); return m
    @classmethod
    def set(c, level, hole=0., k=1.): c.group(); c.lv.outputs[0].default_value = level; c.ho.outputs[0].default_value = hole; c.k.outputs[0].default_value = k


_P = {}
def palette(drown=True, haze=None, hcol=(.5, .4, .35)):
    """stone (pale, warm), trim (paler), dark (rooms with no lamp), glow (rooms with one), gold, cloth, pave."""
    if _P: return _P
    def f(m):
        if haze: from . import setu; setu.fog(m, haze, hcol)
        return Drown.on(m) if drown else m
    P = dict(stone=mats.pbr_mat('dwstone', 'Tiles144', .55, (1.36, 1.30, 1.14), 1., 1.2, var=.14), trim=mats.pbr_mat('dwtrim', 'Tiles144', .8, (1.58, 1.52, 1.36), 1., .9, var=.08), pave=mats.pbr_mat('dwpave', 'Tiles144', .22, (.92, .86, .76), 1., 1., var=.18),
             dark=mats.principled('dwdark', (.030, .024, .020), .9), gold=M.gold('dwgold', .30, (.95, .60, .20), .3), cloth=mats.principled('dwcloth', (.95, .52, .04), .8), glow=mats.principled('dwglow', (.5, .26, .08), .8, 0., (1., .46, .11), 2.6))
    for m in P.values(): f(m)
    _P.update(P); return _P


# ------------------------------------------------------------------ the mason
class Mason:
    KEYS = ('stone', 'trim', 'dark', 'glow', 'gold', 'cloth')
    def __init__(s): s.P, s.Q, s.K, s.S, s.n = [], [], [], [], 0
    def add(s, key, v, f, smooth=False):
        v = np.asarray(v, np.float32); s.P.append(v); s.Q += [tuple(s.n + i for i in q) for q in f]; s.K += [s.KEYS.index(key)] * len(f); s.S += [smooth] * len(f); s.n += len(v)
    BV = np.array([(x, y, z) for z in (-.5, .5) for y in (-.5, .5) for x in (-.5, .5)]); BF = ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6))
    def box(s, key, c, d): s.add(key, s.BV * np.array(d) + np.array(c), s.BF)
    def turn(s, key, prof, at, segs=12, smooth=True, rib=None, sx=1.):
        a = np.linspace(0, 2 * math.pi, segs, endpoint=False); R = np.array([p[0] for p in prof])[:, None]; Z = np.array([p[1] for p in prof])[:, None]; w = 1 + (rib[1] * np.cos(rib[0] * a) if rib else 0 * a)
        v = np.stack([R * w * np.cos(a) * sx, R * w * np.sin(a) * sx, Z + 0 * a], -1).reshape(-1, 3) + np.array(at); k = len(prof); f = [(i * segs + j, i * segs + (j + 1) % segs, (i + 1) * segs + (j + 1) % segs, (i + 1) * segs + j) for i in range(k - 1) for j in range(segs)]; s.add(key, v, f, smooth)
    def plan(s, key, out, prof, at):
        """A tower: the outline `out` (n, 2) scaled up a profile [(scale, z)]."""
        n = len(out); v = np.concatenate([np.c_[out * k, np.full(n, z)] for k, z in prof]) + np.array(at); f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(n)] + [tuple(range((len(prof) - 1) * n, len(prof) * n))]; s.add(key, v, f)
    def mesh(s, name):
        me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(s.P).tolist(), [], s.Q); P = palette(); [me.materials.append(P[k]) for k in s.KEYS]; me.polygons.foreach_set('material_index', s.K); me.polygons.foreach_set('use_smooth', s.S); me.update(); return me


RATHA = None
def ratha():
    """The plan of a north Indian spire: a square whose faces step out twice towards the middle."""
    global RATHA
    if RATHA is None: q = [(-.80, -.80), (-.52, -.80), (-.52, -.90), (-.24, -.90), (-.24, -1.), (.24, -1.), (.24, -.90), (.52, -.90), (.52, -.80)]; RATHA = np.array([(x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)) for a in (0, math.pi / 2, math.pi, 1.5 * math.pi) for x, y in q])
    return RATHA
def kalasha(m, at, s=1.): m.turn('gold', [(r * s, z * s) for r, z in ((.0, 0), (.42, 0), (.50, .10), (.30, .22), (.72, .62), (.80, .90), (.62, 1.22), (.24, 1.45), (.40, 1.62), (.18, 1.80), (.12, 2.3), (.0, 2.8))], at, 20)
def shikhara(m, x, y, z, w, h, kids=True, n=22):
    """A curved spire, w half its width at the foot; smaller spires lean on its four faces."""
    pr = []
    for i in range(n): u = i / n; q = 1 - .70 * u ** 1.75; dz = h / n; pr += [(q, u * h), (q, u * h + dz * .70), (q * .955, u * h + dz * .74), (q * .955, u * h + dz * .98)]
    m.plan('stone', ratha() * w, pr, (x, y, z)); t = w * .30; m.turn('trim', [(t * .72, 0), (t * .72, w * .12), (0, w * .12)], (x, y, z + h), 20); m.turn('trim', [(0, 0), (t * .9, .01), (t * 1.42, w * .10), (t * 1.42, w * .16), (t * .9, w * .26), (0, w * .27)], (x, y, z + h + w * .10), 72, True, (18, .07)); kalasha(m, (x, y, z + h + w * .36), w * .21)
    if kids: [shikhara(m, x + a * w * .74, y + b * w * .74, z, w * .50, h * .58, False, 14) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; [shikhara(m, x + a * w * .70, y + b * w * .70, z, w * .27, h * .34, False, 9) for a in (-1, 1) for b in (-1, 1)]
def column(m, x, y, z, h, r=.24):
    m.box('trim', (x, y, z + .16), (r * 3.0, r * 3.0, .32)); m.turn('stone', [(r * 1.15, .32), (r * 1.15, h * .20), (r, h * .23), (r * .92, h * .52), (r * 1.12, h * .55), (r * 1.12, h * .60), (r * .88, h * .63), (r * .86, h * .84), (r * 1.3, h * .90), (r * 1.3, h * .94)], (x, y, z), 8, False); m.box('trim', (x, y, z + h * .97), (r * 3.6, r * 3.6, h * .06))
def chhatri(m, x, y, z, s=1.):
    """A roof kiosk: four posts, a deep eave, a stepped roof, a gold tip."""
    m.box('trim', (x, y, z + .12 * s), (2.5 * s, 2.5 * s, .24 * s)); [m.turn('stone', [(.13 * s, 0), (.11 * s, 1.7 * s)], (x + a * .92 * s, y + b * .92 * s, z + .24 * s), 8) for a in (-1, 1) for b in (-1, 1)]; m.box('trim', (x, y, z + 2.02 * s), (3.0 * s, 3.0 * s, .16 * s))
    [m.box('stone', (x, y, z + (2.20 + .22 * i) * s), ((2.2 - .42 * i) * s, (2.2 - .42 * i) * s, .23 * s)) for i in range(5)]; kalasha(m, (x, y, z + 3.2 * s), .42 * s)
def storey(m, z, w, d, h, lit=1., gal=1.9, rnd=None, door=0., eave=1.1):
    """One floor: lamp-lit rooms behind an open gallery of columns, a beam, a deep eave and a parapet. w, d = outside of the gallery. Returns its top."""
    rnd = rnd or random.Random(1); iw, id_ = w - 2 * gal, d - 2 * gal; m.box('stone', (0, 0, z + h / 2), (iw, id_, h))
    for ax, L, off in ((0, iw, id_ / 2), (1, id_, iw / 2)):
        n = max(2, int(L / 2.6)); st = L / n
        for sd in (-1, 1):
            for i in range(n):
                c = (i + .5) * st - L / 2; dr = door and ax == 0 and sd < 0 and abs(c) < door * .8
                if dr: continue
                ww, hh = st * .46, h * .52; key = 'glow' if rnd.random() < lit else 'dark'; p = (c, sd * (off + .02)) if ax == 0 else (sd * (off + .02), c); s_ = lambda a, b, t: (a, t, b) if ax == 0 else (t, a, b)
                m.box('trim', (*p, z + h * .44), s_(ww + .34, hh + .34, .22)); m.box(key, (*p, z + h * .44), s_(ww, hh, .30)); m.box('trim', (*p, z + h * .44 + hh / 2 + .30), s_(ww + .7, .16, .7)); m.box('stone', (*p, z + h * .44), s_(.09, hh, .36))
    for ax, L, off in ((0, w, d / 2 - .35), (1, d, w / 2 - .35)):
        n = max(3, int(round(L / 2.35))); xs = np.linspace(-L / 2 + .35, L / 2 - .35, n + 1)
        for sd in (-1, 1):
            [column(m, *((c, sd * off) if ax == 0 else (sd * off, c)), z, h - .55) for c in xs if not (ax == 1 and abs(abs(c) - L / 2 + .35) < .01) and not (door and ax == 0 and sd < 0 and abs(c) < door * .6)]
    m.box('trim', (0, 0, z + h - .38), (w, d, .42)); m.box('stone', (0, 0, z + h - .10), (w + 2 * eave, d + 2 * eave, .16)); m.box('trim', (0, 0, z + h + .06), (w + 2 * eave - .5, d + 2 * eave - .5, .18))
    for ax, L, off in ((0, w, d / 2 - .1), (1, d, w / 2 - .1)):
        for sd in (-1, 1):
            m.box('trim', ((0, sd * off, z + h + .95) if ax == 0 else (sd * off, 0, z + h + .95)), ((L, .18, .14) if ax == 0 else (.18, L, .14))); n = int(L / .62)
            for i in range(n + 1): c = -L / 2 + L * i / n; m.box('stone', ((c, sd * off, z + h + .52) if ax == 0 else (sd * off, c, z + h + .52)), (.20, .20, .74))
    return z + h + .15
def plinth(m, w, d, h, n=4):
    z = 0.
    for i in range(n): q = h / n; e = (n - i) * .42; m.box('stone' if i % 2 else 'trim', (0, 0, z + q / 2), (w + 2 * e, d + 2 * e, q * .985)); z += q
    return h
def flag(m, x, y, z, s=1.):
    m.turn('gold', [(.05 * s, 0), (.035 * s, 4.6 * s), (0, 4.7 * s)], (x, y, z), 8); u = np.linspace(0, 1, 14); W = 2.9 * s; a = np.stack([x + u * W, y + .22 * s * np.sin(u * 7) * u, z + 4.5 * s - .10 * u * s], -1); b = np.stack([x + u * W, y + .22 * s * np.sin(u * 7 + .5) * u, z + (4.5 - 1.5 * (1 - u)) * s - .10 * u * s], -1); v = np.concatenate([a, b]); m.add('cloth', v, [(i, i + 1, i + 15, i + 14) for i in range(13)], True)


def hall(seed=1, big=False):
    """One of the city's palaces."""
    r = random.Random(seed); m = Mason(); w = r.uniform(13, 19); d = r.uniform(12, 17); fl = r.choice((2, 3, 3, 4)); z = plinth(m, w, d, 1.6, 3); lit = .18
    for i in range(fl):
        h = r.uniform(4.0, 4.8); z = storey(m, z, w, d, h, lit, 1.6, r); nw, nd = w - r.uniform(3., 4.4), d - r.uniform(3., 4.4)
        if i < fl - 1 or r.random() < .5: [chhatri(m, a * (w / 2 - 1.3), b * (d / 2 - 1.3), z, .95) for a in (-1, 1) for b in (-1, 1) if r.random() < .8]
        w, d = max(6.4, nw), max(6.4, nd)
    k = seed % 3
    if k != 2: shikhara(m, 0, 0, z, min(w, d) * .44, r.uniform(9, 15))
    else: [m.box('stone' if j % 2 else 'trim', (0, 0, z + .45 * j + .22), (w * (1 - j * .105), d * (1 - j * .105), .46)) for j in range(9)]; kalasha(m, (0, 0, z + 4.1), 1.3)
    flag(m, .5, .5, z + (9 if k != 2 else 5), .9); return m.mesh('hall%d' % seed)


def house(lit=1.):
    """The One House. Its door faces -Y; the top of the spire is ~36 m up."""
    m = Mason(); r = random.Random(7); z = plinth(m, 21, 21, 3., 5); st = 11
    for i in range(st): m.box('trim', (0, -12.4 - (st - i) * .42, 3. * (i + .5) / st), (7., .86, 3. / st))
    [m.box('stone', (sx * 4.1, -14.2, 1.7), (1.1, 6.2, 3.4)) for sx in (-1, 1)]; z = storey(m, z, 21, 21, 5.6, lit, 2.3, r, door=3.4)
    m.box('trim', (0, -8.45, 5.7), (5.2, .7, 5.4)); m.box('glow', (0, -8.72, 5.35), (3.2, .4, 4.5)); [m.box('stone', (sx * 1.95, -8.9, 5.35), (.5, .6, 4.7)) for sx in (-1, 1)]; m.box('stone', (0, -9.0, 8.0), (5.4, 1.1, .5)); m.turn('gold', [(0, 0), (.35, .02), (.40, .25), (.12, .5), (0, .8)], (0, -9.1, 8.25), 16)
    [chhatri(m, a * 8.9, b * 8.9, z, 1.15) for a in (-1, 1) for b in (-1, 1)]; z = storey(m, z, 15.6, 15.6, 4.7, lit, 1.9, r); [chhatri(m, a * 6.3, b * 6.3, z, 1.) for a in (-1, 1) for b in (-1, 1)]; z = storey(m, z, 11., 11., 4.2, lit, 1.6, r, eave=.9); shikhara(m, 0, 0, z, 4.5, 13.5); flag(m, .7, .7, z + 13.5, 1.35)
    o = bpy.data.objects.new('house', m.mesh('house')); core.coll('house').objects.link(o); b = o.modifiers.new('b', 'BEVEL'); b.width = .035; b.segments = 1; b.limit_method = 'ANGLE'; return o


def lamps(g='house', en=900., col=(1., .60, .24)):
    """The warm light the house throws on the walls of water. Returns [lights]."""
    L = []
    for a in range(0, 360, 45): p = (math.cos(math.radians(a + 22)) * 15.5, math.sin(math.radians(a + 22)) * 15.5, 6.5); L.append(core.point_light('hl%d' % a, p, en, col, .6, g))
    for a in range(0, 360, 90): p = (math.cos(math.radians(a + 45)) * 15., math.sin(math.radians(a + 45)) * 15., 17.); L.append(M.spot('up%d' % a, p, (0, 0, 28.), en * 6., (1., .84, .60), 62, .8, .5, g))
    L.append(core.point_light('door', (0, -13., 5.6), en * 1.6, col, .5, g)); return L


class City:
    def __init__(s, n=150, r0=44, r1=330, step=31., seed=4, g='city', box=None, designs=7):
        s.me = [hall(i) for i in range(designs)]; rs = random.Random(seed); s.o = []; c = core.coll(g); k = int(r1 / step) + 1
        for i, j in sorted(((i, j) for i in range(-k, k + 1) for j in range(-k, k + 1)), key=lambda q: q[0] ** 2 + q[1] ** 2):
            x, y = i * step + rs.uniform(-3, 3), j * step + rs.uniform(-3, 3); q = math.hypot(x, y)
            if not (r0 < q < r1) or (box and not (box[0] < x < box[1] and box[2] < y < box[3])) or len(s.o) >= n: continue
            o = bpy.data.objects.new('hall', s.me[rs.randrange(designs)]); c.objects.link(o); sc = rs.uniform(.88, 1.12); o.location = (x, y, 0); o.rotation_euler = (0, 0, rs.choice((0, 1, 2, 3)) * math.pi / 2); o.scale = (sc, sc, sc * rs.uniform(.85, 1.2)); s.o.append(o)
        s.top = [max(v.co.z for v in o.data.vertices) * o.scale.z for o in s.o] if len(s.o) < 400 else []
        s.p = [tuple(o.location) for o in s.o]
    def put(s, fn):
        """fn(x, y) -> (dz, tilt x, tilt y)"""
        for o, (x, y, z) in zip(s.o, s.p): dz, a, b = fn(x, y); o.location.z = z + dz; o.rotation_euler.x = a; o.rotation_euler.y = b


def pave(size=700, z=-.05, g='city'):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=2, y_segments=2, size=size); return core.obj_from_bm('pave', bm, palette()['pave'], g, loc=(0, 0, z))


# ------------------------------------------------------------------ the sea
def sea_mat(name='dwsea', deep=(.006, .060, .078), lit=(.05, .55, .56), clear=.42, rough=.10, haze=None, hcol=(.2, .3, .4), foam=(.80, .90, .92)):
    """Attributes: foam 0..1, glow 0..1 (light through thin water). clear = how much you see through it when you look straight down."""
    m = mats.principled(name, deep, rough); n = M.NT(m); p = n.p; p.inputs['IOR'].default_value = 1.33; co = n('NewGeometry').outputs['Position']; tm = n('Value'); tm.outputs[0].driver_add('default_value').driver.expression = 'frame/24'; A = lambda q: (lambda x: (setattr(x, 'attribute_name', q), x.outputs['Fac'])[1])(n('Attribute')); f, g = A('foam'), A('glow')
    nz = lambda s, d, v, r=.6: (lambda x: (n.l(n.m('MULTIPLY', tm.outputs[0], v), x.inputs['W']), x.outputs[0])[1])(n('TexNoise', {'noise_dimensions': '4D'}, Scale=s, Detail=d, Roughness=r, Vector=co))
    a, b, z = nz(.16, 6., .22), nz(.75, 6., .5), nz(.55, 10., .35, .72); n.l(n.bump(b, .30, .30, n.bump(a, .55, 1.6)), p.inputs['Normal'])
    k = n.m('MULTIPLY', n.rng(n.m('ADD', f, n.m('MULTIPLY', n.m('SUBTRACT', z, .5), 2.2)), .46, .74), n.rng(f, .12, .34)); n.l(n.mix(k, deep, foam), p.inputs['Base Color']); n.l(n.m('ADD', rough, n.m('MULTIPLY', k, .6)), p.inputs['Roughness'])
    p.inputs['Emission Color'].default_value = (*lit, 1); n.l(n.m('MULTIPLY', g, n.m('SUBTRACT', 1., n.m('MULTIPLY', k, .7))), p.inputs['Emission Strength'])
    fr = n('LayerWeight', Blend=.30).outputs['Facing']; al = n.m('MAXIMUM', n.m('ADD', 1. - clear, n.m('MULTIPLY', n.m('POWER', fr, 1.6), clear)), n.m('MAXIMUM', k, n.rng(g, .0, .3)), clamp=True); tr = n('BsdfTransparent'); mx = n('MixShader'); n.l(al, mx.inputs[0]); n.l(tr.outputs[0], mx.inputs[1]); n.l(p.outputs[0], mx.inputs[2]); n.l(mx.outputs[0], n.out.inputs[0])
    if clear > 0: m.surface_render_method = 'BLENDED'; m.use_transparency_overlap = False
    if haze: from . import setu; setu.fog(m, haze, hcol)
    return m


class Waves:
    """A sum of long and short swells: (height, crest) at any points."""
    def __init__(s, amp=1., seed=3, wind=40., n=18, lo=9., hi=120.):
        r = np.random.RandomState(seed); lam = np.exp(r.uniform(math.log(lo), math.log(hi), n)); s.k = 2 * math.pi / lam; s.a = np.radians(wind + r.normal(0, 38, n)); s.w = np.sqrt(9.8 * s.k); s.h = amp * .026 * lam ** .72; s.ph = r.uniform(0, 6.28, n)
    def __call__(s, X, Y, t, sp=1.):
        z = np.zeros(np.broadcast(X, Y).shape); dx = np.zeros_like(z); dy = np.zeros_like(z)
        for k, a, w, h, ph in zip(s.k, s.a, s.w, s.h, s.ph): q = (X * math.cos(a) + Y * math.sin(a)) * k - w * t * sp + ph; z += h * np.sin(q); c = h * np.cos(q); dx += c * math.cos(a); dy += c * math.sin(a)
        return z, dx, dy


def _sheet(name, rows, cols, mat, g, closed):
    from . import squirrel as SQ
    G = SQ.Grid(name, rows, cols, mat, g, closed=closed); f = G.o.data.attributes.new('foam', 'FLOAT', 'POINT'); w = G.o.data.attributes.new('glow', 'FLOAT', 'POINT'); G.o.visible_shadow = False; return G, f, w


class Well:
    """The sea standing open round the house. R = the hole's radius. __call__(t, level, push=0, amp=1): push leans the lip in at `at` degrees and lets go."""
    NA, NW, NO = 420, 56, 170
    def __init__(s, R=26., far=900., g='sea', mat=None, seed=3, amp=1., over=3.2):
        s.R, s.over = R, over; s.G, s.f, s.g = _sheet('well', s.NW + s.NO, s.NA, mat or sea_mat(), g, True); s.a = np.linspace(0, 2 * math.pi, s.NA, endpoint=False)[None]; s.v = np.linspace(0, 1, s.NW)[:, None]; u = np.linspace(0, 1, s.NO + 1)[1:, None]; s.ro = R + (far - R) * (np.expm1(u * 4.6) / math.expm1(4.6)); s.W = Waves(amp, seed); s.ca, s.sa = np.cos(s.a), np.sin(s.a); s.rim = None; s.tw = []
    def towers(s, city, far=190.):
        """Foam where the sea breaks round the towers that still stand out of it."""
        s.tw = []
        for (x, y, _), h in zip(city.p, city.top):
            if math.hypot(x, y) < far: D = np.hypot(s.ro * s.ca - x, s.ro * s.sa - y); i = np.nonzero(D < 16.); s.tw.append((i, D[i], h))      # only the water near each tower
    def __call__(s, t, level, push=0., at=60., wide=38., amp=1., foam=1.):
        a, v, R, L = s.a, s.v, s.R, level; d = (np.degrees(a) - at + 180) % 360 - 180; pk = push * np.exp(-(d / wide) ** 2)
        n1 = fb(s.ca * 3.2 + 0 * v, s.sa * 3.2 + 0 * v, v * 2.0 - t * .55, 1.1, 5, 4); n2 = fb(s.ca * 9 + 0 * v, s.sa * 9 + 0 * v, v * 5.0 - t * 1.2, 1.1, 8, 4)
        lip = 1.4 * n1[-1:] + .7 * n2[-1:]; r = R + 7. * (1 - v) ** 2.2 + 3.4 * np.sin(v * math.pi) - s.over * v ** 5 + 2.6 * n1 * (.35 + v) + 1.2 * n2 - 9. * pk * v ** 1.8; zt = L + 1.3 + 2.2 * lip + 5. * pk; z = v ** .92 * zt
        zw, _, _ = s.W(s.ro * s.ca, s.ro * s.sa, t); q = np.exp(-(s.ro - R) / 9.); ro = s.ro + (r[-1:] - R) * np.exp(-(s.ro - R) / 7.); zo = L + (zw * amp) * (1 - .55 * q) + (zt - L) * q ** 1.3
        P = np.concatenate([np.stack([r * s.ca, r * s.sa, z], -1), np.stack([ro * s.ca, ro * s.sa, zo], -1)]); s.G.put(P.reshape(-1, 3)); s.rim = zt
        fw = foam * (.55 * np.exp(-((1 - v) / .10) ** 2) + .80 * np.exp(-(v / .10) ** 2) + .27 + .62 * n2 + .5 * pk * v); fo = foam * (.74 * np.exp(-(s.ro - R) / 5.5) + .26 * np.clip(zw / (s.W.h.sum() * .32), 0, 1) ** 2 * amp + .55 * pk * q); br = .65 + .35 * math.sin(t * 2.1)
        fo = fo + 0 * a
        for i, D, h in s.tw:
            e = float(np.clip((h - L) / 3., 0, 1)); w = 1.5 + min(7., max(0., (h - L) * .42))
            if e > 0: fo[i] += .80 * e * np.exp(-((D - w) / (1.5 + .5 * br)) ** 2)
        s.f.data.foreach_set('value', np.clip(np.concatenate([fw + 0 * a, fo + 0 * a]), 0, 1).astype(np.float32).ravel())
        gw = .10 + .62 * v ** 3.5 + .16 * n1; go = .5 * np.exp(-(s.ro - R) / 4.) + 0 * a; s.g.data.foreach_set('value', np.clip(np.concatenate([gw + 0 * a, go]), 0, 1).astype(np.float32).ravel()); s.G.o.data.update()


class Flat:
    """A sea over a bed: box = (x0, x1, y0, y1), bed(X, Y) the ground. __call__(t, level, surge): surge(X, Y) adds height (a wall of water coming)."""
    def __init__(s, box, bed, nx=260, ny=420, mat=None, g='sea', seed=3, amp=.4, pw=1.9, lo=6., hi=80.):
        x0, x1, y0, y1 = box; s.X = np.linspace(x0, x1, nx)[None]; s.Y = (y0 + (y1 - y0) * np.linspace(0, 1, ny) ** pw)[:, None]; s.G, s.f, s.g = _sheet('flat', ny, nx, mat or sea_mat('dwflat', clear=.35), g, False); s.B = bed(s.X, s.Y) + 0 * s.X * s.Y; s.W = Waves(amp, seed, wind=-90., lo=lo, hi=hi); s.n = fb(s.X * .08 + 0 * s.Y, s.Y * .08 + 0 * s.X, 0 * s.X * s.Y, 1., 4)
    def __call__(s, t, level, surge=None, foam=1., amp=1.):
        z, _, _ = s.W(s.X, s.Y, t); S = surge(s.X, s.Y) if surge else (0., 0.); d0 = level + S[0] - s.B; k = ssn(d0, 0., 2.5); z = level + S[0] + z * amp * k; d = z - s.B; z = np.maximum(z, s.B - .6)
        f = foam * (.66 * np.exp(-((d - .10) / .34) ** 2) + .42 * np.exp(-((d - .9 - .6 * s.n) / .35) ** 2) + .30 * np.clip((z - level - S[0]) / (s.W.h.sum() * .4 * amp + 1e-3), 0, 1) ** 3 + S[1]); s.f.data.foreach_set('value', np.clip(f, 0, 1).astype(np.float32).ravel()); s.g.data.foreach_set('value', np.clip(.5 * np.exp(-(d / .5) ** 2) * 0 + (S[2] if len(S) > 2 else 0 * z), 0, 1).astype(np.float32).ravel()); s.G.put(np.stack([s.X + 0 * z, s.Y + 0 * z, z], -1).reshape(-1, 3))


# ------------------------------------------------------------------ what the divers measured (1 unit = 10 cm)
def dive_stone(name='divestone', tint=(.92, .98, .80), dist=30., col=(.018, .30, .34)):
    """Limestone under twenty years of weed: pale where it is cut, furred green on top."""
    from . import setu
    m = mats.pbr_mat(name, 'Rock030', .26, tint, 1., 1.0); n = M.NT(m); c = n.p.inputs['Base Color'].links[0].from_socket; g = n('NewGeometry'); up = n('SeparateXYZ', Vector=g.outputs['Normal']).outputs[2]; z = n('TexNoise', Scale=.9, Detail=9., Roughness=.7, Vector=g.outputs['Position']); k = n.rng(n.m('ADD', n.m('MULTIPLY', up, .55), n.m('MULTIPLY', z.outputs[0], 1.1)), .68, 1.0); n.l(n.mix(n.m('MULTIPLY', k, .80), c, n.mix(z.outputs[0], (.035, .070, .022), (.16, .17, .06))), n.p.inputs['Base Color']); return setu.fog(m, dist, col)
def rough(o, k=.10, sub=4, seed=1, f=.55):
    """Wear a clean solid: subdivide, round and chew its edges."""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.22, segments=2, affect='EDGES'); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=sub, use_grid_fill=True); bm.normal_update(); C = np.array([v.co[:] for v in bm.verts], np.float32); q = _fbm((C[:, 0] + seed * 7, C[:, 1], C[:, 2]), f, seed, 5) - .47
    for v, x in zip(bm.verts, q): v.co += v.normal * float(x) * k * 5
    bm.to_mesh(o.data); bm.free(); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; return o
def solid(name, outline, th, mat, g, holes=(), chew=.42):
    """A slab from an outline (n, 2) standing in x-z, th thick in y, with holes [(outline), ...] cut through."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = th / 2; cu.bevel_depth = .16; cu.bevel_resolution = 1
    for L in (outline, *holes): s = cu.splines.new('POLY'); s.points.add(len(L) - 1); [setattr(p, 'co', (x, y, 0, 1)) for p, (x, y) in zip(s.points, L)]; s.use_cyclic_u = True
    o = bpy.data.objects.new(name, cu); core.coll(g).objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.materials.clear(); me.materials.append(mat); o = bpy.data.objects.new(name, me); core.coll(g).objects.link(o)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .16; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 3; t = bpy.data.textures.get('chew') or bpy.data.textures.new('chew', 'CLOUDS'); t.noise_scale = 1.3; t.noise_depth = 4; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = chew; d.mid_level = .5; d.texture_coords = 'GLOBAL'; return o
circ = lambda x, y, r, n=22: [(x + r * math.cos(a), y - r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]
sq = lambda x, y, a: [(x - a, y - a), (x - a, y + a), (x + a, y + a), (x + a, y - a)]
def anchor(name, mat, g='under', H=18., W=8.6, th=2.2):
    """The big three-holed stone anchor: 1.8 m tall, 86 cm wide: a round hole for the rope, two square ones for wooden flukes."""
    w = W / 2; return solid(name, [(-w, 0), (w, 0), (w * .96, H * .22), (w * .52, H * .90), (w * .30, H), (-w * .30, H), (-w * .52, H * .90), (-w * .96, H * .22)], th, mat, g, (circ(0, H * .84, 1.05), sq(-w * .46, H * .20, .85), sq(w * .46, H * .20, .85)))
def grapnel(name, mat, g='under', H=16., W=3.4):
    """The long prismatic kind: a hole at the top, two crossed near the foot."""
    w = W / 2; return solid(name, [(-w, 0), (w, 0), (w * .8, H), (-w * .8, H)], W * .8, mat, g, (circ(0, H * .88, .6), sq(0, H * .14, .55)))
def ringstone(name, mat, g='under', r=3.4):
    o = core.lathe(name, [(r * .32, .3), (r * .32, r * .9), (r * .55, r * 1.05), (r * .9, r * .75), (r, r * .35), (r * .97, 0), (r * .34, 0), (r * .32, .3)], mat, g, segs=40, part=False); return o
def block(name, mat, s=(12., 6., 1.7), g='under', seed=1): return rough(core.box(name, (0, 0, 0), s, mat, g, part=False), .05, 5, seed)
def ell(name, mat, g='under', seed=1):
    """An L-cut block, 95 x 55 x 25 cm."""
    o = solid(name, [(-4.75, -2.75), (4.75, -2.75), (4.75, .4), (.9, .4), (.9, 2.75), (-4.75, 2.75)], 2.5, mat, g, (), .22); return o


def feather(name='feather', g='feather', L=9., seed=2):
    """A peacock's eye feather along +X, lying in x-y: a white quill and ~700 barbs that carry the eye's colours. Returns the parent empty."""
    e = M.empty(name, g); rs = np.random.RandomState(seed); Q = np.stack([np.linspace(0, L, 40), .25 * np.sin(np.linspace(0, 2.2, 40)), .10 * np.sin(np.linspace(0, 3, 40))], -1); M.tube(name + 'q', Q, .035, mats.principled('quill', (.72, .66, .52), .5), g, e, radii=np.linspace(.055, .012, 40))
    n = 1500; s = np.concatenate([rs.uniform(.10, .62, n // 3), rs.uniform(.55, 1., n - n // 3)]); sd = np.where(np.arange(n) % 2, 1., -1.); c = np.stack([np.interp(s * L, Q[:, 0], Q[:, i]) for i in range(3)], -1); ey = L * .80; loose = s < .60; ln = np.where(loose, rs.uniform(.7, 1.2, n), 1.9 * np.sqrt(np.clip(1 - ((s * L - ey) / (L * .245)) ** 2, .02, 1))); an = np.where(loose, rs.uniform(.6, .9, n), 1.05 - .75 * (s - .55) / .45 * 1.2); q = np.linspace(0, 1, 9)[None]
    X = c[:, 0:1] + q * (np.cos(an) * ln)[:, None] + .16 * ln[:, None] * q ** 2; Y = c[:, 1:2] + sd[:, None] * (q * (np.sin(an) * ln)[:, None]); Z = c[:, 2:3] + .16 * q * (1 - q) * rs.uniform(.4, 1.4, n)[:, None] + .02 * rs.normal(size=(n, 1)); P = np.stack([X, Y, Z], -1); m = mats.principled('barb', (1, 1, 1), .34, .35); N = M.NT(m); co = N('TexCoord').outputs['Object']; x = N('SeparateXYZ', Vector=co)
    d = N.m('SQRT', N.m('ADD', N.m('POWER', N.m('DIVIDE', N.m('SUBTRACT', x.outputs[0], ey + .15), 1.18), 2.), N.m('POWER', N.m('DIVIDE', N.m('SUBTRACT', x.outputs[1], .2), .92), 2.))); N.l(N.ramp(N.m('DIVIDE', d, 2.4), [(0, (.006, .010, .10)), (.17, (.010, .022, .22)), (.22, (.0, .30, .42)), (.40, (.01, .42, .40)), (.45, (.40, .20, .03)), (.60, (.46, .24, .04)), (.66, (.16, .34, .03)), (.80, (.05, .26, .06)), (1., (.10, .20, .05))]), N.p.inputs['Base Color']); N.p.inputs['Metallic'].default_value = .15; N.p.inputs['Roughness'].default_value = .46; N.l(N.p.inputs['Base Color'].links[0].from_socket, N.p.inputs['Emission Color']); N.p.inputs['Emission Strength'].default_value = .16
    o = M.strands(name + 'b', P, .020, m, g, None, .5); o.parent = e; return e


# ------------------------------------------------------------------ the ground the sea gave, and the people on it
def bed(box, fn, mat=None, g='bed', nx=120, ny=260, pw=1.7, rough_=.5, f=.05):
    """The sea bed / the shore as one sheet: fn(X, Y) = its height."""
    from . import squirrel as SQ
    x0, x1, y0, y1 = box; X = np.linspace(x0, x1, nx)[None]; Y = (y0 + (y1 - y0) * np.linspace(0, 1, ny) ** pw)[:, None]; Z = fn(X, Y) + rough_ * fb(X * f + 0 * Y, Y * f + 0 * X, 0 * X * Y, 1., 6, 5); m = mat or mats.pbr_mat('wetbed', 'Ground054', .12, (.62, .50, .38), .55, 1.); G = SQ.Grid('bed', ny, nx, m, g, closed=False); G.put(np.stack([X + 0 * Z, Y + 0 * Z, Z], -1).reshape(-1, 3)); return G


def walking(ph, stride=.27, **k):
    """One moment (ph 0..1) of a steady walk (a yagna.Tailor pose)."""
    a = 2 * math.pi * ph; leg = lambda q: (0, -stride * math.cos(q), .10 + .11 * max(0, -math.sin(q))); r, l = leg(a), leg(a + math.pi); arm = lambda q: (.20 * math.cos(q) - .05, -.50 + .03 * abs(math.cos(q)))
    (ry, rz), (ly, lz) = arm(a), arm(a + math.pi); q = dict(hips=.955 + .018 * math.cos(2 * a), lean=.07, twist=.10 * math.cos(a), R=(-.12, ry, rz), L=(.12, ly, lz), aR=(-.10, r[1], r[2]), aL=(.10, l[1], l[2]), head=.10); q.update(k); return q


def silhouette(me, mat):
    """A copy of a frozen figure in one material."""
    m = me.copy(); [m.materials.__setitem__(i, mat) for i in range(len(m.materials))]; return m


def odhni(me, mat, seed=0):
    """A walking figure (a Tailor mesh) wrapped in an odhni: over the head, open at the face, round the shoulders to the hips."""
    nk = V(me['neck']); m = me.copy(); m.materials.append(mat); k = len(m.materials) - 1; bm = bmesh.new(); bm.from_mesh(m); n = 48; pr = None
    R = ((.300, .010, .012, -.030), (.292, .070, .082, -.028), (.262, .112, .128, -.024), (.205, .134, .152, -.020), (.135, .138, .158, -.012), (.065, .132, .152, -.004), (.015, .160, .150, .000), (-.030, .235, .158, .002), (-.090, .272, .172, .000), (-.200, .276, .186, -.004), (-.330, .268, .192, -.006), (-.460, .262, .198, -.004), (-.580, .272, .212, .000), (-.640, .276, .216, .000))
    for i, (z, a, b, y) in enumerate(R):
        f = .022 * min(1, max(0, i - 6) / 4); g = [bm.verts.new((nk.x + math.sin(t) * a * (1 + f * math.sin(9 * t + seed + i * .15)), nk.y + y - math.cos(t) * b * (1 + f * math.sin(7 * t + 2 * seed)), nk.z + z + (.05 * math.sin(t * 1.5 + seed) if i > 11 else 0))) for t in [2 * math.pi * j / n for j in range(n)]]
        if pr:
            for j in range(n):
                front = min(j + .5, n - j - .5) / n * 360
                if 3 <= i <= 6 and front < (30, 44, 44, 34)[i - 3]: continue
                q = bm.faces.new((pr[j], g[j], g[(j + 1) % n], pr[(j + 1) % n])); q.material_index = k; q.smooth = True
        pr = g
    bm.to_mesh(m); bm.free(); return m


class March:
    """People walking to -Y. rows from y0 back to y1; at(t)."""
    def __init__(s, T, n=70, x=4.2, y0=0., y1=60., v=1.25, seed=3, g='march', kinds=(('king', 3, 0), ('king', 1, 1), ('rishi', 1, 2), ('king', 4, 0), ('king', 0, 1), ('deva', 1, 1))):
        r = random.Random(seed); K = 8; s.F = []; core.coll(g); cy = [[T.mesh(walking(i / K, mk=0, shaven=j % 2), k, c, sk) for i in range(K)] for j, (k, c, sk) in enumerate(kinds)]; P = mats.principled; wm = [P('odhni%d' % i, c, .85) for i, c in enumerate(((.55, .10, .05), (.62, .34, .05), (.09, .20, .30), (.42, .06, .16), (.60, .52, .40)))]; cy += [[odhni(T.mesh(walking(i / K, mk=0, shaven=1), 'deva', c, sk), wm[w], w) for i in range(K)] for w, (c, sk) in enumerate(((1, 0), (2, 2), (0, 1), (3, 0), (4, 2)))]
        for i in range(n): u = (i + .5) / n; h = r.choice((1.72, 1.8, 1.62, 1.66, 1.25, 1.05)); s.add(cy[r.randrange(len(kinds)) if r.random() < .38 else len(kinds) + r.randrange(5)], (r.uniform(-x, x), y0 + (y1 - y0) * u + r.uniform(-.4, .4)), h, v, r.random(), r.uniform(-5, 5), g)
    def add(s, me, at, h, v, ph, yaw, g='march'): o = bpy.data.objects.new('walker', me[0]); core.coll(g).objects.link(o); o.scale = (h / 1.87,) * 3; o.rotation_euler = (0, 0, math.radians(yaw)); s.F.append((o, me, at, h, v, ph)); return o
    def at(s, t):
        for o, me, (x, y), h, v, ph in s.F: K = len(me); f = v / (1.08 * h / 1.87); o.data = me[int(((t * f + ph) % 1) * K) % K]; o.location = (x, y - v * t, 0)


def krishna(T, g='krishna', rim=1.6, col=(.010, .010, .016)):
    """Krishna from behind, dark against the light: a crown, a peacock feather, a mantle. No face."""
    from .garuda import rimmed
    from .yagna import POSES
    m = rimmed('krish', col, (1., .62, .26), rim, 7.); o = bpy.data.objects.new('krishna', silhouette(T.mesh(dict(POSES['stand'], mk=.62, mw=1.12, R=(-.10, -.10, -.50), L=(.10, -.10, -.50)), 'king', 1, 1), m)); core.coll(g).objects.link(o); o.scale = (.99,) * 3; f = feather('kfeather', g, 9., 5); f.scale = (.052,) * 3; f.location = (.05, .02, 1.70); f.rotation_euler = (math.radians(90), math.radians(-66), 0); return o, f


# ------------------------------------------------------------------ an old harbour
def boat(name, mat, g, L=14., sail=None):
    """An old plank trader: a full hull, a raked mast, a lateen sail."""
    n, k = 26, 13; P = []
    for i in range(n):
        u = i / (n - 1) * 2 - 1; w = L * .16 * (1 - abs(u) ** 2.6) ** .7 + .02; top = L * (.10 + .13 * u ** 2 + .05 * max(0, u) ** 3); bot = -L * .10 * (1 - abs(u) ** 4)
        for j in range(k): a = (j / (k - 1) - .5) * math.pi; P.append((u * L / 2 * (1 + .06 * (top / L)), w * math.sin(a), top + (bot - top) * max(0., math.cos(a)) ** .6))
    bm = bmesh.new(); v = [bm.verts.new(p) for p in P]; [bm.faces.new((v[i * k + j], v[i * k + j + 1], v[(i + 1) * k + j + 1], v[(i + 1) * k + j])) for i in range(n - 1) for j in range(k - 1)]; o = core.obj_from_bm(name, bm, mat, g, smooth=True)
    for a, b, r in (((.3, 0, 0), (1.2, 0, L * .82), .16), ((-L * .34, 0, L * .30), (L * .42, 0, L * .98), .10)): M.tube(name + 'm', np.linspace(a, b, 8), r, mat, g, o)
    q = np.linspace(0, 1, 14); A_ = np.stack([-L * .34 + q * L * .76, 0 * q, L * .30 + q * L * .68], -1); C_ = np.array((-L * .16, L * .12, L * .16)); bm = bmesh.new(); R = [[bm.verts.new((a + (C_ - a) * w) + np.array((0, L * .10 * math.sin(math.pi * w) * math.sin(math.pi * qq), 0))) for w in np.linspace(0, 1, 10)] for a, qq in zip(A_, q)]; [bm.faces.new((R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j])) for i in range(13) for j in range(9)]; x = core.obj_from_bm(name + 's', bm, sail or mat, g, smooth=True); x.parent = o; return o
def jetty(mat, at, g, n=5, seed=2):
    """A stone quay two courses high, with mooring stones."""
    r = random.Random(seed); m = Mason(); [m.box('stone', (i * 3.1 + (j % 2) * 1.5, k * 2.6, .75 + j * 1.45), (2.95, 2.45, 1.38)) for i in range(n) for j in range(3) for k in range(2)]; [m.turn('stone', [(.42, 0), (.34, 1.5), (.55, 1.55), (.5, 1.9), (0, 1.95)], (i * 6.2 + 1.5, 0, 4.4), 12) for i in range((n + 1) // 2)]
    me = m.mesh('jetty'); me.materials.clear(); me.materials.append(mat); me.polygons.foreach_set('material_index', [0] * len(me.polygons)); o = bpy.data.objects.new('jetty', me); core.coll(g).objects.link(o); o.location = at; return o
