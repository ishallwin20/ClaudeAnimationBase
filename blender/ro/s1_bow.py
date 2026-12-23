# Shot 1, 7 s, BALA. Shiva's bow, huge, garlanded, already bent before a round window of sunrise, its string drawn by nobody we see.
# It creaks. Silence. It breaks in the middle. A white flower falls.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
from rk import sabha
END = 7.0; TB = 3.55; sc = begin(END, motion=True); rnd = random.Random(1); rs = np.random.RandomState(1); g = 's1'; CX = 2.0
SLOW = .22; REAL = lambda t: (min(t - TB, .10) + max(0, t - TB - .10) * SLOW) if t > TB else 0   # a tenth of a second at full speed, then slow motion
G = M.gold('gold', .17, (1., .50, .125)); RUBY = M.gem_mat('ruby', (.50, .006, .016)); EMER = M.gem_mat('emer', (.004, .24, .085)); PEARL = M.pearl_mat(); PASTE = (.62, .43, .20)
# ---- the bow: a curve in the XZ plane; its string is drawn to +X. Grip set in, full shoulders, swept limbs, ears that flick back.
H = 7.7; NB = 260; u = np.linspace(-1, 1, NB); AU = np.abs(u); s3 = lambda x, a, b: (lambda q: q * q * (3 - 2 * q))(np.clip((x - a) / (b - a), 0, 1))
def curve(bend):
    ang = (.55 * bend - .10) * 0 + bend * (-.34 * np.sin(np.pi * np.clip(AU / .24, 0, 1)) + .80 * s3(AU, .10, .70)) + (1 - bend) * .22 * AU - (.30 + .72 * bend) * s3(AU, .74, .98)
    ds = H * 2 / (NB - 1); dz = np.cos(ang) * ds; dx = np.sin(ang) * ds; m = NB // 2; x = np.zeros(NB); z = np.zeros(NB)
    z[m:] = ds / 2 + np.concatenate([[0], np.cumsum(dz[m:-1])]); x[m:] = np.concatenate([[0], np.cumsum(dx[m:-1])]); z[:m] = -z[m:][::-1]; x[:m] = x[m:][::-1]; return x, z
RU = lambda a: np.interp(np.abs(a), (0, .07, .10, .16, .28, .55, .76, .88, 1), (.35, .35, .44, .56, .53, .43, .30, .23, .14)); rad = RU(u); SEG = 32; aa = np.arange(SEG) * 2 * np.pi / SEG
g_ = (512, 4096); vv, uu = np.mgrid[0:g_[0], 0:g_[1]].astype(np.float32); vv /= g_[0]; uu = np.abs(uu / g_[1] * 2 - 1); px = lambda d, k: np.clip(1 - abs(d) / k, 0, 1) ** .5; q = np.zeros(g_, np.float32); body = (uu > .24) & (uu < .85)
q = np.maximum(q, (np.hypot((uu * 74) % 1 - .5, ((vv * 14 + .5 * (np.floor(uu * 74) % 2)) % 1 - .5) * .8) < .15) * body * .8)                  # a field of tiny inlaid dots
pst = np.zeros(g_, np.float32)
for c in (.158, .175, .192): pst = np.maximum(pst, (abs(uu - c) < .0050))                                                                      # three stripes of sandalwood paste on each shoulder
BW = mats.principled('bowwood', (.085, .016, .012), .24, 0., None, 0, 1.); n = NT(BW); uvn = n('TexCoord').outputs['UV']; mp = n('Mapping', Vector=uvn); mp.inputs['Scale'].default_value = (3., 26., 1); wz = n('TexNoise', Scale=3., Detail=9., Distortion=1.2, Vector=mp.outputs[0]); t = n('TexImage', Vector=uvn); t.image = M.img('bowgold', q, True); t2 = n('TexImage', Vector=uvn); t2.image = M.img('bowpaste', pst, True)
wr = n('TexNoise', Scale=5., Detail=7., Vector=n('TexCoord').outputs['Object']); pk = n.m('MULTIPLY', n.rng(t2.outputs[0], .35, .65), n.rng(wr.outputs[0], .30, .44)); k = n.rng(t.outputs[0], .3, .6)
n.l(n.mix(pk, n.mix(k, n.ramp(wz.outputs[0], [(.32, (.030, .006, .006)), (.68, (.20, .036, .020))]), (1., .62, .22)), PASTE), n.p.inputs['Base Color']); n.l(k, n.p.inputs['Metallic']); n.l(n.m('ADD', .22, n.m('MULTIPLY', pk, .6)), n.p.inputs['Roughness']); n.l(n.m('SUBTRACT', 1., pk), n.p.inputs['Coat Weight']); n.l(n.bump(n.m('ADD', t.outputs[0], n.m('MULTIPLY', pk, 1.5)), .5, .02), n.p.inputs['Normal'])
raw = mats.principled('rawwood', (.74, .46, .22), .8); n = NT(raw); mp = n('Mapping', Vector=n('TexCoord').outputs['Object']); mp.inputs['Scale'].default_value = (9, 9, .7); z = n('TexNoise', Scale=2., Detail=9., Vector=mp.outputs[0]); n.l(n.ramp(z.outputs[0], [(.3, (.34, .16, .06)), (.7, (.92, .66, .38))]), n.p.inputs['Base Color']); n.l(n.bump(z.outputs[0], .8, .06), n.p.inputs['Normal'])
def frame(bend):
    x, z = curve(bend); T = np.stack([np.gradient(x), np.gradient(z)], -1); T /= np.linalg.norm(T, axis=1, keepdims=True); return x, z, T
class Limb:   # one half of the bow (side +1 upper, -1 lower); its inner end is torn
    def __init__(s, side):
        s.i = np.arange(NB // 2, NB) if side > 0 else np.arange(NB // 2 - 1, -1, -1); s.side = side; k = len(s.i); s.jag = (.10 + .55 * rs.rand(SEG) ** 2.2) * (1 if side > 0 else 1); s.jag = (s.jag + np.roll(s.jag, 1) * .35); me = bpy.data.meshes.new('limb'); f = [(a * SEG + b, a * SEG + (b + 1) % SEG, (a + 1) * SEG + (b + 1) % SEG, (a + 1) * SEG + b) for a in range(k - 1) for b in range(SEG)]
        f += [(k * SEG, (b + 1) % SEG, b) for b in range(SEG)] + [tuple((k - 1) * SEG + b for b in range(SEG))]; me.from_pydata(np.zeros((k * SEG + 1, 3)).tolist(), [], f); ul = me.uv_layers.new(name='UVMap'); li = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', li); a_, b_ = li // SEG, li % SEG
        pu = np.zeros(len(me.polygons), np.int32); uv = np.stack([(u[s.i][np.minimum(a_, k - 1)] + 1) / 2, b_ / SEG], -1); ls = np.array([p.loop_start for p in me.polygons]); 
        for p in range((k - 1) * SEG): q_ = ls[p]; w = uv[q_:q_ + 4, 1]; w[w < w.max() - .5] += 1; uv[q_:q_ + 4, 1] = w
        ul.data.foreach_set('uv', uv.astype(np.float32).ravel()); me.materials.append(BW); me.materials.append(raw); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); [setattr(me.polygons[(k - 1) * SEG + b], 'material_index', 1) for b in range(SEG)]; s.o = M.link(bpy.data.objects.new('limb', me), g); s.k = k; s.me = me; s.o.rotation_mode = 'QUATERNION'
    def put(s, bend, broken):
        x, z, T = frame(bend); i = s.i; c = np.stack([x[i], 0 * i, z[i]], -1); N = np.stack([T[i, 1], 0 * i, -T[i, 0]], -1); X = c[:, None] + rad[i][:, None, None] * (np.cos(aa)[None, :, None] * N[:, None] * .92 + np.sin(aa)[None, :, None] * np.array([0, 1, 0]))
        w = np.clip(1 - np.arange(s.k) / 14, 0, 1)[:, None] ** 1.0
        if broken: X[..., 2] += s.side * w * (s.jag[None] - .10) * 1.2; end = np.array([0, 0, s.side * .55])
        else: end = np.zeros(3)
        P = np.vstack([X.reshape(-1, 3), end[None]]); s.me.vertices.foreach_set('co', P.astype(np.float32).ravel()); s.me.update(); return x, z
UP, LO = Limb(1), Limb(-1); LIMBS = (UP, LO)
def tube_put(o, P, r, segs=8, N=None):
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; A_ = N if N is not None else np.cross(T, [0, 1., 0]); A_ = A_ - T * (A_ * T).sum(1, keepdims=True); A_ /= np.linalg.norm(A_, axis=1, keepdims=True) + 1e-9; B_ = np.cross(T, A_); a = np.arange(segs) * 2 * np.pi / segs; X = P[:, None] + (np.asarray(r)[..., None, None] if np.ndim(r) else r) * (np.cos(a)[None, :, None] * A_[:, None] + np.sin(a)[None, :, None] * B_[:, None]); o.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); o.data.update()
def putR(S, P, R, s):   # a Swarm placed by matrices, scale (n,) or (n, 3)
    s = np.asarray(s, np.float32); s = np.broadcast_to(s, (S.n,))[:, None] * np.ones(3, np.float32) if s.ndim < 2 else s; X = np.einsum('nij,nkj->nki', R, S.v[None] * s[:, None]) + P[:, None]; S.obj.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); S.obj.data.update()
# ---- the goldwork: everything sits at (u, angle round the limb), so it bends with the bow and flies off with its half
class Work:
    def __init__(s, L, mesh, U, PHI, out, sc_, mat, up=None, ax='T', smooth=True):
        s.L = L; s.u = np.asarray(U, float) * L.side; s.phi = np.asarray(PHI, float) * np.ones(len(s.u)); s.out = np.asarray(out, float) * np.ones(len(s.u)); s.sc = np.asarray(sc_, np.float32); s.ax = ax; s.S = M.Swarm('gw', *mesh, len(s.u), mat, g, smooth=smooth); s.S.obj.parent = L.o
    def __call__(s, fr_):
        x, z, T = fr_; c = np.stack([np.interp(s.u, u, x), 0 * s.u, np.interp(s.u, u, z)], -1); tx, tz = np.interp(s.u, u, T[:, 0]), np.interp(s.u, u, T[:, 1]); T_ = np.stack([tx, 0 * tx, tz], -1) * s.L.side; T_ /= np.linalg.norm(T_, axis=1, keepdims=True); N_ = np.stack([tz, 0 * tx, -tx], -1); O = np.cos(s.phi)[:, None] * N_ + np.sin(s.phi)[:, None] * np.array([0, 1., 0]); r = RU(s.u)
        P = c + (np.cos(s.phi) * r * .92 * s.out)[:, None] * N_ + (np.sin(s.phi) * r * s.out)[:, None] * np.array([0, 1., 0])
        if s.ax == 'T': R = np.stack([N_, np.cross(T_, N_), T_], -1)         # a ring round the limb: local Z runs along it
        elif s.ax == 'O': R = np.stack([np.cross(T_, O), T_, O], -1)          # a stone set on the surface: local Z points out
        else: q_ = (O * math.cos(s.ax) + T_ * math.sin(s.ax)); R = np.stack([q_, np.cross(np.cross(q_, T_), q_), np.cross(q_, T_)], -1); R[:, :, 2] = np.cross(R[:, :, 0], R[:, :, 1])
        putR(s.S, P, R, s.sc)
def band(k=30):   # a gold band of unit radius: two rails and a row of beads
    w = .5; pr = [(1.0, -w), (1.10, -w), (1.14, -w * .86), (1.10, -w * .70), (1.04, -w * .62), (1.04, w * .62), (1.10, w * .70), (1.14, w * .86), (1.10, w), (1.0, w)]; b = M.ico(.105, 1); return M.join([M.lathe_arr(pr, 40)] + [M.xf(b, (1.08 * math.cos(i * 2 * math.pi / k), 1.08 * math.sin(i * 2 * math.pi / k), 0), s=(1, 1, 2.6)) for i in range(k)])
WK = []; bez = M.join([M.lathe_arr([(1.0, -.4), (1.28, -.3), (1.34, .05), (1.2, .22), (1.0, .16)], 24)] + [M.xf(M.ico(.13, 1), (1.36 * math.cos(i * math.pi / 9), 1.36 * math.sin(i * math.pi / 9), .02)) for i in range(18)]); cab = M.lathe_arr([(1.02, .0), (.98, .28), (.80, .56), (.46, .76), (0, .84)], 24); bud = M.lathe_arr([(.0, -.1), (.9, -.1), (1.05, .1), (.95, .35), (1.15, .6), (1.25, 1.0), (1.05, 1.6), (.62, 2.3), (.24, 2.9), (0, 3.2)], 32); pt = M.petal_mesh(1., .36, -.55, .16, 8, 5)
VN = 420; VU = np.linspace(.245, .845, VN); LOBE = 8; VP = (VU - .245) / .6 * LOBE * np.pi
for L in LIMBS:
    bu = np.array([.105, .232, .47, .695, .858]); bw_ = np.array([.20, .26, .26, .22, .24]); WK.append(Work(L, band(), bu, 0, 0, np.stack([RU(bu) * .93, RU(bu) * 1.02, bw_], -1), G))
    mu = .245 + (np.arange(LOBE) + .5) / LOBE * .6; keep = [i for i in range(LOBE) if min(abs(mu[i] - bu)) > .010]; r_ = RU(mu)
    for mt, sel in ((RUBY, [i for i in keep if i % 2 == 0]), (EMER, [i for i in keep if i % 2])): sel = np.array(sel); s_ = r_[sel] * .30; WK += [Work(L, bez, mu[sel], -np.pi / 2, 1.0, np.stack([s_, s_ * 1.25, s_], -1), G), Work(L, cab, mu[sel], -np.pi / 2, 1.0, np.stack([s_, s_ * 1.25, s_ * 1.15], -1), mt)]
    for uu_, k_, ln, tilt in ((.118, 14, .52, 1.32), (.126, 14, .36, 1.20), (.868, 10, .42, 1.30), (.842, 10, .34, -1.30)): WK.append(Work(L, pt, np.full(k_, uu_), np.arange(k_) * 2 * np.pi / k_ + (.22 if ln < .4 else 0), 1.03, np.full((k_, 3), ln) * np.array([1, .8 if k_ > 12 else .62, 1]), G, ax=tilt))
    WK.append(Work(L, bud, [.985], 0, 0, [[.20, .20, .24]], G)); WK.append(Work(L, M.ico(1., 3), [.985], 0, 0, [[.0, .0, .0]], RUBY))
    L.vines = [M.tube('vine', np.stack([np.zeros(VN), np.zeros(VN), np.linspace(0, 1, VN)], -1), .03, G, g, L.o, False, 6) for _ in range(4)]; L.wrap = [M.tube('wrap', np.stack([np.zeros(260), np.zeros(260), np.linspace(0, 1, 260)], -1), .03, m_, g, L.o, False, 6) for m_ in (mats.MATS.get('silkr') or mats.principled('silkr', (.42, .010, .018), .5), G)]
def goldwork(bend):
    fr_ = frame(bend); x, z, T = fr_; [w(fr_) for w in WK]
    for L in LIMBS:
        def surf(U, phi, k=1.03): U = U * L.side; r = RU(U); tx, tz = np.interp(U, u, T[:, 0]), np.interp(U, u, T[:, 1]); N_ = np.stack([tz, 0 * tx, -tx], -1); O = np.cos(phi)[:, None] * N_ * .92 + np.sin(phi)[:, None] * np.array([0, 1., 0]); return np.stack([np.interp(U, u, x), 0 * U, np.interp(U, u, z)], -1) + O * (r * k)[:, None], O
        for i, o in enumerate(L.vines):
            phi = -np.pi / 2 + ((1 if i == 0 else -1) * 1.0 * np.sin(VP) if i < 2 else (np.pi / 2 if i == 2 else -np.pi / 2) * np.ones(VN)); P, O = surf(VU, phi, 1.02); tube_put(o, P, .056 if i < 2 else .062, 6, O)
        U = np.linspace(.012 if bend > .5 else .05, .094, 260)
        for i, o in enumerate(L.wrap): P, O = surf(U, U / .094 * 2 * np.pi * 9 + i * np.pi, 1.04); tube_put(o, P, .046 if i == 0 else .030, 6, O)
# ---- the crescent on the grip: it is his. It flies off when the bow breaks.
def crescent():
    a = np.linspace(-2.42, 2.42, 41); o = np.stack([np.cos(a), np.sin(a)], -1); i_ = np.stack([-.30 + .80 * np.cos(a * .897), .80 * np.sin(a * .897)], -1); n_ = len(a); P = []
    for y, k_ in ((-.07, .97), (.07, 1.)): m_ = (o + i_) / 2; P += [(*(m_[j] + (o[j] - m_[j]) * k_), y) for j in range(n_)] + [(*(m_[j] + (i_[j] - m_[j]) * k_), y) for j in range(n_)]
    f = []
    for j in range(n_ - 1): A0, B0, C0, D0 = j, n_ + j, 2 * n_ + j, 3 * n_ + j; f += [(A0, A0 + 1, B0 + 1, B0), (C0, D0, D0 + 1, C0 + 1), (A0, C0, C0 + 1, A0 + 1), (B0, B0 + 1, D0 + 1, D0)]
    return np.array([(p[1], p[2], -p[0]) for p in P], np.float32), f
EM = M.empty('emblem', g); me = bpy.data.meshes.new('cres'); v_, f_ = crescent(); me.from_pydata((v_ * .86).tolist(), [], f_); MOONG = mats.principled('moongold', (.95, .97, 1.), .20, .10, (.70, .85, 1.), .72, .6); me.materials.append(MOONG); me.update(); cr_ = M.link(bpy.data.objects.new('cres', me), g, EM); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); bv = cr_.modifiers.new('b', 'BEVEL'); bv.width = .03; bv.segments = 3
for S_, m_ in ((M.Swarm('emb', *bez, 1, G, g), G), (M.Swarm('emc', *cab, 1, RUBY, g), RUBY)): S_.put([[0, -.06, .16]], [[np.pi / 2, 0, 0]], .20); S_.obj.parent = EM
# ---- the string: twisted silk and gold
SM = mats.principled('string', (1., .80, .46), .34, .35, (1., .62, .28), .10); NS = 160; STR = [[M.tube('st%d%d' % (k, j), np.stack([np.linspace(0, 1, NS), 0 * np.linspace(0, 1, NS), np.linspace(0, 1, NS)], -1), .036, SM, g, None, False, 7) for j in range(2)] for k in range(2)]
def string_put(k, P):
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; A_ = np.cross(T, [0, 1., 0]); A_ /= np.linalg.norm(A_, axis=1, keepdims=True) + 1e-9; B_ = np.cross(T, A_); a = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]) * 11
    for j in range(2): tube_put(STR[k][j], P + .030 * (np.cos(a + j * np.pi)[:, None] * A_ + np.sin(a + j * np.pi)[:, None] * B_), .036, 7)
# ---- garlands: a long mala over the upper limb, jasmine strings of falling lengths, marigolds wound round the lower limb
FM = M.col_mat('mari', .65, .45, noise=.06); fn_ = NT(FM); fa_ = fn_('Attribute'); fa_.attribute_name = 'col'; fn_.l(fa_.outputs['Color'], fn_.p.inputs['Emission Color']); fn_.p.inputs['Emission Strength'].default_value = .20;   # petals let the light through
FW = M.col_mat('white', .5, .45, noise=.03); hd = [M.marigold(k, .20) for k in range(3)]; wf = [M.flower_white(k, .20)[:2] for k in range(2)]; jb = [M.xf(M.ico(.052, 1), s=(1, 1, 1.75))]
FXN = lambda a, X_: np.interp(a, u, X_); IT = []; ML = 4.0   # item: (path, w, kind, colour, off, off2)
nm_ = 46
for j in range(nm_): IT.append((0, (j + .5) / nm_, 1 if j % 9 == 4 else 0, 0 if (j // 9) % 2 else 1, 0, 0))
JS = [(.735, 3.3), (.80, 2.4), (.87, 4.1)]
for i, (a, ln) in enumerate(JS):
    k = int(ln / .078)
    for j in range(k): IT += [(1 + i, (j + .5) / k, 2, 3, q_ * 2 * np.pi / 3 + j * .9, .050) for q_ in range(3)]
    IT += [(1 + i, 1.03, 0, 0, 0, 0), (1 + i, 1.09, 0, 2, 0, 0)]
ks_ = 40
for j in range(ks_): IT.append((9, (j + .5) / ks_, 1 if j % 8 == 3 else 0, (j // 8) % 2, 0, 0))
IT = np.array(IT, float); NI = len(IT); PI = IT[:, 0].astype(int); WI = IT[:, 1]; KI = IT[:, 2].astype(int); RI = rs.rand(NI, 6); COL = np.array([(1., .25, .004), (1., .47, .004), (.86, .02, .05), (.98, .88, .70)]); GS = []
for kd, meshes, mt in ((0, hd, FM), (1, wf, FW), (2, jb, FW)):
    for v, (a_, b_) in enumerate(meshes): sel = np.where((KI == kd) & (np.arange(NI) % len(meshes) == v))[0]; cc = COL[IT[sel, 3].astype(int)] if kd == 0 else np.tile(COL[3], (len(sel), 1)); GS.append((sel, M.Swarm('gar%d%d' % (kd, v), a_, b_, len(sel), mt, g, cc * (.88 + .16 * RI[sel, 5:6]))))
def garland(bend, t):
    x, z, T = frame(bend); P = np.zeros((NI, 3)); sw = lambda i, d: .05 * np.sin(t * 1.5 + i * 1.3 - d * .5) * d ** 1.2 * .5
    s = PI == 0; w = WI[s]; xc, zc = FXN(.61, x), FXN(.61, z); half = .5 - np.abs(w - .5); d = np.minimum(half / .43, 1) * ML; sg = np.sign(w - .5); b_ = np.clip((half - .43) / .07, 0, 1); hw = .30 * (1 - b_) + 0 * b_; top = np.exp(-(d / .35) ** 2); P[s] = np.stack([xc + sg * hw * (1 - .5 * top) + sw(0, d), -.60 * np.where(sg > 0, 1, .92) - .0 * d, zc + .42 * top - d - .34 * np.sin(b_ * np.pi / 2)], -1)
    for i, (a, ln) in enumerate(JS): s = PI == 1 + i; d = WI[s] * ln; r_ = RU(a); P[s] = np.stack([FXN(a, x) + sw(i + 1, d) + IT[s, 5] * np.cos(IT[s, 4]), -r_ - .07 + IT[s, 5] * np.sin(IT[s, 4]), FXN(a, z) - d + .1], -1)
    s = PI == 9; w = WI[s]; U = -(.50 + w * .22); phi = np.pi * .1 + w * 2 * np.pi * 2.0; r_ = RU(U) + .13; tx, tz = FXN(U, T[:, 0]), FXN(U, T[:, 1]); P[s] = np.stack([FXN(U, x) + np.cos(phi) * r_ * tz, np.sin(phi) * r_, FXN(U, z) - np.cos(phi) * r_ * tx], -1); return P
rot0 = RI[:, :3] * 6.28; rot0[KI == 1, 0] = 1.4 + .5 * RI[KI == 1, 0]; rot0[KI == 1, 1] *= .1; rot0[KI == 2] *= np.array([.12, .12, 1.])
VEL = np.stack([rs.normal(0, 1.7, NI), -rs.uniform(.0, 2.6, NI), rs.normal(1.8, 1.8, NI)], -1); near = None
# ---- tassels: pearls and a little gold bell from each ear
NT_ = 26; TS = M.Swarm('pearl', *M.ico(.062, 2), NT_ * 2, PEARL, g); TB_ = M.Swarm('tbell', *M.lathe_arr([(0, .16), (.05, .14), (.07, .06), (.15, -.06), (.19, -.20), (.17, -.22), (.03, -.20), (.035, -.28), (0, -.30)], 20), 2, G, g)
def tassels(t, bend):
    x, z, _ = frame(bend); P, B, D = [], [], []
    for i, L in enumerate(LIMBS): e = NB - 3 if L.side > 0 else 2; a = np.array(L.o.location) + np.array(L.o.rotation_quaternion @ V((x[e], 0, z[e]))); ln = 1.7 if i == 0 else .01; q_ = np.arange(NT_) / NT_ * ln; sx = .10 * np.sin(t * 1.9 + i - q_ * .8) * q_; P.append(np.stack([a[0] + sx, a[1] - .24 + 0 * q_, a[2] - .1 - q_], -1)); B.append(P[-1][-1] + np.array([0, 0, -.2]))
    TS.put(np.vstack(P), np.zeros((NT_ * 2, 3)), np.tile(np.where(np.arange(NT_) % 7 == 6, 1.35, 1.), 2)); TB_.put(np.array(B), np.zeros((2, 3)))
# ---- splinters, bark dust, sandal paste
NSP = 420; sv_ = np.array([(-.5, 0, -1), (.5, .1, -.8), (0, .5, -.9), (-.12, 0, 1), (.10, .05, .9), (0, .12, 1.05)], np.float32); sf = [(0, 1, 4), (0, 4, 3), (1, 2, 5), (1, 5, 4), (2, 0, 3), (2, 3, 5), (0, 2, 1), (3, 4, 5)]; SPL = M.Swarm('spl', sv_, sf, NSP, raw, g, smooth=False); sr = rs.rand(NSP, 8); sd = rs.randn(NSP, 3); sd /= np.linalg.norm(sd, axis=1, keepdims=True); SV = sd * (1.5 + 13 * sr[:, :1] ** 2) + np.array([-1.5, -2.2, 1.2]); SZ = np.stack([.012 + .035 * sr[:, 1] ** 2, .012 + .03 * sr[:, 2] ** 2, .06 + .42 * sr[:, 3] ** 3], -1)
from rk.yagna import Motes
PM_ = mats.principled('chip', (.86, .66, .42), .9); CH = Motes('chips', 2600, PM_, g); cd = CH.g / (np.linalg.norm(CH.g, axis=1, keepdims=True) + 1e-6) * (1 + 9 * CH.r[:, :1] ** 1.5)
PUE = []
def puffs(n):
    out = []
    for k in range(n):
        m = bpy.data.materials.new('pf%d' % k); m.use_nodes = True; n_ = NT(m, True); uv = n_('TexCoord').outputs['UV']; c = n_('VectorMath', {'operation': 'DISTANCE'}); n_.l(uv, c.inputs[0]); c.inputs[1].default_value = (.5, .5, 0); mp = n_('Mapping', Vector=uv); mp.inputs['Location'].default_value = (k * 2.7, k * 1.9, 0); w4 = n_('TexNoise', Scale=3.2, Detail=8., Roughness=.6, Distortion=.6, Vector=mp.outputs[0]); a = n_.m('MULTIPLY', n_.rng(c.outputs['Value'], .10, .5, 1., 0.), n_.rng(w4.outputs[0], .36, .70)); ks = n_('Value'); ks.outputs[0].default_value = 0
        e = n_('Emission', Color=n_.ramp(w4.outputs[0], [(.35, (.60, .56, .55)), (.75, (1., .95, .88))]), Strength=.80); PUE.append(e.inputs['Strength']); mx = n_('MixShader'); n_.l(n_.m('MULTIPLY', a, ks.outputs[0]), mx.inputs[0]); n_.l(n_('BsdfTransparent').outputs[0], mx.inputs[1]); n_.l(e.outputs[0], mx.inputs[2]); n_.l(mx.outputs[0], n_('OutputMaterial').inputs[0]); m.surface_render_method = 'BLENDED'
        me = bpy.data.meshes.new('pf'); me.from_pydata([(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [], [(0, 1, 2, 3)]); ul = me.uv_layers.new(); [setattr(ul.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m); o = M.link(bpy.data.objects.new('pf', me), g); o.visible_shadow = False; out.append((o, ks.outputs[0], V((rnd.gauss(0, 1), rnd.uniform(-.3, 1.), rnd.gauss(0, .9))), rnd.random() * 6.3, rnd.uniform(.8, 1.5)))
    return out
PU = puffs(14)
# ---- the hall at sunrise
HALL = sabha.court(g, CX, tb=TB, rot=float(A.get('rot', 0)))
MO = mats.principled('mote', (1, .85, .6), .6, 0., (1, .72, .42), .8); DU = M.dust('motes', 220, (15, 9, 18), (CX, 2.5, 0), .013, MO, g, drift=(.12, 0, -.10))
NF = 60; FP = M.Swarm('fallp', *M.petal_mesh(.30, .11, .5, .3, 5, 3), NF, M.col_mat('fpet', .55, .4, noise=.05), g, COL[rs.choice(4, NF, p=[.45, .3, .22, .03])]); fp = rs.rand(NF, 6)
def petals(t): P = np.stack([CX - 7 + 14 * fp[:, 0] + .5 * np.sin(t * 1.2 + fp[:, 1] * 6.3), -.5 + 10 * fp[:, 2], 9 - (fp[:, 3] * 18 + t * (.9 + .5 * fp[:, 4])) % 18], -1); FP.put(P, np.stack([t * (1 + fp[:, 4]) + fp[:, 1] * 6, t * .8 + fp[:, 5] * 6, fp[:, 0] * 6 + t * .6], -1))
# ---- the flower that keeps falling
fl, dry = M.flower_obj('fl', g, 3, .36); F0 = V((-.35, -1.35, 1.2))
def pose(t):
    HALL(t, .9 * ss(t, TB, TB + .12) * (1 - ss(t, TB + .5, TB + 1.4))); petals(t)
    cr = 1 - ss(t, 0, TB - .45); bend = .80 + .20 * ss(t, .0, TB - .4) + (.006 * math.sin(t * 47) + .004 * math.sin(t * 71)) * ss(t, 1.2, TB - .6) * (1 - ss(t, TB - .55, TB - .35)); r = REAL(t); brk = t > TB
    if not brk:
        for L_ in (UP, LO): x, z = L_.put(bend, False); XZ.update(x=np.array(x), z=np.array(z)); L_.o.location = (0, 0, 0); L_.o.rotation_quaternion = (1, 0, 0, 0)
        px_ = np.interp(bend, (.8, 1), (4.6, 5.9)); nock = np.array([px_, 0, 0.]); tr = .012 * math.sin(t * 130) * ss(t, 1.5, TB - .5); goldwork(bend); i = 9
        for k, e in enumerate((NB - 1 - i, i)): w = np.linspace(0, 1, NS)[:, None]; a = np.array([x[e], 0, z[e]]); P = a * (1 - w) + nock * w; P[:, 0] += tr * np.sin(w[:, 0] * np.pi); string_put(k, P)
        EM.location = (-.04, -.66, -.02); EM.rotation_euler = (0, 0, 0)
        GP = garland(bend, t); GR = rot0; SPL.put(np.full((NSP, 3), -99.), np.zeros((NSP, 3)), SZ); CH.put(np.full((2600, 3), -99.), 0.); [setattr(k, 'default_value', 0) for _, k, *_ in PU]
    else:
        b2 = 1 - .93 * (1 - math.exp(-r * 14) * math.cos(r * 34)); b2 = max(.02, min(1.05, b2)); xz = None
        for L_, sg in ((UP, 1), (LO, -1)): x, z = L_.put(b2, True); q = Euler((.10 * sg * r * 3, -sg * (1.1 * r + .9 * r * r) * 1.0, 0)).to_quaternion(); L_.o.rotation_quaternion = q; L_.o.location = (-1.9 * r - .4 * r * r, .5 * r * sg, sg * (2.6 * r) - 4.9 * r * r * .8)
        goldwork(b2); i = 9; EM.location = (-.4 * r - 5.5 * r * r, -.66 - 3.4 * r, 2.4 * r - 1.2 * r * r); EM.rotation_euler = (r * 7, r * 2.2, r * 3.5)
        for k, (e, L_) in enumerate(((NB - 1 - i, UP), (i, LO))):   # the string whips free
            w = np.linspace(0, 1, NS); a = np.array(L_.o.location) + np.array(L_.o.rotation_quaternion @ V((x[e], 0, z[e]))); d = np.array([5.9, 0, 0]) - a; P = a + d[None] * w[:, None] * (1 - .25 * min(1, r * 3)); P[:, 0] += -9 * min(r, .5) * w ** 2 + np.sin(w * 11 - r * 40) * .5 * w * min(1, r * 9); P[:, 1] += np.cos(w * 8 - r * 28) * .55 * w * min(1, r * 9); P[:, 2] += np.sin(w * 7 + r * 18) * .35 * w * min(1, r * 9); string_put(k, P)
        GP0 = garland(1., TB); near = np.exp(-(np.linalg.norm(GP0, axis=1) / 2.4) ** 2)[:, None]; dv = VEL * (.35 + 1.6 * near); GP = GP0 + dv * r * 1.6; GP[:, 2] -= 4.9 * r * r * .9; GR = rot0 + VEL[:, [1, 2, 0]] * r * 2.4; k_ = max(0, t - TB - 1.1); GP[:, 2] -= 5.5 * k_ ** 2 * (.7 + .6 * RI[:, 3]); GP[:, 0] += np.sign(GP[:, 0] + .3) * 1.6 * ss(t, TB + .8, TB + 2.2) * np.exp(-((GP[:, 0] + .3) / 1.4) ** 2)
        X = sd * .12 + SV * r * np.exp(-r * .8)[None] if False else sd * .12 + SV * r; X[:, 2] -= 4.9 * r * r; X[:, 2] -= 3.0 * k_ ** 2; SPL.put(X, sr[:, 4:7] * 6.28 + (sr[:, 5:8] - .5) * 40 * r, SZ); D = cd * (1 - math.exp(-r * 3.2)) / 1.8; D[:, 2] -= 1.2 * r * r; CH.put(D, (.010 + .018 * CH.r[:, 1]) * (1 - .8 * ss(t, TB + 1.2, TB + 2.6)))
        for o, k, d, a, s in PU: f_ = 1 - math.exp(-r * 5); o.location = d * 2.1 * f_ + V((0, .2, -.2 * r)); o.scale = (s * (.5 + 2.1 * f_),) * 3; o.rotation_euler = (0, a + r * .3, 0); k.default_value = .34 * ss(r, 0, .03) * (1 - .80 * ss(r, .15, .8))
    for sel, S in GS: S.put(GP[sel], GR[sel])
    if t < TB + .02: fl.location = (0, 0, -99)
    else: q = t - TB; near2 = ss(t, TB + 1.5, TB + 2.4); fl.location = F0 + V((.18 * math.sin(q * 2.2), 0, .55 * min(q, .6) - .30 * max(0, q - .35) ** 1.7 * 2.3)); fl.rotation_euler = (.9 + .5 * math.sin(q * 1.7), .5 * math.cos(q * 1.4), q * 1.1)
    tassels(t, bend if not brk else b2); DU(t)
# ---- golden sparks that climb the bow in a double helix as the focus lands on it, and burst with it; a star on the ruby just before
SPK = mats.principled('spark', (1, .7, .3), .5, 0., (1., .52, .10), 9.); NK = 300; SK = M.Swarm('sparks', *M.ico(1., 1), NK, SPK, g); sk = np.random.RandomState(12).rand(NK, 7); arm = np.arange(NK) % 2
STM = mats.principled('star', (1, .9, .7), .5, 0., (1., .86, .62), 26.); sm = bpy.data.meshes.new('star'); a_ = np.arange(16) * np.pi / 8; rr = np.array([1., .018, .10, .018, .55, .018, .10, .018] * 2); sm.from_pydata([(0, 0, 0)] + [(math.cos(a) * r, 0, math.sin(a) * r) for a, r in zip(a_, rr)], [], [(0, i + 1, (i + 1) % 16 + 1) for i in range(16)]); sm.materials.append(STM); STAR = M.link(bpy.data.objects.new('star', sm), g); STAR.visible_shadow = False
XZ = {}
def sparks(t):
    q = min(t, TB); u = (sk[:, 0] + q * (.16 + .10 * sk[:, 1])) % 1.; bx, bz = XZ['x'], XZ['z']; s_ = np.linspace(0, 1, len(bx)); cx_, cz_ = np.interp(u, s_, bx), np.interp(u, s_, bz); a = u * 21 + arm * np.pi + q * 1.7 + sk[:, 2] * .9; R_ = .62 + .55 * sk[:, 3] ** 2 + .12 * np.sin(q * 3 + sk[:, 4] * 6.3)
    P = np.stack([cx_ + np.cos(a) * R_, np.sin(a) * R_, cz_ + .15 * np.sin(a * 2)], -1); s = (.016 + .034 * sk[:, 5] ** 2) * (.55 + .45 * np.sin(q * 9 * (.5 + sk[:, 6]) + sk[:, 4] * 6.3)) * (.35 + .65 * ss(t, .3, 1.8)) * np.sin(np.pi * np.clip(u, 0, 1)) ** .4
    if t > TB: r = REAL(t); d = P - np.array([.1, 0, 0]); d /= np.linalg.norm(d, axis=1, keepdims=True); P = P + d * (1 - math.exp(-r * 2.6)) * (1.2 + 3.4 * sk[:, 1:2]); P[:, 2] -= 1.6 * r * r; s = s * (1 + .6 * math.exp(-r * 6)) * (1 - ss(t, TB + 1.2, TB + 2.2))
    SK.put(P, np.zeros((NK, 3)), np.maximum(s, 0)); k = max(math.exp(-((t - (TB - .30)) / .13) ** 2), .55 * math.exp(-((t - 1.55) / .16) ** 2)) if t < TB + .1 else 0; STAR.location = (-.02, -1.12, .0); STAR.scale = (max(k * .95, 1e-4),) * 3; STAR.rotation_euler = (0, .25 * t, 0)
_pose = pose
def pose(t): _pose(t); sparks(t)
on_frame(pose); pose(0)
KEY = M.spot('key', (-17, -17, 21), (.7, 0, -.8), 60000, (1, .90, .76), 27, .22, .25); hm, HV = mats.haze_mat('haze', .0016, .5); core.box('hz', (CX, 3, 4), (30, 26, 26), hm, g, part=False); M.area('rimL', (-6, 7, 7), (0, 0, 1), 4, 700, (.70, .85, 1.)); M.area('rimR', (9, 6, 3), (.6, 0, 0), 4, 600, (.70, .85, 1.))
GL = M.area('glint', (-3, -7, -8), (0, 0, -6), 1.1, 700, (1, .97, .92)); K(GL, 'location', 0, (-2.2, -6.5, -7.5), 'SINE'); K(GL, 'location', 2.9, (-2.2, -6.5, 8.5), 'SINE')
# the bow is broken: the day drains out of the court, and one white flower keeps the light (the next room is dark)
for t_, k_ in ((0, 1), (TB + .75, 1), (TB + 2.5, .075), (END, .05)): HALL.light(t_, k_); [K(q_, 'default_value', t_, .80 * k_, 'SINE') for q_ in PUE]
for o in core.sc.objects:
    if o.type == 'LIGHT' and o.name in ('key', 'rimL', 'rimR', 'glint'): e_ = o.data.energy; K(o.data, 'energy', 0, e_); K(o.data, 'energy', TB + .75, e_, 'SINE'); K(o.data, 'energy', TB + 2.3, e_ * .05)
FL1 = M.area('flkey', (0, 0, 0), (0, 0, -1), 1.3, 0, (1., .95, .86)); FL2 = M.area('flrim', (0, 0, 0), (0, 0, -1), 1.0, 0, (.74, .87, 1.))
for L_, e_ in ((FL1, 210), (FL2, 190)): K(L_.data, 'energy', 0, 0); K(L_.data, 'energy', TB + .5, 0, 'SINE'); K(L_.data, 'energy', TB + 1.9, e_)
def follow(t):
    for L_, d in ((FL1, V((-1.1, -2.6, .1))), (FL2, V((1.1, 1.9, 1.7)))): L_.location = fl.location + d; L_.rotation_mode = 'XYZ'; L_.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
on_frame(follow); follow(0)
cam = core.Cam(35, .8, 400)
# the palace is sharp first; then the focus slides on to the bow and everything behind it melts
cam(0, (CX - .35, -21.6, -4.7), (CX - .10, 0, -3.75), focus=26, fstop=2.4); cam(.7, (CX - .38, -21.3, -4.65), (CX - .11, 0, -3.70), focus=24, fstop=1.5); cam(2.15, (CX - .50, -20.0, -4.4), (CX - .16, 0, -3.35), focus=20.2, fstop=.16); cam(TB - fr, (.75, -9.6, -.9), (.85, 0, .05), focus=9.5, fstop=.20); cam(TB + .1, (.68, -10.3, -.8), (.6, 0, .05), focus=10.2, fstop=.20); cam(TB + 1.4, (.0, -8.2, .4), (-.2, -.7, .7), focus=7.0, fstop=.22)
FZ = lambda t: F0.z + .33 - .30 * (t - TB - .35) ** 1.7 * 2.3
cam(5.7, (-.2, -5.6, FZ(5.7) + .55), (-.32, -1.35, FZ(5.7)), focus=4.3, fstop=.22, interp='LINEAR'); cam(END - fr, (-.25, -4.6, FZ(END) + .75), (-.3, -1.35, FZ(END) - .40), focus=3.35, fstop=.20, interp='LINEAR'); cam(END, (-.25, -4.6, FZ(END) + .75), (-.3, -1.35, FZ(END) - .40), focus=3.35, fstop=.20)
[setattr(o.data, 'shape', 'DISK') for o in core.sc.objects if o.type == 'LIGHT' and o.data.type == 'AREA']
for o in core.sc.objects:
    if o.type == 'LIGHT' and o.data.type != 'SUN': o.data.use_shadow = o.name == 'key'
core.run('out/ro/s1', END, cam)
