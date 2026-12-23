# blender/onehand.py: "This ONE salute wipes out every GOOD thing you've ever done" (ad 162). Every shot is its own small Blender scene, built only
# when it is asked for (tools/onehand_render.sh). Times are reel seconds. The scooter rides along +Y at x = 0; the temple stands on the left (-X), as roads run in India.
#   blender -b --factory-startup -P blender/onehand.py -- --shot=s01 --stills=0 --pct=40 --out=out/onehand_bl
import os, sys, math, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from rk import core, mats, people, props, lamps, macro as M, mandir, world, temple, virabhadra, beasts, lotus_lake as LL, garuda, yagna
from rk.core import K, show, F, FPS, A, box, lathe, coll
V = Vector; UP = V((0, 0, 1)); D2R = math.pi / 180
SHOTS = {}; PTS = {}; TL = (core.load_tl('out/onehand_bl/tl.json') if os.path.exists(os.path.join(core.ROOT, 'out/onehand_bl/tl.json')) else {}); fexp = math.exp        # PTS: points the overlay needs on screen (a position, or a function of t)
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


frames = lambda fn: (people.on_frame(fn), fn(0.))
# ------------------------------------------------------------------ him: the boy, in a kurta
KURTA = (.36, .31, .23)
def squeeze(me, band=.215):
    """Seen side on, joined palms show a spread hand: draw the fingers of the topmost pair of hands together (mesh facing -Y)."""
    top = max(v.co.z for v in me.vertices); yc = np.mean([v.co.y for v in me.vertices if v.co.z > top - .15])
    for v in me.vertices:
        if v.co.z > top - band: k = ss((v.co.z - top + band) / .09); v.co.y = yc + (v.co.y - yc) * (1 - k * (.42 + .30 * max(0, (v.co.z - top + .10) / .10)))
class Devotee:
    """The teenager GLB in a crimson kurta with a gold hem. namaste(h) folds the hands: h = dict(y, z, tilt) from the middle of his shoulders."""
    def __init__(s, pov=False, col=KURTA, name='boy', glb='indian_teenager', h=1.72, sleeves=True, eyes=0., smile=0., fit=False, shoes=False):
        s.B = B = people.Person(name, glb, h)
        if smile: people.smile(B, smile)
        if eyes: people.close_eyes(B, eyes)
        people.soften(B, sss=.06); s.pov = pov
        if 'outfit_shoes' in B.mesh and not shoes: bpy.data.objects.remove(B.mesh.pop('outfit_shoes'))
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
        m = mats.pbr_mat('kurta', 'Fabric030', 5., tuple(c * 6.5 for c in col), 1., .8); E = mats.pbr_mat('hem', 'Fabric030', 5., tuple(c * 6. for c in col), 1., .8)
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
            for o, p0, p1, k0, k1 in (((ua, a, b, .0, 1.), (fa, b, c, 0., .92), (cu, b, c, 0., .92)) if el else ((cu, b, c, 0., .97),)): d = p1 - p0; o.matrix_world = Matrix.Translation(p0 + d * k0) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((*((1, 1) if el else (.90, .90)), d.length * (k1 - k0), 1))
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
RIDE = dict(y=.285, z=-.035, tilt=.16, gap=.020, el=.42, ez=-.30)
FACE = dict(y=.24, z=.075, tilt=.16, gap=.020, el=.42, ez=-.22)
HEAD = dict(y=.070, z=.352, tilt=.08, gap=.020, el=.70, ez=.20, shrug=.24)



# ------------------------------------------------------------------ the scooter
def scooter(col=(.030, .235, .215), L=1.78, g='scooter'):
    """The owner's GLB (one fused mesh), its pink paint turned to `col`, standing on z = 0 with its nose along +Y and the middle of its wheelbase at the origin."""
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(core.ROOT, 'assets/glb/vintage_pink_retro_scooter__classic_3d_model.glb')); new = [o for o in bpy.data.objects if o not in before]
    o = [q for q in new if q.type == 'MESH'][0]; mw = o.matrix_world.copy(); o.parent = None; o.data.transform(mw); o.matrix_world = Matrix(); [bpy.data.objects.remove(q) for q in new if q is not o]
    me = o.data; q = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', q); q = q.reshape(-1, 3); k = L / (q[:, 0].max() - q[:, 0].min()); q = np.stack([-q[:, 1], q[:, 0], q[:, 2] - q[:, 2].min()], -1) * k; me.vertices.foreach_set('co', q.ravel()); me.update()
    for c in list(o.users_collection): c.objects.unlink(o)
    coll(g).objects.link(o); o.name = 'scooter'
    m = o.material_slots[0].material; b = m.node_tree.nodes['Principled BSDF']; n = b.inputs['Base Color'].links[0].from_node
    while n.type != 'TEX_IMAGE': n = [i.links[0].from_node for i in n.inputs if i.links and i.type == 'RGBA'][0]
    im = n.image; a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(-1, 4); r_, g_, b_ = a[:, 0], a[:, 1], a[:, 2]
    pink = np.clip((np.minimum(r_ - g_, r_ - b_) - .05) / .10, 0, 1) * np.clip((b_ - g_ * .82) / .10, 0, 1); lum = r_ / max(.05, np.median(r_[pink > .9]) if (pink > .9).any() else .8); S = np.array(col) ** (1 / 2.2)
    a[:, :3] = a[:, :3] * (1 - pink[:, None]) + np.clip(S[None] * lum[:, None], 0, 1) * pink[:, None]; im2 = bpy.data.images.new('scooter_col', *im.size); im2.pixels.foreach_set(a.ravel()); im2.update(); im2.pack(); n.image = im2; print('SCOOTER paint', round(float((pink > .5).mean()), 3), 'size', q.max(0) - q.min(0))
    # a round speedometer on the headset, which the model leaves blank
    ch = mats.principled('chrome', (.80, .80, .82), .12, 1.); fc = mats.principled('dial', (.86, .83, .74), .35); ink = mats.principled('ink', (.02, .02, .025), .5); red = mats.principled('needle', (.75, .03, .02), .4); e = bpy.data.objects.new('speedo', None); coll(g).objects.link(e)
    P = [lathe('sp_r', [(.050, 0), (.054, .004), (.054, .016), (.049, .022), (.045, .018), (.045, .010)], ch, g, segs=64, part=False), lathe('sp_f', [(.046, 0), (.046, .011), (0, .0112)], fc, g, segs=64, part=False), lathe('sp_c', [(.005, .010), (.005, .017), (0, .018)], ink, g, segs=20, part=False)]
    for i in range(11): t = (-130 + 26 * i) * D2R; w = .0022 if i % 2 else .0034; c = box('sp_t', (.037 * math.sin(t), .037 * math.cos(t), .0118), (w, .010 if i % 2 == 0 else .006, .0012), ink, g, part=False); c.rotation_euler = (0, 0, -t); P.append(c)
    nd = box('sp_n', (0, 0, .014), (.0026, .066, .0014), red, g, part=False); nd.data.transform(Matrix.Translation((0, .016, 0))); nd.rotation_euler = (0, 0, 40 * D2R); P.append(nd)
    for p in P: p.parent = e
    return o, e, nd, q


# ------------------------------------------------------------------ the road in the morning
def road(L=140):
    AS = mats.pbr_mat('asphalt', 'Asphalt026C' if os.path.isdir(os.path.join(core.ROOT, 'assets/bl/tex/Asphalt026C')) else 'Ground054', .30, (.80, .76, .72), 1.6, .8, var=.25); DI = mats.pbr_mat('dirt', 'Ground054', .35, (1., .80, .62), 1., 1., var=.2); W = mats.pbr_mat('kerb', 'PaintedPlaster017', .8, (.92, .90, .84), 1., 1., var=.2); BK = mats.pbr_mat('kerbk', 'PaintedPlaster017', .8, (.06, .06, .065), 1., 1.)
    box('gr', (0, L / 2 - 20, -.08), (90, L, .1), DI, 'road', part=False); box('rd', (.9, L / 2 - 20, -.05), (6.4, L, .1), AS, 'road', part=False)
    for i in range(int(L / 3)): box('ln', (.9, -18 + 3 * i, .0015), (.11, 1.5, .004), W, 'road', part=False)
    for i in range(int(L / .9)): box('kb', (-2.52, -18 + .9 * i, .03), (.22, .88, .20), W if i % 2 else BK, 'road', bevel=.015, part=False)
    n = 700; r = np.random.RandomState(4); v = M.petal_mesh(.09, .03, .2, .2, 4, 3); S = M.Swarm('litter', *v, n, M.col_mat('lit', .7, .1), 'road', np.array([[.40, .22, .05], [.22, .20, .05], [.50, .30, .08]])[r.randint(0, 3, n)]); S.put(np.stack([np.where(r.rand(n) < .6, r.uniform(-4.5, -1.6, n), r.uniform(-1.6, 4.5, n)), r.uniform(-6, 40, n), 0 * r.rand(n) + .012], -1), np.stack([r.rand(n) * .5, r.rand(n) * .5, r.rand(n) * 6.28], -1), .5 + r.rand(n))
def tree(x, y, h=6.5, R=2.6, seed=1, n=6500, cols=((.055, .15, .020), (.10, .22, .030), (.17, .28, .045)), ls=1.):
    BK = mats.MATS.get('bark') or mats.pbr_mat('bark', 'Rock030', .9, (.34, .22, .14), 1., 1.6); r = np.random.RandomState(seed); base = V((x, y, 0)); top = V((x + r.uniform(-.4, .4), y + r.uniform(-.4, .4), h * .55))
    M.tube('trunk', np.array([base + (top - base) * u + V((.12 * math.sin(u * 5 + seed), .1 * math.cos(u * 4 + seed), 0)) for u in np.linspace(0, 1, 9)]), .24, BK, 'trees', radii=np.linspace(.30, .16, 9)); C = []
    for i in range(7): a = i * 2.4 + seed; e = top + V((math.cos(a) * R * .62, math.sin(a) * R * .62, h * (.10 + .30 * r.rand()))); C.append(e); M.tube('limb', np.array([top + (e - top) * u + V((0, 0, .25 * math.sin(u * 3.1))) for u in np.linspace(0, 1, 6)]), .08, BK, 'trees', radii=np.linspace(.13, .035, 6))
    C.append(top + V((0, 0, h * .38))); C = np.array(C); i = r.randint(0, len(C), n); d = r.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; P = C[i] + d * (r.rand(n) ** .4)[:, None] * np.array([R * .55, R * .55, R * .42]); col = np.array(cols)[r.choice(len(cols), n, p=[.4, .4, .2])] * (.6 + .6 * r.rand(n))[:, None]
    S = M.Swarm('leaf', *M.petal_mesh(.20, .055, .3, .2, 3, 2), n, mats.MATS.get('leafm') or M.col_mat('leafm', .5, .25, noise=.1), 'trees', col); S.put(P, r.rand(n, 3) * 6.28, ls * (.7 + .7 * r.rand(n)))
def house(x, y, w, d, h, col, side=1, seed=0):
    """A plain town house whose front faces the road; side = 1: it stands on the right."""
    r = random.Random(seed); m = mats.pbr_mat('hs%d' % seed, 'PaintedPlaster017', .45, col, 1., .9, var=.22); T = mats.pbr_mat('hst%d' % seed, 'PaintedPlaster017', .5, tuple(min(1, c * .5 + .5) for c in col), 1., .6); D = mats.principled('hd%d' % seed, r.choice(((.02, .13, .20), (.12, .05, .025), (.03, .14, .07))), .5); fx = x - side * w / 2
    box('hb', (x, y, h / 2), (w, d, h), m, 'town', part=False); box('hp', (x, y, h + .25), (w + .2, d + .1, .12), T, 'town', bevel=.02, part=False); box('hp2', (fx, y, h + .55), (.12, d, .55), m, 'town', part=False)
    for f in range(int(h // 3)):
        z = 3 * f; box('slab', (fx - side * .35, y, z + 2.85), (.9, d + .06, .12), T, 'town', bevel=.02, part=False)
        for i in range(int(d // 1.7)):
            yy = y - d / 2 + .95 + 1.7 * i; dr = f == 0 and i % 2 == 0; H = 2.1 if dr else 1.2; zc = z + (H / 2 + .05 if dr else 1.55); box('wf', (fx, yy, zc), (.10, 1.06, H + .16), T, 'town', bevel=.02, part=False); box('wd', (fx - side * .03, yy, zc), (.10, .86, H), D, 'town', part=False); box('wb', (fx - side * .08, yy, zc), (.04, .05, H), T, 'town', part=False)
        if f: [lathe('rl', [(.014, 0), (.014, .85)], D, 'town', loc=(fx - side * .76, y - d / 2 + .16 * i, z - .09), segs=6, part=False) for i in range(int(d / .16))]; box('rt', (fx - side * .76, y, z + .78), (.05, d, .05), D, 'town', part=False)
def wires(ys=(3, 17, 31, 47, 63), x=4.75):
    P = mats.principled('pole', (.30, .29, .28), .85); W = mats.principled('wire', (.012, .012, .014), .6); [lathe('pl', [(.11, 0), (.07, 7.2), (0, 7.2)], P, 'town', loc=(x, y, 0), segs=14, part=False) for y in ys]; [box('arm', (x, y, z), (1.3, .08, .08), P, 'town', part=False) for y in ys for z in (6.4, 6.9)]
    for a, b in zip(ys, ys[1:]):
        for dx in (-.55, -.15, .5): M.tube('wr', np.array([(x + dx, a + (b - a) * u, 6.95 - .55 * 4 * u * (1 - u)) for u in np.linspace(0, 1, 14)]), .012, W, 'town', segs=5)
def shrine_by_road(at=None, yaw=None, k=None):
    """The Nagara temple, whitewashed, its courses picked out in saffron, scaled to a town temple and turned to the road. Returns (root, door position)."""
    at, yaw, k = at or TB['at'], TB['yaw'] if yaw is None else yaw, k or TB['k']; P = mats.palette(); P['SAND'] = mats.pbr_mat('lime', 'PaintedPlaster017', .55, (1.0, .92, .78), 1., 1.1, var=.16); P['SAND_P'] = mats.pbr_mat('geru', 'PaintedPlaster017', .55, (.98, .38, .085), 1., 1.0, var=.16); P['GRAN'] = mats.pbr_mat('tflo', 'Tiles144', .7, (.80, .74, .66), .8, .6); P['INNER'] = mats.pbr_mat('tinn', 'PaintedPlaster017', .5, (.95, .50, .20), 1., .8)
    P['SAFFRON'] = mats.principled('flagc', (.80, .13, .008), .8)
    before = set(bpy.data.objects); tp = temple.build(mandapa_on=False); y0 = -temple.SH - temple.ANTARALA_L
    for o in [q for q in bpy.data.objects if q not in before and q.name.startswith(('jag', 'step'))]: bpy.data.objects.remove(o)
    for i, (dz, inset) in enumerate(((.35, 0), (.35, .3), (.3, .6))): z0 = (0, .35, .70)[i]; box('jag%d' % i, (0, (y0 - 3.2 + 6.0) / 2, z0 + dz / 2), (13. - 2 * inset, 6.0 - y0 + 3.2 - 2 * inset, dz), P.SAND_P if i == 1 else P.SAND, bevel=.05)
    for i in range(5): box('step%d' % i, (0, y0 - 3.2 - .3 * (4 - i) - .3, (i + .5) * .2), (3.6, .6 + .6 * (4 - i), .2), P.SAND_P if i % 2 else P.SAND, bevel=.02)
    for q in [q for q in bpy.data.objects if q.name.startswith('bam')]: q.data.materials[0] = P.SAND
    if 'shukdisc' in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects['shukdisc'])
    a = np.arange(16) * 2 * np.pi / 16; R = M.Swarm('ros', *M.petal_mesh(.78, .20, .4, .1, 6, 4), 16, P.SAND_P, 'temple'); R.put(np.stack([.16 * np.cos(a), 0 * a - temple.SH - 1.58, temple.WALL_TOP + 2.0 + .16 * np.sin(a)], -1), np.stack([0 * a + math.pi / 2, -a, 0 * a], -1)); q = lathe('rosc', [(.26, 0), (.22, .12), (0, .17)], P.BRASS, 'temple', loc=(0, -temple.SH - 1.60, temple.WALL_TOP + 2.0), segs=32, part=False); q.rotation_euler = (math.pi / 2, 0, 0)
    for sx in (-1, 1): temple.pillar('pp%d' % sx, sx * 1.75, y0 - 2.2, 4.0, temple.PL + .1, P.SAND)
    box('porch', (0, y0 - 1.1, temple.PL + 4.75), (5.2, 3.4, .35), P.SAND_P, bevel=.06); [box('pr%d' % i, (0, y0 - 1.1, temple.PL + 5.1 + .42 * i), (4.6 - 1.1 * i, 3.0 - .7 * i, .42), P.SAND, bevel=.05) for i in range(4)]; lathe('pkal', [(0, 0), (.2, 0), (.34, .25), (.26, .5), (.1, .6), (.06, .95), (0, 1.0)], P.BRASS, loc=(0, y0 - 1.1, temple.PL + 6.8), segs=24)
    fl, po = bpy.data.objects['flag'], bpy.data.objects['flagpole']; po.location = (1.5, -1.3, tp['top'] - 1); po.scale = (2.2, 2.2, 2.0); fl.location = (1.5 + 1.5, -1.3, tp['top'] + 4.6); fl.scale = (1.9, 1, 2.1)
    G = mandir.Garlands('garland'); yf = y0 - 2.75
    for i in range(6): G.string((-2.5 + 1.0 * i - .0, yf, 5.55), (-1.5 + 1.0 * i, yf, 5.55), .42, .10) if i < 5 else None
    for i in range(6): G.string((-2.5 + 1.0 * i, yf, 5.55), (-2.5 + 1.0 * i, yf, 4.25 if 0 < i < 5 else 2.4), 0, .10, ('orange', 'gold', 'white'), 3)
    G.done(); BR = P.BRASS; lathe('bell', [(.30, 0), (.27, .06), (.20, .22), (.17, .40), (.08, .50), (.03, .54), (.03, .60), (0, .60)], BR, 'garland', loc=(0, y0 - 2.2, 3.75), segs=40, part=False); lathe('bch', [(.02, 0), (.02, 1.2)], BR, 'garland', loc=(0, y0 - 2.2, 4.3), segs=8, part=False)
    god = lathe('god', [(.55, 0), (.60, .4), (.55, 1.3), (.35, 1.7), (.33, 2.2), (.22, 2.6), (0, 2.8)], mats.emit_mat('godm', (1, .50, .13), 3.2), 'garland', loc=(0, .9, temple.FL + .4), segs=32, part=False)
    e = bpy.data.objects.new('troot', None); coll('temple').objects.link(e); L = [core.point_light('sl%d' % i, p, en, (1, .55, .20), .4, 'garland') for i, (p, en) in enumerate((((0, -1.6, 3.4), 420), ((0, y0 + .8, 3.6), 210), ((0, y0 - 1.6, 4.6), 160)))]
    for o in [q for q in bpy.data.objects if q not in before and q is not e and q.parent is None]: o.parent = e
    e.scale = (k,) * 3; e.rotation_euler = (0, 0, yaw * D2R); e.location = (*at, 0); [setattr(l.data, 'energy', l.data.energy * k * k) for l in L]; return e
def town():
    road(); shrine_by_road(); wires(); H = ((8.4, 4., 5., 6., 3.4, (.98, .72, .30)), (8.6, 11.2, 5., 7., 6.4, (.42, .66, .74)), (8.4, 19., 5., 7., 3.6, (.95, .55, .45)), (8.8, 27.5, 5., 8., 6.4, (.96, .84, .52)), (8.4, 36.5, 5., 8., 6.4, (.55, .74, .58)), (8.6, 46., 5., 9., 3.6, (.95, .66, .36)))
    for i, (x, y, w, d, h, c) in enumerate(H): house(x, y, w, d, h, c, 1, i)
    for i, (x, y, w, d, h, c) in enumerate(((-7.6, 31.5, 5., 8., 3.6, (.44, .64, .76)), (-7.6, 37.5, 5., 8., 6.4, (.96, .74, .42)), (-7.4, 47., 5., 9., 3.6, (.92, .56, .50)), (-8.2, 1.5, 5., 6., 3.4, (.60, .76, .62)), (-22., 27., 6., 9., 6.4, (.95, .66, .40)), (-15.5, 33., 6., 8., 3.6, (.52, .66, .78)))): house(x, y, w, d, h, c, -1, 20 + i)
    for i, (x, y, h, R) in enumerate(((-4.4, 29.5, 6.2, 2.6), (5.6, 9.0, 5.2, 1.9), (-5.6, 4.2, 4.6, 1.6), (5.4, 32., 7., 2.8), (-4.2, 43., 7., 2.8), (-5.0, 60., 9., 4.), (6.4, 62., 9., 4.), (-2.0, 82., 10., 4.6), (4.6, 86., 10., 4.6), (-13.5, 26., 8., 3.4), (-17., 21., 7., 3.2), (-19., 32., 9., 4.), (-17., 11., 8., 3.6), (-22., 3., 9., 4.2), (-25., 15., 9., 4.4), (-13., 5., 6., 2.6), (-27., 25., 10., 4.6))): tree(x, y, h, R, i + 1)


# ------------------------------------------------------------------ him on the scooter
TB = dict(at=(-6.9, 17.0), yaw=46., k=.50)
SAL0 = dict(p=(.105, .075, 1.505), f=(-.46, -.42, .78), n=(-.14, -.88, -.46), pole=(.75, -.30, .80), c=(.10, .07, .10, .16), k=1.)
FORE = dict(p=(.150, -.165, 1.560), f=(-.62, -.42, .66), n=(-.30, -.80, -.52), pole=(.80, -.30, .95), c=(.14, .12, .14, .20), k=1.)
CHST = dict(p=(.120, -.060, 1.330), f=(-.86, -.10, .50), n=(-.20, -.96, -.10), pole=(.80, -.35, .85), c=(.16, .14, .16, .22), k=1.)
def grip(S, sg=1, dz=0.): return dict(p=(sg * (S['gx'] + .070), S['gy'] - .052, S['gz'] + .062 + dz), f=(sg * .34, 1, -.20), n=(0, -.20, -1), pole=(sg * .80, -.55, .45), c=(1.0, 1.05, 1.1, 1.15), k=0.)
def rider(pov=True, eyes=0., smile=.5):
    D = Devotee(pov=pov, shoes=not pov, smile=0. if pov else smile, eyes=eyes); T = [mats.principled('kal%d' % i, c, .75) for i, c in enumerate(((.55, .012, .010), (.80, .42, .03)))]; q = np.linspace(0, 6.283, 40)
    D.kal = [M.tube('kal', np.stack([.0315 * np.cos(q), .0265 * np.sin(q), 0 * q + z + .002 * np.sin(q * 2 + z * 900)], -1), .0026, T[1 if i == 2 else 0], 'sleeve', closed=True, segs=8) for i, z in enumerate((-.008, -.003, .002, .007, .012))]
    if not pov: D.helm = helmet()
    return D
def helmet(col=(.86, .84, .78), stripe=(.80, .16, .02)):
    """An open-face scooter helmet; its frame is the head bone's, set each frame by ride()."""
    e = bpy.data.objects.new('helmet', None); coll('rider').objects.link(e); m = mats.principled('helm', col, .22, coat=.6); n_ = M.NT(m); x_ = n_('SeparateXYZ', Vector=n_('TexCoord').outputs['Object']).outputs['X']; n_.l(n_.mix(n_.rng(n_.m('ABSOLUTE', x_), .0195, .0205, 1., 0.), (*col, 1), (*stripe, 1)), n_.p.inputs['Base Color']); k = mats.principled('helmk', (.015, .015, .017), .6)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=1.); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.62 or (v.co.z < .22 and v.co.y < -.30)], context='VERTS'); bmesh.ops.scale(bm, vec=(.122, .146, .132), verts=bm.verts); o = core.obj_from_bm('hshell', bm, m, 'rider', smooth=True)
    q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .014; q.offset = 1; o.parent = e; rim = [v for v in ()]
    a = np.linspace(-1.02, 1.02, 30); br = M.tube('hbrim', np.stack([.128 * np.sin(a) * 1.0, -.150 * np.cos(a) + .004, 0 * a + .030 + .006 * np.cos(a)], -1), .0075, k, 'rider'); br.parent = e
    for sg in (-1, 1): st = M.tube('hstr', np.array([(sg * .116, -.012, -.055), (sg * .100, -.040, -.110), (sg * .055, -.070, -.150), (0, -.082, -.158)]), .0055, k, 'rider'); st.parent = e
    return e
def together(B, side, k=1.):
    """Draw the fingers of a flat hand side by side (the GLB's rest hand is spread, which reads as a wave)."""
    if k <= .01: return
    H = side + 'Hand'; d = (B.pos(H + 'Middle2') - B.pos(H + 'Middle1')).normalized()
    for f, off in (('Index', -.13), ('Ring', .10), ('Pinky', .20)):
        ax = (B.pos(H + 'Index1') - B.pos(H + 'Pinky1')).normalized(); a = B.pos(H + f + '1'); w = (B.pos(H + f + '2') - a).normalized().lerp((d + ax * off).normalized(), k); B.aim(H + f + '1', H + f + '2', a + w)
    n = B.palm(side); a = B.pos(H + 'Thumb1'); ax = (B.pos(H + 'Index1') - B.pos(H + 'Pinky1')).normalized(); w = (B.pos(H + 'Thumb2') - a).normalized().lerp((d * .78 + ax * .55 + n * .10).normalized(), k); B.aim(H + 'Thumb1', H + 'Thumb2', a + w); a = B.pos(H + 'Thumb2'); w = (B.pos(H + 'Thumb3') - a).normalized().lerp((d + ax * .10 + n * .08).normalized(), k); B.aim(H + 'Thumb2', H + 'Thumb3', a + w)
def hand_to(B, side, h, O): B.arm(side, O + V(h['p']), O + V(h['pole']), V(h['f']), V(h['n']), h['c'], thumb=.5 * (1 - h['k'])); together(B, side, h['k'])
def ride_pose(D, S, t, R, Lh=None, y=0., sh=(.02, -.30, 1.30), legs=False, look=0., nod=0., lean=0., foot=0., fold=0.):
    """R, Lh = the hands (SAL0, FORE, CHST, grip(...)); y = how far along the road; legs = seat him properly (outside shots); look turns the head to his left; foot 0-1 puts the right foot down on the road."""
    B = D.B; O = V((0, y, 0)); X = V((1, 0, 0)); B.at(O, 180); B.begin()
    if legs:
        B.hips(O + V((0, -.20, .83))); [B.turn(b, X, -a * D2R) for b, a in (('Spine', 5 + lean), ('Spine1', 4), ('Spine2', 2))]
        for sd, sg in (('Left', -1), ('Right', 1)): f = foot if sd == 'Right' else 0.; B.leg(sd, O + V((sg * (.115 + .26 * f), .20 - .22 * f, .375 - .275 * f)), O + V((sg * (.30 + .3 * f), 1.2, .95)), (sg * .04, .14, -.055))
        B.turn('Neck', V((0, 0, 1)), look * .4 * D2R); B.turn('Head', V((0, 0, 1)), look * .6 * D2R); B.turn('Head', X, -nod * D2R)
    else: B.hips(B.pos('Hips') + O + V(sh) - (B.pos('LeftArm') + B.pos('RightArm')) / 2)
    if fold > 0:
        RR = Matrix.Rotation(math.pi, 3, 'Z'); h = RIDE; c = (B.pos('LeftArm') + B.pos('RightArm')) / 2
        for sd, sg in (('Right', -1), ('Left', 1)):
            G = grip(S, -sg); w = c + RR @ V((sg * h['gap'], -h['y'], h['z'])); po = c + RR @ V((sg * h['el'], .12, h['ez'])); f = RR @ V((-sg * .045, -h['tilt'], 1)); n = RR @ V((-sg, 0, 0)); u = fold; D._hand(sd, (O + V(G['p'])).lerp(w, u) + V((0, -.05, .05)) * math.sin(u * math.pi), (O + V(G['pole'])).lerp(po, u), V(G['f']).lerp(f, u), V(G['n']).lerp(n, u), .02 + 1. * (1 - u) ** 2, .0)
            H = sd + 'Hand'; f = f.normalized(); back = RR @ V((0, 1, 0))
            if u > .6:
                for a_, b_, d in (('Thumb1', 'Thumb2', f + back * .42 + RR @ V((sg * .10, 0, 0))), ('Thumb2', 'Thumb3', f + back * .10 - RR @ V((sg * .10, 0, 0)))): B.aim(H + a_, H + b_, B.pos(H + a_) + d.normalized())
    else: hand_to(B, 'Left', Lh or grip(S, -1), O); hand_to(B, 'Right', R, O)
    B.apply(); D._dress()
    w, e_ = B.pos('RightHand'), B.pos('RightForeArm'); d = (w - e_).normalized(); [setattr(k, 'matrix_world', Matrix.Translation(w - d * .012) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()) for k in D.kal]
    if getattr(D, 'helm', None):
        H = B.pos('Head'); c = B.crown(); up = (c - H).normalized(); q = (B.W @ B._m(B.B['Head'])).to_quaternion() @ D.hq0.inverted() if hasattr(D, 'hq0') else None
        if q is None: D.hq0 = (B.W @ B._m(B.B['Head'])).to_quaternion() @ Quaternion(); q = Quaternion()
        D.helm.matrix_world = Matrix.Translation(c - up * .108 + V((0, .006, 0))) @ up.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(math.pi + look * D2R, 4, 'Z') if False else Matrix.Translation(c - up * .112) @ helm_rot(up, look)
def helm_rot(up, look):
    f = Matrix.Rotation(look * D2R, 3, 'Z') @ V((0, 1, 0)); f = (f - up * f.dot(up)).normalized(); x = f.cross(up); return Matrix((x * -1, f * -1, up)).transposed().to_4x4()
class Ride:
    """The scooter as one thing that rolls: Ride()(t, y)."""
    def __init__(s, **kw):
        s.o, s.sp, s.nd, q = scooter(**kw); side = q[(q[:, 2] > .95) & (q[:, 2] < 1.18) & (q[:, 0] < -.20)]; gz = float(np.median(side[:, 2])); tip = q[(np.abs(q[:, 2] - gz) < .05)]; s.S = dict(gx=float(-tip[:, 0].min()) - .055, gz=gz, gy=float(np.median(tip[tip[:, 0] < -.24][:, 1])))
        hs = q[(np.abs(q[:, 0]) < .05) & (q[:, 1] > .1)]; i = hs[:, 2].argmax(); s.sp.location = (0, hs[i][1] - .035, hs[i][2] - .004); s.sp.rotation_euler = (26 * D2R, 0, 0); s.root = bpy.data.objects.new('ride', None); coll('scooter').objects.link(s.root); s.o.parent = s.root; s.sp.parent = s.root
        m = q[(q[:, 2] > 1.25) & (q[:, 0] < -.25)]; s.mir = V(m.mean(0)); s.q = q
    def __call__(s, t, y, shake=1., v=1.): s.root.location = (0, y, .0035 * shake * math.sin(t * 43) * math.sin(t * 17)); s.nd.rotation_euler = (0, 0, (52 - 60 * v + 2 * math.sin(t * 9)) * D2R)
def morning(kind='a', haze=.004):
    M.hdri('kloppenheim_06_puresky', float(A.get('hk', .55)), float(A.get('sky', 200))); haze and props.haze_box((0, 45, 9), (90, 90, 18), density=haze); sun = core.Sun(.9); sun(0, float(A.get('az', 48)), float(A.get('el', 15)), float(A.get('sn', 5.2)), col=(1, .72, .42)); return sun
def follow(t0, t1, fn):
    """Key the camera on every frame: fn(t) -> dict(pos, at, lens, focus, fstop)."""
    for f in range(F(t0), F(t1) + 1): t = (f - 1) / FPS; q = fn(t); cam(t, q['pos'], q['at'], lens=q.get('lens', 24), focus=q.get('focus'), fstop=q.get('fstop', 5.6), interp='LINEAR')
def povc(t, y, yaw=0., pitch=0., lens=18., focus=1.6, bob=1.):
    """His own eyes on the scooter: yaw turns the head left (degrees), pitch up."""
    e = V((.02, y - .42, 1.60 + .004 * bob * math.sin(t * 7.1))); a = (13.3 + yaw) * D2R; p = (-3.9 + pitch + .25 * bob * math.sin(t * 5.3)) * D2R; return dict(pos=e, at=e + 2.7 * V((-math.sin(a) * math.cos(p), math.cos(a) * math.cos(p), math.sin(p))), lens=lens, focus=focus, fstop=9)


# 1 · the hook: his own eyes on the scooter. The temple goes by, and one hand goes up
@shot('s01', 0, TL['S2'])
def s01(t0, t1):
    core.expo(0, .25); town(); R = Ride(); morning(); D = rider(); G = grip(R.S); key = M.area('hk', (.75, -.65, 2.1), (.2, .12, 1.45), .5, 9, (1, .86, .68)); Y = lambda t: 2.3 * t
    H = [(.10, SAL0), (.62, FORE), (.98, FORE), (1.50, CHST), (1.95, CHST), (2.75, G)]
    def f(t): y = Y(t); R(t, y); key.location = (.75, y - .65, 2.1); ride_pose(D, R.S, t, kf(t, H), y=y)
    frames(f); follow(t0, t1, lambda t: povc(t, Y(t), yaw=kf(t, [(0, 0.), (1.2, 2.), (3.9, 17.)]), pitch=kf(t, [(0, 0.), (3.9, 4.)]), bob=min(1, t * 2)))


# 2 · from outside: he rides at us; the temple shrinks in his mirror; one hand to the forehead
def outside(y0, v, cam_fn, t0, t1, hands, look=0., nod=0., ev=.25, light=26, foot=None, gaze=None, vel=1.):
    core.expo(0, ev); town(); R = Ride(); morning(); D = rider(False); Y = (lambda t: y0 + v * (t - t0)) if not callable(v) else v; k = M.area('kf', (1.4, 0, 2.2), (0, 0, 1.4), 1.1, light, (1, .80, .58)); kk = V((1.3, 2.0, 2.0))
    def f(t): y = Y(t); R(t, y, v=vel); k.location = V((0, y, 0)) + kk; ride_pose(D, R.S, t, hands(t, R.S), y=y, legs=True, look=look(t) if callable(look) else look, nod=nod(t) if callable(nod) else nod, foot=foot(t) if foot else 0.)
    k.rotation_euler = (V((0, 0, 1.4)) - kk).to_track_quat('-Z', 'Y').to_euler(); frames(f); follow(t0, t1, lambda t: cam_fn(t, Y(t), R)); return R, D, Y
@shot('s02', TL['S2'], TL['S2B'])
def s02(t0, t1):
    outside(18.2, 2.6, lambda t, y, R: dict(pos=(1.15, y + 3.0 - .35 * (t - t0), .82), at=(-.30, y, 1.20), lens=27, fstop=3.2, focus=3.0), t0, t1, lambda t, S: grip(S), look=lambda t: kf(t, [(t0, 4.), (t0 + .5, 4.), (t1, 26.)]))
@shot('s02b', TL['S2B'], TL['S2C'])
def s02b(t0, t1):
    core.expo(0, .25); town(); R = Ride(); morning(); D = rider(); y = lambda t: 7.6 + 2.6 * (t - t0)
    def f(t): R(t, y(t)); ride_pose(D, R.S, t, grip(R.S), y=y(t))
    frames(f); follow(t0, t1, lambda t: povc(t, y(t), yaw=22 + 9 * (t - t0), pitch=15 + 6 * (t - t0), lens=18, focus=8.))
@shot('s02c', TL['S2C'], TL['S3'])
def s02c(t0, t1):
    H = lambda S: [(t0 - .1, dict(p=(.17, .02, 1.42), f=(-.5, -.3, .8), n=(-.2, -.9, -.4), pole=(.80, -.30, .95), c=(.12, .10, .12, .18), k=1.)), (TL['ONE1'] + .12, OFORE), (TL['ONE1'] + .42, OFORE), (TL['ONE1'] + .80, OCHST), (t1, OCHST)]
    outside(9.0, 2.2, lambda t, y, R: dict(pos=(.62 - .06 * (t - t0), y + 1.60, 1.56), at=(.05, y - .05, 1.50), lens=46, fstop=2.2, focus=1.6), t0, t1, lambda t, S: kf(t, H(S)), look=8., nod=lambda t: kf(t, [(t0, 0.), (TL['ONE1'] + .15, 9.), (TL['ONE1'] + .8, 5.)]), light=16)
OFORE = dict(p=(.150, .150, 1.415), f=(-.44, -.42, .80), n=(-.26, -.86, -.44), pole=(.80, .16, .70), c=(.16, .14, .16, .22), k=1.)
OCHST = dict(p=(.135, .130, 1.235), f=(-.86, -.22, .46), n=(-.16, -.96, -.10), pole=(.80, -.10, .70), c=(.18, .16, .18, .24), k=1.)


# 3 · a lifetime of lamps, and the dark that runs in from the horizon
def life(t0, t1, Rf, pose, eyes=0., smile=0.):
    """Night: lamps to the horizon round him on the scooter, lit out to Rf(t) metres. Returns his Devotee, Ride."""
    core.expo(0, .55); lamps.night_sky(light=.22, horizon=(.022, .030, .062)); road(); r = np.random.RandomState(8); P = []
    for ring, (a, b, st) in enumerate(((.0, 9., .52), (9., 26., .85), (26., 90., 1.75))):
        g = np.arange(-min(b, 46), min(b, 46) + .01, st); X, Y = np.meshgrid(g, np.arange(-b, min(b, 9.), st)); q = np.stack([X.ravel(), Y.ravel()], -1); q = q + r.uniform(-.40, .40, q.shape) * st; d = np.hypot(q[:, 0], q[:, 1]); q = q[(d >= a) & (d < b) & ~((np.abs(q[:, 0]) < .62) & (np.abs(q[:, 1]) < 1.35)) & ~((q[:, 1] > 1.2) & (np.abs(q[:, 0] - 1.0) < 1.15)) & (np.abs(q[:, 0] + 2.52) > .20)]; P += q.tolist()
    print('LAMPS', len(P)); fl, _ = lamps.field('life', P, 'lampsf', strength=22.); R = Ride(); D = rider(False, eyes, smile); W = M.area('warm', (.9, 2.4, .35), (0, 0, 1.2), 1.8, 40, (1, .50, .17)); W2 = M.area('warmb', (-1.6, -2.4, .4), (0, 0, 1.1), 1.8, 40, (1, .46, .14)); M.area('moon', (-3.6, 3.0, 5.2), (0, 0, 1.2), 1.6, 70, (.50, .66, 1.)); M.area('moonr', (2.6, -3.4, 4.6), (0, 0, 1.2), 1.4, 90, (.46, .62, 1.))
    for f_ in range(F(t0), F(t1) + 1): t = (f_ - 1) / FPS; lamps.field_R(fl, t, Rf(t))
    def f(t): k = min(1., Rf(t) / 7.) ** 1.2; W.data.energy = 44 * k + .01; W2.data.energy = 60 * k + .01; R(t, 0, 0, 0); pose(D, R, t)
    frames(f); return D, R
def lcam(t0, t1, a=(1.75, 5.7, 2.75), b=(1.55, 5.0, 2.45), at=(0, -5.2, .75), at2=(0, -4.6, .85)): cam(t0, a, at, lens=27, fstop=5.6, focus=5.6); cam(t1 - 1 / FPS, b, at2, lens=27, focus=5.0)
@shot('s03', TL['S3'], TL['S3B'])
def s03(t0, t1):
    a, b = TL['ALL'] + .30, TL['GONE'] - .02; Rf = lambda t: 95. if t < a else 95. * (1.5 / 95.) ** min(1, (t - a) / (b - a)) if t < b else 0.
    life(t0, t1, Rf, lambda D, R, t: ride_pose(D, R.S, t, OFORE, legs=True, foot=1., nod=8, look=-6)); lcam(t0, t1)
@shot('s03b', TL['S3B'], TL['S4'])
def s03b(t0, t1):
    o = TL['ONE2']; life(t0, t1, lambda t: 0., lambda D, R, t: ride_pose(D, R.S, t, kf(t, [(t0, OFORE), (t0 + .35, OFORE), (t0 + .95, OCHST), (t1, OCHST)]), legs=True, foot=1., nod=kf(t, [(t0, 9.), (o - .2, 5.), (o + .35, 17.)]), look=-4), smile=0.)
    cam(t0, (.95, 1.95, 1.62), (.03, 0, 1.53), lens=42, fstop=2.4, focus=2.0); cam(t1 - 1 / FPS, (.82, 1.76, 1.58), (.03, 0, 1.51), lens=42, focus=1.8)


# 4 · he rides past, eyes ahead; then from inside the shrine
@shot('s04', TL['S4'], TL['S4B'])
def s04(t0, t1):
    outside(9.6, 2.7, lambda t, y, R: dict(pos=(3.5, y + .55, 1.05), at=(-.4, y - .05 + .25 * (t - t0), 1.38), lens=30, fstop=4, focus=3.5), t0, t1, lambda t, S: grip(S), look=0.)
@shot('s04b', TL['S4B'], TL['S5'])
def s04b(t0, t1):
    global TB
    TB = dict(at=(-10.5, 21.5), yaw=46., k=.92); core.expo(0, -.05); town(); R = Ride(); morning(haze=.003); [bpy.data.objects.remove(o) for o in [q for q in bpy.data.objects if q.type == 'LIGHT' and q.name.startswith('sl')]]; bpy.data.objects.remove(bpy.data.objects['god']); D = rider(False); W = bpy.data.objects['troot']; bpy.context.view_layer.update(); L = lambda x, y, z: W.matrix_world @ V((x, y, z)); y0 = -temple.SH - temple.ANTARALA_L; C = L(0, y0 + 2.2, temple.FL + 1.30); d = (L(0, y0 - 6, temple.FL + .75) - C).normalized(); yc = (C + d * (-C.x / d.x)).y
    dy = [lamps.Hero('dy%d' % i, (0, 0), 'diyas', energy=3., yaw=float(A.get('dyaw', 2.4))) for i in range(7)]
    for i, h in enumerate(dy): p = L(-.78 + .26 * i, y0 - .55, temple.FL + .02); h.root.location = p; h.root.scale = (1.5,) * 3
    Y = lambda t: yc + 2.9 * (t - (TL['WARNS'] - .15)); M.area('inn', L(0, y0 + 1.4, temple.FL + 2.6), L(0, y0 - .5, temple.FL + 1.), .8, 5, (1, .55, .22))
    def f(t): y = Y(t); R(t, y); ride_pose(D, R.S, t, grip(R.S), y=y, legs=True)
    frames(f); follow(t0, t1, lambda t: dict(pos=C + d * .20 * (t - t0), at=C + d * 6, lens=30, fstop=4.5, focus=float((V((0, yc, 1)) - C).length)))


# ------------------------------------------------------------------ the lotus lake under Trikuta
def lake_set(n_pads=170, box=(-14, 14, -13, 9), gap=2.4, seed=3, haze=.005, sky=200., hk=.36, mh=(.40, .29, .27), mk=.50, sun=(158, 9, 5.0), col=(1, .66, .36), centre=(0, -1.5), mount=True, hd='kloppenheim_06_puresky', near=None):
    M.hdri(hd, hk, sky); W = LL.Water(centre=centre); keep = near or (lambda x, y: math.hypot(x, (y + 1.) * .8) > gap); LL.pads(n_pads, box, seed=seed, keep=keep); L = LL.lotuses(int(n_pads * .22), box, seed=seed + 3, keep=keep); mount and LL.trikuta(haze=mh, k=mk)
    for i, (x, y, h, R) in enumerate(((-17, 24, 8, 4), (-25, 30, 10, 5), (-10, 33, 8, 4), (14, 27, 9, 4.6), (23, 31, 10, 5), (6, 36, 8, 4), (-34, 26, 11, 5), (32, 24, 10, 5), (-2, 40, 9, 4.6), (18, 41, 11, 5.4), (-20, 43, 11, 5.4))): tree(x, y, h, R, i + 30, 5200, ((.020, .050, .018), (.035, .075, .022), (.060, .095, .028)), 2.3)
    [setattr(o, 'visible_shadow', False) for o in coll('trees').objects]
    box_ = core.box('bank', (0, 45, -.4), (170, 46, 1.2), mats.principled('bankm', (.05, .07, .03), .95), 'lake', bevel=.4, part=False); s = core.Sun(1.2); s(0, *sun, col=col); haze and props.haze_box((0, 12, 3.), (90, 60, 7), density=haze); return W, L, s
def gaja(h=3.0):
    """Gajendra: the bull made darker, wet below the water's edge."""
    G = beasts.Elephant('gaj', h=h); m = G.mesh['African_Elephant_Male_skin'].material_slots[0].material; n = M.NT(m); b = m.node_tree.nodes['Principled BSDF']; c = b.inputs['Base Color'].links[0].from_socket; z = n('SeparateXYZ', Vector=n('NewGeometry').outputs['Position']).outputs['Z']; no = n('TexNoise', Scale=3., Detail=4., Vector=n('TexCoord').outputs['Object']).outputs[0]; wet = n.rng(n.m('ADD', z, n.m('MULTIPLY', no, -.5)), -.10, .30, 1., 0.)
    d = n.mix(1., c, (.56, .60, .70, 1), 'MULTIPLY'); n.l(n.mix(wet, d, n.mix(1., d, (.42, .40, .40, 1), 'MULTIPLY')), b.inputs['Base Color'])
    for l in list(b.inputs['Roughness'].links): m.node_tree.links.remove(l)
    n.l(n.rng(wet, 0., 1., .62, .24), b.inputs['Roughness']); [m.node_tree.links.remove(l) for l in list(b.inputs['Metallic'].links)]; b.inputs['Metallic'].default_value = 0.; return G
TR = dict(rest=[(0, -52, 0), (.35, -80, 0), (.7, -86, 0), (1, -40, 0)], sip=[(0, -34, 0), (.4, -62, 6), (.8, -30, 8), (1, 40, 8)], reach=[(0, -16, 0), (.4, -12, 3), (.75, -5, -2), (.92, 4, -4), (1, 24, -6)], up=[(0, 12, 0), (.25, 48, 0), (.55, 82, 0), (.8, 78, 0), (1, 58, 0)], call=[(0, 6, 0), (.3, 40, 8), (.6, 74, 14), (.85, 104, 14), (1, 130, 10)], flail=[(0, 0, 20), (.3, 35, 30), (.6, 80, 10), (.85, 60, -40), (1, 20, -60)])
def mixk(a, b, u): u = ss(u); return [tuple(p + (q - p) * u for p, q in zip(x, y)) for x, y in zip(samp(a), samp(b))]
def samp(k): return [(u, *beasts._mix(k, u)) for u in (0, .15, .3, .45, .6, .75, .9, 1)]
def sway(k, t, a=5., f=.35): return [(u, e + a * u * math.sin(t * f * 6.28 - u * 2.2), z + a * 1.4 * u * math.sin(t * f * 5.1 - u * 1.7 + 1)) for u, e, z in samp(k)]
def sunk(z): return (0, 0, z)


# 5 · Gajendra, king of the elephants
@shot('s05', TL['S5'], TL['S6'])
def s05(t0, t1):
    core.expo(0, .35); W, L, sun = lake_set(gap=2.7); G = gaja(); SP = LL.Spray(1500); M.area('fc', (-4.5, -7.5, 3.2), (0, -1.5, 1.4), 3.5, 260, (1, .80, .62)); c = TL['S5B']; tip = {}
    def pose(t): G.place((0, .35 - .25 * (t - t0), -1.05), 0, 1.5 * math.sin(t * 1.3)); G.begin(); G.head(kf(t, [(c, -4.), (c + 1.1, 9.), (t1, 11.)]) if t >= c - .02 else -5, 4 * math.sin(t * .9)); G.flap(8 + 12 * math.sin(t * 2.3)); G.trunk(sway(mixk(TR['sip'], TR['call'], (t - c - .15) / 1.5), t, 4)); return G.tip()
    for i in range(6): W.ring(t0 - 1.5 + i * .8, 0, -1.4, .035, 1.1, .4, 5.)
    W.churn(0, -.9, 1.3, .010); SP.stream(c + .2, t1, pose, 700, .5, .04)
    def f(t): pose(t); G.apply(); W(t); SP(t)
    frames(f); cam(t0, (-1.7, -11.6, .42), (0, 0, 1.55), lens=30, fstop=4, focus=10.); cam(c - 1 / FPS, (-1.1, -10.4, .46), (0, 0, 1.6), lens=30, focus=9.); cam(c, (-2.6, -8.3, .75), (.15, -1.9, 1.65), lens=31, fstop=4, focus=6.4); cam(t1 - 1 / FPS, (-2.2, -7.7, .80), (.20, -2.0, 1.85), lens=31, focus=5.9)


# 6 · the crocodile; a thousand years; he sinks
def croc_mat(C):
    m = C.mesh['Nile_Crocodile_Body'].material_slots[0].material; b = m.node_tree.nodes['Principled BSDF']; n = M.NT(m); c = b.inputs['Base Color'].links[0].from_socket; n.l(n.mix(1., c, (.50, .55, .46, 1), 'MULTIPLY'), b.inputs['Base Color']); [m.node_tree.links.remove(l) for l in list(b.inputs['Roughness'].links)]; b.inputs['Roughness'].default_value = .28
@shot('s06', TL['S6'], TL['S6B'])
def s06(t0, t1):
    core.expo(0, .30); W, L, sun = lake_set(gap=3.6, sky=200, sun=(140, 12, 5.), haze=.005); G = gaja(); C = beasts.Croc(L=4.6); croc_mat(C); SP = LL.Spray(3600, size=.020); hit = TL['CROC'] + .30; M.area('fc', (3.5, -7., 2.6), (0, -1., .5), 2.4, 230, (1, .82, .66)); G.place(sunk(-.62)); G.begin(); leg = G.pos('manus.L'); lx, ly = leg.x, leg.y; print('LEG', leg)
    SP.burst(hit - .28, (lx + 1.7, ly - .1, 0), 900, 6.5, .45, 1., .5); SP.burst(hit - .02, (lx + .2, ly - .2, 0), 1000, 5.5, .7, .9, .35); [SP.burst(hit + .16 + i * .17, (lx + .5 + .3 * math.sin(i * 2), ly - .2, 0), 230, 4.6, .8, .8, .4) for i in range(6)]
    W.ring(hit - .30, lx + 1.7, ly, .22, 2.6, .45); W.ring(hit, lx + .2, ly, .20, 2.8, .45); W.churn(lx + .7, ly, 1.7, .10, lambda t: ss((t - hit + .32) / .2))
    def f(t):
        q = t - hit; j = max(0, q); k = ss((q + .42) / .40); sh = math.sin(j * 17) * math.exp(-j * .5) * (j > 0)
        G.place((-.10 * ss(j / .2), .12 * ss(j / .2), -.62), 3 * sh * .5, 7 * ss(j / .22), -3.5 * ss(j / .2) + sh); G.begin(); G.head(12 * ss(j / .2), -14 * ss(j / .25)); G.flap(6 + 34 * ss(j / .18)); G.trunk(sway(mixk(TR['rest'], TR['call'], j / .35), t, 6 + 9 * ss(j / .3), .9)); G.apply()
        C.place((lx + 3.5 - 1.72 * k, ly - .15 * (1 - k), -.95 + .42 * k), -90 + 5 * sh, 13 * math.sin(min(1, k) * math.pi) + 2, 16 * sh); C.begin(); C.jaw(kf(t, [(hit - .4, .5), (hit - .16, 1.45), (hit - .03, 1.4), (hit + .06, .52)])); C.swim(t, 13, 2.2); C.apply(); W(t); SP(t)
    frames(f); follow(t0, t1, lambda t: dict(pos=V((3.0 - .35 * (t - t0), -6.5, .62)) + V((math.sin(t * 61), 0, math.sin(t * 47))) * .05 * math.exp(-max(0, t - hit) * 5) * (t > hit), at=(.42 - .15 * (t - t0), -1.2, 1.02), lens=30, fstop=4.5, focus=5.8))
@shot('s06b', TL['S6B'], TL['S6C'])
def s06b(t0, t1):
    core.expo(0, .15); W, L, sun = lake_set(gap=4.4, haze=.003); bg = core.sc.world.node_tree.nodes['Background']; G = gaja(); C = beasts.Croc(L=4.6); croc_mat(C); SP = LL.Spray(4200, size=.024); W.churn(.5, -1., 2.5, .11); M.area('fc', (6., -9., 5.), (0, -1., 1.), 4., 420, (.80, .86, 1.)); N = 3.5; D = t1 - t0; G.place(sunk(-.9)); G.begin(); leg = G.pos('manus.L').copy()
    for i in range(16): SP.burst(t0 - .3 + i * .17, (leg.x + .3 + math.sin(i * 1.7) * .7, leg.y - .2 + math.cos(i * 2.3) * .5, 0), 250, 5.4, .7, .9, .5); W.ring(t0 - .4 + i * .3, leg.x + .4, leg.y, .11, 2.6, .5, 3.)
    for f_ in range(F(t0), F(t1) + 1):
        t = (f_ - 1) / FPS; u = (t - t0) / D * N; a = u * 2 * math.pi; day = max(0, math.cos(a)); el = 6 + 50 * day; K(bg.inputs['Strength'], 'default_value', t, .035 + .55 * day, 'LINEAR'); warm = 1 - ss((day - .15) / .5); sun(t, 95 + (u % 1 + .25) % 1 * 190, el, 5.0 * ss(day / .25) + .35, 'LINEAR', (1, .84 - .30 * warm, .66 - .42 * warm) if day > .02 else (.35, .48, 1.))
    def f(t):
        q = t - t0; s1 = math.sin(q * 8.3); s2 = math.sin(q * 5.1 + 1); G.place((-.35 * s2 - .1, .35 * s1 * .5, -.9 - .30 * q / D), 6 * s2, 7 + 6 * s1, -5 + 5 * s2); G.begin(); G.head(10 + 9 * s1, 18 * s2); G.flap(18 + 22 * s1); G.trunk(sway(mixk(TR['call'], TR['flail'], .5 + .5 * s2), t, 16, 1.2)); G.apply(); l = G.pos('manus.L')
        C.place((l.x + 1.78, l.y, -.62 + .10 * s1), -90 + 13 * s2, 5 + 4 * s1, 20 * s1); C.begin(); C.jaw(.50 + .08 * s1); C.swim(t, 17, 2.0); C.apply(); W(t); SP(t)
    frames(f); cam(t0, (3.2, -10.6, 1.7), (.5, -.8, 1.05), lens=29, fstop=8, focus=9); cam(t1 - 1 / FPS, (5.0, -9.2, 1.35), (.5, -.8, .95), lens=29, focus=9)
@shot('s06c', TL['S6C'], TL['S7'])
def s06c(t0, t1):
    core.expo(0, .05); W, L, sun = lake_set(gap=3.6, hk=.16, mh=(.075, .095, .150), sun=(165, 6, 1.6), col=(.70, .78, 1.), haze=.007, hd='kloofendal_48d_partly_cloudy_puresky'); G = gaja(); M.area('fc', (-3.4, -6.2, 2.4), (0, -2.6, .5), 2.4, 85, (.66, .78, 1.)); SP = LL.Spray(700); W.churn(0, -2.6, 1.2, .022); [W.ring(t0 - .8 + i * .55, 0, -2.6, .05, 1.0, .3, 3.) for i in range(5)]
    def f(t): u = ss((t - t0) / (t1 - t0)); G.place((0, 0, -1.52 - .30 * u), 0, 3 - 4 * u, -4); G.begin(); G.head(2 - 9 * u, 7); G.flap(-2 - 6 * u); G.lids(.25 + .50 * ss((t - TL['LOSING'] + .2) / .6)); G.trunk(sway(mixk(TR['sip'], TR['rest'], u), t, 3)); G.apply(); W(t); SP(t)
    frames(f); cam(t0, (-1.9, -5.7, .62), (.0, -2.35, .55), lens=42, fstop=2.8, focus=3.6); cam(t1 - 1 / FPS, (-1.6, -5.1, .50), (.02, -2.35, .38), lens=42, focus=3.1)


# 7 · the lotus; the trunk goes up
def held(o, G, k=1.):
    """The lotus in the curl of the trunk's tip."""
    p, q = G.pos('trunk_16'), G.tip(); d = (q - p).normalized(); o.matrix_world = Matrix.Translation(q + d * .03) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Scale(1.45, 4)
@shot('s07', TL['S7'], TL['S7B'])
def s07(t0, t1):
    core.expo(0, .35); G = gaja(); G.place(sunk(-1.72)); G.begin(); G.head(2, 0); G.trunk(TR['reach']); P = G.tip().copy(); W, L, sun = lake_set(n_pads=230, gap=1.0, haze=.004, sun=(150, 13, 5.2), near=lambda x, y: y < -3.4 and math.hypot(x - P.x, y - P.y) > .42 or abs(x) > 1.6); lo = LL.lotus('hero', R=.19, op=1., seed=11, stem=.7); M.area('fc', (-1.6, P.y - 1.5, 1.3), P, .9, 26, (1, .84, .70)); W.ring(TL['PICKED'] + .05, P.x, P.y, .020, .7, .12, 2.); pk = TL['PICKED'] + .12
    def f(t):
        u = ss((t - t0 + .15) / (pk - t0 + .15)); v = ss((t - pk - .05) / .7); G.place(sunk(-1.72)); G.begin(); G.head(2 + 3 * v, 0); a = [(x, e + 26 * (1 - u) * x, z + 34 * (1 - u) * x) for x, e, z in samp(TR['reach'])]; G.trunk([(x, e + 16 * v * x, z) for x, e, z in a]); G.apply(); W(t)
        d = (G.tip() - G.pos('trunk_16')).normalized(); lo.matrix_world = Matrix.Translation(P + V((0, -.09, .10)) + (G.tip() - P) * (v if t > pk else 0)) @ Matrix.Rotation(.22, 4, 'X') @ Matrix.Scale(1.3, 4)
    frames(f); cam(t0, (-1.25, P.y - 1.55, .50), P + V((0, -.02, .12)), lens=40, fstop=2.8, focus=1.95); cam(t1 - 1 / FPS, (-1.05, P.y - 1.35, .46), P + V((0, .02, .20)), lens=40, focus=1.75)
@shot('s07b', TL['S7B'], TL['S8'])
def s07b(t0, t1):
    core.expo(0, .30); W, L, sun = lake_set(gap=2.6, haze=.007, sun=(176, 15, 6.), n_pads=150); G = gaja(); lo = LL.lotus('hero', R=.19, op=1., seed=11, stem=.26); SP = LL.Spray(2600, size=.014); M.area('fc', (-3., -8.0, 2.0), (0, -3., 1.6), 2.6, 150, (1, .80, .60)); a0 = [(x, e + 14 * x, z) for x, e, z in samp(TR['reach'])]; pk = TL['TRUNK'] + .1
    def pose(t): u = (t - t0) / (pk - t0); u = u + .05 * math.sin(u * 19) * (0 < u < 1); G.place((0, 0, -1.72 + .10 * ss(u)), 0, 2 * ss(u)); G.begin(); G.head(2 + 13 * ss(u), 0); G.flap(4 + 10 * ss(u)); G.lids(.35 - .35 * ss(u)); G.trunk(sway(mixk(a0, TR['up'], u), t, 1.5)); return G.tip()
    SP.stream(t0, t0 + 2.9, pose, 1700, .35, .06); SP.stream(t0, t1, lambda t: (pose(t), G.pos('trunk_08'))[1], 700, .3, .06); W.churn(0, -2.9, .9, .012); [W.ring(t0 + i * .5, 0, -3.1, .025, .9, .2, 3.) for i in range(6)]
    def f(t): pose(t); G.apply(); held(lo, G); W(t); SP(t)
    frames(f); cam(t0, (-1.15, -7.4, .34), (0, -3.0, .55), lens=30, fstop=4, focus=4.2); cam(pk, (-.55, -7.2, .40), (0, -2.8, 1.12), lens=30, focus=4.5); cam(t1 - 1 / FPS, (-.45, -7.0, .42), (0, -2.8, 1.20), lens=30, focus=4.3)


# 8 · Vishnu comes on Garuda; he gets down; his hand
def glory(loc, r, k, col=(1., .62, .24), p=1.6, g='glory'):
    """A disc of light behind the god, facing -Y."""
    m = lamps._glow_mat('glory', col, k, p); bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=64, radius=1.); o = core.obj_from_bm('glory', bm, m, g, loc=loc); o.scale = (r, r, r); o.rotation_euler = (math.pi / 2, 0, 0); o.visible_shadow = False; return o, m.node_tree.nodes['k'].outputs[0]
@shot('s08', TL['S8'], TL['S8B'])
def s08(t0, t1):
    core.expo(0, .10); W, L, sun = lake_set(gap=2.8, haze=.004, sun=(180, 24, 1.6), hk=.13, mh=(.16, .095, .075)); GA = garuda.Garuda(span=7.4); vo, hr, hl = garuda.vishnu(); CH = garuda.Chakra(R=.36, k=34); vo.parent = GA.root; vo.location = (0, .30, .60); vo.scale = (2.25,) * 3; CH.o.parent = GA.root; CH.o.location = V((0, .30, .60)) + (hr + V((-.02, 0, .24))) * 2.25; gl, gk = glory((0, 0, 0), 15., 1.); G = gaja(); lo = LL.lotus('hero', R=.19, op=1., seed=11, stem=.26); M.area('fc', (0, -9, 5.), (0, 9, 5.), 3., 160, (1, .72, .44)); SP = LL.Spray(500)
    h = TL['VISHNU']
    def f(t):
        u = ss((t - t0) / (h + .25 - t0)); p = V((0, 30 - 18.5 * u, 15.5 - 9.6 * u)); GA.root.location = p + V((0, 0, .22 * math.sin(t * 5))); GA.root.scale = (1.42,) * 3; GA.root.rotation_euler = (math.radians(16 - 12 * u), 0, 0); GA.flap(t, 24, .95, 14); CH(t, 11); gl.location = p + V((0, 4., 1.0)); gk.default_value = 1.3 + 2.4 * ss((t - h + .15) / .3) + .8 * math.exp(-max(0, t - h) * 4) * (t > h)
        G.place((-1.15, -2.4, -1.70), 180, 3); G.begin(); G.head(14); G.flap(12); G.trunk(sway(TR['up'], t, 1.5)); G.apply(); held(lo, G); W(t); SP(t)
    [W.ring(t0 + .3 + i * .35, 0, 9, .10, 4.5, .8, 4.) for i in range(5)]
    frames(f); cam(t0, (.75, -7.2, .55), (0, 9, 5.2), lens=25, fstop=5.6, focus=16); cam(t1 - 1 / FPS, (.62, -6.6, .60), (0, 9, 5.9), lens=25, focus=16)
@shot('s08b', TL['S8B'], TL['S8C'])
def s08b(t0, t1):
    core.expo(0, .20); W, L, sun = lake_set(n_pads=120, gap=1.3, haze=.004, sun=(165, 18, 4.), centre=(0, 0), mount=False, near=lambda x, y: math.hypot(x, y) > .75 and y > .2); sk = people.foot_mat('vfoot', (.055, .135, .285), hot=False); AU = M.gold('vgold', .22); FT = [people.bare_foot('vf' + s_, s_, sk, (0, 0, 0), g='vf') for s_ in ('Left', 'Right')]; gl, gk = glory((0, 6, 1.6), 4.5, 1.1); e = []
    for i, (o, sg) in enumerate(zip(FT, (1, -1))): r_ = M.empty('ft%d' % i, 'vf'); o.parent = r_; py = people.payal('vp%d' % i, (0, 0, 0), mat=AU, g='vf'); py = py if isinstance(py, (list, tuple)) else [py]; [setattr(q, 'parent', r_) for q in py if q is not None and q.parent is None]; e.append((r_, sg))
    n = 200; a = np.linspace(0, 6.283, n, endpoint=False); bm = bmesh.new(); prev = None                                      # the yellow silk, gathered in pleats above the ankles
    for j in range(26):
        v = j / 25; z = .175 + v * 1.1; w = .150 + .05 * (1 - v); rg = [bm.verts.new((math.cos(q) * (w + .012 * math.sin(q * 17 + 2 * v)) * 1.25, math.sin(q) * (w * .80 + .012 * math.sin(q * 17 + 2 * v)), z + .02 * math.sin(q * 5) * (1 - v))) for q in a]
        if prev: [bm.faces.new((prev[i], prev[(i + 1) % n], rg[(i + 1) % n], rg[i])) for i in range(n)]
        prev = rg
    si = core.obj_from_bm('silk', bm, mats.principled('silkm', (.95, .50, .045), .38), 'vf', smooth=True); m_ = si.modifiers.new('s', 'SOLIDIFY'); m_.thickness = .006; td = TL['DOWN'] - .05
    lr = M.tube('lring', np.stack([np.cos(a), np.sin(a), 0 * a], -1), .006, mats.emit_mat('lringm', (1, .72, .30), 2.4), 'vf', closed=True); lr.visible_shadow = False; [W.ring(td + i * .16, 0, -.05, .030, 1.1, .12, 2.) for i in range(3)]; M.area('fk', (-1.2, -1.6, 1.2), (0, 0, .1), .6, 15, (1, .82, .62)); M.area('fb', (1.1, .9, .9), (0, 0, .1), .5, 26, (1, .70, .36)); GA = garuda.Garuda(span=7.4); GA.root.location = (.4, 11., 3.4)
    def f(t):
        for (r_, sg), d in zip(e, (0., .16)): u = ss((t - td + .55 - d) / .55); r_.location = (sg * .105, -.02 - .07 * (sg > 0), .012 + .50 * (1 - u)); r_.rotation_euler = (-.42 * (1 - u), 0, sg * .12)
        si.location = (0, .02, min(e[0][0].location.z, e[1][0].location.z) - .030); si.rotation_euler = (.04 * math.sin(t * 5), .03 * math.sin(t * 4), 0); k = max(.01, (t - td) * 1.9); lr.scale = (k, k, max(.02, 1 - k * .5)); lr.location = (0, 0, .02 if t > td and k < .82 else -3); GA.flap(t, 10, .8, 20); gk.default_value = 1.0 + 1.4 * math.exp(-max(0, t - td) * 3) * (t > td); W(t)
    frames(f); cam(t0, (.62, -1.42, .30), (0, 0, .24), lens=36, fstop=2.8, focus=1.5); cam(t1 - 1 / FPS, (.50, -1.30, .24), (0, 0, .17), lens=36, focus=1.36)
@shot('s08c', TL['S8C'], TL['S9'])
def s08c(t0, t1):
    core.expo(0, .15); W, L, sun = lake_set(gap=2.6, haze=.004, sun=(172, 20, 5.), n_pads=110); G = gaja(); lo = LL.lotus('hero', R=.19, op=1., seed=11, stem=.26); SP = LL.Spray(3000, size=.016); B = virabhadra.Body('hari', 'hari'); KS = 2.0; B.s = KS; B.S = Matrix.Scale(KS, 4); B.L = {k: (a * KS, b * KS) for k, (a, b) in B.L.items()}; bm_ = people.foot_mat('hariskin', (.050, .125, .265), hot=False); [(o.data.materials.clear(), o.data.materials.append(bm_)) for o in B.mesh.values()]
    for o in B.mesh.values():                                       # only his right arm is in the picture
        gi = {g.index for g in o.vertex_groups if 'Right' in g.name and any(k in g.name for k in ('Shoulder', 'Arm', 'Hand'))}; kp = {v.index for v in o.data.vertices if sum(g.weight for g in v.groups if g.group in gi) > .5}; bq = bmesh.new(); bq.from_mesh(o.data); bmesh.ops.delete(bq, geom=[v for v in bq.verts if v.index not in kp], context='VERTS'); bq.to_mesh(o.data); bq.free()
    AU = M.gold('vgold', .2); hp = TL['PULLED'] - .10; ho = TL['OUT']
    q = np.linspace(0, 6.283, 60); kd = [M.tube('kada', np.stack([.0800 * np.cos(q), .0680 * np.sin(q), 0 * q + z], -1), r_, AU, 'hari', closed=True) for z, r_ in ((-.10, .011), (-.075, .007), (-.125, .007))]; kd.append(M.Swarm('kj', *M.ico(.013, 2), 12, M.gem_mat('ruby', (.6, .01, .03)), 'hari').put(np.stack([0.092 * np.cos(np.arange(12) * .5236), .080 * np.sin(np.arange(12) * .5236), np.arange(12) * 0. - .10], -1), np.zeros((12, 3))).obj); gl, gk = glory((0, 7, 3.4), 6.5, 1.0); M.area('hk', (-1.8, -7.2, 3.2), (0, -3.1, 1.9), 1.2, 95, (1, .84, .66)); M.area('hb', (1.8, -.6, 3.6), (0, -3.1, 1.9), 1., 150, (1, .66, .32))
    def lift(t): return .55 * ss((t - hp) / (ho - hp + .25))
    def pose(t): G.place((0, 0, -1.62 + lift(t)), 0, 4 + 5 * ss((t - hp) / .5)); G.begin(); G.head(14); G.flap(8 + 14 * ss((t - hp) / .4)); G.trunk(sway(TR['up'], t, .8)); return G.pos('trunk_12')
    SP.stream(hp, t1, lambda t: (pose(t), G.pos('jaw') + V((0, 0, -.1)))[1], 1500, 1.2, .28); SP.burst(hp + .05, (0, -2.6, 0), 900, 4.2, .8, .9, .8); W.churn(0, -2.2, 1.6, .06, lambda t: ss((t - hp) / .2)); W.ring(hp, 0, -2.4, .16, 2.4, .4)
    def f(t):
        p = pose(t); G.apply(); held(lo, G); ax = (G.pos('trunk_14') - G.pos('trunk_10')).normalized(); u = ss((t - t0 + .10) / (hp - t0 - .02)); w = p + V((-.165, -.185, .04)) + V((-.50, -.12, .42)) * (1 - u); B.at((0, 0, 0), 180); B.begin(); s_ = p + V((-1.02, .16, .86)) + V((-.34, 0, .34)) * (1 - u); B.hips(B.pos('Hips') + s_ - B.pos('RightArm')); fd = (V((.96, -.16, -.16)) * u + V((.80, -.15, -.55)) * (1 - u)); B.arm('Right', w, s_ + V((-.7, -.3, -.5)), fd, V((.16, .98, -.06)), tuple(.16 + (c - .16) * u for c in (.70, .76, .82, .88)), thumb=.15 + .25 * u); B.apply(); h_, e_ = B.pos('RightHand'), B.pos('RightForeArm'); d = (h_ - e_).normalized(); [setattr(k, 'matrix_world', Matrix.Translation(h_ + d * .03) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()) for k in kd]
        gk.default_value = .9 + 2.4 * math.exp(-max(0, t - ho) * 2.4) * (t > ho - .02); W(t); SP(t)
    frames(f); p0 = pose(t0 + .4).copy(); follow(t0, t1, lambda t: dict(pos=(-.35, p0.y - 2.9, p0.z - .02 + .5 * lift(t)), at=(-.08, p0.y, p0.z - .24 + .8 * lift(t)), lens=36, fstop=3.2, focus=2.6))


# 9 · the only hand he had
@shot('s09', TL['S9'], TL['S9B'])
def s09(t0, t1):
    core.expo(0, .35); W, L, sun = lake_set(gap=2.4, haze=.005, sun=(155, 17, 6.2), n_pads=190); G = gaja(); lo = LL.lotus('hero', R=.19, op=1., seed=11, stem=.26); SP = LL.Spray(900, size=.012); M.area('fc', (-3.6, -7.5, 3.4), (0, -2.5, 2.), 2.8, 330, (1, .80, .58)); gl, gk = glory((.6, 14, 6.), 11., .55); fall = mandir.PetalFall(90, (0, -3.0, 2.6), (3.6, 3.0, 4.2))
    def pose(t): G.place((-.10, 0, -.80), 9, 5); G.begin(); G.head(13 + 2 * math.sin(t * 1.4), 5); G.flap(10 + 9 * math.sin(t * 2.)); G.trunk(sway(TR['up'], t, 2.2)); return G.tip()
    SP.stream(t0 - .6, t1, pose, 260, .2, .05); [W.ring(t0 - 1 + i * .7, 0, -1.6, .02, 1., .35, 4.) for i in range(5)]
    def f(t): pose(t); G.apply(); held(lo, G); W(t); SP(t); fall(t)
    frames(f); p = pose(TL['S9B']).copy(); PTS['tip'] = lambda t: G.tip(); cam(t0, (-1.7, -8.2, .75), (-.35, -1.8, 1.55), lens=29, fstop=4, focus=6.); cam(t1 - 1 / FPS, p + V((-1.35, -3.9, -.95)), p + V((-.42, .3, -.32)), lens=34, focus=4.1)


# 9b · you have two: his own hands, where the trunk was
@shot('s09b', TL['S9B'], TL['S10'])
def s09b(t0, t1):
    core.expo(0, .25); town(); R = Ride(); morning(); D = rider(); y = 1.2; M.area('hk', (.75, y - .65, 2.2), (.1, y + .2, 1.5), .6, 11, (1, .86, .68)); G = grip(R.S, -1); two = TL['TWO1']
    UPR = dict(p=(.215, .150, 1.445), f=(-.04, .10, 1), n=(-.10, -1, .06), pole=(.70, -.30, .85), c=(.10, .08, .10, .15), k=.35); UPL = dict(p=(-.165, .150, 1.445), f=(.04, .10, 1), n=(.10, -1, .06), pole=(-.75, -.30, .85), c=(.10, .08, .10, .15), k=.35)
    def f(t): R(t, y, 0, 0); b = .006 * math.sin(t * 2.4); q = dict(UPR, p=(UPR['p'][0], UPR['p'][1], UPR['p'][2] + b)); ride_pose(D, R.S, t, q, Lh=kf(t, [(two - .42, G), (two + .10, UPL)]), y=y)
    frames(f); follow(t0, t1, lambda t: povc(t, y, yaw=-6, pitch=1. + 1.2 * (t - t0), bob=.3, focus=.62))


# 10 · stop; ten seconds; both hands
@shot('s10', TL['S10'], TL['S10B'])
def s10(t0, t1):
    ye = 9.2; ts = TL['STOP'] + .06; a = 2.6 / (2 * (ts - t0)); Y = lambda t: ye - a * max(0., ts - t) ** 2
    core.expo(0, .25); town(); R = Ride(); morning(); D = rider(False); M.area('kf', (2.6, ye + 1.8, 1.6), (0, ye, .6), 1.1, 34, (1, .80, .58))
    def f(t): R(t, Y(t), min(1., max(0., ts - t) * 3), min(1., max(0., ts - t))); ride_pose(D, R.S, t, grip(R.S), y=Y(t), legs=True, foot=ss((t - ts + .42) / .40), look=10)
    frames(f); follow(t0, t1, lambda t: dict(pos=(2.05 - .10 * (t - t0), ye + 1.75, .40), at=(.16, ye + .10, .66), lens=31, fstop=4, focus=2.5))
@shot('s10b', TL['S10B'], TL['S10C'])
def s10b(t0, t1):
    core.expo(0, .25); town(); R = Ride(); morning(); D = rider(False, 1., .6); y = 9.2; M.area('kf', (1.5, y + 2.0, 2.1), (0, y, 1.4), 1.0, 22, (1, .80, .58))
    def f(t): R(t, y, 0, 0); ride_pose(D, R.S, t, grip(R.S), y=y, legs=True, foot=1., look=0, nod=kf(t, [(t0 + .3, 0.), (t1, 9.)]), fold=max(1e-3, ss((t - t0 + .15) / .85)))
    frames(f); cam(t0, (1.42, y + 1.62, 1.56), (.02, y + .04, 1.42), lens=42, fstop=2.4, focus=2.0); cam(t1 - 1 / FPS, (1.28, y + 1.42, 1.54), (.02, y + .04, 1.42), lens=42, focus=1.8)
@shot('s10c', TL['S10C'], TL['S11'])
def s10c(t0, t1):
    b = TL['BOTH']; life(t0, t1, lambda t: 0. if t < b else 1.4 * (95. / 1.4) ** min(1, (t - b) / .95), lambda D, R, t: ride_pose(D, R.S, t, grip(R.S), legs=True, foot=1., nod=11, fold=1.), eyes=1., smile=.6); lcam(t0, t1, (1.60, 5.2, 2.55), (1.80, 6.0, 2.95), (0, -4.6, .85), (0, -5.4, .70))


# 11 · the ask: he looks up at the temple
@shot('s11', TL['S11'], TL['CARD'] + .5)
def s11(t0, t1):
    core.expo(0, .25); town(); R = Ride(); morning(); D = rider(); y = 5.4; M.area('hk', (.75, y - .65, 2.1), (.2, y + .12, 1.45), .5, 6, (1, .86, .68)); fall = mandir.PetalFall(110, (-2.4, y + 6., 4.), (6., 7., 7.)); t2 = TL['CARD']
    def f(t): R(t, y, 0, 0); ride_pose(D, R.S, t, grip(R.S), y=y); fall(t)
    frames(f); follow(t0, min(t1, t2 + .5), lambda t: povc(t, y, yaw=kf(t, [(t0, 12.), (t2, 17.)]), pitch=kf(t, [(t0, 4.), (t2, 13.)]), bob=.4, lens=18))


def main():
    global cam
    n = A['shot']; t0, t1, fn = SHOTS[n]; core.setup(t1, spp=int(A.get('spp', 24))); ee = core.sc.eevee
    for k, v in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('shadow_pool_size', '1024')):
        try: setattr(ee, k, v)
        except Exception as e: print('eevee opt', k, e)
    cam = core.Cam(clip_end=4000); random.seed(162); mats.palette(); fn(t0, t1); print('BUILT', n, len(bpy.data.objects), flush=True); people.bake_subsurf()
    if 'mid' in A: A['stills'] = ','.join('%.2f' % (t0 + (t1 - t0) * float(x)) for x in A['mid'].split('/'))
    if 'render' in A: A['frames'] = '%f:%f' % (t0, t1 - 1 / FPS)
    core.run(A.get('out', 'out/onehand_plates'), t1, cam)
main()
