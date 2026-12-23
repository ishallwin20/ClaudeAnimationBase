# rk/sculpt.py: clay people SCULPTED as distance fields (numpy) and meshed by OpenVDB: the second generation of the claymation
# cast (rk/clay_people.py melts metaballs; this carves real lids, lips, nostrils, ears, knuckles, toenails and cloth folds).
# One head is one continuous mesh, and every expression is a shape key on it, computed by the same numpy that carved it:
#   blink wide squint droop (lids that slide round the eyeball) · open (a jaw on a hinge) smile frown oo · bup bsad bmad (brows)
# Lips, brows, blush, kohl, veins and wrinkles are painted into a vertex colour ('paint'), so nothing is stuck on.
#   f = Head('munna', KID, 'munna')         -> f.root (empty at the neck's base; the face looks to -Y), f.pivot (turns the head)
#   f.expr(t, look=(yaw, pitch), head=(yaw, pitch, roll), wide=.5, bsad=.8, ...)   anything not named goes back to 0
#   f.talk(env, t0, t1)   f.blink(t)        env(t) in 0..1 (a voice envelope)
#   hand(name, ...) foot(name, ...) limb(...) gown(...)     field_mesh(...) meshes any distance field, cached on disk
# Head units: half the face's width = 1, scaled to metres by P['s']. First used by reel/ulte-pair-2.
import bpy, math, os, hashlib, inspect
import numpy as np
from mathutils import Vector, Matrix
from . import core, toy, clay_people as cp
from .surasa import _fbm as fbm
from .core import K

D2R = math.pi / 180
CACHE = os.path.join(core.ROOT, 'out/clay_cache')
def _src(kind):
    """A hash of the code that shapes this kind of piece, so editing a hand doesn't re-mesh the heads."""
    G = globals(); base = 'ss U S ell ball cap chain seg2 over'.split(); own = dict(head='_lens _mouthz _lips head_field head_paint', hand='hand', foot='foot', limb='limb crumple').get(kind, 'gown crumple _smooth').split()
    return hashlib.sha1(''.join(inspect.getsource(G[n]) for n in base + own).encode()).hexdigest()[:10]


# ------------------------------------------------------------------ distance fields
def ss(x, a=0., b=1.):
    x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def U(a, b, k=.05):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def S(a, b, k=.05): return -U(-a, b, k)          # a with b cut away
def ell(P, c, r):
    q = [(p - c_) / r_ for p, c_, r_ in zip(P, c, r)]; k0 = np.sqrt(sum(a * a for a in q)); k1 = np.sqrt(sum((a / b) ** 2 for a, b in zip(q, r)))
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def ball(P, c, r): return np.sqrt(sum((p - q) ** 2 for p, q in zip(P, c))) - r
def cap(P, a, b, ra, rb=None):
    rb = ra if rb is None else rb; a = np.array(a, float); d = np.array(b, float) - a; pa = [p - q for p, q in zip(P, a)]
    h = np.clip(sum(p * q for p, q in zip(pa, d)) / max(d.dot(d), 1e-12), 0, 1); return np.sqrt(sum((p - q * h) ** 2 for p, q in zip(pa, d))) - (ra + (rb - ra) * h)
def chain(P, pts, rs, k=0.):
    """Capsules through pts with radii rs, melted by k."""
    d = None
    for a, b, ra, rb in zip(pts, pts[1:], rs, rs[1:]):
        c = cap(P, a, b, ra, rb); d = c if d is None else (U(d, c, k) if k else np.minimum(d, c))
    return d
def seg2(x, z, pts):
    """Distance in the (x, z) plane to a polyline: grooves, brows, seams."""
    d = 1e9
    for (ax, az), (bx, bz) in zip(pts, pts[1:]):
        vx, vz = bx - ax, bz - az; h = np.clip(((x - ax) * vx + (z - az) * vz) / max(vx * vx + vz * vz, 1e-12), 0, 1); d = np.minimum(d, np.hypot(x - ax - vx * h, z - az - vz * h))
    return d


def field_mesh(name, fn, lo, hi, vox, mat, cname, paint=None, key=None, smooth=True):
    """Mesh the zero surface of fn((x, y, z)) in the box lo..hi. Coarse pass first, then only the cells near the skin.
    paint(co) -> (N, 4) rgba 'paint' attribute (alpha = how much of it covers the base). key: anything whose repr changes with the
    shape; with it the mesh is kept in out/clay_cache."""
    fc = os.path.join(CACHE, '%s-%s.npz' % (name, hashlib.sha1((_src(key[0]) + repr((key, lo, hi, vox))).encode()).hexdigest()[:14])) if key is not None else None
    if fc and os.path.exists(fc): z = np.load(fc); co, quads, pa = z['co'], z['q'], z['pa']
    else:
        import openvdb as vdb
        lo = np.array(lo, float); hi = np.array(hi, float); m = 4; nc = np.ceil((hi - lo) / (vox * m)).astype(int) + 1; ca = [np.float32(lo[i] + vox * m * (np.arange(nc[i]) + .375)) for i in range(3)]
        dc = fn(np.meshgrid(*ca, indexing='ij')); near = np.abs(dc) < vox * m * 1.9; full = np.repeat(np.repeat(np.repeat(np.clip(dc, -1, 1).astype(np.float32), m, 0), m, 1), m, 2)
        idx = np.argwhere(near); o = np.stack(np.meshgrid(*[np.arange(m)] * 3, indexing='ij'), -1).reshape(-1, 3); ix = (idx[:, None] * m + o[None]).reshape(-1, 3)
        out = np.empty(len(ix), np.float32); B = 1500000
        for i in range(0, len(ix), B): p = np.float32(lo) + vox * ix[i:i + B].astype(np.float32); out[i:i + B] = fn([p[:, 0], p[:, 1], p[:, 2]])
        full[ix[:, 0], ix[:, 1], ix[:, 2]] = out; g = vdb.FloatGrid(float(vox * 8)); g.copyFromArray(np.clip(full, -vox * 8, vox * 8))
        co, quads = g.convertToQuads(isovalue=0.); co = (lo + co * vox).astype(np.float32); quads = quads[:, ::-1].astype(np.int32)
        pa = paint([co[:, 0], co[:, 1], co[:, 2]]).astype(np.float32) if paint else np.zeros((0, 4), np.float32)
        if fc: os.makedirs(CACHE, exist_ok=True); np.savez(fc, co=co, q=quads, pa=pa)
    me = bpy.data.meshes.new(name); n = len(quads); me.vertices.add(len(co)); me.vertices.foreach_set('co', co.ravel()); me.loops.add(n * 4); me.loops.foreach_set('vertex_index', quads.ravel())
    me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(n, dtype=np.int32) * 4); me.polygons.foreach_set('use_smooth', np.full(n, smooth)); me.update(calc_edges=True)
    a = me.color_attributes.new('paint', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', (pa if len(pa) else np.zeros((len(co), 4), np.float32)).ravel())     # a missing attribute reads as solid black
    if mat: me.materials.append(mat)
    ob = bpy.data.objects.new(name, me); core.coll(cname).objects.link(ob); return ob


def verts(o):
    co = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', co); return co.reshape(-1, 3)


def keys(o, table):
    """Shape keys: table {name: fn(co) -> co'}."""
    co = verts(o); o.shape_key_add(name='Basis')
    for k, fn in table.items(): kb = o.shape_key_add(name=k); kb.slider_min = -1; kb.slider_max = 2; kb.data.foreach_set('co', fn(co).astype(np.float32).ravel())
    return o


def tubes(name, paths, mat, cname, segs=8, flat=1., parent=None):
    """Many tapered tubes in one mesh: paths = [(points (n, 3), radii (n,))]; flat < 1 squashes them against `up` = away from the
    path's own bend. Hair locks, strands, threads."""
    V_, F_ = [], []; base = 0
    for pts, rad in paths:
        p = np.asarray(pts, float); r = np.asarray(rad, float); t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9
        up = p - p.mean(0) * 0; ref = np.array([0., 0., 1.]) if abs(t[0][2]) < .9 else np.array([0., 1., 0.]); a = np.cross(t, ref); a /= np.linalg.norm(a, axis=1)[:, None] + 1e-9; b = np.cross(t, a)
        th = np.arange(segs) * 2 * math.pi / segs; ring = p[:, None] + (a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None] * flat) * r[:, None, None]
        n = len(p); V_.append(ring.reshape(-1, 3)); i = np.arange(n - 1)[:, None] * segs + np.arange(segs)[None]; j = np.arange(n - 1)[:, None] * segs + (np.arange(segs)[None] + 1) % segs
        F_.append(np.stack([i, i + segs, j + segs, j], -1).reshape(-1, 4) + base); base += n * segs
    me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(V_).tolist(), [], np.concatenate(F_).tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()
    if mat: me.materials.append(mat)
    o = bpy.data.objects.new(name, me); core.coll(cname).objects.link(o)
    if parent: o.parent = parent
    return o


def curve(pts, n=12):
    """Catmull-Rom through pts, n samples."""
    p = np.array(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); u = np.linspace(0, len(pts) - 1 - 1e-6, n); i = u.astype(int); f = (u - i)[:, None]; a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)


# ------------------------------------------------------------------ materials
def painted(m):
    """Lay the mesh's 'paint' colour (rgb, alpha = cover) over a material's base colour."""
    N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; at = N.new('ShaderNodeAttribute'); at.attribute_name = 'paint'; x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'
    L.new(at.outputs['Alpha'], x.inputs[0]); s = b.inputs['Base Color']
    if s.is_linked: L.new(s.links[0].from_socket, x.inputs[6])
    else: x.inputs[6].default_value = s.default_value
    L.new(at.outputs['Color'], x.inputs[7]); L.new(x.outputs[2], s); return m


def thumbed(m, k=.35, scale=26., d=.0016):
    """The animator's touch: soft dents and a faint fingerprint whorl in patches, over whatever bump the material has."""
    N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord')
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 1.5; L.new(tc.outputs['Object'], n.inputs['Vector'])
    w = N.new('ShaderNodeTexWave'); w.wave_type = 'RINGS'; w.inputs['Scale'].default_value = scale * 9; w.inputs['Distortion'].default_value = 5; w.inputs['Detail'].default_value = 0; w.inputs['Detail Scale'].default_value = .35; L.new(tc.outputs['Object'], w.inputs['Vector'])
    pt = N.new('ShaderNodeTexNoise'); pt.inputs['Scale'].default_value = scale * .8; pt.inputs['W' if 'W' in pt.inputs else 'Detail'].default_value = 0; L.new(tc.outputs['Object'], pt.inputs['Vector']); mr = N.new('ShaderNodeMapRange'); L.new(pt.outputs['Fac'], mr.inputs[0]); mr.inputs[1].default_value = .55; mr.inputs[2].default_value = .68; mr.inputs[4].default_value = .10
    ml = N.new('ShaderNodeMath'); ml.operation = 'MULTIPLY_ADD'; L.new(w.outputs['Fac'], ml.inputs[0]); L.new(mr.outputs[0], ml.inputs[1]); L.new(n.outputs['Fac'], ml.inputs[2])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = k; bp.inputs['Distance'].default_value = d * 2; L.new(ml.outputs[0], bp.inputs['Height']); s = b.inputs['Normal']
    if s.is_linked: L.new(s.links[0].from_socket, bp.inputs['Normal'])
    L.new(bp.outputs[0], s); return m


def skin(name, hexcol, sss=.14, **w):
    """Painted clay skin; **w goes to clay_people.weather (pores, spots, cracks)."""
    m = cp.skin(name, hexcol, sss=sss)
    if w: cp.weather(m, **w)
    return thumbed(painted(m))


def cloth(name, hexcol, weave=.6): return painted(cp.cloth(name, hexcol, weave))


# ------------------------------------------------------------------ the head
BASE = dict(s=.1, H=.165, vox=.016, res=0,
            skull=((0, .18, .30), (.98, 1.10, 1.02)), face=((0, -.18, -.42), (.74, .80, .86)), chin=(-.76, -1.08, .17), cheek=.8, bone=.0, hollow=0., temple=0.,
            ex=.40, ey=-.64, ez=.02, re=.27, ew=1.04, hu=.62, hl=.42, tilt=4., sock=.10, lid=1.16,
            brow=((.15, .39), (.36, .50), (.66, .40)), bw=.045, bh=.035, ridge=.08,
            nose=dict(br=.07, tip=.125, y=-1.17, z=-.27, al=.085), mz=-.66, mw=.27, mc=.03, lu=.085, ll=.10, lh=.05, slit=.02, ear=1., neck=.40, neck_y=.22,
            grooves=(), noise=.012, seed=3, lipc='#8E4437', browc='#1C120D', blush='#C24A32', blushk=.30, bagc='#5A2A1C', bagk=.12, kohl=0., wing=1., eye='#5E3216', iris=.66, pupil=.31, glow=0., sclera='#F2ECE2', teeth=False)


def _lens(P, p):
    """Eye-local coordinates (u outward, v up) and the almond opening's field (< 0 inside it)."""
    x, y, z = P; u = np.abs(x) - p['ex']; v = z - p['ez']; a = p['tilt'] * D2R; u, v = u * math.cos(a) + v * math.sin(a), -u * math.sin(a) + v * math.cos(a)
    w = p['re'] * p['ew']; q = 1 - np.clip(np.abs(u) / w, 0, 1.4) ** 2.2; hu, hl = p['re'] * p['hu'], p['re'] * p['hl']
    return u, v, np.maximum(v - hu * q, -hl * q - v) * .8


def _mouthz(x, p): return p['mz'] + p['mc'] * np.clip(np.abs(x) / p['mw'], 0, 1.6) ** 2
def _lips(P, p):
    """(profile of the raised lips 0..1, signed height over the mouth line)."""
    x, y, z = P; ax = np.abs(x); t = z - _mouthz(x, p); q = np.clip(1 - (ax / (p['mw'] * 1.06)) ** 2, 0, 1); cup = 1 - .22 * np.exp(-(ax / .035) ** 2) + .10 * np.exp(-((ax - .085) / .05) ** 2)
    hu = p['lu'] * q ** .6 * cup + 1e-4; hl = p['ll'] * q ** .55 + 1e-4; up = np.clip(1 - ((t - hu * .45) / (hu * .72)) ** 2, 0, 1); lo = np.clip(1 - ((t + hl * .5) / (hl * .72)) ** 2, 0, 1)
    return np.where(t > 0, up * .85, lo) * np.sqrt(q) * (y < -.45), t


def head_field(P, p):
    x, y, z = P; ax = np.sqrt(x * x + 1e-5); Q = (ax, y, z); ex, ey, ez, re = p['ex'], p['ey'], p['ez'], p['re']; E = (ex, ey, ez)
    d = U(ell(Q, *p['skull']), ell(Q, *p['face']), .22); cy, cz, cr = p['chin']; d = U(d, ball(Q, (0, cy, cz), cr), .22)
    if p['cheek']: d = U(d, ell(Q, (.46, -.60, -.36), (.31 * p['cheek'], .27, .29 * p['cheek'])), .22)
    if p['bone']: d = U(d, cap(Q, (.50, -.70, -.14), (.80, -.28, -.02), .10 * p['bone'], .08), .12)
    d = U(d, cap(Q, (.10, -.88, ez + re * 1.35), (.60, -.66, ez + re * 1.35), p['ridge']), .20)
    if p['hollow']: d = S(d, ell(Q, (.66, -.66, -.50), (.22 * p['hollow'], .26, .27 * p['hollow'])), .16)
    if p['temple']: d = S(d, ell(Q, (.92, -.50, .42), (.18 * p['temple'], .30, .24)), .2)
    d = S(d, ell(Q, (ex, ey - re * 1.35, ez), (re * 1.35, re * .9, re * 1.05)), p['sock'])
    n = p['nose']; ny, nz = n['y'], n['z']; d = U(d, cap(Q, (0, -.92, ez + re * .55), (0, ny + .05, nz + .06), n['br'], n['br'] * 1.25), .10); d = U(d, ball(Q, (0, ny + n['tip'] * .55, nz), n['tip']), .07)
    d = U(d, ell(Q, (n['al'] * 1.35, ny + .16, nz - .03), (n['al'], n['al'] * 1.25, n['al'] * .9)), .05); d = S(d, ell(Q, (n['al'] * .82, ny + .10, nz - n['al'] * 1.05), (n['al'] * .38, n['al'] * .62, n['al'] * .5)), .02)
    d = U(d, ell(Q, (0, -.80, p['mz']), (p['mw'] * 1.25, .19, .25)), .16)                                          # the muzzle the lips sit on
    er = p['ear']; d = U(d, ell(Q, (1.0, .10, -.04), (.085 * er, .21 * er, .29 * er)), .05); d = S(d, ell(Q, (1.09, .04, -.0), (.085 * er, .125 * er, .19 * er)), .03)
    d = U(d, cap(Q, (0, p['neck_y'], -.70), (0, p['neck_y'] + .06, -2.1), p['neck'], p['neck'] * 1.06), .16)
    d = U(d, ball(Q, E, re * p['lid']), .10)                                                                        # the lids' mound over the ball
    dl = 0
    if p['noise']: dl = dl - p['noise'] * 2.6 * (fbm((x, y, z), 2.2, p['seed'], 3) - .47)
    lp, t = _lips(P, p); dl = dl - p['lh'] * lp
    b = seg2(ax, z, p['brow']); br = np.clip(1 - (b / p['bw']) ** 2, 0, 1) * (y < -.3); dl = dl - p['bh'] * br * (.75 + .5 * (np.sin(ax * 90 + z * 60) * .5 + .5))
    for pts, dep, wid in p['grooves']: dl = dl + dep * np.exp(-(seg2(ax, z, pts) / wid) ** 2) * (y < -.1)
    d = d + dl
    ax2 = np.abs(x); slit = np.maximum(np.maximum(np.abs(t) - p['slit'], ax2 - p['mw'] * .98), y + .42); d = S(d, slit, .012); d = S(d, ell(Q, (0, -.60, p['mz'] - .02), (p['mw'] * .92, .27, .15)), .02)
    u, v, o = _lens(P, p); d = S(d, np.maximum(o, y - ey), .016); return S(d, ball(Q, E, re * 1.03), .004)


def over(pa, hexcol, k):
    """Paint hexcol over pa with cover k."""
    c = np.array(toy.lin(hexcol)); k = np.clip(k, 0, 1)[:, None]; a = pa[:, 3:4]; na = a + k - a * k; pa[:, :3] = np.where(na > 1e-5, (c * k + pa[:, :3] * a * (1 - k)) / np.maximum(na, 1e-5), pa[:, :3]); pa[:, 3:4] = na; return pa


def head_paint(P, p):
    x, y, z = P; ax = np.abs(x); pa = np.zeros((len(x), 4)); fr = ss(-y, .25, .6); g = lambda cx, cz, r: np.exp(-(((ax - cx) ** 2 + (z - cz) ** 2) / (r * r)))
    n = p['nose']; pa = over(pa, p['blush'], p['blushk'] * fr * np.maximum.reduce([g(.52, -.36, .24), .8 * g(0, n['z'], .13)])); pa = over(pa, p['blush'], p['blushk'] * .8 * ss(ax, .95, 1.03))
    re = p['re']; u, v, o = _lens(P, p); pa = over(pa, p['bagc'], p['bagk'] * fr * ss(1.72 - np.hypot(u / 1.3, v / 1.15) / re, 0, .85))
    for pts, dep, wid in p['grooves']: pa = over(pa, p['bagc'], .55 * np.exp(-(seg2(ax, z, pts) / (wid * .8)) ** 2) * (y < -.1) * min(1, abs(dep) / .02))
    if p['kohl']:
        near = np.sqrt((ax - p['ex']) ** 2 + (y - p['ey']) ** 2 + (z - p['ez']) ** 2) < re * 1.3; wing = np.exp(-(seg2(u, v, ((re * .8, 0.), (re * 1.35, re * .22))) / .022) ** 2)
        pa = over(pa, '#0C0809', near * ss(-o, -.055, -.012) * p['kohl']); pa = over(pa, '#0C0809', wing * p['wing'] * p['kohl'] * .9 * (y < 0))
    lp, t = _lips(P, p); pa = over(pa, p['lipc'], ss(lp, .02, .30)); pa = over(pa, '#1A0605', ((np.abs(t) < p['slit'] * 1.05) & (ax < p['mw'] * .99) & (y < -.3)) * .85); inn = ball((ax, y, z), (0, -.60, p['mz'] - .02), .34) < 0
    pa = over(pa, '#1A0605', (inn & (y > -.86) & (np.abs(z - p['mz']) < .2)) * 1.); b = seg2(ax, z, p['brow']); pa = over(pa, p['browc'], ss(1 - (b / p['bw']) ** 2, .05, .35) * (y < -.3)); return pa


def head_keys(p):
    """The expressions, as warps of points in head units."""
    ex, ey, ez, re, mw = p['ex'], p['ey'], p['ez'], p['re'], p['mw']; E = np.array([ex, ey, ez])
    def unit(fn):
        def g(co):
            P = co / p['s'] - np.array([0, 0, p['H'] / p['s']]); return (fn(P) + np.array([0, 0, p['H'] / p['s']])) * p['s']
        return g
    def lids(fu, fl, outer=0.):
        """Slide the lid margins: fu/fl = share of the opening each closes (negative opens it wider)."""
        def f(P):
            x, y, z = P.T; u, v, o = _lens((x, y, z), p); ay = -(y - ey); rho = np.sqrt((np.abs(x) - ex) ** 2 + (y - ey) ** 2 + (z - ez) ** 2) / re; w = re * p['ew']; q = np.clip(1 - np.clip(np.abs(u) / w, 0, 1) ** 2.2, .0, 1)
            lat = np.sqrt(np.maximum(re * re - np.minimum(np.abs(u), re * .97) ** 2, 1e-6)); tu = np.arcsin(np.clip(p['hu'] * re * q / lat, -.98, .98)); tl = np.arcsin(np.clip(p['hl'] * re * q / lat, -.98, .98)); th = np.arctan2(v, ay)
            c = tu - (tu + tl) * (fu if not outer else fu * (1 + outer * np.clip(u / w, -1, 1))); cl = -tl + (tu + tl) * fl; top = 1.45; wu = np.clip(1 - (th - tu) / np.maximum(top - tu, .1), 0, 1) ** 1.3; wl = np.clip(1 - (-tl - th) / np.maximum(1.3 - tl, .1), 0, 1) ** 1.3
            D = np.where(th > (tu - tl) / 2, (c - tu) * wu, (cl + tl) * wl) * ss(1.62 - rho, 0, .38) * ss(ay, -.35 * re, .1 * re); r2 = np.hypot(ay, v); nv = r2 * np.sin(th + D); na = r2 * np.cos(th + D); a = p['tilt'] * D2R
            dz = nv - v; Q = P.copy(); Q[:, 2] += dz * math.cos(a); Q[:, 0] -= np.sign(x) * dz * math.sin(a); Q[:, 1] = ey - na; return Q
        return f
    def jaw(P, ang=20.):
        """The jaw on its hinge; the lower lip opens most in the middle and stays joined at the corners, so the mouth is round."""
        x, y, z = P.T; ax = np.abs(x); t = _mouthz(x, p) - z; c = np.sqrt(np.clip(1 - (ax / (mw * 1.02)) ** 2, 0, 1)); deep = ss(t, -.02, .34); inside = c + (1 - c) * deep; h = .030 + 1.15 * np.maximum(0, ax - mw * .97)
        w = np.where(ax < mw, ss(t / .030 + .5) * inside, ss(t / h + .5) * deep) * ss((.45 - y) / .7) * ss((z + 1.75) / .62); up = np.where(ax < mw, (1 - ss(t / .030 + .5)) * c, 0) * np.exp(-(t / .16) ** 2) * (y < -.3)
        hy, hz = .10, -.22; a = ang * D2R * w; Y, Z = y - hy, z - hz; Q = P.copy(); Q[:, 1] = hy + Y * np.cos(a) - Z * np.sin(a); Q[:, 2] = hz + Y * np.sin(a) + Z * np.cos(a) + .045 * up; Q[:, 0] *= 1 - .05 * w * (ax < .8); return Q
    def bow(k, dx, cheek):
        """Bend the whole mouth: k > 0 a smile, < 0 a frown."""
        def f(P):
            x, y, z = P.T; u = np.clip(np.abs(x) / mw, 0, 1.9); w = np.exp(-((z - p['mz']) / .20) ** 2) * ss(-y, .1, .45) * ss(1.9 - u, 0, .9); Q = P.copy(); Q[:, 2] += k * w * (u ** 2 * .9 - .12); Q[:, 0] += np.sign(x) * dx * w * np.minimum(u, 1); Q[:, 1] += .035 * w * u ** 2 * (k > 0)
            g = np.exp(-(((np.abs(x) - .50) ** 2 + (z + .34) ** 2) / .05)) * ss(-y, .1, .45); Q[:, 2] += cheek * g; Q[:, 1] -= .7 * abs(cheek) * g; return Q
        return f
    def push(items):
        """items: (centre in (|x|, z), radius, (dx outward, dy, dz)); front of the face only."""
        def f(P):
            x, y, z = P.T; Q = P.copy(); fr = ss(-y, .1, .45)
            for (cx, cz), r, v in items: w = np.exp(-(((np.abs(x) - cx) ** 2 + (z - cz) ** 2) / (r * r))) * fr; Q[:, 0] += np.tanh(x / .06) * v[0] * w; Q[:, 1] += v[1] * w; Q[:, 2] += v[2] * w
            return Q
        return f
    c = (mw, p['mz'] + p['mc']); bi, bm, bo = p['brow'][0], p['brow'][1], p['brow'][-1]
    T = dict(blink=lids(.80, .20), wide=lids(-.24, -.10), squint=lids(.22, .30), droop=lids(.34, .0, .55), open=jaw,
             smile=bow(.085, .065, .06), frown=bow(-.075, -.01, -.02), oo=push([(c, .18, (-.10, -.05, 0)), ((0, p['mz']), .16, (0, -.06, 0))]),
             press=push([((0, p['mz'] + .07), .12, (0, .035, -.03)), ((0, p['mz'] - .08), .13, (0, .035, .03))]), bup=push([(bi, .22, (0, 0, .11)), (bm, .22, (0, 0, .07)), (bo, .2, (0, 0, .05))]), bsad=push([(bi, .17, (-.02, -.02, .15)), (bo, .2, (0, 0, -.07))]), bmad=push([(bi, .19, (-.035, -.04, -.13)), (bo, .2, (0, 0, .05))]))
    return {k: unit(f) for k, f in T.items()}


class Head:
    def __init__(self, name, P, cname, mat=None):
        p = self.p = {**BASE, **P}; self.name = name; self.c = cname; s, H = p['s'], p['H']; self.root = cp.empty(name + '_root', (0, 0, 0), None, cname); self.root.rotation_mode = 'XYZ'; self.pivot = cp.empty(name + '_neck', (0, 0, 0), self.root, cname); self.pivot.rotation_mode = 'XYZ'
        self.mat = mat; loc = lambda P_: [P_[0] / s, P_[1] / s, (P_[2] - H) / s]
        self.skin = o = field_mesh(name + '_head', lambda Q: head_field(loc(Q), p) * s, (-1.22 * s, -1.48 * s, H - 2.1 * s), (1.22 * s, 1.40 * s, H + 1.42 * s), p['vox'] * s, mat, cname, lambda Q: head_paint(loc(Q), p), key=('head', sorted((k, repr(v)) for k, v in p.items()))); o.parent = self.pivot
        self.table = head_keys(p); keys(o, self.table); self.meshes = [o]; self.eyes = []; self.blinkv = 0
        em = cp.eye_mat(name + '_eye', p['eye'], pupil=p['pupil'], iris=p['iris'], glow=max(p['glow'], .0001), sclera_hex=p['sclera']); self.eyem = em
        for q in (-1, 1): b = cp.uv_sphere(name + '_ball%d' % q, p['re'] * s, em, cname); b.parent = self.pivot; b.location = (q * p['ex'] * s, p['ey'] * s, H + p['ez'] * s); b.rotation_mode = 'XYZ'; self.eyes.append(b)
        if p['teeth']: self._teeth(p['teeth'])
        self.expr(0)

    def at(self, x, z):
        """A point on the skin in front of (x, z) (head units) and its outward normal, in root space."""
        p = self.p; ys = np.linspace(-1.5, 0, 700); d = head_field([np.full(700, x), ys, np.full(700, z)], {**p, 'noise': 0}); i = int(np.argmax(d < 0)); y = ys[i]; e = .01
        g = [head_field([np.array([x + a]), np.array([y + b]), np.array([z + c])], {**p, 'noise': 0})[0] for a, b, c in ((e, 0, 0), (0, e, 0), (0, 0, e), (0, 0, 0))]; n = Vector((g[0] - g[3], g[1] - g[3], g[2] - g[3])).normalized()
        return Vector((x, y, z + p['H'] / p['s'])) * p['s'], n

    def wear(self, o):
        """Let a mesh in root space (strands, a bindi, a tear, teeth) follow the face: the same warps as shape keys."""
        o.parent = self.pivot; keys(o, self.table); self.meshes.append(o); return o

    def dot(self, name, x, z, r, mat, flat=.42, off=0.):
        """A bead stuck on the skin at (x, z) (a bindi, a stud) that follows the face."""
        l, n = self.at(x, z); o = cp.blob(name, (0, 0, 0), (1, 1, 1), mat, self.c, segs=20); q = Vector((0, -1, 0)).rotation_difference(n); co = verts(o); co = np.array([tuple(l + n * off + q @ Vector((a * r, b * r * flat, c * r))) for a, b, c in co.tolist()], np.float32); o.data.vertices.foreach_set('co', co.ravel()); o.data.update(); c0 = np.array([tuple(l)]); o.parent = self.pivot; keys(o, {k: (lambda q, fn=fn: q + (fn(c0) - c0)) for k, fn in self.table.items()}); self.meshes.append(o); return o

    def drag(self, o, w):
        """Cloth in root space that turns partly with the head: w(co) -> weights 0..1 (a hook on the neck)."""
        co = verts(o); k = np.clip(w(co), 0, 1); vg = o.vertex_groups.new(name='head'); q = np.round(k, 2)
        for v in np.unique(q):
            if v > 0: vg.add(np.nonzero(q == v)[0].tolist(), float(v), 'REPLACE')
        bpy.context.view_layer.update(); h = o.modifiers.new('head', 'HOOK'); h.object = self.pivot; h.vertex_group = 'head'; h.matrix_inverse = self.pivot.matrix_world.inverted() @ o.matrix_world; return o

    def _teeth(self, kind):
        p = self.p; s, H = p['s'], p['H']; hexc = {'fangs': '#BDAE86', 'kid': '#EFE6D2', 'old': '#CDBB8E'}.get(kind, '#EFE6D2'); m = toy.felt(self.name + '_tooth', hexc, rough=.3, sheen=0, fuzz=.08); b_ = m.node_tree.nodes['Principled BSDF']; b_.inputs['Emission Color'].default_value = (*toy.lin(hexc), 1); b_.inputs['Emission Strength'].default_value = .05; rs = np.random.RandomState(4); mw = p['mw']
        for row in (1, -1):
            n = 11 if kind == 'fangs' else 8; xs = np.linspace(-mw * .84, mw * .84, n); parts = []
            for i, x in enumerate(xs):
                if kind == 'old' and i in (2, 3, 6): continue
                ln = {'fangs': rs.uniform(.10, .16) * (1.55 if i in (2, 8) else 1)}.get(kind, .055); wd = (xs[1] - xs[0]) * (.40 if kind == 'fangs' else .47); y = -.885 + .20 * (x / mw) ** 2 + (.02 if row < 0 else 0); z0 = p['mz'] + row * (.10 if kind == 'fangs' else .075); z1 = z0 - row * ln
                u = np.linspace(0, 1, 7); pts = np.stack([np.full(7, x) + (rs.uniform(-.02, .02) if kind == 'fangs' else 0) * u, y - .01 * u, z0 + (z1 - z0) * u], 1); r = wd * ((1 - u ** 1.7) * .95 + .05 if kind == 'fangs' else np.array([.8, 1, 1.05, 1.05, 1.0, .85, .3])); parts.append(((pts + np.array([0, 0, H / s])) * s, r * s))
            o = tubes(self.name + '_teeth%d' % row, parts, m, self.c, segs=10, flat=.55)
            if row < 0:       # the whole lower row rides the jaw
                hz = H + p['mz'] * s; fn = self.table['open']
                def low(co, fn=fn, hz=hz): q = co.copy(); q[:, 2] = np.minimum(q[:, 2], hz - .035 * s); f = fn(q); return co + (f - q)
                o.parent = self.pivot; keys(o, {**{k: (lambda c: c) for k in self.table}, 'open': low}); self.meshes.append(o)
            else: o.parent = self.pivot

    # -------------------------------------------------------------- acting
    def key(self, t, k, v, interp='SINE'):
        for o in self.meshes: K(o.data.shape_keys.key_blocks[k], 'value', t, v, interp)

    def expr(self, t, look=(0, 0), head=None, interp='SINE', mouth=True, **kw):
        """look (yaw, pitch), + = screen right for a face to the camera, + = up; head (yaw, pitch down, roll). The lids follow a look down."""
        kw = dict(kw); kw['blink'] = kw.get('blink', 0) + max(0, -look[1]) * .013; self.blinkv = kw['blink']
        for k in self.table:
            if k == 'open' and not mouth: continue
            self.key(t, k, kw.get(k, 0.), interp)
        for e in self.eyes: K(e, 'rotation_euler', t, (-look[1] * D2R, 0, look[0] * D2R), interp)
        if head is not None: K(self.pivot, 'rotation_euler', t, (head[1] * D2R, head[2] * D2R, head[0] * D2R), interp)

    def blink(self, t, d=.17): v = self.blinkv; self.key(t - d, 'blink', v); self.key(t - .04, 'blink', 1.); self.key(t + .04, 'blink', 1.); self.key(t + d, 'blink', v)
    def talk(self, env, t0, t1, k=1., base=0.):
        """The jaw follows a voice envelope, frame by frame."""
        t = t0
        while t < t1 + 1e-6: self.key(t, 'open', base + (1 - base) * min(1, env(t) * k) * .75, 'LINEAR'); t += 1 / core.FPS
        self.key(t1 + 1 / core.FPS, 'open', base, 'SINE')


# ------------------------------------------------------------------ hands and feet
def hand(name, mat, cname, L=.1, r=.0115, curl=(20, 22, 25, 30), spread=8., thumb=(25, 20), tin=.0, side=1, nail='#D9A98A', nl=0., bony=0., skinc='#6E3A26', palmc=None, vox=None, fat=1.):
    """A sculpted hand at the origin: the wrist at 0, fingers along +Z, the palm facing -Y (cp.hand's frame). side 1 has the thumb on -X
    when the palm faces the camera, which is a LEFT hand. fat: finger thickness (.8 separates spread fingers). curl: degrees per finger; thumb: (bend, bend); tin 0..1 folds the thumb across the palm;
    nl: nail length (0 a child's, 1 claws); bony: knuckles and tendons."""
    pw, pd, pl = r * 4.5, r * 1.25, L * .52; F = []; q = lambda v: tuple(float(a) for a in v)
    for i in range(4):
        x = side * (-.37 + .245 * i) * pw; an = (-.5 + i / 3) * spread * D2R * side; p = Vector((x, -r * .1, pl * (.98 - .035 * abs(i - 1.3)))); d = Vector((math.sin(an), 0, math.cos(an))); ln = L * .235 * (1., 1.1, 1.03, .82)[i]; rr = r * (.98, 1., .95, .82)[i] * fat; pts = [p]; rs = [rr * (1.06 + .12 * bony)]
        for k in range(3): a = curl[i] * D2R * (k + 1) * .8; dd = (d * math.cos(a) + Vector((0, -1, 0)) * math.sin(a)).normalized(); p = p + dd * ln * (1, .82, .66)[k]; pts.append(p); rs.append(rr * (.93, .86, .74)[k])
        F.append((pts, rs, dd, rr))
    tb = Vector((-side * pw * .36, -pd * .5, pl * .20)); td = (Vector((-side * .85, -.45, .55)) * (1 - tin) + Vector((side * .15, -.95, .5)) * tin).normalized(); p = tb; pts = [p]; rs = [r * 1.5]
    for k in range(2): a = thumb[k] * D2R; td = (td * math.cos(a) + Vector((side * .55, -.25, .8)).normalized() * math.sin(a)).normalized(); p = p + td * L * (.27, .22)[k]; pts.append(p); rs.append(r * (1.12, .86)[k])
    F.append((pts, rs, td, r * 1.02))
    def f(P):
        x, y, z = P; d = U(ell(P, (0, 0, pl * .56), (pw * .53, pd, pl * .56)), ell(P, (-side * pw * .30, -pd * .55, pl * .34), (pw * .25, pd * .9, pl * .34)), r * .8); d = U(d, ell(P, (side * pw * .32, -pd * .45, pl * .38), (pw * .18, pd * .8, pl * .34)), r * .7)
        d = U(d, cap(P, (0, 0, -L * .26), (0, 0, pl * .15), r * 1.70, r * 1.7), r * 1.6)
        for j, (pts, rs, dd, rr) in enumerate(F):
            c = chain(P, pts, rs, r * .12)
            for a in pts[1:-1]: e = np.sqrt(sum((p_ - b) ** 2 for p_, b in zip(P, a))); c = c - rr * (.05 + .16 * bony) * np.exp(-(e / (rr * .75)) ** 2) + rr * .07 * np.cos(e / rr * 9) * np.exp(-(e / (rr * 1.0)) ** 2)      # joints and their creases
            d = U(d, c, r * (.55 if j < 4 else .9)) if j != 9 else d
        if bony:
            for j, (pts, rs, dd, rr) in enumerate(F[:4]): d = U(d, cap(P, (pts[0][0], pd * .72, pts[0][2]), (pts[0][0] * .35, pd * .8, 0), r * .30 * bony), r * .5)
        d = d - r * .10 * (fbm(P, 14. / L * .1, 5, 2) - .47)
        for pts, rs, dd, rr in F:                      # nails: a plate let into the back of each fingertip
            up = Vector((0, 1, 0)); up = (up - dd * up.dot(dd)).normalized(); c = pts[-1] + up * rr * .42 + dd * rr * (.35 + .8 * nl); sd = dd.cross(up); a = [p_ - q_ for p_, q_ in zip(P, c)]; X = sum(a_ * b for a_, b in zip(a, sd)); Y = sum(a_ * b for a_, b in zip(a, up)); Z = sum(a_ * b for a_, b in zip(a, dd))
            d = np.minimum(d, ell((X, Y + (Z / rr) ** 2 * rr * .10, Z), (0, 0, 0), (rr * (.56 - .12 * nl), rr * .26, rr * (.72 + 1.25 * nl))))
        return d
    def pt(P):
        pa = np.zeros((len(P[0]), 4)); x, y, z = P
        if palmc: pa = over(pa, palmc, .55 * ss(-y, -.1 * r, 1.0 * r))
        for pts, rs, dd, rr in F:
            for a in pts[1:]: pa = over(pa, skinc, .30 * np.exp(-(sum((p_ - b) ** 2 for p_, b in zip(P, a)) / (rr * 1.0) ** 2)))
            up = Vector((0, 1, 0)); up = (up - dd * up.dot(dd)).normalized(); c = pts[-1] + up * rr * .42 + dd * rr * (.35 + .8 * nl); sd = dd.cross(up); a = [p_ - q_ for p_, q_ in zip(P, c)]; X = sum(a_ * b for a_, b in zip(a, sd)); Y = sum(a_ * b for a_, b in zip(a, up)); Z = sum(a_ * b for a_, b in zip(a, dd))
            pa = over(pa, nail, 1. * ((ell((X, Y + (Z / rr) ** 2 * rr * .10, Z), (0, 0, 0), (rr * (.58 - .12 * nl), rr * .29, rr * (.75 + 1.25 * nl))) < rr * .03) & (Y > -rr * .1)))
        return pa
    root = cp.empty(name, (0, 0, 0), None, cname); root.rotation_mode = 'XYZ'; e = L * 1.35; o = field_mesh(name + '_c', f, (-e * .95, -e, -L * .55), (e * .95, e * .5, L * (1.32 + .3 * nl)), vox or r * .13, mat, cname, pt, key=('hand', L, r, curl, spread, thumb, tin, side, nail, nl, bony, skinc, palmc, fat)); o.parent = root; return root


def foot(name, mat, cname, L=.15, w=1., shin=.26, nail='#E0B497', dirt=None, bony=0., side=1, twist=0., skinc='#7A3E28', calf=1., vox=None):
    """A sculpted bare foot and shin at the origin: the ankle over (0, 0), the toes to -Y, side 1 = a right foot (big toe on -X seen from
    the front... i.e. toward the other foot). twist: degrees the foot is turned about the shin (180 = a chudail's), the skin wringing at the ankle."""
    r = L * .27 * w; sg = -side
    def f(P):
        x, y, z = P
        if twist: a = -twist * D2R * (1 - ss(z, r * 1.15, r * 2.5)); x, y = x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a)
        Q = (x, y, z); d = ell(Q, (0, L * .10, r * .58), (r * .62, r * .70, r * .60)); d = U(d, cap(Q, (0, L * .02, r * 1.0), (0, 0, r * 2.6), r * .60, r * .52), r * .5); d = U(d, cap(Q, (0, L * .16, r * .9), (0, L * .10, r * 2.6), r * .22, r * .24), r * .4)
        d = U(d, cap(Q, (0, -L * .02, r * 1.05), (sg * r * .10, -L * .50, r * .40), r * .56, r * .40), r * .6); d = U(d, ell(Q, (sg * r * .05, -L * .52, r * .34), (r * .92, L * .17, r * .36)), r * .5); d = U(d, cap(Q, (-sg * r * .5, -L * .05, r * .32), (-sg * r * .62, -L * .45, r * .28), r * .30, r * .28), r * .4)
        d = S(d, ell(Q, (sg * r * .85, -L * .16, r * .02), (r * .42, L * .20, r * .38)), r * .35)                # the arch
        for s in (-1, 1): d = U(d, ball(Q, (s * r * .52, L * .02, r * (1.30 + .1 * s * sg)), r * .24), r * .25)
        zz = shin; d = U(d, cap(Q, (0, 0, r * 2.4), (0, L * .03, zz), r * .52, r * .74 * calf), r * .8); d = U(d, ell(Q, (0, L * .14, r * 2.4 + (zz - r * 2.4) * .66), (r * .62 * calf, r * .60 * calf, (zz - r * 2.4) * .42)), r * .6)
        if bony:
            for i in range(5): X = sg * r * (.60 - .33 * i); d = U(d, cap(Q, (X, -L * .56, r * .55), (X * .45, -L * .10, r * 1.12), r * .085 * bony), r * .18)
        for i in range(5): d = U(d, _toe(Q, i), r * .16)
        if twist: d = d + r * .055 * np.sin(np.arctan2(P[1], P[0]) * 9 + z / r * 7) * np.exp(-((z - r * 1.8) / (r * .7)) ** 2)     # wrung skin
        d = d - r * .06 * (fbm(P, 3.2 / L * .1, 9, 3) - .47)
        for i in range(5): d = np.minimum(d, _nail(Q, i))
        return np.maximum(d, z - shin)
    T = [(sg * r * (.66 - .40 * i), -L * (.70, .735, .715, .675, .615)[i], r * (.36, .245, .23, .215, .205)[i], L * (.17, .145, .125, .105, .085)[i], sg * (.10, .05, 0, -.06, -.14)[i]) for i in range(5)]
    def _toe(Q, i):
        X, Y, R, ln, dx = T[i]; a = (X, Y + ln * .35, R * 1.15); b = (X + dx * ln, Y - ln * .45, R * 1.5); c = (X + dx * ln * 1.6, Y - ln * 1.05, R * .92); return U(cap(Q, a, b, R * .92, R * .82), cap(Q, b, c, R * .82, R * .98), R * .3)
    def _nail(Q, i, g=0.):
        X, Y, R, ln, dx = T[i]; c = (X + dx * ln * 1.7, Y - ln * 1.22 , R * 1.52); y = Q[1] - c[1]; return ell((Q[0] - c[0], y, Q[2] - c[2] - y * .55), (0, 0, 0), (R * .60 + g, R * .62 + g, R * .22 + g))
    def pt(P):
        x, y, z = P
        if twist: a = -twist * D2R * (1 - ss(z, r * 1.15, r * 2.5)); x, y = x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a)
        Q = (x, y, z); pa = np.zeros((len(x), 4)); pa = over(pa, skinc, .35 * np.exp(-((y + L * .8) / (L * .2)) ** 2)); pa = over(pa, skinc, .35 * np.exp(-(((y - L * .2) / (L * .12)) ** 2 + (z / r) ** 2)))
        if dirt: pa = over(pa, dirt, .75 * ss(-z, -r * .42, -r * .02) * (.55 + .9 * fbm(P, 30, 3, 3)))
        if twist and abs(twist) > 20: pa = over(pa, '#3A1614', .5 * np.exp(-((z - r * 1.8) / (r * .7)) ** 2) * (.5 + .5 * np.sin(np.arctan2(P[1], P[0]) * 9 + z / r * 7)))
        for i in range(5): pa = over(pa, nail, (_nail(Q, i, r * .012) < r * .015) * 1.)
        return pa
    root = cp.empty(name, (0, 0, 0), None, cname); root.rotation_mode = 'XYZ'; e = L * 1.12; o = field_mesh(name + '_c', f, (-e, -e, -.004), (e, e, shin + .004), vox or r * .075, mat, cname, pt, key=('foot', L, w, shin, nail, dirt, bony, side, twist, skinc, calf)); o.parent = root; return root


# ------------------------------------------------------------------ cloth
def _smooth(a, n=9, it=3):
    k = np.ones(n) / n
    for _ in range(it): a = np.convolve(np.pad(a, n // 2, 'edge'), k, 'valid')
    return a


def gown(P, prof, folds=(), cy=None, thick=.0, hem=None):
    """A garment hung round the z axis: prof = [(z, rx, ry)] from the top down; folds = [(n, amp, z0, z1, phase)] pleats that deepen from
    z0 down to z1; cy = [(z, y)] bends its centre line (a stoop). thick > 0 hollows it below, so the hem is open."""
    x, y, z = P; q = np.array(prof, float)[::-1]; Z = np.linspace(q[0, 0], q[-1, 0], 240); sm = lambda j: _smooth(np.interp(Z, q[:, 0], q[:, j])); rx = np.interp(z, Z, sm(1)); ry = np.interp(z, Z, sm(2)); yc = y - (np.interp(z, np.array([q[0] for q in cy])[::-1], np.array([q[1] for q in cy])[::-1]) if cy else 0); th = np.arctan2(yc / ry, x / rx); k = 1.
    for n, amp, z0, z1, ph in folds: q = ss(z0 - z, 0, z0 - z1); k = k + amp * q * (np.abs(np.sin(th * n / 2 + ph + .9 * np.sin(th * 3 + ph) + 1.2 * (z - z0))) - .55)
    d = (np.sqrt((x / (rx * k)) ** 2 + (yc / (ry * k)) ** 2) - 1) * np.minimum(rx, ry) * .82; top, bot = prof[0][0], prof[-1][0]; edge = bot + (hem(th) if hem else 0)
    if thick: d = np.maximum(d, -(d + thick) * (z < bot + .22) - 1e3 * (z >= bot + .22))
    return np.maximum(np.maximum(d, z - top), edge - z)


def crumple(P, k, s=9., seed=2, zk=.45):
    """Soft cloth creases (add to a cloth field)."""
    return k * (fbm((P[0], P[1], P[2] * zk), s, seed, 3, True) - .62)


def limb(name, pts, rs, mat, cname, folds=0., seed=1, paint=None, cuff=0., vox=.0035):
    """A sleeve, a trouser leg or a bare arm through pts, with creases gathered at the joints. Rebuilt per pose, like a replacement part."""
    pts = [tuple(map(float, p)) for p in pts]; a = np.array(pts); R = max(rs) * 1.5
    def f(P):
        d = chain(P, pts, rs, min(rs) * .5)
        if folds:
            for j in pts[1:-1]: e = np.sqrt(sum((p_ - b) ** 2 for p_, b in zip(P, j))); d = d + folds * np.sin(e * 210) * np.exp(-(e / (R * 1.1)) ** 2)
            d = d + crumple(P, folds * 1.8, 22., seed, 1.)
        if cuff: t = Vector(pts[-1]) - Vector(pts[-2]); t.normalize(); h = sum((p_ - b) * c for p_, b, c in zip(P, pts[-1], t)); d = np.maximum(d, h); d = S(d, cap(P, pts[-1], tuple(Vector(pts[-1]) - t * .03), rs[-1] - cuff), .002)
        return d
    return field_mesh(name, f, tuple(a.min(0) - R), tuple(a.max(0) + R), vox, mat, cname, paint, key=('limb', pts, rs, folds, seed, cuff, bool(paint)))
