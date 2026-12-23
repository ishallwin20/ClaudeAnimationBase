# gayatri.py: "Your GAYATRI MANTRA is one syllable SHORT" (ad 157) as a Blender scene, rendered as plates for the cine.js overlay.
#   node tools/bl_tl.mjs gayatri ; blender -b --factory-startup -P blender/gayatri.py -- --stills=0,8,12 --pct=30 --out=out/gayatri_bl/st
#   ... -- --frames=0:53     (plates)      ... -- --track     (src/scenes/gayatri_track.js)
# A river before dawn. East is +Y: the sun comes up there. The boy stands waist deep at the origin facing it; the first-person
# shots are his own hands: eight fingers = the eight syllables of a gayatri line, a flame on each. 24 lamps (3 x 8) on the water.
import os, sys, math, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix
from rk import core, mats, people, props, lamps, temple
from rk.core import K, show, F, FPS, A, box, lathe, coll, obj_from_bm
V = Vector
T = core.load_tl('out/gayatri_bl/tl.json')
sc = core.setup(T['CARD'], spp=int(A.get('spp', 24)))
P = mats.palette(); random.seed(157)
UP = V((0, 0, 1))
ss = lambda x: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., x)))
def _mix(a, b, u):
    if isinstance(a, dict): return {k: _mix(a[k], b[k], u) for k in a}
    if isinstance(a, (tuple, list)): return tuple(_mix(x, y, u) for x, y in zip(a, b))
    return a + (b - a) * u
def kf(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t < b: return _mix(va, vb, ss((t - a) / max(1e-6, b - a)))
    return keys[-1][1]

# ------------------------------------------------------------------ the dawn: a procedural sky, 0 = before dawn, 1 = sunrise
class Dawn:
    """World colour = a gradient by height + a glow round the sun's place on the horizon + thin lit clouds. 'd' keys the hour."""
    def __init__(self):
        w = bpy.data.worlds.new('dawn'); sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links; self.N = N
        tc = N.new('ShaderNodeTexCoord'); nr = N.new('ShaderNodeVectorMath'); nr.operation = 'NORMALIZE'; L.new(tc.outputs['Generated'], nr.inputs[0])
        sp = N.new('ShaderNodeSeparateXYZ'); L.new(nr.outputs[0], sp.inputs[0])
        def M(op, a, b=None, clamp=False):
            m = N.new('ShaderNodeMath'); m.operation = op; m.use_clamp = clamp
            for i, v in enumerate((a, b)):
                if v is None: continue
                if isinstance(v, (int, float)): m.inputs[i].default_value = v
                else: L.new(v, m.inputs[i])
            return m.outputs[0]
        def ramp(f, stops):
            r = N.new('ShaderNodeValToRGB'); L.new(f, r.inputs[0]); e = r.color_ramp.elements
            while len(e) < len(stops): e.new(.5)
            for x, (p, c) in zip(e, stops): x.position = p; x.color = (*c, 1)
            return r.outputs[0]
        def mix(f, a, b, mode='MIX'):
            x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode
            if isinstance(f, (int, float)): x.inputs[0].default_value = f
            else: L.new(f, x.inputs[0])
            L.new(a, x.inputs[6]); L.new(b, x.inputs[7]) if not isinstance(b, tuple) else setattr(x.inputs[7], 'default_value', (*b, 1)); return x.outputs[2]
        self.d = N.new('ShaderNodeValue'); d = self.d.outputs[0]
        z = M('MAXIMUM', sp.outputs[2], 0.)
        night = ramp(z, [(0, (.20, .085, .06)), (.07, (.085, .065, .11)), (.22, (.024, .045, .115)), (1, (.007, .017, .058))])
        morn = ramp(z, [(0, (.80, .27, .05)), (.08, (.52, .19, .09)), (.24, (.17, .15, .24)), (1, (.035, .08, .22))])
        base = mix(d, night, morn)
        dt = N.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; L.new(nr.outputs[0], dt.inputs[0]); dt.inputs[1].default_value = V((0, 1, .02)).normalized()
        c = M('MAXIMUM', dt.outputs['Value'], 0.)
        wide = M('MULTIPLY', M('POWER', c, 26.), M('ADD', .26, M('MULTIPLY', d, .45))); tight = M('MULTIPLY', M('POWER', c, 220.), M('ADD', .35, M('MULTIPLY', d, 2.2)))
        flat = M('SUBTRACT', 1., M('MULTIPLY', z, 2.2), True)
        def glow(k, col):
            cc = N.new('ShaderNodeVectorMath'); cc.operation = 'SCALE'; cc.inputs[0].default_value = col; L.new(k, cc.inputs['Scale']); return cc.outputs[0]
        out = mix(1., base, glow(M('MULTIPLY', wide, flat), (1., .27, .035)), 'ADD'); out = mix(1., out, glow(tight, (1., .42, .09)), 'ADD')
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.6, 1.6, 11); L.new(nr.outputs[0], mp.inputs['Vector'])
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 7; nz.inputs['Roughness'].default_value = .58; L.new(mp.outputs[0], nz.inputs['Vector'])
        cl = N.new('ShaderNodeMapRange'); cl.interpolation_type = 'SMOOTHSTEP'; L.new(nz.outputs[0], cl.inputs[0]); cl.inputs[1].default_value = .5; cl.inputs[2].default_value = .72
        band = M('MULTIPLY', M('MULTIPLY', cl.outputs[0], M('SUBTRACT', 1., M('MULTIPLY', z, 1.7), True)), M('MULTIPLY', M('ADD', .12, M('POWER', c, 3.)), M('ADD', .25, d)))
        out = mix(1., out, glow(band, (.75, .27, .16)), 'ADD')
        L.new(out, N['Background'].inputs[0]); self.bg = N['Background']
    def __call__(self, t, d, k=1., interp='CONSTANT'):
        K(self.d.outputs[0], 'default_value', t, d, interp); K(self.bg.inputs[1], 'default_value', t, k, interp)
DAWN = Dawn()
LAKE, BUMP = lamps.lake(col=(.012, .035, .06), rough=.08)
HILLS = lamps.far_shore(r0=300, r1=620, h=13, seed=5)
SUNM = mats.emit_mat('sun', (1., .50, .14), 9.)
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=52); SOL = obj_from_bm('sol', bm, SUNM, 'sol', smooth=True)
hz, HZ = props.haze_box((0, 60, 3.), (260, 200, 6.), g='fx', density=.0025)

# the far bank: temple spires, small and dark against the glow
core.PART_COLLS = {'temple'}
temple.build()
for o in list(core.objs('crown')):
    coll('temple').objects.link(o); core.COLL['crown'].objects.unlink(o)
_seen = set()
for o in core.objs('temple'):      # calmer stone
    for sl in getattr(o, 'material_slots', []):
        m = sl.material
        if not m or m.name in _seen or not m.use_nodes: continue
        _seen.add(m.name); b = m.node_tree.nodes.get('Principled BSDF'); i_ = b and b.inputs['Base Color']
        if i_ and i_.links:
            h = m.node_tree.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = .5; h.inputs['Value'].default_value = .6; m.node_tree.links.new(i_.links[0].from_socket, h.inputs['Color']); m.node_tree.links.new(h.outputs[0], i_)
lc = bpy.context.view_layer.layer_collection.children['temple']; lc.exclude = True
def spire(name, loc, k, g='bank', rot=0.):
    e = bpy.data.objects.new(name, None); e.instance_type = 'COLLECTION'; e.instance_collection = core.COLL['temple']; coll(g).objects.link(e); e.location = loc; e.scale = (k,) * 3; e.rotation_euler = (0, 0, rot); return e
spire('sp1', (-46, 190, .2), 1.5, rot=.5); spire('sp2', (-74, 215, .2), 1.0, rot=.2); spire('sp3', (58, 235, .2), 1.15, rot=-.4)
box('bank', (0, 262, -.2), (900, 150, 1.0), mats.principled('bankm', (.03, .026, .024), 1.), 'bank', part=False)

# the near bank (behind him, west): ghat steps with lamps, seen when we look back at his face
GH = mats.pbr_mat('ghat', 'Tiles144', .8, (.40, .36, .34), 1.1, .9)
for k in range(12): box('gh%d' % k, (0, -4.4 - .55 * k, -.6 + .11 * k), (30, .56, 1.4 + .11 * k), GH, 'ghat', bevel=.02, part=False)
spire('gt', (-7.6, -34, 1.4), .8, 'ghat', 3.14); spire('gt2', (6.5, -38, 1.4), 1.0, 'ghat', 3.14)
GF, GFM = lamps.field('ghlamps', [(random.uniform(-7, 7), 0) for _ in range(3)], 'ghat', strength=9.)
for k in range(12):
    for i in range(3):
        l = lamps.Hero('g%d_%d' % (k, i), (random.uniform(-3.4, 3.4), -4.4 - .55 * k), 'ghat', energy=1.2 if k < 5 else .01, z=.1 + .165 * k + .02) if k % 2 == 0 else None

# ------------------------------------------------------------------ the lamps
ROWY = (8.6, 7.3, 6.0); COLX = [(-1.505 + .43 * i) for i in range(8)]
GRID = [[lamps.Hero('L%d%d' % (r, i), (COLX[i], ROWY[r]), 'grid', energy=1.7, yaw=-1.2 + .1 * ((i * 3 + r) % 4)) for i in range(8)] for r in range(3)]
DARK = GRID[0][7]
pts = []
while len(pts) < 330:
    r = 2.2 + 46 * random.random() ** 1.3; a = random.uniform(.12, math.pi - .12); x, y = r * math.cos(a), r * math.sin(a)
    if abs(x) < .42 + .02 * r and y < 40: continue
    if abs(x) < 2.6 and 5.2 < y < 9.6: continue
    if all((x - p[0]) ** 2 + (y - p[1]) ** 2 > .2 for p in pts): pts.append((x, y))
DRIFT, DRM = lamps.field('drift', pts, 'drift', strength=12., lod=0)

# ------------------------------------------------------------------ the boy
BOY = people.Person('boy', 'indian_teenager', 1.72); people.soften(BOY)
bpy.data.objects.remove(BOY.mesh.pop('outfit_shoes'))
d_ = BOY.mesh['outfit_top'].modifiers.new('over', 'DISPLACE'); d_.strength = .014; d_.mid_level = 0
people.plain(BOY.mesh['outfit_top'], (.66, .24, .045))
SLEEVES = BOY.only('outfit_top', ('LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm'), 'sleeves')
_bm = bmesh.new(); _bm.from_mesh(BOY.mesh['AvatarBody'].data); _bd = [e for e in _bm.edges if e.is_boundary]; print('BOUNDARY', len(_bd))
bmesh.ops.holes_fill(_bm, edges=_bd, sides=12); bmesh.ops.recalc_face_normals(_bm, faces=_bm.faces); _bm.to_mesh(BOY.mesh['AvatarBody'].data); _bm.free()
# kurta sleeves: soft tubes that follow the arm bones, with a cuff below the wrist
CLOTH = mats.stone_mat('kurta', (.66, .24, .045), .95, 60., .18, .10)
def tube(name, prof):
    o = lathe(name, prof, CLOTH, 'sleeve', segs=40, part=False); rnd = random.Random(name)
    ph = rnd.random() * 6
    for v in o.data.vertices:
        a = math.atan2(v.co.y, v.co.x); z = v.co.z; k = 1 + .035 * math.sin(2 * a + z * 7 + ph) + .030 * math.sin(3 * a - z * 13 + ph * 2) * (1 - .6 * z) + .022 * math.sin(5 * a + 9 * z + ph) * (1 - z); v.co.x *= k; v.co.y *= k
    return o
def _prof(L, r0, r1, n=26, cap=0): return [(r0 + (r1 - r0) * i / n, L * i / n) for i in range(n + 1)]
SLV = {}
for sd in ('Left', 'Right'):
    SLV[sd] = (tube('ua' + sd, _prof(1., .070, .066, 60)), tube('fa' + sd, _prof(1., .064, .0385, 60) + [(.0395, 1.004), (.0385, 1.008), (.034, 1.0), (.033, .9)]))
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=.0665); SLV[sd] += (obj_from_bm('el' + sd, bm, CLOTH, 'sleeve', smooth=True),)
def sleeves():
    for sd, (ua, fa, el) in SLV.items():
        a, b, c = BOY.pos(sd + 'Arm'), BOY.pos(sd + 'ForeArm'), BOY.pos(sd + 'Hand')
        for o, p0, p1, k0, k1 in ((ua, a, b, .25, 1.), (fa, b, c, 0., .93)):
            d = p1 - p0; o.matrix_world = Matrix.Translation(p0 + d * k0) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((1, 1, d.length * (k1 - k0), 1))
        el.location = b
def roll_arm(side, w, pole, f, p):
    for _ in range(3):       # roll the whole forearm toward the palm first, so the wrist isn't wrung
        BOY.arm(side, w, pole, f, None, 0.)
        fa = (BOY.pos(side + 'Hand') - BOY.pos(side + 'ForeArm')).normalized(); n = BOY.palm(side); q = V(p); n = (n - fa * n.dot(fa)).normalized(); q = (q - fa * q.dot(fa)).normalized()
        BOY.turn(side + 'ForeArm', fa, math.atan2(n.cross(q).dot(fa), n.dot(q)) * .85)
WZ = -1.06       # his feet: the river comes to his waist
def H(w, f, p, pole, c=.12): return dict(w=w, f=f, p=p, pole=pole, c=c if isinstance(c, tuple) else (c,) * 4)
FM = lamps._mat_flame('tipflame', 3.4); _, FME = lamps.protos(); _r = [n for n in FM.node_tree.nodes if n.type == 'VALTORGB'][0].color_ramp.elements; _r[0].color = (1, .50, .10, 1); _r[1].color = (1, .13, .005, 1); fm2 = FME.copy(); fm2.materials.clear(); fm2.materials.append(FM)
TIPF = []; TIPL = []; TIPS = [V((0, 0, 0))] * 8
for i in range(8):
    o = bpy.data.objects.new('tip%d' % i, fm2); coll('tips').objects.link(o); o.visible_shadow = False; TIPF.append(o)
    TIPL.append(core.point_light('tipl%d' % i, (0, 0, 0), 0., (1, .5, .17), .02, 'tips'))
FING = [('Left', 'Index'), ('Left', 'Middle'), ('Left', 'Ring'), ('Left', 'Pinky'), ('Right', 'Pinky'), ('Right', 'Ring'), ('Right', 'Middle'), ('Right', 'Index')]    # left to right, palms to his face

TH = float(A.get('th', 0.))
def hands_t(t):
    """(how lit each of the eight flames is, how open each finger is) at t."""
    pop = lambda a, d=.13: ss((t - a) / d) * (1 + .35 * math.exp(-max(0, t - a - d) * 9) * (t > a)); die = lambda a, d=.12: 1 - ss((t - a) / d)
    if t < T['S2']:
        out = T['COUNT'] - .12
        if t < out + .25:
            l = [die(out + .02 * i) for i in range(7)] + [die(T['SHORT'] - .04, .16)]; o = [1.] * 7 + [1 - .75 * ss((t - T['SHORT']) / .3)]
            cl = ss((t - out) / .25); return l, [x * (1 - cl) for x in o]
        ys = [T['Y%d' % (i + 1)] for i in range(7)]; return [pop(y - .03) for y in ys] + [0.], [ss((t - y + .14) / .22) for y in ys] + [.30 * ss((t - T['SHOULD'] + .2) / .3)]
    if t < T['S4']:                               # va re ṇi yam: fingers 5, 6, 7 and at last 8
        ns = [T['N%d' % (i + 1)] for i in range(4)]; base = die(T['STRETCH'] - .05, .2)
        l = [1.] * 4 + [max(base, pop(n - .03)) for n in ns[:3]] + [pop(ns[3] - .03, .16)]
        o = [1.] * 4 + [max(1 - ss((t - T['STRETCH']) / .3) * .7, ss((t - n + .14) / .22)) for n in ns[:3]] + [max(.25, ss((t - ns[3] + .16) / .24))]; return l, o
    f = ss((t - T['ASK8'] + .1) / .15) * (.62 + .38 * math.sin(t * 21) * math.sin(t * 7.3)); return [1.] * 7 + [f], [1.] * 7 + [.35 + .65 * ss((t - T['ASK8'] + .15) / .25)]

def pose_pov(t):
    lit, op = hands_t(t); B = BOY; B.at((0, 0, WZ), 180); B.begin()
    fl = .004 * math.sin(t * 1.7)
    B.hips(B.pos('Hips') + V((0, .02, .30)) - (B.pos('LeftArm') + B.pos('RightArm')) / 2)
    for side, sg, idx in (('Left', -1, (0, 1, 2, 3)), ('Right', 1, (7, 6, 5, 4))):
        cu = tuple(.06 + .85 * (1 - max(0, min(1, op[i]))) for i in idx)
        a_ = ((sg * .092, .44, .425 + fl * sg), (sg * .5, .1, -.3), (sg * .10, .16, 1), (-sg * .10, -1, .16))
        roll_arm(side, *a_)
        B.arm(side, *a_, cu, thumb=TH)
    B.apply(); sleeves()
    for i, (s, f) in enumerate(FING):
        a, b = B.pos(s + 'Hand' + f + '2'), B.pos(s + 'Hand' + f + '3'); TIPS[i] = b + (b - a).normalized() * .024
        k = lit[i]; o = TIPF[i]; o.location = TIPS[i] + V((0, .0, -.004)); w = 1 + .06 * math.sin(t * 13 + i * 2) * math.sin(t * 5 + i); o.scale = (.42 * k, .42 * k, .44 * k * w)
        TIPL[i].location = TIPS[i] + V((0, -.012, .035)); TIPL[i].data.energy = .05 * k * w

def pose_pray(t):
    B = BOY; B.at((0, 0, WZ), 180); B.begin(); X = V((-1, 0, 0)); br = .006 * math.sin(t * 1.6)
    B.hips(B.pos('Hips') + V((0, 0, br * .5)))
    hd = kf(t, [(T['S5'], 9.), (T['S7'], 7.), (T['S8'], 12.), (T['LIGHT'], 10.), (T['MINDS'], -3.)])
    for b in ('Neck', 'Head'): B.turn(b, X, math.radians(hd) * .5)
    for s, sg in (('Right', 1), ('Left', -1)):
        a_ = ((sg * .020, .235, .21 + br), (sg * .55, -.05, -.25), (-sg * .03, .12, 1), (-sg, 0, 0)); roll_arm(s, *a_); B.arm(s, *a_, .0)
    B.apply(); sleeves()

# ------------------------------------------------------------------ Maa Gayatri: a gold murti on a lotus, 24 flames round her
MAA = people.Person('maa', 'indian_woman_in_saree', 1.62, g='maa')
GOLDM = mats.principled('murti', (.83, .47, .13), .38, .82); GOLD2 = mats.principled('murti2', (.95, .60, .20), .28, .9)
for k_, o in MAA.mesh.items(): o.data.materials.clear(); o.data.materials.append(GOLDM)
M0 = V((0, 14., .42))
def petal(l, w, cup):
    bm = bmesh.new(); n, m = 10, 6; g = []
    for i in range(n + 1):
        u = i / n; ww = w * math.sin(math.pi * (u * .86 + .12)) ** .8 * (1 if u < .97 else .3); row = []
        for j in range(-m, m + 1):
            s = j / m; row.append(bm.verts.new((s * ww, -l * u * math.cos(cup * u), l * u * math.sin(cup * u) + .22 * ww * s * s)))
        g.append(row)
    for a, b in zip(g, g[1:]):
        for j in range(2 * m): bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    me = bpy.data.meshes.new('pet'); bm.to_mesh(me); bm.free()
    for p_ in me.polygons: p_.use_smooth = True
    return me
LOT = mats.principled('lotus', (.80, .20, .26), .55)
for ring, (n, l, w, cup, z) in enumerate(((14, .66, .15, .55, -.36), (12, .56, .14, .95, -.34), (10, .44, .12, 1.25, -.30))):
    me = petal(l, w, cup); me.materials.append(LOT)
    for i in range(n):
        o = bpy.data.objects.new('pet', me); coll('maa').objects.link(o); o.location = M0 + V((0, 0, z)); o.rotation_euler = (0, 0, 2 * math.pi * (i + .5 * ring) / n)
lathe('seat', [(.30, -.38), (.36, -.2), (.34, -.03), (.0, -.02)], GOLD2, 'maa', loc=M0, part=False)
MAA.at(M0, 0); MAA.begin()
MAA.arm('Right', M0 + V((-.27, -.24, 1.02)), M0 + V((-.6, .1, .6)), (-.05, -.08, 1), (0, -1, .05), .06)
MAA.arm('Left', M0 + V((.20, -.28, .90)), M0 + V((.6, .15, .7)), (-.75, -1, .05), (0, 0, 1), .25); MAA.apply()
hp = (MAA.pos('LeftHand') + MAA.pos('LeftHandMiddle2')) / 2 + V((0, 0, .03)); print('BOOK', hp, MAA.pos('LeftHand'), M0); BK = mats.principled('veda', (.55, .10, .04), .6)
for i in range(5): box('veda%d' % i, hp + V((0, 0, .012 * i)), (.26, .075, .009), GOLD2 if i in (0, 4) else mats.MATS.get('palm') or mats.principled('palm', (.78, .58, .30), .8), 'maa', bevel=.002, part=False)
cr = MAA.crown(); CR = V((cr.x, cr.y, cr.z))
lathe('mukut', [(.098, -.075), (.106, -.05), (.100, -.03), (.094, .0), (.100, .02), (.086, .06), (.062, .11), (.066, .125), (.038, .165), (.022, .19), (.026, .205), (.0, .235)], GOLD2, 'maa', loc=CR + V((0, .012, .045)), segs=40, part=False)
for i in range(9):
    a = math.pi * (i / 8 - .5); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=.013); obj_from_bm('gem', bm, mats.MATS.get('ruby') or mats.principled('ruby', (.6, .02, .04), .2), 'maa', loc=CR + V((.108 * math.sin(a), .012 - .108 * math.cos(a), -.004)), smooth=True)
HC = M0 + V((0, .16, 1.22)); HR = .66
bm = bmesh.new()
HF = []
for i in range(24):
    a = 2 * math.pi * i / 24; p = HC + V((HR * math.sin(a), 0, HR * math.cos(a)))
    o = bpy.data.objects.new('hf%d' % i, fm2); coll('halo').objects.link(o); o.location = p; o.visible_shadow = False; HF.append((o, a))
bpy.ops.mesh.primitive_torus_add(major_radius=HR - .02, minor_radius=.012, major_segments=96, location=HC, rotation=(math.pi / 2, 0, 0)); TO = bpy.context.object; TO.data.materials.append(GOLD2)
for p_ in TO.data.polygons: p_.use_smooth = True
for uc in list(TO.users_collection): uc.objects.unlink(TO)
coll('halo').objects.link(TO)
ML = [core.point_light('ml%d' % i, HC + V((x, -.5, z)), 0., (1, .62, .28), .25, 'halo') for i, (x, z) in enumerate(((-.7, .3), (.7, .3), (0, -.75)))]

def frame(t):
    t = next((c for c in (T[k] for k in T if k[0] == 'S' and k[1:].isdigit()) if 0 < c - t <= .5 / FPS + 1e-6), t)
    if t < T['S2'] or T['S3'] <= t < T['S4'] or t >= T['S10']: pose_pov(t)
    else: pose_pray(t)
    for i, (o, a) in enumerate(HF):
        u = ss((t - (T['S9'] + .45) - (T['MAA'] - .15 - T['S9'] - .45) / 24 * i) / .2); w = 1 + .08 * math.sin(t * 12 + i * 1.9); o.scale = (1.25 * u, 1.25 * u, 1.35 * u * w)
    for l in ML: l.data.energy = 9 * ss((t - T['MAA'] + .5) / .7)
people.on_frame(frame)

# ------------------------------------------------------------------ light rigs
SUN = core.Sun(angle=2.); cam = core.Cam(lens=28, fstop=4, clip_end=3000)
def area(name, loc, at, size, col):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = 0; d.size = size; d.color = col; d.specular_factor = 0. if name != 'mf' else 1.; o = bpy.data.objects.new(name, d); coll('rig').objects.link(o); o.location = loc
    o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
FILL = area('fill', (0, -.5, 1.5), (0, .45, .5), .8, (.55, .68, 1.)); RIM = area('rim', (-1.6, 1.9, 1.5), (0, .1, .5), 1.0, (1, .55, .25)); FACE = area('facel', (.9, 2.4, 1.0), (0, 0, .6), .9, (1, .60, .30)); MF = area('mf', M0 + V((-1.4, -3., 2.0)), M0 + V((0, 0, .9)), 1.4, (1, .78, .55))
DKL = area('dkl', (1.0, 7.4, 1.3), (1.505, 8.6, 0), .5, (.55, .68, 1.)); RIGS = {'dkl': DKL, 'fill': FILL, 'rim': RIM, 'face': FACE, 'mf': MF}
def rig(t, interp='CONSTANT', **k):
    for n, o in RIGS.items(): K(o.data, 'energy', t, k.get(n, 0.), interp)
def sol(t, z, interp='LINEAR'): K(SOL, 'location', t, (0, 1500, z), interp)

cuts = [0, T['S2'], T['S3'], T['S4'], T['S5'], T['S6'], T['S7'], T['S8'], T['S9'], T['S10'], T['CARD'] + 2]
ALL = {n: core.objs(n) for n in ('drift', 'grid', 'ghat', 'tips', 'maa', 'halo', 'bank', 'sol', 'sleeve')}
body = [BOY.mesh['AvatarBody']]; rest = [o for k_, o in BOY.mesh.items() if k_ != 'AvatarBody']
VIS = [{'pov', 'tips', 'bank'}, {'grid', 'bank'}, {'pov', 'tips', 'bank'}, {'grid', 'bank', 'drift'}, {'boy', 'drift', 'bank'}, {'boy', 'drift', 'bank'}, {'bank', 'drift', 'sol'}, {'boy', 'ghat', 'drift'}, {'maa', 'halo', 'bank', 'sol', 'drift'}, {'pov', 'tips', 'bank', 'sol'}]
for i, vis in enumerate(VIS):
    for g, ob in ALL.items(): show(ob, cuts[i], (g in vis) if g != 'sleeve' else 'pov' in vis)
    show(body, cuts[i], 'pov' in vis or 'boy' in vis); show(rest, cuts[i], 'boy' in vis); show([SLEEVES], cuts[i], 'pov' in vis)
def E(i): return cuts[i + 1] - 1 / FPS
for h in [h for r in GRID for h in r]: h.snuff(0, .05)
lamps.lake_ripple(BUMP, 0, .22, 'CONSTANT'); SUN(0, 180, 6, 0.); K(HZ.inputs['Density'], 'default_value', 0, .0025)
# S1 hook + count: his own hands
s = 0; DAWN(s, .10, .9); core.expo(s, .55); rig(s, fill=5); sol(0, -200, 'CONSTANT')
CP, CA = (0, -.13, .80), (0, .46, .545)
cam(s, (0, -.10, .79), CA, lens=27, fstop=5.6, focus=.62); cam(T['COUNT'], (0, -.12, .80), CA, focus=.62); cam(T['Y7'], (0, -.08, .775), CA, lens=28, focus=.58); cam(T['SEVEN'], (0, -.08, .775), CA, lens=28, focus=.58); cam(E(0), (.10, .06, .70), (.135, .46, .585), lens=33, focus=.44)
# S2 the river: three rows light, one lamp stays dark; then down to it
s = cuts[1]; DAWN(s, .12, .8); core.expo(s, .5); rig(s, dkl=5)
mid = V((0, 8.3, .3)); cam(s, (0, -.6, 2.6), mid, lens=36, fstop=8); cam(T['BEATS'] + .4, (0, -.3, 3.1), mid, lens=36); cam(T['WHERE'] + .1, (.1, .1, 3.0), mid, lens=37, fstop=6)
cam(E(1), (1.40, 7.75, .62), (1.505, 8.6, .06), lens=34, fstop=4)
for r in range(3):
    for i in range(8):
        if (r, i) != (0, 7): GRID[r][i].light_up((T['RHYTHM'] - .35, T['THREE'] - .05, T['THREE'] + .28)[r] + .035 * i, .12)
# S3 stretch the word: his hands
s = cuts[2]; DAWN(s, .2, .9); core.expo(s, .55); rig(s, fill=5); cam(s, (0, -.09, .78), CA, lens=28, fstop=5.6, focus=.59); cam(E(2), (.02, -.03, .755), (.03, .46, .56), lens=30, focus=.54)
# S4 the last lamp: it lights, and the river blazes
s = cuts[3]; DAWN(s, .25, .9); core.expo(s, .55); rig(s); cam(s, (1.35, 7.75, .7), (1.505, 8.6, .06), lens=32, fstop=4); cam(E(3), (.3, 1.2, 2.9), (0, 9.5, .3), lens=30, fstop=8)
DARK.light_up(s, .10)
lamps.field_R(DRIFT, 0, 0., 'CONSTANT'); lamps.field_R(DRIFT, s + .15, 2., 'LINEAR'); lamps.field_R(DRIFT, s + 1.0, 50.)
# S5 the boy in the river, side on
s = cuts[4]; DAWN(s, .32, 1.); core.expo(s, .5); rig(s, rim=20, fill=5); cam(s, (-1.45, 1.25, .74), (0, .12, .60), lens=36, fstop=2.8); cam(E(4), (-1.24, 1.13, .71), (0, .13, .625), lens=37)   # head low: four lines of text over it
# S6 from behind him: the glow he chants to
s = cuts[5]; DAWN(s, .36, 1.05); core.expo(s, .45); rig(s, rim=14); cam(s, (.36, -2.5, .95), (0, 2., .62), lens=33, fstop=5.6, focus=2.5); cam(E(5), (.16, -1.9, .92), (0, 2., .66), lens=33, focus=1.9)
DAWN(T['S7'] - 1 / FPS, .36, 1.05)
# S7 Savitr: the glow just before the sun, then its first edge
s = cuts[6]; DAWN(s, .38, 1.05, 'SINE'); DAWN(E(6), .80, 1.1); core.expo(s, .35); rig(s); cam(s, (0, 3., 1.3), (0, 60, 3.4), lens=52, fstop=8, focus=40); cam(E(6), (0, 6., 1.1), (0, 60, 3.8), lens=66, focus=40)
sol(s, -36); sol(T['BEFORE'], -30); sol(T['RISES'] + .1, -2); sol(E(6), 26)
# S8 his face in the first light
s = cuts[7]; DAWN(s, .5, .8, 'SINE'); DAWN(E(7), .85, .9); core.expo(s, .45); rig(s, 'SINE', face=6, fill=2); rig(T['LIGHT'], 'SINE', face=12, fill=2); rig(T['MINDS'] + .3, face=62, fill=3)
cam(s, (.62, 1.75, .66), (0, .1, .60), lens=42, fstop=2.6); cam(E(7), (.34, 1.30, .66), (0, .09, .62), lens=46)
# S9 Maa Gayatri: the sun behind her, 24 flames round her
s = cuts[8]; DAWN(s, .85, 1.0); core.expo(s, .25); rig(s, mf=230); sol(s, 150); sol(E(8), 112)
cam(s, M0 + V((0, -4.6, .75)), M0 + V((0, 0, 1.02)), lens=38, fstop=4); cam(E(8), M0 + V((0, -3.5, .95)), M0 + V((0, 0, 1.10)), lens=38)
# S10 seven or eight?
s = cuts[9]; DAWN(s, .75, .9); core.expo(s, .35); rig(s, fill=5); sol(s, 40); sol(T['CARD'] + 1, 90)
cam(s, (0, -.10, .79), CA, lens=27, fstop=5.6, focus=.61); cam(T['CARD'] + 1, (0, -.07, .775), CA, lens=28, focus=.58)

print('BUILT', len(bpy.data.objects), 'objects')
people.bake_subsurf()
try: sc.eevee.shadow_pool_size = '1024'
except Exception as e: print(e)
if 'track' in A:       # moving points: the eight fingertips, the dark lamp, the sun, her face
    from bpy_extras.object_utils import world_to_camera_view
    out = {k: [] for k in ['f%d' % (i + 1) for i in range(8)] + ['dark', 'r0a', 'r0b', 'r1a', 'r2a', 'sol']}
    for f in range(1, F(T['CARD']) + 12):
        sc.frame_set(f); pp = {**{'f%d' % (i + 1): TIPS[i] for i in range(8)}, 'dark': V((COLX[7], ROWY[0], .08)), 'r0a': V((COLX[0], ROWY[0], .08)), 'r0b': V((COLX[7], ROWY[0], .08)), 'r1a': V((COLX[0], ROWY[1], .08)), 'r2a': V((COLX[0], ROWY[2], .08)), 'sol': SOL.location}
        for k, p_ in pp.items(): v = world_to_camera_view(sc, sc.camera, p_); out[k].append([round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), round(v.z, 2)])
    open(os.path.join(core.ROOT, 'src/scenes/gayatri_track.js'), 'w').write('// written by blender/gayatri.py --track: where 3D points land on screen, per frame [x, y, depth]\nconst TRACK = %s;\n' % json.dumps(out)); print('TRACK written')
else: core.run('out/gayatri_plates', T['CARD'], cam)
