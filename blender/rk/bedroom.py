# rk/bedroom.py: a bedroom seen from above (or from inside), for sleep stories. First used by ad 158 (sleep direction).
#   R = bedroom.room()                      floor, four walls (the east one has a barred window), rug, bedside table and lamp
#   B = bedroom.bed(); B.turn(t, deg)       a wooden bed with mattress and pillow on one pivot: head to north (+Y) at 0
#   bedroom.blanket(person_objs, ...)       a quilt laid over the sleeper: tented over the body, with folds
#   C = bedroom.compass(r)                  a ring of light on the floor with N E S W; C.heat(t, 'N', 'red'|'gold'|'dim')
# Units metres; north is +Y, east +X; the floor is z = 0 and the mattress top z = TOP.
import bpy, bmesh, math, os, random
from mathutils import Vector, noise
from . import core, mats
from .core import K, FPS, box, lathe, obj_from_bm, coll

TOP = .52
V = Vector


def cloth_mat(name, col, scale=2.2, sheen=.25, bump=.6):
    m = mats.pbr_mat(name, 'Fabric030', scale, col, 1.1, bump); b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Specular IOR Level'].default_value = .2; return m


def cushion(name, c, s, mat, g, puff=.42, dent=None, seed=0):
    """A soft box: rounded, puffed in the middle, a little crumpled. dent = (x, y, radius, depth) in its own frame."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=44, use_grid_fill=True)
    for v in bm.verts:
        x, y, z = v.co; ex = (1 - abs(x) ** 5) ** .5 if abs(x) < 1 else 0; ey = (1 - abs(y) ** 5) ** .5 if abs(y) < 1 else 0
        t = (1 - puff) * min(1, ex * 3) * min(1, ey * 3) + puff * ex * ey
        pin = 1 - .05 * (abs(x) * abs(y)) ** 3 * -1
        n = noise.noise(V((x * 2.2 + seed, y * 2.2, z))) * .07 * t
        v.co = V((x * s[0] / 2 * pin * (1 - .04 * (1 - abs(y)) * abs(x) ** 8), y * s[1] / 2 * pin, (z * t + n) * s[2] / 2))
        if dent and z > 0:
            q = math.hypot(v.co.x - dent[0], v.co.y - dent[1]) / dent[2]; v.co.z -= dent[3] * math.exp(-q * q)
    return obj_from_bm(name, bm, mat, g, loc=c, smooth=True)


def _parent(o, e):
    o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted()


class bed:
    """A wooden bed with a carved headboard. Everything hangs on .pivot (the middle of the mattress), so it can turn."""
    def __init__(self, g='bed', W=1.12, L=2.04, sheet=(.80, .84, .92), wood=(.40, .24, .15)):
        self.g, self.W, self.L = g, W, L; self.pivot = bpy.data.objects.new(g + '_pivot', None); coll(g).objects.link(self.pivot)
        w = mats.pbr_mat(g + '_wood', 'Wood066', .9, wood, .8, .8); sh = cloth_mat(g + '_sheet', sheet); pl = cloth_mat(g + '_pillow', (.95, .94, .92)); P = []
        for sx in (-1, 1):
            P.append(box('rail', (sx * (W / 2 + .025), 0, .27), (.05, L, .16), w, g, bevel=.012, part=False))
            for sy in (-1, 1):
                P.append(lathe('post', [(.032, 0), (.040, .05), (.030, .09), (.042, .20), (.042, .36), (.030, .40), (.044, .46), (.030, .52)] + ([(.032, .68), (.046, .71), (.042, .75), (.0, .78)] if sy > 0 else [(.044, .56), (.0, .60)]), w, g, loc=(sx * (W / 2 + .03), sy * (L / 2 + .04), 0), segs=32, part=False))
        P.append(box('foot', (0, -L / 2 - .04, .33), (W, .04, .26), w, g, bevel=.012, part=False))
        P.append(box('head', (0, L / 2 + .04, .44), (W, .04, .44), w, g, bevel=.014, part=False)); P.append(box('headcap', (0, L / 2 + .04, .67), (W + .02, .07, .045), w, g, bevel=.018, part=False))
        self.mattress = cushion('mattress', (0, 0, TOP - .10), (W, L, .20), sh, g, puff=.05); P.append(self.mattress)
        self.pillow = cushion('pillow', (0, L / 2 - .24, TOP + .045), (.74, .44, .17), pl, g, puff=.62, dent=(0, -.02, .13, .035), seed=3); P.append(self.pillow)
        for o in P: _parent(o, self.pivot)
        self.parts = P

    def turn(self, t, deg, interp='SINE'): K(self.pivot, 'rotation_euler', t, math.radians(deg), interp, index=2)


def blanket(over, mat, g='bed', x=.63, y0=-1.03, y1=.20, edge=.56, thick=.016, seed=1, folds=.016, cell=.012):
    """A quilt laid over the meshes `over` (already posed), from y0 (the foot) to y1 (its top edge), x to either side: the body's
    height is sampled from above, tented like taut cloth, given soft folds, and it bends down past the mattress `edge`.
    (Blender's cloth solver kept gathering it at the ankles.)"""
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); vs, fs = [], []
    for o in over:
        e = o.evaluated_get(dg); me = e.to_mesh(); n = len(vs); vs += [e.matrix_world @ v.co for v in me.vertices]; fs += [[i + n for i in f.vertices] for f in me.polygons]; e.to_mesh_clear()
    T_ = BVHTree.FromPolygons(vs, fs); nx, ny = int(2 * x / cell), int((y1 - y0) / cell); px = lambda i: -x + 2 * x * i / nx; py = lambda j: y0 + (y1 - y0) * j / ny
    def base(i, j):
        h = T_.ray_cast(V((max(-edge + .02, min(edge - .02, px(i))), py(j), 2.)), V((0, 0, -1)))[0]; return (h.z if h else TOP) + .012
    B = [[base(i, j) for i in range(nx + 1)] for j in range(ny + 1)]; H = [r[:] for r in B]
    for k in range(70):
        H = [[max(B[j][i], .25 * (H[j][max(0, i - 1)] + H[j][min(nx, i + 1)] + H[max(0, j - 1)][i] + H[min(ny, j + 1)][i])) for i in range(nx + 1)] for j in range(ny + 1)]
    for k in range(3): H = [[.2 * (H[j][i] + H[j][max(0, i - 1)] + H[j][min(nx, i + 1)] + H[max(0, j - 1)][i] + H[min(ny, j + 1)][i]) for i in range(nx + 1)] for j in range(ny + 1)]
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); G = []
    for j in range(ny + 1):
        r = []
        for i in range(nx + 1):
            X, Y = px(i), py(j); q = noise.noise(V((X * 3.2 + seed, Y * 1.5 + X * 1.1, seed))); f = (1 - abs(q) * 2.2) ** 3 * folds + noise.noise(V((X * 9, Y * 6, seed + 4))) * folds * .45
            over_ = max(0., abs(X) - edge); X2 = math.copysign(min(abs(X), edge) + .035 * (1 - math.exp(-over_ / .035)), X)
            edgey = .03 * noise.noise(V((X * 2.5, seed, 7))) * (j / ny) ** 6
            r.append(bm.verts.new((X2 + .012 * noise.noise(V((Y * 3, X, 2))), Y + edgey, H[j][i] + max(0, f) - 1.6 * over_ ** 1.2)))
        G.append(r)
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]))
            for l, (a_, b_) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uv].uv = (a_ / nx, b_ / ny)
    o = obj_from_bm('quilt', bm, mat, g, smooth=True); so = o.modifiers.new('thick', 'SOLIDIFY'); so.thickness = thick; so.offset = 1; return o


def quilt_mat(name, base=(.10, .20, .42), motif=(.86, .72, .46), border=(.62, .16, .10)):
    """A block-printed razai: small butis in a grid and a coloured border, on the quilt's UVs, with stitched puffs."""
    m = mats.principled(name, base, .92); N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; b.inputs['Sheen Weight'].default_value = .3; b.inputs['Specular IOR Level'].default_value = .15
    tc = N.new('ShaderNodeUVMap'); tc.uv_map = 'UVMap'; sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs[0], sp.inputs[0])
    def M(op, a, b_=0., c=0., clamp=False):
        n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, v in enumerate((a, b_, c)):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    U, W = sp.outputs[0], sp.outputs[1]; n = 13.
    row = M('FLOOR', M('MULTIPLY', W, n)); u = M('ADD', M('MULTIPLY', U, n), M('MULTIPLY', M('MODULO', row, 2.), .5))
    fx = M('SUBTRACT', M('FRACT', u), .5); fy = M('SUBTRACT', M('FRACT', M('MULTIPLY', W, n)), .5)
    r = M('SQRT', M('ADD', M('MULTIPLY', fx, fx), M('MULTIPLY', fy, fy))); a = M('ARCTAN2', fy, fx)
    petal = M('MULTIPLY_ADD', M('COSINE', M('MULTIPLY', a, 6.)), .055, .165); flower = M('LESS_THAN', r, petal); eye = M('LESS_THAN', r, .055)
    ed = M('MINIMUM', M('MINIMUM', U, M('SUBTRACT', 1., U)), M('MINIMUM', W, M('SUBTRACT', 1., W))); bord = M('LESS_THAN', ed, .062); line = M('LESS_THAN', M('ABSOLUTE', M('SUBTRACT', ed, .075)), .005)
    def mix(f, a_, col):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(f, x.inputs[0])
        if isinstance(a_, tuple): x.inputs[6].default_value = (*a_, 1)
        else: L.new(a_, x.inputs[6])
        x.inputs[7].default_value = (*col, 1); return x.outputs[2]
    c = mix(flower, tuple(base), motif); c = mix(eye, c, border); c = mix(bord, c, border); c = mix(line, c, motif); L.new(c, b.inputs['Base Color'])
    pu = M('MULTIPLY', M('ABSOLUTE', M('SINE', M('MULTIPLY', U, 13 * math.pi))), M('ABSOLUTE', M('SINE', M('MULTIPLY', W, 13 * math.pi)))); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .012
    L.new(M('POWER', pu, .4), bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m


def tile_mat(name, col=(.50, .55, .62), size=.6, grout=.006):
    """Large polished square floor tiles with thin dark joints, each tile a shade apart."""
    m = mats.principled(name, col, .32); N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); br = N.new('ShaderNodeTexBrick'); br.offset = 0; br.squash = 1; L.new(tc.outputs['Object'], br.inputs['Vector'])
    for k, v in (('Scale', 1.), ('Mortar Size', grout / 2), ('Mortar Smooth', .1), ('Brick Width', size), ('Row Height', size), ('Bias', 0.)): br.inputs[k].default_value = v
    br.inputs['Color1'].default_value = (*col, 1); br.inputs['Color2'].default_value = (*[c * .84 for c in col], 1); br.inputs['Mortar'].default_value = (*[c * .30 for c in col], 1)
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.; nz.inputs['Detail'].default_value = 8; L.new(tc.outputs['Object'], nz.inputs['Vector'])
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = .35; L.new(br.outputs['Color'], x.inputs[6]); L.new(nz.outputs[0], x.inputs[7]); L.new(x.outputs[2], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.invert = True; bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .003; L.new(br.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m


def room(g='room', W=4.4, D=7.4, H=2.9, wall=(.56, .66, .74), floor=(.50, .55, .62)):
    """Floor, four walls (cut-away: no ceiling), a barred window in the east wall that throws its bars across the bed."""
    fm = tile_mat(g + '_floor', floor); wm = mats.pbr_mat(g + '_wall', 'PaintedPlaster017', .5, wall, 1.1, .8); wd = mats.pbr_mat(g + '_wood', 'Wood066', .9, (.42, .26, .17), .8, .8)
    box('floor', (0, 0, -.05), (W, D, .1), fm, g, part=False); t = .16; wy, ww, z0, z1 = .35, 1.7, .95, 2.35
    box('wN', (0, D / 2 + t / 2, H / 2), (W + 2 * t, t, H), wm, g, part=False); box('wS', (0, -D / 2 - t / 2, H / 2), (W + 2 * t, t, H), wm, g, part=False); box('wW', (-W / 2 - t / 2, 0, H / 2), (t, D, H), wm, g, part=False)
    X = W / 2 + t / 2
    for nm, y0, y1, a, b in (('e1', -D / 2, wy - ww / 2, 0, H), ('e2', wy + ww / 2, D / 2, 0, H), ('e3', wy - ww / 2, wy + ww / 2, 0, z0), ('e4', wy - ww / 2, wy + ww / 2, z1, H)): box(nm, (X, (y0 + y1) / 2, (a + b) / 2), (t, y1 - y0, b - a), wm, g, part=False)
    for i in range(4): box('bar%d' % i, (X, wy - ww / 2 + ww * i / 3, (z0 + z1) / 2), (.05, .055, z1 - z0), wd, g, part=False)
    for z in (z0, (z0 + z1) / 2, z1): box('sill', (X, wy, z), (.07, ww, .055), wd, g, part=False)
    return dict(floor=fm, wall=wm, wood=wd)


def side_table(loc, wood, g='room', energy=9.):
    """A small round table with a lit lamp, a brass lota and a phone. Returns the lamp's light."""
    x, y = loc; z = .50; br = mats.principled('lota', (.80, .52, .20), .3, 1.)
    lathe('st', [(.16, 0), (.17, .03), (.03, .06), (.03, z - .05), (.21, z - .03), (.215, z - .012), (.21, z), (.0, z)], wood, g, loc=(x, y, 0), segs=64, part=False)
    lathe('lbase', [(.055, 0), (.06, .02), (.02, .04), (.028, .10), (.014, .16), (.012, .22)], br, g, loc=(x - .05, y + .06, z), segs=40, part=False)
    sh = mats.principled('shade', (1., .72, .42), .9, emit=(1., .52, .20), estr=.9); lathe('shade', [(.115, .16), (.075, .31)], sh, g, loc=(x - .05, y + .06, z), segs=64, part=False).visible_shadow = False
    lathe('lota', [(.028, 0), (.046, .02), (.052, .05), (.040, .082), (.026, .092), (.036, .105), (.034, .108), (.02, .09)], br, g, loc=(x + .09, y - .09, z), segs=48, part=False)
    return core.point_light('bedlamp', (x - .05, y + .06, z + .26), energy, (1, .56, .25), .06, g)


def rug(c, s, col=(.42, .10, .08), g='room'):
    m = cloth_mat('rug', col, 1.4, .3, 1.); o = box('rug', (c[0], c[1], .009), (s[0], s[1], .018), m, g, bevel=.006, part=False)
    m2 = cloth_mat('rug2', (.80, .62, .36), 1.4, .3, 1.)
    for k in (-1, 1): box('rugb', (c[0], c[1] + k * (s[1] / 2 - .07), .0195), (s[0] - .04, .035, .004), m2, g, part=False)
    return o


def chappals(loc, yaw=20, g='room'):
    s = mats.principled('chap', (.30, .15, .07), .7); st = mats.principled('strap', (.12, .06, .04), .6)
    for k in (-1, 1):
        e = bpy.data.objects.new('ch', None); coll(g).objects.link(e); bm = bmesh.new(); n = 28; vs = []
        for i in range(n):
            a = 2 * math.pi * i / n; y = .125 * math.sin(a); w = .040 + .009 * math.sin(a) - .006 * math.cos(2 * a); vs.append(bm.verts.new((w * math.cos(a), y, 0)))
        f = bm.faces.new(vs); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, .018)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        P = [obj_from_bm('sole', bm, s, g)]
        for sx in (-1, 1): P.append(core.rod('strap', (0, .075, .022), (sx * .042, -.005, .022), .006, st, g)); P.append(core.rod('strap2', (sx * .042, -.005, .022), (0, .02, .045), .006, st, g))
        for o in P: o.parent = e
        e.location = (loc[0] + k * .062, loc[1] + k * .02, .002); e.rotation_euler = (0, 0, math.radians(yaw + k * 9))


class compass:
    """A ring of light on the floor with ticks and the four letters; each direction has its own colour and strength."""
    COL = {'gold': ((1., .55, .12), 5.), 'red': ((1., .012, .006), 2.1), 'dim': ((.62, .68, .82), .42), 'white': ((1., .86, .62), 3.)}
    DIRS = {'N': 90, 'E': 0, 'S': -90, 'W': 180}

    def __init__(self, r=1.3, g='compass', size=.36, z=.012, font='Marcellus-Regular.ttf', letters=1.17, side=None):
        self.m = {}; self.r = r
        f = bpy.data.fonts.load(os.path.join(core.ROOT, 'assets/fonts', font))
        for d, a in self.DIRS.items():
            m = self.m[d] = mats.emit_mat('cmp' + d, *self.COL['gold']); bm = bmesh.new()
            def arc(r0, r1, a0, a1, n):
                for i in range(n):
                    q = [math.radians(a0 + (a1 - a0) * (i + j) / n) for j in (0, 1)]
                    bm.faces.new([bm.verts.new((rr * math.cos(x), rr * math.sin(x), 0)) for rr, x in ((r0, q[0]), (r1, q[0]), (r1, q[1]), (r0, q[1]))])
            arc(r - .010, r + .010, a - 44.6, a + 44.6, 60); arc(r - .062, r - .056, a - 44.6, a + 44.6, 60)
            for k in range(-8, 9): arc(r - (.054 if k % 3 else .040) , r - .016, a + k * 5 - .22, a + k * 5 + .22, 1)
            o = obj_from_bm('ring' + d, bm, m, g, loc=(0, 0, z)); o.visible_shadow = False
            c = bpy.data.curves.new('L' + d, 'FONT'); c.body = d; c.font = f; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .004; c.offset = .004; c.materials.append(m)
            lo = bpy.data.objects.new('L' + d, c); coll(g).objects.link(lo); x = math.radians(a); kk = (side or letters) if d in 'EW' else letters; lo.location = (r * kk * math.cos(x), r * kk * math.sin(x), z); lo.visible_shadow = False

    def heat(self, t, d, how, k=1., interp='CONSTANT'):
        col, s = self.COL[how]; e = [n for n in self.m[d].node_tree.nodes if n.type == 'EMISSION'][0]
        K(e.inputs['Color'], 'default_value', t, (*col, 1), interp); K(e.inputs['Strength'], 'default_value', t, s * k, interp)
