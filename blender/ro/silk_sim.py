# The gold silk upper cloth tumbling through the air (cloth sim). Writes out/ro/silk.npz: P (frames, verts, 3), centred, and faces.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bpy, bmesh, numpy as np, math, time
from rk import core
from rk.core import A
core.setup(9); sc = core.sc; NX, NY, W, H = 40, 120, 3.2, 9.6; N = int(A.get('n', 190))
P = [((i / NX - .5) * W, (j / NY - .5) * H, .5 * math.sin(j / NY * 9) + .25 * math.sin(i / NX * 5 + j * .06)) for j in range(NY + 1) for i in range(NX + 1)]
Q = [(j * (NX + 1) + i, j * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i) for j in range(NY) for i in range(NX)]
me = bpy.data.meshes.new('silk'); me.from_pydata(P, [], Q); o = bpy.data.objects.new('silk', me); sc.collection.objects.link(o); o.rotation_euler = (.9, .35, .2); bpy.context.view_layer.objects.active = o
c = o.modifiers.new('c', 'CLOTH'); s = c.settings; s.quality = 6; s.mass = .22; s.air_damping = 1.; s.tension_stiffness = s.compression_stiffness = 12; s.shear_stiffness = 4; s.bending_stiffness = 1.2; s.bending_model = 'ANGULAR'; s.bending_damping = .8
c.collision_settings.use_self_collision = True; c.collision_settings.self_distance_min = .03; c.point_cache.frame_end = N; sc.frame_end = N; sc.gravity = (0, 0, -2.2)
def eff(t, loc, rot=(0, 0, 0), **k):
    bpy.ops.object.effector_add(type=t, location=loc, rotation=rot); f = bpy.context.object.field
    for a, b in k.items(): setattr(f, a, b)
eff('WIND', (0, 0, -20), strength=7., noise=1.); eff('TURBULENCE', (0, 0, 0), strength=9., size=5.5, flow=.3, noise=.4); eff('WIND', (-20, 0, 0), (0, math.pi / 2, 0), strength=2.5, noise=2.)
out = []; t0 = time.time()
for f in range(1, N + 1):
    sc.frame_set(f); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); a = np.zeros(len(e.data.vertices) * 3, np.float32); e.data.vertices.foreach_get('co', a); a = a.reshape(-1, 3) @ np.array(o.matrix_world.to_3x3()).T; out.append(a - a.mean(0))
    if f % 30 == 0: print('SIM', f, '%.0fs' % (time.time() - t0), 'span', np.ptp(out[-1], axis=0).round(1), flush=True)
np.savez_compressed(os.path.join(core.ROOT, 'out/ro/silk.npz'), P=np.array(out, np.float16), Q=np.array(Q), nx=NX, ny=NY); print('SILK DONE')
