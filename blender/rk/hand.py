# rk/hand.py: one acting right hand (the teenager GLB's), for close-ups: a red kalava round the wrist, a rolled cotton sleeve, and paste on
# the fingertips you name, painted into the skin itself so it bends with the finger.
#   h = Hand(paste=('Index', 'Middle', 'Ring', 'Thumb'))
#   h.pose(w=(0, 0, 1.4), f=(0, 0, 1), p=(0, -1, 0), curl=(i, m, r, p), spread=.1, thumb=(out, in_), elbow=(0, .1, 1.1))
#   h.put('Ring', at, f=..., p=..., rel=elbow from the wrist) puts that fingertip exactly on a point
#   h.tip('Ring') -> the fingertip, world;  h.pad('Ring') -> its soft side
# Hands are in metres. The body is never shown: only the arm from the elbow down is kept.
import bpy, bmesh, math
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from . import core, mats, people, macro as M
V = Vector; FG = ('Index', 'Middle', 'Ring', 'Pinky'); ALL = ('Thumb',) + FG
CLAY = (.90, .56, .10)


def paint(B, side, fingers, depth=.021):
    """Paste on the named fingertips of a Person, as a vertex attribute 'paste' and a little thickness (skin() gives it its colour). Call it before
    the first pose. Returns ({finger: length past its last joint}, rest vertices in world space, weights)."""
    o = B.mesh['AvatarBody']; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=(1e-4 if B.s > .2 else 1e-2)); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=12); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()      # the scan has a star-shaped hole at the wrist
    B.at((0, 0, 0)); B.begin(); B.apply(); ms = o.modifiers.get('ss'); ms.show_viewport = False; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); me = e.to_mesh(); mw = np.array(e.matrix_world); q = np.array([v.co for v in me.vertices]) @ mw[:3, :3].T + mw[:3, 3]; e.to_mesh_clear(); ms.show_viewport = True
    H = side + 'Hand'; w = np.zeros(len(q)); n = np.array(B.palm(side)); rest = {}
    for f in ALL:      # 0..1 by how far up the finger's last joint a vertex sits
        a, b = np.array(B.pos(H + f + '2')), np.array(B.pos(H + f + '3')); d = (b - a) / np.linalg.norm(b - a); near = np.linalg.norm((q - b) - ((q - b) @ d)[:, None] * d, axis=1) < (.013 if f == 'Thumb' else .0105); L = float((((q - b) @ d)[near]).max()); rest[f] = L
        if f in fingers: u = (q - b) @ d; pad = (q - b) @ n; w = np.maximum(w, near * np.clip((u - (L - depth) + pad * .35) / .0045, 0, 1))
    at = o.data.attributes.new('paste', 'FLOAT', 'POINT'); at.data.foreach_set('value', w.astype(np.float32)); vg = o.vertex_groups.new(name='paste'); [vg.add([int(i)], float(w[i]), 'REPLACE') for i in np.nonzero(w > 0)[0]]
    d = o.modifiers.new('thick', 'DISPLACE'); d.strength = .0011 / B.s if B.s < .2 else .0011; d.mid_level = 0; d.vertex_group = 'paste'; return rest, q, w


def skin(m, clay, sc):
    n = M.NT(m); p = n.p; base = p.inputs['Base Color'].links[0].from_socket if p.inputs['Base Color'].links else None; a = n('Attribute'); a.attribute_name = 'paste'; co = n('TexCoord').outputs['Object']
    z = n('TexNoise', Scale=.9 / .02 if sc > .2 else .9, Detail=6., Vector=co); fine = n('TexNoise', Scale=420. if sc > .2 else 4., Detail=5., Vector=co); k = n.rng(n.m('ADD', a.outputs['Fac'], n.m('MULTIPLY', n.m('SUBTRACT', fine.outputs[0], .5), .55)), .42, .60)
    c = n.mix(fine.outputs[0], tuple(x * .82 for x in clay), tuple(min(1, x * 1.10) for x in clay)); n.l(n.mix(k, base or tuple(p.inputs['Base Color'].default_value)[:3], c), p.inputs['Base Color'])
    r = p.inputs['Roughness'].default_value; n.l(n.m('ADD', r, n.m('MULTIPLY', k, .86 - r)), p.inputs['Roughness'])
    old = p.inputs['Normal'].links[0].from_socket if p.inputs['Normal'].links else None; b = n.bump(n.m('ADD', n.m('MULTIPLY', k, .8), n.m('MULTIPLY', n.m('MULTIPLY', fine.outputs[0], k), .6)), .55, .0016, old); n.l(b, p.inputs['Normal'])

class Hand:
    def __init__(s, paste=(), glb='indian_teenager', height=1.72, side='Right', name='hand', g='hand', clay=CLAY, sleeve=(.66, .55, .39), kalava=True, depth=.021, tone=None, dip=1.):
        s.side = side; s.g = g; s.B = B = people.Person(name, glb, height, g=g); people.soften(B, sss=.06); people.recolor(B.mesh['AvatarBody'], .507, .94, 1.02); o = s.o = B.mesh['AvatarBody']
        for k, q in B.mesh.items():
            if k != 'AvatarBody': q.hide_render = q.hide_viewport = True
        if tone: people.recolor(o, *tone)
        s.rest, q, w = paint(B, side, paste, depth * dip); H = side + 'Hand'; E_, W_ = np.array(B.pos(side + 'ForeArm')), np.array(B.pos(H)); ax = (W_ - E_) / np.linalg.norm(W_ - E_); LL_ = np.linalg.norm(W_ - E_)
        # keep only this arm, from inside the sleeve
        bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); keep = ((q - E_) @ ax > (.385 * LL_ if sleeve else -.05)) & (np.linalg.norm((q - E_) - ((q - E_) @ ax)[:, None] * ax, axis=1) < .16) & (q[:, 0] * E_[0] > 0); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep[v.index]], context='VERTS'); bm.to_mesh(o.data); bm.free()
        skin(o.material_slots[0].material, clay, B.s); s.K = []; s.len = float(np.linalg.norm(W_ - E_))
        if kalava: s._kalava()
        s.sl = s._sleeve(sleeve) if sleeve else None
    def _kalava(s):
        """The red cotton thread tied at the wrist: four loose turns, two twisted colours."""
        m = mats.principled('kalava', (.52, .018, .012), .85); y = mats.principled('kalava2', (.80, .40, .03), .85)
        for i, (z, tilt) in enumerate(((.030, .10), .0385 and (.0385, -.06), (.047, .05), (.0545, -.11))):
            bm = bmesh.new(); N, K = 72, 8; vs = [[None] * K for _ in range(N)]
            for a in range(N):
                th = 6.2832 * a / N; R = .0312; c = V((R * 1.05 * math.cos(th), R * .90 * math.sin(th) - .001, tilt * R * math.cos(th)))
                for b in range(K): ph = 6.2832 * b / K + th * 9; r = .0021 * (1 + .30 * math.cos(3 * ph)); vs[a][b] = bm.verts.new(c + V((math.cos(th), math.sin(th), 0)) * (r * math.cos(6.2832 * b / K)) + V((0, 0, r * math.sin(6.2832 * b / K))))
            for a in range(N):
                for b in range(K): fc = bm.faces.new((vs[a][b], vs[(a + 1) % N][b], vs[(a + 1) % N][(b + 1) % K], vs[a][(b + 1) % K])); fc.material_index = int((b + a * K * 9 // N) % K < 2)
            o = core.obj_from_bm('kal%d' % i, bm, m, s.g, smooth=True); o.data.materials.append(y); s.K.append((o, z))
    def _sleeve(s, col):
        m = mats.principled('slv', col, .92); q = M.NT(m); co = q('TexCoord').outputs['Object']; wv = q('TexNoise', Scale=900., Detail=2., Vector=co); ln = q('TexNoise', Scale=26., Detail=4., Vector=co); q.l(q.bump(wv.outputs[0], .25, .0012, q.bump(ln.outputs[0], .35, .010)), q.p.inputs['Normal']); L = s.len; prof = [(.0468, .36), (.0450, .455), (.0452, .515), (.0472, .522), (.0492, .515), (.0498, .490), (.0496, .440), (.0482, .432)] + [(.0486 + .010 * (i / 60), .425 - .53 * i / 60) for i in range(61)] + [(.060, -.5), (.066, -4.5)]
        o = core.lathe('slv', prof, m, s.g, segs=72, part=False)
        for v in o.data.vertices: a = math.atan2(v.co.y, v.co.x); z = v.co.z; g = min(1., max(0., (.43 - z) / .08)); k = 1 + (.12 + .88 * g) * (.020 * math.sin(3 * a + z * 15) + .012 * math.sin(5 * a - z * 23 + 1.) + .016 * math.sin(z * 52 + 2.4 * math.sin(a + .6) + 1.1 * math.sin(2 * a))); v.co.x *= k; v.co.y *= k * .92
        return o
    def pose(s, w, f=(0, 0, 1), p=(0, -1, 0), curl=(.10, .06, .10, .16), spread=.06, thumb=(0., 0.), elbow=None, yaw=0., bend=None):
        """w wrist, f fingers' way, p palm's way, elbow: where the elbow sits (it is pulled to the right length). thumb = (out from the palm's side,
        across the palm). spread fans the fingers. bend: {finger: (j1, j2, j3)} for joints you set one by one."""
        B = s.B; H = s.side + 'Hand'; w, f, p = V(w), V(f).normalized(), V(p); sg = 1 if s.side == 'Right' else -1; B.at((0, 0, 0), yaw); B.begin()
        el = V(elbow) if elbow is not None else w - f * .26; d = (el - w).normalized(); el = w + d * B.L[s.side][1]; sh = el + V((0, 0, -.05)) + (el - w) * .9; sh = el + (sh - el).normalized() * B.L[s.side][0]
        B.hips(B.pos('Hips') + sh - B.pos(s.side + 'Arm'))
        for _ in range(3): B.arm(s.side, w, el + (el - (sh + w) / 2) * 2 + V((1e-4, 2e-4, 0)), f, None, 0.); fa = (B.pos(H) - B.pos(s.side + 'ForeArm')).normalized(); n = B.palm(s.side); n = (n - fa * n.dot(fa)).normalized(); q = (p - fa * p.dot(fa)).normalized(); B.turn(s.side + 'ForeArm', fa, math.atan2(n.cross(q).dot(fa), n.dot(q)) * .8)
        B.arm(s.side, w, el + (el - (sh + w) / 2) * 2 + V((1e-4, 2e-4, 0)), f, p, 0.)
        n = B.palm(s.side); c = curl if isinstance(curl, (tuple, list)) else (curl,) * 4
        for i, fg in enumerate(FG):
            k = (1.35, .25, -.75, -1.75)[i] * spread * (1 if s.side == 'Right' else -1); B.turn(H + fg + '1', n, k)
            ax_ = (B.pos(H + fg + '2') - B.pos(H + fg + '1')).normalized().cross(n)      # one hinge for all three joints: taken again after 90 degrees it would flip and open the finger
            for j in (1, 2, 3): B.turn(H + fg + str(j), ax_, bend[fg][j - 1] if bend and fg in bend else c[i] * (.9, 1.15, .75)[j - 1])
        if isinstance(thumb, str): fold_thumb(B, s.side, *thumb.split(':')[1:])
        elif thumb:
            o_, i_ = thumb[:2]; td = (B.pos(H + 'Thumb3') - B.pos(H + 'Thumb1')).normalized(); ax = (B.pos(H + 'Middle1') - B.pos(H)).normalized(); sd = n.cross(ax) * (1 if s.side == 'Right' else -1); B.turn(H + 'Thumb1', n, -o_ * (1 if s.side == 'Right' else -1) * -1)
            B.turn(H + 'Thumb1', ax, i_ * (1 if s.side == 'Right' else -1))
            if len(thumb) > 2:
                for j in (2, 3): fd = (B.pos(H + 'Thumb3') - B.pos(H + 'Thumb2')).normalized(); B.turn(H + 'Thumb%d' % j, fd.cross(n), thumb[2])
        B.apply(); s._dress()
    def _dress(s):
        a, b = s.B.pos(s.side + 'ForeArm'), s.B.pos(s.side + 'Hand'); d = (b - a).normalized(); n = s.B.palm(s.side); n = (n - d * n.dot(d)).normalized(); x = n.cross(d); R = Matrix((x, n, d)).transposed().to_4x4()
        for o, z in s.K: o.matrix_world = Matrix.Translation(b - d * z) @ R
        if s.sl: s.sl.matrix_world = Matrix.Translation(a) @ R @ Matrix.Diagonal((1, 1, s.len, 1))
    def tip(s, f, k=1.): H = s.side + 'Hand' + f; a, b = s.B.pos(H + '2'), s.B.pos(H + '3'); return b + (b - a).normalized() * s.rest[f] * k
    def pad(s, f, k=.62, r=.007): H = s.side + 'Hand' + f; a, b = s.B.pos(H + '2'), s.B.pos(H + '3'); d = (b - a).normalized(); n = s.B.palm(s.side); n = (n - d * n.dot(d)).normalized(); return b + d * s.rest[f] * k + n * r
    def put(s, fg, at, k=1., it=4, **kw):
        """Pose the hand so that fingertip fg lands exactly on `at` (the wrist is moved to make it so)."""
        w = V(at) - V(kw.get('f', (0, 0, 1))).normalized() * .17; el = kw.pop('elbow', None); rel = kw.pop('rel', None)
        for _ in range(it): s.pose(w, elbow=(w + V(rel)) if rel is not None else el, **kw); w = w + V(at) - s.tip(fg, k)
        s.w = w
    def show(s, on):
        for o in [s.o] + [q for q, _ in s.K] + ([s.sl] if s.sl else []): o.hide_render = o.hide_viewport = not on
    def frozen(s, name, g):
        """The hand as it is posed now, as plain meshes [skin, sleeve, threads...] standing where it stands (for crowds of hands)."""
        bpy.context.view_layer.update(); return [people.freeze([o], name, g, drop=False) for o in [s.o] + ([s.sl] if s.sl else [])]


def fold_thumb(B, side, on='Middle', k=.013):
    """Lay the thumb across the folded fingers, its tip on one of them. Call it after the fingers are bent."""
    H = side + 'Hand'; n = B.palm(side); a = B.pos(H + on + '2'); b = B.pos(H + on + '3'); t = a.lerp(b, .55) + n * k; m = B.pos(H + 'Thumb1').lerp(B.pos(H + 'Index1'), .62) + n * .030; B.aim(H + 'Thumb1', H + 'Thumb2', m)
    B.aim(H + 'Thumb2', H + 'Thumb3', B.pos(H + 'Thumb2').lerp(t, .5) + n * .006); d = (B.pos(H + 'Thumb3') - B.pos(H + 'Thumb2')).normalized(); B.spin(H + 'Thumb3', d.rotation_difference((t - B.pos(H + 'Thumb3')).normalized().lerp(d, .35).normalized()))


def palm_for(f, thumb):
    """The palm normal that lets a right hand point along f with its thumb toward `thumb`."""
    f = V(f).normalized(); t = V(thumb); t = (t - f * t.dot(f)).normalized(); return tuple(t.cross(f))
