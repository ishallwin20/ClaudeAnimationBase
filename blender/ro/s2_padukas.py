# Shot 2, 6.5 s, AYODHYA. A white flower falls on Ram's padukas, alone on a throne in Nandigrama. Years of light cross them; it dries.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
END = 6.5; sc = begin(END); rnd = random.Random(2)
G = M.gold('gold')
# ---- the seat: a deep red silk cushion with a gold brocade, on a carved dais
g_ = 1024; yy, xx = np.mgrid[0:g_, 0:g_].astype(np.float32) / g_; u, v = (xx * 5) % 1 - .5, (yy * 5 + (np.floor(xx * 5) % 2) * .5) % 1 - .5; r = np.hypot(u, v); a = np.arctan2(v, u)
m_ = np.maximum((abs(r - .20 * (.62 + .38 * abs(np.cos(3 * a)))) < .014), (r < .035)).astype(np.float32); m_ = np.maximum(m_, (abs(r - .30) < .006) & (abs(np.sin(8 * a)) > .4)); m_ = np.maximum(m_, (np.hypot(abs(u) - .5, v) < .03) | (np.hypot(u, abs(v) - .5) < .03))
silk = mats.principled('silk', (.14, .008, .013), .5); n = NT(silk); t = n('TexImage'); t.image = M.img('broc', m_, True); t.projection = 'BOX'; t.projection_blend = .3
tc = n('TexCoord').outputs['Object']; mp = n('Mapping', Vector=tc); mp.inputs['Scale'].default_value = (.25,) * 3; n.l(mp.outputs[0], t.inputs['Vector']); w = n('TexNoise', Scale=1.1, Detail=3., Vector=tc)
n.l(n.mix(t.outputs[0], n.mix(w.outputs[0], (.085, .004, .009), (.17, .010, .016)), (.80, .47, .14)), n.p.inputs['Base Color']); n.l(n.m('MULTIPLY', t.outputs[0], .85), n.p.inputs['Metallic']); n.p.inputs['Sheen Weight'].default_value = .5; n.p.inputs['Sheen Tint'].default_value = (1, .35, .25, 1)
wv = n('TexWave', Scale=26., Distortion=1.5, Vector=tc); n.l(n.bump(n.m('ADD', n.m('MULTIPLY', wv.outputs['Fac'], .25), t.outputs[0]), .22, .02), n.p.inputs['Normal'])
bm = bmesh.new(); nu = 90; X, Y = 5.2, 3.5; top = []
def cush(a, b):   # superellipse cushion, dented where the padukas stand
    x, y = a * X, b * Y - .8; e = max(0, 1 - (abs(a) ** 5 + abs(b) ** 5)); z = -.0 - 1.15 * (1 - e ** .38) + .05 * math.sin(x * 2.1 + y) * e + .035 * math.sin(y * 3.3 - x * 1.4) * e
    return x, y, z
for i in range(nu + 1): top.append([bm.verts.new(cush(i / nu * 2 - 1, j / nu * 2 - 1)) for j in range(nu + 1)])
for i in range(nu):
    for j in range(nu): bm.faces.new((top[i][j], top[i + 1][j], top[i + 1][j + 1], top[i][j + 1]))
M.link_smooth('cushion', bm, silk, 's2')
e_ = [(i / 60 * 2 - 1, -1) for i in range(61)] + [(1, i / 60 * 2 - 1) for i in range(1, 61)] + [(-(i / 60 * 2 - 1), 1) for i in range(1, 61)] + [(-1, -(i / 60 * 2 - 1)) for i in range(1, 60)]
rp = np.array([(a * X * .985, b * Y * .985 - .8, -1.15) for a, b in e_]); q = np.arange(len(rp)) * .9
for k in range(2): M.tube('cord', rp + np.stack([.05 * np.cos(q + k * 3.14), .05 * np.cos(q + k * 3.14), .05 * np.sin(q + k * 3.14)], -1), .062, G, 's2', None, True, 8)
wood = mats.pbr_mat('dais', 'Wood066', .16, (.34, .17, .09), .8, 1.)
core.box('dais1', (0, -.8, -1.75), (11.6, 8.2, .9), wood, 's2', .12, False); core.box('dais2', (0, -.8, -2.6), (13, 9.6, .9), wood, 's2', .12, False)
for z, y, wd in ((-1.42, -4.95, 11.7), (-2.05, -4.95, 11.7)): core.box('dl', (0, y, z), (wd, .10, .09), G, 's2', .03, False)
v_, f_ = M.lathe_arr([(0, .10), (.05, .095), (.10, .06), (.13, .0)], 14)
S = M.Swarm('studs', v_, f_, 24, G, 's2'); S.put(np.stack([np.linspace(-5.5, 5.5, 24), np.full(24, -4.92), np.full(24, -1.74)], -1), np.tile([math.pi / 2, 0, 0], (24, 1)), 1.3)
# ---- the back of the throne: a carved arch
bk = core.box('back', (0, 3.6, 2.4), (9.4, .5, 9.), wood, 's2', .1, False)
def ringxz(R, z, r, th=.0): a = np.linspace(0, 2 * np.pi, 160)[:-1]; return M.tube('ar', np.stack([R * np.cos(a), 0 * a + 3.3, z + R * np.sin(a)], -1), r, G, 's2', None, True, 8)
MZ = 2.15; ringxz(2.3, MZ, .10); ringxz(2.05, MZ, .045); ringxz(.62, MZ, .07); ringxz(.40, MZ, .04); core.lathe('hub', [(.38, 0), (.3, .12), (.12, .2), (0, .21)], G, 's2', loc=(0, 3.3, MZ), part=False).rotation_euler = (math.pi / 2, 0, 0)
pv, pf = M.petal_mesh(1.36, .36, .2, .02, 8, 5)
S = M.Swarm('lotus', pv, pf, 12, G, 's2'); a = np.arange(12) * 2 * np.pi / 12; S.put(np.stack([.64 * np.cos(a), 0 * a + 3.25, MZ + .64 * np.sin(a)], -1), np.stack([0 * a + math.pi / 2, -a, 0 * a], -1))
for sx in (-1, 1): core.lathe('post', [(.34, -3), (.34, -1.4), (.42, -1.2), (.30, -.9), (.26, 1.5), (.34, 1.7), (.25, 1.9), (.23, 6.8), (.5, 7.1), (.55, 7.4), (.2, 7.8), (.05, 8.4)], G, 's2', loc=(sx * 4.9, 3.5, 0), part=False)
# ---- the white canopy: a scalloped valance with pearls, breathing
cl = mats.principled('canopy', (.86, .83, .76), .7); cl.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .4; cl.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value = (.3, .25, .2); PR = M.pearl_mat()
nx, nz = 240, 14; CY = 1.9
def val(t):
    P = np.zeros(((nx + 1) * (nz + 1), 3), np.float32); i, j = np.meshgrid(np.arange(nx + 1), np.arange(nz + 1), indexing='ij'); x = (i / nx - .5) * 15; s = np.abs(np.sin(x * math.pi / 1.1)) ** .7; d = j / nz
    P[:, 0] = x.ravel(); P[:, 1] = (CY + .16 * d * np.sin(x * 4.2 + t * 1.3) + .10 * d * np.sin(x * 1.3 - t * 2.)).ravel(); P[:, 2] = (8. - d * (3.8 + .55 * s)).ravel(); return P
me = bpy.data.meshes.new('val'); me.from_pydata(val(0).tolist(), [], [(i * (nz + 1) + j, (i + 1) * (nz + 1) + j, (i + 1) * (nz + 1) + j + 1, i * (nz + 1) + j + 1) for i in range(nx) for j in range(nz)]); me.materials.append(cl); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); vo = M.link(bpy.data.objects.new('val', me), 's2')
npz = 360; fringe = M.Swarm('pearls', *M.ico(.036, 2), npz, PR, 's2'); drops = M.Swarm('tass', *M.lathe_arr([(0, .02), (.05, 0), (.06, -.10), (.09, -.18), (.075, -.42), (0, -.44)], 10), 13, G, 's2')

# ---- chowrie: a white yak-tail whisk swinging through
NS, NP = 9000, 16; rs = np.random.RandomState(3); d0 = rs.randn(NS, 2) * .15; ln = rs.uniform(.75, 1.1, NS); cv = rs.randn(NS, 2)
def chow(t):
    ph = t * 2.3 + 2.6; an = .55 * math.sin(ph); lag = -.75 * math.cos(ph); u = np.linspace(0, 1, NP)[None, :, None]; H_ = V((1.5 + 6.5 * (1 - ss(t, 1.35, 2.3)), 1.2, 5.9)); ax = np.array([math.sin(an), 0, -math.cos(an)]); sd = np.array([math.cos(an), 0, math.sin(an)]); L_ = 3.7 * ln[:, None, None]
    P = np.array(H_) + ax * 1.9 + ax * u * L_ + sd * (lag * 1.7 * u ** 1.8) + (d0[:, None, :1] * sd + d0[:, None, 1:] * np.array([0, 1, 0])) * (.35 + 2.0 * u ** .7) + .13 * u * (np.sin(u * 7 + cv[:, None, :1] * 3 + cv[:, None, 1:]) * sd) + .10 * u * np.sin(u * 5 + cv[:, None, 1:] * 4) * np.array([0, 1, 0])
    return P.astype(np.float32), H_, ax, an
wh = mats.principled('yak', (.82, .80, .75), .6); wh.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .2; CH = M.strands('chowrie', chow(0)[0], .0055, wh, 's2')
hd = core.lathe('handle', [(.06, 0), (.10, .1), (.07, .3), (.09, 1.2), (.075, 1.5), (.17, 1.75), (.20, 1.95), (.14, 2.05), (0, 2.06)], G, 's2', part=False); hd.rotation_mode = 'XYZ'
# ---- the padukas and the flower
pl = M.paduka('pl', 'Left', 's2', G); pr = M.paduka('pr', 'Right', 's2', G); pl.location = (.74, .05, -.03); pr.location = (-.74, .05, -.03); pl.rotation_euler = (0, 0, .06); pr.rotation_euler = (0, 0, -.06)
fl, dry = M.flower_obj('fl', 's2', 3, .36); LAND = V((.86, -.10, M.PAD_TOP + .0)); TL = 1.25
for f in range(0, int(END * FPS) + 2):
    t = f / FPS; q = t / TL
    if q < 1: p = LAND + V((-.55 * (1 - q) + .28 * math.sin(q * 6.) * (1 - q), -.5 * (1 - q), 3.6 * (1 - q) ** 1.05)); r = (.9 * math.sin(q * 7) * (1 - q) + .10, .7 * math.cos(q * 6) * (1 - q) + .16, 2.6 * q)
    else: b = math.exp(-(t - TL) * 6) * math.sin((t - TL) * 16) * .05; p = LAND + V((0, 0, max(0, b))); r = (.10, .16, 2.6)
    K(fl, 'location', t, p, 'LINEAR'); K(fl, 'rotation_euler', t, r, 'LINEAR')
K(dry, 'default_value', 0, 0., 'CONSTANT'); K(dry, 'default_value', 2.1, 0., 'SINE'); K(dry, 'default_value', 4.6, 1., 'CONSTANT')
sk = fl.shape_key_add(name='b'); sk = fl.shape_key_add(name='curl')
for v0, k0 in zip(fl.data.vertices, sk.data): r = v0.co.to_2d().length; k0.co = V((v0.co.x * (1 - .55 * (r / .36) ** 1.5), v0.co.y * (1 - .55 * (r / .36) ** 1.5), v0.co.z + .20 * (r / .36) ** 1.6 + .03 * math.sin(v0.co.x * 40)))
K(sk, 'value', 2.1, 0., 'SINE'); K(sk, 'value', 4.8, 1., 'CONSTANT')
# ---- the room: a mud wall and an open door full of morning, far out of focus
core.box('wall', (0, 26, 4), (80, .5, 40), mats.pbr_mat('mud', 'PaintedPlaster017', .12, (.34, .24, .17), 1., .8), 's2', 0, False)
dr = core.box('door', (-5.5, 25.5, 3), (6, .1, 13), mats.emit_mat('door', (1, .70, .42), 1.5), 's2', 0, False); DS = next(q for q in mats.MATS['door'].node_tree.nodes if q.type == 'EMISSION').inputs[1]
jl = []   # the jali the sun comes through
for k in range(-9, 10): jl.append(core.rod('jx', (k * 1.5, -30, -15), (k * 1.5, -30, 30), .26, wood, 's2')); jl.append(core.rod('jz', (-16, -30, k * 1.5 + 8), (16, -30, k * 1.5 + 8), .26, wood, 's2'))
je = M.empty('jali', 's2', (0, 0, 0))
for o in jl: o.parent = je; o.visible_camera = False
hz = mats.principled('mote', (1, .85, .6), .6, 0., (1, .7, .4), 1.); DU = M.dust('motes', 260, (8, 6, 7), (0, 0, 3.2), .007, hz, 's2')
# ---- light: three days cross the padukas while the flower dries
bg = M.world([(0, (.10, .075, .06)), (.6, (.06, .07, .11)), (1, (.05, .06, .10))], .5); sun = core.Sun(.9)
days = [(0, -34, 30, 3.0, (1, .80, .55)), (1.7, -30, 34, 3.2, (1, .82, .6))]; t = 1.9
for d in range(3):
    for q, az, el, en, c in ((0, -72, 9, 1.6, (1, .48, .20)), (.25, -38, 32, 3.6, (1, .82, .60)), (.5, 0, 52, 4.4, (1, .95, .86)), (.75, 38, 30, 3.4, (1, .74, .45)), (.95, 74, 7, 1.2, (1, .34, .14)), (1., 76, 5, .0, (.4, .5, 1.))): days.append((t + q * .92, az, el, en, c))
    t += .95
days += [(t, -40, 26, .4, (1, .6, .3)), (t + .8, -28, 38, 3.4, (1, .85, .66))]
for t, az, el, en, c in days: sun(t, az, el, en, 'LINEAR', c); K(je, 'rotation_euler', t, (0, 0, math.radians(az)), 'LINEAR'); K(DS, 'default_value', t, .25 + .4 * en, 'LINEAR')
M.area('key', (-5, -6, 7), (0, -.6, .4), 3, 210, (1, .84, .66), 's2'); M.area('rim', (4.5, 4.5, 6), (0, -.5, .5), 3, 260, (.66, .78, 1), 's2'); M.area('fr', (-1.2, -3.2, 3.6), (0, -1, .5), .8, 45, (1, .80, .55), 's2'); M.area('md', (3, .6, 5), (0, 3.3, MZ), 1.5, 160, (1, .75, .45), 's2'); M.area('top', (0, -1, 6), (0, -.7, 0), 3, 60, (1, .9, .8), 's2')
def pose(t):
    P = val(t); vo.data.vertices.foreach_set('co', P.ravel()); vo.data.update(); Q = P.reshape(nx + 1, nz + 1, 3)[:, -1]; ii = np.linspace(0, nx, npz).astype(int); fringe.put(Q[ii] - [0, 0, .04], np.zeros((npz, 3)))
    pk = [int(round(((k + .13) * 1.1 / 15) * nx)) for k in range(13)]; drops.put(Q[pk] - [0, 0, .08], np.zeros((13, 3)), .8)
    C, H_, ax, an = chow(t); M.strand_pos(CH, C); hd.location = H_; hd.rotation_euler = (math.pi, -an, 0) if False else (0, math.pi - an, 0); DU(t)
on_frame(pose); pose(0)
cam = core.Cam(50, 2.8, 400); kz = M.PAD_TOP - .03 + .5; KP = pl.matrix_basis @ V((M.KNOB.x, M.KNOB.y, M.PAD_TOP + .49))
cam(0, (-.9, -8.6, 5.3), (.2, -.6, 3.05), focus=8.3, fstop=.30); cam(1.25, (-.5, -9.0, 4.6), (0, -.3, 1.42), focus=8.9, fstop=.36); cam(4.55, (.25, -8.3, 4.2), (.02, -.35, 1.18), focus=8.3, fstop=.34)
cam(5.75, (KP.x + .1, KP.y - 1.7, 3.3), (KP.x, KP.y + .02, .75), focus=2.95, fstop=.2); cam(END - fr, (KP.x, KP.y - .02, KP.z + 1.32), (KP.x, KP.y, KP.z), focus=1.36, fstop=.10); cam(END, (KP.x, KP.y - .02, KP.z + 1.32), (KP.x, KP.y, KP.z), focus=1.36, fstop=.10)
core.run('out/ro/s2', END, cam)
