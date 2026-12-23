# Shot 4, 6 s, ARANYA. The stars are Sita's jewels, falling through cloud like stars from the sky. A huge shadow crosses. A gold silk cloth. Last, one anklet.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
END = 6.0; sc = begin(END); rnd = random.Random(4); rs = np.random.RandomState(4); g = 's4'
G = M.gold('gold', .17, (1., .60, .19)); RU = M.gem_mat('ruby', (.42, .008, .012)); EM_ = M.gem_mat('emerald', (.006, .22, .06)); SA = M.gem_mat('sapph', (.01, .06, .42)); PE = M.pearl_mat()
# ---- the jewels, each on its own empty: tumbling, falling past the camera at its own speed
def necklace(nm):
    e = M.empty(nm, g); a = np.linspace(math.pi * .12, math.pi * 1.88, 76) + math.pi / 2; P = np.stack([1.0 * np.cos(a), .10 * np.sin(a * 5), 1.25 * np.sin(a)], -1); S = M.Swarm(nm + 'p', *M.ico(.040, 2), 76, PE, g); S.put(P, np.zeros((76, 3)), 1 + .35 * np.exp(-((np.arange(76) - 37.5) / 14) ** 2)); S.obj.parent = e
    P2 = P * np.array([.80, 1, .84]); S = M.Swarm(nm + 'q', *M.ico(.028, 2), 76, G, g); S.put(P2, np.zeros((76, 3))); S.obj.parent = e; z = -1.0
    for q, (r_, m) in enumerate(((.17, RU), (.10, EM_), (.10, EM_))):
        x = (0, -.36, .36)[q]; zz = -1.30 + abs(x) * .30; c = core.lathe(nm + 'c', [(r_ * 1.25, -.02), (r_ * 1.32, .02), (r_ * 1.05, .05), (r_ * .95, .03)], G, g, segs=32, part=False); j = core.lathe(nm + 'j', [(r_, .02), (r_ * .92, .07), (r_ * .55, .11), (0, .115)], m, g, segs=10, part=False)
        for o in (c, j): o.parent = e; o.location = (x, -.02, zz); o.rotation_euler = (math.pi / 2, 0, 0); o.scale = (1, 1.25, 1)
        B = M.Swarm(nm + 'b', *M.ico(.024, 2), 18, G, g); a2 = np.arange(18) * 2 * np.pi / 18; B.put(np.stack([x + r_ * 1.42 * np.cos(a2), 0 * a2 - .02, zz + r_ * 1.72 * np.sin(a2)], -1), np.zeros((18, 3))); B.obj.parent = e
        d = M.Swarm(nm + 'd', *M.ico(.05, 2), 1, PE, g); d.put([(x, -.02, zz - r_ * 1.25 - .13)], [(0, 0, 0)], [(1, 1, 1.4)]); d.obj.parent = e
    return e
def jhumka(nm):
    e = M.empty(nm, g); dome = core.lathe(nm + 'd', [(.0, .30), (.05, .29), (.07, .24), (.16, .20), (.24, .10), (.27, 0), (.285, -.02), (.25, -.03), (.0, -.02)], G, g, segs=40, part=False); dome.parent = e; k = 22; a = np.arange(k) * 2 * np.pi / k
    S = M.Swarm(nm + 'p', *M.ico(.026, 2), k, PE, g); S.put(np.stack([.265 * np.cos(a), .265 * np.sin(a), 0 * a - .06], -1), np.zeros((k, 3))); S.obj.parent = e; S = M.Swarm(nm + 'b', *M.ico(.017, 1), k * 2, G, g); a = np.arange(k * 2) * np.pi / k; S.put(np.stack([.20 * np.cos(a), .20 * np.sin(a), 0 * a + .16], -1), np.zeros((k * 2, 3))); S.obj.parent = e
    c = core.lathe(nm + 'c', [(.13, 0), (.15, .02), (.13, .05), (.10, .04)], G, g, segs=28, part=False); j = core.lathe(nm + 'j', [(.10, .03), (.08, .08), (0, .11)], RU, g, segs=20, part=False)
    for o in (c, j): o.parent = e; o.location = (0, -.02, .46); o.rotation_euler = (math.pi / 2, 0, 0)
    return e
def bangle(nm, R=.42, m=None):
    e = M.empty(nm, g); a = np.linspace(0, 2 * np.pi, 181)[:-1]; M.tube(nm + 't', np.stack([R * np.cos(a), 0 * a, R * np.sin(a)], -1), .045, G, g, e, True, 14); k = 30; a = np.arange(k) * 2 * np.pi / k; S = M.Swarm(nm + 's', *M.ico(.032, 2), k, m or RU, g); S.put(np.stack([(R + .035) * np.cos(a), 0 * a, (R + .035) * np.sin(a)], -1), np.zeros((k, 3))); S.obj.parent = e
    for s in (-1, 1): M.tube(nm + 'r', np.stack([R * np.cos(np.linspace(0, 6.2832, 121)[:-1]), np.full(120, s * .045), R * np.sin(np.linspace(0, 6.2832, 121)[:-1])], -1), .018, G, g, e, True, 8)
    return e
def armlet(nm):
    e = M.empty(nm, g); a = np.linspace(-2.5, 2.5, 90); M.tube(nm, np.stack([.52 * np.sin(a), 0 * a, .52 * np.cos(a)], -1), .05, G, g, e, False, 14, .55 + .45 * np.cos(a / 2.5 * 1.4)); pv, pf = M.petal_mesh(.24, .075, .3, .1, 6, 4); S = M.Swarm(nm + 'p', pv, pf, 9, G, g); a = np.arange(9) * 2 * np.pi / 9; S.put(np.stack([.10 * np.cos(a), 0 * a - .08, .54 + .10 * np.sin(a)], -1), np.stack([0 * a + math.pi / 2, -a, 0 * a], -1)); S.obj.parent = e
    j = core.lathe(nm + 'j', [(.10, 0), (.085, .06), (0, .10)], SA, g, segs=20, part=False); j.parent = e; j.location = (0, -.07, .54); j.rotation_euler = (math.pi / 2, 0, 0); return e
J = [(necklace('neck'), (-.35, 0, .55), .85), (jhumka('jh1'), (1.05, .4, 1.35), 1.), (jhumka('jh2'), (-1.25, 1.2, -1.2), 1.), (bangle('b1'), (.95, -.3, -.75), 1.), (bangle('b2', .42, EM_), (-1.3, 1.6, 2.2), 1.), (bangle('b3', .40, SA), (1.7, 2.4, .5), 1.), (armlet('arm'), (.2, .9, -1.9), 1.), (necklace('neck2'), (1.4, 5.0, 2.6), .9), (bangle('b4'), (-2.2, 5.5, .3), 1.), (jhumka('jh3'), (.1, 4.2, 1.6), 1.)]
AN = M.nupura('an', g, G); par = {}
for o, p, s in J: o.scale = (s, s, s); par[o.name] = (V(p), V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))).normalized(), rnd.uniform(.7, 1.6) * rnd.choice((-1, 1)), rnd.uniform(-.22, .22), rnd.random() * 6)
nl = 150; lv, lf = M.lathe_arr([(0, -.9), (.55, -.35), (1, .15), (.62, .55), (0, .56)], 8); LG = [M.Swarm('loose%d' % i, lv, lf, nl // 3, m, g, smooth=False) for i, m in enumerate((RU, PE, G))]; LP = rs.rand(nl, 8)
# ---- the gold silk upper cloth (sim: silk_sim.py)
Z = np.load(os.path.join(core.ROOT, 'out/ro/silk.npz')); SP, SQ = Z['P'].astype(np.float32), Z['Q']; me = bpy.data.meshes.new('silk'); me.from_pydata(SP[60].tolist(), [], SQ.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); nx, ny = int(Z['nx']), int(Z['ny']); ul = me.uv_layers.new(name='UVMap'); idx = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', idx); ul.data.foreach_set('uv', np.stack([(idx % (nx + 1)) / nx, (idx // (nx + 1)) / ny], -1).astype(np.float32).ravel())
g_ = 1024; vv, uu = np.mgrid[0:g_, 0:g_ // 2].astype(np.float32); uu /= g_ // 2; vv /= g_; e_ = np.minimum(uu, 1 - uu); m_ = ((e_ < .10) & (e_ > .085)) | (e_ < .02) | ((e_ > .03) & (e_ < .075) & (abs(np.sin(vv * 180)) * abs(np.sin(e_ * 140)) > .55)); m_ |= (np.hypot((uu * 8) % 1 - .5, (vv * 24 + np.floor(uu * 8) % 2 * .5) % 1 - .5) < .16) & (e_ > .12); m_ |= (np.minimum(vv, 1 - vv) < .05) & (np.sin(uu * 90) * np.sin(vv * 700) > -.2)
silk = mats.principled('silk', (.86, .50, .08), .34, .25); n = NT(silk); t = n('TexImage'); t.image = M.img('zari', m_.astype(np.float32), True); n.l(n.mix(t.outputs[0], (.88, .47, .055), (1., .74, .30)), n.p.inputs['Base Color']); n.l(n.m('MULTIPLY_ADD', t.outputs[0], .8, .15), n.p.inputs['Metallic']); n.p.inputs['Sheen Weight'].default_value = .6; n.p.inputs['Sheen Tint'].default_value = (1, .8, .4, 1); n.p.inputs['Transmission Weight'].default_value = 0; n.p.inputs['Subsurface Weight'].default_value = .5; n.p.inputs['Subsurface Radius'].default_value = (.5, .3, .1); n.p.inputs['Anisotropic'].default_value = .4
me.materials.append(silk); SO = M.link(bpy.data.objects.new('silk', me), g); ss_ = SO.modifiers.new('s', 'SUBSURF'); ss_.levels = ss_.render_levels = 1
# ---- the sky below: a floor of cloud with a mountain through it, and puffs we fall through
from mathutils import noise
FL = -60.
cm = mats.principled('cloud', (.66, .66, .72), 1.); n = NT(cm); n.p.inputs['Subsurface Weight'].default_value = .25; n.p.inputs['Subsurface Radius'].default_value = (3, 3, 3.5); n.p.inputs['Specular IOR Level'].default_value = 0.; bm = bmesh.new(); N_ = 260; S_ = 170.
def cl(x, y): return 7.5 * noise.fractal(V((x * .030, y * .030, 2.)), .75, 2.1, 6) + 6. * (1 - abs(noise.noise(V((x * .045, y * .045, 9.))))) ** 2 + 2.2 * (1 - abs(noise.noise(V((x * .13, y * .13, 4.))))) ** 2 + .8 * (1 - abs(noise.noise(V((x * .33, y * .33, 1.))))) ** 2
vs = [[bm.verts.new(((i / N_ * 2 - 1) * S_, 40 + (j / N_ * 2 - 1) * S_, FL + cl((i / N_ * 2 - 1) * S_, (j / N_ * 2 - 1) * S_))) for j in range(N_ + 1)] for i in range(N_ + 1)]
for i in range(N_):
    for j in range(N_): bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
CF = M.link_smooth('floor', bm, cm, g)
rk = mats.pbr_mat('rk', 'Rock030', .05, (1.3, 1.2, 1.1), 1., 1.4); bm = bmesh.new(); m = 120; RR = []
for i in range(m + 1):
    r = (i / m); row = []
    for k in range(120): a = 6.28319 * k / 120; x, y = r * 34 * math.cos(a), r * 34 * math.sin(a); h = 34 * (1 - r) ** 1.25; h += (noise.ridged_multi_fractal(V((x * .06, y * .06, 5)), .9, 2.1, 6, 1., 2.) - 1.4) * 5.5 * (r * (1 - r) * 4) ** .5 * 1.1; row.append(bm.verts.new((x, y, h)))
    RR.append(row)
for a, b in zip(RR, RR[1:]):
    for k in range(120): bm.faces.new((a[k], a[(k + 1) % 120], b[(k + 1) % 120], b[k]))
pk = M.link_smooth('peak', bm, rk, g); pk.location = (16, 66, FL - 12)
def puff_mat(k):
    m = bpy.data.materials.new('puff%d' % k); m.use_nodes = True; n = NT(m, True); uv = n('TexCoord').outputs['UV']; c = n('VectorMath', {'operation': 'DISTANCE'}); n.l(uv, c.inputs[0]); c.inputs[1].default_value = (.5, .5, 0); mp = n('Mapping', Vector=uv); mp.inputs['Location'].default_value = (k * 3.7, k * 1.3, 0)
    z = n('TexNoise', Scale=3.4, Detail=8., Roughness=.58, Distortion=.4, Vector=mp.outputs[0]); a = n.m('MULTIPLY', n.rng(c.outputs['Value'], .16, .5, 1., 0.), n.rng(z.outputs[0], .38, .72)); e = n('Emission', Color=n.ramp(z.outputs[0], [(.35, (.16, .19, .32)), (.75, (.80, .56, .42))]), Strength=.55); mx = n('MixShader'); n.l(n.m('MULTIPLY', a, .62), mx.inputs[0]); n.l(n('BsdfTransparent').outputs[0], mx.inputs[1]); n.l(e.outputs[0], mx.inputs[2]); n.l(mx.outputs[0], n('OutputMaterial').inputs[0]); m.surface_render_method = 'BLENDED'; return m
PF = []
for k in range(16):
    me = bpy.data.meshes.new('pf'); me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)]); ul = me.uv_layers.new(); [setattr(ul.data[i], 'uv', c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(puff_mat(k)); o = M.link(bpy.data.objects.new('pf', me), g); o.visible_shadow = False; o.scale = (rnd.uniform(3, 7),) * 3; PF.append((o, rnd.uniform(-5, 5), rnd.uniform(5, 26), rnd.random(), rnd.random() * 6.3))
# ---- the shadow: something vast and many-armed goes over, between us and the sun (only its shadow is ever seen)
g2 = 512; Yy, Xx = np.mgrid[0:g2, 0:g2].astype(np.float32); Xx = (Xx / g2 - .5) * 64; Yy = (Yy / g2 - .5) * 64; sm = np.zeros((g2, g2), np.float32)   # flying towards +x: heads, twenty arms, a cloak streaming behind
def limb(P, R):
    for (x0, y0), (x1, y1), r0, r1 in zip(P, P[1:], R, R[1:]):
        dx, dy = x1 - x0, y1 - y0; h = np.clip(((Xx - x0) * dx + (Yy - y0) * dy) / (dx * dx + dy * dy), 0, 1); d = np.hypot(Xx - x0 - h * dx, Yy - y0 - h * dy) - (r0 + (r1 - r0) * h); sm[:] = np.maximum(sm, 1 - np.clip(d / 1.6 + .5, 0, 1))
limb([(-9, 0), (0, 0), (8, 0)], [2.2, 3.6, 3.0])
for k in range(10): y = (k - 4.5) * 1.75; limb([(8, y * .4), (11.2 - abs(y) * .16, y)], [.9, 1.15])
for sg in (-1, 1):
    for k in range(5): a_ = 1.25 - k * .42; limb([(5 - k * 1.4, sg * 2.2), (5 - k * 1.4 + 6 * math.cos(a_ + .5), sg * (3 + 6.5 * math.sin(a_ * .55 + .55))), (5 - k * 1.6 + 12.5 * math.cos(a_ + .15), sg * (4 + 14 * math.sin(a_ * .5 + .45)))], [1.0, .8, .4])
    limb([(-7, sg * 1.2), (-13, sg * 2.6), (-20, sg * (1.2 + 1.6 * (sg > 0)))], [1.7, 1.5, .3])
SMI = M.img('shmask', np.clip(sm, 0, 1), True); SMAP = []
CAM = V((0, -6.6, 3.0)); _f = (V((0, 0, .08)) - CAM).normalized(); _r = _f.cross(V((0, 0, 1))).normalized(); _u = _r.cross(_f)
def seen(n, pos):   # where a point sits as the camera sees it (tangents of the angles): the shadow keeps its shape over the broken cloud
    d = n('VectorMath', {'operation': 'SUBTRACT'}); n.l(pos, d.inputs[0]); d.inputs[1].default_value = CAM; q = []
    for ax in (_r, _u, _f): k = n('VectorMath', {'operation': 'DOT_PRODUCT'}); n.l(d.outputs[0], k.inputs[0]); k.inputs[1].default_value = ax; q.append(k.outputs['Value'])
    c = n.N.new('ShaderNodeCombineXYZ'); n.l(n.m('DIVIDE', q[0], q[2]), c.inputs[0]); n.l(n.m('DIVIDE', q[1], q[2]), c.inputs[1]); return c.outputs[0]
SW = .60
def shade(m):
    n = NT(m); ge = n('NewGeometry').outputs['Position']; mp = n.N.new('ShaderNodeMapping'); n.l(seen(n, ge), mp.inputs[0]); mp.inputs['Scale'].default_value = (1 / SW, 1 / SW, 1); t = n('TexImage'); t.image = SMI; t.extension = 'CLIP'; n.l(mp.outputs[0], t.inputs[0]); SMAP.append(mp); s0 = n.p.inputs['Base Color']; c = s0.links[0].from_socket if s0.links else tuple(s0.default_value)[:3]; n.l(n.mix(n.m('MULTIPLY', t.outputs[0], .90), c, (.012, .016, .035)), s0)
shade(cm); shade(rk)
# the cloud itself: a real volume lying on that floor, billowing, darkened where the shadow is
vm = bpy.data.materials.new('vol'); vm.use_nodes = True; n = NT(vm, True); ge = n('TexCoord').outputs['Object']; CM = n.N.new('ShaderNodeMapping'); n.l(ge, CM.inputs[0]); z1 = n('TexNoise', Scale=.034, Detail=9., Roughness=.56, Distortion=.25, Vector=CM.outputs[0]); z2 = n('TexVoronoi', Scale=.085, Vector=CM.outputs[0])
zz = n('SeparateXYZ', Vector=ge).outputs['Z']; hh = n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', z1.outputs[0], .5), 46.), n.m('MULTIPLY', n.m('SUBTRACT', .45, z2.outputs['Distance']), 9.)); dn = n.rng(n.m('SUBTRACT', hh, zz), -1.2, 2.6, 0., 1.)
gp = n('NewGeometry').outputs['Position']; mp_ = n.N.new('ShaderNodeMapping'); n.l(seen(n, gp), mp_.inputs[0]); mp_.inputs['Scale'].default_value = (1 / SW, 1 / SW, 1); t = n('TexImage'); t.image = SMI; t.extension = 'CLIP'; n.l(mp_.outputs[0], t.inputs[0]); SMAP.append(mp_)
pv = n.N.new('ShaderNodeVolumePrincipled'); n.l(n.mix(n.m('MULTIPLY', t.outputs[0], .93), (.97, .95, .97), (.03, .04, .09)), pv.inputs['Color']); n.l(n.m('MULTIPLY', dn, float(A.get('cd', .30))), pv.inputs['Density']); pv.inputs['Anisotropy'].default_value = .25; pv.inputs['Emission Color'].default_value = (.30, .40, .72, 1)
n.l(n.m('MULTIPLY', n.m('MULTIPLY', dn, n.m('SUBTRACT', 1., n.m('MULTIPLY', t.outputs[0], .9))), .012), pv.inputs['Emission Strength']); n.l(pv.outputs[0], n('OutputMaterial').inputs['Volume']); VB = core.box('volbox', (0, 120, FL + 6), (300, 280, 44), vm, g, part=False)
ee = sc.eevee; ee.volumetric_end = 260; ee.volumetric_start = 5; ee.volumetric_samples = 160; ee.volumetric_tile_size = '2'; ee.volumetric_sample_distribution = .6; ee.volumetric_shadow_samples = 24
sun = core.Sun(1.); SAZ, SEL = 128, 21; sun(0, SAZ, SEL, 5.2, col=(1, .66, .36)); ld = V((math.sin(math.radians(SAZ)) * math.cos(math.radians(SEL)), -math.cos(math.radians(SAZ)) * math.cos(math.radians(SEL)), math.sin(math.radians(SEL))))   # towards the sun
CAM = V((0, -6.6, 3.0)); T_AN = 3.9
def fallpos(p, v, t): return p + V((0, .35 * (t - 2.5), v * (t - 2.2) * 1.6))
PD = bpy.data.objects['neckd']; PDV = np.zeros(len(PD.data.vertices) * 3, np.float32); PD.data.vertices.foreach_get('co', PDV); PDV = PDV.reshape(-1, 3); PD0 = PDV.mean(0); TJ = 1.35   # the pearl under the ruby: the deer's dots, gathered (shot 3)
PE2 = M.pearl_hero('pearl2'); q_ = PE2.node_tree.nodes['Principled BSDF'].inputs; q_['Emission Color'].default_value = (.90, .94, 1., 1); PD.data.materials[0] = PE2
for t_, v_ in ((0, .06), (.9, 0.)): K(q_['Emission Strength'], 'default_value', t_, v_, 'SINE')
_v, _f = M.ico(.05, 5); PD.data.clear_geometry(); PD.data.from_pydata((_v * [1, 1, 1.4] + PD0).tolist(), [], _f); PD.data.polygons.foreach_set('use_smooth', [True] * len(PD.data.polygons)); PD0V = np.asarray(_v)
dock = lambda t: .34 * (1 - ss(t, .10, .66))   # it comes up from below and settles under the ruby
def pearl_at(t): P0, ax, w, v, ph = par['neck']; q = fallpos(P0, v, t); q.z += -.9 * ss(t, 3.2, 5.4) * 4.2; return q + Matrix.Rotation(ph * .25 + w * t * 1.15, 3, ax) @ ((V(PD0.tolist()) - V((0, 0, dock(t)))) * .85)
def pose(t):
    h_ = 1 - ss(t, .3, 1.25); PD.data.vertices.foreach_set('co', (PD0V * [1 + .3 * h_, 1 + .3 * h_, 1.4 - .1 * h_] + PD0 - np.array([0, 0, dock(t)])).astype(np.float32).ravel()); PD.data.update()
    for o, p, s in J:
        P0, ax, w, v, ph = par[o.name]; o.rotation_mode = 'AXIS_ANGLE'; o.rotation_axis_angle = (ph * .25 + w * t * 1.15, *ax); q = fallpos(P0, v, t); q.z += -.9 * ss(t, 3.2, 5.4) * 4.2 * (1 if P0.y < 3 else .5); o.location = q
    X = np.stack([(LP[:, 0] - .5) * 9, LP[:, 1] * 11 - 1.5, ((LP[:, 2] + (LP[:, 3] - .5) * .12 * t) % 1 - .5) * 13], -1); rot = LP[:, 4:7] * 6.28 + (LP[:, 5:8] - .5) * 9 * t; s = .035 + .055 * LP[:, 7]; s = s * (1 + 1.2 * (1 - ss(t, 0, .8)))
    for i, S in enumerate(LG): S.put(X[i::3], rot[i::3], s[i::3])
    f = max(0, min(len(SP) - 1, int(28 + t * 24))); SO.data.vertices.foreach_set('co', (SP[f] * .52).ravel()); SO.data.update(); q = ss(t, 1.9, 4.6); SO.location = (3.6 - 6.4 * q, 3.4 - .6 * q, 3.6 - 4.6 * q); SO.rotation_euler = (.2, .5 * t * .4, .3)
    a = max(0, t - 2.6); AN.location = V((.0, -.6 + .2 * a, .0)) + V((.55 * (1 - ss(t, T_AN, END - .3)), 0, 4.6 * (1 - ss(t, 3.0, 4.9)) ** 1.3)); k = ss(t, 3.0, END); AN.rotation_euler = (1.9 * (1 - k) + .12, 0, 9.5 * (1 - k) ** 1.4)
    if t < .4: bpy.data.objects['b1'].scale = (1. if t > .16 else .001,) * 3   # this bangle would cross the pearl's close-up
    for o, x, y, u0, r in PF: u = (u0 + t * .22) % 1; o.location = (x, y, -13 + 26 * u); o.rotation_euler = (math.radians(66), 0, 0); 
    d = -.52 + 1.04 * (.35 * ss(t, .5, 3.6) + .65 * np.clip((t - .5) / 3.1, 0, 1)); q = V((d, .005 + d * .10)); dim = math.exp(-((t - 2.0) / .28) ** 2); KL.data.energy = 230 * (1 - .8 * dim); RL.data.energy = 420 * (1 - .85 * dim)
    for mp_ in SMAP: mp_.inputs['Location'].default_value = (.5 - q.x / SW, .5 - q.y / SW, 0)
    CF.location.z = 2.2 * t - 15; VB.location.z = FL + 6 + 2.2 * t; pk.location.z = FL - 12 + 2.2 * t
KL = M.area('key', (-3, -5, 4), (0, 0, 0), 2.5, 230, (1, .90, .78), g); RL = M.area('rim', (4, 3.5, 3), (0, 0, 0), 2.5, 420, (1, .84, .60), g); M.area('und', (0, -1, -5), (0, 0, 0), 4, 120, (.7, .82, 1), g)
on_frame(pose); pose(0)
bg, mp = M.hdri('kloppenheim_06_puresky', .34, float(A.get('rot', 200)))
cam = core.Cam(50, .2, 900)
cam(0, CAM, (0, 0, .1), focus=7.2, fstop=.30); cam(.9, CAM + V((-.08, .08, 0)), (0, 0, .09), focus=7.1, fstop=1.3); cam(2.7, CAM + V((-.25, .25, 0)), (0, 0, .06), focus=7.0, fstop=1.3); cam(3.4, CAM + V((-.3, .3, 0)), (0, 0, .05), focus=7.0, fstop=.32); cam(4.6, (0, -4.4, 1.0), (0, -.45, .05), focus=4.0, fstop=.24); cam(END - fr, (0, -3.55, .30), (0, -.0, 0), focus=3.3, fstop=.22); cam(END, (0, -3.55, .3), (0, 0, 0), focus=3.3, fstop=.22)
# the opening: right on the pearl, then straight back until the whole necklace hangs there; from TJ on it is the old path, frame for frame
def curves(idd): return {(c.data_path, c.array_index): c for c in core.fcurves_of(idd.animation_data.action)}
co, ct, cd = curves(cam.obj), curves(cam.tgt), curves(cam.data); FN = [k for k in cd if 'focus_distance' in k[0]][0]; SN = [k for k in cd if 'fstop' in k[0]][0]; OLD = []
for f in range(1, F(2.7) + 1): OLD.append((V([co[('location', i)].evaluate(f) for i in range(3)]), V([ct[('location', i)].evaluate(f) for i in range(3)]), cd[FN].evaluate(f), cd[SN].evaluate(f)))
D0 = .065 * .85 / (.29 * .72 / 2)
for i, (p, a, fo, fs) in enumerate(OLD):
    t = i / FPS
    if t < TJ: P_ = pearl_at(t); e = ss(t, .10, TJ); e = e * (.35 + .65 * e); D1 = (p - P_).length; d = D0 ** (1 - e) * D1 ** e; k = min(1, (d - D0) / (D1 - D0)); dr = (p - P_).normalized(); a = P_.lerp(a, k); p = P_ + dr * d; fo = (d - .04) * (1 - k) + fo * k; fs = 1.5 * (1 - k) + fs * k
    cam(t, p, a, focus=fo, fstop=fs, interp='LINEAR')
core.run('out/ro/s4', END, cam)
