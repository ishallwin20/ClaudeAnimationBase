# kailash.py: "Ravana lifts Kailash" (reel/kailash-lift), 40.5 s, wordless, 9:16. Seven shots; every shot is one small scene and a function of time.
#   blender -b --factory-startup -P blender/kailash.py -- --shot=s3 --stills=7.5,9 --pct=30 --out=DIR      look
#   ... --shot=s3 --bake                                                                              simulate the dhoti (out/kailash/cloth_s3.npz), once
#   ... --shot=s3 --frames --out=out/kailash/plates                                                   plates p00000.jpg (skips those already there)
import bpy, os, sys, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from mathutils import Vector as V, Matrix
from rk import core, titan, dashanan as DS, mahadev as MD, kailash as KL, people, macro as M; from rk.core import A
s3 = lambda x: float(titan.s3(x)); TAU = 2 * math.pi
CUT = dict(s1=(0, 3.55), s2=(3.55, 7.40), s3=(7.40, 13.80), s4=(13.80, 19.50), s5=(19.15, 26.00), s6=(26.00, 32.15), s7=(32.15, 40.50))   # s4 runs on under s5: its lightning melts into the cave
SH = A.get('shot', 's3'); T0, T1 = CUT[SH]; CL = os.path.join(core.ROOT, 'out/kailash/cloth_%s.npz' % SH)


def key(t, ks):
    """Smooth monotone path through keys [(t, value or tuple)]: no overshoot, rests where two keys are equal."""
    x = np.array([k[0] for k in ks], float); y = np.array([np.atleast_1d(k[1]) for k in ks], float)
    if t <= x[0]: r = y[0]
    elif t >= x[-1]: r = y[-1]
    else:
        h = np.diff(x)[:, None]; d = np.diff(y, axis=0) / h; m = np.zeros_like(y)
        for i in range(1, len(x) - 1): a, b = d[i - 1], d[i]; w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; ok = a * b > 0; m[i] = np.where(ok, (w1 + w2) / (w1 / np.where(ok, a, 1) + w2 / np.where(ok, b, 1)), 0)
        i = int(np.searchsorted(x, t) - 1); u = (t - x[i]) / h[i, 0]; r = (2 * u ** 3 - 3 * u ** 2 + 1) * y[i] + (u ** 3 - 2 * u ** 2 + u) * h[i, 0] * m[i] + (-2 * u ** 3 + 3 * u ** 2) * y[i + 1] + (u ** 3 - u ** 2) * h[i, 0] * m[i + 1]
    return float(r[0]) if len(r) == 1 else tuple(float(q) for q in r)
def pulse(t, t0, up=.05, down=.5): return 0. if t < t0 - up else (t - t0 + up) / up if t < t0 else math.exp(-(t - t0) / down)
def wob(t, f, p=0.): return math.sin(t * f * TAU + p) * .6 + math.sin(t * f * 1.93 * TAU + p * 2.3 + 1) * .4


# ---------------------------------------------------------------- the acting (shared by the picture and the cloth)
P_ = DS.POSES
def act(t):
    """-> pose dict, look, shake, roar, snarl, fan of heads, fan of arms, mountain height over the palms' place (a jerk)."""
    q, look, sh, ro, sn, fh, fa = P_['squat'], (0, 0), .25, 0., 0., 0., 0.
    if t < 7.40: q = DS.mix(P_['squat'], dict(P_['squat'], hip=(0, .07, .545)), key(t, [(3.5, 0), (6.6, 1)])); look = (key(t, [(3.5, .42), (5.2, .30), (7.0, .05)]), key(t, [(3.5, .16), (5.0, .02), (7.2, -.06)])); sh = key(t, [(3.5, .1), (6.0, .5), (7.4, 1.)]); sn = key(t, [(4.1, 0), (5.0, .75), (6.2, 1.)]); ro = key(t, [(6.6, 0), (7.3, .35)])
    elif t < 13.9:
        u = key(t, [(7.40, 0.), (7.75, .16), (11.3, .10), (13.0, 1.)]); q = DS.mix(P_['squat'], P_['stand'], u); sh = key(t, [(7.4, 1.4), (8.6, .6), (11.2, .6), (12.2, 1.1), (13.6, .7)]); ro = key(t, [(7.40, .5), (7.52, 1.), (8.7, .9), (9.6, .15), (11.4, .10), (12.0, .8), (13.6, .9)]); sn = key(t, [(8.7, 0.), (9.6, .8), (11.4, .9), (12.0, .2)]); look = (.05 * wob(t, .31), key(t, [(7.4, -.12), (8.6, -.05), (11.5, .03), (12.6, -.16)]))
    elif t < 26.1:
        u = key(t, [(19.15, 0), (19.9, .10), (20.3, .85), (20.8, 1.)]); q = DS.mix(DS.mix(P_['squat'], P_['stand'], .75), P_['crush'], u); sh = key(t, [(19.2, .7), (20.1, 2.), (21.3, .9), (22.3, 1.8), (24, 1.), (26, .8)]); look = (key(t, [(19.3, .1), (20.2, .45), (21.4, .30), (22.2, 0), (26, 0)]), key(t, [(19.3, 0), (20.3, .28), (21.6, .12), (22.35, -.22), (24, -.10)])); sn = key(t, [(19.2, .9), (21.9, 1.), (22.2, .1)]); ro = key(t, [(20.0, .1), (20.3, .7), (21.2, .2), (21.9, .2), (22.3, 1.), (26, .92)]); fh = key(t, [(22.75, 0), (24.1, 1)]); fa = key(t, [(23.6, 0), (25.2, 1)])
    else: q = DS.mix(P_['crush'], P_['low'], key(t, [(32.03, 0.), (32.40, 1.), (34.3, .92), (35.32, .42), (35.60, 1.05), (36.2, 1.), (40, 1.)])); fh = fa = 1.; sh = key(t, [(26, .8), (32.1, .8), (32.4, 1.6), (34, .8), (35.4, 1.5), (36.5, .6), (40, .4)]); ro = .85 + .15 * wob(t, .6); ro = key(t, [(32.2, .95), (34.6, .55), (35.45, 1.), (37, .7), (40, .5)]) if t > 32.05 else ro; look = (.10 * wob(t, .17), key(t, [(32.2, .16), (34.8, .10), (35.45, -.20), (37, -.05)]))
    return dict(q=q, look=look, sh=sh, ro=ro, sn=sn, fh=fh, fa=fa)
def pose_only(T_, a, t): d = DS.Dashanan.__new__(DS.Dashanan); d.T = T_; d.pose(a['q'], t, a['sh'], a['look'])


if 'bake' in A:
    core.setup(1, spp=1); T_ = titan.Titan('col', 'col', 0); T_.at((0, 0, 0)); D = DS.Dhoti(T_, 'col')
    REST = dict(P_['stand'], hip=(0, 0, .93), lean=0., arch=0.)
    def led(t, k): a = act(t); a['q'] = DS.mix(REST, a['q'], k); a['sh'] *= k; pose_only(T_, a, t); bpy.context.view_layer.update()
    D.bake(led, T0, T1 + .1, CL); sys.exit()

sc = core.setup(1, spp=int(A.get('spp', 16 if SH in ('s5', 's6', 's7') else 20)), pct=int(A.get('pct', 100)), quality=95); W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; BG = W.node_tree.nodes['Background']; BG.inputs[1].default_value = 1.
ee = sc.eevee; ee.volumetric_tile_size = '16' if SH in ('s5', 's6', 's7') else '8'; ee.volumetric_samples = 64; ee.shadow_ray_count = 1; ee.shadow_step_count = 6; ee.shadow_pool_size = '1024'
CD = bpy.data.cameras.new('cam'); CAM = bpy.data.objects.new('cam', CD); sc.collection.objects.link(CAM); sc.camera = CAM; CD.clip_start = .02; CD.clip_end = 800; CAM.rotation_mode = 'QUATERNION'; POST = KL.Post()
def look(p, at, lens, roll=0., focus=None, f=0., shift=0.):
    d = V(at) - V(p); q = d.to_track_quat('-Z', 'Y') @ Matrix.Rotation(roll, 3, 'Z').to_quaternion(); CAM.location = p; CAM.rotation_quaternion = q; CD.lens = lens; CD.shift_y = shift; CD.dof.use_dof = f > 0
    if f: CD.dof.aperture_fstop = f; CD.dof.focus_distance = focus or d.length
    return Matrix.Translation(V(p)) @ q.to_matrix().to_4x4()
def world(col, k=1.): BG.inputs[0].default_value = (*[c * k for c in col], 1)
def lamp(kind, loc, at, e, col, size=1., g=None, sh=True):
    d = bpy.data.lights.new('l', kind); d.energy = e; d.color = col; d.use_shadow = sh
    if kind == 'AREA': d.size = size
    elif kind == 'SUN': d.angle = math.radians(size)
    else: d.shadow_soft_size = size
    o = bpy.data.objects.new('l', d); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o


LANE = [None] * 3
# ---------------------------------------------------------------- the cave under the mountain, with him in it
class Cave:
    def __init__(self, crown=False, dhoti=True, extras=True):
        self.R = R = DS.Dashanan(extras=extras); R.at((0, 0, 0)); self.C = KL.Ceiling('cave', size=(15, 13) if not crown else (19, 7.4), at=(0, 1.2) if not crown else (0, KL.CLIFF + 3.69), n=(1000, 860) if not crown else (1150, 520)); self.root = [self.C.obj]; self.G, self.lava, self.lavaR = KL.ground('cave', n=(1000, 1200) if not crown else (760, 700), snow=(.55, .55, .60) if not crown else (.27, .26, .31)); self.ground = R.T
        self.D = DS.Dhoti(R, 'rav', CL) if dhoti and os.path.exists(CL) else None; rs = np.random.RandomState(8); H = self.C.H; P = []
        for s in (-1, 1):     # red: from each palm out over the rock
            for i in range(17): a = rs.uniform(-1.5, 1.5) if i % 3 else rs.uniform(-1.5, -.7); l = rs.uniform(.6, 2.8); p0 = (s * (.60 + .06 * rs.randn()), -.03 + .06 * rs.randn()); P += KL.web(rs, p0, (p0[0] + s * l * math.cos(a) * (1 if rs.rand() > .25 else -.25), p0[1] - .25 * l + l * .8 * math.sin(a)), H, -.018, branch=2.0)
        self.rm, self.RK = KL.bolt_mat('redbolt', (1., .045, .018), .30); self.red = KL.Net('red', P, .0034, self.rm, 'cave'); P = []; X0 = 3.4
        for i in range(34):   # blue: from the far rim inwards, on to his hands
            a = rs.uniform(0, TAU); p0 = (X0 * math.cos(a), -.2 + 2.2 * math.sin(a)); b = a + rs.uniform(-.5, .5); r1 = rs.uniform(.5, 1.6); P += KL.web(rs, p0, (r1 * math.cos(b), -.05 + .8 * r1 * math.sin(b)), H, -.026, rough=.24, branch=1.8)
        self.bm, self.BK = KL.bolt_mat('bluebolt', (.055, .12, 1.), .40); self.blue = KL.Net('blue', P, .0032, self.bm, 'cave'); self.root += [self.red.obj, self.blue.obj]; self.BK['k'].default_value = 0
        P = []
        for i in range(12):   # arcs that jump between his hands and the rock over his head
            s = rs.choice([-1, 1]); z0 = rs.uniform(-.02, .10); a = np.array([s * .60, -.06, .02]); b = np.array([rs.uniform(-.35, .35), rs.uniform(-.25, .15), rs.uniform(.40, .72)]); n = 40; u = np.linspace(0, 1, n)[:, None]; c = a + (b - a) * u + np.array([0, -.05, .12]) * np.sin(np.pi * u); j = np.cumsum(rs.randn(n, 3), 0); j -= j[-1:] * u; c = c + j * .011; P.append((c, np.linspace(0, 1, n), np.linspace(1, .5, n) * .55, rs.rand()))
        self.arc = KL.Net('arcs', P, .0026, self.rm, 'cave'); self.root.append(self.arc.obj)
        self.dm = KL.rock_snow('stones', (.045, .034, .030), (.13, .095, .075), scale=6.); self.deb = KL.Debris('cave', 420, self.dm, 3); r = self.deb.rs; self.dp = np.stack([r.uniform(-3.4, 3.4, 420), r.uniform(-2.8, 3.2, 420), np.zeros(420)], -1); self.dp[:, 0] += np.sign(self.dp[:, 0]) * .35 * (np.abs(self.dp[:, 1]) < .5); self.ds = .014 + .078 * r.rand(420) ** 3.0; self.dt = r.rand(420)
        self.em = KL.Embers('cave', 420); self.er = np.random.RandomState(5).rand(420, 7); self.lows = crown; self.sm = KL.Smoke('cave', 64, seed=2)
        self.key = lamp('AREA', (.5, -2.4, 1.9), (0, 0, 1.0), 16, (1, .70, .52), .8); self.rl = [lamp('POINT', (s * .75, -.10, 1.15), (0, 0, 0), 9, (1, .12, .05), .10) for s in (-1, 1)]; self.back = [lamp('AREA', (s * 1.7, 1.5, 1.3), (0, 0, 1.0), 45, (1, .16, .07), .8) for s in (-1, 1)]; self.under = lamp('POINT', (0, -.05, .28), (0, 0, 1), 5, (1, .32, .08), .12); self.sun = lamp('SUN', (0, 0, 9), (0, 0, 0), 3., (1., .62, .30), 2.); self.bl = lamp('AREA', (0, -1.0, 3.), (0, 0, .8), 0, (.30, .45, 1.), 2.5); self.sun.rotation_euler = V((-.42, .90, .16)).to_track_quat('Z', 'Y').to_euler(); self.up = lamp('AREA', (0, -2.9, .35), (0, -1.6, 2.6), 22, (1, .42, .18), 2.6, sh=False); self.gold = lamp('AREA', (-.55, -1.0, 2.05), (0, 0, 1.35), 7, (1, .60, .30), .7, sh=False)
    def step(self, t, a, cam_m, red=9., reach=9., blue=0., breach=0., lava=0., lavaR=.0, fall=(0., 0., 1.), fire=1., vein=1., rim=1., smoke=None, dz=0., embers=1.):
        """fall = (rate 0..1, time the stones let go, speed)."""
        R = self.R; R.pose(a['q'], t, a['sh'], a['look']); R.mouth(min(1., a['ro']), min(1., a['sn'] * (1 - .8 * min(1, a['ro'])))); R.fan(a['fh'], t, a['fa']); z = .5 * (R.palm('Left').z + R.palm('Right').z) + .018 + dz; self.z = z
        for o in self.root: o.location.z = z
        if self.D: self.D.put(t)
        fl = .80 + .20 * wob(t, 5.3) + .12 * wob(t, 11.7, 1.); self.RK['k'].default_value = red * .55; self.RK['R'].default_value = reach; self.RK['T'].default_value = t; self.BK['k'].default_value = blue * .42; self.BK['R'].default_value = breach; self.BK['T'].default_value = t; self.blue.obj.hide_render = blue <= 0; self.arc.obj.hide_render = red <= 0
        self.lava.default_value = .50 * lava * (.85 + .15 * wob(t, .9)); self.lavaR.default_value = lavaR * .72
        for K in (R.K, R.FK): K['rim'].default_value = 2.2 * rim * (.94 + .06 * fl); K['vein'].default_value = .85 * vein * (.75 + .25 * fl); [setattr(K['mark'], 'default_value', (3.0 if SH == 's2' else 1.7) * min(1.5, fire)) for _ in (0,) if 'mark' in K]
        for e in R.eye: e.default_value = 5. * fire
        if self.D: self.D.k.default_value = .9 * vein
        for i, l in enumerate(self.rl): l.data.energy = 2.2 * (min(red, 16) / 9.) * fl * min(1, reach); l.location.z = z - .16
        self.under.data.energy = 4.0 * vein * fl; self.under.location = V((0, a['q']['hip'][1] - .05, max(.16, a['q']['hip'][2] - .30)))
        rate, t0, sp = fall; n = self.deb.n; per = 1.5 + 1.6 * self.dt; ph = (t - t0) / per - self.dt * (0 if rate > 1 else 1.); cyc = np.floor(ph); u = (ph - cyc) * per * sp; on = (ph > 0) & (((self.dt * 37.7 + cyc * .37) % 1) < min(1, rate)); P = self.dp.copy(); P[:, 0] += .35 * np.sin(cyc * 5. + self.dt * 20); P[:, 2] = z + self.C.H(P[:, 0], P[:, 1]) - .02 - 1.25 * np.maximum(u, 0) ** 2; gz = -.05; on = on & (P[:, 2] > gz); LANE[0] = on & (np.abs(P[:, 0]) < .80); LANE[1] = P; LANE[2] = self.ds; on = on & (~((np.abs(P[:, 0]) < .80) & (P[:, 1] < -.25)) if self.lows else ~np.isin(np.arange(n), dict(s3=(57, 185), s5=(165, 185, 32)).get(SH, ())));     # no rock falls between him and the lens
        self.deb.put(P, np.where(on, self.ds, 0.), t)
        c = np.array(cam_m.translation); e = self.er; life = 1.1 + 1.5 * e[:, 0]; ph = t / life + e[:, 1]; u = ph - np.floor(ph); sd = np.floor(ph) * 1.7; x = (e[:, 2] - .5) * 3.4 + .3 * np.sin(sd + e[:, 3] * 9); y = (e[:, 3] - .5) * 2.6 - .2; hz = e[:, 4] * z * 1.05; vx = .35 * np.sin(e[:, 5] * 20 + t * 1.5); vz = .30 + .5 * e[:, 6]; Pp = np.stack([x + vx * u * life, y + .1 * np.sin(u * 5 + e[:, 0] * 9), hz + vz * u * life - .25 * (u * life) ** 2], -1); Dv = np.stack([vx, 0 * vx + .1, vz - .5 * u * life], -1) * .055; w = .0011 * np.sin(np.pi * u) * (.5 + e[:, 6]) * embers; self.em.put(Pp, Dv, w, c)
        if smoke: smoke(self, t, cam_m, z)
        else: self.sm.obj.hide_render = True


def dust(kind, t0=0., col=(.50, .30, .17), k=1., tone=.5):
    """Dust: 'burst' rolls out from under the mountain at t0; 'hang' stays low and drifts."""
    def f(self, t, cam_m, z):
        r = self.sm.r; n = self.sm.n; u = t - t0; self.sm.obj.hide_render = False; a = r[:, 0] * TAU
        if kind == 'burst': q = 1 - math.exp(-max(0, u) * 1.5); d = .3 + (1.0 + 2.6 * r[:, 1]) * q; P = np.stack([d * np.cos(a) * 1.25, d * np.sin(a) * .9 - .1, .10 + r[:, 2] * z * .85 * (.35 + .65 * q) + .12 * u * r[:, 3]], -1); al = .52 * k * max(0, 1 - math.exp(-max(0, u) * 14)) * np.exp(-max(0, u) / (.9 + 1.6 * r[:, 4])) ; size = (.34 + .75 * r[:, 5]) * (.6 + 1.1 * q)
        else: P = np.stack([((r[:, 1] + t * .012 * (r[:, 3] - .3)) % 1 - .5) * 7.5, r[:, 2] * 6.5 - 1.6, .05 + .30 * r[:, 3] * (1 + .6 * r[:, 4])], -1); al = .20 * k * np.sin(np.pi * ((r[:, 1] + t * .012 * (r[:, 3] - .3)) % 1)) ** .5; size = .55 + .75 * r[:, 5]
        c = np.array(cam_m.translation); near = np.linalg.norm(P - c, axis=1); al = al * (1 - .86 * (P[:, 1] < .12) * np.clip(1.5 - np.abs(P[:, 0] - (c[0] * P[:, 1] / min(c[1], -.1))) / .75, 0, 1)); al = al * np.clip((near - .55) / 1.1, 0, 1); glow = np.clip(1.25 - np.hypot(P[:, 0] + 1.6, (P[:, 1] - 2) * .5) * .28, .25, 1.4); self.sm.put(P, size, a + t * (r[:, 6] - .5) * .35, al, tone * glow, cam_m, np.array(col))
    return f


def sky_dusk(k=1.):
    """The slit of evening behind the mountain: gold on the left, teal on the right."""
    m = bpy.data.materials.new('dusk'); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); P = n('TexCoord').outputs['Generated']; s = n('SeparateXYZ', Vector=P); c = n.ramp(s.outputs[0], [(.25, (1.0, .40, .10)), (.44, (.62, .27, .10)), (.60, (.13, .20, .24)), (.8, (.035, .10, .15))]); h = n.rng(s.outputs[2], .0, .55, 1.6, .25); e = n('Emission', Color=c); v = titan.value(n, k); n.s(e.inputs[1], n.m('MULTIPLY', h, v)); n.l(e.outputs[0], n.out.inputs['Surface']); me = bpy.data.meshes.new('dusk'); me.from_pydata([(-26, 0, -3), (26, 0, -3), (26, 0, 14), (-26, 0, 14)], [], [(0, 1, 2, 3)]); me.materials.append(m); o = bpy.data.objects.new('dusk', me); core.coll('cave').objects.link(o); o.location = (0, 25.8, 0); return o, v


def furnace(k=1.):
    """The glow behind him in the tableau: smoke lit from below, brightest in the middle."""
    m = bpy.data.materials.new('furnace'); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); s = n('SeparateXYZ', Vector=n('TexCoord').outputs['Generated']); mp = n('Mapping', Vector=n('TexCoord').outputs['Object']); mp.inputs['Scale'].default_value = (.55, 1., 1.3); off = n('CombineXYZ'); T_ = titan.value(n, 0.); n.s(off.inputs[0], n.m('MULTIPLY', T_, .06)); n.s(off.inputs[2], n.m('MULTIPLY', T_, -.10)); n.l(off.outputs[0], mp.inputs['Location'])
    z = n('TexNoise', Scale=1.5, Detail=7., Roughness=.6, Distortion=.6, Vector=mp.outputs[0]); q = n.rng(z.outputs[0], .34, .70); side = n.rng(n.m('ABSOLUTE', n.m('SUBTRACT', s.outputs[0], .5)), .05, .36, 1., .04); f = n.m('MULTIPLY', q, side); c = n.ramp(f, [(.0, (.030, .004, .003)), (.35, (.24, .028, .010)), (.75, (.80, .13, .025)), (1., (1.1, .30, .06))]); e = n('Emission', Color=c); v = titan.value(n, k); n.s(e.inputs[1], v); n.l(e.outputs[0], n.out.inputs['Surface']); me = bpy.data.meshes.new('furnace'); me.from_pydata([(-8.8, 0, -2.2), (8.8, 0, -2.2), (8.8, 0, 1.95), (-8.8, 0, 1.95)], [], [(0, 1, 2, 3)]); me.materials.append(m); o = bpy.data.objects.new('furnace', me); core.coll('cave').objects.link(o); o.location = (0, 5., 0); return o, v, T_


# ---------------------------------------------------------------- the shots
FX = []
if SH == 's1':
    KL.peak('k', mat=KL.rock_snow('kail', (.034, .031, .032), (.085, .070, .062), scale=1., strata=9.), snowk=.10); KL.himalaya('k', amp=4.6, scale=.070, clear=lambda X, Y, Z: np.where(Z > 1.9, 1.9 + (Z - 1.9) * .38, Z), mat=KL.rock_snow('rang', (.040, .036, .036), (.085, .072, .064), scale=.9)); sun = lamp('SUN', (0, 0, 9), (0, 0, 0), 8., (1., .60, .30), .8); sun.rotation_euler = V((.86, .10, .24)).to_track_quat('Z', 'Y').to_euler(); fill = lamp('SUN', (0, 0, 9), (0, 0, 0), .55, (.42, .62, .85), 40.); fill.rotation_euler = V((-.5, -.8, .6)).to_track_quat('Z', 'Y').to_euler()
    m = bpy.data.materials.new('dome'); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); s = n('SeparateXYZ', Vector=n('TexCoord').outputs['Generated']); hz = n.ramp(s.outputs[2], [(.10, (1.05, .52, .21)), (.27, (.60, .36, .22)), (.46, (.10, .19, .23)), (.85, (.010, .042, .078))]); wm = n.mix(n.m('MULTIPLY', n.rng(s.outputs[0], .35, .95), n.rng(s.outputs[2], .15, .75, 1., 0.)), hz, (1.05, .58, .28)); e = n('Emission', Color=wm); e.inputs[1].default_value = .62; n.l(e.outputs[0], n.out.inputs['Surface']); me = bpy.data.meshes.new('d'); me.from_pydata([(-90, 0, -8), (90, 0, -8), (90, 0, 62), (-90, 0, 62)], [], [(0, 1, 2, 3)]); me.materials.append(m); o = bpy.data.objects.new('d', me); core.coll('k').objects.link(o); o.location = (0, 72, 0)
    fg, fk = KL.fog_box('mist', (0, 6, .55), (80, 60, 3.4), (1., .84, .66), .9, 'k', .30, (.0, 1.7)); gc, gv = KL.cloud_mat('gold', (.80, .72, .66), (1., .52, .24), .14); KL.clouds('k', gc, (76, 46), (0, 2), (1200, 900), -.35, 1.25, 1.7, 5, name='goldsea'); ee.volumetric_end = 80; world((.085, .13, .18), .8)
    r = KL.himalaya('k', (26, 9), (520, 200), (0, -17.5), 2.6, 0., -1.3, 23, KL.rock_snow('near', (.040, .036, .036), (.085, .072, .064), scale=1.6), .095, name='near')
    def frame(t):
        p = key(t, [(0, (-.9, -31, 5.0)), (2.4, (-.1, -21.5, 4.0)), (3.0, (0, -16.0, 2.7)), (3.55, (0, -10.5, 1.2))]); at = key(t, [(0, (0, 0, 5.6)), (2.4, (0, 0, 5.2)), (3.0, (0, 0, 3.6)), (3.55, (0, 0, 1.0))]); look(p, at, 41); fk.default_value = .9; POST.fog((.50, .30, .17), .16, 16., 90.); POST.set(key(t, [(0, .35), (2.35, .35), (2.9, -1.6), (3.35, -6.), (3.5, -11.)]))

if SH == 's2':
    C = Cave(extras=False); world((.05, .012, .006), .5); ee.volumetric_end = 14; rs = np.random.RandomState(12); P = []; C.C.obj.hide_render = True; KL.wall('cave')
    for x0, z0, x1, z1 in ((-.20, 2.5, -1.30, .90), (.15, 2.6, 1.15, .95), (.55, 2.5, 1.35, 1.7), (-.7, 2.5, -1.5, 1.55), (-.05, 2.4, -.62, 1.35), (.30, 2.3, .80, 1.25), (1.4, 2.0, .75, .85), (-1.4, 1.9, -.85, .75)): P += [(c[:, [0, 2, 1]], d, b, i_) for c, d, b, i_ in KL.web(rs, (x0, z0), (x1, z1), KL.wall_y, -.03, step=.012, rough=.17, branch=2.8)]
    BM, BB = KL.bolt_mat('wallbolt', (1., .045, .018), .30); WB = KL.Net('wallbolt', P, .0052, BM, 'cave'); WL = [lamp('POINT', (x, .35, z), (0, 0, 0), 0, (1., .10, .035), .15, sh=False) for x, z in ((-.85, 1.75), (.85, 1.75))]; sc.eevee.volumetric_samples = 48; FX = [C]; C.sun.data.energy = 0
    def frame(t):
        a = act(t); u = key(t, [(3.55, 0), (7.4, 1)]); hz = a['q']['hip'][2]; p = key(t, [(3.55, (-.52, -.98, hz + .56)), (5.4, (-.40, -1.06, hz + .54)), (7.0, (-.12, -1.40, hz + .50)), (7.4, (-.04, -1.62, hz + .50))]); at = key(t, [(3.55, (-.015, -.05, hz + .640)), (7.4, (0, -.02, hz + .600))]); shk = key(t, [(5, 0), (7.0, .4), (7.4, 1.)]) * .006; m = look((p[0] + shk * wob(t, 7), p[1], p[2] + shk * wob(t, 9, 2)), at, 50, f=2.2, focus=(V(p) - V((0, -.12, hz + .66))).length)
        on = key(t, [(3.6, 0), (4.05, 1)]); li = key(t, [(4.7, 0), (5.1, .5), (5.5, .25), (6.1, .8), (7.4, 1.5)]); C.step(t, a, m, red=9. * li, reach=key(t, [(4.7, .05), (5.6, 1.3), (7.2, 3.4)]), fire=on * (1 + .15 * li), vein=.35 * on + .9 * li, rim=.75 * on + .35 * li, fall=(.35 * li, 4.6, .9), embers=on, lava=0.)
        st = key(t, [(4.9, 0.), (5.1, 1.), (5.4, .35), (5.9, .9), (6.3, .5), (6.7, 1.), (7.4, 1.5)]); BB['k'].default_value = 6. * st; [setattr(l.data, 'energy', 5. * st * (.8 + .4 * wob(t, 6.1, i * 2.))) for i, l in enumerate(WL)]; BB['R'].default_value = key(t, [(4.88, 0.), (5.08, 2.2), (5.8, 3.), (7., 5.)]); BB['T'].default_value = t; WB.obj.hide_render = st <= 0; C.up.data.energy = 6 * li; C.gold.data.energy = 9 * on; C.gold.location = (-.9, -.9, hz + 1.25); C.R.FK['body'].default_value = C.R.K['body'].default_value = .012; POST.fog((.070, .008, .004), .62 * on, 1.2, 3.6); C.key.data.energy = 13 * on; C.key.location = (.9, -1.5, hz + 1.1); [setattr(l.data, 'energy', 30 * on + 20 * li) for l in C.back]; POST.set(key(t, [(3.55, -7.), (3.95, .1), (7.2, .25), (7.36, .9)]), .62)

if SH in ('s3', 's5'):
    C = Cave(extras=SH == 's5'); dk, dkv = sky_dusk(); fg, fk = KL.fog_box('haze', (0, 5.5, .9), (20, 24, 3.0), (1., .74, .52), .05, 'cave', .55, (.0, 2.2)); ee.volumetric_end = 26; cm, _ = KL.cloud_mat('mist', (.75, .52, .38), (1., .5, .2), .06); KL.clouds('cave', cm, (24, 20), (0, 13), (420, 360), -.22, .5, 1.1, 4, name='floor'); sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .42; FX = [C]
if SH == 's3':
    def frame(t):
        a = act(t); hit = pulse(t, 7.44, .04, .35); p = key(t, [(7.40, (-.04, -1.62, 1.05)), (7.62, (-.02, -2.2, 1.00)), (8.4, (.05, -3.2, .86)), (9.8, (.20, -4.5, .74)), (11.3, (.24, -4.75, .72)), (12.5, (.10, -3.9, .80)), (13.2, (.02, -2.7, 1.15)), (13.75, (0, -1.35, 1.95))]); at = key(t, [(7.40, (0, 0, 1.10)), (8.4, (0, 0, 1.02)), (9.8, (0, 0, 1.10)), (11.3, (0, 0, 1.12)), (12.5, (0, 0, 1.14)), (13.2, (0, 0, 1.45)), (13.75, (0, 0, 2.35))]); s = .035 * hit + .012 * key(t, [(7.4, 1.), (9, .35), (11.3, .3), (12.3, .8), (13.7, .5)]); m = look((p[0] + s * wob(t, 8), p[1], p[2] + s * wob(t, 10, 1)), (at[0] + s * wob(t, 9, 3), at[1], at[2]), key(t, [(7.4, 42), (8.2, 38), (13.7, 38)]), roll=s * .5 * wob(t, 7, 2))
        op = key(t, [(7.42, 0), (8.3, 1)]); C.step(t, a, m, red=key(t, [(7.4, 15), (8.2, 11), (11, 7.5), (12.3, 11), (13.6, 9)]) + 14 * hit, reach=4., vein=key(t, [(7.4, 1.6), (9.5, 1.), (12.2, 1.2), (13, 1.6)]) + 2 * hit, rim=1. + .9 * hit, fire=1.2, fall=(key(t, [(7.4, 1.), (9.5, .62), (11.5, .5), (12.2, .9)]), 7.38, 1.), smoke=dust('burst', 7.42, (.80, .42, .20), 1., .46) if t < 10.6 else dust('hang', 0, (.80, .46, .24), key(t, [(10.6, 0.), (11.6, 1.)]), .34), lava=key(t, [(12.1, 0), (12.6, 9.), (13.6, 9.)]), lavaR=key(t, [(12.1, .0), (13.3, 1.9)]))
        POST.fog((.60, .27, .09), .50 * op, 3.4, 15.); C.up.data.energy = 26; dkv.default_value = 1.05 * op; C.sun.data.energy = 4.6 * op; fk.default_value = .030 + .05 * op; [setattr(l.data, 'energy', 34) for l in C.back]; C.key.data.energy = 14 + 16 * hit; world((.35, .20, .11), .22 * op); POST.set(key(t, [(7.4, 1.0), (7.55, .55), (8.6, .15), (12.6, .15), (13.35, -.8), (13.62, -5.), (13.76, -10.)]), .50 + .35 * hit)
if SH == 's5':
    def frame(t):
        a = act(t); burst = pulse(t, 22.32, .06, .5); end = pulse(t, 25.95, .10, .6); p = key(t, [(19.15, (.10, -4.6, .86)), (20.6, (.10, -4.2, .78)), (21.5, (.12, -3.4, .80)), (22.35, (.03, -2.15, .92)), (23.4, (0, -2.10, .92)), (24.6, (0, -2.75, .88)), (25.6, (0, -3.7, .82)), (26.0, (0, -4.9, .84))]); at = key(t, [(19.15, (0, 0, 1.12)), (20.6, (0, 0, .95)), (21.5, (0, 0, .90)), (22.35, (0, 0, 1.03)), (23.4, (0, 0, 1.03)), (24.6, (0, 0, .97)), (26.0, (0, 0, .92))]); s = .014 + .035 * pulse(t, 20.1, .06, .5) + .035 * burst + .03 * end; m = look((p[0] + s * wob(t, 8), p[1], p[2] + s * wob(t, 10, 1)), (at[0] + s * wob(t, 9, 3), at[1], at[2]), 39, roll=s * .5 * wob(t, 7, 2))
        bl = key(t, [(19.15, 10), (20.0, 14), (20.5, 26), (21.6, 11), (22.3, 4.5), (24, 3.2), (26, 3.)]); rd = key(t, [(19.15, 6), (20.1, 4), (21.8, 5), (22.3, 15), (24, 11), (25.6, 11)]) + 14 * burst
        C.step(t, a, m, red=rd, reach=4., blue=bl, breach=key(t, [(19.15, .7), (19.8, 2.0), (20.5, 4.2)]), vein=key(t, [(19.2, .9), (21.8, .8), (22.3, 1.7), (25, 1.3)]) + 1.6 * burst, rim=1.35 + .8 * burst, fire=1.15, fall=(key(t, [(19.2, .4), (20.1, .95), (21.5, .5), (22.3, .8), (26, .8)]), 19.0, 1.), smoke=dust('burst', 25.80, (.95, .28, .10), 1.2, .50) if t > 25.75 else dust('hang', 0, (.95, .34, .14), .9, .22), lava=key(t, [(22.2, 0), (22.8, 5), (26, 7)]), lavaR=key(t, [(22.2, 0), (24.5, 2.2)]))
        POST.fog((.38, .048, .020), .70, 2.8, 9.); C.up.data.energy = 30; dkv.default_value = 1.1; C.sun.data.energy = 1.2; fk.default_value = .05; [setattr(l.data, 'energy', 34) for l in C.back]; C.key.data.energy = 18 + 12 * burst; C.bl.data.energy = bl * 3.2; world((.42, .13, .055), .30); POST.set(key(t, [(19.15, .05), (22.2, .10), (24, .15), (26, .2)]) + .5 * burst, .52 + .25 * burst)

if SH == 's4':
    g = 'sky'; SV = MD.Mahadev(g); SVO = list(core.COLL[g].all_objects); SV.T.at((0, 0, 0)); world((.012, .018, .05), 1.); SK, skv = KL.picture('skyc', 'sky.png', 34, 34, (1.5, 16, 2.2), g, 1.5); GA, gav = KL.picture('gal', 'galaxy.png', 5.4, 5.4, (.05, 1.6, 1.62), g, 1.1, True); PL = [KL.planet('p0', .30, (1.55, 2.6, 2.55), g, (.05, .035, .05), k=.8), KL.planet('p1', .16, (.98, 1.0, .82), g, (.02, .02, .05), k=1.4), KL.planet('p2', .10, (-1.05, 2.2, 2.62), g, (.10, .06, .05), k=.8)]
    SV.pose(0., 0., 0.); toe = SV.toe(); bpy.context.view_layer.update(); ev = SV.T.body.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = np.empty(len(ev.data.vertices) * 3, np.float32); ev.data.vertices.foreach_get('co', q); q = q.reshape(-1, 3); tip = q[np.argmin(q[:, 2])]; print('DBG tip', tip, 'toe', toe[:])
    H_ = 3.0; top, _ = KL.kailash_h(np.array([[0.]]), np.array([[0.]]), H_); ZP = float(tip[2]) - .030; PK = KL.peak(g, H_, 1100, .95, KL.rock_snow('kn', (.022, .024, .034), (.060, .064, .085), (.34, .42, .66), scale=4., strata=5.), (float(tip[0]), float(tip[1]), ZP - float(top[0, 0])), True, 'summit', -.10, .17); cm, cv = KL.cloud_mat('ncloud', (.34, .42, .72), (.14, .28, .90), .03); KL.clouds(g, cm, (34, 26), (0, 9), (1100, 860), ZP - 1.30, 1.35, .52, 6)
    mo = lamp('SUN', (0, 0, 9), (0, 0, 0), 1.6, (.46, .60, 1.), 4.); mo.rotation_euler = V((-.75, .45, .30)).to_track_quat('Z', 'Y').to_euler(); fl = lamp('SUN', (0, 0, 9), (0, 0, 0), .35, (.40, .52, 1.), 30.); fl.rotation_euler = V((.4, -.8, .6)).to_track_quat('Z', 'Y').to_euler(); tl = lamp('POINT', (float(tip[0]), float(tip[1]) - .12, ZP + .06), (0, 0, 0), 0, (.60, .75, 1.), .05); face = lamp('AREA', (.5, -1.6, 2.1), (0, 0, 1.6), 3, (.7, .8, 1.), .8)
    _zz = np.empty(len(PK.data.vertices) * 3, np.float32); PK.data.vertices.foreach_get('co', _zz); _zz = _zz.reshape(-1, 1100, 3); _r = np.hypot(_zz[..., 0], _zz[..., 1]); PK.location.z = ZP - float(_zz[..., 2][_r < .06].max()); hk = lambda x, y: _zz[np.clip(np.searchsorted(_zz[:, 0, 1], y), 0, len(_zz) - 1), np.clip(np.searchsorted(_zz[0, :, 0], x), 0, 1099), 2]; rs = np.random.RandomState(4); P = []
    for i in range(26): a = -math.pi / 2 + rs.uniform(-1.75, 1.75); l = rs.uniform(.7, 2.3); P += KL.web(rs, (.02 * rs.randn(), -.02), (l * math.cos(a), l * math.sin(a) * .8), hk, .012, step=.012, rough=.19, branch=2.6)
    bm_, BK = KL.bolt_mat('peakbolt', (.12, .26, 1.), .7, 1.4); NB = KL.Net('peakbolt', P, .0021, bm_, g); NB.obj.location = PK.location; BK['k'].default_value = 0; ring, rk = KL.shock('ring', g, k=0., w=.03); ring.location = (float(tip[0]), float(tip[1]), ZP + .02); fm, fv = titan.glow('flash', (.72, .84, 1.), 0.); fb = titan.link(bpy.data.objects.new('flash', titan.M_sphere(.028, 24)), g); fb.data.materials.append(fm); fb.location = ring.location
    n = 900; ST = KL.Embers(g, n, (.62, .78, 1.), 3.2, 'motes'); mr = np.random.RandomState(9).rand(n, 7); sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .35
    def frame(t):
        press = 18.10; hp = pulse(t, press, .05, .45); op = key(t, [(14.75, .10), (15.05, 1.)]); SV.pose(op, 0., t, key(t, [(17.2, -1.6), (press, 0.)]) if t < press else 0.); SV.light(t, key(t, [(13.8, .55), (15.4, .8), (16.2, 1.)])); SV.ganga(t, key(t, [(13.7, .55), (15.2, 1.)]))
        p = key(t, [(13.80, (.10, -2.25, 1.72)), (15.15, (-.04, -1.42, 1.66)), (15.45, (-.04, -1.40, 1.66)), (16.6, (.12, -4.0, 1.30)), (17.35, (float(tip[0]) + .16, -2.1, .70)), (18.0, (float(tip[0]) + .07, -1.22, .50)), (18.6, (float(tip[0]) + .03, -1.45, .44)), (19.5, (float(tip[0]), -2.9, .20))]); at = key(t, [(13.80, (.03, 0, 1.56)), (15.15, (0, 0, 1.585)), (15.45, (0, 0, 1.585)), (16.6, (.08, 0, 1.22)), (17.35, (float(tip[0]) + .03, -.2, .66)), (18.0, (float(tip[0]) + .02, -.4, .50)), (18.6, (float(tip[0]) + .01, -.4, .36)), (19.5, (float(tip[0]), -.4, -.20))]); s = .012 * hp; m = look((p[0] + s * wob(t, 9), p[1], p[2] + s * wob(t, 11, 1)), at, key(t, [(13.8, 46), (15.3, 48), (16.6, 42), (18, 42)]))
        vn = key(t, [(13.8, .15), (15.0, .2), (15.6, .4), (17.0, .8), (18.0, 1.5), (18.5, 2.)]); K = SV.K; dim = key(t, [(18.55, 1.), (18.98, 0.)]); K['vein'].default_value = vn * dim; K['low'].default_value = key(t, [(13.8, 2.), (15.6, 2.), (16.6, 1.15), (17.4, .95)]); K['rim'].default_value = (2.2 + .5 * op + 1.4 * hp) * dim; K['inner'].default_value = .95 * dim; K['wash'].default_value = (key(t, [(13.8, .55), (14.25, 0.)]) + .10 * hp) * dim; K['mark'].default_value = key(t, [(13.8, 1.2), (14.8, 2.2), (15.05, 4.5)]) * dim; SV.eye_k.default_value = key(t, [(14.7, 1.5), (15.05, 5.5), (16., 4.)]) * dim; SV.lk.default_value = .85 * dim; SV.gk.default_value = .55 * dim; SV.moon_k.default_value = 3.6 * dim; SV.rud_k.default_value = .9 * dim
        skv.default_value = 1.25 * dim; gav.default_value = (.80 + .25 * op) * dim; GA.rotation_euler = (0, -.05 * (t - 13.8) - .4, 0); [setattr(o, 'hide_render', dim < .02) for o in PL + SVO]; mo.data.energy = 1.6 * dim; fl.data.energy = .35 * dim; face.data.energy = 3 * dim; cv.default_value = .07 * dim; world((.012, .018, .05), dim)
        BK['k'].default_value = 6.5 * s3((t - press) * 8) if t > press - .02 else 0.; BK['R'].default_value = max(.0, (t - press) * 3.6); BK['T'].default_value = t; NB.obj.hide_render = t < press; u = max(0., t - press); ring.scale = (.05 + 1.9 * (1 - math.exp(-u * 2.6)),) * 3; rk.default_value = 1.1 * math.exp(-u * 2.6) if u > 0 else 0.; ring.hide_render = u <= 0; fv.default_value = 13. * hp + (5. if u > 0 else 0) + 3 * key(t, [(17.6, 0), (press, 1)]); fb.hide_render = u <= 0; fb.scale = (.35 + .5 * hp,) * 3; tl.data.energy = 2.2 * hp + (.5 if u > 0 else .3 * key(t, [(17.6, 0), (press, 1)]))
        c = np.array(m.translation); sp = 1 + 1.3 * key(t, [(15.4, 0), (16.2, 1.), (17.6, .5), (18.1, .2)]); q = mr; ph = (q[:, 0] + t * .05 * (.5 + q[:, 1])) % 1; P_m = np.stack([c[0] + (q[:, 2] - .5) * 5., c[1] + .7 + 5.5 * q[:, 3], c[2] - 2.2 + 4.4 * ((q[:, 4] - t * .04 * (.4 + q[:, 5])) % 1)], -1); D_ = np.stack([.003 * (q[:, 5] - .5), 0 * ph, -.0025 - .006 * (sp - 1) * (.4 + q[:, 6])], -1); ST.put(P_m, D_, .0009 * (.4 + 1.2 * q[:, 1] ** 3) * dim, c); POST.set(key(t, [(13.80, -5.), (13.98, .9), (14.4, .15), (18.0, .15), (18.6, .1)]) + .35 * hp, .50 + .2 * hp)

if SH in ('s6', 's7'):
    C = Cave(crown=True); top, cl, PZ, rimc = KL.lifted('cave', 2.2, 7., n=(960, 520)); C.root += [top, cl]; PY = 1.5; SC = 2.42; world((.010, .014, .040), 1.); SV = MD.Mahadev('sky', levels=1, light=420); SV.T.at((0, 0, 0), 0, 1.); SV.pose(1., 1., 0.); bpy.context.view_layer.update(); ev = SV.T.body.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = np.empty(len(ev.data.vertices) * 3, np.float32); ev.data.vertices.foreach_get('co', q); q = q.reshape(-1, 3) * SC; tip = q[np.argmin(q[:, 2])]
    a0 = act(T0 + .5); C.R.pose(a0['q'], 0, 0); z0 = .5 * (C.R.palm('Left').z + C.R.palm('Right').z) + .018; SLOC = V((-float(tip[0]) * 1., PY - float(tip[1]), z0 + PZ - float(tip[2]) - .02)); TRI = SV.tri.matrix_world.copy(); SV.T.at(SLOC, 0, SC); SV.tri.matrix_world = Matrix.Translation(SLOC) @ Matrix.Scale(SC, 4) @ TRI; HD = SLOC + V((0, 0, 1.57 * SC)); print('DBG peak', z0 + PZ, 'head', HD[:], 'tip', tip)
    SK, skv = KL.picture('skyc', 'sky.png', 62, 62, (4, 34, 13), 'sky', 1.35); GA, gav = KL.picture('gal', 'galaxy.png', 10.2, 10.2, (HD.x + .1, HD.y + 3.4, HD.z + .1), 'sky', 2.4, True); SA = KL.planet('saturn', .50, (-3.0, 9., 9.0), 'sky', (.62, .46, .30), 1., ring=True); PL = [SA, KL.planet('p1', .42, (3.1, 8., 6.4), 'sky', (.05, .02, .04), rim=(.55, .40, 1.), k=1.1), KL.planet('p2', .16, (-1.5, 7., 10.0), 'sky', (.16, .08, .07)), KL.planet('p3', .20, (2.4, 9., 10.3), 'sky', (.10, .05, .05)), KL.planet('p4', .10, (-2.7, 6., 6.3), 'sky', (.10, .08, .10))]
    rs = np.random.RandomState(6); P = []; xs, yc, zc = rimc
    for s in (-1, 1):     # the blue-white edge of the broken cliff
        for x0, x1 in ((.0, 1.4), (1.0, 2.6), (2.2, 4.2)): i = np.where((xs * s > x0) & (xs * s < x1))[0]; i = i if s > 0 else i[::-1]; c = np.stack([xs[i], yc[i] - .025, zc[i] + .012 + .012 * rs.randn(len(i))], -1); P.append((c, x0 + np.linspace(0, x1 - x0, len(i)), np.full(len(i), .45), rs.rand()))
    hk = lambda x, y: KL.kailash_h(np.atleast_2d(x), np.atleast_2d(y), 2.2)[0].ravel()
    for i in range(16): a = -math.pi / 2 + rs.uniform(-1.6, 1.6); l = rs.uniform(.8, 2.0); w = KL.web(rs, (0, -.01), (l * math.cos(a), l * math.sin(a) * .8), hk, .010, step=.030, rough=.17, branch=1.5); P += [(c + np.array([0, PY, float(KL.cliff_top(np.array([0.]))[0])]), d, b, i_) for c, d, b, i_ in w]
    bm_, BK = KL.bolt_mat('crownbolt', (.16, .32, 1.), .9); NB = KL.Net('crownbolt', P, .0055, bm_, 'cave'); C.root.append(NB.obj); ring, rk = KL.shock('ring', 'sky', k=0., w=.035); ring.location = (0, PY - .02, z0 + PZ + .03)
    # crags in front whose cracks burn
    m_ = KL.rock_snow('crag', (.020, .017, .018), (.050, .042, .042), (.15, .16, .22), scale=2.4); nn = M.NT(m_); Pp = nn('NewGeometry').outputs['Position']; cr = titan.cracks(nn, Pp, 2.6, .026, .9); z_ = nn('TexNoise', Scale=.9, Detail=3., Vector=Pp); CK = titan.value(nn, 0.); nn.p.inputs['Emission Color'].default_value = (1., .22, .03, 1); nn.s(nn.p.inputs['Emission Strength'], nn.m('MULTIPLY', nn.m('MULTIPLY', cr, nn.rng(z_.outputs[0], .42, .56)), CK))
    def crags(X, Y, Z): return np.where(np.abs(X) > 0, Z * KL.s3((np.abs(X - .08 * np.sin(Y * 2.)) - .42) / .95) - .42, Z)
    KL.himalaya('cave', (17, 5.4), (900, 300), (0, -7.6), 1.75, 0., -.25, 37, m_, .52, crags, 'crags'); cm, cv = KL.cloud_mat('rcloud', (.17, .050, .030), (1., .14, .035), .10); KL.clouds('cave', cm, (26, 9.5), (0, -8.2), (700, 300), -.60, .55, .9, 9, name='sea'); sl = lamp('SUN', (0, 0, 9), (0, 0, 0), 2.5, (.44, .56, 1.), 6.); sl.rotation_euler = V((-.35, .10, .9)).to_track_quat('Z', 'Y').to_euler(); warm = lamp('POINT', (0, -2.6, z0 + .2), (0, 0, 0), 60, (1., .20, .07), .3); shl = lamp('AREA', (0, -3., 12.5), (0, 1.5, 5.), 260, (.55, .60, 1.), 4.); C.sun.data.energy = 0; C.up.data.color = (1., .16, .06); C.up.data.energy = 26
    EM = KL.Embers('cave', 700, (1., .40, .08), 8., 'sparks'); er = np.random.RandomState(15).rand(700, 7); sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .40; fg, fk = KL.fog_box('haze', (0, -5.5, .75), (18, 24.4, 2.3), (1., .40, .22), .05, 'cave', .6, (.0, 1.8)); ee.volumetric_end = 30; FX = [C]; HB, hbv, hbt = furnace(1.3)
    def sky(t, k=1., hp=0.):
        SV.light(t, 1.); SV.ganga(t, 1.); hbt.default_value = t; K = SV.K; K['vein'].default_value = .7 + 2 * hp; K['low'].default_value = .40; K['rim'].default_value = 2.4 + 3. * hp; SV.lk.default_value = .75 + hp; SV.gk.default_value = .8; K['wash'].default_value = .55 * hp; GA.rotation_euler = (0, -.035 * t, 0); gav.default_value = 1.5 + 1. * hp; SA.rotation_euler = (.1, .12, t * .05); BK['T'].default_value = t; BK['F'].default_value = .5
        c = np.array(CAM.location); e = er; life = 2.2 + 2.2 * e[:, 0]; ph = t / life + e[:, 1]; u = ph - np.floor(ph); sd = np.floor(ph); s = np.where(e[:, 2] > .5, 1., -1.); x = s * (1.2 + 3.6 * e[:, 3]) + .5 * np.sin(sd * 3.1 + e[:, 0] * 9); vx = .45 * np.sin(e[:, 5] * 20) + .15 * s; vz = .55 + .9 * e[:, 6]; Pq = np.stack([x + vx * u * life, -7.4 + 4.6 * e[:, 4], -.1 + vz * u * life], -1); Dv = np.stack([vx, 0 * vx, vz], -1) * .045; EM.put(Pq, Dv, .0030 * np.sin(np.pi * u) ** .7 * (.35 + e[:, 6]) * k, c)
if SH == 's7': C.up.location = (0, -2.9, -1.3); C.up.rotation_euler = (V((0, -1.4, 2.6)) - V((0, -2.9, -1.3))).to_track_quat('-Z', 'Y').to_euler(); C.up.data.energy = 60      # under the ground: it lights the rock above and leaves no edge on the snow
if SH == 's6':
    def frame(t):
        a = act(t); hp = pulse(t, 32.02, .06, .4); st = 1 - math.exp(-max(0, t - 26.) * 3.); p = key(t, [(26.00, (0, -4.9, .84)), (26.9, (0, -6.2, .80)), (27.7, (0, -8.6, 1.0)), (28.7, (0, -11.6, 1.9)), (30.0, (.04, -13.7, 2.4)), (32.15, (.10, -14.1, 2.5))]); at = key(t, [(26.00, (0, 0, .92)), (26.9, (0, 0, .98)), (27.7, (0, 0, 1.6)), (28.7, (0, 0, 3.1)), (30.0, (0, 0, 3.72)), (32.15, (0, 0, 3.80))]); s = .02 * pulse(t, 26, .05, .5) + .05 * hp; tl_ = key(t, [(27.0, 1.), (30.0, 0.)]); lens = key(t, [(26, 39), (28.7, 45), (30, 50), (32.15, 50)]); at2 = (at[0], at[1], p[2] + (at[2] - p[2]) * tl_); dist = abs(p[1]); shift = (at[2] - at2[2]) / dist * lens / 36.; m = look((p[0] + s * wob(t, 8), p[1], p[2] + s * wob(t, 10, 1)), at2, lens, shift=shift)
        C.step(t, a, m, red=key(t, [(26, 15), (28, 12), (30, 13), (32, 15)]), reach=5., blue=3., breach=9., vein=1.5, rim=key(t, [(27.4, 1.2), (29.5, 2.8)]), fire=1.3, fall=(.85, 25.9, .8), lava=8., lavaR=2.6, smoke=dust('burst', 25.80, (.95, .26, .09), 1.1, .46) if t < 28.6 else dust('hang', 0, (.95, .26, .10), .8, .20))
        sky(t, key(t, [(27.4, .3), (28.6, 1.)]), hp); BK['k'].default_value = 3.4 + 12 * hp; BK['R'].default_value = 9.; CK.default_value = key(t, [(27.2, .5), (28.8, 9.), (32, 11.)]) * (.85 + .15 * wob(t, 1.1)); warm.data.energy = 80 * (.9 + .1 * wob(t, 3.)); [setattr(l.data, 'energy', 34) for l in C.back]; C.key.data.energy = 10; u = max(0, t - 32.02); ring.hide_render = u <= 0; ring.scale = (.2 + 14 * u,) * 3; rk.default_value = 4 * math.exp(-u * 4); fk.default_value = .045; cv.default_value = .16; POST.set(key(t, [(26, .2), (27.6, .05), (29, .20), (32, .2)]) + .7 * hp, .60 + .3 * hp)
if SH == 's7':
    def frame(t):
        a = act(t); hp = pulse(t, 32.10, .02, .45); bl = pulse(t, 35.50, .08, .55); p = key(t, [(32.15, (0, -5.2, .78)), (33.4, (0, -4.4, .78)), (34.9, (0, -2.9, .84)), (35.5, (0, -2.75, .86)), (36.2, (0, -3.3, 1.0)), (37.2, (0, -7.8, 2.0)), (38.3, (0, -12.0, 2.4)), (39.4, (0, -13.8, 2.5)), (40.5, (0, -14.1, 2.5))]); at = key(t, [(32.15, (0, 0, .72)), (33.4, (0, 0, .76)), (34.9, (0, 0, .86)), (35.5, (0, 0, .88)), (36.2, (0, 0, 1.25)), (37.2, (0, 0, 2.7)), (38.3, (0, 0, 3.65)), (39.4, (0, 0, 3.80)), (40.5, (0, 0, 3.82))]); s = .012 + .03 * hp + .035 * bl; s *= key(t, [(36.5, 1.), (38.5, .15)]); tl_ = key(t, [(35.6, 1.), (38.6, 0.)]); lens = key(t, [(32.15, 39), (36.2, 39), (38.3, 48), (39.4, 50)]); at2 = (0, 0, p[2] + (at[2] - p[2]) * tl_); shift = (at[2] - at2[2]) / abs(p[1]) * lens / 36.; m = look((p[0] + s * wob(t, 8), p[1], p[2] + s * wob(t, 10, 1)), at2, lens, shift=shift)
        C.step(t, a, m, red=key(t, [(32.2, 7), (34.8, 10), (35.45, 13), (37, 13), (40, 10)]) + 18 * bl, reach=5., blue=key(t, [(32.2, 6), (35, 4), (40, 3)]), breach=9., vein=key(t, [(32.2, 1.1), (35, 1.4), (38, 1.5)]) + 2.2 * bl, rim=1.1 + 1. * bl + key(t, [(37., 0.), (38.8, 1.7)]), fire=1.3, fall=(key(t, [(32.2, 1.), (34, .5), (35.5, 1.), (39, .6)]), 32.0, .9), lava=key(t, [(32.2, 7.), (35.5, 9.), (40, 8.)]), lavaR=2.8, smoke=dust('burst', 32.05, (.90, .18, .07), 1.2, .46) if t < 34.6 else dust('hang', 0, (.95, .24, .09), key(t, [(34.6, 0.), (35.6, .8)]), .20))
        sky(t, key(t, [(35.8, .2), (37.6, 1.)]), 0.); BK['k'].default_value = 3.6; BK['R'].default_value = 9.; CK.default_value = 10. * (.85 + .15 * wob(t, 1.1)) * key(t, [(35.8, .2), (37.5, 1.)]); warm.data.energy = 80 * key(t, [(32.2, .25), (35.5, .4), (37.5, 1.)]); [setattr(l.data, 'energy', 36) for l in C.back]; C.key.data.energy = 11 + 14 * bl; ring.hide_render = True; fk.default_value = .05; cv.default_value = .16; POST.set(key(t, [(32.15, .6), (32.6, .1), (35.4, .15), (38, .20), (40.05, .15), (40.35, -4.), (40.46, -12.)]) + .55 * bl, .56 + .3 * bl)


[setattr(bpy.data.collections[c], 'hide_render', True) for c in A.get('hide', '').split(',') if c]; [setattr(o, 'visible_shadow', False) for o in (core.COLL['sky'].all_objects if SH in ('s6', 's7') else [SV.strand, SV.gan] if SH == 's4' else [])]; PT = [0., 0]
@bpy.app.handlers.persistent
def _h(scene, *_): t_ = time.time(); frame((scene.frame_current_final - 1) / 24.); PT[0] += time.time() - t_; PT[1] += 1
bpy.app.handlers.frame_change_pre.append(_h); OUT = os.path.join(core.ROOT, A.get('out', 'out/kailash/plates')); os.makedirs(OUT, exist_ok=True); tt = time.time()
MB = dict(s1=[], s2=[(6.7, 7.4)], s3=[(7.4, 10.), (12., 13.8)], s4=[(15.4, 18.9)], s5=[(19.9, 21.), (21.3, 23.), (25., 26.)], s6=[(26., 29.4), (31.95, 32.15)], s7=[(32.15, 32.8), (35.3, 39.)])[SH]
if 'x' in A: exec(open(A['x']).read())      # a test hook
def go(f, fn): sc.render.use_motion_blur = any(a <= (f - 1) / 24. <= b for a, b in MB) and 'nomb' not in A; sc.frame_set(f); sc.render.filepath = fn; bpy.ops.render.render(write_still=True)
if 'stills' in A:
    for t in [float(x) for x in A['stills'].split(',')]: go(int(round(t * 24)) + 1, os.path.join(OUT, '%s_%05.2f.jpg' % (SH, t))); print('DBG still %.2f  %.1fs  posing %.1fs in %d calls' % (t, time.time() - tt, *PT), flush=True)
elif 'frames' in A:
    a_, b_ = (float(x) for x in A['frames'].split(':')) if ':' in A['frames'] else (T0, T1); fs = [f for f in range(int(round(a_ * 24)) + 1, int(round(b_ * 24)) + 1, int(A.get('step', 1)))]; pre = 'x' if SH == 's4' else 'p'
    if 'part' in A: i_, n_ = (int(x) for x in A['part'].split('/')); fs = fs[i_::n_]
    for k_, f in enumerate(fs):
        fn = os.path.join(OUT, '%s%05d.jpg' % ('q' if SH == 's5' and f - 1 < 468 else 'p' if SH != 's4' or f - 1 < 460 else 'x', f - 1))
        if os.path.exists(fn) and 'force' not in A: continue
        go(f, fn)
        if k_ % 24 == 0: print('DBG frame %d  %.2f s/frame' % (f, (time.time() - tt) / (k_ + 1)), flush=True)
print('RENDER DONE %.1fs' % (time.time() - tt))
