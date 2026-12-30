# blender/tilak.py: "The FINGER you use for TILAK decides what you GET." (ad 165). Every shot is its own small Blender scene, built only when it is
# asked for (tools/tilak_render.sh). Times are reel seconds. The hand is rk/hand.py.
#   blender -b --factory-startup -P blender/tilak.py -- --shot=s01 --mid=0/.5/.95 --pct=35 --out=out/tilak_bl/s01
import os, sys, math, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
from rk import core, mats, people, macro as M, hand, mandir, lamps, yagna, vishwarupa, dwarka as DW, lotus_lake as LL
from rk.core import FPS, A, F, box, lathe, coll
V = Vector; D2R = math.pi / 180; SHOTS = {}; PTS = {}; TL = core.load_tl('out/tilak_bl/tl.json'); cam = None
def shot(name, t0, t1):
    def d(fn): SHOTS[name] = (t0, t1, fn); return fn
    return d
ss = lambda x: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., x)))
def kf(t, keys):
    """Eased values through [(t, v), ...]; v a number or a tuple."""
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t < b: u = ss((t - a) / max(1e-6, b - a)); return tuple(x + (y - x) * u for x, y in zip(va, vb)) if isinstance(va, tuple) else va + (vb - va) * u
    return keys[-1][1]
frames = lambda fn: (people.on_frame(fn), fn(0.))
FOUR = ('Thumb', 'Index', 'Middle', 'Ring')
def track_tips(h): [PTS.__setitem__(f.lower(), (lambda f: lambda t: h.tip(f))(f)) for f in FOUR]
def backdrop(col, y=1.1, glow=(.30, .10, .03), at=(0, 1.35)):
    """A dark plaster wall with one soft pool of light behind the hand."""
    m = mats.pbr_mat('bd', 'PaintedPlaster017', .8, col, 1., .7); o = box('bd', (0, y, 1.4), (6, .1, 6), m, 'set', part=False); return o


# 1 · the hook: one hand, four fingertips dipped in clay
OPEN = dict(f=(-.02, .02, 1), p=(0, -1, .02), curl=(.10, .05, .10, .20), spread=.085, thumb=(.10, .0))
def hero(h, t, w=(-.012, 0, 1.33), sway=1.):
    a = math.sin(t * 1.5) * .012 * sway; k = OPEN | dict(f=(-.02 + a, .02, 1), curl=tuple(c + .018 * math.sin(t * 1.9 + i) for i, c in enumerate(OPEN['curl']))); h.pose(V(w) + V((0, 0, .002 * math.sin(t * 1.3))), elbow=(w[0] + .035, w[1] + .09, w[2] - .3), **k)
def hero_light(): M.area('key', (-.55, -.70, 1.85), (0, 0, 1.42), .35, 12, (1, .88, .74)); M.area('fill', (.75, -.8, 1.2), (0, 0, 1.4), .8, 3.4, (.70, .80, 1.)); M.area('rim', (.50, .55, 1.75), (0, 0, 1.42), .3, 13, (1, .72, .42)); M.area('rim2', (-.55, .5, 1.3), (0, 0, 1.40), .3, 7, (.45, .74, 1.)); M.spot('wall', (0, -.2, .5), (0, 1.1, 1.52), 42, (1, .60, .26), 40, 1., .1)
@shot('s01', 0, TL['S2'])
def s01(t0, t1):
    core.expo(0, .25); M.world([(0, (.010, .012, .018)), (1, (.012, .016, .026))], 1.); backdrop((.05, .30, .34)); hero_light(); h = hand.Hand(paste=FOUR)
    frames(lambda t: hero(h, t)); track_tips(h)
    cam(t0, (0, -.66, 1.40), (.012, 0, 1.365), lens=50, fstop=5.6, focus=.655); cam(t1 - 1 / FPS, (0, -.59, 1.41), (.012, 0, 1.375), lens=50, focus=.585)


# 2 · look at your own hand: from your eyes, the four fingers light up one by one
def glint(name, col=(1, .70, .24)):
    """A soft round glow that sits on a fingertip: returns put(at, k)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; q = M.NT(m, True); d = q('VectorMath', {'operation': 'LENGTH'}); q.l(q('TexCoord').outputs['Object'], d.inputs[0]); f = q.m('POWER', q.m('SUBTRACT', 1., d.outputs['Value'], clamp=True), 2.4); k = q('Value'); k.outputs[0].default_value = 0.
    e = q('Emission', Color=(*col, 1)); q.l(q.m('MULTIPLY', q.m('MULTIPLY', f, k.outputs[0]), 1.5), e.inputs['Strength']); ad = q('AddShader'); q.l(q('BsdfTransparent').outputs[0], ad.inputs[0]); q.l(e.outputs[0], ad.inputs[1]); q.l(ad.outputs[0], q('OutputMaterial').inputs[0]); m.surface_render_method = 'BLENDED'
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=48, radius=1.); o = core.obj_from_bm(name, bm, m, 'glint'); o.visible_shadow = False
    L = core.point_light(name + 'L', (0, 0, 0), 0., col, .01, 'glint')
    def put(at, v, r=.026, away=.012):
        c = core.sc.camera.matrix_world.translation; d_ = (c - V(at)).normalized(); o.matrix_world = Matrix.Translation(V(at) + d_ * away) @ d_.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((r, r, r, 1)); k.outputs[0].default_value = v; L.location = V(at) + d_ * .03; L.data.energy = v * .10
    return put
@shot('s02', TL['S2'], TL['S3'])
def s02(t0, t1):
    core.expo(0, .30); M.world([(0, (.05, .045, .04)), (1, (.10, .10, .11))], 1.); W = mats.pbr_mat('court', 'Tiles144', .9, (.60, .38, .22), .9, .8); box('fl', (0, 6, .0), (16, 16, .1), W, 'set', part=False); mandir.petals_on(170, (-1.1, 1.1, .5, 2.8), .056, size=.05)
    S = core.Sun(angle=1.4); S(0, -40, 42, 4.2, col=(1, .84, .62)); M.area('fill', (.5, -.5, 1.7), (0, .3, 1.2), .6, 3.6, (.75, .84, 1.)); h = hand.Hand(paste=FOUR); G = {f: glint('gl' + f) for f in FOUR}
    order = ('Ring', 'Middle', 'Thumb', 'Index'); a = TL['FOUR'] - .15; at = {f: a + .19 * i for i, f in enumerate(order)}
    def f(t):      # it turns over: the back of the hand, then the palm with its four marked fingers
        u = ss((t - TL['HAND'] + .55) / .8); ang = (1 - u) * 2.5; p = (math.sin(ang) * -1, -math.cos(ang), .25 * u); w = V((.015, .36, 1.17)) + V((0, 0, .003 * math.sin(t * 1.6)))
        h.pose(w, f=(-.04 + .01 * math.sin(t), .42, 1), p=p, curl=tuple(c + .015 * math.sin(t * 1.9 + i) for i, c in enumerate((.12, .07, .12, .24))), spread=.03 + .055 * u, thumb=(.10 * u, 0.), elbow=(.10, .14, .98))
        for k in FOUR: q = t - at[k]; G[k](h.tip(k, .7), 0. if q < 0 else (.55 + .45 * math.exp(-q * 3.)) * ss(q / .12))
    frames(f); track_tips(h); cam(t0, (.0, -.06, 1.60), (.0, .44, 1.238), lens=46, fstop=4., focus=.60); cam(t1 - 1 / FPS, (.0, -.02, 1.60), (.0, .44, 1.245), lens=48, focus=.57)


# the hand that comes down from above, its back to us, the working finger straight
REACH = dict(f=(-.10, .30, -1.), p=(.0, 1., .30), rel=(.075, .02, .25))
def reach(h, fg, at, t=0.):      # one finger down, the others folded away behind it
    # the others hang loose, never a fist: one finger out of a fist is a rude sign
    c = dict(Index=(.20, .46, .24), Middle=(.36, .60, .30), Ring=(.40, .66, .32), Pinky=(.42, .70, .34)); c[fg] = (.05, .10, .04)
    if fg == 'Ring': c['Index'] = (.30, .52, .26); c['Middle'] = (.40, .60, .30); c['Pinky'] = (.26, .50, .26)
    h.put(fg, at, bend=c, spread=.05, thumb='fold:Index', **REACH)
def warm(k=8200.): vs = core.sc.view_settings; vs.use_white_balance = True; vs.white_balance_temperature = k
def dark(*ls): [setattr(l.data, 'specular_factor', 0.) for l in ls]


# 3 · RING: it touches black water, and the storm on it goes still
@shot('s03', TL['S3'], TL['S4'])
def s03(t0, t1):
    core.expo(0, .35); M.world([(0, (.030, .055, .11)), (.10, (.020, .040, .09)), (.5, (.006, .012, .034)), (1, (.003, .006, .020))], 1.); c = TL['RING'] + .02; T0 = (0, 1.0, 0)
    W = LL.Water(size=60, n=300, swell=.0, rough=.05, centre=(0, 1.0), col=(.006, .020, .030)); W.mat.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .6
    rough = 1.; r = np.random.RandomState(4); wv = [(r.uniform(0, 6.28), r.uniform(5, 22), r.uniform(0, 6.28), r.uniform(.5, 1.)) for _ in range(16)]; W.ring(c, 0, 1.0, .030, .62, .085, 3.2); W.ring(c + .22, 0, 1.0, .018, .60, .08, 3.); base = W.__call__
    def water(t):      # chop everywhere at first; a disc of calm runs out from the finger
        base(t); n = len(W.X); co = np.zeros(n * 3, np.float32); W.o.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); d = np.hypot(W.X, W.Y - 1.0); dt = max(0., t - c); R = 1.9 * dt + 7. * dt * dt; k = 1. if t < c else np.clip((d - R) / (.25 + .4 * R), 0, 1); z = np.zeros(n)
        for a, f, ph, q in wv: z += .21 * q / f * np.sin((W.X * math.cos(a) + W.Y * math.sin(a)) * f + t * math.sqrt(9.8 * f) * .9 + ph)
        co[:, 2] += z * k * np.exp(-(d / 14.) ** 2); W.o.data.vertices.foreach_set('co', co.ravel()); W.fo.data.foreach_set('value', np.zeros(n, np.float32)); W.o.data.update()
    # golden lotuses that open as the calm reaches them
    LV = [LL.lotus_mesh(.15, op, 3, (.90, .16, .34), (1., .74, .62)) for op in (-.14, .15, .42, .68, .90, 1.02)]; lm = M.col_mat('lot', .5, .3, noise=.10); b = lm.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1., .36, .30, 1); b.inputs['Emission Strength'].default_value = .035; LO = []
    for i, (x, y, z) in enumerate(((-.26, 1.42, 1.15), (.30, 1.62, 1.2), (.02, 2.15, 1.3), (-.62, 2.3, 1.2), (.75, 2.7, 1.3), (-.30, 3.1, 1.3), (.35, 3.7, 1.4), (-1.1, 3.8, 1.4), (1.3, 4.4, 1.5), (-.4, 5.2, 1.6), (.5, 6.2, 1.6), (-1.6, 6.0, 1.6))):
        os_ = []
        for v, fs, cs in LV: me = bpy.data.meshes.new('lt'); me.from_pydata(v.tolist(), [], fs); me.polygons.foreach_set('use_smooth', np.ones(len(fs), bool)); ca = me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.c_[cs, np.ones(len(cs))].astype(np.float32).ravel()); me.materials.append(lm); o = bpy.data.objects.new('lt', me); o.location = (x, y, .0); o.scale = (z,) * 3; o.rotation_euler.z = i * 1.7; coll('lotus').objects.link(o); os_.append(o)
        l = core.point_light('ll', (x, y, .10), 0., (1, .55, .22), .05, 'lotus'); LO.append((os_, math.hypot(x, y - 1.0) / 2.6, l, z))
    pd = mats.principled('pad', (.018, .085, .035), .45)
    for i in range(34):
        x, y = r.uniform(-2.2, 2.2), r.uniform(1.35, 7.5)
        if abs(x) < .16 and y < 1.9: continue
        bm = bmesh.new(); n = 30; cv = bm.verts.new((0, 0, 0)); R = r.uniform(.09, .20); vs = [bm.verts.new((R * math.cos(.22 + 5.84 * j / n), R * math.sin(.22 + 5.84 * j / n), .006 * math.sin(j * 1.3))) for j in range(n + 1)]; [bm.faces.new((cv, vs[j], vs[j + 1])) for j in range(n)]; o = core.obj_from_bm('pad', bm, pd, 'lotus', loc=(x, y, .008), smooth=True); o.rotation_euler.z = r.uniform(0, 6.28)
    mo = core.obj_from_bm('moon', (lambda b: (bmesh.ops.create_uvsphere(b, u_segments=48, v_segments=24, radius=5.2), b)[1])(bmesh.new()), mats.emit_mat('moonm', (1., .93, .78), 5.), 'lotus', loc=(-15., 190., 24.), smooth=True); mo.visible_shadow = False
    ml = M.area('moonl', (-3.5, 9, 6), (0, 1.2, 0), 2.5, 900, (.55, .72, 1.)); dark(ml, M.area('key', (-.45, .35, .75), (0, .95, .1), .3, 5.5, (.86, .92, 1.)), M.area('warm', (.5, 1.5, .30), (0, .95, .12), .2, 3.0, (1., .62, .30))); h = hand.Hand(paste=('Ring',)); gl = glint('glr'); fl = M.Swarm('fly', *M.ico(1., 1), 60, mats.emit_mat('flym', (1, .72, .30), 22.), 'lotus', shadow=False); fp = np.stack([r.uniform(-2, 2, 60), r.uniform(1.3, 7, 60), r.uniform(.12, 1.2, 60)], -1)
    def f(t):
        z = kf(t, [(t0, .085), (c - .02, -.004), (c + .60, .010), (c + 1.5, .10)]); reach(h, 'Ring', (0, 1.0, z)); gl(h.tip('Ring', .8), .9 * math.exp(-abs(t - c - .1) * 3.) * (t > c - .1), .034)
        water(t); g = ss((t - c) / 1.2)
        for i, (os_, dl, l, z_) in enumerate(LO): q = t - c - .15 - dl * .8; k = min(5, max(0, int(q / .11))) if q > 0 else 0; [setattr(o, 'hide_render', j != k) or setattr(o, 'hide_viewport', j != k) for j, o in enumerate(os_)]; l.data.energy = .55 * ss(q / .6) * z_
        fl.put(fp + .06 * np.stack([np.sin(t * 1.1 + fp[:, 1] * 9), np.cos(t * .9 + fp[:, 0] * 7), np.sin(t * 1.3 + fp[:, 0] * 5)], -1), np.zeros((60, 3)), .0055 * g * (.6 + .4 * np.sin(t * 5 + np.arange(60))))
    frames(f); PTS['touch'] = (0, 1.0, 0); cam(t0, (.03, .36, .24), (.01, 1.02, .075), lens=36, fstop=4., focus=.68); cam(c + .30, (.03, .30, .27), (.01, 1.05, .085), lens=35, focus=.74); cam(t1 - 1 / FPS, (.0, -.10, .50), (0, 1.9, .24), lens=32, focus=1.4)


# 4 · MIDDLE: it wakes one lamp, and the flame runs to the horizon
@shot('s04', TL['S4'], TL['S5'])
def s04(t0, t1):
    core.expo(0, .35); lamps.night_sky(light=.06, horizon=(.030, .028, .060)); lamps.lake('lake', rough=.10); c = TL['MIDDLE'] + .04; L = TL['LONG'] - .10; S_ = .62; rs = random.Random(3); D = lamps.DIYA_R * S_; hx, hy = 0., 1.0; r = np.random.RandomState(2)
    pts = [(x * .34 + rs.uniform(-.05, .05) + (.17 if y % 2 else 0), y * .30 + rs.uniform(-.04, .04)) for y in range(-1, 60) for x in range(-34, 35)]; pts = [(x, y) for x, y in pts if math.hypot(x, y) > .26 and abs(x) < 1.1 + .5 * (y + 1.2)]; pts += [(rs.uniform(-.42, .42) * (y + 3), y) for y in (17.5 * math.exp(1.75 * rs.random()) for _ in range(5200))]; FD = [lamps.field(nm, [(x / S_, y / S_) for x, y in pts if (y < 2.4) == (lod == 0)], nm, strength=11., R0=0., lod=lod)[0] for nm, lod in (('near', 0), ('row', 1))]; [(setattr(o, 'scale', (S_,) * 3), setattr(o, 'location', (hx, hy, .002))) for o in FD]; top = max(math.hypot(x, y) for x, y in pts) / S_
    for o in FD: lamps.field_R(o, 0, 0.); lamps.field_R(o, L, 0., 'QUAD'); lamps.field_R(o, L + .95, top + .2)
    H = lamps.Hero('one', (hx, hy), 'one', energy=1.6, yaw=-math.pi / 2); H.light.data.specular_factor = 0.; H.root.scale = (S_,) * 3; fa = V((hx, hy, 0)) + Matrix.Rotation(-math.pi / 2, 3, 'Z') @ (lamps.FLAME_AT * S_); H._set(0, 0., 0., .02); H.light_up(c, .22)
    W = M.area('glow', (0, 3.4, 1.4), (0, 1.0, .2), 1.6, 0., (1, .55, .2)); dark(W, M.area('key', (-.45, .25, .80), (0, .95, .15),   .3, 7.5, (.76, .85, 1.))); core.K(W.data, 'energy', L, 0., 'SINE'); core.K(W.data, 'energy', L + .9, 90.); h = hand.Hand(paste=('Middle',))
    def f(t):
        u = kf(t, [(t0, .075), (c - .02, .010), (c + .25, .022), (c + 1.1, .17)]); b = kf(t, [(c, 0.), (c + 1.1, .02)]); reach(h, 'Middle', (fa.x, fa.y - .004 - b, fa.z + u))
    frames(f); PTS['flame'] = tuple(fa + V((0, 0, .03))); cam(t0, (.03, .38, .30), (.01, .98, .080), lens=36, fstop=4., focus=.66); cam(L - .05, (.03, .32, .34), (.01, 1.02, .085), lens=35, focus=.72); cam(t1 - 1 / FPS, (0, -.42, .98), (0, 2.0, .20), lens=30, fstop=8, focus=2.4)


# 5 · THUMB: pressed into the earth, and the harvest gets up
def stalk(ear=True, seed=1):
    """One wheat stalk 1 m tall: (verts, faces, colours). ear: ripe, with grains and awns; else a green blade tuft."""
    r = random.Random(seed); Vs, Fs, Cs = [], [], []
    def add(v, f, c): o = len(Vs); Vs.extend(v); Fs.extend([tuple(i + o for i in q) for q in f]); Cs.extend([c] * len(v))
    def rod(P, R, c, n=4):
        v = [(x + R[i] * math.cos(6.283 * j / n), y + R[i] * math.sin(6.283 * j / n), z) for i, (x, y, z) in enumerate(P) for j in range(n)]; add(v, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(P) - 1) for j in range(n)], c)
    lean = lambda z: .10 * z ** 2.4; G = (.86, .52, .14) if ear else (.16, .42, .06)
    def blade(z0, a, L, w, c):
        v = []
        for i in range(6): u = i / 5; h = L * u; x = h * .55 + .2 * L * u * u; z = z0 + L * (.85 * u - .62 * u * u); q = w * (1 - u ** 1.6) + .0004; v += [(lean(z0) + x * math.cos(a) - q * math.sin(a), x * math.sin(a) + q * math.cos(a), z), (lean(z0) + x * math.cos(a) + q * math.sin(a), x * math.sin(a) - q * math.cos(a), z)]
        add(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(5)], c)
    if ear:
        rod([(lean(z), 0, z) for z in (0, .3, .6, .85)], [.006, .0055, .005, .004], tuple(c * .85 for c in G)); [blade(z0, a, .34, .010, tuple(c * .8 for c in G)) for z0, a in ((.22, .4), (.42, 2.9), (.58, 5.2))]
        for i in range(11):
            z = .80 + .017 * i
            for sd in (0, 1):
                a = math.pi * sd + (i % 2) * .5; x, y = lean(z) + .011 * math.cos(a), .011 * math.sin(a); v = [(x, y, z - .013), (x + .0085, y, z), (x, y + .0085, z), (x - .0085, y, z), (x, y - .0085, z), (x + .004 * math.cos(a), y + .004 * math.sin(a), z + .020)]; add(v, [(0, 2, 1), (0, 3, 2), (0, 4, 3), (0, 1, 4), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 1, 5)], (.95, .60, .17)); rod([(x, y, z + .015), (x + .030 * math.cos(a), y + .030 * math.sin(a), z + .11)], [.0011, .0004], (.98, .72, .30), 3)
    else: [blade(0, a + r.uniform(-.3, .3), r.uniform(.55, 1.05), .022, tuple(c * r.uniform(.8, 1.2) for c in G)) for a in (0, 1.25, 2.5, 3.8, 5.1)]
    return np.array(Vs), Fs, np.array(Cs)
class Crop:
    def __init__(s, name, mesh, pts, h, mat, g='crop', seed=1): r = np.random.RandomState(seed); s.n = len(pts); s.P = np.c_[pts, np.zeros(s.n)]; v, f, c = mesh; s.S = M.Swarm(name, v, f, s.n, mat, g); at = s.S.obj.data.attributes.new('col', 'FLOAT_COLOR', 'POINT'); k = np.repeat(r.uniform(.72, 1.12, s.n), len(v))[:, None]; at.data.foreach_set('color', np.c_[np.tile(c, (s.n, 1)) * k, np.ones(s.n * len(v))].astype(np.float32).ravel()); s.h = h * r.uniform(.82, 1.14, s.n); s.r = r.rand(s.n, 4)
    def __call__(s, t, grow, wind=.05):
        """grow(d-array) -> 0..1 per stalk by its distance from the thumb"""
        k = grow(s.r[:, 0]); w = wind * np.sin(t * 2.6 - s.P[:, 0] * 1.6 + s.P[:, 1] * .5) + .02 * np.sin(t * 5 + s.r[:, 1] * 6.3); over = 1 + .16 * np.sin(np.clip(k, 0, 1) * np.pi) * (k < 1); z = s.h * k * over; s.S.put(s.P, np.stack([.06 * (s.r[:, 2] - .5), w + .05 * (s.r[:, 3] - .5), s.r[:, 1] * .8 - .4], -1), np.stack([z * .55 + .45 * s.h * np.minimum(k * 2, 1) * (k > 0), z * .55 + .45 * s.h * np.minimum(k * 2, 1) * (k > 0), z + 1e-5], -1))
@shot('s05', TL['S5'], TL['S6'])
def s05(t0, t1):
    core.expo(0, .28); warm(9000.); M.hdri('kloppenheim_06_puresky', .52, -124); S = core.Sun(angle=1.5); S(0, 158, 15, 6.0, col=(1, .66, .32)); S.data.specular_factor = .1; c = TL['THUMB'] + .02; g0 = TL['NOUR'] - .16; r = np.random.RandomState(3)
    soil = mats.pbr_mat('soil', 'Ground054', .30, (.34, .20, .12), 1., 1.6); n = 150; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=n, y_segments=n, size=1.); 
    for v in bm.verts: x, y = v.co.x * 1.9, (v.co.y + .75) * 1.7; d = math.hypot(x, y - 1.); v.co = (x, y, .020 * math.sin(y * 21) * min(1, d * 3) + .012 * math.sin(x * 13 + 2 * math.sin(y * 9)) * min(1, d * 4) + .018 * math.exp(-((d - .055) / .022) ** 2) - .008 * math.exp(-(d / .03) ** 2))
    uv = None; core.obj_from_bm('soil', bm, soil, 'set', smooth=True); fm_ = mats.principled('farm', (.16, .085, .04), .95); box('far', (0, 90.6, -.05), (240, 176, .1), fm_, 'set', part=False); fb_ = fm_.node_tree.nodes['Principled BSDF'].inputs['Base Color']; core.K(fb_, 'default_value', g0 + .55, (.16, .085, .04, 1), 'SINE'); core.K(fb_, 'default_value', g0 + 1.15, (.60, .34, .075, 1))
    y = .12 + 27. * r.rand(6000) ** 2.0; x = r.uniform(-1, 1, 6000) * (.45 + .42 * y); d = np.hypot(x, y - 1.); ok = d > .060; P = np.c_[x, y][ok]; dd = d[ok]; near = dd < 1.0; m = M.col_mat('wheat', .62, .25, noise=.12)
    A1 = Crop('ripe', stalk(True), P, .30, m); A1.h *= np.interp(P[:, 1], [.1, .5, 1.1], [.45, .55, 1.]); gp = P[dd < 5.]; A2 = Crop('green', stalk(False), gp + r.normal(0, .02, gp.shape), .115, m, seed=4); gd = dd[dd < 5.]
    dirt = yagna.Motes('dirt', 240, soil, 'set'); M.area('key', (-.5, .2, .8), (0, 1, .1), .4, 6.5, (1., .84, .66)).data.specular_factor = 0.; h = hand.Hand(paste=('Thumb',)); gl = glint('glt'); fh = (-.74, .42, -.52); ph = hand.palm_for(fh, (-.26, -.12, -.95))
    def f(t):
        z = kf(t, [(t0, .075), (c - .02, .0), (c + .15, .0), (g0 + .62, .30), (t1, .52)]); h.put('Thumb', (0, 1.0 - .02 * ss((t - c - .3) / 1.), z), f=fh, p=ph, curl=(.34, .42, .50, .56), spread=.05, thumb=(.18, .05), rel=(.215, .02, .14)); gl(h.tip('Thumb', .8), .9 * math.exp(-abs(t - c - .1) * 3.) * (t > c - .1), .034)
        A2(t, lambda q: np.clip((t - g0 - .22 * gd ** .6 - .10 * q[:len(gd)]) / .30, 0, 1)); A1(t, lambda q: (lambda u: u * u * (3 - 2 * u))(np.clip((t - g0 - .20 - .34 * dd ** .55 - .16 * q) / .50, 0, 1))); dirt.burst(t - c, (0, 1.0, .01), .9, .0045, .8, 6., .5, .0)
    frames(f); PTS['touch'] = (0, 1.0, 0); cam(t0, (.03, .38, .22), (.01, 1.0, .070), lens=36, fstop=4., focus=.65); cam(g0 + .05, (.03, .34, .24), (.01, 1.02, .080), lens=35, focus=.70); cam(t1 - 1 / FPS, (.0, -.22, .72), (0, 1.9, .24), lens=30, fstop=6, focus=1.4)


# 6 · INDEX: the finger we point at people with. They all point at you
@shot('s06', TL['S6'], TL['S7'])
def s06(t0, t1):
    core.expo(0, .35); M.world([(0, (.012, .010, .012)), (1, (.018, .016, .022))], 1.); fd = V((-1, -.62, 0)).normalized(); h = hand.Hand(paste=(), kalava=False); h.pose(-fd * .18, f=tuple(fd), p=(-.25, .42, -1), bend=dict(Index=(.0, .06, .03), Middle=(1.15, 1.50, .75), Ring=(1.2, 1.55, .8), Pinky=(1.2, 1.55, .8)), spread=.0, thumb='fold', elbow=tuple(-fd * .44 + V((0, 0, -.02)))); tp = h.tip('Index'); fr = h.frozen('pt', 'pts'); h.show(False)
    for o in fr: o.data.transform(Matrix.Translation(-tp))
    r = random.Random(8); O = V((0, -.06, 1.40)); spec = [(-68, .085, 1.0, None), (8, .070, .98, (.10, .20, .42)), (47, .110, 1.02, (.50, .05, .05)), (96, .120, .95, (.62, .50, .34)), (140, .105, 1.02, (.07, .26, .20)), (186, .072, .94, (.62, .30, .05)), (228, .100, 1.0, (.32, .10, .30))]; E = []; P_ = TL['POINT']      # degrees round you (0 = from the right), how far short of the middle the fingertip stops, size, sleeve
    for i, (a, rad, s_, cl) in enumerate(spec):
        e = M.empty('e%d' % i, 'pts'); R_ = Matrix.Rotation(-a * D2R, 3, 'Y'); e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = R_.to_quaternion(); e.scale = (s_,) * 3; E.append((e, O + R_ @ V((rad, 0, 0)) + V((0, r.uniform(-.03, .03), 0)), R_ @ fd, r.random() * 6))
        for k, o in enumerate(fr):
            n = bpy.data.objects.new('p', o.data); coll('pts').objects.link(n); n.parent = e
            if cl and k == 1: n.data = o.data.copy(); mt = o.data.materials[0].copy(); mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*cl, 1); n.data.materials[0] = mt
            if cl and k == 0: n.data = o.data.copy(); mt = o.data.materials[0].copy(); q_ = M.NT(mt); src = q_.p.inputs['Base Color'].links[0].from_socket; v_ = r.uniform(.42, 1.05); q_.l(q_.mix(1., src, (v_, v_ * .93, v_ * .86), 'MULTIPLY'), q_.p.inputs['Base Color']); n.data.materials[0] = mt
    [bpy.data.objects.remove(o) for o in fr]; M.area('key', (-.35, -.95, 1.95), (0, 0, 1.4), .3, 13, (1, .92, .84)); M.area('red', (.7, .55, 1.2), (0, -.05, 1.4), .4, 16, (1, .22, .10)); M.area('blue', (-.7, .5, 1.7), (0, -.05, 1.4), .4, 14, (.25, .45, 1.))
    def f(t):
        for i, (e, tg, a, ph) in enumerate(E):
            t_ = t0 - .22 if i == 0 else P_ - .66 + .10 * i; k = 1 - (1 - max(0., min(1., (t - t_) / .26))) ** 3; jab = .014 * math.exp(-max(0, t - P_ - .02) * 6) * (t > P_) * math.sin((t - P_) * 26); e.location = tg - a * ((1 - k) * (.60 if i else .16) - jab) + V((.003 * math.sin(t * 2.1 + ph), 0, .003 * math.cos(t * 1.7 + ph)))
    frames(f); cam(t0, (0, -.72, 1.4), (0, 0, 1.40), lens=38, fstop=8, focus=.62); cam(t1 - 1 / FPS, (0, -.62, 1.4), (0, 0, 1.40), lens=38, focus=.54)


# 7 · the same finger turns to the sky, and the night opens
@shot('s07', TL['S7'], TL['S8'])
def s07(t0, t1):
    core.expo(0, .25); w, bg = lamps.night_sky(light=.10, horizon=(.020, .026, .070), zenith=(.004, .007, .024), stars=2.6); c = TL['MOKSHA'] - .06; h = hand.Hand(paste=('Index',)); X = V((.0, 0, 1.52)); up = dict(bend=dict(Index=(.0, .05, .02), Middle=(1.12, 1.45, .7), Ring=(1.15, 1.45, .7), Pinky=(1.15, 1.45, .7)), spread=.0, thumb='fold')
    TS = vishwarupa.ThousandSuns((.0, 60., 19.), 34., .52, n=1000, k=2.2); gl = glint('gli'); r = np.random.RandomState(5); n = 380; mt = yagna.Motes('gm', n, mats.emit_mat('gmm', (1, .74, .34), 14.), 'motes'); dr = r.normal(size=(n, 3)); dr[:, 2] = np.abs(dr[:, 2]) * .9 + .25; dr /= np.linalg.norm(dr, axis=1)[:, None]; sp = r.uniform(.15, 1., n) ** .8; dl = r.rand(n) * 1.3
    ns = 420; st = M.Swarm('stars', *M.ico(1., 1), ns, mats.emit_mat('starm', (.86, .92, 1.), 7.), 'suns', shadow=False); st.put(np.stack([r.uniform(-34, 34, ns), np.full(ns, 85.), r.uniform(-26, 58, ns)], -1), np.zeros((ns, 3)), .030 + .13 * r.rand(ns) ** 4)
    K_ = M.area('key', (-.40, -.65, 1.75), (0, 0, 1.45), .3, 8.5, (.90, .92, 1.)); B_ = M.area('back', (.1, .55, 1.95), (0, 0, 1.45), .5, 5., (1, .66, .32)); dark(K_)
    def f(t):
        u = ss((t - t0 + .10) / .80); a = (1 - u) * 1.45; dv = (-.05 * u, -math.sin(a), math.cos(a) + .02); pv = V((.35, -.94, 0)) * u + V((.55, 0, -.85)) * (1 - u); at = X - V((0, .22 * (1 - u), .16 * (1 - u))) + V((0, 0, .05 * ss((t - t0) / 3.)))
        h.put('Index', at, f=dv, p=pv, rel=tuple(V((.05, .06, -.25)) * u + V((.03, .26, -.05)) * (1 - u)), **up); k = max(0., t - c); u_ = ss(k / 1.5); TS(t, u_); bg.inputs['Strength'].default_value = 1 - .86 * ss(k / .8); TS.glow.outputs[0].default_value = .20 * u_ + .10 * math.exp(-k * 3.) * (k > 0); core.sc.view_settings.exposure = .25; tip = h.tip('Index')
        gl(tip, (0. if t < c - .1 else .5 + 1.1 * math.exp(-k * 1.8)), .05 + .02 * ss(k)); B_.data.energy = 6. + 26. * ss(k / .9); q = np.clip(k - dl, 0, None); s_ = .0011 * np.clip(q * 6, 0, 1) * np.clip(1.6 - q, 0, 1); mt.put(np.array(X + V((0, 0, .03))) + dr * (sp * (1 - np.exp(-q * 1.3)))[:, None] * .75 + np.array([[0, 0, .10]]) * (q ** 1.4)[:, None], s_)
    frames(f); track_tips(h); cam(t0, (0, -.80, 1.40), (.0, 0, 1.41), lens=36, fstop=5.6, focus=.72); cam(t1 - 1 / FPS, (0, -.98, 1.26), (.0, 0, 1.50), lens=34, focus=.96)


# 8 · the clay in his palm; behind it, the city it comes from
@shot('s08', TL['S8'], TL['S9'])
def s08(t0, t1):
    core.expo(0, -.12); warm(8600.); M.hdri('kloppenheim_06_puresky', .8, -124.); S = core.Sun(angle=2.); S(0, 172, 9, 3.6, col=(1., .62, .32)); S.data.specular_factor = .3; DW.palette(False, 520., (.95, .60, .36)); Bd = lambda X, Y: -14. * DW.ssn(Y, 5, 40) - 26. * DW.ssn(Y, 470, 620) + .0 * X; DW.bed((-300, 300, -14, 900), Bd); DW.City(170, 0, 700, 30., 5, box=(-250, 250, 62, 430)); W = DW.Flat((-300, 300, -4, 900), Bd, amp=.8, mat=DW.sea_mat('s8sea', deep=(.02, .06, .08), clear=.0, haze=600., hcol=(.95, .62, .38)))
    O = V((0, -12, 5.2)); h = hand.Hand(paste=(), tone=None); r = np.random.RandomState(6)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1.)      # a cake of clay: rounded, thumbed, cracked
    for v in bm.verts: q = v.co.copy(); k = max(abs(q.x), abs(q.y), abs(q.z)) ** .55; n_ = .030 * math.sin(q.x * 5 + 1) * math.sin(q.y * 6) + .020 * math.sin(q.z * 9 + q.x * 7) + .012 * math.sin(q.y * 17 + q.x * 13); v.co = V((q.x * .030, q.y * .042, q.z * .0175)) * (1 / k * .86 + n_)
    cm = mats.principled('clay', (.86, .56, .16), .95); q = M.NT(cm); co = q('TexCoord').outputs['Object']; z1 = q('TexNoise', Scale=55., Detail=9., Roughness=.7, Vector=co); z2 = q('TexVoronoi', {'feature': 'DISTANCE_TO_EDGE'}, Scale=62., Vector=q.mix(.12, co, z1.outputs['Color'])); cr = q.rng(z2.outputs[0], .0, .035); q.l(q.mix(cr, (.50, .27, .06), q.ramp(z1.outputs[0], [(.3, (.76, .46, .11)), (.7, (.95, .68, .26))])), q.p.inputs['Base Color']); q.l(q.bump(q.m('ADD', q.m('MULTIPLY', cr, .5), z1.outputs[0]), .55, .0018), q.p.inputs['Normal']); cl = core.obj_from_bm('clay', bm, cm, 'clay', smooth=True)
    M.area('key', O + V((-.4, -.3, .7)), O + V((0, .5, -.1)), .4, 7.5, (1., .84, .64)).data.specular_factor = .2
    def f(t):
        W(t, 1.2); w = O + V((.030, .315, -.088 + .004 * math.sin(t * 1.4) - .05 * (1 - ss((t - t0) / .7)))); h.pose(w, f=(-.20, 1, .10), p=(-.05, -.22, 1), curl=(.30, .28, .30, .34), spread=.03, thumb=(.12, -.10), elbow=tuple(w + V((.10, -.24, -.07)))); a, b = h.B.pos('RightHand'), h.B.pos('RightHandMiddle1'); n = h.B.palm('Right'); d = (b - a).normalized(); y_ = d; x_ = d.cross(n); cl.matrix_world = Matrix.Translation(a.lerp(b, .74) + n * .0345) @ Matrix((x_, y_, n)).transposed().to_4x4() @ Matrix.Rotation(.35, 4, 'Z')
    frames(f); kx = TL['KRISHNA']; cam(t0, O + V((0, 0, .06)), O + V((.0, .5, -.045)), lens=36, fstop=2.4, focus=.44); cam(kx - .35, O + V((0, .01, .07)), O + V((0, .5, -.03)), lens=36, focus=.435); cam(kx + .30, O + V((0, .01, .08)), O + V((0, .5, .0)), lens=35, fstop=5., focus=70.); cam(t1 - 1 / FPS, O + V((0, .02, .10)), O + V((0, .5, .02)), lens=34, focus=80.)


# 9 · your mother's hand comes to your forehead (you are the lens)
def bangles(B, side, g='bangles', cols=((.62, .02, .03), (.90, .56, .14), (.02, .30, .12))):
    Gd = M.gold('bgold', .28, (.95, .58, .18), 60., .05); ms = [mats.principled('bg%d' % i, c, .22, 0., None, 0, .6) if i != 1 else Gd for i, c in enumerate(cols)]; out = []
    for i, k in enumerate((1, 0, 0, 2, 0, 0, 1)):
        bm = bmesh.new(); N, K = 64, 8; R = .0335; vs = [[bm.verts.new(((R + .0019 * math.cos(6.283 * b / K)) * math.cos(6.283 * a / N), (R * .92 + .0019 * math.cos(6.283 * b / K)) * math.sin(6.283 * a / N), .0024 * math.sin(6.283 * b / K))) for b in range(K)] for a in range(N)]; [bm.faces.new((vs[a][b], vs[(a + 1) % N][b], vs[(a + 1) % N][(b + 1) % K], vs[a][(b + 1) % K])) for a in range(N) for b in range(K)]; out.append((core.obj_from_bm('bang%d' % i, bm, ms[k], g, smooth=True), .028 + .0062 * i, .10 * math.sin(i * 2.1)))
    def put():
        a, b = B.pos(side + 'ForeArm'), B.pos(side + 'Hand'); d = (b - a).normalized(); n = B.palm(side); n = (n - d * n.dot(d)).normalized(); x = n.cross(d); R_ = Matrix((x, n, d)).transposed().to_4x4()
        for o, z, tl in out: o.matrix_world = Matrix.Translation(b - d * z) @ R_ @ Matrix.Rotation(tl, 4, 'X')
    return put
@shot('s09', TL['S9'], TL['S10'])
def s09(t0, t1):
    core.expo(0, .25); M.hdri('kloofendal_48d_partly_cloudy_puresky', .55, 40); S = core.Sun(angle=1.3); S(0, -128, 34, 4.4, col=(1, .82, .58)); WL = mats.pbr_mat('wall9', 'PaintedPlaster017', .5, (.95, .62, .30), 1., .8); box('w9', (0, 3.4, 1.6), (9, .2, 4.4), WL, 'set', part=False); box('f9', (0, 1, -.05), (9, 9, .1), mats.pbr_mat('fl9', 'Tiles144', .6, (.70, .42, .26), .9, .8), 'set', part=False); box('d9', (.35, 3.28, 1.25), (1.2, .06, 2.5), mats.principled('door9', (.03, .20, .20), .6), 'set', part=False)
    G = mandir.Garlands('set'); [G.string((-1.6 + .55 * i, 3.1, 2.75), (-1.05 + .55 * i, 3.1, 2.75), .22, .05) for i in range(6)]; [G.string((-1.6 + .55 * i, 3.1, 2.75), (-1.6 + .55 * i, 3.1, 1.9 + .2 * (i % 2)), 0, .05, ('gold', 'orange')) for i in range(7)]; G.done()
    B = people.Person('mom', 'indian_woman_in_saree', 1.62); people.smile(B, .8); people.soften(B, sss=.05); people.recolor(B.mesh['AvatarBody'], .504, 1.10, .80); rest, _, _ = hand.paint(B, 'Right', ('Ring',), .017); hand.skin(B.mesh['AvatarBody'].material_slots[0].material, hand.CLAY, B.s); people.recolor(B.mesh['outfit'], .5, 1.05, 1.1); [people.recolor(B.mesh[k_], .504, 1.10, .80) for k_ in ('AvatarHead',)]; q = B.mesh['outfit'].modifiers.new('ss', 'SUBSURF'); q.levels = q.render_levels = 1; bg = bangles(B, 'Right'); LNS = V((0, -.64, 1.30)); H = 'RightHand'; gl = glint('gl9')
    M.area('face', (-.6, -.9, 1.9), (0, -.1, 1.35), .7, 12, (1, .88, .74)); M.area('low', (.5, -.7, 1.0), (0, -.2, 1.2), .6, 3.5, (1, .80, .60)); BW = V((.035, -.275, 1.105)); Br = M.gold('brass9', .30, (.86, .55, .20), 30., .06); core.lathe('bowl', [(0, 0), (.026, 0), (.028, .004), (.024, .008), (.040, .016), (.056, .032), (.062, .050), (.0655, .052), (.066, .049), (.060, .030), (.044, .012), (.0, .010)][::-1], Br, 'set', loc=BW, segs=64, part=False)
    cy = mats.principled('claypaste', hand.CLAY, .8); q = M.NT(cy); z_ = q('TexNoise', Scale=60., Detail=6., Vector=q('TexCoord').outputs['Object']); q.l(q.bump(z_.outputs[0], .5, .003), q.p.inputs['Normal']); core.lathe('paste9', [(.0575, 0), (.050, .003), (.030, .001), (.014, -.003), (0, -.004)], cy, 'set', loc=BW + V((0, 0, .038)), segs=48, part=False)
    def tip(): a, b = B.pos(H + 'Ring2'), B.pos(H + 'Ring3'); return b + (b - a).normalized() * rest['Ring']
    def f(t):
        p_, w_, i_ = TL['PUTS'], TL['WATCH'], TL['WISH']; dip = tuple(BW + V((-.004, 0, .040))); tg = kf(t, [(t0 + .25, dip), (t0 + .60, tuple(BW + V((-.02, .0, .10)))), (w_ + .05, (-.004, -.415, 1.322)), (i_ - .30, (.0, -.425, 1.332)), (i_ + .16, (.0, -.600, 1.392)), (i_ + .48, (.0, -.600, 1.394)), (t1 + .12, (-.15, -.42, 1.20))]); fd = V(kf(t, [(t0 + .25, (.34, -.22, -.90)), (t0 + .85, (.42, -.80, -.12)), (w_, (.26, -.66, .70)), (i_, (.16, -.74, .65))])).normalized(); pm = kf(t, [(t0 + .25, (.42, .80, -.35)), (t0 + .85, (.30, .10, -.95)), (w_, (.22, -.68, -.70)), (t1, (.16, -.64, -.75))])
        B.at((0, .0, 0), 0); w = V(tg) - fd * .17
        for _ in range(4):
            B.begin(); [B.turn(b_, V((1, 0, 0)), D2R * 3) for b_ in ('Spine', 'Spine1')]; [B.turn(b_, V((1, 0, 0)), D2R * kf(t, [(t0, 5.), (w_, 1.), (t1, 3.)])) for b_ in ('Neck', 'Head')]; B.turn('Head', V((0, 1, 0)), D2R * 3 * math.sin(t * .8))
            B.arm('Left', (.128, -.215, 1.075), (.62, .15, .80), (-.92, -.42, .05), (-.05, 0, 1), .16); B.arm('Right', w, (-.62, -.02, .86), fd, pm, 0.)
            for fg, c0, c1 in (('Index', (.40, .60, .30), (.30, .52, .28)), ('Middle', (.46, .70, .34), (.44, .66, .34)), ('Ring', (.05, .10, .04), (.05, .10, .04)), ('Pinky', (.34, .60, .30), (.24, .46, .26))):
                c = kf(t, [(p_ + .1, c0), (w_ - .1, c1)])
                ax_ = (B.pos(H + fg + '2') - B.pos(H + fg + '1')).normalized().cross(B.palm('Right')); [B.turn(H + fg + str(j), ax_, c[j - 1]) for j in (1, 2, 3)]
            hand.fold_thumb(B, 'Right', 'Index'); w = w + V(tg) - tip()
        B.apply(); bg(); s.tip = tip(); gl(s.tip, 0. if t < w_ - .1 else .30 * ss((t - w_ + .1) / .3) + .5 * math.exp(-abs(t - i_ - .16) * 3),   .015, .006)
    s = type('q', (), {})(); frames(f); PTS['ring'] = lambda t: s.tip; w_, i_ = TL['WATCH'], TL['WISH']; look = (0, 0, 1.155); cam(t0, LNS, look, lens=33, fstop=2.8, focus=.42); cam(t0 + .8, LNS, look, lens=33, fstop=2.8, focus=.36); cam(w_ + .05, LNS, (0, 0, 1.175), lens=33, fstop=5.6, focus=.222); cam(i_ - .25, LNS, (0, 0, 1.18), lens=33, fstop=5.6, focus=.212); cam(i_ + .45, LNS, (0, 0, 1.19), lens=33, fstop=3.2, focus=.56)


# 10 · the ask: your own hand again, the four fingers named
@shot('s10', TL['S10'], TL['CARD'] + .5)
def s10(t0, t1):
    core.expo(0, .25); M.world([(0, (.014, .010, .012)), (1, (.022, .014, .016))], 1.); backdrop((.36, .055, .045)); hero_light(); h = hand.Hand(paste=FOUR); G = {f: glint('gl' + f) for f in FOUR}; a = TL['ASK'] + .12
    def f(t):
        hero(h, t, (-.012, 0, 1.31))
        for i, k in enumerate(('Ring', 'Middle', 'Thumb', 'Index')): q = t - a - .26 * i; G[k](h.tip(k, .7), 0. if q < 0 else (.40 + .5 * math.exp(-q * 3.)) * ss(q / .12))
    frames(f); track_tips(h); cam(t0, (0, -.68, 1.40), (.012, 0, 1.345), lens=50, fstop=5.6, focus=.675); cam(t1 - 1 / FPS, (0, -.63, 1.41), (.012, 0, 1.352), lens=50, focus=.625)


def main():
    global cam
    n = A['shot']; t0, t1, fn = SHOTS[n]; core.setup(t1, spp=int(A.get('spp', 24))); ee = core.sc.eevee
    for k, v in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('shadow_pool_size', '1024')):
        try: setattr(ee, k, v)
        except Exception as e: print('eevee opt', k, e)
    cam = core.Cam(clip_end=4000); random.seed(165); mats.palette(); fn(t0, t1); print('BUILT', n, len(bpy.data.objects), flush=True); people.bake_subsurf()
    if 'track' in A:
        from bpy_extras.object_utils import world_to_camera_view as w2c; out = {}
        for fr in range(F(t0), F(t1 - 1 / FPS) + 1):
            core.sc.frame_set(fr); t = (fr - 1) / FPS
            for k, p in PTS.items(): v = w2c(core.sc, core.sc.camera, V(p(t) if callable(p) else p)); out.setdefault(k, []).append([fr - 1, round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), round(v.z, 2)])
        os.makedirs(os.path.join(core.ROOT, 'out/tilak_bl/track'), exist_ok=True); json.dump(out, open(os.path.join(core.ROOT, 'out/tilak_bl/track', n + '.json'), 'w')); print('RENDER DONE track'); return
    if 'mid' in A: A['stills'] = ','.join('%.2f' % (t0 + (t1 - 1 / FPS - t0) * float(x)) for x in A['mid'].split('/'))
    if 'render' in A: A['frames'] = '%f:%f' % (t0, t1 - 1 / FPS)
    core.run(A.get('out', 'out/tilak_plates'), t1, cam)
main()
