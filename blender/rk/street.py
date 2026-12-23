# rk/street.py: a small Indian town road at any hour, and a scooter to ride down it (first used by ad 162, the one-hand salute):
#   scooter(col)       the owner's Vespa-like GLB (mah.in, CC BY 4.0) repainted, nose along +Y, wheels on z = 0, with a working speedometer needle
#   helmet(col)        an open-face helmet on an empty: set its matrix from the head bone each frame
#   town()             road(), shrine_by_road(), wires(), houses and trees along +Y; the temple stands on the left (-X), where Indian traffic passes it
#   shrine_by_road()   the Nagara temple whitewashed with saffron bands, a garlanded porch, a bell and a flag; TB holds where it stands
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, macro as M, mandir, temple, lamps, props
from .core import K, F, FPS, box, lathe, coll
V = Vector; D2R = math.pi / 180
TB = dict(at=(-6.9, 17.0), yaw=46., k=.50)


# ------------------------------------------------------------------ the scooter
def scooter(col=(.030, .235, .215), L=1.78, g='scooter'):
    """The owner's GLB (one fused mesh), its pink paint turned to `col`, standing on z = 0 with its nose along +Y and the middle of its wheelbase at the origin."""
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(core.ROOT, 'assets/glb/vintage_pink_retro_scooter__classic_3d_model.glb')); new = [o for o in bpy.data.objects if o not in before]
    o = [q for q in new if q.type == 'MESH'][0]; mw = o.matrix_world.copy(); o.parent = None; o.data.transform(mw); o.matrix_world = Matrix(); [bpy.data.objects.remove(q) for q in new if q is not o]
    me = o.data; q = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', q); q = q.reshape(-1, 3); k = L / (q[:, 0].max() - q[:, 0].min()); q = np.stack([-q[:, 1], q[:, 0], q[:, 2] - q[:, 2].min()], -1) * k; me.vertices.foreach_set('co', q.ravel()); me.update()
    for c in list(o.users_collection): c.objects.unlink(o)
    coll(g).objects.link(o); o.name = 'scooter'
    m = o.material_slots[0].material; b = m.node_tree.nodes['Principled BSDF']; n = b.inputs['Base Color'].links[0].from_node
    while n.type != 'TEX_IMAGE': n = [i.links[0].from_node for i in n.inputs if i.links and i.type == 'RGBA'][0]
    im = n.image; a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(-1, 4); r_, g_, b_ = a[:, 0], a[:, 1], a[:, 2]
    pink = np.clip((np.minimum(r_ - g_, r_ - b_) - .05) / .10, 0, 1) * np.clip((b_ - g_ * .82) / .10, 0, 1); lum = r_ / max(.05, np.median(r_[pink > .9]) if (pink > .9).any() else .8); S = np.array(col) ** (1 / 2.2)
    a[:, :3] = a[:, :3] * (1 - pink[:, None]) + np.clip(S[None] * lum[:, None], 0, 1) * pink[:, None]; im2 = bpy.data.images.new('scooter_col', *im.size); im2.pixels.foreach_set(a.ravel()); im2.update(); im2.pack(); n.image = im2; print('SCOOTER paint', round(float((pink > .5).mean()), 3), 'size', q.max(0) - q.min(0))
    # a round speedometer on the headset, which the model leaves blank
    ch = mats.principled('chrome', (.80, .80, .82), .12, 1.); fc = mats.principled('dial', (.86, .83, .74), .35); ink = mats.principled('ink', (.02, .02, .025), .5); red = mats.principled('needle', (.75, .03, .02), .4); e = bpy.data.objects.new('speedo', None); coll(g).objects.link(e)
    P = [lathe('sp_r', [(.050, 0), (.054, .004), (.054, .016), (.049, .022), (.045, .018), (.045, .010)], ch, g, segs=64, part=False), lathe('sp_f', [(.046, 0), (.046, .011), (0, .0112)], fc, g, segs=64, part=False), lathe('sp_c', [(.005, .010), (.005, .017), (0, .018)], ink, g, segs=20, part=False)]
    for i in range(11): t = (-130 + 26 * i) * D2R; w = .0022 if i % 2 else .0034; c = box('sp_t', (.037 * math.sin(t), .037 * math.cos(t), .0118), (w, .010 if i % 2 == 0 else .006, .0012), ink, g, part=False); c.rotation_euler = (0, 0, -t); P.append(c)
    nd = box('sp_n', (0, 0, .014), (.0026, .066, .0014), red, g, part=False); nd.data.transform(Matrix.Translation((0, .016, 0))); nd.rotation_euler = (0, 0, 40 * D2R); P.append(nd)
    for p in P: p.parent = e
    return o, e, nd, q


# ------------------------------------------------------------------ the road in the morning
def road(L=140):
    AS = mats.pbr_mat('asphalt', 'Asphalt026C' if os.path.isdir(os.path.join(core.ROOT, 'assets/bl/tex/Asphalt026C')) else 'Ground054', .30, (.80, .76, .72), 1.6, .8, var=.25); DI = mats.pbr_mat('dirt', 'Ground054', .35, (1., .80, .62), 1., 1., var=.2); W = mats.pbr_mat('kerb', 'PaintedPlaster017', .8, (.92, .90, .84), 1., 1., var=.2); BK = mats.pbr_mat('kerbk', 'PaintedPlaster017', .8, (.06, .06, .065), 1., 1.)
    box('gr', (0, L / 2 - 20, -.08), (90, L, .1), DI, 'road', part=False); box('rd', (.9, L / 2 - 20, -.05), (6.4, L, .1), AS, 'road', part=False)
    for i in range(int(L / 3)): box('ln', (.9, -18 + 3 * i, .0015), (.11, 1.5, .004), W, 'road', part=False)
    for i in range(int(L / .9)): box('kb', (-2.52, -18 + .9 * i, .03), (.22, .88, .20), W if i % 2 else BK, 'road', bevel=.015, part=False)
    n = 700; r = np.random.RandomState(4); v = M.petal_mesh(.09, .03, .2, .2, 4, 3); S = M.Swarm('litter', *v, n, M.col_mat('lit', .7, .1), 'road', np.array([[.40, .22, .05], [.22, .20, .05], [.50, .30, .08]])[r.randint(0, 3, n)]); S.put(np.stack([np.where(r.rand(n) < .6, r.uniform(-4.5, -1.6, n), r.uniform(-1.6, 4.5, n)), r.uniform(-6, 40, n), 0 * r.rand(n) + .012], -1), np.stack([r.rand(n) * .5, r.rand(n) * .5, r.rand(n) * 6.28], -1), .5 + r.rand(n))
def tree(x, y, h=6.5, R=2.6, seed=1, n=6500, cols=((.055, .15, .020), (.10, .22, .030), (.17, .28, .045)), ls=1.):
    BK = mats.MATS.get('bark') or mats.pbr_mat('bark', 'Rock030', .9, (.34, .22, .14), 1., 1.6); r = np.random.RandomState(seed); base = V((x, y, 0)); top = V((x + r.uniform(-.4, .4), y + r.uniform(-.4, .4), h * .55))
    M.tube('trunk', np.array([base + (top - base) * u + V((.12 * math.sin(u * 5 + seed), .1 * math.cos(u * 4 + seed), 0)) for u in np.linspace(0, 1, 9)]), .24, BK, 'trees', radii=np.linspace(.30, .16, 9)); C = []
    for i in range(7): a = i * 2.4 + seed; e = top + V((math.cos(a) * R * .62, math.sin(a) * R * .62, h * (.10 + .30 * r.rand()))); C.append(e); M.tube('limb', np.array([top + (e - top) * u + V((0, 0, .25 * math.sin(u * 3.1))) for u in np.linspace(0, 1, 6)]), .08, BK, 'trees', radii=np.linspace(.13, .035, 6))
    C.append(top + V((0, 0, h * .38))); C = np.array(C); i = r.randint(0, len(C), n); d = r.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; P = C[i] + d * (r.rand(n) ** .4)[:, None] * np.array([R * .55, R * .55, R * .42]); col = np.array(cols)[r.choice(len(cols), n, p=[.4, .4, .2])] * (.6 + .6 * r.rand(n))[:, None]
    S = M.Swarm('leaf', *M.petal_mesh(.20, .055, .3, .2, 3, 2), n, mats.MATS.get('leafm') or M.col_mat('leafm', .5, .25, noise=.1), 'trees', col); S.put(P, r.rand(n, 3) * 6.28, ls * (.7 + .7 * r.rand(n)))
def house(x, y, w, d, h, col, side=1, seed=0):
    """A plain town house whose front faces the road; side = 1: it stands on the right."""
    r = random.Random(seed); m = mats.pbr_mat('hs%d' % seed, 'PaintedPlaster017', .45, col, 1., .9, var=.22); T = mats.pbr_mat('hst%d' % seed, 'PaintedPlaster017', .5, tuple(min(1, c * .5 + .5) for c in col), 1., .6); D = mats.principled('hd%d' % seed, r.choice(((.02, .13, .20), (.12, .05, .025), (.03, .14, .07))), .5); fx = x - side * w / 2
    box('hb', (x, y, h / 2), (w, d, h), m, 'town', part=False); box('hp', (x, y, h + .25), (w + .2, d + .1, .12), T, 'town', bevel=.02, part=False); box('hp2', (fx, y, h + .55), (.12, d, .55), m, 'town', part=False)
    for f in range(int(h // 3)):
        z = 3 * f; box('slab', (fx - side * .35, y, z + 2.85), (.9, d + .06, .12), T, 'town', bevel=.02, part=False)
        for i in range(int(d // 1.7)):
            yy = y - d / 2 + .95 + 1.7 * i; dr = f == 0 and i % 2 == 0; H = 2.1 if dr else 1.2; zc = z + (H / 2 + .05 if dr else 1.55); box('wf', (fx, yy, zc), (.10, 1.06, H + .16), T, 'town', bevel=.02, part=False); box('wd', (fx - side * .03, yy, zc), (.10, .86, H), D, 'town', part=False); box('wb', (fx - side * .08, yy, zc), (.04, .05, H), T, 'town', part=False)
        if f: [lathe('rl', [(.014, 0), (.014, .85)], D, 'town', loc=(fx - side * .76, y - d / 2 + .16 * i, z - .09), segs=6, part=False) for i in range(int(d / .16))]; box('rt', (fx - side * .76, y, z + .78), (.05, d, .05), D, 'town', part=False)
def wires(ys=(3, 17, 31, 47, 63), x=4.75):
    P = mats.principled('pole', (.30, .29, .28), .85); W = mats.principled('wire', (.012, .012, .014), .6); [lathe('pl', [(.11, 0), (.07, 7.2), (0, 7.2)], P, 'town', loc=(x, y, 0), segs=14, part=False) for y in ys]; [box('arm', (x, y, z), (1.3, .08, .08), P, 'town', part=False) for y in ys for z in (6.4, 6.9)]
    for a, b in zip(ys, ys[1:]):
        for dx in (-.55, -.15, .5): M.tube('wr', np.array([(x + dx, a + (b - a) * u, 6.95 - .55 * 4 * u * (1 - u)) for u in np.linspace(0, 1, 14)]), .012, W, 'town', segs=5)
def shrine_by_road(at=None, yaw=None, k=None):
    """The Nagara temple, whitewashed, its courses picked out in saffron, scaled to a town temple and turned to the road. Returns (root, door position)."""
    at, yaw, k = at or TB['at'], TB['yaw'] if yaw is None else yaw, k or TB['k']; P = mats.palette(); P['SAND'] = mats.pbr_mat('lime', 'PaintedPlaster017', .55, (1.0, .92, .78), 1., 1.1, var=.16); P['SAND_P'] = mats.pbr_mat('geru', 'PaintedPlaster017', .55, (.98, .38, .085), 1., 1.0, var=.16); P['GRAN'] = mats.pbr_mat('tflo', 'Tiles144', .7, (.80, .74, .66), .8, .6); P['INNER'] = mats.pbr_mat('tinn', 'PaintedPlaster017', .5, (.95, .50, .20), 1., .8)
    P['SAFFRON'] = mats.principled('flagc', (.80, .13, .008), .8)
    before = set(bpy.data.objects); tp = temple.build(mandapa_on=False); y0 = -temple.SH - temple.ANTARALA_L
    for o in [q for q in bpy.data.objects if q not in before and q.name.startswith(('jag', 'step'))]: bpy.data.objects.remove(o)
    for i, (dz, inset) in enumerate(((.35, 0), (.35, .3), (.3, .6))): z0 = (0, .35, .70)[i]; box('jag%d' % i, (0, (y0 - 3.2 + 6.0) / 2, z0 + dz / 2), (13. - 2 * inset, 6.0 - y0 + 3.2 - 2 * inset, dz), P.SAND_P if i == 1 else P.SAND, bevel=.05)
    for i in range(5): box('step%d' % i, (0, y0 - 3.2 - .3 * (4 - i) - .3, (i + .5) * .2), (3.6, .6 + .6 * (4 - i), .2), P.SAND_P if i % 2 else P.SAND, bevel=.02)
    for q in [q for q in bpy.data.objects if q.name.startswith('bam')]: q.data.materials[0] = P.SAND
    if 'shukdisc' in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects['shukdisc'])
    a = np.arange(16) * 2 * np.pi / 16; R = M.Swarm('ros', *M.petal_mesh(.78, .20, .4, .1, 6, 4), 16, P.SAND_P, 'temple'); R.put(np.stack([.16 * np.cos(a), 0 * a - temple.SH - 1.58, temple.WALL_TOP + 2.0 + .16 * np.sin(a)], -1), np.stack([0 * a + math.pi / 2, -a, 0 * a], -1)); q = lathe('rosc', [(.26, 0), (.22, .12), (0, .17)], P.BRASS, 'temple', loc=(0, -temple.SH - 1.60, temple.WALL_TOP + 2.0), segs=32, part=False); q.rotation_euler = (math.pi / 2, 0, 0)
    for sx in (-1, 1): temple.pillar('pp%d' % sx, sx * 1.75, y0 - 2.2, 4.0, temple.PL + .1, P.SAND)
    box('porch', (0, y0 - 1.1, temple.PL + 4.75), (5.2, 3.4, .35), P.SAND_P, bevel=.06); [box('pr%d' % i, (0, y0 - 1.1, temple.PL + 5.1 + .42 * i), (4.6 - 1.1 * i, 3.0 - .7 * i, .42), P.SAND, bevel=.05) for i in range(4)]; lathe('pkal', [(0, 0), (.2, 0), (.34, .25), (.26, .5), (.1, .6), (.06, .95), (0, 1.0)], P.BRASS, loc=(0, y0 - 1.1, temple.PL + 6.8), segs=24)
    fl, po = bpy.data.objects['flag'], bpy.data.objects['flagpole']; po.location = (1.5, -1.3, tp['top'] - 1); po.scale = (2.2, 2.2, 2.0); fl.location = (1.5 + 1.5, -1.3, tp['top'] + 4.6); fl.scale = (1.9, 1, 2.1)
    G = mandir.Garlands('garland'); yf = y0 - 2.75
    for i in range(6): G.string((-2.5 + 1.0 * i - .0, yf, 5.55), (-1.5 + 1.0 * i, yf, 5.55), .42, .10) if i < 5 else None
    for i in range(6): G.string((-2.5 + 1.0 * i, yf, 5.55), (-2.5 + 1.0 * i, yf, 4.25 if 0 < i < 5 else 2.4), 0, .10, ('orange', 'gold', 'white'), 3)
    G.done(); BR = P.BRASS; lathe('bell', [(.30, 0), (.27, .06), (.20, .22), (.17, .40), (.08, .50), (.03, .54), (.03, .60), (0, .60)], BR, 'garland', loc=(0, y0 - 2.2, 3.75), segs=40, part=False); lathe('bch', [(.02, 0), (.02, 1.2)], BR, 'garland', loc=(0, y0 - 2.2, 4.3), segs=8, part=False)
    god = lathe('god', [(.55, 0), (.60, .4), (.55, 1.3), (.35, 1.7), (.33, 2.2), (.22, 2.6), (0, 2.8)], mats.emit_mat('godm', (1, .50, .13), 3.2), 'garland', loc=(0, .9, temple.FL + .4), segs=32, part=False)
    e = bpy.data.objects.new('troot', None); coll('temple').objects.link(e); L = [core.point_light('sl%d' % i, p, en, (1, .55, .20), .4, 'garland') for i, (p, en) in enumerate((((0, -1.6, 3.4), 420), ((0, y0 + .8, 3.6), 210), ((0, y0 - 1.6, 4.6), 160)))]
    for o in [q for q in bpy.data.objects if q not in before and q is not e and q.parent is None]: o.parent = e
    e.scale = (k,) * 3; e.rotation_euler = (0, 0, yaw * D2R); e.location = (*at, 0); [setattr(l.data, 'energy', l.data.energy * k * k) for l in L]; return e
def town():
    road(); shrine_by_road(); wires(); H = ((8.4, 4., 5., 6., 3.4, (.98, .72, .30)), (8.6, 11.2, 5., 7., 6.4, (.42, .66, .74)), (8.4, 19., 5., 7., 3.6, (.95, .55, .45)), (8.8, 27.5, 5., 8., 6.4, (.96, .84, .52)), (8.4, 36.5, 5., 8., 6.4, (.55, .74, .58)), (8.6, 46., 5., 9., 3.6, (.95, .66, .36)))
    for i, (x, y, w, d, h, c) in enumerate(H): house(x, y, w, d, h, c, 1, i)
    for i, (x, y, w, d, h, c) in enumerate(((-7.6, 31.5, 5., 8., 3.6, (.44, .64, .76)), (-7.6, 37.5, 5., 8., 6.4, (.96, .74, .42)), (-7.4, 47., 5., 9., 3.6, (.92, .56, .50)), (-8.2, 1.5, 5., 6., 3.4, (.60, .76, .62)), (-22., 27., 6., 9., 6.4, (.95, .66, .40)), (-15.5, 33., 6., 8., 3.6, (.52, .66, .78)))): house(x, y, w, d, h, c, -1, 20 + i)
    for i, (x, y, h, R) in enumerate(((-4.4, 29.5, 6.2, 2.6), (5.6, 9.0, 5.2, 1.9), (-5.6, 4.2, 4.6, 1.6), (5.4, 32., 7., 2.8), (-4.2, 43., 7., 2.8), (-5.0, 60., 9., 4.), (6.4, 62., 9., 4.), (-2.0, 82., 10., 4.6), (4.6, 86., 10., 4.6), (-13.5, 26., 8., 3.4), (-17., 21., 7., 3.2), (-19., 32., 9., 4.), (-17., 11., 8., 3.6), (-22., 3., 9., 4.2), (-25., 15., 9., 4.4), (-13., 5., 6., 2.6), (-27., 25., 10., 4.6))): tree(x, y, h, R, i + 1)


# ------------------------------------------------------------------ the rider's helmet
def helmet(col=(.86, .84, .78), stripe=(.80, .16, .02)):
    """An open-face scooter helmet; its frame is the head bone's, set each frame by ride()."""
    e = bpy.data.objects.new('helmet', None); coll('rider').objects.link(e); m = mats.principled('helm', col, .22, coat=.6); n_ = M.NT(m); x_ = n_('SeparateXYZ', Vector=n_('TexCoord').outputs['Object']).outputs['X']; n_.l(n_.mix(n_.rng(n_.m('ABSOLUTE', x_), .0195, .0205, 1., 0.), (*col, 1), (*stripe, 1)), n_.p.inputs['Base Color']); k = mats.principled('helmk', (.015, .015, .017), .6)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=1.); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.62 or (v.co.z < .22 and v.co.y < -.30)], context='VERTS'); bmesh.ops.scale(bm, vec=(.122, .146, .132), verts=bm.verts); o = core.obj_from_bm('hshell', bm, m, 'rider', smooth=True)
    q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .014; q.offset = 1; o.parent = e; rim = [v for v in ()]
    a = np.linspace(-1.02, 1.02, 30); br = M.tube('hbrim', np.stack([.128 * np.sin(a) * 1.0, -.150 * np.cos(a) + .004, 0 * a + .030 + .006 * np.cos(a)], -1), .0075, k, 'rider'); br.parent = e
    for sg in (-1, 1): st = M.tube('hstr', np.array([(sg * .116, -.012, -.055), (sg * .100, -.040, -.110), (sg * .055, -.070, -.150), (0, -.082, -.158)]), .0055, k, 'rider'); st.parent = e
    return e
