# blender/ulte3.py: "उल्टे पैर · भाग 2" (reel/ulte-pair-2). Every shot is its own small Blender scene, built only when it is asked for,
# so shots render side by side: see tools/ulte3_render.sh. Times are reel seconds, following src/scenes/ulte3_vo.js. 12 fps plates.
#   blender -b --factory-startup -P blender/ulte3.py -- --shot=s01 --stills=0,1.2 --pct=40 --out=out/ulte3_bl
#   blender -b --factory-startup -P blender/ulte3.py -- --shot=s01 --render --pct=67 --spp=20        (its plates -> out/ulte3_plates)
import os, sys, json, math, wave, array, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from mathutils import Vector, Matrix
from rk import core, toy, mats, hut, sculpt as sc, clay_people as cp, clay_family as cf, village as vl
from rk.core import K, show, A

core.FPS = 12
D2R = math.pi / 180; DT = 1 / 12
_s = open(os.path.join(core.ROOT, 'src/scenes/ulte3_vo.js')).read(); VO = json.loads(_s[_s.index('{'):_s.rindex('}') + 1]); LN = VO['lines']; END = 84.5
SHOTS = {}
def shot(name, t0, t1):
    def d(fn): SHOTS[name] = (t0, t1, fn); return fn
    return d


# ------------------------------------------------------------------ the voice, frame by frame (lips)
def envelope(path, fps=12):
    w = wave.open(path); sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes(); a = np.frombuffer(w.readframes(n), np.int16)[::ch].astype(float) / 32768; w.close(); st = sr // fps
    e = np.array([np.sqrt(np.mean(a[i:i + st] ** 2)) for i in range(0, len(a), st)]); return np.minimum(1, e / max(e.max(), 1e-6) * 2.0)
ENV = envelope(os.path.join(core.ROOT, 'assets/ulte3_vo.wav'))
env = lambda t: float(ENV[min(len(ENV) - 1, max(0, int(round(t * 12))))])


# ------------------------------------------------------------------ the camera, lights, hands
def camw(t, pos, at, width, fstop=None, interp='SINE', focus=None):
    """The camera, framed by the picture's WIDTH in metres at the target."""
    d = (Vector(at) - Vector(pos)).length; cam(t, pos, at, lens=d * 20.25 / width, fstop=fstop, interp=interp, focus=focus)
def move(t0, t1, p0, a0, w0, p1, a1, w1, f=4, **k): camw(t0, p0, a0, w0, fstop=f, **k); camw(t1 - DT, p1, a1, w1, **k)
def L(name, loc, at, e, size=.5, col=(1, 1, 1), spread=None):
    o = toy.area(name, loc, at, e, size=size, col=col)
    if spread: o.data.spread = spread * D2R
    o.data.volume_factor = .06      # else the haze shows a ball of light round every lamp
    return o
WARM = (1, .62, .32); COOL = (.50, .66, 1); PALE = (.74, .84, 1); GOLD = (1, .80, .55)
def turn(o, t, rot, interp='SINE'): o.rotation_mode = 'XYZ'; K(o, 'rotation_euler', t, tuple(r * D2R for r in rot), interp)
def at(fig, loc, rot=(0, 0, 0)): fig.root.location = loc; fig.root.rotation_euler = tuple(r * D2R for r in rot)
def swing(fig, side, objs, at_=None):
    """An arm on its shoulder: returns a pivot whose rotation swings the arm's parts."""
    p = cp.empty(fig.name + '_sw%d' % side, at_ or (-side * fig.sh[0], fig.sh[1], fig.sh[2]), fig.root, fig.c); p.rotation_mode = 'XYZ'; bpy.context.view_layer.update()
    for o in objs:
        if o.parent == fig.root: o.parent = p; o.matrix_parent_inverse = Matrix.Translation(-Vector(p.location))
    return p
def twos(o, path, t0, t1, fn, every=2):
    """Key o.path on twos from fn(t), held: the hand-moved look."""
    n = int(round((t1 - t0) * 12))
    for i in range(0, n + 1, every): K(o, path, t0 + i * DT, fn(t0 + i * DT), 'CONSTANT')
def breathe(fig, t0, t1, a=.004, sp=1.6): z = tuple(fig.root.location); twos(fig.root, 'location', t0, t1, lambda t: (z[0], z[1], z[2] + a * math.sin(t * sp * 2 * math.pi / 2)))
def noshadow(fig):
    """A ghost casts none (applied once the shot is built, so the arms are covered too)."""
    GHOSTS.append(fig.c)
GHOSTS = []
def hide(objs):
    for o in objs: o.hide_render = True; o.hide_viewport = True
def ease(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)


# ------------------------------------------------------------------ the hut, dressed
def home(diya=9, lamp=(.5, .8, 0), door=0, moon=0, mdir=(8, 18), ev=0., haze=.02, disc=None, fog=True, dress=True):
    """The hut from Part 1 with scanned wood on its door, dressed with the things of a poor house."""
    H = hut.build(); W = mats.pbr_mat('door_wood', 'Planks037A', scale=1.3, tint=(.72, .58, .46), nk=1.4, var=.2); WD = mats.pbr_mat('door_wood2', 'Wood066', scale=1.4, tint=(.42, .32, .26), nk=1.2)
    for o in core.objs('door'):
        if o.type == 'MESH' and o.data.materials: n = o.name; o.data.materials[0] = W if n.startswith('plank') else WD if n.startswith(('batten', 'fr_')) else o.data.materials[0]
    H['lamp'].location = lamp; H['light'].data['base'] = diya; H['door'].rotation_euler = (0, 0, door * D2R); H['moon'].data.energy = moon; H['moon'].obj.rotation_euler = ((90 - mdir[1]) * D2R, 0, mdir[0] * D2R); core.expo(0, ev)
    for p in H['prints']: hide(list(p.children))
    hide([bpy.data.objects['diya_spout']]); fm = bpy.data.materials['flame_m'].node_tree.nodes['Emission'].inputs; fm[0].default_value = (1, .50, .12, 1); fm[1].default_value = 7; H['flame'].scale = (1.25, 1.25, 1.5); H['flame'].location = (.052, 0, .047)
    H['haze_in'].data.materials[0].node_tree.nodes['Principled Volume'].inputs['Density'].default_value = haze
    if not fog: hide([H['fog']])
    if disc: H['moon_disc'].location = disc[:3]; H['moon_disc'].scale = (disc[3],) * 3
    mw = mats.pbr_mat('mudwall', 'Plaster003', scale=.55, tint=(.62, .40, .26), nk=1.6, var=.3); mf = mats.pbr_mat('mudfloor', 'Ground080', scale=.8, tint=(.52, .37, .27), nk=.35, rough_k=1.4, var=.2)
    for n in ('wall_l', 'wall_r', 'wall_t', 'wall_back', 'wall_side_l', 'wall_side_r'): bpy.data.objects[n].data.materials[0] = mw
    bpy.data.objects['floor'].data.materials[0] = mf; H['fog'].data.materials[0].node_tree.nodes['Principled Volume'].inputs['Density'].default_value = .09; H['fog'].scale = (1, 1, 3.2); H['fog'].location.z = 2.4; vl.nimbu('nimbu', (.27, .075, 1.80))
    hide([bpy.data.objects['trunk'], bpy.data.objects['trunk_lid'], bpy.data.objects['bedding']])
    return H
def night_sky(c=(.020, .032, .075), k=1.): b = core.sc.world.node_tree.nodes['Background']; b.inputs['Color'].default_value = (*c, 1); b.inputs['Strength'].default_value = k


# ================================================================== 1 · frame 0: the dead mother in the door, her claw at the lens
@shot('s01', 0, 2.52)
def s01(t0, t1):
    H = home(diya=0, door=96, moon=5, mdir=(186, 34), ev=.35, haze=.03, disc=(4.2, -30, 9.4, 3.4)); night_sky((.030, .052, .12)); C = cf.churel(); at(C, (.0, -.10, 1.40), (17, 0, 180)); C.feet
    r = C.reach('reach', 1, (.22, .24, 1.17), (.115, .52, 1.235), fingers=(-.20, 1, .34), palm=(-.1, .45, -1), bare=.14, bangles=4, curl=(22, 16, 20, 30), spread=30, thumb=(14, 10), back=(.035, .10, -.07)); p = swing(C, 1, r)
    l = C.arm('jamb', -1, (.30, .02, -.02), (.40, -.06, .20), fingers=(.35, -.2, 1), palm=(.2, 1, .1), bare=.12, bangles=4, curl=(30, 30, 34, 40), spread=20)
    C.head.expr(0, look=(0, -2), head=(0, -6, -9), bmad=.8, wide=.6, open=.30, smile=.3); C.head.expr(.9, look=(0, -2), head=(0, -6, -9), bmad=.8, wide=.6, open=.30, smile=.3); C.head.expr(1.25, look=(0, -2), head=(0, -8, 13), bmad=1., wide=1., open=.75, smile=.4); C.head.expr(t1, look=(0, -2), head=(0, -8, 15), bmad=1., wide=1., open=.65, smile=.4)
    q0 = tuple(p.location); turn(p, 0, (0, 0, 0)); turn(p, .9, (1, 0, 1)); turn(p, 1.3, (-1, 0, 3)); turn(p, t1, (-2, 0, 3.5)); K(p, 'location', 0, q0, 'SINE'); K(p, 'location', .9, q0, 'SINE'); K(p, 'location', 1.3, (q0[0] + .004, q0[1] - .075, q0[2] + .0), 'SINE'); K(p, 'location', t1, (q0[0] + .006, q0[1] - .092, q0[2] + .0), 'SINE')
    L('key', (-.55, 1.15, 2.0), (0, .1, 1.5), 10, .35, PALE); L('under', (.25, 1.05, .75), (0, .1, 1.4), 5, .4, WARM); L('rim', (.75, -1.3, 2.3), (0, 0, 1.4), 60, .6, COOL); L('rimb', (-.8, -1.2, 1.6), (0, 0, 1.3), 28, .5, COOL); L('room', (0, 2.3, 2.0), (0, 0, 1.2), 9, 1.2, WARM)
    camw(0, (.06, 1.20, 1.22), (.01, .10, 1.40), .70, fstop=8, focus=.92); camw(t1 - DT, (.03, 1.02, 1.25), (.01, .10, 1.42), .58)


# 2 · Dadi will not let go of his wrist
@shot('s02', 2.52, 5.35)
def s02(t0, t1):
    H = home(diya=10, lamp=(-.42, .92, 0), ev=.25); M, D = cf.munna(), cf.dadi(); at(M, (-.12, 1.10, .90), (0, 0, 8)); at(D, (.27, 1.24, 1.08), (5, 0, -24))
    # a real wrist grab: his bare wrist is up, reaching for her at the door; Dadi's four fingers cross the front of it
    e, w = Vector((.075, 1.0, .645)), Vector((.12, .955, .812)); a = (w - e).normalized(); g = w - a * .036
    h = M.reach('held', -1, tuple(e), tuple(w), fingers=(.10, -.42, .90), palm=(-.30, -.90, -.35), bare=.052, curl=(7, 10, 14, 20), spread=40, thumb=(8, 6), flip=True, fat=.80, vox=.0010)
    for q, d in ((t0, 0), (2.85, 9), (3.05, -5), (3.3, 7), (3.55, -3), (4.2, 4), (4.7, -2), (t1, 3)): K(h[-1], 'delta_rotation_euler', q, (-d * D2R, 0, d * .6 * D2R), 'SINE')      # he strains toward her
    M.arm('r', 1, (-.17, .02, -.28), (-.14, -.10, -.40), fingers=(.1, -.3, -1), palm=(1, 0, 0), curl=(40, 44, 48, 52))
    D.skinm = sc.skin('da_hand', '#A8714A', pores=.10, spots=('#6B4329', 60, .35)); D.grip('grip', -1, (.405, 1.09, .715), tuple(g), tuple(a), (-.80, -.58, .05), bare=.055, vox=.0010); D.skinm = cf.mats()['dadi']
    D.arm('r', 1, (-.19, .0, -.32), (-.16, -.10, -.46), curl=(40, 44, 48, 52))
    M.head.expr(t0, look=(-10, 6), head=(-10, -4, 0), bsad=.8, wide=.5, open=.10); M.head.expr(3.7, look=(18, 10), head=(-6, -4, 2), bsad=.9, wide=.6, open=.12); M.head.expr(4.2, look=(24, 12), head=(16, -8, 4), bsad=1, wide=.7, open=.10); M.head.blink(3.6)
    D.head.expr(t0, look=(-14, -4), head=(-12, 0, 5), bmad=.5, bsad=.5, frown=.6, wide=.3); D.head.expr(4.0, look=(-14, -4), head=(-14, 2, 5), bmad=.4, bsad=.8, frown=.9, wide=.5); D.head.expr(4.8, look=(-22, -2), head=(-20, 2, 7), bsad=1, frown=1, wide=.7, open=.12)
    L('key', (-.55, .30, 1.15), (.08, 1.15, 1.0), 13, .4, GOLD); L('moon', (1.0, .5, 1.7), (.2, 1.2, 1.0), 9, .5, COOL); L('back', (.7, 2.1, 1.7), (.1, 1.2, 1.1), 14, .5, WARM); L('w', (-.6, 2.4, 1.2), (-.2, 3.6, 1.2), 14, .8, WARM)
    camw(t0, (.03, .34, .87), (.145, .95, .785), .27, fstop=7); camw(3.45, (.03, .36, .88), (.145, .95, .79), .255); camw(4.2, (-.02, .10, .97), (.06, 1.14, .945), .76); camw(t1 - DT, (-.01, .14, .98), (.06, 1.14, .965), .72)


# 3 · his feet, and hers in the doorway beyond: the same
@shot('s03', 5.35, 8.55)
def s03(t0, t1):
    H = home(diya=9, lamp=(-.40, .62, 0), door=96, moon=5, mdir=(184, 24), ev=.35, haze=.03, disc=(-3.2, -30, 7.0, 2.6)); night_sky((.030, .052, .12)); M, C = cf.munna(), cf.churel(); at(M, (.13, .92, .90), (0, 0, 4)); at(C, (-.10, -.12, 1.43), (0, 0, 180))
    M.arm('r', 1, (-.17, .02, -.28), (-.155, -.06, -.48)); M.arm('l', -1, (.17, .02, -.28), (.155, -.06, -.48)); C.arm('r', 1, (-.19, .0, -.32), (-.17, -.06, -.60), bare=.14, bangles=4); C.arm('l', -1, (.19, .0, -.32), (.17, -.06, -.60), bare=.14, bangles=4)
    M.head.expr(t0, look=(0, -20), head=(0, 12, 0), bsad=1); C.head.expr(t0, head=(0, 4, 10), bmad=.4, open=.2)
    L('key', (-.45, 1.75, .75), (.13, .95, .10), 7, .35, GOLD); L('fl', (.8, 1.5, .5), (.1, .9, .1), 3, .5, COOL); L('mk', (.55, .55, .9), (-.1, -.1, .1), 9, .35, PALE); L('rim', (-.5, -1.4, 1.2), (-.1, 0, .3), 36, .6, COOL)
    camw(t0, (.02, 1.95, .92), (.08, .9, .98), .62, fstop=2.6); camw(6.15, (.04, 1.90, .42), (.10, .9, .20), .46, focus=1.0); camw(7.25, (.0, 1.86, .30), (.04, .8, .15), .50, focus=.95); camw(7.75, (-.09, 1.55, .27), (-.02, .4, .16), .50, focus=1.7); camw(t1 - DT, (-.12, 1.30, .25), (-.06, .2, .15), .42, focus=1.45)


# 4 · Maa speaks: "ask Dadi... why does no one in the village talk to you?"
@shot('s04', 8.55, 12.2)
def s04(t0, t1):
    H = home(diya=6, door=96, moon=5, mdir=(188, 30), ev=.3, haze=.03, disc=(1.3, -30, 9.2, 2.7)); night_sky((.030, .052, .12)); C = cf.churel(); at(C, (0, -.14, 1.42), (6, 0, 180)); C.arm('r', 1, (-.19, .0, -.32), (-.17, -.06, -.60), bare=.14, bangles=4)
    C.arm('jamb', -1, (.28, .02, -.04), (.40, -.04, .16), fingers=(.35, -.2, 1), palm=(.2, 1, .1), bare=.12, bangles=4, curl=(30, 30, 34, 40), spread=20)
    C.head.expr(t0, look=(-10, -10), head=(-6, 4, 12), bsad=.3, bmad=.2, smile=.2, squint=.2); C.head.expr(9.9, look=(-10, -10), head=(-6, 4, 12), bsad=.3, bmad=.2, smile=.2, squint=.2); C.head.expr(10.25, look=(14, -12), head=(10, 0, -8), bmad=.6, wide=.3); C.head.expr(11.6, look=(12, -12), head=(8, 2, -12), bsad=.9, wide=.3); C.head.talk(env, LN['maa1']['a'], LN['maa1']['end'], .9, .06)
    breathe(C, t0, t1); L('key', (-.55, .85, 1.85), (0, -.1, 1.58), 5.5, .3, PALE); L('w', (.45, .75, 1.25), (0, -.1, 1.5), 3.5, .35, WARM); L('rim', (.7, -1.1, 2.2), (0, -.1, 1.5), 40, .5, COOL); L('rimb', (-.8, -1.0, 1.7), (0, -.1, 1.5), 26, .5, COOL)
    move(t0, t1, (.10, .72, 1.50), (.02, -.14, 1.55), .50, (.05, .66, 1.53), (.01, -.14, 1.56), .40, 5)


# ================================================================== the village by day
def village(ev=0., sun=(24, 34, 5.2)):
    """The lane outside the hut in full daylight: a mud wall with chalk stumps and dung cakes, a neem's shade."""
    H = hut.build(); [setattr(bpy.data.objects[n], 'visible_shadow', False) for n in ('eave', 'eave_roll')]; hide([H['fog'], H['haze_in'], H['moon_disc']]); hide([o for p in H['prints'] for o in p.children]); core.expo(0, ev)
    ow = mats.pbr_mat('daywall', 'Plaster003', scale=.5, tint=(.92, .66, .44), nk=1.5, var=.25); [setattr(bpy.data.objects[n].data.materials, '__doc__', None) if 0 else bpy.data.objects[n].data.materials.__setitem__(0, ow) for n in ('ow_l', 'ow_r', 'ow_t', 'step')]
    bpy.data.objects['lane'].data.materials[0] = mats.pbr_mat('daylane', 'Ground080', scale=.55, tint=(1.0, .80, .60), nk=.6, var=.2)
    W = mats.pbr_mat('door_day', 'Planks037A', scale=1.3, tint=(.42, .62, .62), nk=1.4, var=.2)
    for o in core.objs('door'):
        if o.type == 'MESH' and o.name.startswith('plank'): o.data.materials[0] = W
    w = core.sc.world; nt = w.node_tree; bg = nt.nodes['Background']; e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.join(core.ROOT, 'assets/bl/hdri/kloofendal_48d_partly_cloudy_puresky.hdr')); nt.links.new(e.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = .55
    H['moon'].data.energy = sun[2]; H['moon'].data.color = (1, .90, .72); H['moon'].obj.rotation_euler = ((90 - sun[1]) * D2R, 0, sun[0] * D2R); return H
def loco(obj, keys, interp='LINEAR'):
    for t, p in keys: K(obj, 'location', t, p, interp)


# 5 · gully cricket: the bowled ball goes in at Munna's side and out at the other, nobody looks (a clue for the second viewing). The kids' shadows fall on the wall; his does not.
def cricket(ev):
    village(ev, (30, 30, 5.4)); up = toy.felt('upla_m', '#6E5236', rough=.95, fuzz=.6, scale=90); vl.upla('upla', (.62, 1.4, .55, 1.7, -.305), up); lf = toy.felt('neem', '#5C7E2E', rough=.6, fuzz=.2); vl.leaves('neem1', (-.75, -1.5, 2.55), (.55, .5, .30), 520, lf); vl.leaves('neem2', (.35, -1.9, 2.75), (.5, .5, .26), 300, lf, seed=3)
    for o in bpy.data.objects:
        if o.name.startswith(('wall_', 'ow_', 'fr_', 'step', 'eave', 'plank', 'batten', 'staple', 'bolt', 'upla')) and o.parent is None and o.type == 'MESH': o.location.x += 1.42
    H_ = bpy.data.objects['door_hinge']; H_.location.x += 1.42; ch = toy.felt('chalk', '#FBF8F0', fuzz=.5, scale=60)
    for i in range(3): cp.rope('stump%d' % i, [(-.76 + .085 * i, -.292, .06), (-.755 + .085 * i, -.292, .72)], .007, ch, 'chalk')
    cp.rope('bail', [(-.78, -.292, .735), (-.57, -.292, .74)], .007, ch, 'chalk'); a, b = cf.kid(0), cf.kid(2); M = cf.munna(); at(a, (-.44, -.85, .90), (0, 0, 48)); at(b, (.56, -.95, .90), (0, 0, -62)); at(M, (.05, -1.02, .90), (0, 0, 4)); noshadow(M)
    for q, f in zip((-1, 1), M.feet): hide(list(f.children)); j = cf.jooti('jt%d' % q, 'munna', q); j.parent = M.root; j.location = (q * .066, .0, -.90); j.rotation_euler = (0, 0, q * .1); j.visible_shadow = False
    return a, b, M
@shot('s05a', 12.2, 14.35)
def s05a(t0, t1):
    a, b, M = cricket(-.10); at(a, (-.50, -.80, .90), (0, 0, 40)); q = a.reach('r', 1, (-.58, -1.03, .62), (-.42, -1.12, .60), fingers=(.6, -.5, -.3), palm=(0, .5, -1), curl=(60, 64, 68, 74)); q2 = a.reach('l', -1, (-.30, -.95, .66), (-.36, -1.12, .66), fingers=(-.5, -.5, -.3), palm=(0, .5, -1), curl=(60, 64, 68, 74))
    bt = vl.bat('bat'); bt.location = (-.38, -1.17, .64); bt.rotation_euler = (.25, -.30, .3); sw = cp.empty('batsw', (-.46, -.90, .70), None, 'bat'); sw.rotation_mode = 'XYZ'; bpy.context.view_layer.update()
    for o in [bt] + [o for o in q + q2 if o.parent == a.root]: cp.parent_keep(o, sw)
    bl = b.reach('l', -1, (.62, -1.10, .98), (.58, -1.16, 1.16), fingers=(-.2, -.1, 1), palm=(-1, 0, 0), curl=(40, 44, 48, 52)); b.reach('r', 1, (.40, -.90, .62), (.42, -1.05, .56), curl=(40, 44, 48, 52)); ps = swing(b, -1, bl)
    M.reach('r', 1, (-.12, -1.10, .64), (.0, -1.26, .72), fingers=(.3, -1, .25), palm=(0, .1, 1), curl=(16, 18, 20, 24), thumb=(10, 10)); M.arm('l', -1, (.17, .02, -.28), (.15, -.06, -.46), curl=(40, 44, 48, 52)); ld = vl.laddoo('ladd'); ld.location = (.015, -1.335, .775)
    ball = cp.blob('ball', (0, 0, 0), (.032, .032, .032), toy.felt('ball', '#C22A20', fuzz=.5), 'ball'); loco(ball, [(t0, (.56, -1.18, 1.20)), (12.7, (.52, -1.20, 1.22))] + [(12.7 + .5 * u, (.52 - .84 * u, -1.20 + .18 * math.sin(math.pi * u), 1.22 - .75 * u + .21 * u * u)) for u in np.linspace(.1, 1, 7)] + [(13.2 + .7 * u, (-.34 + 1.5 * u, -1.20, .70 + 3.4 * u - .5 * u * u)) for u in np.linspace(.1, 1, 9)])
    turn(ps, t0, (0, 0, 0)); turn(ps, 12.6, (22, 0, 0)); turn(ps, 12.78, (-46, 0, 0)); turn(ps, 13.3, (-30, 0, 0)); turn(sw, t0, (0, 0, 0)); turn(sw, 13.0, (0, -16, -8)); turn(sw, 13.2, (0, 34, 22)); turn(sw, 13.5, (0, 58, 34))
    a.head.expr(t0, look=(8, 0), head=(6, 0, 0), smile=.9, wide=.2, open=.1); a.head.expr(13.1, look=(4, -8), head=(6, 6, 0), smile=.8, wide=.4, open=.1); a.head.expr(13.45, look=(20, 14), head=(10, -10, 0), smile=1, wide=.6, open=.55); b.head.expr(t0, look=(-6, 0), head=(0, 0, 0), smile=.8, open=.1); b.head.expr(13.1, look=(-6, -4), head=(0, 4, 0), smile=.8, wide=.4, open=.3); b.head.expr(13.6, look=(10, 24), head=(8, -16, 0), smile=.9, wide=.8, open=.6)
    M.head.expr(t0, look=(10, 0), head=(12, 0, 4), smile=.9, bup=.4); M.head.expr(12.75, look=(20, 2), head=(16, -2, 4), smile=.9, bup=.5); M.head.expr(13.15, look=(-22, -6), head=(-18, 4, -3), smile=.7, bup=.7, wide=.4); M.head.expr(13.75, look=(24, 14), head=(16, -8, 3), smile=.35, bup=.6, wide=.4)
    L('f', (-.6, -4.2, 2.0), (0, -1, .9), 30, 2, (1, .95, .86)); move(t0, t1, (-.05, -4.4, 1.12), (.02, -.9, .82), 1.62, (-.02, -4.1, 1.10), (.03, -.9, .86), 1.46, 8)
@shot('s05b', 14.35, 16.3)
def s05b(t0, t1):
    a, b, M = cricket(-.05); at(M, (0, -1.35, .90), (0, 0, 0)); at(a, (-.62, -.72, .90), (0, 0, 60)); at(b, (.50, -.70, .90), (0, 0, -80)); k = cf.kid(1); at(k, (1.3, -1.75, .90), (0, 0, -90)); k.arm('r', 1, (-.19, -.12, -.24), (-.14, -.26, -.14), fingers=(0, -.3, 1), palm=(1, 0, 0), curl=(50, 54, 58, 64)); k.arm('l', -1, (.19, .10, -.26), (.15, .12, -.12), fingers=(0, 0, 1), palm=(-1, 0, 0), curl=(50, 54, 58, 64))
    for f in (a, b): f.arm('r', 1, (-.17, .02, -.28), (-.15, -.08, -.42)); f.arm('l', -1, (.17, .02, -.28), (.15, -.08, -.42))
    r = M.reach('r', 1, (-.15, -1.42, .64), (-.03, -1.585, .73), fingers=(.3, -1, .25), palm=(0, .1, 1), curl=(16, 18, 20, 24), thumb=(10, 10)); ld = vl.laddoo('ladd'); ld.location = (-.018, -1.665, .785); p = swing(M, 1, r); bpy.context.view_layer.update(); cp.parent_keep(ld, p); M.arm('l', -1, (.17, .02, -.28), (.15, -.06, -.46), curl=(40, 44, 48, 52))
    for i in range(int((t1 - t0) * 12) + 2): t = t0 + i * DT; u = (t - 14.55) / 1.05; K(k.root, 'location', t, (1.3 - 2.6 * u, -1.80, .90 + .035 * abs(math.sin(u * 13))), 'CONSTANT'); K(k.root, 'rotation_euler', t, (.14, .05 * math.sin(u * 13), -math.pi / 2), 'CONSTANT')
    k.head.expr(0, look=(0, 0), head=(0, -4, 0), smile=1, open=.6, wide=.3); a.head.expr(0, look=(0, 0), smile=.9, open=.3); b.head.expr(0, look=(0, 0), smile=.9, open=.3)
    M.head.expr(t0, look=(10, 4), head=(10, -2, 3), smile=.8, bup=.6, wide=.2); M.head.expr(14.8, look=(18, 2), head=(16, 0, 3), smile=.8, bup=.7, wide=.4); M.head.expr(15.25, look=(-22, 0), head=(-20, 0, -3), smile=.2, bup=.7, wide=.4); M.head.expr(15.8, look=(-10, -20), head=(-6, 12, -2), frown=.7, bsad=1, droop=.3); turn(p, t0, (0, 0, 0)); turn(p, 15.3, (0, 0, 0)); turn(p, t1, (22, 0, 0))
    L('f', (.5, -3.4, 1.6), (0, -1.3, 1.0), 12, 1.2, (1, .93, .82)); move(t0, t1, (.06, -2.55, 1.10), (0, -1.35, .98), .74, (.03, -2.45, 1.10), (0, -1.35, 1.0), .60, 4)


# ================================================================== nights with Dadi
# 6 · "Dadi said... everyone is angry with us"
@shot('s06', 16.3, 19.05)
def s06(t0, t1):
    H = home(diya=9, lamp=(.36, .92, .55), ev=.25); M, D = cf.munna(), cf.dadi(); at(D, (.07, 1.36, .98), (5, 0, -8)); at(M, (-.17, .98, .74), (4, 0, 162))
    d = D.reach('r', 1, (-.12, 1.20, .86), (-.10, 1.085, 1.055), fingers=(-.30, -.95, .02), palm=(0, -.05, -1), bare=.05, curl=(22, 24, 28, 32), thumb=(16, 14)); p = swing(D, 1, d); D.arm('l', -1, (.19, .0, -.32), (.12, -.14, -.40), curl=(40, 44, 48, 52)); M.head.expr(0, look=(0, 10), head=(-4, -10, 0))
    turn(p, t0, (0, 0, 0)); [turn(p, t0 + .5 * i, (5 if i % 2 else -4, 0, 0)) for i in range(1, 6)]
    D.head.expr(t0, look=(-14, -12), head=(-12, 6, 5), smile=.35, bsad=.5, squint=.2); D.head.expr(17.0, look=(-14, -12), head=(-12, 6, 5), smile=.3, bsad=.6); D.head.expr(17.45, look=(20, -8), head=(8, 4, 2), bsad=1, frown=.4); D.head.expr(18.5, look=(16, -20), head=(10, 10, 3), bsad=1, frown=.7, droop=.3); D.head.blink(17.25)
    L('key', (.62, .55, 1.0), (.07, 1.3, 1.1), 7, .4, WARM); L('f', (-.8, .4, 1.5), (0, 1.3, 1.1), 6, .6, GOLD); L('m', (-.7, 2.0, 1.7), (0, 1.3, 1.1), 14, .5, COOL); L('w', (.5, 2.3, 1.2), (.3, 3.6, 1.3), 14, .8, WARM); ph = vl.photo('photo', os.path.join(core.ROOT, 'assets/ulte3_portrait.jpg'), .42, .53); ph.rotation_euler = (0, 0, math.pi); ph.location = (.50, 3.69, 1.50); L('pl', (.3, 2.6, 1.9), (.5, 3.7, 1.5), 7, .4, WARM); move(t0, t1, (-.30, .20, 1.24), (.01, 1.25, 1.00), .60, (-.26, .30, 1.24), (.03, 1.25, 1.03), .52, 4.5)


# 7 · two thalis, every night; by morning his is still full
@shot('s07', 19.05, 23.25)
def s07(t0, t1):
    H = home(diya=5, lamp=(.02, 1.36, .012), ev=.65); m = vl._mats(); TD = 21.45; mat_ = mats.pbr_mat('chatai', 'Fabric030', scale=2.2, tint=(.78, .58, .34), nk=2.2); core.box('chatai', (0, 1.30, .004), (1.15, .95, .008), mat_, 'thali', bevel=.004, part=False)
    A1, A0 = vl.thali('ta', True, seed=2), vl.thali('tb', False, seed=5); B1 = vl.thali('tc', True, seed=3); A1.location = A0.location = (-.02, 1.60, .010); B1.location = (.0, 1.10, .010); A1.rotation_euler = A0.rotation_euler = (0, 0, 2.7); show(list(A0.children), 0, False); show(list(A1.children), 0, True); show(list(A1.children), TD, False); show(list(A0.children), TD, True)
    D = cf.dadi(); D.sr = (.050, .044, .040); at(D, (.05, 2.02, .60), (0, 0, 0)); d = D.reach('r', 1, (-.16, 1.62, .30), (-.105, 1.24, .115), fingers=(.45, -.9, -.25), palm=(.2, 0, -1), bare=.06, curl=(26, 28, 32, 38), thumb=(20, 16)); p = swing(D, 1, d); vis = [o for o in d if o.type != 'EMPTY']; show(vis, 0, True); show(vis, 21.1, False); hide(D.parts); hide([D.head.skin] + D.head.eyes + [o for o in D.head.meshes] + list(D.head.pivot.children))
    for t, dx, dy in ((t0, -.34, .20), (19.7, 0, 0), (20.3, 0, 0), (20.9, -.12, .5)): K(p, 'location', t, (-D.sh[0] - dx * 0 + dx, D.sh[1] + dy, D.sh[2] + (.10 if dy else 0)), 'SINE')
    for t, dx, dy in ((t0, -.34, .20), (19.7, 0, 0)): K(B1, 'location', t, (dx * 1., 1.10 + dy, .010 + (.10 if dy else 0)), 'SINE')
    K(B1, 'location', 19.75, (0, 1.10, .010), 'CONSTANT'); hide_l = H['light']; K(hide_l.data, '["base"]', 0, 5, 'LINEAR'); K(hide_l.data, '["base"]', 21.0, 5, 'LINEAR'); K(hide_l.data, '["base"]', TD - DT, .0, 'CONSTANT'); show([H['flame']], TD - DT, False)
    k = L('key', (-.7, .6, 1.3), (0, 1.35, 0), 8, .5, GOLD); r = L('rim', (.8, 2.2, 1.0), (0, 1.35, 0), 7, .5, WARM); s = L('dawn', (-2.0, .35, .85), (.1, 1.35, 0), 0, .25, (1, .72, .42)); s2 = L('dawnf', (.4, .2, 1.7), (0, 1.35, 0), 0, 1.0, PALE)
    for o, a_, b_ in ((k, 8, 0), (r, 7, 0), (s, 0, 85), (s2, 0, 9)): K(o.data, 'energy', 0, a_, 'LINEAR'); K(o.data, 'energy', 21.0, a_, 'LINEAR'); K(o.data, 'energy', TD - DT, a_ * .12, 'CONSTANT'); K(o.data, 'energy', TD, b_ * 1.6, 'SINE'); K(o.data, 'energy', 22.4, b_ * 3.2, 'LINEAR')
    f1 = [cp.blob('fly%d' % i, (0, 0, 0), (.0045, .007, .004), m['wood'], 'thali', segs=8) for i in range(3)]; rs = random.Random(4); show(f1, 0, False); show(f1, 22.0, True)
    for i, o in enumerate(f1): twos(o, 'location', 22.0, t1, lambda t, i=i: (.05 * math.sin(t * 2.3 + i * 2) + .02, 1.10 + .05 * math.cos(t * 3.1 + i), .06 + .03 * abs(math.sin(t * 9 + i * 2))), 1)
    camw(t0, (.02, .62, .92), (0, 1.34, .02), .62, fstop=9); camw(20.8, (.02, .66, .90), (0, 1.33, .02), .58); camw(TD, (.02, .66, .90), (0, 1.33, .02), .58); camw(t1 - DT, (.01, .70, .70), (0, 1.13, .03), .40)


# 8 · "I never felt hungry at all"
@shot('s08', 23.25, 25.55)
def s08(t0, t1):
    H = home(diya=6, lamp=(-.24, .83, .012), ev=.25); M = cf.munna(); at(M, (0, 1.22, .60), (4, 0, 0)); T_ = vl.thali('ta', True, seed=3); T_.location = (.02, .90, .30); T_.rotation_euler = (0, 0, 0); core.box('chauki', (.02, .90, .28), (.62, .36, .035), vl._mats()['wood'], 'thali', bevel=.008, part=False); H['lamp'].location = (-.21, .84, .298)
    r = M.reach('r', 1, (-.21, 1.12, .40), (-.085, 1.075, .485), fingers=(1, -.10, -.02), palm=(0, 1, 0), curl=(16, 18, 20, 24)); M.reach('l', -1, (.21, 1.12, .38), (.095, 1.07, .435), fingers=(-1, -.1, .02), palm=(0, 1, 0), curl=(16, 18, 20, 24)); breathe(M, t0, t1, .003)
    M.head.expr(t0, look=(0, -26), head=(0, 14, 0), bsad=.4, frown=.2); M.head.expr(23.95, look=(0, -26), head=(0, 14, 0), bsad=.4, frown=.2); M.head.expr(24.35, look=(0, 2), head=(0, -2, 7), bup=.9, press=.8, wide=.2); M.head.expr(24.9, look=(0, 0), head=(2, 0, 8), bup=.6, press=.6); M.head.blink(24.2)
    L('key', (-.7, .30, 1.1), (0, 1.2, .8), 12, .45, GOLD); L('m', (.9, .8, 1.4), (0, 1.2, .8), 9, .5, COOL); L('b', (.6, 2.0, 1.3), (0, 1.2, .8), 12, .5, WARM); L('w', (-.4, 2.4, 1.1), (0, 3.6, 1.1), 12, .8, WARM); move(t0, t1, (.10, .12, .92), (0, 1.12, .60), .66, (.06, .22, .90), (0, 1.12, .64), .54, 5)


# 9 · the moon comes out: the pot has a shadow, the lantern has a shadow. He does not. (Nor does she.)
@shot('s09', 25.55, 30.45)
def s09(t0, t1):
    H = home(diya=0, door=100, moon=0, mdir=(2.2, 6.0), ev=.55, haze=.035); hide([H['flame']]); night_sky((.02, .035, .09)); M, D = cf.munna(), cf.dadi(); at(M, (.10, 3.02, .90), (0, 0, 156)); at(D, (.52, 3.05, 1.08), (6, 0, 215)); noshadow(M); noshadow(D)
    hide([o for o in core.objs('door') if not o.name.startswith('fr_')] + core.objs('nimbu')); p = vl.patla('patla', (-.26, 3.06, 0), h=.55); ln = vl.lantern('lantern', (-.03, 3.18, 1.46)); cp.rope('lnr', [(-.03, 3.18, 1.46), (-.03, 3.18, 2.6)], .003, vl._mats()['rope'], 'lantern')
    r = M.reach('r', 1, (.27, 2.98, .80), (.255, 3.08, 1.02), fingers=(.05, .1, 1), palm=(0, 1, 0), curl=(10, 8, 10, 14), spread=16, thumb=(8, 8)); sw = swing(M, 1, r); M.arm('l', -1, (.17, .02, -.28), (.15, -.06, -.46)); D.arm('l', -1, (.19, .0, -.32), (.12, -.10, -.46)); D.arm('r', 1, (-.19, .0, -.32), (-.12, -.10, -.46))
    mo = H['moon'].data; K(mo, 'energy', 0, .0, 'LINEAR'); K(mo, 'energy', 26.0, .0, 'SINE'); K(mo, 'energy', 26.9, 9, 'LINEAR'); mo.angle = .6 * D2R; mo.color = (.72, .83, 1)
    for i, t in enumerate(np.arange(27.6, 30.2, .28)): turn(sw, t, (0, 9 if i % 2 else -9, 0))
    M.head.expr(t0, look=(0, 0), head=(0, 0, 0)); M.head.expr(26.6, look=(0, 0), head=(0, 0, 0), wide=.3); M.head.expr(27.2, look=(-14, 0), head=(-16, 0, 0), wide=.6, bup=.6); M.head.expr(28.6, look=(-14, 0), head=(-16, 0, 0), wide=.7, bup=.6, open=.1); M.head.expr(29.2, look=(-30, 6), head=(-58, -4, 0), wide=1, bsad=.8, open=.22); D.head.expr(0, look=(20, -6), head=(18, 6, 0), bsad=1, frown=.6)
    L('amb', (-1.2, 1.0, 1.9), (0, 3.2, .8), 15, 1.0, COOL); L('rim', (-1.2, 3.2, 1.5), (.1, 3.0, 1.0), 6, .4, PALE); L('f', (1.6, 1.6, .8), (.2, 3.1, .9), 5, .8, WARM)
    camw(t0, (-.86, .80, 1.10), (.06, 3.40, .86), 1.34, fstop=8); camw(27.2, (-.82, .95, 1.10), (.06, 3.40, .86), 1.26); camw(t1 - DT, (-.66, 1.35, 1.12), (.12, 3.40, .92), .98)


# ================================================================== the question
@shot('s10', 30.45, 34.15)
def s10(t0, t1):
    H = home(diya=7, lamp=(-.55, .75, 0), ev=.25); M = cf.munna(); at(M, (0, 1.10, .90), (0, 0, 0)); M.arm('l', -1, (.17, .02, -.28), (.15, -.06, -.46)); M.arm('r', 1, (-.17, .02, -.28), (-.05, -.13, -.10), fingers=(.8, -.05, .3), palm=(0, 1, 0), curl=(18, 20, 24, 28))
    M.head.expr(t0, look=(14, 14), head=(8, -10, 3), bsad=.9, wide=.5); M.head.blink(30.75); M.head.expr(32.0, look=(14, 14), head=(8, -10, 3), bsad=1, wide=.5); M.head.expr(33.2, look=(14, 14), head=(8, -8, 6), bsad=1, wide=.35, frown=.5); M.head.expr(33.9, look=(14, 12), head=(8, -8, 7), bsad=1, wide=.3, frown=.6, press=.3); M.head.talk(env, LN['alive']['a'], LN['alive']['end'], .9); M.tear(33.0, 34.3)
    L('key', (-.55, .45, 1.35), (0, 1.0, 1.05), 7, .35, GOLD); L('m', (.7, .8, 1.5), (0, 1.0, 1.05), 9, .4, COOL); L('b', (.5, 2.0, 1.6), (0, 1.1, 1.0), 12, .4, COOL); L('w', (-.4, 2.4, 1.1), (0, 3.6, 1.1), 8, .8, WARM); move(t0, t1, (.10, .30, 1.13), (.0, 1.05, 1.055), .44, (.07, .40, 1.12), (.0, 1.05, 1.06), .325, 3.2)
@shot('s11', 34.15, 38.25)
def s11(t0, t1):
    H = home(diya=7, lamp=(.5, .75, 0), ev=.25); D = cf.dadi(); at(D, (.05, 1.24, 1.08), (6, 0, -4)); D.arm('r', 1, (-.17, -.10, -.26), (-.05, -.20, -.10), fingers=(.5, -.02, .9), palm=(.2, 1, 0), curl=(30, 32, 36, 42), bare=.05)
    D.head.expr(t0, look=(-14, -16), head=(-10, 4, 3), bsad=1, frown=.6); D.head.blink(34.35, .2); D.head.expr(35.4, look=(-14, -16), head=(-10, 4, 3), bsad=1, frown=.5); D.head.expr(35.9, look=(10, -20), head=(4, 8, 4), bsad=1, frown=.6, droop=.3); D.head.expr(36.7, look=(-14, -14), head=(-10, 4, 6), bsad=1, frown=.6, wide=.2); D.head.expr(37.6, look=(-14, -16), head=(-10, 6, 7), bsad=1, frown=.9, press=.5, blink=.1); D.head.talk(env, LN['alone']['a'], LN['alone']['end'], .9); D.tear(36.2, 37.9); D.tear2(37.0, 38.4)
    L('key', (.58, .55, 1.45), (.05, 1.15, 1.22), 7.5, .35, GOLD); L('m', (-.7, .7, 1.7), (.05, 1.15, 1.22), 6.5, .4, COOL); L('b', (-.4, 2.1, 1.8), (0, 1.2, 1.2), 13, .4, WARM); L('w', (.4, 2.4, 1.1), (0, 3.6, 1.2), 8, .8, WARM); move(t0, t1, (-.10, .42, 1.22), (.05, 1.15, 1.215), .42, (-.07, .50, 1.22), (.05, 1.15, 1.225), .31, 3.2)

# ================================================================== the first night
# 12 · over her shoulder: "then why did you take ten years, Maa?"
@shot('s12', 38.25, 41.4)
def s12(t0, t1):
    H = home(diya=10, lamp=(-.42, .85, 0), door=96, ev=.3, haze=.02); night_sky(); C, M, D = cf.churel(), cf.munna(), cf.dadi(); at(C, (.10, -.14, 1.42), (8, 0, 180)); at(M, (-.02, .98, .90), (0, 0, -4)); at(D, (-.30, 1.46, 1.08), (6, 0, 14))
    C.arm('l', -1, (.19, .0, -.32), (.17, -.06, -.60), bare=.14, bangles=4); C.arm('r', 1, (-.19, .0, -.32), (-.17, -.06, -.60), bare=.14, bangles=4); M.arm('r', 1, (-.17, .02, -.28), (-.15, -.06, -.46)); M.arm('l', -1, (.17, .02, -.28), (.15, -.06, -.46)); D.arm('r', 1, (-.19, .0, -.32), (-.12, -.10, -.46)); D.arm('l', -1, (.19, .0, -.32), (.12, -.10, -.46)); C.head.expr(0, look=(0, -14), head=(0, 16, 6), bsad=1)
    M.head.expr(t0, look=(8, 14), head=(4, -14, 0), bsad=.9, wide=.4); M.head.expr(39.6, look=(8, 14), head=(4, -14, 3), bsad=1, wide=.4); M.head.expr(41.0, look=(8, 14), head=(4, -16, 6), bsad=1, frown=.5, wide=.4); M.head.blink(38.6); M.head.blink(41.1); M.head.talk(env, LN['why10']['a'], LN['why10']['end'], .9); D.head.expr(0, look=(10, -20), head=(10, 14, 0), bsad=1, frown=.8, droop=.4)
    L('key', (.62, .35, 1.75), (-.05, 1.0, 1.0), 13, .35, PALE); L('w', (-.7, .5, .8), (-.05, 1.0, 1.0), 6, .4, WARM); L('b', (.6, 2.3, 1.7), (0, 1.1, 1.0), 14, .5, WARM); L('w2', (.2, 2.4, 1.2), (0, 3.6, 1.2), 14, .8, WARM); L('cr', (.95, -.75, 2.0), (.13, -.1, 1.6), 22, .4, COOL); L('cr2', (-.75, -1.3, 1.9), (.12, -.14, 1.4), 16, .5, COOL)
    camw(t0, (-.22, -.74, 1.62), (.0, .95, .96), .96, fstop=3.2); camw(t1 - DT, (-.19, -.60, 1.58), (-.01, .95, .97), .76)


# 13a · "I came on the very first night..."
@shot('s13a', 41.4, 43.55)
def s13a(t0, t1):
    H = home(diya=6, door=96, moon=5, mdir=(188, 30), ev=.3, haze=.03, disc=(-3.6, -30, 8.6, 2.7)); night_sky((.030, .052, .12)); C = cf.churel(); at(C, (0, -.14, 1.42), (6, 0, 180)); C.arm('r', 1, (-.19, .0, -.32), (-.17, -.06, -.60), bare=.14, bangles=4); C.arm('l', -1, (.19, .0, -.32), (.17, -.06, -.60), bare=.14, bangles=4)
    C.head.expr(t0, look=(-2, -16), head=(-2, 8, 7), bsad=1, frown=.35, squint=.15); C.head.expr(42.6, look=(-2, -16), head=(-2, 8, 7), bsad=1, frown=.35, squint=.15); C.head.expr(43.2, look=(-16, -10), head=(-10, 6, 4), bsad=1, frown=.5, squint=.2); C.head.talk(env, LN['first']['a'], t1, .75, .04); breathe(C, t0, t1)
    L('key', (.55, .85, 1.85), (0, -.1, 1.58), 5.5, .3, PALE); L('w', (-.45, .75, 1.25), (0, -.1, 1.5), 4.5, .35, WARM); L('rim', (.7, -1.1, 2.2), (0, -.1, 1.5), 40, .5, COOL); L('rimb', (-.8, -1.0, 1.7), (0, -.1, 1.5), 26, .5, COOL); move(t0, t1, (-.10, .66, 1.52), (.0, -.14, 1.555), .42, (-.07, .62, 1.53), (.0, -.14, 1.56), .36, 5)


def firstnight(ev, disc):
    """Ten years ago: the same door, Maa as she was, Dadi on her knees with the newborn."""
    H = home(diya=7, lamp=(.30, 1.05, 0), door=96, moon=4, mdir=(184, 26), ev=ev, haze=.045, disc=disc); night_sky((.030, .052, .12)); W, D = cf.maa(), cf.dadi(); at(W, (-.02, .0, 1.42), (3, 0, 180)); at(D, (.02, .80, .86), (7, 0, 0))
    W.arm('r', 1, (-.19, .0, -.32), (-.17, -.08, -.58), bare=.12, bangles=5); W.arm('l', -1, (.19, .0, -.32), (.17, -.08, -.58), bare=.12, bangles=5)
    for q in (1, -1): D.arm('nm%d' % q, q, (-q * .155, -.12, -.26), (-q * .0135, -.235, -.125), fingers=(q * .05, -.10, 1), palm=(q, 0, 0), bare=.05, curl=(4, 4, 5, 6), spread=3, thumb=(6, 4))
    return H, W, D
@shot('s13b', 43.55, 45.95)
def s13b(t0, t1):
    H, W, D = firstnight(.3, (4.6, -30, 11.6, 3.0)); at(D, (-.02, .82, .84), (7, 0, 6)); b = vl.bundle('bundle'); b.location = (.12, .47, .070); b.rotation_euler = (0, 0, 1.35); W.head.expr(0, look=(-4, -26), head=(-2, 22, 5), bsad=1, frown=.35, droop=.2); D.head.expr(0, look=(0, 22), head=(4, -20, 0), bsad=1, frown=.7, open=.12)
    twos(D.root, 'rotation_euler', t0, t1, lambda t: ((7 + 2.2 * math.sin((t - t0) * 5)) * D2R, 0, 6 * D2R))
    L('key', (-.9, -.9, 2.2), (0, .0, 1.4), 34, .5, COOL); L('rim', (.9, -1.0, 1.9), (0, 0, 1.3), 34, .5, COOL); L('w', (.95, 1.35, .75), (0, .75, .8), 9, .35, WARM); L('face', (.6, .9, 1.7), (-.04, -.1, 1.6), 4.5, .3, GOLD); L('b', (.55, .55, .5), (.12, .47, .08), 1.6, .2, WARM); L('w2', (-1.0, 1.0, 1.6), (-2.3, .8, 1.1), 14, .8, WARM)
    move(t0, t1, (1.72, .76, .94), (.0, .47, .86), 1.34, (1.58, .74, .94), (.0, .47, .89), 1.20, 6)


# 14 · "just... one more night"
@shot('s14', 45.95, 48.5)
def s14(t0, t1):
    H, W, D = firstnight(.3, (0, -30, 30, .1)); hide(core.objs('maa')); D.head.expr(t0, look=(-4, 16), head=(-3, -14, 3), bsad=1, frown=.6, wide=.2); D.head.expr(46.7, look=(-4, 16), head=(-3, -14, 3), bsad=1, frown=.6, wide=.3); D.head.expr(47.2, look=(-4, 18), head=(-3, -16, 6), bsad=1, frown=.5, wide=.4); D.head.expr(48.3, look=(-4, 10), head=(-3, -8, 7), bsad=1, frown=1, droop=.3, press=.3); D.head.talk(env, LN['one1']['a'], LN['one1']['end'], .9); D.tear(46.4, 48.2)
    L('key', (-.35, -.25, 1.7), (.02, .75, 1.0), 10, .4, COOL); L('w', (.7, .55, .75), (.02, .75, 1.0), 6, .3, WARM); L('b', (.5, 1.7, 1.5), (0, .8, 1.0), 11, .4, WARM); L('wl', (0, 2.4, 1.2), (0, 3.6, 1.1), 14, .8, WARM); move(t0, t1, (-.12, -.10, 1.20), (.015, .75, .955), .46, (-.09, .0, 1.18), (.015, .75, .97), .37, 3.6)


# 15 · the key image: ten years, a door between them. She turned into this by waiting.
@shot('s15', 48.5, 52.7)
def s15(t0, t1):
    H = home(diya=0, lamp=(-.55, .62, 0), ev=.35, haze=.02); night_sky((.030, .055, .13)); A_, B_ = 49.95, 51.25
    hide([bpy.data.objects[n] for n in ('wall_r', 'ow_r', 'wall_side_r', 'fr_r', 'fr_t', 'roof_in', 'eave', 'eave_roll', 'staple2', 'step', 'rafter0.5', 'rafter1.5', 'matka')] + core.objs('nimbu')); cutm = toy.felt('cutface', '#3A2418', rough=.95, fuzz=.1); core.box('lintel', (0, -.12, DH_ := 1.90), (.86, .32, .36), cutm, 'door', bevel=.01, part=False); bpy.data.objects['wall_t'].hide_render = True; core.box('above', (0, -.14, 2.44), (.86, .28, .72), cutm, 'door', bevel=.01, part=False)
    core.box('roof', (-1.1, 1.0, 2.62), (3.1, 3.4, .10), vl._mats()['wood'], 'door', bevel=.02, part=False); th = core.box('thatch', (-1.1, -.55, 2.52), (3.1, 1.1, .16), H['M']['thatch'], 'door', bevel=.05, part=False); th.rotation_euler = (-.26, 0, 0)
    mo = cp.uv_sphere('bigmoon', 1.0, mats.emit_mat('bm', (.86, .93, 1), 6), 'sky'); mo.visible_shadow = False
    for i in range(int((t1 - t0) * 12) + 2): t = t0 + i * DT; u = ((t - t0) / 1.42) % 1; K(mo, 'location', t, (-24, -7.4 + 3.6 * u, 5.4 + 1.9 * math.sin(math.pi * u)), 'CONSTANT')
    red, rag, wh = cf.mats()['red'], cf.mats()['rag'], cf.mats()['white']; W, C, D = cf.maa(), cf.churel(), cf.dadi(); N = .50
    for f in (W, C): hide([o for o in f.parts if 'saree' in o.name] + [c for ft in f.feet for c in ft.children]); at(f, (0, -.140, N), (-7, 0, 0))
    hide([o for o in D.parts if 'body' in o.name]); at(D, (0, .200, N), (-6, 0, 180)); s1 = vl.seated('w1', W.head, red, '#B8893A', 'maa', N); s2 = vl.seated('w2', C.head, rag, '#6E5228', 'churel', N); s3 = vl.seated('d1', D.head, wh, '#8A2A22', 'dadi', N)
    W.arm('r', 1, (-.19, -.12, -.22), (-.10, -.30, -.17), fingers=(.3, -1, -.3), palm=(0, 0, -1), bare=.10, bangles=5); W.arm('l', -1, (.19, -.12, -.22), (.10, -.30, -.17), fingers=(-.3, -1, -.3), palm=(0, 0, -1), bare=.10, bangles=5)
    C.reach('l', -1, (.20, -.22, .30), (.19, -.075, .47), fingers=(.0, .35, 1), palm=(0, 1, -.2), bare=.12, bangles=4, curl=(12, 12, 14, 18), spread=20)
    for q in (1, -1): D.arm('h%d' % q, q, (-q * .17, -.10, -.24), (-q * .10, -.235, -.235), fingers=(q * .8, -.5, -.1), palm=(0, .2, 1) if 0 else (0, 1, .4), bare=.05, curl=(26, 28, 32, 38))
    b = vl.bundle('bundle'); b.location = (.0, .435, .325); b.rotation_euler = (0, 0, 0); k2, k3 = cf.kid(1), cf.munna()
    hide([o for f in (k2,) for o in f.parts] + [c for ft in k2.feet for c in ft.children]); k2.root.scale = (.72,) * 3; k2.root.location = (.02, .54, .36); k2.root.rotation_euler = (-1.25, 0, 1.2); q2 = sc.gown; kb = sc.field_mesh('kidlump', lambda P: sc.ell(P, (0, 0, 0), (.11, .24, .085)) + sc.crumple(P, .012, 11., 5, 1.), (-.15, -.28, -.12), (.15, .28, .12), .005, cf.mats()['white'], 'kid1', key=('gown', 'kidlump')); kb.location = (.02, .74, .10)
    hide([c for ft in k3.feet for c in ft.children] + k3.parts); at(k3, (.24, .55, .46), (-4, -7, 176)); vl.seated('m1', k3.head, cf.mats()['kurta'], '#8E2A22', 'munna', .46)
    sets = [(core.objs('maa') + core.objs('bundle'), t0, A_), (core.objs('kid1'), A_, B_), (core.objs('munna'), B_, 99), (core.objs('churel'), A_, 99)]; dead = set(o for o in bpy.data.objects if o.hide_render)
    for objs, a, b_ in sets: q = [o for o in objs if o not in dead and o.type != 'EMPTY']; show(q, 0, a <= t0); show(q, a, True); (show(q, b_, False) if b_ < 90 else None)
    W.head.expr(t0, look=(0, 4), head=(0, -6, 0), bsad=1, frown=.4, droop=.3); C.head.expr(A_, look=(0, 0), head=(0, -10, 0), bsad=1, frown=.4, blink=.3); C.head.expr(B_ - DT, look=(0, 0), head=(0, -10, 0), bsad=1, frown=.4, blink=.3); C.head.expr(B_ + .1, look=(0, 0), head=(0, -10, 0), bsad=1, frown=.5, blink=.9); C.head.expr(52.0, head=(26, -8, 0), bsad=1, frown=.5, blink=.9); C.head.expr(t1, head=(30, -8, 0), bsad=1, frown=.5, blink=.9)
    D.head.expr(t0, look=(0, -24), head=(0, 16, 0), bsad=.8, smile=.3); D.head.expr(A_, look=(0, -20), head=(0, 12, 0), bsad=.9); D.head.expr(B_, look=(0, -10), head=(0, 4, 0), bsad=1, frown=.5, droop=.4); D.head.expr(52.2, look=(0, -10), head=(0, 6, 0), bsad=1, frown=.6, blink=.7); k2.head.expr(0, blink=1, smile=.2); k3.head.expr(0, blink=1, head=(-6, 10, -14))
    r = vl.rain('rain', box=(-1.6, 1.0, -2.6, -.40, 0, 2.7), n=1500); vl.rain_at(r, t0, A_); show([r], 0, True); show([r], A_, False)
    pd = cp.blob('puddle', (.1, -.95, .0), (.9, .42, .006), cp.glossy('puddle', '#0C1420', .04, 1.), 'rain', segs=64)
    ph = vl.photo('photo', os.path.join(core.ROOT, 'assets/ulte3_portrait.jpg'), .34, .43); ph.rotation_euler = (0, 0, -math.pi / 2); ph.location = (-2.29, .78, 1.40); H['lamp'].location = (.30, .74, 0); H['light'].data['base'] = 2.6
    mk = L('moonk', (1.2, -1.9, 2.0), (0, -.25, .45), 46, .5, COOL); L('mr', (-1.4, -1.3, 1.5), (0, -.2, .45), 40, .5, COOL); L('mf', (1.0, -1.0, .8), (0, -.2, .5), 5, .4, PALE); wk = L('wk', (1.3, 1.5, 1.0), (0, .35, .4), 12, .5, WARM); L('wr', (-1.2, 1.3, 1.1), (0, .3, .5), 12, .5, WARM); L('room', (-1.2, 1.0, 1.9), (-2.4, .9, 1.2), 16, .8, WARM)
    for t, k in ((t0, 1), (A_ - .17, .25), (A_, 1.0), (B_ - .17, .25), (B_, 1.0)): K(mk.data, 'energy', t, 46 * k, 'LINEAR'); K(wk.data, 'energy', t, 12 * k, 'LINEAR')
    move(t0, t1, (2.9, .08, .84), (0, .08, .66), 1.50, (2.6, .08, .80), (0, .08, .62), 1.30, 8, interp='LINEAR')


# ================================================================== how did it open today?
@shot('s16', 52.7, 54.9)
def s16(t0, t1):
    H = home(diya=8, lamp=(.72, .52, 0), moon=5, mdir=(8, 18), ev=.45, haze=.03); hide(core.objs('nimbu')); b = H['bolt']; K(b, 'location', t0, (0, 0, 0), 'SINE'); K(b, 'location', 53.35, (0, 0, 0), 'SINE'); K(b, 'location', 53.75, (-.05, 0, 0), 'LINEAR'); K(b, 'location', 53.95, (-.045, 0, 0), 'SINE'); K(b, 'location', 54.4, (-.145, 0, 0), 'CONSTANT')
    d = H['door']; turn(d, 54.4, (0, 0, 0)); turn(d, t1, (0, 0, 9)); L('key', (.95, .75, 1.55), (.36, .08, 1.12), 11, .25, GOLD); L('r', (-.4, .5, 1.5), (.36, .08, 1.12), 7, .3, COOL); L('out', (.2, -.9, 1.5), (.3, 0, 1.1), 30, .4, COOL); move(t0, t1, (.62, .62, 1.24), (.35, .08, 1.10), .36, (.56, .54, 1.21), (.33, .08, 1.10), .27, 5)


# 17 · Maa only looked: down, at Dadi's feet
@shot('s17', 54.9, 58.05)
def s17(t0, t1):
    H = home(diya=6, door=96, moon=5, mdir=(188, 30), ev=.3, haze=.03, disc=(3.4, -30, 8.4, 2.7)); night_sky((.030, .052, .12)); C = cf.churel(); at(C, (0, -.14, 1.42), (6, 0, 180)); C.arm('r', 1, (-.19, .0, -.32), (-.17, -.06, -.60), bare=.14, bangles=4); C.arm('l', -1, (.19, .0, -.32), (.17, -.06, -.60), bare=.14, bangles=4)
    C.head.expr(t0, look=(0, 0), head=(0, 2, 0), bsad=.7, squint=.1); C.head.expr(55.7, look=(0, 0), head=(0, 2, 0), bsad=.7, squint=.1); C.head.expr(56.5, look=(12, -30), head=(8, 10, -4), bsad=.9, squint=.1); C.head.expr(57.2, look=(12, -34), head=(10, 20, -6), bsad=1, frown=.2); C.head.expr(t1, look=(12, -34), head=(10, 22, -6), bsad=1, frown=.2); C.head.blink(55.4); breathe(C, t0, t1)
    L('key', (-.55, .85, 1.85), (0, -.1, 1.58), 5.5, .3, PALE); L('w', (.45, .75, 1.25), (0, -.1, 1.5), 4.5, .35, WARM); L('rim', (.7, -1.1, 2.2), (0, -.1, 1.5), 40, .5, COOL); L('rimb', (-.8, -1.0, 1.7), (0, -.1, 1.5), 26, .5, COOL); move(t0, t1, (.04, .70, 1.50), (.0, -.14, 1.555), .42, (.03, .62, 1.50), (.0, -.14, 1.55), .34, 5)


# 18 · Dadi's feet
@shot('s18', 58.05, 59.85)
def s18(t0, t1):
    H = home(diya=7, lamp=(-.36, .82, 0), ev=.3); D = cf.dadi(); at(D, (0, 1.20, 1.225), (0, 0, 0)); TW = (0, 25, 55, 90, 125, 155, 180); F = cf.dadi_feet('dtw', TW, shin=.30); T = [t0, 58.42, 58.50, 58.62, 58.92, 59.00, 59.12]
    for i, a in enumerate(TW):
        for j, e in enumerate(F[a]):
            e.location = ((-.075, .075)[j], 1.18, 0); q = [c for c in e.children]; tj = T[i] + (DT * 1 if j else 0) * (i > 0); show(q, 0, i == 0); show(q, tj, True); (show(q, T[i + 1] + (DT if j else 0), False) if i < 6 else None)
    for t, z in ((t0, 0), (58.40, 0), (58.46, .010), (58.66, 0), (58.90, 0), (58.96, .012), (59.16, 0)): K(D.root, 'location', t, (0, 1.20, 1.225 + z), 'CONSTANT')
    L('key', (-.62, .62, .62), (0, 1.15, .06), 6, .25, GOLD); L('m', (.7, .8, .6), (0, 1.15, .06), 5, .3, PALE); L('b', (.4, 2.0, .7), (0, 1.2, .1), 10, .4, COOL); camw(t0, (.38, .50, .32), (.02, 1.16, .075), .56, fstop=7); camw(58.4, (.39, .52, .31), (.02, 1.16, .075), .55); camw(59.2, (.42, .58, .28), (.02, 1.17, .075), .49); camw(t1 - DT, (.43, .62, .27), (.0, 1.18, .075), .41)


# ================================================================== her breath held the latch
@shot('s19a', 59.85, 62.2)
def s19a(t0, t1):
    H = home(diya=0, ev=.35, haze=.03); c = vl.charpai('charpai'); c.location = (0, 2.0, 0); D = cf.dadi(); hide([o for o in D.parts if 'body' in o.name]); at(D, (0, 2.42, .52), (-72, 0, 0)); D.head.expr(0, blink=1, bsad=.3, smile=.18, head=(-16, 0, 0)); qm = sc.cloth('quilt', '#8A3A34'); q = vl.quilt('quilt', qm, 'charpai', L=1.42, W=.84); q.location = (0, 1.76, .47); pl = core.box('pillow', (0, 2.62, .465), (.44, .28, .09), toy.felt('pillow', '#D8CDB8', fuzz=.4), 'charpai', bevel=.04, part=False)
    twos(q, 'scale', t0, t1, lambda t: (1, 1, 1 + .075 * max(0, math.sin((t - t0) * 2 * math.pi / 1.05)) * (1 if t < t0 + 1.05 else 0)))
    s = core.box('stool', (-.62, 2.42, .42), (.24, .24, .03), vl._mats()['wood'], 'charpai', bevel=.006, part=False); [core.rod('st%d%d' % (a, b), (-.62 + a * .09, 2.42 + b * .09, 0), (-.62 + a * .09, 2.42 + b * .09, .42), .012, vl._mats()['wood'], 'charpai', segs=10) for a in (-1, 1) for b in (-1, 1)]; H['lamp'].location = (-.62, 2.42, .436); TX = 61.25
    li = H['light'].data; K(li, '["base"]', 0, 4.2, 'LINEAR'); K(li, '["base"]', 60.7, 4.2, 'LINEAR'); K(li, '["base"]', 61.0, 1.6, 'LINEAR'); K(li, '["base"]', 61.1, 3.0, 'LINEAR'); K(li, '["base"]', TX, 0, 'CONSTANT'); f = H['flame']
    for t, z in ((0, 1.6), (60.7, 1.6), (61.0, .7), (61.1, 1.2), (TX - DT, .35)): K(f, 'scale', t, (1.4 * min(1, z + .3), 1.4 * min(1, z + .3), z * 1.2), 'LINEAR')
    show([f], 0, True); show([f], TX, False); sm = bpy.data.materials.new('smoke'); sm.use_nodes = True; bs = sm.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (.8, .85, .95, 1); bs.inputs['Alpha'].default_value = .16; bs.inputs['Emission Color'].default_value = (.5, .6, .8, 1); bs.inputs['Emission Strength'].default_value = .25
    for i in range(int((t1 - TX) * 6) + 1):
        h = .10 + .055 * i; z = np.linspace(0, h, 24); P = np.stack([-.57 + .016 * np.sin(z * 34 - i * .9) * z / .1, 2.42 + .010 * np.cos(z * 27 - i), .50 + z], 1); o = sc.tubes('smk%d' % i, [(P, .0010 + .0045 * z)], sm, 'smoke', segs=8); o.visible_shadow = False; show([o], 0, False); show([o], TX + i / 6, True); show([o], TX + (i + 1) / 6, False)
    w = L('warm', (-.75, 2.1, .95), (0, 2.4, .6), 5, .2, WARM); K(w.data, 'energy', 0, 5, 'LINEAR'); K(w.data, 'energy', 60.7, 5, 'LINEAR'); K(w.data, 'energy', TX, .3, 'CONSTANT'); L('m', (.95, 1.5, 1.6), (0, 2.3, .6), 13, .4, COOL); L('b', (.5, 3.3, 1.4), (0, 2.3, .6), 9, .5, COOL); L('wl', (-.2, 2.8, 1.8), (0, 3.7, 1.0), 6, .8, COOL)
    L('face', (-.5, 1.75, 1.35), (0, 2.5, .62), 4, .3, PALE); move(t0, t1, (-1.05, 1.62, 1.16), (-.22, 2.44, .56), .74, (-1.0, 1.72, 1.10), (-.24, 2.46, .57), .64, 6)
@shot('s19b', 62.2, 64.1)
def s19b(t0, t1):
    H = home(diya=0, moon=0, door=96, ev=.35, haze=.03); hide([H['flame']]); c = vl.charpai('charpai'); c.location = (.06, 2.55, 0); B = cf.dadi(); hide([o for o in B.parts if 'body' in o.name]); at(B, (.06, 2.97, .52), (-66, 0, 0)); B.head.expr(0, blink=1, bsad=.3, smile=.18, head=(-8, 0, 0)); q = vl.quilt('quilt', sc.cloth('quilt', '#8A3A34'), 'charpai', L=1.42, W=.84); q.location = (.06, 2.31, .47); core.box('pillow', (.06, 3.17, .465), (.44, .28, .09), toy.felt('pillow', '#D8CDB8', fuzz=.4), 'charpai', bevel=.04, part=False)
    D, M = cf.dadi(), cf.munna(); at(D, (-.21, 1.60, 1.08), (6, 0, 6)); at(M, (.34, 1.50, .90), (0, 0, -14)); D.arm('r', 1, (-.19, .0, -.32), (-.12, -.12, -.46)); D.arm('l', -1, (.19, .0, -.32), (.12, -.12, -.46)); M.arm('r', 1, (-.17, .02, -.28), (-.15, -.06, -.46)); M.arm('l', -1, (.17, .02, -.28), (.15, -.06, -.46))
    D.head.expr(t0, look=(22, -8), head=(22, 6, 0), bsad=.9, smile=.1); D.head.expr(62.8, look=(22, -8), head=(22, 6, 0), bsad=.9, smile=.1); D.head.expr(63.4, look=(18, -10), head=(20, 8, 6), bsad=.9, smile=.6, squint=.2); D.head.blink(63.1); M.head.expr(t0, look=(-24, 14), head=(-20, -10, 0), bsad=1, wide=.4); M.head.expr(63.6, look=(-24, 14), head=(-22, -10, -5), bsad=1, frown=.4, wide=.3)
    L('key', (-.6, .5, 1.7), (0, 1.6, 1.0), 12, .4, PALE); L('w', (.8, .8, 1.0), (0, 1.6, 1.0), 8, .4, GOLD); L('bed', (.9, 2.4, 1.7), (.16, 2.8, .5), 14, .4, PALE); L('b', (-.7, 2.6, 1.8), (0, 1.7, 1.1), 14, .5, COOL); L('wl', (.2, 2.9, 1.8), (.1, 3.7, 1.2), 7, .8, COOL); L('fk', (-.1, .5, 1.3), (0, 1.6, 1.1), 6, .5, GOLD); move(t0, t1, (.05, .10, 1.66), (.07, 1.75, .86), 1.04, (.06, .18, 1.68), (.07, 1.75, .88), .94, 9)


# 20 · he takes both their hands; hers turns warm
@shot('s20', 64.1, 67.4)
def s20(t0, t1):
    H = home(diya=8, lamp=(.0, 1.75, 0), door=96, ev=.35, haze=.03); M, D, C, W = cf.munna(), cf.dadi(), cf.churel(), cf.maa(); X = 1.10; TC = 65.95
    at(M, (0, X, .90), (0, 0, 0)); at(D, (.33, X + .02, 1.08), (4, 0, 0)); at(C, (-.34, X + .02, 1.42), (3, 0, 0)); at(W, (-.34, X + .02, 1.42), (3, 0, 0))
    l = M.reach('l', -1, (.135, X + .02, .665), (.150, X - .085, .555), fingers=(.32, -.45, -.85), palm=(.5, .9, -.2), curl=(40, 46, 50, 56), thumb=(40, 30)); D.reach('r', 1, (.24, X, .74), (.205, X - .10, .575), fingers=(-.25, -.10, -1), palm=(-.6, -1, 0) if 0 else (-.7, .7, 0), bare=.05, curl=(34, 38, 42, 48), thumb=(24, 20)); D.arm('l', -1, (.19, .0, -.32), (.16, -.10, -.50))
    r = M.reach('r', 1, (-.135, X + .02, .665), (-.150, X - .085, .555), fingers=(-.32, -.45, -.85), palm=(-.5, .9, -.2), curl=(40, 46, 50, 56), thumb=(40, 30)); p = swing(M, 1, r)
    cl = C.reach('l', -1, (-.215, X, .92), (-.215, X - .10, .600), fingers=(.22, -.10, -1), palm=(.7, .7, 0), bare=.14, bangles=4, curl=(24, 26, 30, 36), thumb=(18, 14)); wl = W.reach('l', -1, (-.215, X, .92), (-.215, X - .10, .600), fingers=(.22, -.10, -1), palm=(.7, .7, 0), bare=.14, bangles=5, curl=(34, 38, 42, 48), thumb=(24, 20))
    turn(p, t0, (0, 0, 0)); K(p, 'rotation_euler', t0, (-22 * D2R, 0, 16 * D2R), 'SINE'); K(p, 'rotation_euler', 65.0, (-22 * D2R, 0, 16 * D2R), 'SINE'); K(p, 'rotation_euler', 65.55, (0, 0, 0), 'CONSTANT'); dead = set(o for o in bpy.data.objects if o.hide_render); cq = [o for o in core.objs('churel') if o.type != 'EMPTY' and o not in dead]; wq = [o for o in core.objs('maa') if o.type != 'EMPTY' and o not in dead]
    show(cq, 0, True); show(wq, 0, False)
    for i, on in enumerate((1, 0, 1, 1)): show(wq, TC + i * DT * 2, bool(on)); show(cq, TC + i * DT * 2, not on)
    M.head.expr(0, look=(0, -8), head=(0, 6, 0), bsad=.8); g = L('glow', (-.20, X - .45, .62), (-.2, X, .55), 0, .2, (1, .72, .42)); K(g.data, 'energy', 0, 0, 'LINEAR'); K(g.data, 'energy', TC - .1, 0, 'LINEAR'); K(g.data, 'energy', TC + .3, 2.6, 'SINE'); K(g.data, 'energy', t1, .9, 'LINEAR')
    L('key', (.5, .15, 1.1), (0, X, .6), 9, .35, GOLD); L('m', (-.8, .4, 1.2), (-.1, X, .6), 9, .35, COOL); L('b', (0, 2.1, 1.3), (0, X, .7), 12, .5, WARM); L('w', (0, 2.4, .9), (0, 3.6, .8), 14, .8, WARM); camw(t0, (.10, .15, .70), (.06, X - .08, .60), .62, fstop=5); camw(65.0, (.04, .17, .69), (.02, X - .08, .60), .60); camw(t1 - DT, (-.10, .30, .66), (-.10, X - .08, .575), .44)


# 21 · out into the moon, hand in hand
@shot('s21', 67.4, 69.35)
def s21(t0, t1):
    H = home(diya=5, lamp=(.36, .35, 0), door=96, moon=4, mdir=(182, 28), ev=.35, haze=.045, disc=(.5, -30, 8.2, 4.6)); night_sky((.030, .055, .13)); hide(core.objs('nimbu')); W, M, D = cf.maa(), cf.munna(), cf.dadi(); F = cf.dadi_feet('dtw', (180,), shin=.24)[180]
    G = [(W, -.27, 1.42, 0.), (M, .02, .90, .5), (D, .30, 1.10, .25)]; y0, y1 = -.95, -1.75
    W.arm('l', -1, (.17, .0, -.34), (.17, -.02, -.66), bare=.14, bangles=5); W.arm('r', 1, (-.18, .0, -.32), (-.17, -.02, -.62), bare=.14, bangles=5); M.arm('r', 1, (-.16, .0, -.20), (-.155, -.02, -.10), fingers=(-.3, 0, 1)); M.arm('l', -1, (.16, .0, -.20), (.16, -.02, -.16), fingers=(.3, 0, 1)); D.arm('r', 1, (-.16, .0, -.26), (-.145, -.02, -.38)); D.arm('l', -1, (.18, .0, -.30), (.16, -.02, -.50))
    for f, x, z, ph in G:
        ft = f.feet or F
        for i in range(int((t1 - t0) * 12) + 2):
            if i % 2: continue
            t = t0 + i * DT; u = (t - t0) / (t1 - t0); s_ = (t - t0) * 1.35 + ph; y = y0 + (y1 - y0) * u; K(f.root, 'location', t, (x, y, z + .012 * abs(math.sin(math.pi * s_))), 'CONSTANT'); K(f.root, 'rotation_euler', t, (.05, .035 * math.sin(math.pi * s_), 0), 'CONSTANT')
            for j, e in enumerate(ft):
                c = (s_ + j) % 2; lift = max(0, math.sin(math.pi * c)) * .035; dy = -.07 * math.cos(math.pi * c)
                if f is D: K(e, 'location', t, (x + (-.075, .075)[j], y + dy, lift), 'CONSTANT')
                else: K(e, 'location', t, ((-1, 1)[j] * .066, dy, -z + lift), 'CONSTANT')
        f.head.expr(0, look=(0, 6), head=((10, 4, 0) if f is W else (-8, 4, 0) if f is D else (0, -10, 0)))
    L('rimL', (-1.3, -3.2, 2.2), (0, -1.2, 1.0), 60, .6, COOL); L('rimR', (1.3, -3.2, 2.0), (0, -1.2, 1.0), 60, .6, COOL); L('w', (.2, 1.0, 1.4), (0, -1.0, .8), 11, .5, WARM); L('feet', (.0, .6, .5), (0, -1.1, .1), 5, .4, WARM); move(t0, t1, (.04, 1.9, .78), (.02, -.9, .92), 1.62, (.03, 1.55, .74), (.02, -1.2, .92), 1.56, 9)


# ================================================================== morning
def morning(t0, door=0, yaw=0, lit=True, cell=.0055):
    """The lane at sunrise: three trails that point into the door (yaw 180: out of it)."""
    H = village(.05, (-62, 13, 6.0)); H['moon'].data.color = (1, .66, .38); H['door'].rotation_euler = (0, 0, door * D2R); sand = sc.painted(mats.pbr_mat('sandp', 'Ground080', scale=1.4, tint=(1.0, .78, .58), nk=.35, var=.1)); bpy.data.objects['lane'].location.z -= .03; bpy.data.objects['step'].location.z += .01
    T = [(.185, vl.trail(-.27, -.62, -4.4, .34, .13, yaw, seed=2)), (.150, vl.trail(.02, -.60, -4.4, .27, .115, yaw, seed=5)), (.190, vl.trail(.30, -.66, -4.4, .30, .14, yaw, seed=8))]; vl.Prints('sand', sand, (-1.5, 1.5, -5.2, -.36), T, depth=.020, cell=cell)
    if lit: L('in', (.2, 1.4, 1.9), (0, 3.6, .9), 60, .6, WARM); L('in2', (.6, .5, 1.6), (-.3, .3, .9), 8, .4, WARM)
    return H
@shot('s22', 69.35, 72.1)
def s22(t0, t1):
    H = morning(t0, 62); a, b, c = cf.kid(0), cf.kid(1), cf.kid(2); at(a, (-.66, -3.55, .90), (0, 0, 62)); at(b, (.66, -3.42, .90), (0, 0, -64)); at(c, (.72, -2.85, .90), (0, 0, -70))
    for f in (a, b, c): f.arm('r', 1, (-.17, .02, -.28), (-.15, -.08, -.44)); f.arm('l', -1, (.17, .02, -.28), (.15, -.08, -.44)); f.head.expr(0, look=(0, -26), head=(0, 22, 0), wide=.5, bup=.5, open=.15)
    dh = sc.cloth('dhoti', '#E2D6BE'); 
    L('f', (.4, -6, 2.5), (0, -2.5, .2), 40, 2, (.75, .84, 1)); camw(t0, (.02, -5.2, 1.55), (0, -3.3, .52), 1.70, fstop=9); camw(70.7, (.02, -5.0, 1.45), (0, -3.1, .34), 1.42); camw(t1 - DT, (.02, -4.7, 1.25), (0, -3.0, .10), 1.16)
@shot('s23', 72.1, 77.5)
def s23(t0, t1):
    H = morning(t0, 62); d = H['door']; turn(d, t0, (0, 0, 62)); turn(d, 74.9, (0, 0, 62)); turn(d, 75.9, (0, 0, 14)); turn(d, 76.15, (0, 0, 0))
    L('f', (.5, -5, 2.2), (0, -1.5, .4), 34, 2, (.75, .84, 1)); camw(t0, (.08, -4.15, .62), (.02, -3.1, .02), .80, fstop=6); camw(74.6, (.03, -3.6, .60), (.02, -1.0, .62), 1.42, fstop=9); camw(t1 - DT, (.02, -3.75, .66), (.02, -.6, .80), 1.62)


# exactly a year later: the same walk up the same sand, but the toes point OUT of the door; and somebody is standing in the dark behind it
@shot('s24', 77.5, 84.5)
def s24(t0, t1):
    H = morning(t0, 86, yaw=180, lit=False, cell=.0034); H['moon'].data.color = (.60, .72, 1); H['moon'].data.energy = 4.2; H['moon'].obj.rotation_euler = (68 * D2R, 0, -78 * D2R); core.sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .16; core.expo(0, .45)
    C = cf.churel(); at(C, (.15, .42, 1.40), (4, 0, -4)); hide(C.feet); C.arm('r', 1, (-.17, .02, -.30), (-.15, -.06, -.52), bare=.07, bangles=3); C.arm('l', -1, (.17, .02, -.30), (.15, -.06, -.52), bare=.07, bangles=3)
    C.head.expr(t0, blink=1, head=(0, 14, 0), open=.1); C.head.expr(81.0, blink=1, head=(0, 14, 0), open=.1); C.head.expr(81.25, wide=.9, look=(0, -4), head=(0, 4, 0), bmad=.7, open=.15, smile=.3); C.head.expr(82.7, wide=.9, look=(0, -4), head=(0, 2, 0), bmad=.7, open=.15, smile=.3); C.head.expr(82.95, wide=1, look=(0, -4), head=(0, 2, 17), bmad=1, open=.45, smile=.5); C.head.expr(t1, wide=1, look=(0, -4), head=(0, 2, 18), bmad=1, open=.45, smile=.5)
    o = toy.area('face', (.30, -.25, 1.15), (.15, .40, 1.50), .55, size=.25, col=(.62, .76, 1)); o.data.volume_factor = 0
    K(o.data, 'energy', 80.9, 0, 'SINE'); K(o.data, 'energy', 81.5, 1.1, 'SINE')
    camw(t0, (.05, -3.22, 1.30), (.03, -2.72, .0), .66, fstop=11); camw(79.5, (.05, -3.16, 1.25), (.03, -2.60, .0), .62, fstop=11); camw(80.95, (.04, -3.4, .92), (.06, -.4, 1.00), 1.28, fstop=9); camw(t1 - DT, (.08, -2.7, 1.16), (.12, .3, 1.17), .80)


# the living Maa, for the photo on the wall -> assets/ulte3_portrait.jpg
@shot('portrait', 90, 91)
def portrait(t0, t1):
    W = cf.maa(); W.head.expr(0, look=(4, 0), head=(5, 0, 3), smile=.35, bup=.2, press=.9, squint=.2); L('k', (-.6, -1.2, .7), (0, 0, .12), 34, .6, (1, .90, .76)); L('f', (.8, -1, .2), (0, 0, .1), 6, .8, WARM); w = bpy.data.worlds.new('w'); w.use_nodes = True; S.world = w; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.16, .09, .05, 1)
    camw(0, (0, -1.2, .15), (0, 0, .085), .36, fstop=9); S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 660, 830, 100; cam.data.sensor_width = 36; S.frame_set(1); S.render.filepath = os.path.join(core.ROOT, 'assets/ulte3_portrait.jpg'); bpy.ops.render.render(write_still=True); sys.exit(0)


# ================================================================== the runner
name = A.get('shot')
if not name: T_ = float(A.get('stills', A.get('at', '0')).split(',')[0]); name = next(k for k, (a, b, f) in SHOTS.items() if a - 1e-6 <= T_ < b)
t0_, t1_, fn = SHOTS[name]; S = core.setup(END, spp=int(A.get('spp', 20))); toy.sc = S; cam = core.Cam(lens=50, fstop=4); S.eevee.shadow_pool_size = '1024' if hasattr(S.eevee, 'shadow_pool_size') else None
for k_, v_ in (('volumetric_tile_size', '8'), ('volumetric_samples', 48), ('shadow_ray_count', 1), ('shadow_step_count', 6)): setattr(S.eevee, k_, v_)      # half the time at 32 samples, no visible loss
import time; _t = time.time(); fn(t0_, t1_); [setattr(o, 'visible_shadow', False) for c in GHOSTS for o in core.objs(c)]; print('BUILT %s %.1fs' % (name, time.time() - _t), flush=True)
if 'mid' in A: A['stills'] = ','.join('%.2f' % (t0_ + (t1_ - t0_) * float(q)) for q in A['mid'].split('/'))
if 'render' in A: A['frames'] = '%.4f:%.4f' % (t0_, t1_ - DT)
core.run('out/ulte3_plates', END, cam)
