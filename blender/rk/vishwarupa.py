# rk/vishwarupa.py: the form Krishna showed Arjuna (Gita 11): as tall as the sky, many faces, a thousand arms with weapons raised (11.10,
# 11.16), the whole universe inside his one body (11.13), brighter than a thousand suns risen together (11.12). First used by ad 161.
#   vr = Vishwarupa(); vr.root.location / .scale (1.9 units tall, feet at -.95, facing -Y); vr.pose(t, spread 0..1) per frame
#   vr.inner (strength of the stars inside him), vr.rim (the gold edge)
#   suns = ThousandSuns(at, R, r): 1,000 suns in a sunflower spiral facing -Y; suns(t, k) lights them from the middle outwards
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, macro as M, yagna, virabhadra
V = Vector; ss = virabhadra.ss


def cosmos_mat(name='cosmos', k=1., scale=1., inner=1., rim=1.1):
    """A body you look into: stars and nebulae fixed in space (world position), a dark blue skin over them, a gold edge.
    scale = 1 for a body about 60 m tall. Returns (material, inner strength socket, rim strength socket)."""
    m = mats.principled(name, (.008, .014, .050), .50); n = M.NT(m); g = n('NewGeometry'); mp = n('Mapping', Vector=g.outputs['Position']); mp.inputs['Scale'].default_value = (scale,) * 3; P = mp.outputs[0]
    def stars(sc, r, k):
        v = n('TexVoronoi', Scale=sc, Vector=P); d = n.rng(v.outputs['Distance'], 0., r, 1., 0.); c = n('SeparateColor', Color=v.outputs['Color']); b = n.m('POWER', c.outputs[0], 5.); return n.m('MULTIPLY', n.m('MULTIPLY', n.m('MULTIPLY', d, d), n.m('ADD', b, .04)), k)
    z1 = n('TexNoise', Scale=.050, Detail=8., Roughness=.62, Distortion=1.2, Vector=P); z2 = n('TexNoise', Scale=.021, Detail=5., Vector=P)
    neb = n.ramp(z1.outputs[0], [(.36, (.001, .003, .014)), (.50, (.004, .016, .075)), (.60, (.030, .016, .115)), (.70, (.17, .030, .130)), (.80, (.60, .22, .12))]); neb2 = n.ramp(z2.outputs[0], [(.35, (.35, .55, 1.)), (.65, (1., .75, .85))])
    st = n.m('ADD', stars(.50, .12, 60.), stars(1.3, .16, 16.)); sc_ = n('VectorMath', {'operation': 'SCALE'}); n.l(neb2, sc_.inputs[0]); n.l(st, sc_.inputs['Scale'])
    a = n('VectorMath', {'operation': 'ADD'}); n.l(neb, a.inputs[0]); n.l(sc_.outputs[0], a.inputs[1])
    i_ = n('Value'); i_.outputs[0].default_value = inner; r_ = n('Value'); r_.outputs[0].default_value = rim
    b = n('VectorMath', {'operation': 'SCALE'}); n.l(a.outputs[0], b.inputs[0]); n.l(i_.outputs[0], b.inputs['Scale'])
    w = n('LayerWeight'); w.inputs['Blend'].default_value = .5; f = n.m('MULTIPLY', n.m('POWER', w.outputs['Facing'], 5.), r_.outputs[0]); e = n('VectorMath', {'operation': 'SCALE'}); e.inputs[0].default_value = (1., .50, .14); n.l(f, e.inputs['Scale'])
    o = n('VectorMath', {'operation': 'ADD'}); n.l(b.outputs[0], o.inputs[0]); n.l(e.outputs[0], o.inputs[1]); n.l(o.outputs[0], n.p.inputs['Emission Color']); n.p.inputs['Emission Strength'].default_value = k; return m, i_.outputs[0], r_.outputs[0]


class Vishwarupa:
    SHX = 0.
    _arms = virabhadra.Virabhadra._arms
    def __init__(s, g='vishwa', layers=10, seed=4, scale=1., heads=3):
        s.g = g; s.root = bpy.data.objects.new('vishwaroot', None); core.coll(g).objects.link(s.root); s.gold = M.gold('vrgold', .30, (.95, .56, .16), 3., .04); [(q_.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].__setattr__('default_value', (1., .46, .10, 1)), q_.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].__setattr__('default_value', .10)) for q_ in (s.gold,)]; s.steel = M.gold('vrsteel', .28, (.90, .70, .42), 3., .04)
        s.mat, s.inner, s.rim = cosmos_mat(scale=scale); T = yagna.Tailor()
        me = T.mesh(dict(hips=.98, lean=0., twist=0, R=(-.24, -.26, .02), L=(.24, -.26, -.10), aR=(-.12, 0, .10), aL=(.12, .02, .10), head=.10), 'king', 0, 0).copy(); T.done(); nk = V(me['neck'])
        cloth = mats.principled('vrcloth', (.62, .26, .03), .55); p = cloth.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = (.8, .24, .02, 1); p.inputs['Emission Strength'].default_value = .10
        hair = {i for i, m in enumerate(me.materials) if m and m.name.startswith('chair')}; bm = bmesh.new(); bm.from_mesh(me); top = max(v.co.z for v in bm.verts)
        seen = set(); kill = []                                       # Krishna wears no moustache: drop the two little pieces under the nose
        for f in bm.faces:
            if f.material_index in hair and nk.z + .06 < f.calc_center_median().z < nk.z + .16 and f.calc_center_median().y < nk.y - .12: kill.append(f)
        bmesh.ops.delete(bm, geom=kill, context='FACES'); bm.to_mesh(me)
        for i, m in enumerate(me.materials):
            q = m.name if m else ''; me.materials[i] = s.mat if q.startswith('cskin') else s.gold if q.startswith('cgold') else hairm(s) if q.startswith('chair') else cloth
        def head_mesh():
            b = bm.copy(); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z < nk.z + .012 or abs(v.co.x - nk.x) > .17], context='VERTS'); h = bpy.data.meshes.new('vrhead'); b.to_mesh(h); b.free(); h.transform(Matrix.Translation(-nk)); [h.materials.append(m) for m in me.materials]; [setattr(f, 'use_smooth', True) for f in h.polygons]; return h
        H = head_mesh(); bm.free(); me.transform(Matrix.Translation((0, 0, -.95))); o = bpy.data.objects.new('vrbody', me); core.coll(g).objects.link(o); o.parent = s.root
        for i in range(1, heads + 1):
            for sd in (-1, 1):
                q = bpy.data.objects.new('vrhead', H); core.coll(g).objects.link(q); q.parent = s.root; k = 1 - .085 * i; q.location = nk + V((sd * (.165 * i - .008 * i * i), .055 * i, -.95 + .012 * i)); q.rotation_euler = (0, 0, sd * math.radians(24 * i)); q.scale = (k,) * 3
        s._arms(layers, random.Random(seed)); vm = bpy.data.materials['varm']
        for a in s.arms:
            d = a[0].data
            for i, m in enumerate(d.materials):
                if m == vm: d.materials[i] = s.mat
        s.pose(0)
    def pose(s, t, spread=1.):
        for o, sd, el, l, p, k, tw, ph in s.arms:
            q = ss(max(0., min(1., spread * 1.6 - .6 * l / 9))); e = -80 + (el + 80) * q + 2.2 * math.sin(t * 1.1 + ph); a = math.radians(e - 8.6); k = k * (.35 + .65 * q) * 1.05
            o.location = p; o.scale = (-k if sd > 0 else k, k, k); o.rotation_euler = (math.radians(tw * .5), (a if sd < 0 else -a), math.radians(sd * (4 + tw * .5)))
_H = {}
def hairm(s):
    if 'm' not in _H: _H['m'] = mats.principled('vrhair', (.012, .010, .022), .5)
    return _H['m']


class ThousandSuns:
    """1,000 suns in a sunflower spiral on a disc facing -Y: at = the middle, R = the disc's radius, r = the biggest sun."""
    def __init__(s, at, R, r, g='suns', n=1000, col=(1., .62, .22), k=9.):
        a = np.arange(n); s.q = np.sqrt((a + .5) / n); th = a * 2.399963; s.P = np.stack([at[0] + R * s.q * np.cos(th), np.full(n, at[1]), at[2] + R * s.q * np.sin(th)], -1); rs = np.random.RandomState(5); s.r = r * (.35 + .65 * s.q) * (.35 + 1.1 * rs.rand(n) ** 2.2); s.P[:, 0] += R * .012 * rs.randn(n); s.P[:, 2] += R * .012 * rs.randn(n); m, s.k = _em('sunm', col, k)
        s.S = M.Swarm('suns', *M.ico(1., 2), n, m, g, shadow=False); s.w = np.random.RandomState(2).rand(n) * 6.28
        # one soft glow behind them all, with rays
        gm = bpy.data.materials.new('sunglow'); gm.use_nodes = True; q = M.NT(gm, True); co = q('TexCoord').outputs['Object']; L = q('VectorMath', {'operation': 'LENGTH'}); q.l(co, L.inputs[0]); sp = q('SeparateXYZ', Vector=co); an = q.m('ARCTAN2', sp.outputs[0], sp.outputs[1]); z = q('TexNoise', Scale=7., Detail=3.); z.noise_dimensions = '1D'; q.l(an, z.inputs['W'])
        d = q.m('SUBTRACT', 1., L.outputs['Value'], clamp=True); ray = q.m('ADD', .55, q.m('MULTIPLY', q.rng(z.outputs[0], .35, .75), 1.1)); s.glow = q('Value'); s.glow.outputs[0].default_value = 1.; f = q.m('MULTIPLY', q.m('MULTIPLY', q.m('POWER', d, 2.6), ray), s.glow.outputs[0]); e = q('Emission', Color=q.ramp(d, [(0, (.80, .13, .02)), (.45, (1., .34, .06)), (.85, (1., .66, .30)), (1, (1., .90, .72))])); q.l(q.m('MULTIPLY', f, 3.2), e.inputs['Strength']); tr = q('BsdfTransparent'); ad = q('AddShader'); q.l(tr.outputs[0], ad.inputs[0]); q.l(e.outputs[0], ad.inputs[1]); q.l(ad.outputs[0], q('OutputMaterial').inputs[0])
        try: gm.surface_render_method = 'BLENDED'
        except Exception: pass
        bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=96, radius=1.); o = core.obj_from_bm('sunglow', bm, gm, g, loc=(at[0], at[1] + R * .06, at[2])); o.rotation_euler = (math.pi / 2, 0, 0); o.scale = (R * 1.9,) * 3; o.visible_shadow = False
    def __call__(s, t, k=1.):
        on = np.clip((k * 1.15 - s.q) / .12, 0, 1); on = on * on * (3 - 2 * on); s.S.put(s.P, np.zeros((len(s.P), 3)), np.maximum(s.r * on * (1 + .10 * np.sin(t * 3 + s.w)), 1e-5)); s.glow.outputs[0].default_value = .25 + .75 * k
def _em(name, col, k):
    m = bpy.data.materials.new(name); m.use_nodes = True; q = M.NT(m, True); v = q('Value'); v.outputs[0].default_value = k; e = q('Emission', Color=(*col, 1)); q.l(v.outputs[0], e.inputs['Strength']); q.l(e.outputs[0], q('OutputMaterial').inputs[0]); return m, v.outputs[0]
