# rk/mats.py: materials. Scanned CC0 PBR sets (ambientCG, in assets/bl/tex/<id>/, fetched by tools/bl_assets.sh) laid by
# box projection in object space so nothing needs UVs; plain Principled materials; emission; procedural stone; a
# volume haze for light shafts; and palette(), the matte stone/brass/lamp set the temple and props are built from.
# Keep 3D matte (owner, Oct 2026: "not too shiny"): roughness high on stone, metals ~.3-.4, low bloom.
import bpy, os
from . import core

TEX = os.path.join(core.ROOT, 'assets/bl/tex')
MATS = {}


def principled(name, col, rough=.8, metal=0., emit=None, estr=0., coat=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    if emit: p.inputs['Emission Color'].default_value = (*emit, 1); p.inputs['Emission Strength'].default_value = estr
    if coat: p.inputs['Coat Weight'].default_value = coat
    MATS[name] = m; return m


def stone_mat(name, col, rough=.85, scale=6., bump=.3, var=.35, bands=0.):
    """Procedural stone: two noises for colour drift and bump; bands > 0 adds carved horizontal mouldings and a lattice."""
    m = principled(name, col, rough); nt = m.node_tree; N = nt.nodes; L = nt.links; p = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord')
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = scale; n1.inputs['Detail'].default_value = 10
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = scale * .12; n2.inputs['Detail'].default_value = 4
    L.new(tc.outputs['Object'], n1.inputs['Vector']); L.new(tc.outputs['Object'], n2.inputs['Vector'])
    ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*[c * (1 - var) for c in col], 1)
    ramp.color_ramp.elements[1].color = (*[min(1, c * (1 + var)) for c in col], 1)
    L.new(n2.outputs['Fac'], ramp.inputs['Fac']); L.new(ramp.outputs['Color'], p.inputs['Base Color'])
    b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump
    h = n1.outputs['Fac']
    if bands:
        tw = N.new('ShaderNodeTexWave'); tw.wave_type = 'BANDS'; tw.bands_direction = 'Z'; tw.inputs['Scale'].default_value = bands
        tw.inputs['Distortion'].default_value = 0
        L.new(tc.outputs['Object'], tw.inputs['Vector'])
        vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = bands * 1.6
        L.new(tc.outputs['Object'], vo.inputs['Vector'])
        mx = N.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = .5
        L.new(tw.outputs['Fac'], mx.inputs[0]); L.new(n1.outputs['Fac'], mx.inputs[2])
        mx2 = N.new('ShaderNodeMath'); mx2.operation = 'MULTIPLY_ADD'; mx2.inputs[1].default_value = .35
        L.new(vo.outputs['Distance'], mx2.inputs[0]); L.new(mx.outputs[0], mx2.inputs[2])
        h = mx2.outputs[0]
    L.new(h, b.inputs['Height']); L.new(b.outputs['Normal'], p.inputs['Normal'])
    return m


def pbr_mat(name, tid, scale=.5, tint=(1, 1, 1), rough_k=1., nk=1., blend=.25, var=0.):
    """A scanned ambientCG set (assets/bl/tex/<tid>/<tid>_2K-JPG_*.jpg) by box projection in object space: scale is
    repeats per metre, tint multiplies the colour, rough_k the roughness, nk the normal strength, var a large-scale
    colour drift block to block (0-.3)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    p = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, scale)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    def img(kind, non_color=False):
        f = os.path.join(TEX, tid, '%s_2K-JPG_%s.jpg' % (tid, kind))
        if not os.path.exists(f): return None
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f, check_existing=True)
        if non_color: t.image.colorspace_settings.name = 'Non-Color'
        t.projection = 'BOX'; t.projection_blend = blend; L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    col = img('Color'); ao = img('AmbientOcclusion', True); rg = img('Roughness', True); nm = img('NormalGL', True)
    if col is None: raise FileNotFoundError('no texture %s in %s: run tools/bl_assets.sh' % (tid, TEX))
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs[0].default_value = 1
    L.new(col.outputs['Color'], mix.inputs[6]); mix.inputs[7].default_value = (*tint, 1)
    out = mix.outputs[2]
    if var:
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .35; L.new(tc.outputs['Object'], nz.inputs['Vector'])
        hv = N.new('ShaderNodeMix'); hv.data_type = 'RGBA'; hv.blend_type = 'MULTIPLY'
        L.new(nz.outputs['Fac'], hv.inputs[0]); L.new(out, hv.inputs[6]); hv.inputs[7].default_value = (1 - var, 1 - var * 1.2, 1 - var * 1.5, 1)
        out = hv.outputs[2]
    if ao:
        m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs[0].default_value = .85
        L.new(out, m2.inputs[6]); L.new(ao.outputs['Color'], m2.inputs[7]); out = m2.outputs[2]
    L.new(out, p.inputs['Base Color'])
    if rg:
        mr = N.new('ShaderNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = rough_k
        L.new(rg.outputs['Color'], mr.inputs[0]); L.new(mr.outputs[0], p.inputs['Roughness'])
    if nm:
        nmap = N.new('ShaderNodeNormalMap'); nmap.inputs['Strength'].default_value = nk
        L.new(nm.outputs['Color'], nmap.inputs['Color']); L.new(nmap.outputs['Normal'], p.inputs['Normal'])
    MATS[name] = m; return m


def emit_mat(name, col, strength):
    """Pure light (flames, a glowing line); give the object visible_shadow = False."""
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes
    N.remove(N['Principled BSDF']); e = N.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = strength
    m.node_tree.links.new(e.outputs[0], N['Material Output'].inputs[0]); MATS[name] = m; return m


def black_stone(name='blackstone'):
    """Polished black granite (a linga, a Nandi): near-black, glossy in patches, a faint bump."""
    m = principled(name, (.025, .023, .021), .16)
    n = m.node_tree.nodes; l = m.node_tree.links
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 9; nz.inputs['Detail'].default_value = 6
    mr = n.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .09; mr.inputs[4].default_value = .38
    l.new(nz.outputs['Fac'], mr.inputs[0]); l.new(mr.outputs[0], n['Principled BSDF'].inputs['Roughness'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .04; l.new(nz.outputs['Fac'], bp.inputs['Height'])
    l.new(bp.outputs['Normal'], n['Principled BSDF'].inputs['Normal'])
    return m


def haze_mat(name='haze', density=.03, anisotropy=.55):
    """A volume for light shafts (sun through a door, lamp glow). Returns (material, its Principled Volume node):
    key node.inputs['Density'] per shot (~.1 for a visible shaft; 0 outdoors)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes
    N.remove(N['Principled BSDF']); pv = N.new('ShaderNodeVolumePrincipled')
    pv.inputs['Density'].default_value = density; pv.inputs['Anisotropy'].default_value = anisotropy
    m.node_tree.links.new(pv.outputs[0], N['Material Output'].inputs['Volume']); MATS[name] = m
    return m, pv


class Palette(dict):
    __getattr__ = dict.__getitem__


_P = None
def palette():
    """The temple set's materials, made once: sandstone ashlar (SAND, SAND_P plainer), the cut face of a section (CUT),
    dark granite floor (GRAN), the sanctum's inner walls (INNER), black stone, brass, copper, kumkum, ash, marigold,
    flame, saffron cloth, earth, ground, thread, and the glowing axis."""
    global _P
    if _P: return _P
    P = Palette()
    P['SAND'] = pbr_mat('sandstone', 'Tiles144', 1.1, (.92, .82, .72), 1.0, 1.5, var=.22)
    P['SAND_P'] = pbr_mat('sand_plain', 'Tiles144', 1.5, (.9, .8, .7), 1.0, 1.1, var=.22)
    P['CUT'] = stone_mat('cutface', (.5, .4, .32), .9, 3, .05, .12)
    P['GRAN'] = pbr_mat('granite_floor', 'Tiles144', .7, (.22, .2, .19), .45, .6)
    P['INNER'] = pbr_mat('inner_wall', 'Tiles144', 1.1, (.32, .27, .23), 1.0, 1.4)
    P['BLACK'] = black_stone()
    P['BRASS'] = principled('brass', (.78, .55, .22), .38, 1.)
    P['COPPER'] = principled('copper', (.80, .38, .22), .32, 1.)
    P['KUM'] = principled('kumkum', (.6, .02, .01), .7)
    P['ASH'] = principled('ash', (.78, .74, .68), .95)
    P['MARI'] = principled('marigold', (1, .38, .02), .75)
    P['FLAME'] = emit_mat('flame', (1, .55, .15), 40)
    P['SAFFRON'] = principled('saffron', (1, .38, .05), .8)
    P['EARTH'] = pbr_mat('earth', 'Ground054', .8, (.62, .45, .32), 1.0, 1.0)
    P['GRASS'] = pbr_mat('ground', 'Ground054', .25, (.75, .62, .45), 1.0, .8, var=.3)
    P['THREAD'] = principled('thread', (.9, .85, .75), .9)
    P['AXIS'] = emit_mat('axis', (1, .75, .35), 30)
    _P = P
    return P
