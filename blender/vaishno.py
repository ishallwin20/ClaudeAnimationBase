# vaishno.py: "Why does the VAISHNO DEVI yatra stop at these places?" (ad 166). One world, one unbroken camera, Katra to Bhairon temple.
#   Blender -b --factory-startup -P blender/vaishno.py -- --build                     builds the world once -> out/vd_bl/world.blend (~1 min)
#   Blender -b out/vd_bl/world.blend -P blender/vaishno.py -- --stills=0,3 --pct=35   stills;  --frames=a:b [--step=2] plates;  --track;  --dbgcam=x,y,z,tx,ty,tz,lens
import os, sys, math, json, random, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from mathutils import Vector as V, Matrix
from rk import core, mats, macro as M, yatra as Y
from rk.core import A
from rk.yatra import ss
ROOT = core.ROOT; T = json.load(open(os.path.join(ROOT, 'out/vaishno_bl/tl.json'))) if os.path.exists(os.path.join(ROOT, 'out/vaishno_bl/tl.json')) else {'CARD': 74.}
WORLD = os.path.join(ROOT, 'out/vd_bl/world.blend')
face = lambda f: math.atan2(f[0], -f[1])          # the yaw that turns a thing's front (-Y) to face the direction f


def lay_out():
    """The ground and where everything stands on it (needed when building and when animating)."""
    W = Y.World(); J = W.J; o = W.near(*Y.ll(*J['head'])); W.uh = o; W.ub, W.uc, W.ua = o + 236, o + 560, W.near(*Y.ll(33.008497, 74.9446736)); W.ue = W.n - 3
    # the Banganga: its real course, kept clear of the trail's edge
    st = Y.ll(*np.array(J['stream']).T).T; d = np.r_[0, np.cumsum(np.hypot(*np.diff(st, axis=0).T))]; q = np.arange(0, d[-1], 1.5); st = np.stack([np.interp(q, d, st[:, i]) for i in (0, 1)], -1); st = Y.blur(st, 2.5); st = st[(st[:, 0] > -420) & (st[:, 0] < 420) & (st[:, 1] > -640) & (st[:, 1] < -120)]; TT = W.T[o:o + 420]
    for _ in range(3):
        D = np.hypot(st[:, None, 0] - TT[None, :, 0], st[:, None, 1] - TT[None, :, 1]); i = D.argmin(1); m = D.min(1); sg = np.sign(((st - TT[i, :2]) * W.side[o + i]).sum(1)); sg = np.where(Y.blur(sg, 14.) >= 0, 1., -1.); w = m < 11.5; st[w] = TT[i[w], :2] + W.side[o + i[w]] * (sg[w] * 11.5)[:, None]; st = Y.blur(st, 3.)
    W.st = st; zs = W.base(*st.T) - 1.6; D = np.hypot(st[:, None, 0] - TT[None, :, 0], st[:, None, 1] - TT[None, :, 1]); i = D.argmin(1); m = D.min(1); zs = np.where(m < 24, np.minimum(zs, TT[i, 2] - 2.6), zs); zs = Y.blur(np.minimum.accumulate(zs) if zs[0] > zs[-1] else np.minimum.accumulate(zs[::-1])[::-1], 5.); W.zs = zs; W.st_side = sg
    def channel(X, Yy, Z):
        x0, _, y0, _ = W.BOX; k = 12
        D_ = np.full(Z.shape, 1e9); B = np.zeros(Z.shape)
        for a, z in zip(st, zs):
            i, j = int((a[0] - x0) / W.STEP), int((a[1] - y0) / W.STEP)
            if not (k < i < Z.shape[1] - k and k < j < Z.shape[0] - k): continue
            w = np.s_[j - k:j + k, i - k:i + k]; d = np.hypot(X[w] - a[0], Yy[w] - a[1]); m = d < D_[w]; D_[w] = np.where(m, d, D_[w]); B[w] = np.where(m, z, B[w])
        q = (1 - ss((D_ - 3.2) / 6.)) * ss((W.D - 3.6) / 2.5); return Z * (1 - q) + np.minimum(Z, B - .7) * q
    W.cuts.append(channel); g = lambda u: W.side[u] * -W.down[u]                 # g: towards the hill
    # flat ground for the sets
    W.gc = np.array((-1., .02)); W.shrine = W.T[W.uc, :2] + W.gc * 9.; W.pad(*W.shrine, 6.5, 7., W.T[W.uc, 2]); a = W.ua; W.gu = -g(a); W.ardh = W.T[a, :2] + W.gu * 15.; W.pad(*W.ardh, 15., 12., W.T[a, 2])          # at Charan Paduka the trail turns back on itself: the shrine stands outside the bend
    e = W.ue; W.plaza = W.T[e, :2].copy(); up = np.array([W.base(*(W.plaza + np.array(q) * 30)) - W.base(*(W.plaza - np.array(q) * 30)) for q in ((1, 0), (0, 1))]); W.gb = up / np.hypot(*up); W.plaza += W.gb * 9; W.pz = W.T[e, 2]; W.pad(*W.plaza, 21., 46., W.pz, True)
    q = np.stack(np.meshgrid(np.arange(-75, 45, 2.), np.arange(455, 580, 2.)), -1).reshape(-1, 2); W.bh = q[int(np.argmax(W.base(*q.T)))]; W.bz = float(W.base(*W.bh)) - .5; W.pad(*W.bh, 16., 18., W.bz)          # Bhairon's temple, on the crest above its map point
    return W.carve()


def far_from(W, p, r, rays=()):
    """Is p at least r from the trail and off every ray (a, b, half width) the camera looks or flies along?"""
    p = np.asarray(p, float)
    if np.min(np.hypot(W.T[:, 0] - p[0], W.T[:, 1] - p[1])) < r: return False
    for a, b, w in rays:
        d = b - a; q = np.clip(((p - a) @ d) / (d @ d), 0, 1)
        if np.hypot(*(p - a - d * q)) < w: return False
    return True
def cave_mouth(W, name, c, z, front, w=2.3, h=3.3, sign=0, size=(15, 9, 12), seed=3, rock=None, big=False):
    """A cave in a crag, dressed as a shrine: marble steps and frame, a gold arch, bells, chunris, a board. c: the middle of the doorway; front: the way it looks."""
    yw = face(front); R = Matrix.Rotation(yw, 3, 'Z'); at = lambda x, y, zz: tuple(np.array((c[0], c[1], z)) + np.array(R @ V((x, y, zz)))); k = Y.Kit(); r = random.Random(seed)
    for i, (x, y, zz, s, sq) in enumerate(((-size[0] * .62, size[1] * .72, size[2] * .16, (size[0] * .52, size[1] * .62, size[2] * .62), 0), (size[0] * .62, size[1] * .74, size[2] * .12, (size[0] * .52, size[1] * .62, size[2] * .55), 0), (0, size[1] * .85, h + size[2] * .30, (size[0] * .72, size[1] * .72, size[2] * .34), 0), (-size[0] * .1, size[1] * 1.5, size[2] * .3, (size[0] * .95, size[1] * .8, size[2] * .75), 0))): Y.boulder('%s_rock%d' % (name, i), s, rock, name, at(x, y, zz), seed + i, 5, .30, yw)
    k.box('black', (0, 1.6, h * .5), (w * 1.9, .1, h * 1.5)); [k.box('black', (s_ * w * .62, .9, h * .5), (.1, 1.5, h * 1.4)) for s_ in (-1, 1)]; k.box('black', (0, .9, h + .55), (w * 1.9, 1.5, .1))
    [k.box('marble', (s_ * (w / 2 + .32), 0, h * .42), (.64, .8, h * .84)) for s_ in (-1, 1)]; [k.box('gold', (s_ * (w / 2 + .32), -.42, h * .42), (.34, .06, h * .78)) for s_ in (-1, 1)]; n = 15
    for i in range(n): a = math.pi * (i + .5) / n; rr = w / 2 + .32; k.add('marble', Y.Kit.BV * np.array((.74, .8, .64)) @ np.array(Matrix.Rotation(-(a - math.pi / 2), 3, 'Y')).T + np.array((math.cos(a) * rr, 0, h * .84 + math.sin(a) * rr * .8)), Y.Kit.BF); k.add('gold', Y.Kit.BV * np.array((.5, .07, .30)) @ np.array(Matrix.Rotation(-(a - math.pi / 2), 3, 'Y')).T + np.array((math.cos(a) * rr, -.42, h * .84 + math.sin(a) * rr * .8)), Y.Kit.BF)
    for i in range(3): k.box('marble', (0, -.9 - .42 * i, .24 - .14 * i), (w + 2.6 + i * .7, .5, .3 + .0 * i))
    for s_ in (-1, 1):
        k.box('marble', (s_ * (w / 2 + 2.3), .2, h * .5), (3.1, .7, h * 1.0)); k.box('gold', (s_ * (w / 2 + 2.3), -.18, h * .97), (3.1, .1, .14)); k.box('cloth', (s_ * (w / 2 + 2.3), -.17, h * .55), (2.5, .04, h * .62)); [k.box('zari', (s_ * (w / 2 + 2.3) + q, -.20, h * .55), (.08, .03, h * .62)) for q in (-1.18, 1.18)]; k.box('zari', (s_ * (w / 2 + 2.3), -.20, h * .26), (2.5, .03, .14))
        [k.turn('gold', [(0, .34), (.05, .33), (.10, .26), (.13, .10), (.20, 0), (0, .02)], (s_ * (w * .5 + 1.0 + i * .55), -.62, h * .80 - .06 * (i % 2)), 12) for i in range(5)]; k.flag((s_ * (w / 2 + 3.6), .3, h), 3.4); [k.turn('saffron', [(.09, 0), (.13, .08), (.09, .16)], (s_ * (w / 2 + .32), -.48, .3 + j * .17), 7) for j in range(int(h * 4.6))]
    for j in range(25): x = (j / 24 - .5) * (w + 7); k.turn('saffron' if j % 3 else 'white', [(.10, 0), (.15, .09), (.10, .18)], (x, -.40, h + .62 + .28 * abs(math.sin(j / 24 * math.pi * 4))), 7)
    k.obj(name + '_front', name, (c[0], c[1], z), yw); Y.signboard(name + '_sign', sign, 4.6 if not big else 6.4, name, at(0, -.52, h + 1.75 + (.5 if big else 0)), yw)
    if big: q = Y.Kit(); [q.spire('marble', (s_ * 5.2, 1.2, h + .2), 1.35, 4.2) for s_ in (-1, 1)]; q.spire('gold', (0, 1.6, h + 2.9), 1.7, 5.2); q.obj(name + '_spires', name, (c[0], c[1], z), yw)
    return at


def tube(name, C, R, mat, g, nu=64, amp=.18, seed=3, floor=None):
    """A rock passage round the curve C (n, 3), seen from inside. R (n,): its radius. floor: flatten the tube this far under its axis."""
    n = len(C); t = np.gradient(C, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; s = np.cross(t, (0, 0, 1.)); s /= np.linalg.norm(s, axis=1)[:, None]; u = np.cross(s, t); a = np.linspace(0, 2 * math.pi, nu + 1); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    Q, B = np.meshgrid(a, L); cx, cy = np.cos(Q) * 1.3, np.sin(Q) * 1.3; f = 1 + amp * 1.6 * Y.fbm(cx * 1.2 + B * .55, cy * 1.2 - B * .4, 5, seed) + amp * .9 * (np.abs(Y.fbm(cx * 3 + B * 1.3, cy * 3 + B * .9, 4, seed + 5))); rr = R[:, None] * f; dx, dz = np.cos(Q) * rr, np.sin(Q) * rr
    if floor is not None: dz = np.where(dz < -floor, -floor - (-floor - dz) * .12, dz)
    P = C[:, None] + s[:, None] * dx[..., None] + u[:, None] * dz[..., None]; return Y.grid(name, P[..., 0], P[..., 1], P[..., 2], mat, g)
CA, CB = np.array((3000., -3000., 500.)), np.array((3000., -3400., 500.))          # where the two caves really are: far away, reached through a black doorway


def cave_rock(name, c1=(.30, .20, .13), c2=(.10, .065, .045)):
    m = mats.principled(name, c1, .55); n = M.NT(m); P = n('NewGeometry').outputs['Position']; a = n('TexNoise', Scale=.9, Detail=9., Roughness=.62, Vector=P).outputs[0]; b = n('TexNoise', Scale=7., Detail=7., Roughness=.6, Vector=P).outputs[0]; mz = n('Mapping', Vector=P); mz.inputs['Scale'].default_value = (.4, .4, 3.4); l = n('TexNoise', Scale=1.1, Detail=5., Vector=mz.outputs[0]).outputs[0]
    n.l(n.mix(n.rng(l, .38, .64), n.mix(n.rng(a, .35, .65), c1, c2), tuple(x * .55 for x in c2)), n.p.inputs['Base Color']); n.l(n.rng(b, .35, .65, .34, .8), n.p.inputs['Roughness']); n.l(n.bump(n.m('ADD', a, n.m('MULTIPLY', b, .4)), .9, .25), n.p.inputs['Normal']); m['aired'] = 1; return m
def diya(k, at, s=1.): k.turn('ystone' if 0 else 'saffron', [(0, 0), (.07 * s, 0), (.12 * s, .06 * s), (.10 * s, .06 * s), (.05 * s, .03 * s), (0, .03 * s)], at, 12)


def build():
    t0 = time.time(); sc = core.setup(T['CARD']); W = lay_out(); print('ground', time.time() - t0); Y.people(); P = Y.pal(); pl = Y.put_mesh; rock = Y.rockmat(); Y.Light.build(); r = random.Random(5)
    lamps = Y.lamp_spots(W, 15., [(0, W.uh - 4), (W.ub - 14, W.ub + 14), (W.uc - 9, W.uc + 9), (W.ua - 14, W.ua + 14)]); far_l = [(*(W.plaza + np.array((math.cos(a), math.sin(a))) * r_), W.pz, W.n - 1) for r_, n_ in ((15.5, 12),) for a in np.linspace(.2, 6.48, n_, endpoint=False)] + [(*(W.T[W.ua, :2] + W.gu * 9 + np.array((W.gu[1], -W.gu[0])) * q), W.T[W.ua, 2], W.ua) for q in (-9, 0, 9)]; W.build(lamps + far_l); print('mesh', time.time() - t0)
    Y.trail_mesh(W, lamps + far_l[:12], skip=[(0, W.uh + 6), (W.ub - 9, W.ub + 9), (W.uc - 34, W.uc + 9), (W.ua - 30, W.ua + 30), (W.ue - 22, W.n)], end=9)
    # the ground's shadow is cast by a coarse copy, just under it
    q = 5; o = Y.grid('ground_shadow', W.X[::q, ::q], W.Y[::q, ::q], W.Z[::q, ::q] - 1.2, bpy.data.materials['paving'], 'land'); o.visible_camera = False; bpy.data.objects['ground'].visible_shadow = False
    # lamp posts
    k = Y.Kit(); k.box('green', (0, 0, 2.1), (.10, .10, 4.4)); k.box('green', (0, -.45, 4.2), (.07, .95, .07)); k.box('stone', (0, 0, .1), (.35, .35, .6)); lm = k.mesh('lamppost'); bulb = bpy.data.meshes.new('bulb'); import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.13); bm.to_mesh(bulb); bm.free(); bulb.materials.append(Y.lampglow('bulbmat', (1, .60, .26), 7., (.8, .8, .75)))
    for i, (x, y, z, u) in enumerate(lamps): f = W.T[int(u), :2] - np.array((x, y)); yw = face(f); pl('post', lm, 'posts', (x, y, z), yw); pl('bulb', bulb, 'posts', (x + math.sin(yw) * .9, y - math.cos(yw) * .9, z + 4.1)); 
    bpy.context.scene['lamps'] = [float(v) for a in lamps for v in a]
    # ---- Katra: the bazaar on the road in, the town behind it
    hs = [Y.house(i).mesh('house%d' % i) for i in range(12)]; sh = [Y.shop(i).mesh('shop%d' % i) for i in range(9)]; taken = []; u = 74.
    while u < W.uh - 7:
        i = int(u)
        for sd in (-1, 1):
            n = W.side[i] * sd; p = W.T[i, :2] + n * (W.HALF + 1.75); pl('shop', sh[r.randrange(9)], 'town', (*p, W.T[i, 2] + .05), face(-n))
            if i % 9 < 4: q = W.T[i, :2] + n * (W.HALF + 10.3 + r.uniform(0, 1.2)); pl('house', hs[r.randrange(12)], 'town', (*q, W.T[i, 2] + r.uniform(0, .8)), face(-n)); taken.append(q)
        u += 3.75
    for u in range(70, W.uh - 4, 9):          # bunting across the street
        k = Y.Kit(); z = 5.4; wd = W.HALF + 1.6; n = 13
        for i in range(n): x = (i + .5) / n * 2 * wd - wd; s = -.9 * (1 - (x / wd) ** 2); k.add(('cloth', 'zari', 'saffron')[i % 3], [(x - .27, 0, z + s), (x + .27, 0, z + s), (x, .04, z + s - .62)], [(0, 1, 2), (2, 1, 0)]); k.box('white', (x, 0, z + s), (2 * wd / n, .02, .02))
        k.obj('bunting', 'town', tuple(W.T[u]), face(W.dir(u)))
    for _ in range(5200):
        a = r.uniform(0, 6.283); q = np.array((-335, -640)) + np.array((math.cos(a), math.sin(a))) * r.uniform(0, 1) ** .6 * np.array((255, 190)); i = W.near(*q); d = math.hypot(*(q - W.T[i, :2]))
        if d < 21 or any(math.hypot(*(q - b)) < 12.6 for b in taken): continue
        z = float(W.h(*q)); lo = min(float(W.h(*(q + np.array(e)))) for e in ((4, 4), (-4, 4), (4, -4), (-4, -4)))
        if z - lo > 4.5: continue
        taken.append(q); pl('house', hs[r.randrange(12)], 'town', (*q, max(lo, z - 1.5)), face(-W.side[i] * np.sign(((q - W.T[i, :2]) * W.side[i]).sum())) + r.choice((0, 0, 0, 1.57, 3.14)) + r.uniform(-.08, .08))
    print('town', len(taken), time.time() - t0)
    # the gate at the trail head
    i = W.uh + 2; k = Y.Kit(); wd = W.HALF + 1.2
    for s in (-1, 1): k.box('marble', (s * wd, 0, 3.), (1.5, 1.7, 6.4)); k.box('cloth', (s * wd, -.87, 3.), (.9, .05, 4.6)); k.box('gold', (s * wd, 0, 6.3), (1.8, 2., .22)); k.spire('saffron', (s * wd, 0, 6.4), .72, 2.3)
    k.box('marble', (0, 0, 6.9), (2 * wd, 1.5, 1.9)); k.box('gold', (0, 0, 7.95), (2 * wd + .5, 1.8, .2)); k.box('gold', (0, 0, 5.95), (2 * wd, 1.7, .16)); k.spire('marble', (0, 0, 8.), 1.15, 3.6); yw = face(-W.dir(i)); k.obj('gate', 'town', tuple(W.T[i]), yw); f = -W.dir(i); Y.signboard('gate_sign', 0, 6.4, 'town', tuple(W.T[i] + np.array((f[0] * .80, f[1] * .80, 6.92))), yw)
    # ---- Banganga: the stream, a bathing ghat, a little temple, the rock the arrow opens
    st, zs = W.st, W.zs; t = np.gradient(st, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; sd = np.c_[t[:, 1], -t[:, 0]]; X = np.stack([st[:, 0] + sd[:, 0] * q for q in (-4.6, -2.3, 0, 2.3, 4.6)]); Yy = np.stack([st[:, 1] + sd[:, 1] * q for q in (-4.6, -2.3, 0, 2.3, 4.6)]); m = mats.principled('water', (.03, .12, .13), .12); n = M.NT(m); a = n('Attribute'); a.attribute_name = 'flow'; tv = n('Value'); tv.name = 'time'; mp = n('CombineXYZ'); sp = n('SeparateXYZ', Vector=a.outputs['Vector']); n.l(sp.outputs[0], mp.inputs[0]); n.l(n.m('ADD', n.m('MULTIPLY', sp.outputs[1], .30), n.m('MULTIPLY', tv.outputs[0], -1.1)), mp.inputs[1]); z1 = n('TexNoise', Scale=1.1, Detail=8., Roughness=.65, Distortion=.6, Vector=mp.outputs[0]).outputs[0]
    n.l(n.mix(n.rng(z1, .50, .66), n.mix(n.rng(z1, .3, .5), (.012, .085, .090), (.045, .21, .20)), (.70, .80, .80)), n.p.inputs['Base Color']); n.l(n.bump(z1, .6, .5), n.p.inputs['Normal']); o = Y.grid('stream', X, Yy, np.stack([zs] * 5) + .12, m, 'land'); fl = o.data.attributes.new('flow', 'FLOAT_VECTOR', 'POINT'); fl.data.foreach_set('vector', np.stack([np.stack([np.full(len(st), q) for q in (-4.6, -2.3, 0, 2.3, 4.6)]), np.stack([np.arange(len(st)) * 1.5] * 5), np.zeros((5, len(st)))], -1).astype(np.float32).ravel())
    ub = W.ub; j = int(np.argmin(np.hypot(st[:, 0] - W.T[ub, 0], st[:, 1] - W.T[ub, 1]))); s = 1. if ((st[j] - W.T[ub, :2]) * W.side[ub]).sum() > 0 else -1.; nb = W.side[ub] * s; W_ = dict(bs=s, bj=j); c = W.T[ub].copy(); yb = face(nb); L = math.hypot(*(st[j] - c[:2])); k = Y.Kit(); drop = c[2] - zs[j]
    for i in range(7): k.box('wall1' if i % 2 == 0 else 'stone', (0, -(W.HALF + .5 + i * .95), -.06 - (i + .5) * drop / 7 - 1.), (17., 1.0, 2.2))
    [k.box('stone', (s_ * 8.9, -(W.HALF + 3.8), -.9), (.9, 7.2, 3.4)) for s_ in (-1, 1)]; [k.spire('marble', (s_ * 8.9, -(W.HALF + 7.), .8), .5, 1.6) for s_ in (-1, 1)]; k.obj('ghat', 'bang', tuple(c), yb)
    at = lambda x, y, z=0.: c + np.array((*(-np.array((math.cos(yb), math.sin(yb))) * -x), 0)) * 1. + np.array((nb[0] * y, nb[1] * y, z)); q = at(0, L + 6.8, 0); zr = float(W.h(q[0], q[1])); W_['spring'] = [float(v) for v in (*(at(0, L + 2.6)[:2]), zs[j] + 1.6)]
    for i, (x, y, z, s3) in enumerate(((0, L + 5.6, zs[j] - c[2] + .6, (5.2, 3., 3.6)), (-6.4, L + 7., zs[j] - c[2] + 1., (4.2, 3.2, 4.6)), (6.2, L + 7.2, zs[j] - c[2] + .8, (4., 3., 3.8)))): Y.boulder('brock%d' % i, s3, rock, 'bang', tuple(at(x, y, z)), 11 + i, 5, .32, yb)
    k = Y.Kit(); k.box('marble', (0, 0, .3), (6., 6., .9)); k.box('wall0', (0, 0, 2.5), (4., 4., 3.8)); k.box('black', (0, -2.02, 2.1), (1.4, .05, 2.6)); k.box('cloth', (0, -2.06, 3.7), (3.4, .05, .5)); k.box('gold', (0, 0, 4.45), (4.6, 4.6, .18)); k.spire('saffron', (0, 0, 4.5), 1.75, 5.4); k.flag((2.6, -2.4, .7), 7.); g = W.side[ub + 19] * -s; q = W.T[ub + 19, :2] + g * 6.6; k.obj('btemple', 'bang', (*q, W.T[ub + 19, 2] - .2), face(-g)); e2 = W.dir(ub)[:2]; bs_ = c + np.array((*(e2 * 11.4 + nb * 3.6), 3.3)); ys_ = face(-e2 - nb * .5); Y.signboard('bsign', 1, 4.4, 'bang', tuple(bs_), ys_); k = Y.Kit(); [k.box('wood', (x, .08, -1.5), (.14, .14, 4.6)) for x in (-1.9, 1.9)]; k.obj('bsignp', 'bang', tuple(bs_), ys_)
    # ---- Charan Paduka: an open pavilion over a marble slab with her footprints
    uc = W.uc; c = np.array((*W.shrine, W.T[uc, 2])); f = W.T[uc, :2] - W.shrine; f = f / np.hypot(*f); yc = face(f); k = Y.Kit(); k.box('marble', (0, 0, .1), (8.4, 8.4, .5)); k.box('marble', (0, 0, .42), (7.2, 7.2, .3)); [k.turn('marble', [(.34, 0), (.34, .3), (.22, .4), (.19, 2.6), (.30, 2.9), (.30, 3.1)], (x * 3., y * 3., .55), 16) for x in (-1, 1) for y in (-1, 1)]; k.box('marble', (0, 0, 3.8), (7.6, 7.6, .34)); k.box('cloth', (0, -3.83, 3.8), (7.4, .05, .30)); k.box('gold', (0, 0, 4.02), (8., 8., .12)); k.spire('saffron', (0, 0, 4.05), 2.5, 6.4); [k.spire('saffron', (x * 2.9, y * 2.9, 4.05), .8, 2.2) for x in (-1, 1) for y in (-1, 1)]
    for j in range(46): a = j / 46 * 2 * math.pi; k.turn('saffron' if j % 4 else 'cloth', [(x_ * .82, z_ * .82) for x_, z_ in Y.MARI], (math.cos(a) * 1.45, -1.2 + math.sin(a) * 1.15, .97), 24, (8, .10))
    k.box('marble', (0, -1.2, .80), (3.3, 2.7, .34)); k.flag((4., 3.6, .5), 9.); k.obj('paduka', 'char', tuple(c), yc); Y.signboard('csign', 2, 5.2, 'char', tuple(c + np.array((f[0] * 3.95, f[1] * 3.95, 4.75))), yc); foot = [(0, -.36), (.10, -.33), (.135, -.22), (.115, -.05), (.12, .08), (.165, .20), (.16, .32), (.05, .37), (-.08, .345), (-.135, .24), (-.12, .08), (-.095, -.10), (-.115, -.24), (-.08, -.33)]; gm = mats.principled('footgold', (.86, .36, .05), .35, .9); gm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1., .30, .03, 1); gm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .32
    vs, fs = [], []
    for sx in (-1, 1):
        for poly in [foot] + [[(tx + math.cos(a) * tr, ty + math.sin(a) * tr * 1.2) for a in np.linspace(0, 2 * math.pi, 12, endpoint=False)] for tx, ty, tr in ((-.095, .46, .058), (-.005, .485, .043), (.065, .47, .038), (.122, .435, .034), (.168, .385, .030))]: j = len(vs); vs += [((x * sx + sx * .32) * 1.15, (y * 1.15) - .02, 0) for x, y in poly]; fs.append(tuple(range(j, j + len(poly))) if sx > 0 else tuple(range(j + len(poly) - 1, j - 1, -1)))
    me = bpy.data.meshes.new('feet'); me.from_pydata(vs, [], fs); me.materials.append(gm); R3 = Matrix.Rotation(yc, 3, 'Z'); q = c + np.array(R3 @ V((0, -1.2, .985))); pl('feet', me, 'char', tuple(q), yc + math.pi); W_['feet'] = [float(v) for v in q]
    # ---- Ardhkuwari: the cave of nine months, and the halt round it
    ua = W.ua; g = W.gu; z = W.T[ua, 2]; c = W.T[ua, :2] + g * 11.; cave_mouth(W, 'ardh', c, z, -g, 2.2, 3.2, 3, (15, 9, 13), 3, rock); al = W.side[ua] * 0 + W.dir(ua)[:2] / np.hypot(*W.dir(ua)[:2]); hb = [Y.house(40 + i, f_, w_, 8., 'wall%d' % c_, .7, 12.).mesh('halt%d' % i) for i, (f_, w_, c_) in enumerate(((3, 14, 0), (4, 11, 1), (2, 16, 0), (3, 12, 2)))]
    for i, (a, b, mi, dy) in enumerate(((-24, 8.5, 0, 0), (24, 8.5, 1, 0), (-40, 8.6, 2, 0), (39, 8.6, 3, 0), (-31, 19, 1, 5), (30, 20, 0, 5), (0, 40, 0, 11), (-22, 34, 3, 10), (22, 36, 1, 11))):
        p = W.T[ua, :2] + np.array((W.gu[1], -W.gu[0])) * a + W.gu * b; gg = W.gu; q_ = ua
        if not far_from(W, p, 9.5): continue
        pl('halt', hb[mi], 'ardh', (*p, W.T[q_, 2] + dy + (0 if b > 0 else -.3)), face(-gg * np.sign(b)))
    # tin shelters over the path, as on the real track
    k = Y.Kit(); [k.box('blue', (s * 1.45, 0, 3.55), (3.2, 12., .07), 0, 0) for s in (-1, 1)]; [k.box('white', (s * 2.7, y, 1.7), (.10, .10, 3.6)) for s in (-1, 1) for y in (-5.6, 0, 5.6)]; blue = k.mesh('shelter')
    for u0, u1 in ((W.ua + 330, W.ua + 420), (W.ua + 820, W.ua + 900), (W.ua + 1330, W.ua + 1420)):
        for u in range(u0, u1, 12): d = W.dir(u); pl('shelter', blue, 'land', tuple(W.T[u]), math.atan2(d[1], d[0]) - math.pi / 2)
    # ---- the Bhawan: white halls stepped round a court, the holy cave at its head
    g = W.gb; c = W.plaza + g * 15.; at = cave_mouth(W, 'bhaw', c, W.pz, -g, 2.6, 3.6, 0, (19, 10, 17), 8, rock, True); al = np.array((-g[1], g[0])); k = Y.Kit(); n = 24
    for i in range(n): a = 2 * math.pi * i / n; k.add('wall1' if i % 2 else 'wall0', [(0, 0, 0), (math.cos(a) * 17, math.sin(a) * 17, 0), (math.cos(a + 2 * math.pi / n) * 17, math.sin(a + 2 * math.pi / n) * 17, 0)], [(0, 1, 2)])
    for rr, m_ in ((5.2, 'cloth'), (4.8, 'marble')): k.turn(m_, [(0, .015 + (5.3 - rr) * .02), (rr, .015 + (5.3 - rr) * .02)], (0, 0, 0), 48)
    k.obj('court', 'bhaw', (*W.plaza, W.pz + .15), 0.); pb = [Y.house(60 + i, f_, w_, 9., c_, .85, 26.).mesh('hall%d' % i) for i, (f_, w_, c_) in enumerate(((5, 20, 'wall1'), (6, 15, 'wall0'), (4, 24, 'wall1'), (7, 13, 'wall1'), (5, 17, 'wall0')))]
    for i, (x, y, mi, dz, tn) in enumerate(((-28, 9, 0, 0, .5), (28, 8, 1, 0, -.5), (-31, -8, 2, -1, 1.2), (31, -9, 4, -1, -1.2), (-47, 20, 3, 6, .4), (46, 19, 0, 6, -.4), (-22, 32, 1, 12, .2), (24, 33, 3, 12, -.2), (-60, 4, 4, 1, .8), (60, 2, 2, 1, -.8), (2, 47, 2, 21, 0), (-44, 41, 4, 17, .2), (45, 42, 1, 17, -.2), (-24, -27, 3, -9, 2.4), (25, -28, 0, -9, -2.4), (-76, 18, 1, 5, .5), (75, 18, 4, 5, -.5))):
        p = W.plaza + al * -x + g * y; z = max(float(W.h(*p)) - 1., W.pz + dz * .55 - 3)
        if not far_from(W, p, 11., ((W.plaza, W.bh, 17.), (W.plaza, W.plaza - g * 90, 15.))): continue
        pl('hall', pb[mi], 'bhaw', (*p, z), face(-g) + tn)
    # ---- Bhairon's temple on its hill, the ropeway up to it
    z = W.bz; k = Y.Kit(); k.box('marble', (0, 0, -.7), (17, 19, 1.7)); [k.box('marble' if i_ % 2 else 'wall1', (0, -10.4 - 1.8 * i_, -.62), (5.6, 1.78, 1.5)) for i_ in range(7)]; k.box('stone', (0, 0, -2.6), (20, 22, 2.8)); k.box('wall1', (0, 3.4, 2.7), (7., 7., 5.)); [k.box('cloth', (0, 3.4, q), (7.1, 7.1, .28)) for q in (.9, 4.9)]; k.box('gold', (0, 3.4, 5.25), (7.8, 7.8, .2)); k.spire('saffron', (0, 3.4, 5.3), 3.1, 9.5); [k.spire('saffron', (a * 2.8, 3.4 + b * 2.8, 5.3), 1.1, 3.6) for a in (-1, 1) for b in (-1, 1)]; k.box('black', (0, -.14, 2.), (1.9, .08, 3.3)); [k.box('marble', (s * 1.25, -.2, 2.), (.5, .3, 3.6)) for s in (-1, 1)]; k.box('gold', (0, -.2, 3.9), (3.2, .34, .3)); [k.turn('marble', [(.42, 0), (.42, .4), (.26, .55), (.23, 3.3), (.40, 3.6), (.40, 3.8)], (x, y, .1), 16) for x in (-3., 3.) for y in (-6., -2.6)]; k.box('marble', (0, -4.2, 4.1), (7.4, 5.4, .4)); k.box('gold', (0, -4.2, 4.35), (7.8, 5.8, .14)); k.spire('saffron', (0, -4.2, 4.4), 1.9, 3.8); [k.flag((s * 7.4, -7.6, 0), 9., 'cloth', 2.2) for s in (-1, 1)]; [k.box('marble', (s * 8.3, 0, .55), (.25, 18.6, 1.)) for s in (-1, 1)]; [k.box('marble', (s * 5.6, -9.3, .55), (5.4, .25, 1.)) for s in (-1, 1)]
    tb = W.bh - W.plaza; tb = tb / np.hypot(*tb); W_['byaw'] = float(face(-tb)); k.obj('btem', 'bhai', (*W.bh, z), face(-tb)); rp = np.array(Y.ll(*np.array(W.J['ropeway']).T)).T; a, b = np.array((*rp[0], float(W.h(*rp[0])) + 9)), np.array((*(W.bh + np.array((tb[1], -tb[0])) * -21), W.bz + 9)); rp_ = np.linspace(0, 1, 40)[:, None]; cb = a + (b - a) * rp_; cb[:, 2] -= 16 * np.sin(rp_[:, 0] * math.pi)
    for s in (-1.2, 1.2): M.tube('cable%g' % s, cb + np.array((s, 0, 0)), .06, P['tank'], 'bhai')
    k = Y.Kit(); k.box('red', (0, 0, -1.9), (2., 2.6, 2.)); k.box('dark', (0, 0, -1.6), (2.06, 2.3, .9)); k.box('white', (0, 0, -.8), (2.1, 2.7, .12)); k.box('tank', (0, 0, -.4), (.1, .1, .9)); cab = k.mesh('cabin'); [pl('cabin%d' % i, cab, 'bhai', tuple(cb[int(8 + i * 11)])) for i in range(3)]; bpy.context.scene['cable'] = [float(v) for v in cb.ravel()]
    # ---- the forest
    clear = [(-335, -640, 235), (*W.T[ub, :2], 30), (*W.shrine, 11), (*W.ardh, 22), (*W.T[ua + 26, :2], 17), (*W.T[ua - 28, :2], 17), (*W.plaza, 40), (*(W.plaza + W.gb * 24), 34), (*W.bh, 34)] + [(*W.T[uc - k_, :2], 11) for k_ in (8, 16, 24, 34)] + [(*(W.T[ua, :2] - W.gu * k_), 15) for k_ in (14, 30, 46)] + [(*(W.plaza + (W.bh - W.plaza) * k_), 20) for k_ in (.1, .2, .3)] + [(*(W.plaza + np.array((-g[1], g[0])) * s + W.gb * 14), 24) for s in (-62, -42, 42, 62)] + [(*W.T[u, :2], 15.5) for u in range(60, W.uh, 12)]
    Y.forest(W, 88000, 7, clear); print('forest', time.time() - t0)
    # ---- inside the two caves
    cr = cave_rock('caverock'); v = np.linspace(0, 1, 170); C = np.stack([1.5 * np.sin(v * 7.) * (.3 + v), v * 34, .7 * np.sin(v * 5.) - .2 * v], -1) + CA; R = 1.45 + 2.5 * np.exp(-((v - .42) / .10) ** 2) - .55 * np.exp(-((v - .78) / .10) ** 2); tube('garbh', C, R, cr, 'cave1', floor=1.1); W_['g'] = 0; k = Y.Kit(); L1 = []
    for q, sd in ((.14, 1), (.22, -1), (.33, 1), (.40, -1), (.47, 1), (.56, -1), (.62, -1), (.66, 1), (.71, -1), (.76, 1), (.81, -1), (.86, 1), (.92, -1)): i = int(q * 169); p = C[i] - CA + np.array((sd * R[i] * .72, 0, -.92)); diya(k, tuple(p), 1.3); L1.append(p + CA + np.array((0, 0, .16)))
    k.box('stone', (C[72][0] - CA[0], C[72][1] - CA[1] + 1.7, -1.0), (2.2, 1.6, .75)); k.obj('garbh_things', 'cave1', tuple(CA)); W_['seat'] = [float(x) for x in (C[72][0], C[72][1] + 1.6, CA[2] - .62)]
    v = np.linspace(0, 1, 150); C2 = np.stack([.5 * np.sin(v * 4.), v * 19, 0 * v], -1) + CB; R2 = 1.35 + 1.75 * ss((v - .45) / .35); R2[-1] = .05; R2[-2] = 1.8; tube('sanct', C2, R2, cr, 'cave2', 90, .16, 8, floor=1.15); q = C2[128] - CB; k = Y.Kit(); x0, y0 = q[0], q[1]; k.box('marble', (x0, y0 + .1, -.98), (4.3, 1.9, .5)); k.box('marble', (x0, y0 + .35, -.62), (3.5, 1.3, .34)); k.box('zari', (x0, y0 - .31, -.62), (3.5, .03, .12)); k.box('cloth', (x0, y0 - .86, -.93), (4.2, .03, .36)); k.box('zari', (x0, y0 - .88, -1.06), (4.2, .03, .06)); L2 = []
    pr = {'kali': (.030, .024, .024), 'laksh': (.42, .125, .075), 'saras': (.66, .61, .54)}
    for nm, x, h_ in (('kali', .98, .50), ('laksh', 0, .60), ('saras', -.98, .50)):         # as the devotee sees them: Kali on the right, Lakshmi in the middle, Saraswati on the left
        m = mats.principled('pindi_' + nm, pr[nm], .42); n_ = M.NT(m); z1 = n_('TexNoise', Scale=5., Detail=8., Roughness=.6, Vector=n_('TexCoord').outputs['Object']).outputs[0]; n_.l(n_.mix(n_.rng(z1, .35, .68), pr[nm], tuple(c_ * .5 for c_ in pr[nm])), n_.p.inputs['Base Color']); n_.l(n_.bump(z1, .5, .05), n_.p.inputs['Normal']); m['aired'] = 1; Y.boulder('pindi_' + nm, (.30, .27, h_), m, 'cave2', tuple(CB + np.array((x0 + x, y0 + .35, -.42 + h_ * .35))), 5 + int(x * 3), 5, .10)
        t_ = -.42 + h_ * .35 + h_ * .80; [k.turn('gold', [(rr * .24, zz), (rr * .27, zz + .05), (rr * .24, zz + .10)], (x0 + x, y0 + .35, t_), 40) for rr, zz in ((1., 0), (.86, .10))]; [k.turn('gold', [(.028, .16), (.040, .22), (.022, .30), (0, .36 + .10 * (abs(j) < 1))], (x0 + x + j * .085, y0 + .35 - .20 * math.sqrt(max(0, 1 - (j * .085 / .24) ** 2)), t_), 10) for j in (-2, -1, 0, 1, 2)]; k.turn('gold', [(0, .55), (.02, .52), (.02, .30), (.32, .27), (.33, .23), (.30, .22)], (x0 + x, y0 + .4, t_ + .30), 40)
        for j in range(30): a = math.pi * (j / 29); k.turn(('saffron', 'cloth', 'white')[j % 3], [(.045, 0), (.062, .035), (.04, .07)], (x0 + x + math.cos(a) * .33, y0 + .35 - .10 - math.sin(a) * .20, -.42 + .40 - .30 * math.sin(a)), 7)
        k.box('cloth', (x0 + x, y0 + .86, .30), (.92, .05, 1.7)); [k.box('zari', (x0 + x + s * .44, y0 + .83, .30), (.05, .03, 1.7)) for s in (-1, 1)]
    for j in range(60): k.turn(('saffron', 'cloth', 'zari')[j % 3], [(.05, 0), (.075, .035), (.04, .075)], (x0 + random.Random(j).uniform(-2., 2.), y0 - .05 - random.Random(j + 99).uniform(0, .7), -.73), 7)
    for x in (-1.9, -1.45, -.52, .52, 1.45, 1.9): diya(k, (x0 + x, y0 - .55, -.73), 1.2); L2.append(CB + np.array((x0 + x, y0 - .55, -.60)))
    for i, q_ in enumerate((.18, .34, .5)): p = C2[int(q_ * 149)] - CB + np.array(((-1) ** i * R2[int(q_ * 149)] * .70, 0, -1.02)); diya(k, tuple(p), 1.3); L2.append(p + CB + np.array((0, 0, .15)))
    [k.turn('gold', [(0, .30), (.04, .29), (.09, .22), (.12, .08), (.18, 0), (0, .02)], (x0 + (j - 3) * .5, y0 - .9, 1.75 - .12 * (j % 2)), 14) for j in range(7)]; k.obj('sanct_things', 'cave2', tuple(CB)); W_['alt'] = [float(x) for x in CB + np.array((x0, y0 + .35, .05))]
    for nm, L, e in (('cave1', L1, 14.), ('cave2', L2, 13.)):
        for i, p in enumerate(L): o = core.point_light('%s_l%d' % (nm, i), tuple(p + np.array((0, -.05, .14))), e, (1, .52, .20), .05, nm); o.data.use_shadow = i % 2 == 0; o['e'] = e
    o = core.point_light('cave2_key', tuple(np.array(W_['alt']) + np.array((-.3, -2.4, 1.2))), 60., (1, .72, .45), .4, 'cave2'); o['e'] = 60.; o = core.point_light('cave1_moon', tuple(C[72] + np.array((.4, .6, 2.6))), 90., (.55, .72, 1.), .25, 'cave1'); o['e'] = 90.
    o = core.point_light('cave_torch', (0, 0, -50), 0., (1, .56, .26), .3, 'spirits'); o.data.use_shadow = False          # goes with the camera through the caves
    fl = bpy.data.meshes.new('flames'); W_['flames'] = [[float(x) for x in p] for p in L1 + L2]
    # ---- figures of light and shadow
    def spirit(name, core_, rim, k0, k1, img=None):
        m = mats.principled(name, (0, 0, 0), 1.); m.use_fake_user = True; n = M.NT(m); fr = n('LayerWeight', Blend=.35).outputs['Facing']; ge = n('NewGeometry'); up = n('SeparateXYZ', Vector=ge.outputs['Normal']).outputs[2]; z1 = n('TexNoise', Scale=3.5, Detail=5., Vector=ge.outputs['Position']).outputs[0]; e = n('Emission'); q = n('Value'); q.name = 'k'; q.outputs[0].default_value = 1.; al = n('Value'); al.name = 'alpha'; al.outputs[0].default_value = 1.; 
        if img:          # the weave of the real saree: its flowers in gold on red
            tx = n('TexImage'); tx.image = img; hs = n('SeparateColor', Color=tx.outputs[0]); core_ = n.mix(n.rng(n.m('SUBTRACT', hs.outputs[0], hs.outputs[2]), .10, .34), core_, (.95, .40, .07))
        lit = n.m('POWER', n.m('MULTIPLY', n.m('ADD', up, 1.05), .5), 1.4); n.l(n.mix(n.m('POWER', fr, 2.4), core_, rim), e.inputs[0]); n.l(n.m('MULTIPLY', q.outputs[0], n.m('ADD', n.m('MULTIPLY', n.m('ADD', .16, n.m('MULTIPLY', lit, n.m('ADD', .75, z1))), k0), n.m('MULTIPLY', n.m('POWER', fr, 2.2), k1))), e.inputs[1]); t = n('BsdfTransparent'); x = n('MixShader'); n.l(al.outputs[0], x.inputs[0]); n.l(t.outputs[0], x.inputs[1]); n.l(e.outputs[0], x.inputs[2]); n.l(x.outputs[0], n.out.inputs['Surface']); m['aired'] = 1; return m
    si = next(n_.image for m_ in bpy.data.meshes['maa_stand'].materials if m_ and m_.name.lower().startswith('outfit') for n_ in m_.node_tree.nodes if n_.type == 'TEX_IMAGE' and n_.outputs['Color'].links and 'ormal' not in n_.image.name); print('saree', si.name); gs = spirit('maa_skin', (.95, .40, .10), (1., .80, .42), .62, 3.2); gc = spirit('maa_cloth', (.34, .010, .006), (1., .56, .18), .95, 2.8, si); gh = spirit('maa_hair', (.030, .008, .003), (1., .55, .18), .5, 1.7); bk = spirit('bhai_dark', (.010, .008, .012), (.42, .050, .025), .5, 1.1); spirit('bhai_gold', (1., .46, .12), (1., .84, .5), .7, 3.)
    for me in [m for m in bpy.data.meshes if m.name.startswith('maa_')]:
        for i, m in enumerate(me.materials): nm = (m.name if m else '').lower(); me.materials[i] = gc if nm.startswith('outfit') else gh if 'hair' in nm or 'lash' in nm else gs
    from rk import yagna, dwarka; Tl = yagna.Tailor(); ps = {('bw%d' % i): dwarka.walking(i / 10) for i in range(10)}; ps.update(bstand=yagna.POSES['stand'], bkneel=yagna.POSES['kneel'], bfall=yagna.POSES['fall'], bpranam=yagna.POSES['pranam'])
    for nm, p in ps.items(): me = Tl.mesh(p, 'rishi', 1, 1).copy(); me.name = nm; me.use_fake_user = True; [me.materials.__setitem__(i, bk) for i in range(len(me.materials))]
    for o in [o for o in bpy.data.objects if o.name.startswith('tailor') or any(c.name == 'csrc' for c in o.users_collection)]: bpy.data.objects.remove(o)
    pl('maa', bpy.data.meshes['maa_w0'], 'spirits', (0, 0, -50)).visible_shadow = False; pl('bhai', bpy.data.meshes['bw0'], 'spirits', (0, 0, -50)); gl = core.point_light('maalight', (0, 0, -50), 0., (1, .60, .22), .5, 'spirits'); gl.data.use_shadow = False
    Y.line_of_light(W, a=W.uh - 140); Y.Sprites('glow', 1200); Y.Sprites('motes', 1500, power=1.6, core_=.9); Y.Sprites('beams', 24, power=1.5); Y.Sprites('spray', 1200, power=1.1, core_=.25)
    # still people at the stops
    sp = []; pick = lambda a: r.choice(Y.WHO) + a
    def ring(c, z, r0, r1, n_, a0, a1, to, kind='_pray'):
        for _ in range(n_): a = r.uniform(a0, a1); q = c + np.array((math.cos(a), math.sin(a))) * r.uniform(r0, r1); sp.append((pick(kind if r.random() < .75 else '_w0'), (*q, z), face(np.array(to) - q) + r.uniform(-.25, .25)))
    aa = math.atan2(-W.gu[1], -W.gu[0]); c = W.T[ua, :2] + W.gu * 11; [sp.append((pick('_pray' if r.random() < .4 else '_w0'), (*(c - W.gu * (3.4 + i * .85) + np.array((-W.gu[1], W.gu[0])) * (1.9 + .15 * math.sin(i) + (i % 2) * .7) * s), W.T[ua, 2] + .1), face(W.gu))) for i in range(6) for s in (-1, 1)]
    c = W.T[ub]; [sp.append((pick('_pray'), tuple(c + np.array((*(nb * (W.HALF + .9 + q * 1.9)), 0)) + np.array((*(np.array((-nb[1], nb[0])) * x), .1 - (q * 2 + .5) * drop / 7))), face(nb))) for x, q in ((-6.8, 0), (-5.6, 1), (5.4, 1), (6.9, 0), (-7.3, 2), (7.2, 2))]
    a = math.atan2(*(-tb)[::-1]); [sp.append((pick('_pray' if r.random() < .7 else '_cheer0'), (*(W.bh - tb * r.uniform(7.4, 11.) * 1. + np.array((-tb[1], tb[0])) * (r.choice((-1, 1)) * r.uniform(2.6, 7.))), z + .16), face(tb) + r.uniform(-.2, .2))) for _ in range(26)]
    Y.standing(None, sp); Y.Yatris(W, 400, 3, dense=((W.ub - 40, W.ub + 40, 22), (W.ua - 60, W.ua + 70, 60), (W.ua + 90, W.ua + 260, 90), (W.uh - 90, W.uh, 50), (W.n - 120, W.n - 30, 26)))
    bpy.context.scene['W_'] = json.dumps(W_); Y.breathe_all(); bpy.ops.wm.save_as_mainfile(filepath=WORLD, compress=False); print('SAVED', time.time() - t0, 's', os.path.getsize(WORLD) // 1000000, 'MB')


if 'build' in A: build()
else:
    import importlib.util; s_ = importlib.util.spec_from_file_location('fly', os.path.join(ROOT, 'blender/vaishno_fly.py')); m_ = importlib.util.module_from_spec(s_); s_.loader.exec_module(m_); m_.main(sys.modules[__name__])
