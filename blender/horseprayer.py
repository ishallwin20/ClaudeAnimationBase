# blender/horseprayer.py: "A saint hid a HORSE inside a PRAYER" (reel/horse-prayer). Verse 929 of Vedanta Desika's Paduka Sahasram lies on a board of 32
# squares; a chess horse leaps over it and reads out verse 930. One night hall (rk/akshara.py), one horse (rk/horse.py); the whole scene is a
# function of time, so any frame renders alone. Times are reel seconds, from out/horseprayer_bl/tl.json.
#   blender -b --factory-startup -P blender/horseprayer.py -- --stills=0,3.5,8 --pct=30 --spp=8 --out=out/horseprayer_look/a
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector
from rk import core, mats, macro as M, horse as H, akshara as K_
from rk.core import FPS, A
V = Vector; T = core.load_tl('out/horseprayer_bl/tl.json'); LAND, LIT = T['LAND'], T['LIT']; ssn = K_.ssn; S = K_.S; P = K_.P
ROWS = ["स्थि रा ग सां स दा रा ध्या", "वि ह ता क त ता म ता", "स त्पा दु के स रा सा मा", "रं ग रा ज प द न्न य"]
STEP = [[1, 30, 9, 20, 3, 24, 11, 26], [16, 19, 2, 29, 10, 27, 4, 23], [31, 8, 17, 14, 21, 6, 25, 12], [18, 15, 32, 7, 28, 13, 22, 5]]      # the horse's order (sripedia, checked by tools/horseprayer_check.mjs)
SQ = [None] * 32
for r in range(4):
    for c in range(8): SQ[STEP[r][c] - 1] = (r, c)
assert all(sorted((abs(a[0] - b[0]), abs(a[1] - b[1]))) == [1, 2] for a, b in zip(SQ, SQ[1:]))
SYL = [ROWS[r].split()[c] for r, c in SQ]; ORDER = {q: i for i, q in enumerate(SQ)}; PT = [P(*q) for q in SQ]
GOLD = np.array([1., .36, .045]); ICE = np.array([.13, .60, 1.]); WARM = np.array([1., .70, .30])


def kf(t, keys):
    """Eased values through [(t, v), ...]; v a number or a tuple."""
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t < b: u = float(ssn((t - a) / max(1e-6, b - a))); return tuple(x + (y - x) * u for x, y in zip(va, vb)) if isinstance(va, tuple) else va + (vb - va) * u
    return keys[-1][1]
decay = lambda t, a, r: math.exp(-(t - a) * r) if t >= a else 0.
def shot(t):
    for n in ('S13', 'S12', 'S11', 'S10', 'S9', 'S8', 'S7C', 'S7B', 'S7', 'S6', 'S5', 'S4', 'S3', 'S2B', 'S2'):
        if t >= T[n] - 1e-4: return n
    return 'S1'


# ------------------------------------------------------------------ the scene
core.setup(T['END'], spp=int(A.get('spp', 20))); sc = core.sc; ee = sc.eevee
for k, v in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('shadow_pool_size', '1024'), ('volumetric_end', 90)):
    try: setattr(ee, k, v)
    except Exception as e: print('eevee opt', k, e)
if 'rs' in A: ee.ray_tracing_options.resolution_scale = A['rs']
M.world([(0, (.010, .014, .026)), (.5, (.016, .024, .046)), (1, (.030, .046, .085))], 1.)
horse = H.Horse('horse', 2.15); T_ = K_.Letters()
st = H.Horse('sthorse', 7.4, 'proto', mats.pbr_mat('horsestone', 'Tiles144', .11, (.44, .38, .33), 1.5, .8, var=.25)); X = st.pose(H.REAR)      # the hall's stone horses: the same statue, in granite
hy = np.concatenate([st.hoofs['ha4'], st.hoofs['hb4']]); X = (X - np.array([X[:, 0].mean(), 0, H.CUT])) * st.k; st.obj.data.vertices.foreach_set('co', np.stack([-X[:, 1], X[:, 0], X[:, 2]], 1).astype(np.float32).ravel()); st.obj.data.update(); st.obj.hide_render = True
board = K_.Board(ROWS, letters=T_); rings = K_.Rings(5); tiles = K_.Tiles(4); threads = K_.Threads(PT); page = K_.Page(SYL, SQ, letters=T_); hall = K_.Hall(st.obj.data); sanct = K_.Sanctum()
from rk import mandir
fall = M.Swarm('fall', *M.petal_mesh(.30, .115, .5, .3, 5, 3), 130, M.col_mat('fallp', .6, .35, noise=.1), 'fall', np.array([(1., .30, .012), (1., .50, .03), (.70, .035, .02), (.95, .88, .78)])[np.random.RandomState(4).choice(4, 130)]); FR = np.random.RandomState(9).rand(130, 8)
hl = core.point_light('hlight', (0, 0, 3), 1., (.60, .88, 1.), .35); hl.data.specular_factor = .15
leaf = K_.palm_leaves('assets/horseprayer/leaf.png'); sty = K_.stylus(); sty.rotation_mode = 'QUATERNION'; LX = 200.; wood = mats.pbr_mat('desk', 'Wood066', .16, (.30, .15, .08), .8, .8); core.box('desk', (LX, 0, -.55), (60, 40, 1), wood, 'leaf', part=False)
from rk import sabha
G = mats.MATS['brass']; llamp = sabha.Lamps([(LX + 9.2, 4.9, -.05), (LX - 9.5, 8.5, -.05), (LX + 1.5, 12.5, -.05), (LX - 4., 15., -.05), (LX + 12., 14., -.05)], 'leaf', G, 1.15, 4); ll = [core.point_light('lfl', (LX + 6.6, 2.4, 3.6), 1500, (1., .52, .18), .4, 'leaf'), core.point_light('lfl2', (LX - 5, 6, 4.4), 900, (1., .52, .18), .4, 'leaf')]; M.area('lcool', (LX - 9, -9, 10), (LX + 2, 0, 0), 6, 1500, (.42, .62, 1.), 'leaf'); [setattr(l.data, 'specular_factor', 0.) for l in ll]          # their highlight burns a white patch on the leaf
SET = {n: core.objs(n) for n in ('hall', 'roof', 'haze', 'kolam', 'sanctum', 'sgar', 'board', 'leaf', 'fall') if n in core.COLL}
cd = bpy.data.cameras.new('cam'); cd.sensor_width = 36; cd.clip_start = .05; cd.clip_end = 400; cd.dof.use_dof = True; cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam; cam.rotation_mode = 'QUATERNION'
if A.get('blur', '1') == '1': sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .16; ee.motion_blur_steps = 1


# ------------------------------------------------------------------ the horse
head_ = lambda d: math.atan2(d[0], -d[1])
ARR = [head_(np.array([.6, -1.]))] + [head_(PT[i + 1] - PT[i]) for i in range(31)]           # which way it faces after landing on square i
LEAVE = list(ARR); LEAVE[7] = math.pi                                                      # it turns round to look at the words before the gallop
turn = lambda a, b, u: a + ((b - a + math.pi) % (2 * math.pi) - math.pi) * u
OFF = np.array([0., .34])                                                                 # it stands at the back of a square, so the letter shows in front of its hooves
def settle(s, k=1.): return H.blend((H.REAR, 1 - min(1, k * math.exp(-s * 9))), (H.CROUCH, k * math.exp(-s * 9) * math.cos(s * 16)), (H.REACH, .30 * k * math.exp(-s * 14)))
def leap(t, i):
    """Where the horse is between landing on square i and landing on i + 1 (0-based)."""
    a, b = LAND[i], LAND[i + 1]; d = b - a; fl = min(.44, d * .80); off = b - fl; p, q = PT[i] + OFF, PT[i + 1] + OFF; h = .75 + .10 * np.linalg.norm(q - p) * (fl / .44); y1 = ARR[i + 1]; y0 = LEAVE[i]
    yaw = turn(ARR[i], y0, float(ssn(t, a + .35, a + .95))) if i == 7 else y0; yaw = turn(yaw, y1, float(ssn(t, off - min(.16, d * .3), off + fl * .45)))
    if t < off: s = t - a; c = float(ssn(t, off - .20, off - .02)) if d > .4 else float(ssn(t, off - .05, off)); base = settle(s, 1. if d > .4 else .5); return dict(xy=p, yaw=yaw, pose=H.blend(base, H.CROUCH, c), lift=0., mid=0.)
    u = (t - off) / fl; f = float(ssn(u, 0., .34) * (1 - ssn(u, .60, 1.))); po = H.blend((H.CROUCH, 1 - ssn(u, 0., .30)), (H.FLY, f), (H.REACH, float(ssn(u, .55, .85) * (1 - .6 * ssn(u, .88, 1.)))), (H.REAR, 0.)); return dict(xy=p + (q - p) * u, yaw=yaw, pose=po, lift=h * 4 * u * (1 - u), mid=.75 * f)
TOPAD = head_(np.array([0., -9.6]) - PT[31])
def horse_at(t):
    n = shot(t)
    if n == 'S1':   # frame 0: in mid-leap over the letters; it lands and rears up
        u = min(1., (t + .20) / .62); a = P(1, 3) + np.array([-.38, .2]); b = P(1, 4) + np.array([.1, .2]); yaw = math.radians(63) - .20 * float(ssn(t, .3, 2.6)); s = t - .42
        if s < 0: f = float(ssn(u, -.3, .3) * (1 - ssn(u, .62, 1.))); return dict(xy=a + (b - a) * u, yaw=yaw, pose=H.blend((H.FLY, f), (H.REACH, 1 - f)), lift=1.0 * 4 * u * (1 - u), mid=.75 * f, aura=.8)
        po = settle(s); po['neck1'] += 5 * math.sin(s * 2.4) * float(ssn(s, .4, .9)); po['fa1'] += 9 * math.sin(s * 5.2) * float(ssn(s, .4, .9)); po['fb1'] -= 9 * math.sin(s * 5.2) * float(ssn(s, .4, .9)); return dict(xy=b, yaw=yaw, pose=po, lift=0., mid=0., aura=.8 * math.exp(-s * 2) + .25)
    if n == 'S9': return dict(xy=np.array([LX + 7.0, 3.1]), yaw=math.radians(-42), pose=H.REAR, lift=-.05, mid=0., aura=0.)          # a toy horse by his lamp
    if n in ('S2', 'S2B', 'S3', 'S13'): return None
    if t < LAND[0]:   # lowered on to the first square like a chess piece
        u = (t - (T['PUT'] + .55)) / (LAND[0] - T['PUT'] - .55)
        if u < 0: return None
        return dict(xy=PT[0] + OFF, yaw=ARR[0] - .9 * (1 - float(ssn(u))), pose=H.REAR, lift=4.6 * (1 - u) ** 2 * (1 + .4 * u), mid=0., aura=.5)
    if t < LAND[31]:
        i = max(k for k in range(31) if t >= LAND[k]); d = leap(t, i); s = t - LAND[i]; d['aura'] = 1.0 * math.exp(-s * 5) + (.35 if d['lift'] > 0 else .12)
        if i == 7 and t < T['S7'] + .05: k = float(ssn(t, LAND[7] + .45, LAND[7] + 1.1) * (1 - ssn(t, T['S7'] - .25, T['S7']))); up = H.blend(H.REAR, H.STAND, .35); up['neck1'] -= 9; up['neck2'] -= 5; up['head'] -= 13; up['neck1'] += 2 * math.sin(t * 2.1); d['pose'] = H.blend(d['pose'], up, k)
        return d
    s = t - LAND[31]; p = PT[31] + OFF; yaw = turn(ARR[31], TOPAD * .4, float(ssn(t, T['S9'], T['S10'] - .1)))
    if n in ('S7C', 'S8'): po = settle(s); return dict(xy=p, yaw=ARR[31], pose=po, lift=0., mid=0., aura=1.2 * math.exp(-s * 1.4) + .25)
    if n in ('S10', 'S11'): w = math.sin((t - T['S10']) * 1.7); po = H.blend(H.REAR, H.CROUCH, .10 + .10 * w); po['fa1'] += 5 * w; po['fb1'] -= 5 * w; po['neck2'] += 3 * w; return dict(xy=p, yaw=yaw, pose=po, lift=0., mid=0., aura=.30 + .5 * float(ssn(t, T['NAME'] - .1, T['NAME'] + .3)))
    b0 = T['S12']; yaw = turn(TOPAD * .4, TOPAD, float(ssn(t, b0 - .3, b0 + .6))); dn = float(ssn(t, b0 + .30, b0 + 1.0)); bw = float(ssn(t, b0 + 1.05, b0 + 2.25)); po = H.blend(H.blend(H.REAR, H.STAND, dn), H.BOW, bw); return dict(xy=p + np.array([0, .15]), yaw=yaw, pose=po, lift=0., mid=.55 * dn, aura=.35 + .5 * bw)


# ------------------------------------------------------------------ the light in the letters
def letter(r, c, t, n):
    k = r * 8 + c; i = ORDER[(r, c)]; g = .05; ice = 0.
    if n == 'S1': d = math.hypot(*(P(r, c) - P(1, 4))); w = decay(t, .42 + d * .075, 2.6); g = .55 + .12 * math.sin(t * 2.2 + k) + 1.5 * w + .45 * float(ssn(t, T['HOOK_E'] - .75, T['HOOK_E'] - .3)); ice = .9 * w
    elif n in ('S2', 'S2B'): g = .035 + (.62 + 3.0 * math.exp(-(t - LIT[k]) * 4.5)) * (t >= LIT[k])
    elif n in ('S4', 'S5', 'S6', 'S7', 'S7B', 'S7C', 'S8'):
        g = .42
        if t >= LAND[i]: s = t - LAND[i]; g = .03; ice = .75 + 4.2 * math.exp(-s * 5.)
        if n == 'S6': q = float(ssn(t, T['HIDDEN'], T['HIDDEN'] + .35)); g = g * .45 + 1.2 * q * (t < LAND[i]); ice *= .6
        if n == 'S8': q = math.exp(-((t - (LAND[31] + 1.0 + i * .070)) / .16) ** 2); ice = .62 + 3.4 * q; g = .02
    elif n in ('S10', 'S11', 'S12', 'S13'):
        g = .02; ice = .03 if n != 'S12' else .10
        if (r, c) == SQ[31]: ice = .9 + .35 * math.sin(t * 5)
        if r == 3 and c < 4 and t >= T['NAME'] - .42 + c * .13: q = t - (T['NAME'] - .42 + c * .13); g = .95 + 3.6 * math.exp(-q * 4.); ice = 0.
    return GOLD * g + ICE * ice


# ------------------------------------------------------------------ the camera: (eye, look at, lens, focus point or None, f-stop)
def follow(t, w=.55):
    """The horse's place on the board, smoothed over w seconds."""
    q = [np.array(PT[0])] * 0
    for d in np.linspace(-w / 2, w / 2, 9):
        x = t + d; i = max([k for k in range(32) if x >= LAND[k]] or [0]); q.append(PT[i] if i == 31 else leap(max(x, LAND[0]), i)['xy'])
    return np.mean(q, 0)
def camera(t, n, h):
    q = lambda a, b: float(ssn(t, a, b)); lin = lambda a, b: min(1., max(0., (t - a) / (b - a))); hx = V((*h['xy'], 1.1 + h['lift'] * .8)) if h else None
    if n == 'S1': return kf(t, [(-.6, (-.2, -4.7, 1.55)), (T['S2'] + .5, (-1.0, -3.7, 1.75))]), kf(t, [(-.6, (.10, .8, .62)), (T['S2'] + .5, (.95, .9, .72))]), 30, hx, 2.4
    if n == 'S2': x = kf(t, [(T['S2'] - .4, -6.3), (T['S2B'] + .25, 5.6)]); return (x - .5, -2.3, 2.7), (x + .25, 2.45, .1), 30, (x + .2, 2.25, 0), 2.0
    if n == 'S2B': u = lin(T['S2B'], T['S3']); return (.9 - 1.5 * u, -15.6 + 1.6 * u, 19.6 - 1.6 * u), (0, -1.0, 0), 34., None, 8.
    if n == 'S3': u = lin(T['S3'], T['S4']); return (-4.9 + 2.9 * u, -4.4 - .5 * u, 3.7 + .5 * u), (.05, -9.3, 1.75), 37, (-.3 + .3 * u, -8.9, 1.9), 2.6
    if n == 'S4': u = lin(T['S4'], T['S5']); return (-3.9 - .3 * u, -2.6 + .3 * u, 2.5 - .3 * u), (-5.2, 2.4, .72), 30, V((-5.25, 2.2, .4)), 2.4
    if n == 'S5': f = follow(t, .9); z = q(LAND[1] - .5, LAND[2]); return (f[0] * .86 - .6, f[1] - 8.0 + .4 * z, 4.9 - .3 * z), (f[0] * .97 + .55 * (1 - z), f[1] + .35, .75), 31, hx, 3.6
    if n == 'S6': u = lin(T['S6'], T['S7']); return (-1.9 + .7 * u, -12.8 - .5 * u, 1.0 + .2 * u), (-.15 + .15 * u, 3.4, 5.3 + .2 * u), 24.5, V((-1, 2.6, 8.)), 5.0
    if n == 'S7': f = follow(t, .8); return (f[0] * .7 + .9, f[1] - 6.6, 1.75), (f[0] + .1, f[1] + .5, 1.05), 30, hx, 3.2
    if n == 'S7B': f = follow(t, 1.1); u = lin(T['S7B'], T['S7C']); a = math.radians(-128 + 34 * u); return (f[0] * .35 + 11.6 * math.cos(a), f[1] * .35 + 11.6 * math.sin(a), 11.0), (f[0] * .55, f[1] * .5 + .2, .4), 35, hx, 5.6
    if n == 'S7C': u = lin(T['S7C'], T['S8']); v = 1 - (1 - u) ** 2; return (1.6 - 1.7 * v, -18.6 - 5.8 * v, 3.5 + .5 * v), (.2 - .2 * v, 1.6, 4.0 + .35 * v), 34.5, V((0, 2.5, 4)), 9.
    if n == 'S8': u = lin(T['S8'], T['S9']); e = 1 - (1 - min(1., (t - T['S8']) / 1.3)) ** 3; return (0., -1.7 - 9.5 * (1 - e), 23.0 - 1.4 * u - 5. * (1 - e)), (0, -1.45, 0), 34., None, 9.
    if n == 'S9': u = lin(T['S9'], T['S10']); return (LX - .3 + 1.6 * u, -5.7 + .5 * u, 6.3 - .5 * u), (LX + 2.9 + 1.7 * u, .75, .35), 29, V((LX + 2.6 + 2.6 * u, -.5, .6)), 3.4
    if n == 'S10': u = q(T['S10'] - .3, T['S11'] + .3); return (-1.2 - 1.9 * u, -9.4 + 2.7 * u, 7.4 - 5.3 * u), (-2.15 + .1 * u, -1.9, .55 + .35 * u), 33, hx, 2.8
    if n == 'S11': u = lin(T['S11'], T['S12']); return (-3.05 + .1 * u, -9.6 + .8 * u, 8.2 - .6 * u), (-3.0, -2.35, .25), 36, V((-3, -2.3, 0)), 5.
    u = q(T['S12'] - .2, T['S13']); f = q(T['S12'] + 1.7, T['S12'] + 2.6); return (-8.5 + .7 * u, 3.0 - .9 * u, 2.75 + .25 * u), (-2.55 + .35 * u, -4.0, 1.35 + .1 * u), 29.5, V((-2.2 + 1.7 * f, -2.3 - 6.4 * f, 1.3)), 3.2


EXPO = dict(S1=.25, S2=.35, S2B=.35, S3=.10, S4=.30, S5=.35, S6=.35, S7=.35, S7B=.35, S7C=.35, S8=.45, S9=.35, S10=.30, S11=.35, S12=.10, S13=.35)
VIS = {'hall': lambda n: n != 'S9', 'board': lambda n: n != 'S9', 'roof': lambda n: n not in ('S2B', 'S8', 'S7B', 'S9'), 'haze': lambda n: n not in ('S2B', 'S8', 'S9'), 'kolam': lambda n: n != 'S9', 'sanctum': lambda n: n in ('S3', 'S12'), 'sgar': lambda n: n in ('S3', 'S12'), 'leaf': lambda n: n == 'S9', 'fall': lambda n: n in ('S12', 'S3')}
last = [None]
def frame(t):
    n = shot(t)
    if last[0] != n:
        last[0] = n
        for k, os_ in SET.items():
            on = VIS[k](n)
            for o in os_: o.hide_render = not on
        sc.view_settings.exposure = EXPO[n]; [(setattr(l.data, 'specular_factor', .06 if n in ('S8', 'S2B') else 1.), setattr(l.data, 'diffuse_factor', .30 if n in ('S8', 'S2B') and l.location.y < 5 else 1.)) for l in hall.pl]; hall.key.data.energy = 120 if n in ('S8', 'S2B', 'S7B') else 900
    h = horse_at(t); horse.obj.hide_render = h is None
    if h:
        horse.put((*h['xy'], 0.), h['yaw'], h['pose'], h['lift'], aura=h.get('aura', .2) * 1.2, mid=h.get('mid', 0.)); hl.location = (h['xy'][0] - .4, h['xy'][1] - 1.5, h['lift'] + 2.6); hl.data.energy = (26 + 46 * h.get('aura', .2)) * (.25 if n == 'S8' else 1.)
    else: hl.data.energy = 0.
    board.light(lambda r, c: letter(r, c, t, n))
    # rings where it lands
    if n == 'S1': [rings.put(k, P(1, 4) + np.array([.1, .2]), 7.5 * (1 - math.exp(-max(0, t - .42 - k * .12) * 1.9)), ICE * (2.6 - k) * decay(t, .42 + k * .12, 2.4)) for k in range(3)]; [rings.put(k, (0, 0), 0, (0, 0, 0)) for k in (3, 4)]
    elif n in ('S4', 'S5', 'S6', 'S7', 'S7B', 'S7C', 'S8'):
        j = [i for i in range(32) if LAND[i] <= t][-5:]; big = lambda i: 2.4 if i in (0, 31) else 1.
        for k in range(5):
            if k < len(j): s = t - LAND[j[k]]; rings.put(k, PT[j[k]], 2.1 * big(j[k]) * (1 - math.exp(-s * 4.2)), ICE * 2.2 * math.exp(-s * (4.6 if big(j[k]) == 1 else 2.2)))
            else: rings.put(k, (0, 0), 0, (0, 0, 0))
    else: [rings.put(k, (0, 0), 0, (0, 0, 0)) for k in range(5)]
    # the step of a knight: two squares, then one to the side
    go = LAND[1] + .1; on = lambda a: float(ssn(t, a, a + .12) * (1 - ssn(t, go, go + .4))) * (n == 'S5'); w = T['TWO']; [tiles.put(k, rc, WARM * v * 1.9 * on(a)) for k, (rc, a, v) in enumerate((((0, 1), w + .02, 1.), ((0, 2), w + .30, 1.), ((1, 2), T['ONE'] + .10, 1.7)))]; tiles.put(3, (0, 0), (0, 0, 0))
    # threads: one arc a leap; in the web a light runs along them
    show = n in ('S5', 'S6', 'S7', 'S7B', 'S7C', 'S8')
    for i in range(31):
        a, b = LAND[i], LAND[i + 1]; fl = min(.44, (b - a) * .8); u = min(1., max(0., (t - (b - fl)) / fl)) if show else 0.; s = max(0., t - b); k = .55 + 1.8 * math.exp(-s * 3.)
        if n == 'S6': k *= .5
        if n == 'S8': k = .85 + 3.2 * math.exp(-((t - (LAND[31] + 1.0 + (i + .5) * .070)) / .12) ** 2)
        threads.put(i, u, ICE * k)
    # the second verse in the air
    for i in range(32):
        s = t - LAND[i]; u = s / (.95 if i < 8 else .62) if n in ('S5', 'S6', 'S7', 'S7B', 'S7C') else 0.; k = 1.25 + 2.4 * math.exp(-max(0, s) * 3.)
        if n == 'S6': k = 1.15 + .9 * float(ssn(t, T['SPEAK'] - .1, T['SPEAK'] + .15)) * math.exp(-max(0, t - T['SPEAK']) * 1.2) + 1.5 * math.exp(-((t - (T['SECOND'] + i * .06)) / .10) ** 2)
        if n == 'S7C': k += 3.4 * decay(t, LAND[31] + .02, 2.2) + (.5 if t > LAND[31] else 0.)
        page.put(i, max(0., u), ICE * k, t)
    # the sanctum, the falling petals, the leaf
    if n == 'S3': sanct.light(.95 + .35 * float(ssn(t, T['TAKE'] - .2, T['TAKE'] + .6))); fk = .35
    elif n == 'S12': b0 = T['S12']; sanct.light(.60 + 1.25 * float(ssn(t, b0 + 1.0, b0 + 2.6))); fk = float(ssn(t, b0 + 1.3, b0 + 2.0))
    if n in ('S3', 'S12'):
        sanct.lamps(t); y0 = -9.0 if n == 'S3' else -6.2; H0 = 8.; z = (FR[:, 2] * H0 - t * (.75 + .5 * FR[:, 3])) % H0; on = FR[:, 7] < fk
        fall.put(np.stack([(FR[:, 0] - .5) * 9 + .4 * np.sin(t * 1.6 + FR[:, 4] * 6), y0 + (FR[:, 1] - .5) * 8, z + .2], -1), np.stack([FR[:, 4] * 6 + t * (1 + FR[:, 5] * 2), FR[:, 5] * 6 + t * 1.6, FR[:, 6] * 6], -1), np.where(on, 1.05, .0001))
    if n == 'S9':
        llamp(t); u = min(1., max(0., (t - T['S9'] + .2) / (T['S10'] - T['S9'] + .2))); rv = .60 + .22 * u; bpy.data.materials['leaf_w'].node_tree.nodes['reveal'].outputs[0].default_value = rv
        tip = V((LX + (rv - .5) * 19. + .03, -.93 + .10 * math.sin(t * 19), .62 + .05 * abs(math.sin(t * 9.5)))); sty.location = tip; sty.rotation_quaternion = V((.62 + .05 * math.sin(t * 9.5), -.42, .80)).to_track_quat('Z', 'Y')
        for i, l in enumerate(ll): l.data.energy = (1500, 900)[i] * (1 + .10 * math.sin(t * 11 + i) + .07 * math.sin(t * 23 + 2 * i))
    else: hall(t); hall.moon.data.specular_factor = .12 if n in ('S8', 'S2B', 'S7B') else 1.; hall.moon.data.energy = 26000 * (.50 if n == 'S8' else 1. if n == 'S7B' else .55 if n == 'S12' else .75 if n in ('S10', 'S11') else 1.)
    e, a, lens, fo, fs = camera(t, n, h); e, a = V(e), V(a); sh = .10 * decay(t, LAND[31], 7.) if n == 'S7C' else .05 * decay(t, .42, 8.) if n == 'S1' else .06 * decay(t, LAND[0], 8.) if n in ('S4', 'S5') else 0.; e += V((math.sin(t * 71), math.sin(t * 57), math.sin(t * 63))) * sh
    cam.location = e; cam.rotation_quaternion = (a - e).to_track_quat('-Z', 'Y'); cd.lens = lens; cd.dof.focus_distance = ((V(fo) if fo is not None else a) - e).length; cd.dof.aperture_fstop = fs


def handler(scene, *_): frame((scene.frame_current_final - 1) / FPS)
bpy.app.handlers.frame_change_pre.append(handler); frame(0.)
if 'shot' in A:
    names = ['S1', 'S2', 'S2B', 'S3', 'S4', 'S5', 'S6', 'S7', 'S7B', 'S7C', 'S8', 'S9', 'S10', 'S11', 'S12', 'S13', 'END']; T['S1'] = 0.; q = []
    for s in A['shot'].split(','): a, b = T[s], T[names[names.index(s) + 1]]; q += [(a, b - 1 / FPS)]
    if 'mid' in A: A['stills'] = ','.join('%.3f' % (a + (b - a) * float(x)) for a, b in q for x in A['mid'].split('/'))
if 'track' in A:      # where the 32 squares land on screen, for the numbers in the web shot
    from bpy_extras.object_utils import world_to_camera_view
    out = {}
    for f in range(core.F(T['S8']), core.F(T['S9']) + 2):
        sc.frame_set(f); bpy.context.view_layer.update(); out[f - 1] = [[round(v.x * 1080, 1), round((1 - v.y) * 1920, 1)] for v in (world_to_camera_view(sc, cam, V((*p, .05))) for p in PT)]
    import json; open(os.path.join(core.ROOT, 'src/scenes/horseprayer_track.js'), 'w').write('// horseprayer_track.js: written by blender --track: each square on screen (in the horse\'s order), per frame of the web shot\nconst TRACK = %s;\n' % json.dumps(out)); print('TRACK', len(out))
else: core.run('out/horseprayer_plates', T['END'], None)
