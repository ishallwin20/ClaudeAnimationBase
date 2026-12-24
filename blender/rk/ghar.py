# rk/ghar.py: the house of "ख़ून की गवाह" as a mosquito knows it: skin like a landscape, people without faces, a racket as big as the sky.
#   Skin(...)          a patch of an old man's hand in mosquito units (1 = 6 mm): pores, creases, a vein, hairs; .z(x, y) its height, .normal(x, y);
#                      .bite(x, y, k) dents and reddens it, .welt(x, y, k) raises the bump that itches afterwards
#   faceless(p)        a people.Person whose face she can't see: the features melted smooth, no eyes, the skin smeared
#   skin_tone(p, ...)  Indian skin, age (veins and tendons on the hands), a fine grain for close-ups
#   racket(...)        an electric mosquito racket (metres): frame, two grids, handle, a lamp; .arc(t, k) crackles
#   fan(...)           a ceiling fan (.turn(deg)); candle(...); blob_shadow
#   Plume(cam)         warm breath as a mosquito senses it (or steam): .puff(t, mouth, direction, beats); Veil(...) a sheet over a face that breathes
#   strip(...)         a blister strip of tablets; genda(pts) marigolds with real petals, for a close-up
# First used by reel/khoon-1.
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, mosquito as mq
from .core import box, lathe, coll
from .macro import NT
V = Vector


# ------------------------------------------------------------------ skin, very close
def _cells(x, y, s, seed):
    """Voronoi in numpy: distance to the nearest edge (0 on a crease), and a random number per cell."""
    gx, gy = x / s, y / s; ix, iy = np.floor(gx), np.floor(gy); d1 = np.full(x.shape, 9.); d2 = np.full(x.shape, 9.); c = np.zeros(x.shape)
    h = lambda a, b, k: (np.sin(a * 127.1 + b * 311.7 + k * 74.7 + seed) * 43758.5453) % 1.
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            a, b = ix + i, iy + j; px, py = a + .12 + .76 * h(a, b, 1), b + .12 + .76 * h(a, b, 2); d = np.hypot(gx - px, gy - py); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); c = np.where(m, h(a, b, 3), c); d1 = np.where(m, d, d1)
    return d2 - d1, c
def _noise(x, y, s, seed):
    gx, gy = x / s, y / s; ix, iy = np.floor(gx), np.floor(gy); f = lambda t: t * t * (3 - 2 * t); u, v = f(gx - ix), f(gy - iy); h = lambda a, b: (np.sin(a * 12.9898 + b * 78.233 + seed) * 43758.5453) % 1.
    return (h(ix, iy) * (1 - u) + h(ix + 1, iy) * u) * (1 - v) + (h(ix, iy + 1) * (1 - u) + h(ix + 1, iy + 1) * u) * v
def _fbm(x, y, s, seed, o=4): return sum(_noise(x, y, s / 2 ** k, seed + k * 7) / 2 ** k for k in range(o)) / sum(1 / 2 ** k for k in range(o))


class Skin:
    def __init__(self, W=17., n=640, col=(.40, .185, .095), g='skin', vein=1., hairs=90, seed=3, dome=.018, sweat=.10):
        self.W, self.n, self.seed, self.dome, self.vein = W, n, seed, dome, vein; s = np.linspace(-1, 1, n); s = np.sign(s) * np.abs(s) ** 1.35 * W / 2; X, Y = np.meshgrid(s, s); self.X, self.Y = X, Y; self.Z0, crease, tone = self._height(X, Y); self.Z = self.Z0.copy(); self.crease, self.tone = crease, tone
        m = self.mat = bpy.data.materials.new(g + '_m'); m.use_nodes = True; k = NT(m); p = k.p; a = k('Attribute', dict(attribute_name='Col')); k.l(a.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .56; p.inputs['Specular IOR Level'].default_value = .30; p.inputs['Subsurface Weight'].default_value = .28; p.inputs['Subsurface Radius'].default_value = (.9, .28, .14); p.inputs['Subsurface Scale'].default_value = .35; p.inputs['Coat Weight'].default_value = sweat; p.inputs['Coat Roughness'].default_value = .32
        tc = k('TexCoord'); nz = k('TexNoise', Scale=14., Detail=5.); k.l(tc.outputs['Object'], nz.inputs['Vector']); b = k('Bump', Strength=.30, Distance=.02); k.l(nz.outputs[0], b.inputs['Height']); k.l(b.outputs[0], p.inputs['Normal'])
        self.col = np.array(col); P = np.stack([X, Y, self.Z], -1).reshape(-1, 3); me = bpy.data.meshes.new(g); i = np.arange(n * n).reshape(n, n); F = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        me.vertices.add(n * n); me.vertices.foreach_set('co', P.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', (np.arange(len(F)) * 4).astype(np.int32)); me.update(); me.validate(); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.materials.append(m)
        me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); self.me = me; self.red = np.zeros_like(X); self._paint(); self.obj = bpy.data.objects.new(g, me); coll(g).objects.link(self.obj)
        rs = np.random.RandomState(seed); Q, D, L = [], [], []; pr = _tuft = None
        for _ in range(hairs):
            x, y = rs.uniform(-W * .42, W * .42, 2); 
            if math.hypot(x, y) < 1.05: continue
            a = .9 + rs.normal(0, .28); q0 = np.array([x, y, self.z(x, y) - .03]); d0 = np.array([math.cos(a) * .75, math.sin(a) * .75, .8]); L_ = rs.uniform(1.0, 2.3); C = np.array([q0 + d0 * L_ * t + np.array([math.cos(a), math.sin(a), -1.1]) * .34 * L_ * t * t for t in np.linspace(0, 1, 9)]); A, F_, _, _ = mq._tube(C, .021 * (1 - .92 * np.linspace(0, 1, 9)), 7); o = sum(len(q) for q in Q); Q.append(A); D += [tuple(v + o for v in f) for f in F_]
        if Q: hm = mats.principled(g + '_hair', (.022, .014, .010), .38); mq._mesh(g + '_hairs', np.concatenate(Q), D, hm, g)
    def _height(self, X, Y):
        vy = Y - (.55 * X + 1.9 + .5 * np.sin(X * .55)); v2 = Y - (-.42 * X + 3.9 + .4 * np.sin(X * .7 + 1)); z = -self.dome * (X * X * .7 + Y * Y) + self.vein * (.34 * np.exp(-(vy / .50) ** 2) + .22 * np.exp(-(v2 / .42) ** 2)) + .30 * (_fbm(X, Y, 5., self.seed) - .5)
        wx, wy = X + .16 * (_fbm(X, Y, .9, 5) - .5), Y + .16 * (_fbm(X, Y, .9, 9) - .5); e1, c1 = _cells(wx * 1.25 + wy * .35, wy - wx * .1, .29, self.seed); e2, c2 = _cells(wx, wy * 1.1, .12, self.seed + 4); q = lambda e, w: 1 - np.exp(-(e / w) ** 1.4); cr = q(e1, .13); z = z + .030 * cr + .010 * q(e2, .2) + .009 * c1 - .03
        e3, c3 = _cells(X, Y, .60, self.seed + 9); return z, cr * .75 + .25 * q(e2, .2), _fbm(X, Y, 2.2, self.seed + 2) * .6 + .4 * c1
    def _paint(self):
        c = self.col[None, None] * (.80 + .24 * self.crease[..., None]) * (.80 + .42 * self.tone[..., None]); r = np.clip(self.red, 0, 1)[..., None]; c = c * (1 - r * .75) + np.array([.62, .085, .055]) * r * .75; b = np.ones((*self.X.shape, 4), np.float32); b[..., :3] = c; self.me.color_attributes['Col'].data.foreach_set('color', b.ravel())
    def z(self, x, y): return float(self._height(np.array([[x]], float), np.array([[y]], float))[0][0, 0])
    def _push(self): P = np.stack([self.X, self.Y, self.Z], -1).astype(np.float32); self.me.vertices.foreach_set('co', P.ravel()); self._paint(); self.me.update()
    def bite(self, x, y, k, press=.10): d = np.hypot(self.X - x, self.Y - y); self.Z = self.Z0 - press * k * np.exp(-(d / .16) ** 2) + .02 * k * np.exp(-((d - .34) / .14) ** 2); self.red = .55 * k * np.exp(-(d / .55) ** 2) * (.7 + .6 * self.tone); self._push()
    def welt(self, x, y, k, r=1.5, h=.55): d = np.hypot(self.X - x, (self.Y - y) * 1.1) / r; s = np.clip(1 - d, 0, 1); s = s * s * (3 - 2 * s); self.Z = self.Z0 * (1 - .0 * k) + h * k * s ** .8 - .10 * k * np.exp(-(d * r / .09) ** 2); self.red = k * np.clip(1.15 * s + .35 * np.exp(-(d / 1.3) ** 2), 0, 1) + k * np.exp(-(d * r / .10) ** 2); self._push()


# ------------------------------------------------------------------ people as she sees them
def skin_tone(p, mul=(.62, .43, .33), age=0., rough=.55):
    """Darker, warmer skin on a pale GLB, with a grain that holds up close; age raises tendons and veins on the backs of the hands."""
    for k in ('AvatarBody', 'AvatarHead'):
        o = p.mesh.get(k)
        if o is None: continue
        m = o.material_slots[0].material; nt = m.node_tree; b = nt.nodes['Principled BSDF']; inp = b.inputs['Base Color']; n = NT(m); x = n('Mix', dict(data_type='RGBA', blend_type='MULTIPLY')); x.inputs[0].default_value = 1.
        if inp.links: n.l(inp.links[0].from_socket, x.inputs[6])
        x.inputs[7].default_value = (*mul, 1); uv = n('TexCoord'); nz = n('TexNoise', Scale=260., Detail=4.); n.l(uv.outputs['UV'], nz.inputs['Vector']); y = n('Mix', dict(data_type='RGBA', blend_type='MULTIPLY')); y.inputs[0].default_value = .35 + .3 * age; n.l(x.outputs[2], y.inputs[6]); n.l(nz.outputs[0], y.inputs[7]); g = n('HueSaturation', Value=1.2, Saturation=.78); n.l(y.outputs[2], g.inputs['Color']); n.l(g.outputs[0], inp)
        for l in list(b.inputs['Metallic'].links): nt.links.remove(l)
        b.inputs['Metallic'].default_value = 0
        for l in list(b.inputs['Roughness'].links): nt.links.remove(l)
        b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = .35; vo = n('TexVoronoi', dict(feature='DISTANCE_TO_EDGE'), Scale=1500. if k == 'AvatarBody' else 500.); n.l(uv.outputs['UV'], vo.inputs['Vector']); bp = n('Bump', Strength=.16 + .16 * age, Distance=.0005); n.l(vo.outputs[0], bp.inputs['Height']); old = b.inputs['Normal'].links
        if old: n.l(old[0].from_socket, bp.inputs['Normal'])
        n.l(bp.outputs[0], b.inputs['Normal'])
    if age and 'AvatarBody' in p.mesh:
        o = p.mesh['AvatarBody']; bpy.context.view_layer.update(); M = o.matrix_world; Mi = M.inverted(); N = M.to_3x3()
        for side in ('Left', 'Right'):
            w = p.pos(side + 'Hand'); kn = [p.pos(side + 'Hand' + f + '1') for f in ('Index', 'Middle', 'Ring', 'Pinky')]; pn = p.palm(side)
            for v in o.data.vertices:
                q = M @ v.co
                if (q - w).length > .13: continue
                nn = (N @ v.normal).normalized()
                if nn.dot(pn) > -.25: continue
                best = 9
                for a in kn: ab = a - w; t = max(.12, min(.96, (q - w).dot(ab) / ab.length_squared)); best = min(best, (q - w - ab * t).length if False else ((q - (w + ab * t)) - pn * (q - (w + ab * t)).dot(pn)).length)
                v.co = Mi @ (q + nn * (.0022 * math.exp(-(best / .0032) ** 2) - .0012) * age)
        o.data.update()


def _skin_of(o, vis, mul):
    """The colour a head really has where vis(vertex) is true: its texture there, through skin_tone's own sums."""
    nt = o.material_slots[0].material.node_tree; im = [n.image for n in nt.nodes if n.type == 'TEX_IMAGE' and n.image and n.image.colorspace_settings.name == 'sRGB']
    if not im: return (.36, .195, .125)
    im = im[0]; w, h = im.size; px = np.empty(w * h * im.channels, np.float32); im.pixels.foreach_get(px); px = px.reshape(h, w, -1)[..., :3]; uv = o.data.uv_layers.active.data; q = [uv[l].uv for f in o.data.polygons for l in f.loop_indices if vis[o.data.loops[l].vertex_index]]; c = np.median(np.array([px[int(v % 1 * h) % h, int(u % 1 * w) % w] for u, v in q]), 0); c = np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4) * np.array(mul) * .83; g = c.max(); return tuple(float(x) for x in np.clip((g - (g - c) * .78) * 1.2, 0, 1))


def faceless(p, k=1., it=46, mul=(.60, .47, .39)):
    """Melt the face: relax everything in front of the ears until only the shape of a head is left; drop eyes, lashes and teeth."""
    bpy.context.view_layer.update(); o = p.mesh['AvatarHead']; M = o.matrix_world; eyes = [p.mesh['Avatar%sEyeball' % s] for s in ('Left', 'Right')]; E = [sum((e.matrix_world @ v.co for v in e.data.vertices), V()) / len(e.data.vertices) for e in eyes]; mid = (E[0] + E[1]) / 2
    n = len(o.data.vertices); P = np.array([M @ v.co for v in o.data.vertices]); key = np.round(P, 5); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); Q = P[first].copy(); ed = np.empty(len(o.data.edges) * 2, np.int32); o.data.edges.foreach_get('vertices', ed); ed = inv[ed.reshape(-1, 2)]; ed = ed[ed[:, 0] != ed[:, 1]]
    dx, dy, dz = Q[:, 0] - mid.x, Q[:, 1] - mid.y, Q[:, 2] - mid.z; w = np.clip((.062 - dy) / .03, 0, 1) * np.clip((.080 - np.abs(dx)) / .02, 0, 1) * np.clip((dz + .125) / .02, 0, 1) * np.clip((.075 - dz) / .025, 0, 1); deg = np.zeros(len(Q)); np.add.at(deg, ed[:, 0], 1); np.add.at(deg, ed[:, 1], 1); deg = np.maximum(deg, 1)[:, None]
    col = _skin_of(o, ((w > .5) & (np.abs(dz) > .022) & (dz > -.05) & (np.abs(dx) > .020))[inv], mul)
    for _ in range(it * 6): S = np.zeros_like(Q); np.add.at(S, ed[:, 0], Q[ed[:, 1]]); np.add.at(S, ed[:, 1], Q[ed[:, 0]]); Q += (S / deg - Q) * (w * k)[:, None] * .9
    # hollows where the eyes were: a dent of shadow, nothing in it
    for e in E: d = np.hypot(Q[:, 0] - e.x, Q[:, 2] - e.z); Q[:, 1] += (dy < .05) * .0085 * np.exp(-(d / .0165) ** 2)
    zt, zb, xw = mid.z + .052, mid.z - .098, .058; from_ = P[:, 1].min() - .1
    from mathutils.bvhtree import BVHTree
    T_ = BVHTree.FromPolygons([tuple(q) for q in P], [tuple(f.vertices) for f in o.data.polygons]); nx, nz_ = 58, 76; gx = np.linspace(-xw, xw, nx) + mid.x; gz = np.linspace(zb, zt, nz_); H = np.full((nz_, nx), np.nan)
    for a in range(nz_):
        for b_ in range(nx):
            h = T_.ray_cast(V((gx[b_], from_, gz[a])), V((0, 1, 0)))[0]
            if h and h.y < mid.y + .055: H[a, b_] = h.y
    U_, W_ = np.meshgrid((gx - mid.x) / xw, (gz - (zt + zb) / 2) / ((zt - zb) / 2)); rr = (np.abs(U_) ** 2.6 + np.abs(W_) ** 2.6) ** (1 / 2.6); rim = np.clip((rr - .70) / .30, 0, 1); hole = np.isnan(H) | (np.abs(U_) < .72) & (np.abs(W_) < .84); base = np.nanmin(H); Y_ = np.where(np.isnan(H), base + .02, H); known = ~hole
    for _ in range(900): A_ = .25 * (np.roll(Y_, 1, 0) + np.roll(Y_, -1, 0) + np.roll(Y_, 1, 1) + np.roll(Y_, -1, 1)); Y_[1:-1, 1:-1] = np.where(known, Y_, A_)[1:-1, 1:-1]
    Y_ -= .030 * (1 - np.clip(U_ ** 2 / .9 + W_ ** 2 / .95, 0, 1)) ** .8                                       # a head bulges forward
    for e in E: Y_ += .0085 * np.exp(-((gx[None] - e.x) / .0155) ** 2 - ((gz[:, None] - e.z) / .0125) ** 2)       # hollows where eyes would be
    Y_ -= .0075 * np.exp(-((gx[None] - mid.x) / .0095) ** 2 - ((gz[:, None] - mid.z + .030) / .022) ** 2); Y_ += .0030 * np.exp(-((gx[None] - mid.x) / .022) ** 2 - ((gz[:, None] - mid.z + .064) / .0045) ** 2); Y_ += -.0010 + .013 * rim ** 2.5
    MP = np.stack([np.broadcast_to(gx[None], Y_.shape), Y_, np.broadcast_to(gz[:, None], Y_.shape)], -1).reshape(-1, 3); MF = [(a * nx + b_, a * nx + b_ + 1, (a + 1) * nx + b_ + 1, (a + 1) * nx + b_) for a in range(nz_ - 1) for b_ in range(nx - 1) if rr[a, b_] < 1.02]
    mask = mq._mesh(p.name + '_mask', [M.inverted() @ V(q) for q in MP], MF, None, p.name); mask.matrix_world = M
    Q[:, 1] += (dy < .03) * .012 * w; Q[:, 1] -= 0 * (dy < .05) * .006 * np.exp(-((Q[:, 0] - mid.x) / .010) ** 2 - ((Q[:, 2] - mid.z + .028) / .024) ** 2); Mi = M.inverted(); A = Q[inv]
    for v, a in zip(o.data.vertices, A): v.co = Mi @ V(a)
    o.data.update(); fw = w[inv]; a = o.data.color_attributes.new('melt', 'FLOAT_COLOR', 'POINT'); c = np.ones((n, 4), np.float32); c[:, :3] = np.clip(fw * 1.6, 0, 1)[:, None]; a.data.foreach_set('color', c.ravel())
    for q in list(p.mesh):
        if any(s in q for s in ('Eyeball', 'Eyelash', 'Teeth', 'Tongue')): bpy.data.objects.remove(p.mesh.pop(q))
    m = o.material_slots[0].material; nt = m.node_tree; b = nt.nodes['Principled BSDF']; n_ = NT(m); s = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None; at = n_('Attribute', dict(attribute_name='melt')); x = n_('Mix', dict(data_type='RGBA')); n_.l(at.outputs['Fac'], x.inputs[0])
    if s: n_.l(s, x.inputs[6])
    x.inputs[7].default_value = (*col, 1); n_.l(x.outputs[2], b.inputs['Base Color']); p.face = x.inputs[7]; p.melt = (m, x)
    for l in list(b.inputs['Normal'].links): nt.links.remove(l)
    fm = mats.principled(p.name + '_maskm', col, .62); fb = fm.node_tree.nodes['Principled BSDF']; fb.inputs['Specular IOR Level'].default_value = .22; fb.inputs['Subsurface Weight'].default_value = .15; fb.inputs['Subsurface Radius'].default_value = (.012, .005, .003); fb.inputs['Subsurface Scale'].default_value = .6; n2 = NT(fm); tc = n2('TexCoord'); nz2 = n2('TexNoise', Scale=2.2 / max(1e-6, p.s) if False else 60., Detail=6.); n2.l(tc.outputs['Object'], nz2.inputs['Vector']); mr = n2('MapRange'); n2.l(nz2.outputs[0], mr.inputs[0]); mr.inputs[3].default_value = .80; mr.inputs[4].default_value = 1.12; mxx = n2('Mix', dict(data_type='RGBA', blend_type='MULTIPLY')); mxx.inputs[0].default_value = 1.; mxx.inputs[6].default_value = (*col, 1); n2.l(mr.outputs[0], mxx.inputs[7]); n2.l(mxx.outputs[2], fm.node_tree.nodes['Principled BSDF'].inputs['Base Color']); mask.data.materials.append(fm)
    for md in o.modifiers:
        if md.type == 'ARMATURE': q = mask.modifiers.new('arm', 'ARMATURE'); q.object = md.object
    vg = mask.vertex_groups.new(name=p.B['Head']); vg.add(list(range(len(mask.data.vertices))), 1., 'REPLACE'); mask.parent = o.parent; mask.matrix_parent_inverse = o.matrix_parent_inverse.copy(); mask.matrix_basis = o.matrix_basis.copy(); p.mesh['mask'] = mask


def bald(p):
    """No hair either (it is painted on the head's texture): a head that gives nothing away."""
    m, x = p.melt; [m.node_tree.links.remove(l) for l in list(x.inputs[0].links)]; x.inputs[0].default_value = 1.


# ------------------------------------------------------------------ things of the house (metres)
def racket(g='racket', body=(.10, .34, .70), rim=(.85, .86, .88)):
    """An electric mosquito racket standing on its handle's end at the origin, its face looking to -Y. Returns a holder: .root, .led, .arc(t, k)."""
    r = bpy.data.objects.new(g + '_root', None); coll(g).objects.link(r); r.rotation_mode = 'XYZ'; pm = mats.principled(g + '_pl', body, .32); wm = mats.principled(g + '_rim', rim, .35); me = mats.principled(g + '_wire', (.70, .72, .76), .28, 1.); O = []
    hc, rx, rz = .43, .098, .125
    a = np.linspace(0, 2 * math.pi, 72); C = np.stack([rx * np.cos(a), 0 * a, hc + rz * np.sin(a)], 1)
    for rr, y, m in ((.0085, 0., pm), (.0045, -.0085, wm), (.0045, .0085, wm)): P, F, _, _ = mq._tube(C * np.array([1, 1, 1]) + np.array([0, y, 0]), np.full(72, rr), 14, cap=False); O.append(mq._mesh('rim', P, F, m, g))
    prof = [(.0, 0), (.017, .002), (.0185, .02), (.0165, .06), (.0165, .13), (.020, .17), (.019, .20), (.013, .24), (.0105, .30), (.0, .305)]; h = lathe('grip', prof, pm, g, segs=40, part=False); h.scale = (1, .72, 1); O.append(h); b = box('switch', (0, -.0135, .150), (.011, .006, .022), mats.principled(g + '_sw', (.85, .10, .06), .35), g, bevel=.002, part=False); O.append(b)
    led = mats.principled(g + '_led', (.5, .02, .02), .3, emit=(1, .05, .03), estr=0.); q = mq._ell((0, -.0145, .185), (.0032, .003, .0032), 16, 10); o = mq._mesh('led', q[0], q[1], led, g); O.append(o)
    self = type('Racket', (), {})(); self.root = r; self.led = led.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; self.objs = O
    def wires(y, step, th, rot):
        Vs, Fs = [], []
        for i in np.arange(-rx + step / 2, rx, step) if not rot else np.arange(-rz + step / 2, rz, step):
            w = (rz if not rot else rx) * math.sqrt(max(0, 1 - (i / (rx if not rot else rz)) ** 2)); A = [(i, y, hc - w), (i, y, hc + w)] if not rot else [(-w, y, hc + i), (w, y, hc + i)]; P, F, _, _ = mq._tube(np.array([A[0], [(p + q) / 2 for p, q in zip(*A)], A[1]]), [th] * 3, 6); o = sum(len(v) for v in Vs); Vs.append(P); Fs += [tuple(v + o for v in f) for f in F]
        return mq._mesh('grid', np.concatenate(Vs), Fs, me, g)
    O += [wires(0, .0052, .00042, False), wires(-.0055, .0068, .0005, True), wires(.0055, .0068, .0005, True), wires(-.0056, .0068, .0005, False)]
    am = mats.emit_mat(g + '_arc', (.45, .62, 1.), 30.); self.am = am.node_tree.nodes['Emission'].inputs; ar = [mq._mesh('arc%d' % i, [(0, 0, 0), (0, 0, .001), (.001, 0, 0)], [(0, 1, 2)], am, g) for i in range(9)]; [setattr(o, 'visible_shadow', False) for o in ar]
    for o in O + ar: o.parent = r
    lt = core.point_light(g + '_blue', (0, -.02, hc), 0, (.42, .58, 1.), .05, g); lt.parent = r; self.light = lt
    def arc(t, k, near=None):
        rs = random.Random(int(t * 24)); f = k * (.45 + .55 * rs.random()); lt.data.energy = 1.6 * f
        for i, o in enumerate(ar):
            on = rs.random() < k * .8; o.hide_render = o.hide_viewport = not on
            if not on: continue
            a_, d = rs.random() * 6.28, math.sqrt(rs.random()) * .8; x0, z0 = rx * d * math.cos(a_), hc + rz * d * math.sin(a_)
            if near and i < 5: x0, z0 = near[0] + rs.gauss(0, .006), near[1] + rs.gauss(0, .006)
            ln = rs.uniform(.008, .034); b_ = rs.random() * 6.28; n = 9; P = [(x0 + ln * q / (n - 1) * math.cos(b_) + (rs.gauss(0, .0016) if 0 < q < n - 1 else 0), -.0062 - (.004 * math.sin(math.pi * q / (n - 1)) + rs.gauss(0, .0012)), z0 + ln * q / (n - 1) * math.sin(b_) + (rs.gauss(0, .0016) if 0 < q < n - 1 else 0)) for q in range(n)]
            A, F, _, _ = mq._tube(np.array(P), np.full(n, .00045 + .0003 * rs.random()), 5); old = o.data; nm = bpy.data.meshes.new('arc'); nm.from_pydata([tuple(p) for p in A], [], [tuple(int(j) for j in q) for q in F]); nm.materials.append(am); o.data = nm; bpy.data.meshes.remove(old)
    def hold(k, front=(0, -1, 0), side='Right', at=.088):
        """Seat the grip in a posed Person's closed fist: through the curl of the fingers, along the knuckles."""
        q = lambda n: k.pos(side + 'Hand' + n); z = (q('Index1') - q('Pinky1')).normalized(); c = sum((q(f + j) for f in ('Index', 'Middle', 'Ring') for j in '123'), V()) / 9; y = -V(front); y = (y - z * y.dot(z)).normalized(); x = y.cross(z); r.matrix_world = Matrix.Translation(c) @ Matrix((x, y, z)).transposed().to_4x4() @ Matrix.Translation((0, 0, -at))
    self.hold = hold; self.arc = arc; arc(0, 0); return self


def fan(at=(0, 0, 2.6), g='fan', r=.62, col=(.62, .55, .42), blades=3):
    """A ceiling fan; returns its hub (rotate Z)."""
    m = mats.principled(g + '_m', col, .42, .2); d = mats.principled(g + '_d', (.10, .08, .07), .9); hub = bpy.data.objects.new(g + '_hub', None); coll(g).objects.link(hub); hub.location = at; hub.rotation_mode = 'XYZ'; O = [lathe('motor', [(.0, -.055), (.05, -.052), (.095, -.030), (.105, .0), (.095, .035), (.05, .055), (.02, .06), (.014, .30), (.0, .30)], m, g, segs=48, part=False)]
    for i in range(blades):
        n = 26; P, F = [], []
        for j in range(n):
            u = j / (n - 1); w = .058 + .022 * math.sin(u * 2.6); x = .10 + (r - .10) * u
            for q in (-1, -.5, 0, .5, 1): P.append((x + (.012 * (1 - q * q) if u == 1 else 0), q * w, .012 * q + .006 * (1 - q * q)))
        F = [(j * 5 + q, (j + 1) * 5 + q, (j + 1) * 5 + q + 1, j * 5 + q + 1) for j in range(n - 1) for q in range(4)]; o = mq._mesh('blade', P, F, m, g); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .003; o.rotation_euler.z = i * 2 * math.pi / blades; O.append(o)
    for o in O: o.parent = hub
    return hub


def cloth(name, col=(.84, .82, .77), rough=.88, weave=900.):
    """Plain thin cotton: white stays white."""
    m = mats.principled(name, col, rough); n = NT(m); n.p.inputs['Specular IOR Level'].default_value = .15; n.p.inputs['Sheen Weight'].default_value = .25; tc = n('TexCoord'); w = n('TexWave', Scale=weave * .16); n.l(tc.outputs['Object'], w.inputs['Vector']); nz = n('TexNoise', Scale=22., Detail=6.); n.l(tc.outputs['Object'], nz.inputs['Vector']); b = n('Bump', Strength=.10, Distance=.0008); n.l(w.outputs[0], b.inputs['Height']); b2 = n('Bump', Strength=.35, Distance=.006); n.l(nz.outputs[0], b2.inputs['Height']); n.l(b.outputs[0], b2.inputs['Normal']); n.l(b2.outputs[0], n.p.inputs['Normal']); return m


def drape(over, mat, box_, g='shroud', cell=.011, it=16, folds=.010, seed=1, thick=.004):
    """A thin sheet lying over the meshes `over` (x0, x1, y0, y1): it keeps the body's shape under it. Returns (object, height(x, y))."""
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); vs, fs = [], []
    for o in over: e = o.evaluated_get(dg); me = e.to_mesh(); n = len(vs); vs += [e.matrix_world @ v.co for v in me.vertices]; fs += [[i + n for i in f.vertices] for f in me.polygons]; e.to_mesh_clear()
    T_ = BVHTree.FromPolygons(vs, fs); x0, x1, y0, y1 = box_; xs, ys = np.arange(x0, x1, cell), np.arange(y0, y1, cell); B = np.array([[(lambda h: h.z if h else 0.)(T_.ray_cast(V((x, y, 2.)), V((0, 0, -1)))[0]) for x in xs] for y in ys]) + .006; H = B.copy(); sm = lambda A: .25 * (np.pad(A, 1, mode='edge')[:-2, 1:-1] + np.pad(A, 1, mode='edge')[2:, 1:-1] + np.pad(A, 1, mode='edge')[1:-1, :-2] + np.pad(A, 1, mode='edge')[1:-1, 2:])
    for _ in range(it): H = np.maximum(B, sm(H))
    for _ in range(3): H = .5 * H + .5 * sm(H)
    X, Y = np.meshgrid(xs, ys); lift = np.clip((H - .03) / .08, 0, 1); f = (1 - np.abs(_noise(X * 1.0 + Y * .25, Y * .32, .085, seed) - .5) * 2) ** 3 * folds + (_fbm(X, Y, .22, seed + 3) - .5) * folds * .9; H = H + f * (.35 + .65 * (1 - lift * .5)); P = np.stack([X + .006 * (_noise(X, Y, .2, 4) - .5), Y, H], -1).reshape(-1, 3); nx = len(xs)
    F = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(len(ys) - 1) for i in range(nx - 1)]; o = mq._mesh('drape', P, F, mat, g); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = thick; top = lambda x, y: float(H[int(np.clip((y - y0) / cell, 0, len(ys) - 1)), int(np.clip((x - x0) / cell, 0, nx - 1))]); return o, top


def gainda(pts, g='gainda', r=.021, seed=2, cols=((.95, .36, .02), (.98, .56, .04))):
    """Marigolds at pts (x, y, z), one ruffled mesh."""
    rs = np.random.RandomState(seed); Ps, Fs, C = [], [], []
    for x, y, z in pts:
        a = rs.uniform(0, 6.3); q = lambda P: P * (1 + .16 * np.sin(np.arctan2(P[:, 0], P[:, 1])[:, None] * 13 + a + np.floor(P[:, 2:] / .0045) * 2.1)) * (1 + .10 * np.sin(P[:, 2:] * 1400)); P, F, _ = mq._ell((0, 0, 0), (r, r, r * .72), 34, 16, q); o = sum(len(v) for v in Ps); c = np.array(cols[rs.randint(len(cols))]) * rs.uniform(.8, 1.1); Ps.append(P * rs.uniform(.8, 1.15) + (x, y, z)); Fs += [tuple(v + o for v in f) for f in F]; C.append(np.tile(c, (len(P), 1)) * (.55 + .45 * np.linalg.norm(P, axis=1, keepdims=True) / r))
    m = bpy.data.materials.new(g); m.use_nodes = True; n = NT(m); a = n('Attribute', dict(attribute_name='Col')); n.l(a.outputs['Color'], n.p.inputs['Base Color']); n.p.inputs['Roughness'].default_value = .8; n.p.inputs['Specular IOR Level'].default_value = .15; return mq._mesh(g, np.concatenate(Ps), Fs, m, g, smooth=False, col=np.clip(np.concatenate(C), 0, 1))


def candle(loc, g='candle', h=.085, r=.0115, energy=2.2, lit=True):
    """A stub of candle on a steel lid. Returns (light, flame object)."""
    w = mats.principled(g + '_wax', (.86, .78, .62), .5); w.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .5; w.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value = (.02, .010, .005); st = mats.principled(g + '_st', (.6, .6, .62), .3, 1.)
    x, y, z = loc; lathe('lid', [(0, 0), (.036, .0), (.040, .006), (.038, .007), (.034, .002), (0, .002)], st, g, loc=loc, segs=48, part=False); lathe('wax', [(r * 1.5, .002), (r * 1.1, .010), (r, .02), (r * .98, h - .004), (r * .86, h), (r * .5, h - .003), (0, h - .003)], w, g, loc=loc, segs=32, part=False)
    core.rod('wick', (x, y, z + h - .003), (x + .001, y, z + h + .008), .0008, mats.principled(g + '_wk', (.02, .02, .02), .9), g); fm = mats.emit_mat(g + '_fl', (1, .50, .13), 14); f = lathe('flame', [(0, 0), (.0040, .004), (.0052, .009), (.0036, .018), (.0012, .028), (0, .032)], fm, g, loc=(x, y, z + h + .004), segs=20, part=False); f.visible_shadow = False
    lt = core.point_light(g + '_l', (x, y, z + h + .022), energy, (1, .56, .24), .012, g); return lt, f


# ------------------------------------------------------------------ breath
class Plume:
    """Soft glowing puffs. cam = the camera object they turn to. puff() is a function of time: call it every frame."""
    def __init__(self, cam, n=26, col=(1, .40, .10), strength=2.2, g='plume', seed=1):
        self.cam, self.n, self.col, self.rs = cam, n, col, np.random.RandomState(seed); m = bpy.data.materials.new(g); m.use_nodes = True; k = NT(m, clear=True); out = k('OutputMaterial'); tr = k('BsdfTransparent'); em = k('Emission'); oi = k('ObjectInfo'); k.l(oi.outputs['Color'], em.inputs[0]); em.inputs[1].default_value = strength; self.strength = em.inputs[1]; tc = k('TexCoord')
        def M(op, a, b=0., clamp=False):
            q = k('Math', dict(operation=op, use_clamp=clamp))
            for i, v in enumerate((a, b)):
                if isinstance(v, (int, float)): q.inputs[i].default_value = v
                else: k.l(v, q.inputs[i])
            return q.outputs[0]
        ln = k('VectorMath', dict(operation='LENGTH')); k.l(tc.outputs['Object'], ln.inputs[0]); fall = M('POWER', M('SUBTRACT', 1., ln.outputs['Value'], True), 1.6); ad = k('VectorMath', dict(operation='ADD')); sc = k('CombineXYZ'); k.l(M('MULTIPLY', oi.outputs['Random'], 57.), sc.inputs[2]); k.l(tc.outputs['Object'], ad.inputs[0]); k.l(sc.outputs[0], ad.inputs[1]); nz = k('TexNoise', Scale=1.9, Detail=5., Distortion=1.1); k.l(ad.outputs[0], nz.inputs['Vector']); wisp = M('MULTIPLY', M('SUBTRACT', nz.outputs[0], .30, True), 3.0, True); a = M('MULTIPLY', M('MULTIPLY', fall, wisp), oi.outputs['Alpha'], True)
        mx = k('MixShader'); k.l(a, mx.inputs[0]); k.l(tr.outputs[0], mx.inputs[1]); k.l(em.outputs[0], mx.inputs[2]); k.l(mx.outputs[0], out.inputs[0]); m.surface_render_method = 'BLENDED'
        me = bpy.data.meshes.new(g); me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)]); me.materials.append(m); self.o = []
        for i in range(n * 2): o = bpy.data.objects.new('%s%d' % (g, i), me); coll(g).objects.link(o); o.visible_shadow = False; o.rotation_mode = 'QUATERNION'; o.hide_render = o.hide_viewport = True; self.o.append(o)
        self.j = self.rs.normal(0, 1, (n * 2, 4))
    def puff(self, t, mouth, d, beats, L=.34, r0=.018, r1=.12, up=.10, life=1.7, a=.55, blow=.45, wob=.05):
        d = V(d).normalized(); mouth = V(mouth); cp = self.cam.matrix_world.translation
        for o in self.o: o.hide_render = o.hide_viewport = True
        for q, tb in enumerate(beats):
            for i in range(self.n):
                o = self.o[(q % 2) * self.n + i]; j = self.j[(q % 2) * self.n + i]; u = t - tb - blow * i / self.n
                if not 0 < u < life: continue
                e = 1 - math.exp(-u * 2.3); reach = L * (1 - .55 * i / self.n); p = mouth + d * reach * e + V((0, 0, up * u ** 1.3)) + V((j[0], j[1], j[2])) * wob * e; r = r0 + (r1 - r0) * (1 - math.exp(-u * 1.5)) * (1 + .25 * j[3] * .5); o.location = p; o.scale = (r, r, r); z = (cp - p).normalized(); o.rotation_quaternion = z.to_track_quat('Z', 'Y') @ __import__('mathutils').Quaternion((0, 0, 1), j[3] * 3 + u * .5 * j[0]); o.color = (*self.col, a * min(1, u / .10) * (1 - u / life) ** 1.4); o.hide_render = o.hide_viewport = False


class Veil:
    """A sheet lying over a face (a lying Person): .breathe(k) sucks it in at the mouth (k 1) or lets it swell (k -1). mouth = its (x, y)."""
    def __init__(self, over, mat, box_, mouth, cell=.0034, it=70, folds=.0035, g='veil', seed=1, gape=.0, soft=None):
        self.o, self.top = drape(over, mat, box_, g=g, cell=cell, it=it, folds=folds, seed=seed, thick=.0014); n = len(self.o.data.vertices); P = np.empty(n * 3, np.float32); self.o.data.vertices.foreach_get('co', P); self.P = P.reshape(-1, 3).copy(); x, y = self.P[:, 0] - mouth[0], self.P[:, 1] - mouth[1]; r = np.hypot(x, y * 1.2); th = np.arctan2(y, x); self.pit = np.exp(-(x / .0185) ** 2 - (y / .0125) ** 2); self.wide = np.exp(-(r / .050) ** 2); self.cr = np.cos(th * 11 + 1.3 * np.sin(th * 3)) * np.exp(-((r - .034) / .017) ** 2); self.P[:, 2] -= gape * self.pit      # gape: the mouth under it is a little open
        if soft is not None:                                                     # below this y (the throat, the collar) the cloth hangs loose
            nx = len(np.arange(box_[0], box_[1], cell)); Z = self.P[:, 2].reshape(-1, nx); w = np.clip((soft - self.P[:, 1].reshape(-1, nx)) / .03, 0, 1); w = w * w * (3 - 2 * w)
            for _ in range(140): p = np.pad(Z, 1, mode='edge'); Z = Z + w * (.25 * (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) - Z)
            self.P[:, 2] = Z.ravel()
    def breathe(self, k):
        i, o = max(0., k), max(0., -k); Q = self.P.copy(); Q[:, 2] += -.0135 * i * self.pit - .0040 * i * self.wide + .0017 * i * self.cr + o * (.0085 * self.wide + .0030 * self.pit); self.o.data.vertices.foreach_set('co', Q.ravel()); self.o.data.update()
    def z(self, x, y): i = np.argmin((self.P[:, 0] - x) ** 2 + (self.P[:, 1] - y) ** 2); co = self.o.data.vertices[int(i)].co; return float(co.z)


def strip(loc, yaw=0., n=(5, 2), g='strip', used=(1, 2, 7)):
    """A blister strip of tablets lying flat; the used ones are torn open."""
    fo = mats.principled(g + '_foil', (.72, .74, .78), .30, 1.); pl = mats.principled(g + '_pl', (.80, .10, .08), .25, coat=.8); dk = mats.principled(g + '_dk', (.06, .06, .07), .7); e = bpy.data.objects.new(g + '_e', None); coll(g).objects.link(e); O = [box('foil', (0, 0, .0008), (.016 * n[0] + .010, .016 * n[1] + .008, .0012), fo, g, bevel=.0006, part=False)]
    for i in range(n[0] * n[1]): x, y = (i % n[0] - (n[0] - 1) / 2) * .016, (i // n[0] - (n[1] - 1) / 2) * .016; q = mq._ell((x, y, .0012), (.0058, .0058, .0010 if i in used else .0042), 20, 12); O.append(mq._mesh('tab', q[0], q[1], dk if i in used else pl, g))
    for o in O: o.parent = e
    e.location = loc; e.rotation_euler = (0, 0, yaw); return e


def genda(pts, g='genda', r=.020, n=150, seed=5, cols=((1., .30, .01), (1., .46, .02))):
    """Marigolds for a close-up: real petals, ruffled and packed on a dome (gainda() is for flowers a metre away)."""
    rs = np.random.RandomState(seed); U, W_ = [q.ravel() for q in np.meshgrid(np.linspace(-1, 1, 7), np.linspace(0, 1, 6))]; F0 = [(i * 7 + j, i * 7 + j + 1, (i + 1) * 7 + j + 1, (i + 1) * 7 + j) for i in range(5) for j in range(6)]; Ps, Fs, Cs = [], [], []; o = 0
    for x, y, z in pts:
        k = rs.uniform(.85, 1.15); col = np.array(cols[rs.randint(len(cols))]); tw = rs.uniform(0, 6.3)
        for i in range(n):
            c = 1 - 1.05 * (i + .5) / n; a = tw + i * 2.39996; sr = math.sqrt(max(0, 1 - c * c)); d = np.array([sr * math.cos(a), sr * math.sin(a), c]); t_ = np.array([math.cos(a) * c, math.sin(a) * c, -sr]); e_ = t_ * .80 + d * (.42 + .75 * c ** 3) + rs.normal(0, .10, 3); e_ /= np.linalg.norm(e_); s_ = np.cross(d, e_); s_ /= np.linalg.norm(s_); up = np.cross(e_, s_); up *= np.sign(up.dot(d) + 1e-6)
            L_ = r * k * rs.uniform(.42, .56) * (.55 + .45 * sr); w = r * k * .21 * (.45 + .75 * W_ ** .7) * (.6 + .4 * sr); ruf = r * .050 * np.sin(U * 6 + rs.uniform(0, 6)) * W_ ** 2; P = np.array([x, y, z]) + d * (r * k * .62) + e_[None] * (W_ * L_ * (1 - .14 * U * U * W_))[:, None] + s_[None] * (U * w)[:, None] + up[None] * (ruf + r * .10 * W_ ** 2 - r * .06 * U * U)[:, None]; Ps.append(P); Fs += [tuple(v + o for v in f) for f in F0]; o += len(P); Cs.append(col[None] * (.45 + .62 * W_[:, None]) * rs.uniform(.85, 1.12))
    for x, y, z in pts: q = mq._ell((x, y, z), (r * .66, r * .66, r * .62), 20, 12); Ps.append(q[0]); Fs += [tuple(v + o for v in f) for f in q[1]]; o += len(q[0]); Cs.append(np.tile(np.array(cols[0]) * .45, (len(q[0]), 1)))
    m = bpy.data.materials.new(g); m.use_nodes = True; k = NT(m); a = k('Attribute', dict(attribute_name='Col')); k.l(a.outputs['Color'], k.p.inputs['Base Color']); k.p.inputs['Roughness'].default_value = .72; k.p.inputs['Specular IOR Level'].default_value = .2; k.p.inputs['Subsurface Weight'].default_value = .15; k.p.inputs['Subsurface Radius'].default_value = (.004, .002, .001); return mq._mesh(g, np.concatenate(Ps), Fs, m, g, col=np.clip(np.concatenate(Cs), 0, 1))
