# rk/hiranya.py: Hiranyakashipu, the demon king who was Prahlad's father, on the titan rig (rk/dashanan.py with one head): bronze skin with a gold burn at the
# edges, a tall gold crown, a dhoti, a khadga in his left hand. No Shiva mark and no halo.
#   k = King(); k.stand((0, -3.5, 0), 180, 1.62, t, draw=1., hit=0., target=(x, y, z), step=None, guard=0., sink=0.)     metres, every frame
import bpy, bmesh, math
import numpy as np
from mathutils import Vector as V, Matrix
from . import core, mats, macro as M, titan, dashanan
ss = lambda x, a=0., b=1.: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., (x - a) / (b - a))))


class King(dashanan.Dashanan):
    """Hiranyakashipu on the titan rig: one head, a tall gold crown, no halo, no tripundra (he hates Vishnu, and we claim no Shiva mark either), bronze skin with
    a gold burn at the edges. POSE: fist(k) k 0 = drawn back over his shoulder, 1 = landed on the pillar."""
    def __init__(s, g='king'):
        H, R = titan.Head, titan.rim_skin; dashanan.Head = lambda *a, **k: H(*a[:7], False, **{**k, 'long': .34}); titan.rim_skin = lambda name, face=False: R(name, (.085, .032, .016), (1., .36, .07), (1., .20, .04), .46, face)
        try: super().__init__(g, 4200, extras=False)
        finally: dashanan.Head = H; titan.rim_skin = R
        for K in (s.K, s.FK): K['rim'].default_value = .55; K['vein'].default_value = .10; K['body'].default_value = .006
        s.FK['mark'].default_value = 0.; s.head.eye_k.default_value = 7.
        dashanan.Dhoti.LEN = .84; d = s.dhoti = dashanan.Dhoti(s.T, g); q = titan.arr(d.obj.data); v = np.clip((.990 - q[:, 2]) / .80, 0, 1); k_ = (1 + .42 * v ** .8) / (1 + .95 * v ** .8); q[:, 0] *= k_; q[:, 1] = -.022 + (q[:, 1] + .022) * k_; titan.setco(d.obj.data, q); d.mat(); d.k.default_value = .18; s.T.hang(d.obj, 'Hips'); titan.cut(s.T.body, lambda c: ~((c[:, 2] > .34) & (c[:, 2] < .93) & (np.abs(c[:, 0]) < .27))); so = d.obj.modifiers.new('ss', 'SUBSURF'); so.levels = 0; so.render_levels = 1; s.sword = s._sword()
    def _sword(s):
        """A broad curved khadga with a gold hilt, held in his left hand. Built along +Z from the grip."""
        st = mats.principled('kblade', (.42, .43, .46), .24, 1.); n = M.NT(st); z = n('TexNoise', Scale=40., Detail=6., Vector=n('TexCoord').outputs['Object']); n.l(n.rng(z.outputs[0], .3, .7, .16, .42), n.p.inputs['Roughness']); bm = bmesh.new(); N_ = 40; R = []
        for i in range(N_ + 1):
            u = i / N_; zz = .07 + .66 * u; w = (.020 + .016 * ss(u, .1, .75)) * (1 - ss(u, .84, 1.) ** 2) + .0006; cx = -.10 * u ** 2.2; R.append([bm.verts.new(q) for q in ((cx - w, 0, zz), (cx + w * .2, .0042 * (1 - u * .6), zz), (cx + w, 0, zz), (cx + w * .2, -.0042 * (1 - u * .6), zz))])
        [bm.faces.new((R[i][j], R[i][(j + 1) % 4], R[i + 1][(j + 1) % 4], R[i + 1][j])) for i in range(N_) for j in range(4)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('kblade'); bm.to_mesh(me); bm.free(); me.materials.append(st); e = bpy.data.objects.new('ksword', None); core.coll(s.g).objects.link(e); e.rotation_mode = 'QUATERNION'; o = titan.link(bpy.data.objects.new('kblade', me), s.g); o.parent = e
        for nm, pr in (('grip', [(0, -.075), (.012, -.072), (.010, -.03), (.0125, 0), (.010, .03), (.012, .055), (0, .056)]), ('pommel', [(0, -.100), (.014, -.095), (.018, -.085), (.012, -.072), (0, -.070)]), ('guard', [(0, .050), (.046, .054), (.050, .060), (.046, .066), (.016, .074), (0, .076)])): q = core.lathe('k' + nm, pr, s.gold, s.g, segs=32, part=False); q.parent = e
        return e
    def stand(s, at, yaw, scale, t=0., draw=1., look=(0., 0.), lean=.10, hit=0., target=None, step=None, guard=0., sink=0.):
        """draw 1 = the right fist hauled back and up; hit 0..1 drives it into `target` (world). step = walking phase (1 = two steps), guard 1 = the sword up
        between him and us, sink = knees giving way (0..1). The left hand holds a sword low."""
        T = s.T; T.at(at, yaw, scale); W = T.R; P = lambda p: W @ V(p); D = lambda d: (W.to_3x3() @ V(d)).normalized(); b = .004 * math.sin(t * 2.2); w = 2 * math.pi * (step or 0); bob = -.018 * abs(math.sin(w)) if step is not None else 0.
        T.begin(); hz = .865 + b + bob - .20 * sink; T.hips(P((0, .02, hz))); X, Y, Z = D((1, 0, 0)), D((0, 1, 0)), D((0, 0, 1)); dz = hz - .865; tw = -.34 * draw * (1 - hit) + .55 * hit
        for q, k in (('Spine', .35), ('Spine1', .35), ('Spine2', .3)): T.turn(q, X, (lean + .22 * hit) * k); T.turn(q, Z, tw * k)
        T.turn('Neck', Z, -tw * .85 + look[0] * .4); T.turn('Head', Z, look[0] * .6); T.turn('Neck', X, look[1] * .4 - .02); T.turn('Head', X, look[1] * .6)
        for sd, sg, ph, y0 in (('Left', 1, 0., -.03), ('Right', -1, math.pi, .12)):
            sw, up = (.20 * math.cos(w + ph), .11 * max(0., math.sin(w + ph))) if step is not None else (y0 + (-.16 * hit if sg < 0 else 0), 0.); T.leg(sd, P((sg * (.19 + .05 * sink), sw, .085 + up)), P((sg * (.28 + .2 * sink), -1.4, .6)), None)
        up_ = V((-.40, .10 - .1 * draw, 1.62 + b + dz)); rest = V((-.36, -.20, 1.02 + dz)); wr = P(rest.lerp(up_, draw)); fg = D(V((.05, -.35, -1)).lerp(V((.05, -.10, 1)), draw)); pl = D((.25, -1, .1))
        if target is not None and hit > 0: wr = wr.lerp(V(target), hit); fg = fg.lerp(D((.10, -1, .10)), hit).normalized(); pl = pl.lerp(D((.15, .0, -1)), hit).normalized()
        T.turn('RightShoulder', Y, .22 * draw * (1 - hit)); T.arm('Right', wr, P((-1.0, .35, 1.15 + dz)), fg, pl, 0.); T.fingers('Right', 1.75 if draw > .3 or hit > 0 else .7, .75)
        lw = V((.35, -.30, 1.00 + b + dz)).lerp(V((.16, -.42, 1.34 + dz)), guard); T.arm('Left', P(lw), P((.9, .5, 1.0 + dz)), D(V((.15, -.95, -.25)).lerp(V((-.9, -.35, .25)), guard)), D(V((-1, 0, .1)).lerp(V((-.2, .9, .3)), guard)), 0.); T.fingers('Left', 1.15, .5); T.apply()
        a, b_, c = T.pos('LeftHandIndex1'), T.pos('LeftHandPinky1'), T.pos('LeftHandMiddle2'); ax = (a - b_).normalized(); n = T.palm('Left'); s.sword.matrix_world = Matrix.Translation((a + b_) / 2 + n * .022 * scale) @ ax.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Scale(scale, 4); return s
