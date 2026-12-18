# rk/world.py: the sky (Poly Haven HDRIs cross-faded per shot), the ground and a snow range with distance haze.
# Lessons: an HDRI or physical sky is far brighter than you think (world strength ~.15-1, never the physical sky at 1);
# a big ground plane will cover pits and basements (hide it in those shots); haze needs a visible mountain colour.
import bpy, bmesh, math, os
from mathutils import Vector, noise
from . import core, mats
from .core import K

HDRI = os.path.join(core.ROOT, 'assets/bl/hdri')
# the skies tools/bl_assets.sh fetches (2k .hdr, CC0): name -> file
SKIES = {'day': 'kloofendal_48d_partly_cloudy_puresky', 'dawn': 'kloppenheim_06_puresky', 'eve': 'evening_road_01_puresky'}


class Sky:
    """Three skies (day, dawn, eve) mixed by two keyed factors and turned by one mapping rotation; Sky.set(t, ...)
    keys the strength, which sky, its rotation (deg about Z) and, if a range is attached, the mountains' haze."""
    def __init__(self, skies=SKIES, wk=None):
        self.wk = float(core.A.get('wk', 1.)) if wk is None else wk     # --wk: a world-strength multiplier for tests
        w = bpy.data.worlds.new('world'); core.sc.world = w; w.use_nodes = True
        N = w.node_tree.nodes; L = w.node_tree.links; self.bg = N['Background']
        tc = N.new('ShaderNodeTexCoord'); self.mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Generated'], self.mp.inputs['Vector'])
        envs = []
        for key in ('day', 'dawn', 'eve'):
            e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.join(HDRI, skies[key] + '.hdr'))
            L.new(self.mp.outputs['Vector'], e.inputs['Vector']); envs.append(e)
        self.m1 = N.new('ShaderNodeMix'); self.m1.data_type = 'RGBA'; self.m1.name = 'mix_dawn'
        L.new(envs[0].outputs['Color'], self.m1.inputs[6]); L.new(envs[1].outputs['Color'], self.m1.inputs[7])
        self.m2 = N.new('ShaderNodeMix'); self.m2.data_type = 'RGBA'; self.m2.name = 'mix_eve'
        L.new(self.m1.outputs[2], self.m2.inputs[6]); L.new(envs[2].outputs['Color'], self.m2.inputs[7])
        L.new(self.m2.outputs[2], self.bg.inputs['Color'])
        self.haze = self.hazek = None

    def set(self, t, strength, sky='day', rot=0., haze=(.6, .7, .85), hazek=1., interp='CONSTANT'):
        K(self.bg.inputs['Strength'], 'default_value', t, strength * self.wk, interp)
        K(self.m1.inputs[0], 'default_value', t, 1. if sky == 'dawn' else 0., interp)
        K(self.m2.inputs[0], 'default_value', t, 1. if sky == 'eve' else 0., interp)
        K(self.mp.inputs['Rotation'], 'default_value', t, math.radians(rot), interp, index=2)
        if self.haze:
            K(self.haze.outputs[0], 'default_value', t, (*haze, 1), interp)
            K(self.hazek.outputs[0], 'default_value', t, hazek, interp)


def ground(mat, g='land', size=900, flat_r=260, centre=(0, -5)):
    """A 900 m ground, flat within flat_r of centre, rolling beyond."""
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=200, y_segments=200, size=size)
    for v in bm.verts:
        d = math.hypot(v.co.x - centre[0], v.co.y - centre[1])
        v.co.z = (noise.noise(v.co * .004) * 9 + noise.noise(v.co * .02) * 1.5) * min(1, max(0, (d - flat_r) / 300)) - .02
    return core.obj_from_bm('ground', bm, mat, g, smooth=True)


def mountains(g='land', y0=2600, depth=3600, width=14000, peaks=((120, 3800, 1700, 900), (-4200, None, 900, 1300), (4600, None, 1000, 1400)),
              snow_line=1250, tex='Rock030', tint=(.55, .5, .47)):
    """A snow range to the north (+Y), y0..y0+depth metres away. peaks: (x, y or None for a ridge along y, height, spread).
    The first peak sits on the axis behind a temple at the origin. Snow lies above snow_line on gentle slopes; the
    colour fades to a haze by view distance (the haze colour and strength are keyed by Sky.set). Returns the object."""
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=420, y_segments=140, size=1)
    xs = [v.co.x for v in bm.verts]; ys = [v.co.y for v in bm.verts]; x0, x1, ya, yb = min(xs), max(xs), min(ys), max(ys)
    for v in bm.verts:
        u = (v.co.x - x0) / (x1 - x0); w = (v.co.y - ya) / (yb - ya)
        x = (u - .5) * width; y = y0 + w * depth
        P = Vector((x * .00045, y * .00045, 0))
        ridge = (1 - abs(noise.noise(P))) ** 2 * .6 + (1 - abs(noise.noise(P * 2.3 + Vector((5, 1, 0))))) ** 2 * .3 + (1 - abs(noise.noise(P * 5.1))) ** 2 * .1
        peak = 0
        for px, py, ph, ps in peaks:
            peak += ph * math.exp(-((x - px) / ps) ** 2 - (((y - py) / ps) ** 2 if py is not None else 0))
        h = (peak + 900 * ridge) * math.sin(min(1, w / .35) * math.pi / 2) * (.25 + .75 * min(1, (1 - w) / .15 + .2))
        v.co.x, v.co.y, v.co.z = x, y, h - 40
    mts = core.obj_from_bm('mountains', bm, None, g, smooth=True)
    m = mats.pbr_mat('mountain', tex, .004, tint, 1.0, 1.0)
    nt = m.node_tree; N = nt.nodes; L = nt.links; p = N['Principled BSDF']
    geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'], sep.inputs[0])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .004; nz.inputs['Detail'].default_value = 8
    L.new(geo.outputs['Position'], nz.inputs['Vector'])
    ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 700
    L.new(nz.outputs['Fac'], ad.inputs[0]); L.new(sep.outputs['Z'], ad.inputs[2])
    sepn = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sepn.inputs[0])
    sl = N.new('ShaderNodeMapRange'); sl.inputs[1].default_value = .45; sl.inputs[2].default_value = .75; L.new(sepn.outputs['Z'], sl.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = snow_line; mr.inputs[2].default_value = snow_line + 170; L.new(ad.outputs[0], mr.inputs[0])
    sn = N.new('ShaderNodeMath'); sn.operation = 'MULTIPLY'; L.new(mr.outputs[0], sn.inputs[0]); L.new(sl.outputs[0], sn.inputs[1])
    rock_col = p.inputs['Base Color'].links[0].from_socket
    snow = N.new('ShaderNodeMix'); snow.data_type = 'RGBA'; L.new(sn.outputs[0], snow.inputs[0])
    L.new(rock_col, snow.inputs[6]); snow.inputs[7].default_value = (.92, .94, 1, 1); L.new(snow.outputs[2], p.inputs['Base Color'])
    cdat = N.new('ShaderNodeCameraData'); hz = N.new('ShaderNodeMath'); hz.operation = 'MULTIPLY'; hz.inputs[1].default_value = -1 / 11000
    L.new(cdat.outputs['View Distance'], hz.inputs[0]); ex = N.new('ShaderNodeMath'); ex.operation = 'EXPONENT'; L.new(hz.outputs[0], ex.inputs[0])
    inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = .97; L.new(ex.outputs[0], inv.inputs[1])
    hzc = N.new('ShaderNodeRGB'); hzc.name = 'HAZE'; hzc.outputs[0].default_value = (.6, .7, .85, 1)
    em = N.new('ShaderNodeEmission'); L.new(hzc.outputs[0], em.inputs['Color']); em.inputs['Strength'].default_value = 1
    hzs = N.new('ShaderNodeValue'); hzs.name = 'HAZEK'; hzs.outputs[0].default_value = 1; L.new(hzs.outputs[0], em.inputs['Strength'])
    ms = N.new('ShaderNodeMixShader'); L.new(inv.outputs[0], ms.inputs[0]); L.new(p.outputs[0], ms.inputs[1]); L.new(em.outputs[0], ms.inputs[2])
    L.new(ms.outputs[0], N['Material Output'].inputs['Surface'])
    mts.data.materials.append(m)
    mts['haze'], mts['hazek'] = hzc.name, hzs.name
    return mts, hzc, hzs


def landscape(sky=None, g='land'):
    """Ground + the range; attaches the range's haze to sky so Sky.set keys it. Returns the ground object."""
    P = mats.palette()
    gr = ground(P.GRASS, g)
    _, hzc, hzs = mountains(g)
    if sky: sky.haze, sky.hazek = hzc, hzs
    return gr
