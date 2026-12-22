# Fluid-simulated fire rendered on black, used as emissive cards. -- --kind=ring|pyre --n=110
import bpy, sys, os, math, time
A = dict(a.lstrip('-').split('=', 1) for a in sys.argv[sys.argv.index('--') + 1:])
kind = A.get('kind', 'ring'); N = int(A.get('n', 110)); RES = int(A.get('res', 128))
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); OUT = os.path.join(ROOT, 'out/ringtest/fire_' + A.get('tag', kind)); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.fps = 24; sc.frame_start, sc.frame_end = 1, N
W, D, H, Z0 = (2.0, .8, 2.6, -.75) if kind == 'ring' else (1.8, 1.2, 2.8, -.15)
if kind == 'ring':
    bpy.ops.mesh.primitive_torus_add(major_radius=.5, minor_radius=.055, major_segments=96, minor_segments=16, rotation=(math.pi / 2, 0, 0))
else:
    bpy.ops.mesh.primitive_cylinder_add(radius=.36, depth=.12, location=(0, 0, .05))
em = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
m = em.modifiers.new('f', 'FLUID'); m.fluid_type = 'FLOW'; fs = m.flow_settings
fs.flow_type = 'FIRE'; fs.flow_behavior = 'INFLOW'; fs.surface_distance = .6; fs.fuel_amount = 1.1; fs.temperature = 1.6
tx = bpy.data.textures.new('n', 'CLOUDS'); tx.noise_scale = .16
fs.use_texture = True; fs.noise_texture = tx; fs.texture_size = 1.
fs.texture_offset = 0; fs.keyframe_insert('texture_offset', frame=1); fs.texture_offset = 6; fs.keyframe_insert('texture_offset', frame=N)
em.hide_render = True
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, Z0 + H / 2)); dom = bpy.context.object; dom.scale = (W, D, H)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
m = dom.modifiers.new('f', 'FLUID'); m.fluid_type = 'DOMAIN'; d = m.domain_settings
d.domain_type = 'GAS'; d.resolution_max = RES; d.use_adaptive_domain = False
d.cache_directory = os.path.join(ROOT, 'out/ringtest/cache_' + A.get('tag', kind)); d.cache_type = 'ALL'; d.cache_frame_start, d.cache_frame_end = 1, N
d.burning_rate = .85 if kind == 'ring' else .6; d.flame_smoke = .25; d.flame_vorticity = float(A.get('fv', .7)); d.flame_ignition = 1.6; d.flame_max_temp = 3.2; d.vorticity = .25
d.alpha = .6; d.beta = 1.6; d.time_scale = 1.; d.use_dissolve_smoke = True; d.dissolve_speed = 14
for s in ('front', 'back', 'left', 'right', 'top', 'bottom'): setattr(d, 'use_collision_border_' + s, False)
t0 = time.time()
with bpy.context.temp_override(active_object=dom, object=dom): print(bpy.ops.fluid.bake_all())
print('BAKED %.0fs' % (time.time() - t0), flush=True)
mt = bpy.data.materials.new('v'); mt.use_nodes = True; T = mt.node_tree; T.nodes.clear(); L = T.links
o = T.nodes.new('ShaderNodeOutputMaterial'); e = T.nodes.new('ShaderNodeEmission'); at = T.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'flame'
r = T.nodes.new('ShaderNodeValToRGB'); c = r.color_ramp
c.elements[0].position = 0; c.elements[0].color = (0, 0, 0, 1); c.elements[1].position = .95; c.elements[1].color = (1, .60, .20, 1)
for p, col in ((.12, (.35, .025, .002, 1)), (.38, (1, .14, .012, 1)), (.68, (1, .34, .05, 1))): x = c.elements.new(p); x.color = col
mu = T.nodes.new('ShaderNodeMath'); mu.operation = 'POWER'; mu.inputs[1].default_value = 1.7
mk = T.nodes.new('ShaderNodeMath'); mk.operation = 'MULTIPLY'; mk.inputs[1].default_value = float(A.get('k', 26))
L.new(at.outputs['Fac'], r.inputs['Fac']); L.new(r.outputs['Color'], e.inputs['Color']); L.new(at.outputs['Fac'], mu.inputs[0]); L.new(mu.outputs[0], mk.inputs[0]); L.new(mk.outputs[0], e.inputs['Strength'])
L.new(e.outputs[0], o.inputs['Volume']); dom.data.materials.clear(); dom.data.materials.append(mt)
cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cd.ortho_scale = H; cd.clip_start = 2; cd.clip_end = 6; co = bpy.data.objects.new('c', cd); sc.collection.objects.link(co)
co.location = (0, -4, Z0 + H / 2); co.rotation_euler = (math.pi / 2, 0, 0); sc.camera = co
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
sc.render.engine = 'BLENDER_EEVEE'; ee = sc.eevee; ee.taa_render_samples = 12
for k, v in (('volumetric_tile_size', '2'), ('volumetric_samples', 128), ('volumetric_start', 3), ('volumetric_end', 5), ('use_volume_custom_range', True)):
    try: setattr(ee, k, v)
    except Exception as x: print(k, x)
sc.view_settings.view_transform = 'Standard'
sc.render.resolution_y = 1040; sc.render.resolution_x = int(1040 * W / H) // 2 * 2
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 95
for f in range(20, N + 1):
    sc.frame_set(f); sc.render.filepath = '%s/f%04d.jpg' % (OUT, f - 20); bpy.ops.render.render(write_still=True)
    if f == 20: print('FIRST %.0fs' % (time.time() - t0), flush=True)
print('FIRE DONE %.0fs' % (time.time() - t0))
