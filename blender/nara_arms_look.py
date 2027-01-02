# the Lord's hands on a turntable:  -- --pose=up|down|grip
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector as V
from rk import core, macro as M, narasimha as N
from rk.core import A
core.setup(1); M.world([(0, (.03, .02, .02)), (1, (.06, .05, .06))], 1.); a = N.Arms(); e = N.Look(27, 5.6); e.put((0, .42, 1.3), (0, -2, 1.25), focus=.8); p = A.get('pose', 'up'); c = V((0, .30, 1.0))
if p == 'up': a.put({sd: ((-k * .15, -.28, 1.04), (-k * .8, .2, .2), (k * .10, -.25, 1), (k * .25, 1, .15)) for sd, k in (('Right', 1), ('Left', -1))}, a.shoulders(c), curl=.22)
elif p == 'back': a.put({sd: ((-k * .16, -.28, 1.02), (-k * .8, .2, .2), (k * .10, -.35, 1), (k * .1, -1, .0)) for sd, k in (('Right', 1), ('Left', -1))}, a.shoulders(c), curl=.30)
elif p == 'down': a.put({'Right': ((-.02, -.30, 1.34), (-.8, .2, .9), (.05, -1, -.10), (0, -.1, -1))}, a.shoulders(c), curl=.28, claw=.25)
M.area('key', (-1.0, .6, 2.2), (0, -.3, 1.2), .6, 26, (1, .84, .62)); M.area('rim', (.9, -1.5, 1.8), (0, -.3, 1.2), .6, 40, (1, .42, .18)); M.area('fl', (1, .9, .8), (0, -.3, 1.2), .8, 7, (1, .7, .4))
core.run('out/nara_look/arms_' + p, 1)
