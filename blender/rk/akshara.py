# rk/akshara.py: letters as things. Devanagari syllables as raised gold (shaped by tools/aksharas.py), a board of 8 x 4 polished squares with a
# syllable on each, letters that lift off it and hang in the air, threads of light from square to square, rings of light where something lands;
# and a night hall for it: carved granite pillars with rearing stone horses, oil lamps, a rice-flour kolam, haze, a pair of padukas in a sanctum;
# and a palm-leaf manuscript with a stylus. 1 unit = 10 cm, z 0 = the top of the board. First used by reel/horse-prayer.
import bpy, bmesh, json, math, os, random
import numpy as np
from mathutils import Vector
from . import core, mats, macro as M, sabha
from .macro import NT
V = Vector; S = 1.5; FLOOR = -.42; ROOT = core.ROOT
P = lambda r, c: np.array([(c - 3.5) * S, (1.5 - r) * S])                                   # the middle of a square: row 0 is the far one, read from -Y
ssn = lambda x, a=0., b=1.: (lambda u: u * u * (3 - 2 * u))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


# ------------------------------------------------------------------ materials whose light is each object's own colour (o.color, set every frame)
def lit_gold(name='lit_gold', base=(.74, .37, .075), rough=.34, k=1.):
    m = M.gold(name, rough, base); n = NT(m); oi = n('ObjectInfo'); n.l(oi.outputs['Color'], n.p.inputs['Emission Color']); n.p.inputs['Emission Strength'].default_value = k; return m
def light_mat(name='light', k=1.):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = NT(m, True); oi = n('ObjectInfo'); e = n('Emission', Color=oi.outputs['Color'], Strength=k); n.l(e.outputs[0], n('OutputMaterial').inputs[0]); return m
def add_mat(name, build):
    """A material that only adds light: build(n, object coordinates) returns a 0..1 mask; the colour is the object's."""
    m = bpy.data.materials.new(name); m.use_nodes = True; m.surface_render_method = 'BLENDED'; n = NT(m, True); oi = n('ObjectInfo'); co = n('TexCoord').outputs['Object']
    e = n('Emission', Color=oi.outputs['Color'], Strength=build(n, co)); a = n('AddShader'); n.l(e.outputs[0], a.inputs[0]); n.l(n('BsdfTransparent').outputs[0], a.inputs[1]); n.l(a.outputs[0], n('OutputMaterial').inputs[0]); return m


class Letters:
    def __init__(s, path='assets/horseprayer/aksharas.json'): s.D = json.load(open(os.path.join(ROOT, path))); s.me = {}
    def mesh(s, syl, em=1.22, wide=1.20, depth=.035, bevel=.012, mat=None):
        key = (syl, em, depth, mat.name if mat else '')
        if key in s.me: return s.me[key]
        d = s.D[syl]; k = em * min(1., wide / (d['w'] * em)); cu = bpy.data.curves.new('ak', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = depth; cu.bevel_depth = bevel; cu.bevel_resolution = 1
        for L in d['loops']:
            q = cu.splines.new('POLY'); q.points.add(len(L) - 1); q.use_cyclic_u = True
            for i, (x, y) in enumerate(L): q.points[i].co = (x * k, (y - .30) * k, 0, 1)
        o = bpy.data.objects.new('ak', cu); core.sc.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); core.sc.collection.objects.unlink(o); bpy.data.objects.remove(o); me.name = 'ak_' + syl
        if mat: me.materials.clear(); me.materials.append(mat)
        s.me[key] = me; return me


class Board:
    """rows: four strings of eight syllables. .L[r][c] the letters (set .color), light(fn(r, c) -> rgb)."""
    def __init__(s, rows, g='board', letters=None):
        s.rows = [r.split() for r in rows]; s.T = letters or Letters(); G = M.gold('brass', .24, (.95, .60, .20)); s.gm = lit_gold()
        a = mats.pbr_mat('granite', 'Tiles144', .16, (.030, .031, .036), .34, .35); b = mats.pbr_mat('oxide', 'Tiles144', .16, (.150, .020, .012), .36, .35)     # black granite and the red-oxide of southern floors
        for m in (a, b): m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .7
        core.box('slab', (0, 0, -.25), (8 * S + 1.1, 4 * S + 1.1, .40), a, g, bevel=.05, part=False); s.L = []
        for r in range(4):
            row = []
            for c in range(8):
                x, y = P(r, c); core.box('sq%d%d' % (r, c), (x, y, -.06), (S - .05, S - .05, .12), (a, b)[(r + c) % 2], g, bevel=.022, part=False)
                o = bpy.data.objects.new('L%d%d' % (r, c), s.T.mesh(s.rows[r][c], mat=s.gm)); o.location = (x, y, .010); core.coll(g).objects.link(o); row.append(o)
            s.L.append(row)
        for w, h, t in ((8 * S + .10, 4 * S + .10, .045), (8 * S + .62, 4 * S + .62, .030), (8 * S + .80, 4 * S + .80, .060)):
            q = np.array([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]); pts = np.concatenate([q[i] + (q[(i + 1) % 4] - q[i]) * np.linspace(0, 1, 40)[:-1, None] for i in range(4)]); M.tube('rail', np.concatenate([pts, np.full((len(pts), 1), -.035)], 1), t, G, g, closed=True, segs=8)
        n = 92; u = np.arange(n) / n; w, h = 8 * S + .36, 4 * S + .36; per = 2 * (w + h); d = u * per; X = np.where(d < w, d - w / 2, np.where(d < w + h, w / 2, np.where(d < 2 * w + h, w / 2 - (d - w - h), -w / 2))); Y = np.where(d < w, -h / 2, np.where(d < w + h, -h / 2 + d - w, np.where(d < 2 * w + h, h / 2, h / 2 - (d - 2 * w - h))))
        B = M.Swarm('beads', *M.ico(.055, 2), n, G, g); B.put(np.stack([X, Y, 0 * X - .03], -1), np.zeros((n, 3)))
    def light(s, fn):
        for r in range(4):
            for c in range(8): s.L[r][c].color = (*fn(r, c), 1.)


class Rings:
    """Rings of light on the floor: put(k, xy, radius, rgb)."""
    def __init__(s, n=5, g='rings', z=.030):
        def ring(q, co): L = q('VectorMath', {'operation': 'LENGTH'}); q.l(co, L.inputs[0]); r = L.outputs['Value']; return q.m('ADD', q.m('MULTIPLY', q.rng(r, .84, .98), q.rng(r, 1., .965)), q.m('MULTIPLY', q.rng(r, 1., .0), .035))
        me = bpy.data.meshes.new('ring'); me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)]); me.materials.append(add_mat('ringm', ring)); s.O = []
        for i in range(n): o = bpy.data.objects.new('ring%d' % i, me); o.location.z = z + i * .002; o.visible_shadow = False; core.coll(g).objects.link(o); s.O.append(o)
        s.z = z
    def put(s, k, xy, R, rgb): o = s.O[k]; on = max(rgb) > .004 and R > .01; o.hide_render = bool(not on); o.location = (xy[0], xy[1], s.z + k * .002); o.scale = (max(R, .01),) * 3; o.color = (*rgb, 1.)


class Tiles:
    """Squares that glow (the step of a knight): put(k, (r, c), rgb)."""
    def __init__(s, n=4, g='rings'):
        def sq(q, co): x = q('SeparateXYZ', Vector=co); d = q.m('MAXIMUM', q.m('ABSOLUTE', x.outputs[0]), q.m('ABSOLUTE', x.outputs[1])); return q.m('ADD', q.m('MULTIPLY', q.rng(d, .80, .95), q.rng(d, 1., .97)), .10)
        me = bpy.data.meshes.new('tile'); me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)]); me.materials.append(add_mat('tilem', sq)); s.O = []
        for i in range(n): o = bpy.data.objects.new('tile%d' % i, me); o.scale = (S * .49,) * 3; o.visible_shadow = False; core.coll(g).objects.link(o); s.O.append(o)
    def put(s, k, rc, rgb): o = s.O[k]; o.hide_render = bool(max(rgb) < .004); o.location = (*P(*rc), .026); o.color = (*rgb, 1.)


class Threads:
    """An arc of light for every leap. put(i, u, rgb): grown to u (0..1)."""
    def __init__(s, pts, g='threads', h=.95, r=.019, z=.10):
        m = light_mat('thread'); s.O = []
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            cu = bpy.data.curves.new('th%d' % i, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 2; q = cu.splines.new('POLY'); n = 28; q.points.add(n - 1)
            for j in range(n): u = j / (n - 1); q.points[j].co = (*(a + (b - a) * u), z + h * 4 * u * (1 - u), 1)
            cu.materials.append(m); o = bpy.data.objects.new('th%d' % i, cu); o.visible_shadow = False; core.coll(g).objects.link(o); s.O.append(o)
    def put(s, i, u, rgb):
        o = s.O[i]; o.hide_render = bool(u <= .001)
        if u > .001:
            if abs(o.data.bevel_factor_end - u) > 1e-4: o.data.bevel_factor_end = u
            o.color = (*rgb, 1.)


class Page:
    """The second verse, hung in the air as light: letter i flies from its square to its place in four lines."""
    def __init__(s, syl, squares, g='page', letters=None, y=3.4, top=11.3, dx=1.25, dz=1.50, em=1.16):
        T = letters or Letters(); m = light_mat('pagem'); s.O = []; s.A = [np.array([*P(*q), .06]) for q in squares]; s.B = [np.array([(i % 8 - 3.5) * dx, y, top - (i // 8) * dz]) for i in range(len(syl))]
        for i, a in enumerate(syl): o = bpy.data.objects.new('pg%d' % i, T.mesh(a, em=em, wide=1.10, depth=.02, bevel=.006, mat=m)); o.visible_shadow = False; core.coll(g).objects.link(o); s.O.append(o)
    def put(s, i, u, rgb, t=0.):
        o = s.O[i]; o.hide_render = bool(u <= 0)
        if u > 0:
            e = float(ssn(u)); a, b = s.A[i], s.B[i]; q = a + (b - a) * np.array([e, e ** 1.6, 1 - (1 - e) ** 1.7]); q[2] += .05 * math.sin(t * 1.3 + i * .7) * e; o.location = q; o.rotation_euler = (math.radians(90) * float(ssn(u, 0., .7)), 0, 0); o.color = (*rgb, 1.)


# ------------------------------------------------------------------ the hall
def stone(name='hallstone', tint=(.30, .255, .22), sc=.11): return mats.pbr_mat(name, 'Tiles144', sc, tint, 1., 1.1, var=.25)
def dravida_pillar(name, mat, g, H=15.):
    """One carved pillar as a mesh: square blocks with sunk panels, octagon and sixteen-sided shafts, bands, a corbel."""
    bm = bmesh.new()
    def ring(n, r, z, rot=0.): return [bm.verts.new((r * math.cos(2 * math.pi * (i + .5) / n + rot), r * math.sin(2 * math.pi * (i + .5) / n + rot), z)) for i in range(n)]
    def solid(prof, n, rot=0.):
        R = [ring(n, r, z, rot) for r, z in prof]
        for a, b in zip(R, R[1:]):
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        bm.faces.new(R[-1]); bm.faces.new(list(reversed(R[0])))
    q = math.sqrt(2); sq = lambda w, a, b: solid([(w * q, a), (w * q, b)], 4)
    sq(1.30, 0, .55); sq(1.12, .55, .85); sq(1.00, .85, 3.3)
    for a in range(4):       # a sunk lotus medallion's rim on each face of the lower block
        c, s_ = math.cos(a * math.pi / 2), math.sin(a * math.pi / 2)
        for r0, r1, h in ((.66, .78, .07), (.30, .38, .06)):
            k = 28; pr = []
            for r, y in ((r0, 0), (r0, h), (r1, h), (r1, 0)): pr.append([bm.verts.new((c * (1.0 + y) - s_ * r * math.cos(6.283 * i / k), s_ * (1.0 + y) + c * r * math.cos(6.283 * i / k), 2.05 + r * math.sin(6.283 * i / k))) for i in range(k)])
            for u, v in zip(pr, pr[1:]):
                for i in range(k): bm.faces.new((u[i], u[(i + 1) % k], v[(i + 1) % k], v[i]))
    solid([(1.0, 3.3), (.92, 3.5), (.92, 5.6), (1.02, 5.7), (1.02, 5.95), (.90, 6.05)], 8); sq(.92, 6.05, 7.6); solid([(.86, 7.6), (.80, 7.8), (.80, 9.6), (.94, 9.7), (.94, 10.0), (.80, 10.1)], 16); sq(.88, 10.1, 11.2)
    solid([(.80, 11.2), (1.05, 11.5), (1.30, 11.9), (1.20, 12.2), (.85, 12.4)], 24); sq(1.05, 12.4, 12.9)
    for d in (0, 1):
        for sg in (-1, 1):   # the corbel's four arms
            v = [bm.verts.new(p if d == 0 else (p[1], p[0], p[2])) for p in [(sg * .9, y, z) for y in (-.55, .55) for z in (12.9, 14.2)] + [(sg * 2.7, y, z) for y in (-.55, .55) for z in (13.7, 14.2)]]
            for f in ((0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6), (1, 3, 7, 5), (0, 2, 6, 4)): bm.faces.new([v[i] for i in f])
    sq(1.05, 12.9, H); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat); return me


class Hall:
    """The hall, open towards +Y: two rows of pillars, a rearing stone horse in front of each (horse_me), lamps, kolam, petals, haze. fn(t)."""
    def __init__(s, horse_me=None, g='hall', seed=7, haze=.0042):
        r = np.random.RandomState(seed); st = stone(); G = mats.MATS.get('brass') or M.gold('brass', .24, (.95, .60, .20)); z = FLOOR
        fl = mats.pbr_mat('hfloor', 'Tiles144', .055, (.085, .072, .070), .42, .35); fl.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .8; core.box('floor', (0, 14, z - .5), (90, 120, 1), fl, g, part=False)
        pm = dravida_pillar('pillar', st, g)
        for sx in (-1, 1):
            for k, y in enumerate((-10.5, -3.2, 4.8, 12.8, 20.8, 28.8, 36.8)):
                for q, x in enumerate((10.2, 19.)):
                    if q and k % 2: continue
                    o = bpy.data.objects.new('pil', pm); o.location = (sx * x, y, z); core.coll(g).objects.link(o)
                if horse_me and y > 4: o = bpy.data.objects.new('sthorse', horse_me); o.location = (sx * 8.35, y + .2, z + 1.55); o.rotation_euler.z = -sx * math.radians(90); core.coll(g).objects.link(o); core.box('ped', (sx * 8.5, y, z + .78), (1.7, 1.5, 1.56), st, g, bevel=.05, part=False)
            core.box('beam', (sx * 10.2, 14, z + 15.7), (2.4, 60, 1.5), st, 'roof', bevel=.05, part=False)
        for y in (-10.5, -3.2, 4.8, 12.8, 20.8, 28.8, 36.8): core.box('cross', (0, y, z + 16.6), (44, 1.9, 1.3), st, 'roof', bevel=.05, part=False)
        core.box('ceil', (0, 14, z + 17.7), (60, 70, .6), st, 'roof', part=False)
        # lamps: round the board, and away down the aisle
        L = [(x, y, z) for y in (-5.0, 5.0) for x in np.linspace(-6.9, 6.9, 11) if not (y < 0 and abs(x) < 1.0)] + [(sx * 7.25, y, z) for sx in (-1, 1) for y in np.linspace(-3.4, 3.4, 5)] + [(sx * 6.5, y, z) for sx in (-1, 1) for y in np.arange(8.5, 44, 2.3)] + [(sx * 5.4, y, z) for sx in (-1, 1) for y in np.arange(12., 46, 3.1)]
        s.lamps = sabha.Lamps(L, g, G, .40, seed)
        s.pl = []
        for sx in (-1, 1):
            for y, e in ((-4., 250), (3., 250), (11., 420), (20., 560), (32., 700)): s.pl.append(core.point_light('lampl', (sx * 6.7, y, z + 1.3), e, (1, .50, .17), .5, g))
        # the far door, full of evening light
        for sx in (-1, 1): core.box('dw', (sx * 17.4, 46, z + 9), (26, 1.5, 19), st, g, bevel=.05, part=False); core.box('dj', (sx * 4.75, 45.2, z + 6), (.9, 1.2, 12), st, g, bevel=.08, part=False)
        core.box('dl', (0, 46, z + 15.5), (10, 1.5, 7), st, g, bevel=.05, part=False); core.box('dl2', (0, 45.1, z + 12.3), (11.4, 1.5, 1.), st, g, bevel=.08, part=False)
        dm = bpy.data.materials.new('door'); dm.use_nodes = True; n = NT(dm, True); q = n('SeparateXYZ', Vector=n('TexCoord').outputs['Object']); e = n('Emission', Color=n.ramp(n.m('MULTIPLY_ADD', q.outputs[2], 1 / 12., .5), [(0., (1., .30, .045)), (.30, (.80, .15, .030)), (.62, (.26, .050, .060)), (1., (.050, .030, .085))]), Strength=1.5); n.l(e.outputs[0], n('OutputMaterial').inputs[0]); core.box('door', (0, 47.5, z + 6), (9.4, .1, 12), dm, g, part=False)
        go = mats.principled('gopuram', (.010, .007, .008), 1.); bm = bmesh.new()
        def tier(w, a, b):
            for v in bmesh.ops.create_cube(bm, size=1.)['verts']: v.co = (v.co.x * w, v.co.y * .2, a + (v.co.z + .5) * (b - a))
        zz = 0.; w = 5.6
        for k in range(8):
            h = 1.5 * .87 ** k if k else 1.9; tier(w, zz, zz + h * .74); tier(w + .34, zz + h * .74, zz + h * .84); tier(w * .95, zz + h * .84, zz + h)
            for j in range(int(w / .42) + 1): tier_x = -w / 2 + j * w / max(1, int(w / .42)); q0 = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.13)['verts']; [setattr(v, 'co', V((v.co.x + tier_x, v.co.y, v.co.z * 1.4 + zz + h * .98))) for v in q0]
            zz += h; w *= .865
        for v in bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=.62, radius2=.62, depth=w * 1.05)['verts']: v.co = (v.co.z, v.co.x * .3, v.co.y + zz + .05)
        for j in range(5):
            for v in bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=.10, radius2=.0, depth=.75)['verts']: v.co = (v.co.x + (j - 2) * w * .21, v.co.y, v.co.z + zz + .95)
        me = bpy.data.meshes.new('gopuram'); bm.to_mesh(me); bm.free(); me.materials.append(go); o = bpy.data.objects.new('gopuram', me); o.location = (0, 47.1, z); o.scale = (1.06, 1, 1.); core.coll(g).objects.link(o)
        q = M.area('far', (0, 43, 6), (0, 0, 1), 8, 3400, (1., .52, .20), g); q.data.shape = 'DISK'; q.data.specular_factor = 0.; q.data.volume_factor = .15
        # moonlight falling through the roof on the board, and a cold edge for the horse
        s.moon = M.spot('moon', (-5., 9., 24.), (0, .3, 0), 26000, (.55, .74, 1.), 34, .8, 1.2, g); s.rim = M.area('rim', (7, 13, 9), (0, 0, 1), 6, 2600, (.42, .62, 1.), g); s.rim.data.specular_factor = .22; s.key = M.area('key', (-9, -9, 7), (0, 0, 1), 5, 900, (1., .74, .46), g)
        # the kolam: rice-flour lotus petals round the board
        rc = mats.principled('rice', (.78, .76, .72), .9)
        for R0, R1, n, w in ((7.6, 11.4, 22, .036), (9.9, 15.0, 22, .034), (13.2, 19.5, 22, .034)):
            for k in range(n):
                a0 = 6.2832 * (k + (.5 if R0 > 9 and R0 < 12 else 0)) / n; hw = math.pi / n * .98; u = np.linspace(0, 1, 34)
                for sc_ in (1., .70):
                    ang = np.concatenate([a0 - hw * sc_ * np.sin(math.pi * np.minimum(1, u * 1.0) ** .75) * (1 - u ** 3), (a0 + hw * sc_ * np.sin(math.pi * u ** .75) * (1 - u ** 3))[::-1]]); rad = np.concatenate([R0 + (R1 - R0) * (.5 + .5 * sc_) * u, (R0 + (R1 - R0) * (.5 + .5 * sc_) * u)[::-1]])
                    pt = np.stack([np.cos(ang) * rad * 1.12, np.sin(ang) * rad * .92, 0 * rad + z + .012], -1); keep = (np.abs(pt[:, 0]) > 7.1) | (np.abs(pt[:, 1]) > 4.0)
                    if keep.all(): M.tube('kl', pt, w * (1 if sc_ == 1 else .7), rc, 'kolam', segs=5)
        for o in core.objs('kolam'): o.scale.z = .22; o.location.z = z * .78 + .004
        # petals
        n = 900; pc = np.array([(1., .30, .012), (1., .50, .03), (.70, .035, .02), (.93, .84, .70)])[r.choice(4, n, p=[.42, .26, .24, .08])]; X = r.uniform(-9, 9, n); Y = r.uniform(-12, 34, n); ok = (np.abs(X) > 7.0) | (np.abs(Y) > 4.1); X[~ok] += np.sign(X[~ok]) * 7.
        W = M.Swarm('hp', *M.petal_mesh(.30, .115, .5, .3, 5, 3), n, M.col_mat('hpetal', .6, .3, noise=.1), g, pc); W.put(np.stack([X, Y, z + .04 + .05 * r.rand(n)], -1), np.stack([r.normal(0, .3, n), r.normal(0, .25, n), r.rand(n) * 6.28], -1), .7 + .5 * r.rand(n))
        hm, s.HV = mats.haze_mat('haze', haze, .55); core.box('hz', (0, 14, 7.6), (46, 74, 16), hm, 'haze', part=False)
    def __call__(s, t): s.lamps(t)


class Sanctum:
    """What the board faces: the Lord's padukas on a lotus seat under a ring of gold flames, a curtain, tall lamps, garlands. toes towards +Y."""
    def __init__(s, at=(0, -9.6), g='sanctum'):
        from . import mandir
        x0, y0 = at; z = FLOOR; G = mats.MATS.get('brass') or M.gold('brass', .24, (.95, .60, .20)); st = stone('sstone', (.16, .13, .12)); s.at = V((x0, y0, 0))
        core.lathe('seat', [(3.0, 0), (3.0, .28), (2.75, .34), (2.75, .52), (2.45, .62), (2.35, .95), (2.62, 1.15), (2.70, 1.22), (0, 1.22)], st, g, loc=(x0, y0, z), segs=96, part=False)
        for n, r, zz, tilt, L in ((26, 2.42, .80, -.42, .85), (26, 2.58, .66, -.18, .75)):
            k = np.arange(n); b = (k + (.5 if r > 2.5 else 0)) * 6.2832 / n; B = M.Swarm('slp', *M.petal_mesh(L, .30, -.5, .30, 8, 5), n, mats.principled('lpink', (.40, .070, .060), .6), g); B.put(np.stack([x0 + r * np.cos(b), y0 + r * np.sin(b), 0 * b + z + zz], -1), np.stack([0 * b, np.full(n, tilt - .9), b], -1))
        core.lathe('cush', [(2.28, 0), (2.42, .08), (2.44, .20), (2.30, .32), (1.6, .37), (0, .38)], mats.principled('cushion', (.20, .008, .014), .85), g, loc=(x0, y0, z + 1.20), segs=96, part=False); M.tube('cr', np.stack([x0 + 2.40 * np.cos(np.linspace(0, 6.283, 97)[:-1]), y0 + 2.40 * np.sin(np.linspace(0, 6.283, 97)[:-1]), np.full(96, z + 1.36)], -1), .05, G, g, closed=True)
        s.top = z + 1.58
        for sd, sx in (('Left', -1), ('Right', 1)): p = M.paduka('pad' + sd, sd, g, G); p.scale = (1.28,) * 3; p.location = (x0 - sx * .84, y0 - 1.0, s.top - .02); p.rotation_euler.z = math.pi
        a = np.linspace(-.35, math.pi + .35, 90); s.glow = light_mat('prabha')
        for R, w in ((3.05, .10), (3.25, .05)): M.tube('pr', np.stack([x0 + R * np.cos(a), 0 * a + y0 - 2.9, z + 3.0 + R * np.sin(a) * 1.12], -1), w, G, g)
        n = 31; b = np.linspace(-.30, math.pi + .30, n); F = M.Swarm('prf', *M.petal_mesh(.95, .20, .5, .15, 8, 5), n, mats.principled('leafgold', (1., .50, .12), .38, .6, (1., .42, .08), .25), g); F.put(np.stack([x0 + 3.2 * np.cos(b), 0 * b + y0 - 2.9, z + 3.0 + 3.2 * np.sin(b) * 1.12], -1), np.stack([np.full(n, math.pi / 2), -b, 0 * b], -1))
        # the curtain
        u = np.linspace(-9, 9, 220); w = np.linspace(0, 13, 30); U, W = np.meshgrid(u, w); Y = .28 * np.sin(U * 3.1 + .6 * np.sin(U * .7)) + .12 * np.sin(U * 7.7 + W * .3); PV = np.stack([x0 + U, y0 - 4.6 + Y, z + W], -1).reshape(-1, 3); nu = len(u); Q = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(len(w) - 1) for i in range(nu - 1)]
        me = bpy.data.meshes.new('curt'); me.from_pydata(PV.tolist(), [], Q); me.materials.append(mats.principled('velvet', (.17, .010, .018), .8)); me.polygons.foreach_set('use_smooth', [True] * len(Q)); core.coll(g).objects.link(bpy.data.objects.new('curt', me))
        # two tall lamps, and small ones along the front
        for sx in (-1, 1): core.lathe('kv', [(.75, 0), (.75, .12), (.45, .25), (.16, .5), (.12, 1.2), (.22, 1.35), (.12, 1.5), (.11, 3.6), (.24, 3.8), (.11, 3.95), (.11, 4.3), (.75, 4.55), (.80, 4.68), (.3, 4.62), (.14, 4.7), (.05, 5.5), (0, 5.6)], G, g, loc=(x0 + sx * 4.1, y0 - 1.2, z), segs=48, part=False)
        L = [(x0 + sx * 4.1 + .66 * math.cos(q), y0 - 1.2 + .66 * math.sin(q), z + 4.42) for sx in (-1, 1) for q in np.arange(5) * 1.2566] + [(x0 + 3.55 * math.cos(q), y0 + 3.55 * math.sin(q) * .95, z) for q in np.linspace(.25, math.pi - .25, 9) if abs(q - math.pi / 2) > .3]
        s.lamps = sabha.Lamps(L, g, G, .30, 5); GL = mandir.Garlands('sgar', 3); GL.string(V((x0 - 4.8, y0 - 3.2, z + 8.2)), V((x0 + 4.8, y0 - 3.2, z + 8.2)), 1.8, .17); [GL.string(V((x0 + sx * 4.8, y0 - 3.2, z + 8.2)), V((x0 + sx * 4.8, y0 - 3.2, z + 2.6)), .0, .16) for sx in (-1, 1)]; GL.done()
        s.L1 = M.spot('sspot', (x0, y0 + 3.5, z + 9.5), (x0, y0, s.top), 5200, (1., .78, .48), 34, .7, .5, g); s.L2 = [core.point_light('sl%d' % i, (x0 + sx * 4.0, y0 + .4, z + 5.0), 520, (1., .55, .2), .4, g) for i, sx in enumerate((-1, 1))]; s.L3 = core.point_light('shalo', (x0, y0 - 2.2, z + 3.6), 10., (1., .72, .36), .8, g)
    def light(s, k): s.L1.data.energy = 5200 * k; s.L3.data.energy = 1100 * max(0., k - .8) + 60 * k; [setattr(l.data, 'energy', 420 * min(1.2, k)) for l in s.L2]


# ------------------------------------------------------------------ a palm-leaf manuscript (its page is a picture: leaf_page)
def palm_leaves(img_path, g='leaf', at=(200, 0, 0), L=19., W=2.5, n=7):
    """A bundle of palm leaves tied through one hole, the top one covered with writing; returns the bundle's empty."""
    x0, y0, z0 = at; e = M.empty('leaves', g, at); r = random.Random(3); im = bpy.data.images.load(os.path.join(ROOT, img_path)); fib = lambda q, co: None
    def mat(name, tex):
        m = mats.principled(name, (.55, .36, .16), .62, 0., None, 0., .15); q = NT(m); uv = q('TexCoord').outputs['UV']; mp = q('Mapping', Vector=uv); mp.inputs['Scale'].default_value = (3., 90., 1.); f = q('TexNoise', Scale=1.4, Detail=8., Vector=mp.outputs[0]); mp2 = q('Mapping', Vector=uv); mp2.inputs['Scale'].default_value = (7., 1.4, 1.); f2 = q('TexNoise', Scale=1.6, Detail=6., Vector=mp2.outputs[0])
        c = q.ramp(f.outputs[0], [(.30, (.30, .165, .060)), (.52, (.50, .32, .135)), (.72, (.66, .46, .22))]); c = q.mix(q.rng(f2.outputs[0], .45, .75, 0., .65), c, (.22, .105, .035)); h = f.outputs[0]
        if tex: t = q('TexImage'); t.image = im; q.l(uv, t.inputs[0]); rv = q('Value'); rv.name = 'reveal'; rv.outputs[0].default_value = 1.; sp = q('SeparateXYZ', Vector=uv); ink = q.m('MULTIPLY', t.outputs[0], q.m('SUBTRACT', 1., q.m('MULTIPLY', q.m('LESS_THAN', sp.outputs[1], .27), q.m('GREATER_THAN', sp.outputs[0], rv.outputs[0])))); c = q.mix(ink, c, (.030, .014, .006)); h = q.m('SUBTRACT', q.m('MULTIPLY', f.outputs[0], .35), q.m('MULTIPLY', ink, 1.2))
        q.l(c, q.p.inputs['Base Color']); q.l(q.bump(h, .55, .02), q.p.inputs['Normal']); return m          # no subsurface: on a leaf this thin EEVEE burns a white patch where a lamp is near
    A, B = mat('leaf_w', True), mat('leaf_b', False); nu, nv = 120, 10
    for k in range(n):
        PV, Q, UV = [], [], []; dx, dy, ph = (0, 0, 0) if k == n - 1 else (r.uniform(-.25, .25), r.uniform(-.10, .10), 0.); zk = k * .085
        for i in range(nu + 1):
            u = i / nu; hw = W / 2 * (1 - .10 * abs(2 * u - 1) ** 4)
            for j in range(nv + 1): v = j / nv * 2 - 1; PV.append((dx + (u - .5) * L, dy + v * hw, zk + .10 * math.sin(u * 5 + ph) * (abs(2 * u - 1)) ** 2 + .05 * v * v + .012 * math.sin(u * 60 + v * 4 + ph))); UV.append((u, (v + 1) / 2))
        for i in range(nu):
            for j in range(nv): a = i * (nv + 1) + j; Q.append((a, a + nv + 1, a + nv + 2, a + 1))
        me = bpy.data.meshes.new('leaf%d' % k); me.from_pydata(PV, [], Q); ul = me.uv_layers.new(name='UVMap')
        for l in me.loops: ul.data[l.index].uv = UV[l.vertex_index]
        me.polygons.foreach_set('use_smooth', [True] * len(Q)); me.materials.append(A if k == n - 1 else B); o = bpy.data.objects.new('leaf%d' % k, me); q = o.modifiers.new('th', 'SOLIDIFY'); q.thickness = .028; core.coll(g).objects.link(o); o.parent = e
    return e


def stylus(g='leaf'):
    """An iron stylus (ezhuttani) with a brass grip, its point at the origin, lying along +Z."""
    e = M.empty('stylus', g); I = mats.principled('iron', (.10, .10, .11), .32, 1.); G = mats.MATS.get('brass') or M.gold('brass', .24, (.95, .60, .20))
    for nm, pr, m in (('tip', [(.004, 0), (.035, .30), (.055, .9), (.060, 2.0)], I), ('grip', [(.060, 2.0), (.105, 2.1), (.085, 2.25), (.11, 2.5), (.085, 2.8), (.12, 3.4), (.10, 4.4), (.13, 4.6), (.16, 4.9), (.10, 5.2), (0, 5.4)], G)): o = core.lathe(nm, pr, m, g, segs=40, part=False); o.parent = e
    return e
