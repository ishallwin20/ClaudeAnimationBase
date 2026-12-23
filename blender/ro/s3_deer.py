# Shot 3, 6.5 s, ARANYA. The golden deer, never whole: silver dots on a gold flank, a blue hoof, a gem on a horn, an ear. It bolts; its dots hang like stars and gather into one pearl.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
END = 6.5; T1, T2, T3, T4 = 2.0, 3.2, 4.55, 5.0; sc = begin(END, motion=True); rnd = random.Random(3); rs = np.random.RandomState(3)
G = M.gold('gold')
# ---- fur: gold strands with silver ones inside the dots
fur = mats.principled('fur', (.8, .4, .1), .38, .55); n = NT(fur); a = n('Attribute'); a.attribute_name = 'col'; n.l(a.outputs['Color'], n.p.inputs['Base Color']); a.attribute_name = 'col'
sil = n.m('GREATER_THAN', n('SeparateColor', Color=a.outputs['Color']).outputs[2], .45); n.l(n.m('ADD', .55, n.m('MULTIPLY', sil, -.05)), n.p.inputs['Metallic']); n.l(n.m('SUBTRACT', .36, n.m('MULTIPLY', sil, .12)), n.p.inputs['Roughness'])
R = 3.1
def body(x, th, off=0.):   # the barrel of the body: x along it, th round it (0 faces the camera)
    q = R * (1 - .05 * (np.minimum(x - .5, 5) / 5) ** 2 + .035 * np.sin(x * .9)) * np.sqrt(np.clip(1 - (np.clip(x - 5.4, 0, 4.3) / 4.3) ** 2.2, 0, 1)) + off; return np.stack([x, R - q * np.cos(th), q * np.sin(th)], -1)
DOT = [(0., 0., .19)]
for row in range(-6, 7):
    for k in range(-13, 14): x, th = k * .62 + (row % 2) * .31 + rnd.uniform(-.13, .13), row * .185 + rnd.uniform(-.03, .03); (DOT.append((x, th, rnd.uniform(.085, .165))) if math.hypot(x, th * R) > .42 else 0)
DOT = np.array(DOT)
def coat(name, NH, x0, x1, th0, th1, L_, rad, seed):   # --lite: thin fur, to check the other shots fast
    NH = NH // 12 if 'lite' in A else NH
    r = np.random.RandomState(seed); x = r.uniform(x0, x1, NH); th = r.uniform(th0, th1, NH); near = np.full(NH, 9.)
    for i in range(0, NH, 20000): dd = np.hypot((x[i:i + 20000, None] + .60 * L_ - DOT[None, :, 0]), (th[i:i + 20000, None] - .10 * L_ - DOT[None, :, 1]) * R) / DOT[None, :, 2]; near[i:i + 20000] = dd.min(1)
    inn = near < 1. + r.normal(0, .06, NH); edge = (near < 1.35) & ~inn; base = np.array([.92, .55, .165]) * r.uniform(.55, 1.15, (NH, 1)); base *= (1 - .45 * ss_(th, .35, 1.2))[:, None]; pale = ss_(-th, .55, 1.25)[:, None]; base = base * (1 - pale) + np.array([.85, .72, .42]) * pale
    base[edge] *= .50; base[inn] = np.array([.88, .91, .97]) * r.uniform(.8, 1.15, (int(inn.sum()), 1)); u = np.linspace(0, 1, 5)[None, :, None]; p0 = body(x, th); nrm = np.stack([0 * x, -np.cos(th), np.sin(th)], -1)
    whorl = .35 * np.sin(x * .8 + th * 2.) + r.normal(0, .16, NH); dr = np.stack([np.cos(whorl), 0 * x, np.sin(whorl)], -1); dr[:, 2] -= .35; ln = (L_ * r.uniform(.7, 1.2, NH) * np.where(inn, .8, 1.))[:, None, None]
    P = p0[:, None] + dr[:, None] * u * ln + nrm[:, None] * ln * (.36 * np.sin(u * 1.9)) * np.where(inn, 1.25, 1.)[:, None, None]; return M.strands(name, P, rad, fur, 'flank', base)
def ss_(x, a, b): y = np.clip((x - a) / (b - a), 0, 1); return y * y * (3 - 2 * y)
C1 = coat('coatA', 260000, -3.4, 4.6, -1.35, 1.35, .24, .0075, 1); C2 = coat('coatB', 60000, 4.4, 9.5, -1.35, 1.35, .28, .011, 2); C3 = coat('coatC', 60000, -8.5, -3.2, -1.35, 1.35, .28, .011, 4)
x_, t_ = np.meshgrid(np.linspace(-9, 9.65, 80), np.linspace(-1.6, 1.6, 40), indexing='ij'); me = bpy.data.meshes.new('skin'); me.from_pydata(body(x_.ravel(), t_.ravel(), -.01).tolist(), [], [(i * 40 + j, (i + 1) * 40 + j, (i + 1) * 40 + j + 1, i * 40 + j + 1) for i in range(79) for j in range(39)])
me.materials.append(mats.principled('skin', (.30, .13, .03), .7)); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); SK = M.link(bpy.data.objects.new('skin', me), 'flank'); BODY = [C1, C2, C3, SK]
# ---- the dots that stay behind: stars
ST = mats.emit_mat('star', (.86, .92, 1.), 6.); SE = next(q for q in ST.node_tree.nodes if q.type == 'EMISSION').inputs[1]; nd = len(DOT); stars = M.Swarm('stars', *M.ico(1., 2), nd, ST, 'stars', shadow=False); SP = body(DOT[:, 0], DOT[:, 1], .03)
# ---- a hoof of blue vaidurya, on wet leaves
hoof = mats.principled('hoof', (.012, .075, .24), .24, 0., (.01, .08, .32), .12, .6); q = hoof.node_tree.nodes['Principled BSDF']; q.inputs['IOR'].default_value = 1.7; q.inputs['Subsurface Weight'].default_value = .3; q.inputs['Subsurface Radius'].default_value = (.05, .15, .4)
nt = NT(hoof); w = nt('TexNoise', Scale=5., Detail=5., Vector=nt('Mapping', Vector=nt('TexCoord').outputs['Object']).outputs[0]); nt.l(nt.ramp(w.outputs[0], [(.35, (.003, .02, .11)), (.7, (.012, .16, .36))]), q.inputs['Base Color'])
HO = M.empty('hoofE', 'hoof'); HO.location = (0, 0, 0)
def lobe(sx):
    bm = bmesh.new(); rows = []; m = 36; H = .82
    for i in range(15):
        z = i / 14; w_ = .285 - .085 * z; ln = .86 - .44 * z; shift = -.36 * (1 - z) ** 1.15; row = []
        for j in range(m):
            a = 2 * math.pi * j / m; ca, sa = math.cos(a), math.sin(a); x = ca * w_ * (1 if ca * sx > 0 else .42) * (1 - .62 * max(0, -sa) ** 2.4); y = sa * ln * (.62 if sa > 0 else .86) + shift; row.append(bm.verts.new((sx * .035 + sx * .125 + x, y, z * H + (.05 * max(0, sa) if i else 0))))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(m): bm.faces.new((a[j], a[(j + 1) % m], b[(j + 1) % m], b[j]))
    bm.faces.new(rows[0]); bm.faces.new(rows[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = M.link_smooth('lobe', bm, hoof, 'hoof', HO, 50); b = o.modifiers.new('b', 'BEVEL'); b.width = .09; b.segments = 5; b.limit_method = 'ANGLE'; return o
lobe(-1); lobe(1)
def leg(name, NH, z0, z1, L_, rad):
    z = rs.uniform(z0, z1, NH); a = rs.uniform(0, 6.283, NH); rr = np.interp(z, (.75, .95, 1.35, 2.0, 2.8, 8), (.25, .29, .235, .33, .215, .25)); cy = np.interp(z, (.75, 1.35, 2.0, 2.8, 8), (.0, .20, .40, .46, .46)); p0 = np.stack([rr * np.cos(a), cy + rr * 1.12 * np.sin(a), z], -1); nr = np.stack([np.cos(a), np.sin(a), 0 * a], -1)
    u = np.linspace(0, 1, 5)[None, :, None]; ln = (L_ * rs.uniform(.6, 1.2, NH))[:, None, None]; dr = np.stack([rs.normal(0, .12, NH), rs.normal(0, .12, NH), -np.ones(NH)], -1); P = p0[:, None] + dr[:, None] * u * ln + nr[:, None] * ln * .34 * np.sin(u * 1.8); c = np.array([.92, .55, .165]) * rs.uniform(.5, 1.15, (NH, 1)); o = M.strands(name, P, rad, fur, 'hoof', c); o.parent = HO; return o
leg('legfur', 110000, .80, 6.5, .15, .0052); leg('cuff', 9000, .78, .98, .24, .0055)
zz = np.linspace(.74, 8, 60); M.tube('legskin', np.stack([0 * zz, np.interp(zz, (.75, 1.35, 2.0, 2.8, 8), (.0, .20, .40, .46, .46)), zz], -1), 1., mats.MATS['skin'], 'hoof', HO, False, 20, np.interp(zz, (.75, .95, 1.35, 2.0, 2.8, 8), (.235, .275, .22, .315, .20, .235)))
LM = M.leaf_mat('leaf', [(.018, .060, .014), (.040, .095, .016), (.13, .11, .022), (.20, .075, .018), (.10, .035, .012)], .38, .6); LV = [M.leaf_mesh(k, LM) for k in range(9)]
for k in range(230):
    x, y = rnd.uniform(-8, 8), rnd.uniform(-3.5, 13); d = math.hypot(x, y); M.put(LV[k % 9], (x, y, -.12 + (rnd.uniform(0, .5) if d > 1.8 else rnd.uniform(-.05, .06))), (rnd.uniform(-.25, .25) * min(1, d * .4), rnd.uniform(-.2, .2) * min(1, d * .4), rnd.random() * 6.3), rnd.uniform(.45, .85), 'hoof')
core.box('soil', (0, 6, -.45), (60, 60, .5), mats.pbr_mat('soil', 'Ground054', .25, (.20, .14, .10)), 'hoof', part=False)
wt = mats.principled('dew', (1, 1, 1), .02); q = wt.node_tree.nodes['Principled BSDF']; q.inputs['Transmission Weight'].default_value = 1; q.inputs['IOR'].default_value = 1.33; wt.use_raytrace_refraction = True
for f in range(int(T1 * FPS) - 1, int(T2 * FPS) + 2):   # it steps down on the leaves, soft as if they were its bed
    t = f / FPS - T1; lift = .85 * (1 - ss(t, 0, .55)) + .012 * math.sin(t * 9) * ss(t, .55, .7); K(HO, 'location', f / FPS, (0, .10 * (1 - ss(t, 0, .5)), max(0, lift)), 'LINEAR'); K(HO, 'rotation_euler', f / FPS, (.42 * (1 - ss(t, .1, .55)), 0, .08), 'LINEAR')
# ---- a horn with a gem at its tip, and an ear that turns
HE = M.empty('headE', 'horn'); hornm = mats.principled('hornm', (.34, .17, .05), .3, .25, None, 0, .5); nt = NT(hornm); wv = nt('TexWave', Scale=1.6, Distortion=4., Detail=3., Vector=nt('TexCoord').outputs['Object']); nz = nt('TexNoise', Scale=3., Detail=7., Vector=nt('TexCoord').outputs['Object']); nt.l(nt.ramp(nz.outputs[0], [(.3, (.30, .13, .035)), (.7, (.66, .40, .15))]), nt.p.inputs['Base Color']); nt.l(nt.bump(nz.outputs[0], .5, .04), nt.p.inputs['Normal'])
sap = M.gem_mat('sapphire', (.05, .22, .95), .02); q = sap.node_tree.nodes['Principled BSDF']; q.inputs['Emission Strength'].default_value = .05; q.inputs['Transmission Weight'].default_value = .85; sap.use_raytrace_refraction = True
def horn(P0, tips):
    for pts, r0 in tips:
        P = np.array(pts, float); t = np.linspace(0, len(P) - 1, 60); from numpy import interp
        C = np.stack([np.interp(t, range(len(P)), P[:, i]) for i in range(3)], -1)
        for _ in range(60): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
        C += np.array(P0); M.tube('horn', C, r0, hornm, 'horn', HE, False, 18, np.linspace(1.15, .42, 60)); d = V(C[-1] - C[-3]).normalized(); ro = d.to_track_quat('Z', 'Y'); s = r0 * .44
        cup = core.lathe('cup', [(s * .96, -s * 1.3), (s * 1.22, -s * 1.1), (s * 1.10, -s * .5), (s * 1.12, -s * .1), (s * 1.30, s * .15), (s * 1.12, s * .3)], G, 'horn', segs=40, part=False); cup.parent = HE; cup.rotation_mode = 'QUATERNION'; cup.rotation_quaternion = ro; cup.location = C[-1]
        bm = bmesh.new(); e = 7; prof = [(.98, .1), (1.12, 1.1), (.98, 2.5), (.55, 4.4), (.0, 5.6)]; RR = [[bm.verts.new((s * rr * math.cos(6.2832 * (i + .5 * (k % 2)) / e), s * rr * math.sin(6.2832 * (i + .5 * (k % 2)) / e), s * z)) for i in range(e)] for k, (rr, z) in enumerate(prof[:-1])]
        for k, (a, b) in enumerate(zip(RR, RR[1:])):
            for i in range(e): j = (i + 1) % e; (bm.faces.new((a[i], a[j], b[i])), bm.faces.new((a[j], b[j], b[i]))) if k % 2 == 0 else (bm.faces.new((a[i], b[j], b[i])), bm.faces.new((a[i], a[j], b[j])))
        tp = bm.verts.new((0, 0, s * prof[-1][1])); [bm.faces.new((RR[-1][i], RR[-1][(i + 1) % e], tp)) for i in range(e)]; bm.faces.new(RR[0]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); go = core.obj_from_bm('gem', bm, sap, 'horn'); go.parent = HE; go.rotation_mode = 'QUATERNION'; go.rotation_quaternion = ro; go.location = C[-1]
NH = 90000; q0 = rs.randn(NH, 3); q0 /= np.linalg.norm(q0, axis=1, keepdims=True); q0[:, 2] = abs(q0[:, 2]) * np.sign(q0[:, 2] + .55); HC, HR = np.array([.55, 1.35, -4.35]), np.array([1.75, 1.7, 1.75]); u = np.linspace(0, 1, 5)[None, :, None]; dr = np.stack([.3 * q0[:, 0], .4 + 0 * q0[:, 0], -.2 + 0 * q0[:, 0]], -1) + rs.normal(0, .12, (NH, 3)); ln = (.22 * rs.uniform(.6, 1.2, NH))[:, None, None]
hc = np.array([.92, .55, .165]) * rs.uniform(.5, 1.15, (NH, 1)); ha, hb = np.arctan2(q0[:, 0], -q0[:, 1]) * 4.6, q0[:, 2] * 5.; hf = M.strands('headfur', (HC + q0 * HR)[:, None] + dr[:, None] * u * ln + q0[:, None] * ln * .4 * np.sin(u * 1.9), .0078, fur, 'horn', hc); hf.parent = HE
bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=1, location=HC); ho = bpy.context.object; ho.scale = HR * .995; ho.data.materials.append(mats.MATS['skin']); [c.objects.unlink(ho) for c in list(ho.users_collection)]; M.link(ho, 'horn', HE)
horn((0, 0, 0), [([(-.5, .4, -4), (-1.0, .3, -2.2), (-.75, .1, -.4), (.05, -.1, 1.0), (.25, -.15, 1.7)], .17), ([(-.95, .3, -1.9), (.0, -.3, -1.7), (.55, -.55, -1.0), (.72, -.6, -.45)], .125)]); horn((3.2, 2.2, 0), [([(-.4, .3, -4), (.4, .3, -2.2), (.9, .1, -.4), (.6, -.1, 1.0), (.5, -.15, 1.8)], .17)])
EA = M.empty('earE', 'horn', (1.55, 1.3, -2.95)); EA.parent = HE; NE = 60000; u0, v0 = rs.uniform(0, 1, NE) ** .9, rs.uniform(-1, 1, NE); back = rs.rand(NE) < .72
def earp(u, v): w_ = .62 * np.sin(np.pi * np.clip(u, 0, 1) ** .72 * .97 + .06) ** .85 * (1 - .15 * u); an = v * (1.45 - .55 * u); return np.stack([w_ * np.sin(an) / 1.0, -w_ * (1 - np.cos(an)) * .95 + .30 * u * u, 2.7 * u], -1)
p0 = earp(u0, v0); e1 = earp(u0, v0 + .01) - p0; e2 = earp(np.minimum(u0 + .01, 1), v0) - earp(np.maximum(u0 - .0, 0), v0) + [0, 0, 1e-6]; nr = np.cross(e1, e2); nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-9; nr *= np.where(back, 1., -1.)[:, None] * np.sign(nr[:, 1:2] + 1e-9) ; u = np.linspace(0, 1, 5)[None, :, None]
edge = np.abs(v0) > .9; ln = (np.where(edge, .26, np.where(back, .16, .30 * (1 - u0) + .12)) * rs.uniform(.6, 1.2, NE))[:, None, None]; dr = np.stack([.55 * v0 + rs.normal(0, .15, NE), 0 * u0, np.ones(NE)], -1); P = p0[:, None] + dr[:, None] * u * ln + nr[:, None] * ln * .4 * np.sin(u * 2)
c = np.where(back[:, None], np.array([.80, .40, .09]), np.array([1., .48, .24])) * rs.uniform(.6, 1.1, (NE, 1)); c[edge] *= .8; eo = M.strands('ear', P, .0085, fur, 'horn', c); eo.parent = EA
uu, vv = np.meshgrid(np.linspace(0, 1, 30), np.linspace(-1, 1, 14), indexing='ij'); em = bpy.data.meshes.new('earskin'); em.from_pydata(earp(uu.ravel(), vv.ravel()).tolist(), [], [(i * 14 + j, (i + 1) * 14 + j, (i + 1) * 14 + j + 1, i * 14 + j + 1) for i in range(29) for j in range(13)]); es = mats.principled('earskin', (.62, .27, .15), .6, 0., (.75, .20, .06), .16); es.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .5; em.materials.append(es); eso = M.link(bpy.data.objects.new('earskin', em), 'horn', EA)
for f in range(int(T2 * FPS) - 1, int(T3 * FPS) + 2):
    t = f / FPS - T2; tw = .75 * ss(t, .62, .72) + .10 * math.exp(-max(0, t - .72) * 7) * math.sin(max(0, t - .72) * 40) - .25 * ss(t, .30, .40) * (1 - ss(t, .46, .54)); K(EA, 'rotation_euler', f / FPS, (-.12, .42 - .15 * tw, -.45 + 1.25 * tw), 'LINEAR'); K(HE, 'rotation_euler', f / FPS, (0, .05 * ss(t, .7, .95), -.10 + .16 * ss(t, .72, .95) + .01 * math.sin(t * 3)), 'LINEAR')
# ---- the forest, far out of focus: leaves and sun coins
BK = [mats.emit_mat('bk%d' % i, c, s) for i, (c, s) in enumerate([((.55, .80, .20), 2.2), ((1., .78, .32), 3.2), ((.25, .55, .22), 1.4)])]; iv, if_ = M.ico(1., 2)
for i, m in enumerate(BK): nn = 60; S = M.Swarm('bk%d' % i, iv, if_, nn, m, 'forest', shadow=False); S.put(np.stack([rs.uniform(-15, 15, nn), rs.uniform(24, 36, nn), rs.uniform(-6, 17, nn)], -1), np.zeros((nn, 3)), rs.uniform(.03, .16, nn))
for k in range(110): M.put(LV[k % 9], (rnd.uniform(-12, 12), rnd.uniform(15, 27), rnd.uniform(-5, 14)), (rnd.random() * 6, rnd.random() * 6, rnd.random() * 6), rnd.uniform(.8, 1.6), 'forest')
for k in range(8): core.lathe('trunk%d' % k, [(.9, -8), (.7, 3), (.6, 20)], mats.MATS.get('trunk') or mats.principled('trunk', (.030, .022, .016), .95), 'forest', loc=(-11 + 3 * k + rnd.uniform(-.6, .6), rnd.uniform(18, 26), 0), part=False)
# the wood behind the hoof (that camera looks along +X +Y): trunks, hanging leaves, sun coins, a warm haze of light
HD = V((.757, .653, 0)); HS = V((.653, -.757, 0)); HP = lambda d, s, z: tuple(V((-5.2, -4.6, 0)) + HD * d + HS * s + V((0, 0, z)))
for i, (m, nn, lo, hi) in enumerate(zip(BK, (46, 34, 40), (.05, .06, .05), (.16, .20, .15))): S = M.Swarm('hk%d' % i, iv, if_, nn, m, 'hoof', shadow=False); S.put(np.array([HP(rnd.uniform(17, 30), rnd.uniform(-8, 8), rnd.uniform(.6, 11) ** 1.) for _ in range(nn)]), np.zeros((nn, 3)), rs.uniform(lo, hi, nn))
for k in range(9): core.lathe('htr%d' % k, [(.75, -1), (.55, 3), (.5, 16)], mats.MATS['trunk'], 'hoof', loc=HP(rnd.uniform(15, 27), -8 + 2. * k + rnd.uniform(-.7, .7), 0), part=False)
for k in range(150): M.put(LV[k % 9], HP(rnd.uniform(11, 24), rnd.uniform(-7, 7), rnd.uniform(.0, 1.) ** 1.6 * 9 - .1), (rnd.random() * 6, rnd.random() * 6, rnd.random() * 6), rnd.uniform(.7, 1.5), 'hoof')
gwm = bpy.data.materials.new('hglow'); gwm.use_nodes = True; hn = NT(gwm, True); hu = hn('TexCoord').outputs['Object']; hl = hn('VectorMath', {'operation': 'LENGTH'}); hn.l(hu, hl.inputs[0]); he = hn('Emission', Color=hn.ramp(hn.rng(hl.outputs['Value'], 0., 11.), [(0, (1., .74, .26)), (.35, (.42, .46, .12)), (1, (.030, .055, .022))]), Strength=.95); hn.l(he.outputs[0], hn('OutputMaterial').inputs[0])
hb_ = core.box('hglow', (0, 0, 0), (60, .1, 40), gwm, 'hoof', part=False); hb_.location = HP(33, 3.5, 7.5); hb_.rotation_euler = (0, 0, math.atan2(HD.y, HD.x) - math.pi / 2)
# ---- the pearl they become: the one that hangs from Sita's necklace in shot 4
TG = 5.30; PC = np.array([0., -.6, 0.]); PR = .61; PG = [0.]; _rh = np.hypot(SP[:, 0], SP[:, 2]); GD = .27 * np.clip(_rh / 4., 0, 1) + .17 * np.random.RandomState(8).rand(nd); FAR = (1 - np.clip((_rh - 3.4) / .7, 0, 1)) * (1 - np.clip((abs(SP[:, 0]) - 1.9) / .4, 0, 1)) * np.where(np.random.RandomState(4).rand(nd) < .72, 1, np.clip(1.6 - _rh * .45, 0, 1)); NEAR = FAR > .5
PM_ = M.pearl_hero('pearl'); PQ = PM_.node_tree.nodes['Principled BSDF']; PQ.inputs['Emission Color'].default_value = (.90, .94, 1., 1); pearl = M.Swarm('pearl', *M.ico(1., 5), 1, PM_, 'stars', shadow=False)
for t_, v_ in ((TG, 2.2), (6.05, .8), (6.40, .02)): K(PQ.inputs['Emission Strength'], 'default_value', t_, v_, 'SINE')
# ---- the bolt
SHIFT = lambda t: -62 * max(0, t - T4) ** 1.5
SPRD = np.random.RandomState(6).uniform(-.95, .95, nd) * np.clip(_rh / 2.5, 0, 1)
def where(t):   # the dots at time t: they hang, then spiral in to the middle one
    q = max(0., t - T4); X = SP + np.stack([-.10 * min(q, .4) + 0 * DOT[:, 0], 0 * DOT[:, 0] - q * .25, .06 * np.sin(DOT[:, 0] * 5) * q], -1); u = np.clip((t - TG - GD) / .52, 0, 1); e = u ** 1.9
    rho = np.hypot(X[:, 0], X[:, 2]) * (1 - e); ph = np.arctan2(X[:, 2], X[:, 0]) + (2.3 + SPRD) * e + .25 * ss(t, TG - .2, TG + .3); return np.stack([rho * np.cos(ph), X[:, 1] * (1 - e) + PC[1] * e, rho * np.sin(ph)], -1)
def pose(t):
    sc.render.use_motion_blur = t < 5.42 and 'nomb' not in A   # the deer streaks; the comets carry their own tails
    br = 1 + .010 * math.sin(t * 5.2); x = SHIFT(t)
    crouch = .10 * ss(t, T4 - .16, T4)
    for o in BODY: o.location = (x + crouch * 2.5, R * (1 - br), -crouch + .8 * max(0, t - T4)); o.scale = (1, br, br)
    if t >= T4:   # they hang a moment, then swirl in to the middle one, which grows into a pearl
        q = t - T4; tw = .5 + .5 * np.sin(t * 9 + DOT[:, 0] * 7 + DOT[:, 1] * 30); k = ss(q, .05, .9); u = np.clip((t - TG - GD) / .52, 0, 1)
        sz = DOT[:, 2] * ((1 - k) * .62 + k * (.15 + .10 * tw)) * (1 + .5 * u ** 1.9) * (u < 1) * (1 + (FAR - 1) * ss(t, TG - .1, TG + .25)) * min(1, max(.001, (t - T4 - .03) / .08)); lag = .055 * ss(t, TG - .1, TG + .2)
        TS_ = np.stack([where(t - lag * h) for h in np.linspace(0, 1, 6)]); vel = TS_[0] - TS_[1]; sp = np.linalg.norm(vel, axis=1, keepdims=True); dr = vel / (sp + 1e-6)   # each dot is a little comet: its back half is stretched along the way it came
        v = stars.v; back = np.clip(-(v[None] @ dr[:, :, None])[..., 0], 0, 1) ** 1.3; h = back * 5; i0 = np.minimum(h.astype(int), 4); fr_ = (h - i0)[..., None]; ii = np.arange(nd)[:, None]; C_ = TS_[i0, ii] * (1 - fr_) + TS_[i0 + 1, ii] * fr_
        P_ = C_ + v[None] * (sz[:, None] * (1 - .93 * back ** .42 * np.clip(sp / .03, 0, 1)))[..., None]; stars.obj.data.vertices.foreach_set('co', P_.astype(np.float32).ravel()); stars.obj.data.update()
        f = float((u >= 1)[NEAR].mean()) if t > TG else 0.; PG[0] += (f - PG[0]) * 1. ; r_ = PR * (.045 + .955 * f ** .5) * (1 + .05 * math.sin((t - 6.22) * 16) * math.exp(-(t - 6.22) * 6) * (t > 6.22)); pearl.put([PC], [(0, 0, 0)], r_ if t > TG - .05 else .0001)
    else: stars.put(np.full((nd, 3), -90.), np.zeros((nd, 3))); pearl.put([(0, 0, -90)], [(0, 0, 0)])
on_frame(pose); pose(0)
K(SE, 'default_value', T4, 1.1, 'SINE'); K(SE, 'default_value', T4 + .9, 9.)
for g, a, b in (('flank', 0, T1), ('hoof', T1, T2), ('horn', T2, T3), ('forest', 0, END + 1), ('stars', T4, END + 1)): core.show(core.objs(g), 0, a <= 0); core.show(core.objs(g), a, True); core.show(core.objs(g), b, False)
core.show(core.objs('flank'), T3, True)
# ---- light
bg = M.world([(0, (.030, .045, .020)), (.45, (.05, .085, .04)), (.7, (.16, .20, .10)), (1, (.30, .32, .20))], .8); B = bg.inputs[1]; K(B, 'default_value', 0, .8); K(B, 'default_value', T4 + .1, .8, 'SINE'); K(B, 'default_value', T4 + .7, .02, 'SINE'); K(B, 'default_value', END - .1, 1.)
nw = NT(sc.world); z = nw('SeparateXYZ', Vector=nw('TexCoord').outputs['Generated']).outputs['Z']; c0 = bg.inputs[0].links[0].from_socket; mxn = nw.N.new('ShaderNodeMix'); mxn.data_type = 'RGBA'; nw.l(c0, mxn.inputs[6]); nw.l(nw.ramp(z, [(0, (.20, .22, .29)), (.42, (.23, .27, .37)), (.55, (.21, .26, .39)), (1, (.03, .06, .16))]), mxn.inputs[7]); nw.l(mxn.outputs[2], bg.inputs[0]); K(mxn.inputs[0], 'default_value', 0, 0.); K(mxn.inputs[0], 'default_value', T4 + .7, 1.); core.show(core.objs('forest'), T4 + .7, False)
sun = core.Sun(1.5); sun(0, 48, 46, 4.6, col=(1, .84, .58)); sun(T1, 40, 40, 4.2, col=(1, .84, .58)); sun(T2, 150, 40, 6., col=(1, .82, .55)); sun(T3, 48, 46, 4.6, col=(1, .84, .58)); K(sun.data, 'energy', T4 + .1, 4.6, 'SINE'); K(sun.data, 'energy', T4 + 1., .15)
for i, m in enumerate(BK): e = next(q for q in m.node_tree.nodes if q.type == 'EMISSION').inputs[1]; v = e.default_value; K(e, 'default_value', T4 + .1, v, 'SINE'); K(e, 'default_value', T4 + 1., 0.)
M.area('key', (-3.4, -4.4, 3.4), (0, 0, 0), 2.4, 170, (1, .88, .66)); M.area('rim', (4.5, 4., 5.), (0, 0, 0), 3, 320, (.80, .95, .75)); M.area('fr', (1.5, -6, 0), (0, 0, 0), 4, 150, (.80, .90, 1))
fr_l = bpy.data.objects['fr'].data; K(fr_l, 'energy', 5.45, 150, 'SINE'); K(fr_l, 'energy', 5.95, 62)   # the pearl is shaped by side light
cam = core.Cam(50, .2, 400)
cam(0, (0, -1.32, 0), (0, 0, 0), focus=1.26, fstop=.10); cam(.35, (0, -1.6, .02), (0, 0, 0), focus=1.5, fstop=.12); cam(T1 - fr, (1.0, -6.4, .9), (.35, 0, .05), focus=6.0, fstop=.22)
cam(T1, (-5.2, -4.6, 1.75), (.05, -.12, 1.35), focus=6.75, fstop=.17); cam(T2 - fr, (-4.6, -4.2, 1.35), (.05, -.12, 1.10), focus=6.05, fstop=.17)
cam(T2, (-.7, -5.2, 1.2), (.62, 0, .85), focus=5.25, fstop=.13); cam(T2 + .45, (-.65, -5.1, 1.1), (.62, 0, .75), focus=5.15, fstop=.13); cam(T2 + .75, (-.6, -5.4, .5), (.75, 0, .0), focus=6.95, fstop=.15); cam(T3 - fr, (-.6, -5.4, .3), (.8, 0, -.25), focus=6.95, fstop=.15)
cam(T3, (.6, -9.6, .6), (0, 0, .1), focus=9.6, fstop=.30); cam(T4 + .25, (.4, -9.2, .5), (0, 0, .1), focus=9.2, fstop=.3); cam(6.3, (0, -6.4, 0), (0, 0, 0), focus=5.3, fstop=.35); cam(END + .5, (0, -6.4, 0), (0, 0, 0), focus=5.3, fstop=.35)
core.run('out/ro/s3', END, cam)
