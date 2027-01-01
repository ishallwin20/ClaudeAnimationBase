# rk/collider.py: a particle accelerator, in pieces the camera can fly through (first used in ad 167, the Shiva at CERN).
#   Shaft     a hole through the ground: soil, strata, concrete, lit by rings        Tunnel  the round tunnel with its long blue magnets, one cut open
#   Pipe      inside the beam pipe, rushing                                          RingMap the 27 km ring drawn in light over the real land round Geneva
#   Detector  the round barrel about the crossing point                              Tracks  a collision: curved tracks that grow and die
# Metres, except RingMap (1 unit = 100 m). Real sizes: tunnel 3.8 m across, dipole 15 m long and .914 across, ring radius 4243 m.
import bpy, bmesh, math, os, numpy as np
from . import core, mats, macro as M, titan
from .kailash import grid, fbm, noise
from .yatra import Sprites
ss = titan.s3; P_ = mats.principled


def glow(name, col, k):
    """A lamp: emission with a node value 'k'."""
    m = P_(name, (0, 0, 0)); n = M.NT(m); n.N.remove(n.p); e = n('Emission'); e.inputs[0].default_value = (*col, 1); v = n('Value'); v.name = 'k'; v.outputs[0].default_value = k; n.l(v.outputs[0], e.inputs[1]); n.l(e.outputs[0], n.out.inputs['Surface']); return m
def setk(m, k): m.node_tree.nodes['k'].outputs[0].default_value = k


def tube(name, C, U, W, sec, mat, g, closed=True, inward=False, keep=None, u_len=None):
    """Sweep a section sec [(a, b)] along centres C with side vectors U and up vectors W. Attribute 'run' = metres along it."""
    C, U, W = (np.asarray(a, float) for a in (C, U, W)); sec = np.asarray(sec, float); n, k = len(C), len(sec); V = C[:, None] + U[:, None] * sec[None, :, :1] + W[:, None] * sec[None, :, 1:]; i = np.arange(n * k).reshape(n, k); j = np.roll(i, -1, 1) if closed else i[:, 1:]; a = i if closed else i[:, :-1]
    q = np.stack([a[:-1], j[:-1], j[1:], a[1:]], -1).reshape(-1, 4); V = V.reshape(-1, 3)
    if keep is not None: q = q[keep(V[q].mean(1))]
    if inward: q = q[:, ::-1]
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], q.tolist()); titan.smooth(me); run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; titan.attr(me, 'run', np.repeat(run, k)); me.materials.append(mat); return M.link(bpy.data.objects.new(name, me), g)
def circ(r, n=48, c=(0, 0), a0=0, a1=360): a = np.radians(np.linspace(a0, a1, n, endpoint=a1 - a0 < 360)); return np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a)], -1)


# ------------------------------------------------------------------ down through the ground
class Shaft:
    def __init__(s, g, at=(0, 0), top=0., bot=-97., r=1.55, step=6.):
        m = P_('strata', (.2, .15, .1), .92); n = M.NT(m); P = n('NewGeometry').outputs['Position']; xyz = n('SeparateXYZ', Vector=P); z = xyz.outputs[2]; w = n('TexNoise', Scale=.5, Detail=5., Vector=P).outputs[0]; zz = n.m('ADD', z, n.m('MULTIPLY', n.m('SUBTRACT', w, .5), 3.2))
        col = n.ramp(n.rng(zz, -96., 0., 0., 1., False), [(0., (.11, .085, .070)), (.16, (.25, .17, .10)), (.30, (.12, .075, .05)), (.42, (.33, .22, .115)), (.58, (.115, .072, .042)), (.74, (.29, .20, .11)), (.90, (.13, .07, .035)), (.985, (.040, .024, .013))]); fine = n('TexNoise', Scale=2.6, Detail=9., Vector=n('Mapping', Vector=P, Scale=(1, 1, 5)).outputs[0]).outputs[0]; peb = n('TexVoronoi', Scale=3.2, Vector=P).outputs[0]
        n.l(n.mix(n.rng(fine, .35, .7), col, n.mix(1., col, (.42, .42, .45), 'MULTIPLY')), n.p.inputs['Base Color']); n.l(n.bump(n.m('ADD', fine, n.m('MULTIPLY', peb, .5)), .9, .12), n.p.inputs['Normal'])
        zs = np.arange(top, bot - .01, -.5); a = np.linspace(0, 2 * np.pi, 56, endpoint=False); A, Z = np.meshgrid(a, zs); R = r + .22 * (fbm(np.cos(A) * 1.6 + 5, Z * .45 + np.sin(A) * 1.6, 5, 7)) * ss((top - Z) / 2.) * (Z > bot + 1); grid('shaft', at[0] + np.c_[R * np.cos(A), (R * np.cos(A))[:, :1]], at[1] + np.c_[R * np.sin(A), (R * np.sin(A))[:, :1]], np.c_[Z, Z[:, :1]], m, g)
        s.lamp = glow('shaftlamp', (.55, .78, 1.), 6.); s.lights = []
        for i, z in enumerate(np.arange(top - 9, bot + 3, -step)): titan.tubes('sl%d' % i, [np.stack([at[0] + (r - .10) * np.cos(q), at[1] + (r - .10) * np.sin(q), 0 * q + z], -1) for q in [np.linspace(0, 2 * np.pi, 48, endpoint=False)]], [np.full(48, .035)], s.lamp, g, 6, True)


# ------------------------------------------------------------------ the tunnel
class Tunnel:
    """A bend of radius R starting at `at` and heading +Y. p(s, lateral, up) -> a point; magnets stand on the right (lateral +)."""
    Rt = 1.9; FL = -1.12; MX, MZ, MR = .62, -.12, .457; PITCH, LEN = 15.66, 14.7
    def __init__(s, g, at=(0, 0, -100), R=520., L=560., hole=1.5, cut=4):
        s.o, s.R, s.L, s.cut = np.array(at, float), R, L, cut; c = np.arange(-60, L, 1.5); C = s.p(c); U = s.side(c); W = np.tile((0, 0, 1.), (len(c), 1)); g_ = g
        m = P_('lining', (.36, .35, .33), .85); n = M.NT(m); at_ = n('Attribute'); at_.attribute_name = 'run'; run = at_.outputs['Fac']; P = n('NewGeometry').outputs['Position']; z = n('TexNoise', Scale=1.3, Detail=8., Vector=P).outputs[0]; seam = n.rng(n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', n.m('DIVIDE', run, 3.)), .5)), .478, .497); st = n('TexNoise', Scale=.7, Detail=4., Vector=n('Mapping', Vector=P, Scale=(1, 1, .2)).outputs[0]).outputs[0]
        n.l(n.mix(seam, n.mix(n.rng(n.m('MULTIPLY', z, st), .16, .38), (.17, .165, .155), (.44, .43, .405)), (.07, .07, .07)), n.p.inputs['Base Color']); n.l(n.bump(n.m('SUBTRACT', z, seam), .35, .03), n.p.inputs['Normal'])
        o0 = s.o[:2]; keep = (lambda q: ~((np.hypot(q[:, 0] - o0[0], q[:, 1] - o0[1]) < hole) & (q[:, 2] > s.o[2] + .6))); tube('lining', C, U, W, circ(s.Rt, 56), m, g, inward=True, keep=keep)
        fl = P_('tfloor', (.20, .205, .21), .38); n = M.NT(fl); z = n('TexNoise', Scale=1.1, Detail=7., Vector=n('NewGeometry').outputs['Position']).outputs[0]; n.l(n.mix(z, (.11, .115, .12), (.27, .27, .27)), n.p.inputs['Base Color']); n.l(n.rng(z, .35, .65, .22, .62), n.p.inputs['Roughness']); tube('tfloor', C, U, W, [(-1.55, s.FL), (1.55, s.FL)], fl, g, closed=False)
        ye = P_('tyellow', (.62, .36, .02), .6); [tube('line%d' % i, C, U, W, [(x - .03, s.FL + .004), (x + .03, s.FL + .004)], ye, g, closed=False) for i, x in enumerate((-1.25, -.02))]
        steel = P_('tsteel', (.55, .56, .58), .35, .9); tray = P_('ttray', (.40, .41, .42), .45, .6); cab = [P_('cable%d' % i, c_, .55) for i, c_ in enumerate(((.45, .045, .02), (.02, .02, .022), (.02, .12, .33), (.42, .26, .03), (.10, .10, .11)))]
        tube('qrl', C, U, W, circ(.31, 32, (1.42, -.08)), P_('qrl', (.52, .53, .55), .33, .75), g); tube('pipe1', C, U, W, circ(.07, 12, (1.28, .98)), steel, g); tube('pipe2', C, U, W, circ(.05, 12, (1.12, 1.18)), P_('tred', (.40, .02, .015), .4), g)
        for k, h in enumerate((.55, .92, 1.24)):
            x = -math.sqrt(s.Rt ** 2 - h * h) + .05; tube('tray%d' % k, C, U, W, [(x, h + .07), (x, h), (x + .42, h), (x + .42, h + .07)], tray, g, closed=False)
            for j in range(6): tube('cab%d_%d' % (k, j), C, U, W, circ(.026, 7, (x + .06 + j * .062, h + .035 + .012 * (j % 2))), cab[(j * 7 + k * 3) % 5], g)
        s.lamp = glow('tlamp', (1., .93, .80), 9.); L_ = np.arange(3., L, 7.8); s.lampbox = [s.put(core.box('tl%d' % i, (0, 0, 0), (.13, 1.45, .06), s.lamp, g, part=False), q, -.35, 1.74) for i, q in enumerate(L_)]; s.LS = L_
        s.magnets(g, steel)
        s.area = [M.area('ta%d' % i, (0, 0, 0), (0, 0, -1), 1.0, 1, (1, .92, .78), g) for i in range(8)]
        s.eye = core.point_light('tneye', (0, 0, 0), 14, (.85, .92, 1.), .35, g)
        for a in s.area: a.data.shape = 'RECTANGLE'; a.data.size = .4; a.data.size_y = 2.
    def p(s, q, l=0., h=0.):
        q = np.asarray(q, float); a = q / s.R; r = s.R - np.asarray(l, float); return np.stack([s.o[0] + s.R - r * np.cos(a), s.o[1] + r * np.sin(a), s.o[2] + h + 0 * a], -1)
    def side(s, q): a = np.asarray(q, float) / s.R; return np.stack([np.cos(a), -np.sin(a), 0 * a], -1)
    def put(s, o, q, l, h): o.location = s.p(q, l, h); o.rotation_euler = (0, 0, -q / s.R); return o
    def magnets(s, g, steel):
        blue = P_('dipole', (.010, .062, .34), .34, .0, coat=.5); n = M.NT(blue); z = n('TexNoise', Scale=1.4, Detail=5., Vector=n('TexCoord').outputs['Object']).outputs[0]; n.l(n.mix(z, (.008, .045, .26), (.016, .085, .42)), n.p.inputs['Base Color']); wh = P_('dwhite', (.72, .73, .74), .4); r, L2 = s.MR, s.LEN / 2
        def lat(nm, prof, m): o = core.lathe(nm, prof, m, g, segs=56, part=False); o.data.transform(__import__('mathutils').Matrix.Rotation(-math.pi / 2, 4, 'X')); return o.data, o          # lathe about Z -> about Y
        body, b0 = lat('dip', [(r * .97, -L2), (r, -L2 + .04), (r, L2 - .04), (r * .97, L2)], blue); band, b1 = lat('dband', [(r + .006, -.10), (r + .012, -.08), (r + .012, .08), (r + .006, .10)], wh); bel, b2 = lat('bel', [(r * (.80 + .07 * (i % 2)), -.52 + i * .04) for i in range(27)], steel); [bpy.data.objects.remove(o) for o in (b0, b1, b2)]
        foot = bpy.data.meshes.new('dfoot'); bm = bmesh.new()
        for x, y, w, d, h in ((-.24, 0, .12, .34, .56), (.24, 0, .12, .34, .56), (0, 0, .78, .42, .07)): q = bmesh.ops.create_cube(bm, size=1)['verts']; bmesh.ops.scale(bm, vec=(w, d, h), verts=q); bmesh.ops.translate(bm, vec=(x, y, s.FL - s.MZ + h / 2), verts=q)
        bm.to_mesh(foot); bm.free(); foot.materials.append(P_('dfoot', (.55, .33, .02), .5)); inst = lambda me, q: s.put(M.link(bpy.data.objects.new(me.name, me), g), q, s.MX, s.MZ)
        for i in range(-3, int(s.L / s.PITCH)):
            q = i * s.PITCH + 2.
            if i == s.cut: continue          # one magnet is missing: the next one shows its cut end
            inst(body, q); [inst(band, q + d) for d in (-5.6, 0, 5.6)]; [inst(foot, q + d) for d in (-5., 0, 5.)]
            if i != s.cut - 1: inst(bel, q + s.PITCH / 2)
        s.face = (s.cut + 1) * s.PITCH + 2. - L2; s._face(g, steel)
    def _face(s, g, steel):
        """The cut end of the magnet: blue vessel, iron yoke, two apertures with copper coils and a lit bore."""
        yoke = P_('yoke', (.10, .105, .115), .42, .8); col = P_('collar', (.50, .51, .53), .32, .9); cop = P_('coil', (.72, .26, .09), .3, .95); s.bore = glow('bore', (.25, .62, 1.), 3.); W = 0
        def disc(r0, r1, cx, m, y):
            bm = bmesh.new(); a = np.linspace(0, 2 * np.pi, 56, endpoint=False); A = [bm.verts.new((cx + r1 * math.cos(t), y, r1 * math.sin(t))) for t in a]
            if r0 <= 0: bm.faces.new(A)
            else: B = [bm.verts.new((cx + r0 * math.cos(t), y, r0 * math.sin(t))) for t in a]; [bm.faces.new((A[i], A[(i + 1) % 56], B[(i + 1) % 56], B[i])) for i in range(56)]
            o = core.obj_from_bm('face', bm, m, g); return s.put(o, s.face, s.MX, s.MZ)
        disc(.40, s.MR, 0, bpy.data.materials['dipole'], -.012); disc(0, .40, 0, yoke, -.014)
        for sx in (-1, 1): disc(.062, .125, sx * .097, col, -.022); disc(.034, .066, sx * .097, cop, -.028); disc(0, .036, sx * .097, s.bore, -.034)
        for r_, x, y in [(.022, .30 * math.cos(a), .30 * math.sin(a)) for a in np.radians((25, 65, 90, 115, 155, 205, 245, 270, 295, 335))]: o = disc(0, r_, x, s.bore if 0 else P_('hole', (.01, .01, .012), .8), -.02); o.location[2] += y
    def light(s, P, k=1.):
        """Eight real lamps follow the camera; the rest of the tunnel is lit by its glowing boxes."""
        q = math.atan2(P[1] - s.o[1], s.R - (P[0] - s.o[0])) * s.R; i0 = int(np.clip(np.searchsorted(s.LS, q) - 2, 0, len(s.LS) - 8))
        for j, a in enumerate(s.area): x = s.LS[i0 + j]; a.location = s.p(x, -.35, 1.69); a.rotation_euler = (0, 0, -x / s.R); a.data.energy = 190 * k; s.eye.location = np.array(P) + (0, 0, .25); s.eye.data.energy = 16 * k


# ------------------------------------------------------------------ inside the beam pipe
class Pipe:
    """Radius 1 about +Y from y = -6 to 150. run(x) slides the walls: x metres travelled."""
    def __init__(s, g, at=(0, 0, 0)):
        m = P_('screen', (.42, .15, .055), .36, .95); n = M.NT(m); a = n('Attribute'); a.attribute_name = 'run'; v = n('Value'); v.name = 'x'; y = n.m('ADD', a.outputs['Fac'], v.outputs[0]); vs = n('Value'); vs.name = 'xs'; ys = n.m('ADD', a.outputs['Fac'], vs.outputs[0]); lg = n('Value'); lg.name = 'long'; P = n('TexCoord').outputs['Object']; sx = n('SeparateXYZ', Vector=P); an = n.m('DIVIDE', n.m('ARCTAN2', sx.outputs[2], sx.outputs[0]), 2 * math.pi)
        sl = n.m('MULTIPLY', n.rng(n.m('SUBTRACT', n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', n.m('MULTIPLY', ys, .55)), .5)), lg.outputs[0]), .30, .26), n.rng(n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', n.m('MULTIPLY', an, 12.)), .5)), .10, .07)); rb = n.rng(n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', n.m('DIVIDE', y, 15.)), .5)), .012, .003); fd = n('Value'); fd.name = 'slots'; fd.outputs[0].default_value = 1.; sl = n.m('MULTIPLY', sl, fd.outputs[0])
        n.l(n.mix(sl, (.42, .15, .055), (.004, .004, .006)), n.p.inputs['Base Color']); n.l(n.bump(n.m('SUBTRACT', 0., sl), .6, .05), n.p.inputs['Normal']); n.p.inputs['Emission Color'].default_value = (.18, .55, 1., 1); k = n('Value'); k.name = 'k'; k.outputs[0].default_value = 5.; cv = n('CombineXYZ'); n.l(n.m('MULTIPLY', sx.outputs[0], 15.), cv.inputs[0]); n.l(n.m('MULTIPLY', y, .11), cv.inputs[1]); n.l(n.m('MULTIPLY', sx.outputs[2], 15.), cv.inputs[2]); st = n('Value'); st.name = 'streak'; st.outputs[0].default_value = 0.; wv = n.m('MULTIPLY', n.rng(n('TexNoise', Scale=1., Detail=2., Vector=cv.outputs[0]).outputs[0], .57, .76), st.outputs[0]); n.l(n.m('ADD', n.m('MULTIPLY', rb, k.outputs[0]), wv), n.p.inputs['Emission Strength'])
        y_ = np.arange(-6, 150, .5); C = np.stack([0 * y_, y_, 0 * y_], -1) + at; o = tube('pipe', C - at, np.tile((1., 0, 0), (len(y_), 1)), np.tile((0, 0, 1.), (len(y_), 1)), circ(1., 64), m, g, inward=True); o.location = at; s.m = m; s.o = np.array(at, float)
        s.lt = [core.point_light('pl%d' % i, tuple(s.o + (0, 3 + i * 7, .5)), 60, (.45, .7, 1.), .2, g) for i in range(4)]; s.sp = Sprites('bunch', 260, g, 2.0, .5); s.rs = np.random.RandomState(4); s.q = s.rs.randn(200, 3) * (.12, .9, .12); s.st = s.rs.rand(60, 4)
    def put(s, x, t, cam, y=9., k=1., v=1., xs=None):
        """The bunch y metres ahead of the eye, k bright; v 0..1 stretches everything along the way.
        xs: metres the slots seem to travel: keep it under .4 of their spacing (1.8 m) a frame, or they freeze or run backwards. The light streaks go at the true speed."""
        N_ = s.m.node_tree.nodes; N_['xs'].outputs[0].default_value = x if xs is None else xs; N_['long'].outputs[0].default_value = .13 * v; N_['streak'].outputs[0].default_value = 2.6 * v; N_['k'].outputs[0].default_value = 5. - 3. * v
        s.m.node_tree.nodes['x'].outputs[0].default_value = x; s.m.node_tree.nodes['slots'].outputs[0].default_value = 1 - .65 * v; w = s.q * (1 + .12 * np.sin(t * 9 + s.q[:, :1] * 40)) + (0, y, 0); P = s.o + w; a = s.st; ph = (a[:, 3] + x * .010) % 1.; R = .35 + .5 * a[:, 0]; an = a[:, 1] * 6.283; Q = s.o + np.stack([R * np.cos(an), 60 * (1 - ph) + .5, R * np.sin(an)], -1)
        col = np.r_[np.tile((2.6, 1.35, .45), (200, 1)) * k * (.35 + .65 * s.rs.rand(200))[:, None], np.tile((.25, .55, 1.2), (60, 1)) * .9 * v * k]; s.sp.put(np.r_[P, Q], np.r_[np.full(200, .12), np.full(60, .035)], col, cam)


# ------------------------------------------------------------------ the ring over the land
class RingMap:
    """1 unit = 100 m, the ring's centre at `at`, north = +Y. p(deg) -> a point on it (0 = east, 90 = north). ATLAS (point 1) is at about -101 deg, CMS (point 5) at 79."""
    R = 42.43
    def __init__(s, g, at=(0, 0, 0)):
        d = np.load(os.path.join(core.ROOT, 'assets/nataraja/geneva_dem.npz')); Z, mpp, cx, cy = d['z'], float(d['mpp']), float(d['cx']), float(d['cy']); k = mpp / 100; h, w = Z.shape; X, Y = np.meshgrid((np.arange(w) - cx) * k, -(np.arange(h) - cy) * k); lake = (np.abs(Z - 371.5) < 1.4).astype(np.float32); q = lake.copy()
        for _ in range(3): q = (q + np.roll(q, 1, 0) + np.roll(q, -1, 0) + np.roll(q, 1, 1) + np.roll(q, -1, 1)) / 5
        lake = ss((q - .72) / .2); s.o = np.array(at, float); s.X0, s.Z0, s.k, s.cx, s.cy, s.Z = X, Z, k, cx, cy, Z; H = (Z - 372) / 100 * 1.6; m = P_('mapland', (.02, .03, .03), .9); n = M.NT(m); la = n('Attribute'); la.attribute_name = 'lake'; hh = n('Attribute'); hh.attribute_name = 'h'; P = n('TexCoord').outputs['Object']; f = n('TexNoise', Scale=.35, Detail=9., Vector=P).outputs[0]; fi = n('TexVoronoi', dict(feature='F1'), Scale=.42, Vector=P)
        land = n.mix(n.rng(hh.outputs['Fac'], 6., 16.), n.mix(n.rng(f, .4, .6), n.mix(.16, (.060, .082, .050), fi.outputs['Color'], 'MULTIPLY'), (.026, .046, .034)), (.050, .062, .075)); land = n.mix(n.rng(hh.outputs['Fac'], 14.5, 19.), land, (.52, .57, .66)); n.l(n.mix(la.outputs['Fac'], land, (.030, .085, .170)), n.p.inputs['Base Color']); n.l(n.m('SUBTRACT', .92, n.m('MULTIPLY', la.outputs['Fac'], .74)), n.p.inputs['Roughness'])
        grid('mapland', X[::2, ::2], Y[::2, ::2], H[::2, ::2], m, g, dict(lake=lake[::2, ::2], h=H[::2, ::2]), flip=True).location = at
        b = np.radians(np.arange(720) / 2); f_ = np.fft.fft(s.h(s.R * np.cos(b), s.R * np.sin(b))); q = np.arange(720); s.rz = np.real(np.fft.ifft(f_ * (np.minimum(q, 720 - q) < 9))) + .25
        s.line = glow('ringline', (.22, .55, 1.), 2.6); a = np.linspace(0, 360, 400, endpoint=False); C = s.p(a, .35) - s.o; o = titan.tubes('ringline', [C], [np.full(400, .13)], s.line, g, 8, True); o.location = at
        rs = np.random.RandomState(2); L = []          # towns: (east km, north km, spread km, lights) from the ring's centre
        for e, no, sp, c in ((6.0, -7.6, 1.7, 1500), (4.2, -5.6, 1.6, 420), (1.6, -4.8, .9, 260), (-1.0, -4.4, .6, 120), (3.6, -1.9, .8, 210), (.8, 4.2, .7, 150), (-3.4, 3.2, .6, 90), (-4.6, -2.2, .6, 80), (2.6, 2.4, .5, 90), (9.6, 2.0, .7, 120), (7.4, -10.4, 1.3, 420), (12.5, -6.2, 1.2, 260), (-7., -7., 1.4, 90), (10., 11., 1.0, 170)): L.append(np.c_[rs.randn(c, 2) * sp + (e, no), np.full(c, 1.)])
        L.append(np.c_[rs.uniform(-10, 14, 700), rs.uniform(-14, 16, 700), np.full(700, .6)]); L = np.concatenate(L); z = s.h(L[:, 0] * 10, L[:, 1] * 10); lk = s.h(L[:, 0] * 10, L[:, 1] * 10, lake); ok = (lk < .3) & (z < 6.5); L, z = L[ok], z[ok]; s.TP = s.o + np.c_[L[:, 0] * 10, L[:, 1] * 10, z + .12]; w = rs.rand(len(L)); s.TC = np.where((w > .82)[:, None], (.75, .85, 1.), (1., .55, .20)) * (.8 + 3.2 * rs.rand(len(L)) ** 3)[:, None] * L[:, 2:]; s.TS = .16 + .20 * rs.rand(len(L)); s.sp = Sprites('towns', len(L), g, 2.4, .3); s.fx = Sprites('beams', 260, g, 2., .6)
        s.sun = bpy.data.objects.new('mapsun', bpy.data.lights.new('mapsun', 'SUN')); s.sun.data.energy = 5.; s.sun.data.color = (.62, .72, 1.); s.sun.rotation_euler = (math.radians(62), 0, math.radians(-60)); M.link(s.sun, g)
    def h(s, x, y, A=None):
        A = (s.Z - 372) / 100 * 1.6 if A is None else A; i = np.clip((s.cy - np.asarray(y) / s.k).astype(int), 0, s.Z.shape[0] - 1); j = np.clip((np.asarray(x) / s.k + s.cx).astype(int), 0, s.Z.shape[1] - 1); return A[i, j]
    def p(s, deg, up=.35):
        a = np.radians(np.asarray(deg, float)); x, y = s.R * np.cos(a), s.R * np.sin(a); z = np.interp(np.ravel(np.asarray(deg, float)) % 360, np.arange(721) / 2, np.r_[s.rz, s.rz[:1]]); return s.o + np.stack([np.ravel(x), np.ravel(y), z + up], -1)
    def beams(s, a, b, cam, k=1., tail=70.):
        """Two comets of light on the ring at angles a (going round one way) and b (the other)."""
        s.sp.put(s.TP, s.TS, s.TC * k, cam); q = np.linspace(0, 1, 130); P = np.r_[s.p(a - tail * q, .5), s.p(b + tail * q, .5)]; f = (1 - q) ** 2.2; c = np.r_[f[:, None] * (5.2, 2.0, .35), f[:, None] * (.9, 2.4, 5.4)] * k; z = .55 + 2.3 * f ** 5; s.fx.put(P, np.r_[z, z], c, cam)


# ------------------------------------------------------------------ the detector and the collision
class Detector:
    """A round barrel about the Y axis through `at`, inner radius r: rings of dark blocks, copper and steel, eight long coils, thin blue lamps. k() sets its lamps."""
    def __init__(s, g, at=(0, 0, 0), r=13., L=46.):
        s.o = np.array(at, float); st = P_('dsteel', (.13, .14, .16), .42, .8); re = P_('dred', (.30, .035, .018), .5, .3); co = P_('dcopper', (.50, .19, .07), .36, .9); si = P_('dsilver', (.50, .52, .55), .30, .9); s.lamp = glow('dlamp', (.28, .62, 1.), 2.2); s.lamp2 = glow('dlamp2', (1., .55, .22), 2.0); V8 = lambda x, y, z: [(a * x / 2, b * y / 2, c * z / 2) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]; FC = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        def ring(nm, n, rad, size, mat, ys, off=0.):
            w = M.Swarm(nm, V8(*size), FC, n * len(ys), mat, g, smooth=False); a = np.tile((np.arange(n) + off) / n * 2 * np.pi, len(ys)); y = np.repeat(ys, n); w.put(s.o + np.stack([rad * np.cos(a), y, rad * np.sin(a)], -1), np.stack([0 * a, -a, 0 * a], -1))
        ys = np.arange(-L / 2, L / 2 + .1, 3.4); ring('dA', 48, r, (.7, 2.9, 1.45), st, ys); ring('dB', 48, r - .55, (.25, .5, 1.1), co, ys + 1.7, .5); ring('dC', 24, r + 1.5, (1.7, 3.1, 3.5), re, ys); ring('dD', 96, r - .42, (.10, 2.2, .10), si, ys); ring('dE', 16, r + 4.2, (3.4, 3.2, 5.0), st, ys, .5)
        for i, y in enumerate(ys[::2]): titan.tubes('dl%d' % i, [np.stack([(r - .62) * np.cos(q), 0 * q + y + 1.7, (r - .62) * np.sin(q)], -1) + s.o for q in [np.linspace(0, 2 * np.pi, 96, endpoint=False)]], [np.full(96, .055)], s.lamp if i % 2 else s.lamp2, g, 6, True)
        a = np.arange(8) / 8 * 2 * np.pi + .39; titan.tubes('coils', [np.array([((r + q) * math.cos(x), y, (r + q) * math.sin(x)) for q, y in ((-1.3, -L / 2), (-1.3, L / 2), (2, L / 2), (2, -L / 2))]) + s.o for x in a], [np.full(4, .42)] * 8, si, g, 12, True)
        s.L = [core.point_light('dp%d' % i, tuple(s.o + (8 * math.cos(q), y, 8 * math.sin(q))), 900, c, 1., g) for i, (q, y, c) in enumerate(((.6, -9, (.45, .65, 1)), (2.4, 4, (1, .6, .3)), (4.2, -4, (.4, .6, 1)), (5.5, 10, (1, .55, .3))))]
    def k(s, k): setk(s.lamp, 2.2 * k); setk(s.lamp2, 2. * k); [setattr(o.data, 'energy', 900 * k) for o in s.L]


class Tracks:
    """One collision: n tracks from the point `at`, each a helix about the Y axis. put(t, cam, k): t seconds after the hit. They grow, their heads glow, most die young."""
    PAL = [(1., .50, .10), (1., .26, .05), (.30, .62, 1.), (1., .78, .35), (.45, .95, .85), (1., .20, .25)]
    def __init__(s, name, g, at=(0, 0, 0), n=170, seed=1, reach=12.5, r=.022, v=16., life=(.8, 2.6), axis=.8, cols=None):
        s.o = np.array(at, float); rs = np.random.RandomState(seed); s.n, s.m = n, 56; ph = rs.rand(n) * 2 * np.pi; R = (2.4 + 26 * rs.rand(n) ** 2.2) * np.where(rs.rand(n) < .5, 1, -1); lam = rs.randn(n) * axis; L = np.minimum(reach * (.35 + .85 * rs.rand(n)), 1.9 * np.pi * np.abs(R)); u = np.linspace(0, 1, s.m); q = u[None] * L[:, None]; a = ph[:, None] + q / R[:, None]
        s.P = np.stack([R[:, None] * (np.sin(a) - np.sin(ph)[:, None]), q * lam[:, None], -R[:, None] * (np.cos(a) - np.cos(ph)[:, None])], -1); s.Ln = L * np.sqrt(1 + lam ** 2); s.v = v * (.75 + .5 * rs.rand(n)); s.life = life[0] + (life[1] - life[0]) * rs.rand(n) ** 1.6; pal = np.array(cols or s.PAL); s.col = pal[rs.randint(0, len(pal), n)]; s.w = rs.rand(n)
        me = bpy.data.meshes.new(name); m = s.m; V = np.zeros((n * m * 2, 3)); i = np.arange(n * m).reshape(n, m); f = np.stack([i[:, :-1] * 2, i[:, :-1] * 2 + 1, i[:, 1:] * 2 + 1, i[:, 1:] * 2], -1).reshape(-1, 4); me.from_pydata(V.tolist(), [], f.tolist()); me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); mt = P_(name, (0, 0, 0)); q = M.NT(mt); q.N.remove(q.p); at_ = q('Attribute'); at_.attribute_name = 'col'; e = q('Emission'); q.l(at_.outputs['Color'], e.inputs[0]); e.inputs[1].default_value = 1.; tr = q('BsdfTransparent'); ad = q('AddShader'); q.l(e.outputs[0], ad.inputs[0]); q.l(tr.outputs[0], ad.inputs[1]); q.l(ad.outputs[0], q.out.inputs['Surface']); mt.surface_render_method = 'BLENDED'; me.materials.append(mt); s.ob = M.link(bpy.data.objects.new(name, me), g); s.ob.visible_shadow = False; s.r = r; s.sp = Sprites(name + 'h', n + 1, g, 2.2, .5)
    def heads(s, t): f = np.clip(s.v * t / s.Ln, 0, 1) * (s.m - 1); i = np.minimum(f.astype(int), s.m - 2); j = np.arange(s.n); q = (f - i)[:, None]; return s.o + s.P[j, i] * (1 - q) + s.P[j, i + 1] * q
    def put(s, t, cam, k=1., core_=1.):
        on = 0 < t < s.life.max() + 1.2 and k > .002; s.ob.hide_render = s.sp.o.hide_render = bool(not on)
        if not on: return
        cam = np.asarray(cam, float); W = s.o + s.P; T = np.gradient(W, axis=1); f = cam - W; d = np.linalg.norm(f, axis=-1, keepdims=True); sd = np.cross(T, f); sd /= np.linalg.norm(sd, axis=-1, keepdims=True) + 1e-9; w = sd * s.r * np.clip(d / 12, .25, 1.6); u = np.linspace(0, 1, s.m)[None] * s.Ln[:, None]; hd = (s.v * t)[:, None]; die = np.clip((t - s.life) / .45, 0, 1); tl = die[:, None] * s.Ln[:, None] * 1.02; a = ss((hd - u) / .25 + .5) * ss((u - tl) / .5 + (die[:, None] <= 0)); hot = np.exp(-np.clip(hd - u, 0, 99) / 2.2) * (hd < s.Ln[:, None] + 6); B = a * (.55 + .8 * s.w[:, None] + 3.2 * hot) * k; C = np.ones((s.n, s.m, 2, 4), np.float32); C[..., :3] = (s.col[:, None] * B[..., None])[:, :, None]
        me = s.ob.data; me.vertices.foreach_set('co', np.stack([W - w, W + w], 2).astype(np.float32).ravel()); me.attributes['col'].data.foreach_set('color', C.ravel()); me.update(); H = s.heads(t); fl = (1 - die) + 2.5 * np.exp(-((t - s.life) / .07) ** 2); c0 = math.exp(-t * 3.) * 9 * core_ + .8 * core_ * math.exp(-t * .8); s.sp.put(np.r_[H, s.o[None]], np.r_[.10 + .10 * s.w, [1.2 + 6 * math.exp(-t * 5)]], np.r_[s.col * (fl * 1.5 * k)[:, None], [np.array((1., .75, .45)) * c0 * k]], cam)
