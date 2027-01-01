# rk/nataraja.py: Shiva Nataraja, from a museum's 3D scan of a real Chola bronze (assets/nataraja/cma.glb: Cleveland Museum of Art 1930.331,
# Tamil Nadu, 11th century, CC0). The scan is measured in its own height: x to the picture's right, y away from the viewer, z 0 at the base, 1 at
# the top flame. He can turn from the museum's green bronze to temple gold, his ring can burn, his hair can fly and he can dance (dance()).
import bpy, math, os, numpy as np
from . import core, mats, macro as M, titan
from .kailash import noise
ROOT = core.ROOT; ss = titan.s3
# where things are, in heights: use N.at('drum') for the place in the scene
MARK = dict(drum=(-.245, -.01, .715), fire=(.305, -.03, .672), palm=(-.135, -.15, .610), foot=(-.175, -.12, .355), point=(-.145, -.09, .52), face=(.0, .0, .765), chest=(.02, -.01, .62), dwarf=(-.06, -.03, .15), heart=(0, .03, .545))
RC, RA, RB = (0., .545), .395, .425          # the ring: centre (x, z), half width, half height


def _load():
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets/nataraja/cma.glb')); new = list(bpy.context.selected_objects); o = next(x for x in new if x.type == 'MESH'); me = o.data
    v = titan.arr(me).astype(np.float64); W = np.array(o.matrix_world); v = v @ W[:3, :3].T + W[:3, 3]; lo, hi = v.min(0), v.max(0); v = (v - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) / (hi[2] - lo[2])
    for x in new:
        if x is not o: bpy.data.objects.remove(x)
    bpy.data.objects.remove(o)
    if 'custom_normal' in me.attributes: me.attributes.remove(me.attributes['custom_normal'])
    titan.setco(me, v); titan.smooth(me); titan.cavity(me); return me, v.astype(np.float32)


def bronze(me, name='bronze'):
    """The scan's own skin, with a turn towards polished gold. Node values: 'gild' 0 museum bronze .. 1 gold, 'heat' a red-gold inner glow, 'rim' light on his edge."""
    m = me.materials[0].copy(); m.name = name; n = M.NT(m); p = n.p; tex = p.inputs['Base Color'].links[0].from_socket
    def val(k, v): x = n('Value'); x.name = k; x.outputs[0].default_value = v; return x.outputs[0]
    g, h, r = val('gild', 1.), val('heat', 0.), val('rim', 0.); a = n('Attribute'); a.attribute_name = 'cav'; cav = a.outputs['Fac']; lum = n('RGBToBW', Color=tex).outputs[0]
    tc = n('TexCoord').outputs['Object']; z1 = n('TexNoise', Scale=9., Detail=8., Vector=tc).outputs[0]; z2 = n('TexNoise', Scale=160., Detail=3., Vector=tc).outputs[0]; worn = n.rng(cav, -.9, .55)
    gold = n.mix(worn, (.085, .032, .010), n.mix(n.rng(z1, .35, .68), (.62, .30, .075), (.86, .50, .15))); gold = n.mix(n.rng(lum, .02, .20, .55, 0.), gold, (.10, .06, .03)); hs = n('HueSaturation', Color=tex); hs.inputs['Saturation'].default_value = 1.55; hs.inputs['Value'].default_value = 1.35; old = hs.outputs[0]; old = n.mix(n.rng(worn, .55, 1., 0., .35), old, (.30, .19, .10))
    n.l(n.mix(g, old, gold), p.inputs['Base Color']); n.l(n.m('ADD', .38, n.m('MULTIPLY', g, .55)), p.inputs['Metallic']); n.l(n.m('SUBTRACT', n.rng(z1, .3, .7, .36, .54), n.m('MULTIPLY', g, n.m('MULTIPLY', worn, .12))), p.inputs['Roughness'])
    nm = p.inputs['Normal'].links[0].from_socket if p.inputs['Normal'].links else None; n.l(n.bump(z2, .10, .0016, nm), p.inputs['Normal'])
    lw = n('LayerWeight'); lw.inputs['Blend'].default_value = .32; f = n.m('POWER', lw.outputs['Facing'], 2.2); n.l(n.mix(n.m('MULTIPLY', f, r, clamp=True), (1., .22, .03), (1., .56, .20)), p.inputs['Emission Color']); n.l(n.m('ADD', n.m('MULTIPLY', h, n.rng(cav, .4, -1.)), n.m('MULTIPLY', f, r)), p.inputs['Emission Strength'])
    m.use_backface_culling = False; return m


class Nataraja:
    """N = Nataraja('g', H=2., at=(0, 0, 1.3)): his base stands at `at`, he is H high, he faces -Y. hair=True adds the flying locks (the Cleveland bronze has lost its own)."""
    mesh = None
    def __init__(s, g, H=2., at=(0, 0, 0), name='nat', hair=True):
        if Nataraja.mesh is None or Nataraja.mesh[0].name not in bpy.data.meshes: Nataraja.mesh = _load()
        me0, s.v = Nataraja.mesh; me = me0.copy(); s.me = me; s.m = bronze(me0, name + 'mat'); me.materials[0] = s.m; s.H, s.o0 = H, np.array(at, float); s.o = bpy.data.objects.new(name, me); M.link(s.o, g); s.o.location = at; s.o.scale = (H,) * 3
        q = s.v; rho = np.hypot((q[:, 0] - RC[0]) / RA, (q[:, 2] - RC[1]) / RB); s.w = (1 - ss((rho - .60) / .30)) * ss((q[:, 2] - .165) / .30); s.moved = False
        a = np.arctan2(q[:, 2] - RC[1], q[:, 0] - RC[0]); r = np.hypot(q[:, 0] - RC[0], q[:, 2] - RC[1]); b = ((a + np.pi) / (2 * np.pi) * 720).astype(int) % 720; top = np.zeros(720); np.maximum.at(top, b, r); k = np.exp(-.5 * (np.arange(-9, 10) / 2.5) ** 2); k /= k.sum(); sm = np.convolve(np.r_[top[-9:], top, top[:9]], k, 'valid')
        pk = [i for i in range(720) if sm[i] == max(sm[(i + d) % 720] for d in range(-7, 8)) and sm[i] > .405 and not -128 < i * .5 - 180 < -52]; s.tips = []
        for i in pk: j = np.where((np.abs(b - i) < 5) & (r > top[i] - .03))[0]; c = q[j].mean(0); s.tips.append((c[0], c[1], c[2], (i + .5) * .5 - 180))
        s.tips = np.array(s.tips); print('NATARAJA flames on the ring:', len(s.tips)); s.hair = s._hair(g, name) if hair else None
    def at(s, k, d=(0, 0, 0)): return s.o0 + s.H * (np.array(MARK[k] if isinstance(k, str) else k, float) + d)
    def set(s, **k):
        for a, v in k.items(): s.m.node_tree.nodes[a].outputs[0].default_value = v
    # -- the dance
    def dance(s, t, k=1., beat=1.):
        """k 0 still .. 1 dancing: he turns and sways from the planted foot; the ring, the base and the hands that touch the ring stay. t counts beats when beat is the tempo in Hz."""
        if k <= 0 and not s.moved: s._locks(t, 0.); return
        q = s.v; w = s.w * k; p = 2 * np.pi * t * beat; tw = .20 * math.sin(p / 2) * w; sx = .030 * math.sin(p / 2 + .5) * w; sz = .010 * (math.sin(p) * .5 + .5) * w * ss((q[:, 2] - .3) / .3); c, n = np.cos(tw), np.sin(tw); x, y = q[:, 0] - .03, q[:, 1] - .03
        X = np.stack([.03 + x * c - y * n + sx, .03 + x * n + y * c, q[:, 2] - sz], -1)
        tilt = .10 * math.sin(p / 2 + 1.2) * k * ss((q[:, 2] - .705) / .05) * (np.abs(q[:, 0]) < .13) * (1 - ss((q[:, 2] - .90) / .05)); X[:, 0] += tilt * (q[:, 2] - .72); titan.setco(s.me, X); s.moved = k > 0; s._locks(t, k, .20 * math.sin(p / 2) * k, .030 * math.sin(p / 2 + .5) * k)
    # -- the hair: nine locks a side, tied across by beaded strands
    def _hair(s, g, name):
        s.nl, s.np = 8, 40; P = s._paths(0., 0.); R = [np.interp(np.linspace(0, 1, s.np), [0, .12, .85, 1], [.0052, .0066, .0056, .0030])] * len(P); o = titan.tubes(name + 'hair', P, R, s.m, g, 7); o.location = s.o0; o.scale = (s.H,) * 3
        titan.attr(o.data, 'cav', np.full(len(o.data.vertices), .1)); s.hm = o.data; s.rest0 = s._frames(P); s.hv = titan.arr(o.data); return o
    def _paths(s, t, k, tw=0., sx=0., gr=1.):
        out = []; u = np.linspace(0, 1, s.np)
        for sd in (-1, 1):
            for j in range(s.nl):
                f = j / (s.nl - 1); a = math.radians(-16 + 50 * f); L = .185 + .040 * math.sin(f * math.pi * .9); r = u * L * gr; wav = .0065 * np.sin(u * 17 + j * .4) * u + k * .016 * np.sin(u * 5 - t * 6.5 + j * .55 + sd) * u; x = .012 + r * math.cos(a) - .012 * np.sin(u * math.pi); z = .752 + .034 * f + r * math.sin(a) + wav - .030 * u * u * (1 - f)
                c = np.clip((u - .80) / .20, 0, 1) * 4.6; z = z + .0085 * (1 - np.cos(c)); x = x - (r - .80 * L) * (c > 0) * .75 + .0085 * np.sin(c); y = .052 + .02 * u - k * .03 * np.sin(t * 6.5 + sd + u * 3) * u; x = .012 + (x - .012) * gr if gr < 1 else x; z = .752 + .034 * f + (z - .752 - .034 * f) * gr if gr < 1 else z; X = sd * x; out.append(np.stack([X + sx, y + X * tw * .6, z], -1))
        for sd in (-1, 1):
            for q in (.40, .66):
                i = int(q * (s.np - 1)); base = out[:s.nl] if sd < 0 else out[s.nl:2 * s.nl]; C = np.array([b[i] for b in base]); d = np.linspace(0, s.nl - 1, s.np); out.append(np.stack([np.interp(d, np.arange(s.nl), C[:, m]) for m in range(3)], -1) + (0, -.004, 0))
        return out
    @staticmethod
    def _frames(P): return np.array(P)
    grow = 1.
    def _locks(s, t, k, tw=0., sx=0.):
        if s.hair is None: return
        s.hair.hide_render = bool(s.grow <= .02); d = np.array(s._paths(t, k, tw, sx, s.grow)) - s.rest0; titan.setco(s.hm, s.hv + np.repeat(d.reshape(-1, 3), 7, 0))


# ------------------------------------------------------------------ fire
def flame_mat(name='flame', k=5.):
    m = mats.principled(name, (0, 0, 0)); n = M.NT(m); n.N.remove(n.p); uv = n('SeparateXYZ', Vector=n('UVMap').outputs[0]); u, v = uv.outputs[0], uv.outputs[1]; at = n('Attribute'); at.attribute_name = 'fl'; sp = n('SeparateColor', Color=at.outputs['Color']); rnd, amp = sp.outputs[0], sp.outputs[1]; tm = n('Value'); tm.name = 'time'
    cx = n('CombineXYZ'); n.l(n.m('MULTIPLY', u, 1.7), cx.inputs[0]); n.l(n.m('SUBTRACT', n.m('MULTIPLY', v, 1.9), n.m('MULTIPLY', tm.outputs[0], 2.1)), cx.inputs[1]); n.l(n.m('MULTIPLY', rnd, 37.), cx.inputs[2]); z = n('TexNoise', Scale=1.7, Detail=3.5, Vector=cx.outputs[0]).outputs[0]
    x = n.m('ABSOLUTE', n.m('ADD', n.m('SUBTRACT', u, .5), n.m('MULTIPLY', n.m('SUBTRACT', z, .5), n.m('MULTIPLY', v, 1.05)))); w = n.m('MULTIPLY', n.m('POWER', n.m('SUBTRACT', 1., v, clamp=True), .75), n.m('MULTIPLY', n.rng(v, -.02, .20), .30)); d = n.m('SUBTRACT', 1., n.m('DIVIDE', x, n.m('ADD', w, .001)), clamp=True); f = n.m('MULTIPLY', n.rng(d, 0., .55), n.rng(v, 1., .55)); f = n.m('MULTIPLY', f, n.rng(n.m('ADD', z, n.m('MULTIPLY', n.m('SUBTRACT', .75, v), .6)), .34, .55))
    col = n.ramp(n.m('SUBTRACT', n.m('MULTIPLY', f, 1.05), n.m('MULTIPLY', v, .45)), [(0., (1., .040, .002)), (.34, (1., .13, .008)), (.70, (1., .33, .035)), (1., (1., .62, .18))]); e = n('Emission'); n.l(col, e.inputs[0]); n.l(n.m('MULTIPLY', f, n.m('MULTIPLY', amp, k)), e.inputs[1]); t = n('BsdfTransparent'); a = n('AddShader'); n.l(e.outputs[0], a.inputs[0]); n.l(t.outputs[0], a.inputs[1]); n.l(a.outputs[0], n.out.inputs['Surface']); m.surface_render_method = 'BLENDED'; return m


class Flames:
    """n tongues of fire on cards that turn to the eye. put(P, up, size, amp, cam, t): roots, directions, heights, brightness 0..1."""
    def __init__(s, name, n, g, k=1.25, seed=3):
        s.n = n; me = bpy.data.meshes.new(name); me.from_pydata([(0, 0, 0)] * (4 * n), [], [(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3) for i in range(n)]); uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', np.tile(np.array((0, 0, 1, 0, 1, 1, 0, 1), np.float32), n)); me.attributes.new('fl', 'FLOAT_COLOR', 'POINT'); s.m = flame_mat(name, k); me.materials.append(s.m); s.o = bpy.data.objects.new(name, me); s.o.visible_shadow = False; M.link(s.o, g); s.r = np.random.RandomState(seed).rand(n)
    def put(s, P, up, size, amp, cam, t):
        n = s.n; P = np.asarray(P, float); up = np.broadcast_to(np.asarray(up, float), (n, 3)); h = np.broadcast_to(np.asarray(size, float), (n,))[:, None]; a = np.broadcast_to(np.asarray(amp, float), (n,)); f = np.asarray(cam)[None] - P; r = np.cross(up, f); r /= np.linalg.norm(r, axis=1, keepdims=True) + 1e-9; w = h * .52
        X = np.stack([P - r * w - up * h * .10, P + r * w - up * h * .10, P + r * w + up * h * .9, P - r * w + up * h * .9], 1); C = np.ones((n, 4, 4), np.float32); C[:, :, 0] = s.r[:, None]; C[:, :, 1] = a[:, None]; me = s.o.data; me.vertices.foreach_set('co', X.astype(np.float32).ravel()); me.attributes['fl'].data.foreach_set('color', C.ravel()); me.update(); s.m.node_tree.nodes['time'].outputs[0].default_value = t; s.o.hide_render = bool(a.max() <= .003)
    def ring(s, N, t, cam, k=1., on=None, size=.105):
        """Light the ring of an N = Nataraja: k brightness, on 0..1 how far round it has caught (from the base up both sides). Uses three tongues a tip; make it with n = 3 * len(N.tips)."""
        T = np.repeat(N.tips, 3, 0); m = len(T); j = np.tile([0, 1, 2], m // 3); a = np.radians(T[:, 3]); o = np.stack([np.cos(a), 0 * a, np.sin(a)], -1); up = o * .55 + np.array((0, 0, .85)); up[:, 0] += .10 * np.sin(t * 3 + a * 3) + (j - 1) * .22; up /= np.linalg.norm(up, axis=1, keepdims=True); side = np.stack([-np.sin(a), 0 * a, np.cos(a)], -1); P = N.o0 + N.H * (T[:, :3] - o * .026 + side * ((j - 1) * .016)[:, None])
        g = 1. if on is None else np.clip((on * 1.15 - (np.degrees(np.abs(np.arctan2(np.cos(a), -np.sin(a)))) / 180)) / .10, 0, 1); q = .85 + .28 * np.sin(t * (7 + 3 * s.r) + s.r * 40); s.put(P, up, N.H * size * q * (1. - .22 * np.abs(j - 1)) * (.3 + .7 * g), k * g * (.75 + .25 * q), cam, t)
