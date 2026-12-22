# surasa.py: "HANUMAN flew INTO her mouth. On purpose." (ad 159, Valmiki, Sundara 1.145-172) as a Blender scene, rendered as plates.
#   node tools/bl_tl.mjs surasa ; blender -b --factory-startup -P blender/surasa.py -- --stills=0,1,2 --pct=40 --out=out/surasa_bl/st
#   ... -- --frames=0:47.2 (plates)      ... -- --track (src/scenes/surasa_track.js)
# Nothing is keyed but the sea: pose(t) sets the whole scene for reel time t before each frame, so no shot leaks into the next.
import os, sys, math, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix, noise
from rk import core, mats, storm, surasa, people
from rk.core import F, FPS, A
V = Vector; T = core.load_tl('out/surasa_bl/tl.json'); sc = core.setup(T['CARD'] + .6, spp=int(A.get('spp', 20)))
SKY = storm.StormSky(glow=(0, 1, .10)); SEA = storm.Ocean(res=11, speed=1.15); MAW = surasa.Maw(); cam = core.Cam(lens=40, fstop=8)
def ss(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)
def E(t, a, b): return ss((t - a) / (b - a))
def L(a, b, u): return V(a) + (V(b) - V(a)) * u
def mixf(a, b, u): return a + (b - a) * u

# ---------- Hanuman: the owner's GLB, one mesh, feet at -.95, head at +.95, facing -Y
bpy.ops.import_scene.gltf(filepath=os.path.join(core.ROOT, 'assets/glb/lord_hanuman.glb')); ms = [o for o in bpy.context.selected_objects if o.type == 'MESH']; junk = [o for o in bpy.context.selected_objects if o.type != 'MESH']
for o in ms: M = o.matrix_world.copy(); o.parent = None; o.matrix_world = M
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active = ms[0]; bpy.ops.object.join(); H = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
[bpy.data.objects.remove(o) for o in junk]; [c.objects.unlink(H) for c in list(H.users_collection)]; core.coll('han').objects.link(H); H.rotation_mode = 'XYZ'; dm = H.modifiers.new('d', 'DECIMATE'); dm.ratio = .35; bpy.ops.object.modifier_apply(modifier='d')

# the tail sways (a shape key: how much of the tail each vertex is)
H.shape_key_add(name='Basis'); SW = H.shape_key_add(name='sway')
for v, k in zip(H.data.vertices, SW.data):
    c = v.co; w = ss((c.y - .12) / .20) * ss((c.x - .06) / .22) * (.35 + .65 * ss((c.z + .2) / .9)); k.co = c + V((.10, .05, .02)) * w
SW.slider_min = -1.5; SW.slider_max = 1.5
def HAN(t, loc, h, yaw=0., pitch=0., roll=0.):
    H.location = loc; H.scale = (h / 1.9,) * 3; H.rotation_euler = tuple(math.radians(a) for a in (pitch, roll, yaw)); SW.value = .9 * math.sin(t * 2.7)
OFF = (0, -900, -200)

# ---------- her own form: the goddess on the morning sea, five gold cobras over her
G = people.Person('devi', 'indian_woman_in_saree', 1.68, g='devi'); people.soften(G); G.at((0, 0, 0)); G.begin()
r = G.pos('RightArm'); G.arm('Right', r + V((-.10, -.24, .02)), r + V((-.5, .1, -.6)), (0, -.12, 1), (0, -1, .05), .06)
l = G.pos('LeftArm'); G.arm('Left', l + V((.10, -.05, -.50)), l + V((.6, .3, -.3)), (.1, -.15, -1), (-1, 0, 0), .16); G.turn('Head', (1, 0, 0), .07); G.apply(); bpy.context.view_layer.update()
HEAD = G.pos('Head'); DEVI = people.freeze(G.objs(), 'devi_', 'devi', drop=True)
DARK = mats.principled('devidark', (.030, .014, .008), .55); DEVI.data.materials.clear(); DEVI.data.materials.append(DARK)      # seen only against the sun: no face, a shape of light's edge
GOLDC = mats.principled('mukut', (.50, .26, .07), .36, .85)
core.lathe('mukut', [(.088, 0), (.098, .02), (.092, .05), (.100, .065), (.086, .10), (.078, .14), (.060, .19), (.052, .20), (.040, .235), (.018, .265), (.020, .28), (.002, .31)], GOLDC, 'devi', loc=(HEAD.x, HEAD.y - .005, HEAD.z + .125), part=False)
hb = bmesh.new(); bmesh.ops.create_uvsphere(hb, u_segments=32, v_segments=24, radius=1)
for v in hb.verts: z = v.co.z; w = .115 + .075 * ss((.75 - z) / 1.2); v.co = V((v.co.x * w, v.co.y * .06 + .075, z * .42 - .24))
core.obj_from_bm('hairb', hb, DARK, 'devi', loc=HEAD + V((0, 0, .02)), smooth=True)
GOLD = mats.principled('nagagold', (.16, .075, .02), .42, .7); EYEG = mats.emit_mat('nagaeye', (1, .36, .06), 1.6)
def naga(x, y, z, lean, k):
    """A hooded gold cobra head, body running down behind her."""
    bm = bmesh.new(); prev = None; n = 40
    for j in range(n + 1):
        u = j / n; hood = math.exp(-((u - .74) / (.13 if u > .74 else .24)) ** 2); w = .038 + .110 * hood; h = .034 - .018 * hood; up = u * 1.0
        q = ss((u - .83) / .07); w = mixf(w, .046 * math.sqrt(max(.02, 1 - ((u - .90) / .101) ** 2)), q); h = mixf(h, .034 * math.sqrt(max(.02, 1 - ((u - .90) / .101) ** 2)), q)
        c = V((0, -.17 * ss((u - .62) / .38), up - .10 * ss((u - .78) / .22) ** 2)); rg = [bm.verts.new(c + V((math.cos(a) * w, math.sin(a) * h, 0))) for a in [2 * math.pi * i / 24 for i in range(24)]]
        if prev: [bm.faces.new((prev[i], prev[(i + 1) % 24], rg[(i + 1) % 24], rg[i])) for i in range(24)]
        prev = rg
    bm.faces.new(prev); o = core.obj_from_bm('naga', bm, GOLD, 'devi', loc=(x, y, z), smooth=True); o.scale = (k,) * 3; o.rotation_euler = (0, math.radians(lean), 0)
    for s in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(radius=.011, location=(s * .030, -.150, .825)); e = bpy.context.object; e.data.materials.append(EYEG); [c.objects.unlink(e) for c in list(e.users_collection)]; core.coll('devi').objects.link(e); e.parent = o
for x, lean, z, k in ((0, 0, .72, 1.34), (-.03, -13, .74, 1.28), (.03, 13, .74, 1.28), (-.05, -26, .78, 1.16), (.05, 26, .78, 1.16)): naga(x, .20 + abs(x) * .8, z, lean, k)
DV = core.objs('devi'); DV = [o for o in DV if o.parent is None]; DROOT = bpy.data.objects.new('droot', None); core.coll('devi').objects.link(DROOT)
for o in DV: M = o.matrix_world.copy(); o.parent = DROOT; o.matrix_parent_inverse = Matrix()
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=1); SUN = bpy.context.object; SUN.data.materials.append(mats.emit_mat('sundisc', (1, .62, .24), 5.)); [setattr(f, 'use_smooth', True) for f in SUN.data.polygons]; SUN.visible_shadow = False

# ---------- light and weather
def area(n, size, col):
    l = bpy.data.lights.new(n, 'AREA'); l.size = size; l.color = col; o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; return o
KEY, RIM, FILL = area('key', 8, (.62, .78, 1)), area('rim', 8, (.70, .86, 1)), area('fill', 10, (1, .62, .36)); COOL, WARM = (.70, .84, 1), (1, .74, .48)
def lit(o, loc, at, e, size, col): o.location = loc; o.rotation_quaternion = (V(at) - V(loc)).to_track_quat('-Z', 'Y'); o.data.energy = e; o.data.size = size; o.data.color = col
MG = core.point_light('mouth', (0, 0, 0), 0, (1, .16, .05), 1.)
def glowin(loc, e): MG.location = loc; MG.data.energy = e
STRL = bpy.data.lights.new('strike', 'SUN'); STRL.color = (.78, .88, 1); STRL.angle = .05; STO = bpy.data.objects.new('strike', STRL); sc.collection.objects.link(STO); STO.rotation_euler = (math.radians(48), 0, math.radians(-35))
B1 = storm.bolt('b1', (-9, 0, 95), (6, 0, 0), .34, 4, strength=30); B2 = storm.bolt('b2', (12, 0, 100), (-4, 0, 0), .34, 11, strength=30); BOLTS = (B1, B2)
FOG = storm.Fog(SKY, [m for m in bpy.data.materials if m.use_nodes and m.name not in ('b1', 'b2', 'sundisc') and any(n.type == 'OUTPUT_MATERIAL' and n.inputs['Surface'].links for n in m.node_tree.nodes)])
HZ = (.055, .088, .108); DAWN = (.52, .27, .14)
def sky(k, flash=.8, warm=0.): SKY.bg.inputs[1].default_value = k; SKY.fl.outputs[0].default_value = flash; SKY.wm.outputs[0].default_value = warm
def fog(col, d): FOG.c.outputs[0].default_value = (*col, 1); SKY.fog.outputs[0].default_value = (*col, 1); FOG.d.outputs[0].default_value = d
def ev(x): sc.view_settings.exposure = x
def sea(k, kz=None, at=(0, 0)): SEA.obj.scale = (k, k, kz if kz is not None else k); SEA.obj.location = (at[0] - 210 * k, at[1] - 210 * k, 0)
def maw(loc, s, rot=(0, 0, 0), jaw=1., tongue=True, eye=5.):
    MAW.root.location = loc; MAW.root.scale = (s,) * 3; MAW.root.rotation_euler = tuple(math.radians(a) for a in rot); MAW.rig.pose.bones['jaw'].rotation_euler = (math.radians(surasa.SHUT * (1 - jaw)), 0, 0); MAW.tongue.hide_render = not tongue; MAW.eye.default_value = eye
def look(p, at, lens, f=8., focus=None):
    cam.obj.location = p; cam.tgt.location = at; cam.data.lens = lens; cam.data.dof.focus_distance = focus or (V(at) - V(p)).length; cam.data.dof.aperture_fstop = f
def shake(t, k): return V((noise.noise(V((t * 9, 1, 0))), noise.noise(V((t * 9, 5, 0))), noise.noise(V((t * 9, 9, 0))))) * k

# lightning: (time, which bolt, x, y, scale); a strike lights the clouds and the scene for a moment, then a weaker second blink
STRIKES = [(1.0, 0, -46, 150, 1.0), (T['BOON'] - .15, 1, 40, 150, 1.0), (T['SITA'] + .1, 0, 16, 60, .75), (T['S4'] + .15, 1, -40, 150, 1), (T['N30'], 0, -120, 330, 3.2), (T['N60'], 1, 40, 330, 3.2), (T['N90'] + .06, 0, 36, 150, 2.2), (T['S5c'] + .3, 1, 60, 190, 1.4)]
def pulse(d): return 0. if d < 0 else math.exp(-d * 9) + .55 * (d > .16) * math.exp(-max(0, d - .16) * 7)
def strikes(t):
    f = 0.
    for b in BOLTS: b.hide_render = True
    for a, w, x, y, s in STRIKES:
        d = t - a; f = max(f, pulse(d)) if d < 1.2 else f
        if 0 <= d < .30: b = BOLTS[w]; b.hide_render = False; b.location = (x, y, 0); b.scale = (s,) * 3
    return f

S = [T[k] for k in ('S2', 'S2b', 'S3', 'S3b', 'S4', 'S5', 'S5b', 'S5c', 'S6', 'S6b', 'S7', 'S8', 'S9', 'S9b', 'S10', 'S11')] + [1e9]
def steps(t, start, ks):                                  # a size that jumps on each spoken number
    v = start
    for a, x in ks: v = mixf(v, x, ss((t - a + .10) / .34))
    return v
def pose(t):
    fl = strikes(t); STRL.energy = 3.2 * fl; HAN(t, OFF, 1); DROOT.location = OFF; SUN.location = OFF; SUN.scale = (1, 1, 1); glowin(OFF, 0); lit(FILL, OFF, (0, 0, 0), 0, 1, WARM); maw(OFF, 1); sea(.8)
    if t < S[0]:                                           # 1 the hook: he flies at a mouth as big as a mountain, and in
        u = t / S[0]; g = max(0, u - .10) / .90; q = g ** 2.0; j = 1 - .30 * E(t, T['PURP'], S[0])
        maw((0, 40, 12.5), 14, (5, 0, 1.5 * math.sin(t)), j); p = L((3.3, -4.5, 6.3), (.2, 35, 11.4), q); HAN(t, p + V((0, 0, .18 * math.sin(t * 5))), 3.9, 152, 60 + 14 * u, 8 * math.sin(t * 2)); sky(1.35, .9 + 2.2 * fl); fog(HZ, 150); ev(.25)
        look(L((4.7, -17, 4.2), (2.6, -7, 5.6), ss(u)) + shake(t, .10), L((.3, 22, 13.0), (.1, 26, 12.2), u), 25); lit(KEY, (-34, -4, 34), (0, 32, 14), 80000, 12, COOL); lit(RIM, (26, 66, 48), (0, 40, 18), 150000, 14, COOL); lit(FILL, p + V((5, -8, 6)), p, 2600, 3, WARM); glowin((0, 47, 10), 3000)
    elif t < S[1]:                                         # 2 she rises out of the sea
        u = (t - S[0]) / (S[1] - S[0]); z = mixf(-6.6, 3.6, 1 - (1 - min(1, u * 1.15)) ** 2.4); sea(.5); maw((0, 12, z), 5, (12 - 8 * u, 0, -14 + 6 * u), .14, False); sky(1.2, .8 + 2 * fl); fog(HZ, 75); ev(.3)
        look(L((3.0, -7.0, 1.6), (2.1, -4.6, 1.8), u) + shake(t, .05), L((0, 10, 3.6), (0, 10, 5.6), ss(u)), 33); lit(KEY, (-11, -1, 11), (0, 10, 6), 6500, 3, COOL); lit(RIM, (10, 20, 13), (0, 12, 6), 11000, 4, COOL); lit(FILL, (7, -2, 3), (0, 10, 5), 700, 4, (.5, .75, .8))
    elif t < S[2]:                                         # 2b the eyes; then down to the teeth, and they part
        u = (t - S[1]) / (S[2] - S[1]); d = E(t, S[1] + .9, T['MOUTH'] - .1); o = E(t, T['MOUTH'] - .35, T['MOUTH'] + .25); sea(.5); maw((0, 12, 3.6), 5, (4, 0, -8 + 5 * u), .14 + .8 * o, o > .02); sky(1.1, .6); fog(HZ, 75); ev(.3)
        look(L((-1.6, 1.2, 7.6), (.2, -1.4, 3.2), d) + shake(t, .05 + .15 * o), L((-.2, 9.5, 7.6), (0, 8.6, 3.2), d), mixf(46, 36, d), 5.6); lit(KEY, (-8, -1, 11), (0, 9, 6), 3800, 2, COOL); lit(RIM, (9, 16, 13), (0, 12, 6), 9000, 4, COOL); lit(FILL, (6, -3, 1), (0, 9, 4), 700, 3, (.6, .8, .8)); glowin((0, 12.6, 2.6), 330 * o)
    elif t < S[3]:                                         # 3 his word
        u = (t - S[2]) / (S[3] - S[2]); sea(.5); HAN(t, (0, 0, 14 + .06 * math.sin(t * 2)), 10, -24 + 5 * u, 2); sky(.95, .5 + 1.8 * fl); fog(HZ, 160); ev(.05)
        look(L((-2.2, -10.4, 17.0), (-1.7, -8.0, 17.3), u), (.25, 0, 17.75), 62, 5.6); lit(KEY, (-9, -7, 22), (0, 0, 17.5), 1900, 2, WARM); lit(RIM, (8, 9, 22), (0, 0, 17.5), 6500, 3, (.55, .75, 1)); lit(FILL, (4, -10, 12), (0, 0, 17), 180, 5, COOL)
    elif t < S[4]:                                         # 3b from the other side: she fills the sky behind him
        u = (t - S[3]) / (S[4] - S[3]); sea(.8); HAN(t, (.15, 0, 14 + .06 * math.sin(t * 2)), 10, 22, 2); maw((-11, 40, 15.5), 15, (4, 0, 6), .16 + .06 * math.sin(t * 2), False); sky(1.1, .9 + fl); fog(HZ, 120); ev(.15)
        look(L((2.6, -11.6, 15.7), (2.0, -10.2, 15.9), u), (-.35, 0, 18.1), 45, 5.6); lit(KEY, (9, -7, 22), (0, 0, 17.5), 2000, 2, WARM); lit(RIM, (-26, 10, 44), (-9, 32, 22), 60000, 6, COOL); lit(FILL, (-6, 4, 21), (1, 0, 17.5), 1100, 2, (.55, .75, 1))
    elif t < S[5]:                                         # 4 NO
        o = 1 - (1 - min(1, max(0, (t - T['NO'] + .16) / .26))) ** 3; u = E(t, T['NO'] - .1, S[5]); w = (t - S[4]) / (S[5] - S[4]); sea(.5); maw((0, 12, 6.2), 5, (6 - 12 * o, 0, 2), .10 + .92 * o, o > .02); sky(1.1, .8 + 2 * fl); fog(HZ, 90); ev(.25)
        look(L((.5, -4.4, 4.6), (.1, 3.0, 5.6), .22 * w + .78 * u) + shake(t, .06 + .38 * o), (0, 9.4, 6.4 - .6 * o), 27, 8); lit(KEY, (-10, -2, 15), (0, 9, 7), 6500, 3, COOL); lit(RIM, (9, 18, 16), (0, 12, 8), 12000, 4, COOL); lit(FILL, (5, -4, 1), (0, 9, 5), 900, 3, (.7, .85, .85)); glowin((0, 13, 5), 420 * o)
    elif t < S[6]:                                         # 5 the duel of sizes, in yojanas: 1 unit = 1 yojana
        h = steps(t, 3.5, [(T['N10'], 10), (T['N30'], 30), (T['N50'], 50), (T['N70'], 70)]); m = steps(t, 9, [(T['N20'], 20), (T['N40'], 40), (T['N60'], 60), (T['N80'], 80)]); s = .60 * m
        D = 1.75 * (h + .9 * m) / 2 + 12; X = .75 * D; k = .25 + .007 * D; sea(k, .20 + .002 * D); hp = V((-.27 * X, 0, .455 * h)); mp = V((.17 * X + .62 * s, .1 * s, .62 * s)); HAN(t, hp, h, 58, -3); maw(mp, s, (0, 0, -56), .80 + .15 * math.sin(t * 3)); sky(1.15, .9 + 2 * fl); fog(HZ, 1.9 * D); ev(.1)
        look(V((-.02 * X, -D, 1.2 + .03 * D)) + shake(t, .010 * D), (0, 0, .36 * D), 27, 16); q = D / 60; lit(KEY, V((-10, -38, 50)) * q, (0, 0, 14 * q), 52000 * q * q, 8 * q, COOL); lit(RIM, V((0, 42, 36)) * q, (0, 0, 16 * q), 170000 * q * q, 14 * q, COOL); lit(FILL, V((-14, -34, 10)) * q, hp, 15000 * q * q, 8 * q, WARM); glowin(mp + V((-.35 * s, -.1 * s, -.1 * s)), 30 * s * s)
    elif t < S[7]:                                         # 5b ninety: from his feet
        u = (t - S[6]) / (S[7] - S[6]); sea(.55, .5); HAN(t, (0, 0, 41), 90, -14, -4); sky(1.25, 1. + 2.4 * fl); fog(HZ, 260); ev(.2); look(L((-14, -66, 2.4), (-11, -58, 2.6), u) + shake(t, .5 * math.exp(-u * 3)), (0, 0, L((0, 0, 50), (0, 0, 57), u).z), 19, 16)
        lit(KEY, (-70, -60, 90), (0, 0, 60), 330000, 20, WARM); lit(RIM, (60, 60, 120), (0, 0, 60), 1300000, 30, (.55, .75, 1)); lit(FILL, (20, -70, 6), (0, 0, 45), 60000, 30, COOL)
    elif t < S[8]:                                         # 5c the mouth like hell
        u = (t - S[7]) / (S[8] - S[7]); sea(.5); maw((0, 12, 6.0), 5, (-7, 0, 3 - 5 * u), .96 + .06 * u); sky(1.1, .8 + 2 * fl); fog(HZ, 90); ev(.2); look(L((1.2, -3.8, 3.6), (.7, -.8, 4.2), u) + shake(t, .10), (0, 9, 6.0), 29, 8)
        lit(KEY, (-10, -2, 15), (0, 9, 7), 6000, 3, COOL); lit(RIM, (9, 18, 16), (0, 12, 8), 12000, 4, COOL); lit(FILL, (5, -4, 1), (0, 9, 5), 700, 3, (.7, .85, .85)); glowin((0, 13, 5), 420)
    elif t < S[9]:                                         # 6 the shrink: the same two giants, and one of them is suddenly not there
        q = E(t, T['BECAME'] + .10, T['BECAME'] + .62); u = (t - S[8]) / (S[9] - S[8]); h = 90 * (.012 ** q); m = 88; s = .60 * m; D = 1.75 * (90 + .9 * m) / 2 + 12; X = .75 * D; k = .25 + .007 * D; sea(k, .20 + .002 * D)
        c = V((-.27 * X, 0, 46)); mp = V((.17 * X + .62 * s, .1 * s, .62 * s)); HAN(t, c, h, 58, -3); maw(mp, s, (0, 0, -56), .98 - .25 * E(t, T['BECAME'] + .5, S[9])); sky(1.15, .9); fog(HZ, 1.9 * D); ev(.1); z = ss(max(0, (t - T['BECAME'] - .35) / .9))
        look(L((-.02 * X, -D, 1.2 + .03 * D), c + V((6, -D * .52, -6)), z * .8), L((0, 0, .36 * D), c + V((8, 0, 2)), z), 27, 16); q = D / 60
        lit(KEY, V((-10, -38, 50)) * q, (0, 0, 14 * q), 52000 * q * q, 8 * q, COOL); lit(RIM, V((0, 42, 36)) * q, (0, 0, 16 * q), 170000 * q * q, 14 * q, COOL); lit(FILL, V((-14, -34, 10)) * q, c, 15000 * q * q, 8 * q, WARM); glowin(mp + V((-.35 * s, -.1 * s, -.1 * s)), 30 * s * s)
    elif t < S[10]:                                        # 6b a thumb, before the teeth
        u = (t - S[9]) / (S[10] - S[9]); sea(.5); maw((0, 9.5, 8.0), 9, (-4, 0, 0), .95); HAN(t, (0, 0, 6.6), .50, 186, 6); sky(1.1, .8); fog(HZ, 90); ev(.2); look((.10, -1.9 + .3 * u, 6.45), (0, 2, 6.75), 30, 11, 1.9)
        lit(KEY, (-14, -8, 20), (0, 6, 8), 14000, 5, COOL); lit(RIM, (.5, .5, 7.3), (0, 0, 6.6), 14, .3, (.6, .8, 1)); lit(FILL, (-.7, -1.2, 7.3), (0, 0, 6.6), 13, .3, WARM); glowin((0, 9, 6.5), 1500)
    elif t < S[11]:                                        # 7 in, round, and out
        a, b, c, d = T['S7'], T['IN'] + .42, T['OUT'] - .10, T['OUT'] + .38; P0, P1, P2, P3, P4 = (1.2, -34, 15.5), (.6, -2.4, 12.3), (-1.0, 3.0, 11.6), (.5, -3.0, 12.4), (-.8, -40, 16.5); m_ = (b + c) / 2; sh = E(t, T['OUT'] + .16, T['OUT'] + .40); inw = t < m_ + .05
        if t < b: p = L(P0, P1, 1 - (1 - max(0, (t - a) / (b - a))) ** 1.7)
        elif t < m_: p = L(P1, P2, ss((t - b) / (m_ - b)))
        elif t < c: p = L(P2, P3, ss((t - m_) / (c - m_)))
        else: p = L(P3, P4, max(0, min(1, (t - c) / (d - c))) ** 1.5)
        turn = E(t, m_ - .16, m_ + .16); sea(.3); maw((0, 0, 12), 10, (0, 0, 0), .95 - .88 * sh); HAN(t, p, .95, 180 + 180 * turn, 52, 20 * math.sin(t * 6)); sky(1.9, 1., .35); fog((.17, .23, .26), 260); ev(-.25 + .15 * sh); look(V((0, 6.4, 10.6)) + shake(t, .06 + .5 * sh * math.exp(-(t - T['OUT'] - .3) * 4 if t > T['OUT'] + .3 else 0)), (0, -8, 11.5), 19, 11)
        lit(KEY, (-8, -30, 24), (0, 0, 11), 16000, 6, COOL); lit(RIM, p + V((.5, 1.1, .9)), p, 70, .3, WARM); lit(FILL, (0, 5, 14.6), (0, -4, 10), 90, 2, (1, .3, .15)); glowin(p + V((0, -.7, 0)), 120)
    elif t < S[12]:                                        # 8 before her shut face
        u = (t - S[11]) / (S[12] - S[11]); sea(.5); maw((0, 26, 10.4), 11, (6, 0, -2 + 3 * u), .16, False, 5 + 4 * E(t, T['KEPT'], T['S9'])); HAN(t, (.05, 0, 6.15 + .03 * math.sin(t * 2.4)), .72, 170, 3); wm = .3 + .7 * u; sky(1.15, .8, wm); fog(tuple(mixf(a, b, .22 * u) for a, b in zip(HZ, DAWN)), 110); ev(.25)
        look(L((-.5, -4.9, 5.6), (-.25, -4.0, 5.8), u), L((0, 12, 9.2), (0, 12, 9.0), u), 28, 16, 9); lit(KEY, (-22, -4, 28), (0, 20, 12), 36000, 7, COOL); lit(RIM, (24, 40, 30), (0, 26, 16), 60000, 8, (1, .78, .55)); lit(FILL, (-1.4, -1.6, 7.2), (.05, 0, 6.2), 70, .4, WARM); glowin((7, 8, 5), 1300)
    elif t < S[14]:                                        # 9 her own form, like the sun
        cl = t >= S[13]; u = (t - S[12]) / (S[13] - S[12]) if not cl else (t - S[13]) / (S[14] - S[13]); sea(.14, .035); DROOT.location = (0, 0, -.10 + .012 * math.sin(t * 1.4)); SUN.location = (0, 30, 2.75 if not cl else 3.0); SUN.scale = (5.4 if not cl else 5.8,) * 3; sky(.85, .3, 1.); fog(DAWN, 30); ev(.0)
        if not cl: look(L((.10, -5.6, .70), (.04, -4.5, .85), ss(u)), L((0, 0, 1.12), (0, 0, 1.20), u), 40, 5.6)
        else: look(L((-.10, -3.1, 1.20), (-.06, -2.8, 1.22), u), (0, 0, 1.52), 44, 5.6)
        lit(KEY, (-1.6, 1.8, 2.4), (0, 0, 1.4), 170, .6, (1, .66, .30)); lit(RIM, (1.6, 1.8, 2.4), (0, 0, 1.4), 170, .6, (1, .62, .28)); lit(FILL, (1.4, -2.8, 1.6), (0, 0, 1.3), 16, 2, (1, .72, .50))
    elif t < S[15]:                                        # 10 on, into the sunrise
        u = (t - S[14]) / (S[15] - S[14]); q = u ** 1.6; p = L((-1.9, 1.5, 7.8), (1.0, 95, 17), q); sea(.8, .5); HAN(t, p + V((0, 0, .15 * math.sin(t * 4))), 5.0, 150 + 30 * ss(u * 1.4), 60, 0); SUN.location = (4, 235, 26); SUN.scale = (19,) * 3; sky(.9, .4, 1.); fog(DAWN, 210); ev(.05)
        look(L((-3.4, -11.5, 5.0), (-1.6, -6, 6.4), ss(u)), L((.2, 12, 8.6), (2, 40, 13), ss(u)), 28, 11); lit(KEY, p + V((-9, -8, 9)), p, 3800, 4, (1, .82, .62)); lit(RIM, p + V((5, 12, 7)), p, 9000, 4, (1, .60, .26))
    else:                                                  # 11 the ask
        u = (t - S[15]) / (T['CARD'] - S[15]); sea(.5, .3); HAN(t, (0, 0, 14 + .06 * math.sin(t * 2)), 10, -16 + 6 * u, 1); SUN.location = (26, 170, 24); SUN.scale = (15,) * 3; sky(.9, .4, 1.); fog(DAWN, 230); ev(.05)
        look(L((-1.6, -10.6, 17.2), (-1.2, -9.0, 17.4), u), (.1, 0, 17.5), 60, 5.6); lit(KEY, (-8, -8, 21), (0, 0, 17.5), 2300, 2.5, (1, .82, .62)); lit(RIM, (7, 9, 20), (0, 0, 17.5), 8000, 3, (1, .58, .24)); lit(FILL, (6, -10, 15), (0, 0, 17), 500, 5, (1, .85, .75))
people.on_frame(pose); people.bake_subsurf()
if 'track' in A:                                           # where he, her mouth and her eyes land on screen, per frame
    from bpy_extras.object_utils import world_to_camera_view as w2c
    out = {'han': [], 'maw': []}
    for f in range(1, F(T['CARD'] + .6) + 1):
        sc.frame_set(f); bpy.context.view_layer.update()
        for k, p in (('han', H.matrix_world.translation), ('maw', MAW.root.matrix_world @ V((0, -.6, -.1)))): v = w2c(sc, sc.camera, p); out[k].append([round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), round(v.z, 2)])
    open(os.path.join(core.ROOT, 'src/scenes/surasa_track.js'), 'w').write('// surasa_track.js: written by blender --track; per frame [x, y, depth]\nconst TRACK = %s;\n' % json.dumps(out)); print('TRACK written')
else: core.run('out/surasa_plates', T['CARD'] + .6, cam)
