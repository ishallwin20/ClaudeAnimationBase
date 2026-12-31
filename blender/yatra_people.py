# yatra_people.py: the people of a yatra, frozen once into out/vd_bl/people.blend (meshes only): pilgrims from the rigged GLBs in ten walking phases, praying,
# cheering; the goddess as a figure (she is lit by her material, no face) walking, looking back, drawing a bow, seated, striking, blessing.
#   blender -b --factory-startup -P blender/yatra_people.py            then: yatra.people() in the scene
import os, sys, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector as V, Quaternion
from rk import core, mats, people as PP
core.setup(1); R = math.radians; ss = lambda q: (lambda q: q * q * (3 - 2 * q))(min(1., max(0., q)))
RED = mats.principled('band', (.62, .015, .02), .7)
def base(p, lean=3.):
    p.at((0, 0, 0)); p.begin(); p.k = p.pos('Head').z / 1.45; return p
def arms(p, L, Rr):
    for sd, sg, a in (('Left', 1, L), ('Right', -1, Rr)):
        s = p.pos(sd + 'Arm'); k = p.k; tg, po, fi, pa, cu = a; p.arm(sd, s + V((sg * tg[0], tg[1], tg[2])) * k, s + V((sg * po[0], po[1], po[2])) * k, V((sg * fi[0], fi[1], fi[2])), V((sg * pa[0], pa[1], pa[2])), cu, thumb=.1)
def hang(q): return ((.10, -.04 - .17 * q, -.53 + .03 * abs(q)), (.45, .6, -.2), (0, -.2 - .25 * q, -1), (-1, 0, 0), .35)
PRAY = ((-.155, -.24, -.10), (.45, -.1, -.8), (-.12, -.25, 1), (-1, 0, 0), .06); UP = ((.12, -.10, .50), (.8, -.1, .2), (0, 0, 1), (0, -1, 0), .15); FIST = ((.10, -.16, .48), (.8, -.2, .1), (0, -.1, 1), (-1, -.2, 0), 1.2)
def legs(p, F):
    for sd, sg in (('Left', 1), ('Right', -1)):
        x, y, z, up = F[sd]; k = p.k; an = p.L0[sd]; p.leg(sd, V((sg * x * k, y * k, an + z * k + .06 * k * math.sin(R(up)))), V((sg * .12, -1.4, .5)), toe=V((sg * .02, -.13, -.055 - .10 * math.sin(R(up)))))
def walk(p, ph, stride=.27, lean=5., L=None, Rr=None, head=0.):
    base(p); F = {}
    for sd, o in (('Left', 0.), ('Right', .5)):
        u = (ph + o) % 1.
        if u < .6: q = u / .6; F[sd] = (.085, -stride * (1 - 2 * q) * 1.2, 0., 34 * ss((q - .62) / .38))
        else: q = (u - .6) / .4; F[sd] = (.085, stride * 1.2 - 2.4 * stride * ss(q), .085 * math.sin(math.pi * q), 34 * (1 - ss(q / .7)))
    p.hips(p.pos('Hips') + V((0, 0, .014 * math.cos(4 * math.pi * ph) - .040)) * p.k); p.turn('Spine', V((1, 0, 0)), R(lean)); sw = math.sin(2 * math.pi * (ph + .07)); p.turn('Spine1', V((0, 0, 1)), R(5 * sw))
    if head: p.turn('Neck', V((0, 0, 1)), R(head * .4)); p.turn('Head', V((0, 0, 1)), R(head * .6))
    legs(p, F); arms(p, L or hang(-sw), Rr or hang(sw)); p.apply()
def stand(p, L, Rr, nod=0., turn=0., lean=0., twist=0., feet=None, drop=0.):
    base(p); p.hips(p.pos('Hips') + V((0, 0, -.012 - drop)) * p.k); p.turn('Spine', V((1, 0, 0)), R(lean)); p.turn('Spine1', V((0, 0, 1)), R(twist)); p.turn('Neck', V((1, 0, 0)), R(nod * .5)); p.turn('Head', V((1, 0, 0)), R(nod * .5)); p.turn('Neck', V((0, 0, 1)), R(turn * .45)); p.turn('Head', V((0, 0, 1)), R(turn * .55))
    legs(p, feet or {'Left': (.09, 0, 0, 0), 'Right': (.09, 0, 0, 0)}); arms(p, L, Rr); p.apply()
def tris(p): return sum(len(o.data.polygons) for o in p.objs())
KEEP = []
def snap(p, name, target):
    bpy.context.view_layer.update(); n = tris(p); o = PP.freeze([x for x in p.objs()], name, 'out', decimate=min(1., target / n), drop=False); o.data.name = name; o.data.use_fake_user = True; KEEP.append(o.data); print(name, len(o.data.polygons), flush=True)
def person(name, glb, h, tint=None, band=True):
    p = PP.Person(name, glb, h, subsurf=0); PP.soften(p); p.begin(); p.L0 = {s: p.pos(s + 'Foot').z for s in ('Left', 'Right')}
    if tint:
        for k, o in p.mesh.items():
            if k.startswith('outfit') and 'shoe' not in k.lower() and 'foot' not in k.lower(): PP.recolor(o, *tint)
    if band: PP.head_bandage(p, RED, *((.012, .050) if 'saree' in glb else (.045, .085)))
    return p
CAST = [('teenA', 'indian_teenager', 1.70, None), ('teenB', 'indian_teenager', 1.66, (.5, .15, 1.35)), ('ladyA', 'indian_woman_in_saree', 1.60, None), ('ladyB', 'indian_woman_in_saree', 1.56, (.43, 1.25, 1.0)), ('uncleA', 'indian_overweight_man_striped_shirt', 1.72, None), ('uncleB', 'indian_overweight_man_striped_shirt', 1.68, (.30, 1.0, 1.))]
only = core.A.get('who')
for nm, glb, h, tint in CAST:
    if only and nm not in only.split(','): continue
    p = person(nm, glb, h, tint); print(nm, list(p.mesh), tris(p), flush=True)
    for i in range(10): walk(p, i / 10); snap(p, '%s_w%d' % (nm, i), 2600)
    stand(p, PRAY, PRAY, 8); snap(p, nm + '_pray', 3500); stand(p, UP, FIST, -8); snap(p, nm + '_cheer0', 3500); stand(p, FIST, UP, -12, 0, -3); snap(p, nm + '_cheer1', 3500)
    if nm in ('teenA', 'ladyB'):
        for i in range(10): walk(p, i / 10); snap(p, '%s_h%d' % (nm, i), 14000)
    for o in list(bpy.data.objects):
        if o.name.startswith(nm): bpy.data.objects.remove(o)
if not only or 'maa' in only:
    p = person('maa', 'indian_woman_in_saree', 1.68, None, False)
    for i in range(10): walk(p, i / 10, .25, 2.); snap(p, 'maa_w%d' % i, 15000)
    stand(p, hang(.1), hang(-.1), 4, 0); snap(p, 'maa_stand', 15000)
    for i, (tw, hd) in enumerate(((-6, -20), (-20, -45), (-34, -66), (-44, -76))): stand(p, hang(.15), hang(-.1), 2, hd, 0, tw); snap(p, 'maa_back%d' % i, 15000)
    BOW = ((.10, -.50, -.22), (.3, -.2, -.8), (0, -1, -.3), (-1, 0, 0), .9); DRAW = ((-.02, -.10, .02), (.9, .1, .1), (-.3, -1, -.2), (0, 0, -1), .9); fe = {'Left': (.12, -.26, 0, 0), 'Right': (.12, .26, 0, 0)}
    stand(p, BOW, DRAW, 14, 0, 14, 0, fe, .06); snap(p, 'maa_draw', 15000); stand(p, BOW, ((.20, .16, .0), (.8, .6, .0), (0, .2, .5), (0, -1, 0), .3), 12, 0, 12, 0, fe, .06); snap(p, 'maa_loose', 15000)
    HI = ((.02, .05, .55), (.8, .2, .3), (0, .2, 1), (-1, 0, 0), 1.3); MID = ((.06, -.46, .10), (.7, -.1, -.3), (-.2, -1, .1), (-1, 0, 0), 1.3); LOW = ((-.46, -.24, -.38), (.4, -.4, -.5), (-.9, -.3, -.5), (0, 0, -1), 1.3); OUT = ((.36, -.18, -.22), (.6, .2, -.5), (.6, -.6, -.2), (0, 0, -1), .2)
    for i, a in enumerate((HI, MID, LOW)): stand(p, OUT, a, 4, 0, 6 + 5 * i, (24, 0, -26)[i], {'Left': (.14, -.30, 0, 0), 'Right': (.14, .28, 0, 12)}, .09); snap(p, 'maa_cut%d' % i, 15000)
    BLESS = ((.12, -.34, .06), (.6, -.1, -.7), (0, -.15, 1), (0, -1, -.15), .04); stand(p, hang(.05), BLESS, 14); snap(p, 'maa_bless', 15000)
    base(p); k = p.k; p.hips(V((0, .06, .20)) * k); p.turn('Spine', V((1, 0, 0)), R(2)); p.leg('Left', V((-.20, -.30, .10)) * k, V((1.2, -.7, .2))); p.leg('Right', V((.20, -.36, .12)) * k, V((-1.2, -.7, .2)))
    LAP = ((-.12, -.24, -.38), (.7, .1, -.5), (-.9, -.3, 0), (0, 0, 1), .15); arms(p, LAP, LAP); p.turn('Head', V((1, 0, 0)), R(8)); p.apply(); snap(p, 'maa_sit', 15000)
out = os.path.join(core.ROOT, core.A.get('to', 'out/vd_bl/people.blend')); [m.pack() for m in bpy.data.images if m.size[0] and not m.packed_file and m.users]
bpy.data.libraries.write(out, set(KEEP), fake_user=True); print('WROTE', out, len(KEEP), os.path.getsize(out) // 1000000, 'MB')
