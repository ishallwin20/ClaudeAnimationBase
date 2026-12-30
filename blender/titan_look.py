# titan_look.py: turntable for rk/titan.py. blender -b --factory-startup -P blender/titan_look.py -- --view=head|body|shiva --out=dir
import bpy, os, sys, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rk import core, titan, macro as M; from rk.core import A
from mathutils import Vector as V
sc = core.setup(1, spp=16); w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .012, .012, 1)
def area(loc, at, e, col, size=2): d = bpy.data.lights.new('a', 'AREA'); d.energy = e; d.color = col; d.size = size; o = bpy.data.objects.new('a', d); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler()
view = A.get('view', 'head'); out = os.path.join(core.ROOT, A.get('out', 'out/titan_look')); os.makedirs(out, exist_ok=True)
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; sc.render.resolution_x = 900; sc.render.resolution_y = 1100
def shot(n, loc, at, lens): cam.location = loc; cam.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = lens; sc.render.filepath = os.path.join(out, n + '.jpg'); bpy.ops.render.render(write_still=True)
if view == 'head':
    skin, K = titan.rim_skin('face', face=True); h = titan.Head('h1', 'hd', skin, halo=True); area((.6, -1, 1), (0, 0, .1), 12, (1, .8, .7)); area((-1, .4, .3), (0, 0, .1), 25, (1, .2, .1)); area((0, -1.2, -.6), (0, 0, .1), 8, (1, .35, .12))
    for i, (r, s) in enumerate(((0, 0), (0, 1), (1, 0))):
        h.mouth(r, s); shot('m%d_f' % i, (0, -1.35, .16), (0, 0, .14), 70); shot('m%d_q' % i, (-.8, -1.05, .12), (0, 0, .14), 70)
if view == 'face':   # neutral clay, no hair: to judge the sculpt, eyes and teeth
    from rk import mats
    clay = mats.principled('clay', (.45, .30, .25), .5); h = titan.Head('h1', 'hd', clay, halo=False, strands=10, beard=10); print('JAW', h.jawset); w.node_tree.nodes['Background'].inputs[0].default_value = (.15, .15, .17, 1); area((.8, -1, .9), (0, 0, .1), 25, (1, .95, .9)); area((-1, -.6, .3), (0, 0, .1), 8, (.7, .8, 1))
    for o in h.objs:
        if o.type == 'CURVES': o.hide_render = True
    for i, (r, s) in enumerate(((0, 0), (0, 1), (1, 0))):
        h.mouth(r, s); shot('c%d_f' % i, (0, -1.0, .13), (0, 0, .12), 125); shot('c%d_q' % i, (-.62, -.8, .12), (0, -.03, .12), 125)
if view == 'rav':
    from rk import dashanan as D
    R = D.Dashanan(); area((1.5, -2.5, 2.6), (0, 0, 1), 60, (1, .75, .6)); area((-2.2, 1.4, 1.2), (0, 0, 1), 130, (1, .22, .10)); area((2.2, 1.4, .8), (0, 0, 1), 90, (1, .25, .1)); area((0, -2, -.2), (0, 0, .8), 25, (1, .4, .15))
    bpy.context.view_layer.update()
    for nm in A.get('pose', 'squat,stand,kneel').split(','):
        k = 1. if nm in ('kneel', 'crush') else 0.; R.pose(D.POSES[nm]); R.fan(k); R.mouth(k, 1 - k); bpy.context.view_layer.update(); shot('r_' + nm, (0, -5.2, .9), (0, 0, .85), 80 if not k else 62); shot('r_%s_c' % nm, (0, -2.2, 1.0), (0, 0, D.POSES[nm]['hip'][2] + .52), 70 if not k else 42)
if view == 'shiva':
    from rk import mahadev as MD
    S = MD.Mahadev(); w.node_tree.nodes['Background'].inputs[0].default_value = (.004, .006, .02, 1); area((1.5, -2.5, 2.6), (0, 0, 1), 20, (.6, .7, 1)); S.K['vein'].default_value = 3.; S.K['low'].default_value = .85
    for i, (o, h) in enumerate(((.15, 0.), (1., 1.))):
        S.pose(o, h, 1.); S.light(1.); S.ganga(1.); bpy.context.view_layer.update(); shot('s%d' % i, (0, -5.6, 1.15), (0.1, 0, 1.2), 82); shot('s%d_c' % i, (-.1, -2.0, 1.45), (0, 0, 1.52), 88)
    shot('s_foot', (.1, -2.2, .55), (-.1, -.2, .62), 90)
    print('DBG toe', S.toe()[:])
