# rk/core.py: the scene, the render settings, keyframes on reel time, geometry helpers, the camera and sun rigs, and
# the render runner (stills, plates, the screen track, saving the .blend). Units metres, Z up, times in reel seconds.
import bpy, bmesh, math, sys, os, json, time
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
# --key=value arguments after the "--" on Blender's command line (a bare --flag is '1')
A = dict(a.lstrip('-').split('=', 1) if '=' in a else (a.lstrip('-'), '1')
         for a in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []))
FPS = 24
sc = None


def F(t):
    """Reel time (s) -> Blender frame. Frame 1 is t = 0; the plate for frame f is p<f-1>.jpg, so overlay frame i reads p<i>."""
    return int(round(t * FPS)) + 1


def load_tl(rel):
    """The reel's timeline (seconds), written from <name>_vo.js + <name>_tl.js by tools/bl_tl.mjs."""
    return json.load(open(os.path.join(ROOT, rel)))


def setup(end_t, eng=None, spp=None, pct=None, look='AgX - Medium High Contrast', quality=94):
    """A fresh scene, 1080x1920 at 24 fps, frames 1..F(end_t)+1. EEVEE (default; ~3 s a frame on the M-series GPU) or
    CYCLES on Metal with every device on (GPU+CPU beats GPU alone). --eng, --spp, --pct override from the command line."""
    global sc
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 1, F(end_t) + 1
    eng = A.get('eng', eng or 'EEVEE')
    if eng == 'EEVEE':
        ids = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
        sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in ids else 'BLENDER_EEVEE_NEXT'
        ee = sc.eevee
        ee.taa_render_samples = int(A.get('spp', spp or 24))
        for k, v in (('use_raytracing', True), ('use_shadows', True), ('volumetric_tile_size', '4'),
                     ('use_volumetric_shadows', True), ('volumetric_samples', 96), ('use_fast_gi', True),
                     ('shadow_ray_count', 2), ('shadow_step_count', 8), ('volumetric_end', 120)):
            try: setattr(ee, k, v)
            except Exception as e: print('eevee opt', k, e)
    else:
        sc.render.engine = 'CYCLES'
        p = bpy.context.preferences.addons['cycles'].preferences
        p.compute_device_type = 'METAL'; p.get_devices()
        for d in p.devices: d.use = True
        sc.cycles.device = 'GPU'; sc.cycles.samples = int(A.get('spp', spp or 64)); sc.cycles.use_denoising = True
        sc.cycles.use_adaptive_sampling = True; sc.cycles.max_bounces = 6; sc.cycles.volume_bounces = 1
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    sc.render.resolution_percentage = int(A.get('pct', pct or 100))
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = look
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = quality
    return sc


# ------------------------------------------------------------------ keyframes
def fcurves_of(action):
    try: return list(action.fcurves)
    except AttributeError: pass
    out = []   # layered actions (Blender 4.4+): layers -> strips -> channelbags -> fcurves
    for layer in action.layers:
        for strip in layer.strips:
            for cb in strip.channelbags: out += list(cb.fcurves)
    return out


def K(owner, path, t, val, interp='CONSTANT', index=-1):
    """Set owner.path = val and key it at reel time t; interp shapes the segment from this key to the next
    ('CONSTANT' holds, 'SINE' eases, 'LINEAR', 'BEZIER'). owner may be an ID or a struct inside one (a node socket,
    a camera's dof): the key lands on its ID. path may be '["prop"]' for a custom property (drivers read those)."""
    if path.startswith('['):
        owner[path[2:-2]] = val
    else:
        tgt = owner; parts = path.split('.')
        for p_ in parts[:-1]: tgt = getattr(tgt, p_)
        if index >= 0: getattr(tgt, parts[-1])[index] = val
        else: setattr(tgt, parts[-1], val)
    owner.keyframe_insert(path, frame=F(t), index=index)
    idd = owner.id_data
    full = path if owner == idd else owner.path_from_id() + ('' if path.startswith('[') else '.') + path
    ad = idd.animation_data
    if ad and ad.action:
        for fc in fcurves_of(ad.action):
            if fc.data_path == full and (index < 0 or fc.array_index == index):
                for kp in fc.keyframe_points:
                    if abs(kp.co[0] - F(t)) < .01: kp.interpolation = interp; kp.easing = 'EASE_IN_OUT'


def expo(t, ev, interp='CONSTANT'):
    """Key the view's exposure (EV) at t."""
    sc.view_settings.exposure = ev; sc.keyframe_insert('view_settings.exposure', frame=F(t))
    for fc in fcurves_of(sc.animation_data.action):
        if fc.data_path == 'view_settings.exposure':
            for kp in fc.keyframe_points:
                if abs(kp.co[0] - F(t)) < .01: kp.interpolation = interp


def show(objs, t, on):
    """Show or hide objects from reel time t on (render and viewport)."""
    for o in objs:
        o.hide_render = not on; o.keyframe_insert('hide_render', frame=F(t))
        o.hide_viewport = not on; o.keyframe_insert('hide_viewport', frame=F(t))


def flicker(lights, base=30., seed=0):
    """Lamp flicker by drivers: each light's energy = its ["base"] x a slow wobble. Key ["base"] with K() to dim them."""
    for k, L_ in enumerate(lights):
        L_.data['base'] = base
        d = L_.data.driver_add('energy').driver
        v = d.variables.new(); v.name = 'b'; v.targets[0].id_type = 'LIGHT'; v.targets[0].id = L_.data; v.targets[0].data_path = '["base"]'
        d.expression = 'b*(0.88+0.12*sin(frame*1.3+%d)*sin(frame*.47+%d))' % (k * 2 + seed, k * 5 + seed)


# ------------------------------------------------------------------ collections and geometry
COLL = {}
PARTS = []                 # (object, base z) of building parts: the rise animation and the section cut use them
PART_COLLS = {'temple'}    # box()/lathe() into these collections record their parts


def coll(name):
    if name not in COLL:
        c = bpy.data.collections.new(name); sc.collection.children.link(c); COLL[name] = c
    return COLL[name]


def objs(name):
    return list(COLL[name].all_objects)


def obj_from_bm(name, bm, mat, cname, loc=(0, 0, 0), smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p_ in me.polygons: p_.use_smooth = True
    o = bpy.data.objects.new(name, me); o.location = loc
    if mat: me.materials.append(mat)
    coll(cname).objects.link(o); return o


def box(name, c, s, mat, cname='temple', bevel=0., part=True):
    """A box centred at c (x, y, z-centre) of full size s; bevel rounds its edges (a modifier)."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=Vector(s), verts=bm.verts)
    o = obj_from_bm(name, bm, mat, cname, loc=c)
    if bevel:
        m = o.modifiers.new('bev', 'BEVEL'); m.width = bevel; m.segments = 2; m.limit_method = 'ANGLE'
    if part and cname in PART_COLLS: PARTS.append((o, c[2] - s[2] / 2))
    return o


def lathe(name, prof, mat, cname='temple', loc=(0, 0, 0), segs=48, part=True, smooth=True):
    """A surface of revolution about Z from prof = [(r, z), ...] bottom to top (pots, lamps, pillars, the linga)."""
    bm = bmesh.new(); rings = []
    for r, z in prof:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / segs), r * math.sin(2 * math.pi * i / segs), z)) for i in range(segs)])
    for a_, b_ in zip(rings, rings[1:]):
        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new((a_[i], a_[j], b_[j], b_[i]))
    if prof[0][0] > 0: bm.faces.new(list(reversed(rings[0])))
    if prof[-1][0] > 0: bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(name, bm, mat, cname, loc=loc, smooth=smooth)
    if part and cname in PART_COLLS: PARTS.append((o, loc[2] + prof[0][1]))
    return o


def ring(name, cx, cy, z0, h, hx, hy, t, mat, proj=0., pw=.4, cname='temple'):
    """A square ring course (outer half-size hx, hy; wall t), with a projecting band (bhadra) on each face."""
    out = []
    out.append(box(name + 'f', (cx, cy - hy + t / 2, z0 + h / 2), (2 * hx, t, h), mat, cname, bevel=.03))
    out.append(box(name + 'b', (cx, cy + hy - t / 2, z0 + h / 2), (2 * hx, t, h), mat, cname, bevel=.03))
    out.append(box(name + 'l', (cx - hx + t / 2, cy, z0 + h / 2), (t, 2 * hy - 2 * t, h), mat, cname, bevel=.03))
    out.append(box(name + 'r', (cx + hx - t / 2, cy, z0 + h / 2), (t, 2 * hy - 2 * t, h), mat, cname, bevel=.03))
    if proj:
        for sx, sy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
            if sx == 0: out.append(box(name + 'p%d%d' % (sx, sy), (cx, cy + sy * (hy + proj / 2), z0 + h / 2), (2 * hx * pw, proj, h), mat, cname, bevel=.03))
            else: out.append(box(name + 'p%d%d' % (sx, sy), (cx + sx * (hx + proj / 2), cy, z0 + h / 2), (proj, 2 * hy * pw, h), mat, cname, bevel=.03))
    return out


def rod(name, pa, pb, r, mat, cname, segs=6):
    """A thin cylinder from pa to pb (strings, poles, beams at any angle)."""
    pa, pb = Vector(pa), Vector(pb); d = pb - pa
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=segs, radius1=r, radius2=r, depth=d.length)
    o = obj_from_bm(name, bm, mat, cname, loc=(pa + pb) / 2)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    return o


def rise(parts, t0, t1, drop=1.2, dur=.35, hide_at=None, extra=()):
    """Build a structure course by course: each part (object, base z) is hidden from hide_at, then pops up from `drop`
    below its place between t0 and t1, lowest first. extra: more objects that rise with the first course."""
    zmax = max(z for _, z in parts) or 1
    for o, z in list(parts) + [(o, 0) for o in extra]:
        ta = t0 + (t1 - t0 - dur) * (z / zmax)
        if hide_at is not None: show([o], hide_at, False)
        show([o], ta, True)
        base = o.location.z
        if hide_at is not None: K(o, 'location', hide_at - 1 / FPS, base, 'CONSTANT', index=2)
        K(o, 'location', ta, base - drop, 'SINE', index=2)
        K(o, 'location', ta + dur, base, 'CONSTANT', index=2)


# ------------------------------------------------------------------ camera and sun rigs
class Cam:
    """A camera that tracks an empty target; cam(t, pos, at, ...) keys both (and lens, focus, f-stop), eased by default.
    Key the last frame of a shot at cut - 1/FPS so the next shot's first key doesn't get blended into."""
    def __init__(self, lens=30, fstop=2.8, clip_end=6000):
        self.data = cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.sensor_width = 36; cd.clip_start = .02; cd.clip_end = clip_end
        self.obj = bpy.data.objects.new('cam', cd); sc.collection.objects.link(self.obj); sc.camera = self.obj
        self.tgt = bpy.data.objects.new('tgt', None); sc.collection.objects.link(self.tgt)
        tc = self.obj.constraints.new('TRACK_TO'); tc.target = self.tgt; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
        cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop

    def __call__(self, t, pos, at, lens=None, focus=None, fstop=None, interp='SINE'):
        K(self.obj, 'location', t, pos, interp); K(self.tgt, 'location', t, at, interp)
        if lens: K(self.data, 'lens', t, lens, interp)
        K(self.data.dof, 'focus_distance', t, focus or (Vector(at) - Vector(pos)).length, interp)
        if fstop: K(self.data.dof, 'aperture_fstop', t, fstop, interp)

    def fixed(self, v):
        """--dbgcam=x,y,z,tx,ty,tz[,lens]: drop the animation and look from one place (to find a shot)."""
        for o in (self.obj, self.tgt, self.data): o.animation_data_clear()
        self.obj.location = v[:3]; self.tgt.location = v[3:6]; self.data.lens = v[6] if len(v) > 6 else 24; self.data.dof.use_dof = False


class Sun:
    """A sun lamp. az is measured from -Y (the side a temple's door faces) towards +X; el above the horizon; a sun at
    az 0 shines straight along +Y, in through a door that faces -Y."""
    def __init__(self, angle=.8, col=(1, .85, .65)):
        self.data = d = bpy.data.lights.new('sun', 'SUN'); d.angle = math.radians(angle); d.color = col
        self.obj = bpy.data.objects.new('sun', d); sc.collection.objects.link(self.obj); self.obj.rotation_mode = 'XYZ'

    def __call__(self, t, az, el, energy, interp='CONSTANT', col=(1, .85, .65)):
        K(self.data, 'color', t, col, interp)
        K(self.obj, 'rotation_euler', t, (math.radians(90 - el), 0, math.radians(az)), interp)
        K(self.data, 'energy', t, energy, interp)


def point_light(name, loc, energy, col=(1, .55, .2), size=.05, cname=None):
    ld = bpy.data.lights.new(name, 'POINT'); ld.energy = energy; ld.color = col; ld.shadow_soft_size = size
    o = bpy.data.objects.new(name, ld); o.location = loc
    (coll(cname) if cname else sc.collection).objects.link(o)
    return o


# ------------------------------------------------------------------ render
def run(out_default, end_t, cam=None, track=None, track_js=None):
    """The command line:
      --stills=0,8.2,13   render those reel times to <out>/s_<t>.jpg (with --pct=30 a still takes ~1 s)
      --frames=a:b        render plates p<frame-1>.jpg for reel times a..b, skipping plates already there (--force redoes)
      --track             write track_js: where each 3D point in track {name: (x, y, z)} lands on screen, per frame
      --save=path.blend   save the scene first (open it in Blender to look around)
      --out=dir           where stills and plates go (default out_default)
      --dbgcam=x,y,z,tx,ty,tz[,lens]   a fixed camera instead of the animated one"""
    if A.get('dbgcam') and cam: cam.fixed([float(x) for x in A['dbgcam'].split(',')])
    if A.get('save'):
        p_ = os.path.join(ROOT, A['save']); os.makedirs(os.path.dirname(p_), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=p_); print('saved', p_)
    OUT = os.path.join(ROOT, A.get('out', out_default)); os.makedirs(OUT, exist_ok=True)
    t0 = time.time()
    if 'track' in A and track:
        from bpy_extras.object_utils import world_to_camera_view
        out = {k: [] for k in track}
        for f in range(1, F(end_t) + 2):
            sc.frame_set(f)
            for k, p_ in track.items():
                v = world_to_camera_view(sc, sc.camera, Vector(p_)); out[k].append([round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), round(v.z, 2)])
        name = os.path.basename(track_js)
        open(os.path.join(ROOT, track_js), 'w').write('// %s: written by blender --track; where 3D points land on screen, per frame [x, y, depth]\nconst TRACK = %s;\n' % (name, json.dumps(out)))
        print('TRACK written', track_js); return
    if 'stills' in A:
        for t in [float(x) for x in A['stills'].split(',')]:
            sc.frame_set(F(t)); sc.render.filepath = os.path.join(OUT, 's_%05.2f.jpg' % t)
            bpy.ops.render.render(write_still=True); print('STILL %.2f done %.1fs' % (t, time.time() - t0))
    elif 'frames' in A:
        a, b = [float(x) for x in A['frames'].split(':')]
        for f in range(F(a), F(b) + 1, int(A.get('step', 1))):   # --step=2: every other frame, for a rough
            fn = os.path.join(OUT, 'p%05d.jpg' % (f - 1))
            if os.path.exists(fn) and 'force' not in A: continue
            sc.frame_set(f); sc.render.filepath = fn; bpy.ops.render.render(write_still=True)
            if f % 24 == 0: print('FRAME %d  %.2f s/frame' % (f, (time.time() - t0) / max(1, f - F(a) + 1)), flush=True)
    print('RENDER DONE %.1fs' % (time.time() - t0))
