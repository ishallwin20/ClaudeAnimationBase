# rk/narasimha.py: Narasimha as he sees himself: two great forearms with moon-white hair (Bhagavata 7.8.19-22: the hair of his body is white as moonbeams), gold
# cuffs and claws that can fold away; his shadow (a mane, four raised arms); stones that fly; an Eye that looks where you tell it.
#   a = Arms(scale=1.5); a.put({'Right': (wrist, elbow pole, fingers dir, palm dir), ...}, curl=.3, claw=1., spread=.1)     all in world space, metres
#   e = Look(lens=27); e.put(pos, at, roll, focus=)
import bpy, bmesh, math
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, macro as M, titan
V = Vector
ss = lambda x, a=0., b=1.: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., (x - a) / (b - a))))


class Look:
    """A first-person camera aimed at a point; .M is its matrix, body(x, up, fwd) a point fixed to the head."""
    def __init__(s, lens=27, fstop=3.2):
        cd = s.data = bpy.data.cameras.new('eye'); cd.lens = lens; cd.sensor_width = 36; cd.clip_start, cd.clip_end = .02, 400; cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop
        s.obj = bpy.data.objects.new('eye', cd); core.sc.collection.objects.link(s.obj); core.sc.camera = s.obj; s.obj.rotation_mode = 'QUATERNION'
    def put(s, pos, at, roll=0., focus=None, lens=None, shift=None):
        q = (V(at) - V(pos)).to_track_quat('-Z', 'Y') @ Matrix.Rotation(math.radians(roll), 3, 'Z').to_quaternion(); s.M = Matrix.Translation(V(pos)) @ q.to_matrix().to_4x4(); s.obj.location = V(pos); s.obj.rotation_quaternion = q; s.data.dof.focus_distance = focus or (V(at) - V(pos)).length
        if lens: s.data.lens = lens
        if shift is not None: s.data.shift_y = shift
        return s.M
    def body(s, x, up, fwd): return s.M @ V((x, up, -fwd))


def claw_mesh(L=.047, r=.0060):
    """A curved claw along +Z that hooks toward +X, its root at the origin."""
    bm = bmesh.new(); N, K = 16, 12; R = []
    for i in range(N + 1):
        u = i / N; q = r * (1 - u ** 1.5) * (1.06 if .04 < u < .16 else 1.) + .0002; cx = L * .30 * u ** 2; tx = .60 * u; R.append([bm.verts.new((cx + math.cos(a) * q * 1.25 * math.cos(tx * .7), math.sin(a) * q * .80, L * (u - .12 * u ** 2) - math.cos(a) * q * math.sin(tx * .7))) for a in [2 * math.pi * k / K for k in range(K)]])
    [bm.faces.new((R[i][k], R[i][(k + 1) % K], R[i + 1][(k + 1) % K], R[i + 1][k])) for i in range(N) for k in range(K)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('claw'); bm.to_mesh(me); bm.free(); titan.smooth(me); return me


class Arms:
    def __init__(s, scale=1.5, g='lord', hairs=15000, fur=1.):
        T = s.T = titan.Titan('lord', g, 2); s.scale = scale; s.g = g; G = M.gold('lordgold', .24, (.92, .56, .17)); J = M.gem_mat('lordgem', (.50, .012, .010))
        sk, K = titan.rim_skin('lordskin', (.40, .205, .085), (1., .60, .20), (1., .62, .22), .50); K['rim'].default_value = .32; K['vein'].default_value = .0; K['body'].default_value = .0; s.K = K; T.body.data.materials.append(sk)
        horn = mats.principled('claw', (.62, .46, .26), .22, 0., None, 0, .6); n = M.NT(horn); z = n('SeparateXYZ', Vector=n('TexCoord').outputs['Object']); n.l(n.ramp(n.m('DIVIDE', z.outputs[2], .034), [(0., (.20, .10, .045)), (.45, (.66, .47, .24)), (1., (.95, .86, .64))]), n.p.inputs['Base Color'])
        furm = mats.principled('lordfur', (.80, .76, .68), .55); n = M.NT(furm); h = n('HairInfo'); n.l(n.ramp(h.outputs['Intercept'], [(0., (.34, .24, .14)), (.35, (.78, .70, .56)), (1., (.98, .96, .90))]), n.p.inputs['Base Color']); n.p.inputs['Emission Color'].default_value = (.95, .92, .85, 1); n.p.inputs['Emission Strength'].default_value = .035; s.furm = furm
        T.begin(); cm = claw_mesh(); cm.materials.append(horn); s.claws = []; rs = np.random.RandomState(4); co = titan.arr(T.body.data); no = titan.nrm(T.body.data)
        for sd, k in (('Left', 1), ('Right', -1)):
            pal = T.palm(sd)
            for f, P in titan.FING.items():
                X = lambda p: V((p[0] * k, p[1], p[2])); d = (X(P[3]) - X(P[2])).normalized(); hk = (pal - d * pal.dot(d)).normalized()
                if f == 'Thumb': hk = (V((k * .3, .5, -1)) - d * V((k * .3, .5, -1)).dot(d)).normalized()
                o = titan.link(bpy.data.objects.new('claw' + sd + f, cm), g); y = d.cross(hk); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Matrix((hk, y, d)).transposed().to_quaternion(); q = 1.15 if f in ('Middle', 'Thumb') else .85 if f == 'Pinky' else 1.
                h, _ = T.ray(X(P[3]) - hk * .05 - d * .009, hk); b = (h if h else X(P[3])) + hk * .0038 - d * .010; o.location = b; o['k'] = q; T.hang(o, '%sHand%s3' % (sd, f)); s.claws.append(o)
            titan.cuff(T, sd + 'ForeArm', .70, .93, G, J, 'lcuff' + sd, 1.06); titan.cuff(T, sd + 'ForeArm', .60, .66, G, J, 'lband' + sd, 1.06)
            a, b = V(titan.J['ForeArm']), V(titan.J['Hand']); a.x *= k; b.x *= k; ax = np.array((b - a).normalized()); L = (b - a).length; u = (co - np.array(a)) @ ax / L; rad = np.linalg.norm(co - np.array(a) - np.outer(u * L, ax), axis=1); ok = np.where((u > -.05) & (u < .60) & (rad < .075) & (co[:, 0] * k > .22))[0]
            bk = np.array(-pal); m2 = V(titan.FING['Middle'][0]); m2.x *= k; h2 = np.array((m2 - b).normalized()); u2 = (co - np.array(b)) @ h2 / (m2 - b).length; ok2 = np.where((u2 > .02) & (u2 < .80) & (no @ bk > .45) & (co[:, 0] * k > .33) & (co[:, 2] < .90))[0]
            a0 = V(titan.J['Arm']); a0.x *= k; ax0 = np.array((a - a0).normalized()); L0 = (a - a0).length; u0 = (co - np.array(a0)) @ ax0 / L0; r0 = np.linalg.norm(co - np.array(a0) - np.outer(u0 * L0, ax0), axis=1); ok0 = np.where((u0 > .05) & (u0 < 1.04) & (r0 < .095) & (co[:, 0] * k > .205))[0]
            for bone, idx, dr, nn, ln in ((sd + 'Arm', ok0, ax0, hairs, .036), (sd + 'ForeArm', ok, ax, hairs, .034), (sd + 'Hand', ok2, h2, hairs // 9, .014)):
                i = rs.choice(idx, nn); p = co[i] + rs.normal(size=(nn, 3)) * .0016; q = no[i]; l = (ln * fur * rs.uniform(.55, 1.25, nn))[:, None]; w = rs.normal(size=(nn, 3)) * (.16 + .30 * max(0, 1 - fur)); t = np.linspace(0, 1, 6); C = np.stack([p + l * ((dr + w) * v + q * (.34 * v - .30 * v * v)) for v in t], 1); o = M.strands('fur' + bone, C, .00030 * rs.uniform(.7, 1.3, nn), furm, g, None, .12); T.hang(o, bone)
        titan.cut(T.body, lambda c: (np.abs(c[:, 0]) > .205) & (c[:, 2] < 1.37) & (c[:, 2] > .55))
    def put(s, H, root=(0, 0, 0), yaw=0., curl=.25, claw=1., spread=.08, thumb=.12):
        """H: {side: (wrist, pole, fingers, palm[, curl])}. root: where his body's feet would be (the shoulders are .9 m * scale above it)."""
        T = s.T; T.at(root, yaw, s.scale); T.begin()
        for sd, h in H.items(): c = h[4] if len(h) > 4 else curl; T.arm(sd, h[0], h[1], h[2], h[3], 0.); T.fingers(sd, c, thumb, spread)
        T.apply()
        for o in s.claws: o.scale = (max(.02, claw) * o['k'],) * 3
    def shoulders(s, at, yaw=0.):
        """root so that the middle of his shoulders is at `at`."""
        return V(at) - V((0, 0, 1.35 * s.scale))


def shadow_shape(name='shade', g='shade', R=.80):
    """The outline of a maned head on great shoulders with four arms thrown up: put it between a lamp and a wall. Only its shadow is seen."""
    bm = bmesh.new()
    def poly(P): vs = [bm.verts.new((x, 0, z)) for x, z in P]; bm.faces.new(vs)
    rs = np.random.RandomState(2); P = []
    for i in range(108):
        a = 2 * math.pi * i / 108; up = math.sin(a); r = R * (1.0 - .10 * up) * (1.09 if i % 2 else .90) * (1 + .05 * rs.uniform(-1, 1)); P.append((math.cos(a) * r * .95, math.sin(a) * r * 1.08))
    poly(P)
    poly([(-1.25, -1.9), (-1.12, -.62), (-.55, -.34), (.55, -.34), (1.12, -.62), (1.25, -1.9)])
    for k in (-1, 1):
        for (ex, ez, hx, hz, w) in ((1.62, -.30, 1.36, .62, .15), (1.86, -.95, 2.15, .02, .15)):
            S_, E_, H_ = V((k * 1.0, -.80)), V((k * ex, ez)), V((k * hx, hz)); 
            for A_, B_, wa, wb in ((S_, E_, w * 1.2, w), (E_, H_, w, w * .62)): d = (B_ - A_).normalized(); n = V((-d.y, d.x)); poly([tuple(A_ + n * wa - d * wa * .4), tuple(B_ + n * wb + d * wb * .4), tuple(B_ - n * wb + d * wb * .4), tuple(A_ - n * wa - d * wa * .4)])
            d = (H_ - E_).normalized()
            for j in range(5): a = math.radians(-46 + 23 * j); f = V((d.x * math.cos(a) - d.y * math.sin(a), d.x * math.sin(a) + d.y * math.cos(a))); n = V((-f.y, f.x)); poly([tuple(H_ + n * .050), tuple(H_ + f * .40), tuple(H_ - n * .050)])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mats.principled('shade', (0, 0, 0), 1.)); o = titan.link(bpy.data.objects.new(name, me), g); o.visible_camera = False; return o


class Shards:
    """Broken stone thrown from a place: each piece keeps its own path. put(t) with t from the burst."""
    def __init__(s, name, n, at, box, v, spread, size, mat, g='shards', seed=1, grav=9.8, floor=0., smooth=False):
        from .setu import rock
        va, fa = rock(seed + 40, 2, None); r = np.random.RandomState(seed); s.S = M.Swarm(name, va, fa, n, mat, g, smooth=smooth); s.p = np.array(at) + (r.rand(n, 3) - .5) * np.array(box); s.v = np.array(v) + r.normal(size=(n, 3)) * np.array(spread); s.sz = size * (.25 + 1.5 * r.rand(n) ** 3); s.r = r.rand(n, 3) * 6.28; s.w = r.normal(size=(n, 3)) * 5; s.g, s.fl = grav, floor
        disc = s.v[:, 2] ** 2 + 2 * grav * np.maximum(s.p[:, 2] - floor - s.sz * .5, 0); s.land = (s.v[:, 2] + np.sqrt(disc)) / max(grav, 1e-3)
    def put(s, t):
        on = t >= 0; q = np.minimum(max(t, 0), s.land)[:, None]; P = s.p + s.v * q; P[:, 2] -= .5 * s.g * q[:, 0] ** 2; s.S.put(P, s.r + s.w * q, s.sz * on)
