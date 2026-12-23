import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bpy, math
from rk import core, mats, macro as M, people
core.setup(1, spp=16)
G = M.gold('gold')
a = M.paduka('pl', 'Left', 'pad', G); b = M.paduka('pr', 'Right', 'pad', G); a.location = (.75, 0, 0); b.location = (-.75, 0, 0)
n = M.nupura('nu', 'pad', G); n.location = (0, -3.0, .62)
f, d = M.flower_obj('fl', 'pad'); f.location = (1.6, -2.7, .2); f.rotation_euler = (.3, .3, 0); d.default_value = 0
core.box('fl', (0, 0, -.1), (60, 60, .2), mats.principled('floor', (.10, .025, .02), .8), 'pad')
M.world([(0, (.10, .09, .08)), (1, (.05, .06, .09))], 1.); M.area('k', (-4, -3, 5), (0, -1, 0), 2, 500, (1, .85, .65)); M.area('b', (3, 5, 3), (0, -1, 0), 3, 300, (.6, .75, 1))
cam = core.Cam(45, 2.8); cam(0, (2.6, -6.4, 4.2), (0, -1.2, .4)); cam.data.dof.use_dof = False
core.run('out/ro/kit', 1, cam)
