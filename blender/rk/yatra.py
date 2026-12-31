# rk/yatra.py: a mountain pilgrimage as ONE world for ONE unbroken camera. First used in ad 166 (Vaishno Devi).
#   World(...)   real ground: a DEM (tools/terrain.mjs) scaled by S, the real trail (OpenStreetMap) carved into it as a terrace, flat pads for the sets
#   forest()     tens of thousands of leafy trees in tiles, near ones rich and far ones cheap (tiles.lod(cam) every frame)
#   Air, Sky     distance haze inside every material and one procedural sky, both set from one table of light (dawn, day, dusk, night, sunrise)
#   Flight       the camera: knots (t, position, target, lens) -> a smooth path that rushes and glides, banks into turns, never enters the ground
# Units: 1 = 1 m for people and buildings; the MOUNTAIN is S times real size, so a 12 km trail reads from the air. x east, y north.
import bpy, math, os, json, re, base64, random
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, macro as M
from .kailash import fbm, noise, grid
from .titan import link, attr
V = Vector
S, VE, Z0, LON0, LAT0 = .35, 1.18, 800., 74.945, 33.010
def ll(lat, lon): return np.array(((np.asarray(lon) - LON0) * 93400 * S, (np.asarray(lat) - LAT0) * 110900 * S))
def ss(q): q = np.clip(q, 0, 1); return q * q * (3 - 2 * q)
def blur(a, sig, axis=0):
    r = int(max(1, sig * 3)); k = np.exp(-.5 * (np.arange(-r, r + 1) / sig) ** 2); k /= k.sum(); p = [(0, 0)] * a.ndim; p[axis] = (r, r)
    return np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), axis, np.pad(a, p, 'edge'))
def bil(Z, u, v):
    """Z (rows v, columns u) read between its cells."""
    ny, nx = Z.shape; u = np.clip(u, 0, nx - 1.001); v = np.clip(v, 0, ny - 1.001); i, j = u.astype(int), v.astype(int); f, g = u - i, v - j
    return (Z[j, i] * (1 - f) + Z[j, i + 1] * f) * (1 - g) + (Z[j + 1, i] * (1 - f) + Z[j + 1, i + 1] * f) * g


def dem(name):
    """src/data/<name>_dem.js -> (heights in metres, row 0 = south; lon0, lat0, lon1, lat1). Voids are filled from their edges."""
    s = open(os.path.join(core.ROOT, 'src/data/%s_dem.js' % name)).read(); m = json.loads(re.search(r'DEM_DATA\.%s = (\{.*?\});' % name, s).group(1)); f = os.path.join(core.ROOT, 'out/vd_bl/%s.png' % name)
    open(f, 'wb').write(base64.b64decode(re.search(r"base64,([^']+)", s).group(1))); im = bpy.data.images.load(f); im.colorspace_settings.name = 'Non-Color'; w, h = im.size
    a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = np.rint(a.reshape(h, w, 4) * 255); H = (a[..., 0] * 256 + a[..., 1]) / 2 - 12000; bpy.data.images.remove(im); bad = H < 60
    for _ in range(200):
        if not bad.any(): break
        q = np.pad(np.where(bad, 0, H), 1, 'edge'); n = np.pad((~bad).astype(float), 1, 'edge'); s_ = q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]; c = n[:-2, 1:-1] + n[2:, 1:-1] + n[1:-1, :-2] + n[1:-1, 2:]; ok = bad & (c > 0); H[ok] = (s_ / np.maximum(c, 1))[ok]; bad &= ~ok
    return H, (m['lon0'], m['lat0'], m['lon1'], m['lat1'])


class World:
    BOX = (-640., 430., -880., 1010.); STEP = 1.25; HALF = 2.5
    def __init__(s, data='assets/vaishno/trail.json'):
        s.H, s.b = dem('trikuta'); s.H = blur(blur(s.H, 1.1, 0), 1.1, 1); J = json.load(open(os.path.join(core.ROOT, data))); P = ll(*np.array(J['trail']).T).T; s.J = J
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; q = np.arange(0, d[-1], 1.); P = np.stack([np.interp(q, d, P[:, i]) for i in (0, 1)], -1); P = blur(P, 3.2)
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; q = np.arange(0, d[-1], 1.); P = np.stack([np.interp(q, d, P[:, i]) for i in (0, 1)], -1); z = blur(blur(s.base(*P.T), 26.), 12.); s.T = np.c_[P, z]; s.n = len(P); s.pads = []; s.cuts = []
        t = np.gradient(blur(s.T, 3.), axis=0); s.tan = t / np.linalg.norm(t[:, :2], axis=1)[:, None]; s.side = np.c_[s.tan[:, 1], -s.tan[:, 0]]            # right-hand side
        a = s.base(*(P + s.side * 9).T) - s.base(*(P - s.side * 9).T); a = blur(a, 14.); s.down = np.where(a < 0, 1., -1.)                                    # +1: the drop is on the right
    def base(s, x, y):
        lo0, la0, lo1, la1 = s.b; ny, nx = s.H.shape; lon, lat = np.asarray(x) / (93400 * S) + LON0, np.asarray(y) / (110900 * S) + LAT0
        return (bil(s.H, (lon - lo0) / (lo1 - lo0) * nx - .5, (lat - la0) / (la1 - la0) * ny - .5) - Z0) * S * VE
    def pad(s, x, y, r, blend=12., z=None, over=False): s.pads.append((x, y, float(s.base(np.array(x), np.array(y))) if z is None else z, r, blend, over))          # over: the pad wins over the trail's own terrace
    def at(s, u, side=0., up=0.):
        """A point on the trail at u units along it, `side` to the right."""
        u = float(np.clip(u, 0, s.n - 1.001)); i = int(u); f = u - i; p = s.T[i] * (1 - f) + s.T[i + 1] * f; n = s.side[i] * (1 - f) + s.side[i + 1] * f; return np.array((p[0] + n[0] * side, p[1] + n[1] * side, p[2] + up))
    def dir(s, u): return s.tan[int(np.clip(u, 0, s.n - 1))]
    def near(s, x, y): return int(np.argmin((s.T[:, 0] - x) ** 2 + (s.T[:, 1] - y) ** 2))
    def carve(s):
        x0, x1, y0, y1 = s.BOX; st = s.STEP; X, Y = np.meshgrid(np.arange(x0, x1, st), np.arange(y0, y1, st)); Z = s.base(X, Y); gy, gx = np.gradient(blur(blur(Z, 3., 0), 3., 1), st); sl = np.hypot(gx, gy)
        rough = 1.5 * fbm(X * .045, Y * .045, 5, 3) + .55 * fbm(X * .21, Y * .21, 4, 9); crag = 7. * (np.abs(fbm(X * .03, Y * .03, 5, 21)) ** .8 - .3) * ss((sl - .62) / .5); Z = Z + rough * (.35 + ss(sl / .5)) + crag
        D = np.full(X.shape, 1e9); U = np.zeros(X.shape, np.int32); r = 17.; k = int(r / st) + 1
        for i in range(0, s.n):
            a, b = int((s.T[i, 0] - x0) / st), int((s.T[i, 1] - y0) / st); ya, yb, xa, xb = max(0, b - k), b + k + 2, max(0, a - k), a + k + 2; d = np.hypot(X[ya:yb, xa:xb] - s.T[i, 0], Y[ya:yb, xa:xb] - s.T[i, 1]); m = d < D[ya:yb, xa:xb]; D[ya:yb, xa:xb][m] = d[m]; U[ya:yb, xa:xb][m] = i
        w = 1 - ss((D - s.HALF - 1.5) / 9.5); Z = Z * (1 - w) + (s.T[U, 2] - .10) * w
        for px, py, pz, R, bl, ov in s.pads: d = np.hypot(X - px, Y - py); q = (1 - ss((d - R) / bl)) * (1. if ov else ss((D - s.HALF - .8) / 5.)); Z = Z * (1 - q) + pz * q
        s.D = D
        for fn in s.cuts: Z = fn(X, Y, Z)
        s.X, s.Y, s.Z, s.D, s.U, s.slope = X, Y, Z, D, U, sl; return s
    def h(s, x, y): x0, _, y0, _ = s.BOX; x, y = np.asarray(x, float), np.asarray(y, float); q = bil(s.Z, (x - x0) / s.STEP, (y - y0) / s.STEP); o = (x < x0) | (x > s.BOX[1] - 3) | (y < y0) | (y > s.BOX[3] - 3); return np.where(o, s.base(x, y), q)
    def build(s, lamps):
        """The ground: fine inside BOX, the rest of the DEM round it, the snow ranges to the north."""
        m = land_mat(); gy, gx = np.gradient(s.Z, s.STEP); sl = np.hypot(gx, gy); L = np.array(lamps)[:, :2]; pool = np.zeros(s.Z.shape); k = 14
        for a in L: i, j = int((a[0] - s.BOX[0]) / s.STEP), int((a[1] - s.BOX[2]) / s.STEP); w = np.s_[max(0, j - k):j + k, max(0, i - k):i + k]; pool[w] = np.maximum(pool[w], np.exp(-((s.X[w] - a[0]) ** 2 + (s.Y[w] - a[1]) ** 2) / 30.))
        worn = 1 - ss((s.D - s.HALF - .3) / 3.2); grid('ground', s.X, s.Y, s.Z, m, 'land', dict(steep=sl, pool=pool, worn=worn))
        lo0, la0, lo1, la1 = s.b; ny, nx = s.H.shape; lon = lo0 + (np.arange(0, nx) + .5) / nx * (lo1 - lo0); lat = la0 + (np.arange(0, ny) + .5) / ny * (la1 - la0); X, Y = np.meshgrid(*ll(lat, lon)[[0]], ll(lat, lon)[1]) if 0 else np.meshgrid((lon - LON0) * 93400 * S, (lat - LAT0) * 110900 * S)
        Z = (s.H - Z0) * S * VE + 2.5 * fbm(X * .03, Y * .03, 4, 3); gy, gx = np.gradient(Z, Y[1, 0] - Y[0, 0], X[0, 1] - X[0, 0]); e = 5.; inn = (X > s.BOX[0] + e) & (X < s.BOX[1] - e) & (Y > s.BOX[2] + e) & (Y < s.BOX[3] - e); Z = np.where(inn, Z - 3, Z)
        grid('ground_far', X, Y, Z, m, 'land', dict(steep=np.hypot(gx, gy), pool=0 * Z, worn=0 * Z), keep=~((X > s.BOX[0] + 9) & (X < s.BOX[1] - 9) & (Y > s.BOX[2] + 9) & (Y < s.BOX[3] - 9)))
        H, b = dem('pirpanjal'); H = blur(blur(H, .8, 0), .8, 1); ny, nx = H.shape; lon = b[0] + (np.arange(nx) + .5) / nx * (b[2] - b[0]); lat = b[1] + (np.arange(ny) + .5) / ny * (b[3] - b[1]); X, Y = np.meshgrid((lon - LON0) * 93400 * S, (lat - LAT0) * 110900 * S); far = np.hypot(X, Y)
        Z = (H - Z0) * S * VE * 1.25 + 60 * fbm(X * .0022, Y * .0022, 5, 5) * ss((H - 1500) / 1500); hole = (X > (lo0 - LON0) * 93400 * S + 60) & (X < (lo1 - LON0) * 93400 * S - 60) & (Y > (la0 - LAT0) * 110900 * S + 60) & (Y < (la1 - LAT0) * 110900 * S - 60); Z = np.where(hole, Z - 60, Z)
        gy, gx = np.gradient(Z, Y[1, 0] - Y[0, 0], X[0, 1] - X[0, 0]); grid('ranges', X, Y, Z, range_mat(), 'land', dict(steep=np.hypot(gx, gy), high=H), keep=~((X > (lo0 - LON0) * 93400 * S + 160) & (X < (lo1 - LON0) * 93400 * S - 160) & (Y > (la0 - LAT0) * 110900 * S + 160) & (Y < (la1 - LAT0) * 110900 * S - 160)))


def _a(n, name): a = n('Attribute'); a.attribute_name = name; return a.outputs['Fac']
def land_mat():
    """Forest floor on the gentle ground, layered grey-tan rock where it is steep, trodden earth by the trail; the lamps' light lies in 'pool'."""
    m = mats.principled('land', (.1, .1, .06), .95); n = M.NT(m); P = n('NewGeometry').outputs['Position']; n.p.inputs['Specular IOR Level'].default_value = .1
    def tex(tid, sc, kind='Color'): t = n('TexImage'); t.image = bpy.data.images.load(os.path.join(mats.TEX, tid, '%s_2K-JPG_%s.jpg' % (tid, kind)), check_existing=True); t.projection = 'BOX'; t.projection_blend = .3; mp = n('Mapping', Vector=P); mp.inputs['Scale'].default_value = (sc,) * 3; n.l(mp.outputs[0], t.inputs['Vector']); return t.outputs['Color']
    big = n('TexNoise', Scale=.018, Detail=6., Vector=P).outputs[0]; mid = n('TexNoise', Scale=.13, Detail=6., Roughness=.6, Vector=P).outputs[0]; fine = n('TexNoise', Scale=1.3, Detail=5., Vector=P).outputs[0]
    g1 = n.mix(n.rng(mid, .35, .65), (.050, .075, .022), (.115, .125, .040)); g1 = n.mix(n.m('MULTIPLY', n.rng(big, .45, .65), .6), g1, (.200, .165, .070)); g1 = n.mix(n.rng(fine, .3, .7, 0., .5), g1, (.035, .045, .016)); g1 = n.mix(.35, g1, n.mix(1., tex('Ground054', .11), (.55, .60, .30), 'MULTIPLY'))
    rk = n.mix(1., tex('Rock030', .045), (1.05, .93, .78), 'MULTIPLY'); mz = n('Mapping', Vector=P); mz.inputs['Scale'].default_value = (.03, .03, .42); st = n('TexNoise', Scale=1., Detail=5., Vector=mz.outputs[0]).outputs[0]; rk = n.mix(n.rng(st, .40, .62, 0., .55), rk, (.10, .085, .070))
    f = n.rng(n.m('ADD', _a(n, 'steep'), n.m('MULTIPLY', n.m('SUBTRACT', mid, .5), .9)), .72, 1.02); c = n.mix(f, g1, rk); c = n.mix(n.m('MULTIPLY', _a(n, 'worn'), n.rng(fine, .2, .7, .5, .95)), c, (.26, .20, .135)); n.l(c, n.p.inputs['Base Color'])
    h = n.m('ADD', n.m('MULTIPLY', mid, .8), n.m('MULTIPLY', fine, .22)); n.l(n.bump(h, .8, 1.1), n.p.inputs['Normal']); pool(n, c); return m
def range_mat():
    m = mats.principled('ranges', (.1, .1, .09), 1.); n = M.NT(m); P = n('NewGeometry').outputs['Position']; n.p.inputs['Specular IOR Level'].default_value = .05; a = n('TexNoise', Scale=.0035, Detail=9., Roughness=.62, Vector=P).outputs[0]
    sn = n.rng(n.m('ADD', _a(n, 'high'), n.m('MULTIPLY', n.m('SUBTRACT', a, .5), 2200.)), 2350., 2750.); sn = n.m('MULTIPLY', sn, n.rng(_a(n, 'steep'), .75, 1.35, 1., .25)); n.l(n.mix(sn, n.mix(n.rng(a, .35, .65), (.035, .055, .030), (.115, .100, .075)), (.80, .84, .92)), n.p.inputs['Base Color']); n.l(n.bump(a, .6, 60.), n.p.inputs['Normal']); return m
LAMPK = []
def pool(n, col, k=1.):
    """Lamp light painted on a surface from its 'pool' attribute: no real lights, no popping. Its strength is Air.lamps."""
    v = n('Group'); v.node_tree = air_group(); e = n.mix(1., col, (1., .62, .28), 'MULTIPLY'); n.l(e, n.p.inputs['Emission Color']); n.l(n.m('MULTIPLY', n.m('MULTIPLY', _a(n, 'pool'), v.outputs['lamps']), 3.2 * k), n.p.inputs['Emission Strength'])


# ------------------------------------------------------------------ air and sky
_AG = None
def air_group():
    """One node group shared by every material: how much haze lies between the eye and a point, its colour (warmer towards the sun), and the lamps' level."""
    global _AG
    if _AG: return _AG
    if bpy.data.node_groups.get('air'): _AG = bpy.data.node_groups['air']; return _AG          # a saved world brings its own
    t = _AG = bpy.data.node_groups.new('air', 'ShaderNodeTree')
    for nm, ty in (('fac', 'NodeSocketFloat'), ('col', 'NodeSocketColor'), ('lamps', 'NodeSocketFloat')): t.interface.new_socket(nm, in_out='OUTPUT', socket_type=ty)
    o = t.nodes.new('NodeGroupOutput'); n = M.NT(t)
    def val(nm, v): x = n('Value'); x.name = nm; x.outputs[0].default_value = v; return x.outputs[0]
    def rgb(nm, c): x = n('RGB'); x.name = nm; x.outputs[0].default_value = (*c, 1); return x.outputs[0]
    cd = n('CameraData'); P = n('NewGeometry'); z = n('SeparateXYZ', Vector=P.outputs['Position']).outputs[2]; low = n.m('ADD', .55, n.m('MULTIPLY', n.m('EXPONENT', n.m('DIVIDE', z, -170.)), .75)); d = n.m('DIVIDE', n.m('MULTIPLY', cd.outputs['View Distance'], low), val('dist', 900.))
    f = n.m('MULTIPLY', n.m('SUBTRACT', 1., n.m('EXPONENT', n.m('MULTIPLY', d, -1.))), val('max', .93)); I = n('VectorMath', dict(operation='DOT_PRODUCT')); n.l(P.outputs['Incoming'], I.inputs[0]); sd = n('CombineXYZ'); sd.name = 'sundir'; n.l(sd.outputs[0], I.inputs[1])
    w = n.m('POWER', n.m('MAXIMUM', n.m('MULTIPLY', I.outputs['Value'], -1.), 0.), 5.); n.l(f, o.inputs[0]); n.l(n.mix(w, rgb('haze', (.5, .6, .7)), rgb('glow', (1, .6, .3))), o.inputs[1]); n.l(val('lamps', 0.), o.inputs[2]); return t
def breathe_all(skip=()):
    """Put the air in front of every material's surface. Call once, when the world is built."""
    for m in bpy.data.materials:
        if not m.use_nodes or m.name.split('.')[0] in skip or m.get('aired'): continue
        o = next((x for x in m.node_tree.nodes if x.type == 'OUTPUT_MATERIAL'), None)
        if not o or not o.inputs['Surface'].links: continue
        n = M.NT(m); src = o.inputs['Surface'].links[0].from_socket; g = n('Group'); g.node_tree = air_group(); e = n('Emission'); n.l(g.outputs['col'], e.inputs[0]); x = n('MixShader'); n.l(g.outputs['fac'], x.inputs[0]); n.l(src, x.inputs[1]); n.l(e.outputs[0], x.inputs[2]); n.l(x.outputs[0], o.inputs['Surface']); m['aired'] = 1


class Light:
    """The light of the whole reel in one table. rows: (t, dict(az, el, sun, suncol, zen, hor, glow, haze, dist, stars, lamps, ev, sky, cloud)); eased between rows."""
    KEYS = dict(az=1, el=1, sun=1, suncol=3, zen=3, hor=3, glow=3, haze=3, dist=1, stars=1, lamps=1, ev=1, sky=1, cloud=3)
    def __init__(s, rows): s.t = np.array([r[0] for r in rows], float); s.v = {k: np.array([np.atleast_1d(r[1][k]) for r in rows], float) for k in s.KEYS}
    def get(s, k, t): return np.array([np.interp(t, s.t, s.v[k][:, i]) for i in range(s.v[k].shape[1])])
    @staticmethod
    def build():
        w = bpy.data.worlds.new('sky'); core.sc.world = w; w.use_nodes = True; n = M.NT(w); bg = w.node_tree.nodes['Background']; bg.name = 'bg'
        def val(nm, v): x = n('Value'); x.name = nm; x.outputs[0].default_value = v; return x.outputs[0]
        def rgb(nm, c): x = n('RGB'); x.name = nm; x.outputs[0].default_value = (*c, 1); return x.outputs[0]
        G = n('VectorMath', dict(operation='NORMALIZE')); n.l(n('TexCoord').outputs['Generated'], G.inputs[0]); G = G.outputs[0]; z = n('SeparateXYZ', Vector=G); u = n.m('MAXIMUM', z.outputs[2], 0.); h = n.m('POWER', n.m('SUBTRACT', 1., u), 5.); c = n.mix(h, rgb('zen', (.1, .2, .5)), rgb('hor', (.6, .7, .8)))
        dt = n('VectorMath', dict(operation='DOT_PRODUCT')); n.l(G, dt.inputs[0]); sd = n('CombineXYZ'); sd.name = 'sundir'; n.l(sd.outputs[0], dt.inputs[1]); q = n.m('MAXIMUM', dt.outputs['Value'], 0.); gl = rgb('glow', (1, .6, .3))
        c = n.mix(n.m('MULTIPLY', n.m('POWER', q, 7.), n.m('ADD', .15, n.m('MULTIPLY', h, .75))), c, gl); add = lambda a, f, b: n.mix(1., a, n.mix(f, (0, 0, 0), b), 'ADD'); c = add(c, n.m('MULTIPLY', n.m('POWER', q, 900.), val('disc', 1.)), (4., 2.6, 1.3))
        # high thin cloud: noise on the plane above
        dv = n('VectorMath', dict(operation='DIVIDE')); n.l(G, dv.inputs[0]); cz = n('CombineXYZ'); [n.l(n.m('ADD', u, .13), cz.inputs[i]) for i in range(3)]; n.l(cz.outputs[0], dv.inputs[1]); mp = n('Mapping', Vector=dv.outputs[0]); mp.name = 'cloudmap'; mp.inputs['Scale'].default_value = (.55, .95, 0.)
        a = n('TexNoise', Scale=1.5, Detail=9., Roughness=.60, Distortion=.35, Vector=mp.outputs[0]).outputs[0]; k = n.m('MULTIPLY', n.rng(a, .50, .74), n.rng(z.outputs[2], .01, .16)); c = n.mix(n.m('MULTIPLY', k, .85), c, n.mix(n.m('MULTIPLY', n.m('POWER', q, 3.), .7), rgb('cloud', (.8, .8, .85)), gl))
        vo = n('TexVoronoi', Scale=120., Vector=G); wn = n('TexWhiteNoise'); n.l(vo.outputs['Position'], wn.inputs['Vector']); st = n.m('MULTIPLY', n.m('SUBTRACT', 1., n.m('MULTIPLY', vo.outputs['Distance'], 10.), clamp=True), n.m('POWER', wn.outputs['Value'], 6.)); c = add(c, n.m('MULTIPLY', st, n.m('MULTIPLY', val('stars', 0.), n.m('SUBTRACT', 1., k))), (5., 5.6, 6.6))
        n.l(c, bg.inputs[0]); L = bpy.data.lights.new('sun', 'SUN'); L.angle = math.radians(1.2); o = bpy.data.objects.new('sun', L); core.sc.collection.objects.link(o); o.rotation_mode = 'QUATERNION'
    def set(s, t, flash=0.):
        g = lambda k: s.get(k, t); N = core.sc.world.node_tree.nodes; A = air_group().nodes; az, el = math.radians(g('az')[0]), math.radians(g('el')[0]); d = V((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))      # az: a compass bearing, where the light comes from
        for x in (N, A):
            for i in range(3): x['sundir'].inputs[i].default_value = d[i]
            x['glow'].outputs[0].default_value = (*g('glow'), 1)
        for k in ('zen', 'hor', 'cloud'): N[k].outputs[0].default_value = (*g(k), 1)
        N['stars'].outputs[0].default_value = g('stars')[0]; N['disc'].outputs[0].default_value = float(np.clip(g('sun')[0] / 2, 0, 1)) if g('stars')[0] < .3 else 0.; N['bg'].inputs[1].default_value = g('sky')[0]; N['cloudmap'].inputs['Location'].default_value = (t * .006, t * .010, 0)
        A['haze'].outputs[0].default_value = (*g('haze'), 1); A['dist'].outputs[0].default_value = g('dist')[0]; A['lamps'].outputs[0].default_value = g('lamps')[0]; o = bpy.data.objects['sun']; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.data.energy = g('sun')[0]; o.data.color = g('suncol'); core.sc.view_settings.exposure = g('ev')[0] + flash; return d


# ------------------------------------------------------------------ the forest
def _leafmesh(name, blobs, trunk, nq, size, mat, bark, seed):
    """A tree of leaf cards: quads thrown on clumps, their normals turned outwards so each clump shades like a soft ball."""
    r = np.random.default_rng(seed); Vv, F, Nn, Mi, Hs = [], [], [], [], []; tot = sum(b[3] ** 2 for b in blobs)
    for x, y, z, R, sq in blobs:
        k = max(5, int(nq * R * R / tot)); d = r.normal(size=(k, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; d[:, 2] = np.where(d[:, 2] < -.35, -d[:, 2], d[:, 2]); c = np.array((x, y, z)) + d * R * (r.uniform(.62, 1.04, (k, 1))) * np.array((1, 1, sq)); w = r.normal(size=(k, 3)) * .75 + d; w /= np.linalg.norm(w, axis=1)[:, None]
        a = np.cross(w, r.normal(size=(k, 3))); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(w, a); e = size * r.uniform(.7, 1.35, (k, 1))
        for i in range(k): j = len(Vv); q = (c[i] - a[i] * e[i] - b[i] * e[i] * .55, c[i] + a[i] * e[i] * .3 - b[i] * e[i], c[i] + a[i] * e[i] + b[i] * e[i] * .5, c[i] - a[i] * e[i] * .3 + b[i] * e[i]); Vv += q; F.append((j, j + 1, j + 2, j + 3)); Nn += [d[i] * .85 + np.array((0, 0, .35))] * 4; Mi.append(0); Hs += [float(np.clip((c[i][2] - blobs[0][2]) / 9 + .5 + .3 * d[i][2], 0, 1))] * 4
    for (p, q, r0, r1) in trunk:
        p, q = np.array(p, float), np.array(q, float); j = len(Vv)
        for c, rr in ((p, r0), (q, r1)):
            for a in range(5): an = a * 2 * math.pi / 5; Vv.append(c + np.array((math.cos(an) * rr, math.sin(an) * rr, 0))); Nn.append(np.array((math.cos(an), math.sin(an), 0))); Hs.append(.3)
        for a in range(5): F.append((j + a, j + (a + 1) % 5, j + 5 + (a + 1) % 5, j + 5 + a)); Mi.append(1)
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in Vv], [], F); me.materials.append(mat); me.materials.append(bark); me.polygons.foreach_set('material_index', Mi); me.polygons.foreach_set('use_smooth', [True] * len(F)); attr(me, 'lh', np.array(Hs, np.float32)); me.update(); me.normals_split_custom_set_from_vertices([tuple(V(v).normalized()) for v in Nn]); return me
def leaf_mat(name, a, b, c):
    m = mats.principled(name, a, .75); n = M.NT(m); r = n('ObjectInfo').outputs['Random']; n.p.inputs['Specular IOR Level'].default_value = .12; h = _a(n, 'lh'); col = n.mix(r, a, b); col = n.mix(n.rng(n.m('FRACT', n.m('MULTIPLY', r, 7.13)), .86, .90), col, c); n.l(n.mix(h, n.mix(1., col, (.42, .46, .50), 'MULTIPLY'), n.mix(1., col, (1.35, 1.28, .95), 'MULTIPLY')), n.p.inputs['Base Color']); n.p.inputs['Subsurface Weight'].default_value = 0; return m
def protos():
    """Chir pine, two broad trees, a bush: rich (~900 / 700 quads) and cheap (~70)."""
    bark = mats.principled('bark', (.085, .055, .036), .95); pn = leaf_mat('needles', (.028, .062, .026), (.052, .092, .032), (.085, .100, .035)); bl = leaf_mat('leaves', (.045, .085, .022), (.095, .130, .034), (.210, .155, .035)); out = {}; rnd = random.Random(4)
    pine = [(rnd.uniform(-.3, .3), rnd.uniform(-.3, .3), 3.4 + i * 1.15, 1.75 - i * .20 + rnd.uniform(-.1, .1), .62) for i in range(7)]; pine += [(math.cos(a) * 1.25, math.sin(a) * 1.25, 3.2 + (a % 2.), .85, .6) for a in (0., 1.3, 2.7, 4.1, 5.3)]
    b1 = [(0, 0, 4.6, 2.3, .85), (1.7, .4, 4.0, 1.6, .8), (-1.5, .8, 4.2, 1.7, .8), (.2, -1.7, 3.9, 1.6, .8), (.3, 1.5, 5.4, 1.5, .8), (-.6, -.5, 6.0, 1.5, .8)]; b2 = [(0, 0, 3.4, 1.7, .9), (1.1, .5, 3.0, 1.2, .8), (-.9, -.7, 3.2, 1.3, .8), (.1, .2, 4.6, 1.2, .9)]; bu = [(0, 0, .6, .95, .7), (.8, .2, .5, .7, .7), (-.6, .5, .5, .7, .7)]
    for lod, q in (('hi', 1.), ('lo', .09)):
        c = bpy.data.collections.new('trees_' + lod); out[lod] = c
        for i, (nm, B, tr, nq, sz, mt) in enumerate((('a_pine', pine, [((0, 0, -1.), (0, 0, 9.5), .20, .05)], 900, .34, pn), ('b_tree', b1, [((0, 0, -1.), (0, 0, 4.6), .28, .14), ((0, 0, 2.2), (1.5, .4, 4.0), .13, .06), ((0, 0, 2.4), (-1.4, .7, 4.2), .13, .06)], 860, .36, bl), ('c_tree', b2, [((0, 0, -1.), (0, 0, 3.4), .17, .08)], 520, .33, bl), ('d_bush', bu, [], 180, .24, bl))):
            c.objects.link(bpy.data.objects.new(nm + '_' + lod, _leafmesh(nm + lod, B, tr if q == 1 else tr[:1], int(nq * q) + (12 if q < 1 else 0), sz * (1 if q == 1 else 2.9), mt, bark, 5 + i)))
    return out
def scatter_tree(coll):
    """Geometry nodes: put the i-th object of a collection on each point (attributes pi, rot, sc)."""
    t = bpy.data.node_groups.new('scatter_' + coll.name, 'GeometryNodeTree'); t.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); t.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry'); N, L = t.nodes, t.links
    gi, go = N.new('NodeGroupInput'), N.new('NodeGroupOutput'); ci = N.new('GeometryNodeCollectionInfo'); ci.inputs[0].default_value = coll; ci.inputs[1].default_value = True; ci.inputs[2].default_value = True; ip = N.new('GeometryNodeInstanceOnPoints')
    def at(nm, ty): a = N.new('GeometryNodeInputNamedAttribute'); a.data_type = ty; a.inputs[0].default_value = nm; return a.outputs[0]
    e = N.new('FunctionNodeEulerToRotation'); L.new(at('rot', 'FLOAT_VECTOR'), e.inputs[0]); L.new(gi.outputs[0], ip.inputs['Points']); L.new(ci.outputs[0], ip.inputs['Instance']); ip.inputs['Pick Instance'].default_value = True; L.new(at('pi', 'INT'), ip.inputs['Instance Index']); L.new(e.outputs[0], ip.inputs['Rotation']); L.new(at('sc', 'FLOAT'), ip.inputs['Scale']); L.new(ip.outputs[0], go.inputs[0]); return t
def points(name, P, pi, rot, sc, tree, g):
    me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', np.asarray(P, np.float32).ravel())
    for k, ty, v in (('pi', 'INT', np.asarray(pi, np.int32)), ('sc', 'FLOAT', np.asarray(sc, np.float32))): me.attributes.new(k, ty, 'POINT').data.foreach_set('value', v)
    me.attributes.new('rot', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.asarray(rot, np.float32).ravel()); return points_obj(name, me, tree, g)
def points_obj(name, me, tree, g): o = bpy.data.objects.new(name, me); link(o, g); md = o.modifiers.new('s', 'NODES'); md.node_group = tree; return o
TILE = 110.
def forest(W, n=90000, seed=7, clear=()):
    r = np.random.default_rng(seed); x0, x1, y0, y1 = W.BOX; x, y = r.uniform(x0 + 5, x1 - 6, n * 3), r.uniform(y0 + 5, y1 - 6, n * 3); dens = .52 + .85 * fbm(x * .011, y * .011, 4, 31); st = W.STEP; I, J = ((x - x0) / st).astype(int), ((y - y0) / st).astype(int); D = W.D[J, I]; sl = W.slope[J, I]
    ok = (r.uniform(size=len(x)) < dens) & (D > 5.4) & (sl < 1.05 + .2 * r.uniform(size=len(x)))
    for cx, cy, R in clear: ok &= np.hypot(x - cx, y - cy) > R
    x, y, D, sl = x[ok][:n], y[ok][:n], D[ok][:n], sl[ok][:n]; z = W.h(x, y) - .15; q = r.uniform(size=len(x)) + .5 * (fbm(x * .006, y * .006, 3, 77)); high = ss((z - 90) / 160); pi = np.where(q < .22 + .45 * high, 0, np.where(q < .62 + .2 * high, 1, np.where(q < .88, 2, 3))); pi = np.where((D < 8) & (pi < 2), 2, pi); sc = r.uniform(.72, 1.35, len(x)) * np.where(sl > .8, .75, 1.); rot = np.c_[r.uniform(-.06, .06, (len(x), 2)), r.uniform(0, 6.28, len(x))]
    c = protos(); th, tl = scatter_tree(c['hi']), scatter_tree(c['lo']); tx, ty = ((x - x0) // TILE).astype(int), ((y - y0) // TILE).astype(int); k = 0
    for a in range(tx.max() + 1):
        for b in range(ty.max() + 1):
            m = (tx == a) & (ty == b)
            if m.sum() < 3: continue
            o = points('tileH_%d_%d' % (a, b), np.c_[x, y, z][m], pi[m], rot[m], sc[m], th, 'forest'); p = points_obj('tileL_%d_%d' % (a, b), o.data, tl, 'forest'); k += 1
            for q in (o, p): q['c'] = (x0 + (a + .5) * TILE, y0 + (b + .5) * TILE, float(z[m].mean()))
    print('forest', len(x), 'trees in', k, 'tiles'); return len(x)
def lod(cam, near=150., far=1500., look=None):
    """Per frame: rich trees near the camera, cheap ones beyond, none behind it."""
    if 'forest' not in core.COLL: core.COLL['forest'] = bpy.data.collections['forest']
    for o in core.COLL['forest'].objects:
        c = o['c']; dx, dy, dz = c[0] - cam[0], c[1] - cam[1], c[2] - cam[2]; d = math.sqrt(dx * dx + dy * dy + dz * dz); hi = o.name[4] == 'H'; on = d < far and (hi == (d < near))
        if on and look is not None and d > 150: on = (dx * look[0] + dy * look[1] + dz * look[2]) / d > .35
        if o.hide_render == on: o.hide_render = not on; o.hide_viewport = not on


# ------------------------------------------------------------------ the trail itself
def trail_mesh(W, lamps, step=1.0, skip=(), end=0):
    """Paving with a kerb, a low wall and a painted rail on the side of the drop. skip: [(u0, u1)] without a rail."""
    if end: import copy; W = copy.copy(W); W.n -= end; [setattr(W, k, getattr(W, k)[:W.n]) for k in ('T', 'tan', 'side', 'down')]
    n = W.n; u = np.arange(0, n); H = W.HALF; dn = blur(W.down, 5.); Lp = np.array(lamps); off = np.array((-H - .25, -H, -H * .5, 0, H * .5, H, H + .25)); hz = np.array((-.5, .06, .09, .10, .09, .06, -.5)); P = W.T[:, None, :2] + W.side[:, None] * off[None, :, None]; Z = W.T[:, 2:3] + hz[None]; pool_ = np.zeros(P.shape[:2])
    for a in Lp: i = int(a[3]); w = np.s_[max(0, i - 14):i + 14]; pool_[w] = np.maximum(pool_[w], np.exp(-((P[w][..., 0] - a[0]) ** 2 + (P[w][..., 1] - a[1]) ** 2) / 26.))
    m = mats.principled('paving', (.4, .34, .27), .85); q = M.NT(m); at = q('Attribute'); at.attribute_name = 'puv'; mp = q('Mapping', Vector=at.outputs['Vector']); br = q('TexBrick', dict(offset=.5), Vector=at.outputs['Vector'], Scale=1., **{'Mortar Size': .022, 'Brick Width': 1.0, 'Row Height': .62, 'Bias': 0.}); br.inputs['Color1'].default_value = (.46, .385, .30, 1); br.inputs['Color2'].default_value = (.325, .270, .215, 1); br.inputs['Mortar'].default_value = (.12, .10, .085, 1)
    z = q('TexNoise', Scale=.55, Detail=7., Vector=at.outputs['Vector']).outputs[0]; c = q.mix(q.rng(z, .35, .7, 0., .55), br.outputs['Color'], (.23, .195, .16)); q.l(c, q.p.inputs['Base Color']); q.l(q.bump(q.m('ADD', br.outputs['Fac'], q.m('MULTIPLY', z, -.6)), .5, -.05), q.p.inputs['Normal']); pool(q, c)
    o = grid('trail', P[..., 0].T, P[..., 1].T, Z.T, m, 'land', dict(pool=pool_.T), flip=True); a = o.data.attributes.new('puv', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.stack([np.broadcast_to(off[None], P.shape[:2]) + 10, np.broadcast_to(u[:, None], P.shape[:2]), 0 * P[..., 0]], -1).transpose(1, 0, 2).astype(np.float32).ravel())
    keep = np.ones(n, bool)
    for a_, b_ in skip: keep[int(a_):int(b_)] = False
    wall = mats.principled('kerbwall', (.50, .43, .35), .9); rail = mats.principled('rail', (.80, .47, .05), .5); e = W.T[:, :2] + W.side * (dn * (H + .55))[:, None]; z0 = W.T[:, 2]
    def strip(nm, half, lo, hi, mat):
        X = np.stack([e[:, 0] + W.side[:, 0] * k for k in (-half, -half, half, half, -half)]); Y = np.stack([e[:, 1] + W.side[:, 1] * k for k in (-half, -half, half, half, -half)]); Z_ = np.stack([z0 + k for k in (lo, hi, hi, lo, lo)]); s_ = grid(nm, X, Y, Z_, mat, 'land', keep=np.broadcast_to(keep, X.shape)); s_.data.polygons.foreach_set('use_smooth', [False] * len(s_.data.polygons)); return s_
    strip('wall', .20, -1.6, .42, wall); strip('rail1', .035, 1.02, 1.09, rail); strip('rail2', .03, .72, .77, rail); Vv, F = [], []
    for i in range(0, n, 3):
        if not keep[i]: continue
        for a_, b_, c_ in (((0, 1, 5, 4), 0, 0), ((1, 3, 7, 5), 0, 0), ((3, 2, 6, 7), 0, 0), ((2, 0, 4, 6), 0, 0)): F.append(tuple(len(Vv) + k for k in a_))
        Vv += [(e[i, 0] + x * .04, e[i, 1] + y * .04, z0[i] + h) for h in (.4, 1.09) for y in (-1, 1) for x in (-1, 1)]
    me = bpy.data.meshes.new('posts'); me.from_pydata(Vv, [], F); me.materials.append(rail); link(bpy.data.objects.new('posts', me), 'land')
def lamp_spots(W, gap=15., skip=()):
    """[(x, y, z, u)] of the lamp posts, on the hill side of the trail."""
    out = []; dn = blur(W.down, 5.)
    for u in np.arange(6, W.n - 3, gap):
        i = int(u)
        if any(a < u < b for a, b in skip): continue
        k = -1 if dn[i] > 0 else 1; p = W.T[i, :2] + W.side[i] * k * (W.HALF + .35); out.append((p[0], p[1], W.T[i, 2], u))
    return out


# ------------------------------------------------------------------ the camera
class Flight:
    """Knots (t, pos, target, lens) -> a path. Speeds between knots ease by themselves: put knots close in space to glide, far apart to rush."""
    def __init__(s, knots, W=None, fps=24, end=None, sig=3.2, bank=.9, floor=1.3, free=()):
        k = sorted(knots, key=lambda a: a[0]); t = np.array([a[0] for a in k], float); s.fps = fps; end = end or t[-1]; q = np.arange(-12, int(end * fps) + 24) / fps; s.q0 = q[0]; C = [np.array([a[1] for a in k], float), np.array([a[2] for a in k], float), np.array([[a[3]] for a in k], float)]; P, A, L = [np.stack([s.herm(t, c[:, i], q) for i in range(c.shape[1])], -1) for c in C]
        P, A = blur(P, sig), blur(A, sig * 1.25); s.L = blur(L, sig)[:, 0]
        if W is not None:
            g = W.h(P[:, 0], P[:, 1]) + floor; hold = np.array([any(a <= x < b for a, b in free) for x in q]); lift = np.where(hold, 0, np.maximum(0, g - P[:, 2])); P[:, 2] += np.maximum(lift, blur(lift, 5.))
        s.P, s.A = P, A; v = np.gradient(P, axis=0) * fps; ac = np.gradient(blur(v, 5.), axis=0) * fps; f = A - P; f /= np.linalg.norm(f, axis=1)[:, None]; rt = np.c_[f[:, 1], -f[:, 0]]; rt /= np.maximum(np.linalg.norm(rt, axis=1), 1e-3)[:, None]; s.roll = np.clip(blur((ac[:, :2] * rt).sum(1) * .0035 * bank, 6.), -.34, .34); s.v = v
    @staticmethod
    def herm(t, y, q):
        d = np.diff(y) / np.diff(t); m = np.zeros(len(y)); w0, w1 = np.diff(t)[1:], np.diff(t)[:-1]; m[1:-1] = (d[:-1] * w0 + d[1:] * w1) / (w0 + w1); m[0], m[-1] = 0, 0; same = np.sign(d[:-1]) != np.sign(d[1:]); lim = 2.2 * np.minimum(np.abs(d[:-1]), np.abs(d[1:])); m[1:-1] = np.where(same, m[1:-1] * .35, np.clip(m[1:-1], -lim - 1e-9, lim + 1e-9))
        q = np.clip(q, t[0], t[-1]); i = np.clip(np.searchsorted(t, q, 'right') - 1, 0, len(t) - 2); h = t[i + 1] - t[i]; u = (q - t[i]) / h; return y[i] * (2 * u ** 3 - 3 * u ** 2 + 1) + m[i] * h * (u ** 3 - 2 * u ** 2 + u) + y[i + 1] * (3 * u ** 2 - 2 * u ** 3) + m[i + 1] * h * (u ** 3 - u ** 2)
    def at(s, t): i = (t - s.q0) * s.fps; k = lambda a: np.array([np.interp(i, np.arange(len(a)), a[:, j]) for j in range(a.shape[1])]); return k(s.P), k(s.A), float(np.interp(i, np.arange(len(s.L)), s.L)), float(np.interp(i, np.arange(len(s.roll)), s.roll))
    def put(s, cam, t, shake=0.):
        P, A, L, r = s.at(t); f = V(A - P).normalized(); q = f.to_track_quat('-Z', 'Y'); q = q @ Matrix.Rotation(-r, 3, 'Z').to_quaternion()
        if shake: a = math.sin(t * 71) * shake; q = q @ Matrix.Rotation(a, 3, 'X').to_quaternion() @ Matrix.Rotation(math.sin(t * 57 + 2) * shake, 3, 'Y').to_quaternion()
        cam.location = P; cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = q; cam.data.lens = L; return P, f


# ------------------------------------------------------------------ things that glow, drawn as cards that face the eye
class Sprites:
    """n soft additive discs or columns, all moved from numpy every frame: put(P, size, col, cam, up=None). size (n,) or (n, 2); col is linear light."""
    def __init__(s, name, n, g='fx', power=2.2, core_=.35):
        s.n = n; me = bpy.data.meshes.new(name); me.from_pydata([(0, 0, 0)] * (4 * n), [], [(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3) for i in range(n)]); uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', np.tile(np.array((0, 0, 1, 0, 1, 1, 0, 1), np.float32), n)); me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); m = bpy.data.materials.get('sprite_%g_%g' % (power, core_)) or s.mat(power, core_); me.materials.append(m); s.o = bpy.data.objects.new(name, me); s.o.visible_shadow = False; link(s.o, g)
    @staticmethod
    def mat(power, core_):
        m = mats.principled('sprite_%g_%g' % (power, core_), (0, 0, 0)); n = M.NT(m); n.N.remove(n.p); uv = n('UVMap'); d = n('VectorMath', dict(operation='DISTANCE')); n.l(uv.outputs[0], d.inputs[0]); d.inputs[1].default_value = (.5, .5, 0); q = n.m('SUBTRACT', 1., n.m('MULTIPLY', d.outputs['Value'], 2.), clamp=True); f = n.m('ADD', n.m('POWER', q, power), n.m('MULTIPLY', n.m('POWER', q, 9.), core_ * 6)); a = n('Attribute'); a.attribute_name = 'col'; e = n('Emission'); n.l(a.outputs['Color'], e.inputs[0]); n.l(f, e.inputs[1]); t = n('BsdfTransparent'); x = n('AddShader'); n.l(e.outputs[0], x.inputs[0]); n.l(t.outputs[0], x.inputs[1]); n.l(x.outputs[0], n.out.inputs['Surface']); m.surface_render_method = 'BLENDED'; m['aired'] = 1; return m
    def put(s, P, size, col, cam, up=None):
        P = np.asarray(P, float).reshape(-1, 3); m = len(P); k = min(m, s.n); P = P[:k]; cut = lambda a: a[:k] if np.ndim(a) and len(a) == m else a; size, col, up = cut(size), cut(col), cut(up); X = np.zeros((s.n, 4, 3), np.float32); C = np.zeros((s.n, 4, 4), np.float32)
        if k:
            sz = np.broadcast_to(np.asarray(size, float).reshape(-1, 1) if np.ndim(size) < 2 else np.asarray(size, float), (len(P), 2 if np.ndim(size) > 1 else 1))[:k]; w, h = sz[:, :1], sz[:, -1:]; f = np.asarray(cam)[None] - P; f /= np.maximum(np.linalg.norm(f, axis=1), 1e-6)[:, None]; U = np.array((0, 0, 1.)); r = np.cross(U if up is None else np.asarray(up, float), f); r /= np.maximum(np.linalg.norm(r, axis=1), 1e-6)[:, None]; u = np.cross(f, r)
            X[:k] = np.stack([P - r * w - u * h, P + r * w - u * h, P + r * w + u * h, P - r * w + u * h], 1); C[:k, :, :3] = np.broadcast_to(np.asarray(col, float).reshape(-1, 3), (len(P), 3))[:k, None]; C[:k, :, 3] = 1
        s.o.data.vertices.foreach_set('co', X.ravel()); s.o.data.attributes['col'].data.foreach_set('color', C.ravel()); s.o.data.update(); s.o.hide_render = k == 0
def line_of_light(W, name='maaline', h=.55, w=.9, a=0, b=None):
    """A ribbon of gold over the trail; its head and tail are node values ('head', 'tail', 'k' of the material), in trail units."""
    b = b or W.n; T = W.T[a:b]; sd = W.side[a:b]; X = np.stack([T[:, 0] + sd[:, 0] * k * w for k in (-1, 0, 1)]); Y = np.stack([T[:, 1] + sd[:, 1] * k * w for k in (-1, 0, 1)]); Z = np.stack([T[:, 2] + h] * 3); m = mats.principled(name, (0, 0, 0)); n = M.NT(m); n.N.remove(n.p)
    def val(nm, v): x = n('Value'); x.name = nm; x.outputs[0].default_value = v; return x.outputs[0]
    u = _a(n, 'u'); hd, tl = val('head', 0.), val('tail', 0.); on = n.m('MULTIPLY', n.rng(n.m('SUBTRACT', hd, u), 0., 6.), n.rng(n.m('SUBTRACT', u, tl), 0., 60.)); hot = n.m('EXPONENT', n.m('DIVIDE', n.m('SUBTRACT', u, hd), 70.)); e = n('Emission'); e.inputs[0].default_value = (1., .62, .20, 1); n.l(n.m('MULTIPLY', n.m('MULTIPLY', on, n.m('ADD', .8, n.m('MULTIPLY', hot, 5.))), n.m('MULTIPLY', val('k', 1.), n.m('POWER', _a(n, 'mid'), 1.5))), e.inputs[1]); t = n('BsdfTransparent'); x = n('AddShader'); n.l(e.outputs[0], x.inputs[0]); n.l(t.outputs[0], x.inputs[1]); n.l(x.outputs[0], n.out.inputs['Surface']); m.surface_render_method = 'BLENDED'; m['aired'] = 1
    o = grid(name, X, Y, Z, m, 'fx', dict(u=np.stack([np.arange(a, b)] * 3), mid=np.stack([0 * T[:, 0], 0 * T[:, 0] + 1, 0 * T[:, 0]]))); o.visible_shadow = False; return o
def set_line(o, head, tail=0., k=1.):
    N = o.data.materials[0].node_tree.nodes; N['head'].outputs[0].default_value = head; N['tail'].outputs[0].default_value = tail; N['k'].outputs[0].default_value = k; o.hide_render = bool(k <= 0)


# ------------------------------------------------------------------ hill-town building
def lampglow(name, col=(1., .62, .26), k=5., day=(.05, .06, .07)):
    """Glass by day, a lit window by night (follows Air.lamps)."""
    m = mats.principled(name, day, .25); n = M.NT(m); v = n('Group'); v.node_tree = air_group(); n.p.inputs['Emission Color'].default_value = (*col, 1); n.l(n.m('MULTIPLY', v.outputs['lamps'], k), n.p.inputs['Emission Strength']); return m
_PAL = None
def pal():
    global _PAL
    if _PAL: return _PAL
    p = mats.principled; q = _PAL = {}
    def paint(nm, c, rough=.85):
        m = p(nm, c, rough); n = M.NT(m); P = n('NewGeometry').outputs['Position']; mz = n('Mapping', Vector=P); mz.inputs['Scale'].default_value = (.8, .8, .16); z = n('TexNoise', Scale=1.2, Detail=6., Vector=mz.outputs[0]).outputs[0]; col = n.mix(n.rng(z, .42, .72, 0., .55), c, tuple(x * .55 for x in c)); n.l(col, n.p.inputs['Base Color']); v = n('Group'); v.node_tree = air_group(); n.l(n.mix(1., col, (1., .66, .36), 'MULTIPLY'), n.p.inputs['Emission Color']); n.l(n.m('MULTIPLY', v.outputs['lamps'], .20), n.p.inputs['Emission Strength']); return m          # lamplit by night
    for i, c in enumerate(((.74, .66, .50), (.70, .68, .64), (.66, .40, .30), (.36, .50, .60), (.76, .56, .20), (.42, .58, .42))): q['wall%d' % i] = paint('wall%d' % i, c)
    q['slab'] = paint('slab', (.50, .46, .41)); q['red'] = paint('tinred', (.50, .055, .035), .55); q['blue'] = paint('tinblue', (.06, .19, .36), .55); q['green'] = paint('tingreen', (.06, .27, .16), .55); q['dark'] = p('glassdark', (.03, .035, .04), .2); q['glow'] = lampglow('glasslit'); q['tank'] = p('tank', (.012, .012, .013), .45); q['cloth'] = p('chunri', (.66, .012, .022), .7); q['gold'] = p('ygold', (.86, .55, .14), .36, .85); q['zari'] = p('zari', (.95, .62, .12), .5); q['stone'] = paint('ystone', (.42, .36, .30)); q['marble'] = paint('ymarble', (.86, .83, .78), .5); q['wood'] = p('ywood', (.16, .085, .045), .8); q['saffron'] = p('ysaffron', (.92, .30, .03), .75); q['white'] = p('ywhite', (.85, .85, .85), .7); q['black'] = p('yblack', (0, 0, 0), 1.); q['black'].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0; q['black']['aired'] = 1
    return q
MARI = [(0, .01), (.085, 0), (.135, .035), (.145, .07), (.115, .115), (.06, .14), (0, .125)]          # a marigold head
class Kit:
    """Boxes, lathes and sheets by material key, joined into one mesh."""
    BV = np.array([(x, y, z) for z in (-.5, .5) for y in (-.5, .5) for x in (-.5, .5)]); BF = ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6))
    def __init__(s): s.P, s.Q, s.K, s.S, s.n = [], [], [], [], 0; s.keys = list(pal())
    def add(s, key, v, f, smooth=False): v = np.asarray(v, float); s.P.append(v); s.Q += [tuple(s.n + i for i in q) for q in f]; s.K += [s.keys.index(key)] * len(f); s.S += [smooth] * len(f); s.n += len(v)
    def box(s, key, c, d, rz=0., rx=0.):
        v = s.BV * np.array(d, float)
        if rx: a, b = math.cos(rx), math.sin(rx); v = np.c_[v[:, 0], v[:, 1] * a - v[:, 2] * b, v[:, 1] * b + v[:, 2] * a]
        if rz: a, b = math.cos(rz), math.sin(rz); v = np.c_[v[:, 0] * a - v[:, 1] * b, v[:, 0] * b + v[:, 1] * a, v[:, 2]]
        s.add(key, v + np.array(c, float), s.BF)
    def turn(s, key, prof, at, segs=14, rib=None, smooth=True):
        a = np.linspace(0, 2 * math.pi, segs, endpoint=False); R = np.array([p[0] for p in prof])[:, None]; Z = np.array([p[1] for p in prof])[:, None]; w = 1 + (rib[1] * np.cos(rib[0] * a) if rib else 0 * a); v = np.stack([R * w * np.cos(a), R * w * np.sin(a), Z + 0 * a], -1).reshape(-1, 3) + np.array(at, float); k = len(prof); s.add(key, v, [(i * segs + j, i * segs + (j + 1) % segs, (i + 1) * segs + (j + 1) % segs, (i + 1) * segs + j) for i in range(k - 1) for j in range(segs)], smooth)
    def spire(s, key, at, w, h, trim='gold', n=16):
        """A curved north Indian shikhara with its ribbed disc and pot."""
        from .dwarka import ratha
        o = ratha() * w; pr = []
        for i in range(n): u = i / n; q = 1 - .70 * u ** 1.75; dz = h / n; pr += [(q, u * h), (q, u * h + dz * .7), (q * .95, u * h + dz * .75), (q * .95, u * h + dz * .98)]
        m = len(o); v = np.concatenate([np.c_[o * k, np.full(m, z)] for k, z in pr]) + np.array(at, float); s.add(key, v, [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(len(pr) - 1) for j in range(m)]); t = w * .32; z = at[2] + h; s.turn(trim, [(0, 0), (t, .01), (t * 1.4, w * .1), (t * 1.4, w * .16), (t, w * .26), (0, w * .27)], (at[0], at[1], z), 36, (12, .07)); g = w * .22; s.turn('gold', [(0, 0), (.5 * g, .1 * g), (.3 * g, .22 * g), (.8 * g, .9 * g), (.24 * g, 1.45 * g), (.4 * g, 1.6 * g), (.1 * g, 2.3 * g), (0, 2.9 * g)], (at[0], at[1], z + w * .24), 16)
    def flag(s, at, h=4., key='cloth', w=1.3): s.box('wood', (at[0], at[1], at[2] + h / 2), (.07, .07, h)); z = at[2] + h; s.add(key, [(at[0], at[1], z), (at[0], at[1], z - .8), (at[0] + w, at[1] + .15, z - .35)], [(0, 1, 2), (2, 1, 0)])
    def mesh(s, name): me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(s.P).tolist(), [], s.Q); [me.materials.append(m) for m in pal().values()]; me.polygons.foreach_set('material_index', s.K); me.polygons.foreach_set('use_smooth', s.S); me.update(); return me
    def obj(s, name, g, loc=(0, 0, 0), yaw=0., k=1.): return put_mesh(name, s.mesh(name), g, loc, yaw, k)
def put_mesh(name, me, g, loc, yaw=0., k=1.): o = bpy.data.objects.new(name, me); link(o, g); o.location = loc; o.rotation_euler = (0, 0, yaw); o.scale = (k,) * 3; return o
def house(seed, floors=None, w=None, d=None, wall=None, lit=.45, foot=6.):
    """A painted concrete hill-town house: slabs, framed windows (some lit at night), balconies, a tin or flat roof with a black water tank. Front to -Y."""
    r = random.Random(seed); k = Kit(); fl = floors or r.choice((2, 3, 3, 4, 5)); w = w or r.uniform(7, 11); d = d or r.uniform(7, 9.5); H = 3.; wl = wall or 'wall%d' % r.choice((0, 0, 1, 1, 2, 3, 4, 5)); tr = r.choice(('white', 'slab', 'red', 'blue', 'green')); k.box('stone', (0, 0, -foot / 2), (w + .2, d + .2, foot))
    for f in range(fl):
        z = f * H; k.box(wl, (0, 0, z + H / 2), (w, d, H)); k.box('slab', (0, 0, z + H), (w + .7, d + .7, .22))
        for sx, sy, L in ((0, -1, w), (0, 1, w), (-1, 0, d), (1, 0, d)):
            n = max(2, int(L / 2.5))
            for i in range(n):
                o = (i + .5) / n * L - L / 2; g = 'glow' if r.random() < lit else 'dark'; c = (o, sy * d / 2, z + 1.65) if sy else (sx * w / 2, o, z + 1.65); dd = lambda a, b: (a, .10, b) if sy else (.10, a, b); k.box(tr, c, dd(1.35, 1.65)); k.box(g, (c[0] + sx * .05, c[1] + sy * .05, c[2]), dd(1.08, 1.38)); k.box(tr, (c[0] + sx * .07, c[1] + sy * .07, c[2]), dd(.07, 1.38))
        if f: k.box('slab', (0, -d / 2 - .6, z + .1), (w * .8, 1.3, .16)); [k.box(tr, (0, -d / 2 - 1.2, z + q), (w * .8, .05, .06)) for q in (.55, 1.05)]; [k.box(tr, ((i / 6 - .5) * w * .8, -d / 2 - 1.2, z + .6), (.05, .05, 1.)) for i in range(7)]
    z = fl * H
    if r.random() < .45:
        t = r.choice(('red', 'blue', 'green', 'red')); a = .42; hh = d / 2 + .5; [k.box(t, (0, s_ * hh / 2, z + .25 + hh / 2 * math.tan(a)), (w + 1., hh / math.cos(a) + .1, .10), 0, -s_ * a) for s_ in (-1, 1)]; [k.add(wl, [(s_ * w / 2, -d / 2, z), (s_ * w / 2, d / 2, z), (s_ * w / 2, 0, z + d / 2 * math.tan(a))], [(0, 1, 2), (2, 1, 0)]) for s_ in (-1, 1)]
    else:
        [k.box(wl, c, s_) for c, s_ in (((0, -d / 2, z + .5), (w, .18, .8)), ((0, d / 2, z + .5), (w, .18, .8)), ((-w / 2, 0, z + .5), (.18, d, .8)), ((w / 2, 0, z + .5), (.18, d, .8)))]; k.box(wl, (w * .25, d * .2, z + 1.3), (2.6, 2.8, 2.6)); k.box('slab', (w * .25, d * .2, z + 2.65), (3., 3.2, .15)); k.turn('tank', [(0, 0), (.62, 0), (.62, .25), (.66, .3), (.62, .35), (.62, .7), (.66, .75), (.62, .8), (.62, 1.1), (.3, 1.32), (.3, 1.42), (0, 1.42)], (-w * .27, d * .2, z + .5), 14)
        if r.random() < .5: k.flag((w * .25, d * .2, z + 2.7), 2.6, 'cloth')
    return k
def shop(seed):
    """A bazaar stall, 3.6 m of frontage to -Y: a counter of offerings, red chunris with gold borders, a striped awning, a board."""
    r = random.Random(seed); k = Kit(); w = 3.6; c1, c2 = r.choice((('red', 'white'), ('blue', 'white'), ('saffron', 'white'), ('green', 'white'), ('red', 'zari'))); wl = 'wall%d' % r.randrange(6); k.box('stone', (0, .9, -1.6), (w, 4., 3.3)); k.box(wl, (0, 2.6, 2.2), (w, .2, 4.4)); [k.box(wl, (s_ * w / 2, 1.2, 2.2), (.16, 2.9, 4.4)) for s_ in (-1, 1)]; k.box(wl, (0, 1., 4.35), (w, 3., .2)); k.box('wood', (0, -.1, .5), (w - .3, .9, 1.)); k.box('glow', (0, 1.2, 3.3), (1.4, .1, .1)); n = 8
    for i in range(n): k.box(c1 if i % 2 else c2, ((i + .5) / n * w - w / 2, -1.05, 2.95), (w / n, 1.75, .05), 0, .36)
    for i in range(r.randrange(5, 9)): x = r.uniform(-w / 2 + .3, w / 2 - .3); h = r.uniform(.9, 1.5); y = r.uniform(-.35, .3); k.box('cloth' if r.random() < .8 else 'saffron', (x, y, 2.75 - h / 2), (.42, .03, h)); k.box('zari', (x, y - .005, 2.75 - h), (.43, .04, .09)); k.box('zari', (x, y - .005, 2.75 - h * .55), (.43, .035, .03))
    for i in range(12): x = -w / 2 + .35 + i % 6 * .55; k.turn(r.choice(('saffron', 'cloth', 'zari', 'gold', 'white', 'green')), [(.17, 0), (.19, .06), (.10, .20), (0, .24)], (x, -.28 + .36 * (i // 6), 1.), 8)
    k.box('red' if seed % 2 else 'blue', (0, -.32, 3.95), (w - .1, .1, .85)); k.box('zari', (0, -.34, 3.95), (w - .4, .1, .08)); return k
def boulder(name, size, mat, g, loc=(0, 0, 0), seed=1, sub=5, rough=.35, yaw=0., squash=None):
    """A craggy outcrop: an ico sphere pushed about by layered noise."""
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.); co = np.array([v.co[:] for v in bm.verts]); q = co * 1.7 + seed * 3.1; f = 1 + rough * (fbm(q[:, 0] + q[:, 2] * .7, q[:, 1] - q[:, 2] * .6, 5, seed) + .5 * np.abs(fbm(q[:, 1] * 2.3 + q[:, 2], q[:, 0] * 2.3 - q[:, 2] * 1.4, 4, seed + 9))); co = co * f[:, None] * np.array(size)
    for v, c in zip(bm.verts, co): v.co = c
    o = core.obj_from_bm(name, bm, mat, g, loc=loc, smooth=True); o.rotation_euler = (0, 0, yaw); return o
def rockmat(name='yrock', tint=(1., .90, .78), sc=.16, wet=.95):
    m = mats.pbr_mat(name, 'Rock030', sc, tint, wet, 1.2, var=.2); return m
def signboard(name, i, w, g, loc, yaw=0., img='assets/vaishno/signs.png', glow=.25):
    """Row i of the board image (Devanagari drawn by a browser: Blender's own text breaks conjuncts), w wide, facing -Y."""
    m = bpy.data.materials.get('signs')
    if not m: m = mats.principled('signs', (1, 1, 1), .6); n = M.NT(m); t = n('TexImage'); t.image = bpy.data.images.load(os.path.join(core.ROOT, img)); n.l(t.outputs[0], n.p.inputs['Base Color']); n.l(t.outputs[0], n.p.inputs['Emission Color']); v = n('Group'); v.node_tree = air_group(); n.l(n.m('ADD', .12, n.m('MULTIPLY', v.outputs['lamps'], 1.1)), n.p.inputs['Emission Strength'])
    h = w / 4; me = bpy.data.meshes.new(name); me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(name='UVMap'); a, b = 1 - (i + 1) / 4, 1 - i / 4; uv.data.foreach_set('uv', np.array((0, a, 1, a, 1, b, 0, b), np.float32)); me.materials.append(m); return put_mesh(name, me, g, loc, yaw)


# ------------------------------------------------------------------ the crowd
def people():
    """The meshes made by blender/yatra_people.py, by name."""
    for f in ('teenA', 'ladyA', 'uncleA', 'maa'):
        with bpy.data.libraries.load(os.path.join(core.ROOT, 'out/vd_bl/people_%s.blend' % f)) as (a, b): b.meshes = [m for m in a.meshes if m not in bpy.data.meshes]
        for m in b.meshes: m.use_fake_user = True          # kept in the saved world even while nobody wears them
WHO = ('teenA', 'teenB', 'ladyA', 'ladyB', 'uncleA', 'uncleB')
class Yatris:
    """Walkers on the trail: each has a place u(t), a lane, a pace and a phase; near ones take the finer mesh."""
    def __init__(s, W, n=420, seed=3, g='yatris', dense=()):
        r = random.Random(seed); s.W = W; s.F = []
        for i in range(n + sum(d[2] for d in dense)):
            if i < n: u = 20 + (i + r.random()) / n * (W.n - 40)
            else:
                q = i - n
                for a, b, k in dense:
                    if q < k: u = r.uniform(a, b); break
                    q -= k
            up = r.random() < .82; o = bpy.data.objects.new('yatri%d' % i, bpy.data.meshes['teenA_w0']); link(o, g); o.scale = (r.uniform(.93, 1.06),) * 3; s.F.append((o, r.choice(WHO), u, (.95 if up else -1.05) * r.uniform(.85, 1.2), (r.uniform(.2, 1.9) if up else r.uniform(-1.9, -.5)), r.random()))
    def put(s, t, cam, far=230., gone=()):
        W = s.W
        for o, who, u0, v, lane, ph in s.F:
            u = u0 + v * t; i = int(np.clip(u, 1, W.n - 2)); p = W.T[i]; d = math.sqrt((p[0] - cam[0]) ** 2 + (p[1] - cam[1]) ** 2 + (p[2] - cam[2]) ** 2); on = bool(d < far and 2 < u < W.n - 15 and not any(a < u < b for a, b in gone))
            if o.hide_render == on: o.hide_render = not on; o.hide_viewport = not on
            if not on: continue
            q = W.at(u, lane, .09); dr = W.dir(u); c = (abs(v) * t / 1.28 + ph) % 1; hi = d < 26 and who in ('teenA', 'ladyB'); o.data = bpy.data.meshes['%s_%s%d' % (who, 'h' if hi else 'w', int(c * 10))]; o.location = q; o.rotation_euler = (0, 0, math.atan2(dr[1], dr[0]) + math.pi / 2 + (0 if v > 0 else math.pi))
def standing(names, spots, g='yatris'):
    """Still people: [(mesh name, (x, y, z), yaw)] ."""
    return [put_mesh('still', bpy.data.meshes[n], g, p, y) for n, p, y in spots]
