# blender/mosquito_look.py: a turntable for rk/mosquito.py: blender -b --factory-startup -P blender/mosquito_look.py -- --view=face|side|top|belly|bite|fly [--pct=45 --spp=16] -> out/khoon_bl/look_<view>.jpg
import os, sys, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, time
from mathutils import Vector
from rk import core, toy, mats, mosquito as mq
from rk.core import A
sc = core.setup(2, spp=16, pct=45); toy.sc = sc; cam = core.Cam(lens=50, fstop=.12); cam.data.clip_start = .01; t0 = time.time(); v = A.get('view', 'side')
m = mq.Mosquito(); print('BUILT %.1fs, %d verts' % (time.time() - t0, sum(len(o.data.vertices) for o in m.objs())))
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; b = sc.world.node_tree.nodes['Background']; b.inputs[0].default_value = (.10, .16, .22, 1); b.inputs[1].default_value = .5
fl = mats.principled('fl', (.42, .40, .36), .8); core.box('floor', (0, 0, -.05), (30, 30, .1), fl, 'floor')
def L(n, loc, at, e, s, c): return toy.area(n, loc, at, e, size=s, col=c)
L('key', (-2.2, -2.6, 2.6), (0, 0, .3), 120, 1.2, (1, .86, .70)); L('rim', (1.8, 2.4, 1.8), (0, 0, .3), 160, .8, (.55, .75, 1)); L('fill', (2.6, -2.2, .8), (0, 0, .3), 25, 2, (.7, .8, 1))
S = dict(face=(dict(full=1, glow=1.6, prob=22, ant=((26, 26), (22, 30))), (.42, -1.75, .50), (0, -.27, .30), .62, .30), side=(dict(full=1, glow=1.6), (-3.4, -.55, .75), (0, .10, .38), 1.65, .35), top=(dict(full=0), (.9, -1.5, 2.6), (0, .10, .3), 1.7, .35), belly=(dict(full=1, glow=1.6), (-1.9, 1.25, .50), (0, .36, .32), .85, .35), bite=(dict(full=.6, glow=1.4, bite=1, crouch=.03), (-2.6, -1.5, .75), (0, -.02, .28), 1.25, .3), fly=(dict(full=.0, fly=1, at=(0, 0, .8), rot=(-14, 6, 0)), (-2.2, -2.6, 1.15), (0, .05, .75), 1.75, .4))[v]
m.pose(.4, **S[0]); d = (Vector(S[1]) - Vector(S[2])).length; cam(0, S[1], S[2], lens=d * 20.25 / S[3], fstop=S[4])
sc.frame_set(1); sc.render.filepath = os.path.join(core.ROOT, 'out/khoon_bl/look_%s.jpg' % v); bpy.ops.render.render(write_still=True); print('DONE %.1fs' % (time.time() - t0))
