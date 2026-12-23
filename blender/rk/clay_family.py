# rk/clay_family.py: the claymation cast of "उल्टे पैर", second generation, sculpted with rk/sculpt.py on the designs of Part 1:
#   munna()   a boy of ten: mustard kurta with a red placket, a mop of clay locks, bare backward feet
#   dadi()    his grandmother: a stoop, a white saree drawn over her head with a red border, a face of carved wrinkles
#   churel()  his dead mother as she frightens: cracked grey skin, burning eyes in black sockets, a jaw of teeth, a torn red saree
#   maa()     the same woman as she was: warm skin, kohl, a bindi, the red pallu with gold over her hair
#   kid(i)    three village children (Munna's sculpt, other faces, hair and clothes)
# Each returns a Figure at the origin facing -Y with its neck's base at z = 0: fig.root, fig.head (a sculpt.Head: expr, talk, blink),
# fig.floor (how far the ground is below the neck), and arms posed per shot: fig.arm(name, side, elbow, wrist, fingers, palm, **hand).
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix
from . import core, toy, sculpt as sc, clay_people as cp
from .sculpt import D2R, U, S, ell, ball, cap, ss, over, gown, crumple, seg2

M = {}
def mats():
    if M: return M
    M.update(
        munna=sc.skin('mu_skin', '#C2814F', pores=.22, spots=('#8A5230', 70, .30)), dadi=sc.skin('da_skin', '#A8714A', pores=.4, spots=('#5E3A24', 46, .55)), maa=sc.skin('ma_skin', '#BE8359', pores=.2),
        churel=sc.skin('ch_skin2', '#A9AEA6', sss=.10, pores=.45, cracks=('#26242C', 13, .72), spots=('#5E5A58', 34, .5)),
        kurta=sc.cloth('kurta2', '#CF9434'), pyjama=sc.cloth('pyjama2', '#DCCFB6'), white=sc.cloth('white2', '#EAE3D6'), red=sc.cloth('red2', '#9A1A22'), rag=sc.cloth('rag2', '#74121A'), blouse=sc.cloth('blouse2', '#5E0E14'),
        hair=cp.hair_mat('hair2', '#1D1512', grooves=70), wet=cp.hair_mat('wet2', '#0C090A', grooves=110, sheen=.15), grey=cp.hair_mat('grey2', '#CFC8BE', grooves=90),
        bindi=cp.glossy('bindi2', '#B0101A', .3, .3), gold=toy.gold('gold2', '#D8A23A', rough=.38, metal=.6), silver=toy.felt('silver2', '#C8CCD0', rough=.3, sheen=.1, fuzz=.02, metal=.7),
        sindoor=toy.felt('sindoor2', '#C8141C', fuzz=.3), bangle=cp.glossy('bangle2', '#A01222', .25, .4), tear=cp.glossy('tear2', '#DCE8EE', .04, 1.))
    b = M['tear'].node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value = .85; b.inputs['IOR'].default_value = 1.33
    return M


# ------------------------------------------------------------------ the faces (head units; see sculpt.BASE)
KID = dict(s=.112, H=.162, skull=((0, .18, .28), (1.0, 1.08, 1.0)), face=((0, -.16, -.34), (.82, .80, .74)), chin=(-.74, -.90, .15), cheek=1.12, ex=.42, ey=-.615, ez=0., re=.30, hu=.74, hl=.50, tilt=3., neck=.34, sock=.06,
           brow=((.16, .52), (.40, .575), (.68, .47)), bw=.048, bh=.036, ridge=.05, nose=dict(br=.045, tip=.12, y=-1.09, z=-.25, al=.07), mz=-.565, mw=.225, mc=.03, lu=.07, ll=.085, lh=.045, slit=.018, ear=1.12,
           lipc='#A05A42', blushk=.38, bagc='#6A3322', bagk=.10, iris=.70, pupil=.34, kohl=.45, wing=0., teeth='kid')
_w = .030
DADI = dict(s=.102, H=.160, face=((0, -.16, -.42), (.73, .78, .82)), chin=(-.80, -1.08, .17), cheek=.5, bone=.7, hollow=.55, temple=.6, ex=.385, ey=-.625, ez=.0, re=.245, hu=.50, hl=.36, tilt=-5., neck=.30, sock=.12, lid=1.20,
            brow=((.15, .36), (.36, .45), (.64, .34)), bw=.042, bh=.035, browc='#B9B0A4', ridge=.09, nose=dict(br=.075, tip=.14, y=-1.24, z=-.34, al=.10), mz=-.72, mw=.245, mc=-.035, lu=.05, ll=.065, lh=.030, slit=.016, ear=1.1, noise=.02,
            lipc='#7E4236', blushk=.22, bagc='#4E2818', bagk=.30, eye='#4A342A', iris=.62, pupil=.30, sclera='#EDE3D0', teeth='old',
            grooves=((((0, .64), (.28, .68), (.56, .60)), .030, _w), (((0, .76), (.26, .80), (.50, .73)), .026, _w), (((.06, .35), (.075, .52)), .030, _w), (((.68, .10), (.90, .20)), .026, _w), (((.70, .0), (.92, .02)), .026, _w), (((.68, -.09), (.88, -.17)), .024, _w),
                     (((.18, -.29), (.38, -.36), (.58, -.29)), .020, _w), (((.24, -.40), (.40, -.45), (.56, -.40)), .012, _w), (((.17, -.33), (.33, -.52), (.36, -.80)), .040, .036), (((.27, -.78), (.28, -.98)), .028, _w),
                     (((.06, -.60), (.055, -.68)), .016, .016), (((.13, -.605), (.125, -.68)), .016, .016), (((.50, -.50), (.56, -.72)), .022, _w)))
MAA = dict(s=.100, H=.160, face=((0, -.17, -.40), (.72, .79, .80)), chin=(-.78, -1.02, .15), cheek=.72, ex=.40, ey=-.635, ez=.0, re=.27, hu=.60, hl=.40, tilt=8., neck=.31, sock=.08, brow=((.15, .43), (.40, .525), (.70, .40)), bw=.032, bh=.03, ridge=.05,
           nose=dict(br=.05, tip=.095, y=-1.13, z=-.29, al=.066), mz=-.655, mw=.235, mc=.045, lu=.085, ll=.115, lh=.055, lipc='#A2353A', blushk=.36, kohl=1., eye='#4A2814', iris=.70, pupil=.36, ear=.9, teeth='kid')
CHUREL = dict(s=.104, H=.176, skull=((0, .18, .32), (.95, 1.08, 1.02)), face=((0, -.14, -.52), (.66, .76, .96)), chin=(-.74, -1.17, .17), cheek=0, bone=1.0, hollow=1.12, temple=1., ex=.40, ey=-.545, ez=.02, re=.265, hu=.86, hl=.74, ew=1.0, tilt=-6., neck=.24, sock=.16, lid=1.12,
              brow=((.13, .37), (.36, .52), (.68, .44)), bw=.026, bh=.02, ridge=.10, nose=dict(br=.05, tip=.085, y=-1.13, z=-.33, al=.068), mz=-.80, mw=.36, mc=.05, lu=.035, ll=.04, lh=.012, slit=.075, ear=.9, noise=.024, lipc='#3A1218', blushk=0., bagc='#0E090C', bagk=.95,
              eye='#FF8A0C', iris=.50, pupil=.17, glow=.75, sclera='#1A100C', teeth='fangs', grooves=((((.17, -.40), (.34, -.62), (.40, -.98)), .035, .04), (((.06, .38), (.08, .56)), .03, .03)))


class Figure:
    def __init__(self, name, head, floor, sleeve, skinm, sr=(.043, .036, .032), hk=None, shoulder=(.115, .012, -.075)):
        self.name = name; self.head = head; self.root = head.root; self.floor = floor; self.sleeve = sleeve; self.skinm = skinm; self.sr = sr; self.hk = hk or {}; self.sh = shoulder; self.parts = []; self.c = head.c; self.feet = []
    def add(self, o): o.parent = self.root; self.parts.append(o); return o
    def arm(self, name, side, elbow, wrist, fingers=(0, 0, -1), palm=(0, 1, 0), bare=.0, bangles=None, roll=.0, back=None, flip=False, fr=(1.95, 1.72), **hk):
        """side 1 = the figure's right arm (screen left when it faces you). elbow, wrist in root space. Returns the objects (for core.show);
        the hand's empty is the last one. back: extra sleeve behind the shoulder (root space), for an arm that slides forward out of the body.
        flip: the hand with its thumb on the anatomically right side (sc.hand's side 1 is really a LEFT hand; reel/ulte-pair-2 shipped its other
        shots without it). Use it for every new pose."""
        n = '%s_%s' % (self.name, name); sh = Vector((-side * self.sh[0], self.sh[1], self.sh[2])); e, w = Vector(elbow), Vector(wrist); d = (w - e).normalized(); end = w - d * (.022 + bare); out = []
        sl = sc.limb(n + '_sl', ([sh + Vector(back)] if back else []) + [sh, e, end], ((self.sr[0],) if back else ()) + tuple(self.sr), self.sleeve, self.c, folds=.0022, seed=len(n), cuff=.004, paint=getattr(self, 'slpaint', None)); sl.parent = self.root; out.append(sl)
        if bare > .02: fa = sc.limb(n + '_fa', [e + d * .03, w], (self.hk.get('r', .0115) * fr[0], self.hk.get('r', .0115) * fr[1]), self.skinm, self.c); fa.parent = self.root; out.append(fa)
        for k in range((bangles or 0)): b = toy.cuff(n + '_bg%d' % k, tuple(e), tuple(w), 1 - (.035 + .011 * k) / (w - e).length, self.hk.get('r', .0115) * 2.15, .0028, M['bangle'] if k % 2 else M['gold']); cp.put(b, self.c); b.parent = self.root; out.append(b)
        h = sc.hand(n + '_h', self.skinm, self.c, side=-side if flip else side, **{**self.hk, **hk}); h.parent = self.root; h.location = w; Z = Vector(fingers).normalized(); Y = -Vector(palm).normalized(); Y = (Y - Z * Y.dot(Z)).normalized(); X = Y.cross(Z); h.rotation_euler = Matrix((X, Y, Z)).transposed().to_euler('XYZ')
        return out + list(h.children) + [h]
    def grip(self, name, side, elbow, centre, axis, across, thumb=(12, 30), tin=.8, **k):
        """A real grab round a wrist (radius ~.017): centre and axis (toward the held hand) of the held forearm, across = the way the fingers
        cross it. The curls and the offset were fitted for L .100, r .0100, so the fingers lie ON the skin."""
        a = Vector(axis).normalized(); Z = Vector(across); Z = (Z - a * Z.dot(a)).normalized(); n = Z.cross(a) * (1 if side < 0 else -1); w = Vector(centre) - Z * .046 - n * .0305
        return self.reach(name, side, elbow, tuple(w), fingers=tuple(Z), palm=tuple(n), curl=(47, 53, 49, 41), spread=6, thumb=thumb, tin=tin, flip=True, fat=.86, fr=(1.75, 2.2), **k)
    def reach(self, name, side, elbow, wrist, fingers=(0, 0, -1), palm=(0, 1, 0), **k):
        """arm() with the elbow, wrist, fingers and palm in WORLD space (set the root's place first)."""
        r = self.root; R = r.rotation_euler.to_matrix(); I = R.inverted(); q = lambda p: tuple(I @ (Vector(p) - r.location)); return self.arm(name, side, q(elbow), q(wrist), tuple(I @ Vector(fingers)), tuple(I @ Vector(palm)), **k)


def _hood(name, hd, mat, border, bw=.012, r=(1.24, 1.32, 1.27), low=-.42, wide=.172, w=(.90, .52, .30), vee=-.23, seed=4):
    """A saree's end drawn over the head: a shell that falls on both sides of the face and over the shoulders, open down the front to
    a V at z = vee, its edge painted with the border. w: the opening's half-width in head units at the eyes, the chin and the neck."""
    s, H, cname = hd.p['s'], hd.p['H'], hd.c; hc = (0, .018, H + .024); R = tuple(a * s for a in r); prof = [(H * .8, .076, .072), (.02, .108, .098), (-.05, wide * .93, .112), (-.14, wide, .122), (-.28, wide * .97, .126), (low, wide, .134)]; F = [(13, .10, .02, low, .7), (21, .05, -.05, low, .2)]
    zs = np.array([low, vee, vee + .07, H - 1.75 * s, H - 1.0 * s, H - .35 * s, H + .35 * s, H + .80 * s, H + 1.06 * s, H + 1.4 * s]); ws = np.array([-.03, -.004, .035, w[2] * s, w[1] * s, w[0] * s * .97, w[0] * s, w[0] * s * .74, -.004, -.05]); Z = np.linspace(low, H + 1.4 * s, 300); Wd = sc._smooth(np.interp(Z, zs, ws), 9, 2)
    op = lambda P: np.maximum((np.abs(P[0] + .010 * ss(-P[2], 0, .2)) - np.interp(P[2], Z, Wd)) * .85, P[1] - .012)
    def f(P):
        x, y, z = P; d = U(ell(P, hc, R), gown(P, prof, F), .055); a = np.arctan2(x, z - H + .05); d = d + .0042 * np.sin(a * 11 + 1.5 * np.sin(y * 30)) * ss(y, -.10, .10) * ss(np.hypot(x, z - H + .05), .05, .16) * (1 - .85 * ss(y, .07, .13)) + crumple(P, .0075, 17., seed, .5); e = op(P); d = d - .006 * np.exp(-(e / .016) ** 2); d = np.maximum(d, -(d + .0065)); d = np.maximum(d, low + .008 * np.sin(np.arctan2(y, x) * 5) - z); return S(d, e, .004)
    def pt(P):
        pa = np.zeros((len(P[0]), 4)); pa = over(pa, border, ss(bw - op(P), -.002, .002)); return over(pa, border, ss(bw * 1.3 - (P[2] - low - .008 * np.sin(np.arctan2(P[1], P[0]) * 5)), -.002, .002))
    o = sc.field_mesh(name, f, (-.24, -.20, low - .02), (.24, .20, H + .19), .0038, mat, cname, pt, key=('hood', H, s, r, low, wide, w, vee, seed, border, bw)); hd.drag(o, lambda co: ss(co[:, 2], -.03, H - .4 * s)); return o


def _cap(name, head, mat, cname, front=.60, part=False, back=-.62, r=1.035, puff=0.):
    """The mass of hair on the skull (head units), its front edge at height `front`."""
    s, H = head.p['s'], head.p['H']; (cx, cy, cz), (a, b, c) = head.p['skull']; loc = lambda P: [P[0] / s, P[1] / s, (P[2] - H) / s]
    def f(P):
        x, y, z = loc(P); d = ell((x, y, z), (0, cy, cz), (a * r, b * r, c * r)) - puff * ss(z, -.2, .8); d = np.minimum(d, ell((x, y, z), (0, cy + .22, -.10), (a * .92, b * .82, .62)))
        lim = np.interp(y, [-1.2, -.75, -.30, .15, 1.2], [front, front - .04, front - .28, .02, back]) - (.10 * np.exp(-(x / .10) ** 2) * -1 if part else 0); d = S(d, (z - lim) * .8, .03)
        if part: d = d + .035 * np.exp(-(x / .022) ** 2) * (z > .3)
        return (d + .010 * np.sin(np.arctan2(y - cy, np.abs(x) + .3) * 46)) * s
    o = sc.field_mesh(name, f, (-1.2 * s, -1.1 * s, H - .8 * s), (1.2 * s, 1.5 * s, H + 1.5 * s), .022 * s, mat, cname, key=('cap', s, H, head.p['skull'], front, part, back, r, puff)); o.parent = head.pivot; return o


def _locks(name, head, mat, cname, n=150, seed=5, fringe=.60, side=.02, back=-.55, th=.125, crown=(.18, .42, .89), curl=.35, lift=.10):
    """A mop of flat clay locks falling from the crown, tapered and a little lifted at the tips."""
    s, H = head.p['s'], head.p['H']; (cx, cy, cz), R = head.p['skull']; R = np.array(R) * 1.02; C = np.array([0, cy, cz]); rs = np.random.RandomState(seed); c0 = np.array(crown); c0 = c0 / np.linalg.norm(c0); e1 = np.cross(c0, [0, 0, 1.]); e1 /= np.linalg.norm(e1); e2 = np.cross(c0, e1); P_ = []
    for i in range(n):
        be = 2 * math.pi * (i * .618 % 1) + rs.uniform(-.1, .1); a0 = (0, .32, .62, .90)[i % 4] + rs.uniform(-.06, .06); end = None; tw = curl * rs.uniform(-1, 1.6); al = np.linspace(a0, a0 + 2.2, 60); pts = []
        fr = fringe + rs.uniform(-.10, .10); sd = side + rs.uniform(-.12, .10)
        for a in al:
            b = be + tw * (a - a0); d = math.cos(a) * c0 + math.sin(a) * (math.cos(b) * e1 + math.sin(b) * e2); p = C + R * d; lim = np.interp(p[1], [-1.2, -.6, -.1, .3, 1.2], [fr, fr - .10, sd + .12, sd - .10, back])
            if p[2] < lim: break
            pts.append((p, d))
        if len(pts) < 8: continue
        m = min(len(pts), 24 + rs.randint(0, 10)); pts = pts[-m:] if i % 4 > 1 or len(pts) < 34 else pts[:m]; u = np.linspace(0, 1, len(pts)); q = np.array([p + d * (.035 + .03 * (i % 4) + lift * uu ** 3 * rs.uniform(.4, 1.6)) for (p, d), uu in zip(pts, u)]); r = th * rs.uniform(.75, 1.2) * np.minimum(1, .35 + u * 3) * (1 - u ** 2.6) ** .8 + .006
        P_.append(((q + np.array([0, 0, H / s])) * s, r * s))
    o = sc.tubes(name, P_, mat, cname, segs=10, flat=.48, parent=head.pivot); return o


def _long(name, head, mat, cname, n=300, length=3.6, seed=11, front=.5, r=(.020, .042), wave=.06, spread=1.):
    """Long hair from a centre parting, over the ears, down past the shoulders (front = the share that falls before them)."""
    s, H = head.p['s'], head.p['H']; (cx, cy, cz), (a, b, c) = head.p['skull']; rs = np.random.RandomState(seed); P_ = []; on = lambda x, y, k: cz + c * k * math.sqrt(max(0, 1 - (x / (a * k)) ** 2 - ((y - cy) / (b * k)) ** 2))
    for i in range(n):
        q = 1 if i % 2 else -1; f = rs.rand() < front; y0 = rs.uniform(-.72, .10) if f else rs.uniform(-.2, .95); k = 1.03 + .05 * rs.rand(); L_ = length * rs.uniform(.72, 1.08); yf = rs.uniform(-.62, -.12) if f else rs.uniform(.35, 1.15); xf = rs.uniform(.62, 1.02) * spread if f else rs.uniform(.05, 1.0)
        pts = [(q * .02, y0, on(.02, y0, k)), (q * .42, y0 * .96, on(.42, y0 * .96, k)), (q * .80, y0 * .84 + .03, on(.80, min(.6, max(-.35, y0 * .84 + .03)), k)), (q * (1.02 + .06 * rs.rand()), y0 * .55 + .1, -.05), (q * (1.0 if f else .3 + .7 * xf), yf * .9 + .05, -.85), (q * xf, yf, -1.6)]
        for j in range(1, 5): pts.append((q * xf * (1 + .03 * j) + wave * rs.uniform(-1, 1), yf + wave * rs.uniform(-1, 1) + (0 if f else -.03 * j), -1.6 - (L_ - 1.6) * j / 4))
        c_ = sc.curve(pts, 30); u = np.linspace(0, 1, 30); rr = rs.uniform(*r) * (1 - .75 * u ** 2) ; P_.append(((c_ + np.array([0, 0, H / s])) * s, rr * s))
    return sc.tubes(name, P_, mat, cname, segs=6, flat=.8, parent=head.pivot)


def _strands(name, head, mat, cname, lines, r=.016):
    """Wet strands stuck down the face, following its expressions."""
    s = head.p['s']; P_ = []
    for ln in lines:
        q = [head.at(x, z) for x, z in sc.curve([(a, 0, b) for a, b in ln], 16)[:, [0, 2]]]; p = np.array([tuple(a + n * .0016) for a, n in q]); u = np.linspace(0, 1, len(p)); P_.append((p, r * s * (1.1 - .75 * u)))
    return head.wear(sc.tubes(name, P_, mat, cname, segs=6))


def _tear(head, cname, side=1, r=.0064):
    """A tear that can roll: fig.tear(t0, t1) runs it from the lower lid to the jaw."""
    p = head.p; s = p['s']; path = [head.at(side * x, z)[0] for x, z in ((p['ex'] + .02, p['ez'] - p['re'] * .80), (p['ex'] + .04, -.38), (p['ex'] + .03, -.55), (p['ex'] - .02, -.74), (p['ex'] - .08, -.92))]; o = cp.blob(head.name + '_tear%d' % side, path[0], (r * .8, r * .6, r * 1.15), M['tear'], cname, segs=24); o.parent = head.pivot; o.hide_render = True
    def roll(t0, t1):
        core.show([o], 0, False); core.show([o], t0, True); core.show([o], t1, False)
        for i, q in enumerate(path): core.K(o, 'location', t0 + (t1 - t0) * (i / (len(path) - 1)) ** 1.3, tuple(q + Vector((0, -r * .25, 0))), 'LINEAR')
    return roll


# ------------------------------------------------------------------ Munna and the village children
def _boy(name, P, skinm, kurta, hairm, hair, placket, backward, dirt=None):
    m = mats(); hd = sc.Head(name, {**KID, **P}, name, skinm); fig = Figure(name, hd, .90, kurta, skinm, hk=dict(L=.092, r=.0098, curl=(18, 20, 24, 30), skinc='#7A3E26', nail='#DDA98A', palmc='#D79A74'))
    _cap(name + '_cap', hd, hairm, name, front=.62, r=1.03); _locks(name + '_locks', hd, hairm, name, **hair)
    prof = [(.020, .046, .046), (-.010, .066, .056), (-.045, .118, .074), (-.095, .137, .088), (-.24, .128, .092), (-.42, .146, .106), (-.575, .172, .128)]; F = [(11, .10, -.20, -.575, .4), (17, .05, -.30, -.575, 1.1)]
    def f(P_):
        x, y, z = P_; d = gown(P_, prof, F, cy=[(.03, .020), (-.05, .016), (-.14, .0)], thick=.010) + crumple(P_, .0075, 13., 6); col = np.sqrt((np.sqrt(x * x + ((y - .020) * .92) ** 2) - .048) ** 2 + ((z - .012 - .12 * (y - .02)) * .55) ** 2) - .0095; d = U(d, col, .006); return S(d, cap(P_, (0, .020, .004), (0, .020, .2), .041), .004)
    def pt(P_):
        x, y, z = P_; pa = np.zeros((len(x), 4)); pl = (np.abs(x) < .0085) & (y < 0) & (z < -.006) & (z > -.215); pa = over(pa, placket, pl * 1.); return over(pa, placket, (z < -.575 + .013) * .9)
    fig.add(sc.field_mesh(name + '_kurta', f, (-.21, -.17, -.59), (.21, .17, .035), .0042, kurta, name, pt, key=('gown', 'boy2', placket)))
    for q in (-1, 1): fig.add(sc.limb(name + '_pj%d' % q, [(q * .062, .0, -.50), (q * .066, .006, -.68), (q * .066, .004, -.835)], (.062, .047, .043), m['pyjama'], name, folds=.0025, seed=3 + q, cuff=.004))
    for q in (-1, 1):
        ft = sc.foot(name + '_foot%d' % q, skinm, name, L=.150, shin=.095, calf=.8, side=q * (-1 if backward else 1), dirt=dirt); ft.parent = fig.root; ft.location = (q * .066, .004, -.90); ft.rotation_euler = (0, 0, (math.pi if backward else 0) + q * .10); fig.feet.append(ft)
    fig.tear = _tear(hd, name, 1); fig.tear2 = _tear(hd, name, -1); return fig


def munna(): m = mats(); return _boy('munna', dict(), m['munna'], m['kurta'], m['hair'], dict(), '#8E2A22', True, '#4A3222')


def kid(i):
    """Village children 0..2."""
    m = mats(); sk = sc.skin('kid_skin%d' % i, ('#A5693E', '#CB8E5E', '#8E5835')[i], pores=.2); ku = sc.cloth('kid_ku%d' % i, ('#3E7C8C', '#C24E3A', '#5E8E46')[i])
    P = (dict(face=((0, -.16, -.36), (.76, .78, .78)), cheek=.9, re=.28, eye='#3E2212', vox=.026, seed=8), dict(face=((0, -.16, -.32), (.90, .82, .72)), cheek=1.35, re=.27, vox=.026, seed=9), dict(face=((0, -.16, -.38), (.76, .80, .80)), cheek=.8, re=.29, vox=.026, seed=12))[i]
    return _boy('kid%d' % i, P, sk, ku, m['hair'], (dict(n=110, seed=8, fringe=.72, side=.10, th=.10, lift=.22), dict(n=120, seed=21, fringe=.50, side=-.05, th=.14), dict(n=130, seed=33, fringe=.66, curl=1.2, th=.09, lift=.16))[i], ('#E8D9A8', '#F0E2C0', '#E8D9A8')[i], False)


# ------------------------------------------------------------------ Dadi
def dadi():
    m = mats(); hd = sc.Head('dadi', DADI, 'dadi', m['dadi']); fig = Figure('dadi', hd, 1.08, m['white'], m['dadi'], sr=(.044, .038, .034), shoulder=(.120, .02, -.09), hk=dict(L=.100, r=.0100, curl=(26, 28, 32, 38), bony=.9, skinc='#5E3422', nail='#CDAA8A', palmc='#B98660')); _cap('dadi_cap', hd, m['grey'], 'dadi', front=.70, part=True)
    prof = [(.0, .055, .055), (-.05, .13, .085), (-.12, .152, .105), (-.35, .142, .112), (-.60, .165, .135), (-1.045, .205, .178)]; F = [(15, .10, -.30, -1.045, .3), (23, .05, -.45, -1.045, 1.4)]; cy = [(.0, -.012), (-.2, .015), (-.55, .02), (-1.05, 0)]
    f = lambda P_: gown(P_, prof, F, cy=cy, thick=.010) + crumple(P_, .009, 11., 7)
    pt = lambda P_: over(np.zeros((len(P_[0]), 4)), '#8A2A22', (P_[2] < -1.045 + .022) * 1.)
    fig.add(sc.field_mesh('dadi_body', f, (-.25, -.23, -1.06), (.25, .23, .01), .005, m['white'], 'dadi', pt, key=('gown', 'dadi'))); fig.add(_hood('dadi_hood', hd, m['white'], '#8A2A22'))
    fig.tear = _tear(hd, 'dadi', 1); fig.tear2 = _tear(hd, 'dadi', -1); return fig


def dadi_feet(name='dadi_ft', twists=(0,), shin=.20, vox=None):
    """Her bare old feet as replacement parts: {twist: [left empty, right empty]}, the ankle over each empty's origin."""
    m = mats(); return {a: [sc.foot('%s%d_%d' % (name, a, q), m['dadi'], 'dadi_feet', L=.190, w=.95, shin=shin, side=q, bony=1., dirt='#4A3222', twist=a * (1 if q > 0 else -1), nail='#C9B08C', calf=.8, vox=vox) for q in (-1, 1)] for a in twists}


# ------------------------------------------------------------------ the mother
def _saree(P_, torn=False):
    prof = [(.0, .050, .050), (-.035, .105, .068), (-.085, .145, .086), (-.20, .134, .092), (-.36, .104, .084), (-.46, .124, .102), (-.62, .152, .126), (-1.0, .172, .150), (-1.17 if torn else -1.36, .205, .186)]; low = prof[-1][0]
    hem = (lambda th: .055 * np.abs(np.sin(th * 5.5 + .6)) * np.abs(np.sin(th * 13 + 1))) if torn else None; d = gown(P_, prof, [(19, .13, -.44, low, .3), (31, .06, -.60, low, 1.2)], thick=.009, hem=hem) + crumple(P_, .008, 12., 9)
    x, y, z = P_; ln = (z + .02) - (x - .10) * 1.05; band = ss(ln, -.23, -.21) * ss(-ln, -.03, -.01) * (y < .02) * (z > -.44); return d - .0085 * band - .0035 * band * np.sin(ln * 260), ln, band, low, hem
def _saree_paint(P_, torn=False):
    x, y, z = P_; d, ln, band, low, hem = _saree(P_, torn); th = np.arctan2(y, x); pa = np.zeros((len(x), 4)); g = '#B8893A' if not torn else '#6E5228'
    pa = over(pa, g, ((ln < -.200) & (band > .3)) * .95); pa = over(pa, g, ((z - low - (hem(th) if hem else 0)) < .030) * .95); return over(over(pa, '#1E0A0A', np.clip(.95 * ss(-z, .35, 1.15) * (.35 + 1.0 * sc.fbm(P_, 9., 4, 3)), 0, .92)), '#2C1410', .75 * ss(sc.fbm(P_, 5.5, 7, 4), .50, .66)) if torn else pa


def churel():
    m = mats(); hd = sc.Head('churel', CHUREL, 'churel', m['churel']); fig = Figure('churel', hd, 1.42, m['blouse'], m['churel'], sr=(.036, .031, .028), shoulder=(.125, .012, -.075), hk=dict(L=.150, r=.0098, curl=(14, 12, 16, 22), spread=14., thumb=(18, 12), nail='#191214', nl=1., bony=1.3, skinc='#3A3A40')); _cap('churel_cap', hd, m['wet'], 'churel', front=.92, part=True, r=1.02); _long('churel_long', hd, m['wet'], 'churel', n=420, length=5.2, front=.55)
    _strands('churel_wet', hd, m['wet'], 'churel', ([(-.10, 1.05), (-.16, .70), (-.13, .30), (-.20, -.35), (-.17, -.85)], [(-.22, 1.0), (-.46, .62), (-.60, .10), (-.54, -.50), (-.36, -.95)], [(.16, 1.03), (.40, .72), (.62, .28), (.62, -.30), (.46, -.85)], [(.05, 1.06), (.12, .74), (.08, .34), (.14, -.08)], [(-.36, .98), (-.60, .50), (-.64, -.10), (-.58, -.60)], [(.30, 1.0), (.60, .50), (.52, .05), (.60, -.60)]))
    fig.add(sc.field_mesh('churel_saree', lambda P_: _saree(P_, True)[0], (-.26, -.25, -1.20), (.26, .25, .01), .005, m['rag'], 'churel', lambda P_: _saree_paint(P_, True), key=('gown', 'churel', 4)))
    sp = cp.rope('churel_sind', [head_top(hd, y) for y in (-.62, -.40, -.1, .2)], .0036, m['sindoor'], 'churel'); sp.parent = hd.pivot; hd.dot('churel_bindi', 0, .52, .0078, m['bindi'])
    for q in (-1, 1): ft = sc.foot('churel_foot%d' % q, m['churel'], 'churel', L=.185, w=.88, shin=.40, side=-q, bony=1.2, nail='#1C1416', skinc='#4A4448', calf=.62); ft.parent = fig.root; ft.location = (q * .070, .0, -1.42); ft.rotation_euler = (0, 0, math.pi + q * .08); fig.feet.append(ft); payal(ft, .034, .075)
    return fig


def maa():
    m = mats(); hd = sc.Head('maa', MAA, 'maa', m['maa']); fig = Figure('maa', hd, 1.42, m['blouse'], m['maa'], sr=(.038, .033, .030), shoulder=(.122, .012, -.078), hk=dict(L=.108, r=.0095, curl=(16, 18, 22, 28), nail='#A22A30', nl=.15, skinc='#7E4630', palmc='#D79C7A')); _cap('maa_cap', hd, m['hair'], 'maa', front=.76, part=True)
    fig.add(sc.field_mesh('maa_saree', lambda P_: _saree(P_)[0], (-.26, -.25, -1.38), (.26, .25, .01), .005, m['red'], 'maa', _saree_paint, key=('gown', 'maa', 3))); fig.add(_hood('maa_hood', hd, m['red'], '#C8973E', bw=.010, low=-.34, wide=.165, vee=-.20, seed=7))
    sp = cp.rope('maa_sind', [head_top(hd, y) for y in (-.74, -.60, -.40, -.2)], .0034, m['sindoor'], 'maa'); sp.parent = hd.pivot; hd.dot('maa_bindi', 0, .46, .0066, m['bindi'])
    l, n = hd.at(.115, -.335); ring = toy.torus('maa_nath', tuple(l + Vector((.002, -.002, -.008))), .0105, .0010, m['gold'], rot=(math.pi / 2, 0, .5)); cp.put(ring, 'maa'); ring.parent = hd.pivot
    for q in (-1, 1): ft = sc.foot('maa_foot%d' % q, m['maa'], 'maa', L=.170, w=.92, shin=.22, side=-q, nail='#A22A30'); ft.parent = fig.root; ft.location = (q * .066, .0, -1.42); ft.rotation_euler = (0, 0, math.pi + q * .08); fig.feet.append(ft); payal(ft, .036, .062)
    fig.tear = _tear(hd, 'maa', 1); return fig


def jooti(name, cname, side=1):
    """A village boy's leather jooti, toes to -Y (what hides Munna's feet by day)."""
    def f(P):
        x, y, z = P; d = U(ell(P, (side * -.004, -.050, .020), (.040, .098, .036)), ell(P, (0, .035, .024), (.034, .050, .042)), .02); d = U(d, sc.chain(P, [(side * -.010, -.130, .026), (side * -.010, -.152, .040), (side * -.010, -.150, .056)], [.014, .008, .004]), .012); return np.maximum(S(d, ell(P, (0, .022, .070), (.027, .050, .040)), .004), -z)
    def pt(P): x, y, z = P; pa = np.zeros((len(x), 4)); e = np.abs(ell(P, (0, .022, .070), (.027, .050, .040))); pa = over(pa, '#C8963E', ss(.007 - e, 0, .003)); pa = over(pa, '#C8963E', ((np.abs(np.abs(x + side * .004) - .012) < .002) & (y < -.03) & (z > .02)) * .9); return over(pa, '#22130C', (z < .007) * 1.)
    return sc.field_mesh(name, f, (-.06, -.18, -.006), (.06, .10, .075), .0018, sc.painted(toy.felt('jooti_m', '#7A3A1C', rough=.55, sheen=.05, fuzz=.1)) if 'jooti_m' not in bpy.data.materials else bpy.data.materials['jooti_m'], cname, pt, key=('gown', 'jooti', side))


def head_top(hd, y, k=1.035): (cx, cy, cz), (a, b, c) = hd.p['skull']; s = hd.p['s']; return (0, y * s, hd.p['H'] + (cz + c * k * math.sqrt(max(0, 1 - ((y - cy) / (b * k)) ** 2))) * s - .001)
def payal(ft, r, z, n=30): o = toy.beads(ft.name + '_payal', [(math.cos(q) * r, math.sin(q) * r, z + .004 * math.sin(q)) for q in [i / n * 2 * math.pi for i in range(n + 1)]], .0042, mats()['silver']); cp.put(o, ft.name.split('_')[0]); o.parent = ft; return o
