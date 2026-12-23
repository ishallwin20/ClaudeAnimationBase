# rk/mandir.py: the inside of a lamp-lit marble shrine with a murti, in metres (the people kit's scale). Facing -Y; the devotee stands
# at the origin and looks along +Y. First used by ad 161 (namaste).
#   murti(name, glb, height, at)  a many-part statue GLB joined, thinned and cached in out/bl_cache (the first call takes a minute)
#   Shrine(at)                    marble steps, two fluted pillars, a cusped arch with gold trim, a velvet back with a ring of gold petals,
#                                 garland curtains, brass lamps on the steps, hanging bells; .lamps(t, k) flicker (k 0..1 how many are lit)
#   Garlands(g)                   strings of marigold, jasmine and rose heads: string(a, b, sag), done() bakes them into one mesh a colour
#   petals_on / PetalFall         petals lying on a floor, petals drifting down
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, macro as M, sabha
V = Vector
ss = lambda x: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., x)))


def murti(name, glb, height, at, g='murti', yaw=0., keep=.22):
    cache = os.path.join(core.ROOT, 'out/bl_cache'); os.makedirs(cache, exist_ok=True); f = os.path.join(cache, '%s_%d.blend' % (glb, int(keep * 100)))
    if not os.path.exists(f):
        bpy.ops.object.select_all(action='DESELECT'); bpy.ops.import_scene.gltf(filepath=os.path.join(core.ROOT, 'assets/glb', glb + '.glb'))
        new = list(bpy.context.selected_objects); ms = [o for o in new if o.type == 'MESH']
        for o in ms: W = o.matrix_world.copy(); o.parent = None; o.matrix_world = W
        for o in new:
            if o.type != 'MESH': bpy.data.objects.remove(o)
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active = ms[0]
        if len(ms) > 1: bpy.ops.object.join()
        o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(o.data); bm.free()
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = keep; bpy.ops.object.modifier_apply(modifier='d'); o.name = o.data.name = glb
        for i in bpy.data.images:
            if i.users and not i.packed_file and i.has_data: i.pack()
        bpy.data.libraries.write(f, {o}, fake_user=True); bpy.data.objects.remove(o); print('MURTI cached', f, flush=True)
    with bpy.data.libraries.load(f) as (a, b): b.objects = [glb]
    o = b.objects[0]; core.coll(g).objects.link(o); o.name = name
    zs = [v[2] for v in o.bound_box]; k = height / (max(zs) - min(zs)); o.scale = (k,) * 3; o.rotation_mode = 'XYZ'; o.rotation_euler = (0, 0, math.radians(yaw)); o.location = V(at) - V((0, 0, min(zs) * k))
    for p in o.data.polygons: p.use_smooth = True
    for m in o.data.materials:
        b_ = m.node_tree.nodes.get('Principled BSDF')
        if not b_: continue
        for l in list(b_.inputs['Metallic'].links): m.node_tree.links.remove(l)
        b_.inputs['Metallic'].default_value = 0.
    return o


def scaled(fn, k, at=(0, 0, 0)):
    """Run a builder made in macro units and hang everything it makes under one empty, scaled by k."""
    was = set(bpy.data.objects); fn(); e = bpy.data.objects.new('scaled', None); core.coll('sets').objects.link(e); e.location = at; e.scale = (k,) * 3
    for o in [o for o in bpy.data.objects if o not in was and o is not e and o.parent is None]: o.parent = e
    return e


COLS = {'orange': (.98, .26, .008), 'gold': (1., .50, .02), 'white': (.92, .88, .74), 'rose': (.66, .02, .07), 'leaf': (.05, .16, .03)}
class Garlands:
    def __init__(s, g='garland', seed=7): s.g = g; s.P = []; s.r = random.Random(seed); s.made = 0
    def string(s, a, b, sag=0., r=.030, cols=('orange', 'gold'), run=5, gap=1.45, taper=None):
        """Heads of flowers from a to b, hanging `sag` in the middle; colours change every `run` heads."""
        a, b = V(a), V(b); L = (b - a).length + 2.6 * sag * sag / max(.05, (b - a).length); n = max(2, int(L / (r * gap)))
        for i in range(n):
            u = i / (n - 1); p = a.lerp(b, u); p.z -= sag * 4 * u * (1 - u); s.P.append((p, r * s.r.uniform(.9, 1.1), COLS[cols[(i // run) % len(cols)]]))
    def ball(s, p, r=.05, col='rose'): s.P.append((V(p), r, COLS[col]))
    def done(s):
        if not s.P: return
        m = mats.MATS.get('gflower') or M.col_mat('gflower', .72, .22, noise=.18); v, f = M.marigold(3, 1.); n = len(s.P); S = M.Swarm('garland%d' % s.made, v, f, n, m, s.g, np.array([c for _, _, c in s.P]))
        rs = np.random.RandomState(11); S.put(np.array([tuple(p) for p, _, _ in s.P]), rs.rand(n, 3) * 6.28, np.array([r for _, r, _ in s.P])); s.P = []; s.made += 1; return S


def petal_swarm(name, n, g, seed=5, cols=('orange', 'gold', 'rose', 'white'), p=(.36, .26, .30, .08), size=.034):
    rs = np.random.RandomState(seed); m = mats.MATS.get('gpetal') or M.col_mat('gpetal', .6, .3, noise=.12); c = np.array([COLS[k] for k in cols])[rs.choice(len(cols), n, p=p)]
    return M.Swarm(name, *M.petal_mesh(size, size * .40, .5, .3, 5, 3), n, m, g, c), rs


def petals_on(n, box, z=.004, g='petals', seed=5, clear=None, size=.034):
    """n petals lying in box (x0, x1, y0, y1); clear(x, y) True = leave that spot bare."""
    S, rs = petal_swarm('floorp', n, g, seed, size=size); x = box[0] + (box[1] - box[0]) * rs.rand(n); y = box[2] + (box[3] - box[2]) * rs.rand(n)
    zz = np.full(n, z)
    if clear is not None: zz = np.where([clear(a, b) for a, b in zip(x, y)], -5, zz)
    S.put(np.stack([x, y, zz], -1), np.stack([rs.normal(0, .22, n), rs.normal(0, .2, n), rs.rand(n) * 6.28], -1), .7 + .6 * rs.rand(n)); return S


class PetalFall:
    """Petals drifting down inside a box, wrapping round; call it every frame (k thins them out)."""
    def __init__(s, n, at, box, g='fall', seed=9, v=.34, size=.034):
        s.S, rs = petal_swarm('fallp', n, g, seed, size=size); s.r = rs.rand(n, 7); s.at, s.box, s.v, s.n = np.array(at), np.array(box), v, n
    def __call__(s, t, k=1.):
        r = s.r; P = r[:, :3] * s.box; P[:, 2] = (P[:, 2] - t * s.v * (.7 + .6 * r[:, 3])) % s.box[2]; P = P - s.box / 2 + s.at; w = t * (1.2 + r[:, 4]) + r[:, 5] * 6.28
        P[:, 0] += .06 * np.sin(w); P[:, 1] += .04 * np.cos(w * .8); s.S.put(P, np.stack([w * 1.3, .8 * np.sin(w), w * .7], -1), (.7 + .6 * r[:, 6]) * (r[:, 4] < k))


def cusped(R, h, n=7, d=.16, m=10):
    """The outline of a multifoil arch, x to the right, z up from the springing line: half width R, rise h, n cusps of depth d."""
    out = []
    for i in range(n * m + 1):
        u = i / (n * m); a = math.pi * u; f = abs(math.sin(math.pi * u * n)) ** .75; k = 1 - d * (1 - f); out.append((R * k * math.cos(a), h * k * math.sin(a) * (1 + .16 * math.exp(-((u - .5) / .06) ** 2))))
    return out


class Shrine:
    """at = the middle of the altar's top step front edge on the floor. The altar top is at z = .78; the murti stands on it at y + .55."""
    TOP = .78
    def __init__(s, at=(0, 2.2, 0), g='mandir', velvet=(.012, .060, .085), marble=(.86, .78, .70), lamps=True, seed=4, bells=True, clear=0.):
        s.g = g; s.at = V(at); X, Y = s.at.x, s.at.y; bx = lambda n, c, z_, m, b=.012: core.box(n, (X + c[0], Y + c[1], c[2]), z_, m, g, bevel=b, part=False)
        MB = s.marble = sabha.marble('mmarble', marble, .30, 1.6); G = s.gold = mats.MATS.get('mgold') or M.gold('mgold', .30, (.95, .56, .17), 9., .05)
        FL = mats.pbr_mat('mfloor', 'Tiles144', .55, (.30, .20, .16), .42, .30); core.box('floor', (X, Y - 1., -.05), (12, 14, .1), FL, g, part=False)
        # three steps, each with a gold lip
        for i, (w, y0, z) in enumerate(((2.5, -.62, .26), (2.2, -.32, .52), (1.9, .0, .78))):
            bx('step%d' % i, (0, y0 + .9, z - .13), (w, 1.8, .26), MB); bx('lip%d' % i, (0, y0 + .004, z - .035), (w + .012, .03, .022), G, .006)
            for k in range(int(w / .21)):      # a frieze of little lotus bosses
                x = -w / 2 + .105 + .21 * k + (w % .21) / 2; o = core.lathe('boss', [(.034, 0), (.036, .006), (.020, .014), (.014, .022), (0, .026)], G, g, loc=(X + x, Y + y0 - .002, z - .13), segs=20, part=False); o.rotation_euler = (math.pi / 2, 0, 0)
        # the pillars and the arch wall
        for sx in (-1, 1): scaled(lambda: sabha.pillar('mpil', (0, 0), g, MB, G, 0., 17.6, 1.25, 16), .126, (X + sx * .98, Y + .16, .26))
        cu = bpy.data.curves.new('arch', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .085; cu.bevel_depth = .012
        def spl(pts): q = cu.splines.new('POLY'); q.points.add(len(pts) - 1); [setattr(q.points[i], 'co', (*p, 0, 1)) for i, p in enumerate(pts)]; q.use_cyclic_u = True
        zs = 2.18; hw = .80; ar = cusped(hw, .74); A_ = lambda k, dy: np.array([(X + x * k, Y + .16 + dy, zs + z * k) for x, z in ar])
        spl([(-hw, 0), (-1.24, 0), (-1.24, 3.30), (1.24, 3.30), (1.24, 0), (hw, 0)] + [(x, zs + z) for x, z in ar])
        o = bpy.data.objects.new('arch', cu); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (X, Y + .16, 0); cu.materials.append(MB); core.coll(g).objects.link(o)
        for k, r in ((1.0, .016), (1.075, .009), (1.13, .014)): M.tube('at', A_(k, -.098), r, G, g, None, False, 10)
        bz = A_(1.10, -.10)[::3]; n = len(bz); S = M.Swarm('ab', *M.ico(.013, 2), n, G, g); S.put(bz, np.zeros((n, 3)))
        core.lathe('keyst', [(.075, 0), (.085, .01), (.05, .03), (.03, .05), (0, .055)], G, g, loc=(X, Y + .06, zs + 1.02), segs=32, part=False).rotation_euler = (math.pi / 2, 0, 0)
        # a cornice over the frame, and the hall round it: dim red sandstone, gold bands, a dark ceiling with beams
        for z, w, h, d in ((3.33, 2.66, .07, .34), (3.41, 2.80, .10, .44), (3.485, 2.70, .05, .36)): bx('corn', (0, .10, z), (w, d, h), MB if h > .06 else G)
        for k in range(21): o = core.lathe('boss2', [(.040, 0), (.042, .006), (.024, .016), (.016, .026), (0, .030)], G, g, loc=(X - 1.2 + .12 * k, Y + .06, 3.24), segs=20, part=False); o.rotation_euler = (math.pi / 2, 0, 0)
        WL = mats.pbr_mat('mwall', 'Tiles144', .7, (.34, .12, .075), 1., .8); WD = mats.principled('mceil', (.045, .018, .012), .7)
        for sx in (-1, 1):
            bx('bw', (sx * 2.42, .42, 2.), (2.4, .2, 4.4), WL)
            for z in (.95, 3.05): bx('bb', (sx * 2.42, .305, z), (2.4, .03, .05), G, .006)
            o = core.lathe('niche', [(.24, 0), (.27, .01), (.27, .03), (.22, .04), (.12, .035), (.05, .06), (0, .07)], G, g, loc=(X + sx * 1.86, Y + .31, 2.05), segs=48, part=False); o.rotation_euler = (math.pi / 2, 0, 0)
        bx('bt', (0, .42, 3.9), (2.6, .2, 1.0), WL); bx('ceil', (0, -1.6, 4.05), (7, 6, .1), WD)
        for k in range(6): bx('beam', (0, .2 - .85 * k, 3.93), (6, .16, .20), WD, .02)
        for sx in (-1, 1): bx('sw', (sx * 2.7, -1.6, 2.), (.3, 5.2, 4.6), WL); bx('sb', (sx * 2.54, -1.6, 2.35), (.03, 5.2, .05), G, .006)
        # the velvet: folds from ceiling to altar, and a halo of gold petals on it
        VM = mats.principled('velvet', velvet, .85); p = VM.node_tree.nodes['Principled BSDF']; p.inputs['Sheen Weight'].default_value = .55; p.inputs['Sheen Tint'].default_value = (*[min(1, c * 7) for c in velvet], 1)
        nx, nz = 260, 14; P = []; 
        for j in range(nz + 1):
            for i in range(nx + 1): u = i / nx; w = j / nz; P.append((X - 1.25 + 2.5 * u, Y + 1.42 + .036 * math.sin(u * 95 + 1.6 * math.sin(u * 13)) * (.75 + .25 * w) + .016 * math.sin(u * 41 + w * 2), .7 + 2.9 * w))
        me = bpy.data.meshes.new('velvet'); me.from_pydata(P, [], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]); me.materials.append(VM); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new('velvet', me); core.coll(g).objects.link(o)
        s.lights = []; s.L = None; s.GL = Garlands(g, seed)
        if bells:
            for sx in (-1, 1): s.bell((X + sx * .50, Y - .28, 2.36), 3.3)
        s.rs = np.random.RandomState(seed)
        if lamps:
            Q = [(X + x, Y + y0 + .11, z) for w, y0, z in ((2.5, -.62, .26), (2.2, -.32, .52)) for x in np.linspace(-w / 2 + .12, w / 2 - .12, int(w / .185)) if abs(x) > clear] + [(X + sx * (.50 + .17 * i), Y + .12, s.TOP) for sx in (-1, 1) for i in range(3)]
            s.Q = np.array(Q, np.float32); s.order = np.argsort(np.abs(s.Q[:, 0] - X) + s.rs.rand(len(Q)) * .12); s.L = sabha.Lamps(s.Q, g, G, .062, seed)
            for sx in (-1, 1):
                for y, z, e in ((-.52, .52, 5.), (-.05, 1.0, 6.5)): s.lights.append((core.point_light('ml', (X + sx * .72, Y + y, z), e, (1, .50, .17), .10, g), e))
            s.lights.append((core.point_light('mlc', (X, Y - .44, .60), 6., (1, .52, .18), .12, g), 6.))
    def halo(s, c, R=.52, n=44):
        """A ring of gold petals on the velvet behind the murti's heads."""
        x, z = c; y = s.at.y + 1.30; a = np.linspace(0, 2 * np.pi, 161)[:-1]
        for r, w in ((R, .013), (R * .93, .006)): M.tube('hr', np.stack([x + r * np.cos(a), 0 * a + y, z + r * np.sin(a)], -1), w, s.gold, s.g, None, True, 10)
        k = np.arange(n); b = (k + .5) * 2 * np.pi / n; S = M.Swarm('hp', *M.petal_mesh(R * .30, R * .062, -.6, -.10, 10, 6), n, s.gold, s.g); S.put(np.stack([x + R * 1.03 * np.cos(b), 0 * b + y, z + R * 1.03 * np.sin(b)], -1), np.stack([np.full(n, np.pi / 2), -b, 0 * b], -1), np.where(k % 2, 1., .78))
    def bell(s, at, top):
        x, y, z = at; core.lathe('bell', [(.070, 0), (.074, .004), (.066, .012), (.052, .035), (.044, .075), (.036, .100), (.020, .113), (.010, .118), (.012, .130), (0, .134)], s.gold, s.g, loc=at, segs=40, part=False); core.lathe('clap', [(0, -.022), (.011, -.014), (.011, -.004), (.004, .004), (.003, .06)], s.gold, s.g, loc=at, segs=16, part=False)
        n = int((top - z - .13) / .021); P = np.array([(x, y, z + .14 + .021 * i) for i in range(n)]); a = np.linspace(0, 2 * np.pi, 13)[:-1]; b = np.linspace(0, 2 * np.pi, 7)[:-1]; T = [((.0085 + .0022 * math.cos(q)) * math.cos(p), .0022 * math.sin(q), (.013 + .0022 * math.cos(q)) * math.sin(p)) for p in a for q in b]; F = [(i * 6 + j, i * 6 + (j + 1) % 6, ((i + 1) % 12) * 6 + (j + 1) % 6, ((i + 1) % 12) * 6 + j) for i in range(12) for j in range(6)]
        S = M.Swarm('chain', T, F, n, s.gold, s.g); S.put(P, np.stack([np.zeros(n), np.zeros(n), (np.arange(n) % 2) * np.pi / 2], -1))
    def dress(s):
        """Marigold and jasmine: swags under the arch, curtains of strings down both pillars, heads along the altar's edge."""
        X, Y = s.at.x, s.at.y; G = s.GL; y = Y + .02
        for i in range(4): G.string((X - .80 + .40 * i, y, 2.98 - .20 * abs(i - 1.5)), (X - .40 + .40 * i, y, 2.98 - .20 * abs(i - .5)), .13, .026)
        for sx in (-1, 1):
            for j, (dx, l, c) in enumerate(((.92, 1.62, ('orange',)), (.85, 1.40, ('white', 'white', 'rose')), (.78, 1.16, ('gold',)), (.72, .92, ('white', 'white', 'rose')), (.66, .70, ('orange',)))):
                z0 = 2.86 - .02 * j; G.string((X + sx * dx, y - .02 * (j % 2), z0), (X + sx * dx, y - .02 * (j % 2), z0 - l), 0, .024 if j % 2 == 0 else .017, c, 4); G.ball((X + sx * dx, y - .02 * (j % 2), z0 - l - .035), .036, 'rose')
        for x in np.linspace(-.92, .92, 34): G.ball((X + x, Y + .035, s.TOP + .018), .029, ('orange', 'gold')[int(abs(x) * 9) % 2])
        G.done()
    def lamps(s, t, k=1.):
        """Flicker; k = how many of the lamps burn (they catch from the middle outwards)."""
        n = len(s.Q); on = np.zeros(n); on[s.order] = [ss((k * (n + 4) - i) / 4.) for i in range(n)]; sz = s.L.sz.copy(); s.L.sz = sz * np.maximum(on, 1e-4); s.L.F  # the flames only
        P = s.L.P; s.L.P = P + np.stack([0 * on, 0 * on, (sz - s.L.sz) * .74], -1); s.L(t); s.L.sz = sz; s.L.P = P
        for i, (l, e) in enumerate(s.lights): l.data.energy = e * (.25 + .75 * k) * (1 + .06 * math.sin(t * 9 + i * 2) * math.sin(t * 4.1 + i))
