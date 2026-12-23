# Shared by the shots of "The Ramayan, without a single person": the scene settings.
import sys, os, math, random; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bpy, bmesh, numpy as np
from mathutils import Vector, Matrix, Euler
from rk import core, mats, macro as M
from rk.core import K, F, FPS, A
from rk.macro import ss, NT
from rk.people import on_frame
V = Vector; fr = 1 / FPS
def begin(end, spp=16, motion=False):
    sc = core.setup(end, spp=spp); ee = sc.eevee
    for k, v in (('shadow_step_count', 6), ('shadow_ray_count', 1), ('shadow_pool_size', '1024')):
        try: setattr(ee, k, v)
        except Exception as x: print(k, x)
    sc.render.use_motion_blur = motion and 'nomb' not in A; sc.render.motion_blur_shutter = .4; sc.render.use_persistent_data = True; return sc
