# rk/vyuha.py: an epic army in the thousands, and the formations it stands in. First used by ad 169 (the Chakravyuha).
#   build_protos(path)   the cast, once (~2 min), saved to a .blend: every unit as frozen moments of its walk or gallop, a rich and a cheap mesh of each
#                        inf (spear and shield), arc (bow), ban (a red banner), cav (horse and rider), ele (a war elephant), car (a chariot and pair)
#   Army(path)           all of it as ONE point cloud: put(P, yaw, unit, phase, scale, cam) every frame from numpy; near ones rich, far ones cheap
#   Wheel(...)           the Chakravyuha: rings and curved spokes that turn together, with a mouth that opens and shuts
#   Ratha(...)           a hero's chariot with four galloping horses, wheels that roll, a banner that flies
# Units: metres. Everything faces -Y at yaw 0 (as in rk/people.py). Colours follow Drona Parva: red robes, red banners, gold standards.
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, macro as M, people, yagna, horse as H, virabhadra
from .titan import link, attr
V = Vector; TAU = 2 * math.pi; N8 = 8
UNITS = ['inf', 'arc', 'ban', 'cav', 'ele', 'car', 'pin', 'pba', 'pca']      # p..: the other side, in white and blue
def ss(q): q = np.clip(q, 0, 1); return q * q * (3 - 2 * q)


# ------------------------------------------------------------------ materials
def palette():
    P = mats.principled; q = {}
    def cloth(nm, a, b):
        m = P(nm, a, .78); n = M.NT(m); r = n('ObjectInfo').outputs['Random']; z = n('TexNoise', Scale=9., Detail=4., Vector=n('TexCoord').outputs['Object']).outputs[0]; n.l(n.mix(n.rng(z, .3, .7, 0., .5), n.mix(r, a, b), tuple(x * .45 for x in a)), n.p.inputs['Base Color']); n.p.inputs['Sheen Weight'].default_value = .25; return m
    q['red'] = cloth('vred', (.56, .014, .012), (.70, .040, .016)); q['deep'] = cloth('vdeep', (.34, .008, .012), (.46, .014, .014)); q['cream'] = cloth('vcream', (.66, .56, .40), (.74, .62, .42)); q['saffron'] = cloth('vsaff', (.78, .26, .025), (.85, .36, .04)); q['white'] = P('vwhite', (.88, .86, .82), .7)
    q['gold'] = P('vgold', (.86, .53, .15), .34, .92); q['bronze'] = P('vbronze', (.50, .29, .11), .42, .85); q['steel'] = P('vsteel', (.62, .62, .64), .28, .9); q['wood'] = P('vwood', (.17, .085, .040), .7); q['leather'] = P('vleather', (.13, .055, .028), .6)
    q['skin'] = P('vskin', (.36, .20, .12), .55); q['skin2'] = P('vskin2', (.25, .135, .080), .55); q['hair'] = P('vhair', (.016, .012, .010), .5); q['hide'] = P('vhide', (.085, .078, .076), .85); q['tusk'] = P('vtusk', (.80, .72, .56), .4); return q
def coat(name, body, mane, trap=True, cloth=(.50, .022, .016)):
    """A living horse: body and mane colours, a darker muzzle and legs, gold trappings and a saddle cloth (from the statue's rest shape)."""
    m = mats.principled(name, body, .48); n = M.NT(m); a = n('Attribute'); a.attribute_name = 'gild'; t = n('Attribute'); t.attribute_name = 'trap'; s = n('SeparateColor', Color=t.outputs['Color']); z = n('TexNoise', Scale=5., Detail=5., Vector=n('TexCoord').outputs['Object']).outputs[0]
    c = n.mix(n.rng(z, .35, .7, 0., .5), body, tuple(x * .62 for x in body)); c = n.mix(n.m('MULTIPLY', s.outputs[2], .75), c, tuple(x * .22 for x in body)); c = n.mix(n.rng(a.outputs['Fac'], .4, .6), c, mane); c = n.mix(n.rng(s.outputs[1], .4, .6), c, cloth); g = n.rng(s.outputs[0], .4, .6); n.l(n.mix(g, c, (.88, .55, .16)), n.p.inputs['Base Color']); n.l(n.m('MULTIPLY', g, .9), n.p.inputs['Metallic']); n.p.inputs['Sheen Weight'].default_value = .15; return m


# ------------------------------------------------------------------ mesh building
class Mason:
    """Boxes, tubes, lathes and sheets by material key, joined into one mesh."""
    BV = np.array([(x, y, z) for z in (-.5, .5) for y in (-.5, .5) for x in (-.5, .5)]); BF = ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6))
    def __init__(s, pal): s.pal = pal; s.keys = list(pal); s.P, s.Q, s.K, s.S, s.n = [], [], [], [], 0
    def add(s, key, v, f, smooth=False): v = np.asarray(v, float); s.P.append(v); s.Q += [tuple(s.n + int(i) for i in q) for q in f]; s.K += [s.keys.index(key)] * len(f); s.S += [smooth] * len(f); s.n += len(v)
    def box(s, key, c, d, R=None): v = s.BV * np.array(d, float); v = v @ np.array(R).T if R is not None else v; s.add(key, v + np.array(c, float), s.BF)
    def tube(s, key, pts, r, sides=8, cap=True):
        """A tube through pts; r a number or one per point."""
        P = np.array([tuple(p) for p in pts], float); r = np.broadcast_to(np.asarray(r, float), (len(P),)); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None]; ref = np.array((.0, 1., .02)) if abs(T[0][1]) < .8 else np.array((1., 0., .02)); v = []
        for p, t, k in zip(P, T, r): a = np.cross(t, ref); a /= np.linalg.norm(a); b = np.cross(t, a); v += [p + (a * math.cos(q) + b * math.sin(q)) * k for q in np.arange(sides) * TAU / sides]
        m = len(P); f = [(i * sides + j, i * sides + (j + 1) % sides, (i + 1) * sides + (j + 1) % sides, (i + 1) * sides + j) for i in range(m - 1) for j in range(sides)]; f += [tuple(range(sides))[::-1], tuple((m - 1) * sides + j for j in range(sides))] if cap else []; s.add(key, v, f, True)
    def turn(s, key, prof, at, ax=(0, 0, 1), segs=18, a0=0., a1=TAU, smooth=True):
        """A lathe about the axis ax through at."""
        full = a1 - a0 > TAU - .01; a = np.linspace(a0, a1, segs, endpoint=not full); q = np.array(V((0, 0, 1)).rotation_difference(V(ax).normalized()).to_matrix()); R = np.array([p[0] for p in prof])[:, None]; Z = np.array([p[1] for p in prof])[:, None]; v = np.stack([R * np.cos(a), R * np.sin(a), Z + 0 * a], -1).reshape(-1, 3) @ q.T + np.array(at, float); e = segs if full else segs - 1
        s.add(key, v, [(i * segs + j, i * segs + (j + 1) % segs, (i + 1) * segs + (j + 1) % segs, (i + 1) * segs + j) for i in range(len(prof) - 1) for j in range(e)], smooth)
    def sheet(s, key, G, two=True): ny, nx = G.shape[:2]; i = np.arange(nx * ny).reshape(ny, nx); f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4); s.add(key, G.reshape(-1, 3), f, True)
    def mesh(s, name):
        me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(s.P).tolist(), [], s.Q); [me.materials.append(m) for m in s.pal.values()]; me.polygons.foreach_set('material_index', s.K); me.polygons.foreach_set('use_smooth', s.S); me.update(); return me
    def obj(s, name, g): return link(bpy.data.objects.new(name, s.mesh(name)), g)


def flag(m, top, ph, L=1.5, h=.95, key='red', away=(0, 1, 0), nx=14, tails=True, edge='gold'):
    """A swallow-tailed banner flying from the pole's top, a moment ph (0..1) of its wave; away = downwind."""
    a = np.array(away, float); a /= np.linalg.norm(a); sd = np.array((-a[1], a[0], 0.)); u = np.linspace(0, 1, nx); rows = []
    for w in np.linspace(0, 1, 6):
        cut = 1 - (.34 * (1 - abs(2 * w - 1)) if tails else 0); x = u * L * cut; y = .17 * L * u ** .8 * np.sin(u * 7.5 - ph * TAU + w * .9) * .7; z = -w * h * (1 - .25 * u) - .16 * L * u ** 2 + .05 * np.sin(u * 9 - ph * TAU); rows.append(np.array(top)[None] + a[None] * x[:, None] + sd[None] * y[:, None] + np.array((0, 0, 1.))[None] * z[:, None])
    G = np.stack(rows); m.sheet(key, G); e = sd * .012; [m.sheet(edge, np.stack([G[i], G[j]]) + e * k) for i, j in ((0, 0), ) for k in ()]
    for i, j in ((0, 1), (5, 4)): q = np.stack([G[i], G[i] * .72 + G[j] * .28]); [m.sheet(edge, q + e * k) for k in (-1, 1)]


def wheel(m, c, R=.80, side=1, spokes=12, key='gold'):
    """A spoked chariot wheel standing in the YZ plane, axle along X."""
    ax = (1, 0, 0); m.turn('leather', [(R, -.045), (R * 1.03, 0), (R, .045)], c, ax, 40); m.turn('wood', [(R * .90, -.045), (R, -.045)], c, ax, 40); m.turn('wood', [(R, .045), (R * .90, .045), (R * .90, -.045)], c, ax, 40); m.turn(key, [(R * .985, .050), (R * .935, .054), (R * .92, .050)], c, ax, 40); m.turn(key, [(R * .92, -.050), (R * .935, -.054), (R * .985, -.050)], c, ax, 40)
    m.turn(key, [(.0, -.17), (.07, -.165), (.085, -.10), (.13, -.07), (.14, 0), (.13, .07), (.085, .10), (.07, .165), (0, .17)], c, ax, 20)
    for i in range(spokes): a = TAU * i / spokes; d = np.array((0, math.cos(a), math.sin(a))); m.tube('wood', [np.array(c) + d * .12, np.array(c) + d * R * .45, np.array(c) + d * R * .92], (.030, .022, .030), 6, False); m.turn(key, [(.034, -.03), (.040, 0), (.034, .03)], np.array(c) + d * R * .55, tuple(d), 8)


def car_body(m, rich=True, umbrella=False, key='red'):
    """The car: a floor on an axle, a curved fence that stands high in front (-Y) and is open behind, a pole to the yoke. Wheels are separate (Z = .82)."""
    w, l, z = .80, .95, .98; g = 'gold'; m.box('wood', (0, 0, z - .06), (2 * w, 2 * l, .10)); m.box(g, (0, l, z - .06), (2 * w + .06, .05, .15)); m.tube('wood', [(-1.12, .10, .82), (1.12, .10, .82)], .055)
    a = np.linspace(-.12, math.pi + .12, 30); ex = .55; X = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** ex * w; Y = -np.abs(np.sin(a)) ** ex * l * np.sign(np.sin(a) + 1e-9) * 1. + .0; Y = np.where(np.sin(a) < 0, l * .75, Y); h = z + .42 + .46 * np.clip(-Y / l, 0, 1) ** 1.2
    G = np.stack([np.stack([X * k, Y * k, z + (h - z) * u], -1) for k, u in ((1., 0.), (1.05, .35), (1.03, .7), (1.08, 1.))]); m.sheet(key, G); m.sheet('leather', np.stack([G[0] * [.96, .96, 1], G[3] * [.96, .96, 1]])[:, ::-1]); m.tube(g, G[3], .035, 8); m.tube(g, G[0] + [0, 0, .02], .030, 6)
    for i in range(2, 28, 3 if rich else 5): m.tube(g, G[:, i], .020, 5); rich and m.turn(g, [(0, .03), (.05, .024), (.075, .0)], G[2, i] * .5 + G[1, i] * .5 + np.array((X[i], Y[i], 0)) * .05, (X[i], Y[i] * .8 - .001, 0), 12)
    if rich: [m.turn(g, [(.11, -.02), (.10, .03), (.045, .05), (0, .055)], (0, -l * 1.06, z + .50), (0, -1, 0), 24)]; [m.turn(g, [(.028, 0), (.05, .03), (.03, .07), (.05, .10), (0, .17)], (s * w * 1.05, l * .75, z + .42), (0, 0, 1), 12) for s in (-1, 1)]
    m.tube('wood', [(0, -.3, .86), (0, -1.5, .92), (0, -2.9, 1.25), (0, -3.55, 1.42)], (.06, .055, .045, .04)); m.tube(g, [(0, -3.5, 1.41), (0, -3.7, 1.50), (0, -3.78, 1.62)], (.05, .06, .02))
    if umbrella: chhatra(m, (-.2, .55, z), 2.35)
def chhatra(m, at, h=2.5, r=.85, key='white'):
    a = np.array(at, float); m.tube('gold', [a, a + [0, 0, h]], .022, 6); m.turn(key, [(r, h - .30), (r * .86, h - .12), (r * .5, h + .02), (0, h + .08)], a, (0, 0, 1), 24); m.turn('gold', [(r * 1.01, h - .36), (r * 1.01, h - .29)], a, (0, 0, 1), 24); m.turn('gold', [(.05, h + .06), (.07, h + .12), (.03, h + .18), (0, h + .30)], a, (0, 0, 1), 10)


# ------------------------------------------------------------------ people
def march(ph, R=(-.10, -.34, -.16), L=(.10, -.30, -.18), lean=.07, step=.30):
    a = TAU * ph; leg = lambda q: (0, -step * math.cos(q), .10 + .15 * max(0, -math.sin(q))); r, l = leg(a), leg(a + math.pi); return dict(hips=.94 + .018 * math.cos(2 * a), lean=lean, twist=.10 * math.cos(a), pants=1, R=R, L=L, aR=(-.11, r[1], r[2]), aL=(.11, l[1], l[2]), head=-.05)
RIDE = dict(hips=.95, lean=.16, twist=0, pants=1, R=(-.06, -.36, -.10), L=(.06, -.34, -.22), aR=(-.34, -.10, .38), aL=(.34, -.10, .38), head=-.05)
STAND = dict(hips=.96, lean=.04, twist=0, R=(-.10, -.30, -.22), L=(.10, -.32, -.20), aR=(-.17, .06, .10), aL=(.17, -.08, .10), head=-.05)
AIM = dict(hips=.90, lean=.02, twist=-.55, pants=1, R=(.02, -.06, .04), L=(-.30, -.56, .05), aR=(-.20, .26, .10), aL=(.20, -.24, .10), head=0, pole=(1., .2, .2))


class Warriors:
    """Frozen warriors from yagna.Tailor: a gold kavacha on the chest, a helmet, red dhoti. man(pose, cloth, skin) -> (Mason-ready verts by object)."""
    def __init__(s, pal):
        s.pal = pal; T = s.T = yagna.Tailor(); T.skin = [pal['skin'], pal['skin2'], pal['skin']]; T.cloth = [pal['red'], pal['deep'], pal['cream'], pal['red'], pal['deep']]; T.gold = pal['gold']; T.hair = pal['hair']
        for o in T.b.mesh.values():
            o.hide_render = True; o.data.materials.append(pal['bronze']); gi = {g.index for g in o.vertex_groups if g.name.split(':')[-1] in ('Spine', 'Spine1', 'Spine2')}; w = np.zeros(len(o.data.vertices))
            for v in o.data.vertices: w[v.index] = sum(g.weight for g in v.groups if g.group in gi)
            for p in o.data.polygons: p.material_index = int(w[list(p.vertices)].mean() > .45)
    def man(s, pose, cloth=0, skin=0, kind='deva', mk=.62): q = dict(pose); q.setdefault('mk', mk); me = s.T.mesh(q, kind, cloth, skin); w = np.array(me['wrists']).reshape(4, 3); return me, w[1] + (w[1] - w[0]) / np.linalg.norm(w[1] - w[0]) * .09, w[3] + (w[3] - w[2]) / np.linalg.norm(w[3] - w[2]) * .09       # mesh, right grip, left grip


def spear(m, at, d=(0, -.10, 1), L=2.5, grip=.42): d = np.array(d, float); d /= np.linalg.norm(d); a = np.array(at) - d * L * grip; b = a + d * L; m.tube('wood', [a, b], .018, 6); m.turn('steel', [(.018, 0), (.050, .07), (.030, .20), (0, .34)], b, tuple(d), 6, smooth=False); m.turn('red', [(.02, -.02), (.055, -.05), (.03, -.13)], b, tuple(d), 8)
def shield(m, at, n=(.15, -1, .1), r=.40, key='deep'): m.turn(key, [(0, .10), (r * .45, .085), (r * .86, .03), (r * .97, 0)], at, n, 26); m.turn('gold', [(r * .90, .035), (r * .97, .025), (r, -.01), (r * .96, -.03)], at, n, 26); m.turn('gold', [(0, .16), (.05, .145), (.09, .10), (.11, .075)], at, n, 14); [m.turn('gold', [(0, .05), (.03, .035), (.04, 0)], V(at) + V((0, 0, 1)).rotation_difference(V(n).normalized()) @ V((math.cos(a) * r * .62, math.sin(a) * r * .62, .055)), n, 8) for a in np.arange(6) * TAU / 6]
def bow(m, at, up=(0, -.12, 1), fwd=(0, -1, 0), L=1.55, draw=0., key='gold'):
    """A recurved bow held at its grip; draw pulls the string back along -fwd."""
    u, f = np.array(up, float), np.array(fwd, float); u /= np.linalg.norm(u); f -= u * (f @ u); f /= np.linalg.norm(f); t = np.linspace(-1, 1, 23); b = .30 + .28 * draw; c = -b * np.abs(t) ** 1.7 + .10 * np.clip(np.abs(t) - .82, 0, 1) * 4.; k = 1 - .12 * draw; P = np.array(at)[None] + u[None] * (t * L / 2 * k)[:, None] + f[None] * (c * .8)[:, None]; m.tube(key, P, .010 + .014 * (1 - np.abs(t)), 7); s = P[[0, 11, -1]].copy(); s[1] = np.array(at) - f * (.24 + draw * .42); m.tube('cream', s, .004, 4); return s[1]
def quiver(m, at, d=(.35, .15, 1)): d = np.array(d, float); d /= np.linalg.norm(d); a = np.array(at) - d * .30; m.turn('leather', [(0, 0), (.07, .0), (.085, .55), (.07, .55)], a, tuple(d), 12); m.turn('gold', [(.088, .50), (.092, .53), (.088, .56)], a, tuple(d), 12); [m.tube('cream', [a + d * .5 + np.array((math.cos(i * 2.4), math.sin(i * 2.4), 0)) * .035, a + d * .78 + np.array((math.cos(i * 2.4), math.sin(i * 2.4), 0)) * .05], .012, 4) for i in range(7)]


# ------------------------------------------------------------------ horses
def gallop(ph):
    """A moment of a flat-out gallop (degrees per bone over the carved statue)."""
    a = TAU * ph; s, c = math.sin, math.cos; lg = lambda q: (s(q), max(0., c(q)))           # swing (+ = back), fold while it comes forward
    P = dict(H.STAND); P.update(hip=40 + 5 * s(a), spine=6 + 3 * s(a + .6), chest=2, neck1=-4 - 5 * s(a + .4), neck2=4, head=-10 + 3 * s(a), tail1=26 + 5 * s(a), tail2=16 + 6 * s(a - 1), tail3=10)
    for L, o in (('fa', 0.), ('fb', .75)): q, f = lg(a + o); P[L + '1'] = 62 + 40 * q - 10 * f; P[L + '2'] = -70 + 74 * f - 6 * q; P[L + '3'] = -44 + 30 * f
    for L, o in (('ha', math.pi * .94), ('hb', math.pi * .94 + .6)): q, f = lg(a + o); P[L + '1'] = 2 + 34 * q - 8 * f; P[L + '2'] = -33 - 34 * f + 8 * q; P[L + '3'] = 46 + 26 * f - 8 * q; P[L + '4'] = -40
    return P
def walk_h(ph):
    a = TAU * ph; s, c = math.sin, math.cos; P = dict(H.STAND); P.update(hip=40 + 1.2 * s(2 * a), neck1=-14 + 3 * s(2 * a), head=-6)
    for L, o in (('fa', 0.), ('fb', math.pi)): q, f = s(a + o), max(0., c(a + o)); P[L + '1'] = 67 + 20 * q; P[L + '2'] = (-66 if L == 'fa' else -91) + 40 * f; P[L + '3'] = -44 + 20 * f
    for L, o in (('ha', math.pi * 1.5), ('hb', math.pi * .5)): q, f = s(a + o), max(0., c(a + o)); P[L + '1'] = -1 + 18 * q; P[L + '2'] = -33 - 20 * f; P[L + '3'] = 48 + 14 * f; P[L + '4'] = -40
    return P
class Steed(H.Horse):
    """rk/horse.Horse with a living coat and trappings; put(...) poses it, frozen() gives its mesh as it stands. fine < 1 thins the mesh once."""
    def __init__(s, name, mat, height=2.15, g='steeds', fine=1.):
        super().__init__(name, height, g, mat); co = s.co; W = s.W; I = H.IDX; x, y, z = co.T; n = len(co); k = 1 / (co[:, 2].max() - co[:, 2].min())
        ax = lambda a, b: (lambda d: d / np.linalg.norm(d))(s.H[b] - s.H[a]); band = lambda p, d, w: np.clip(1.5 - np.abs((co - p) @ d) / w, 0, 1)
        up = np.clip((W[:, I['hip']] + W[:, I['spine']] + W[:, I['chest']]) * 1.2, 0, 1); d = ax('hip', 'chest'); nr = np.array((-d[2], 0, d[0])); nr *= -np.sign(nr @ (s.H['fa1'] - s.H['chest'])); h = (co - s.H['spine']) @ nr; u = (co - s.H['spine']) @ d; sp = np.linalg.norm(s.H['chest'] - s.H['hip']); s.saddle = (d, nr)
        cl = ((u > -sp * .42) & (u < sp * .42) & (h > -sp * .12) & (up > .5)).astype(float); ed = cl * ((u < -sp * .36) | (u > sp * .36) | (h < -sp * .07)); nk = ax('neck1', 'neck2'); g_ = band(s.H['neck1'] + (s.H['neck2'] - s.H['neck1']) * .15, nk, .0035) * (W[:, I['neck1']] + W[:, I['neck2']] + W[:, I['chest']] > .6); hd = ax('head', 'neck2') * -1
        bd = [p for p in H.BONES if p[0] == 'head'][0]; hv = (bd[2] - bd[1]) / np.linalg.norm(bd[2] - bd[1]); hl = np.linalg.norm(bd[2] - bd[1]); hu = (co - bd[1]) @ hv; hw = W[:, I['head']] > .6; g_ = np.maximum(g_, hw * (np.clip(1.5 - np.abs(hu - hl * .78) / .0016, 0, 1) + np.clip(1.5 - np.abs(hu - hl * .30) / .0016, 0, 1))); dk = np.maximum(hw * np.clip((hu - hl * .8) / (hl * .25), 0, 1), np.clip(sum(W[:, I[b]] for b in ('fa3', 'fb3', 'ha3', 'hb3', 'ha4', 'hb4')) * 1.1, 0, 1))
        c = np.ones((n, 4), np.float32); c[:, 0] = np.clip(np.maximum(g_, ed), 0, 1); c[:, 1] = cl; c[:, 2] = dk; s.obj.data.color_attributes.new('trap', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())


# ------------------------------------------------------------------ the prototypes
def _thin(o, tris, name):
    """A copy of o's mesh with about this many triangles."""
    n = sum(len(p.vertices) - 2 for p in o.data.polygons); q = bpy.data.objects.new(name, o.data.copy()); core.coll('work').objects.link(q)
    if n > tris: m = q.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n; m.use_collapse_triangulate = True
    me = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.name = name; bpy.data.objects.remove(q); return me
def _join(parts, name):
    """Frozen meshes [(mesh, matrix)] as one object."""
    os_ = []
    for me, mx in parts: o = bpy.data.objects.new(name, me.copy()); o.data.transform(mx); core.coll('work').objects.link(o); os_.append(o)
    with bpy.context.temp_override(object=os_[0], active_object=os_[0], selected_objects=os_, selected_editable_objects=os_): len(os_) > 1 and bpy.ops.object.join()
    os_[0].name = name; return os_[0]
SIZE = dict(inf=(7000, 650), arc=(7000, 650), ban=(7000, 800), cav=(17000, 1900), ele=(20000, 3000), car=(42000, 5200), pin=(7000, 650), pba=(7000, 800), pca=(42000, 5200))
def build_protos(path, only=None):
    from .vyuha_cast import more_colours
    pal = more_colours(palette()); W = Warriors(pal); I4 = Matrix(); hc = core.coll('protos'); out = []
    bay = coat('coat_bay', (.20, .085, .040), (.018, .012, .010)); wht = coat('coat_white', (.72, .68, .62), (.60, .56, .50)); blk = coat('coat_dark', (.060, .040, .032), (.012, .010, .010)); st = Steed('stproto', bay)
    def horse_mesh(pose, mat, lift=0.): st.put((0, 0, 0), 0., pose, lift, mid=1.); me = st.obj.data.copy(); me.materials[0] = mat; d = st.X[st.W[:, H.IDX['spine']] > .5]; top = d[:, 2].max(); return me, (float(d[:, 0].mean()), float(d[:, 1].mean()), float(top))
    def save(unit, i, o):
        for k, t in zip('hl', SIZE[unit]): q = bpy.data.objects.new('p_%d_%s_%d' % (UNITS.index(unit), k, i), _thin(o, t, '%s_%s%d' % (unit, k, i))); q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons)); hc.objects.link(q)
        bpy.data.objects.remove(o)
    for u in (only or UNITS):
        for i in range(N8):
            ph = i / N8; m = Mason(pal)
            if u == 'inf': me, r, l = W.man(march(ph), i % 2, i % 2, 'king'); spear(m, r, (.02, -.10, 1)); shield(m, l + np.array((0, -.10, .02))); parts = [(me, I4)]
            elif u == 'arc': me, r, l = W.man(march(ph, (-.14, -.16, -.42), (.10, -.34, -.22)), (i + 1) % 2, i % 2, 'king'); bow(m, l, (.05, -.35, 1)); quiver(m, (-.10, .20, 1.34), (-.40, .10, 1)); parts = [(me, I4)]
            elif u == 'ban': me, r, l = W.man(march(ph, (.02, -.34, -.10), (-.02, -.34, -.34)), 0, i % 2, 'king'); d = np.array((0, .03, 1.)); a = (r + l) / 2; a[2] = .62; m.tube('wood', [a, a + d * 4.7], .042, 6); t = a + d * 4.7; m.turn('gold', [(.03, -.05), (.06, 0), (.03, .06), (.07, .12), (0, .30)], t, (0, 0, 1), 10); flag(m, t - d * .06, ph, 2.3, 1.45); parts = [(me, I4)]
            elif u == 'cav':
                hm, (sx, sy, sz) = horse_mesh(walk_h(ph), (bay, wht, blk, bay)[i % 4]); me, r, l = W.man(RIDE, i % 2, i % 2, 'deva'); o3 = np.array((sx, sy + .06, sz - .90)); spear(m, r + o3, (.05, -.16, 1), 2.7); shield(m, l + o3 + np.array((.08, -.08, 0)), (.5, -1, .1), .34); parts = [(hm, I4), (me, Matrix.Translation(o3))]
            elif u == 'ele': parts = None
            elif u in ('pin', 'pba'):
                W.T.made.clear(); old = W.T.cloth; W.T.cloth = [pal['blue'], pal['ivory'], pal['ivory'], pal['ivory'], pal['blue']]; st_ = dict(STAND, hips=.94 + .004 * i)
                if u == 'pin': me, r, l = W.man(st_, i % 2, i % 2, 'king'); spear(m, r, (.02, -.06, 1)); shield(m, l + np.array((0, -.10, .02)), key='blue')
                else: me, r, l = W.man(dict(st_, R=(.02, -.34, -.10), L=(-.02, -.34, -.34)), 0, i % 2, 'king'); d = np.array((0, .03, 1.)); a = (r + l) / 2; a[2] = .3; t = a + d * 4.9; m.tube('wood', [a, t], .042, 6); m.turn('gold', [(.03, -.05), (.06, 0), (.03, .06), (.07, .12), (0, .30)], t, (0, 0, 1), 10); flag(m, t - d * .06, ph, 2.3, 1.45, 'ivory' if i % 2 else 'blue')
                W.T.cloth = old; parts = [(me, I4)]
            elif u in ('car', 'pca'):
                own = u == 'car'; W.T.made.clear(); old = W.T.cloth; W.T.cloth = old if own else [pal['blue'], pal['ivory'], pal['ivory'], pal['blue'], pal['ivory']]
                car_body(m, True, True, 'red' if own else 'blue'); [wheel(m, (s * .98, .10, .82)) for s in (-1, 1)]; parts = []
                for s in (-1, 1): hm, _ = horse_mesh(walk_h((ph + .5 * (s > 0)) % 1) if own else dict(H.STAND, neck1=-14 + 3 * s), wht if i % 2 or not own else bay); parts.append((hm, Matrix.Translation((s * .62, -2.75, 0))))
                m.tube('gold', [(-1.0, -3.0, 1.45), (0, -3.0, 1.38), (1.0, -3.0, 1.45)], .035, 6); me, r, l = W.man(dict(STAND, lean=.15), 2, 1); parts.append((me, Matrix.Translation((.28, -.35, .98)))); me, r, l = W.man(STAND, 1, 0, 'deva', 1.); o3 = np.array((-.22, .22, .98)); parts.append((me, Matrix.Translation(o3))); bow(m, l + o3, (.05, -.2, 1)); m.tube('gold', [(.55, .85, .98), (.55, .95, 5.1)], .028, 6); m.turn('gold', [(.03, 0), (.08, .06), (.03, .12), (0, .34)], (.55, .95, 5.1), (0, 0, 1), 10); flag(m, (.55, .95, 5.0), ph, 2.1, 1.2, 'red' if own else ('blue' if i % 2 else 'ivory')); W.T.cloth = old
            if u == 'ele': o = None
            else: o = _join(parts + [(m.mesh('kit'), I4)], u); save(u, i, o)
        if u == 'ele': _elephants(pal, W, save)
        print('PROTO', u, flush=True)
    for o in list(bpy.data.objects):
        if o.name[:2] != 'p_': bpy.data.objects.remove(o)
    os.makedirs(os.path.dirname(path), exist_ok=True); bpy.data.libraries.write(path, {bpy.data.collections['protos']}, fake_user=True); print('PROTOS saved', path)


def _elephants(pal, W, save):
    """Eight moments of the model's own walk, dressed: a red caparison, a gold brow plate, tusk rings, a howdah with a spearman, a mahout and a banner."""
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(core.ROOT, 'assets/glb/african_elephant_bull_-_rigged__animated.glb')); new = [o for o in bpy.data.objects if o not in before]; rig = [o for o in new if o.type == 'ARMATURE'][0]; ms = [o for o in new if o.type == 'MESH' and not o.name.startswith('Ico')]; act = [a for a in bpy.data.actions if 'Walk' in a.name][0]; ad = rig.animation_data or rig.animation_data_create()
    for t in list(ad.nla_tracks): ad.nla_tracks.remove(t)
    ad.action = act
    if hasattr(ad, 'action_suitable_slots') and ad.action_suitable_slots: ad.action_slot = ad.action_suitable_slots[0]
    for b in rig.pose.bones:
        if b.name.startswith('DEF-ear_root'): b.scale = (.66,) * 3
    a, b = act.frame_range; big = max(ms, key=lambda o: len(o.data.vertices)); k0 = None
    for i in range(N8):
        f = a + (b - a) * i / N8; core.sc.frame_set(int(f), subframe=f % 1); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(big.evaluated_get(dg)); me.transform(big.evaluated_get(dg).matrix_world); X = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', X); X = X.reshape(-1, 3)
        if k0 is None: lo, hi = X.min(0), X.max(0); k0 = 3.1 / (hi[2] - lo[2]); c0 = np.array(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2])); print('elephant box', lo, hi)
        me.transform(Matrix.Scale(k0, 4) @ Matrix.Translation(-V(c0))); X = (X - c0) * k0; me.materials.clear(); me.materials.append(pal['hide']); m = Mason(pal); [m.tube('tusk', [(s_ * .24, -1.22, 1.72), (s_ * .31, -1.52, 1.42), (s_ * .33, -1.85, 1.28), (s_ * .29, -2.14, 1.34)], (.085, .078, .056, .012), 10) for s_ in (-1, 1)]; [m.tube('gold', [(s_ * .315, -1.56, 1.40), (s_ * .322, -1.64, 1.365)], .084, 12) for s_ in (-1, 1)]
        # the caparison hangs on the back: for each place on the back, the top of the body, then a fall down each flank
        ys = np.linspace(-.55, 1.45, 15); G = []
        for y in ys:
            s_ = X[np.abs(X[:, 1] - y) < .10]; s_ = s_[s_[:, 2] > 1.5]; zt = s_[:, 2].max(); wd = np.abs(s_[(s_[:, 2] > zt - 1.0)][:, 0]).max(); t = np.linspace(-1, 1, 21); q = np.abs(t); x = np.sign(t) * np.minimum(q / .55, 1) ** .75 * (wd + .05); z = zt + .05 - .55 * np.minimum(q / .55, 1) ** 2.4 - np.clip(q - .55, 0, 1) / .45 * 1.15; G.append(np.stack([x + .03 * np.sin(y * 14) * np.clip(q - .5, 0, 1), np.full(21, y), z], -1))
        G = np.stack(G); m.sheet('red', G); off = lambda A: A * np.array((1.012, 1, 1)) + np.array((0, 0, .008)); [m.sheet('gold', off(G[:, j:j + 2])) for j in (0, 19)]; [m.sheet('gold', off(G[j:j + 2])) for j in (0, 13)]; zt = G[7, 10, 2]
        m.box('wood', (0, .45, zt + .10), (1.15, 1.45, .12)); [m.box('gold', (s * .56, .45, zt + .36), (.05, 1.45, .36)) for s in (-1, 1)]; [m.box('red', (0, .45 + s * .70, zt + .36), (1.12, .05, .36)) for s in (-1, 1)]; [m.tube('gold', [(sx * .54, .45 + sy * .68, zt + .1), (sx * .54, .45 + sy * .68, zt + .62)], .03, 6) for sx in (-1, 1) for sy in (-1, 1)]
        hd = X[(X[:, 1] < -1.15) & (np.abs(X[:, 0]) < .30)]; top = hd[np.argmax(hd[:, 2])]; fr = []
        for z in np.linspace(top[2] - .05, top[2] - .85, 8): s_ = hd[np.abs(hd[:, 2] - z) < .07]; fr.append((0, s_[:, 1].min() - .035, z))
        fr = np.array(fr); wv = np.array((.20, .27, .29, .27, .23, .18, .13, .06)); m.sheet('gold', np.stack([np.stack([wv * t, fr[:, 1] + .10 * (abs(t) ** 2), fr[:, 2]], -1) for t in np.linspace(-1, 1, 7)]))
        parts = [(me, Matrix())]; w, r, l = W.man(dict(STAND, lean=.10), 0, i % 2); o3 = np.array((-.1, .30, zt + .16)); parts.append((w, Matrix.Translation(o3))); spear(m, r + o3, (.05, -.2, 1), 2.9)
        w, r, l = W.man(dict(RIDE, aR=(-.42, -.12, .55), aL=(.42, -.12, .55)), 2, 1, mk=.4); nk = X[(np.abs(X[:, 1] + .95) < .12) & (np.abs(X[:, 0]) < .2)][:, 2].max(); parts.append((w, Matrix.Translation((0, -.85, nk - .86)))); m.tube('gold', [(.40, 1.05, zt + .1), (.42, 1.15, zt + 3.4)], .03, 6); m.turn('gold', [(.03, 0), (.08, .06), (.03, .12), (0, .34)], (.42, 1.15, zt + 3.4), (0, 0, 1), 10); flag(m, (.42, 1.15, zt + 3.3), i / N8, 2.1, 1.3)
        save('ele', i, _join(parts + [(m.mesh('kit'), Matrix())], 'ele'))


# ------------------------------------------------------------------ the army as one point cloud
class Army:
    """n places; put(P, yaw, unit, phase, cam) each frame. unit: index into UNITS (-1 = nobody), phase 0..1 of its walk; near: metres within which the rich mesh is used."""
    def __init__(s, path, n, g='army'):
        from . import yatra as Y
        with bpy.data.libraries.load(path) as (a, b): b.collections = ['protos']
        c = b.collections[0]; s.idx = {o.name: i for i, o in enumerate(sorted(c.objects, key=lambda o: o.name))}; s.lut = np.array([[[s.idx.get('p_%d_%s_%d' % (u, k, i), 0) for i in range(N8)] for k in 'hl'] for u in range(len(UNITS))]); s.n = n
        s.tree = Y.scatter_tree(c); s.o = Y.points('army', np.zeros((n, 3)), np.zeros(n), np.zeros((n, 3)), np.zeros(n), s.tree, g)
    def put(s, P, yaw, unit, phase, cam, near=45., sc=1., tilt=None, look=None):
        P = np.asarray(P, np.float32); d = np.linalg.norm(P - np.asarray(cam, np.float32), axis=1); u = np.asarray(unit); pi = s.lut[np.maximum(u, 0), (d > near).astype(int), (np.asarray(phase) % 1 * N8).astype(int) % N8]; k = np.where(u < 0, 0., sc); r = np.zeros((s.n, 3), np.float32); r[:, 2] = yaw
        if tilt is not None: r[:, 0] = tilt
        if look is not None: k = np.where(((P - np.asarray(cam)) @ np.asarray(look) < -6) & (d > 12), 0., k)
        me = s.o.data; me.vertices.foreach_set('co', P.ravel()); me.attributes['pi'].data.foreach_set('value', pi.astype(np.int32)); me.attributes['rot'].data.foreach_set('vector', r.ravel()); me.attributes['sc'].data.foreach_set('value', np.asarray(k, np.float32)); me.update(); s.o.hide_render = False


class Wheel:
    """The Chakravyuha seen from above as a wheel: rings = [(radius, unit, ranks, file spacing, rank spacing)], spokes that curve, a mouth in every ring.
    Everyone walks round together (one turn = a rigid wheel), so at(t) needs only the angle. Returns P, yaw, unit, phase."""
    def __init__(s, rings, spokes=10, curl=.55, r0=22., r1=112., mouth=-math.pi / 2, gap=7., banner=11, seed=5):
        r = np.random.default_rng(seed); A, R, U, K = [], [], [], []
        for i, (rad, un, rk, fs, rs) in enumerate(rings):
            for j in range(rk):
                q = rad + (j - (rk - 1) / 2) * rs; n = int(TAU * q / fs); a = np.arange(n) * TAU / n + (j % 2) * math.pi / n; u = np.full(n, UNITS.index(un)); u[(np.arange(n) % banner == 0) & (j == rk // 2) & (un in ('inf', 'arc'))] = UNITS.index('ban'); A.append(a); R.append(np.full(n, q)); U.append(u); K.append(np.full(n, i))
        for i in range(spokes):
            q = np.arange(r0, r1, 1.15); busy = np.any([np.abs(q - rg[0]) < rg[2] * rg[4] / 2 + .5 for rg in rings], axis=0); q = q[~busy]
            for j in (-2, -1, 0, 1, 2): A.append(TAU * i / spokes + curl * (q - r0) / (r1 - r0) + j * 1.15 / q); R.append(q.copy()); U.append(np.where((np.arange(len(q)) % 5 == 2) & (j == 0), UNITS.index('ban'), UNITS.index('inf'))); K.append(np.full(len(q), 50 + i))
        s.a, s.r, s.u, s.k = [np.concatenate(x) for x in (A, R, U, K)]; n = s.n = len(s.a); big = s.u >= 3; s.a = s.a + r.normal(0, .10, n) / s.r; s.r = s.r + r.normal(0, .10, n) * np.where(big, 1.5, 1); s.ph = r.uniform(size=n); s.h = r.uniform(.94, 1.06, n); s.mouth, s.gap, s.nr = mouth, gap, len(rings); s.stride = np.array([1.3, 1.3, 1.3, 2.6, 3.4, 2.6])[s.u]
    def at(s, ang, walked, open_=1., jitter=0.):
        """ang: how far the wheel has turned (radians); walked: the same in seconds of walking, for the legs; open_: the mouth (1 open), one number or one per ring."""
        a = s.a + ang; d = (a - s.mouth + math.pi) % TAU - math.pi; off = np.abs(d) * s.r; op = np.append(np.broadcast_to(open_, (s.nr,)), 0.)[np.minimum(s.k, s.nr)]; push = np.clip(s.gap * op - off, 0, None); u = np.where((push > s.gap * op * .55) & (op > .05), -1, s.u); a = a + np.sign(d) * push / s.r; P = np.stack([np.cos(a) * s.r, np.sin(a) * s.r, 0 * a], -1); yaw = a + math.pi; return P, yaw, u, s.ph + walked * 4.2 / s.stride * s.r / 110.


# ------------------------------------------------------------------ the hero's chariot
class Ratha:
    """A gilded war chariot: four horses abreast, wheels that roll, a charioteer, a standard. put(t, loc, yaw, speed) poses it all; .seat = where the warrior stands."""
    def __init__(s, pal, g='ratha', horses=((.56, .27, .085), (.44, .20, .062), (.50, .24, .075), (.40, .175, .055)), mane=(.80, .58, .28), banner='saffron', body='blue'):
        s.g = g; s.root = bpy.data.objects.new('ratha', None); link(s.root, g); m = Mason(pal); car_body(m, True, key=body); m.tube('gold', [(-1.75, -3.05, 1.50), (-.9, -3.05, 1.44), (0, -3.05, 1.40), (.9, -3.05, 1.44), (1.75, -3.05, 1.50)], .04, 8)
        s.body = m.obj('ratha_body', g); s.body.parent = s.root; s.wh = []
        for sd in (-1, 1): m = Mason(pal); wheel(m, (0, 0, 0), .82, sd, 14); o = m.obj('ratha_wheel%d' % sd, g); o.parent = s.root; o.location = (sd * .99, .10, .84); s.wh.append(o)
        s.hs = [Steed('steed%d' % i, coat('coat_h%d' % i, c, mane, cloth=(.62, .20, .03)), 2.2, g) for i, c in enumerate(horses)]; [setattr(h.obj, 'parent', s.root) for h in s.hs]; s.pal = pal; s.banner = banner
        m = Mason(pal); p = (-.72, .92, .98); m.tube('gold', [p, (-.72, 1.0, 5.6)], .034, 8); m.turn('gold', [(.03, 0), (.09, .05), (.03, .12), (.10, .20), (.03, .28), (0, .50)], (-.72, 1.0, 5.6), (0, 0, 1), 14); o = m.obj('ratha_pole', g); o.parent = s.root; s.flags = []
        for i in range(N8 * 3): m = Mason(pal); flag(m, (-.72, 1.0, 5.5), i / (N8 * 3), 2.7, 1.45, banner, nx=22); s.flags.append(m.mesh('rflag%d' % i))
        s.fl = link(bpy.data.objects.new('ratha_flag', s.flags[0]), g); s.fl.parent = s.root; s.reins = None
    def put(s, t, loc, yaw, speed=14., bump=1., run=None, dist=None, k=1.):
        """run: the gallop's clock in cycles (default t * 2.3); dist: metres rolled; k: 1 a flat gallop .. 0 the team stands and waits."""
        run = t * 2.3 if run is None else run; dist = speed * t if dist is None else dist; b = k * bump * (.030 * math.sin(t * 17) + .018 * math.sin(t * 29 + 1)); s.root.location = loc; s.root.rotation_euler = (0, 0, yaw); s.body.location = (0, 0, b); [setattr(o, 'rotation_euler', (dist / .82, 0, 0)) for o in s.wh]; s.fl.data = s.flags[int(t * (14 + 20 * k)) % len(s.flags)]
        for i, h in enumerate(s.hs): ph = run + (.0, .18, .07, .30)[i]; h.put(((i - 1.5) * .92, -3.35 - .10 * (i in (1, 2)) + k * .06 * math.sin(t * 3 + i), 0), 0., team(ph, k, t, i), k * (.10 + .16 * max(0, math.sin(TAU * (ph + .1)))), mid=1.)
    def show(s, on, team_=True): [setattr(o, 'hide_render', not on) for o in s.root.children if o not in [h.obj for h in s.hs]]; [setattr(h.obj, 'hide_render', not (on and team_)) for h in s.hs]
def team(ph, k, t=0., i=0):
    """A horse between standing (k 0: it breathes, tosses its head) and a gallop (k 1)."""
    S = dict(H.STAND); S.update(neck1=-14 + 5 * math.sin(t * 1.7 + i * 2.1), head=-6 + 6 * math.sin(t * 2.3 + i * 1.3), tail1=14 + 8 * math.sin(t * 2 + i)); G = gallop(ph); return G if k >= 1 else {q: S.get(q, 0) + (G.get(q, 0) - S.get(q, 0)) * k for q in set(S) | set(G)}


class Pairs:
    """Two horses abreast as frozen meshes, by coat: .gal (10 moments of a gallop) and .idle (8 moments of standing)."""
    def __init__(s, coats, fine=14000):
        s.m = {}; st = Steed('pairproto', list(coats.values())[0]); keep = core.coll('work')
        for nm, mat in coats.items():
            def pair(f):
                v = []
                for sd in (-1, 1): st.put((0, 0, 0), 0., *f(sd), mid=1.); me = st.obj.data.copy(); me.materials[0] = mat; v.append((me, Matrix.Translation((sd * .62, -2.75, 0))))
                o = _join(v, 'pair'); me = _thin(o, fine * 2, 'pair_' + nm); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); bpy.data.objects.remove(o); return me
            s.m[nm] = ([pair(lambda sd, i=i: (gallop(i / 10 + .2 * (sd > 0)), .10 + .16 * max(0, math.sin(TAU * (i / 10 + .1))))) for i in range(10)], [pair(lambda sd, i=i: (team(0, 0., i / 8 * TAU, sd), 0.)) for i in range(8)])
        st.obj.hide_render = True
class WarCar:
    """A great warrior's chariot with its pair; put(t, loc, yaw, dist, k) as Ratha. Stand an Actor in it: actor.root.parent = car.root."""
    def __init__(s, pal, pairs, coat_, banner='red', edge='gold', umbrella=False, emblem=None, g='cars', body='red'):
        s.root = bpy.data.objects.new('warcar', None); link(s.root, g); m = Mason(pal); car_body(m, True, umbrella, body); m.tube('gold', [(-1.0, -3.0, 1.45), (0, -3.0, 1.38), (1.0, -3.0, 1.45)], .035, 6); top = (-.66, 1.0, 5.3); m.tube('gold', [(-.66, .90, .98), top], .032, 8); m.turn('gold', [(.03, 0), (.09, .05), (.03, .12), (.09, .18), (0, .30)], top, (0, 0, 1), 14); emblem and emblem(m, top); s.body = m.obj('wc_body', g); s.wh = []
        for sd in (-1, 1): m = Mason(pal); wheel(m, (0, 0, 0), .82, sd, 12); o = m.obj('wc_wheel', g); o.location = (sd * .98, .10, .84); s.wh.append(o)
        s.pr = pairs.m[coat_]; s.hs = link(bpy.data.objects.new('wc_pair', s.pr[1][0]), g); s.flags = []
        for i in range(12): m = Mason(pal); flag(m, (top[0], top[1], top[2] - .1), i / 12, 2.5, 1.35, banner, nx=18, edge=edge); s.flags.append(m.mesh('wcflag'))
        s.fl = link(bpy.data.objects.new('wc_flag', s.flags[0]), g); [setattr(o, 'parent', s.root) for o in (s.body, *s.wh, s.hs, s.fl)]; s.seed = len(bpy.data.objects) % 17
    def put(s, t, loc, yaw, dist=0., k=0.):
        t = t + s.seed * .37; s.root.location = loc; s.root.rotation_euler = (0, 0, yaw); [setattr(o, 'rotation_euler', (dist / .82, 0, 0)) for o in s.wh]; s.fl.data = s.flags[int(t * (8 + 10 * k)) % 12]; s.body.location = (0, 0, k * .03 * math.sin(t * 19)); s.hs.data = s.pr[0][int(t * 23) % 10] if k > .3 else s.pr[1][int(t * 5) % 8]


# ------------------------------------------------------------------ arrows
class Arrows:
    """Every arrow as one thin mesh, moved from numpy. put(P, D): points and unit directions of the arrows in the air now."""
    def __init__(s, n, mat, L=1.0, r=.014, g='fx', name='arrows'):
        s.n = n; f = []; 
        for i in range(n): k = i * 10; f += [(k, k + 1, k + 4, k + 3), (k + 1, k + 2, k + 5, k + 4), (k + 2, k, k + 3, k + 5), (k + 6, k + 7, k + 9, k + 8)]
        me = bpy.data.meshes.new(name); me.from_pydata(np.zeros((n * 10, 3)).tolist(), [], f); me.materials.append(mat); s.o = link(bpy.data.objects.new(name, me), g); s.L, s.r = L, r
    def put(s, P, D, L=None):
        X = np.zeros((s.n, 10, 3), np.float32); m = min(len(P), s.n)
        if m:
            P, D = np.asarray(P, float)[:m], np.asarray(D, float)[:m]; D = D / np.linalg.norm(D, axis=1)[:, None]; L = s.L if L is None else L; a = np.cross(D, (0, 0, 1.)); a /= np.maximum(np.linalg.norm(a, axis=1), 1e-6)[:, None]; b = np.cross(D, a); ring = [a * s.r, (-a * .5 + b * .87) * s.r, (-a * .5 - b * .87) * s.r]; A = P - D * L
            for i, q in enumerate(ring): X[:m, i] = A + q; X[:m, 3 + i] = P + q * .5
            w = s.r * 2.1; X[:m, 6] = A - b * w; X[:m, 7] = A + b * w; X[:m, 8] = A + D * .22 * L - b * w * .6; X[:m, 9] = A + D * .22 * L + b * w * .6
        s.o.data.vertices.foreach_set('co', X.ravel()); s.o.data.update(); s.o.hide_render = m == 0


# ------------------------------------------------------------------ dust
def _puffs():
    """Six soft, torn puffs made here in numpy (white, alpha in A)."""
    from .kailash import fbm
    out = []
    for i in range(6):
        im = bpy.data.images.get('vpuff%d' % i)
        if not im:
            n = 256; q = np.linspace(-1, 1, n); X, Y = np.meshgrid(q, q); w = .30 * fbm(X * 1.6 + i * 9, Y * 1.6, 4, 11 + i); r = np.hypot(X + w, Y * 1.1 + .30 * fbm(X * 1.6, Y * 1.6 + i * 7, 4, 41 + i)); a = ss((.86 - r) / .80) * np.clip(.62 + 1.15 * fbm(X * 3.1 + i * 5, Y * 3.1, 6, 71 + i), 0, 1) * ss((1 - np.maximum(np.abs(X), np.abs(Y))) / .22); sh = np.clip(.80 + .30 * Y + .55 * fbm(X * 2.6, Y * 2.6 + i * 3, 5, 91 + i), .35, 1.25)
            px = np.stack([sh, sh, sh, a], -1).astype(np.float32); im = bpy.data.images.new('vpuff%d' % i, n, n, alpha=True, float_buffer=True); im.alpha_mode = 'CHANNEL_PACKED'; im.pixels.foreach_set(px.ravel()); im.pack()
        out.append(im)
    return out
class Dust:
    """Sunlit dust on soft cards that face the eye. put(P, size, alpha, cam, col): alpha (n,) 0..1, col the colour of the lit dust (linear light)."""
    def __init__(s, n, name='dust', seed=1, g='dust'):
        s.n = n; s.r = np.random.default_rng(seed).uniform(size=(n, 8)); me = bpy.data.meshes.new(name); me.from_pydata(np.zeros((n * 4, 3)).tolist(), [], (np.arange(n)[:, None] * 4 + np.arange(4)[None]).tolist()); me.uv_layers.new().data.foreach_set('uv', np.tile(np.array([0, 0, 1, 0, 1, 1, 0, 1], np.float32), n)); me.attributes.new('tone', 'FLOAT_COLOR', 'POINT')
        for i, im in enumerate(_puffs()):
            m = bpy.data.materials.new('%s_m%d' % (name, i)); m.use_nodes = True; q = M.NT(m); q.N.remove(q.p); t = q('TexImage'); t.image = im; t.extension = 'CLIP'; a = q('Attribute'); a.attribute_name = 'tone'; e = q('Emission', Color=q.mix(1., a.outputs['Color'], t.outputs['Color'], 'MULTIPLY')); x = q('MixShader'); q.l(q.m('MULTIPLY', t.outputs['Alpha'], a.outputs['Alpha']), x.inputs[0]); q.l(q('BsdfTransparent').outputs[0], x.inputs[1]); q.l(e.outputs[0], x.inputs[2]); q.l(x.outputs[0], q.out.inputs['Surface']); m.surface_render_method = 'BLENDED'; m['aired'] = 1; me.materials.append(m)
        me.polygons.foreach_set('material_index', np.random.default_rng(seed).integers(0, 6, n)); s.o = link(bpy.data.objects.new(name, me), g); s.o.visible_shadow = False
    def put(s, P, size, alpha, cam, col=(1.0, .66, .38), spin=0.):
        n = s.n; B = np.array(cam.matrix_world)[:3, :3]; rx, up, bk = B[:, 0], B[:, 1], B[:, 2]; P = np.asarray(P, float); o = np.argsort(P @ bk); P = P[o]; size = np.broadcast_to(size, (n,))[o]; alpha = np.broadcast_to(alpha, (n,))[o]; col = np.broadcast_to(np.asarray(col, float), (n, 3))[o]; ro = (s.r[:, 0] * .9 - .45 + spin)[o]; c, q = np.cos(ro)[:, None], np.sin(ro)[:, None]; u = (rx * c + up * q) * size[:, None]; v = (-rx * q + up * c) * size[:, None]
        me = s.o.data; me.vertices.foreach_set('co', np.stack([P - u - v, P + u - v, P + u + v, P - u + v], 1).astype(np.float32).ravel()); C = np.ones((n, 4, 4), np.float32); C[..., :3] = col[:, None]; C[..., 3] = np.clip(alpha, 0, 1)[:, None]; me.attributes['tone'].data.foreach_set('color', C.ravel()); me.update()
