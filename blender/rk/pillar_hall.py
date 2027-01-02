# rk/pillar_hall.py: the inside of a stone pillar with a crack to look through, and the dark hall of pillars outside it, its great door open on the dusk. Metres; the
# pillar stands at the origin, the hall runs away to -Y.
#   o = inside(); inside.veins.default_value = 9 (how bright the gold light in the stone is); inside.grow.default_value = 0..3.6 (cracks running out from the blow)
#   HV = halves(o)     the pillar torn in two: [(empty, side, object)], move the empties
#   hall(); leaves(k) 0 open .. 1 shut; lamps(lambda i: 0..1) dims each of the six lamps; shard_mat() the broken stone's material
import bpy, bmesh, math
import numpy as np
from mathutils import Vector as V
from . import core, mats, macro as M, titan, temple, props, sculpt as sc


def inside(w=.335, seed=4, tall=1.02, cz=1.30):
    """The hollow we stand in, and the crack we look through (wall at y -1.15 .. -.72). Returns the stone object. w = half the crack's width at its widest."""
    def edge(z, q): u = (z - cz) / tall; return w * np.clip(1 - np.abs(u) ** 2.1, 0, 1) ** .9
    def f(P):
        x, y, z = P; u = (z - cz) / tall; c = .10 * np.sin(z * 4.1 + .6) + .055 * np.sin(z * 10.3 + 1.) ; ja = .050 * np.sign(np.sin(z * 19 + 2 * np.sin(z * 7))) * np.abs(np.sin(z * 19)) ** .5
        n = sc.fbm((x, y, z), 3.2, seed, 4) - .47; n2 = sc.fbm((x, y, z), 11., seed + 2, 3) - .47
        wall = np.maximum(-.74 - y, 0) * 0 + np.maximum(y - .9, -1.16 - y); hol = sc.ell((x, y, z), (0, .08, 1.25), (.92, .92, 1.75)) + .20 * n + .05 * n2; d = np.maximum(wall, -hol)
        l, r = c - edge(z, 0) + ja + .18 * n, c * .8 + edge(z, 1) - ja * .8 + .18 * n + .05 * np.sin(z * 31); g = np.maximum(np.maximum(l - x, x - r), np.maximum(np.abs(z - cz) - tall, y - .1)) + .05 * n2 + .05 * ss_(y, -1.16, -.72)
        d = np.maximum(d, -g)
        for (x0, z0, x1, z1, k) in ((.30, 1.75, .78, 2.25, .020), (-.30, 1.0, -.80, .62, .022), (.25, .80, .70, .45, .016), (-.22, 1.95, -.62, 2.55, .018), (-.28, 1.45, -.74, 1.62, .012)):      # small cracks running off it
            e = sc.seg2(x + .10 * n2 * 2 + .03 * np.sin(z * 24), z + .03 * np.sin(x * 21), ((x0, z0), ((x0 + x1) / 2 + .05, (z0 + z1) / 2 - .04), (x1, z1))); d = np.maximum(d, -np.maximum(e - k * np.clip(1.15 - np.abs(x - x0) / abs(x1 - x0), 0, 1), y - .0))
        return d
    m = mats.pbr_mat('pillarstone', 'Rock030', .75, (.50, .50, .54), 1., 1.3); n = M.NT(m); z = n('TexNoise', Scale=34., Detail=8., Vector=n('TexCoord').outputs['Object']); old = n.p.inputs['Normal'].links[0].from_socket; n.l(n.bump(z.outputs[0], .5, .012, old), n.p.inputs['Normal'])
    # gold light in the stone: thin veins that burn brightest beside the crack
    P_ = n('TexCoord').outputs['Object']; ve = titan.cracks(n, P_, 2.6, .0035, .9); sp = n('SeparateXYZ', Vector=P_); near = n.rng(n.m('ABSOLUTE', sp.outputs[0]), .25, .85, 1., .0); pz = n('TexNoise', Scale=2.2, Detail=2., Vector=P_); K_ = titan.value(n, 9., 'veins'); G_ = titan.value(n, 0., 'grow'); inside.grow = G_; ds = n('VectorMath', {'operation': 'DISTANCE'}); n.l(P_, ds.inputs[0]); ds.inputs[1].default_value = (0, -.9, 1.60); gr = n.m('MINIMUM', n.m('MAXIMUM', n.m('MULTIPLY', n.m('SUBTRACT', G_, ds.outputs['Value']), 4.), 0.), 1.); ve2 = titan.cracks(n, P_, 3.1, .0026, .9, 3.); pq = n('TexNoise', Scale=3.1, Detail=3., Vector=P_); vary = n.rng(pq.outputs[0], .40, .66, .05, 1.); n.p.inputs['Emission Color'].default_value = (1., .50, .12, 1); n.s(n.p.inputs['Emission Strength'], n.m('MULTIPLY', n.m('MAXIMUM', n.m('MULTIPLY', n.m('MULTIPLY', ve, near), n.rng(pz.outputs[0], .46, .62)), n.m('MULTIPLY', n.m('MULTIPLY', n.m('MAXIMUM', n.m('MULTIPLY', ve, .6), ve2), vary), gr)), K_)); inside.veins = K_
    return sc.field_mesh('pillar', f, (-1.25, -1.20, -.35), (1.25, .95, 3.0), .0115, m, 'stone', key=('gown', 'pillar', w, seed, tall, cz, 9))
def ss_(x, a, b): q = np.clip((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)


def hall(g='hall', door=-11.5, lamps=True):
    """A dark hall of carved pillars, its door standing open on the last red of the day."""
    P = mats.palette(); st = mats.pbr_mat('hallstone', 'Tiles144', .8, (.34, .22, .16), 1., 1.2, var=.3); fl = mats.pbr_mat('hallfloor', 'Tiles144', .5, (.20, .13, .10), .42, .5); L = []
    core.box('floor', (0, -8, -.05), (16, 22, .1), fl, g); core.box('ceil', (0, -7, 6.6), (16, 20, .3), st, g)
    for sx in (-1, 1):
        for i in range(4): temple.pillar('hp%d%d' % (sx, i), sx * 2.55, -3.2 - 2.5 * i, 5.6, 0, st, g)
        core.box('side%d' % sx, (sx * 6, -7, 3.2), (.4, 20, 6.6), st, g); core.box('dw%d' % sx, (sx * 4.05, door, 3.2), (5.1, .7, 6.6), st, g); core.box('jamb%d' % sx, (sx * 1.62, door + .42, 2.2), (.34, .2, 4.4), P.BRASS, g, bevel=.03)
    core.box('lintel', (0, door, 5.5), (3.2, .7, 2.2), st, g); core.box('sill', (0, door, .09), (3.2, .9, .18), st, g, bevel=.03); core.box('lintelb', (0, door + .42, 4.45), (3.6, .2, .30), P.BRASS, g, bevel=.03)
    if lamps:
        P.FLAME.node_tree.nodes['Emission'].inputs['Strength'].default_value = 16
        for i, (x, y) in enumerate(((-1.62, -4.4), (1.62, -4.4), (-1.62, -6.9), (1.62, -6.9), (-1.62, -9.4), (1.62, -9.4))): L.append(props.diya_stand('h%d' % i, (x, y, 0), g, h=1.0, energy=26))
    w = M.world([(0., (.05, .02, .04)), (.49, (.95, .13, .03)), (.54, (.62, .07, .07)), (.60, (.20, .045, .14)), (.72, (.05, .03, .13)), (1., (.02, .02, .08))], .8)
    wd = mats.principled('doorwood', (.10, .042, .020), .55); n = M.NT(wd); z = n('TexNoise', Scale=9., Detail=8., Distortion=1.5, Vector=(lambda mp: (mp.inputs['Scale'].__setattr__('default_value', (6, 1, .5)), mp.outputs[0])[1])(n('Mapping', Vector=n('TexCoord').outputs['Object']))); n.l(n.ramp(z.outputs[0], [(.3, (.045, .018, .009)), (.7, (.17, .075, .035))]), n.p.inputs['Base Color']); n.l(n.bump(z.outputs[0], .4, .01), n.p.inputs['Normal']); hall.doors = []
    for q in (-1, 1):
        e = bpy.data.objects.new('leaf%d' % q, None); core.coll(g).objects.link(e); e.location = (q * 1.46, door + .30, .18); hall.doors.append((e, q)); o = core.box('leafw%d' % q, (-q * .73, 0, 2.08), (1.455, .11, 4.14), wd, g, bevel=.01); o.parent = e
        for z_ in (.55, 1.55, 2.55, 3.55):
            b = core.box('strap%d%.1f' % (q, z_), (-q * .72, .062, z_), (1.43, .03, .16), P.BRASS, g, bevel=.008); b.parent = e
            for k in range(5): h = core.lathe('boss', [(.050, 0), (.046, .018), (.022, .040), (0, .046)], P.BRASS, g, loc=(-q * (.16 + .28 * k), .076, z_), segs=20, part=False); h.rotation_euler = (-math.pi / 2, 0, 0); h.parent = e
    leaves(0.); hall.lamps = L; hall.flames = [o for o in bpy.data.objects if o.name.startswith('flame')]; hall.fs = [o.scale.copy() for o in hall.flames]; hall.le = [l.data.energy for l in L]
    hz, pv = props.haze_box((0, -6.5, 3), (11.5, 11, 6.5), 'fx', .016); return L, pv


def leaves(k):
    """0 = the doors stand open, folded outward; 1 = shut."""
    for e, q in hall.doors: e.rotation_euler = (0, 0, q * math.radians(-100) * (1 - k))
def lamps(f):
    """f(i) 0..1: how alive lamp i is (0-1 the nearest pair, 4-5 by the door)."""
    for i, l in enumerate(hall.lamps): l.data.energy = hall.le[i] * f(i)
    for i, o in enumerate(hall.flames): k = max(.0001, f(i * len(hall.lamps) // len(hall.flames))); o.scale = hall.fs[i] * k; o.hide_render = k < .02


def halves(o):
    """Break the pillar down its crack: two pieces, each on its own empty at the foot of the stone."""
    out = []; c = titan.arr(o.data); zz = c[:, 2]; line = .10 * np.sin(zz * 4.1 + .6) + .055 * np.sin(zz * 10.3 + 1.) + .03 * np.sign(np.sin(zz * 23 + 3 * np.sin(zz * 5))) * np.abs(np.sin(zz * 23)); side = c[:, 0] - line; fc = np.empty(len(o.data.polygons) * 3, np.float32); o.data.polygons.foreach_get('center', fc); fc = fc.reshape(-1, 3); z2 = fc[:, 2]; fs = fc[:, 0] - (.10 * np.sin(z2 * 4.1 + .6) + .055 * np.sin(z2 * 10.3 + 1.) + .03 * np.sign(np.sin(z2 * 23 + 3 * np.sin(z2 * 5))) * np.abs(np.sin(z2 * 23)))
    for q in (-1, 1):
        q_ = o.copy(); q_.data = o.data.copy(); core.coll('stone').objects.link(q_); bm = bmesh.new(); bm.from_mesh(q_.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.where(fs * q < 0)[0]], context='FACES'); bm.to_mesh(q_.data); bm.free(); e = bpy.data.objects.new('half%d' % q, None); core.coll('stone').objects.link(e); e.location = (q * .9, .6, 0); q_.parent = e; q_.location = (-q * .9, -.6, 0); out.append((e, q, q_))
    o.hide_render = True; return out


def shard_mat():
    if 'shardm' in mats.MATS: return mats.MATS['shardm']
    m = mats.principled('shardm', (.10, .09, .09), .92); n = M.NT(m); z = n('TexNoise', Scale=22., Detail=8., Vector=n('TexCoord').outputs['Object']); n.l(n.ramp(z.outputs[0], [(.3, (.030, .026, .028)), (.7, (.15, .13, .125))]), n.p.inputs['Base Color']); n.l(n.bump(z.outputs[0], .9, .03), n.p.inputs['Normal']); mats.MATS['shardm'] = m; return m
