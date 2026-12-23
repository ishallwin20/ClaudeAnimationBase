# blender/clay_look.py: a turntable for the clay cast (rk/clay_family.py): one figure, a few expressions, face or full length.
#   blender -b --factory-startup -P blender/clay_look.py -- --who=munna [--view=face|full|feet|side] [--pct=50] [--out=out/ulte3_bl/look]
import os, sys, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from rk import core, toy, sculpt, clay_family as cf
from rk.core import A, K
core.FPS = 12; T0 = time.time(); sc = core.setup(8, spp=int(A.get('spp', 24))); toy.sc = sc
who = A.get('who', 'munna'); view = A.get('view', 'face')
fig = cf.kid(int(who[3])) if who.startswith('kid') else getattr(cf, who)()
print('BUILT %s %.1fs' % (who, time.time() - T0))
w = bpy.data.worlds.new('w'); w.use_nodes = True; sc.world = w; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.055, .060, .085, 1)
warm = who not in ('churel',)
toy.area('k', (-.9, -1.3, .75), (0, 0, .1), 26, size=.7, col=(1, .84, .64) if warm else (.62, .76, 1)); toy.area('f', (1.1, -.9, .1), (0, 0, .1), 6, size=1., col=(.6, .72, 1) if warm else (1, .55, .3)); toy.area('r', (.7, 1.1, .8), (0, 0, .1), 22, size=.5, col=(.6, .75, 1))
H = fig.head.p['H']; cam = core.Cam(lens=50, fstop=8)
def camw(t, pos, at, width): cam(t, pos, at, lens=(Vector(at) - Vector(pos)).length * 20.25 / width)
E = {0: dict(), 1: dict(open=.6, bsad=1., wide=.5), 2: dict(smile=1., squint=.6), 3: dict(blink=1.), 4: dict(frown=1., bsad=1., droop=.6), 5: dict(bmad=1., open=1., wide=1.)}
for t, k in E.items(): fig.head.expr(t, look=((0, 0), (14, 0), (0, 0), (0, 0), (0, -18), (0, 0))[t], head=((0, 0, 0), (12, 0, 4), (-10, 2, -3), (0, 0, 0), (6, 10, 0), (0, -4, 8))[t], **k)
if view in ('full', 'side', 'feet', 'hands'):
    z = -fig.floor
    if who == 'dadi':
        for ft in cf.dadi_feet()[0]: ft.parent = fig.root; ft.location = ((.07 if ft.name.endswith('_1') else -.07), -.03, z)
    if view == 'full':
        fig.arm('look_r', 1, (-fig.sh[0] - .05, .04, -.30), (-fig.sh[0] - .02, -.06, -.50), fingers=(0, -.15, -1), palm=(1, 0, 0), bare=0 if who in ('munna', 'dadi') or who[:3] == 'kid' else .16); fig.arm('look_l', -1, (fig.sh[0] + .06, .03, -.28), (fig.sh[0] + .02, -.17, -.22), fingers=(0, -.5, 1), palm=(0, -1, .3), bare=0 if who in ('munna', 'dadi') or who[:3] == 'kid' else .16)
        camw(0, (.35, -3.2, -.2), (0, 0, (z + H + .1) / 2 - .05), (H + .22 - z) * .62)
    elif view == 'feet':
        if who == 'dadi':
            for ft in list(fig.root.children):
                if ft.name.startswith('dadi_ft'): core.show(list(ft.children), 0, False)
            for i, (a, q) in enumerate(cf.dadi_feet('dtw', (0, 60, 120, 180)).items()): q[1].location = (-.24 + .16 * i, 0, 0); core.show([q[0].children[0]], 0, False)
            for o in fig.parts: core.show([o], 0, False)
            camw(0, (.30, -.80, .42), (0, 0, .07), .66)
            toy.area('low2', (-.6, -.9, .7), (0, 0, 0), 14, size=.5, col=(1, .84, .64)); core.box('floor2', (0, 0, -.05), (6, 6, .1), toy.felt('fl2', '#6A4A34'), 'flr')
        else: camw(0, (.42, -.62, z + .42), (0, 0, z + .05), .46)
    elif view == 'hands':
        w = fig.arm('look_r', 1, (-.16, .04, -.30), (-.10, -.12, -.22), fingers=(.1, -.3, 1), palm=(0, -1, .2), bare=.05); fig.arm('look_l', -1, (.16, .03, -.28), (.10, -.12, -.22), fingers=(-.3, -.3, 1), palm=(0, 1, 0), bare=.05); camw(0, (.0, -1.0, -.14), (0, -.1, -.17), .40); toy.area('low3', (-.6, -.9, .3), (0, 0, -.2), 10, size=.5)
    else: camw(0, (1.2, -.35, .16), (0, 0, .12), .46)
    toy.area('low', (-.9, -1.4, z + .9), (0, 0, z + .1), 26, size=.7, col=(1, .84, .64) if warm else (.62, .76, 1)); core.box('floor', (0, 0, z - .05), (6, 6, .1), toy.felt('fl', '#6A4A34'), 'flr')
else: camw(0, (.05, -1.0, H + .02), (0, 0, H - .005), .36)
core.run('out/ulte3_bl/look', 8, cam)
