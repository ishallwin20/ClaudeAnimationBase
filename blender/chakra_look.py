# chakra_look.py: a line-up of the army (rk/vyuha.py): -- --view=line|cheap|gallop|ratha
import os, sys, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector as V
from rk import core, mats, macro as M, vyuha as Y, yatra as YT, horse as H
from rk.core import A
v = A.get('view', 'line'); sc = core.setup(1, spp=16); sc.render.resolution_x, sc.render.resolution_y = 1800, 900
L = YT.Light([(0, dict(az=40, el=22, sun=4.2, suncol=(1, .80, .55), zen=(.20, .34, .62), hor=(.80, .66, .50), glow=(1., .72, .40), haze=(.72, .60, .46), dist=900., stars=0., lamps=0., ev=-.2, sky=.9, cloud=(.9, .8, .7)))]); YT.Light.build(); L.set(0)
gm = mats.pbr_mat('ground', 'Ground054', .4, (.75, .58, .40), 1., 1., var=.2); bpy.ops.mesh.primitive_plane_add(size=300); bpy.context.object.data.materials.append(gm)
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cd.sensor_width = 36
def shoot(p, at, lens, nm): cam.location = p; cam.rotation_euler = (V(at) - V(p)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = lens; sc.render.filepath = os.path.join(core.ROOT, 'out/vyuha_bl/look_%s.jpg' % nm); bpy.ops.render.render(write_still=True)
if v in ('line', 'cheap'):
    ar = Y.Army(os.path.join(core.ROOT, 'out/vyuha_bl/protos.blend'), 12); P = np.array([(-8.6, 0, 0), (-7.3, 0, 0), (-5.9, 0, 0), (-3.9, 0, 0), (-.4, 0, 0), (5., 0, 0)] + [(-8.6, 4, 0), (-7.3, 4, 0), (-5.9, 4, 0), (-3.4, 5, 0), (0.4, 7, 0), (5.5, 8, 0)], float)
    c = (-3.5, -17, 3.2); ar.put(P, math.radians(-24), [0, 1, 2, 3, 4, 5] * 2, np.r_[np.zeros(6), np.full(6, .5)], c, near=500 if v == 'line' else 0); shoot(c, (-.6, 0, 1.9), 40, v)
if v == 'gallop':
    st = [Y.Steed('s%d' % i, Y.coat('c%d' % i, (.80, .50, .24), (.86, .70, .44))) for i in range(8)]; [s.put(((i % 4) * 3.1 - 4.6, (i // 4) * 4., 0), math.pi / 2, Y.gallop(i / 8), .15, mid=1.) for i, s in enumerate(st)]; shoot((0, -14, 3.5), (0, 2, 1.), 40, v)
if v == 'ratha':
    r = Y.Ratha(Y.palette()); r.put(.3, (0, 0, 0), 0.); shoot((-7.5, -7.5, 2.6), (0, -1.2, 1.7), 40, 'ratha_front'); shoot((3.6, 8.5, 4.2), (0, -1.6, 1.6), 40, 'ratha_back')
