# rk/horse.py: a white porcelain horse with a gold mane, tail and hooves that comes alive: Poly Haven's CC0 rearing statue
# (horse_statue_01, by Rico Cilliers; bash tools/bl_assets.sh model:horse_statue_01) cut off its base, given a skeleton and skinned in
# numpy, so any frame can be posed from a function of time. First used by reel/horse-prayer (a chess horse on a board of letters).
#   h = Horse('h', height=2.6)
#   h.put(loc=(0, 0, 0), yaw=0, pose=blend(REAR, FLY, .4), lift=.8)     # loc = the ground under the hind hooves; faces -Y at yaw 0
# A pose is a dict of degrees per bone about the side axis (+ = nose/hoof swings DOWN and forward for the body, neck and head).
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector
from . import core, mats, macro as M
V = Vector
SRC = os.path.join(core.ROOT, 'assets/bl/models/horse_statue_01/horse_statue_01.gltf'); RIG = os.path.join(os.path.dirname(SRC), 'rig2.npz')
CUT = .0238                                       # the statue is cut off its base here (model metres)
def _p(px, py, y=0.):
    """A point read off the side view of the statue (the y- render, 2576 px wide) -> model metres; it faces -X."""
    return np.array([(px * 1.087 - 2450) * .000308 - .0035, y, .11 - (py * 1.087 - 400) * .000308])
A_, B_ = .0125, -.0195                            # the two front legs' y; the hind legs'
HA, HB = .0150, -.0160
#      name     head (joint)              tail                      parent
BONES = [('hip', _p(2400, 430), _p(2345, 370), None), ('spine', _p(2345, 370), _p(2285, 310), 'hip'), ('chest', _p(2285, 310), _p(2235, 245), 'spine'),
    ('neck1', _p(2235, 245), _p(2215, 185), 'chest'), ('neck2', _p(2215, 185), _p(2185, 125), 'neck1'), ('head', _p(2185, 125), _p(2095, 185), 'neck2'),
    ('fa1', _p(2185, 300, A_), _p(2098, 247, A_), 'chest'), ('fa2', _p(2098, 247, A_), _p(2040, 288, A_), 'fa1'), ('fa3', _p(2040, 288, A_), _p(2020, 330, A_), 'fa2'),
    ('fb1', _p(2180, 335, B_), _p(2085, 285, B_), 'chest'), ('fb2', _p(2085, 285, B_), _p(2055, 345, B_), 'fb1'), ('fb3', _p(2055, 345, B_), _p(2066, 398, B_), 'fb2'),
    ('ha1', _p(2405, 435, HA), _p(2318, 468, HA), 'hip'), ('ha2', _p(2318, 468, HA), _p(2362, 555, HA), 'ha1'), ('ha3', _p(2362, 555, HA), _p(2285, 612, HA), 'ha2'), ('ha4', _p(2285, 612, HA), _p(2262, 632, HA), 'ha3'),
    ('hb1', _p(2405, 435, HB), _p(2318, 468, HB), 'hip'), ('hb2', _p(2318, 468, HB), _p(2350, 548, HB), 'hb1'), ('hb3', _p(2350, 548, HB), _p(2258, 610, HB), 'hb2'), ('hb4', _p(2258, 610, HB), _p(2238, 632, HB), 'hb3'),
    ('tail1', _p(2462, 425), _p(2492, 520), 'hip'), ('tail2', _p(2492, 520), _p(2470, 590), 'tail1'), ('tail3', _p(2470, 590), _p(2380, 635), 'tail2')]
NAMES = [b[0] for b in BONES]; IDX = {n: i for i, n in enumerate(NAMES)}
# ------------------------------------------------------------------ poses (degrees)
REAR = {}                                                                                     # the statue as carved
CROUCH = dict(hip=10, spine=6, neck1=10, neck2=6, head=8, fa1=12, fb1=10, ha1=-14, ha2=22, ha3=-12, hb1=-14, hb2=22, hb3=-12, tail1=-8, tail2=-6)
FLY = dict(hip=46, spine=4, chest=-2, neck1=-10, neck2=2, head=-12, fa1=-46, fa2=-34, fa3=-20, fb1=-30, fb2=-30, fb3=-24, ha1=34, ha2=-46, ha3=40, ha4=10, hb1=24, hb2=-38, hb3=34, hb4=10, tail1=34, tail2=22, tail3=18)
REACH = dict(hip=26, spine=4, neck1=-6, neck2=0, head=-8, fa1=-34, fa2=-18, fa3=-8, fb1=-18, fb2=-14, fb3=-8, ha1=20, ha2=-24, ha3=20, hb1=12, hb2=-18, hb3=16, tail1=20, tail2=12)
STAND = dict(hip=40, spine=6, chest=2, neck1=-16, neck2=-8, head=-4, fa1=70, fa2=-66, fa3=-50, fb1=67, fb2=-91, fb3=-40, ha1=-4, ha2=-31, ha3=43, ha4=-37, hb1=2, hb2=-35, hb3=53, hb4=-45, tail1=-22, tail2=2)
BOW = dict(hip=53, spine=8, chest=6, neck1=10, neck2=24, head=-45, fa1=0, fa2=-61, fa3=-24, fb1=64, fb2=-16, fb3=-33, ha1=-11, ha2=-31, ha3=43, ha4=-37, hb1=-5, hb2=-35, hb3=53, hb4=-45, tail1=-22, tail2=4)
def blend(*a):
    """blend(P, Q, k) or blend((P, w), (Q, w), ...): poses mixed."""
    if len(a) == 3 and not isinstance(a[0], tuple): a = ((a[0], 1 - a[2]), (a[1], a[2]))
    return {n: sum(p.get(n, 0.) * w for p, w in a) for n in NAMES}


def _load():
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=SRC); new = [o for o in bpy.data.objects if o not in before]; o = [x for x in new if x.type == 'MESH'][0]
    if o.data.shape_keys: o.shape_key_clear()          # the file has a stray basis key that would override every pose
    bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(o.matrix_world); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    g = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, CUT), plane_no=(0, 0, 1), clear_inner=True)
    ed = [e for e in g['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]; bmesh.ops.holes_fill(bm, edges=ed, sides=0)
    seen = set(); isl = []                         # keep the horse, drop crumbs of the base
    for v in bm.verts:
        if v in seen: continue
        st = [v]; seen.add(v); c = []
        while st:
            a = st.pop(); c.append(a)
            for e in a.link_edges:
                b = e.other_vert(a)
                if b not in seen: seen.add(b); st.append(b)
        isl.append(c)
    isl.sort(key=len, reverse=True); bmesh.ops.delete(bm, geom=[v for c in isl[1:] for v in c], context='VERTS'); bm.verts.index_update(); bm.to_mesh(o.data); bm.free()
    o.matrix_world.identity(); [o.data.materials.pop() for _ in range(len(o.data.materials) - 1)]; o.data.polygons.foreach_set('material_index', np.zeros(len(o.data.polygons), np.int32))
    for c in list(o.users_collection): c.objects.unlink(o)
    return o


def _weights(o):
    """Heat weights from Blender's own auto-rig, cached; anything it can't solve falls back to the nearest bone."""
    n = len(o.data.vertices)
    if os.path.exists(RIG):
        z = np.load(RIG)
        if z['W'].shape == (n, len(BONES)) and np.allclose(z['H'], np.array([b[1] for b in BONES]), atol=1e-6): return z['W']
    # heat weighting needs a sane scale: work at x 40
    K_ = 40.; core.sc.collection.objects.link(o); co0 = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', co0); o.data.vertices.foreach_set('co', co0 * K_); o.data.update()
    ad = bpy.data.armatures.new('rig'); ar = bpy.data.objects.new('rig', ad); core.sc.collection.objects.link(ar); vl = bpy.context.view_layer; vl.objects.active = ar; ar.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    for nm, h, t, p in BONES: e = ad.edit_bones.new(nm); e.head = h * K_; e.tail = t * K_; e.parent = ad.edit_bones.get(p) if p else None
    bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); ar.select_set(True); vl.objects.active = ar
    bpy.ops.object.parent_set(type='ARMATURE_AUTO'); W = np.zeros((n, len(BONES)), np.float32); gi = {g.index: IDX[g.name] for g in o.vertex_groups if g.name in IDX}
    for v in o.data.vertices:
        for g in v.groups:
            if g.group in gi: W[v.index, gi[g.group]] = g.weight
    co = co0.reshape(-1, 3); bad = W.sum(1) < 1e-3; print('HORSE weights: unsolved verts', int(bad.sum()), 'of', n)
    if bad.any():
        D = np.stack([_seg(co[bad], b[1], b[2]) for b in BONES], 1); w = 1 / (D + .004) ** 6; W[bad] = w
    W /= W.sum(1, keepdims=True); o.parent = None; o.modifiers.clear(); o.vertex_groups.clear(); o.data.vertices.foreach_set('co', co0); o.data.update(); core.sc.collection.objects.unlink(o); bpy.data.objects.remove(ar)
    np.savez_compressed(RIG, W=W, H=np.array([b[1] for b in BONES])); return W
def _seg(P, a, b): d = b - a; u = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - u[:, None] * d, axis=1)


def porcelain(name='porcelain', gold=(1., .60, .19), white=(.86, .84, .80), glow=(.55, .92, 1.)):
    """White glazed porcelain; gold leaf where the vertex colour 'gild' is 1; node 'aura' (0..) lights its edges."""
    m = mats.principled(name, white, .22, 0., None, 0., .7); n = M.NT(m); p = n.p; a = n('Attribute'); a.attribute_name = 'gild'; z = n('TexNoise', Scale=60., Detail=6., Vector=n('TexCoord').outputs['Object'])
    k = n.rng(n.m('ADD', a.outputs['Fac'], n.m('MULTIPLY', n.m('SUBTRACT', z.outputs[0], .5), .5)), .42, .58); n.l(n.mix(k, white, gold), p.inputs['Base Color']); n.l(k, p.inputs['Metallic']); n.l(n.m('ADD', .20, n.m('MULTIPLY', k, n.m('MULTIPLY', z.outputs[0], .26))), p.inputs['Roughness'])
    p.inputs['Subsurface Weight'].default_value = .18; p.inputs['Subsurface Radius'].default_value = (.06, .045, .035); p.inputs['Coat Roughness'].default_value = .08
    im = n('TexImage'); im.image = bpy.data.images.load(os.path.join(os.path.dirname(SRC), 'textures/horse_statue_01_nor_gl_2k.jpg')); im.image.colorspace_settings.name = 'Non-Color'; nm = n('NormalMap', Strength=.8); n.l(im.outputs[0], nm.inputs['Color']); n.l(n.bump(z.outputs[0], .05, .01, nm.outputs[0]), p.inputs['Normal'])
    lw = n('LayerWeight'); lw.inputs['Blend'].default_value = .5; v = n('Value'); v.name = 'aura'; v.outputs[0].default_value = 0.; p.inputs['Emission Color'].default_value = (*glow, 1); n.l(n.m('MULTIPLY', v.outputs[0], n.m('POWER', lw.outputs['Facing'], 3.)), p.inputs['Emission Strength']); return m


class Horse:
    def __init__(s, name='horse', height=2.6, g='horse', mat=None):
        o = _load(); s.W = _weights(o); s.obj = o; o.name = name; core.coll(g).objects.link(o); n = len(o.data.vertices); co = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', co); s.co = co.reshape(-1, 3).astype(np.float64); s.k = height / (s.co[:, 2].max() - CUT)
        s.co4 = np.concatenate([s.co, np.ones((n, 1))], 1); s.H = {b[0]: b[1] for b in BONES}; s.par = {b[0]: b[3] for b in BONES}
        s.hoofs = {k: np.where(s.W[:, IDX[k]] > .6 * s.W[:, IDX[k]].max())[0] for k in ('ha4', 'hb4', 'fa3', 'fb3')}
        W = s.W; gild = np.clip(W[:, IDX['tail1']] * .9 + W[:, IDX['tail2']] + W[:, IDX['tail3']], 0, 1); x, z = s.co[:, 0], s.co[:, 2]
        # the mane: behind a line that runs down the crest of the neck, from the poll to the withers
        crest = [_p(*q) for q in ((2125, 92), (2160, 88), (2196, 88), (2232, 112), (2258, 150), (2272, 190), (2280, 232), (2284, 262))]; cz = np.array([q[2] for q in crest]); cx = np.array([q[0] for q in crest]); a = np.argsort(cz); lim = np.interp(z, cz[a], cx[a])
        mane = np.clip((x - lim) / .003, 0, 1) * (z > _p(0, 262)[2]) * (W[:, IDX['neck1']] + W[:, IDX['neck2']] + W[:, IDX['head']] + W[:, IDX['chest']] > .4); mane = np.maximum(mane, np.clip((z - _p(0, 101)[2]) / .003, 0, 1)); gild = np.maximum(gild, mane)
        for k in s.hoofs:
            d = (s.co - s.H[k]) @ (lambda q: q / np.linalg.norm(q))([b for b in BONES if b[0] == k][0][2] - s.H[k]); gild = np.maximum(gild, (W[:, IDX[k]] > .3 * W[:, IDX[k]].max()) * np.clip((d - (.003 if k[0] == 'h' else .006)) / .0015, 0, 1))
        at = o.data.color_attributes.new('gild', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.repeat(gild[:, None], 4, 1).astype(np.float32).ravel()); s.gild = gild
        o.data.materials.clear(); s.mat = mat or porcelain(); o.data.materials.append(s.mat); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); au = s.mat.node_tree.nodes.get('aura'); s.aura = au.outputs[0] if au else None; s.put()

    def pose(s, P):
        """Skinned vertices (model metres, still facing -X) for a pose."""
        T = {}
        for n in NAMES:
            a = math.radians(P.get(n, 0.)); c, q = math.cos(a), math.sin(a); h = s.H[n]; R = np.array([[c, 0, -q], [0, 1, 0], [q, 0, c]])      # + turns the nose (-X) down
            L = np.eye(4); L[:3, :3] = R; L[:3, 3] = h - R @ h; T[n] = L if s.par[n] is None else T[s.par[n]] @ L
        A = np.einsum('vb,bij->vij', s.W, np.stack([T[n] for n in NAMES])); return np.einsum('vij,vj->vi', A[:, :3], s.co4)

    def put(s, loc=(0, 0, 0), yaw=0., pose=REAR, lift=0., roll=0., aura=0., mid=0.):
        """loc: the ground point under the hind hooves (mid 0) or under the body's middle (mid 1); yaw 0 faces -Y; lift: how high the
        lowest hoof is above loc's ground."""
        X = s.pose(pose); hy = np.concatenate([s.hoofs['ha4'], s.hoofs['hb4']]); c = np.array([X[hy, 0].mean() * (1 - mid) + X[:, 0].mean() * mid]); low = min(X[i, 2].min() for i in s.hoofs.values())
        X = (X - np.array([c[0], 0, low])) * s.k; X = np.stack([X[:, 1], X[:, 0], X[:, 2]], 1); X[:, 0] *= -1                                # facing -Y
        if roll: a = roll; X = np.stack([X[:, 0] * math.cos(a) + X[:, 2] * math.sin(a), X[:, 1], -X[:, 0] * math.sin(a) + X[:, 2] * math.cos(a)], 1)
        c, q = math.cos(yaw), math.sin(yaw); X = np.stack([X[:, 0] * c - X[:, 1] * q, X[:, 0] * q + X[:, 1] * c, X[:, 2]], 1); X += np.array([loc[0], loc[1], loc[2] + lift])
        s.obj.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); s.obj.data.update(); s.X = X
        if s.aura: s.aura.default_value = aura
        return X

    def spot(s, k='head'): i = np.where(s.W[:, IDX[k]] > .6)[0]; return s.X[i].mean(0)
