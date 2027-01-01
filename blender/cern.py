# cern.py: "Why does the world's biggest particle physics lab have a statue of SHIVA?" (ad 167). One unbroken flight: the courtyard at CERN at
# twilight, through his ring, 100 m down, along the tunnel, into the beam, over the 27 km ring, into the collision; its sparks become his ring of
# fire; four hands, the lifted foot, the museum's bronze, the dance; and home. Kits: rk/nataraja.py, rk/collider.py, rk/yatra.py (Flight, Sprites).
#   Blender -b --factory-startup -P blender/cern.py -- --stills=0,8 --pct=35 | --frames=0:44 --spp=16 | --track
# Times: out/cern_bl/tl.json (node tools/bl_tl.mjs cern). Sets: courtyard, shaft, tunnel are one place; pipe z -500, map z -2000, collision z 1000.
import sys, os, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from mathutils import Vector as V
from rk import core, mats, macro as M, titan, nataraja as NT_, collider as C
from rk.yatra import Flight, Sprites
from rk.kailash import grid, fbm, ridge
A = core.A; T = core.load_tl('out/cern_bl/tl.json'); ss = titan.s3; P_ = mats.principled; a3 = lambda *a: np.array(a, float)
win = lambda t, a, b, i=.4, o=.4: float(ss((t - a) / i) * (1 - ss((t - b + o) / o)))
sc = core.setup(T['CARD'] + .5, spp=16, pct=100, look='AgX - Punchy', quality=93); R = np.random.RandomState(167)
BZ, H2 = 1.15, 2.; H1 = 13.; O = a3(0, 0, 1000); TY = 3.3


# ------------------------------------------------------------------ the sky, and what the bronze reflects
def world():
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = M.NT(w); bg = n.N['Background']; d = n('TexCoord').outputs['Generated']; x = n('SeparateXYZ', Vector=d); z, y = x.outputs[2], x.outputs[1]
    val = lambda k, v: (lambda q: (setattr(q, 'name', k), setattr(q.outputs[0], 'default_value', v), q.outputs[0])[2])(n('Value'))
    sky = n.ramp(n.rng(z, -.02, .9, 0., 1., False), [(0., (1.05, .40, .13)), (.055, (.95, .29, .17)), (.13, (.52, .19, .25)), (.26, (.17, .115, .27)), (.45, (.050, .070, .20)), (.75, (.018, .034, .115)), (1., (.010, .020, .075))]); cool = n.ramp(n.rng(z, -.02, .7, 0., 1., False), [(0., (.20, .17, .30)), (.3, (.07, .085, .22)), (1., (.012, .024, .085))]); sky = n.mix(n.rng(n.m('MULTIPLY', y, val('way', 1.)), -.6, .75), cool, sky)
    mp = n('Mapping', Vector=d, Scale=(1.3, 1.3, 7.)); c = n('TexNoise', Scale=2.1, Detail=7., Vector=mp.outputs[0]).outputs[0]; k = n.m('MULTIPLY', n.rng(c, .50, .72), n.m('MULTIPLY', n.rng(z, .02, .10), n.rng(z, .62, .22))); sky = n.mix(n.m('MULTIPLY', k, .62), sky, n.mix(n.rng(z, .05, .42), (1.15, .42, .22), (.30, .15, .26)))
    vo = n('TexVoronoi', Scale=170., Vector=d); st = n.m('MULTIPLY', n.rng(vo.outputs['Distance'], .085, .02), n.m('POWER', n('SeparateColor', Color=vo.outputs['Color']).outputs[0], 5.)); st = n.m('MULTIPLY', st, n.m('MULTIPLY', n.rng(z, .25, .6), 2.6)); sky = n.mix(1., sky, n('CombineColor', Red=st, Green=st, Blue=st).outputs[0], 'ADD')
    env = n.ramp(n.m('ADD', n.m('MULTIPLY', z, .5), .5), [(0, (.13, .040, .014)), (.45, (.055, .022, .018)), (.55, (.022, .030, .070)), (.8, (.10, .12, .2)), (1, (.42, .36, .32))]); cos = val('cos', 0.); lp = n('LightPath').outputs['Is Camera Ray']; n.l(n.mix(cos, sky, env), bg.inputs[0])
    n.l(n.m('MULTIPLY', val('k', 1.), n.m('SUBTRACT', 1., n.m('MULTIPLY', lp, cos))), bg.inputs[1]); return w.node_tree.nodes
W = world()


# ------------------------------------------------------------------ the courtyard between the two office buildings
def leafy(name, blobs, n, size, cols, g='yard', seed=1):
    """Leaves as little quads filling ellipsoids (x, y, z, rx, ry, rz)."""
    r = np.random.RandomState(seed); b = np.array(blobs, float); w = b[:, 3] * b[:, 4] + b[:, 5] ** 2; i = r.choice(len(b), n, p=w / w.sum()); d = r.randn(n, 3); d /= np.linalg.norm(d, axis=1, keepdims=True); q = b[i, :3] + d * b[i, 3:] * (.62 + .42 * r.rand(n, 1)) * (1 + .22 * np.sin(d[:, :1] * 7 + i[:, None]) * np.cos(d[:, 2:] * 6)); m = P_(name, cols[0], .7); k = M.NT(m); at = k('Attribute'); at.attribute_name = 'col'; k.l(at.outputs['Color'], k.p.inputs['Base Color']); c = np.array(cols)[r.randint(0, len(cols), n)] * (.55 + .7 * r.rand(n, 1)); s = M.Swarm(name, [(-.5, 0, 0), (.5, 0, 0), (.5, 0, 1), (-.5, 0, 1)], [(0, 1, 2, 3)], n, m, g, c, smooth=False); s.put(q, r.rand(n, 3) * 6.28, size * (.6 + .8 * r.rand(n))); return s
def yard():
    g = 'yard'; gr = P_('gravel', (.3, .29, .28), .95); n = M.NT(gr); p = n('NewGeometry').outputs['Position']; v = n('TexVoronoi', Scale=26., Vector=p); f = n('TexNoise', Scale=1.2, Detail=4., Vector=p).outputs[0]; n.l(n.mix(n.rng(f, .3, .7), n.mix(.55, (.34, .32, .31), v.outputs['Color'], 'MULTIPLY'), (.40, .385, .37)), n.p.inputs['Base Color']); n.l(n.bump(n.m('SUBTRACT', 1., v.outputs['Distance']), .9, .02), n.p.inputs['Normal'])
    bm = bmesh.new(); [bmesh.ops.translate(bm, vec=(0, y, 0), verts=bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1)['verts']) for y in (0,)]; bmesh.ops.scale(bm, vec=(4.6, 14., 1), verts=bm.verts); core.obj_from_bm('path', bm, gr, g, loc=(0, -12.2, .012))
    la = P_('lawn', (.05, .11, .03), .95); n = M.NT(la); p = n('NewGeometry').outputs['Position']; f = n('TexNoise', Scale=1.5, Detail=9., Vector=p).outputs[0]; n.l(n.mix(n.rng(f, .35, .65), (.050, .120, .030), (.130, .230, .062)), n.p.inputs['Base Color']); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=220); core.obj_from_bm('lawn', bm, la, g)
    N_ = 26000; q = np.c_[R.uniform(-7, 7, N_), R.uniform(1.7, 13, N_), np.zeros(N_)]; m = P_('blade', (.07, .15, .035), .7); k = M.NT(m); at = k('Attribute'); at.attribute_name = 'col'; k.l(at.outputs['Color'], k.p.inputs['Base Color']); s = M.Swarm('blades', [(-.006, 0, 0), (.006, 0, 0), (.0, .02, .075)], [(0, 1, 2)], N_, m, g, np.array((.07, .15, .035)) * (.5 + R.rand(N_, 1)), shadow=False, smooth=False); s.put(q, np.c_[R.randn(N_, 2) * .3, R.rand(N_) * 6.28], .6 + .9 * R.rand(N_))
    # the plinth: black granite in steps, the engraved plate
    bg = P_('granite', (.010, .010, .012), .16, 0., coat=.4); n = M.NT(bg); z = n('TexVoronoi', Scale=190., Vector=n('TexCoord').outputs['Object']); n.l(n.mix(n.rng(n('SeparateColor', Color=z.outputs['Color']).outputs[0], .86, .98), (.007, .007, .009), (.10, .10, .115)), n.p.inputs['Base Color'])
    for i, (w, h, z) in enumerate(((2.10, .10, .05), (1.86, .16, .18), (1.46, .56, .54), (1.62, .07, .855), (1.74, .10, .94))): core.box('pl%d' % i, (0, 0, z), (w, w, h), bg, g, bevel=.012, part=False)
    br = P_('brass', (.40, .235, .075), .42, .9); core.box('pb0', (0, 0, 1.03), (1.18, 1.18, .08), br, g, bevel=.012, part=False); core.box('pb1', (0, 0, 1.11), (1.00, 1.00, .08), br, g, bevel=.012, part=False)
    pm = P_('plaque', (.6, .6, .6), .38, .55); n = M.NT(pm); im = n('TexImage'); im.image = bpy.data.images.load(os.path.join(core.ROOT, 'assets/nataraja/plaque.png')); n.l(im.outputs[0], n.p.inputs['Base Color']); me = bpy.data.meshes.new('plaque'); me.from_pydata([(-.62, 0, -.215), (.62, 0, -.215), (.62, 0, .215), (-.62, 0, .215)], [], [(0, 1, 2, 3)]); me.uv_layers.new().data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); me.materials.append(pm); M.link(bpy.data.objects.new('plaque', me), g).location = (0, -.7345, .545)
    # the offices: pale stone in courses, long windows, some still lit
    wl = P_('clad', (.55, .54, .52), .7); n = M.NT(wl); p = n('SeparateXYZ', Vector=n('NewGeometry').outputs['Position']); j = n.m('MAXIMUM', n.rng(n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', n.m('DIVIDE', p.outputs[2], .62)), .5)), .47, .485), n.rng(n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', n.m('DIVIDE', p.outputs[1], 1.9)), .5)), .488, .495)); f = n('TexNoise', Scale=.6, Detail=6., Vector=n('NewGeometry').outputs['Position']).outputs[0]; n.l(n.mix(j, n.mix(f, (.44, .43, .42), (.62, .61, .585)), (.12, .12, .12)), n.p.inputs['Base Color'])
    gl = P_('glass', (.012, .016, .022), .08); fr = P_('frame', (.045, .05, .058), .4, .5); lit = [P_('lit%d' % i, (.02, .02, .02), .3, 0., c, k) for i, (c, k) in enumerate((((1., .56, .22), 1.9), ((1., .68, .36), 1.3), ((1., .80, .58), .9)))]; bl = P_('blind', (.20, .205, .21), .6); V8 = [(a, b, c) for a in (-.5, .5) for b in (-.5, .5) for c in (-.5, .5)]; FC = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; X = {k: [] for k in ('g', 'f', 'b', 0, 1, 2)}
    for sx, x0, y0, y1, nf in ((-1, 6.9, -26, 26, 4), (1, 6.5, -26, 22, 5)):
        h = nf * 3.35 + .8; core.box('off%d' % sx, (sx * (x0 + 6), (y0 + y1) / 2, h / 2), (12, y1 - y0, h), wl, g, part=False); core.box('cap%d' % sx, (sx * (x0 + 6), (y0 + y1) / 2, h + .12), (12.5, y1 - y0 + .5, .24), fr, g, part=False)
        for fl in range(nf):
            for yk, y in enumerate(np.arange(y0 + 1.9, y1 - 1.6, 3.8)):
                z = 1.0 + fl * 3.35 + .95; k = R.rand() * (.72 if y > 4 else 1.); w = 3.0; X['f'].append((sx * (x0 - .02), y, z, .10, w + .16, 2.0)); on = k < .22; X[R.randint(0, 3) if on else 'g'].append((sx * (x0 - .055), y, z, .06, w, 1.84)); [X['f'].append((sx * (x0 - .10), y + d, z, .05, .07, 1.9)) for d in (-w / 2, -w / 6, w / 6, w / 2)]; X['f'].append((sx * (x0 - .10), y, z - .30, .05, w, .06))
                if k > .55 or (on and k < .10): c = R.uniform(.3, 1.); [X['b'].append((sx * (x0 - .105), y, z + .92 - q * .075, .035, w * .98, .05)) for q in range(int(c * 22))]
        for y in np.arange(y0, y1 + .1, (y1 - y0) / 7): X['f'].append((sx * (x0 - .06), y, h / 2, .12, .16, h))
    for k, m in (('g', gl), ('f', fr), ('b', bl), (0, lit[0]), (1, lit[1]), (2, lit[2])): q = np.array(X[k]); M.Swarm('win%s' % k, V8, FC, len(q), m, g, smooth=False).put(q[:, :3], np.zeros((len(q), 3)), q[:, 3:])
    B = []; bk = P_('bark', (.07, .05, .035), .9)
    for i in range(26): x, y, h = R.uniform(-24, 24), R.uniform(30, 48), R.uniform(5.5, 10.5); (x := x + (7 if x > 0 else -7) * (abs(x) < 3)); [B.append((x + R.randn() * h * .13, y + R.randn() * h * .13, h * (.50 + .16 * j), h * .20, h * .20, h * .17)) for j in range(4)]; core.rod('trunk%d' % i, (x, y, 0), (x, y, h * .5), .10, bk, g)
    leafy('trees', B, 60000, .16, [(.030, .055, .018), (.045, .075, .022), (.022, .042, .020)], seed=2); H_ = [(sd * (5.3 + R.rand() * .5), y, .42, .6, .9, .55) for sd in (-1, 1) for y in np.arange(-24, -4.5, 1.7)]; leafy('hedge', H_, 26000, .07, [(.035, .075, .025), (.055, .095, .03), (.07, .055, .12)], seed=5)
    for sx in (-1, 1):
        for y in (-13, -8, -3.4, 1.2): x = sx * 4.5; core.lathe('bol', [(.075, 0), (.075, .82), (.0, .86)], fr, g, loc=(x, y, 0), segs=16, part=False); core.lathe('bolg', [(.078, .60), (.080, .62), (.080, .76), (.078, .78)], lit[1], g, loc=(x, y, 0), segs=16, part=False); core.point_light('bl', (x - sx * .25, y, .7), 9, (1., .72, .40), .1, g)
    xx, yy = np.meshgrid(np.linspace(-900, 900, 420), np.linspace(420, 760, 60)); zz = ss((yy - 420) / 240) * (34 + 46 * ridge(xx * .0042 + 3, yy * .004, 5, 12) + 16 * np.cos(xx * .003)); jm = P_('jura', (.030, .034, .060), 1.); jm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (.10, .07, .13, 1); jm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .55; grid('jura', xx, yy, zz - 8, jm, g)
    s2 = NT_.Nataraja(g, H2, (0, 0, BZ), 'nat2'); L = {}
    L['fl'] = M.spot('floodl', (-1.75, -2.5, .12), (-.1, 0, 2.35), 205, (1., .66, .30), 46, .7, .12, g); L['fr'] = M.spot('floodr', (1.75, -2.5, .12), (.1, 0, 2.35), 165, (1., .70, .36), 46, .7, .12, g); L['bk'] = M.area('ybk', (1.8, 3.4, 4.2), (0, 0, 2.4), 1.6, 55, (.45, .60, 1.), g); L['pq'] = M.area('ypq', (0, -2.9, 2.3), (0, -.7, .5), .8, 16, (1., .82, .6), g)
    for sx in (-1, 1): core.box('flood%d' % sx, (sx * 1.8, -2.62, .07), (.26, .16, .14), fr, g, part=False)
    return s2, L


# ------------------------------------------------------------------ space, where he dances
def dome():
    m = P_('space', (0, 0, 0)); n = M.NT(m); n.N.remove(n.p); d = n('TexCoord').outputs['Object']; w = n('TexNoise', Scale=1.4, Detail=3., Vector=d); q = n('VectorMath', dict(operation='ADD')); n.l(d, q.inputs[0]); sc_ = n('VectorMath', dict(operation='SCALE')); n.l(w.outputs['Color'], sc_.inputs[0]); sc_.inputs['Scale'].default_value = .9; n.l(sc_.outputs[0], q.inputs[1]); f = n('TexNoise', Scale=2.0, Detail=9., Roughness=.60, Vector=q.outputs[0]).outputs[0]; f2 = n('TexNoise', Scale=1.1, Detail=6., Vector=q.outputs[0]).outputs[0]
    neb = n.mix(n.rng(f2, .36, .64), (.012, .030, .120), (.160, .030, .070)); neb = n.mix(n.rng(n.m('MULTIPLY', f, f2), .26, .42), neb, (.55, .20, .06)); neb = n.mix(1., neb, n.ramp(n.rng(f, .40, .74), [(0., (.020, .022, .040)), (.45, (.35, .35, .35)), (1., (1.5, 1.4, 1.35))]), 'MULTIPLY'); vo = n('TexVoronoi', Scale=95., Vector=d); st = n.m('MULTIPLY', n.rng(vo.outputs['Distance'], .10, .02), n.m('MULTIPLY', n.m('POWER', n('SeparateColor', Color=vo.outputs['Color']).outputs[0], 4.), 2.2)); c = n.mix(1., neb, n('CombineColor', Red=st, Green=st, Blue=st).outputs[0], 'ADD'); e = n('Emission'); n.l(c, e.inputs[0]); k = n('Value'); k.name = 'k'; n.l(k.outputs[0], e.inputs[1]); n.l(e.outputs[0], n.out.inputs['Surface'])
    v, f = titan.ico(4); me = bpy.data.meshes.new('space'); me.from_pydata(v.tolist(), [], [tuple(x) for x in f]); titan.smooth(me); me.materials.append(m); o = M.link(bpy.data.objects.new('space', me), 'cos'); o.location = O; o.scale = (420,) * 3; o.visible_shadow = False; return m, o


t0 = time.time(); N2, YL = yard(); C.Shaft('under', (0, TY), 0., -98.25); TN = C.Tunnel('under', (0, TY, -100)); PP = C.Pipe('pipe', (0, 0, -500)); MP = C.RingMap('map', (0, 0, -2000)); DT = C.Detector('det', O)
SP, SPo = dome(); N1 = NT_.Nataraja('cos', H1, O - H1 * a3(0, .03, .545), 'nat1'); RF = NT_.Flames('ringfire', 3 * len(N1.tips), 'cos'); RF2 = NT_.Flames('ringfire2', 3 * len(N2.tips), 'yard'); YL['fire'] = core.point_light('yfire', (0, -.9, 3.3), 0, (1., .45, .12), .5, 'yard'); HF = NT_.Flames('handfire', 6, 'cos', 1.5)
KEY = M.area('key', O + (-12, -14, 12), O, 8, 1, (1, .72, .42), 'cos'); RIM = M.area('rim', O + (12, 10, 9), O + (0, 0, 1), 8, 1, (.42, .6, 1.), 'cos'); LOW = M.area('low', O + (0, -10, -10), O, 6, 1, (1, .35, .1), 'cos'); FL = core.point_light('firel', tuple(N1.at('fire', (0, -.06, .06))), 1, (1., .45, .12), .5, 'cos'); PL = core.point_light('palml', tuple(N1.at('palm', (-.03, -.12, .02))), 1, (1., .72, .38), .4, 'cos')
TK = [C.Tracks('trA', 'hit', O, 300, 1, 12.6, .021, 11., (1.92, 2.5), .75), C.Tracks('trB', 'hit', O, 200, 2, 11., .022, 34., (.50, .85), .5, [(1., .62, .16), (1., .80, .42), (1., .42, .08)]), C.Tracks('trC', 'hit', O, 200, 3, 11., .022, 34., (.40, .70), .5, [(.35, .68, 1.), (.60, .85, 1.), (.4, 1., .9)]), C.Tracks('trD', 'hit', O, 220, 4, 11., .022, 30., (.45, .95), .5), C.Tracks('trE', 'hit', O, 260, 5, 10., .024, 26., (.55, 1.0), .3, [(1., .50, .10), (1., .32, .05), (1., .72, .30)])]; HITS = [T['HIT'], T['CRE'], T['AGAIN'], T['AGAIN'] + .62, T['LOOK'] - .18]; BN = Sprites('bunches', 500, 'hit', 2.0, .5)
SW = Sprites('swirl', 900, 'cos', 2.2, .6); ST = Sprites('stars', 1500, 'cos', 2.4, .8); GX = Sprites('galaxy', 1600, 'cos', 2.2, .4); EM = Sprites('ember', 260, 'cos', 2.2, .5); GL = Sprites('halo', 2, 'cos', 2.6, .0); print('BUILT %.1fs' % (time.time() - t0), flush=True)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.sensor_width = 36; cam.data.clip_start = .02; cam.data.clip_end = 1500

# ------------------------------------------------------------------ the flight
n2 = lambda k, d=(0, 0, 0): tuple(N2.at(k, d)); n1 = lambda k, d=(0, 0, 0): tuple(N1.at(k, d)); o_ = lambda x, y, z: tuple(O + 1.3 * a3(x, y, z)); tp = lambda q, l=0., h=0.: tuple(TN.p(q, l, h)); rel = a3(-.10, -1.62, -.10); FC_ = TN.face
KA = [(0, (-.22, -3.60, 1.42), (.0, 0, 2.84), 26), (T['HOOK_E'], (.26, -3.10, 1.46), (.0, 0, 2.76), 26), (T['REAL'] + 1.0, (1.0, -3.2, 1.65), (0, 0, 2.2), 29), (T['INDIA'] - .5, (.55, -2.35, 1.02), (0, -.7, .74), 28), (T['INDIA'] + .5, (.10, -1.95, .86), (0, -.73, .60), 28), (T['REAL_E'] - .3, (-.18, -1.90, .92), (0, -.73, .64), 28), (T['WHY'] + .35, (-1.15, -1.75, 2.0), n2('foot', (.05, 0, .08)), 27), (T['WATCH'] - .1, (-.72, -1.45, 2.62), n2('face', (0, 0, -.05)), 29), (T['ANSWER'] - .25, (.20, -1.65, 2.46), n2('chest', (.02, 0, 0)), 27), (T['ANSWER'] + .35, (.46, -.80, 2.16), (.46, 1.2, 2.0), 24), (T['DIVE'], (.46, .06, 2.12), (.36, 2.6, 1.4), 22),
      (T['DIVE'] + .42, (.22, 2.1, 2.5), (.02, TY, 0), 22), (T['DIVE'] + .78, (0, TY, .7), (0, TY + .02, -20), 20), (T['TUN'] - .16, (0, TY, -88), (0, TY + .05, -112), 20), (T['TUN'] + .16, (-.1, TY + .9, -99.1), tp(9, -.2, -.6), 19), (T['TUN'] + .55, tp(5.5, -.45, .22), tp(24, -.25, 0), 19), (T['KM'] + .55, tp(20, -.55, .30), tp(48, -.1, .02), 21), (T['MAG'], tp(45, -.50, .20), tp(56, .1, -.05), 22), (T['COLD'] + .5, tp(FC_ - 12., -.42, .12), tp(FC_, .42, -.1), 25), (T['TUN_E'] - .35, tp(FC_ - 2.4, .28, -.02), tp(FC_, .56, -.12), 26), (T['PIPE'], tp(FC_ - .05, .523, -.12), tp(FC_ + 4, .523, -.12), 24)]
q0 = MP.p(79)[0] - MP.o; mz = lambda x, y, z: tuple(MP.o + (x, y, z)); KC = [(T['MAP'], mz(q0[0] - 2, q0[1] + 7, q0[2] + 2.0), mz(q0[0] - 9, q0[1] - 4, q0[2] + .3), 24), (T['MAP'] + .5, mz(0, 68, 20), mz(4, 26, 0), 25), (T['LAPS'] + 1.2, mz(6, 114, 74), mz(2, -5, 0), 27), (T['SECOND'] + .2, mz(12, 116, 78), mz(2, -5, 0), 27), (T['INTO'], mz(q0[0] - .2, q0[1] + 6.0, q0[2] + 3.4), mz(q0[0], q0[1] - .6, q0[2]), 26)]
KD = [(T['INTO'], o_(8.0, -6.6, 2.0), o_(0, 0, 0), 20), (T['MEET'], o_(7.4, -5.6, 1.1), o_(0, 0, 0), 22), (T['HIT'], o_(6.8, -5.0, .8), o_(0, 0, 0), 25), (T['HIT'] + .5, o_(7.2, -9.4, 1.6), o_(0, 0, 0), 22), (T['NEW'], o_(5.0, -15.2, 1.6), o_(0, 0, 0), 24), (T['PURE'], o_(-4.4, -14.6, -1.2), o_(0, 0, 0), 24), (T['GONE'] + .3, o_(-2.6, -12.4, .8), o_(0, 0, 0), 25), (T['CRE'], o_(-.4, -15.6, .1), o_(0, 0, 0), 26), (T['LOOK'], o_(0, -16.6, .2), o_(0, 0, .1), 28), (T['SHIVA'] + .75, o_(0, -17.0, .1), o_(0, 0, .15), 29), (T['DRUM'] + .1, o_(-3.4, -8.8, 2.9), n1('drum', (.08, 0, .02)), 33), (T['DRUM_E'] - .1, o_(-3.5, -5.9, 2.9), n1('drum', (.035, 0, -.005)), 35), (T['FIRE'] + .15, o_(.6, -7.4, 2.4), n1('fire', (-.14, 0, .02)), 32), (T['FIRE_E'], o_(3.7, -4.7, 1.7), n1('fire', (-.02, 0, -.015)), 35), (T['PALM'] + .35, o_(-.4, -6.4, 1.9), n1('palm', (.03, 0, -.01)), 34), (T['PALM_E'] - .1, o_(-1.75, -4.7, 1.05), n1('palm', (.012, 0, -.02)), 44),
      (T['FOOT'] + .15, o_(-1.4, -5.0, -2.2), n1('dwarf', (.02, 0, .02)), 34), (T['FOOT'] + .8, o_(-2.6, -5.6, -1.5), n1('foot', (.02, 0, -.06)), 33), (T['FOOT_E'] + .15, o_(-4.4, -5.2, -.6), n1('foot', (.03, 0, -.045)), 35), (T['CHOLA'] + .8, o_(4.6, -9.5, -1.8), n1('heart', (0, 0, -.03)), 30), (T['BRONZE'] + .4, o_(8.4, -9.8, 1.4), n1('heart', (0, 0, .10)), 34), (T['THOUS'] + .35, o_(3.0, -5.0, 2.9), n1('face', (.0, 0, -.04)), 38), (T['DID'] + .4, o_(1.0, -4.5, 2.6), n1('face', (0, 0, -.035)), 39), (T['NO'] + .1, o_(-.2, -4.9, 2.5), n1('face', (0, 0, -.035)), 38), (T['BUT'] + .3, o_(-1.6, -10.4, 1.2), n1('heart', (0, 0, .10)), 32), (T['STILL'] + .2, o_(-9.4, -13.8, -1.6), o_(0, 0, .1), 29), (T['DANCE'] - .5, o_(-4.2, -16.8, -1.9), o_(0, 0, .05), 30), (T['BACK'], tuple(N1.at('heart') + H1 * rel), n1('heart', (0, 0, .03)), 30)]
KE = [(T['BACK'], tuple(N2.at('heart') + H2 * rel), n2('heart', (0, 0, .03)), 30), (T['PLAQ'] + .8, (.35, -4.1, 1.55), (0, 0, 2.35), 29), (T['QUOTE'], (1.25, -4.9, 1.45), (0, 0, 2.2), 29), (T['PLAQ_E'], (.75, -5.0, 1.35), (0, 0, 2.3), 29), (T['ASK'] + .6, (.12, -3.75, 1.40), (0, 0, 2.74), 27), (T['HAR'] + .3, (-.10, -3.60, 1.42), (0, 0, 2.82), 26), (T['CARD'] + .5, (-.22, -3.60, 1.42), (0, 0, 2.84), 26)]
FA, FC2, FD, FE = Flight(KA, sig=2.6, end=T['PIPE']), Flight(KC, sig=2.4, end=T['INTO'] + .1, bank=.0), Flight(KD, sig=3., end=T['BACK'] + .1, bank=.12), Flight(KE, sig=3., end=T['CARD'] + .6, bank=.3)
class Q0:          # in the pipe the walls run and the eye only trembles
    def at(s, t): e = t - T['PIPE']; return a3(.10 * math.sin(e * 2.1), 0, -500 + .08 * math.sin(e * 2.7)), a3(.05 * math.sin(e * 1.3), 10, -500), 19 - 3 * ss(e / 3), .25 * math.sin(e * 1.1)
    put = Flight.put
FB = Q0(); PARTS = [(0, T['PIPE'], FA, ('yard', 'under')), (T['PIPE'], T['MAP'], FB, ('pipe',)), (T['MAP'], T['INTO'], FC2, ('map',)), (T['INTO'], T['BACK'], FD, ('det', 'hit', 'cos')), (T['BACK'], 1e3, FE, ('yard',))]
beat = 60 / 96.

# fixed random things
sq = R.rand(900, 6); sd_ = R.randn(1500, 3); sd_ /= np.linalg.norm(sd_, axis=1, keepdims=True); sr = 45 + 160 * R.rand(1500); sb = R.rand(1500) ** 5; gq = R.rand(1600, 4); eq = R.rand(260, 5)
GC = [((-1.25, -1.2, .95), .62, 0.), ((.55, -1.5, 2.25), .56, .22), ((-.75, -1.3, -1.35), .50, .40), ((-.55, .9, 3.3), .80, .55)]          # galaxies born of the drum: where each drifts, its size, when
def path_x(e): return 9 * e + 11 * e * e if e < 1.6 else 9 * 1.6 + 11 * 2.56 + 44 * (e - 1.6)

def cosmos(t, P):
    e = t - T['TURN']; on = t > T['TURN'] + .30; lit = float(ss((e - .15) / 1.1)); mus = win(t, T['FOOT_E'] + .15, T['BUT'] + .9, .9, .9); fire = ss((t - T['FIRE'] + .3) / .8); dn = float(ss((t - T['BUT'] - .2) / 2.2)); bk = 1 - mus
    for o in (N1.o, SPo): o.hide_render = bool(not on)
    DT.k(float(1 - ss((e + .1) / .9)) * (1. + .35 * ss((t - T['HIT']) / .1)) + 2.2 * math.exp(-max(0, t - T['HIT']) * 3.5) * (t > T['HIT']))
    for o in core.objs('det'): o.hide_render = bool(e > 1.0)
    SP.node_tree.nodes['k'].outputs[0].default_value = lit * (.10 + .75 * bk); sh = win(t, T['DRUM'], T['FOOT_E'] + .6, .8, .8)
    KEY.data.energy = lit * (4300 * bk + 6400 * mus); KEY.data.color = tuple(a3(1, .72, .42) * bk + a3(1, .86, .68) * mus); RIM.data.energy = lit * (5600 * bk + 2600 * mus); LOW.data.energy = lit * (900 * bk + 40 * mus); N1.set(gild=1 - mus * .92, heat=.22 * bk * lit, rim=.55 * bk * lit)
    N1.grow = float((1 - ss((t - T['FOOT']) / .5)) if t < T['BUT'] else ss((t - T['BUT'] - .5) / .8)); N1.dance(t, .16 * lit * bk * (t < T['CHOLA']) + dn, 1 / beat / 1.)
    if N1.hair: N1.hair.hide_render = bool(N1.hair.hide_render or not on)
    RF.ring(N1, t, P, k=1. * bk * (on > 0), on=float(np.clip((e - .35) / 1.0, 0, 1)) if t < T['BUT'] else float(ss((t - T['BUT'] - .1) / 1.)))
    f = N1.at('fire'); big = 1 + 1.1 * win(t, T['FIREW'] - .1, T['FIRE_E'] + .4, .25, .6); HF.put(f + np.c_[np.linspace(-.30, .30, 6), np.zeros(6), np.abs(np.linspace(-.1, .1, 6))], (0, 0, 1), np.array((.9, 1.3, 1.8, 1.7, 1.3, .9)) * big * .74, .72 * bk * lit * float(on), P, t + 3); FL.data.energy = 500 * bk * lit * big * (.85 + .15 * math.sin(t * 19)); PL.data.energy = 260 * win(t, T['PALM'], T['PALM_E'] + .4, .5, .5)
    # the sparks of the crash run into a ring
    k = win(t, T['TURN'] - .15, T['TURN'] + 2.6, .15, 1.1)
    if k > .003: q = float(np.clip(e / 1.25, 0, 1)); w = ss(q); a = sq[:, 0] * 6.283 + 5.5 * w * (.6 + .5 * sq[:, 1]) + e * .8; r0 = 1.5 + 11 * sq[:, 2] ** .7; rr = r0 * (1 - w) + w * (1 + .035 * (sq[:, 3] - .5)); y = (sq[:, 4] - .5) * 12 * (1 - w); ex, ez = (r0 * (1 - w) + w * NT_.RA * H1 * (1 + .06 * (sq[:, 3] - .5))), (r0 * (1 - w) + w * NT_.RB * H1 * (1 + .06 * (sq[:, 3] - .5))); X = O + np.stack([ex * np.cos(a), y, ez * np.sin(a)], -1); tg = np.stack([-np.sin(a), 0 * a, np.cos(a)], -1); SW.put(X, np.c_[np.full(900, .035), .10 + .55 * np.full(900, w * (1 - ss((e - 1.1) / .8)))], np.array((1.6, .62, .14)) * (k * (.4 + 1.4 * sq[:, 5:]) * 1.2), P, up=tg)
    else: SW.put(np.zeros((0, 3)), .1, (0, 0, 0), P)
    # stars near and far, turning faster and faster about him
    if on: w = .012 * e + .55 * max(0, t - T['BUT'] - .6) ** 1.6 * .5 * (t > T['BUT'] + .6); c, s = math.cos(w), math.sin(w); D = np.stack([sd_[:, 0] * c - sd_[:, 2] * s, sd_[:, 1], sd_[:, 0] * s + sd_[:, 2] * c], -1); v = .44 * max(0, t - T['BUT'] - .6) ** .6 * (t > T['BUT'] + .6); L = np.hypot(D[:, 0], D[:, 2]); tg = np.stack([-D[:, 2], 0 * L, D[:, 0]], -1) / np.maximum(L, 1e-3)[:, None]; z = .14 + .5 * sb; ST.put(O + D * sr[:, None], np.c_[z * sr / 130, (z + v * L * 20.) * sr / 130], np.where((sq[:, 0:1].repeat(2, 0)[:1500] > .5), (1., .82, .6), (.65, .8, 1.)) * (.5 + 3.2 * sb[:, None]) * lit * (.12 + .88 * bk) / (1 + 1.2 * v), P, up=tg)
    else: ST.put(np.zeros((0, 3)), .1, (0, 0, 0), P)
    # creation: galaxies out of the drum
    g0 = T['DRUMW'] - .05; k = win(t, g0, T['PALM'], .1, 1.2)
    if k > .003:
        X, Z, Cc = [], [], []; d0 = N1.at('drum', (.02, -.02, .02))
        for i, (d, r, dl) in enumerate(GC): u = max(0., t - g0 - dl); m = gq[i * 380:(i + 1) * 380]; gr = 1 - math.exp(-u * 1.5); arm = (m[:, 1] * 2).astype(int) * math.pi; rr = m[:, 0] ** .8; a = arm + rr * 4.4 + (m[:, 2] - .5) * .9 * (1.1 - rr) - u * 1.0; q = np.stack([rr * np.cos(a), (m[:, 3] - .5) * .12, rr * np.sin(a) * .55], -1) * r * 1.5 * gr; X.append(d0 + a3(*d) * gr * 1.0 + q); Z.append(np.full(380, .045 + .05 * gr) * (1 + 1.6 * np.exp(-rr * 7))); Cc.append(np.where((rr < .3)[:, None], (1., .74, .42), ((.45, .66, 1.), (1., .55, .75), (.55, .95, 1.), (.75, .7, 1.))[i]) * (1.6 * np.exp(-rr * 1.6) * (u > 0) * k)[:, None])
        u = t - g0; m = gq[1520:]; a = m[:, 0] * 6.283; rg = 5.5 * (u % .62); X.append(d0 + np.stack([rg * np.cos(a), 0 * a - .3, rg * np.sin(a)], -1)); Z.append(np.full(80, .09)); Cc.append(np.tile((1., .7, .3), (80, 1)) * 1.1 * math.exp(-(u % .62) * 5) * k * (u < 1.86)); GX.put(np.concatenate(X), np.concatenate(Z), np.concatenate(Cc), P)
    else: GX.put(np.zeros((0, 3)), .1, (0, 0, 0), P)
    h1, h2 = win(t, T['PALM'] + .2, T['PALM_E'] + .5, .6, .6), win(t, T['FREE'] - .3, T['CHOLA'] + .3, .4, .7); GL.put(np.array([N1.at('palm', (-.02, .16, .01)), N1.at('foot', (.0, .05, 0))]), np.array([2.0, 2.2]), np.array([(1., .60, .24), (1., .74, .36)]) * np.array([[.34 * h1], [.5 * h2]]), P)
    # embers: from the fire, and gold motes at the lifted foot
    k1, k2 = win(t, T['FIREW'] - .2, T['PALM_E'], .3, 1.2), win(t, T['FREE'] - .5, T['CHOLA'] + .5, .4, .6)
    if max(k1, k2) > .003:
        k, b = (k1, f) if k1 > k2 else (k2, N1.at('foot', (0, 0, -.02))); u = (eq[:, 0] + t * (.35 + .4 * eq[:, 1]) * (1. if k1 > k2 else .55)) % 1.; X = b + np.stack([(eq[:, 2] - .5) * (.5 + 3.2 * u) + .35 * np.sin(u * 9 + eq[:, 3] * 6), (eq[:, 3] - .5) * (.5 + 2.4 * u), u * 5.2], -1); EM.put(X, .022 + .035 * eq[:, 4], np.array((1.6, .55, .10) if k1 > k2 else (1.5, .95, .40)) * (1.6 * k * np.sin(np.pi * u) * (.4 + eq[:, 1]))[:, None], P)
    else: EM.put(np.zeros((0, 3)), .1, (0, 0, 0), P)

def crash(t, P):
    def slow(u): g = T['GONE'] - .1 - T['HIT']; return u if u < .55 else .55 + (u - .55) * (1.35 / (g - .55)) if u < g else 1.9 + (u - g) * .75          # the first crash: a burst, then slow motion, then they go
    for q, h in zip(TK, HITS): q.put(slow(t - h) if h == T['HIT'] else t - h, P, 1. - .96 * float(ss((t - T['TURN'] - .1) / .8)), 1. if h == T['HIT'] else .32)
    u = T['HIT'] - t
    if u > 0: d = 13 * (u / (T['HIT'] - T['INTO'])) ** 1.35; m = sq[:240]; w = (m[:, :3] - .5) * (.55, 3.0 * (.35 + d / 26), .55) * (1 - .5 * (d < 2)); X = np.r_[O + w - (0, d + .5, 0), O + w * (1, -1, 1) + (0, d + .5, 0)]; c = np.r_[np.tile((1.7, .72, .20), (240, 1)), np.tile((.35, .85, 1.7), (240, 1))] * (.35 + .8 * np.r_[m[:, 3], m[:, 3]])[:, None]; BN.put(X, np.r_[.07 + .07 * m[:, 4], .07 + .07 * m[:, 4]], c, P)
    else: BN.put(np.zeros((0, 3)), .1, (0, 0, 0), P)

def frame(t):
    a, b, fl, gs = next(p for p in PARTS if p[0] <= t < p[1]); sh = 0.
    if 'det' in gs and T['HIT'] < t: sh = .012 * math.exp(-(t - T['HIT']) * 3.2)
    if T['DIVE'] + .5 < t < T['TUN'] + .2: sh = .004
    P, f = fl.put(cam, t, sh); P = np.array(P)
    for c in ('yard', 'under', 'pipe', 'map', 'det', 'hit', 'cos'): core.COLL[c].hide_render = c not in gs
    if gs[0] == 'yard': core.COLL['yard'].hide_render = bool(P[2] < -4); core.COLL['under'].hide_render = bool(P[2] > 14 or t > T['BACK'] - .1 or t < T['WHY'])
    dip = bool(-120 < P[2] < -.2); W['cos'].outputs[0].default_value = 0. if (gs[0] == 'yard' and not dip) or gs[0] == 'map' else 1.; W['k'].outputs[0].default_value = {'yard': 1.5 if not dip else .5, 'pipe': .5, 'map': .9, 'det': .5}[gs[0]]
    W['way'].outputs[0].default_value = -1. if gs[0] == 'map' else 1.
    if gs[0] == 'yard':
        q = float(ss((t - T['HAR'] + .15) / 1.6)); RF2.ring(N2, t, P, k=1.05 * (t > T['HAR'] - .2), on=q, size=.125); YL['fire'].data.energy = 150 * q * (.88 + .12 * math.sin(t * 17))
        if t > T['HOOK_E'] - 9: N2.set(gild=.66, heat=.04, rim=.0); N2.dance(t, 0.)
        TN.light(P, 1. if dip else 0.); [setattr(o.data, 'energy', 0. if dip else e) for o, e in ((YL['fl'], 640), (YL['fr'], 210), (YL['bk'], 300), (YL['pq'], 22))]; ev = .35 * win(t, T['DIVE'] + .8, T['TUN'], .1, .2)
        if dip and P[2] > -98: TN.eye.data.energy = 420
    elif gs[0] == 'pipe': e = t - T['PIPE']; PP.put(path_x(e), t, P, 15 - 9.5 * float(ss(e / 3.2)), 1., float(ss((e - .4) / 1.4)), xs=9 * e + 1.2 * e * e); ev = 0.
    elif gs[0] == 'map': u = (t - T['MAP']) / (T['INTO'] - T['MAP']); g = 5 * (u - .12 * math.sin(2 * math.pi * u) / (2 * math.pi)); MP.beams(79 + 360 * g, 79 - 360 * g, P, 1., 26 + 60 * math.sin(math.pi * min(1, u))); ev = .35
    else: crash(t, P); cosmos(t, P); ev = 0.
    sc.view_settings.exposure = ev + .15


ee = sc.eevee
for k, v in (('use_raytracing', True), ('use_shadows', True), ('use_fast_gi', True), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('shadow_pool_size', str(A.get('pool', '1024')))):
    try: setattr(ee, k, v)
    except Exception as e: print('opt', k, e)
sc.world.sun_threshold = 0; sc.world.use_sun_shadow = False; sc.render.use_persistent_data = True
bpy.app.handlers.frame_change_pre.clear(); bpy.app.handlers.frame_change_pre.append(lambda s_, *_: frame((s_.frame_current - 1) / core.FPS))
if 'track' in A:          # where the four hands, the foot, the crash and the point of flight land on screen -> src/scenes/cern_track.js
    from bpy_extras.object_utils import world_to_camera_view as wv
    import json
    pts = {k: N1.at(k) for k in ('drum', 'fire', 'palm', 'foot', 'dwarf', 'face')}; pts['hit'] = O; out = {k: [] for k in (*pts, 'cam')}; last = None
    for i in range(core.F(T['CARD'] + .5)):
        t = i / core.FPS; pr = next(p for p in PARTS if p[0] <= t < p[1]); P, f = pr[2].put(cam, t); bpy.context.view_layer.update(); g_ = lambda p: (lambda v: [round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), round(v.z, 1)])(wv(sc, cam, V(p)))
        for k, p in pts.items(): out[k].append(g_(p) if pr[2] is FD else [0, 0, -1])
        P = np.array(P); v = P - last[1] if last and last[0] is pr[2] else P * 0; sp = float(np.linalg.norm(v)); near = {0: 1.}.get(0) * (1. if pr[2] in (FA, FE) else 9.); c = g_(P + v / max(sp, 1e-6) * 30) if sp > .004 else [540, 960, 1]; c = c if c[2] > 3 else [540, 960, 1]; k = sp / near; k = 2.2 * ss((t - T['PIPE']) / 1.5) if pr[2] is FB else k; out['cam'].append([round(float(k), 3), c[0], c[1]]); last = (pr[2], P)
    open(os.path.join(core.ROOT, 'src/scenes/cern_track.js'), 'w').write('// written by blender/cern.py --track: screen positions per frame [x, y, depth]; cam: [speed, x, y of the point of flight]\nconst TRACK = ' + json.dumps(out) + ';\n'); print('TRACK', len(out['cam']))
elif 'cover' in A:        # the poster: him in his ring of fire, inside the detector, at the heart of the crash (--cover=out.png [--pct --spp])
    t = T['DRUM'] - .15; bpy.app.handlers.frame_change_pre.clear(); frame(t); core.COLL['hit'].hide_render = core.COLL['det'].hide_render = core.COLL['cos'].hide_render = False
    cam.location = O + a3(-1.1, -18.6, -2.2); cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = V(O + a3(0, 0, -1.75) - (O + a3(-1.1, -18.6, -2.2))).to_track_quat('-Z', 'Y'); cam.data.lens = 28; P = np.array(cam.location)
    for o in core.objs('det'): o.hide_render = False
    DT.k(1.15); KEY.data.energy = 30000; LOW.data.energy = 7000; RIM.data.energy = 9000; back = [o for o in bpy.data.objects if any(c.name == 'hit' for c in o.users_collection)]; TK[0].put(1.05, P, 1., .5); [setattr(o, 'location', V(o.location) + V((0, 9., .4))) for o in back]; RF.ring(N1, t, P, k=1.15, on=1.); SW.put(np.zeros((0, 3)), .1, (0, 0, 0), P); bpy.context.view_layer.update(); sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = os.path.join(core.ROOT, A['cover']); bpy.ops.render.render(write_still=True); print('COVER')
else: core.run('out/cern_bl/look', T['CARD'] + .5)
