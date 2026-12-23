# Shot 7, 8.5 s, YUDDHA. Out of burning Lanka: straight back over the sea, the whole city and its fire in the water, night into morning (--pull, see below). Boulders and flowering trees smash in; the camera climbs: one straight line across the whole ocean.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
# --pull: the 52 frames that join shot 6 to the first boulder, rendered on their own: shot 6's last 17 frames and this shot's first 35 (up to T1). Everything is
# keyed in this shot's time; frames are moved by TO so that they start at 1. The city is shot 6 itself, rendered 4.2 times as wide (s6_ring.py --pano=4.2) on a card.
PULL = 'pull' in A; TO = 17 / FPS if PULL else 0.
if PULL: core.F = lambda t: int(round(t * FPS)) + 1 + 17
from mathutils import noise
from rk.storm import Ocean
from rk.yagna import Motes

END = 8.5; T1, T2 = 1.45, 3.75; sc = begin(END, motion=True); sc.eevee.volumetric_samples = 32; rnd = random.Random(7); rs = np.random.RandomState(7)   # metres here
HZ = (.46, .40, .42)
def fog(m, dist, col=HZ, name='fogd'):   # distance haze inside a material
    n = NT(m); src = n.out.inputs[0].links[0].from_socket; d = n('CameraData').outputs['View Distance']; e = n('Emission'); e.inputs[0].default_value = (*col, 1); e.name = 'fogc'; q = n.N.new('ShaderNodeValue'); q.name = name; q.outputs[0].default_value = dist
    k = n.m('SUBTRACT', 1., n.m('EXPONENT', n.m('MULTIPLY', n.m('DIVIDE', d, q.outputs[0]), -1.))); k.node.inputs[1].node if False else None
    mx = n('MixShader'); n.l(n.m('MULTIPLY', k, n('LightPath').outputs['Is Camera Ray']), mx.inputs[0]); n.l(src, mx.inputs[1]); n.l(e.outputs[0], mx.inputs[2]); n.l(mx.outputs[0], n.out.inputs[0]); return q.outputs[0], e.inputs[0]
# exp needs base e
_m = NT.m
def m_(self, op, a, b=None, c=None, clamp=False): return _m(self, 'POWER', 2.71828, a) if op == 'EXPONENT' else _m(self, op, a, b, c, clamp)
NT.m = m_
OC = Ocean('sea', size=60, rep=5, res=15, wave=1.4, chop=1.2, wind=15, col=(.006, .050, .066), seed=5, speed=1.); K(OC.mod, 'wave_scale', 0, .22); K(OC.mod, 'wave_scale', T1, 1.4); FD, FC = fog(OC.mat, 900.)
if PULL:
    for fc in core.fcurves_of(OC.obj.animation_data.action):
        if 'time' in fc.data_path:
            for kp in fc.keyframe_points: kp.co[1] = kp.handle_left[1] = kp.handle_right[1] = (kp.co[0] - 1) / FPS - TO
            fc.update()
    OC.mod.repeat_x = OC.mod.repeat_y = 9; OC.obj.location = (-270, -270, 0)   # two more tiles each way: the same waves, out past the city
    K(OC.mod, 'wave_scale', -TO, .30, 'SINE'); K(OC.mod, 'wave_scale', .35, .42, 'SINE'); OC.mod.keyframe_delete('wave_scale', frame=core.F(0))
OD = Ocean('sea2', size=170, rep=12, res=10, wave=2.4, chop=1.1, wind=14, col=(.004, .046, .072), seed=8, speed=1.3); OD.obj.location.y += 700; OD.mod.foam_coverage = -.25; fog(OD.mat, 2600.)
far = core.box('farsea', (0, 4600, -3.5), (16000, 6000, .2), mats.principled('farsea', (.006, .050, .078), .30), 'sea2', part=False); fog(mats.MATS['farsea'], 2600.)
# ---- the causeway: rocks and flowering trees
W, Y0, Y1 = 5.2, -40, 1120.
def rockmesh(seed, sub):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.); r = random.Random(seed); o = V((r.random() * 50, r.random() * 50, 0)); cuts = [(V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(), r.uniform(.55, .85)) for _ in range(9)]
    for v in bm.verts:
        for n_, d in cuts:
            k = v.co.dot(n_) - d
            if k > 0: v.co -= n_ * k * .92
        v.co *= 1 + .16 * noise.fractal(v.co * 1.3 + o, .8, 2.1, 4)
    bm.verts.ensure_lookup_table(); a = np.array([v.co[:] for v in bm.verts], np.float32); f = [tuple(q.index for q in p.verts) for p in bm.faces]; bm.free(); return a, f
RM = mats.pbr_mat('boulder', 'Rock030', .30, (1.15, 1.0, .88), .9, 1.6); n = NT(RM); a = n('Attribute'); a.attribute_name = 'col'; c0 = n.p.inputs['Base Color'].links[0].from_socket; n.l(n.mix(1., c0, a.outputs['Color'], 'MULTIPLY'), n.p.inputs['Base Color']); fog(RM, 1500.)
RO = []
for v in range(8):
    near = v < 4; N_ = 230 if near else 1900; va, fa = rockmesh(v, 3 if near else 1)
    y = rs.uniform(Y0, 60, N_) if near else np.concatenate([rs.uniform(55, 420, N_ * 2 // 3), rs.uniform(420, Y1, N_ - N_ * 2 // 3)]); s = rs.uniform(.55, 1.5, N_) * (1. if near else np.interp(y, (55, 420, Y1), (1., 1.35, 2.2))); x = rs.uniform(-1, 1, N_); x = W * x; z = .15 + .85 * (1 - (np.abs(x) / W) ** 3) - s * .30 + rs.uniform(-.2, .25, N_)
    c = rs.uniform(.65, 1.25, (N_, 1)) * np.array([1., .97, .93]); S = M.Swarm('rocks%d' % v, va, fa, N_, RM, 'bridge', c, smooth=False); RO.append((S, np.stack([x, y, z], -1), rs.rand(N_, 3) * 6.28, np.stack([s * 1.15, s, s * .8], -1), rs.rand(N_)))
BM = mats.pbr_mat('bark', 'Wood066', .5, (.30, .22, .17), 1., 1.4); fog(BM, 1500.)
FLM = M.col_mat('bloom', .6, .3, noise=.1); fog(FLM, 1500.)
# trees lie across the rocks; each is a trunk, some branches and a cloud of blossom
KC = np.array([(.90, .13, .03), (.95, .48, .05), (.85, .32, .42), (.93, .86, .78), (.72, .04, .04)]); pv, pf = M.petal_mesh(.30, .11, .5, .3, 2, 2)
GRN = np.array([(.045, .12, .022), (.07, .16, .03), (.10, .17, .035)]); NT_ = 230; ty = np.concatenate([np.linspace(-34, 60, 30) + rs.uniform(-1.5, 1.5, 30), 60 + (Y1 - 60) * rs.rand(NT_ - 30) ** 1.35]); TRK = []; BL = []
for k in range(NT_):
    an = rnd.uniform(-1.35, 1.35) + (math.pi if rnd.random() < .5 else 0); L = rnd.uniform(5, 8.5) * (1 + ty[k] / 900); base = V((-math.cos(an) * L * .5 + rnd.uniform(-1, 1), ty[k] - math.sin(an) * L * .5, 1.5)); d = V((math.cos(an), math.sin(an), .06)); tip = base + d * L; nb = 6; cols = KC[rnd.randrange(5)]
    TRK.append((base, tip, .26, ty[k])); br = [(base + d * L * q, (d + V((rnd.gauss(0, .5), rnd.gauss(0, .5), rnd.uniform(.0, .8)))).normalized(), L * .32) for q in (.45, .58, .70, .8, .9, .98)]
    for p, dd, l in br: TRK.append((p, p + dd * l, .10, ty[k]))
    nn = 2200 if ty[k] < 25 else 260 if ty[k] < 160 else 110
    for _ in range(nn): p, dd, l = rnd.choice(br); q = p + dd * l * rnd.uniform(.25, 1.1) + V((rnd.gauss(0, .75), rnd.gauss(0, .75), rnd.gauss(0, .55))) * (1 + ty[k] / 900); BL.append((*q, ty[k], *((cols if rnd.random() < .42 else GRN[rnd.randrange(3)]) * rnd.uniform(.7, 1.15)), 1.1 * (.72 if ty[k] < 25 else 1.7 if ty[k] < 160 else 3.0 * (1 + ty[k] / 900))))
BL = np.array(BL, np.float32); BS = M.Swarm('blooms', pv, pf, len(BL), FLM, 'bridge', BL[:, 4:7]); brot = rs.rand(len(BL), 3) * 6.28
cv, cf = M.lathe_arr([(1, 0), (.62, 1.)], 7); TR = np.array([(*a, *b, r, y) for a, b, r, y in TRK], np.float32); TS = M.Swarm('trunks', cv, cf, len(TR), BM, 'bridge'); dv = TR[:, 3:6] - TR[:, :3]; tl = np.linalg.norm(dv, axis=1); trot = np.stack([0 * tl, np.arccos(np.clip(dv[:, 2] / tl, -1, 1)), np.arctan2(dv[:, 1], dv[:, 0])], -1)
front = lambda t: 26 + 1150 * ss(t, T2 - .3, END - 1.3) ** 1.6
drop = lambda y, fr_, j: np.where(y > fr_, -99., np.where(y > fr_ - 26, ((y - (fr_ - 26)) / 26 * (.6 + .4 * j)) ** 2 * 24, 0.))
# ---- petals pour down the finished road
NP_ = 26000; py = Y0 + (Y1 - Y0) * rs.rand(NP_) ** 1.25; PETP = np.stack([rs.uniform(-1, 1, NP_) * W * .82, py, 1.35 + rs.rand(NP_) * .25], -1); PC = KC[rs.randint(0, 5, NP_)] * rs.uniform(.8, 1.2, (NP_, 1)); PCM = M.col_mat('petm', .6, .3, noise=.05); fog(PCM, 1500.); PT = M.Swarm('petals', *M.petal_mesh(.6, .30, .2, .2, 1, 1), NP_, PCM, 'petals', PC, shadow=False); prt = rs.rand(NP_, 3) * np.array([.5, .5, 6.28])
# ---- splashes: a torn sheet of water, drops, spray
WM = mats.principled('water', (.70, .84, .86), .12); q = WM.node_tree.nodes['Principled BSDF']; q.inputs['Subsurface Weight'].default_value = .4; q.inputs['Subsurface Radius'].default_value = (.4, .8, 1.); fog(WM, 900.)
def spray_mat(k, st=1.):
    m = bpy.data.materials.new('spray%d' % k); m.use_nodes = True; n = NT(m, True); uv = n('TexCoord').outputs['UV']; c = n('VectorMath', {'operation': 'DISTANCE'}); n.l(uv, c.inputs[0]); c.inputs[1].default_value = (.5, .40, 0); mp = n('Mapping', Vector=uv); mp.inputs['Location'].default_value = (k * 2.31, k * 1.7, 0); z = n('TexNoise', Scale=4.2, Detail=10., Roughness=.68, Distortion=.5, Vector=mp.outputs[0]); a = n.m('MULTIPLY', n.rng(c.outputs['Value'], .06, .5, 1., 0.), n.rng(z.outputs[0], .36, .66)); ks = n('Value'); ks.outputs[0].default_value = 0.
    e = n('Emission', Color=n.ramp(z.outputs[0], [(.38, (.30, .38, .44)), (.70, (1., .90, .84))]), Strength=st); mx = n('MixShader'); n.l(n.m('MULTIPLY', a, ks.outputs[0]), mx.inputs[0]); n.l(n('BsdfTransparent').outputs[0], mx.inputs[1]); n.l(e.outputs[0], mx.inputs[2]); n.l(mx.outputs[0], n('OutputMaterial').inputs[0]); m.surface_render_method = 'BLENDED'; return m, ks.outputs[0]
class Splash:
    def __init__(s, t0, at, size, nd=15000, np_=11, seed=0):
        s.t0, s.at, s.k = t0, np.array(at, np.float32), size; s.r = r = np.random.RandomState(seed); s.M = Motes('drops%d' % seed, nd, WM, 'splash'); a = r.uniform(0, 6.283, nd); c = r.rand(nd); s.lump = 1 + .55 * np.sin(a * 3 + seed) + .35 * np.sin(a * 7 + 2 * seed); up = r.uniform(.35, 1.05, nd) ** .7; s.v = np.stack([np.cos(a) * (.18 + .55 * c), np.sin(a) * (.18 + .55 * c), 1.75 * up * (1 - .45 * c)], -1) * (s.lump * r.uniform(.6, 1.1, nd))[:, None]; s.dl = r.rand(nd) ** 1.6 * .42; s.sz = .006 + .026 * r.rand(nd) ** 5
        s.P = []
        for k in range(np_):
            m, ks = spray_mat(seed * 20 + k); me = bpy.data.meshes.new('sp'); me.from_pydata([(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [], [(0, 1, 2, 3)]); ul = me.uv_layers.new(); [setattr(ul.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m); o = M.link(bpy.data.objects.new('sp', me), 'splash'); o.visible_shadow = False; s.P.append((o, ks, r.uniform(-1, 1), r.uniform(-.8, .8), r.uniform(.5, 1.2), r.rand() * 6.28))
    def put(s, t, cam):
        q = t - s.t0; k = s.k
        if q < 0 or q > 2.4:
            s.M.put(np.full((s.M.n, 3), -99.), 0.); [setattr(ks, 'default_value', 0.) for _, ks, *_ in s.P]; return
        sp = 3.3 * math.sqrt(k); q_ = np.maximum(q - s.dl, 0)[:, None]; P = s.at + s.v * sp * q_ * (1 - .18 * q_); P[:, 2] -= .5 * 5.2 * q_[:, 0] ** 2; s.M.put(P, np.where((P[:, 2] < -1.2) | (q_[:, 0] <= 0), 0, s.sz * k ** .6), s.v * sp * .028)
        for o, ks, a, b, c, ph in s.P: g_ = 1 - math.exp(-q * 3.4); o.location = V(s.at) + V((a * k * .62 * g_, b * k * .16 - k * .62, k * (.10 + .62 * c * g_ - .10 * q * q))); w = k * (.35 + .75 * g_ * c); o.scale = (w * .8, 1, w); d = V(cam) - o.location; o.rotation_euler = (0, 0, math.atan2(d.x, -d.y) if True else 0); ks.default_value = 1.15 * ss(q, 0, .06) * (1 - ss(q, .5, 1.7))
BIG = [(T1 + .32, V((-.4, 2., 0)), 3.0), (T1 + 1.05, V((2.6, -3.5, 0)), 2.4), (T1 + 1.75, V((.2, -9.0, 0)), 3.0)]; SPS = [Splash(t0 + .02, at, 5.4 * r / 3, seed=i + 1) for i, (t0, at, r) in enumerate(BIG)]; BO = []
for i, (t0, at, r) in enumerate(BIG): va, fa = rockmesh(20 + i, 4); S = M.Swarm('big%d' % i, va, fa, 1, RM, 'splash', np.ones((1, 3)), smooth=True); BO.append(S)
FS = [];
for k in range(26): m, ks = spray_mat(200 + k, .9); me = bpy.data.meshes.new('fs'); me.from_pydata([(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [], [(0, 1, 2, 3)]); ul = me.uv_layers.new(); [setattr(ul.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m); o = M.link(bpy.data.objects.new('fs', me), 'front'); o.visible_shadow = False; FS.append((o, ks, rnd.uniform(-1, 1), rnd.random(), rnd.uniform(.6, 1.3)))
# ---- the ember, and the ring it leaves
EM = mats.emit_mat('ember', (1, .26, .03), 60); em = M.Swarm('ember', *M.ico(1., 2), 1, EM, 'ember', shadow=False); el = core.point_light('el', (0, 0, 2), 60, (1, .34, .08), .05, 'ember'); EV = V((0, -10.5, .08)); st = [spray_mat(300 + k, .16) for k in range(5)]; SO = []
for k, (m, ks) in enumerate(st): me = bpy.data.meshes.new('steam'); me.from_pydata([(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [], [(0, 1, 2, 3)]); ul = me.uv_layers.new(); [setattr(ul.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m); o = M.link(bpy.data.objects.new('steam', me), 'ember'); o.visible_shadow = False; SO.append((o, ks, rnd.uniform(-.1, .1), rnd.uniform(.5, 1.)))
cam = core.Cam(35, 2.8, 6000)
lk = bpy.data.materials.new('lanka'); lk.use_nodes = True; n = NT(lk, True); uv = n('TexCoord').outputs['UV']; c = n('VectorMath', {'operation': 'DISTANCE'}); mp = n('Mapping', Vector=uv); mp.inputs['Scale'].default_value = (1, .55, 1); n.l(mp.outputs[0], c.inputs[0]); c.inputs[1].default_value = (.5, .06, 0); z = n('TexNoise', Scale=5., Detail=6., Vector=uv); f = n.m('MULTIPLY', n.rng(c.outputs['Value'], .02, .46, 1., 0.), n.rng(z.outputs[0], .2, .7, .5, 1.)); e = n('Emission', Color=n.ramp(f, [(0, (.35, .03, .006)), (.8, (1., .36, .06))]), Strength=n.m('MULTIPLY', n.m('POWER', f, 2.), 2.3)); ad = n('AddShader'); n.l(e.outputs[0], ad.inputs[0]); n.l(n('BsdfTransparent').outputs[0], ad.inputs[1]); n.l(ad.outputs[0], n('OutputMaterial').inputs[0]); lk.surface_render_method = 'BLENDED'
me = bpy.data.meshes.new('lk'); me.from_pydata([(-46, 0, 0), (46, 0, 0), (46, 0, 30), (-46, 0, 30)], [], [(0, 1, 2, 3)]); ul = me.uv_layers.new(); [setattr(ul.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(lk); M.link(bpy.data.objects.new('lk', me), 'ember').location = (3, 140, -.6)   # Lanka still burning on the horizon
def pose(t):
    c = cam.obj.matrix_world.translation; q = T1 - .55 - t; el.data.energy = 0
    if t < T1: em.put([EV + V((.25 * math.sin(t * 5), 0, .1 + max(0, q) * 1.9))] if q > 0 else [(0, 0, -99)], [(0, 0, 0)], .020); el.location = EV + V((.25 * math.sin(t * 5), -.05, .22 + max(0, q) * 1.9)); el.data.energy = 26 * (1 if q > 0 else max(0, 1 + q * 9))
    for o, ks, x, k in SO: d = max(0, -q); o.location = EV + V((x * (1 + d * 2), .05, .16 + d * .9 * k)); w = .10 + .55 * d * k; o.scale = (w, 1, w * 1.3); ks.default_value = (.8 * ss(d, 0, .05) * (1 - ss(d, .15, .55))) if t < T1 else 0
    for S, (t0, at, r), sp in zip(BO, BIG, SPS): d = t0 - t; z = r * .55 + 21 * d + 3 * d * d if d > 0 else r * .55 + 9 * d; S.put([(at.x, at.y, z)] if t >= T1 - (.3 if PULL else 0) and z > -6 and t < T2 else [(0, 0, -99)], [(t * 2.2 + r, t * 1.3, r)], r * .62); sp.put(t if T1 <= t < T2 else -9, c)
    f = front(t)
    for S, P, R_, s, j in RO: h = drop(P[:, 1], f, j); X = P.copy(); X[:, 2] += h; S.put(X, R_ + (np.clip(h, 0, 30) * .12)[:, None], s)
    h = drop(TR[:, 7], f - 8, .5); X = TR[:, :3].copy(); X[:, 2] += h; TS.put(X, trot, np.stack([TR[:, 6], TR[:, 6], tl], -1)); h = drop(BL[:, 3], f - 8, .5); X = BL[:, :3].copy(); X[:, 2] += h; BS.put(X, brot, BL[:, 7])
    pf_ = Y0 - 30 + 1250 * ss(t, END - 2.0, END - .15) ** 1.3; h = np.where(PETP[:, 1] > pf_, -99., np.clip(PETP[:, 1] - pf_ + 40, 0, 40) * .25); X = PETP.copy(); X[:, 2] += h; PT.put(X, prt, 1 + PETP[:, 1] / 420)
    for o, ks, x, u0, k in FS: u = (u0 + t * 1.6) % 1; y = f - 14 + 9 * u0; s = (4 + 9 * u) * k * (1 + f / 700); o.location = (x * (W + 1.5), y, s * .35); o.scale = (s * .8, 1, s); ks.default_value = .75 * math.sin(math.pi * u) * (1 if T2 <= t < END - 1.35 else 0); d = V(c) - o.location; o.rotation_euler = (-math.atan2(d.z, math.hypot(d.x, d.y)) * .8, 0, math.atan2(d.x, -d.y))
(None if PULL else on_frame(pose))
bg, mp = M.hdri('kloppenheim_06_puresky', .02, float(A.get('rot', 60))); K(bg.inputs[1], 'default_value', 0, .016); K(bg.inputs[1], 'default_value', T1, .75); sun = core.Sun(1.); sun(0, 170, 30, .03, col=(.5, .65, 1)); sun(T1, 148, 20, 4.2, col=(1, .70, .44)); K(FC, 'default_value', 0, (.004, .006, .012, 1)); K(FC, 'default_value', T1, (*HZ, 1)); K(FD, 'default_value', 0, 60.); K(FD, 'default_value', T1, 900.)
cam(0, (.35, -13.6, 1.35), (0, -10.4, .95), lens=40, focus=3.1, fstop=.6); cam(T1 - fr, (.2, -13.2, 1.25), (0, -10.4, .30), focus=2.95, fstop=.6)
cam(T1, (3.6, -15.5, 1.3), (-.1, 0, 3.0), lens=30, focus=16, fstop=1.4); cam(T1 + 1.0, (3.2, -16.2, 1.5), (.7, -2, 2.4), lens=30, focus=14, fstop=1.4); cam(T2 - fr, (1.6, -17.2, 1.9), (.3, -8, 2.8), lens=30, focus=9, fstop=1.4)
cam(T2, (.8, -20, 5.5), (0, 24, .5), lens=28, focus=40, fstop=4); cam(T2 + 1.2, (0, -42, 34), (0, 60, 0), lens=28, focus=80, fstop=5.6); cam(END - 1.2, (0, -70, 235), (0, 235, 0), lens=30, focus=300, fstop=8); cam(END - fr, (0, 60, 112), (0, 68, 0), lens=30, focus=112, fstop=8); cam(END, (0, 60, 112), (0, 68, 0), lens=30, focus=112, fstop=8)
core.show(core.objs('sea'), 0, True); core.show(core.objs('sea'), T2, False); core.show(core.objs('ember'), 0, True); core.show(core.objs('ember'), T1, False)
for g_, a, b in (('sea2', T2, 99), ('bridge', T2, 99), ('petals', END - 2.1, 99), ('splash', T1 - (.3 if PULL else 0), T2), ('front', T2, 99)): core.show(core.objs(g_), 0, False); core.show(core.objs(g_), a, True); (core.show(core.objs(g_), b, False) if b < 50 else 0)
if PULL:
    core.show(core.objs('ember'), -TO, False); core.show(core.objs('ember'), 0, False); core.show(core.objs('sea'), -TO, True)
    # the city on its card
    LD, LH, PW = 146., 42., 4.2; LW = LH * 9 / 16 * PW; LX, LZ = -34.95, -.25; im = bpy.data.images.load(os.path.join(core.ROOT, A.get('city', 'out/ro/full2/pano'), 'p00187.exr')); im.source = 'SEQUENCE'
    try: im.colorspace_settings.name = 'Linear Rec.709'
    except Exception as x: print('cs', x)
    def city(n, vec):
        t = n('TexImage'); t.image = im; iu = t.image_user; iu.frame_duration = 52; iu.frame_start = 1; iu.frame_offset = 186; iu.use_auto_refresh = True; t.extension = 'CLIP'; n.l(vec, t.inputs[0]); x = n('SeparateXYZ', Vector=vec); u, v = x.outputs[0], x.outputs[1]
        return t.outputs[0], n.m('MULTIPLY', n.m('MULTIPLY', n.rng(u, 0., .10), n.rng(u, .90, 1., 1., 0.)), n.rng(v, .80, 1., 1., 0.))   # feathered into the sky
    lm = bpy.data.materials.new('citycard'); lm.use_nodes = True; n = NT(lm, True); c, a = city(n, n('TexCoord').outputs['UV']); FA = n('Value').outputs[0]; HZM = n('Value').outputs[0]; MK = n('Value').outputs[0]; hc = n('CombineXYZ'); [setattr(hc.inputs[k], 'default_value', q) for k, q in enumerate((.62, .52, .50))]; HZC = hc.outputs[0]
    # by morning only the city itself is left on the card (rendered on a clear film), its hills sloping down into the sea
    uv = n('TexCoord').outputs['UV']; i2 = bpy.data.images.load(os.path.join(core.ROOT, 'out/ro/full2/matte/p00206.exr')); i2.source = 'SEQUENCE'; i2.alpha_mode = 'CHANNEL_PACKED'
    try: i2.colorspace_settings.name = 'Linear Rec.709'
    except Exception as x: print('cs', x)
    tm = n('TexImage', Vector=uv); tm.image = i2; iu = tm.image_user; iu.frame_duration = 33; iu.frame_start = 20; iu.frame_offset = 205; iu.use_auto_refresh = True; tm.extension = 'CLIP'
    x = n('SeparateXYZ', Vector=uv); u, v = x.outputs[0], x.outputs[1]; ed = n.m('MINIMUM', u, n.m('SUBTRACT', 1., u)); wob = n('TexNoise', Scale=9., Detail=5., Vector=uv); sl = n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', ed, .035), 3.4), n.m('MULTIPLY', n.m('SUBTRACT', wob.outputs[0], .5), .16)); land = n.rng(n.m('SUBTRACT', sl, v), 0., .035)
    a1 = n.m('MULTIPLY', a, FA); a2 = n.m('MULTIPLY', land, FA); al = n.m('ADD', n.m('MULTIPLY', a1, n.m('SUBTRACT', 1., MK)), n.m('MULTIPLY', n.m('MULTIPLY', a2, tm.outputs['Alpha']), MK))
    sc3 = lambda col, k: (lambda q: (n.l(col, q.inputs[0]), n.l(k, q.inputs['Scale']), q.outputs[0])[2])(n('VectorMath', {'operation': 'SCALE'}))
    c2 = n.mix(HZM, sc3(tm.outputs[0], a2), sc3(HZC, n.m('MULTIPLY', a2, tm.outputs['Alpha'])))
    e = n('Emission', Color=n.mix(MK, sc3(c, a1), c2), Strength=1.); tr = n('BsdfTransparent'); iv = n('CombineXYZ'); [n.l(n.m('SUBTRACT', 1., al), iv.inputs[k]) for k in range(3)]; n.l(iv.outputs[0], tr.inputs[0]); ad = n('AddShader'); n.l(e.outputs[0], ad.inputs[0]); n.l(tr.outputs[0], ad.inputs[1]); n.l(ad.outputs[0], n('OutputMaterial').inputs[0]); lm.surface_render_method = 'BLENDED'
    me = bpy.data.meshes.new('city'); me.from_pydata([(-LW / 2, 0, 0), (LW / 2, 0, 0), (LW / 2, 0, LH), (-LW / 2, 0, LH)], [], [(0, 1, 2, 3)]); ul = me.uv_layers.new(); [setattr(ul.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(lm); co_ = M.link(bpy.data.objects.new('city', me), 'pull'); co_.location = (LX, LD, LZ); co_.visible_shadow = False; co_.visible_glossy = False
    # its fire in the water: each bit of sea looks up where its mirror ray meets the card
    n = NT(OC.mat); ps = n.p; nor = ps.inputs['Normal'].links[0].from_socket; g_ = n('NewGeometry'); inc = n('VectorMath', {'operation': 'SCALE'}); n.l(g_.outputs['Incoming'], inc.inputs[0]); inc.inputs['Scale'].default_value = -1.; rf = n('VectorMath', {'operation': 'REFLECT'}); n.l(inc.outputs[0], rf.inputs[0]); n.l(nor, rf.inputs[1])
    r_ = n('SeparateXYZ', Vector=rf.outputs[0]); p_ = n('SeparateXYZ', Vector=g_.outputs['Position']); tt = n.m('DIVIDE', n.m('SUBTRACT', LD, p_.outputs[1]), n.m('MAXIMUM', r_.outputs[1], .02))
    uu = n.m('ADD', n.m('DIVIDE', n.m('SUBTRACT', n.m('ADD', p_.outputs[0], n.m('MULTIPLY', r_.outputs[0], tt)), LX), LW), .5); vv = n.m('DIVIDE', n.m('SUBTRACT', n.m('ADD', p_.outputs[2], n.m('MULTIPLY', n.m('ABSOLUTE', r_.outputs[2]), tt)), LZ), LH); cv_ = n.N.new('ShaderNodeCombineXYZ'); n.l(uu, cv_.inputs[0]); n.l(vv, cv_.inputs[1]); c, a = city(n, cv_.outputs[0]); fr2 = n('Fresnel'); fr2.inputs['IOR'].default_value = 1.33; n.l(nor, fr2.inputs['Normal']); FR = n('Value').outputs[0]
    n.l(c, ps.inputs['Emission Color']); n.l(n.m('MULTIPLY', n.m('MULTIPLY', a, FR), n.m('ADD', n.m('MULTIPLY', fr2.outputs[0], 2.0), .14)), ps.inputs['Emission Strength'])
    for s_, ks in ((MK, ((-TO, 0.), (.12, 0.), (.46, 1.))), (FA, ((-TO, 1.), (.80, 1.), (1.40, 0.))), (HZM, ((-TO, 0.), (.50, 0.), (1.25, .85))), (FR, ((-TO, 1.), (.62, 1.), (1.30, 0.)))): [K(s_, 'default_value', t_, v_, 'SINE') for t_, v_ in ks]
    # dusk (shot 6's own sky) into morning (this shot's)
    nw = NT(sc.world); sc.world.node_tree.animation_data_clear(); hd = bg.inputs[0].links[0].from_socket; z_ = nw('SeparateXYZ', Vector=nw('TexCoord').outputs['Generated']).outputs['Z']; du = nw.ramp(z_, [(0, (.34, .055, .020)), (.07, (.20, .058, .034)), (.20, (.040, .044, .082)), (.40, (.028, .042, .105)), (.75, (.010, .020, .062))]); DAY = nw('Value').outputs[0]
    sv = nw('VectorMath', {'operation': 'SCALE'}); nw.l(hd, sv.inputs[0]); sv.inputs['Scale'].default_value = .75; nw.l(nw.mix(DAY, du, sv.outputs[0]), bg.inputs[0]); bg.inputs[1].default_value = 1.; K(DAY, 'default_value', .30, 0., 'SINE'); K(DAY, 'default_value', 1.36, 1.)
    for idd in (sun.data, sun.obj): idd.animation_data_clear()
    sun(-TO, 148, 20, 0., col=(1, .70, .44)); K(sun.data, 'energy', .45, 0., 'SINE'); K(sun.data, 'energy', 1.40, 4.2)
    for s_ in (FC, FD): s_.keyframe_delete('default_value', frame=core.F(0))   # the black sea's own haze keys
    for s_, v0, v1 in ((FC, (.10, .036, .030, 1), (*HZ, 1)), (FD, 700., 900.)): K(s_, 'default_value', -TO, v0, 'SINE'); K(s_, 'default_value', .30, v0, 'SINE'); K(s_, 'default_value', 1.36, v1)
    fp = core.box('farpull', (0, 146 + 2000, -1.2), (9000, 4000, .2), mats.principled('farpull', (.006, .050, .066), .3), 'pull', part=False); fog(mats.MATS['farpull'], 500., col=(.12, .04, .03), name='fd2'); fce = [q for q in mats.MATS['farpull'].node_tree.nodes if q.name.startswith('fogc')][0].inputs[0]; K(fce, 'default_value', .30, (.12, .042, .034, 1), 'SINE'); K(fce, 'default_value', 1.36, (*HZ, 1)); core.show([fp], 1.36, False)
    # straight back: from shot 6's frame, down to the water, to the boulder's camera
    for idd in (cam.obj, cam.tgt, cam.data): idd.animation_data_clear()
    d0 = LH / .72; A0 = V((LX, LD - d0, LZ + LH / 2)); B0 = V((3.6, -15.5, 1.3))
    for i in range(0, 56):
        t = i / FPS - TO; e = ss(t, -TO, T1); e = .75 * e + .25 * (1 - (1 - e) ** 2); ez = 1 - (1 - e) ** 1.9; x = A0.x + (B0.x - A0.x) * e; y = A0.y + (B0.y - A0.y) * e; z = A0.z + (B0.z - A0.z) * ez; d_ = V((LX - x, LD - y, 0)).normalized(); pt = math.atan2(1.7, 15.935) * ss(e, .45, 1); r2 = 15.935 + (LD - y - 15.935) * (1 - ss(e, .6, 1))
        lens = 50 * (30 / 50) ** ss(e, .05, 1); cam(t, (x, y, z), (x + d_.x * r2, y + d_.y * r2, z + r2 * math.tan(pt)), lens=lens, focus=d0 + (16 - d0) * ss(e, .75, 1), fstop=8 * (1.4 / 8) ** ss(e, .75, 1), interp='LINEAR')
    on_frame(lambda t: pose(t - TO)); pose(-TO)
else: pose(0)
core.run('out/ro/s7', END, cam)
