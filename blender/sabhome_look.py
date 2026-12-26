# blender/sabhome_look.py: the hero on a turntable, to judge his face, gear and poses. --view=face|full|walk|climb|sit|crowd
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from rk import core, people, macro as M, mats, sabari
from rk.core import A
core.setup(6, spp=16); cam = core.Cam(); core.expo(0, .1); v = A.get('view', 'face')
M.world([(0, (.10, .11, .14)), (1, (.30, .34, .42))], .55); core.box('fl', (0, 0, -.05), (30, 30, .1), mats.principled('fl', (.16, .14, .13), .9), 'set', part=False)
M.area('key', (1.6, -2.4, 2.6), (0, 0, 1.4), 1.2, 95, (1, .82, .62)); M.area('rim', (-1.8, 1.8, 2.3), (0, 0, 1.4), .8, 130, (.62, .76, 1.)); M.area('fill', (-2.2, -2.6, 1.2), (0, 0, 1.2), 2., 16, (.8, .88, 1.))
if v == 'crowd':
    P = [sabari.Pilgrim('b%d' % i, 'bare', 1.68 + .04 * i, bundle=((.62, .17, .015), (.05, .09, .32), (.40, .04, .03))[i], cloth=((.016, .015, .017), (.03, .055, .20), (.42, .11, .015))[i], bag=((.03, .06, .22) if i == 1 else None), seed=i + 1) for i in range(3)]
    def f(t): [p.climb((i * .9 - .9, 0, 0), 180, t * .7 + i * .37, arms={'Right': 'bundle' if i != 1 else 'hang', 'Left': 'bundle' if i == 1 else 'hang'}, t=t) for i, p in enumerate(P)]
    people.on_frame(f); f(0); cam(0, (.8, -4.6, 1.9), (0, .5, 1.1), lens=34, fstop=11)
else:
    p = sabari.Pilgrim('appa', smile=float(A.get('smile', .5)))
    def f(t):
        if v == 'walk': p.walk((0, -t * .9, 0), 0, t * .75, arms={'Right': 'bundle'}, t=t)
        elif v == 'climb': p.climb((0, 0, 0), 0, t * .7, arms={'Right': 'bundle'}, t=t)
        elif v == 'sit': p.sit((0, 0, 0), 0, t=t)
        else: p.pose(arms={'Right': 'bundle' if t < .5 else 'heart', 'Left': 'hang'}, head=(0, 2, 0), t=t)
    people.on_frame(f); f(0)
    if v == 'face': cam(0, (0, -1.02, 1.50), (0, 0, 1.47), lens=36, fstop=5.6)
    elif v == 'sit': cam(0, (1.6, -2.6, 1.3), (0, -.1, .75), lens=32, fstop=11)
    else: cam(0, (1.3, -3.6, 1.25), (0, 0, .98), lens=32, fstop=11)
people.bake_subsurf(); core.run('out/sab_bl/look', 6, cam)
