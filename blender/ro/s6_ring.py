# Shot 6, 8.5 s, SUNDARA. Ram's ring falls in the Ashoka grove (Tulsidas), its inside glows; it becomes the burning loop on Hanuman's tail; through it, golden Lanka burns at daybreak.
# From blender/ringtest.py (the approved test). Fire: ringfire_sim.py. The near flames are a separate pass: --pass=fire.
import sys, os, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bpy, bmesh, numpy as np
from mathutils import Vector, Euler
from rk import core, mats
from rk.macro import NT
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import toss
from rk.core import K, F, FPS, A
CUT, END = 3.75, 8.5
# The ring catches fire: rendered as two overlapping versions of the same camera move, --ver=a (the gold ring in the grove, on past CUT) and
# --ver=b (the burning loop before Lanka, from before CUT); tools/robj_ring.py lays b over a, first through the ring's hole. --pass=fire: the flames.
VER = A.get('ver', ''); SW = {'a': CUT + .9, 'b': CUT - .9}.get(VER, CUT)
sc = core.setup(END, spp=14)
C = Vector((0, 0, .60)); rnd = random.Random(4)
ss = lambda x: (lambda y: y * y * (3 - 2 * y))(max(0., min(1., x)))

def img(name, a, data=False):
    h, w = a.shape[:2]; im = bpy.data.images.new(name, w, h, float_buffer=False)
    if data: im.colorspace_settings.name = 'Non-Color'
    b = np.ones((h, w, 4), np.float32); b[..., :3] = a if a.ndim == 3 else a[..., None]
    im.pixels.foreach_set(b.ravel()); im.update(); im.pack(); return im

# ------------------------------------------------------------ gold ring
def gold(name, rough=.2, col=(.93, .58, .19)):
    m = mats.principled(name, col, rough, 1.); N, L = m.node_tree.nodes, m.node_tree.links; p = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 7; n.inputs['Detail'].default_value = 9
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (30, 2, 30); s = N.new('ShaderNodeTexNoise'); s.inputs['Scale'].default_value = 6
    L.new(tc.outputs['Object'], n.inputs['Vector']); L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs[0], s.inputs['Vector'])
    r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .35; r.inputs[2].default_value = .7; r.inputs[3].default_value = rough * .7; r.inputs[4].default_value = rough * 2.1
    L.new(n.outputs['Fac'], r.inputs[0]); L.new(r.outputs[0], p.inputs['Roughness'])
    b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .07; b.inputs['Distance'].default_value = .02
    L.new(s.outputs['Fac'], b.inputs['Height']); L.new(b.outputs['Normal'], p.inputs['Normal']); return m
G = gold('gold'); GD = gold('gold_dark', .45, (.22, .10, .03))
ringE = bpy.data.objects.new('ringE', None); core.coll('grove').objects.link(ringE); ringE.rotation_mode = 'XYZ'
prof = []
for i in range(28):   # a comfort-fit band, thicker outside, with two beaded edges
    a = 2 * math.pi * i / 28; x, z = math.cos(a), math.sin(a)
    prof.append((.455 + .045 * (abs(x) ** .7) * (1 if x > 0 else -1), .115 * (abs(z) ** .8) * (1 if z > 0 else -1)))
bm = bmesh.new(); S = 160; R = [[bm.verts.new((r * math.cos(2 * math.pi * j / S), z, r * math.sin(2 * math.pi * j / S))) for r, z in prof] for j in range(S)]
for j in range(S):
    for i in range(28): bm.faces.new((R[j][i], R[j][(i + 1) % 28], R[(j + 1) % S][(i + 1) % 28], R[(j + 1) % S][i]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
band = core.obj_from_bm('band', bm, G, 'grove', smooth=True); band.parent = ringE
bm = bmesh.new()
for s in (-1, 1):
    for j in range(110):
        a = 2 * math.pi * j / 110; v = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.0135)['verts']
        bmesh.ops.translate(bm, vec=(.497 * math.cos(a), s * .072, .497 * math.sin(a)), verts=v)
for j in range(46):
    a = 2 * math.pi * j / 46; v = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.017)['verts']
    bmesh.ops.translate(bm, vec=(.225 * math.cos(a), .165 * math.sin(a), .575), verts=v)
core.obj_from_bm('beads', bm, G, 'grove', smooth=True).parent = ringE
bz = core.lathe('bezel', [(.0, .47), (.12, .475), (.2, .52), (.245, .55), (.25, .57), (.235, .58), (.205, .575), (.2, .562), (0, .562)], G, 'grove', segs=72, part=False); bz.scale = (1, .74, 1); bz.parent = ringE
fl = core.lathe('field', [(0, .5635), (.198, .5635)], mats.principled('field', (.030, .012, .006), .6), 'grove', segs=72, part=False); fl.scale = (1, .74, 1); fl.parent = ringE
# its glow: white-hot from the bottom round both sides to the plate, then all of it
nt = NT(G); o3 = nt('SeparateXYZ', Vector=nt('TexCoord').outputs['Object']); th_ = nt.m('ARCTAN2', nt.m('ABSOLUTE', o3.outputs[0]), nt.m('MULTIPLY', o3.outputs[2], -1.)); HW = nt('Value').outputs[0]; HS_ = nt('Value').outputs[0]
nt.p.inputs['Emission Color'].default_value = (1, .42, .03, 1); nt.l(nt.m('MULTIPLY', nt.rng(nt.m('SUBTRACT', HW, th_), 0., .9), HS_), nt.p.inputs['Emission Strength'])
K(HW, 'default_value', 0, 0., 'CONSTANT'); K(HW, 'default_value', 2.62, 0., 'SINE'); K(HW, 'default_value', 3.45, 4.1); K(HS_, 'default_value', 0, 0., 'CONSTANT'); K(HS_, 'default_value', 2.62, .5, 'SINE'); K(HS_, 'default_value', 3.75, 1.6)
cu = bpy.data.curves.new('ram', 'FONT'); cu.body = 'राम'; cu.font = bpy.data.fonts.load(os.path.join(core.ROOT, 'assets/fonts/Kalam-Bold.ttf'))
cu.size = .27; cu.extrude = .016; cu.bevel_depth = .004; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
tx = bpy.data.objects.new('ram', cu); tx.location = (0, -.012, .572); GN = gold('gold_name', .3); GP = GN.node_tree.nodes['Principled BSDF']; GP.inputs['Emission Color'].default_value = (1, .50, .12, 1)
for t_, v_e in ((0, .05), (.9, .10), (1.9, .9), (CUT, 1.6)): K(GP.inputs['Emission Strength'], 'default_value', t_, v_e, 'SINE')
tx.data.materials.append(GN); core.coll('grove').objects.link(tx); tx.parent = ringE

# ------------------------------------------------------------ leaves, flowers, dew
H_, W_ = 256, 1024; v_, u_ = np.mgrid[0:H_, 0:W_].astype(np.float32); u_ /= W_; v_ = abs(v_ / H_ - .5) * 2
ph = (u_ * 15 - v_ * 2.2) % 1.; vein = np.exp(-(np.minimum(ph, 1 - ph) / .045) ** 2) * (1 - v_ * .5); mid = np.exp(-(v_ / .035) ** 2)
rs = np.random.RandomState(2); vm = np.clip(np.maximum(vein * .75, mid) , 0, 1)
VI = img('veins', vm.astype(np.float32), True)
def leaf_mat(name, cols, rough=.42):
    m = mats.principled(name, cols[0], rough); N, L = m.node_tree.nodes, m.node_tree.links; p = N['Principled BSDF']
    t = N.new('ShaderNodeTexImage'); t.image = VI; oi = N.new('ShaderNodeObjectInfo'); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].color = (*cols[0], 1); e[1].color = (*cols[-1], 1)
    for k, c in enumerate(cols[1:-1]): e.new((k + 1) / (len(cols) - 1)).color = (*c, 1)
    tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 8; L.new(tc.outputs['Object'], n.inputs['Vector'])
    ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .55; ad.inputs[2].default_value = -.27; L.new(n.outputs['Fac'], ad.inputs[0])
    a2 = N.new('ShaderNodeMath'); a2.operation = 'ADD'; L.new(ad.outputs[0], a2.inputs[0]); L.new(oi.outputs['Random'], a2.inputs[1]); L.new(a2.outputs[0], r.inputs['Fac'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(t.outputs['Color'], mx.inputs[0]); L.new(r.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = (.34, .30, .12, 1)
    L.new(mx.outputs[2], p.inputs['Base Color']); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .55; b.inputs['Distance'].default_value = .05; b.invert = True
    L.new(t.outputs['Color'], b.inputs['Height']); L.new(b.outputs['Normal'], p.inputs['Normal']); return m
LM = leaf_mat('leaf', [(.018, .060, .014), (.040, .095, .016), (.13, .11, .022), (.20, .075, .018), (.10, .035, .012)])
def leaf_mesh(k, L=3.6, w=.52):
    r = random.Random(k); me = bpy.data.meshes.new('leaf%d' % k); nu, nv = 56, 12; V, Fc, UV = [], [], []
    p1, p2, cur, fold, tw = r.random() * 6, r.random() * 6, r.uniform(-.25, .5), r.uniform(.1, .5), r.uniform(-.5, .5)
    for i in range(nu + 1):
        u = i / nu; hw = w * (math.sin(math.pi * min(1, u ** .8)) ** .75) * (1 - .25 * u) + .012
        for j in range(nv + 1):
            v = j / nv * 2 - 1; y = v * hw; z = fold * abs(y) + .085 * math.sin(u * 23 + p1 + (2 if v > 0 else 0)) * v * v + cur * (u - .5) ** 2 * L * .5 + .04 * math.sin(u * 9 + p2)
            z += tw * y * (u - .5); V.append(((u - .5) * L, y, z)); UV.append((u, j / nv))
    for i in range(nu):
        for j in range(nv): a = i * (nv + 1) + j; Fc.append((a, a + nv + 1, a + nv + 2, a + 1))
    me.from_pydata(V, [], Fc); ul = me.uv_layers.new(name='UVMap')
    for l in me.loops: ul.data[l.index].uv = UV[l.vertex_index]
    for p in me.polygons: p.use_smooth = True
    me.materials.append(LM); return me
LV = [leaf_mesh(k) for k in range(9)]
def put(me, loc, rot, s, g='grove'):
    o = bpy.data.objects.new('i', me); o.location = loc; o.rotation_euler = rot; o.scale = (s, s, s); core.coll(g).objects.link(o); return o
for k in range(190):
    x, y = rnd.uniform(-7, 7), rnd.uniform(-3.2, 12); d = math.hypot(x, y); lift = rnd.uniform(0, .10) + .02 * (k % 7)
    if d < 1.5: lift = rnd.uniform(-.02, .05)
    if y < -1.3 and abs(x) < 1.6: lift *= .3
    o = put(LV[k % 9], (x, y, lift), (rnd.uniform(-.2, .2), rnd.uniform(-.14, .14), rnd.uniform(0, 6.28)), rnd.uniform(.6, 1.05))
    if d < 2.6:
        z0 = o.location.z; r0 = o.rotation_euler.x
        for f in range(int(.70 * FPS), int(1.9 * FPS)):
            q = f / FPS - .72; a = math.exp(-q * 4.2) * math.sin(q * 17) * (1 - d / 2.8) if q > 0 else 0
            K(o, 'location', f / FPS, z0 - .12 * a, 'LINEAR', 2); K(o, 'rotation_euler', f / FPS, r0 + .14 * a, 'LINEAR', 0)
for k in range(46): put(LV[k % 9], (rnd.uniform(-7, 9), rnd.uniform(-5, 7), rnd.uniform(7, 12)), (rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), rnd.uniform(0, 6.3)), rnd.uniform(.5, .9))   # canopy: moon gobo
PM = [mats.principled('pet%d' % i, c, .55) for i, c in enumerate([(.85, .16, .02), (.80, .06, .02), (.95, .34, .04)])]
for q in PM: q.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .25
def flower(k):
    bm = bmesh.new(); r = random.Random(k)
    for i in range(4):
        a = i * math.pi / 2 + r.uniform(-.2, .2); up = r.uniform(.2, .8); g = []
        for u in range(8):
            t = u / 7; hw = .105 * math.sin(math.pi * min(1, t * .86 + .1)) ** .7; row = []
            for v in (-1, -.4, .4, 1):
                x = .02 + t * .30 * math.cos(up * t); z = .30 * t * math.sin(up * t) + .04 * v * v; y = v * hw
                row.append(bm.verts.new((x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), z)))
            g.append(row)
        for A_, B_ in zip(g, g[1:]):
            for j in range(3): bm.faces.new((A_[j], A_[j + 1], B_[j + 1], B_[j]))
    for i in range(6):
        a = r.random() * 6.28; b = Vector((math.cos(a) * .16, math.sin(a) * .16, .42)); n = 5
        for j in range(n + 1): v = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.007 if j < n else .02)['verts']; bmesh.ops.translate(bm, vec=b * (j / n) + Vector((0, 0, .02)), verts=v)
    me = bpy.data.meshes.new('fl'); bm.to_mesh(me); bm.free(); me.materials.append(PM[k % 3])
    for p in me.polygons: p.use_smooth = True
    return me
FL = [flower(k) for k in range(6)]
for k in range(70):
    a = rnd.random() * 6.28; d = .75 + 5 * rnd.random() ** 1.3; x, y = d * math.cos(a), d * math.sin(a) * 1.2 + .6
    if abs(x) < .55 and y < .2: continue
    put(FL[k % 6], (x, y, .16 + .05 * rnd.random()), (rnd.uniform(-.7, .7), rnd.uniform(-.7, .7), rnd.random() * 6), rnd.uniform(.7, 1.15))
TR = mats.principled('trunk', (.020, .018, .020), .95)
for k in range(9): core.lathe('trunk%d' % k, [(.75, -1), (.55, 3), (.5, 16)], TR, 'grove', loc=(-8 + 2.1 * k + rnd.uniform(-.5, .5), rnd.uniform(11, 17), 0), part=False)
for k in range(150): put(LV[k % 9], (rnd.uniform(-7, 7), rnd.uniform(9, 15), rnd.uniform(.5, 9)), (rnd.random() * 6, rnd.random() * 6, rnd.random() * 6), rnd.uniform(.7, 1.2))
gnd = core.box('soil', (0, 4, -.35), (60, 60, .3), mats.pbr_mat('soil', 'Ground054', .25, (.20, .14, .10)), 'grove', part=False)
FF = mats.emit_mat('fly', (1, .62, .16), 26)
for k in range(26):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=.035, subdivisions=2) if k == 0 else None
    if k == 0: fo = bpy.context.object; fo.data.materials.append(FF); fm = fo.data; sc.collection.objects.unlink(fo) if fo.name in sc.collection.objects else None
    o = put(fm, (rnd.uniform(-5, 5), rnd.uniform(5, 13), rnd.uniform(.4, 5)), (0, 0, 0), rnd.uniform(.6, 1.4)); o.visible_shadow = False
    p0 = o.location.copy()
    for t in (0, 2, 4): K(o, 'location', t, p0 + Vector((rnd.uniform(-.5, .5), 0, rnd.uniform(-.3, .5))) , 'SINE')
# ring motion: slow-motion fall, two bounces, a decaying spin and wobble
def pose(t):
    T1 = .72
    if t < T1: z = 2.0 * (1 - (.30 + .70 * t / T1) ** 2) / (1 - .09)
    elif t < 1.30: q = (t - T1) / .58; z = .42 * 4 * q * (1 - q)
    elif t < 1.62: q = (t - 1.30) / .32; z = .10 * 4 * q * (1 - q)
    else: z = 0
    d = math.exp(-max(0, t - .72) * 2.1) if t > .72 else 1
    k = 1 - ss((t - .3) / 2.0); e = max(0, 1 - ss((t - 1.9) / .7))
    if t < T1: rx, ry = toss.wobble(t); return toss.height(t) - C.z, toss.spin(t), rx, ry   # the throw begun in shot 5
    return z, 2 * math.pi * k ** 1.5, .34 * d * math.sin(t * 9 + .6) * e, .40 * d * math.cos(t * 7.) * e
for f in range(0, int(CUT * FPS) + 2):
    t = f / FPS; z, sp, rx, ry = pose(t)
    K(ringE, 'location', t, (0, 0, C.z + z), 'LINEAR'); K(ringE, 'rotation_euler', t, (rx, ry, sp), 'LINEAR')

# ------------------------------------------------------------ Lanka
g_ = 1024; yy, xx = np.mgrid[0:g_, 0:g_].astype(np.float32) / g_; col = np.zeros((g_, g_, 3), np.float32) + np.array((.62, .40, .17)); em = np.zeros((g_, g_, 3), np.float32)
rs = np.random.RandomState(5); fine = np.kron(rs.rand(128, 128), np.ones((8, 8)))[..., None]; col *= .72 + .4 * fine; ny, nx = 4, 6
for j in range(ny):
    fy = yy * ny - j; band_ = (fy > .0) & (fy < .10); col[band_] = (.85, .55, .20); col[(fy > .10) & (fy < .125)] = (.10, .06, .03)
    for i in range(nx):
        X = (xx * nx - i - .5) / .24; Y = (fy - .30) / .44; inn = (abs(X) < 1) & (Y > 0) & (Y < 1 + .3 * np.sqrt(np.clip(1 - X * X, 0, 1)) - .3 + .3 * (1 - abs(X)))
        fr = (abs(X) < 1.35) & (Y > -.08) & (Y < 1.28 - .25 * abs(X)); col[fr & ~inn] = (.80, .52, .20); lit = rs.rand() < .5; col[inn] = (.03, .02, .015)
        if lit: em[inn] = np.array((1, .46, .12)) * rs.uniform(.35, 1.)
CI, EI = img('cityC', col), img('cityE', em)
def city_mat(name, tint, metal, es):
  CM = mats.principled(name, (.6, .4, .2), .55, metal); N, L = CM.node_tree.nodes, CM.node_tree.links; p = N['Principled BSDF']
  tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / 13,) * 3; L.new(tc.outputs['Object'], mp.inputs['Vector'])
  for im, so in ((CI, 'Base Color'), (EI, 'Emission Color')):
    t = N.new('ShaderNodeTexImage'); t.image = im; t.projection = 'BOX'; L.new(mp.outputs[0], t.inputs['Vector']); q = N.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = 'MULTIPLY'; q.inputs[0].default_value = 1; L.new(t.outputs['Color'], q.inputs[6]); q.inputs[7].default_value = (*(tint if so == 'Base Color' else (1, 1, 1)), 1); L.new(q.outputs[2], p.inputs[so])
  p.inputs['Emission Strength'].default_value = es; return CM
CMS = [city_mat('cityGold', (1, 1, 1), .35, .9), city_mat('cityDark', (.16, .15, .20), .1, .28), city_mat('cityPale', (1.0, 1.15, 1.6), .0, .5)]
RG = mats.principled('roofgold', (.85, .50, .16), .33, 1.); RK = mats.pbr_mat('rock', 'Rock030', .05, (.26, .24, .28))
bmCs, bmRs = [bmesh.new() for _ in range(3)], [bmesh.new() for _ in range(2)]; bmC, bmR = bmCs[0], bmRs[0]
def bx(bm, c, s):
    v = bmesh.ops.create_cube(bm, size=1)['verts']; bmesh.ops.scale(bm, vec=s, verts=v); bmesh.ops.translate(bm, vec=c, verts=v)
def lt(bm, prof, loc, segs=20):
    R = [[bm.verts.new((loc[0] + r * math.cos(6.2832 * i / segs), loc[1] + r * math.sin(6.2832 * i / segs), loc[2] + z)) for i in range(segs)] for r, z in prof]
    for a, b in zip(R, R[1:]):
        for i in range(segs): bm.faces.new((a[i], a[(i + 1) % segs], b[(i + 1) % segs], b[i]))
DOME = [(1, 0), (1.14, .12), (1.18, .4), (1.05, .8), (.75, 1.15), (.4, 1.4), (.16, 1.55), (.2, 1.62), (.10, 1.72), (.05, 1.9), (.01, 2.3)]
SHIK = [(1, 0), (1.02, .5), (.93, 1.1), (.78, 1.8), (.58, 2.5), (.40, 3.0), (.52, 3.08), (.52, 3.25), (.22, 3.4), (.16, 3.6), (.03, 4.1)]
ROOFS = []
def tower(x, y, z, w, h, tiers, kind, q=0):
    bmC, bmR = bmCs[q], bmRs[1 if q == 1 else 0]
    for i in range(tiers):
        k = 1 - .2 * i; hh = h / tiers; bx(bmC, (x, y, z + hh * (i + .5)), (w * k, w * k, hh)); bx(bmR, (x, y, z + hh * (i + 1)), (w * k + .9, w * k + .9, .45))
        if w > 7 and i < tiers - 1:
            for sx in (-1, 1): lt(bmR, [(r * w * .07, q * w * .07) for r, q in DOME], (x + sx * w * k * .42, y - w * k * .42, z + hh * (i + 1)), 12)
    r = w * (1 - .2 * (tiers - 1)) * .46; P = SHIK if kind else DOME; lt(bmR, [(a * r, b * r) for a, b in P], (x, y, z + h + .2), 24); ROOFS.append((x, y - w * .5, z + h, w))
CZ = -34
terr = lambda x, y: CZ + (y - 150) * .40 + 13 * math.exp(-(x / 22) ** 2) * ss((y - 160) / 60)
for row in range(10):
    y = 150 + row * 11; x = -64 + rnd.uniform(0, 6)
    while x < 64:
        big = rnd.random() < .16; w = rnd.uniform(9, 13) if big else rnd.uniform(3.6, 8.5); h = (rnd.uniform(18, 27) if big else rnd.uniform(5, 15)) + row * .5; q = rnd.choices((0, 1, 2), (.36, .46, .18))[0]
        tower(x, y + rnd.uniform(-4, 4), terr(x, y) - 3, w, h + 3, 4 if big else rnd.choice((1, 2, 2, 3)), rnd.random() < .5, q); x += w + rnd.uniform(.2, 6.5)
tower(0, 240, terr(0, 236) - 2, 24, 52, 6, 1)
for s in (-1, 1): tower(s * 20, 232, terr(s * 21, 232) - 2, 12, 34, 5, 1); tower(s * 36, 226, terr(s * 36, 226) - 2, 9, 22, 3, 0, 1)
for k in range(-9, 10):   # the rampart
    bx(bmC, (k * 8, 140, CZ - 2), (8, 3, 16))
    for q in range(4): bx(bmR, (k * 8 - 3 + q * 2, 139, CZ + 6.7), (1.1, 1.2, 1.5))
    if k % 3 == 0: lt(bmC, [(3.2, 0), (3, 17)], (k * 8, 138.5, CZ - 10), 20); lt(bmR, [(a * 3.2, b * 3) for a, b in DOME], (k * 8, 138.5, CZ + 7), 20)
RD = mats.principled('roofdark', (.10, .055, .045), .6, .5)
for b_, m_ in zip(bmCs, CMS): core.obj_from_bm('cityB', b_, m_, 'lanka')
for b_, m_ in zip(bmRs, (RG, RD)):   # round domes and spires stay round; corners stay sharp
    o_ = core.obj_from_bm('cityR', b_, m_, 'lanka', smooth=True)
    try: o_.data.set_sharp_from_angle(angle=math.radians(50))
    except Exception as e: print('sharp', e)
hill = bmesh.new(); hv = [[hill.verts.new((x * 6, 130 + y * 6, terr(x * 6, 130 + y * 6) - 2 + 2 * math.sin(x * 1.7 + y) - (40 if y == 0 else 0))) for y in range(26)] for x in range(-24, 25)]
for a, b in zip(hv, hv[1:]):
    for j in range(25): hill.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
core.obj_from_bm('hill', hill, RK, 'lanka')
moon = mats.emit_mat('moon', (1, .075, .006), 1.25); bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=64, radius=34); mo = core.obj_from_bm('moon', bm, moon, 'lanka', loc=(-150, 1100, 150)); mo.rotation_euler = (math.pi / 2, 0, 0)

# ------------------------------------------------------------ fire cards
def card_mat(name, kind, n, off, k):
    m = bpy.data.materials.new(name); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); L = T.links; N = T.nodes
    t = N.new('ShaderNodeTexImage'); d = os.path.join(core.ROOT, 'out/ringtest/fire_' + (A.get('ringtag', 'ring150') if kind == 'ring' else kind)); im = bpy.data.images.load(os.path.join(d, 'f0000.jpg')); im.source = 'SEQUENCE'; t.image = im
    iu = t.image_user; iu.frame_duration = n; iu.frame_start = 1 - off; iu.frame_offset = -1; iu.use_cyclic = True; iu.use_auto_refresh = True; t.extension = 'CLIP'
    e = N.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = k
    if kind == 'pyre':
        uv = N.new('ShaderNodeUVMap'); sp = N.new('ShaderNodeSeparateXYZ'); mr = N.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs[1].default_value = .08; mr.inputs[2].default_value = .34; mr.inputs[4].default_value = k
        L.new(uv.outputs[0], sp.inputs[0]); L.new(sp.outputs['Y'], mr.inputs[0]); L.new(mr.outputs[0], e.inputs['Strength'])
    tr = N.new('ShaderNodeBsdfTransparent'); ad = N.new('ShaderNodeAddShader'); o = N.new('ShaderNodeOutputMaterial')
    tn = N.new('ShaderNodeMix'); tn.data_type = 'RGBA'; tn.blend_type = 'MULTIPLY'; tn.inputs[0].default_value = 1; tn.inputs[7].default_value = (1, .60, .34, 1) if kind == 'pyre' else (1, 1, 1, 1); L.new(t.outputs['Color'], tn.inputs[6]); L.new(tn.outputs[2], e.inputs['Color']); L.new(e.outputs[0], ad.inputs[0]); L.new(tr.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], o.inputs[0]); m.surface_render_method = 'BLENDED'; return m, e
def card(name, mat, loc, w, h, g, base=0.):
    me = bpy.data.meshes.new(name); me.from_pydata([(-w / 2, 0, -base * h), (w / 2, 0, -base * h), (w / 2, 0, h - base * h), (-w / 2, 0, h - base * h)], [], [(0, 1, 2, 3)]); ul = me.uv_layers.new()
    for l, c in zip(me.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): ul.data[l.index].uv = c
    me.materials.append(mat); o = bpy.data.objects.new(name, me); o.location = loc; o.visible_shadow = False; core.coll(g).objects.link(o); return o
TF = 2.95; RM, RE = card_mat('ringfire', A.get('ring', 'ring'), 116, -int(round(TF * FPS)), 1.)
nt = NT(RM); o3 = nt('SeparateXYZ', Vector=nt('TexCoord').outputs['UV']); x_ = nt.m('MULTIPLY', nt.m('SUBTRACT', o3.outputs[0], .5), 2.0); z_ = nt.m('MULTIPLY', nt.m('SUBTRACT', o3.outputs[1], .75 / 2.6), 2.6); rh = nt.m('SQRT', nt.m('ADD', nt.m('MULTIPLY', x_, x_), nt.m('MULTIPLY', z_, z_)))
RCH, SPR = nt('Value').outputs[0], nt('Value').outputs[0]; dd = nt.m('DIVIDE', nt.m('ABSOLUTE', nt.m('SUBTRACT', rh, .47)), RCH); th_ = nt.m('ARCTAN2', nt.m('ABSOLUTE', x_), nt.m('MULTIPLY', z_, -1.))
mp_ = nt('Mapping', Vector=nt('TexCoord').outputs['UV']); K(mp_.inputs['Location'], 'default_value', 0, (0, 0, 0), 'LINEAR'); K(mp_.inputs['Location'], 'default_value', END, (0, -8., 2.), 'LINEAR'); nz_ = nt.m('SUBTRACT', nt('TexNoise', Scale=9., Detail=4., Vector=mp_.outputs[0]).outputs[0], .5)   # ragged, licking edges
nt.l(nt.m('MULTIPLY', nt.rng(nt.m('ADD', dd, nt.m('MULTIPLY', nz_, 2.6)), .25, 1., 1., 0.), nt.rng(nt.m('SUBTRACT', nt.m('ADD', SPR, nt.m('MULTIPLY', nz_, 1.6)), th_), 0., .8)), RE.inputs['Strength'])
for t_, v_ in ((0, .02), (TF, .02), (3.40, .16), (3.75, .55), (4.15, 1.9), (4.6, 12.)): K(RCH, 'default_value', t_, v_, 'SINE')
for t_, v_ in ((0, 0.), (TF, 0.), (3.65, 5.)): K(SPR, 'default_value', t_, v_, 'SINE')
rf = card('rf', RM, (C.x, -.07, C.z - .75), 2.0, 2.6, 'fire'); 
GLO = np.exp(-((np.mgrid[0:128, 0:128][0] / 63.5 - 1) ** 2 + (np.mgrid[0:128, 0:128][1] / 63.5 - 1) ** 2) * 4.5); GLO = np.clip(GLO - .012, 0, 1); GI = img('glow', (GLO[..., None] * np.array((1, .30, .05))).astype(np.float32))
gm = bpy.data.materials.new('glow'); gm.use_nodes = True; T = gm.node_tree; T.nodes.clear(); t = T.nodes.new('ShaderNodeTexImage'); t.image = GI; e = T.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = .045; a_ = T.nodes.new('ShaderNodeAddShader'); o_ = T.nodes.new('ShaderNodeOutputMaterial'); tr = T.nodes.new('ShaderNodeBsdfTransparent')
T.links.new(t.outputs[0], e.inputs[0]); T.links.new(e.outputs[0], a_.inputs[0]); T.links.new(tr.outputs[0], a_.inputs[1]); T.links.new(a_.outputs[0], o_.inputs[0]); gm.surface_render_method = 'BLENDED'
PY = [card_mat('pyre%d' % i, 'pyre', 80, i * 13, .95)[0] for i in range(6)]
vis = sorted([r for r in ROOFS if abs(r[0]) < r[1] * .24], key=lambda r: rnd.random()); vis = [r for r in ROOFS if r[3] > 11] + vis[:40]
for k, (x, y, z, w) in enumerate(vis):
    t0 = CUT - .3 + 3.3 * (k / len(vis)) ** .75 if k > 2 else CUT + (.0, 1.3, 2.0)[k]; s = rnd.uniform(2.0, 3.6) * min(w, 11) * 1.12; o = card('py', PY[k % 6], (x + rnd.uniform(-2, 2), y + w * .75, z - w * .5 - s * .30), s * rnd.choice((-1, 1)), s * 1.45, 'lanka')
    gl = card('gl', gm, (x, y + 3, z - s * 1.6), s * 3.6, s * 3.6, 'lanka')
    for q in (o, gl):
        K(q, 'scale', 0, (.001,) * 3, 'CONSTANT'); K(q, 'scale', t0, (.05, 1, .02), 'BEZIER'); K(q, 'scale', t0 + .55, (1, 1, 1), 'CONSTANT')
    if k < 24:
        l = core.point_light('fl%d' % k, (x, y - 5, z + 4), 0, (1, .36, .08), 2., 'lanka'); K(l.data, 'energy', t0, 0, 'LINEAR'); K(l.data, 'energy', t0 + .5, 4200, 'LINEAR')
        for f in range(int((t0 + .5) * FPS) + 3, int(END * FPS) + 2, 3): K(l.data, 'energy', f / FPS, 4200 * rnd.uniform(.7, 1.25), 'LINEAR')
def smoke(k, x, y, z, w, h, a, t0):
    m = bpy.data.materials.new('smoke%d' % k); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); N, L = T.nodes, T.links
    uv = N.new('ShaderNodeUVMap'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], sp.inputs[0]); mp = N.new('ShaderNodeMapping'); L.new(uv.outputs[0], mp.inputs[0]); mp.inputs['Scale'].default_value = (1, h / w, 1)
    lo = mp.inputs['Location']; K(lo, 'default_value', 0, (k * 3.1, 0, 0), 'LINEAR'); K(lo, 'default_value', END, (k * 3.1 + .15, -1.5, 1.3), 'LINEAR')
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.2; n.inputs['Detail'].default_value = 7; n.inputs['Roughness'].default_value = .6; n.inputs['Distortion'].default_value = .7; L.new(mp.outputs[0], n.inputs['Vector'])
    im = N.new('ShaderNodeTexImage'); im.image = GI2; f1 = N.new('ShaderNodeMapRange'); f1.interpolation_type = 'SMOOTHSTEP'; f1.inputs[1].default_value = .40; f1.inputs[2].default_value = .66; L.new(n.outputs['Fac'], f1.inputs[0])
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(im.outputs[0], mu.inputs[0]); L.new(f1.outputs[0], mu.inputs[1]); m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L.new(mu.outputs[0], m2.inputs[0]); K(m2.inputs[1], 'default_value', t0, 0., 'SINE'); K(m2.inputs[1], 'default_value', t0 + 2.2, a)
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = (.42, .085, .014, 1); e[0].position = .08; e[1].color = (.012, .012, .022, 1); e[1].position = .75; e.new(.30).color = (.060, .026, .024, 1); L.new(sp.outputs['Y'], r.inputs[0])
    em = N.new('ShaderNodeEmission'); mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = 1.5; L.new(n.outputs['Fac'], mm.inputs[0]); L.new(mm.outputs[0], em.inputs[1]); L.new(r.outputs[0], em.inputs[0]); tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); o = N.new('ShaderNodeOutputMaterial')
    L.new(m2.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0]); m.surface_render_method = 'BLENDED'; card('smoke', m, (x, y, z), w, h, 'lanka')
GI2 = img('soft', np.clip(GLO * 1.8, 0, 1).astype(np.float32), True)
for k, (x, y, z, w, h, a, dt) in enumerate(((-30, 262, 4, 92, 130, .97, -.6), (26, 263, 8, 96, 140, .97, .0), (0, 258, 30, 70, 116, .95, .5), (-40, 214, -20, 60, 84, .85, .1), (38, 206, -22, 60, 80, .85, .5), (-14, 190, -30, 62, 66, .75, .4), (20, 178, -34, 62, 60, .7, .9), (-4, 168, -36, 50, 44, .6, 1.2), (0, 148, -42, 100, 50, .6, 1.3))): smoke(k, x, y, z, w, h, a, CUT + dt)
# the burning loop: cloth-wrapped, its end trailing away up out of frame
pts = []
for i in range(40): q = i / 40; pts.append(Vector((1.9 - 1.42 * q ** .9, .34 * (1 - q) + .10, C.z + 1.7 * (1 - q) ** 1.5 + .0)))
for i in range(121): a = 2 * math.pi * 1.04 * i / 120; pts.append(Vector((.48 * math.cos(a), .10 - .10 * i / 120, C.z - .48 * math.sin(a))))
rag = mats.pbr_mat('rag', 'Fabric030', 3., (.16, .085, .05)); p = rag.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = (1, .16, .02, 1); p.inputs['Emission Strength'].default_value = .10
def curve(name, P, r, fl=1.):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; s = c.splines.new('POLY'); s.points.add(len(P) - 1)
    for q, v in zip(s.points, P): q.co = (*v, 1)
    o = bpy.data.objects.new(name, c); c.materials.append(rag); core.coll('fire').objects.link(o)
curve('tail', pts, .042)
hel = []
for i in range(len(pts) * 8 - 8):
    j, f_ = divmod(i, 8); a, b = pts[j], pts[j + 1]; q = a.lerp(b, f_ / 8); tn = (b - a).normalized(); n1 = tn.cross(Vector((0, 1, 0))).normalized(); th = i * .33; hel.append(q + (n1 * math.cos(th) + tn.cross(n1) * math.sin(th)) * .036)
curve('wrap', hel, .017)
rl = core.point_light('rl', (0, -.35, C.z), 26, (1, .36, .08), .3, 'fire')
EM = mats.emit_mat('ember', (1, .30, .04), 11)
for k in range(110):
    if k == 0: bpy.ops.mesh.primitive_ico_sphere_add(radius=.0065, subdivisions=2); eo = bpy.context.object; eo.data.materials.append(EM); emh = eo.data; [c.objects.unlink(eo) for c in list(eo.users_collection)]
    y = rnd.uniform(-1.6, 5); o = put(emh, (0, 0, 0), (0, 0, 0), rnd.uniform(.5, 1.5) * (1 + max(0, y) * .35), 'fire'); o.visible_shadow = False
    a = rnd.random() * 6.28; p0 = Vector((rnd.uniform(-1, 1) * (1 + max(0, y) * .3), y, C.z - 2.6 + rnd.uniform(0, 3))); v = Vector((rnd.uniform(-.15, .35), 0, rnd.uniform(.45, 1.1)))
    for q in range(-2, 8): t = CUT + q * .62; K(o, 'location', t, p0 + v * (t - CUT) + Vector((math.sin(q * 1.7 + a) * .07, 0, math.cos(q * 2.3 + a) * .03)), 'BEZIER')

# ------------------------------------------------------------ world, lights, camera
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB')
L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(sx.outputs['Z'], r.inputs[0]); L.new(r.outputs[0], N['Background'].inputs[0]); e = r.color_ramp.elements
e[0].position = 0; e[0].color = (.075, .055, .085, 1); e[1].position = .8; e[1].color = (.004, .010, .030, 1); e.new(.16).color = (.022, .034, .080, 1)
bg = N['Background'].inputs[1]; K(bg, 'default_value', 0, .55); K(bg, 'default_value', SW, 1.)
rd = N.new('ShaderNodeValToRGB'); L.new(sx.outputs['Z'], rd.inputs[0]); e = rd.color_ramp.elements; e[0].position = 0; e[0].color = (.34, .055, .020, 1); e[1].position = .75; e[1].color = (.010, .020, .062, 1); e.new(.07).color = (.20, .058, .034, 1); e.new(.20).color = (.040, .044, .082, 1); e.new(.40).color = (.028, .042, .105, 1)
mxw = N.new('ShaderNodeMix'); mxw.data_type = 'RGBA'; L.new(r.outputs[0], mxw.inputs[6]); L.new(rd.outputs[0], mxw.inputs[7]); L.new(mxw.outputs[2], N['Background'].inputs[0]); K(mxw.inputs[0], 'default_value', 0, 0.); K(mxw.inputs[0], 'default_value', SW, 1.)
def area(name, loc, at, size, en, col, g):
    d = bpy.data.lights.new(name, 'AREA'); d.size = size; d.energy = en; d.color = col; o = bpy.data.objects.new(name, d); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); core.coll(g).objects.link(o); return o
sun = core.Sun(1.2); sun(0, 38, 58, 3.4, col=(.55, .70, 1.)); sun(SW, 188, 9, 1.3, col=(1, .32, .12)); dawn = core.Sun(6.); dawn(0, -38, 34, 0., col=(.30, .46, 1.)); dawn(SW, -38, 34, .85, col=(.30, .46, 1.))
area('soft', (-3.2, -1.5, 3.2), C, 2.4, 95, (.55, .72, 1), 'grove'); area('back', (2.4, 3.4, 2.4), C, 1.4, 150, (.75, .85, 1), 'grove')
warm = area('warm', (1.9, 1.4, 1.1), C, 1.2, 40, (1, .42, .12), 'grove'); K(warm.data, 'energy', 0, 40, 'LINEAR'); K(warm.data, 'energy', 2.5, 60, 'SINE'); K(warm.data, 'energy', CUT - 1 / FPS, 620)
fw = core.point_light('fw', (0, .9, .35), 0, (1, .33, .06), .25, 'grove'); K(fw.data, 'energy', 2.4, 0, 'SINE'); K(fw.data, 'energy', CUT - 1 / FPS, 150)
fl_ = core.point_light('flamelight', (0, -.38, C.z + .1), 0, (1, .40, .09), .3, 'grove'); K(fl_.data, 'energy', TF, 0, 'SINE'); K(fl_.data, 'energy', CUT, 22)   # the flames light the leaves
cam = core.Cam(50, .12, 3000); fr = 1 / FPS
cam(0, (0, -2.85, C.z + 2.0), (0, 0, C.z + 2.0), focus=2.85, fstop=.16); cam(.72, (.45, -2.35, 3.0), (0, 0, .80), focus=3.1, fstop=.16, interp='SINE')
cam(1.75, (.10, -1.25, 3.05), (0, -.04, 1.02), focus=2.26, fstop=.26); cam(2.15, (.06, -1.35, 2.95), (0, -.04, 1.0), focus=2.24, fstop=.26); cam(3.4, (0, -3.35, C.z + .02), C, focus=3.28, fstop=.10); cam(CUT - fr, (0, -3.2, C.z), C, focus=3.1, fstop=.10)
cam(CUT, (0, -3.2, C.z), C, focus=3.15, fstop=.14); cam(CUT + .9, (0, -2.95, C.z), C, focus=2.95, fstop=.14); cam(CUT + 1.7, (0, -2.3, C.z + .01), (0, 0, C.z + .02), focus=60, fstop=.6)
cam(CUT + 3.1, (0, .5, C.z + .5), (0, 8, C.z + .75), focus=200, fstop=2.8); cam(END, (0, 7, C.z + 1.5), (0, 16, C.z + 2.1), focus=200, fstop=2.8)
for g, on in (('grove', 1), ('lanka', 0), ('fire', 0)):
    core.show(core.objs(g), 0, bool(on)); core.show(core.objs(g), SW, not on)
ee = sc.eevee
for k, v in (('shadow_step_count', 4), ('shadow_ray_count', 1), ('shadow_pool_size', '1024')):
    try: setattr(ee, k, v)
    except Exception as x: print(k, x)
ee.use_bokeh_jittered = True; ee.bokeh_overblur = 6; print('BOKEH', [p for p in dir(ee) if 'bokeh' in p]); sc.render.use_motion_blur = 'mb' in A; sc.render.motion_blur_shutter = .4; sc.render.use_persistent_data = True
if A.get('pass') == 'fire':   # the ring's flames alone, no blur, to lay over the plates
    rf.animation_data_clear(); rf.hide_render = rf.hide_viewport = False
    for o in list(bpy.data.objects):
        if o not in (rf, cam.obj, cam.tgt): bpy.data.objects.remove(o)
    cam.data.dof.use_dof = False; w.node_tree.animation_data_clear(); N['Background'].inputs[1].default_value = 0 if 'Background' in N else 0
    for q in w.node_tree.nodes:
        if q.type == 'BACKGROUND': q.inputs[1].default_value = 0
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; ee.taa_render_samples = 4; ee.use_raytracing = False
else: core.show([rf], 0, False); [rf.animation_data_clear()]; rf.hide_render = True
if 'pano' in A:   # --pano=3: the same camera, 3 times as wide, scene-linear (EXR): the burning city for shot 7's pull back
    q = float(A['pano']); sc.render.resolution_x = int(1080 * q); ee.shadow_resolution_scale = .5; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36
    if 'jpg' not in A: sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'; sc.render.image_settings.exr_codec = 'DWAA'
    if 'matte' in A: sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'   # the city and its flames alone, premultiplied, no sky
    if 'matte' in A:   # the smoke and the red moon belong to the night (by day the smoke made a face)
        for o in bpy.data.objects:
            if any(q.material and q.material.name.startswith(('smoke', 'moon')) for q in o.material_slots): o.hide_render = True; o.animation_data_clear(); print('HIDE', o.name)
    for m in bpy.data.materials:   # the smoke goes on drifting after END
        if m.name.startswith('smoke') and m.node_tree.animation_data:
            for fc in core.fcurves_of(m.node_tree.animation_data.action):
                if 'Mapping' in fc.data_path: fc.extrapolation = 'LINEAR'
core.run('out/ro/s6', END, cam)
