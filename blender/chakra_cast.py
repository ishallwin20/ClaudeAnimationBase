# chakra_cast.py: a sheet of the named warriors, near. -> out/vyuha_bl/look_cast.jpg   (--who=abhi,drona --close)
import os, sys, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector as V
from rk import core, mats, yatra as Y, vyuha as W, vyuha_cast as VC
from rk.core import A
sc = core.setup(90, spp=24, look='AgX - High Contrast'); PAL = VC.more_colours(W.palette()); LT = Y.Light([(0., dict(az=-145, el=24, sun=7, suncol=(1., .82, .6), zen=(.10, .25, .55), hor=(.8, .65, .5), glow=(1.6, .9, .4), haze=(.5, .4, .3), dist=4600., stars=0., lamps=0., ev=0, sky=.7, cloud=(1, .8, .7)))]); Y.Light.build(); LT.set(0)
bpy.ops.mesh.primitive_plane_add(size=200); bpy.context.object.data.materials.append(mats.principled('fl', (.45, .34, .24), .9)); Ws = W.Warriors(PAL); who = A.get('who', 'abhi,drona,karna,jaya,bhima,yudh').split(',')
AIM = dict(W.AIM, hips=.95, twist=-.5, aR=(-.20, .22, .10), aL=(.20, -.22, .10))
KIT = dict(abhi=lambda m, r, l, hd, ch: (lambda nk: m.tube('cream', [nk, l + (l - nk) * .25], .009, 5))(W.bow(m, l, (0, -.1, 1), (-.15, -1, 0), 1.75, 1.)), drona=lambda m, r, l, hd, ch: W.bow(m, l, (0, -.1, 1), (-.15, -1, 0), 1.6), karna=lambda m, r, l, hd, ch: W.bow(m, l, (0, -.1, 1), (-.15, -1, 0), 1.7), jaya=lambda m, r, l, hd, ch: VC.sword(m, r), bhima=lambda m, r, l, hd, ch: VC.gada(m, r, (-.2, -.3, 1)), yudh=lambda m, r, l, hd, ch: W.spear(m, r))
for i, n in enumerate(who): a = VC.Actor(Ws, PAL, n); t0 = time.time(); a.put(AIM if n == 'abhi' else W.STAND, KIT.get(n), 1.); print(n, 'put %.3fs' % (time.time() - t0)); a.root.location = ((i - (len(who) - 1) / 2) * 1.15, 0, 0)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; C = [float(x) for x in A.get('cam', '0,-9,1.6,0,0,1.15,50').split(',')]; cam.location = C[:3]; cam.rotation_euler = (V(C[3:6]) - V(C[:3])).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = C[6]; cam.data.sensor_width = 36
sc.render.resolution_x, sc.render.resolution_y = 1500, 620; sc.render.image_settings.file_format = 'JPEG'; sc.render.filepath = os.path.join(core.ROOT, 'out/vyuha_bl/', A.get('out', 'look_cast') + '.jpg'); bpy.ops.render.render(write_still=True)
