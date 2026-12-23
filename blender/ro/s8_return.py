# Shot 8, 9.5 s, YUDDHA. Sunrise; a road of flowers in five colours, flags. The padukas wait on the petals. Two feet step in. "Until he came home."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
from rk import people
END = 9.5; S1, S2 = 5.1, 6.35; sc = begin(END); rnd = random.Random(8); rs = np.random.RandomState(8); g = 's8'   # S1, S2: each foot lands
G = M.gold('gold', .2, (1., .62, .22))
if True: M.paduka('tmp', 'Left', 'tmp', G); [bpy.data.objects.remove(o) for o in core.objs('tmp')]; pw = mats.MATS['pad_wood'].node_tree.nodes['Principled BSDF']; pw.inputs['Coat Weight'].default_value = 0; pw.inputs['Specular IOR Level'].default_value = 0.; pw.inputs['Metallic'].links[0].from_socket.node.inputs[0].default_value if False else None
PT_ = M.paduka('pl', 'Left', g, G); PR_ = M.paduka('pr', 'Right', g, G); PT_.location = (.74, 0, .05); PR_.location = (-.74, 0, .05); PT_.rotation_euler = (0, 0, .06); PR_.rotation_euler = (0, 0, -.06)
# ---- the road
earth = mats.pbr_mat('road', 'Ground054', .12, (.13, .17, .10), 1., 1.); core.box('road', (0, 80, -.25), (400, 500, .5), earth, g, part=False)
KC = np.array([(.90, .045, .03), (1., .42, .02), (.95, .30, .42), (.95, .90, .82), (1., .70, .06)]); FM = M.col_mat('petm', .55, .35, noise=.12)   # five colours
def scatter(name, n, mesh, xw, y0, y1, smin, smax, seed, zmul=1., bias=1.):
    r = np.random.RandomState(seed); y = y0 + (y1 - y0) * r.rand(n) ** bias; x = r.uniform(-1, 1, n) * xw * (1 + .10 * np.sin(y * .31 + seed) * r.rand(n)); x = np.where(r.rand(n) < .12, x * r.uniform(1., 1.35, n), x); S = M.Swarm(name, *mesh, n, FM, g, KC[r.choice(5, n, p=[.24, .26, .18, .18, .14])] * r.uniform(.75, 1.15, (n, 1))); lay = r.rand(n); d = np.hypot(x, (y + .8) * .8); z = .015 + .14 * lay * zmul * (1 + .5 * np.sin(x * .7) * np.cos(y * .5))
    S.put(np.stack([x, y, z], -1), np.stack([r.normal(0, .30, n), r.normal(0, .30, n), r.rand(n) * 6.28], -1), r.uniform(smin, smax, n)); return S
PM5 = M.petal_mesh(.44, .125, .75, .30, 5, 4); scatter('petA', 26000, PM5, 7.4, -9, 16, .55, 1.2, 1); scatter('petB', 26000, M.petal_mesh(.44, .15, .5, .25, 3, 2), 7.4, 14, 90, .9, 1.6, 2, bias=1.3); scatter('petC', 22000, M.petal_mesh(.5, .30, .2, .1, 1, 1), 7.4, 60, 330, 1.2, 2.4, 3, bias=1.4)
heads = [M.marigold(k, .24) for k in range(2)]
for k, h in enumerate(heads):
    n = 150; r = np.random.RandomState(40 + k); S = M.Swarm('heads%d' % k, *h, n, FM, g, KC[r.choice([1, 4, 1], n)]); y = -5 + 60 * r.rand(n) ** 1.6; x = r.uniform(-7, 7, n); bad = (np.abs(x) < 2.0) & (y > -3.6) & (y < 1.6); x[bad] += 3.4 * np.sign(x[bad] + 1e-3); S.put(np.stack([x, y, np.full(n, .16)], -1), np.stack([r.normal(0, .35, n), r.normal(0, .35, n), r.rand(n) * 6], -1), r.uniform(.8, 1.2, n))
# ---- petals still falling
NF = 170; ff = rs.rand(NF, 8); FA = M.Swarm('fall', *PM5, NF, FM, g, KC[rs.randint(0, 5, NF)])
# ---- flags on tall poles down both sides, a gate far off, the sun behind it
fc = [(.90, .20, .02), (.82, .03, .03), (1., .60, .05), (.95, .88, .78)]; FMt = [mats.principled('flag%d' % k, c, .8) for k, c in enumerate(fc)]; [setattr(m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'], 'default_value', .5) for m in FMt]; [setattr(m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'], 'default_value', (1, .5, .3)) for m in FMt]
pole = mats.principled('pole', (.45, .28, .10), .5, .3); FLG = []; nx, nz = 26, 10
for k in range(9):
    for sx in (-1, 1):
        y = 12 + k * 17; x = sx * (9.5 + .8 * (k % 2)); hgt = 21 + 2 * (k % 3); core.lathe('pole', [(.16, 0), (.13, hgt)], pole, g, loc=(x, y, 0), segs=10, part=False); core.lathe('fin', [(.0, 0), (.3, .3), (.36, .6), (.15, 1.), (.0, 1.7)], G, g, loc=(x, y, hgt), segs=16, part=False)
        me = bpy.data.meshes.new('flag'); me.from_pydata([(0, 0, 0)] * ((nx + 1) * (nz + 1)), [], [(i * (nz + 1) + j, (i + 1) * (nz + 1) + j, (i + 1) * (nz + 1) + j + 1, i * (nz + 1) + j + 1) for i in range(nx) for j in range(nz)]); me.materials.append(FMt[(k + (sx > 0)) % 4]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = M.link(bpy.data.objects.new('flag', me), g); FLG.append((me, x, y, hgt, rnd.random() * 6, -sx))
    if k % 2 == 0:   # a garland across the road
        y = 12 + k * 17 + 3; q = np.linspace(-1, 1, 60); P = np.stack([q * 9.5, 0 * q + y, 17 + k * .8 - 3.2 * (1 - q * q)], -1); S = M.Swarm('gar', *heads[0], 60, FM, g, KC[np.arange(60) % 2 * 3 + 1]); S.put(P, rs.rand(60, 3) * 6, 1.9)
gs = mats.principled('gate', (.30, .20, .16), .9); GY = 210
for sx in (-1, 1):
    core.box('tw', (sx * 24, GY, 16), (16, 12, 34), gs, g, part=False)
    for q in range(4): core.box('tt', (sx * 24, GY, 33 + q * 4), (15 - 3 * q, 11 - 2 * q, 4.4), gs, g, part=False); core.box('tl', (sx * 24, GY, 35 + q * 4), (16.4 - 3 * q, 12.4 - 2 * q, .8), gs, g, part=False)
    core.lathe('kal', [(1.6, 0), (2.2, 1), (1.6, 2.4), (.6, 3), (.9, 3.5), (.0, 6)], G, g, loc=(sx * 24, GY, 49), segs=20, part=False)
    core.box('wall', (sx * 100, GY + 6, 10), (136, 6, 22), gs, g, part=False)
a = np.linspace(0, math.pi, 40); M.tube('arch', np.stack([17 * np.cos(a), 0 * a + GY, 26 + 9 * np.sin(a)], -1), 2.4, gs, g, None, False, 10); core.box('lint', (0, GY, 37), (34, 7, 4), gs, g, part=False)
# ---- the one who comes: only feet, and the hem of a bark cloth
skin = people.foot_mat('ram', (.150, .088, .070)); FT = {}
for side, sx, P in (('Left', 1, PT_), ('Right', -1, PR_)): FT[side] = people.bare_foot('foot' + side, side, skin, (0, 0, 0), 0, 10., g)
hemm = mats.principled('bark', (.60, .30, .10), .85); n = NT(hemm); hz_ = n('TexNoise', Scale=5., Detail=8., Vector=n('TexCoord').outputs['Object']); n.l(n.ramp(hz_.outputs[0], [(.3, (.54, .26, .080)), (.7, (.66, .345, .120))]), n.p.inputs['Base Color']); wv = n('TexWave', Scale=22., Distortion=1.2, Vector=n('TexCoord').outputs['Object']); n.l(n.bump(wv.outputs[1], .18, .02), n.p.inputs['Normal']); uvz = n('TexCoord').outputs['UV']; sv = n('SeparateXYZ', Vector=uvz).outputs['Y']; c0 = n.p.inputs['Base Color'].links[0].from_socket; bd = n.m('MAXIMUM', n.m('MULTIPLY', n.m('GREATER_THAN', sv, .012), n.m('LESS_THAN', sv, .030)), n.m('MULTIPLY', n.m('GREATER_THAN', sv, .040), n.m('LESS_THAN', sv, .045))); n.l(n.mix(bd, c0, (.30, .030, .015)), n.p.inputs['Base Color']); n.p.inputs['Subsurface Weight'].default_value = .35; n.p.inputs['Subsurface Radius'].default_value = (.9, .4, .12)
na, nh = 420, 46; hm = bpy.data.meshes.new('hem'); hm.from_pydata([(0, 0, 0)] * ((na + 1) * (nh + 1)), [], [(i * (nh + 1) + j, (i + 1) * (nh + 1) + j, (i + 1) * (nh + 1) + j + 1, i * (nh + 1) + j + 1) for i in range(na) for j in range(nh)]); ul = hm.uv_layers.new(); idx = np.zeros(len(hm.loops), np.int32); hm.loops.foreach_get('vertex_index', idx); ul.data.foreach_set('uv', np.stack([idx // (nh + 1) / na * 6, (idx % (nh + 1)) / nh], -1).astype(np.float32).ravel()); hm.materials.append(hemm); hm.polygons.foreach_set('use_smooth', [True] * len(hm.polygons)); HM = M.link(bpy.data.objects.new('hem', hm), g)
A_, H_ = np.meshgrid(np.linspace(0, 2 * np.pi, na + 1), np.linspace(0, 1, nh + 1), indexing='ij'); fold = np.sin(A_ * 17 + 1.6 * np.sin(A_ * 3) + 1.2 * H_) * .55 + .45 * np.sin(A_ * 31 + 2 + 2 * H_ + 1.4 * np.sin(A_ * 5)) + .9 * np.sin(A_ * 6 + 1.) * .5
ZT = M.PAD_TOP + .05 + .0
def foot(side, t):   # where a foot is: walks in from behind (+y), lands on its paduka
    P = PT_ if side == 'Left' else PR_; land = S1 if side == 'Right' else S2; start = land - (.95 if side == 'Right' else 1.05); home = V(P.location) + V((0, .02, ZT - .05)); q = (t - start) / (land - start)
    y0 = 6.4 if side == 'Right' else 4.6
    if side == 'Left' and t < start: q = 0
    if q <= 0: return home + V((0, y0, 3.2 if side == 'Right' else -.42)), .0
    if q >= 1: d = t - land; return home + V((0, 0, .0)), .0
    e = ss(q); return home + V((.10 * math.sin(math.pi * q) * (1 if side == 'Left' else -1), y0 * (1 - e), 1.55 * math.sin(math.pi * min(1, q ** .8)) * (1 - q ** 3) + (0 if side == 'Right' else -.42 * (1 - e)))), .42 * math.sin(math.pi * q) * (1 - q)
def ss_(x, a, b): y = np.clip((x - a) / (b - a), 0, 1); return y * y * (3 - 2 * y)
def pose(t):
    pos = {}
    for side in ('Left', 'Right'):
        P = PT_ if side == 'Left' else PR_; p, r = foot(side, t); o = FT[side]; o.location = p; o.rotation_euler = (-r, 0, P.rotation_euler[2]); pos[side] = p; o.hide_render = t < S1 - 1.0
    on = t > S1 - 1.0; HM.hide_render = not on; L, R = pos['Left'], pos['Right']; body = V((0, (L.y + R.y) / 2 + .05, 0)); c = np.array([(L.x + R.x) / 2, (L.y + R.y) / 2 + .10]); sy = abs(L.y - R.y) / 2
    top = np.array([0., float(body.y) - .1]); cz = 1 - H_; settle = math.exp(-max(0, t - S2) * 2.4) * math.sin(max(0, t - S2) * 7) * .16
    cx = c[0] * cz + top[0] * H_; cy = (c[1] - .22 * settle - .15) * cz + top[1] * H_; rx = 1.50 + .55 * H_ + fold * .15 * (1 - .55 * H_) + settle * .10 * np.sin(A_ * 2); ry = (1.10 + sy * 1.10 * cz) + .55 * H_ + fold * .15 * (1 - .55 * H_)
    lift = .10 * np.sin(A_ * 5 + t * 1.2) * cz * .5 + (.30 * max(0, L.z - ZT) * np.clip(np.cos(A_), 0, 1) + .30 * max(0, R.z - ZT) * np.clip(-np.cos(A_), 0, 1)) * cz
    X = np.stack([cx + rx * np.cos(A_), cy + ry * np.sin(A_), M.PAD_TOP + 1.18 + lift + H_ * 13.], -1)
    for q in (L, R):   # the cloth goes over a lifted foot, never through it
        yt = q.y - 2.15; w = np.exp(-((X[..., 0] - q.x) / .95) ** 4) * ss_(X[..., 2], q.z - 1.2, q.z - .3) * (1 - ss_(X[..., 2], q.z + 1.3, q.z + 4.2)) * (np.sin(A_) < .1) * ss_(np.array(q.z), ZT + .12, ZT + .5); X[..., 1] -= w * np.maximum(0, X[..., 1] - yt)
    hm.vertices.foreach_set('co', X.astype(np.float32).ravel()); hm.update()
    u = (ff[:, 0] + t * (.09 + .05 * ff[:, 1])) % 1; X = np.stack([(ff[:, 2] - .5) * 13 + .5 * np.sin(t * 1.3 + ff[:, 3] * 6), -1.5 + 34 * ff[:, 4] ** 1.3, 13 * (1 - u) + .1], -1); near = (np.abs(X[:, 0]) < 2.1) & (X[:, 1] < 2.8); X[near, 0] += 2.3 * np.sign(ff[near, 2] - .5); FA.put(X, ff[:, 3:6] * 6.28 + t * (ff[:, 5:8] - .5) * 5, 1.)
    for me, x, y, h, ph, d in FLG: i, j = np.meshgrid(np.arange(nx + 1) / nx, np.arange(nz + 1) / nz, indexing='ij'); W_ = 6.2; Z = h - .4 - (j * (1 - .85 * i)) * 4.2 - .5 * i; w = .55 * i ** .7 * np.sin(i * 7 - t * 5 + ph + j * .8); me.vertices.foreach_set('co', np.stack([x + d * i * W_ * .92, y + w, Z + .2 * np.sin(i * 5 - t * 4 + ph) * i], -1).astype(np.float32).ravel()); me.update()
# before he comes, his shadow: a tall shape we never see slides in from the left between the sun and the padukas
sh_ = core.lathe('shadow', [(1.7, 0), (1.6, 9), (2.3, 13), (1.9, 15), (.7, 15.6), (1.0, 17), (.8, 18.4), (0, 18.8)], mats.principled('shd', (0, 0, 0), 1.), g, segs=32, part=False); sh_.visible_camera = False
def shadow(t): sh_.location = (-13 * (1 - ss(t, 3.0, 3.95)), 13., 0) if 2.9 < t < S1 - 1.0 else (0, 0, -99)
_pose = pose
def pose(t): _pose(t); shadow(t)
on_frame(pose); pose(0)
# ---- sunrise
bg, mp = M.hdri('kloppenheim_06_puresky', .5, float(A.get('rot', 118))); sun = core.Sun(1.2)
for t, el, en, bk in ((0, 9, 4.5, .16), (4., 12, 8.5, .22), (END, 15, 11., .26)): sun(t, 169, el, en, 'SINE', (1, .50 + el * .008, .20 + el * .009)); K(bg.inputs[1], 'default_value', t, bk, 'SINE')
bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=64, radius=34); so = core.obj_from_bm('sundisc', bm, mats.emit_mat('disc', (1, .50, .16), 9), g, loc=(6, 900, 74)); so.rotation_euler = (math.pi / 2, 0, 0); so.visible_shadow = False
hm_, HV = mats.haze_mat('haze', .0042, .75); HV.inputs['Color'].default_value = (1, .72, .46, 1); core.box('hz', (0, 130, 25), (160, 250, 52), hm_, g, part=False)
M.area('key', (-4, -6, 5), (0, -.5, .6), 3, 210, (1, .80, .60), g); M.area('fill', (5, -5, 3), (0, -.5, .6), 3, 60, (1, .86, .80), g); M.area('low', (0, -5, 1.2), (0, -.4, .7), 1.6, 34, (1, .80, .6), g); M.area('rimL', (-7, 3, 2.2), (0, 0, .8), 2.5, 520, (1, .60, .26), g); M.area('rimR', (7, 3.4, 2.), (0, 0, .8), 2.5, 420, (1, .56, .24), g)
for o in [o for o in core.sc.objects if o.type == 'LIGHT' and o.data.type == 'AREA']:   # he stands between them and the sun: the gold goes dark, then the cut
    e_ = o.data.energy; K(o.data, 'energy', 0, e_); K(o.data, 'energy', 3.0, e_, 'SINE'); K(o.data, 'energy', 3.9, e_ * .16); K(o.data, 'energy', S1 - 1.0, e_)
cam = core.Cam(50, .3, 3000)
cam(0, (0, 60, 176), (0, 62, 0), lens=30, focus=176, fstop=4); cam(.35, (0, 52, 160), (0, 60, 0), lens=30, focus=160, fstop=4); cam(2.5, (.35, -10.4, 5.0), (0, .2, 2.2), lens=50, focus=10.6, fstop=.5); cam(S1 - 1.0 - fr, (.2, -8.0, 4.2), (0, -.2, 1.15), lens=50, focus=8.2, fstop=.42); cam(S1 - 1.0, (-.25, -10.5, 3.2), (0, -.3, 1.8), lens=50, focus=9.7, fstop=.42); cam(S2 + .3, (0, -10.2, 3.1), (0, -.3, 1.7), lens=50, focus=9.3, fstop=.42); cam(END, (0, -9.6, 2.8), (0, -.3, 1.6), lens=50, focus=8.7, fstop=.45)
core.run('out/ro/s8', END, cam)
