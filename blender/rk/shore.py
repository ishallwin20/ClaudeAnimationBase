# rk/shore.py: a tropical shore from a few centimetres up, and the small creatures on it. 1 unit = 10 cm.
#   Beach(box)      sand with dunes and ripples (.z(x, y)), shells, pebbles, grass tufts   ·   burrow(at, yaw) a hole under roots, seen from inside
#   Crab            a ghost crab: put(loc, yaw, claws, snap, walk, t)    Fish  put(loc, fwd, t, k)    Gulls  put(t)    Butterfly  put(loc, t, yaw)
#   palm(...)       a coconut palm       coconut(...)                    Bubbles, Spray (drops thrown up)
# First used by reel/squirrel-setu.
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler
from . import core, mats, macro as M, sculpt as SC, squirrel as SQ, setu
from .macro import NT
from .surasa import _fbm as fbm
V = Vector; ssn = SQ.ssn; D2R = math.pi / 180


def matte(m, r=.88):
    p = m.node_tree.nodes['Principled BSDF']; [m.node_tree.links.remove(l) for l in list(p.inputs['Roughness'].links)]; p.inputs['Roughness'].default_value = r; p.inputs['Specular IOR Level'].default_value = .2; return m


def sand_mat(name='shoresand', wet=0., tint=(1.15, 1.0, .82)):
    """Pale sand; node 'wetline' (a height): below it the sand is dark and shines."""
    m = mats.pbr_mat(name, 'Ground054', .28, tint, 1., 1.4); n = NT(m); p = n.p; c = p.inputs['Base Color'].links[0].from_socket; z = n('SeparateXYZ', Vector=n('NewGeometry').outputs['Position']).outputs[2]; nz = n('TexNoise', Scale=.5, Detail=4., Vector=n('NewGeometry').outputs['Position']); w = n('Value'); w.name = 'wetline'; w.outputs[0].default_value = -999.
    k = n.rng(n.m('SUBTRACT', n.m('ADD', z, n.m('MULTIPLY', nz.outputs[0], .5)), w.outputs[0]), 0., .7, 1., 0.); n.l(n.mix(k, c, n.mix(1., c, (.42, .37, .33), 'MULTIPLY')), p.inputs['Base Color']); old = p.inputs['Roughness'].links[0].from_socket; r = n('Mix'); n.l(k, r.inputs[0]); n.l(old, r.inputs[2]); r.inputs[3].default_value = .16; n.l(r.outputs[0], p.inputs['Roughness']); m['wet'] = 1; return m


class Beach:
    """box = (x0, x1, y0, y1); slope = metres fallen per metre along slope_dir; clear = (x, y, r) places kept free of clutter."""
    def __init__(self, box=(-46, 46, -20, 170), cell=.24, amp=1.0, slope=0., slopex=0., x_from=30., seed=3, g='beach', clear=(), tufts=26, haze=5200., litter=1.):
        x0, x1, y0, y1 = box; self.box, self.cell = box, cell; X, Y = np.meshgrid(np.arange(x0, x1, cell, dtype=np.float32), np.arange(y0, y1, cell, dtype=np.float32), indexing='ij'); O = X * 0
        self.h = (amp * 2.6 * (fbm((X, Y, O), .045, seed, 3) - .47) + amp * .55 * (fbm((X, Y, O + 3), .32, seed + 1, 4) - .47) + .035 * np.sin((Y + 2.2 * fbm((X, Y, O), .22, seed + 2, 2) * 9) * 3.1) - slope * (Y - y0) - slopex * np.maximum(X - x_from, 0)).astype(np.float32); self.mat = setu.fog(sand_mat(g + 'sand'), haze); nx, ny = X.shape; i = np.arange((nx - 1) * ny).reshape(nx - 1, ny)[:, :-1].ravel(); q = np.stack([i, i + ny, i + ny + 1, i + 1], 1).astype(np.int32); me = bpy.data.meshes.new(g); n = len(q)
        me.vertices.add(nx * ny); me.vertices.foreach_set('co', np.stack([X, Y, self.h], -1).astype(np.float32).ravel()); me.loops.add(n * 4); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(n, dtype=np.int32) * 4); me.polygons.foreach_set('use_smooth', np.ones(n, bool)); me.update(calc_edges=True); me.materials.append(self.mat); self.o = M.link(bpy.data.objects.new(g, me), g)
        rs = np.random.RandomState(seed + 7); ok = lambda x, y: all((x - a) ** 2 + (y - b) ** 2 > r * r for a, b, r in clear)
        # shells, pebbles, twigs
        sm = mats.MATS.get('shellm') or setu.fog(M.col_mat('shellm', .35, .3, noise=.15), haze); n = int(420 * litter); P = np.array([(x, y) for x, y in zip(rs.uniform(x0 * .6, x1 * .6, n), rs.uniform(y0, min(y1, y0 + 130), n)) if ok(x, y)]); th = np.linspace(0, 1, 60)
        fan = [(0, 0, 0)] + [(math.sin(a) * r * .5, math.cos(a) * r * .55, .16 * math.sin(r * 2.6) + .018 * math.cos(a * 17)) for r in (.4, .75, 1.) for a in np.linspace(-1.05, 1.05, 23)]; ff = [(0, 1 + i, 2 + i) for i in range(22)] + [(1 + 23 * k + i, 1 + 23 * (k + 1) + i, 2 + 23 * (k + 1) + i, 2 + 23 * k + i) for k in range(2) for i in range(22)]; a = P[::3]; S = M.Swarm(g + 'fan', fan, ff, len(a), sm, g, np.array([(.86, .62, .50), (.92, .84, .74), (.72, .42, .36), (.90, .74, .52)])[rs.randint(0, 4, len(a))]); S.put(np.stack([a[:, 0], a[:, 1], self.z(a[:, 0], a[:, 1]) + .02], -1), np.stack([rs.uniform(-.35, .35, len(a)), rs.uniform(-.35, .35, len(a)), rs.uniform(0, 6.28, len(a))], -1), rs.uniform(.16, .52, len(a)))
        va, fa = setu.rock(77, 2, None); b = P[1::3]; S = M.Swarm(g + 'peb', va, fa, len(b), sm, g, np.array([(.40, .34, .29), (.55, .47, .38), (.28, .25, .24)])[rs.randint(0, 3, len(b))]); sz = .05 + .32 * rs.rand(len(b)) ** 3; S.put(np.stack([b[:, 0], b[:, 1], self.z(b[:, 0], b[:, 1]) + sz * .2], -1), rs.rand(len(b), 3) * 6.28, sz)
        # tufts of beach grass
        gm = mats.MATS.get('grassm') or setu.fog(SQ.fur_mat('grassm', 1.25, .5, .6, .35), haze); GP, GC = [], []
        for _ in range(tufts * 3):
            x, y = rs.uniform(x0 * .75, x1 * .75), rs.uniform(y0, min(y1, y0 + 120))
            if not ok(x, y) or len(GP) >= tufts: continue
            n = 90; a = rs.uniform(0, 6.28, n); L = rs.uniform(2.2, 5.6, n) * rs.uniform(.7, 1.2); o = np.stack([x + np.cos(a) * rs.uniform(0, .8, n), y + np.sin(a) * rs.uniform(0, .8, n)], -1); q = np.linspace(0, 1, 7)[None]; b = rs.uniform(.25, .95, n)[:, None]; Z = self.z(o[:, 0], o[:, 1])[:, None]; GP.append(np.stack([o[:, :1] + np.cos(a)[:, None] * L[:, None] * b * q ** 1.8 * .7, o[:, 1:] + np.sin(a)[:, None] * L[:, None] * b * q ** 1.8 * .7, Z - .1 + L[:, None] * (q - .42 * b * q ** 2.4)], -1)); GC.append(np.array([(.20, .28, .07), (.34, .36, .11), (.52, .44, .20)])[rs.randint(0, 3, n)] * rs.uniform(.8, 1.2, (n, 1)))
        if GP: M.strands(g + 'grass', np.concatenate(GP), .055, gm, g, np.concatenate(GC), taper=.08)
    def z(self, x, y):
        x0, x1, y0, y1 = self.box; x, y = np.asarray(x, float), np.asarray(y, float); a = np.clip((x - x0) / self.cell, 0, self.h.shape[0] - 1.01); b = np.clip((y - y0) / self.cell, 0, self.h.shape[1] - 1.01); i, j = a.astype(int), b.astype(int); u, w = a - i, b - j; h = self.h; return h[i, j] * (1 - u) * (1 - w) + h[i + 1, j] * u * (1 - w) + h[i, j + 1] * (1 - u) * w + h[i + 1, j + 1] * u * w
    def wet(self, z): self.mat.node_tree.nodes['wetline'].outputs[0].default_value = z


def burrow(at, yaw=0., depth=7., r=2.1, g='burrow', seed=2):
    """An earth tunnel whose mouth is at `at` (its centre) and which runs back from it along -yaw: roots, crumbs of earth. The eye sits ~5 units inside."""
    rs = np.random.RandomState(seed); m = mats.pbr_mat('earthwall', 'Ground054', .55, (.42, .27, .17), 1., 2.4); n = NT(m); z = n('TexNoise', Scale=2.2, Detail=9., Roughness=.65, Vector=n('NewGeometry').outputs['Position']); old = n.p.inputs['Normal'].links[0].from_socket; n.l(n.bump(z.outputs[0], .9, .16, old), n.p.inputs['Normal'])
    nu, nv = 70, 72; u = np.linspace(0, 1, nu)[:, None]; a = np.linspace(0, 2 * math.pi, nv, endpoint=False)[None]; y = -u * depth; q = lambda k, s: fbm(((np.cos(a) * 2 + 0 * u).astype(np.float32), (y * .8 + 0 * a).astype(np.float32), (np.sin(a) * 2 + 0 * u).astype(np.float32)), k, seed + s, 4) - .47
    R = r * (1 + .55 * u ** .7 + .28 * np.exp(-((u - 0) / .05) ** 2) * 0) + .75 * q(.9, 1) + .28 * q(3.2, 2); R = np.where(u < .02, R * 1.0, R); P = np.stack([R * np.cos(a) * 1.08, y + 0 * a, R * np.sin(a) * .98], -1); lip = P[:1] * np.array([5., 1, 5.]) + [0, .35, 0]; lp2 = P[:1] * np.array([1.35, 1, 1.35]) + [0, .22, 0]; P = np.concatenate([lip, lp2, P]); G = SQ.Grid('tunnel', nu + 2, nv, m, g); G.put(P.reshape(-1, 3)); e = M.empty('burrowE', g); e.location = at; e.rotation_euler = (0, 0, yaw * D2R); G.o.parent = e
    rm = mats.principled('rootm', (.16, .095, .055), .85)
    for k in range(15):
        a0 = rs.uniform(.25, math.pi - .25) if k < 11 else rs.uniform(0, 6.28); y0 = -rs.uniform(.1, 3.6); b = V((math.cos(a0) * r * 1.12, y0, math.sin(a0) * r * 1.05)); L = rs.uniform(.7, 2.0) * (1.2 if k < 11 else .5); pts = [b]; d = V((-math.cos(a0) * .35 + rs.normal(0, .3), rs.normal(0, .3), -.9 * (1 if k < 11 else .1))).normalized()
        for i in range(9): d = (d + V(rs.normal(0, .22, 3))).normalized(); pts.append(pts[-1] + d * L / 9)
        o = M.tube('root%d' % k, np.array([p[:] for p in pts]), 1., rm, g, e, False, 8, np.linspace(rs.uniform(.045, .10), .012, 10))
    return e


# ------------------------------------------------------------------ creatures
class Crab:
    """A ghost crab, W wide in the shell. claws 0..1 raised, snap 0..1 open."""
    def __init__(self, W=1.5, g='crab', col='#C9562A', pale='#F0C9A0'):
        cm = SC.painted(mats.principled('crabm', SC.toy.lin(col)[:3] if hasattr(SC.toy.lin(col), '__len__') else (.55, .10, .03), .34)); self.e = M.empty('crab', g); self.W = W; k = W / 2; ell, U, cap, S = SC.ell, SC.U, SC.cap, SC.S
        c0, c1 = np.array(SC.toy.lin(col))[:3], np.array(SC.toy.lin(pale))[:3]
        def paint(c):
            c = np.stack(c, 1) if isinstance(c, (list, tuple)) else c; f = ssn(.18 - c[:, 2], 0, .28)[:, None]; sp = ssn(fbm((c[:, 0].astype(np.float32), c[:, 1].astype(np.float32), c[:, 2].astype(np.float32)), 7., 3, 3), .55, .66)[:, None]; o = np.ones((len(c), 4)); o[:, :3] = (c0 * (1 - f) + c1 * f) * (1 - .45 * sp); return o
        body = lambda P: U(ell((np.abs(P[0]), P[1], P[2]), (0, 0, .10), (1., .72, .40)), ell((np.abs(P[0]), P[1], P[2]), (.62, -.12, .12), (.36, .42, .26)), .12); f = lambda *a, **q: SC.field_mesh(*a, g, paint=paint, **q); b = f('crabbody', body, (-1.2, -1, -.5), (1.2, 1, .7), .03, cm, key=('gown', 'crab1', col, pale)); b.parent = self.e; b.scale = (k, k, k)
        sk_ = mats.principled('crabstalk', tuple(c0), .4); z = NT(cm); nz = z('TexNoise', Scale=26., Detail=4., Vector=z('TexCoord').outputs['Object']); z.l(z.bump(nz.outputs[0], .35, .02), z.p.inputs['Normal'])
        blk = mats.principled('crabeye', (.006, .005, .005), .05, 0., None, 0., 1.); wh = mats.principled('crabeyew', (.85, .80, .70), .2); self.eyes = []
        for sx in (-1, 1):
            p = M.empty('ce', g); p.parent = self.e; p.location = (sx * .30 * k, -.62 * k, .30 * k); t = core.rod('stalk', (0, 0, 0), (0, 0, .42 * k), .055 * k, sk_, g, segs=12); t.parent = p
            for r, y, mt in ((.135, 0, wh), (.082, -.075, blk)): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=18, v_segments=12, radius=r * k); q = core.obj_from_bm('ceb', bm, mt, g, loc=(0, y * k, .48 * k), smooth=True); q.parent = p
            self.eyes.append(p)
        self.legs = [(sx, i, SQ.Grid('cleg%d%d' % (sx, i), 22, 9, cm, g)) for sx in (-1, 1) for i in range(4)]
        for _, _, L in self.legs: L.o.parent = self.e; a = L.o.data.color_attributes.new('paint', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.tile(np.append(c0 * .85, 1.), 22 * 9))
        self.claw = []
        for sx in (-1, 1):
            arm = SQ.Grid('carm%d' % sx, 22, 9, cm, g); arm.o.parent = self.e; a = arm.o.data.color_attributes.new('paint', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.tile(np.append(c0, 1.), 22 * 9)); s = 1.18 if sx > 0 else .92; pv = M.empty('claw', g); pv.parent = self.e
            fix = f('crabpalm', lambda P: U(U(ell(P, (.02, -.24, 0), (.27, .34, .20)), cap(P, (.17, -.44, 0), (.10, -.98, .0), .115, .020), .06), cap(P, (.17, -.44, 0), (.235, -.72, 0), .10, .07), .05), (-.4, -1.1, -.35), (.45, .2, .35), .02, cm, key=('gown', 'crab4', col, pale)); mov = f('crabdact', lambda P: U(cap(P, (0, 0, 0), (-.055, -.28, 0), .095, .070), cap(P, (-.055, -.28, 0), (.10, -.53, 0), .070, .016), .03), (-.3, -.8, -.3), (.3, .3, .3), .02, cm, key=('gown', 'crab5', col, pale))
            for o in (fix, mov): o.scale = (sx * s * k, s * k, s * k)
            fix.parent = pv; mov.parent = pv; mov.location = (-sx * .16 * s * k, -.42 * s * k, 0); self.claw.append((sx, arm, pv, mov))
    def put(self, loc, yaw=0., claws=.2, snap=.0, walk=0., t=0., look=0.):
        """yaw 0 faces -Y (towards us). walk = how far it has scuttled, in units."""
        k = self.W / 2; self.e.location = V(loc) + V((0, 0, .52 * k + .05 * k * math.sin(walk * 9))); self.e.rotation_euler = (0, .05 * math.sin(walk * 9), yaw * D2R)
        for i, p in enumerate(self.eyes): p.rotation_euler = (.10 + .10 * math.sin(t * 5 + i), (.18 if i else -.18) + look, 0)
        def limb(G, pts, r0, r1): pts = np.array(pts, float); s = np.linspace(0, 1, len(pts)); u = np.linspace(0, 1, 22); C = np.stack([np.interp(u, s, pts[:, i]) for i in range(3)], 1); C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4; T, S_, U_ = SQ._frames(C, (0, .02, 1)); r = r0 + (r1 - r0) * u + .25 * r0 * np.exp(-((u - .5) / .06) ** 2); a = np.linspace(0, 2 * math.pi, 9, endpoint=False); G.put(((C[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * S_[:, None] + np.sin(a)[None, :, None] * U_[:, None])) * k).reshape(-1, 3))
        for sx, i, G in self.legs: ph = walk * 9 + i * 1.7 + (sx > 0) * 1.5; y = -.32 + i * .30; st = .16 * math.sin(ph); up = .22 * max(0, math.cos(ph)); limb(G, [(sx * .72, y * .8, .02), (sx * 1.18, y * 1.25, .42 + up * .5), (sx * (1.62 + st), y * 1.9, .02 + up), (sx * (1.80 + st), y * 2.15, -.52 + up)], .085, .020)
        for sx, arm, pv, mov in self.claw:
            q = claws * (1 if sx > 0 else .82); el = V((sx * (1.12 + .10 * q), -.62, .10 + .35 * q)); w = V((sx * (.92 + .18 * q), -1.12 + .22 * q, .12 + 1.05 * q)); limb(arm, [(sx * .70, -.42, .04), tuple(el), tuple(w)], .10, .11); pv.location = w * k; pv.rotation_euler = (-1.25 * q, 0, -sx * .42 * (1 - .5 * q)); mov.rotation_euler = (0, 0, -sx * (.75 * snap + .04))
    def hide(self, on):
        for o in core.objs('crab'): o.hide_render = on


class Fish:
    """A bright reef fish, L long, swimming along `fwd`."""
    def __init__(self, name='fish', L=1.6, g='fish', col='#1E8FA8', band='#F2A413', belly='#E9E2C4'):
        c0, c1, c2 = (np.array(SC.toy.lin(c))[:3] for c in (col, band, belly)); m = SC.painted(mats.principled(name + 'm', (.2, .4, .5), .26)); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .7; self.L = L; ell, U, S = SC.ell, SC.U, SC.S
        def body(P):
            x, y, z = P; b = ell(P, (0, 0, 0), (.085, .34, .185)); b = U(b, ell(P, (0, .30, 0), (.030, .16, .070)), .06); t = ell((x, y - .52 + .55 * (np.abs(z)) , z), (0, 0, 0), (.012, .10, .22)); t = np.maximum(t, -(y - .40)); b = U(b, t, .02); f = np.maximum(ell((x, y + .02 + .35 * (z - .2), z), (0, .05, .20), (.011, .22, .10)), -(z - .10)); b = U(b, f, .02); f2 = np.maximum(ell((x, y - .1, z), (0, .02, -.18), (.011, .13, .09)), z + .08); return U(b, f2, .02)
        def paint(c):
            c = np.stack(c, 1) if isinstance(c, (list, tuple)) else c; y, z = c[:, 1], c[:, 2]; b = (np.exp(-((y + .16) / .030) ** 2) + np.exp(-((y - .06) / .034) ** 2) + ssn(y, .34, .40))[:, None].clip(0, 1); w = ssn(-z, .02, .13)[:, None]; o = np.ones((len(c), 4)); o[:, :3] = (c0 * (1 - w) + c2 * w) * (1 - b) + c1 * b; return o
        self.o = SC.field_mesh(name, body, (-.14, -.42, -.36), (.14, .72, .40), .010, m, g, paint=paint, key=('gown', 'fish2', col, band, belly)); self.v = np.array([q.co for q in self.o.data.vertices]); self.e = M.empty(name + 'E', g); self.o.parent = self.e; ew = mats.MATS.get('fishw') or mats.principled('fishw', (.92, .88, .74), .15); eb = mats.MATS.get('fishb') or mats.principled('fishb', (.005, .005, .006), .04, 0., None, 0., 1.)
        for sx in (-1, 1):
            for r, x, dy, mt in ((.066, .050, 0, ew), (.041, .068, -.030, eb)): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=18, v_segments=12, radius=r); q = core.obj_from_bm(name + 'e', bm, mt, g, loc=(sx * x, -.225 + dy, .058), smooth=True); q.parent = self.e
    def put(self, loc, fwd, t, k=1., roll=0., beat=13.):
        v = self.v.copy(); w = ssn(v[:, 1], -.25, .6); v[:, 0] += .11 * w * np.sin(t * beat - v[:, 1] * 5); self.o.data.vertices.foreach_set('co', v.astype(np.float32).ravel()); self.o.data.update(); self.e.location = V(loc); q = V(fwd).to_track_quat('-Y', 'Z'); self.e.rotation_mode = 'QUATERNION'; self.e.rotation_quaternion = q @ Euler((0, roll, 0)).to_quaternion(); self.e.scale = (self.L * k,) * 3


class Gulls:
    """n gulls gliding and flapping round a point."""
    def __init__(self, n=7, at=(0, 160, 60), r=70, size=7., g='gulls', seed=2):
        rs = np.random.RandomState(seed); self.p = rs.rand(n, 6); self.at, self.r = np.array(at, float), r; self.size = size; mw = mats.MATS.get('gullw') or setu.fog(mats.principled('gullw', (.82, .82, .80), .7), 5200.); s = np.linspace(-1, 1, 21); f = [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(20)]; b = [(0, -.32, .0), (.05, -.1, .03), (.045, .18, .02), (0, .40, .01), (-.045, .18, .02), (-.05, -.1, .03), (0, -.1, -.05), (0, .18, -.04)]; self.nv = 42; self.s = s; self.O = []
        for i in range(n): me = bpy.data.meshes.new('gull'); me.from_pydata([(0, 0, 0)] * 42 + b, [], f + [(42, 43, 47, 48), (43, 44, 49, 48), (44, 45, 49), (45, 46, 49), (46, 47, 48, 49), (43, 44, 46, 47)]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mw); self.O.append(M.link(bpy.data.objects.new('gull', me), g))
    def put(self, t):
        for o, p in zip(self.O, self.p):
            a = p[0] * 6.28 + t * (.25 + .2 * p[1]); fl = math.sin(t * (7 + 3 * p[2]) + p[3] * 6) * (.5 + .5 * math.sin(t * 1.1 + p[4] * 6)); s = self.s; q = np.abs(s); z = q * .12 + fl * .42 * q ** 1.3 - .16 * q ** 2.4; y = .10 * q + .16 * q ** 2.2; W = np.zeros((42, 3)); c = .17 * (1 - q ** 1.6) + .02; W[0::2] = np.stack([s, y - c * .5, z], -1); W[1::2] = np.stack([s, y + c * .5, z], -1); co = np.empty(50 * 3, np.float32); o.data.vertices.foreach_get('co', co); co[:126] = W.ravel(); o.data.vertices.foreach_set('co', co); o.data.update()
            o.location = self.at + [math.cos(a) * self.r * (.5 + .6 * p[5]), math.sin(a) * self.r * .6, (p[2] - .5) * 34 + 3 * math.sin(t + p[1] * 6)]; o.rotation_euler = (0, .35, a + math.pi); o.scale = (self.size,) * 3


class Butterfly:
    def __init__(self, size=.62, g='butterfly', col=(.93, .36, .03)):
        m = mats.principled('bfly', col, .6); n = NT(m); co = n('TexCoord').outputs['Object']; d = n('VectorMath', {'operation': 'LENGTH'}); n.l(co, d.inputs[0]); w = n('TexWave', Scale=1.4, Distortion=3., Vector=co); n.l(n.mix(n.m('MAXIMUM', n.rng(d.outputs['Value'], .72, .84), n.rng(w.outputs[1], .90, .97)), col, (.02, .012, .01)), n.p.inputs['Base Color']); n.p.inputs['Subsurface Weight'].default_value = .4; self.e = M.empty('bflyE', g); self.w = []; self.s = size; pts = [(0, -.10), (.45, -.62), (.86, -.70), (.93, -.42), (.70, -.06), (.62, .10), (.72, .42), (.50, .66), (.24, .55), (0, .16)]
        for sx in (-1, 1):
            bm = bmesh.new(); vs = [bm.verts.new((sx * x, y, 0)) for x, y in pts]; bm.faces.new(vs); o = core.obj_from_bm('bw', bm, m, g); o.parent = self.e; self.w.append((sx, o))
        b = core.rod('bb', (0, -.34, 0), (0, .34, 0), .035, mats.principled('bflyb', (.03, .02, .015), .8), g, segs=8); b.parent = self.e
    def put(self, loc, t, yaw=0., still=0.):
        a = (.95 * math.sin(t * 34) + .25) * (1 - still) + still * (1.05 + .22 * math.sin(t * 3.2)); self.e.location = V(loc); self.e.rotation_euler = (.35 * (1 - still), 0, yaw * D2R); self.e.scale = (self.s,) * 3
        for sx, o in self.w: o.rotation_euler = (0, -sx * a, 0)


# ------------------------------------------------------------------ palms, coconuts, water thrown about
def palm(name, at, h=70., lean=(.12, .05), g='palms', seed=1, haze=5200.):
    rs = np.random.RandomState(seed); bm = mats.MATS.get('palmbark') or setu.fog(mats.pbr_mat('palmbark', 'Wood066', .10, (.62, .50, .40), 1., 1.4), haze); matte(bm); u = np.linspace(0, 1, 30); C = np.stack([at[0] + lean[0] * h * u ** 1.7, at[1] + lean[1] * h * u ** 1.7, at[2] - 1 + h * u], -1); M.tube(name, C, 1., bm, g, None, False, 14, (1.9 - .95 * u) * h / 70 * (1 + .05 * np.sin(u * 160))); top = C[-1]; gm = mats.MATS.get('palmleaf') or setu.fog(M.col_mat('palmleaf', .5, .3, noise=.1), haze); pv, pf = M.petal_mesh(1., .055, .5, .25, 5, 2); pos, rot, sc, col = [], [], [], []
    for k in range(17):
        a = 2.4 * k + rs.uniform(-.2, .2); L = h * rs.uniform(.34, .46); el = rs.uniform(-.1, 1.0); s = np.linspace(.06, 1, 46); r = L * s * math.cos(el * .6); z = L * (s * math.sin(el) - .72 * s ** 2.1); c = np.stack([np.cos(a) * r, np.sin(a) * r, z], -1) + top; M.tube(name + 'r%d' % k, c[::5], .16 * h / 70, gm if False else bm, g)
        for sg in (-1, 1): yaw = a + sg * (1.15 - .5 * s); pos.append(c); rot.append(np.stack([0 * s, .55 + .5 * s, yaw], -1)); sc.append(L * .30 * np.sin(np.pi * (s * .86 + .12)) ** .7); col.append(np.array([(.10, .20, .035)]) * rs.uniform(.7, 1.35, (46, 1)))
    S = M.Swarm(name + 'l', pv, pf, len(np.concatenate(pos)), gm, g, np.concatenate(col)); S.put(np.concatenate(pos), np.concatenate(rot), np.concatenate(sc)); return top


def coconut(name='coconut', r=1.25, g='coconut'):
    m = mats.pbr_mat('cocohusk', 'Wood066', .5, (.85, .56, .34), 1., 2.2); matte(m); o = SC.field_mesh(name, lambda P: SC.ell(P, (0, 0, 0), (1., 1., 1.16)) + .035 * np.sin(np.arctan2(P[1], P[0]) * 3), (-1.3, -1.3, -1.4), (1.3, 1.3, 1.4), .05, m, g, key=('gown', 'coco')); o.scale = (r,) * 3; return o


class Spray:
    """Drops thrown from a line or a point at t0: put(t). water=True makes them glassy."""
    def __init__(self, name, n, t0, at, vel, spread, size=.05, mat=None, g='spray', seed=1, grav=34., life=1.6, spawn=.12, box=(1, 1, .2)):
        rs = np.random.RandomState(seed); va, fa = M.ico(1., 1); m = mat or mats.MATS.get('dropm')
        if m is None: m = mats.principled('dropm', (.80, .92, .94), .06); m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (.6, .8, .85, 1); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .12
        self.S = M.Swarm(name, va, fa, n, m, g, None, shadow=False); self.t0, self.g, self.life = t0, grav, life; self.p = np.array(at, float) + (rs.rand(n, 3) - .5) * np.array(box) * 2; self.v = np.array(vel, float) + rs.normal(size=(n, 3)) * np.array(spread, float); self.dl = rs.rand(n) * spawn; self.sz = size * (.25 + rs.rand(n) ** 3); self.r = rs.rand(n, 3) * 6.28
    def put(self, t):
        q = t - self.t0 - self.dl; on = (q > 0) & (q < self.life); q = np.maximum(q, 0)[:, None]; P = self.p + self.v * q; P[:, 2] -= .5 * self.g * q[:, 0] ** 2; self.S.put(P, self.r + q * 5, np.where(on, self.sz, 0.)); return P


# ------------------------------------------------------------------ water you can enter
def water_mat(name='shorewater', deep=(.006, .20, .23), haze=5200.):
    """Attributes on the mesh: foam 0..1, glow 0..1 (light coming through a thin crest)."""
    m = mats.principled(name, deep, .07); n = NT(m); n.p.inputs['IOR'].default_value = 1.33; f = n('Attribute'); f.attribute_name = 'foam'; g = n('Attribute'); g.attribute_name = 'glow'; co = n('NewGeometry').outputs['Position']; z = n('TexNoise', Scale=1.5, Detail=9., Roughness=.66, Vector=co); r = n('TexNoise', Scale=.9, Detail=7., Vector=co); k = n.m('MULTIPLY', n.rng(n.m('ADD', f.outputs['Fac'], n.m('MULTIPLY', n.m('SUBTRACT', z.outputs[0], .5), 2.6)), .52, .70), n.rng(f.outputs['Fac'], .0, .12)); n.l(n.mix(k, deep, (.86, .93, .93)), n.p.inputs['Base Color']); n.l(n.m('ADD', .07, n.m('MULTIPLY', k, .6)), n.p.inputs['Roughness']); n.l(n.bump(r.outputs[0], .28, .16), n.p.inputs['Normal'])
    n.p.inputs['Emission Color'].default_value = (.05, .62, .58, 1); n.l(n.m('MULTIPLY', g.outputs['Fac'], n.m('SUBTRACT', .75, n.m('MULTIPLY', k, .6))), n.p.inputs['Emission Strength']); return setu.fog(m, haze)


class Wave:
    """A small breaker coming at us along -Y: put(t, yc) with yc = where its crest is."""
    def __init__(self, x=(-46, 46), y=(2, 150), level=0., amp=2.6, g='wave', nx=120, ny=330):
        self.lv, self.amp = level, amp; self.X = np.linspace(*x, nx)[None]; self.Y = (y[0] + (y[1] - y[0]) * np.linspace(0, 1, ny) ** 1.7)[:, None]; self.G = SQ.Grid('wave', ny, nx, water_mat(), g, closed=False); me = self.G.o.data; self.f = me.attributes.new('foam', 'FLOAT', 'POINT'); self.g = me.attributes.new('glow', 'FLOAT', 'POINT'); self.N1 = fbm(((self.X * .22 + 0 * self.Y).astype(np.float32), (0 * self.X + self.Y * .05).astype(np.float32), (0 * self.X * self.Y).astype(np.float32)), 1., 5, 4) - .47
    def put(self, t, yc):
        X, Y = self.X, self.Y; c = yc + 5.5 * self.N1 + .9 * np.sin(X * .13 + 1); d = Y - c; a = self.amp * (1 + .55 * np.sin(X * .21 + 2)) * (1 + .4 * self.N1); front = np.exp(-(np.minimum(d, 0) / 1.15) ** 2); back = np.exp(-(np.maximum(d, 0) / 5.2) ** 2); w = np.where(d < 0, front, back); z = a * w + .10 * np.sin(Y * 1.1 + t * 3 + X * .3) + .07 * np.sin(X * .9 - t * 4); lip = np.exp(-((d + .2) / 1.0) ** 2); y = Y - 1.25 * lip * w; run = np.exp(-np.maximum(-d - 1, 0) / 3.4) * (d < -1); edge = ssn(Y - (c - 9.5), 0, 1.2); z = z * edge - .5 * (1 - edge)
        foam = np.clip(1.05 * np.exp(-((d - .15) / .42) ** 2) + .85 * np.exp(-((d + 2.5) / .8) ** 2) * edge + .44 * run * edge + .36 * np.exp(-np.maximum(d, 0) / 9.) * (d > 0), 0, 1); glow = 1.0 * np.exp(-((d + .55) / 1.0) ** 2) * np.clip(z / self.amp, 0, 1); self.G.put(np.stack([X + 0 * Y, y, self.lv + z], -1).reshape(-1, 3)); self.f.data.foreach_set('value', foam.astype(np.float32).ravel()); self.g.data.foreach_set('value', glow.astype(np.float32).ravel()); self.G.o.data.update()


class Undersea:
    """A clear shallow seen from inside: sand with moving light on it, a bright rippled ceiling, weed, rocks, rays. put(t)."""
    def __init__(self, floor=-5., top=7., col=(.018, .30, .34), dist=30., g='under', seed=3):
        M.world([(0, tuple(c * .6 for c in col)), (.5, col), (1, tuple(c * 2.2 for c in col))], 1.); self.B = Beach(box=(-40, 40, -14, 80), amp=1.3, seed=seed, g=g, tufts=0, haze=dist * 1.0, litter=2.); self.B.o.location.z = floor; [setattr(o.location, 'z', floor) for o in core.objs(g)]; self.fl = floor
        n = NT(self.B.mat); co = n('NewGeometry').outputs['Position']; self.ph = n('Value').outputs[0]; mp = n('CombineXYZ'); x = n('SeparateXYZ', Vector=co); n.l(x.outputs[0], mp.inputs[0]); n.l(x.outputs[1], mp.inputs[1]); n.l(self.ph, mp.inputs[2]); w = n('TexNoise', Scale=.35, Detail=2., Vector=mp.outputs[0]); ad = n('VectorMath', {'operation': 'ADD'}); n.l(mp.outputs[0], ad.inputs[0]); n.l(w.outputs[1], ad.inputs[1]); v = n('TexVoronoi', {'feature': 'SMOOTH_F1'}, Scale=.62, Vector=ad.outputs[0]); k = n.m('POWER', n.rng(v.outputs['Distance'], .15, .95), 5.); n.p.inputs['Emission Color'].default_value = (.62, 1., .85, 1); n.l(n.m('MULTIPLY', k, .55), n.p.inputs['Emission Strength'])
        for mt in ('shellm', 'grassm'):
            if mt in mats.MATS: pass
        c = bpy.data.materials.new('ceiling'); c.use_nodes = True; q = NT(c, True); mp = q('NewGeometry').outputs['Position']; self.ph2 = q('Value').outputs[0]; x = q('SeparateXYZ', Vector=mp); cb = q('CombineXYZ'); q.l(x.outputs[0], cb.inputs[0]); q.l(x.outputs[1], cb.inputs[1]); q.l(self.ph2, cb.inputs[2]); z = q('TexNoise', Scale=.42, Detail=5., Distortion=1.4, Vector=cb.outputs[0]); e = q('Emission', Color=q.ramp(z.outputs[0], [(.40, tuple(x_ * 1.5 for x_ in col)), (.56, (.20, .85, .82)), (.66, (1.5, 1.7, 1.6))]), Strength=1.); o_ = q('OutputMaterial'); q.l(e.outputs[0], o_.inputs[0]); setu.fog(c, dist * 1.5, col); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=120); self.top = core.obj_from_bm('ceiling', bm, c, g, loc=(0, 40, top)); self.top.visible_shadow = False
        for mt in (self.B.mat, mats.MATS['shellm']):
            for nd in mt.node_tree.nodes:
                if nd.type == 'EMISSION': nd.inputs[0].default_value = (*col, 1)
        rs = np.random.RandomState(seed); rm = setu.fog(setu.stone('reefstone', (1.1, 1.25, 1.1), .2), dist, col)
        for k in range(9): va, fa = setu.rock(40 + k, 4, None); r = rs.uniform(1.2, 3.4); x = rs.uniform(3.4, 17) * (1 if k % 2 else -1); y = rs.uniform(4, 34); S = M.Swarm('reef%d' % k, va, fa, 1, rm, g, np.array([[.8, .85, .8]])); S.put([(x, y, floor + r * .3)], [tuple(rs.uniform(0, 6, 3))], r)
        n = 900; self.wm = setu.fog(SQ.fur_mat('weed', 1.3, .4, .5, .4), dist, col); cl = np.array([(rs.uniform(2.2, 13) * (1 if i % 2 else -1), rs.uniform(3, 26)) for i in range(16)])[rs.randint(0, 16, n)]; self.wb = np.stack([cl[:, 0] + rs.normal(0, .5, n), cl[:, 1] + rs.normal(0, .5, n), np.full(n, floor)], -1); self.wL = rs.uniform(1.5, 5.2, n); self.wp = cl[:, 0] * .4 + rs.normal(0, .2, n); self.W = M.strands('weed', self._weed(0), .075, self.wm, g, np.array([(.10, .26, .05), (.26, .30, .06), (.30, .12, .07)])[rs.randint(0, 3, n)] * rs.uniform(.7, 1.3, (n, 1)), taper=.3)
        self.bub = M.Swarm('bub', *M.ico(1., 2), 160, self._bubm(), g, None, shadow=False); self.br = rs.rand(160, 6)
    def _bubm(self): m = mats.principled('bubble', (.75, 1., .97), .03); n = NT(m); lw = n('LayerWeight', Blend=.35); tr = n('BsdfTransparent'); mx = n('MixShader'); n.l(n.rng(lw.outputs['Facing'], .25, .95, .10, .95), mx.inputs[0]); n.l(tr.outputs[0], mx.inputs[1]); n.l(n.p.outputs[0], mx.inputs[2]); n.l(mx.outputs[0], n.out.inputs[0]); n.p.inputs['Emission Color'].default_value = (.5, .95, .9, 1); n.p.inputs['Emission Strength'].default_value = .35; m.surface_render_method = 'BLENDED'; return m
    def _weed(self, t): q = np.linspace(0, 1, 8)[None]; L = self.wL[:, None]; s = np.sin(t * 2.2 + self.wp[:, None] + q * 2.4) * q ** 1.4 * .24 * L; return np.stack([self.wb[:, :1] + s, self.wb[:, 1:2] + .5 * s, self.wb[:, 2:] + L * q], -1)
    def put(self, t, mouth, puff=((0., 1.),)):
        """puff = [(when, how much)]: breaths let go at mouth(t)."""
        self.ph.default_value = self.ph2.default_value = t * 1.5; M.strand_pos(self.W, self._weed(t)); r = self.br; i = (r[:, 0] * len(puff)).astype(int); t0 = np.array([p[0] for p in puff])[i] + r[:, 1] * .38; q = np.maximum(t - t0, 0); on = (t > t0) & (r[:, 2] < np.array([p[1] for p in puff])[i]); m0 = np.array([mouth(max(x, 0)) for x in t0]); P = m0 + np.stack([(r[:, 3] - .5) * (.4 + 1.5 * q) + .12 * np.sin(q * 11 + r[:, 4] * 6), .30 + (r[:, 4] - .3) * 1.4 * q, -.25 + q * (3.6 + 3 * r[:, 5])], -1); self.bub.put(P, r[:, 3:6] * 6, np.where(on, (.018 + .085 * r[:, 5] ** 3) * (1 + q * .5), 0.))
