# rk/storm.py: a storm at sea: Ocean (a spectral sea with foam, moving on reel time), StormSky (procedural thunderclouds that
# lightning can light from inside), Bolt (a forked lightning bolt with its own light). First used by ad 159 (Surasa).
import bpy, math, random
from mathutils import Vector
from . import core
from .core import K, F
V = Vector


class Ocean:
    """A sea at z = 0. size = one tile in metres; wave = height; the tile repeats rep x rep. Animated by the modifier's time."""
    def __init__(self, g='sea', size=60, rep=7, res=18, wave=1.6, chop=1.25, wind=22, col=(.012, .045, .055), seed=3, speed=1.):
        me = bpy.data.meshes.new('ocean'); o = self.obj = bpy.data.objects.new('ocean', me); core.coll(g).objects.link(o)
        m = o.modifiers.new('ocean', 'OCEAN'); self.mod = m
        m.geometry_mode = 'GENERATE'; m.repeat_x = m.repeat_y = rep; m.resolution = m.viewport_resolution = res
        m.spatial_size = size; m.wave_scale = wave; m.choppiness = chop; m.wind_velocity = wind; m.wave_scale_min = .02
        m.random_seed = seed; m.use_normals = False; m.use_foam = True; m.foam_layer_name = 'foam'; m.foam_coverage = .12
        o.location = (-size * rep / 2, -size * rep / 2, 0)
        end = core.sc.frame_end / core.FPS
        m.time = 0; m.keyframe_insert('time', frame=1); m.time = end * speed; m.keyframe_insert('time', frame=F(end))
        for fc in core.fcurves_of(o.animation_data.action):
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
        mt = bpy.data.materials.new('sea'); mt.use_nodes = True; N = mt.node_tree.nodes; L = mt.node_tree.links; p = N['Principled BSDF']
        p.inputs['Roughness'].default_value = .16; p.inputs['IOR'].default_value = 1.33
        at = N.new('ShaderNodeAttribute'); at.attribute_name = 'foam'
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.4; nz.inputs['Detail'].default_value = 9
        geo = N.new('ShaderNodeNewGeometry'); L.new(geo.outputs['Position'], nz.inputs['Vector'])
        r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .42; r.inputs[2].default_value = .66; L.new(nz.outputs['Fac'], r.inputs[0])
        mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.use_clamp = True; L.new(at.outputs['Fac'], mu.inputs[0]); L.new(r.outputs[0], mu.inputs[1])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(mu.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (*col, 1); mx.inputs[7].default_value = (.55, .66, .68, 1)
        L.new(mx.outputs[2], p.inputs['Base Color'])
        rr = N.new('ShaderNodeMapRange'); L.new(mu.outputs[0], rr.inputs[0]); rr.inputs[3].default_value = .16; rr.inputs[4].default_value = .8; L.new(rr.outputs[0], p.inputs['Roughness'])
        b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .22; b.inputs['Distance'].default_value = .25
        n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.1; n2.inputs['Detail'].default_value = 8; L.new(geo.outputs['Position'], n2.inputs['Vector'])
        L.new(n2.outputs['Fac'], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
        me.materials.append(mt); self.mat = mt


class StormSky:
    """Thunderclouds on a dome: dark (d), a lit break near the horizon in direction `glow`, and `flash` (0..1+) lighting the
    clouds from inside. set(t, k, flash, warm): warm 1 turns the break to sunrise gold."""
    def __init__(self, glow=(0, 1, .1)):
        w = bpy.data.worlds.new('storm'); core.sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links; self.bg = N['Background']
        def M(op, a, b=None, clamp=False):
            m = N.new('ShaderNodeMath'); m.operation = op; m.use_clamp = clamp
            for i, v in enumerate((a, b)):
                if v is None: continue
                if isinstance(v, (int, float)): m.inputs[i].default_value = v
                else: L.new(v, m.inputs[i])
            return m.outputs[0]
        def mix(f, a, b, mode='MIX'):
            x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode
            for i, v in ((0, f), (6, a), (7, b)):
                if isinstance(v, (int, float)): x.inputs[i].default_value = v
                elif isinstance(v, tuple): x.inputs[i].default_value = (*v, 1)
                else: L.new(v, x.inputs[i])
            return x.outputs[2]
        def scale(col, k):
            c = N.new('ShaderNodeVectorMath'); c.operation = 'SCALE'
            if isinstance(col, tuple): c.inputs[0].default_value = col
            else: L.new(col, c.inputs[0])
            L.new(k, c.inputs['Scale']); return c.outputs[0]
        self.fl = N.new('ShaderNodeValue'); self.wm = N.new('ShaderNodeValue'); self.dr = N.new('ShaderNodeValue')
        tc = N.new('ShaderNodeTexCoord'); nr = N.new('ShaderNodeVectorMath'); nr.operation = 'NORMALIZE'; L.new(tc.outputs['Generated'], nr.inputs[0])
        sp = N.new('ShaderNodeSeparateXYZ'); L.new(nr.outputs[0], sp.inputs[0]); z = M('MAXIMUM', sp.outputs[2], .012)
        iz = M('ADD', z, .22); cx = N.new('ShaderNodeCombineXYZ')                      # project on a cloud deck: flat, streaming to the horizon
        L.new(M('DIVIDE', sp.outputs[0], iz), cx.inputs[0]); L.new(M('ADD', M('DIVIDE', sp.outputs[1], iz), self.dr.outputs[0]), cx.inputs[1])
        def cloud(s, det, dist, off):
            n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = det; n.inputs['Distortion'].default_value = dist
            mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = off; L.new(cx.outputs[0], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector']); return n.outputs['Fac']
        a = cloud(1.05, 11, .55, (0, 0, 0)); b = cloud(2.7, 10, .3, (4, 1, 0))
        f = M('ADD', M('MULTIPLY', a, .72), M('MULTIPLY', b, .28)); r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs[1].default_value = .36; r.inputs[2].default_value = .64; L.new(f, r.inputs[0]); c = r.outputs[0]
        base = mix(c, (.010, .016, .026), (.115, .150, .185))
        dt = N.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; L.new(nr.outputs[0], dt.inputs[0]); dt.inputs[1].default_value = V(glow).normalized()
        g = M('POWER', M('MAXIMUM', dt.outputs['Value'], 0.), 5.); low = M('POWER', M('SUBTRACT', 1., M('MULTIPLY', z, 1.7), True), 3.)
        gl = M('MULTIPLY', M('MULTIPLY', g, low), M('ADD', M('MULTIPLY', c, .75), .35))
        gc = mix(self.wm.outputs[0], (.34, .52, .56), (1.5, .62, .18)); out = mix(1., base, scale(gc, gl), 'ADD')
        out = mix(1., out, scale((.50, .66, 1.), M('MULTIPLY', M('MULTIPLY', M('POWER', c, 2.2), self.fl.outputs[0]), M('ADD', g, .25))), 'ADD')
        self.fog = N.new('ShaderNodeRGB'); l0 = M('SUBTRACT', 1.10, M('MULTIPLY', z, 4.6), True); lowk = M('MULTIPLY', M('MULTIPLY', l0, l0), M('SUBTRACT', 3., M('MULTIPLY', l0, 2.))); out = mix(lowk, out, (0., 0., 0.)); hz = N.new('ShaderNodeVectorMath'); hz.operation = 'SCALE'; L.new(self.fog.outputs[0], hz.inputs[0]); L.new(lowk, hz.inputs['Scale']); out = mix(1., out, hz.outputs[0], 'ADD')   # the horizon melts into the fog
        self.tint = N.new('ShaderNodeRGB'); self.tint.outputs[0].default_value = (1, 1, 1, 1); L.new(mix(1., out, self.tint.outputs[0], 'MULTIPLY'), self.bg.inputs[0])   # tint: (1.6, .45, .25) turns the storm to the end of the world

    def set(self, t, k=1., flash=0., warm=0., interp='CONSTANT'):
        K(self.bg.inputs[1], 'default_value', t, k, interp); K(self.fl.outputs[0], 'default_value', t, flash, interp); K(self.wm.outputs[0], 'default_value', t, warm, interp)

    def drift(self, t0, t1, d): K(self.dr.outputs[0], 'default_value', t0, 0., 'LINEAR'); K(self.dr.outputs[0], 'default_value', t1, d, 'LINEAR')


def bolt(name, a, b, r=.12, seed=1, g='bolts', col=(.75, .86, 1.), strength=60.):
    """A forked bolt from a to b as one emissive curve."""
    rnd = random.Random(seed); cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 1
    def path(p, q, depth, k):
        n = 14 if depth == 0 else 8; d = (V(q) - V(p)); L_ = d.length; pts = [V(p)]
        for i in range(1, n + 1):
            j = V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-.4, .4))) * L_ * .055 * (i < n or depth > 0); pts.append(V(p) + d * i / n + j)
        s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
        for i, (sp, x) in enumerate(zip(s.points, pts)): sp.co = (*x, 1); sp.radius = k * (1 - .5 * i / n if depth == 0 else 1 - i / n)
        if depth < 2:
            for i in range(2, n - 1):
                if rnd.random() < .42: e = pts[i] + (d.normalized() + V((rnd.uniform(-1, 1), rnd.uniform(-.5, .5), rnd.uniform(-.2, .3)))) * L_ * rnd.uniform(.12, .3); path(pts[i], e, depth + 1, k * .45)
    path(a, b, 0, 1.); from . import mats
    cu.materials.append(mats.emit_mat(name, col, strength)); o = bpy.data.objects.new(name, cu); o.visible_shadow = False; core.coll(g).objects.link(o); return o


class Fog:
    """Distance haze inside every material (cheaper and cleaner than a volume): Fog(sky, [materials]); set(t, col, dist): at `dist`
    metres 63 % of the colour is fog. The storm sky's horizon takes the same colour, so the sea has no edge."""
    def __init__(self, sky, materials):
        self.sky = sky; gt = bpy.data.node_groups.new('fog', 'ShaderNodeTree'); I = gt.interface
        I.new_socket('S', in_out='INPUT', socket_type='NodeSocketShader'); I.new_socket('S', in_out='OUTPUT', socket_type='NodeSocketShader')
        N = gt.nodes; L = gt.links; gi = N.new('NodeGroupInput'); go = N.new('NodeGroupOutput'); self.c = N.new('ShaderNodeRGB'); self.d = N.new('ShaderNodeValue'); self.d.outputs[0].default_value = 1e5
        self.low = N.new('ShaderNodeValue'); self.low.outputs[0].default_value = 0.; self.hz = N.new('ShaderNodeValue'); self.hz.outputs[0].default_value = 10.   # low: this many times thicker at the ground, thinning over hz metres (legs of a giant lost in dust)
        ge = N.new('ShaderNodeNewGeometry'); sz = N.new('ShaderNodeSeparateXYZ'); L.new(ge.outputs['Position'], sz.inputs[0])
        def M(op, a, b): m_ = N.new('ShaderNodeMath'); m_.operation = op; [L.new(v, m_.inputs[i]) if hasattr(v, 'links') else setattr(m_.inputs[i], 'default_value', v) for i, v in enumerate((a, b))]; return m_.outputs[0]
        dens = M('ADD', 1., M('MULTIPLY', self.low.outputs[0], M('EXPONENT', M('DIVIDE', M('MULTIPLY', M('MAXIMUM', sz.outputs[2], 0.), -1.), self.hz.outputs[0]), 0.)))
        cd = N.new('ShaderNodeCameraData'); q = N.new('ShaderNodeMath'); q.operation = 'DIVIDE'; L.new(M('MULTIPLY', cd.outputs['View Distance'], dens), q.inputs[0]); L.new(self.d.outputs[0], q.inputs[1])
        e = N.new('ShaderNodeMath'); e.operation = 'MULTIPLY'; e.inputs[1].default_value = -1; L.new(q.outputs[0], e.inputs[0]); x = N.new('ShaderNodeMath'); x.operation = 'EXPONENT'; L.new(e.outputs[0], x.inputs[0]); o = N.new('ShaderNodeMath'); o.operation = 'SUBTRACT'; o.inputs[0].default_value = 1; L.new(x.outputs[0], o.inputs[1])
        lp = N.new('ShaderNodeLightPath'); k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L.new(o.outputs[0], k.inputs[0]); L.new(lp.outputs['Is Camera Ray'], k.inputs[1])
        em = N.new('ShaderNodeEmission'); L.new(self.c.outputs[0], em.inputs[0]); m = N.new('ShaderNodeMixShader'); L.new(k.outputs[0], m.inputs[0]); L.new(gi.outputs[0], m.inputs[1]); L.new(em.outputs[0], m.inputs[2]); L.new(m.outputs[0], go.inputs[0])
        for mt in materials:
            n = mt.node_tree.nodes; out = next(z for z in n if z.type == 'OUTPUT_MATERIAL'); src = out.inputs['Surface'].links[0].from_socket; g = n.new('ShaderNodeGroup'); g.node_tree = gt; mt.node_tree.links.new(src, g.inputs[0]); mt.node_tree.links.new(g.outputs[0], out.inputs['Surface'])

    def set(self, t, col, dist, interp='CONSTANT'):
        K(self.c.outputs[0], 'default_value', t, (*col, 1), interp); K(self.d.outputs[0], 'default_value', t, dist, interp); K(self.sky.fog.outputs[0], 'default_value', t, (*col, 1), interp)
