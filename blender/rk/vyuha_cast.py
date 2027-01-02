# rk/vyuha_cast.py: the named warriors of the Chakravyuha (ad 169), posed afresh every frame on rk/vyuha.Warriors.
#   Actor(W, pal, name, **look).put(pose, kit, t)   a figure and what he wears and holds; .root places him (metres, facing -Y)
#   CAST                                            the looks: abhi, drona, karna, jaya, bhima, yudh, kripa, ashwa
# look: cloth, mantle (palette keys), kav (the mail), skin, kind, mk (crown height), hair, beard, locks, utt (the shawl that flies), shaven
import bpy, math, numpy as np
from mathutils import Vector as V, Matrix
from . import core, mats, macro as M, vyuha as W_
from .titan import link
TAU = 2 * math.pi


def more_colours(pal):
    """Adds the cast's own materials to rk/vyuha.palette()."""
    P = mats.principled
    def put(k, c, r, m=0., e=0.): pal[k] = P('vc_' + k, c, r, m) if k not in pal else pal[k]
    put('greyhair', (.80, .77, .72), .7); put('blue', (.055, .12, .34), .8); put('indigo', (.060, .050, .16), .8); put('sun', (.90, .56, .16), .40, 1.); put('silver', (.60, .62, .66), .42, 1.); put('eye', (.80, .76, .70), .35); put('iris', (.020, .012, .008), .2); put('lip', (.34, .13, .09), .5); put('ruby', (.45, .01, .015), .15); put('ivory', (.86, .80, .68), .8); put('blade', (.80, .82, .86), .22, 1.); return pal
CAST = dict(
    abhi=dict(cloth='saffron', kav='sun', skin=0, kind='deva', mk=.95, locks=1, utt='saffron', shaven=1, h=1.0),
    drona=dict(cloth='ivory', mantle='ivory', kav='bronze', skin=0, kind='king', mk=0, hair='greyhair', beard=1, h=1.02),
    karna=dict(cloth='deep', kav='sun', skin=0, kind='king', mk=.95, mantle='red', ear=1, sunny=1, h=1.06),
    jaya=dict(cloth='indigo', kav='silver', skin=1, kind='king', mk=1.0, mantle='indigo', h=1.08),
    bhima=dict(cloth='blue', kav='bronze', skin=0, kind='deva', mk=.7, utt='blue', h=1.16),
    yudh=dict(cloth='ivory', kav='sun', skin=2, kind='king', mk=1.0, mantle='blue', h=1.02),
    kripa=dict(cloth='deep', kav='bronze', skin=0, kind='king', mk=.6, mantle='cream', hair='greyhair', h=1.0),
    ashwa=dict(cloth='red', kav='bronze', skin=2, kind='deva', mk=.6, utt='deep', h=1.02),
    krita=dict(cloth='cream', kav='silver', skin=1, kind='king', mk=.8, mantle='deep', h=1.04),
    briha=dict(cloth='red', kav='sun', skin=0, kind='king', mk=1.0, mantle='red', h=1.0))


def lerp_pose(a, b, k):
    """Between two poses (numbers and triples)."""
    o = dict(b if k > .5 else a)
    for q in set(a) & set(b):
        x, y = a[q], b[q]
        if isinstance(x, (int, float)) and q not in ('pants', 'shaven', 'kn', 'run'): o[q] = x + (y - x) * k
        elif isinstance(x, (tuple, list)): o[q] = tuple(u + (v - u) * k for u, v in zip(x, y))
    return o
def keys_pose(rows, t):
    """rows [(time, pose)], eased."""
    if t <= rows[0][0]: return dict(rows[0][1])
    for (a, p), (b, q) in zip(rows, rows[1:]):
        if t < b: k = (t - a) / (b - a); return lerp_pose(p, q, k * k * (3 - 2 * k))
    return dict(rows[-1][1])


def sword(m, at, d=(0, -.3, 1), L=.95, broken=0.):
    d = np.array(d, float); d /= np.linalg.norm(d); a = np.array(at); m.tube('leather', [a - d * .10, a + d * .09], .019, 8); m.turn('gold', [(0, -.16), (.036, -.13), (.02, -.10)], a, tuple(d), 12); m.turn('gold', [(.02, .08), (.085, .10), (.02, .125)], a, tuple(d), 16)
    L *= 1 - .62 * broken; s = np.cross(d, (1, .2, 0)); s /= np.linalg.norm(s); n = np.cross(d, s); u = np.linspace(.10, L, 9); w = .034 * (1 + .25 * np.sin(u / .95 * 3.1)) * np.clip((L - u) / .10 + (.5 if broken else .02), 0, 1); c = .06 * (u / .95) ** 2
    for e in (-1, 1): m.sheet('blade', np.stack([a + d * u[:, None] + s * (w + c)[:, None], a + d * u[:, None] + s * c[:, None] + n * .007 * e, a + d * u[:, None] + s * (c - w)[:, None]]))
def gada(m, at, d=(0, -.2, 1), L=1.25, r=.19):
    d = np.array(d, float); d /= np.linalg.norm(d); a = np.array(at) - d * .2; m.tube('gold', [a, a + d * L], .026, 8); c = a + d * (L + r * .7); m.turn('gold', [(0, -r), (r * .5, -r * .86), (r * .86, -r * .5), (r, 0), (r * .86, r * .5), (r * .5, r * .86), (.04, r), (.05, r * 1.25), (0, r * 1.6)], c, tuple(d), 10, smooth=False); m.turn('red', [(r * 1.01, -.02), (r * 1.03, 0), (r * 1.01, .02)], c, tuple(d), 24)


class Actor:
    def __init__(s, W, pal, name, g='cast', **kw):
        s.L = dict(CAST[name], **kw); s.W, s.pal, s.name = W, pal, name; T = W.T; s.root = bpy.data.objects.new(name, None); link(s.root, g); s.root.scale = (s.L.get('h', 1.),) * 3; e = bpy.data.meshes.new(name + '0'); s.fig = link(bpy.data.objects.new(name + '_fig', e), g); s.kit = link(bpy.data.objects.new(name + '_kit', e), g); s.fig.parent = s.kit.parent = s.root
        b = T.b; b.begin(); f = lambda n: (b.W @ b._m(b.B[n])).copy(); s.R0 = {n: f(n) for n in ('Head', 'Spine2')}; s.hp0 = s.R0['Head'].translation.copy(); s.seed = sum(map(ord, name)); s.parts = []
    def spaces(s):
        b = s.W.T.b; D = {n: (b.W @ b._m(b.B[n])) @ s.R0[n].inverted() for n in s.R0}; return (lambda x, y, z: np.array(D['Head'] @ (s.hp0 + V((x, y, z))))), (lambda x, y, z: np.array(D['Spine2'] @ V((x, y, z)))), D
    def put(s, pose, kit=None, t=0., wind=(0, 1, -.25), gust=1.):
        """kit(m, right grip, left grip, head space, chest space) draws what he holds."""
        L, T, pal = s.L, s.W.T, s.pal; q = dict(pose); q['shaven'] = 1; q['mk'] = 0; q.setdefault('grip', 1.05); T.made.clear(); T.cloth = [pal[L['cloth']]] * 3 + [pal[L.get('mantle', L['cloth'])]] * 2; old = T.hair; T.hair = pal[L.get('hair', 'hair')]; kv = pal[L['kav']]
        for o in T.b.mesh.values(): o.data.materials[1] = kv
        me, r, l = s.W.man(q, 0, L['skin'], L['kind'], 0); T.hair = old; hd, ch, D = s.spaces(); m = W_.Mason(pal); rs = np.random.default_rng(s.seed); hk = L.get('hair', 'hair'); w = np.array(wind, float)
        hk0 = L.get('hair', 'hair'); up = tuple(D['Head'].to_quaternion() @ V((0, 0, 1))); fw = tuple(D['Head'].to_quaternion() @ V((0, -1, 0)))
        sk = pal['skin2' if L['skin'] == 1 else 'skin']
        for sd in (-1, 1):      # almond eyes: the white, the iris, a lid over its top, a line of kajal
            x = np.linspace(-1, 1, 9); o = lambda a_, b_, c_: hd(sd * .033 + a_, -.1440 + 1.1 * a_ * a_ / .02 * .1 + c_, .1125 + b_); m.sheet('eye', np.stack([np.stack([o(.0150 * q, v * .0058 * math.sqrt(max(0, 1 - q * q)), -.0008 * (1 - q * q)) for q in x]) for v in (-1, 0, 1)])); m.turn('iris', [(0, .0016), (.0050, .0010), (.0056, 0)], hd(sd * .033, -.1452, .1125), fw, 12)
            m.tube('skin2' if L['skin'] == 1 else 'skin', [o(.0165 * q, .0062 * math.sqrt(max(0, 1 - q * q)) + .0022, -.0005) for q in x], .0038, 6); m.tube('iris', [o(.0160 * q, .0058 * math.sqrt(max(0, 1 - q * q)) - .0006, -.0026) for q in x], .0015, 5)
        if L.get('tache', not L.get('shaven') and not L.get('beard')): [m.tube(hk0, [hd(sd * .003, -.158, .047), hd(sd * .020, -.155, .046), hd(sd * .036, -.143, .047), hd(sd * .046, -.130, .056)], (.0055, .0062, .0045, .0015), 6) for sd in (-1, 1)]
        for sd in (-1, 1):      # domed shoulder guards with a lion's-claw rim, a band on each arm
            c = ch(sd * .205, -.005, 1.445); ax = D['Spine2'].to_quaternion() @ V((sd * .80, -.05, .62)); m.turn(L['kav'], [(0, .075), (.045, .068), (.085, .042), (.108, .0), (.112, -.03)], c, tuple(ax), 20); m.turn('gold', [(.110, -.036), (.119, -.028), (.110, -.018)], c, tuple(ax), 20); m.turn('ruby', [(0, .088), (.016, .080), (.020, .068)], c, tuple(ax), 10)
        m.turn('gold', [(.120, .055), (.150, .035), (.190, .0), (.215, -.035), (.205, -.045), (.15, -.01)], ch(0, .005, 1.470), tuple(D['Spine2'].to_quaternion() @ V((0, -.10, 1))), 30)
        for sd in (-1, 0, 1): m.turn('ruby', [(0, .014), (.012, .009), (.016, 0)], ch(sd * .075, -.165 + .02 * abs(sd), 1.415 + .018 * abs(sd)), (sd * .3, -1, .4), 10)
        if L['mk']:             # the kirita: a jewelled band, a tall rounded crown, a crest plate in front
            k = L['mk']; c = hd(0, -.030, .172); m.turn('gold', [(.114, -.006), (.126, .004), (.126, .034), (.114, .044), (.116, .060), (.108, .085 * k + .03), (.088, .140 * k + .02), (.052, .180 * k + .02), (.030, .192 * k + .02), (.034, .206 * k + .02), (.018, .228 * k + .02), (0, .262 * k + .02)], c, up, 32); [m.turn('ruby', [(0, .010), (.008, .006), (.011, 0)], hd(math.sin(a) * .125, -.030 - math.cos(a) * .125, .192), (math.sin(a), -math.cos(a), 0), 8) for a in np.linspace(-1.5, 1.5, 7)]
            x = np.linspace(-1, 1, 11); G = np.stack([np.stack([hd(.062 * q * (1 - v * v * .95), -.158 + .035 * q * q + .016 * v, .205 + .115 * k * v) for q in x]) for v in np.linspace(0, 1, 6)]); m.sheet('sun', G); m.turn('ruby', [(0, .014), (.014, .008), (.019, 0)], hd(0, -.160, .238), fw, 12)
        if L.get('locks'):
            for i in range(70): a = rs.uniform(-1.9, 1.9); p = hd(math.sin(a) * .105, .03 + math.cos(a) * .085, .09 + rs.uniform(-.05, .05)); ln = rs.uniform(.30, .58); u = np.linspace(0, 1, 7)[:, None]; d = w * .9 + np.array((math.sin(a) * .10, .10, -.30)); m.tube('hair', p + d * ln * u + np.array((1., 0, .6)) * .045 * np.sin(u * 7 + i - t * 9) * u, .016 * (1.15 - u[:, 0]), 4)
        if L.get('beard'):
            for i in range(90): a = rs.uniform(-1.12, 1.12); p = hd(math.sin(a) * .078, -.098 - math.cos(a) * .050, .035 + .030 * abs(a) - rs.uniform(0, .035)); ln = rs.uniform(.16, .30) * (1.1 - .4 * abs(a)); u = np.linspace(0, 1, 6)[:, None]; m.tube(hk, p + np.array(D['Head'].to_quaternion() @ V((math.sin(a) * .15, -.62, -.95))) * ln * u + w * .10 * u ** 2 + np.array((1., .3, 0)) * .012 * np.sin(u * 6 + i + t * 2) * u, .013 * (1.15 - u[:, 0]), 4)
            for i in range(110): a = rs.uniform(-1.62, 1.62); p = hd(math.sin(a) * .108, .012 + math.cos(a) * .088, .13 + rs.uniform(-.07, .05)); ln = rs.uniform(.22, .40); u = np.linspace(0, 1, 6)[:, None]; m.tube(hk, p + np.array((math.sin(a) * .22, .30, -1.)) * ln * u + w * .16 * u ** 2 + np.array((1., 0, 0)) * .015 * np.sin(u * 6 + i + t * 2) * u, .015 * (1.15 - u[:, 0]), 4)
            z = L.get('smile', 0); m.tube('lip', [hd(x, -.1535 + 9 * x * x, .0425 + z * 11 * x * x - .002) for x in np.linspace(-.024, .024, 9)], .0042, 6); [m.tube(hk, [hd(sd * .003, -.160, .052), hd(sd * .022, -.158, .049), hd(sd * .040, -.145, .036), hd(sd * .050, -.135, .012)], (.006, .0075, .006, .002), 6) for sd in (-1, 1)]
            m.turn('gold', [(.113, -.012), (.118, 0), (.113, .012)], hd(0, -.02, .185), tuple(D['Head'].to_quaternion() @ V((0, -.16, 1))), 28)
        if L.get('ear'): [m.turn('sun', [(.030, -.006), (.042, 0), (.030, .006), (.024, 0), (.030, -.006)], hd(sd * .112, -.015, .035), (0, 1, .1), 18) for sd in (-1, 1)]
        if L.get('sunny'): m.turn('sun', [(0, .03), (.05, .022), (.075, 0)], ch(0, -.150, 1.30), (0, -1, .15), 20); [m.turn('sun', [(.012, 0), (0, .05)], ch(math.cos(a) * .085, -.140, 1.30 + math.sin(a) * .085), (math.cos(a), -.1, math.sin(a)), 4) for a in np.arange(12) * TAU / 12]
        if L.get('utt'):
            dn = w / max(np.linalg.norm(w), 1e-6)
            for sd in (-1, 1): u = np.linspace(0, 1, 18); v = np.linspace(-.5, .5, 6); base = ch(sd * .165, .085, 1.44); G = np.stack([base + np.stack([sd * .22 * u + .10 * gust * u * np.sin(u * 8 + sd - t * 8) + k * .06, 0 * u, k * (.20 + .22 * u) + .14 * gust * u * np.sin(u * 9 + 1.3 * sd + k - t * 9)], -1) + dn * (1.55 * u)[:, None] for k in v]); G[..., 2] = np.maximum(G[..., 2], .03); m.sheet(L['utt'], G); m.sheet('gold', G[:2] + [0, 0, .006]); m.sheet('gold', G[-2:] + [0, 0, .006])
        if kit: kit(m, r, l, hd, ch)
        else: m.tube('gold', [(0, 0, -5), (0, 0, -5.01)], .001, 3)
        for o, k in ((s.fig, me), (s.kit, m.mesh(s.name + '_k'))):
            a = o.data; o.data = k
            if a.users == 0: bpy.data.meshes.remove(a)
        return r, l, hd, ch
    def show(s, on): s.fig.hide_render = s.kit.hide_render = not on
