# rk/kailash.py: Mount Kailash and the world under it, made in numpy (no scans, no DEM).
#   peak(): the four-faced mountain with its rock strata, snow ledges and the great gully; himalaya(): eroded ranges round it; clouds(): a sea of cloud
#   Ceiling: the torn underside of the lifted mountain (H(x, y) is its height over the palms); ground(): snowy crags and a slab that cracks with fire
#   Net: a branching web of lightning that crawls over any surface; Debris, Embers, Smoke: numpy particles; Post: bloom, lens, vignette in the compositor
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, titan, macro as M
from .titan import link, smooth, attr, s3
V = Vector; TEX = os.path.join(core.ROOT, 'out/kailash/tex')


# ------------------------------------------------------------------ noise
def _hash(ix, iy, seed):
    n = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + seed * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff) / 65535.
def noise(x, y, seed=0, grad=False):
    """Gradient noise about -1..1 (and its slope)."""
    ix, iy = np.floor(x), np.floor(y); fx, fy = x - ix, y - iy; u, v = fx ** 3 * (fx * (fx * 6 - 15) + 10), fy ** 3 * (fy * (fy * 6 - 15) + 10); du, dv = 30 * fx * fx * (fx * (fx - 2) + 1), 30 * fy * fy * (fy * (fy - 2) + 1)
    def g(a, b): h = _hash(ix + a, iy + b, seed) * 2 * np.pi; return np.cos(h), np.sin(h)
    A, B, C, D = g(0, 0), g(1, 0), g(0, 1), g(1, 1); a = A[0] * fx + A[1] * fy; b = B[0] * (fx - 1) + B[1] * fy; c = C[0] * fx + C[1] * (fy - 1); d = D[0] * (fx - 1) + D[1] * (fy - 1); n = a + u * (b - a) + v * (c - a) + u * v * (a - b - c + d)
    if not grad: return n * 1.5
    gx = A[0] + u * (B[0] - A[0]) + v * (C[0] - A[0]) + u * v * (A[0] - B[0] - C[0] + D[0]) + du * (b - a + v * (a - b - c + d)); gy = A[1] + u * (B[1] - A[1]) + v * (C[1] - A[1]) + u * v * (A[1] - B[1] - C[1] + D[1]) + dv * (c - a + u * (a - b - c + d)); return n * 1.5, gx * 1.5, gy * 1.5
def fbm(x, y, o=6, seed=0, g=.5, l=2.03):
    s = 0; a = 1.; t = 0
    for i in range(o): s = s + a * noise(x, y, seed + i); t += a; a *= g; x, y = x * l * .8 - y * l * .6 + 3.7, x * l * .6 + y * l * .8 + 1.3
    return s / t
def ridge(x, y, o=6, seed=0, g=.5, sharp=1.):
    s = 0; a = 1.; t = 0; w = 1.
    for i in range(o): n = np.clip(1 - np.abs(noise(x, y, seed + i)), 0, 1) ** (2 * sharp); s = s + a * n * w; w = np.clip(n * 1.4, 0, 1); t += a; a *= g; x, y = x * 1.64 - y * 1.23 + 5.1, x * 1.23 + y * 1.64 + 2.9
    return s / t
def eroded(x, y, o=9, seed=0):
    """fbm whose detail dies on steep ground: ridges and gullies like a real range."""
    s = 0; a = 1.; dx = dy = 0; c, q = 1., 0.
    for i in range(o): n, gx, gy = noise(x, y, seed + i, True); dx = dx + gx; dy = dy + gy; s = s + a * (n + .5) / (1 + .9 * (dx * dx + dy * dy)); a *= .5; x, y = x * 1.6 - y * 1.2, x * 1.2 + y * 1.6
    return s


# ------------------------------------------------------------------ grids
def grid(name, X, Y, Z, mat, g, attrs=None, keep=None, flip=False):
    """A height field as one mesh. X, Y, Z (ny, nx)."""
    ny, nx = Z.shape; me = bpy.data.meshes.new(name); n = nx * ny; me.vertices.add(n); me.vertices.foreach_set('co', np.stack([X, Y, Z], -1).astype(np.float32).ravel()); i = np.arange(n).reshape(ny, nx); q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    if keep is not None: q = q[keep.ravel()[q].all(1)]
    if flip: q = q[:, ::-1]
    m = len(q); me.loops.add(m * 4); me.loops.foreach_set('vertex_index', q.astype(np.int32).ravel()); me.polygons.add(m); me.polygons.foreach_set('loop_start', np.arange(0, m * 4, 4, dtype=np.int32)); me.update(calc_edges=True); smooth(me)
    for k, a in (attrs or {}).items(): attr(me, k, np.asarray(a, np.float32).ravel())
    me.materials.append(mat); return link(bpy.data.objects.new(name, me), g)


def rock_snow(name, rock=(.060, .052, .048), rock2=(.115, .095, .080), snow=(.62, .68, .78), scale=1., strata=0., rough=.92):
    """Dark layered rock under snow: 'snow' attribute 0..1, frayed by noise at every scale."""
    m = mats.principled(name, rock, rough); n = M.NT(m); P = n('NewGeometry').outputs['Position']; n.p.inputs['Specular IOR Level'].default_value = .12; mp = n('Mapping', Vector=P); mp.inputs['Scale'].default_value = (scale, scale, scale); q = mp.outputs[0]
    a = n('TexNoise', Scale=3., Detail=10., Roughness=.62, Vector=q); b = n('TexNoise', Scale=17., Detail=8., Roughness=.65, Vector=q); c = n.rng(a.outputs[0], .34, .68)
    if strata: mz = n('Mapping', Vector=q); mz.inputs['Scale'].default_value = (.25, .25, strata); l = n('TexNoise', Scale=2.6, Detail=5., Vector=mz.outputs[0]); c = n.m('ADD', n.m('MULTIPLY', c, .4), n.m('MULTIPLY', n.rng(l.outputs[0], .38, .62), .6))
    at = n('Attribute'); at.attribute_name = 'snow'; sn = n.rng(n.m('ADD', at.outputs['Fac'], n.m('MULTIPLY', n.m('SUBTRACT', b.outputs[0], .5), .9)), .42, .56)
    n.l(n.mix(sn, n.mix(c, rock, rock2), snow), n.p.inputs['Base Color']); h = n.m('ADD', n.m('MULTIPLY', a.outputs[0], .6), n.m('MULTIPLY', b.outputs[0], n.m('SUBTRACT', 1., n.m('MULTIPLY', sn, .75)))); n.l(n.bump(h, .85, .10 / scale), n.p.inputs['Normal']); return m


def slope(Z, dx, dy): gy, gx = np.gradient(Z, dy, dx); return np.hypot(gx, gy)
def kailash_h(x, y, H=10., seed=3, detail=1.):
    """Kailash: a dome of snow on banded walls, four faces, buttresses, the stair of the south face. The base is about 1.3 H from the axis."""
    k = 10. / H; x, y = x * k, y * k; wob = .22 * fbm(x * .35, y * .35, 4, seed + 40); c, s = math.cos(.62), math.sin(.62); u, v = x * c - y * s, x * s + y * c; r = (np.abs(u) ** 1.55 + np.abs(v) ** 1.55) ** (1 / 1.55); r = r * (1 + wob * .55); th = np.arctan2(y, x)
    r = r * (1 - .085 * detail * (ridge(th * 2.6 + 9, r * .16, 4, seed + 10) - .45)) - .16 * detail * (ridge(x * .75, y * .75, 5, seed + 20) - .45) * s3((r - .5) / 2.)
    z = np.interp(r, [0, .5, 1.1, 1.6, 2.3, 3.2, 4.2, 5.4, 7.0, 9.0, 13.], [10.0, 9.86, 9.45, 8.9, 7.8, 6.35, 5.0, 3.65, 2.25, 1.05, -.6]); lay = .60; dip = .10 * x + .35 * fbm(x * .22, y * .22, 3, seed + 60); f = (z + dip) / lay; i = np.floor(f); q = f - i; q = np.where(q < .42, q * .30 / .42, .30 + (q - .42) * .70 / .58); st = (i + s3(q) * .35 + q * .65) * lay - dip; w = s3((z - .7) / 1.2) * s3((9.55 - z) / .7) * .92; z = z * (1 - w) + st * w
    f2 = (z + dip) / .15; q = f2 - np.floor(f2); z = z + (s3(q) - q) * .15 * .55 * w * detail; gx = x - .16 - .05 * np.sin(y * 3.); g = np.exp(-(gx / .13) ** 2) * (y < 0) * s3((z - 5.2) / .8) * s3((9.35 - z) / .5); z = z - .20 * g + .045 * detail * fbm(x * 3.1, y * 3.1, 5, seed + 80) * s3((z - .2) / 1.); return z / k, np.clip(g, 0, 1)


def peak(g, H=10., n=1100, half=1.32, mat=None, loc=(0, 0, 0), front=True, name='kailash', snowk=0., crag=0.):
    a = half * H; xs = np.linspace(-a, a, n); ys = np.linspace(-a, a * (.55 if front else 1), int(n * (.775 if front else 1))); X, Y = np.meshgrid(xs, ys); Z, gu = kailash_h(X, Y, H); Z = Z + crag * ((ridge(X * 1.7, Y * 1.7, 6, 71) - .5) * s3(np.hypot(X, Y) / .22) + .22 * (ridge(X * 6.5, Y * 6.5, 5, 72) - .5)) + .030 * H * fbm(X * 9 / H, Y * 9 / H, 4, 73) * s3((Z / H - .86) / .06) * s3(np.hypot(X, Y) / (.05 * H)); d = xs[1] - xs[0]; sl = slope(Z, d, ys[1] - ys[0]); hh = Z / H
    sn = .95 - .62 * sl + .50 * s3((hh - .88) / .06) + 1.3 * gu + .22 * fbm(X * 6 / H, Y * 6 / H, 4, 5) + .10 * hh + snowk; o = grid(name, X, Y, Z, mat or rock_snow('kail', scale=10. / H, strata=9.), g, dict(snow=np.clip(sn, 0, 1.4))); o.location = loc; return o


def himalaya(g, size=(90, 90), n=(900, 900), at=(0, 20), amp=4.0, hole=11., base=-.6, seed=11, mat=None, scale=.075, clear=None, name='range'):
    xs = np.linspace(at[0] - size[0] / 2, at[0] + size[0] / 2, n[0]); ys = np.linspace(at[1] - size[1] / 2, at[1] + size[1] / 2, n[1]); X, Y = np.meshgrid(xs, ys); e = eroded(X * scale, Y * scale, 9, seed); r = np.hypot(X, Y); m = s3((r - hole * .55) / (hole * .8)); far = 1 + .55 * s3((Y - 15) / 40)
    Z = base + amp * np.clip(e - .22, -.3, 3) * m * far + .22 * ridge(X * .9, Y * .9, 5, seed + 30) * m
    if clear is not None: Z = clear(X, Y, Z)
    sl = slope(Z, xs[1] - xs[0], ys[1] - ys[0]); sn = 1.00 - .55 * sl + .16 * fbm(X * .8, Y * .8, 4, 8) - .35 * s3((.4 - Z) / 1.5); return grid(name, X, Y, Z, mat or rock_snow('rang', scale=.9), g, dict(snow=np.clip(sn, 0, 1.4)))


# ------------------------------------------------------------------ cloud
def cloud_mat(name, col=(.8, .8, .85), glow=(.2, .3, .9), k=.05, trans=.35):
    m = mats.principled(name, col, 1.); n = M.NT(m); n.p.inputs['Specular IOR Level'].default_value = 0.; n.p.inputs['Subsurface Weight'].default_value = trans; n.p.inputs['Subsurface Radius'].default_value = (.5, .5, .5); n.p.inputs['Subsurface Scale'].default_value = .4; v = titan.value(n, k); a = n('Attribute'); a.attribute_name = 'hi'; n.p.inputs['Emission Color'].default_value = (*glow, 1); n.s(n.p.inputs['Emission Strength'], n.m('MULTIPLY', v, n.m('POWER', a.outputs['Fac'], 1.6)))
    z = n('TexNoise', Scale=7., Detail=8., Vector=n('NewGeometry').outputs['Position']); n.l(n.bump(z.outputs[0], .35, .12), n.p.inputs['Normal']); return m, v
def clouds(g, mat, size=(60, 60), at=(0, 15), n=(700, 700), z=0., amp=1., cell=1.6, seed=2, hole=None, name='clouds', flat=0.):
    """A quilt of cumulus: puffs on puffs on puffs."""
    xs = np.linspace(at[0] - size[0] / 2, at[0] + size[0] / 2, n[0]); ys = np.linspace(at[1] - size[1] / 2, at[1] + size[1] / 2, n[1]); X, Y = np.meshgrid(xs, ys); Z = 0
    for k, (c, a) in enumerate(((1., 1.), (.47, .46), (.21, .20), (.10, .09))):
        s = cell * c; x, y = X / s + .35 * noise(X / s * .7, Y / s * .7, seed + 50 + k), Y / s * 1.25 + .35 * noise(X / s * .7 + 9, Y / s * .7, seed + 60 + k); ix, iy = np.floor(x), np.floor(y); best = 9.
        for i in (-1, 0, 1):
            for j in (-1, 0, 1): px = ix + i + .15 + .7 * _hash(ix + i, iy + j, seed + k * 7); py = iy + j + .15 + .7 * _hash(ix + i, iy + j, seed + k * 7 + 3); best = np.minimum(best, (x - px) ** 2 + (y - py) ** 2)
        Z = Z + a * np.sqrt(np.clip(1.15 - best, 0, None)) * (.55 + .45 * _hash(ix, iy, seed + 90 + k) * 0 + .3)
    big = fbm(X / cell * .22, Y / cell * .22, 4, seed + 77); Z = amp * cell * .42 * (Z * (.75 + .5 * big) + .9 * big) * (1 - flat) + z; hi = np.clip((Z - z) / (amp * cell * .9) + .35, 0, 1.3)
    if hole is not None: Z = hole(X, Y, Z)
    return grid(name, X, Y, Z, mat, g, dict(hi=hi))


def fog_box(name, c, s, col, dens, g, noise_scale=0., floor=None, ani=.35):
    """A box of haze; noise breaks it into wisps, floor = (z0, z1) makes it lie on the ground. Returns the density socket."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); vs = n('VolumePrincipled'); vs.inputs['Color'].default_value = (*col, 1); vs.inputs['Anisotropy'].default_value = ani; k = titan.value(n, dens); d = k; P = n('NewGeometry').outputs['Position']
    if noise_scale: z = n('TexNoise', Scale=noise_scale, Detail=4., Roughness=.6, Vector=P); d = n.m('MULTIPLY', d, n.rng(z.outputs[0], .42, .66))
    if floor: q = n('SeparateXYZ', Vector=P).outputs[2]; d = n.m('MULTIPLY', d, n.rng(q, floor[0], floor[1], 1., 0.))
    n.s(vs.inputs['Density'], d); n.l(vs.outputs[0], n.out.inputs['Volume']); o = core.box(name, c, s, m, g, part=False); o.visible_shadow = False; return o, k


# ------------------------------------------------------------------ under the mountain
def ceil_h(x, y, seed=21):
    """The torn root of the mountain, as height above his palms: blocks where he holds it, a hollow for his head, teeth of rock everywhere, opening towards the camera."""
    ax = np.abs(x); up = .10 + .34 * s3((-y - .15) / 2.6) * (1 + .4 * np.clip(-y - 2.5, 0, 6)) + .05 * np.clip(ax - 2.5, 0, 9); hol = .78 * np.exp(-(np.abs(x / .36) ** 3.2)) * s3((.75 - np.abs(y + .15)) / .40); grip = np.exp(-(((ax - .60) / .17) ** 2 + ((y + .02) / .24) ** 2)); t = ridge(x * .62 + 3, y * .62, 5, seed, .5, 1.3); t2 = ridge(x * 1.9, y * 1.9 + 7, 4, seed + 9, .5, 1.4)
    far = s3((np.hypot(x / .95, (y + .1) / .8) - .62) / .8); h = up - (.95 * t + .30 * t2 - .28) * far * (.8 + .3 * fbm(x * .25, y * .25, 3, seed + 20)) * (1 - .55 * s3((y - .8) / 1.6)) + hol; h = h + .62 * np.exp(-(np.abs(x / 1.25) ** 2.6)) * s3((-y - .45) / 1.1); back = s3((y - .55) / .7); h = h - .06 * back; h = h * (1 - grip) + (.018 + .030 * noise(x * 9, y * 9, 5)) * grip; return h + .045 * fbm(x * 4.5, y * 4.5, 5, seed + 30) * far


def ceil_mat(name='under', rock=(.050, .036, .030), rock2=(.150, .100, .072)):
    m = rock_snow(name, rock, rock2, (.40, .36, .36), scale=2.6, rough=.88); return m


class Ceiling:
    def __init__(self, g, size=(15, 13), at=(0, 1.2), n=(1000, 860), mat=None):
        xs = np.linspace(at[0] - size[0] / 2, at[0] + size[0] / 2, n[0]); ys = np.linspace(at[1] - size[1] / 2, at[1] + size[1] / 2, n[1]); X, Y = np.meshgrid(xs, ys); Z = ceil_h(X, Y); sl = slope(Z, xs[1] - xs[0], ys[1] - ys[0]); self.xs, self.ys, self.Z = xs, ys, Z; sn = .30 - .22 * np.abs(sl - 1.5) + .25 * fbm(X * 1.4, Y * 1.4, 4, 55); jx = .16 * noise(X * 2.1, Y * 2.1, 70) + .06 * noise(X * 6, Y * 6, 71); jy = .16 * noise(X * 2.1, Y * 2.1, 72) + .06 * noise(X * 6, Y * 6, 73); k = s3((np.hypot(X, Y) - .9) / .6)
        self.obj = grid('ceiling', X + jx * k, Y + jy * k, Z, mat or ceil_mat(), g, dict(snow=np.clip(sn, 0, .6)), flip=True)
    def H(self, x, y):
        i = np.clip(np.interp(x, self.xs, np.arange(len(self.xs))), 0, len(self.xs) - 1).astype(int); j = np.clip(np.interp(y, self.ys, np.arange(len(self.ys))), 0, len(self.ys) - 1).astype(int); return self.Z[j, i]


def ground_h(x, y, seed=31, flat=1.0):
    r = np.hypot(x, y * 1.1); out = s3((r - flat) / 1.6); e = eroded(x * .42 + 4, y * .42, 8, seed); z = (1.05 * np.clip(e - .12, -.15, 2) * (1 - .70 * s3((-y - .8) / 2)) + .16 * ridge(x * 1.7, y * 1.7, 5, seed + 9)) * out * (1 - .72 * s3((y - .9) / 1.6)) - .10 * out - .10 * s3((y - .9) / 1.6); return z + .020 * fbm(x * 5, y * 5, 5, seed + 15) + .018 * (ridge(x * 1.4, y * 1.4, 3, seed + 22) - .5) * (1 - out)


def ground(g, size=(22, 34), at=(0, 9), n=(1000, 1200), mat=None, seed=31, snow=(.55, .55, .60)):
    """Returns (object, lava strength, lava radius): the slab under his feet cracks and burns out to the radius."""
    xs = np.linspace(at[0] - size[0] / 2, at[0] + size[0] / 2, n[0]); q = np.linspace(0, 1, n[1]); ys = at[1] - size[1] / 2 + size[1] * (q * .55 + q ** 2.2 * .45); X, Y = np.meshgrid(xs, ys); Z = ground_h(X, Y, seed) + s3((Y - 8) / 10) * .5 * eroded(X * .16, Y * .16, 6, seed + 50); gy, gx = np.gradient(Z, ys, xs); sl = np.hypot(gx, gy); sn = .82 - .50 * sl + .30 * fbm(X * 1.1, Y * 1.1, 4, 58) - .9 * s3((1.55 - np.hypot(X, Y)) / .8); m = mat
    if m is None:
        m = rock_snow('ground', (.045, .034, .030), (.120, .085, .066), snow, scale=2.2, rough=.9); nn = M.NT(m); P = nn('NewGeometry').outputs['Position']; k = titan.value(nn, 0.); R = titan.value(nn, 0.); s = nn('SeparateXYZ', Vector=P); xy = nn('CombineXYZ', X=s.outputs[0], Y=s.outputs[1]); rr = nn('VectorMath', {'operation': 'LENGTH'}); nn.s(rr.inputs[0], xy.outputs[0]); mask = nn.rng(nn.m('SUBTRACT', rr.outputs['Value'], R), -.55, .05, 1., 0.)
        c1 = titan.cracks(nn, xy.outputs[0], 2.3, .015, .95); c2 = titan.cracks(nn, xy.outputs[0], 6.0, .018, .8); e = nn.m('MULTIPLY', nn.m('MULTIPLY', nn.m('ADD', c1, nn.m('MULTIPLY', c2, .35)), mask), k); nn.p.inputs['Emission Color'].default_value = (1., .20, .035, 1); nn.s(nn.p.inputs['Emission Strength'], e)
    else: k = R = None
    return grid('ground', X, Y, Z, m, g, dict(snow=np.clip(sn, 0, 1.3))), k, R


def wall_y(x, z, y0=1.35, seed=63): return y0 - .62 * ridge(x * .9, z * .7 + 2, 5, seed, .5, 1.2) + .10 * fbm(x * 3.5, z * 3.5, 5, seed + 7)
def wall(g, mat=None, w=(-3., 3.), h=(-.3, 3.6), n=(520, 360)):
    """A cliff of rock behind a figure; its surface is y = wall_y(x, z), so a Net can crawl on it."""
    X, Z = np.meshgrid(np.linspace(*w, n[0]), np.linspace(*h, n[1])); Y = wall_y(X, Z); return grid('wall', X, Y, Z, mat or ceil_mat('wallrock'), g, dict(snow=0 * X))


# ------------------------------------------------------------------ lightning
def bolt_mat(name, col, white=.55, cut=.22):
    """Emission from attributes: u (distance from the source), br, id. Sockets: k strength, R reach, T time, F how hard it flickers."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); at = lambda q: (lambda a: (setattr(a, 'attribute_name', q), a.outputs['Fac'])[1])(n('Attribute')); u, br, i = at('u'), at('br'), at('id'); K = dict(k=titan.value(n, 1.), R=titan.value(n, 9.), T=titan.value(n, 0.), F=titan.value(n, .7))
    w = n('TexWhiteNoise', {'noise_dimensions': '2D'}); cv = n('CombineXYZ', X=i, Y=n.m('FLOOR', n.m('ADD', n.m('MULTIPLY', K['T'], 13.), n.m('MULTIPLY', i, 5.)))); n.l(cv.outputs[0], w.inputs['Vector']); fl = n.m('ADD', n.m('SUBTRACT', 1., K['F']), n.m('MULTIPLY', n.m('POWER', w.outputs['Value'], 2.2), n.m('MULTIPLY', K['F'], 2.4)))
    crawl = n('TexNoise', {'noise_dimensions': '2D'}, Scale=1.); c2 = n('CombineXYZ', X=n.m('SUBTRACT', n.m('MULTIPLY', u, 5.), n.m('MULTIPLY', K['T'], 6.)), Y=n.m('MULTIPLY', i, 77.)); n.l(c2.outputs[0], crawl.inputs['Vector']); cr = n.rng(crawl.outputs[0], .34, .62, .35, 1.5)
    d = n.m('SUBTRACT', K['R'], u); on = n.rng(d, 0., .10); tip = n.m('ADD', 1., n.m('MULTIPLY', n.rng(d, 0., .45, 1., 0.), 1.8)); s = n.m('MULTIPLY', n.m('MULTIPLY', n.m('MULTIPLY', br, fl), n.m('MULTIPLY', cr, K['k'])), n.m('MULTIPLY', on, tip)); hot = n.mix(n.m('MULTIPLY', n.rng(s, 2., 16.), white), col, (1., .92, .86)); e = n('Emission', Color=hot); n.s(e.inputs[1], s)
    t = n('BsdfTransparent'); x = n('MixShader'); n.s(x.inputs[0], n.m('GREATER_THAN', s, cut)); n.l(t.outputs[0], x.inputs[1]); n.l(e.outputs[0], x.inputs[2]); n.l(x.outputs[0], n.out.inputs['Surface']); m.surface_render_method = 'DITHERED'; return m, K


def web(rs, p0, p1, H, off, step=.016, rough=.20, branch=2.2, depth=3, br=1., d0=0., out=None):
    """A bolt from p0 to p1 across the surface H(x, y), with forks. Appends (points, distance, brightness, id)."""
    out = [] if out is None else out; p0, p1 = np.array(p0, float), np.array(p1, float); L = np.linalg.norm(p1 - p0)
    if L < .10: return out
    P = np.stack([p0, p1]); amp = L * rough
    while len(P) < L / step:
        m = (P[:-1] + P[1:]) / 2; d = P[1:] - P[:-1]; nn = np.stack([-d[:, 1], d[:, 0]], -1); nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9; m = m + nn * (rs.randn(len(m), 1) * amp * .55).clip(-amp, amp); Q = np.empty((len(P) + len(m), 2)); Q[::2] = P; Q[1::2] = m; P = Q; amp *= .56
    z = H(P[:, 0], P[:, 1]) + off * (1 + .8 * np.abs(rs.randn(len(P)))); C = np.column_stack([P, z]); dd = d0 + np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; out.append((C, dd, br * np.linspace(1, .55 if depth == 3 else .25, len(P)), rs.rand()))
    if depth:
        for _ in range(rs.poisson(branch * L * (1.6 if depth == 3 else 1.1))):
            i = rs.randint(1, len(P) - 1); d = P[min(i + 3, len(P) - 1)] - P[max(i - 3, 0)]; a = math.atan2(d[1], d[0]) + rs.choice([-1, 1]) * rs.uniform(.35, 1.25); l = L * rs.uniform(.14, .46); web(rs, P[i], P[i] + l * np.array([math.cos(a), math.sin(a)]), H, off, step, rough, branch, depth - 1, br * rs.uniform(.25, .6), dd[i], out)
    return out


class Net:
    def __init__(self, name, paths, r, mat, g, sides=4):
        VV, FF, U, B, I = [], [], [], [], []; base = 0
        for C, d, br, i in paths:
            n = len(C); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; a = np.cross(T, [.13, .31, .94]); a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-9; b = np.cross(T, a); rr = r * (.30 + .85 * np.sqrt(br)) * (1 - .55 * np.linspace(0, 1, n) ** 3); th = np.linspace(0, 2 * np.pi, sides, endpoint=False); X = C[:, None] + (a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None]) * rr[:, None, None]
            VV.append(X.reshape(-1, 3)); k = np.arange(n - 1)[:, None] * sides + np.arange(sides)[None] + base; k2 = np.arange(n - 1)[:, None] * sides + (np.arange(sides)[None] + 1) % sides + base; FF.append(np.stack([k, k2, k2 + sides, k + sides], -1).reshape(-1, 4)); U.append(np.repeat(d, sides)); B.append(np.repeat(br, sides)); I.append(np.full(n * sides, i)); base += n * sides
        P = np.concatenate(VV); F = np.concatenate(FF); me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', P.astype(np.float32).ravel()); me.loops.add(len(F) * 4); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, len(F) * 4, 4, dtype=np.int32)); me.update(calc_edges=True)
        for k, a in (('u', U), ('br', B), ('id', I)): attr(me, k, np.concatenate(a))
        me.materials.append(mat); self.obj = link(bpy.data.objects.new(name, me), g); self.obj.visible_shadow = False


# ------------------------------------------------------------------ particles
class Debris:
    """Rocks torn loose: n stones, each let go at its own time from a point under the ceiling, tumbling; burst=True throws them outwards."""
    def __init__(self, g, n, mat, seed=1, kinds=5):
        self.rs = rs = np.random.RandomState(seed); self.n = n; self.sh = []
        for k in range(kinds):
            v, f = titan.ico(2); d = 1 + .34 * np.array([noise(np.array([p[0] * 1.7 + k * 9]), np.array([p[1] * 1.7 + p[2] * 1.3]), k)[0] for p in v]); v = v * d[:, None] * np.array([1., .72 + .3 * rs.rand(), .62 + .3 * rs.rand()]); self.sh.append(v)
        self.k = rs.randint(0, kinds, n); self.f = f; nv = len(self.sh[0]); self.v = np.stack([self.sh[k] for k in self.k]); F = (f[None] + (np.arange(n) * nv)[:, None, None]).reshape(-1, 3); me = bpy.data.meshes.new('debris'); me.from_pydata(np.zeros((n * nv, 3)).tolist(), [], F.tolist()); attr(me, 'snow', np.repeat((rs.rand(n) < .25) * .0, nv)); me.materials.append(mat); self.obj = link(bpy.data.objects.new('debris', me), g); self.ax = rs.randn(n, 3); self.ax /= np.linalg.norm(self.ax, axis=1, keepdims=True); self.w = rs.uniform(-5, 5, n); self.ph = rs.rand(n) * 6
    def put(self, P, s, t):
        a = self.ph + self.w * t; c, sn = np.cos(a)[:, None, None], np.sin(a)[:, None, None]; k = self.ax[:, None]; v = self.v; R = v * c + np.cross(k, v) * sn + k * (v * k).sum(-1, keepdims=True) * (1 - c); X = P[:, None] + R * np.asarray(s)[:, None, None]; self.obj.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); self.obj.data.update()


class Embers:
    """Sparks as short streaks along their motion, always facing the camera."""
    def __init__(self, g, n, col=(1., .34, .06), k=9., name='embers'):
        self.n = n; me = bpy.data.meshes.new(name); me.from_pydata(np.zeros((n * 4, 3)).tolist(), [], (np.arange(n)[:, None] * 4 + np.arange(4)[None]).tolist()); self.m, self.k = titan.glow(name, col, k); me.materials.append(self.m); self.obj = link(bpy.data.objects.new(name, me), g); self.obj.visible_shadow = False
    def put(self, P, D, r, cam):
        """P (n,3) heads, D (n,3) streak vectors, r widths."""
        c = np.asarray(cam) - P; q = np.linalg.norm(c, axis=1); r = np.asarray(r) * np.clip((q - .5) / 1.3, 0, 1); D = D * np.clip(q / 2.2, .25, 1)[:, None]; s = np.cross(D, c); s /= np.linalg.norm(s, axis=1, keepdims=True) + 1e-9; w = s * np.asarray(r)[:, None]; e = P - D; X = np.stack([P - w, P + w, e + w * .3, e - w * .3], 1); self.obj.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); self.obj.data.update()


class Smoke:
    """Puffs of dust on cards that face the camera; each has a place, size, turn, alpha and brightness every frame."""
    def __init__(self, g, n, col=(.50, .30, .17), name='smoke', seed=0, lit=.0):
        self.n = n; self.rs = np.random.RandomState(seed); self.cards = []; imgs = [bpy.data.images.load(os.path.join(TEX, 'puff%d.png' % i), check_existing=True) for i in range(6)]; self.ms = []
        for i in range(6):
            m = bpy.data.materials.new('%s%d' % (name, i)); m.use_nodes = True; q = M.NT(m); q.N.remove(q.p); t = q('TexImage'); t.image = imgs[i]; t.extension = 'CLIP'; a = q('Attribute'); a.attribute_name = 'tone'; sp = q('SeparateColor', Color=a.outputs['Color']); tint = q('Attribute'); tint.attribute_name = 'tint'; e = q('Emission', Color=q.mix(1., tint.outputs['Color'], t.outputs['Color'], 'MULTIPLY')); q.s(e.inputs[1], sp.outputs[1]); tr = q('BsdfTransparent'); x = q('MixShader'); q.s(x.inputs[0], q.m('MULTIPLY', t.outputs['Alpha'], sp.outputs[0])); q.l(tr.outputs[0], x.inputs[1]); q.l(e.outputs[0], x.inputs[2]); q.l(x.outputs[0], q.out.inputs['Surface']); m.surface_render_method = 'BLENDED'; m.use_backface_culling = False; self.ms.append(m)
        me = bpy.data.meshes.new(name); me.from_pydata(np.zeros((n * 4, 3)).tolist(), [], (np.arange(n)[:, None] * 4 + np.arange(4)[None]).tolist()); uv = me.uv_layers.new(); uv.data.foreach_set('uv', np.tile(np.array([0, 0, 1, 0, 1, 1, 0, 1], np.float32), n)); [me.materials.append(m) for m in self.ms]; me.polygons.foreach_set('material_index', self.rs.randint(0, 6, n)); me.attributes.new('tone', 'FLOAT_COLOR', 'POINT'); me.attributes.new('tint', 'FLOAT_COLOR', 'POINT'); self.obj = link(bpy.data.objects.new(name, me), g); self.obj.visible_shadow = False; self.col = np.array(col); self.r = self.rs.rand(n, 10)
    def put(self, P, size, rot, alpha, tone, cam_m, tint=None):
        n = self.n; R = np.array(cam_m)[:3, :3]; rx, up, bk = R[:, 0], R[:, 1], R[:, 2]; o = np.argsort(P @ bk); P, size, rot, alpha, tone = P[o], np.broadcast_to(size, (n,))[o], np.broadcast_to(rot, (n,))[o], np.broadcast_to(alpha, (n,))[o], np.broadcast_to(tone, (n,))[o]; tint = np.broadcast_to(self.col if tint is None else tint, (n, 3))[o]
        c, s = np.cos(rot)[:, None], np.sin(rot)[:, None]; u = (rx * c + up * s) * size[:, None]; v = (-rx * s + up * c) * size[:, None]; X = np.stack([P - u - v, P + u - v, P + u + v, P - u + v], 1); me = self.obj.data; me.vertices.foreach_set('co', X.astype(np.float32).ravel()); q = np.ones((n, 4, 4), np.float32); q[..., 0] = alpha[:, None]; q[..., 1] = tone[:, None]; me.attributes['tone'].data.foreach_set('color', q.ravel()); q[..., :3] = tint[:, None]; me.attributes['tint'].data.foreach_set('color', q.ravel()); me.update()


# ------------------------------------------------------------------ the finish
class Post:
    """Compositor: a wide soft bloom, a tight one, a touch of lens colour fringe, a vignette. set(exposure=, bloom=) any frame."""
    def __init__(self, bloom=.55, size=.75, thr=.9, fringe=.008, vig=.38):
        sc = core.sc; bpy.context.view_layer.use_pass_mist = True; ng = bpy.data.node_groups.new('post', 'CompositorNodeTree'); sc.compositing_node_group = ng; sc.render.use_compositing = True; sc.render.compositor_device = 'GPU'; N, L = ng.nodes, ng.links; ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); out = N.new('NodeGroupOutput'); rl = N.new('CompositorNodeRLayers'); ex = N.new('CompositorNodeExposure'); fm = N.new('ShaderNodeMix'); fm.data_type = 'RGBA'; am = N.new('ShaderNodeMath'); am.operation = 'MULTIPLY'; am.inputs[1].default_value = 0.; L.new(rl.outputs['Mist'], am.inputs[0]); L.new(am.outputs[0], fm.inputs[0]); L.new(rl.outputs['Image'], fm.inputs[6]); fm.inputs[7].default_value = (0, 0, 0, 1); self.fa, self.fc = am.inputs[1], fm.inputs[7]; L.new(fm.outputs[2], ex.inputs[0]); self.ex = ex.inputs['Exposure']
        def glare(src, st, sz, th): g = N.new('CompositorNodeGlare'); g.inputs['Type'].default_value = 'Bloom'; g.inputs['Quality'].default_value = 'High'; g.inputs['Threshold'].default_value = th; g.inputs['Smoothness'].default_value = .6; g.inputs['Strength'].default_value = st; g.inputs['Size'].default_value = sz; g.inputs['Clamp'].default_value = True; g.inputs['Maximum'].default_value = 30.; L.new(src, g.inputs['Image']); return g
        a = glare(ex.outputs[0], bloom, size, thr); self.bloom = a.inputs['Strength']; ld = N.new('CompositorNodeLensdist'); ld.inputs['Dispersion'].default_value = fringe; ld.inputs['Fit'].default_value = True; L.new(a.outputs['Image'], ld.inputs['Image'])
        el = N.new('CompositorNodeEllipseMask'); el.inputs['Size'].default_value = (1.25, 1.15); bl = N.new('CompositorNodeBlur'); w = sc.render.resolution_x * sc.render.resolution_percentage / 100; bl.inputs['Size'].default_value = (w * .34, w * .50); L.new(el.outputs[0], bl.inputs['Image']); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = vig; L.new(ld.outputs[0], mx.inputs[6]); L.new(bl.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], out.inputs[0])
    def fog(self, col, amount, start=3., depth=12.):
        """Air: far things fade into col (linear light)."""
        self.fc.default_value = (*col, 1); self.fa.default_value = amount; q = core.sc.world.mist_settings; q.start = start; q.depth = depth; q.falloff = 'LINEAR'
    def set(self, exposure=0., bloom=None):
        self.ex.default_value = exposure
        if bloom is not None: self.bloom.default_value = bloom


# ------------------------------------------------------------------ the mountain seen from outside, lifted
CLIFF = -2.05          # where its broken front face stands (y)
def cliff_top(x): return 1.02 + .16 * fbm(x * .9, x * 0 + 3.3, 4, 91) + .10 * fbm(x * 3.1, x * 0 + 1.3, 4, 92) + .05 * np.abs(x)
def lifted(g, H=2.7, half=9.5, py=1.5, n=(1300, 760)):
    """The crown of the mountain (heights are above his palms, as in ceil_h): plateau, ridges, Kailash with its axis at y = py; and the cliff that joins it to the torn root. Returns (top, cliff, peak height)."""
    xs = np.linspace(-half, half, n[0]); q = np.linspace(0, 1, n[1]); ys = CLIFF + 10.5 * (q * .6 + q * q * .4); X, Y = np.meshgrid(xs, ys); K_, gu = kailash_h(X, Y - py, H, detail=1.); edge = s3((Y - CLIFF) / 1.0); e = eroded(X * .33 + 2, Y * .33 + 5, 8, 47); Z = cliff_top(X) + np.maximum(K_, -.05) * (.12 + .88 * edge) + .75 * np.clip(e - .25, 0, 2) * s3((np.abs(X) - 2.4) / 2.) * edge + .04 * fbm(X * 4, Y * 4, 5, 61)
    gy, gx = np.gradient(Z, ys, xs); sl = np.hypot(gx, gy); sn = .98 - .55 * sl + 1.2 * gu + .24 * fbm(X * 2.4, Y * 2.4, 4, 5); jy = .10 * noise(X * 1.7, X * 0 + .5, 95) + .05 * noise(X * 5.3, X * 0 + .7, 96); f = 1 - s3((Y - CLIFF) / .6); top = grid('crown', X, Y + jy * f, Z, rock_snow('crown', (.030, .029, .034), (.085, .080, .085), scale=3.2, strata=9.), g, dict(snow=np.clip(sn, 0, 1.4)))
    v = np.linspace(0, 1, 150)[:, None]; x = xs[None]; jy0 = jy[:1]; zt = Z[:1]; zb = ceil_h(x, x * 0 + CLIFF) - .02; Zc = zb + (zt - zb) * v; dep = .16 * ridge(x * 1.1 + 0 * v, Zc * 1.6, 5, 97) + .07 * np.abs(((Zc + .1 * noise(x * .8, Zc * .5, 98)) * 5.2) % 1 - .5) + .05 * fbm(x * 6 + 0 * v, Zc * 6, 4, 99); w = np.sin(np.pi * v) ** .35; Yc = CLIFF + jy0 - (dep - .06) * w; Yc = Yc + (1 - v) ** 3 * .04
    sn2 = .22 + .4 * s3((v - .93) / .07) + .2 * fbm(x * 3 + 0 * v, Zc * 3, 3, 88); cl = grid('cliff', x + 0 * v, Yc, Zc, rock_snow('cliff', (.050, .038, .033), (.150, .105, .080), (.5, .5, .56), scale=3., strata=7.), g, dict(snow=np.clip(sn2, 0, 1))); k0, _ = kailash_h(np.array([[0.]]), np.array([[0.]]), H); return top, cl, float(cliff_top(np.array([0.]))[0] + k0[0, 0]), (xs, Yc[-1], Zc[-1])


# ------------------------------------------------------------------ the sky he sits in
def picture(name, img, w, h, loc, g, k=1., add=False, rot=0., soft=0.):
    """A glowing picture on a card facing -Y; add=True: black is clear. Returns (object, strength socket)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); t = n('TexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img), check_existing=True); t.extension = 'EXTEND'; v = titan.value(n, k); e = n('Emission', Color=t.outputs['Color']); n.s(e.inputs[1], v); sh = e.outputs[0]
    if add: tr = n('BsdfTransparent'); x = n('AddShader'); n.l(tr.outputs[0], x.inputs[0]); n.l(sh, x.inputs[1]); sh = x.outputs[0]; m.surface_render_method = 'BLENDED'
    n.l(sh, n.out.inputs['Surface']); me = bpy.data.meshes.new(name); me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); uv.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); me.materials.append(m); o = link(bpy.data.objects.new(name, me), g); o.location = loc; o.rotation_euler = (0, rot, 0); o.visible_shadow = False; return o, v


def planet(name, r, loc, g, col=(.30, .24, .20), bands=0., rim=(.35, .45, 1.), k=.6, light=(-.5, -.45, .55), ring=False):
    """A small world lit from one side by its own shader (no lamp needed), with a thin edge of air."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); nm = n('NewGeometry').outputs['Normal']; d = n('VectorMath', {'operation': 'DOT_PRODUCT'}); n.s(d.inputs[0], nm); d.inputs[1].default_value = V(light).normalized(); lit = n.rng(d.outputs['Value'], -.05, .9); P = n('TexCoord').outputs['Object']; mp = n('Mapping', Vector=P); mp.inputs['Scale'].default_value = (.4, .4, 5. if bands else 1.); z = n('TexNoise', Scale=2.4 / r, Detail=6., Vector=mp.outputs[0]); c = n.mix(n.rng(z.outputs[0], .36, .64), tuple(q * .45 for q in col), col); e = n('Emission', Color=c); n.s(e.inputs[1], n.m('ADD', n.m('MULTIPLY', lit, 1.1), .012)); lw = n('LayerWeight'); lw.inputs[0].default_value = .5; e2 = n('Emission', Color=rim); n.s(e2.inputs[1], n.m('MULTIPLY', n.m('POWER', lw.outputs['Facing'], 5.), k)); a = n('AddShader'); n.l(e.outputs[0], a.inputs[0]); n.l(e2.outputs[0], a.inputs[1]); n.l(a.outputs[0], n.out.inputs['Surface'])
    o = link(bpy.data.objects.new(name, titan.M_sphere(r, 64)), g); o.data.materials.append(m); o.location = loc; o.visible_shadow = False
    if ring:
        bm = bmesh.new(); S_ = 128; R = [[bm.verts.new((q * math.cos(a), q * math.sin(a), 0)) for q in (r * 1.35, r * 2.25)] for a in [2 * math.pi * i / S_ for i in range(S_)]]; [bm.faces.new((R[i][0], R[i][1], R[(i + 1) % S_][1], R[(i + 1) % S_][0])) for i in range(S_)]; me = bpy.data.meshes.new('ring'); bm.to_mesh(me); bm.free(); m = bpy.data.materials.new('ring'); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); L = n('VectorMath', {'operation': 'LENGTH'}); n.s(L.inputs[0], n('TexCoord').outputs['Object']); z = n('TexNoise', {'noise_dimensions': '1D'}, Scale=9. / r, Detail=4.); n.l(L.outputs['Value'], z.inputs['W']); e = n('Emission', Color=(.60, .50, .42)); e.inputs[1].default_value = .55; t = n('BsdfTransparent'); x = n('MixShader'); n.s(x.inputs[0], n.rng(z.outputs[0], .34, .62, .05, .85)); n.l(t.outputs[0], x.inputs[1]); n.l(e.outputs[0], x.inputs[2]); n.l(x.outputs[0], n.out.inputs['Surface']); me.materials.append(m); q = link(bpy.data.objects.new('ring', me), g); q.parent = o; q.rotation_euler = (math.radians(74), math.radians(9), 0); q.visible_shadow = False
    return o


def shock(name, g, col=(.62, .78, 1.), k=6., seg=128, w=.05):
    """A flat ring of light that widens: returns (object, strength); scale it."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = M.NT(m); n.N.remove(n.p); L = n('VectorMath', {'operation': 'LENGTH'}); n.s(L.inputs[0], n('TexCoord').outputs['Object']); v = titan.value(n, k); a = n.m('POWER', n.rng(n.m('ABSOLUTE', n.m('SUBTRACT', L.outputs['Value'], 1.)), 0., w, 1., 0.), 2.); e = n('Emission', Color=col); n.s(e.inputs[1], v); t = n('BsdfTransparent'); x = n('MixShader'); n.s(x.inputs[0], a); n.l(t.outputs[0], x.inputs[1]); n.l(e.outputs[0], x.inputs[2]); n.l(x.outputs[0], n.out.inputs['Surface']); m.surface_render_method = 'BLENDED'
    bm = bmesh.new(); R = [[bm.verts.new((q * math.cos(a), q * math.sin(a), 0)) for q in (1 - w * 1.1, 1 + w * 1.1)] for a in [2 * math.pi * i / seg for i in range(seg)]]; [bm.faces.new((R[i][0], R[i][1], R[(i + 1) % seg][1], R[(i + 1) % seg][0])) for i in range(seg)]; me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m); o = link(bpy.data.objects.new(name, me), g); o.visible_shadow = False; return o, v
