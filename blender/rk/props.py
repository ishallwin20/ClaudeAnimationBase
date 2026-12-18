# rk/props.py: things that go in and around a temple.
#   linga_shrine()  a black-stone Shiva linga on its pitha (smooth, 96 segments), tripundra and kumkum, a ring of
#                   marigolds, two brass diyas on stands and a five-wick standing lamp, each with a flickering light
#   haze_box()      a volume box for sun shafts and lamp glow
#   site_layout()   the bare site before building: pegs and strings marking the plan, a foundation pit, a dug heap
#   casket()        the garbha-nyasa casket: copper, 5x5 cells (or 3x3), filled with grains, gems, metals and earths
#   axis_line()     a thin glowing line (and a light) that can grow from a point upwards
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, noise
from . import core, mats
from .core import box, lathe, coll, obj_from_bm, point_light, rod


def linga_shrine(floor, g='deity', at=(0, 0), lamps=True):
    """The linga at `at` on a floor at z = floor, facing -Y. Returns the lamp lights (flicker them with core.flicker)."""
    P = mats.palette(); x0, y0 = at
    lathe('pitha0', [(0, 0), (.85, 0), (.85, .16), (.83, .19), (.78, .22), (.68, .25), (.66, .28), (.66, .40), (.69, .43),
                     (.82, .46), (.84, .49), (.84, .57), (.82, .6), (.0, .6)], P.BLACK, g, loc=(x0, y0, floor), segs=96)
    box('pranala', (x0 - .98, y0, floor + .5), (.5, .16, .07), P.BLACK, g, bevel=.03, part=False)
    prof = [(0, 0), (.27, 0)] + [(.27 * math.cos(a) ** .9 if a < math.pi / 2 else 0, .5 + .33 * math.sin(a)) for a in [i * math.pi / 2 / 14 for i in range(15)]]
    prof = [(r, z) for r, z in prof if r > .001] + [(0, .83)]
    lathe('linga', prof, P.BLACK, g, loc=(x0, y0, floor + .6), segs=96)
    for i, z in enumerate((.3, .37, .44)):     # tripundra: three bands of ash, a kumkum dot above
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(.4, .05, .022), verts=bm.verts)
        obj_from_bm('tri%d' % i, bm, P.ASH, g, loc=(x0, y0 - .25, floor + .6 + z))
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=.03)
    obj_from_bm('kumkum', bm, P.KUM, g, loc=(x0, y0 - .27, floor + .6 + .515), smooth=True)
    marigolds(g, (x0, y0, floor + .63), .34, 18)
    if not lamps: return []
    out = []
    for k, (x, y) in enumerate(((-.9, -1.3), (.95, -1.25))):
        out.append(diya_stand('%d' % k, (x0 + x, y0 + y, floor), g))
    out.append(standing_lamp('2', (x0 - .62, y0 - 1.55, floor), g))
    return out


def marigolds(g, centre, r, n, size=.062, seed=0):
    """A ring of n marigold heads (frilly balls) of radius r round centre."""
    P = mats.palette(); out = []
    for i in range(n):
        a = 2 * math.pi * i / n
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=size)
        for v in bm.verts: v.co *= 1 + .18 * math.sin(v.co.x * 260 + i + seed) * math.sin(v.co.y * 260); v.co.z *= .7
        out.append(obj_from_bm('mari%d' % (i + seed * 100) if seed else 'mari%d' % i, bm, P.MARI, g,
                               loc=(centre[0] + math.cos(a) * r, centre[1] + math.sin(a) * r, centre[2]), smooth=True))
    return out


def flame(name, loc, g, r=.022, stretch=2.3):
    P = mats.palette()
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=r)
    bmesh.ops.scale(bm, vec=(1, 1, stretch), verts=bm.verts)
    f = obj_from_bm(name, bm, P.FLAME, g, loc=loc, smooth=True); f.visible_shadow = False
    return f


def diya_stand(k, base, g, h=.74, energy=30):
    """A brass oil lamp (diya) on a slim stand; base = (x, y, floor z). Returns its light."""
    P = mats.palette(); x, y, z = base
    lathe('diya%s' % k, [(0, 0), (.06, 0), (.12, .03), (.14, .07), (.1, .075), (0, .06)], P.BRASS, g, loc=(x, y, z + h), segs=24)
    lathe('diyastand%s' % k, [(0, 0), (.14, 0), (.14, .03), (.04, .06), (.03, .7), (.1, .72), (.0, .74)], P.BRASS, g, loc=(x, y, z), segs=20)
    flame('flame%s' % k, (x + .07, y, z + h + .11), g)
    return point_light('lamp%s' % k, (x + .07, y, z + h + .14), energy, size=.02, cname=g)


def standing_lamp(k, base, g, energy=30, wicks=5):
    """A tall brass deepastambha with a ring of wicks. Returns its light."""
    P = mats.palette(); x, y, z = base
    lathe('stambha', [(0, 0), (.16, 0), (.16, .04), (.06, .08), (.035, .2), (.05, .45), (.03, .5), (.03, 1.05), (.07, 1.1), (.2, 1.14),
                      (.21, 1.17), (.0, 1.16)], P.BRASS, g, loc=(x, y, z), segs=24)
    for j in range(wicks):
        a = 2 * math.pi * j / wicks
        flame('sflame%d' % j, (x + .17 * math.cos(a), y + .17 * math.sin(a), z + 1.24), g, r=.016, stretch=2.4)
    return point_light('lamp%s' % k, (x, y, z + 1.3), energy, size=.1, cname=g)


def haze_box(centre, size, g='fx', density=.03):
    """A volume box; returns (object, volume node). Key node.inputs['Density'] per shot."""
    m, pv = mats.haze_mat('haze', density)
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    return obj_from_bm('haze', bm, m, g, loc=centre), pv


def site_layout(pit, plan_pts, plan_lines, g='site', r=.8, ground_size=900):
    """The bare site: a ground with a square pit (half-size r, .66 deep) at `pit`, pegs at plan_pts (x, y) joined by
    strings plan_lines [(i, j)], a heap of dug earth beside the pit. Hide the landscape ground in this shot."""
    P = mats.palette(); G_ = ground_size
    for nm, c, s in (('gl', (pit.x - r - G_ / 2, pit.y, -.01), (G_, G_, .02)), ('gr', (pit.x + r + G_ / 2, pit.y, -.01), (G_, G_, .02)),
                     ('gf', (pit.x, pit.y - r - G_ / 2, -.01), (2 * r, G_, .02)), ('gb', (pit.x, pit.y + r + G_ / 2, -.01), (2 * r, G_, .02))):
        box(nm, c, s, P.EARTH, g, part=False)
    for nm, c, s in (('pw0', (pit.x - r - .05, pit.y, -.35), (.1, 2 * r + .2, .7)), ('pw1', (pit.x + r + .05, pit.y, -.35), (.1, 2 * r + .2, .7)),
                     ('pw2', (pit.x, pit.y - r - .05, -.35), (2 * r, .1, .7)), ('pw3', (pit.x, pit.y + r + .05, -.35), (2 * r, .1, .7)),
                     ('pbot', (pit.x, pit.y, -.66), (2 * r, 2 * r, .05))):
        box(nm, c, s, P.EARTH, g, part=False)
    peg = mats.principled('peg', (.4, .25, .12), .8)
    for i, (x, y) in enumerate(plan_pts):
        lathe('peg%d' % i, [(.035, 0), (.035, .45), (0, .47)], peg, g, loc=(x, y, 0), segs=8, part=False)
    for i, (a_, b_) in enumerate(plan_lines):
        rod('str%d' % i, (*plan_pts[a_], .38), (*plan_pts[b_], .38), .008, P.THREAD, g)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=1)
    for v in bm.verts: v.co.x *= .9; v.co.y *= .6; v.co.z = max(0, v.co.z) * .35 + noise.noise(v.co * 3) * .05
    obj_from_bm('heap', bm, P.EARTH, g, loc=(pit.x + 2.0, pit.y - .3, 0), smooth=True)


def temple_plan(sh, mandapa_hw=4.8, mandapa_y=(-5.6, -14.6), antarala_hw=2):
    """Plan points and string lines for temple.build()'s footprint (sanctum square, antarala, mandapa)."""
    y0, y1 = mandapa_y
    pts = [(-sh, -sh), (sh, -sh), (sh, sh), (-sh, sh), (-mandapa_hw, y0), (mandapa_hw, y0), (mandapa_hw, y1), (-mandapa_hw, y1),
           (-antarala_hw, -sh), (antarala_hw, -sh), (antarala_hw, y0), (-antarala_hw, y0)]
    lines = [(0, 1), (1, 2), (2, 3), (3, 0), (4, 5), (5, 6), (6, 7), (7, 4), (8, 11), (9, 10)]
    return pts, lines


GRAINS = [(.92, .9, .82), (.85, .62, .25), (.06, .05, .05), (.35, .55, .18), (.78, .66, .4), (.9, .45, .2), (.55, .32, .2), (.95, .85, .55)]
GEMS = [((.8, .02, .05), 'ruby'), ((.05, .15, .8), 'sapphire'), ((.05, .6, .2), 'emerald'), ((.95, .95, .9), 'pearl'),
        ((.9, .7, .1), 'topaz'), ((.5, .1, .6), 'amethyst'), ((.85, .3, .3), 'coral')]
METALS = [((1, .76, .3), 1., .25), ((.95, .95, .95), 1., .2), ((.8, .4, .25), 1., .3), ((.45, .45, .47), 1., .5), ((.7, .7, .65), 1., .35)]


def casket(at, g='casket', S=.62, Hc=.2, n=5, seed=11):
    """The foundation casket (garbha-nyasa: Mayamata 12, copper, 9 or 25 cells) with its base at `at`.
    Returns (lid hinge empty, {kind: [cell contents]}, glow light). Key the hinge's rotation_euler x to open the lid
    (-105 deg = open), scale contents 0 -> 1 to fill a cell, the glow's energy for a pulse. The centre cell (gold)
    is kinds['metal'][0]."""
    P = mats.palette(); w = .012; C = Vector(at)
    box('cbase', (C.x, C.y, C.z + .01), (S, S, .02), P.COPPER, g, bevel=.004, part=False)
    for sx in (-1, 1):
        box('cwx%d' % sx, (C.x + sx * (S / 2 - w / 2), C.y, C.z + Hc / 2), (w, S, Hc), P.COPPER, g, bevel=.003, part=False)
        box('cwy%d' % sx, (C.x, C.y + sx * (S / 2 - w / 2), C.z + Hc / 2), (S, w, Hc), P.COPPER, g, bevel=.003, part=False)
    cell = (S - w) / n
    for i in range(1, n):
        box('cdx%d' % i, (C.x - S / 2 + w / 2 + i * cell, C.y, C.z + Hc * .45), (w * .7, S - w, Hc * .9), P.COPPER, g, part=False)
        box('cdy%d' % i, (C.x, C.y - S / 2 + w / 2 + i * cell, C.z + Hc * .45), (S - w, w * .7, Hc * .9), P.COPPER, g, part=False)
    hinge = bpy.data.objects.new('lidhinge', None); hinge.location = (C.x, C.y + S / 2, C.z + Hc); coll(g).objects.link(hinge)
    lid = box('lid', (0, -S / 2, .012), (S + .02, S + .02, .024), P.COPPER, g, bevel=.005, part=False); lid.parent = hinge
    knob = lathe('lidknob', [(0, 0), (.03, 0), (.04, .02), (.02, .05), (0, .06)], P.COPPER, g, loc=(0, -S / 2, .024), segs=16, part=False); knob.parent = hinge
    rnd = random.Random(seed)
    cells = [(i, j) for i in range(n) for j in range(n)]
    centre = (n // 2, n // 2); rest = [c for c in cells if c != centre]; rnd.shuffle(rest)
    order = (['metal'] + ['grain'] * 8 + ['gem'] * 7 + ['metal'] * 5 + ['earth'] * 4) if n == 5 else (['metal', 'grain', 'gem', 'grain', 'gem', 'metal', 'earth', 'grain', 'gem'])
    kinds = {}; gi = gm = mt = 0; k = cell / ((.62 - .012) / 5)     # contents scale with the cell
    for m_, ij in enumerate([centre] + rest):
        kind = order[m_]; i, j = ij
        cx = C.x - S / 2 + w / 2 + (i + .5) * cell; cy = C.y - S / 2 + w / 2 + (j + .5) * cell
        bm = bmesh.new()
        if kind == 'grain':
            col = GRAINS[gi % len(GRAINS)]; gi += 1; mat = mats.principled('grain%d' % gi, col, .6)
            for _ in range(260):
                r = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.0085 * k)
                vs = r['verts']; bmesh.ops.scale(bm, vec=(1, .55, .5), verts=vs)
                bmesh.ops.rotate(bm, verts=vs, cent=(0, 0, 0), matrix=Matrix.Rotation(rnd.uniform(0, 6.3), 3, 'Z') @ Matrix.Rotation(rnd.uniform(-.5, .5), 3, 'X'))
                bmesh.ops.translate(bm, vec=(rnd.uniform(-.05, .05) * k, rnd.uniform(-.05, .05) * k, (.006 + rnd.uniform(0, 1) ** 2 * .07) * k), verts=vs)
        elif kind == 'gem':
            col, nm = GEMS[gm % len(GEMS)]; gm += 1
            mat = mats.principled('gem_' + nm, col, .05, emit=col, estr=1.2, coat=1)
            if nm != 'pearl': mat.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .6
            for _ in range(9):
                r = bmesh.ops.create_icosphere(bm, subdivisions=1 if nm != 'pearl' else 2, radius=rnd.uniform(.016, .024) * k)
                bmesh.ops.translate(bm, vec=(rnd.uniform(-.035, .035) * k, rnd.uniform(-.035, .035) * k, (.02 + rnd.uniform(0, .03)) * k), verts=r['verts'])
        elif kind == 'metal':
            col, met, rg = METALS[mt % len(METALS)]; mt += 1; mat = mats.principled('metal%d' % mt, col, rg, met)
            for q in range(8):
                r = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.02 * k)
                for v in r['verts']: v.co *= 1 + .35 * noise.noise(v.co * 60 / k + Vector((mt, q, 0)))
                bmesh.ops.scale(bm, vec=(1.3, 1, .6), verts=r['verts'])
                bmesh.ops.translate(bm, vec=(rnd.uniform(-.028, .028) * k, rnd.uniform(-.028, .028) * k, .015 * k), verts=r['verts'])
        else:
            mat = P.EARTH if m_ % 2 else mats.principled('redearth', (.45, .18, .1), .95)
            r = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=8, radius=.058 * k)
            for v in r['verts']: v.co.z = max(0, v.co.z) * .9; v.co += v.co * .15 * noise.noise(v.co * 40 / k)
        o = obj_from_bm('fill_%s_%d' % (kind, m_), bm, mat, g, loc=(cx, cy, C.z + .005))
        kinds.setdefault(kind, []).append(o)
    gl = point_light('caskglow', C + Vector((0, 0, .35)), 0, (1, .7, .3), .3, g)
    return hinge, kinds, gl


def axis_line(base, g='axis', r=.03):
    """A glowing vertical line from base (scale z to grow it to a length) and a light to ride it. Returns (line, light)."""
    P = mats.palette()
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=r, radius2=r, depth=1)
    bmesh.ops.translate(bm, vec=(0, 0, .5), verts=bm.verts)
    ax = obj_from_bm('axis', bm, P.AXIS, g, loc=base); ax.visible_shadow = False
    L_ = point_light('axislight', base, 0, (1, .75, .35), .5, g)
    return ax, L_
