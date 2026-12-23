# rk/squirrel.py: seeing through a small animal's eyes. 1 unit = 10 cm.
#   Eye     a six-way first-person camera (position, yaw, pitch, roll), wide, with motion blur from a function of time
#   Paws    two furry forelimbs seen from above the wrists: every strand, the skin and the toes are computed per frame from a shoulder and a
#           wrist; wet (0..1) clumps and darkens the coat, sandy (0..1) crusts it with grains
#   fur_mat a hair material: dark roots, pale tips, light coming through from behind
#   every(fn) fn(t) before each frame AND each motion-blur step (people.on_frame only knows whole frames, so what it moves never blurs)
# First used by reel/squirrel-setu (the squirrel who helped to build Ram Setu).
import bpy, math
import numpy as np
from mathutils import Vector, Matrix, Euler
from . import core, mats, macro as M
from .macro import NT
V = Vector


def ssn(x, a=0., b=1.): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)


def every(fn):
    def h(scene, *_): fn((scene.frame_current_final - 1) / core.FPS)
    bpy.app.handlers.frame_change_pre.append(h); return h


# ------------------------------------------------------------------ the eye
class Eye:
    """The camera is the animal's head. put(pos, yaw, pitch, roll) in degrees: yaw 0 looks along +Y, positive turns left; pitch up is positive."""
    def __init__(self, lens=16.5, fstop=1.1, clip=(.02, 60000)):
        cd = self.data = bpy.data.cameras.new('eye'); cd.lens = lens; cd.sensor_width = 36; cd.clip_start, cd.clip_end = clip; cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop; cd.dof.focus_distance = 6
        self.obj = bpy.data.objects.new('eye', cd); core.sc.collection.objects.link(self.obj); core.sc.camera = self.obj; self.obj.rotation_mode = 'QUATERNION'
    def put(self, pos, yaw=0., pitch=0., roll=0., focus=None, lens=None):
        R = Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Rotation(math.radians(90 + pitch), 4, 'X') @ Matrix.Rotation(math.radians(roll), 4, 'Z')
        self.M = Matrix.Translation(V(pos)) @ R; self.obj.location = V(pos); self.obj.rotation_quaternion = R.to_quaternion()
        if focus: self.data.dof.focus_distance = focus
        if lens: self.data.lens = lens
        return self.M
    def body(self, x, fwd, down, pitch_k=.35):
        """A point fixed to the animal's chest (right, forward, down from the eye); it follows only part of the head's pitch."""
        f = (self.M.to_3x3() @ V((0, 0, -1))); fl = V((f.x, f.y, f.z * pitch_k)).normalized(); r = (self.M.to_3x3() @ V((1, 0, 0))); u = r.cross(fl)
        return self.M.translation + r * x + fl * fwd - u * down


# ------------------------------------------------------------------ fur
def fur_mat(name, tip=1.3, root=.34, rough=.55, through=.35):
    """Colour per strand from the attribute 'col'; a wet switch (node 'wet', 0..1) darkens it and makes it shine."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = NT(m); a = n('Attribute'); a.attribute_name = 'col'; h = n('HairInfo'); w = n('Value'); w.name = 'wet'; w.outputs[0].default_value = 0.
    k = n.rng(h.outputs['Intercept'], 0., .85, root, tip, False); wk = n.m('SUBTRACT', 1., n.m('MULTIPLY', w.outputs[0], .55)); s = n('VectorMath', {'operation': 'SCALE'}); n.l(a.outputs['Color'], s.inputs[0]); n.l(n.m('MULTIPLY', k, wk), s.inputs['Scale']); sd = n('Value'); sd.name = 'sandy'; sd.outputs[0].default_value = 0.; c = n.mix(n.m('MULTIPLY', sd.outputs[0], .62), s.outputs[0], (.50, .365, .215))
    n.l(c, n.p.inputs['Base Color']); n.l(n.m('SUBTRACT', rough, n.m('MULTIPLY', w.outputs[0], .34)), n.p.inputs['Roughness']); n.p.inputs['Specular IOR Level'].default_value = .30
    tr = n('BsdfTranslucent'); n.l(c, tr.inputs[0]); mx = n('MixShader'); mx.inputs[0].default_value = through; n.l(n.p.outputs[0], mx.inputs[1]); n.l(tr.outputs[0], mx.inputs[2]); n.l(mx.outputs[0], n.out.inputs[0]); mats.MATS[name] = m; return m


def agouti(rs, n, base, dark=.42, light=1.7, var=.18):
    """Squirrel hair: mostly one tan, ticked with nearly black and pale hairs."""
    k = rs.uniform(1 - var, 1 + var, n); q = rs.rand(n); k = np.where(q < .22, dark * k, np.where(q > .86, light * k, k)); return np.asarray(base)[None] * k[:, None]


class Grid:
    """A tube or any (rows x segs) sheet whose points are set every frame."""
    def __init__(self, name, rows, segs, mat, g, closed=True, smooth=True):
        me = bpy.data.meshes.new(name); m = segs if closed else segs - 1; f = [(i * segs + j, i * segs + (j + 1) % segs, (i + 1) * segs + (j + 1) % segs, (i + 1) * segs + j) for i in range(rows - 1) for j in range(m)]
        me.from_pydata([(0, 0, 0)] * (rows * segs), [], f); me.polygons.foreach_set('use_smooth', [smooth] * len(f)); me.materials.append(mat); self.o = M.link(bpy.data.objects.new(name, me), g)
    def put(self, P): self.o.data.vertices.foreach_set('co', np.asarray(P, np.float32).ravel()); self.o.data.update()


def _frames(C, up):
    """Tangent, side and up along a centre line (k, 3)."""
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; S = np.cross(T, np.asarray(up)[None]); S /= np.linalg.norm(S, axis=1)[:, None] + 1e-9; return T, S, np.cross(S, T)


class Paws:
    """put(side, shoulder, wrist, fwd, up, curl, spread, wet, sandy): one forelimb. side 'L' | 'R'."""
    U1, U2 = .56, .60; NF = 26000; K = 6; PK = 1.25; at0 = None
    def __init__(self, g='paws', base=(.33, .235, .150), belly=(.60, .52, .42), skin=(.23, .135, .115), seed=1, scale=1.):
        self.s = scale; rs = np.random.RandomState(seed); self.fm = fur_mat('squirrelfur'); self.wetn = self.fm.node_tree.nodes['wet'].outputs[0]; self.sandn = self.fm.node_tree.nodes['sandy'].outputs[0]; self.D = {}
        sk = mats.principled('pawskin', skin, .52); n = NT(sk); z = n('TexNoise', Scale=60., Detail=4., Vector=n('TexCoord').outputs['Object']); n.l(n.bump(z.outputs[0], .35, .004), n.p.inputs['Normal']); n.p.inputs['Subsurface Weight'].default_value = .25; n.p.inputs['Subsurface Radius'].default_value = (.03, .012, .008)
        bm_ = mats.principled('bean', (.34, .165, .145), .42); bm_.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .3; bm_.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value = (.03, .012, .008)
        cl = mats.principled('claw', (.075, .050, .040), .25); under = mats.principled('underfur', tuple(c * .30 for c in base), .9)
        gm = M.col_mat('grain', .7, .1, noise=.0); v, f = M.ico(1., 1); v = np.asarray(v, np.float32) * (1 + .3 * np.random.RandomState(3).normal(size=(len(v), 1)))
        for sd in 'LR':
            N = self.NF; u = rs.uniform(.02, 1., N) ** .85; th = rs.uniform(0, 2 * math.pi, N); pale = ssn(-np.sin(th), .35, .8)[:, None]; col = agouti(rs, N, base) * (1 - pale) + np.asarray(belly)[None] * rs.uniform(.8, 1.15, (N, 1)) * pale
            nc = 460; cu = rs.rand(nc); ct = rs.uniform(0, 2 * math.pi, nc); d = np.abs(u[:, None] - cu[None]) * 7 + np.abs(np.angle(np.exp(1j * (th[:, None] - ct[None])))); c = d.argmin(1)
            fur = M.strands('fur' + sd, (rs.rand(N, self.K, 3).astype(np.float32) * 2 - 1) * 1.6, .0036 * scale, self.fm, g, col, taper=.12)
            # hair on the back of the paw and between the toes
            np_ = 4200; pa = rs.uniform(-1, 1, np_); pb = rs.uniform(-.15, 1.05, np_); pcol = agouti(rs, np_, tuple(q * 1.05 for q in base)); pf = M.strands('pawfur' + sd, (rs.rand(np_, 4, 3).astype(np.float32) * 2 - 1) * 1.6, .0032 * scale, self.fm, g, pcol, taper=.12)
            bn = M.Swarm('beans' + sd, *M.ico(1., 3), 7, bm_, g); ng = 5200; gr = M.Swarm('grains' + sd, v, f, ng, gm, g, np.array([(.47, .335, .195), (.36, .25, .145), (.55, .41, .25), (.26, .18, .11)])[rs.randint(0, 4, ng)] * rs.uniform(.8, 1.15, (ng, 1)))
            self.D[sd] = dict(u=u, th=th, ln=rs.uniform(.75, 1.25, N), wob=rs.normal(0, .16, N), lift=rs.uniform(.7, 1.3, N), cu=cu[c], ct=ct[c], fur=fur, tube=Grid('limb' + sd, 22, 18, under, g), palm=Grid('palm' + sd, 12, 18, sk, g), toes=[Grid('toe%s%d' % (sd, i), 12, 10, sk, g) for i in range(5)], claws=[Grid('claw%s%d' % (sd, i), 7, 8, cl, g) for i in range(5)],
                bn=bn, pf=pf, pa=pa, pb=pb, pl=rs.uniform(.6, 1.2, np_), pw=rs.normal(0, .2, np_), gr=gr, gi=rs.randint(0, N, ng), gk=rs.uniform(.35, .95, ng), gs=rs.uniform(.35, 1., ng) ** 2.4 * .0098, gq=rs.rand(ng), grot=rs.rand(ng, 3) * 6.28)
    def hide(self, on, sides='LR'):
        for sd in sides:
            d = self.D[sd]
            for o in [d['fur'], d['pf'], d['tube'].o, d['palm'].o, d['gr'].obj, d['bn'].obj] + [q.o for q in d['toes'] + d['claws']]: o.hide_render = on
    def put(self, sd, S, W, fwd, up=(0, 0, 1), curl=.15, spread=1., wet=0., sandy=0., out=1., bend=None):
        d = self.D[sd]; k = self.s; sg = -1 if sd == 'L' else 1; S, W = V(S), V(W); f = V(fwd).normalized(); up = V(up); r = f.cross(up).normalized(); up = r.cross(f).normalized()
        a = W - S; l1, l2 = self.U1 * k, self.U2 * k; L = min(a.length, (l1 + l2) * .995); ax = a.normalized(); W = S + ax * L; x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - x * x))
        pole = V(bend) if bend is not None else (r * sg * .85 * out + V((0, 0, -.25)) - f * .5); pole = (pole - ax * pole.dot(ax)).normalized(); E = S + ax * x + pole * h
        # centre line: shoulder, elbow, wrist, then into the paw, smoothed
        kn = np.array([S, E, W, W + f * .06 * k]); s_ = np.array([0, .47, .94, 1.]); uu = np.linspace(0, 1, 41); C = np.stack([np.interp(uu, s_, kn[:, i]) for i in range(3)], 1)
        for _ in range(9): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
        T, Sd, Up = _frames(C, up); R = np.interp(uu, [0, .3, .5, .75, .93, 1.], [.080, .070, .058, .045, .034, .032]) * k
        at = lambda A, u: np.stack([np.interp(u, uu, A[:, i]) for i in range(3)], -1); rad = lambda u: np.interp(u, uu, R)
        tu = np.linspace(0, 1, 22); ta = np.linspace(0, 2 * math.pi, 18, endpoint=False); d['tube'].put(at(C, tu)[:, None] + (rad(tu) * .93)[:, None, None] * (np.cos(ta)[None, :, None] * at(Sd, tu)[:, None] + np.sin(ta)[None, :, None] * at(Up, tu)[:, None]))
        # fur: each strand runs along the limb towards the paw, lifting off the skin; wet strands gather to their clump
        q = np.linspace(0, 1, self.K)[None]; ln = (np.interp(d['u'], [0, .5, .85, 1.], [.20, .17, .105, .055]) * d['ln'])[:, None]; us = d['u'][:, None] + q * ln * .82 / (self.U1 + self.U2); wv = d['th'][:, None] + d['wob'][:, None] * q
        if wet > 0: g = wet * .82 * q ** 1.2; us = us + (np.minimum(d['cu'] + .07, 1.05)[:, None] - us) * g * .55; wv = wv + np.angle(np.exp(1j * (d['ct'][:, None] - wv))) * g
        lift = ln * d['lift'][:, None] * np.sin(q * 2.0) * (.30 * (1 - .72 * wet)); uf = us.ravel(); over = np.maximum(uf - 1., 0)[:, None] * (self.U1 + self.U2) * k; cf = at(C, np.minimum(uf, 1.)) + at(T, np.minimum(uf, 1.)) * over; rr = (rad(np.minimum(uf, 1.)) + lift.ravel() * k)[:, None]; wv = wv.ravel()[:, None]
        o = np.array(self.at0 if self.at0 is not None else S); d['fur'].location = o; d['pf'].location = o; P = (cf - o + rr * (np.cos(wv) * at(Sd, np.minimum(uf, 1.)) + np.sin(wv) * at(Up, np.minimum(uf, 1.)))).reshape(-1, self.K, 3); M.strand_pos(d['fur'], P)
        # sand caught in the coat
        on = d['gq'] < sandy; gi, gk = d['gi'], d['gk'] * (self.K - 1); i0 = gk.astype(int); w = (gk - i0)[:, None]; gp = P[gi, i0] * (1 - w) + P[gi, np.minimum(i0 + 1, self.K - 1)] * w; d['gr'].put(gp + o, d['grot'], np.where(on, d['gs'] * k, 0.))
        # the paw: a flat palm, four long toes and a thumb stub, each with a claw
        B = np.array([r * sg, f, up]).T; W_ = np.array(W); pk = k * self.PK; loc = lambda p: W_ + (np.asarray(p) * pk) @ B.T
        v = np.linspace(0, math.pi, 12)[:, None]; a_ = ta[None]; px = np.sin(v) * np.cos(a_); pz = np.sin(v) * np.sin(a_); py = -np.cos(v) * np.ones_like(a_); wd = .040 + .030 * ssn(py, -.9, .6); d['palm'].put(loc(np.stack([px * wd, .075 + py * .092, pz * np.where(pz < 0, .021, .030 - .006 * py) - .004 - .016 * curl * (py + 1)], -1).reshape(-1, 3)).reshape(12, 18, 3))
        bp = np.array([(-.040, .118), (-.014, .134), (.014, .133), (.040, .112), (-.030, .040), (.026, .034), (.0, .082)]); bs = np.array([.0145, .0155, .0155, .0145, .020, .018, .017]); R_ = Matrix(((r.x * sg, f.x, up.x), (r.y * sg, f.y, up.y), (r.z * sg, f.z, up.z))); eu = (R_ if R_.determinant() > 0 else R_ @ Matrix.Diagonal((-1, 1, 1))).to_euler(); d['bn'].put(loc(np.concatenate([bp, (-.021 - .016 * curl * (bp[:, 1] / .08))[:, None]], 1)), np.tile(np.array(eu), (7, 1)), bs[:, None] * pk * np.array([[1., 1.15, .62]]))
        ang = [-.42, -.13, .16, .46, 1.05]; bx = [-.042, -.016, .014, .042, .050]; by = [.125, .146, .143, .120, .040]; Ls = [.092, .118, .114, .092, .034]; rs_ = [.0155, .0165, .0165, .0155, .013]
        for i in range(5):
            m = 14; an = ang[i] * spread * (1 - .45 * curl); t = np.linspace(0, 1, m); be = .28 * np.sin(t * math.pi) * -1 + t * (.35 + 2.3 * curl); st = Ls[i] / (m - 1); y = np.concatenate([[0], np.cumsum(np.cos(be[:-1]) * st)]); z = -np.concatenate([[0], np.cumsum(np.sin(be[:-1]) * st)]); c = np.stack([bx[i] + math.sin(an) * y, by[i] + math.cos(an) * y, z + .002], -1)
            c = loc(c); tt, ss_, uu_ = _frames(c, np.array(up)); rt = rs_[i] * pk * (1 + .22 * np.exp(-((t - .45) / .10) ** 2) + .30 * np.exp(-((t - .92) / .08) ** 2) - .25 * t); rt[-1] *= .35; rt[-2] *= .8; ix = np.linspace(0, m - 1, 12); ci = lambda A: np.stack([np.interp(ix, np.arange(m), A[:, j]) for j in range(3)], -1); ri = np.interp(ix, np.arange(m), rt)
            b = np.linspace(0, 2 * math.pi, 10, endpoint=False); d['toes'][i].put(ci(c)[:, None] + ri[:, None, None] * (np.cos(b)[None, :, None] * ci(ss_)[:, None] + np.sin(b)[None, :, None] * ci(uu_)[:, None]))
            q_ = np.linspace(0, 1, 7); cl = .034 * pk * (.6 if i == 4 else 1); e = c[-2] + uu_[-2] * rt[-3] * .35; cc = e + tt[-2] * (q_ * cl)[:, None] - uu_[-2] * (q_ ** 2 * cl * .55)[:, None]; b = np.linspace(0, 2 * math.pi, 8, endpoint=False); cr = .0080 * pk * (1 - q_ ** 1.4 * .95); d['claws'][i].put(cc[:, None] + cr[:, None, None] * (np.cos(b)[None, :, None] * ss_[-2] * .7 + np.sin(b)[None, :, None] * uu_[-2]))
        pq = np.linspace(0, 1, 4)[None]; pl = (.040 * d['pl'])[:, None]; yy = .165 * d['pb'][:, None] + pq * pl; xx = d['pa'][:, None] * np.interp(d['pb'], [-.2, .5, 1.], [.045, .062, .066])[:, None] + d['pw'][:, None] * pq * .03; zz = .026 * np.sqrt(np.clip(1 - (d['pa'][:, None] * .92) ** 2, 0, 1)) * (1 - .35 * d['pb'][:, None]) - .006 - .016 * curl * (yy / .08) + .010 * np.sin(pq * 2.2) * (1 - .7 * wet)
        M.strand_pos(d['pf'], loc(np.stack([xx, yy, zz], -1).reshape(-1, 3)).reshape(-1, 4, 3) - o); self.wetn.default_value = max(wet, 0.); self.sandn.default_value = sandy; return W, E


# ------------------------------------------------------------------ the whole animal (an Indian palm squirrel sitting up, 1.7 units tall), for a reflection
class Whole:
    """put(loc, yaw, look, t, glow=(l, m, r), wide, warp): faces -Y at yaw 0; `look` = how far the head stays turned (deg, world) while the body turns by `yaw`.
    glow 0..1 lights each of the three stripes; settle 0..1 leaves them as pale fur. warp(P, t) may bend every point (a ripple on water)."""
    def __init__(self, g='whole', n=1., seed=4):
        from . import sculpt as SC; ell, U, cap = SC.ell, SC.U, SC.cap; rs = np.random.RandomState(seed); self.g = g; self.E = M.empty('wholeE', g)
        fm = self.fm = fur_mat('wholefur', 1.35, .42, .55, .25); k = NT(fm); a = k('Attribute'); a.attribute_name = 'glow'; k.p.inputs['Emission Color'].default_value = (1., .62, .16, 1); k.l(k.m('MULTIPLY', a.outputs['Fac'], 6.), k.p.inputs['Emission Strength'])
        sk = mats.principled('wholeskin', (.12, .075, .050), .85); pk = mats.principled('wholepink', (.36, .16, .13), .5); eye = mats.principled('wholeeye', (.006, .004, .003), .04, 0., None, 0., 1.); rim = mats.principled('wholerim', (.72, .62, .48), .7); ax = lambda P: (np.abs(P[0]), P[1], P[2])
        body = lambda P: U(U(ell(P, (0, .10, .44), (.40, .43, .42)), ell(P, (0, -.08, .92), (.26, .25, .40)), .20), U(cap(ax(P), (.26, -.10, .12), (.27, -.48, .05), .12, .065), cap(ax(P), (.22, -.14, 1.02), (.09, -.40, .84), .085, .05), .02), .06)
        head = lambda P: U(U(U(ell(P, (0, -.02, .02), (.265, .29, .255)), ell(P, (0, -.27, -.06), (.125, .15, .105)), .12), ell(ax(P), (.13, -.14, -.07), (.13, .13, .12)), .08), np.maximum(ell(ax(P), (.195, .05, .275), (.090, .045, .130)), -ell(ax(P), (.210, .005, .290), (.058, .035, .090))), .03)
        self.B = SC.field_mesh('wbody', body, (-.6, -.7, -.1), (.6, .65, 1.45), .018, sk, g, key=('gown', 'sqb1')); self.H = SC.field_mesh('whead', head, (-.42, -.55, -.35), (.42, .40, .45), .010, sk, g, key=('gown', 'sqh2')); self.B.parent = self.E; self.H.parent = self.E; self.hz = 1.40; self.eyes = []
        def ball(nm, r, loc, m, par, sc=(1, 1, 1)): import bmesh; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=26, v_segments=18, radius=r); o = core.obj_from_bm(nm, bm, m, g, loc=loc, smooth=True); o.parent = par; o.scale = sc; return o
        for sx in (-1, 1): ball('wrim', .098, (sx * .168, -.150, .068), rim, self.H, (.80, .70, .92)); self.eyes.append(ball('weye', .085, (sx * .182, -.168, .068), eye, self.H, (.84, .78, 1.)))
        ball('wnose', .034, (0, -.415, -.030), pk, self.H, (1.25, .8, .85)); wp = [np.array([(sx * .07, -.36, -.06 - .012 * i)]) + np.linspace(0, 1, 6)[:, None] * np.array([[sx * (.40 + .04 * i), .06 + .05 * i, .10 - .07 * i]]) - np.linspace(0, 1, 6)[:, None] ** 2 * np.array([[0, 0, .10]]) for sx in (-1, 1) for i in range(5)]; w = M.strands('whisk', np.array(wp), .0045, fm, g, np.full((10, 3), .8)); w.parent = self.H
        # fur: body and head as strands rooted on the skin
        def coat(o, cnt, lay_fn, ln, col_fn, rad):
            me = o.data; me.calc_loop_triangles(); co = np.array([v.co for v in me.vertices]); nr = np.array([v.normal for v in me.vertices]); tr = np.array([t.vertices[:] for t in me.loop_triangles]); ar = np.linalg.norm(np.cross(co[tr[:, 1]] - co[tr[:, 0]], co[tr[:, 2]] - co[tr[:, 0]]), axis=1); t = rs.choice(len(tr), cnt, p=ar / ar.sum()); b = rs.dirichlet((1, 1, 1), cnt); p = (co[tr[t]] * b[..., None]).sum(1); N = nr[tr[t, 0]]
            if (N * (p - co.mean(0))).sum(1).mean() < 0: N = -N
            L = lay_fn(p, N) + rs.normal(0, .16, (cnt, 3)); L -= N * (L * N).sum(1)[:, None]; L /= np.linalg.norm(L, axis=1)[:, None] + 1e-9; l = (ln(p) * rs.uniform(.65, 1.3, cnt))[:, None, None]; q = np.linspace(0, 1, 5)[None, :, None]; P = (p[:, None] + l * (L[:, None] * q * .9 + N[:, None] * .45 * np.sin(q * 2.))).astype(np.float32); f = M.strands(o.name + 'f', P, rad, fm, g, col_fn(p, N), taper=.12); f.parent = o; f.data.attributes.new('glow', 'FLOAT', 'CURVE'); return f, P, p, N
        tan, pale = np.array((.27, .19, .115)), np.array((.66, .58, .46))
        def cb(p, N): k_ = ssn(-N[:, 1] - .3 * np.abs(p[:, 0]), .15, .65)[:, None]; return agouti(rs, len(p), tan) * (1 - k_) + pale * rs.uniform(.8, 1.15, (len(p), 1)) * k_
        def ch(p, N): k_ = np.clip(ssn(-.02 - p[:, 2], 0, .08) + .9 * np.exp(-(((np.abs(p[:, 0]) - .17) ** 2 + (p[:, 2] - .068) ** 2) / .0165)), 0, 1)[:, None]; return agouti(rs, len(p), tan * [1.12, 1.02, .92]) * (1 - k_) + pale * rs.uniform(.85, 1.15, (len(p), 1)) * k_
        self.fb, _, p, N = coat(self.B, int(64000 * n), lambda p, N: np.stack([.2 * np.sign(p[:, 0]), .15 + 0 * p[:, 0], -1 + 0 * p[:, 0]], -1), lambda p: .105 - .05 * (p[:, 1] < -.3), cb, .0042)
        self.fh, _, ph, Nh = coat(self.H, int(30000 * n), lambda p, N: np.stack([.5 * p[:, 0], 1. + 0 * p[:, 0], .30 * p[:, 2] - .25], -1), lambda p: .022 + .055 * ssn(p[:, 1], -.32, .05), ch, .0032)
        self.st = np.stack([np.exp(-((p[:, 0] - x - .02 * np.sin(p[:, 2] * 5)) / .038) ** 4) * ssn(N[:, 1], .02, .25) * ssn(p[:, 2], .20, .36) for x in (-.155, 0., .155)], 0); a = self.fb.data.attributes['col']; q = np.empty(len(p) * 4, np.float32); a.data.foreach_get('color', q); self.c0 = q.reshape(-1, 4).copy(); self.dark = 1 - .38 * np.clip(sum(np.exp(-((p[:, 0] - x) / .045) ** 2) for x in (-.078, .078)) * ssn(N[:, 1], .02, .25), 0, 1)
        # the tail: a bottle brush, set every frame
        nt = self.nt = int(26000 * n); self.tu, self.ta, self.tl, self.tw = rs.rand(nt), rs.uniform(0, 6.283, nt), rs.uniform(.6, 1.25, nt), rs.normal(0, .18, nt); band = (.75 + .5 * np.sin(self.tu * 46) ** 2)[:, None]; self.T = M.strands('wtail', (rs.rand(nt, 5, 3).astype(np.float32) * 2 - 1) * 2, .0050, fm, g, agouti(rs, nt, tan * 1.1) * band, taper=.1); self.T.parent = self.E; self.T.data.attributes.new('glow', 'FLOAT', 'CURVE')
    def put(self, loc, yaw=0., look=0., t=0., glow=(0, 0, 0), settle=0., tilt=0., nod=0., puff=0., blink=0.):
        self.E.location = V(loc); d = math.radians; self.B.rotation_euler = (0, 0, d(yaw)); self.B.scale = (1, 1, 1 + .012 * math.sin(t * 7)); self.H.location = (0, 0, self.hz + .012 * math.sin(t * 7)); self.H.rotation_mode = 'QUATERNION'; self.H.rotation_quaternion = Matrix.Rotation(d(look), 3, 'Z').to_quaternion() @ Euler((d(nod), d(tilt), 0)).to_quaternion()
        for e in self.eyes: e.scale = (.84, .78, max(.06, 1 - blink))
        gl = np.asarray(glow, float)[:, None]; w = (self.st * np.maximum(gl, settle)).max(0)[:, None]; c = self.c0.copy(); c[:, :3] = c[:, :3] * (1 - w) * (1 - (1 - self.dark[:, None]) * settle) + np.array((.86, .78, .62)) * w; D = self.fb.data; D.attributes['col'].data.foreach_set('color', c.astype(np.float32).ravel()); D.attributes['glow'].data.foreach_set('value', ((self.st * gl).max(0)).astype(np.float32)); D.update_tag()
        s = np.linspace(0, 1, 40); a = d(yaw); sw = .11 * np.sin(t * 3.1 - s * 2.4) * s; C = np.stack([sw - 1.26 * np.sin(s * 1.75) ** 1.2 + .12 * s ** 3, .42 + .26 * np.sin(s * 2.6), .12 + 1.62 * s ** 1.5 - .05 * np.sin(s * 6)], -1); C = C @ np.array([[math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1]]); T, Sd, Up = _frames(C, (.02, .01, 1)); q = np.linspace(0, 1, 5)[None]; us = np.clip(self.tu[:, None] * .93 + q * .10 * (.5 + self.tl[:, None]), 0, 1); at = lambda A: np.stack([np.interp(us.ravel(), s, A[:, i]) for i in range(3)], -1); L = (.05 + self.tl[:, None] * np.sin(q * 1.75) * .185 * (1 + .22 * puff) * np.interp(self.tu, [0, .12, .8, 1.], [.45, .9, 1.15, .7])[:, None]).ravel()[:, None]; wv = (self.ta[:, None] + self.tw[:, None] * q).ravel()[:, None]; M.strand_pos(self.T, (at(C) + L * (np.cos(wv) * at(Sd) + np.sin(wv) * at(Up))).reshape(-1, 5, 3))
