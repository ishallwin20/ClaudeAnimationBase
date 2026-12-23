# rk/macro.py: objects seen in extreme close-up, for reels told without people. Scratched beaded gold, wooden padukas inlaid
# with gold, a nupura (anklet) of little bells, garlands, petals, veined leaves, fur, gems, and helpers for shallow-focus sets.
# The world is built BIG (1 unit = 10 cm; the padukas are 2.8 units long) so EEVEE's shadows and depth of field behave.
# First used by reel/ramayan-objects (blender/ro/).
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector, Matrix, Euler
from . import core, mats
from .core import K, F, FPS
V = Vector
ss = lambda x, a=0., b=1.: (lambda y: y * y * (3 - 2 * y))(max(0., min(1., (x - a) / (b - a))))


def img(name, a, data=False):
    """A numpy array (h, w[, 3]), row 0 at the bottom, as a packed image."""
    h, w = a.shape[:2]; im = bpy.data.images.new(name, w, h, float_buffer=False)
    if data: im.colorspace_settings.name = 'Non-Color'
    b = np.ones((h, w, 4), np.float32); b[..., :3] = a if a.ndim == 3 else a[..., None]
    im.pixels.foreach_set(b.ravel()); im.update(); im.pack(); return im


class NT:
    """Terse node building: n = NT(mat); n('TexNoise', Scale=4) makes a node with inputs set; n.l(a, b) links."""
    def __init__(self, m, clear=False):
        self.t = m.node_tree if hasattr(m, 'node_tree') else m
        if clear: self.t.nodes.clear()
        self.N, self.L = self.t.nodes, self.t.links
        self.p = next((x for x in self.N if x.type == 'BSDF_PRINCIPLED'), None); self.out = next((x for x in self.N if x.type == 'OUTPUT_MATERIAL'), None)
    def __call__(self, kind, _props=None, **inp):
        n = self.N.new('ShaderNode' + kind)
        for k, v in (_props or {}).items(): setattr(n, k, v)
        for k, v in inp.items(): self.s(n.inputs[k], v)
        return n
    def s(self, sock, v):
        if hasattr(v, 'links'): self.L.new(v, sock)
        elif isinstance(v, tuple) and sock.type == 'RGBA' and len(v) == 3: sock.default_value = (*v, 1)
        else: sock.default_value = v
    def l(self, a, b): self.L.new(a, b)
    def m(self, op, a, b=None, c=None, clamp=False):
        n = self.N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, v in enumerate((a, b, c)):
            if v is not None: self.s(n.inputs[i], v)
        return n.outputs[0]
    def rng(self, a, lo, hi, x=0., y=1., smooth=True):
        n = self.N.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP' if smooth else 'LINEAR'
        for i, v in enumerate((a, lo, hi, x, y)): self.s(n.inputs[i], v)
        return n.outputs[0]
    def mix(self, f, a, b, mode='MIX'):
        n = self.N.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode
        for i, v in ((0, f), (6, a), (7, b)): self.s(n.inputs[i], v)
        return n.outputs[2]
    def ramp(self, f, stops):
        n = self.N.new('ShaderNodeValToRGB'); e = n.color_ramp.elements; self.s(n.inputs[0], f)
        for i, (x, c) in enumerate(stops):
            q = e[i] if i < 2 and i < len(e) else e.new(x)
            q.position = x; q.color = (*c, 1)
        return n.outputs[0]
    def bump(self, h, k=.3, d=.02, normal=None):
        n = self.N.new('ShaderNodeBump'); n.inputs['Strength'].default_value = k; n.inputs['Distance'].default_value = d; self.s(n.inputs['Height'], h)
        if normal: self.s(n.inputs['Normal'], normal)
        return n.outputs[0]


def gold(name='gold', rough=.2, col=(.93, .58, .19), scale=1., bump=.07):
    """Old polished gold: patchy roughness, fine scratches."""
    m = mats.principled(name, col, rough, 1.); n = NT(m); tc = n('TexCoord').outputs['Object']
    a = n('TexNoise', Scale=7 * scale, Detail=9., Vector=tc); mp = n('Mapping', Vector=tc); mp.inputs['Scale'].default_value = (30, 2, 30)
    s = n('TexNoise', Scale=6 * scale, Vector=mp.outputs[0])
    n.l(n.rng(a.outputs[0], .35, .7, rough * .7, rough * 2.1, False), n.p.inputs['Roughness'])
    n.l(n.bump(s.outputs[0], bump, .02), n.p.inputs['Normal']); return m


def gem_mat(name, col, rough=.05):
    """A cut stone: a dark saturated body, a bright coat, a little inner glow so it never goes black."""
    m = mats.principled(name, col, rough, 0., col, .35, 1.); p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Specular IOR Level'].default_value = 1.; p.inputs['IOR'].default_value = 1.75; return m


def pearl_mat(name='pearl'):
    m = mats.principled(name, (.86, .80, .72), .22, 0., None, 0, .6); p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Subsurface Weight'].default_value = .25; p.inputs['Subsurface Radius'].default_value = (.05, .04, .03); return m


def pearl_hero(name='pearl_hero', glow=0.):
    """A pearl for a close-up: a deep soft body, a rose and green sheen that turns with the eye, a sharp coat. glow = emission strength."""
    m = mats.principled(name, (.80, .74, .68), .30, 0., (.92, .95, 1.), glow, 1.); n = NT(m); p = n.p; p.inputs['Subsurface Weight'].default_value = .35; p.inputs['Subsurface Radius'].default_value = (.05, .035, .03); p.inputs['Coat Roughness'].default_value = .06
    w = n('LayerWeight'); w.inputs['Blend'].default_value = .5; z = n('TexNoise', Scale=1.6, Detail=3., Vector=n('TexCoord').outputs['Object']); f = n.m('ADD', w.outputs['Facing'], n.m('MULTIPLY', n.m('SUBTRACT', z.outputs[0], .5), .25))
    n.l(n.ramp(f, [(.0, (.88, .84, .78)), (.35, (.84, .74, .72)), (.62, (.62, .68, .66)), (.85, (.50, .48, .60)), (1., (.62, .58, .62))]), p.inputs['Base Color']); p.inputs['Metallic'].default_value = .18; return m


def link(o, g, parent=None):
    core.coll(g).objects.link(o)
    if parent: o.parent = parent
    return o


def empty(name, g, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None); o.location = loc; o.rotation_mode = 'XYZ'; return link(o, g)


def area(name, loc, at, size, en, col, g=None):
    d = bpy.data.lights.new(name, 'AREA'); d.size = size; d.energy = en; d.color = col; o = bpy.data.objects.new(name, d); o.location = loc
    o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); (core.coll(g) if g else core.sc.collection).objects.link(o); return o


def spot(name, loc, at, en, col, angle=30, blend=.4, size=.2, g=None):
    d = bpy.data.lights.new(name, 'SPOT'); d.energy = en; d.color = col; d.spot_size = math.radians(angle); d.spot_blend = blend; d.shadow_soft_size = size
    o = bpy.data.objects.new(name, d); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); (core.coll(g) if g else core.sc.collection).objects.link(o); return o


def world(stops, strength=1.):
    """A sky as a vertical gradient: stops [(z 0..1, colour)]. Returns the Background node (key inputs[1])."""
    w = bpy.data.worlds.new('w'); core.sc.world = w; w.use_nodes = True; n = NT(w); bg = n.N['Background']
    z = n('SeparateXYZ', Vector=n('TexCoord').outputs['Generated']).outputs['Z']; n.l(n.ramp(z, stops), bg.inputs[0]); bg.inputs[1].default_value = strength; return bg


def hdri(name, strength=1., rot=0.):
    w = bpy.data.worlds.new('w'); core.sc.world = w; w.use_nodes = True; n = NT(w); bg = n.N['Background']
    mp = n('Mapping', Vector=n('TexCoord').outputs['Generated']); mp.inputs['Rotation'].default_value[2] = math.radians(rot)
    e = n('TexEnvironment', Vector=mp.outputs[0]); e.image = bpy.data.images.load(os.path.join(core.ROOT, 'assets/bl/hdri', name + '.hdr')); n.l(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength; return bg, mp


# ------------------------------------------------------------------ many copies in one mesh
def euler_mats(rot):
    """(n, 3) XYZ Euler angles -> (n, 3, 3)."""
    c, s = np.cos(rot), np.sin(rot); cx, cy, cz = c.T; sx, sy, sz = s.T
    return np.stack([np.stack([cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz], -1), np.stack([cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz], -1), np.stack([-sy, sx * cy, cx * cy], -1)], -2)


class Swarm:
    """n copies of a little mesh (V (k,3), faces) baked into one object, each with its own colour (attribute 'col'); put() moves
    them all from numpy arrays, every frame if need be."""
    def __init__(self, name, verts, faces, n, mat, g, cols=None, shadow=True, smooth=True, uv=None):
        self.v = np.asarray(verts, np.float32); self.n = n; k = len(self.v); fs = [tuple(f) for f in faces]
        me = bpy.data.meshes.new(name); ln = np.array([len(f) for f in fs], np.int32); flat = np.concatenate([np.array(f, np.int32) for f in fs]); nl = len(flat)
        me.vertices.add(n * k); me.loops.add(n * nl); me.polygons.add(n * len(fs)); off = np.arange(n, dtype=np.int32)[:, None]
        me.loops.foreach_set('vertex_index', (flat[None] + off * k).ravel()); st = np.concatenate([[0], np.cumsum(ln)[:-1]]).astype(np.int32); me.polygons.foreach_set('loop_start', (st[None] + off * nl).ravel()); me.update(calc_edges=True)
        me.materials.append(mat); me.polygons.foreach_set('use_smooth', np.full(n * len(fs), smooth))
        if cols is not None:
            at = me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); c = np.ones((n, 4), np.float32); c[:, :3] = cols; at.data.foreach_set('color', np.repeat(c, k, 0).ravel())
        if uv is not None:
            ul = me.uv_layers.new(name='UVMap'); idx = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', idx); ul.data.foreach_set('uv', np.asarray(uv, np.float32)[idx % k].ravel())
        self.obj = o = bpy.data.objects.new(name, me); o.visible_shadow = shadow; link(o, g)
    def put(self, loc, rot, scale=1.):
        s = np.broadcast_to(np.asarray(scale, np.float32), (self.n,)) if np.ndim(scale) < 2 else None
        X = self.v[None] * (s[:, None, None] if s is not None else np.asarray(scale, np.float32)[:, None, :])
        X = np.einsum('nij,nkj->nki', euler_mats(np.asarray(rot, np.float32)), X) + np.asarray(loc, np.float32)[:, None]
        self.obj.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); self.obj.data.update(); return self


def col_mat(name, rough=.55, sss=.2, trans=0., noise=.25):
    """A material that takes its colour from the attribute 'col' (Swarm), with a little drift."""
    m = mats.principled(name, (1, 1, 1), rough); n = NT(m); a = n('Attribute'); a.attribute_name = 'col'
    z = n('TexNoise', Scale=6., Detail=4., Vector=n('TexCoord').outputs['Object']); n.l(n.mix(n.rng(z.outputs[0], .3, .7, 0., noise), a.outputs['Color'], (.12, .05, .02)), n.p.inputs['Base Color'])
    n.p.inputs['Subsurface Weight'].default_value = sss; n.p.inputs['Subsurface Radius'].default_value = (.1, .05, .03); return m


def petal_mesh(L=.34, w=.13, cup=.25, curl=.12, nu=6, nv=4, seed=1):
    """One petal lying along +X, base at the origin. (verts, quads)."""
    r = random.Random(seed); P, Q = [], []
    for i in range(nu + 1):
        u = i / nu; hw = w * (math.sin(math.pi * min(1, u * .84 + .1)) ** .7)
        for j in range(nv + 1):
            v = j / nv * 2 - 1; P.append((u * L, v * hw, cup * v * v * hw + curl * L * u * u * 1.2 + .03 * L * math.sin(5 * u + 3 * v + seed)))
    for i in range(nu):
        for j in range(nv): a = i * (nv + 1) + j; Q.append((a, a + nv + 1, a + nv + 2, a + 1))
    return np.array(P, np.float32), Q


def join(parts):
    """[(verts, faces), ...] -> one (verts, faces)."""
    P, Q, k = [], [], 0
    for v, f in parts: P.append(np.asarray(v, np.float32)); Q += [tuple(k + i for i in q) for q in f]; k += len(v)
    return np.concatenate(P), Q


def xf(part, loc=(0, 0, 0), rot=(0, 0, 0), s=1.):
    v, f = part; R = np.array(Euler(rot).to_matrix()); return (np.asarray(v) * np.asarray(s)) @ R.T + np.array(loc), f


def flower_white(seed=1, r=.34, n=6):
    """A small white blossom (parijata-like): n petals and a short tube. Petals first; returns (verts, faces, nr of petal verts)."""
    rnd = random.Random(seed); ps = [xf(petal_mesh(r, r * .36, .3, .10, seed=k), rot=(rnd.uniform(-.2, .2), -.18 + rnd.uniform(-.12, .1), k * 2 * math.pi / n + rnd.uniform(-.08, .08)), loc=(.02 * math.cos(k * 6.28 / n), .02 * math.sin(k * 6.28 / n), 0)) for k in range(n)]
    v, f = join(ps); return v, f, len(v)


def flower_obj(name, g, seed=1, r=.34, parent=None, white=(.93, .90, .84)):
    """The white flower as an object with its own material: material['dry'] node value 0..1 turns it brown."""
    v, f, k = flower_white(seed, r); tube = []
    m = mats.principled(name, white, .5); n = NT(m); d = n('Value'); d.name = 'dry'; d.outputs[0].default_value = 0
    co = n('TexCoord').outputs['Object']; rad = n('VectorMath', {'operation': 'LENGTH'}); n.l(co, rad.inputs[0])
    fresh = n.ramp(n.rng(rad.outputs['Value'], 0., r), [(0, (.95, .42, .06)), (.16, (.93, .62, .28)), (.34, white), (1, white)])
    z = n('TexNoise', Scale=9., Detail=5., Vector=co); dead = n.ramp(z.outputs[0], [(.3, (.30, .165, .07)), (.7, (.52, .34, .17))])
    n.l(n.mix(d.outputs[0], fresh, dead), n.p.inputs['Base Color']); n.p.inputs['Subsurface Weight'].default_value = .35; n.p.inputs['Subsurface Radius'].default_value = (.12, .10, .07)
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); o.rotation_mode = 'XYZ'; link(o, g, parent)
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
    st = core.lathe(name + 'st', [(.012, -.16), (.018, -.02), (.030, .012), (.018, .03), (0, .034)], mats.MATS.get('fl_tube') or mats.principled('fl_tube', (.95, .36, .05), .5), g, segs=10, part=False); st.parent = o
    return o, d.outputs[0]


def marigold(seed=1, r=.2):
    """A marigold head as a ball of ruffled petals: (verts, faces)."""
    rnd = random.Random(seed); ps = []; n = 64
    for k in range(n):
        q = (k + .5) / n; ph = math.acos(1 - 1.62 * q); th = k * 2.39996
        d = V((math.sin(ph) * math.cos(th), math.sin(ph) * math.sin(th), math.cos(ph))); e = d.to_track_quat('X', 'Z').to_euler()
        ps.append(xf(petal_mesh(r * .62, r * .30, .9, -.35, 3, 2, k), tuple(d * r * .45), (e.x + rnd.uniform(-.4, .4), e.y + rnd.uniform(-.3, .3), e.z + rnd.uniform(-.3, .3))))
    return join(ps)


# ------------------------------------------------------------------ leaves
def leaf_image():
    h, w = 256, 1024; v, u = np.mgrid[0:h, 0:w].astype(np.float32); u /= w; v = abs(v / h - .5) * 2; ph = (u * 15 - v * 2.2) % 1.
    vein = np.exp(-(np.minimum(ph, 1 - ph) / .045) ** 2) * (1 - v * .5); mid = np.exp(-(v / .035) ** 2)
    ph2 = (u * 75 + v * 9) % 1.; fine = np.exp(-(np.minimum(ph2, 1 - ph2) / .12) ** 2) * .16
    return np.clip(np.maximum(np.maximum(vein * .75, mid), fine), 0, 1)


_VI = None
def leaf_mat(name, cols, rough=.42, dirt=.0):
    global _VI
    if _VI is None: _VI = img('veins', leaf_image(), True)
    m = mats.principled(name, cols[0], rough); n = NT(m); t = n('TexImage'); t.image = _VI; tc = n('TexCoord').outputs['Object']
    z = n('TexNoise', Scale=2.2, Detail=8., Vector=tc); f = n.m('ADD', n.m('MULTIPLY_ADD', z.outputs[0], .55, -.27), n('ObjectInfo').outputs['Random'])
    c = n.mix(t.outputs[0], n.ramp(f, [(i / (len(cols) - 1), q) for i, q in enumerate((cols[0], cols[-1]))][:2] if len(cols) < 3 else [(0, cols[0]), (1, cols[-1])] + [(i / (len(cols) - 1), q) for i, q in enumerate(cols) if 0 < i < len(cols) - 1]), (.34, .30, .12))
    if dirt:
        z2 = n('TexNoise', Scale=9., Detail=9., Vector=tc); k = n.rng(z2.outputs[0], .52, .68, 0., dirt); c = n.mix(k, c, (.10, .065, .035)); n.l(n.m('ADD', rough, n.m('MULTIPLY', k, .4)), n.p.inputs['Roughness'])
    n.l(c, n.p.inputs['Base Color']); b = n('Bump', {'invert': True}, Strength=.55, Distance=.05, Height=t.outputs[0]); n.l(b.outputs[0], n.p.inputs['Normal']); n.p.inputs['Subsurface Weight'].default_value = .12; n.p.inputs['Subsurface Radius'].default_value = (.03, .06, .01); return m


def leaf_mesh(k, mat, L=3.6, w=.52, nu=56, nv=12, droop=.5):
    r = random.Random(k); me = bpy.data.meshes.new('leaf%d' % k); P, Q, U = [], [], []
    p1, p2, cur, fold, tw = r.random() * 6, r.random() * 6, r.uniform(-.25, .5), r.uniform(.1, .5), r.uniform(-.5, .5); bite = [(r.random(), r.choice((-1, 1)), r.uniform(.04, .10)) for _ in range(r.choice((0, 1, 2)))]
    for i in range(nu + 1):
        u = i / nu; hw = w * (math.sin(math.pi * min(1, u ** .8)) ** .75) * (1 - .25 * u) + .012
        for j in range(nv + 1):
            v = j / nv * 2 - 1; y = v * hw
            for bu, bs, br in bite:
                if v * bs > .5: y *= 1 - .45 * math.exp(-((u - bu) / br) ** 2 * 4) * (abs(v) - .5) * 2
            z = fold * abs(y) + .085 * math.sin(u * 23 + p1 + (2 if v > 0 else 0)) * v * v + cur * (u - .5) ** 2 * L * droop + .04 * math.sin(u * 9 + p2) + tw * y * (u - .5)
            P.append(((u - .5) * L, y, z)); U.append((u, j / nv))
    for i in range(nu):
        for j in range(nv): a = i * (nv + 1) + j; Q.append((a, a + nv + 1, a + nv + 2, a + 1))
    me.from_pydata(P, [], Q); ul = me.uv_layers.new(name='UVMap')
    for l in me.loops: ul.data[l.index].uv = U[l.vertex_index]
    for p in me.polygons: p.use_smooth = True
    me.materials.append(mat); return me


def put(me, loc, rot, s, g, parent=None):
    o = bpy.data.objects.new('i', me); o.location = loc; o.rotation_euler = rot; o.scale = (s, s, s) if not hasattr(s, '__len__') else s; return link(o, g, parent)


# ------------------------------------------------------------------ padukas
PAD_TOP = .56        # the height of the sole's top above the floor (at the heel)
KNOB = V((-.035, -1.545))   # the toe knob of a LEFT paduka (mirror x for the right)
def mono(u, X, Y):
    """Monotone cubic through (X, Y): np.interp without the corners (they show at full size)."""
    X, Y = np.asarray(X, float), np.asarray(Y, float); h = np.diff(X); d = np.diff(Y) / h; m = np.concatenate([[d[0]], np.where(d[1:] * d[:-1] > 0, 2 * d[1:] * d[:-1] / (d[1:] + d[:-1] + 1e-12), 0), [d[-1]]])
    i = int(np.clip(np.searchsorted(X, u) - 1, 0, len(h) - 1)); q = (u - X[i]) / h[i]
    return float((1 + 2 * q) * (1 - q) ** 2 * Y[i] + q * (1 - q) ** 2 * h[i] * m[i] + q * q * (3 - 2 * q) * Y[i + 1] + q * q * (q - 1) * h[i] * m[i + 1])


def _pad_shape(u):
    y = .66 - 2.88 * u; hw = mono(u, (0, .12, .42, .72, .88, 1), (.46, .47, .40, .56, .52, .40)); cx = mono(u, (0, .3, .6, .85, 1), (.05, .06, .12, .10, .02))
    if u < .15: hw *= math.sqrt(max(0, 1 - (1 - u / .15) ** 2))
    if u > .80: hw *= math.sqrt(max(0, 1 - ((u - .80) / .20) ** 2))
    return cx, y, hw, .16 * ss(u, .62, 1.) ** 1.5 + .02 * ss(1 - u, .8, 1.)


def _inlay():
    h, w = 512, 1536; vv, uu = np.mgrid[0:h, 0:w].astype(np.float32); u = uu / w; v = vv / h * 2 - 1; av = abs(v); px = lambda d, k: np.clip(1 - d / k, 0, 1) ** .5
    m = np.maximum(px(abs(av - .93), .020), px(abs(av - .70), .014)); vine = .815 + .055 * np.sin(u * 2 * math.pi * 17); m = np.maximum(m, px(abs(av - vine), .015))
    for k in range(34):
        cu = (k + .5) / 34; cv = .815 - (.05 if k % 2 == 0 else -.05); m = np.maximum(m, px(np.hypot((u - cu) * 6.0, av - cv), .036))
    def rose(cu, cv, R, n):
        x = (u - cu) * 5.6; y = v - cv; r = np.hypot(x, y) / R; a = np.arctan2(y, x); pet = .55 + .45 * abs(np.cos(a * n / 2)); q = px(abs(r - pet), .06) * (r < 1.1); q = np.maximum(q, ((r < pet * .82) & (r > pet * .40) & (abs(np.sin(a * n / 2)) < .75)).astype(np.float32) * .9); return np.maximum(q, np.maximum((r < .22).astype(np.float32), px(abs(r - .32), .05)))
    for a in ((.175, 0, .46, 8), (.63, 0, .52, 12)): m = np.maximum(m, rose(*a))
    for k in range(9): m = np.maximum(m, px(np.hypot((u - (.29 + .028 * k)) * 5.6, v), .05 if k % 2 == 0 else .03))
    return np.clip(m, 0, 1)


def paduka(name, side='Left', g='pad', G=None, wood=None):
    """A wooden sandal edged and inlaid with gold, standing on two blocks, with a gold toe knob; made round the foot of
    people.bare_foot(k=10) at the same origin (stand the foot at z = PAD_TOP), toes to -Y. Returns its empty."""
    s = 1 if side == 'Left' else -1; root = empty(name, g); G = G or mats.MATS.get('gold') or gold(); nu, nv = 96, 24; th = .19
    if 'pad_wood' not in mats.MATS:
        w = mats.pbr_mat('pad_wood', 'Wood066', .42, (.50, .27, .15), .75, .8); n = NT(w); wood_c = n.p.inputs['Base Color'].links[0].from_socket; rg = n.p.inputs['Roughness'].links[0].from_socket; nm = n.p.inputs['Normal'].links[0].from_socket
        t = n('TexImage'); t.image = img('inlay', _inlay(), True); k = n.rng(t.outputs[0], .25, .55); z = n('TexNoise', Scale=14., Detail=6., Vector=n('TexCoord').outputs['Object']); k = n.m('MULTIPLY', k, n.rng(z.outputs[0], .28, .42))
        n.l(n.mix(k, wood_c, (.93, .58, .19)), n.p.inputs['Base Color']); n.l(k, n.p.inputs['Metallic']); n.l(n.m('ADD', n.m('MULTIPLY', rg, n.m('SUBTRACT', 1., k)), n.m('MULTIPLY', k, .27)), n.p.inputs['Roughness']); n.l(n.bump(t.outputs[0], .5, .012, nm), n.p.inputs['Normal'])
        n.p.inputs['Coat Weight'].default_value = .25; n.p.inputs['Coat Roughness'].default_value = .3; mats.pbr_mat('pad_side', 'Wood066', .42, (.42, .22, .12), .8, .8)
    P, Q, U = [], [], []
    for i in range(nu + 1):
        u = .002 + .996 * i / nu; cx, y, hw, up = _pad_shape(u)
        for j in range(nv + 1): v = j / nv * 2 - 1; vv = math.copysign(abs(v) ** .9, v); P.append((s * (cx + vv * hw), y, PAD_TOP + up - .035 * (1 - vv * vv) * (hw / .5))); U.append((u, (v * s + 1) / 2))
    for i in range(nu):
        for j in range(nv): a = i * (nv + 1) + j; Q.append((a, a + 1, a + nv + 2, a + nv + 1) if s > 0 else (a, a + nv + 1, a + nv + 2, a + 1))
    me = bpy.data.meshes.new(name + 'top'); me.from_pydata(P, [], Q); ul = me.uv_layers.new(name='UVMap')
    for l in me.loops: ul.data[l.index].uv = U[l.vertex_index]
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mats.MATS['pad_wood']); link(bpy.data.objects.new(name + 'top', me), g, root)
    # the edge: a loop of the outline swept through a profile
    us = [.5 - .5 * math.cos(math.pi * i / 70) for i in range(71)]; loop = []
    for u in us: cx, y, hw, up = _pad_shape(u); loop.append((cx + hw, y, up))
    for u in reversed(us[1:-1]): cx, y, hw, up = _pad_shape(u); loop.append((cx - hw, y, up))
    L = np.array(loop); n = len(L); tn = np.roll(L, -1, 0) - np.roll(L, 1, 0); nr = np.stack([-tn[:, 1], tn[:, 0]], -1); nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-9; nr *= np.sign(np.sum(nr * (L[:, :2] - np.array([.08, -.75])), axis=1, keepdims=True) + 1e-9)
    def sweep(nm, prof, mat):
        bm = bmesh.new(); R = [[bm.verts.new((s * (L[i, 0] + nr[i, 0] * o), L[i, 1] + nr[i, 1] * o, PAD_TOP + L[i, 2] + z)) for i in range(n)] for o, z in prof]
        for a, b in zip(R, R[1:]):
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        if nm.endswith('side'): bm.faces.new(R[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return link_smooth(nm, bm, mat, g, root)
    sweep(name + 'side', [(0, 0), (.012, -.05), (.012, -th + .03), (-.03, -th)], mats.MATS['pad_side'])
    sweep(name + 'rim', [(-.045, .004), (-.040, .020), (-.01, .030), (.020, .022), (.034, -.004), (.026, -.030), (.018, -.034)], G); sweep(name + 'rim2', [(.012, -.105), (.030, -.112), (.034, -.130), (.030, -.148), (.012, -.155)], G)
    d = np.linalg.norm(np.roll(L, -1, 0) - L, axis=1); cum = np.concatenate([[0], np.cumsum(d)]); nb = int(cum[-1] / .062); bv, bf = ico(.021)
    q = np.linspace(0, cum[-1], nb, endpoint=False); Lc = np.vstack([L, L[:1]]); nc = np.vstack([nr, nr[:1]]); pb = np.stack([np.interp(q, cum, Lc[:, i]) for i in range(3)], -1); pn = np.stack([np.interp(q, cum, nc[:, i]) for i in range(2)], -1)
    B = Swarm(name + 'beads', bv, bf, nb, G, g); B.put(np.stack([s * (pb[:, 0] + pn[:, 0] * .030), pb[:, 1] + pn[:, 1] * .030, PAD_TOP + pb[:, 2] - .068], -1), np.zeros((nb, 3))); B.obj.parent = root
    for u0, u1 in ((.10, .30), (.60, .82)):   # the two blocks it stands on
        bm = bmesh.new(); R = []; m_ = 28
        for z, k in ((PAD_TOP - th + .10, 1.), (PAD_TOP - th - .02, .97), (.10, .80), (.02, .84), (0, .82)):
            row = []
            for i in range(m_):
                a = 2 * math.pi * i / m_; ca, sa = math.copysign(abs(math.cos(a)) ** .45, math.cos(a)), math.copysign(abs(math.sin(a)) ** .45, math.sin(a)); u = (u0 + u1) / 2 + (u1 - u0) / 2 * sa * k; cx, y, hw, up = _pad_shape(u); row.append(bm.verts.new((s * (cx + ca * hw * .90 * k), y, z)))
            R.append(row)
        for a, b in zip(R, R[1:]):
            for i in range(m_): bm.faces.new((a[i], a[(i + 1) % m_], b[(i + 1) % m_], b[i]))
        bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); link_smooth(name + 'block', bm, mats.MATS['pad_side'], g, root, 40)
    z0 = PAD_TOP + _pad_shape((.66 - KNOB.y) / 2.88)[3]
    kn = core.lathe(name + 'knob', [(.13, -.04), (.125, .0), (.085, .03), (.062, .08), (.058, .20), (.075, .27), (.125, .31), (.172, .345), (.192, .385), (.186, .425), (.15, .462), (.09, .486), (.03, .496), (0, .497)], G, g, segs=64, part=False); kn.parent = root; kn.location = (s * KNOB.x, KNOB.y, z0)
    B = Swarm(name + 'kb', *ico(.017), 36, G, g); a = np.arange(36) * 2 * np.pi / 36; B.put(np.stack([s * KNOB.x + .196 * np.cos(a), KNOB.y + .196 * np.sin(a), z0 + .385 + 0 * a], -1), np.zeros((36, 3))); B.obj.parent = root
    return root


def ico(r, sub=2):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); bm.verts.ensure_lookup_table(); v = np.array([x.co[:] for x in bm.verts], np.float32); f = [tuple(q.index for q in x.verts) for x in bm.faces]; bm.free(); return v, f


def link_smooth(name, bm, mat, g, parent=None, angle=None):
    o = core.obj_from_bm(name, bm, mat, g, smooth=True)
    if parent: o.parent = parent
    if angle:
        try: o.data.set_sharp_from_angle(angle=math.radians(angle))
        except Exception: pass
    return o


# ------------------------------------------------------------------ the nupura (anklet), hoop in the XZ plane like the ring
def tube(name, P, r, mat, g, parent=None, closed=False, segs=10, radii=None):
    """A tube through points P (n,3) with its own frames; radii scales it along the way."""
    P = np.asarray(P, float); n = len(P); T = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
    N0 = np.cross(T[0], [0, 0, 1.]); N0 = N0 if np.linalg.norm(N0) > .1 else np.cross(T[0], [0, 1., 0]); N0 /= np.linalg.norm(N0); Ns = [N0]
    for i in range(1, n): q = Ns[-1] - T[i] * np.dot(Ns[-1], T[i]); Ns.append(q / (np.linalg.norm(q) + 1e-12))
    N_ = np.array(Ns); B_ = np.cross(T, N_); R = np.full(n, r) * (np.asarray(radii) if radii is not None else 1); a = np.arange(segs) * 2 * np.pi / segs
    X = P[:, None] + R[:, None, None] * (np.cos(a)[None, :, None] * N_[:, None] + np.sin(a)[None, :, None] * B_[:, None]); fa = []
    for i in range(n if closed else n - 1):
        for j in range(segs): k = (i + 1) % n; fa.append((i * segs + j, i * segs + (j + 1) % segs, k * segs + (j + 1) % segs, k * segs + j))
    if not closed: fa += [tuple(range(segs))[::-1], tuple((n - 1) * segs + j for j in range(segs))]
    me = bpy.data.meshes.new(name); me.from_pydata(X.reshape(-1, 3).tolist(), [], fa); me.materials.append(mat); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); return link(bpy.data.objects.new(name, me), g, parent)


def nupura(name, g, G=None, R=.5, red=None):
    """An anklet: a twisted gold hoop between two beaded rails, red stones, and little bells round its outside edge.
    Its hoop lies in the XZ plane (axis along Y), centred on the empty it returns."""
    root = empty(name, g); G = G or mats.MATS.get('gold') or gold(); red = red or mats.MATS.get('ruby') or gem_mat('ruby', (.42, .008, .012)); a = np.linspace(0, 2 * np.pi, 361)[:-1]
    for k in range(3):   # the rope
        th = a * 22 + k * 2.094; r = R + .024 * np.cos(th); tube(name + 'rope%d' % k, np.stack([r * np.cos(a), .024 * np.sin(th), r * np.sin(a)], -1), .0215, G, g, root, True, 8)
    for s in (-1, 1):
        tube(name + 'rail', np.stack([R * np.cos(a), 0 * a + s * .066, R * np.sin(a)], -1), .017, G, g, root, True, 10)
        B = Swarm(name + 'bd', *ico(.0145), 96, G, g); q = np.arange(96) * 2 * np.pi / 96; B.put(np.stack([(R + .014) * np.cos(q), 0 * q + s * .066, (R + .014) * np.sin(q)], -1), np.zeros((96, 3))); B.obj.parent = root
    bell = join([lathe_arr([(.0, .012), (.012, .010), (.016, -.004), (.034, -.018), (.043, -.040), (.043, -.056), (.036, -.074), (.018, -.088), (0, -.091)], 16)]); n = 26
    B = Swarm(name + 'bells', *bell, n, G, g); q = np.arange(n) * 2 * np.pi / n + .1; B.put(np.stack([(R + .030) * np.cos(q), 0 * q, (R + .030) * np.sin(q)], -1), np.stack([0 * q, -(q + math.pi / 2), 0 * q], -1), 1.05); B.obj.parent = root
    for k in range(13):
        q = (k + .5) * 2 * math.pi / 13; c = core.lathe(name + 'gem', [(.052, -.012), (.056, .004), (.046, .016), (.034, .012)], G, g, segs=24, part=False); j = core.lathe(name + 'st', [(.034, .010), (.030, .024), (.018, .034), (0, .037)], red, g, segs=18, part=False)
        for o in (c, j):
            for side in (-1, 1):
                p = o if side < 0 else link(o.copy(), g); p.parent = root; p.location = (R * math.cos(q), side * .056, R * math.sin(q)); p.rotation_euler = (-side * math.pi / 2, 0, 0); p.scale = (.92, .92, 1.1)
    return root


def signet(name, g, G=None, word='राम', GN=None):
    """Ram's signet ring (shot 6's, as a kit part): a comfort-fit band with two beaded edges and an oval plate that carries a name.
    Its hoop lies in the XZ plane, the plate on top (+Z). Returns root, the hoop's parts [band, beads], and the empty that holds the plate
    (scale it about the band with location z = .47 * (1 - s))."""
    root = empty(name, g); G = G or mats.MATS.get('gold') or gold(); prof = []; S = 160
    for i in range(28): a = 2 * math.pi * i / 28; x, z = math.cos(a), math.sin(a); prof.append((.455 + .045 * (abs(x) ** .7) * (1 if x > 0 else -1), .115 * (abs(z) ** .8) * (1 if z > 0 else -1)))
    bm = bmesh.new(); R = [[bm.verts.new((r * math.cos(2 * math.pi * j / S), z, r * math.sin(2 * math.pi * j / S))) for r, z in prof] for j in range(S)]
    for j in range(S):
        for i in range(28): bm.faces.new((R[j][i], R[j][(i + 1) % 28], R[(j + 1) % S][(i + 1) % 28], R[(j + 1) % S][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); band = link_smooth(name + 'band', bm, G, g, root)
    q = np.arange(110) * 2 * np.pi / 110; B = Swarm(name + 'beads', *ico(.0135), 220, G, g); B.put(np.concatenate([np.stack([.497 * np.cos(q), 0 * q + s * .072, .497 * np.sin(q)], -1) for s in (-1, 1)]), np.zeros((220, 3))); B.obj.parent = root
    top = empty(name + 'top', g); top.parent = root; q = np.arange(46) * 2 * np.pi / 46; Q = Swarm(name + 'rim', *ico(.017), 46, G, g); Q.put(np.stack([.225 * np.cos(q), .165 * np.sin(q), 0 * q + .575], -1), np.zeros((46, 3))); Q.obj.parent = top
    bz = core.lathe(name + 'bezel', [(.0, .47), (.12, .475), (.2, .52), (.245, .55), (.25, .57), (.235, .58), (.205, .575), (.2, .562), (0, .562)], G, g, segs=72, part=False); fl = core.lathe(name + 'field', [(0, .5635), (.198, .5635)], mats.principled(name + 'field', (.030, .012, .006), .6), g, segs=72, part=False)
    for o in (bz, fl): o.scale = (1, .74, 1); o.parent = top
    cu = bpy.data.curves.new(name + 'word', 'FONT'); cu.body = word; cu.font = bpy.data.fonts.load(os.path.join(core.ROOT, 'assets/fonts/Kalam-Bold.ttf')); cu.size = .27; cu.extrude = .016; cu.bevel_depth = .004; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    tx = bpy.data.objects.new(name + 'word', cu); tx.location = (0, -.012, .572); cu.materials.append(GN or gold('gold_name', .3)); link(tx, g, top); return root, [band, B.obj], top


def lathe_arr(prof, segs=16):
    P = [(r * math.cos(6.28319 * i / segs), r * math.sin(6.28319 * i / segs), z) for r, z in prof for i in range(segs)]; Q = [(k * segs + i, k * segs + (i + 1) % segs, (k + 1) * segs + (i + 1) % segs, (k + 1) * segs + i) for k in range(len(prof) - 1) for i in range(segs)]
    return np.array(P, np.float32), Q


# ------------------------------------------------------------------ fur and grass: strands from numpy
def strands(name, P, radius, mat, g, cols=None, taper=.15):
    """Hair curves: P (n, k, 3) points, root radius, colour per strand (attribute 'col'). Animate by strand_pos(o, P)."""
    n, k = P.shape[:2]; c = bpy.data.hair_curves.new(name); c.add_curves([k] * n); c.position_data.foreach_set('vector', P.astype(np.float32).ravel())
    r = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); q = np.linspace(1, taper, k); r.data.foreach_set('value', (np.broadcast_to(np.asarray(radius, np.float32), (n,))[:, None] * q[None]).astype(np.float32).ravel())
    if cols is not None:
        a = c.attributes.new('col', 'FLOAT_COLOR', 'CURVE'); q = np.ones((n, 4), np.float32); q[:, :3] = cols; a.data.foreach_set('color', q.ravel())
    c.materials.append(mat); return link(bpy.data.objects.new(name, c), g)


def strand_pos(o, P):
    o.data.position_data.foreach_set('vector', P.astype(np.float32).ravel()); o.data.update_tag()


def dust(name, n, box, at, size, mat, g, seed=1, drift=(.05, 0, .03), end=10.):
    """Slow motes in a light shaft (a yagna.Motes with a gentle drift); returns fn(t)."""
    from .yagna import Motes
    M = Motes(name, n, mat, g); b = np.array(box, np.float32); w = M.r[:, 3:6] * 6.28
    def f(t): P = (M.r[:, :3] * b + np.array(drift, np.float32) * t * (.5 + M.r[:, 3:4]) + .06 * np.sin(t * (.5 + M.r[:, 3:4]) + w)) % b - b / 2 + np.array(at, np.float32); M.put(P, size * (.4 + M.r[:, 4]))
    return f
