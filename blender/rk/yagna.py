# rk/yagna.py: a great Vedic sacrifice (ground, a stepped brick fire altar with a live fire, a pandal of posts, garlands and cloth,
# pots) and its people: small figures in dhoti and mukut (Tailor, Crowd) that run, laugh, bow
# or point; also Daksha's goat head (goat_head) and Kailash's snow peak (peak). First used by ad 160.
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix
from . import core, mats, people, props
from .virabhadra import Body, Tongues
V = Vector


def ground(size=700, g='yagna'):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=2, y_segments=2, size=size / 2); return core.obj_from_bm('yground', bm, mats.pbr_mat('yearth', 'Ground054', .40, (.17, .115, .08), 1., 1.2, var=.3), g)


class Altar:
    """A square stepped kund at `at`; fire(t) makes it burn; power scales the light."""
    def __init__(self, at=(0, 0, 0), w=2.6, steps=4, g='yagna', n=170, h=2.6):
        br = mats.pbr_mat('ybrick', 'Bricks083', .7, (.80, .46, .32), 1., 1.4, var=.2); at = V(at); self.at = at
        for i in range(steps): s = w - i * w * .17; t = w * .17 / 2 + (.02 if i < steps - 1 else .06); core.ring('kund%d' % i, at.x, at.y, at.z + i * .17, .17, s / 2, s / 2, t + .12, br, cname=g)
        core.box('kundcore', (at.x, at.y, at.z + .2), (w * .6, w * .6, .4), mats.principled('ycoal', (.03, .02, .02), .9, emit=(1, .2, .03), estr=.6), g, part=False); rnd = random.Random(2); wood = mats.principled('ywood', (.09, .05, .03), .85)
        for i in range(16): a = rnd.random() * 6.28; r = w * .22; z = at.z + steps * .17 + rnd.uniform(-.05, .14); core.rod('samidh%d' % i, (at.x + math.cos(a) * r, at.y + math.sin(a) * r, z), (at.x - math.cos(a + .4) * r, at.y - math.sin(a + .4) * r, z + .08), .045, wood, g, 8)
        P, D, l, k = [], [], [], []
        for i in range(n): a = rnd.random() * 6.28; r = w * .24 * math.sqrt(rnd.random()); q = 1 - r / (w * .26); P.append((at.x + math.cos(a) * r, at.y + math.sin(a) * r, at.z + steps * .17 - .05)); D.append((math.cos(a) * .10, math.sin(a) * .10, .5)); l.append(h * (.25 + .75 * q) * rnd.uniform(.5, 1.05)); k.append(rnd.uniform(.05, .17) * (.6 + .5 * q))
        self.f = Tongues('yfire', P, D, l, k, g, rise=.9, wave=.075, seed=8, speed=2.8); self.light = core.point_light('yfirel', at + V((0, 0, steps * .17 + 1.1)), 0, (1, .42, .12), .7, g)
    def fire(self, t, k=1., energy=2600): self.f.update(t, k); self.light.data.energy = energy * k * (.85 + .15 * math.sin(t * 17) * math.sin(t * 7.3))


# the poses: hips height, lean (forward), twist; wrists R/L as offsets from the shoulders, ankles aR/aL from the floor under the hips;
# head = nod (+ down); pole = where the elbows go (x is outwards); nm = the palms joined at (R.y, R.z) from the middle of the shoulders (gap: half the space between the wrists); shrug lifts
# the shoulders (radians) for hands above the head; mk = the crown's height (1; .4 = a low one, so hands on the head can be seen; 0 = none); mw = the mantle's width at the shoulders; shaven = no moustache; pants = the dhoti wrapped round each leg
POSES = {
    'shield': dict(hips=.80, lean=-.30, twist=.1, R=(-.06, -.34, .32), L=(.14, -.30, .30), aR=(-.24, .36, .09), aL=(.20, -.26, .09), head=-.3),
    'fall': dict(hips=.34, lean=-.65, twist=.2, R=(-.30, .30, -.46), L=(.12, -.38, .30), aR=(-.22, -.62, .09), aL=(.22, -.44, .09), head=-.2),
    'crouch': dict(hips=.42, lean=.70, twist=0, R=(-.02, -.20, .22), L=(.05, -.20, .24), aR=(-.16, -.05, .09), aL=(.17, .15, .09)),
    'stand': dict(hips=.98, lean=0., twist=0, R=(-.14, -.12, -.50), L=(.14, -.12, -.50), aR=(-.12, 0, .10), aL=(.12, .02, .10)),
    'lookup': dict(hips=.98, lean=-.12, twist=0, R=(-.16, -.16, -.46), L=(.10, -.40, .12), aR=(-.14, .10, .10), aL=(.13, -.06, .10), head=-.75),
    'laugh': dict(hips=.96, lean=-.34, twist=.12, R=(.04, -.26, -.40), L=(-.02, -.30, -.36), aR=(-.14, -.06, .10), aL=(.14, .06, .10), head=-.22),
    'point': dict(hips=.98, lean=.08, twist=.25, R=(-.16, -.50, .10), L=(.30, -.02, -.36), aR=(-.16, -.16, .10), aL=(.16, .14, .10), head=-.08, pt=1),
    'namaste': dict(hips=.98, lean=.05, twist=0, R=(.17, -.26, -.10), L=(-.17, -.26, -.10), aR=(-.10, 0, .10), aL=(.10, 0, .10), head=.25, nm=1),
    'kneel': dict(hips=.46, lean=.22, twist=0, R=(.17, -.28, -.04), L=(-.17, -.28, -.04), aR=(-.12, .40, .07), aL=(.12, .40, .07), head=.35, nm=1, kn=1),
    'pranam': dict(hips=.44, lean=1.25, twist=0, R=(.02, -.34, -.16), L=(-.02, -.34, -.16), aR=(-.12, .36, .07), aL=(.12, .36, .07), head=.3, kn=1),
    'sit': dict(hips=.17, lean=.06, twist=0, R=(-.10, -.34, -.34), L=(.10, -.34, -.34), aR=(.10, -.34, .06), aL=(-.10, -.30, .06), head=0, kn=2),
}


def running(ph, lean=.34):
    """One moment (ph 0..1) of a flat-out run."""
    a = 2 * math.pi * ph; leg = lambda q: (0, -.50 * math.cos(q), .10 + (.40 * max(0, -math.sin(q)) ** .8)); arm = lambda q: (.42 * math.cos(q) - .10, -.18 + .26 * max(0, -math.cos(q)))
    r, l = leg(a), leg(a + math.pi); (ry, rz), (ly, lz) = arm(a), arm(a + math.pi)
    return dict(hips=.88 + .045 * math.cos(2 * a), lean=lean, twist=.28 * math.cos(a), run=1, R=(-.12, ry, rz), L=(.12, ly, lz), aR=(-.10, r[1], r[2]), aL=(.10, l[1], l[2]), head=-.15)


class Tailor:
    """Makes frozen figures: mesh(pose, kind, cloth, skin, head=True). kind 'deva' wears a mukut, 'rishi' a topknot, 'king' a taller
    mukut and an uttariya; head=False leaves the shoulders bare (Daksha before his new head)."""
    def __init__(self):
        self.b = Body('tailor', g='csrc'); self.b.begin(); self.H0 = (self.b.W @ self.b._m(self.b.B['Head'])).copy(); self.p0 = self.H0.translation.copy(); P = mats.principled; self.skin = [P('cskin%d' % i, c, .6) for i, c in enumerate(((.42, .24, .15), (.30, .17, .10), (.52, .33, .22)))]
        self.cloth = [P('ccloth%d' % i, c, .8) for i, c in enumerate(((.62, .30, .06), (.55, .50, .42), (.48, .05, .04), (.10, .16, .30), (.10, .24, .16)))]; self.gold = P('cgold', (.70, .42, .12), .35, .9); self.hair = P('chair', (.02, .016, .014), .6); self.made = {}
        for o in self.b.mesh.values(): o.data.materials.clear(); o.data.materials.append(self.skin[0])
    def mesh(self, pose, kind='deva', cloth=0, skin=0, head=True):
        key = (str(pose), kind, cloth, skin, head)
        if key in self.made: return self.made[key]
        q = POSES[pose] if isinstance(pose, str) else pose; b = self.b; b.begin(); b.hips((0, 0, q['hips'])); extra = []; X = V((1, 0, 0))
        for s, w in (('Spine', .4), ('Spine1', .35), ('Spine2', .25)): b.turn(s, X, q['lean'] * w); b.turn(s, (0, 0, 1), q['twist'] * w)
        b.turn('Neck', X, q.get('head', 0) * .4); b.turn('Head', X, q.get('head', 0) * .6)
        if q.get('shrug'): [b.turn(sd + 'Shoulder', (0, 1, 0), (1 if sd == 'Right' else -1) * q['shrug']) for sd in ('Right', 'Left')]
        for sd in ('Right', 'Left'):
            s = b.pos(sd + 'Arm'); sg = -1 if sd == 'Right' else 1; w = s + V(q[sd[0]]); fi = pa = None
            if q.get('nm'): c = (b.pos('RightArm') + b.pos('LeftArm')) / 2; w = c + V((sg * q.get('gap', .028), q[sd[0]][1], q[sd[0]][2])); fi, pa = (0, -.25, 1), (-sg, 0, 0)
            if q.get('pt') and sd == 'Right': fi, pa = V(q['R']), (0, 0, -1)
            po = q.get('pole', (.6, .30, -.45)); b.arm(sd, w, s + V((sg * po[0], po[1], po[2])), fi, pa, curl=(.05, 1.3, 1.35, 1.35) if q.get('pt') and sd == 'Right' else .06 if q.get('nm') else q.get('grip', .35))
        for sd in ('Right', 'Left'):
            sg = -1 if sd == 'Right' else 1; u = b.pos(sd + 'UpLeg'); pole = u + (V((0, -1.2, .1)) if not q.get('kn') else V((sg * .25, -.7, -1.)) if q['kn'] == 1 else V((sg * 1.2, -.5, .1))); b.leg(sd, V(q['a' + sd[0]]), pole)
        b.apply(); bpy.context.view_layer.update(); H = b.pos('Head'); hp = b.pos('Hips'); kn = [b.pos(s + 'Leg') for s in ('Right', 'Left')]; an = [b.pos(s + 'Foot') for s in ('Right', 'Left')]; hq = (b.pos('HeadTop_End') - H).normalized(); m = self.cloth[cloth]
        def pipe(nm, rings, m, fold=.05):
            bm = bmesh.new(); prev = None
            for j, (c, r) in enumerate(rings):
                n = (V(rings[min(j + 1, len(rings) - 1)][0]) - V(rings[max(j - 1, 0)][0])).normalized(); a = n.cross(V((0, 1, 0.01))).normalized(); d = n.cross(a); f = fold * (.25 + .75 * j / (len(rings) - 1)); rg = [bm.verts.new(V(c) + (a * math.cos(t) * r[0] + d * math.sin(t) * r[1]) * (1 + f * math.sin(t * 15 + .5 * math.sin(3 * t)) + f * .5 * math.sin(t * 7 + j * .4))) for t in [2 * math.pi * i / 90 for i in range(90)]]
                if prev: [bm.faces.new((prev[i], prev[(i + 1) % 90], rg[(i + 1) % 90], rg[i])) for i in range(90)]
                prev = rg
            o = core.obj_from_bm(nm, bm, m, 'csrc', smooth=True); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .012; extra.append(o)
        if q['hips'] > .92 and not q.get('run') and not q.get('pants'):              # standing: a long pleated antariya, one fall of cloth, with a gold hem and sash
            km = (kn[0] + kn[1]) / 2; am = (an[0] + an[1]) / 2; kw = abs(kn[0].x - kn[1].x) / 2; aw = abs(an[0].x - an[1].x) / 2; kd = abs(kn[0].y - kn[1].y) / 2; ad = abs(an[0].y - an[1].y) / 2; lo = am + V((0, .0, .03))
            K_ = [(hp + V((0, 0, .12)), (.175, .135)), (hp + V((0, .012, .0)), (.205, .178)), (hp.lerp(km, .5) + V((0, .008, 0)), (kw * .5 + .168, kd * .5 + .195)), (km, (kw + .125, kd + .150)), (km.lerp(lo, .55), (kw * .5 + aw * .5 + .125, kd * .5 + ad * .5 + .145)), (lo, (aw + .135, ad + .155))]
            K2 = []
            for (c0, r0), (c1, r1) in zip(K_, K_[1:]): K2 += [(V(c0).lerp(V(c1), k / 4), (r0[0] + (r1[0] - r0[0]) * k / 4, r0[1] + (r1[1] - r0[1]) * k / 4)) for k in range(4)]
            pipe('dhoti', K2 + [K_[-1]], m, .075); c1, r1 = K_[-1]; pipe('hem', [(c1 + V((0, 0, .035)), (r1[0] * 1.012, r1[1] * 1.012)), (c1 + V((0, 0, -.004)), (r1[0] * 1.02, r1[1] * 1.02))], self.gold, .075)
        else:
            for i in (0, 1): pipe('dhoti', [(hp + V((0, .008, .11)), (.185, .150)), (hp.lerp(kn[i], .12) + V((0, .012, .03)), (.190, .180)), (hp.lerp(kn[i], .35) + V((0, .006, .02)), (.170, .165)), (hp.lerp(kn[i], .7), (.145, .150)), (kn[i], (.128, .135)), (kn[i].lerp(an[i], .45), (.115, .125)), (kn[i].lerp(an[i], .80), (.105, .118))], m, .05)
        if q['hips'] < .6: g_ = V((hp.x, hp.y, 0)); lean_ = V((0, .03, 0)); pipe('seat', [(hp + V((0, .0, .13)), (.178, .140)), (hp + V((0, .012, .04)), (.205, .180)), (g_ + lean_ + V((0, 0, max(.10, hp.z - .10))), (.235, .215)), (g_ + lean_ + V((0, 0, .05)), (.255, .235)), (g_ + lean_ + V((0, 0, .008)), (.262, .242))], m, .05)      # sitting or kneeling: the cloth falls round him to the ground
        pipe('sash', [(hp + V((0, 0, .155)), (.180, .139)), (hp + V((0, 0, .10)), (.196, .159))], self.gold if kind != 'rishi' else m, .012)
        def ball(r, loc, sc=(1, 1, 1)): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=14, radius=r); o = core.obj_from_bm('chair', bm, self.hair, 'csrc', loc=loc, smooth=True); o.scale = sc; extra.append(o); return o
        if head:
            D = (b.W @ b._m(b.B['Head'])) @ self.H0.inverted(); rq = D.to_quaternion(); at = lambda x, y, z: D @ (self.p0 + V((x, y, z)))      # head space: measured on the rest pose
            def bit(r, c, sc, tilt=0.): o = ball(r, at(*c), sc); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = rq @ Matrix.Rotation(tilt, 3, 'Y').to_quaternion(); return o
            bit(.112, (0, -.022, .158), (1, .98, 1))
            for sg in (-1, 1): bit(1., (sg * .033, -.1420, .113), (.0125, .0045, .0055)); bit(1., (sg * .034, -.1535, .134), (.0195, .006, .0042), sg * .16); q.get('shaven') or bit(1., (sg * .017, -.1550, .041), (.0215, .009, .0062), sg * (.35 if kind != 'king' else -.30))
            if kind == 'rishi': bit(.062, (0, -.02, .285), (1, 1, 1)); bit(.055, (0, -.125, -.018), (.9, .6, 1.5))
            elif q.get('mk', 1):
                k = q.get('mk', 1.30 if kind == 'king' else 1.); o = core.lathe('cmukut', [(.108, 0), (.120, .025), (.110, .05), (.116, .075), (.098, .12 * k), (.100, .145 * k), (.072, .20 * k), (.074, .222 * k), (.030, .28 * k), (.034, .30 * k), (.001, .35 * k)], self.gold, 'csrc', loc=at(0, -.036, .172), segs=48, part=False); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = rq; o.scale = (1.07, 1.09, 1); extra.append(o)
        if kind in ('king', 'deva') and head:              # a gold collar and a shawl over the shoulders
            nk = b.pos('Neck'); o = core.lathe('collar', [(.080, .03), (.100, .02), (.135, -.02), (.150, -.05), (.140, -.055), (.095, -.01)], self.gold, 'csrc', loc=nk + V((0, -.01, .0)), segs=24, part=False); extra.append(o)
        if kind == 'king':
            nk = b.pos('Neck'); bm = bmesh.new(); prev = None                                     # a mantle down his back
            for j in range(22):
                v = j / 21; rg = []
                for i in range(61): u = -1 + i / 30; ph = u * 1.55; w = 1 + .30 * v; mw = q.get('mw', 1.); x = math.sin(ph) * .205 * w * (1 + (mw - 1) * (1 - v)); y = math.cos(ph) * (.125 * mw + .10 * v) + .012 + (.014 + .020 * v) * math.sin(u * 21 + 1.2 * math.sin(v * 3)); z = nk.z + .015 - .085 * abs(u) ** 1.6 * (1 - v) - 1.02 * v; rg.append(bm.verts.new((nk.x + x, nk.y + y - .02, max(z, .015 + .01 * math.sin(u * 21)))))
                if prev: [bm.faces.new((prev[i], prev[i + 1], rg[i + 1], rg[i])) for i in range(60)]
                prev = rg
            o = core.obj_from_bm('mantle', bm, self.cloth[(cloth + 3) % 5], 'csrc', smooth=True); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .010; extra.append(o)
        for x in b.mesh.values(): x.data.materials[0] = self.skin[skin]
        bpy.context.view_layer.update(); fz = people.freeze(list(b.mesh.values()) + extra, 'fig', 'csrc', drop=False); [bpy.data.objects.remove(x) for x in extra]; me = fz.data; bpy.data.objects.remove(fz)
        if not head:                                       # only the piece joined to the head goes: arms raised beside or above it stay whole
            hl = (b.pos('HeadTop_End') - H).length + .03
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0002); near = {v for v in bm.verts if .015 < (v.co - H).dot(hq) < hl and (v.co - H - hq * (v.co - H).dot(hq)).length < .16}; gone = set(); todo = [v for v in near if (v.co - H - hq * .10).length < .115]
            while todo:
                v = todo.pop()
                if v in gone: continue
                gone.add(v); todo += [e.other_vert(v) for e in v.link_edges if e.other_vert(v) in near]
            bmesh.ops.delete(bm, geom=list(gone), context='VERTS'); bm.to_mesh(me); bm.free()
        me['neck'] = list(b.pos('Neck')); me['wrists'] = [c for sd in ('Right', 'Left') for bn in ('ForeArm', 'Hand') for c in b.pos(sd + bn)]; self.made[key] = me; return me
    def runner(self, kind, cloth, skin, n=12): return [self.mesh(running(i / n), kind, cloth, skin) for i in range(n)]
    def done(self):
        for o in list(self.b.mesh.values()) + [self.b.rig, self.b.root]: o.hide_render = True


class Crowd:
    """Figures by name: add(mesh or [run cycle], (x, y), yaw, height); at(t, moving) flips the run cycles and slides the runners."""
    def __init__(self, g='crowd'): self.g = g; self.F = []; core.coll(g)
    def add(self, me, at, yaw=0., h=1.85, v=0., ph=0., tag=''):
        o = bpy.data.objects.new('fig', me[0] if isinstance(me, list) else me); core.coll(self.g).objects.link(o); o.location = (at[0], at[1], at[2] if len(at) > 2 else 0); o.rotation_euler = (0, 0, math.radians(yaw)); o.scale = (h / 1.87,) * 3; self.F.append((o, me, V(o.location), yaw, v, ph, tag)); return o
    def at(self, t, t0=0.):
        for o, me, p, yaw, v, ph, tag in self.F:
            if not isinstance(me, list): continue
            n = len(me); o.data = me[int(((t * 1.75 + ph) % 1) * n) % n]; a = math.radians(yaw); o.location = p + V((math.sin(a), -math.cos(a), 0)) * v * (t - t0)
    def show(self, on):
        for f in self.F: f[0].hide_render = not on


class Motes:
    """n little solid grains in one mesh (embers, sparks, snow, teeth): put(P (n,3), size (n,)) every frame."""
    O = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], np.float32); Q = ((0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5))
    def __init__(self, name, n, mat, g, shadow=False):
        me = bpy.data.meshes.new(name); me.from_pydata([(0, 0, 0)] * (6 * n), [], [tuple(6 * i + a for a in q) for i in range(n) for q in self.Q]); me.materials.append(mat); self.obj = o = bpy.data.objects.new(name, me); o.visible_shadow = shadow; core.coll(g).objects.link(o); self.n = n
        r = np.random.RandomState(len(name) * 7 + n); self.r = r.rand(n, 6).astype(np.float32); self.g = r.randn(n, 3).astype(np.float32)
    def put(self, P, s, long=None):
        """long: a (n,3) streak vector per grain (a fast spark is a line)."""
        X = np.asarray(P, np.float32)[:, None] + self.O[None] * np.broadcast_to(np.asarray(s, np.float32), (self.n,))[:, None, None]
        if long is not None: X[:, 4] += long * .5; X[:, 5] -= long * .5
        self.obj.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); self.obj.data.update()
    def rise(self, t, at, box, v=1.2, size=.012, sway=.25, life=3.):
        """Embers climbing out of a box round `at`."""
        u = (t / life + self.r[:, 0]) % 1; P = np.array(at, np.float32) + (self.r[:, 1:4] - .5) * np.array(box, np.float32); P[:, 2] += u * life * v * (.6 + .8 * self.r[:, 4]); P[:, 0] += sway * np.sin(t * 2 + self.r[:, 5] * 6.3 + u * 5) * u; self.put(P, size * getattr(self, 'k', 1.) * (.4 + self.r[:, 4]) * np.sin(np.pi * u))
    def fall(self, t, at, box, v=(-1.5, 0, -2.2), size=.012, near=None):
        """Snow in the wind, wrapping round inside a box."""
        b = np.array(box, np.float32); P = (self.r[:, 1:4] * b + np.array(v, np.float32) * t * (.7 + .6 * self.r[:, 4:5])) % b - b / 2 + np.array(at, np.float32); s = size * (.5 + self.r[:, 4]); self.put(P, s if near is None else s * (np.linalg.norm(P - np.array(near[0], np.float32), axis=1) > near[1]))
    def burst(self, t, at, v=5., size=.012, up=.6, g=9.8, life=.8, streak=.03):
        """Sparks thrown out of a point at t = 0."""
        if t < 0 or t > life: self.put(np.zeros((self.n, 3)) - 999, 0.); return
        d = self.g / (np.linalg.norm(self.g, axis=1, keepdims=True) + 1e-6); d[:, 2] += up; V0 = d * v * (.3 + self.r[:, :1]); P = np.array(at, np.float32) + V0 * t; P[:, 2] -= .5 * g * t * t; W = V0.copy(); W[:, 2] -= g * t; self.put(P, size * (1 - t / life) * (.4 + self.r[:, 1]), W * streak)


def veiled(name='veiled', g='veiled', col=(.50, .045, .030), edge=(.72, .40, .08)):
    """A woman seated in prayer, wrapped in her saree, seen from behind (a silhouette, never a face). Returns (object, glow): glow > 0
    burns in from her edges (a dark figure rimmed with light, never a flat pale shape)."""
    prof = [(0, .37, .30), (.03, .39, .32), (.07, .385, .315), (.11, .33, .28), (.15, .255, .235), (.20, .222, .195), (.27, .180, .155), (.35, .160, .130), (.44, .180, .135), (.52, .208, .142), (.565, .212, .138), (.605, .185, .124), (.645, .108, .106), (.685, .080, .104), (.73, .092, .128), (.79, .100, .138), (.85, .090, .116), (.90, .062, .076), (.93, .002, .002)]
    zs = np.linspace(0, .93, 110); a = np.interp(zs, [p[0] for p in prof], [p[1] for p in prof]); b = np.interp(zs, [p[0] for p in prof], [p[2] for p in prof]); kn = np.hanning(15); kn /= kn.sum(); a, b = [np.r_[np.convolve(np.pad(q, 7, 'edge'), kn, 'valid')[:-7], q[-7:]] for q in (a, b)]; n = 160; th = np.linspace(0, 2 * np.pi, n, endpoint=False); bm = bmesh.new(); prev = None
    for i, z in enumerate(zs):
        f = np.clip(1 - z / .30, 0, 1) ** .7 * .050 + .012; w = 1 + f * (np.sin(th * 13 + 4 * z + 1.3 * np.sin(th * 3)) * .6 + np.sin(th * 7 - 6 * z) * .4); y = np.sin(th) * b[i] * w - .05 * np.clip((z - .3) / .6, 0, 1); rg = [bm.verts.new((x_, y_, z)) for x_, y_ in zip(np.cos(th) * a[i] * w, y)]
        if prev: [bm.faces.new((prev[k], prev[(k + 1) % n], rg[(k + 1) % n], rg[k])) for k in range(n)]
        prev = rg
    m = mats.principled(name, col, .7); N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0]); cr = N.new('ShaderNodeValToRGB'); L.new(sp.outputs[2], cr.inputs[0]); e = cr.color_ramp.elements; cr.color_ramp.interpolation = 'CONSTANT'; e[0].color = (*edge, 1); e[1].position = .035; e[1].color = (*col, 1)
    def M(op, a, b=0.):
        q = N.new('ShaderNodeMath'); q.operation = op
        for k, x in enumerate((a, b)):
            if isinstance(x, (int, float)): q.inputs[k].default_value = x
            else: L.new(x, q.inputs[k])
        return q.outputs[0]
    ang = M('ARCTAN2', sp.outputs[0], M('MULTIPLY', sp.outputs[1], 1.)); line = M('SUBTRACT', sp.outputs[2], M('ADD', .36, M('MULTIPLY', sp.outputs[0], 1.15))); band = M('MAXIMUM', M('LESS_THAN', M('ABSOLUTE', line), .013), M('LESS_THAN', M('ABSOLUTE', M('SUBTRACT', line, -.030)), .004))      # the pallu's border runs from hip to shoulder
    gx = M('SUBTRACT', M('FRACT', M('MULTIPLY', ang, 5.4)), .5); gz = M('SUBTRACT', M('FRACT', M('ADD', M('MULTIPLY', sp.outputs[2], 17.), M('MULTIPLY', M('FLOOR', M('MULTIPLY', ang, 5.4)), .5))), .5); dot = M('LESS_THAN', M('ADD', M('MULTIPLY', gx, gx), M('MULTIPLY', gz, gz)), .016)
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(M('MAXIMUM', band, dot), mx.inputs[0]); L.new(cr.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*edge, 1); L.new(mx.outputs[2], p.inputs['Base Color'])
    v = N.new('ShaderNodeValue'); v.outputs[0].default_value = 0; lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; iv = N.new('ShaderNodeMath'); iv.operation = 'POWER'; iv.inputs[1].default_value = 5.0; L.new(lw.outputs['Facing'], iv.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(iv.outputs[0], mu.inputs[0]); L.new(v.outputs[0], mu.inputs[1]); p.inputs['Emission Color'].default_value = (1., .36, .06, 1); L.new(mu.outputs[0], p.inputs['Emission Strength'])
    return core.obj_from_bm(name, bm, m, g, smooth=True), v.outputs[0]


def yupa(at, h=2.3, g='yupa'):
    """The post of the sacrifice: eight-sided wood with a ring near the top, and a rope left hanging on it."""
    wood = mats.stone_mat('yupawood', (.20, .105, .05), .8, 5., .5, .4); at = V(at); o = core.lathe('yupa', [(.13, 0), (.12, .1), (.105, h * .80), (.14, h * .81), (.14, h * .86), (.10, h * .87), (.085, h), (.001, h)], wood, g, loc=at, segs=8, part=False, smooth=False)
    cu = bpy.data.curves.new('rope', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .016; cu.bevel_resolution = 2; s = cu.splines.new('NURBS'); pts = [(math.cos(k * .5) * .128, math.sin(k * .5) * .128, h * .62 + .011 * k) for k in range(44)] + [(.16, -.10, h * .60), (.20, -.15, h * .40), (.17, -.16, h * .24), (.05, -.20, h * .18), (-.03, -.19, h * .25), (.06, -.18, h * .36), (.18, -.15, h * .40)]
    s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 4
    for a, p in zip(s.points, pts): a.co = (*(at + V(p)), 1); a.radius = 1
    cu.materials.append(mats.principled('ropem', (.42, .31, .17), .9)); r = bpy.data.objects.new('rope', cu); core.coll(g).objects.link(r); return o, r


def goat_head(name='goat', vox=.0032):
    """A goat's head for Daksha: neck at the origin, muzzle to -Y, crown about .30 up; curved horns, long ears, a beard, amber eyes."""
    import openvdb as vdb
    lo = np.array([-.24, -.34, -.14]); n = (np.array([.48, .58, .50]) / vox).astype(int); x, y, z = np.meshgrid(*[np.float32(lo[i] + vox * np.arange(n[i])) for i in range(3)], indexing='ij'); ax = np.sqrt(x * x + 1e-7)
    E = lambda c, r: (np.sqrt(((ax - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((z - c[2]) / r[2]) ** 2) - 1) * min(r)
    def cap(a, b, ra, rb):
        a = np.array(a); d = np.array(b) - a; pa = (ax - a[0], y - a[1], z - a[2]); h = np.clip(sum(p * q for p, q in zip(pa, d)) / d.dot(d), 0, 1); return np.sqrt(sum((p - q * h) ** 2 for p, q in zip(pa, d))) - (ra + (rb - ra) * h)
    U = lambda a, b, k: np.minimum(a, b) - k * np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k * k)
    d = E((0, -.01, .165), (.080, .100, .088)); d = U(d, cap((0, -.05, .150), (0, -.225, .062), .066, .043), .05); d = U(d, cap((0, .03, .10), (0, .045, -.12), .070, .088), .06); d = U(d, E((0, -.235, .046), (.040, .034, .034)), .02); d = U(d, cap((.030, -.075, .212), (.064, -.030, .200), .022, .018), .02)
    d = np.maximum(d, -E((.017, -.268, .056), (.009, .012, .006))); d = np.maximum(d, -(np.abs(z - .030 - .10 * (-.20 - y)) - .0022 + (y > -.17) * 1.) * 1.)
    d = np.maximum(d, -E((.066, -.075, .170), (.018, .022, .0155))); d = d + .0016 * np.sin(z * 260 + 3 * np.sin(y * 90) + x * 60) * np.sin(y * 210)
    gr = vdb.FloatGrid(1.); gr.copyFromArray(np.clip(d, -.02, .02).astype(np.float32)); p, q = gr.convertToQuads(isovalue=0.); me = bpy.data.meshes.new(name); me.from_pydata((lo + p * vox).tolist(), [], q[:, ::-1].tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    fur = mats.stone_mat('goatfur', (.34, .25, .17), .9, 40., .5, .30); me.materials.append(fur); root = bpy.data.objects.new(name + 'root', None); core.coll('goat').objects.link(root); o = bpy.data.objects.new(name, me); core.coll('goat').objects.link(o); o.parent = root
    horn = mats.stone_mat('goathorn', (.12, .085, .055), .6, 60., .5, .4); hb = mats.principled('goatbeard', (.42, .36, .28), .8); eye = mats.principled('goateye', (.55, .28, .04), .12, emit=(.8, .32, .03), estr=.25); pup = mats.principled('goatpup', (.004, .003, .003), .1); rnd = random.Random(4)
    def tube(nm, sp, m, res=3):
        cu = bpy.data.curves.new(nm, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1.; cu.bevel_resolution = res; cu.materials.append(m)
        for pts in sp:
            s = cu.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 4; s.resolution_u = 8
            for a, (c, r) in zip(s.points, pts): a.co = (*c, 1); a.radius = r
        o = bpy.data.objects.new(nm, cu); core.coll('goat').objects.link(o); o.parent = root; return o
    H_ = []
    for s in (-1, 1): H_.append([((s * (.030 + .055 * u + .06 * u * u), -.045 + .16 * math.sin(u * 2.4) , .212 + .235 * math.sin(u * 2.0) - .03 * u), (.0245 * (1 - u) ** .7 + .0015) * (1 + .10 * math.sin(u * 60))) for u in [i / 34 for i in range(35)]])
    tube('horns', H_, horn, 4); tube('beard', [[((rnd.uniform(-.016, .016), -.195 + rnd.uniform(-.02, .03), .020), .0016), ((rnd.uniform(-.018, .018), -.200 + rnd.uniform(-.02, .02), -.025), .0013), ((rnd.uniform(-.012, .012), -.190 + rnd.uniform(-.03, .02), -.085 - rnd.random() * .04), .0002)] for _ in range(130)], hb, 1)
    for s in (-1, 1):
        bm = bmesh.new(); prev = None
        for j in range(15):
            u = j / 14; w = .030 * math.sin(math.pi * min(1, u * .86 + .12)) ** .8; c = V((s * (.070 + .125 * u), .012 + .02 * u, .188 - .055 * u * u)); rg = [bm.verts.new(c + V((0, math.cos(a) * .008 * (1 - .5 * u) - .010 * abs(math.sin(a)), math.sin(a) * w))) for a in [2 * math.pi * i / 16 for i in range(16)]]
            if prev: [bm.faces.new((prev[i], prev[(i + 1) % 16], rg[(i + 1) % 16], rg[i])) for i in range(16)]
            prev = rg
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); e = core.obj_from_bm('ear', bm, fur, 'goat', smooth=True); e.parent = root
        for r, m, dx in ((.0165, eye, 0), (.0062, pup, .0125)): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=r); e = core.obj_from_bm('geye', bm, m, 'goat', loc=(s * (.0560 + dx * .80), -.077 - dx * .55, .170), smooth=True); e.parent = root; e.scale = (1, 1.7, .75) if dx else (1, 1, 1)
    return root


def peak(name='kailash', g='kailash', size=420, h=330, res=360, at=(0, 520, -10), seed=5):
    """A snow pyramid like Kailash's south face: banded rock, snow on the ledges."""
    rs = np.random.RandomState(seed); lin = np.linspace(-1, 1, res); X, Y = np.meshgrid(lin, lin, indexing='ij'); xr, yr = X * math.cos(.5) - Y * math.sin(.5), X * math.sin(.5) + Y * math.cos(.5)
    def vn(s, sd):
        r = np.random.RandomState(sd).rand(64, 64); a, b = X * s + 31.7, Y * s + 17.3; i, j = np.floor(a).astype(int), np.floor(b).astype(int); u, v = a - i, b - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); q = lambda m, n: r[m % 64, n % 64]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v
    rg = sum((1 - np.abs(2 * vn(3 * 2 ** k, k + seed) - 1)) * .5 ** k for k in range(6)) / 2; base = np.clip(1 - (np.maximum(np.abs(xr), np.abs(yr)) * .72 + np.hypot(X, Y) * .38) * 1.35, 0, 1); side = sum(np.clip(1 - np.hypot(X - a, Y - b) / c, 0, 1) * k for a, b, c, k in ((-.75, .1, .5, .34), (.72, .2, .55, .40), (-.45, .6, .5, .42), (.4, .65, .5, .38)))
    Z = base ** 1.15 * (1 + .10 * (rg - .6)) + side * .8 * (.6 + .6 * rg) + .10 * rg * (np.hypot(X, Y) < 1.2); st = 22; Zs = (np.floor(Z * st) + s_(np.clip((Z * st - np.floor(Z * st)) * 1.6 - .3, 0, 1))) / st; Z = np.where(base > .02, Z * .55 + Zs * .45, Z) - np.clip(np.maximum(np.abs(X), np.abs(Y)) - .85, 0, 1) * 1.2
    P = np.stack([X * size, Y * size, Z * h], -1).reshape(-1, 3); idx = np.arange(res * res).reshape(res, res); f = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4); me = bpy.data.meshes.new(name); me.from_pydata(P.tolist(), [], f.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(f))
    m = bpy.data.materials.new('kailash'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']; ge = N.new('ShaderNodeNewGeometry'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(ge.outputs['Normal'], sp.inputs[0]); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .09; nz.inputs['Detail'].default_value = 9; L.new(ge.outputs['Position'], nz.inputs['Vector'])
    ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .55; L.new(nz.outputs['Fac'], ad.inputs[0]); hz = N.new('ShaderNodeMath'); hz.operation = 'MULTIPLY'; hz.inputs[1].default_value = .62; L.new(sp.outputs[2], hz.inputs[0]); L.new(hz.outputs[0], ad.inputs[2]); cr = N.new('ShaderNodeValToRGB'); L.new(ad.outputs[0], cr.inputs[0]); e = cr.color_ramp.elements; e[0].position = .685; e[0].color = (.045, .043, .048, 1); e[1].position = .755; e[1].color = (.62, .68, .76, 1); L.new(cr.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .85; me.materials.append(m)
    o = bpy.data.objects.new(name, me); o.location = at; core.coll(g).objects.link(o); return o


def s_(x): return x * x * (3 - 2 * x)


def pandal(xs, ys, h=5.2, g='yagna', seed=3):
    """Two rows of painted posts at x = xs along ys, with marigold strings between them and cloth pennants."""
    red = mats.principled('ypost', (.34, .05, .03), .7); gold = mats.principled('ypostg', (.62, .38, .12), .45, .7); mari = mats.principled('ymari', (.95, .36, .03), .8); rnd = random.Random(seed); bm = bmesh.new()
    for x in xs:
        for y in ys: core.lathe('ypost', [(.22, 0), (.22, .25), (.13, .35), (.115, h * .5), (.13, h - .45), (.20, h - .30), (.20, h)], red, g, loc=(x, y, 0), segs=20, part=False); core.lathe('ycap', [(.24, h - .02), (.26, h + .08), (.10, h + .2), (.12, h + .34), (.02, h + .55)], gold, g, loc=(x, y, 0), segs=20, part=False)
        for a, b in zip(ys, ys[1:]):
            for i in range(26): u = (i + .5) / 26; c = V((x, a + (b - a) * u, h - .35 - 1.1 * 4 * u * (1 - u))); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.075, matrix=Matrix.Translation(c + V((rnd.uniform(-.02, .02),) * 3)))
    core.obj_from_bm('ygarland', bm, mari, g, smooth=True)
