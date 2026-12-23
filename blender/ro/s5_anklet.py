# Shot 5, 6.5 s (+ .55 s under shot 6), KISHKINDHA. Sita's anklet rolls over the rock of Rishyamuka, falls over, rings, lies still. One tear lands on it.
# Where the tear landed the gold begins to glow; the glow runs round the hoop both ways as it lifts off the rock and turns, the bells draw in, and it is Ram's ring.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
import toss
END = 6.5; sc = begin(END); rnd = random.Random(5); rs = np.random.RandomState(5)
from mathutils import noise
G = M.gold('gold'); g = 's5'
def hz(x, y):   # the rock: a flat shelf where the anklet lies, broken ground round it
    d = math.hypot(x, y * 1.1); k = ss(d, .9, 3.2); return k * (.55 * noise.fractal(V((x * .33, y * .33, 3.)), .9, 2.1, 5) + .12 * abs(noise.noise(V((x * 1.1, y * 1.1, 7.)))) + .10 * max(0, y - 2)) + .012 * noise.noise(V((x * 4, y * 4, 0))) - .0
bm = bmesh.new(); n = 220; sx, sy = 9., 14.; vs = [[bm.verts.new((a, b, hz(a, b))) for b in [(-.3 + 1.0 * j / n) * sy for j in range(n + 1)]] for a in [(i / n - .5) * 2 * sx for i in range(n + 1)]]
for i in range(n):
    for j in range(n): bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
rock = mats.pbr_mat('rock', 'Rock030', .22, (.50, .46, .43), .9, 1.6); nt = NT(rock); c0 = nt.p.inputs['Base Color'].links[0].from_socket; tc = nt('TexCoord').outputs['Object']; z = nt('TexNoise', Scale=1.4, Detail=9., Vector=tc)
nt.l(nt.mix(nt.rng(z.outputs[0], .52, .64, 0., .85), c0, (.055, .070, .018)), nt.p.inputs['Base Color'])
wet = nt('Value'); wet.outputs[0].default_value = 0; ln = nt('VectorMath', {'operation': 'LENGTH'}); 
M.link_smooth('rock', bm, rock, g)
# ---- grass, in tufts, thinner on the shelf; dry flowers and leaves
def blades(name, n, spread, h, w, seed, dens):
    r = np.random.RandomState(seed); P = []
    while len(P) < n:
        cx, cy = r.uniform(-7, 7), r.uniform(-3.2, 9.3); d = math.hypot(cx, cy)
        if d < 1.05 or r.rand() > dens(d, cx, cy): continue
        for _ in range(r.randint(8, 26)): a, q = r.rand() * 6.28, abs(r.randn()) * spread; x, y = cx + q * math.cos(a), cy + q * math.sin(a); P.append((x, y, hz(x, y) - .03, a, q))
    P = np.array(P[:n]); k = 7; u = np.linspace(0, 1, k); vs_ = np.array([(sgn * .5 * (1 - q ** 1.6) , 0, q) for q in u for sgn in (-1, 1)], np.float32); fs = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k - 1)]
    H = h * r.uniform(.45, 1.15, n); W_ = w * r.uniform(.6, 1.3, n); lean = r.uniform(.15, .9, n); C0 = np.array([(.050, .085, .016), (.10, .125, .025), (.20, .17, .05), (.030, .060, .014)])[r.choice(4, n, p=[.4, .3, .15, .15])] * r.uniform(.7, 1.3, (n, 1))
    S = M.Swarm(name, vs_, fs, n, M.col_mat(name, .5, .25, noise=.1), g, C0); az = P[:, 3] + r.normal(0, .5, n); q = vs_[None, :, 2]
    def f(t):
        sw = .10 * np.sin(t * 1.7 + P[:, 0] * .6 + P[:, 1] * .4) + .04 * np.sin(t * 4.1 + P[:, 0] * 2.); b = (lean + sw)[:, None] * q ** 1.8
        X = np.empty((n, len(vs_), 3), np.float32); ca, sa = np.cos(az)[:, None], np.sin(az)[:, None]; hx = vs_[None, :, 0] * W_[:, None]; r_ = b * H[:, None] * .7; X[..., 0] = P[:, None, 0] + ca * r_ - sa * hx; X[..., 1] = P[:, None, 1] + sa * r_ + ca * hx; X[..., 2] = P[:, None, 2] + H[:, None] * q * (1 - .28 * b)
        S.obj.data.vertices.foreach_set('co', X.ravel()); S.obj.data.update()
    return f
GF = [blades('grassA', 15000, .16, .95, .035, 1, lambda d, x, y: min(1, (d - .8) * .6) * (1 if y > -.2 else .35)), blades('grassB', 5000, .10, .38, .024, 2, lambda d, x, y: .9), blades('grassC', 160, .5, 1.5, .05, 9, lambda d, x, y: 1 if (y < -1.6 and abs(x) > .75) else 0)]
LM = M.leaf_mat('leaf', [(.20, .105, .03), (.13, .055, .02), (.07, .08, .02), (.26, .16, .05)], .5, .5); LV = [M.leaf_mesh(k, LM, 1.1, .20) for k in range(6)]
for k in range(44):
    x, y = rnd.uniform(-4, 4), rnd.uniform(-2.4, 6)
    if math.hypot(x, y) > .95: M.put(LV[k % 6], (x, y, hz(x, y) + .05), (rnd.uniform(-.25, .25), rnd.uniform(-.25, .25), rnd.random() * 6.3), rnd.uniform(.5, 1.1), g)
pb = [mats.pbr_mat('peb%d' % i, 'Rock030', .9, c, .9, 1.) for i, c in enumerate([(.55, .50, .46), (.34, .32, .32)])]
for k in range(70):
    a, d = rnd.random() * 6.3, rnd.uniform(.75, 4); x, y = d * math.cos(a), d * math.sin(a); s = rnd.uniform(.02, .10) * (1 + .4 * (d > 1.5)); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=s)
    for q in bm.verts: q.co *= 1 + .5 * noise.noise(q.co / s * .9 + V((k, 0, 0)))
    o = M.link_smooth('peb', bm, pb[k % 2], g); o.location = (x, y, hz(x, y) + s * .3); o.scale = (1.2, 1, .7)
# ---- the anklet: rolls in on its rim, tips, spins down like a coin, lies still; a tear makes it shiver
an = M.nupura('an', g, G); RIM = .60; an.rotation_mode = 'QUATERNION'; T1, T2, T3 = 1.55, 3.0, 4.55
from mathutils import Quaternion as Qt
def pose(t):
    if t < T1:      # rolling along +x towards the middle, leaning a little, bouncing over the rough
        q = max(0, t - .12) / (T1 - .12); x = -2.5 * (1 - q) ** 1.25; y = .9 * (1 - q) ** 1.6 + .05; lean = .12 * math.sin(t * 7) + .25 * q ** 4; roll = x / RIM; z = max(hz(x, y), 0) + RIM * math.cos(lean) + (1.15 * (1 - (t / .34) ** 2) if t < .34 else .26 * 4 * ((t - .34) / .34) * (1 - (t - .34) / .34) if t < .68 else .05 * abs(math.sin((t - .68) * 9)) * (1 - q))   # it drops out of the sky, bounces, rolls
        yaw = -.32 * math.sin(math.pi * q); R = Qt((0, 0, 1), yaw) @ Qt((1, 0, 0), lean) @ Qt((0, 1, 0), roll); return V((x, y, z)), R
    # an Euler disc: the lean goes to flat while the lean's direction races round
    q = min(1, (t - T1) / (T2 - T1)); th = (math.pi / 2 - .25) * (1 - q) ** .85; ph = 2.6 * q ** .8 * (1 + 2.6 * q ** 3) * 2.2; hit = math.exp(-(t - T3) * 7) * math.sin((t - T3) * 46) * .022 if t > T3 else 0
    th += hit; ax = V((math.cos(ph), math.sin(ph), 0)); flat = Qt((1, 0, 0), math.pi / 2); R = Qt(ax, -th) @ Qt((0, 0, 1), .8 * q) @ flat; z = .075 + RIM * math.sin(abs(th)); return V((.0 + .05 * q, .05 * (1 - q), z)), R
# after the tear: it tips up about the tear's side, rises turning, hangs at the top and starts to fall (toss.py: shot 6 goes on from there)
TL = 5.0; RS = M.signet('sig', g, G); SG, SP_, ST_ = RS; SG.rotation_mode = 'QUATERNION'
def lift(t):
    tau = t - END; tip = ss(t, TL, 5.95); rx, ry = toss.wobble(tau); p0, _ = pose(TL); up = .60 * math.sin(math.pi / 2 * tip); rise = ss(t, TL + .12, END); q = min(1, max(0, (t - TL - .12) / (END - TL - .12))); H_ = toss.TOP - p0.z - .60; z = p0.z + up + H_ * (3 * q * q - 2 * q ** 3) + toss.VZ * (END - TL - .12) * (q ** 3 - q * q) if tau < 0 else toss.height(tau)
    return V((p0.x * (1 - rise), p0.y * (1 - rise), z)), Euler((-math.pi / 2 * (1 - tip) + rx, ry, toss.spin(tau))).to_quaternion()
CQ = lift(TL)[1].inverted() @ pose(TL)[1]; TEND = END + .6
for f in range(0, int(TEND * FPS) + 2):
    t = f / FPS
    if t <= TL: p, R = pose(t)
    else: p, Q_ = lift(t); R = Q_ @ CQ; K(SG, 'location', t, p, 'LINEAR'); K(SG, 'rotation_quaternion', t, Q_, 'LINEAR')
    K(an, 'location', t, p, 'LINEAR'); K(an, 'rotation_quaternion', t, R, 'LINEAR')
# ---- anklet -> ring: every part draws in to the hoop's middle line, or grows out of it, as the glow passes
nt = NT(G); at = nt('Attribute'); at.attribute_name = 'hot'; nt.p.inputs['Emission Color'].default_value = (1, .42, .025, 1); nt.l(nt.m('MULTIPLY', at.outputs['Fac'], 1.25), nt.p.inputs['Emission Strength'])
CM_ = CQ.to_matrix(); CI = np.array(CM_)   # anklet frame -> ring frame
def around(P): return np.arccos(np.clip(-P[:, 2] / (np.hypot(P[:, 0], P[:, 2]) + 1e-9), -1, 1)) / math.pi   # 0 where the tear fell, 1 at the plate
TW, DW = 5.14, .86
def wave(th, t, d=0.): t0 = TW + DW * th; w = np.clip((t - t0 - d) / .20, 0, 1); return w * w * (3 - 2 * w), np.exp(-((t - t0 - .07) / .085) ** 2)
MS = []; OS = []
for o in list(an.children): 
    if o.type == 'MESH' and o.matrix_basis == Matrix.Identity(4) and 'gem' not in o.name and 'st' not in o.name[2:4]: MS.append((o, 0))
    else: OS.append((o, o.location.copy(), o.scale.copy(), float(around((CI @ np.array(o.location))[None])[0])))
for o in SP_: MS.append((o, 1))
MD = []
for o, kind in MS:
    n = len(o.data.vertices); c = np.zeros(n * 3, np.float32); o.data.vertices.foreach_get('co', c); c = c.reshape(-1, 3); q = np.hypot(c[:, 0], c[:, 2]); mid = np.stack([c[:, 0] / q * .468, 0 * q, c[:, 2] / q * .468], -1); o.data.attributes.new('hot', 'FLOAT', 'POINT'); MD.append((o, kind, c, mid, around(c @ CI.T if kind == 0 else c)))
print('MORPH', len(MS), 'meshes', len(OS), 'stones'); SHO = [None]
def morph(t):
    on = t > TL
    for o in SP_ + [q for q in ST_.children]: o.hide_render = not on
    if not on and SHO[0] == 'off': return
    SHO[0] = 'on' if on else 'off'
    for o, kind, c, mid, th in MD:
        w, h = wave(th, t, -.07 if kind else .06)
        if not on: w, h = 0 * w, 0 * h
        k = (w if kind else 1 - w)[:, None]; o.data.vertices.foreach_set('co', (mid + (c - mid) * k).astype(np.float32).ravel()); o.data.attributes['hot'].data.foreach_set('value', h.astype(np.float32)); o.data.update()
    for o, l, s0, th in OS: w = float(wave(np.array([th]), t, .06)[0][0]) if on else 0.; o.scale = s0 * max(.001, 1 - w); o.location = l * (1 - .06 * w); o.hide_render = w > .995
    q = max(0., t - (TW + DW - .10)); s1 = max(.001, ss(q, 0, .30) * (1 + .16 * math.sin(q * 14) * math.exp(-q * 6))); ST_.scale = (s1,) * 3; ST_.location = (0, 0, .47 * (1 - s1))
    TLT.data.energy = 14 * ss(t, TW - .1, TW + .15) * (1 - ss(t, TW + DW, TW + DW + .35)) if on else 0
    SPK.obj.hide_render = not on
    if on:
        b = TW + DW * np.abs(sk[:, 0] * 2 - 1); d = t - b; a_ = (sk[:, 0]) * 2 * np.pi - np.pi / 2; live = (d > 0) & (d < sk[:, 5]); P0 = []
        for i in range(len(sk)): p, Q_ = lift(max(TL, min(b[i], t))); P0.append((p + Q_ @ V((.52 * math.cos(a_[i]), 0, .52 * math.sin(a_[i]))))[:] + (Q_ @ V((math.cos(a_[i]), sk[i, 6], math.sin(a_[i]))))[:])
        P0 = np.array(P0); d = np.clip(d, 0, 2)[:, None]; X = P0[:, :3] + P0[:, 3:] * d * (.35 + .9 * sk[:, 1:2]) + np.array([0, 0, .30]) * d - np.array([0, 0, .9]) * d * d
        SPK.put(np.where(live[:, None], X, -50.), np.zeros((len(sk), 3)), (.004 + .008 * sk[:, 4] ** 2) * np.clip((sk[:, 5] - d[:, 0]) / .3, 0, 1))
sk = np.random.RandomState(12).rand(150, 7); sk[:, 5] = .35 + .6 * sk[:, 5]; sk[:, 6] = sk[:, 6] * 1.6 - .8; SPK = M.Swarm('spk', *M.ico(1., 1), 150, mats.emit_mat('spk', (1, .62, .22), 14), g, shadow=False)
TLT = core.point_light('tearglow', (0, 0, 0), 0, (1, .55, .2), .12, g); TLT.parent = SG
# ---- the tear
wt = mats.principled('water', (1, 1, 1), .02); p = wt.node_tree.nodes['Principled BSDF']; p.inputs['Transmission Weight'].default_value = 1; p.inputs['IOR'].default_value = 1.33; wt.use_raytrace_refraction = True
HIT = V((.05, -.50, .15)); dv, df = M.ico(1., 3); dv = dv.copy(); up = np.clip(dv[:, 2], 0, 1); dv[:, :2] *= (1 - .45 * up ** 1.5)[:, None]; dv[:, 2] *= 1 + .35 * up
tear = M.Swarm('tear', dv, df, 1, wt, g); crown = M.Swarm('crown', *M.ico(1., 2), 34, wt, g); cr = rs.rand(34, 5)
bead = M.Swarm('bead', *M.ico(1., 3), 9, wt, g); bp = np.array([(.05 + .02 * math.cos(k * 2.1) * (k > 0) * 3, -.50 + .09 * math.sin(k * 1.7) * (k > 0) - (.12 if k > 5 else 0), .155 if k < 6 else .012) for k in range(9)]); bs = np.array([.046, .018, .013, .016, .011, .014, .020, .012, .016])
def water(t):
    q = T3 - t; tear.put([HIT + V((0, 0, .5 * 22 * q * q))] if 0 <= q < .62 else [(0, 0, -50)], [(0, 0, 0)], .075)
    d = t - T3
    if 0 < d < .55: a = cr[:, 0] * 6.28; v = .5 + .9 * cr[:, 1]; crown.put(np.stack([HIT.x + np.cos(a) * v * d, HIT.y + np.sin(a) * v * d, HIT.z + (1.6 + 1.2 * cr[:, 2]) * d - 5.5 * d * d], -1), np.zeros((34, 3)), .006 + .012 * cr[:, 3] ** 2)
    else: crown.put(np.full((34, 3), -50.), np.zeros((34, 3)))
    bead.put(bp if d > .04 else np.full((9, 3), -50.), np.zeros((9, 3)), np.stack([bs * 1.15, bs * 1.15, bs * .75], -1) * min(1, max(.01, d / .08)))
    if t > TL and d > .04:   # the drops on it ride up and sink into the glow
        p1, Q1 = lift(TL); p, Q_ = lift(t); X = np.array([(p + Q_ @ (Q1.inverted() @ (V(b.tolist()) - p1)))[:] if k < 6 else b for k, b in enumerate(bp)]); z_ = np.where(np.arange(9) < 6, 1 - ss(t, TL + .05, TL + .35), 1.)[:, None]; bead.put(X, np.zeros((9, 3)), np.stack([bs * 1.15, bs * 1.15, bs * .75], -1) * np.maximum(z_, .001))
    [f(t) for f in GF]; morph(t)
on_frame(water); water(0)
# ---- light: last sun behind the grass, blue shade over the rock
bg, mp = M.hdri('kloppenheim_06_puresky', .42, float(A.get('rot', 0))); sun = core.Sun(1.5); sun(0, 158, 19, 6.5, col=(1, .62, .32)); sun.data.angle = .03
kl = M.area('key', (-3, -2.6, 3.4), (0, 0, 0), 2, 150, (.72, .84, 1), g); gl = M.area('glint', (1.6, 1.8, 2.2), (0, 0, 0), .6, 90, (1, .75, .45), g); tl = M.area('tearlight', (.3, .9, .6), HIT, .3, 22, (.85, .93, 1), g)
hill = bmesh.new(); hv = [[hill.verts.new((x * 4, 60 + y * 3 + 8 * noise.noise(V((x * .3, y * .2, 1))), -6 + 13 * ss(y, 0, 6) * (.6 + .8 * noise.noise(V((x * .17 + 4, 0, 2)))))) for y in range(8)] for x in range(-14, 15)]
for a, b in zip(hv, hv[1:]):
    for j in range(7): hill.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
M.link_smooth('hill', hill, mats.principled('hill', (.06, .075, .10), 1.), g)
cam = core.Cam(50, .2, 400)
P0, P1, P2 = pose(0)[0], pose(.34)[0], pose(.80)[0]; cam(0, P0 + V((0, -3.87, 0)), P0, focus=3.87, fstop=.22, interp='LINEAR'); cam(.34, P1 + V((.15, -4.0, .42)), P1 + V((.05, 0, .25)), focus=4.0, fstop=.22); cam(.80, P2 + V((.35, -4.1, .55)), P2 + V((.15, 0, .05)), focus=4.1, fstop=.22); cam(T1, (.3, -4.1, 1.45), (0, .05, .52), focus=4.2, fstop=.20); cam(T2, (.1, -3.2, 2.1), (.03, -.02, .15), focus=3.55, fstop=.18); cam(T3 - .45, (.05, -1.72, 1.02), (.05, -.42, .24), focus=1.50, fstop=.24); cam(T3 + .75, (.05, -1.62, 1.0), (.05, -.42, .20), focus=1.41, fstop=.24)
cam(END - fr, (.05, -.30, 3.30), (.05, -.02, .07), focus=3.22, fstop=.2); cam(END, (.05, -.30, 3.30), (.05, -.02, .07), focus=3.22, fstop=.2)
# the day sinks as it rises, and shot 6's lights (same places, same world) come up on it
CC = (0, 0, .6); G2 = [(M.area('soft', (-3.2, -1.5, 3.2), CC, 2.4, 0, (.55, .72, 1), g), 95), (M.area('back', (2.4, 3.4, 2.4), CC, 1.4, 0, (.75, .85, 1), g), 150), (M.area('warm', (1.9, 1.4, 1.1), CC, 1.2, 0, (1, .42, .12), g), 40)]
for o, e in G2: K(o.data, 'energy', 5.3, 0., 'SINE'); K(o.data, 'energy', 6.4, e)
for o, e, x in ((kl, 150, 10), (gl, 90, 10), (tl, 22, 0)): K(o.data, 'energy', 5.3, e, 'SINE'); K(o.data, 'energy', 6.4, x)
K(sun.data, 'energy', 5.2, 6.5, 'SINE'); K(sun.data, 'energy', 6.5, 1.6); BGS = bg if hasattr(bg, 'inputs') else None
if BGS: v_ = BGS.inputs[1].default_value; K(BGS.inputs[1], 'default_value', 5.2, v_, 'SINE'); K(BGS.inputs[1], 'default_value', 6.55, v_ * float(A.get('dusk', .22)))
moon = core.Sun(1.2); moon(0, 38, 58, 0., col=(.55, .70, 1.)); K(moon.data, 'energy', 5.4, 0., 'SINE'); K(moon.data, 'energy', 6.5, 3.4)
# the camera: as before up to TL (frame for frame), then it goes up with the ring and joins shot 6's own move
def curves(idd): return {(c.data_path, c.array_index): c for c in core.fcurves_of(idd.animation_data.action)}
co, ct, cd = curves(cam.obj), curves(cam.tgt), curves(cam.data); FN = [k for k in cd if 'focus_distance' in k[0]][0]; SN = [k for k in cd if 'fstop' in k[0]][0]
OLD = [(V([co[('location', i)].evaluate(f) for i in range(3)]), V([ct[('location', i)].evaluate(f) for i in range(3)]), cd[FN].evaluate(f), cd[SN].evaluate(f)) for f in range(1, F(T3 + .75) + 1)]
for i in range(int(TEND * FPS) + 2):
    t = i / FPS; p, a, fo, fs = OLD[min(i, len(OLD) - 1)]
    if t > TL:
        c = lift(t)[0]; e = ss(t, TL, 6.15); e2 = ss(t, TL, 5.75); p6, a6, f6 = toss.cam(t - END)
        if t < END: c = c.lerp(V((0, 0, toss.TOP)), ss(t, 5.6, 6.35)); p6, a6 = c + V((0, -2.85, .10 * (1 - ss(t, 5.8, END)))), c
        p = p.lerp(V(p6), e); a = a.lerp(V(a6), e2); fo = fo + (f6 - fo) * e; fs = fs + (.16 - fs) * e
    cam(t, p, a, focus=fo, fstop=fs, interp='LINEAR')
core.run('out/ro/s5', END, cam)
