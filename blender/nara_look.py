# blender/nara_look.py: turntable for the cast of reel/narasimha-pillar.   -- --who=boy --view=full|face  --stills=0 --pct=50 --out=out/nara_look
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector as V, Matrix
from rk import core, mats, people, macro as M
from rk.core import A
core.setup(1); M.world([(0, (.05, .05, .06)), (1, (.16, .17, .2))], 1.)
from rk import prahlad, toy; toy.sc = core.sc
p = prahlad.Prahlad(); p.root.location = (0, 0, p.h); p.pray(); p.head.expr(0, look=(0, 6), head=(0, -4, 3), smile=.45, bup=.25, wide=.1); hd = V((0, 0, p.h + .06))
M.area('key', (-1.2, -2, 1.8), (0, 0, .9), 1., 60, (1, .82, .6)); M.area('rim', (1.4, 1.6, 1.6), (0, 0, .9), .6, 70, (1, .6, .3)); M.area('fill', (2, -2, 1), (0, 0, .7), 2, 12, (.6, .75, 1))
cam = core.Cam(50, 4); v = A.get('view', 'full')
cam(0, *(((0, -3.6, .9), (0, 0, .62)) if v == 'full' else ((.1, -1.5, hd.z + .10), (0, 0, hd.z + .11))))
core.run('out/nara_look', 1, cam)
