# blender/namaste.py: "You've been greeting GOD like a FRIEND" (ad 161). Every shot is its own small Blender scene, built only when it is
# asked for, so shots can be fixed alone and rendered side by side (tools/namaste_render.sh). Times are reel seconds.
#   blender -b --factory-startup -P blender/namaste.py -- --shot=s01 --stills=0,1.2 --pct=40 --out=out/namaste_bl
#   blender -b --factory-startup -P blender/namaste.py -- --shot=s01 --render                       (its plates -> out/namaste_plates)
# The devotee stands at the origin looking along +Y; God, the friend and the elder all stand in front of him, facing -Y.
import os, sys, math, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from rk import core, mats, people, props, lamps, macro as M, sabha, mandir, world, yagna
from rk.core import K, show, F, FPS, A, box, lathe, coll
V = Vector; UP = V((0, 0, 1)); D2R = math.pi / 180
SHOTS = {}; PTS = {}; TL = core.load_tl('out/namaste_bl/tl.json'); fexp = math.exp        # PTS: points the overlay needs on screen (a position, or a function of t)
def shot(name, t0, t1):
    def d(fn): SHOTS[name] = (t0, t1, fn); return fn
    return d
ss = lambda x: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., x)))
def _mix(a, b, u):
    if isinstance(a, dict): return {k: _mix(a[k], b[k], u) for k in a}
    if isinstance(a, (tuple, list)): return tuple(_mix(x, y, u) for x, y in zip(a, b))
    return a + (b - a) * u
def kf(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t < b: return _mix(va, vb, ss((t - a) / max(1e-6, b - a)))
    return keys[-1][1]
def fadeto(col, k=1.): return M.world([(0, col), (1, col)], k)


# ------------------------------------------------------------------ him: the boy, in a kurta
KURTA = (.30, .018, .030)
def squeeze(me, band=.215):
    """Seen side on, joined palms show a spread hand: draw the fingers of the topmost pair of hands together (mesh facing -Y)."""
    top = max(v.co.z for v in me.vertices); yc = np.mean([v.co.y for v in me.vertices if v.co.z > top - .15])
    for v in me.vertices:
        if v.co.z > top - band: k = ss((v.co.z - top + band) / .09); v.co.y = yc + (v.co.y - yc) * (1 - k * (.42 + .30 * max(0, (v.co.z - top + .10) / .10)))
class Devotee:
    """The teenager GLB in a crimson kurta with a gold hem. namaste(h) folds the hands: h = dict(y, z, tilt) from the middle of his shoulders."""
    def __init__(s, pov=False, col=KURTA, name='boy', glb='indian_teenager', h=1.72, sleeves=True, eyes=0., smile=0., fit=False):
        s.B = B = people.Person(name, glb, h)
        if smile: people.smile(B, smile)
        if eyes: people.close_eyes(B, eyes)
        people.soften(B, sss=.06); s.pov = pov
        if 'outfit_shoes' in B.mesh: bpy.data.objects.remove(B.mesh.pop('outfit_shoes'))
        if col: people.plain(B.mesh['outfit_top'], col)
        o = B.mesh['outfit_top'].modifiers.new('over', 'DISPLACE'); o.strength = .014; o.mid_level = 0
        bm = bmesh.new(); bm.from_mesh(B.mesh['AvatarBody'].data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=12); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(B.mesh['AvatarBody'].data); bm.free()
        s.S = {}
        if sleeves: s._sleeves(col or KURTA); q = B.mesh['outfit_top'].data.materials; [q.__setitem__(i, bpy.data.materials['kurta']) for i in range(len(q))]
        if fit: s._fit()
        if pov:
            for k, o in B.mesh.items():
                if k != 'AvatarBody': o.hide_render = o.hide_viewport = True
    def _sleeves(s, col):
        m = mats.pbr_mat('kurta', 'Fabric030', 5., tuple(min(1., c * 2.6) for c in col), 1., .8); E = M.gold('hem', .38, (.90, .52, .15), 40., .10)
        n = M.NT(m); w = n('TexNoise', Scale=9., Detail=3., Vector=n('TexCoord').outputs['Object']); old = n.p.inputs['Normal'].links[0].from_socket; n.l(n.bump(w.outputs[0], .35, .02, old), n.p.inputs['Normal'])
        def tube(name, prof, mt=m, wob=1.):
            o = lathe(name, prof, mt, 'sleeve', segs=64, part=False); ph = random.Random(name).random() * 6
            for v in o.data.vertices:      # soft folds: rings that gather toward the elbow, long creases toward the wrist
                a = math.atan2(v.co.y, v.co.x); z = v.co.z; g = math.exp(-(z / .30) ** 2); k = 1 + wob * (.040 * math.sin(2 * a + z * 7 + ph) + .055 * g * math.sin(z * 46 + 2.2 * math.sin(a + ph)) + .034 * math.sin(3 * a - z * 11 + ph * 2) * (1 - .5 * z) + .020 * math.sin(6 * a + 7 * z + ph)); v.co.x *= k; v.co.y *= k
            return o
        pr = lambda r0, r1, n=90: [(r0 + (r1 - r0) * i / n, i / n) for i in range(n + 1)]
        for sd in ('Left', 'Right'):
            bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=.0760)
            cuff = lathe('cu' + sd, [(.0420, .845), (.0432, .85), (.0428, .872), (.0418, .876), (.0410, .955), (.0420, .96), (.0416, .985), (.0412, 1.0), (.0400, 1.006), (.036, 1.0), (.035, .9)], E, 'sleeve', segs=64, part=False)
            s.S[sd] = (tube('ua' + sd, pr(.078, .0755)), tube('fa' + sd, [(r, z * .87) for r, z in pr(.0745, .0385)]), core.obj_from_bm('el' + sd, bm, m, 'sleeve', smooth=True), cuff)
    def _fit(s):
        """Sleeves cut from his own arms, so they bend with him (for hands above the head, where the tubes balloon): the skin from shoulder to wrist is
        pushed out a little and dyed, and the shirt's short sleeve is drawn in under it."""
        B = s.B; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); A_, H_, W_ = (np.array(B.pos('Left' + k)) for k in ('Arm', 'ForeArm', 'Hand')); x0, xe, xw = abs(A_[0]), abs(H_[0]), abs(W_[0])
        def world(o):
            e = o.evaluated_get(dg); me = e.to_mesh(); mw = np.array(e.matrix_world); n = len(o.data.vertices); q = np.array([v.co for v in me.vertices])[:n] @ mw[:3, :3].T + mw[:3, 3]; e.to_mesh_clear(); return q
        ax = lambda x: (np.interp(x, [x0, xe, xw], [A_[1], H_[1], W_[1]]), np.interp(x, [x0, xe, xw], [A_[2], H_[2], W_[2]]))
        o = B.mesh['AvatarBody']; q = world(o); x = np.abs(q[:, 0]); arm = (x > x0 - .03) & (x < xw - .004) & (q[:, 2] > A_[2] - .16)
        g = o.vertex_groups.new(name='slv'); w = np.interp(x, [x0 + .10, x0 + .125, x0 + .15, x0 + .19, xe, xw - .05, xw], [.0, .12, .60, .88, .78, .42, .30])
        for i in np.nonzero(arm)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
        m = bpy.data.materials['kurta']; o.data.materials.append(m); k = len(o.data.materials) - 1
        for f in o.data.polygons:
            if all(arm[i] for i in f.vertices): f.material_index = k
        wd = o.modifiers.new('weld', 'WELD'); wd.merge_threshold = .0004; wd.vertex_group = 'slv'        # the mesh is split along its texture seam: join it, or the push opens it
        sm = o.modifiers.new('ease', 'SMOOTH'); sm.vertex_group = 'slv'; sm.factor = .5; sm.iterations = 6; d = o.modifiers.new('slv', 'DISPLACE'); d.strength = .020; d.mid_level = 0; d.vertex_group = 'slv'
        o = B.mesh['outfit_top']; q = world(o); x = np.abs(q[:, 0]); co = np.array([v.co for v in o.data.vertices]); L = np.linalg.lstsq(np.c_[q, np.ones(len(q))], co, rcond=None)[0]; print('FIT', 'shirt sleeve to', round(float(x.max()), 3), 'arm', x0, xe, xw, 'residual', float(np.abs(np.c_[q, np.ones(len(q))] @ L - co).max()), 'dyed', int(arm.sum()))
        y_, z_ = ax(x); y_ = y_ - .014; z_ = z_ + .003; r_ = np.hypot(q[:, 1] - y_, q[:, 2] - z_) + 1e-6; cap = np.interp(x, [x0 + .02, x0 + .06, x0 + .11, x0 + .135, x0 + .165], [.120, .078, .0590, .0440, .022]); s_ = np.where(x > x0 + .02, np.minimum(1, cap / r_), 1.)        # drawn in to the arm, the hem hidden inside the new sleeve
        q2 = q.copy(); q2[:, 1] = y_ + (q[:, 1] - y_) * s_; q2[:, 2] = z_ + (q[:, 2] - z_) * s_; new = np.c_[q2, np.ones(len(q))] @ L; old = np.c_[q, np.ones(len(q))] @ L
        for i in np.nonzero(s_ < 1)[0]: o.data.vertices[int(i)].co = co[i] + new[i] - old[i]
        for sd, (ua, fa, el, cu) in s.S.items(): [bpy.data.objects.remove(z) for z in (ua, fa, el)]; s.S[sd] = (None, None, None, cu)
        s.fit = True
    def _dress(s):
        for sd, (ua, fa, el, cu) in s.S.items():
            a, b, c = s.B.pos(sd + 'Arm'), s.B.pos(sd + 'ForeArm'), s.B.pos(sd + 'Hand')
            for o, p0, p1, k0, k1 in (((ua, a, b, .25, 1.), (fa, b, c, 0., .92), (cu, b, c, 0., .92)) if el else ((cu, b, c, 0., .97),)): d = p1 - p0; o.matrix_world = Matrix.Translation(p0 + d * k0) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((*((1, 1) if el else (.90, .90)), d.length * (k1 - k0), 1))
            if el: el.location = b
    def _hand(s, side, w, pole, f, p, c, th):
        B = s.B
        for _ in range(3):      # roll the whole forearm toward the palm first, so the wrist isn't wrung
            B.arm(side, w, pole, f, None, 0.); fa = (B.pos(side + 'Hand') - B.pos(side + 'ForeArm')).normalized(); n = B.palm(side); q = V(p); n = (n - fa * n.dot(fa)).normalized(); q = (q - fa * q.dot(fa)).normalized(); B.turn(side + 'ForeArm', fa, math.atan2(n.cross(q).dot(fa), n.dot(q)) * .85)
        B.arm(side, w, pole, f, p, c, thumb=th)
    def pose(s, at=(0, 0, 0), yaw=180., h=dict(y=.27, z=-.16, tilt=.18, gap=.021, el=.36, ez=-.42), sh=None, nod=0., lean=0., t=0., drop=0.):
        """h: y forward and z up from the shoulders' middle to the wrists, tilt = the fingers lean forward, gap = half the space between the
        wrists, el/ez = how far out and down the elbows sit."""
        B = s.B; B.at(at, yaw); B.begin(); R = Matrix.Rotation(yaw * D2R, 3, 'Z'); X = R @ V((1, 0, 0)); br = .003 * math.sin(t * 1.7)
        B.hips(B.pos('Hips') + V((0, 0, br - drop)))
        for b in ('Spine', 'Spine1', 'Spine2'): B.turn(b, X, lean * D2R / 3)
        if sh: B.hips(B.pos('Hips') + V(sh) - (B.pos('LeftArm') + B.pos('RightArm')) / 2)
        for b in ('Neck', 'Head'): B.turn(b, X, nod * D2R / 2)
        if h.get('shrug'): [B.turn(sd + 'Shoulder', R @ V((0, 1, 0)), (1 if sd == 'Right' else -1) * h['shrug']) for sd in ('Right', 'Left')]
        c = (B.pos('LeftArm') + B.pos('RightArm')) / 2; w = lambda x, y, z: c + R @ V((x, y, z))
        for sd, sg in (('Right', -1), ('Left', 1)):
            s._hand(sd, w(sg * h['gap'], -h['y'], h['z'] + br), w(sg * h['el'], .12, h['ez']), R @ V((-sg * .045, -h['tilt'], 1)), R @ V((-sg, 0, 0)), .02, .0)
            H = sd + 'Hand'; f = R @ V((-sg * .05, -h['tilt'], 1)).normalized(); back = R @ V((0, 1, 0))
            for a_, b_, d in (('Thumb1', 'Thumb2', f + back * .42 + R @ V((sg * .10, 0, 0))), ('Thumb2', 'Thumb3', f + back * .10 - R @ V((sg * .10, 0, 0)))): B.aim(H + a_, H + b_, B.pos(H + a_) + d.normalized())
        B.apply(); s._dress(); return c
CHEST = dict(y=.27, z=-.17, tilt=.30, gap=.020, el=.40, ez=-.40)
FACE = dict(y=.24, z=.075, tilt=.16, gap=.020, el=.42, ez=-.22)
HEAD = dict(y=.070, z=.352, tilt=.08, gap=.020, el=.70, ez=.20, shrug=.24)


# ------------------------------------------------------------------ the shrine
def shrine(k=1., velvet=(.010, .055, .080)):
    """Radha-Krishna on a lotus plinth in the marble shrine; returns (Shrine, murti)."""
    s = mandir.Shrine((0, 2.15, 0), velvet=velvet, clear=.16); X, Y, Z = 0, 2.15 + .62, s.TOP
    core.lathe('plinth', [(.44, 0), (.46, .015), (.45, .035), (.36, .05), (.34, .085), (.40, .10), (.44, .125), (.42, .14), (0, .142)], s.gold, 'mandir', loc=(X, Y, Z), segs=96, part=False)
    n = 26; a = np.arange(n) * 2 * np.pi / n; S = M.Swarm('plp', *M.petal_mesh(.135, .055, -.5, .5, 8, 5), n, s.gold, 'mandir'); S.put(np.stack([X + .33 * np.cos(a), Y + .33 * np.sin(a), 0 * a + Z + .06], -1), np.stack([0 * a, 0 * a - .55, a], -1))
    m = mandir.murti('murti', 'radha_krishna_01', 1.30, (X, Y, Z + .135)); s.halo((-.10, Z + .135 + 1.06), .47); s.dress(); return s, m
def shrine_light(k=1.):
    """The key on the murti from high left, warm; a rim from behind the arch; a cool breath in the shadows."""
    Y = 2.77; o = {}
    o['key'] = M.spot('key', (-.95, .75, 3.0), (0, Y, 1.55), 150 * k, (1, .80, .56), 34, .7, .25); o['fill'] = M.area('fill', (1.1, .9, 1.5), (0, Y, 1.4), .8, 14 * k, (1, .62, .36))
    o['rimL'] = M.area('rimL', (-.74, 3.05, 2.1), (0, Y, 1.7), .35, 20 * k, (1, .70, .40)); o['rimR'] = M.area('rimR', (.74, 3.05, 1.9), (0, Y, 1.5), .35, 20 * k, (1, .60, .34))
    o['cool'] = M.area('cool', (0, -1.6, 3.6), (0, 1.6, .6), 2.6, 26 * k, (.30, .46, 1.)); o['cool'].data.specular_factor = .2
    for l in o.values(): l.data.volume_factor = .3
    return o
def haze(d=.02, c=(0, 1.2, 2.), s=(7, 6, 4.4)): return props.haze_box(c, s, density=d)[1]
def hands_light(e=6., warm=(1, .66, .38), back=(1, .60, .28)):
    """For the first-person shots: a soft key over his right shoulder on the backs of the hands, and lamplight from the front on their edges."""
    c = (0, .48, 1.36); q = [M.area('hk', (.42, -.12, 1.98), c, .30, e, warm), M.area('hl', (.50, 1.0, 1.30), c, .30, e * 1.1, back), M.area('hr', (-.50, 1.0, 1.35), c, .30, e * 1.1, back)]
    for o in q: o.data.volume_factor = 0.; o.data.specular_factor = .4
    return q
EYE = (0, -.02, 1.60); LOOK = (0, 2.2, 1.47); LENS = 25
POVH = dict(y=.40, z=-.115, tilt=.30, gap=.021, el=.50, ez=-.30)
def pov(h, t, sh=(0, .07, 1.40)): return dict(sh=sh, h=h, t=t)
def frames(fn): people.on_frame(fn); fn(0.)


# 1 · frame 0: his own folded hands, before God
@shot('s01', 0, TL['S2'])
def s01(t0, t1):
    fadeto((.010, .016, .032), 1.); core.expo(0, .35); S, m = shrine(); L = shrine_light(); hands_light(); haze(.018); D = Devotee(pov=True); fall = mandir.PetalFall(60, (0, 1.7, 1.7), (2.2, 1.4, 2.6))
    mandir.petals_on(420, (-1.6, 1.6, .3, 1.5), .005)
    def f(t): D.pose(**pov(POVH, t)); S.lamps(t); fall(t)
    frames(f); povcam(t0, t1)
def povcam(*_): cam(0, EYE, LOOK, lens=LENS, fstop=7, focus=1.5); cam(TL['S2B'], (0, .012, 1.60), LOOK, lens=LENS * 1.02, focus=1.5)          # one move through the match cut


# 2 · the same hands on the same pixels: a friend at his door, under the same arch
def street():
    WALL = mats.pbr_mat('wall', 'PaintedPlaster017', .5, (1.0, .50, .16), 1., .8, var=.15); BLUE = mats.principled('blue', (.012, .20, .30), .48); TRIM = mats.pbr_mat('trim', 'PaintedPlaster017', .6, (1., .95, .86), 1., .6); FL = mats.pbr_mat('sfl', 'Tiles144', .5, (.95, .84, .72), 1., .8); BR = mats.palette().BRASS
    D = 3.1; box('ground', (0, 3, -.05), (24, 16, .1), FL, 'street', part=False); box('w', (0, D + .45, 2.8), (14, .3, 5.6), WALL, 'street', part=False)
    for i, z in enumerate((.10, .20)): box('step%d' % i, (0, D - .75 + .35 * i + .6, z - .05), (3.1 - .4 * i, 1.9, .10), TRIM, 'street', bevel=.012, part=False)
    zs, hw, rise = 2.30, .74, .66; ar = mandir.cusped(hw, rise); cu = bpy.data.curves.new('dar', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .11; cu.bevel_depth = .010
    def spl(pts): q = cu.splines.new('POLY'); q.points.add(len(pts) - 1); [setattr(q.points[i], 'co', (*p, 0, 1)) for i, p in enumerate(pts)]; q.use_cyclic_u = True
    spl([(-hw, .2), (-.90, .2), (-.90, 3.18), (.90, 3.18), (.90, .2), (hw, .2)] + [(x, zs + z) for x, z in ar]); o = bpy.data.objects.new('dar', cu); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, D + .22, 0); cu.materials.append(TRIM); coll('street').objects.link(o)
    box('corn', (0, D + .18, 3.23), (1.98, .40, .10), TRIM, 'street', bevel=.02, part=False); core.box('dk', (0, D + .30, 1.65), (1.72, .02, 2.95), BLUE, 'street', part=False)
    for sx in (-1, 1):
        for r, (z, h) in enumerate(((.62, .66), (1.42, .70), (2.20, .62))): box('pn', (sx * .385, D + .275, z), (.60, .05, h), BLUE, 'street', bevel=.02, part=False); box('pn2', (sx * .385, D + .25, z), (.38, .04, h - .24), BLUE, 'street', bevel=.02, part=False)
        for z in (.95, 1.02, 1.09, 1.8, 1.87): lathe('st', [(.022, 0), (.020, .010), (.010, .020), (0, .022)], BR, 'street', loc=(sx * .07, D + .27, z), segs=16, part=False).rotation_euler = (math.pi / 2, 0, 0)
    box('mid', (0, D + .262, 1.8), (.035, .05, 3.2), mats.principled('blue2', (.008, .12, .19), .5), 'street', part=False)
    G = mandir.Garlands('street'); [G.string((-.76 + .38 * i, D + .06, 2.46), (-.38 + .38 * i, D + .06, 2.46), .13, .034) for i in range(4)]
    for sx in (-1, 1): G.string((sx * .78, D + .06, 2.50), (sx * .80, D + .06, 1.35), 0, .034, ('orange', 'gold', 'white'), 4)
    G.done()
    # bougainvillea spilling over the wall
    r = np.random.RandomState(8); n = 7000; m = M.col_mat('boug', .6, .3); q = r.rand(n, 4); lob = np.array([(1.30, 3.30, .62), (.86, 3.42, .36), (1.42, 2.62, .40), (1.18, 2.22, .22), (-1.36, 3.30, .42)])[r.choice(5, n, p=[.38, .14, .26, .08, .14])]; th = q[:, 0] * 6.28; k = q[:, 1] ** .45 * lob[:, 2]; ph = np.arccos(2 * q[:, 2] - 1)
    X = lob[:, 0] + k * np.sin(ph) * np.cos(th); Z = lob[:, 1] + k * np.cos(ph); Y = D - .02 - .42 * k * np.abs(np.sin(ph) * np.sin(th)); col = np.where(r.rand(n)[:, None] < .74, np.array([[.85, .035, .28]]) * (.6 + .5 * r.rand(n)[:, None]), np.array([[.06, .17, .025]])); S = M.Swarm('boug', *M.petal_mesh(.078, .038, .5, .3, 4, 3), n, m, 'street', col); S.put(np.stack([X, Y, Z], -1), r.rand(n, 3) * 6.28, .7 + .6 * r.rand(n))
    M.hdri('kloofendal_48d_partly_cloudy_puresky', .5, 60); sun = core.Sun(1.2); sun(0, -34, 46, 4.4, col=(1, .87, .68)); return sun
@shot('s02', TL['S2'], TL['S2B'])
def s02(t0, t1):
    street(); core.expo(0, .05); D = Devotee(pov=True); P = Devotee(col=None, name='pal', glb='indian_overweight_man_striped_shirt', h=1.74, sleeves=False, smile=1.2, eyes=.18); hands_light(2.0, (1, .90, .78), (1, .95, .88))
    def f(t): D.pose(**pov(POVH, t)); P.pose(at=(0, 1.72, .20), yaw=0, h=dict(y=.33, z=-.15, tilt=.22, gap=.021, el=.42, ez=-.40), nod=kf(t, [(t0 - .3, 1.), (t0 + .45, 13.), (t1 + .1, 7.)]), lean=kf(t, [(t0 - .3, 0.), (t0 + .45, 6.), (t1 + .1, 3.)]), t=t)
    frames(f); povcam(t0, t1); cam.data.dof.aperture_fstop = 3.2


# 2b · back in the shrine: he looks down at his hands
@shot('s02b', TL['S2B'], TL['S3'])
def s02b(t0, t1):
    fadeto((.010, .016, .032), 1.); core.expo(0, .30); S, m = shrine(); L = shrine_light(); hands_light(7.); haze(.018); D = Devotee(pov=True); fall = mandir.PetalFall(60, (0, 1.7, 1.7), (2.2, 1.4, 2.6)); mandir.petals_on(420, (-1.6, 1.6, .3, 1.5), .005)
    def f(t): D.pose(**pov(POVH, t)); S.lamps(t, kf(t, [(TL['CHEST'] - .1, 1.), (TL['CHEST'] + .35, .45)])); fall(t)
    frames(f); PTS['hands'] = (0, .50, 1.355); e = (0, .012, 1.60)
    cam(t0, e, LOOK, lens=LENS * 1.02, fstop=7, focus=1.4); cam(TL['HANDS'] - .2, e, LOOK, lens=LENS * 1.02, focus=1.4); cam(TL['HANDS'] + .35, e, (0, 2.2, 1.425), lens=LENS * 1.05, focus=.62); cam(t1 - 1 / FPS, e, (0, 2.2, 1.415), lens=LENS * 1.075, focus=.60)


# 3 · the sage's three places, carved on a temple wall
def old_stone(name, col, scale, bump, grime=1.):
    """Carved stone with dirt in its hollows (ambient occlusion darkens them)."""
    m = mats.stone_mat(name, col, .92, scale, bump, .55); n = M.NT(m); c = n.p.inputs['Base Color'].links[0].from_socket; ao = n('AmbientOcclusion', {'samples': 8}, Distance=.16); n.l(n.mix(n.rng(ao.outputs['AO'], .35, .95, 0., 1.), (.030, .014, .009), c), n.p.inputs['Base Color']); return m
@shot('s03', TL['S3'], TL['S4'])
def s03(t0, t1):
    ST = old_stone('cstone', (.36, .185, .095), 5., 1.2); FG = old_stone('cfig', (.62, .36, .19), 24., .7); T = yagna.Tailor(); core.expo(0, .25)
    zs, hw, rise = 1.42, .43, .42; ar = mandir.cusped(hw, rise, 5, .15); cu = bpy.data.curves.new('nw', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .24; cu.bevel_depth = .012
    def spl(pts): q = cu.splines.new('POLY'); q.points.add(len(pts) - 1); [setattr(q.points[i], 'co', (*p, 0, 1)) for i, p in enumerate(pts)]; q.use_cyclic_u = True
    spl([(-5, -4), (5, -4), (5, 5), (-5, 5)]); X = (-1.08, 0., 1.08)
    for x in X: spl([(x - hw, .0), (x + hw, .0)] + [(x + a, zs + z + .28) for a, z in ar])
    o = bpy.data.objects.new('nw', cu); o.rotation_euler = (math.pi / 2, 0, 0); cu.materials.append(ST); coll('wall').objects.link(o); box('back', (0, .30, 1.7), (8, .12, 7), ST, 'wall', part=False)
    for z, h, d in ((-.10, .13, .40), (-.26, .10, .34), (2.62, .12, .36), (2.80, .16, .46), (3.02, .10, .38), (-1.05, .10, .36), (3.62, .10, .36)): box('mb', (0, -.24, z), (9, d - .1, h), ST, 'wall', bevel=.02, part=False)
    for z, n, r in ((-.26, 37, 1.), (3.20, 37, .8)):
        for i in range(n): lathe('ros', [(.062 * r, 0), (.066 * r, .008), (.036 * r, .020), (.026 * r, .034), (0, .038)], ST, 'wall', loc=(-2.7 + .15 * i, -.41, z), segs=16, part=False).rotation_euler = (math.pi / 2, 0, 0)
    n = 46; a_ = np.arange(n); S = M.Swarm('lot', *M.petal_mesh(.30, .115, .4, -.1, 6, 5), n, ST, 'wall'); S.put(np.stack([-3.4 + .15 * a_, 0 * a_ - .27, 0 * a_ - .92], -1), np.stack([0 * a_, 0 * a_ - 1.45, 0 * a_ - math.pi / 2], -1))        # a band of lotus petals along the foot
    for x in [a + s_ * .54 for a in X for s_ in (-1, 1)]: lathe('col', [(.075, 0), (.075, .08), (.05, .11), (.046, .9), (.062, .94), (.046, .98), (.045, 1.50), (.08, 1.58), (.085, 1.66), (0, 1.66)], ST, 'wall', loc=(x, -.27, -.03), segs=20, part=False)
    for x, h in zip(X, (dict(R=(0, -.27, -.17), pole=(.7, .1, -.35)), dict(R=(0, -.24, .07), pole=(.8, .1, -.2)), dict(R=(0, -.045, .385), pole=(1., 0, .28), shrug=.32))):
        me = T.mesh(dict(dict(hips=.83, mk=.42, shaven=1, lean=.0, twist=0, kn=2, L=h['R'], aR=(-.25, -.03, .10), aL=(.25, -.03, .10), head=.08, nm=1), **h), 'deva', 0, 0).copy(); [me.materials.__setitem__(i, FG) for i in range(len(me.materials))]; f = bpy.data.objects.new('dancer', me); coll('wall').objects.link(f); f.location = (x, .0, .085); f.scale = (.90,) * 3
        lathe('halo', [(.21, 0), (.235, .012), (.235, .03), (.20, .045), (0, .03)], FG, 'wall', loc=(x, .20, 1.38), segs=48, part=False).rotation_euler = (math.pi / 2, 0, 0)
        k = 22; q = np.arange(k) * 2 * np.pi / k; H = M.Swarm('hp', *M.petal_mesh(.075, .028, .4, .2, 5, 4), k, FG, 'wall'); H.put(np.stack([x + .225 * np.cos(q), 0 * q + .17, 1.38 + .225 * np.sin(q)], -1), np.stack([0 * q, -q, 0 * q], -1))
        lathe('ped', [(.36, 0), (.38, .02), (.35, .045), (.31, .055), (.35, .075), (.33, .085), (0, .085)], FG, 'wall', loc=(x, .0, .0), segs=48, part=False)
        for r_, z_, w_ in ((.140, 1.215, .011), (.170, 1.170, .013)): b_ = np.linspace(.35, math.pi - .35, 24); M.tube('mala', np.stack([x + r_ * np.cos(b_) * .85, -.115 - .03 * np.sin(b_), z_ + .085 - r_ * .95 * np.sin(b_)], -1), w_, FG, 'wall') if h['R'][2] > 0 else None
    T.done(); fadeto((.10, .15, .30), .42); sun = core.Sun(1.0); sun(0, -62, 34, 2.2, col=(1, .70, .42)); M.area('bounce', (.9, -2.6, .0), (0, 0, 1.0), 2.4, 10, (1, .58, .32)); t3 = TL['THREE']; ts = (t3 - .16, t3 + .10, t3 + .36)
    SP = [M.spot('sp%d' % i, (x - 1.35, -2.3, 3.1), (x + .02, 0, 1.05), 1., (1, .74, .42), 22, .55, .06) for i, x in enumerate(X)]; mo = yagna.Motes('dust', 260, mats.emit_mat('dustm', (1, .72, .40), 1.6), 'dust'); props.haze_box((0, -1.6, 1.4), (5, 2.6, 4.4), density=.030)
    slide = t3 - .75
    def f(t):
        x = -1.5 + 3.1 * ss((t - t0 + .3) / (slide - t0 + .3))                                              # first a light walks along the wall, then all three stand lit
        for i, l in enumerate(SP): l.data.energy = 820 * max(.75 * fexp(-((X[i] - x) / .52) ** 2) * (1 - ss((t - slide + .15) / .55)), ss((t - ts[i] + .12) / .16)) + 1
        mo.rise(t, (0, -1.7, -.3), (2.2, .8, .3), .10, .003, .3, 14.)
    frames(f); cam(t0, (-1.35, -1.75, 1.12), (-1.05, 0, 1.36), lens=30, fstop=5.6); cam(slide, (.85, -1.75, 1.16), (1.10, 0, 1.42), lens=30); cam(t3 - .05, (.12, -4.45, .86), (0, 0, 1.02), lens=25, fstop=8); cam(t1 - 1 / FPS, (-.05, -4.15, .90), (0, 0, 1.04), lens=25)


# 4, 5 · side on at the same door: a friend by day, then his guru at dusk
def sidecam(t0, t1): cam(t0, (0, -2.62, 1.40), (0, 1.35, 1.25), lens=59, fstop=4, focus=4.0); cam(t1 - 1 / FPS, (0, -2.46, 1.40), (0, 1.35, 1.27), lens=59, focus=3.8)
def handline(D): PTS['h'] = lambda t: (D.B.pos('LeftHandMiddle1') + D.B.pos('RightHandMiddle1')) / 2
@shot('s04', TL['S4'], TL['S5'])
def s04(t0, t1):
    street(); core.expo(0, .10); D = Devotee(smile=1.); P = Devotee(col=None, name='pal', glb='indian_overweight_man_striped_shirt', h=1.74, sleeves=False, smile=1.2); M.area('fl', (0, -1.6, 1.8), (0, 1.35, 1.3), 1.4, 26, (1, .92, .82))
    def f(t): n = kf(t, [(t0, 2.), (t0 + .55, 13.), (t1, 8.)]); D.pose(at=(-.47, 1.35, 0), yaw=90, h=CHEST, nod=n, lean=n * .35, t=t); P.pose(at=(.47, 1.35, 0), yaw=-90, h=dict(y=.33, z=-.15, tilt=.22, gap=.021, el=.42, ez=-.40), nod=n * .9, lean=n * .3, t=t + 1)
    frames(f); handline(D); sidecam(t0, t1)
@shot('s05', TL['S5'], TL['S6'])
def s05(t0, t1):
    sun = street(); core.expo(0, .10); D = Devotee(eyes=.55, smile=.6); bpy.data.objects.remove(sun.obj) if hasattr(sun, 'obj') else None; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == 'LIGHT' and o.data.type == 'SUN']
    fadeto((.045, .070, .17), .8); M.area('sky', (-1.5, -2.5, 4.), (0, 1.5, 1.), 3., 60, (.38, .50, 1.)); M.spot('dusk', (-3.4, -.6, 2.0), (.3, 1.6, 1.3), 150, (1, .50, .20), 40, .8, .3); M.area('dia', (.02, 1.35, 1.12), (-.5, 1.3, 1.5), .12, 7, (1, .58, .24)); M.area('dk2', (.35, -.6, 1.7), (-.5, 1.35, 1.45), .6, 14, (1, .66, .40)); M.area('rm', (1.6, 2.6, 2.3), (.4, 1.35, 1.5), .5, 26, (1, .62, .32))
    G = mandir.murti('guru', 'indian_village_old_man_famous', 1.70, (.52, 1.35, 0), yaw=-90, keep=.60)
    for m in G.data.materials:                                                                              # his purple shirt becomes saffron
        n = M.NT(m); l = n.p.inputs['Base Color'].links
        if not l: continue
        c = l[0].from_socket; q = n('SeparateColor', Color=c); pu = n.m('SUBTRACT', n.m('MULTIPLY', n.m('ADD', q.outputs[0], q.outputs[2]), .5), q.outputs[1]); v = n.m('ADD', q.outputs[0], q.outputs[2]); e = n('VectorMath', {'operation': 'SCALE'}); e.inputs[0].default_value = (4.2, 1.35, .22); n.l(v, e.inputs['Scale']); n.l(n.mix(n.rng(n.m('DIVIDE', pu, n.m('ADD', n.m('MULTIPLY', v, .5), .004)), .36, .52), c, e.outputs[0]), n.p.inputs['Base Color'])
    B = mats.palette().BRASS; DY = sabha.Lamps([(.0, 1.95, 1.075)], 'dy', B, size=.085); lathe('samai', [(.15, 0), (.16, .02), (.10, .05), (.03, .10), (.022, .30), (.040, .33), (.022, .36), (.020, .62), (.042, .66), (.020, .70), (.018, .98), (.045, 1.02), (.075, 1.05), (.080, 1.065), (0, 1.07)], B, 'dy', loc=(0, 1.95, 0), segs=40, part=False)
    def f(t): u = kf(t, [(t0 - .15, 0.), (TL['FACE'] + .12, 1.)]); D.pose(at=(-.47, 1.35, 0), yaw=90, h=_mix(CHEST, FACE, u), nod=8 + 12 * u, lean=3 + 5 * u, t=t); DY(t)
    frames(f); handline(D); sidecam(t0, t1)


# 6 · for God: his own eyes. The hands rise out of the frame, his forearms make an arch, and the lamps catch
POVT = dict(y=.27, z=.52, tilt=.10, gap=.021, el=.46, ez=.10)
@shot('s06', TL['S6'], TL['S6B'])
def s06(t0, t1):
    fadeto((.010, .016, .032), 1.); core.expo(0, .30); S, m = shrine(); L = shrine_light(); hl = hands_light(5.); haze(.020); D = Devotee(pov=True); fall = mandir.PetalFall(110, (0, 1.7, 1.7), (2.2, 1.4, 2.6)); mandir.petals_on(420, (-1.6, 1.6, .3, 1.5), .005); E0 = {k: o.data.energy for k, o in L.items()}
    def f(t):
        u = kf(t, [(TL['QGOD'] - .10, 0.), (t1 + .05, 1.)]); k = kf(t, [(t0, .16), (TL['QGOD'] - .05, .22), (t1, 1.)]); D.pose(**pov(_mix(POVH, POVT, u), t)); S.lamps(t, k); fall(t)
        for q, o in L.items(): o.data.energy = E0[q] * (.35 + .75 * k)
    frames(f); cam(t0, EYE, LOOK, lens=LENS, fstop=7, focus=1.6); cam(t1 - 1 / FPS, (0, .10, 1.60), (0, 2.2, 1.56), lens=LENS, focus=2.4)


# 6 · for God: on the head. From behind him, against the shrine
@shot('s06b', TL['S6B'], TL['S7'])
def s06b(t0, t1):
    PTS['h'] = lambda t: (D.B.pos('LeftHandMiddle1') + D.B.pos('RightHandMiddle1')) / 2
    fadeto((.010, .016, .032), 1.); core.expo(0, .30); S, m = shrine(); L = shrine_light(); haze(.030); D = Devotee(fit=True); fall = mandir.PetalFall(160, (0, .8, 1.8), (2.6, 3.0, 2.8)); mandir.petals_on(700, (-1.8, 1.8, -1.2, 1.5), .005)
    M.area('rl', (-1.5, .9, 2.4), (0, 0, 1.6), .5, 34, (1, .62, .30)); M.area('rr', (1.5, .9, 2.2), (0, 0, 1.6), .5, 30, (1, .62, .30)); M.area('bk', (.9, -2.6, 2.4), (0, 0, 1.4), 1.4, 34, (.55, .64, 1.)); M.area('bw', (-1.1, -1.9, 1.5), (-.1, 0, 1.6), .7, 30, (1, .66, .40))
    def f(t): D.pose(at=(-.10, .05, 0), yaw=180, h=HEAD, nod=6, t=t); S.lamps(t); fall(t)
    frames(f); cam(t0, (.52, -1.55, 1.12), (.20, 1.2, 1.62), lens=25, fstop=6, focus=1.6); cam(t1 - 1 / FPS, (.44, -1.36, 1.16), (.20, 1.2, 1.66), lens=25, focus=1.45)


# 7 · Hanuman comes down from the tree and stands before Sita, his joined palms on his head
def grove(t0, t1, moon=((-.4, 60, 15.6), 15.5), extra=None):
    bg = M.world([(0, (.020, .050, .105)), (.25, (.010, .028, .075)), (1, (.003, .008, .030))], 1.); core.expo(0, .35); T = yagna.Tailor()
    me = T.mesh(dict(hips=.935, pants=1, lean=.12, twist=0, R=(0, -.10, .40), L=(0, -.10, .40), aR=(-.09, .10, .10), aL=(.09, -.10, .10), head=.1, nm=1, pole=(1., .05, .25), shrug=.32), 'deva', 0, 1, False).copy(); T.done(); fur = mats.stone_mat('fur', (.17, .075, .030), .8, 60., .5, .3)
    for i, m in enumerate(me.materials):
        if m.name.startswith('cskin'): me.materials[i] = fur
    H = bpy.data.objects.new('hanuman', me); coll('han').objects.link(H); H.location = (-.62, 0, 0); H.rotation_euler = (0, 0, math.radians(58)); squeeze(me); [setattr(p_, 'use_smooth', True) for p_ in me.polygons]; sb = H.modifiers.new('sub', 'SUBSURF'); sb.levels = sb.render_levels = 2
    # gold kadas where his hands meet his arms
    wr = np.array(me['wrists']).reshape(2, 2, 3); kg = mats.principled('kada', (.62, .36, .09), .38, .9)
    for e_, w_ in wr:
        e_, w_ = V(e_), V(w_); d_ = (w_ - e_).normalized(); o = core.lathe('kada', [(.030, -.052), (.0400, -.050), (.0425, -.044), (.0395, -.036), (.0385, -.018), (.0385, -.002), (.0395, .010), (.0425, .018), (.0400, .024), (.030, .026)], kg, 'han', loc=w_ + d_ * .004, segs=48, part=False); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d_.to_track_quat('Z', 'Y'); o.parent = H; o.matrix_parent_inverse = Matrix()
    # his head comes from the sculpted Hanuman (its arms hang down, so only the head is used)
    hd = mandir.murti('hhead', 'lord_hanuman', 1.80, (0, 0, 0), g='han', keep=.30); hd.data = hd.data.copy(); k = hd.scale[0]; z0 = hd.location.z; bm = bmesh.new(); bm.from_mesh(hd.data); zt = max(v.co.z for v in bm.verts if abs(v.co.x) < 1e9); hi = [v.co for v in bm.verts if v.co.z * k + z0 > 1.80 * .955]; cx = np.median([c.x for c in hi]); cut = 1.80 * .826
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z * k + z0 < cut or abs(v.co.x - cx) * k > .118], context='VERTS'); cy = np.median([v.co.y for v in bm.verts if v.co.z * k + z0 < cut + .03]); bm.to_mesh(hd.data); bm.free(); nk = V(me['neck']); hd.parent = H; hd.matrix_parent_inverse = Matrix(); hd.location = nk + V((-cx * k, -cy * k + .005, z0 - cut + .010)); hd.rotation_euler = (.0, 0, 0)
    a = np.linspace(0, 1, 120); P = np.stack([0 * a, .14 + .55 * a - .25 * a ** 3, .98 + .10 * np.sin(a * 3) - .30 * np.sin(np.pi * np.minimum(1, a * 1.3)) + 1.05 * a ** 2.2], -1); P[:, 1] += .20 * np.sin(np.clip((a - .55) / .45, 0, 1) * 4.2); M.tube('tail', P, .030, fur, 'han', H, radii=np.where(a < .84, 1 - .42 * a, .65 * (1 - (a - .84) / .16) + .85 * np.sin(np.pi * np.clip((a - .84) / .16, 0, 1) ** .8) + .02), segs=20)
    SI = people.Person('sita', 'indian_woman_in_saree', 1.62); dark = mats.principled('sitadark', (.0035, .0040, .0075), .95); dark.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .12        # Sita is a silhouette, always
    for o in SI.objs(): [o.data.materials.__setitem__(i, dark) for i in range(len(o.data.materials))]
    # the shimshapa tree: a trunk at the right, a branch across the top with leaves and orange blossom
    BK = mats.pbr_mat('bark', 'Wood066', 1.2, (.22, .16, .13), 1., 1.4); br = lambda pts, r: M.tube('br', M_curve(pts), r, BK, 'tree', radii=np.linspace(1, .35, 60)); br([(1.55, .5, -.2), (1.42, .45, 1.0), (1.30, .35, 2.1), (.8, .25, 2.75), (-.2, .15, 3.0), (-1.5, .1, 3.05)], .16); br([(1.34, .36, 1.9), (1.0, .10, 2.12), (.72, -.02, 2.02), (.44, -.08, 1.92), (.20, -.10, 1.98)], .035); br([(.8, .25, 2.75), (.3, .0, 2.55), (-.4, -.1, 2.62)], .05)
    r = np.random.RandomState(3); n = 5200; t_ = r.rand(n); base = np.where(t_[:, None] < .72, np.stack([1.7 - 3.6 * r.rand(n), .15 + .5 * r.randn(n) * .5, 3.42 + .26 * r.randn(n) - .08 * np.abs(r.randn(n))], -1), np.stack([.95 - .85 * r.rand(n), -.05 + .10 * r.randn(n), np.clip(2.12 + .09 * r.randn(n), 2.05, 2.5)], -1)); col = np.where(r.rand(n)[:, None] < .86, np.array([[.030, .095, .022]]) * (.6 + .8 * r.rand(n)[:, None]), np.array([[.95, .24, .02]])); S = M.Swarm('leaves', *M.petal_mesh(.13, .030, .4, -.35, 6, 3), n, M.col_mat('lfm', .5, .3), 'tree', col); S.put(base, np.stack([r.normal(0, .5, n), r.normal(.9, .5, n), r.rand(n) * 6.28], -1), .6 + .7 * r.rand(n))
    mo = bpy.data.objects.new('moon', bpy.data.meshes.new('moon')); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=1.); bm.to_mesh(mo.data); bm.free(); coll('moon').objects.link(mo); mo.location = moon[0]; mo.scale = (moon[1],) * 3; [setattr(p_, 'use_smooth', True) for p_ in mo.data.polygons]; mm = bpy.data.materials.new('moonm'); mm.use_nodes = True; q = M.NT(mm, True); z = q('TexNoise', Scale=1.7, Detail=6., Vector=q('TexCoord').outputs['Object']); e = q('Emission', Color=q.ramp(z.outputs[0], [(.36, (.50, .58, .70)), (.60, (.92, .94, .90))]), Strength=1.5); q.l(e.outputs[0], q.N.new('ShaderNodeOutputMaterial').inputs[0]); mo.data.materials.append(mm)
    G = mats.pbr_mat('grd', 'Ground054', .6, (.30, .34, .40), 1., 1.); box('g', (0, 8, -.05), (40, 40, .1), G, 'gr', part=False); mandir.petals_on(420, (-2, 2, -1.6, 1.6), .006)
    rr = np.random.RandomState(6)
    for i in range(16): bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.); [setattr(v, 'co', v.co * (1 + .25 * math.sin(v.co.x * 5 + i) * math.sin(v.co.z * 6 + i))) for v in bm.verts]; o = core.obj_from_bm('bush', bm, mats.MATS.get('bushm') or mats.principled('bushm', (.010, .020, .022), .9), 'gr', smooth=True); o.location = (-9 + 1.2 * i, 14 + 5 * rr.rand(), .2); o.scale = (1.4, 1., 1.0 + .8 * rr.rand())
    sun = core.Sun(1.); sun(0, 176, 24, 3.0, col=(.62, .76, 1.)); FR = M.area('front', (-.6, -3.2, 1.7), (0, 0, 1.2), 1.6, 5, (.50, .64, 1.)); M.area('warm', (.1, -1.5, .6), (0, 0, 1.3), .8, 2.5, (1, .58, .28)); props.haze_box((0, 9.5, .75), (30, 16, 1.7), density=.085); M.area('mist', (0, 17, 3.2), (0, 2, .4), 9., 2600, (.42, .60, 1.)); fl = yagna.Motes('fly', 60, mats.emit_mat('flym', (.95, 1., .35), 9.), 'fly')
    def f(t):
        B = SI; B.at((.66, .02, 0), -80); B.begin(); X = Matrix.Rotation(-80 * D2R, 3, 'Z') @ V((1, 0, 0)); [B.turn(b, X, 14 * D2R / 2) for b in ('Neck', 'Head')]
        B.arm('Right', V((.60, -.22, 1.76)), V((.8, -.7, 1.3)), (-.2, -.2, 1), (-1, 0, .2), .9); B.arm('Left', V((.44, .06, 1.02)), V((.9, .5, .8)), (-.4, -.3, .5), (0, -.3, 1), .3); B.apply(); extra and extra(t); fl.rise(t, (0, .8, .2), (4, 3, .4), .28, .008, .3, 6.)
    frames(f); print('SITA HEAD', [round(x, 3) for x in SI.pos('Head')], [round(x, 3) for x in SI.pos('HeadTop_End')] if 'HeadTop_End' in SI.B else ''); return SI
@shot('s07', TL['S7'], TL['S7B'])
def s07(t0, t1): M.area('hkey', (.7, -1.9, 2.0), (-.55, 0, 1.6), .5, 20, (.66, .80, 1.)); grove(t0, t1, ((-.4, 60, 16.4), 14.6)); cam(t0, (-.05, -3.75, 1.02), (0, 2., 1.80), lens=27, fstop=5.6, focus=3.75); cam(t1 - 1 / FPS, (-.02, -3.30, 1.05), (0, 2., 1.84), lens=27, focus=3.3)
@shot('s07b', TL['S7B'], TL['S7C'])
def s07b(t0, t1): M.area('hkey', (1.3, -1.5, 1.95), (-.5, 0, 1.6), .5, 26, (.66, .80, 1.)); M.area('hwarm', (.5, -1.2, .9), (-.5, 0, 1.55), .4, 3.2, (1, .62, .32)); grove(t0, t1, ((-13.2, 60, 13.5), 12.5)); cam(t0, (-.22, -1.72, 1.42), (-.55, 0, 1.80), lens=33, fstop=4, focus=1.75); cam(t1 - 1 / FPS, (-.26, -1.58, 1.44), (-.55, 0, 1.82), lens=33, focus=1.6)
@shot('s07c', TL['S7C'], TL['S8'])
def s07c(t0, t1):
    q = TL['DEVI']; r = M.area('devr', (1.25, .55, 1.95), (.62, 0, 1.5), .3, 1, (1, .74, .40)); nm, nk = mandir_glow('nimbus', (1., .60, .20)); c = V((.690, .30, 1.535)); a = np.linspace(0, 2 * np.pi, 97)[:-1]
    NB = []
    for R_, w in ((.215, .0045), (.232, .0018)): NB.append(M.tube('nimb', np.stack([c.x + R_ * np.cos(a), 0 * a + c.y, c.z + R_ * np.sin(a)], -1), w, nm, 'nim', closed=True, segs=10)); NB[-1].visible_shadow = False
    k_ = 40; b_ = np.arange(k_) * 2 * np.pi / k_; RY = M.Swarm('nray', *M.petal_mesh(.075, .0075, .1, .0, 5, 2), k_, nm, 'nim', shadow=False)
    def extra(t):
        k = ss((t - q + .40) / .62); r.data.energy = 6 + 40 * k; nk.default_value = 2.5 + 4.5 * k; z_ = 1e-4 if k < .02 else .50 + .50 * k; [(setattr(o, 'scale', (z_,) * 3), setattr(o, 'location', c * (1 - z_) if k >= .02 else V((0, 0, -50)))) for o in NB];        # hidden until it opens out from behind her head
        g = np.clip(k * 1.6 - .6, 0, 1); RY.put(np.stack([c.x + .243 * np.cos(b_), 0 * b_ + c.y, c.z + .243 * np.sin(b_)], -1), np.stack([0 * b_ + math.pi / 2, -b_, 0 * b_], -1), 0 * b_ + 1e-4 + (.65 + .55 * (np.arange(k_) % 2)) * g)
        n = bpy.data.materials['moonm'].node_tree.nodes; e = next(x for x in n if x.type == 'EMISSION'); rp = next(x for x in n if x.type == 'VALTORGB').color_ramp.elements; e.inputs['Strength'].default_value = 1.5 - .15 * k; rp[0].color = (*_mix((.50, .58, .70), (.98, .46, .12), k), 1); rp[1].color = (*_mix((.92, .94, .90), (1., .74, .34), k), 1)
    grove(t0, t1, ((17., 60, 11.), 13.), extra)
    PTS['sita'] = (.60, .30, 1.50); cam(t0, (.22, -1.78, 1.32), (.62, 0, 1.44), lens=34, fstop=4, focus=1.8); cam(t1 - 1 / FPS, (.26, -1.52, 1.34), (.62, 0, 1.46), lens=34, focus=1.55)
def mandir_glow(name, col):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = M.NT(m, True); v = n('Value'); e = n('Emission', Color=(*col, 1)); n.l(v.outputs[0], e.inputs['Strength']); n.l(e.outputs[0], n('OutputMaterial').inputs[0]); return m, v.outputs[0]
def M_curve(pts, n=60):
    """A smooth curve through a few points (Catmull-Rom)."""
    P = np.array([pts[0]] + list(pts) + [pts[-1]], float); out = []
    for u in np.linspace(0, len(pts) - 1 - 1e-6, n): i = int(u); w = u - i; a, b, c, d = P[i:i + 4]; out.append(.5 * (2 * b + (c - a) * w + (2 * a - 5 * b + 4 * c - d) * w ** 2 + (3 * b - a - 3 * c + d) * w ** 3))
    return np.array(out)


# 8 · dusk: two friends on a hill, seen from behind
def king(T, q, cloth=1, name='arjuna', at=(0, 0, 0), yaw=180.):
    me = T.mesh(q, 'king', cloth, 0).copy(); o = bpy.data.objects.new(name, me); coll('arj').objects.link(o); o.location = at; o.rotation_euler = (0, 0, yaw * D2R); return o
STAND = dict(mk=.95, mw=1.13, hips=.98, lean=.0, twist=0, aR=(-.12, 0, .10), aL=(.12, .03, .10), head=-.06)
@shot('s08', TL['S8'], TL['S9'])
def s08(t0, t1):
    M.world([(0, (.95, .30, .070)), (.07, (.62, .14, .080)), (.20, (.16, .050, .110)), (.45, (.030, .022, .085)), (1, (.006, .008, .035))], 1.); core.expo(0, .15); T = yagna.Tailor()
    A_ = king(T, dict(STAND, R=(-.47, .06, -.02), L=(.14, -.05, -.50), pole=(.3, .25, -.6), head=-.02), 1, 'arjuna', (-.33, 0, 0), 176); K_ = king(T, dict(STAND, R=(-.13, -.06, -.50), L=(.12, -.10, -.50)), 0, 'krishna', (.31, .05, 0), 186); T.done(); nk = V(K_.data['neck'])
    FM = M.col_mat('feath', .5, .2); [K_.data.materials.__setitem__(i, mats.principled('kskin', (.03, .05, .16), .5)) for i, m in enumerate(K_.data.materials) if m.name.startswith('cskin')]
    def feather(at, L, ang):                                                                                     # a peacock feather: a fringe of barbs round a stem, and the eye
        k = 46; u = np.linspace(.25, 1, k); d = np.array([math.sin(ang), 0, math.cos(ang)]); nx = np.array([math.cos(ang), 0, -math.sin(ang)]); M.tube('stem', np.array(at) + np.linspace(0, 1, 12)[:, None] * d * L * .95, .004, mats.principled('stemm', (.35, .26, .08), .5), 'arj')
        P_ = np.concatenate([np.array(at) + u[:, None] * d * L * .82] * 2); rz = np.concatenate([-(math.pi / 2 - ang) + (.95 - .75 * u), -(math.pi / 2 - ang) - (.95 - .75 * u)]); S = M.Swarm('barb', *M.petal_mesh(.12, .013, .1, .0, 6, 2), 2 * k, mats.principled('barbm', (.03, .30, .16), .45, emit=(.02, .22, .12), estr=.5), 'arj'); S.put(P_, np.stack([0 * rz + math.pi / 2, rz, 0 * rz], -1), np.tile(.55 + .75 * np.sin(np.pi * u ** 1.4) , 2))
        c = np.array(at) + d * L * .84
        for j, (r_, col) in enumerate(((.050, (.55, .38, .06)), (.038, (.03, .42, .40)), (.024, (.02, .05, .36)))): e = lathe('eye%d' % j, [(0, 0), (r_, .002), (r_ * .9, .005), (0, .006)], mats.principled('meye%d' % j, col, .35, emit=col, estr=.45), 'arj', loc=c + np.array([0, -.004 * (j + 1), 0]), segs=32, part=False); e.rotation_euler = (math.pi / 2, ang, 0); e.scale = (1, 1.25, 1)
    feather((.345, -.06, 1.80), .40, .42)
    sun = bpy.data.meshes.new('sund'); bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=96, radius=1.); so = core.obj_from_bm('sund', bm, mats.emit_mat('sundm', (1., .46, .13), 2.1), 'sky', loc=(0, 300, 46)); so.rotation_euler = (math.pi / 2, 0, 0); so.scale = (52,) * 3
    G = mats.pbr_mat('hill', 'Ground054', .4, (.10, .06, .04), 1., 1.); G.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .05; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=120, y_segments=120, size=9)
    for v in bm.verts: r = v.co.length; v.co.z = -.045 * max(0, r - .7) ** 1.7 + .02 * math.sin(v.co.x * 5) * math.sin(v.co.y * 4)
    core.obj_from_bm('hillo', bm, G, 'gr', smooth=True); r = np.random.RandomState(4); n = 5200; x, y = r.uniform(-5, 5, n), r.uniform(-3.4, 2.2, n); z = -.045 * np.maximum(0, np.hypot(x, y) - .7) ** 1.7; GR = M.Swarm('grass', *M.petal_mesh(.30, .008, .1, .35, 6, 1), n, M.col_mat('grm', .8, .2), 'gr', np.array([[.10, .075, .02]]) * (.4 + r.rand(n)[:, None])); far = np.hypot(x, y - .2) > .55
    for i, (yy, zz, cc) in enumerate(((90, -9, (.20, .050, .055)), (150, -6, (.33, .085, .065)), (220, -2, (.48, .14, .075)))):
        bm = bmesh.new(); X = np.linspace(-170, 170, 140); q = [bm.verts.new((a_, 0, zz + 9 * math.sin(a_ * .031 + i * 2) + 4 * math.sin(a_ * .083 + i) + 1.2 * math.sin(a_ * .31 + i * 3))) for a_ in X]; w = [bm.verts.new((a_, 0, -80)) for a_ in X]; [bm.faces.new((q[j], q[j + 1], w[j + 1], w[j])) for j in range(len(X) - 1)]; core.obj_from_bm('ridge', bm, mats.emit_mat('ridge%d' % i, cc, 1.), 'sky', loc=(0, yy, 0))
    M.area('rimL', (-2.2, 3., 2.6), (0, 0, 1.3), 1., 120, (1, .50, .20)); M.area('rimR', (2.2, 3., 2.6), (0, 0, 1.3), 1., 120, (1, .50, .20)); M.area('bk', (0, -4, 3), (0, 0, 1.2), 2., 9, (.45, .45, 1.)); dust = yagna.Motes('gold', 160, mats.emit_mat('goldd', (1, .60, .22), 5.), 'dust')
    def f(t): w = t * 1.5 + x * .9 + y * .4; GR.put(np.stack([x, y, z], -1), np.stack([0 * x, -1.25 + .10 * np.sin(w), r_[0] + .15 * np.sin(w * .7)], -1), r_[1] * far + 1e-4); dust.rise(t, (0, 2, 0), (4, 5, .5), .25, .006, .3, 8.)
    r_ = (r.rand(n) * 6.28, .5 + .9 * r.rand(n)); frames(f); cam(t0, (0, -4.1, .92), (0, 20, 3.9), lens=30, fstop=8, focus=4.1); cam(t1 - 1 / FPS, (0, -3.3, 1.02), (0, 20, 3.6), lens=30, focus=3.3)


# 9 · Arjuna sees who his friend is
def vishwa(t0, t1, f0, bow=False):
    """The battlefield of light; f0 = when the form starts to open."""
    from rk import vishwarupa as vw
    M.world([(0, (.16, .045, .014)), (.10, (.060, .016, .028)), (.35, (.012, .008, .034)), (1, (.002, .003, .014))], 1.); core.expo(0, .1); R = vw.Vishwarupa(); R.root.location = (0, 85, 35.5); R.root.scale = (42,) * 3; SU = vw.ThousandSuns((0, 112, 74), 62, .62, k=14.); T = yagna.Tailor()
    AR = king(T, dict(mk=.95, mw=1.13, hips=.46, lean=.34, twist=0, R=(0, -.28, .0), L=(0, -.28, .0), aR=(-.12, .40, .07), aL=(.12, .40, .07), head=.55, nm=1, kn=1) if bow else dict(STAND, R=(-.15, -.05, -.50), L=(.15, -.05, -.50), head=-.45)); T.done()
    G = mats.pbr_mat('kg', 'Ground080', .30, (.24, .135, .090), 1., .8); G.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.; box('g', (0, 60, -.05), (400, 200, .1), G, 'gr', part=False); props.haze_box((0, 60, 2.5), (260, 110, 5), density=.018)
    LT = [M.area('sunl', (0, 60, 46), (0, 0, 1), 30, 60000, (1, .60, .26)), M.area('chest', (-26, 30, 50), (0, 85, 60), 18, 42000, (1, .66, .36)), M.area('up', (30, 30, 4), (0, 85, 30), 26, 26000, (.30, .42, 1.))]; E0 = [q.data.energy for q in LT]; wb = core.sc.world.node_tree.nodes['Background'].inputs[1]
    for q in LT: q.data.volume_factor = .15
    M.area('bk', (-1.5, -4, 3), (0, 0, 1.2), 1.5, 20, (.45, .55, 1.)); dust = yagna.Motes('gold', 500, mats.emit_mat('goldd', (1, .60, .22), 8.), 'dust')
    def f(t):
        u = ss((t - f0 - .12) / 2.0); k = ss((t - f0) / 1.1); R.pose(t, u); SU(t, .02 + .98 * ss((t - f0 - .15) / 2.0)); R.inner.default_value = k; R.rim.default_value = 1.1 * k; SU.glow.outputs[0].default_value *= .06 + .94 * k; wb.default_value = .25 + .75 * k
        for q, e in zip(LT, E0): q.data.energy = e * (.015 + .985 * k)
        dust.rise(t, (0, 5, 0), (7, 9, .5), .7, .009, .3, 5.)
    frames(f); return R, SU
@shot('s09', TL['S9'], TL['S9B'])
def s09(t0, t1): vishwa(t0, t1, t0 + .05); cam(t0, (0, -5.2, .62), (0, 20, 4.4), lens=26, fstop=11, focus=6); cam(t1 - 1 / FPS, (0, -8.6, .50), (0, 20, 9.2), lens=22, focus=10)
@shot('s09b', TL['S9B'], TL['S10'])
def s09b(t0, t1): vishwa(t0, t1, t0 - 4); cam(t0, (0, 2, 26), (0, 85, 58), lens=30, fstop=22, focus=90, interp='LINEAR'); cam(t1 - 1 / FPS, (0, 34, 50), (0, 85, 60), lens=30, focus=55, interp='LINEAR')


# 10 · he folds his hands, trembling; then he is on his knees
@shot('s10', TL['S10'], TL['S10B'])
def s10(t0, t1):
    M.world([(0, (.42, .13, .035)), (.12, (.26, .070, .035)), (.35, (.070, .020, .045)), (1, (.006, .006, .030))], 1.); core.expo(0, .2); from rk import vishwarupa as vw; T = yagna.Tailor(); SU = vw.ThousandSuns((26, 60, 15), 24, .30, k=10.); N = 15; ME = []
    for i in range(N): u = ss(i / (N - 1)); z = -.42 + (.42 - .13) * u; ME.append(T.mesh(dict(STAND, lean=.03 + .07 * u, head=-.20 + .42 * u, nm=1, R=(0, -.12 - .14 * u, z), L=(0, -.12 - .14 * u, z), gap=.26 * (1 - u) + .028, pole=(.8, .15, -.3)), 'king', 1, 0).copy())
    for q in ME:
        nz = q['neck'][2]; hb = [v for v in q.vertices if v.co.y < -.30 and v.co.z < nz + .12]
        if hb: yc = np.mean([v.co.y for v in hb]); top = max(v.co.z for v in hb)
        for v in hb: k = min(1., max(0., (v.co.z - top + .19) / .05)); v.co.y = yc + (v.co.y - yc) * (1 - k * .40)
    T.done(); o = bpy.data.objects.new('arjuna', ME[0]); coll('arj').objects.link(o); M.area('key', (2.0, 1.5, 2.2), (0, 0, 1.45), .7, 95, (1, .66, .32)); M.area('fill', (-.6, -2.4, 1.6), (0, 0, 1.3), 1.2, 1.6, (.50, .48, 1.)); M.area('rim', (-1.6, 1.8, 2.4), (0, 0, 1.5), .6, 34, (1, .50, .24)); dust = yagna.Motes('gold', 420, mats.emit_mat('goldd', (1, .60, .22), 8.), 'dust')
    def f(t):
        u = (t - TL['FOLD'] + .30) / 1.0; o.data = ME[max(0, min(N - 1, int(round(ss(u) * 0 + max(0, min(1, u)) * (N - 1)))))]; tr = ss((t - TL['TREM'] + .35) / .3); o.location = (.0022 * tr * math.sin(t * 71), .0016 * tr * math.sin(t * 57 + 1), .0014 * tr * math.sin(t * 83)); o.rotation_euler = (.0035 * tr * math.sin(t * 64), 0, 68 * D2R + .003 * tr * math.sin(t * 49)); SU(t, 1.); dust.rise(t, (.3, 1.5, .4), (3, 3, .8), .55, .007, .3, 5.)
    frames(f); cam(t0, (-.10, -2.55, 1.42), (.10, 0, 1.40), lens=40, fstop=4, focus=2.5); cam(t1 - 1 / FPS, (-.04, -2.10, 1.44), (.10, 0, 1.45), lens=40, focus=2.05)
@shot('s10b', TL['S10B'], TL['S11'])
def s10b(t0, t1): vishwa(t0, t1, t0 - 4, bow=True); cam(t0, (0, -4.3, .46), (0, 20, 7.0), lens=22, fstop=11, focus=5); cam(t1 - 1 / FPS, (0, -5.6, .46), (0, 20, 8.2), lens=22, focus=6)


# 11 · the ask: God's view of him. His hands go to each place as it is named
@shot('s11', TL['S11'], TL['CARD'] + .45)
def s11(t0, t1):
    fadeto((.010, .016, .034), 1.); core.expo(0, .25); D = Devotee(eyes=1., smile=.9, fit=True); r = np.random.RandomState(7)
    box('bw', (0, -4.4, 2), (9, .1, 6), mats.pbr_mat('bwl', 'Tiles144', .7, (.30, .10, .065), 1., .8), 'bg', part=False); box('fl', (0, -1, -.05), (9, 8, .1), mats.principled('flm', (.05, .018, .012), .35), 'bg', part=False); G = mandir.Garlands('bg')
    for i in range(11): x = -2.1 + .42 * i; G.string((x, -2.5 - .25 * (i % 2), 3.4), (x, -2.5 - .25 * (i % 2), 1.25 + .5 * r.rand()), 0, .045, (('orange', 'gold'), ('white', 'rose'), ('gold', 'orange'))[i % 3], 5)
    G.done(); n = 90; B = M.Swarm('bok', *M.ico(1., 2), n, mats.emit_mat('bokm', (1, .52, .16), 26.), 'bg', shadow=False); P = np.stack([r.uniform(-2.4, 2.4, n), r.uniform(-4.2, -2.6, n), r.choice([.55, .95, 1.35, 1.75, 2.15, 2.55], n) + .04 * r.randn(n)], -1)
    M.area('low', (.25, .95, .85), (0, 0, 1.45), .55, 15, (1, .56, .22)); M.area('key', (-.75, 1.15, 1.95), (0, 0, 1.5), .5, 17, (1, .72, .46)); M.area('rl', (.9, -.9, 2.2), (0, 0, 1.5), .5, 34, (.42, .56, 1.)); M.area('rr', (-.9, -.9, 2.1), (0, 0, 1.5), .5, 40, (1, .58, .26)); M.area('bgl', (0, -1.6, 3.4), (0, -3.4, 1.6), 1.5, 60, (1, .56, .26)); fall = mandir.PetalFall(70, (0, .1, 1.6), (2.4, 1.6, 2.4))
    def f(t):
        h = kf(t, [(TL['AF'] - .28, CHEST), (TL['AF'] + .10, FACE), (TL['AH'] - .30, FACE), (TL['AH'] + .12, HEAD)]); c = D.pose(at=(0, 0, 0), yaw=180, h=h, nod=kf(t, [(TL['AF'] - .3, 7.), (TL['AH'], 9.), (TL['AH'] + .4, 13.)]), t=t); s.c = c; B.put(P, np.zeros((n, 3)), .014 * (1 + .25 * np.sin(t * 7 + np.arange(n)))); fall(t)
    s = type('q', (), {})(); frames(f); [PTS.__setitem__(k, (lambda z: lambda t: V((-.30, .20, s.c.z + z)))(z)) for k, z in (('chest', -.09), ('face', .155), ('head', .435))]
    cam(t0, (-.02, 2.05, 1.46), (-.11, 0, 1.47), lens=40, fstop=2., focus=2.0); cam(t1 - 1 / FPS, (-.02, 1.92, 1.47), (-.11, 0, 1.49), lens=40, focus=1.87)


def main():
    global cam
    n = A['shot']; t0, t1, fn = SHOTS[n]; core.setup(t1, spp=int(A.get('spp', 24))); ee = core.sc.eevee
    for k, v in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('shadow_pool_size', '1024')):
        try: setattr(ee, k, v)
        except Exception as e: print('eevee opt', k, e)
    cam = core.Cam(clip_end=4000); random.seed(161); mats.palette(); fn(t0, t1); print('BUILT', n, len(bpy.data.objects), flush=True); people.bake_subsurf()
    if 'track' in A:
        from bpy_extras.object_utils import world_to_camera_view as w2c; out = {}
        for fr in range(F(t0), F(t1 - 1 / FPS) + 1):
            core.sc.frame_set(fr); t = (fr - 1) / FPS
            for k, p in PTS.items(): v = w2c(core.sc, core.sc.camera, V(p(t) if callable(p) else p)); out.setdefault(k, []).append([fr - 1, round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), round(v.z, 2)])
        os.makedirs(os.path.join(core.ROOT, 'out/namaste_bl/track'), exist_ok=True); json.dump(out, open(os.path.join(core.ROOT, 'out/namaste_bl/track', n + '.json'), 'w')); print('RENDER DONE track'); return
    if 'dbglight' in A: M.area('dbg', (0, -3, 2.6), (0, 0, 1.4), 2., 160, (1, 1, 1))
    if 'mid' in A: A['stills'] = ','.join('%.2f' % (t0 + (t1 - t0) * float(x)) for x in A['mid'].split('/'))
    if 'render' in A: A['frames'] = '%f:%f' % (t0, t1 - 1 / FPS)
    core.run(A.get('out', 'out/namaste_plates'), t1, cam)
main()
