# rk/village.py: things from a north Indian village, sculpted in clay with rk/sculpt.py, for the claymation reels:
#   thali(food)  a brass plate with rotis, dal, sabzi and rice (or licked clean)       charpai()  a rope cot     quilt()  a kantha
#   quilt over a sleeper    cradle()  a cloth jhula with a marigold garland             photo(img)  a garlanded picture
#   Prints(...)  soft sand with real footprints pressed into it (a trail per walker)    rain()  leaves()  marbles()  bundle()  a baby
#   seated(...)  a draped figure sitting with its back to a wall (its head and hood come from rk/clay_family.py)
# First used by reel/ulte-pair-2.
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector, Matrix
from . import core, toy, mats, sculpt as sc, clay_people as cp, clay_family as cf
from .sculpt import D2R, U, S, ell, ball, cap, chain, ss, over, gown, crumple, field_mesh
from .core import K


def turned(prof, n=60):
    """A turned profile with its corners softened (a potter's wheel, not a polygon)."""
    q = np.array(prof, float); u = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; t = np.linspace(0, u[-1], n); return [(max(0, float(a)), float(b)) for a, b in zip(sc._smooth(np.interp(t, u, q[:, 0]), 5, 2), sc._smooth(np.interp(t, u, q[:, 1]), 5, 2))]


def _group(name, objs, cname):
    e = cp.empty(name, (0, 0, 0), None, cname)
    for o in objs:
        for c in list(o.users_collection): c.objects.unlink(o)
        core.coll(cname).objects.link(o); o.parent = e
    return e


# ------------------------------------------------------------------ food
_M = {}
def _mats():
    if not _M:
        _M.update(brass=toy.felt('v_brass', '#B98A3E', rough=.32, sheen=.05, fuzz=.05, var=.16, metal=.85), steel=toy.felt('v_steel', '#B8BCC0', rough=.28, sheen=0, fuzz=.03, metal=.9), roti=sc.painted(toy.felt('v_roti', '#D9B57C', rough=.9, sheen=.1, fuzz=.35, scale=120)), rice=toy.felt('v_rice', '#EDE8DC', rough=.7, fuzz=.2),
                  dal=cp.glossy('v_dal', '#D79A1E', .22, .5), sabzi=toy.felt('v_sabzi', '#5C7A2C', rough=.5, fuzz=.4), wood=mats.pbr_mat('v_wood', 'Wood066', scale=1.6, tint=(.62, .50, .40)), rope=toy.felt('v_rope', '#B79A66', fuzz=.7, scale=300, var=.15), mari1=toy.felt('v_mari1', '#E8801A', fuzz=.7, scale=420), mari2=toy.felt('v_mari2', '#F4B72C', fuzz=.7, scale=420), leaf=toy.felt('v_leaf', '#4E6E2C', fuzz=.3))
    return _M


def thali(name, food=True, cname='thali', seed=1):
    """A brass thali (28 cm) with its katoris; food=False: licked clean, a few crumbs."""
    m = _mats(); rs = np.random.RandomState(seed); O = [toy.lathe(name + '_p', [(0, 0), (.118, 0), (.132, .004), (.140, .022), (.146, .024), (.143, .020), (.134, .007), (.118, .004), (0, .004)], m['brass'], segs=96)]
    for i, (x, y) in enumerate(((-.062, .062), (.028, .084))):
        O.append(toy.lathe(name + '_k%d' % i, [(0, 0), (.026, 0), (.036, .012), (.040, .030), (.043, .031), (.038, .010), (.026, .004), (0, .004)], m['steel'], loc=(x, y, .004), segs=64))
        if food: O.append(toy.lathe(name + '_f%d' % i, [(0, .0), (.0385, .0), (.034, .002), (0, .0035)], m['dal'] if i == 0 else m['sabzi'], loc=(x, y, .026), segs=48))
    if food:
        def roti(P): x, y, z = P; r = np.hypot(x, y) / .056; return np.maximum(np.abs(z - .003 * np.sin(x * 70 + 1) * np.cos(y * 60) - .004 * r ** 2) - .0022, (r - 1 - .03 * np.sin(np.arctan2(y, x) * 5)) * .05)
        def rp(P): n = sc.fbm((P[0], P[1], P[2] * 0), 75., 3, 3); return over(np.zeros((len(P[0]), 4)), '#5E3616', .85 * ss(n, .52, .66))
        for i in range(3): o = field_mesh(name + '_r%d' % i, roti, (-.066, -.066, -.012), (.066, .066, .016), .0011, m['roti'], cname, rp, key=('gown', 'roti')); o.location = (.030 + .006 * i, -.030 - .008 * i, .008 + .0052 * i); o.rotation_euler = (.03 * i, 0, i * 1.9); O.append(o)
        g = [(0.024 * math.sqrt(k / 420) * 1.9 * math.cos(k * 2.4), .024 * math.sqrt(k / 420) * 1.9 * math.sin(k * 2.4)) for k in range(420)]; pts = []
        for x, y in g: r = math.hypot(x, y); h = .030 * (1 - (r / .047) ** 2) * .9 + .004; a = rs.uniform(0, 6.3); d = np.array([math.cos(a), math.sin(a), rs.uniform(-.3, .3)]) * .0042; c = np.array([x - .062, y - .040, h]); u = np.linspace(-1, 1, 5)[:, None]; pts.append((c + d * u, np.array([.0004, .0011, .0013, .0011, .0004])))
        O.append(sc.tubes(name + '_rice', pts, m['rice'], cname, segs=6)); O.append(field_mesh(name + '_ricec', lambda P: ell(P, (-.062, -.040, .003), (.043, .043, .026)), (-.12, -.10, -.03), (0, .02, .04), .003, m['rice'], cname, key=('gown', 'ricec')))
    else: O += [cp.blob(name + '_c%d' % i, (rs.uniform(-.07, .07), rs.uniform(-.08, .04), .006), (rs.uniform(.002, .004),) * 3, m['roti'], cname, segs=8) for i in range(9)]
    O.append(toy.lathe(name + '_glass', [(0, 0), (.024, 0), (.030, .085), (.032, .086), (.028, .080), (.022, .005), (0, .005)], m['steel'], loc=(.185, .06, 0), segs=48)); return _group(name, O, cname)


# ------------------------------------------------------------------ the cot, the quilt, the sleeper
def charpai(name='charpai', L=1.75, W=.82, H=.40, cname='charpai'):
    """A rope cot, its length along y, centred at the origin."""
    m = _mats(); O = []
    for x in (-W / 2, W / 2):
        for y in (-L / 2, L / 2): O.append(toy.lathe(name + '_leg%.1f%.1f' % (x, y), [(0, 0), (.020, 0), (.026, .05), (.020, .09), (.032, .14), (.034, H - .10), (.036, H - .04), (.028, H + .03), (.018, H + .07), (0, H + .075)], m['wood'], loc=(x, y, 0), segs=32))
        O.append(core.rod(name + '_rl%.1f' % x, (x, -L / 2, H), (x, L / 2, H), .021, m['wood'], cname, segs=16))
    for y in (-L / 2, L / 2): O.append(core.rod(name + '_rs%.1f' % y, (-W / 2, y, H), (W / 2, y, H), .021, m['wood'], cname, segs=16))
    pts = []; sag = lambda x, y: H + .008 - .05 * (1 - (2 * x / W) ** 2) * (1 - (2 * y / L) ** 4)
    for sg in (-1, 1):
        for i in range(-9, 30):
            c = -L / 2 + i * .066; u = np.linspace(-W / 2, W / 2, 16); y = c + sg * (u + (W / 2 if sg > 0 else -W / 2)) * .75; k = np.abs(y) < L / 2 - .02
            if k.sum() > 3: x = u[k]; pts.append((np.stack([x, y[k], [sag(a, b) + .003 * sg for a, b in zip(x, y[k])]], 1), np.full(k.sum(), .0062)))
    O.append(sc.tubes(name + '_net', pts, m['rope'], cname, segs=6)); return _group(name, O, cname)


def quilt(name, mat, cname, L=1.42, W=.80, body=True):
    """A patched kantha over someone lying along y (head at +y): the body's mound, soft creases, squares of old sarees."""
    def f(P):
        x, y, z = P; d = ell(P, (0, .34, 0), (.20, .30, .155)); d = U(d, ell(P, (0, -.02, 0), (.18, .34, .135)), .12); d = U(d, ell(P, (.01, -.52, -.005), (.13, .20, .125)), .10); d = U(d, cap(P, (-.06, -.60, .02), (-.05, .0, .02), .09), .08) if body else d
        sheet = np.maximum(np.maximum(np.abs(x) - W / 2, np.abs(y) - L / 2), z - (.022 - .10 * ss(np.abs(x), W * .40, W * .5))); d = U(d, sheet, .10) + crumple(P, .016, 7., 5, 1.) + .003 * np.sin(x * 62) * np.sin(y * 62); return np.maximum(np.maximum(np.maximum(d, np.abs(x) - W / 2), np.abs(y) - L / 2), -.13 - z)
    def pt(P):
        x, y, z = P; pa = np.zeros((len(x), 4)); ix, iy = np.floor(x / .115 + 50).astype(int), np.floor(y / .115 + 50).astype(int); h = (ix * 7 + iy * 13 + ix * iy * 3) % 5; C = ('#7E2A2C', '#2E4E62', '#B98A3E', '#3E5E48', '#8C4A5E')
        for i, c in enumerate(C): pa = over(pa, c, (h == i) * .92)
        e = np.minimum(np.abs((x / .115) % 1 - .5), np.abs((y / .115) % 1 - .5)); return over(pa, '#E6D9BC', ss(.018 - np.minimum(np.minimum((x / .115) % 1, 1 - (x / .115) % 1), np.minimum((y / .115) % 1, 1 - (y / .115) % 1)) * .3, .008, .016) * (np.sin((x + y) * 420) > 0) * .8)
    return field_mesh(name, f, (-W / 2 - .02, -L / 2 - .02, -.14), (W / 2 + .02, L / 2 + .02, .20), .0065, mat, cname, pt, key=('gown', 'quilt', L, W, body))


def bundle(name, cname='bundle'):
    """A newborn wrapped in an old saree: a cocoon along x, the small sleeping face at -x turned up."""
    fc = sc.skin(name + '_sk', '#C98C62'); cl = sc.cloth(name + '_cl', '#E8D9BE')
    f = lambda P: U(ell(P, (.02, 0, 0), (.165, .068, .062)), ell(P, (-.105, 0, .012), (.074, .066, .066)), .05) + .0035 * np.sin((P[0] + P[1] * .8) * 95) + crumple(P, .008, 22., 3, 1.)
    def g(P): return S(f(P), ell(P, (-.108, 0, .085), (.044, .040, .045)), .006)
    a = field_mesh(name + '_wrap', g, (-.21, -.10, -.09), (.21, .10, .10), .0028, cl, cname, lambda P: over(np.zeros((len(P[0]), 4)), '#9A2E2A', (np.sin((P[0] + P[1] * .8) * 47) > .93) * .85), key=('gown', 'bundle'))
    def face(P): x, y, z = P; X, Y = x + .108, np.abs(y); d = ell(P, (-.108, 0, .038), (.044, .040, .036)); d = U(d, ball(P, (-.104, 0, .076), .0062), .006); d = U(d, ell((x, Y, z), (-.116, .016, .066), (.009, .0095, .008)), .005); d = U(d, ell((x, Y, z), (-.094, .021, .061), (.012, .012, .010)), .010); return S(d, ell(P, (-.089, 0, .0735), (.0016, .0085, .006)), .002)
    def fp(P): x, y, z = P; Y = np.abs(y); pa = over(np.zeros((len(x), 4)), '#C24A32', .5 * np.exp(-((x + .094) ** 2 + (Y - .021) ** 2) / .011 ** 2)); pa = over(pa, '#1C100C', np.exp(-(((x + .1125 - (Y - .016) ** 2 * 25) / .0014) ** 2)) * (np.abs(Y - .016) < .008) * (z > .05)); return over(pa, '#8E3E32', np.exp(-(((x + .089) / .003) ** 2)) * (Y < .010) * (z > .05))
    b = field_mesh(name + '_face', face, (-.17, -.05, -.01), (-.05, .05, .09), .0010, fc, cname, fp, key=('gown', 'bface2')); return _group(name, [a, b], cname)


# ------------------------------------------------------------------ mourning: a photo, a cradle
def garland(name, pts, r=.017, cname='garland', parent=None, seed=1):
    m = _mats(); rs = np.random.RandomState(seed); path = toy.smooth_path(pts, r * 1.45); O = []
    base = [field_mesh('%s_fl%d' % (name, i), lambda P: np.sqrt(sum(p * p for p in P)) - r * (.86 + .15 * np.abs(np.sin(np.arctan2(P[1], P[0]) * 6 + 7 * P[2] / r) * np.cos(P[2] / r * 3.2))), (-r * 1.2,) * 3, (r * 1.2,) * 3, r * .10, m['mari%d' % (i + 1)], cname, key=('gown', 'marigold', r)) for i in (0, 1)]
    for i, p in enumerate(path): o = base[i % 2] if i < 2 else base[i % 2].copy(); (core.coll(cname).objects.link(o) if i >= 2 else None); o.location = p; o.rotation_euler = tuple(rs.uniform(0, 6.3, 3)); O.append(o)
    return _group(name, O, cname)


def photo(name, img, w=.30, h=.38, cname='photo', wood=None):
    """A framed picture in the x-z plane facing +Y (hang it on a wall at y = 0), garlanded."""
    m = _mats(); pim = bpy.data.materials.new(name + '_m'); pim.use_nodes = True; n = pim.node_tree; t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img); n.links.new(t.outputs['Color'], n.nodes['Principled BSDF'].inputs['Base Color']); n.nodes['Principled BSDF'].inputs['Roughness'].default_value = .30
    b = bmesh.new(); u = b.loops.layers.uv.new('uv'); f = b.faces.new([b.verts.new(v) for v in ((w / 2, 0, -h / 2), (-w / 2, 0, -h / 2), (-w / 2, 0, h / 2), (w / 2, 0, h / 2))])
    for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[u].uv = uv
    o = core.obj_from_bm(name + '_p', b, pim, cname, loc=(0, .035, 0)); O = [o]
    for c, s in (((0, .03, h / 2 + .016), (w + .07, .036, .036)), ((0, .03, -h / 2 - .016), (w + .07, .036, .036)), ((w / 2 + .016, .03, 0), (.036, .036, h + .06)), ((-w / 2 - .016, .03, 0), (.036, .036, h + .06))): O.append(core.box(name + '_f%.2f%.2f' % (c[0], c[2]), c, s, wood or m['wood'], cname, bevel=.007, part=False))
    g = garland(name + '_g', [(-w * .60, .07, h * .54), (-w * .56, .078, -.04), (0, .085, -h * .70), (w * .56, .078, -.04), (w * .60, .07, h * .54)], cname=cname); return _group(name, O + [g], cname)


def cradle(name='cradle', cname='cradle', drop=1.05):
    """A jhula: a saree slung from the rafter as a cradle, hanging empty, a garland over it. The empty's origin is the hook."""
    m = _mats(); cl = sc.cloth(name + '_cl', '#A83A34'); z0 = -drop
    def f(P):
        x, y, z = P; t = np.clip((z - z0) / drop, 0, 1); rx = .30 * (1 - t) ** .62 + .010; ry = .135 * (1 - t) ** 1.4 * ss(z - z0, -.02, .10) + .008; bowl = ell(P, (0, 0, z0 + .05), (.30, .135, .15)); hang = (np.sqrt((x / rx) ** 2 + (y / ry) ** 2) - 1) * np.minimum(rx, ry) * .7; d = np.where(z > z0 + .10, hang, bowl); d = np.minimum(U(bowl, np.maximum(hang, z0 + .04 - z), .05), 9)
        d = d + .005 * np.sin(np.arctan2(y / ry, x / rx) * 16 + z * 6) * ss(z - z0, .0, .3) + crumple(P, .007, 12., 5, .4); d = np.maximum(d, -(d + .007)); return S(S(d, ell(P, (0, -.16, z0 + .34), (.205, .20, .20)), .006), ell(P, (0, .16, z0 + .36), (.20, .20, .20)), .006)
    pt = lambda P: over(np.zeros((len(P[0]), 4)), '#D9A540', ss(.012 - np.minimum(np.abs(ell(P, (0, -.16, z0 + .34), (.205, .20, .20))), np.abs(ell(P, (0, .16, z0 + .36), (.20, .20, .20)))), 0, .004))
    o = field_mesh(name + '_cloth', f, (-.36, -.20, z0 - .14), (.36, .20, .02), .0052, cl, cname, pt, key=('gown', 'cradle', drop)); g = garland(name + '_g', [(-.235, -.075, z0 + .36), (-.15, -.150, z0 + .13), (0, -.165, z0 + .05), (.15, -.150, z0 + .13), (.235, -.075, z0 + .36)], r=.019, cname=cname, seed=4); return _group(name, [o, g], cname)


# ------------------------------------------------------------------ sitting against a wall
def seated(name, head, mat, border, cname, n=.50, hood=True, torn=False):
    """The body of someone sitting on the ground, back to a wall, knees drawn up, in one drape of cloth. The neck's base is the origin,
    the floor at -n, the back at y = +.14; hang it on a sculpt.Head's root. The lap is at (0, -.16, -.30)."""
    def f(P):
        x, y, z = P; ax = np.abs(x); Q = (ax, y, z); d = chain(P, [(0, .02, -.05), (0, .045, -.20), (0, .03, -n + .12)], [.075, .118, .150], .05); d = U(d, cap(Q, (.0, .02, -.075), (.115, .025, -.10), .055, .046), .05); d = U(d, chain(Q, [(.075, .02, -n + .11), (.095, -.27, -n + .285), (.085, -.35, -n + .05)], [.10, .078, .062], .03), .07)
        d = U(d, ell(P, (0, -.18, -n + .10), (.13, .20, .10)), .10); d = d + .0060 * np.sin(ax * 90 + y * 40) * ss(-y, 0, .2) + crumple(P, .014, 10., 8, .8); return np.maximum(np.maximum(d, -n + .002 - z), y - .145)
    pt = lambda P: over(np.zeros((len(P[0]), 4)), border, ss(.020 - (P[2] + n), -.003, .003))
    o = field_mesh(name + '_seat', f, (-.26, -.46, -n - .01), (.26, .17, .04), .0052, mat, cname, pt, key=('gown', 'seated', n, border)); o.parent = head.root; return o


# ------------------------------------------------------------------ the ground that remembers
def _sole(u, v, L=1.):
    """A footprint's depth 0..1 at (u across, v along the foot, toes at +v), both in foot lengths; +u = the big toe's side."""
    d = np.minimum(np.hypot(u / .135, (v + .36) / .155), np.hypot((u - .02) / .205, (v - .17) / .15)); mid = np.hypot((u + .055) / .105, (v + .09) / .30); d = np.minimum(d, mid); h = ss(1.18 - d, 0, .42)
    for i, (x, y, r) in enumerate(((.115, .405, .062), (.020, .425, .044), (-.055, .400, .040), (-.120, .360, .037), (-.175, .305, .033))): h = np.maximum(h, ss(1.25 - np.hypot((u - x) / r, (v - y) / (r * 1.25)), 0, .5))
    return h


class Prints:
    """A patch of soft sand (x0..x1, y0..y1) at z = 0 with trails pressed into it: trails = [(foot length, [(x, y, yaw), ...])]; yaw 0 = toes to
    +Y, steps alternate right and left. The sand, its ripples and the rims of the prints are one displaced mesh."""
    def __init__(self, name, mat, box, trails, cell=.0055, depth=.015, cname='prints', stride=.0, seed=3):
        x0, x1, y0, y1 = box; X, Y = np.meshgrid(np.arange(x0, x1, cell, dtype=np.float32), np.arange(y0, y1, cell, dtype=np.float32), indexing='ij'); Z = .020 * (sc.fbm((X, Y, X * 0), 1.7, seed, 4) - .47) + .0045 * (sc.fbm((X, Y, X * 0 + 2), 14., seed + 1, 3) - .47); D = np.zeros_like(Z)
        for L, steps in trails:
            for i, (px, py, yaw) in enumerate(steps):
                sd = 1 if i % 2 else -1; a = yaw * D2R; k = (np.abs(X - px) < L) & (np.abs(Y - py) < L); dx, dy = X[k] - px, Y[k] - py; u = (dx * math.cos(a) + dy * math.sin(a)) / L; v = (-dx * math.sin(a) + dy * math.cos(a)) / L; h = _sole(-sd * u, v); D[k] = np.maximum(D[k], h * L / .19)
                rim = np.exp(-((np.hypot(u / .24, v / .56) - 1.02) / .16) ** 2) * (1 - h); Z[k] += .0042 * rim * (L / .19) * (.7 + .6 * sc.fbm((X[k], Y[k], X[k] * 0), 40., 9, 2))
        Z = Z - depth * D; nx, ny = X.shape; co = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange((nx - 1) * ny).reshape(nx - 1, ny)[:, :-1].ravel(); q = np.stack([i, i + ny, i + ny + 1, i + 1], 1).astype(np.int32); me = bpy.data.meshes.new(name); n = len(q)
        me.vertices.add(len(co)); me.vertices.foreach_set('co', co.astype(np.float32).ravel()); me.loops.add(n * 4); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(n, dtype=np.int32) * 4); me.polygons.foreach_set('use_smooth', np.ones(n, bool)); me.update(calc_edges=True)
        a = me.color_attributes.new('paint', 'FLOAT_COLOR', 'POINT'); c = np.zeros((len(co), 4), np.float32); c[:, :3] = toy.lin('#3A2415'); c[:, 3] = np.clip(D.ravel(), 0, 1) * .55; a.data.foreach_set('color', c.ravel()); me.materials.append(mat); self.o = bpy.data.objects.new(name, me); core.coll(cname).objects.link(self.o)


def trail(x, y0, y1, step, w, yaw=0., jit=.012, seed=1):
    """Steps from y0 to y1 (either way) about the line x, feet w apart; yaw = where the toes point (0 = +Y)."""
    rs = np.random.RandomState(seed); n = int(abs(y1 - y0) / step); return [(x + (w / 2 if i % 2 else -w / 2) + rs.uniform(-jit, jit), y0 + (y1 - y0) * i / n + rs.uniform(-jit, jit), yaw + (-5 if i % 2 else 5) + rs.uniform(-4, 4)) for i in range(n + 1)]


def rain(name='rain', box=(-1.2, 1.2, -3.2, -.35, 0, 2.6), n=900, cname='rain', seed=1):
    """Streaks of rain in a box; jump the object about each frame with rain_at(o, t0, t1)."""
    rs = np.random.RandomState(seed); m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.6, .7, .9, 1); b.inputs['Emission Color'].default_value = (.55, .68, 1, 1); b.inputs['Emission Strength'].default_value = .35; b.inputs['Roughness'].default_value = .2; x0, x1, y0, y1, z0, z1 = box
    P = [(np.array([[x, y, z], [x + .004, y - .012, z - l]]), np.array([.0011, .0006])) for x, y, z, l in zip(rs.uniform(x0, x1, n), rs.uniform(y0, y1, n), rs.uniform(z0, z1 + .4, n), rs.uniform(.08, .2, n))]; o = sc.tubes(name, P, m, cname, segs=3); o.visible_shadow = False; return o
def rain_at(o, t0, t1, seed=2):
    rs = np.random.RandomState(seed)
    for i in range(int((t1 - t0) * core.FPS) + 1): K(o, 'location', t0 + i / core.FPS, (rs.uniform(-.1, .1), rs.uniform(-.1, .1), rs.uniform(-.35, .0)), 'CONSTANT')


def leaves(name, c, r, n, mat, cname='tree', seed=1, size=(.05, .085)):
    """A cloud of clay leaves in an ellipsoid (a neem's crown)."""
    rs = np.random.RandomState(seed); bm = bmesh.new()
    for i in range(n):
        d = rs.normal(size=3); d /= np.linalg.norm(d); p = Vector(np.array(c) + d * np.array(r) * rs.uniform(.55, 1.02) ** .5); s = rs.uniform(*size); q = Vector(rs.normal(size=3)).normalized(); a = q.orthogonal().normalized() * s * .32; b = q * s; vs = [bm.verts.new(p + v) for v in (-b, -b * .2 + a, b * .5 + a * .7, b, b * .5 - a * .7, -b * .2 - a)]; bm.faces.new(vs)
    return core.obj_from_bm(name, bm, mat, cname, smooth=True)


def nimbu(name, loc, cname='nimbu'):
    """Nimbu-mirchi: a lime and seven green chillies on a black thread, hung at a door against the evil eye."""
    g = toy.felt('nm_chilli', '#3E6E22', rough=.35, sheen=0, fuzz=.1); y = toy.felt('nm_lime', '#C9B432', rough=.45, sheen=0, fuzz=.15); k = toy.felt('nm_thread', '#15100E'); O = [cp.rope(name + '_t', [(0, 0, 0), (0, 0, -.30)], .0016, k, cname), cp.blob(name + '_l', (0, 0, -.30), (.021, .021, .026), y, cname)]
    for i in range(7): s = 1 if i % 2 else -1; z = -.07 - i * .027; O.append(cp.rope(name + '_c%d' % i, [(0, 0, z + .008), (s * .022, .004 * (i % 3 - 1), z + .004), (s * .055, .006 * (i % 3 - 1), z - .016)], .0065, g, cname, r1=.0018))
    e = _group(name, O, cname); e.location = loc; return e


def upla(name, box, mat, cname='upla', seed=2):
    """Dung cakes drying on a wall (x0, x1, z0, z1, y), each with its slap of fingers."""
    x0, x1, z0, z1, y = box; f = lambda P: ell(P, (0, 0, 0), (.078, .017, .078)) + .004 * np.sin(P[0] * 190) * ss(P[2], -.03, .03) + crumple(P, .010, 24., 3, 1.); base = field_mesh(name, f, (-.10, -.03, -.10), (.10, .03, .10), .004, mat, cname, key=('gown', 'upla')); rs = np.random.RandomState(seed); O = []; i = 0
    for r, z in enumerate(np.arange(z0, z1, .17)):
        for x in np.arange(x0 + (.085 if r % 2 else 0), x1, .175): o = base if i == 0 else base.copy(); (core.coll(cname).objects.link(o) if i else None); o.location = (x + rs.uniform(-.01, .01), y, z + rs.uniform(-.01, .01)); o.rotation_euler = (0, rs.uniform(-.5, .5), 0); O.append(o); i += 1
    return O


def bat(name, cname='bat'):
    """A gully-cricket bat cut from a plank, its handle up; the grip is the origin."""
    m = _mats(); return _group(name, [core.box(name + '_b', (0, 0, -.33), (.075, .022, .36), m['wood'], cname, bevel=.006, part=False), core.rod(name + '_h', (0, 0, -.16), (0, 0, .06), .012, m['rope'], cname, segs=12)], cname)


def laddoo(name, cname='laddoo', r=.024): return field_mesh(name, lambda P: np.sqrt(sum(p * p for p in P)) - r - .0022 * sc.fbm(P, 160., 3, 2), (-r * 1.2,) * 3, (r * 1.2,) * 3, r * .06, toy.felt('v_ladd', '#D9780F', rough=.55, sheen=.1, fuzz=.4, scale=260), cname, key=('gown', 'laddoo', r))


def patla(name, loc, h=.42, cname='patla'):
    """A small wooden stand with a matka and a steel glass on its lid (a shape everyone's eye can check a shadow by)."""
    m = _mats(); O = [core.box(name + '_t', (0, 0, h), (.30, .26, .03), m['wood'], cname, bevel=.006, part=False)] + [core.rod(name + '_g%d%d' % (a, b), (a * .12, b * .10, 0), (a * .12, b * .10, h), .014, m['wood'], cname, segs=10) for a in (-1, 1) for b in (-1, 1)]
    pot = toy.felt('v_matka', '#8A4A2A', rough=.7, sheen=.1, fuzz=.1); O.append(toy.lathe(name + '_m', turned([(0, 0), (.05, 0), (.105, .055), (.125, .12), (.112, .18), (.060, .215), (.052, .235), (.066, .250), (0, .250)]), pot, loc=(0, 0, h + .015), segs=80)); O.append(toy.lathe(name + '_gl', [(0, 0), (.026, 0), (.032, .075), (.029, .073), (0, .070)], m['steel'], loc=(0, 0, h + .27), segs=40)); O.append(toy.lathe(name + '_ld', [(0, 0), (.070, 0), (.070, .006), (0, .008)], m['steel'], loc=(0, 0, h + .263), segs=48))
    e = _group(name, O, cname); e.location = loc; return e


def lantern(name, loc, cname='lantern', lit=0.):
    """A hurricane lantern; loc is its hook."""
    m = _mats(); k = toy.felt('v_lk', '#2A3A34', rough=.45, metal=.5, fuzz=.05); gl = cp.glossy('v_lg', '#E8D8B0', .1, .6); O = [toy.lathe(name + '_b', [(0, 0), (.062, 0), (.066, .03), (.040, .05), (.036, .06), (0, .06)], k, loc=(0, 0, -.30), segs=48), toy.lathe(name + '_c', [(0, 0), (.040, 0), (.034, .025), (.018, .04), (0, .045)], k, loc=(0, 0, -.12), segs=48), toy.lathe(name + '_gl', [(.034, 0), (.050, .04), (.045, .085), (.030, .115), (.028, .113), (.030, .0)], gl, loc=(0, 0, -.238), segs=48)]
    O += [cp.rope(name + '_s%d' % s, [(s * .058, 0, -.285), (s * .072, 0, -.20), (s * .058, 0, -.10), (s * .03, 0, -.085)], .005, k, cname) for s in (-1, 1)] + [cp.rope(name + '_h', [(-.045, 0, -.10), (-.03, 0, -.02), (0, 0, 0), (.03, 0, -.02), (.045, 0, -.10)], .0028, k, cname)]; e = _group(name, O, cname); e.location = loc; return e
