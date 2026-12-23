# rk/clay_cast.py: the claymation cast built on rk/clay_people.py. Each builder makes its character at the origin
# (facing -Y) in its own collection and returns a dict: 'face' (a clay_people.Face), 'root' (the bust's root empty: key
# it to place the character per shot), and the loose parts (hands, feet) as root empties to key on their own.
#   munna(): a boy of ten in a mustard kurta; his legs and feet (backward, or in tied leather jootis) separately
#   dadi(): an old widow in a white saree, the pallu over her head; deep-set eyes, wrinkles; her two hands
#   churel(): the same mother made to frighten: gaunt, cracked, amber eyes in black sockets, teeth (the 2nd cut)
#   chudail(): the mother who died in childbirth: pale grey-blue clay, glowing pale eyes, sindoor, long black hair,
#              a red bridal saree, backward feet with silver payal; full figure, and her reaching hand
# First used by reel/chudail-ulte-pair.
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler
from . import core, toy, clay_people as cp
from .clay_people import D2R

M = {}


def mats():
    if M: return M
    f = toy.felt
    M.update(
        m_skin=cp.skin('m_skin', '#C58757'), m_lid=cp.skin('m_lid', '#B87A4C'), m_eye=cp.eye_mat('m_eye', '#5E3216', pupil=.3, iris=.68, glow=.0001),
        d_skin=cp.skin('d_skin', '#A9744C'), d_lid=cp.skin('d_lid', '#9A6844'), d_eye=cp.eye_mat('d_eye', '#4A3A30', pupil=.28, iris=.62, sclera_hex='#EDE3D0'),
        c_skin=cp.skin('c_skin', '#A9B6BA', sss=.25), c_lid=cp.skin('c_lid', '#97A4AA', sss=.2),
        c_eye=cp.eye_mat('c_eye', '#D8F2F6', pupil=.16, iris=.64, glow=3.5, ring_hex='#6A8A92', sclera_hex='#E2E6E2'),
        brow=f('brow', '#1C130F', fuzz=.2), grey_brow=f('grey_brow', '#A8A097', fuzz=.3),
        lip=f('lip', '#7A3A2C', fuzz=.05), d_lip=f('d_lip', '#6E3A2C', fuzz=.05), c_lip=f('c_lip', '#4A1820', fuzz=.05),
        mouthin=f('mouthin', '#220A08', fuzz=0), wrinkle=f('wrinkle', '#7A4E32', fuzz=.05), c_wrinkle=f('c_wrinkle', '#7E8C92', fuzz=.05),
        kohl=f('kohl', '#0E0A0C', fuzz=0, rough=.4), sindoor=f('sindoor', '#C8141C', fuzz=.3), bindi=cp.glossy('bindi', '#B0101A', .3, .3),
        hair=cp.hair_mat('hair', '#1B1311'), c_hair=cp.hair_mat('c_hair', '#0B0809', grooves=90, sheen=.12), grey=cp.hair_mat('grey', '#C9C2B8', grooves=80),
        kurta=cp.cloth('kurta', '#C8933A'), pyjama=cp.cloth('pyjama', '#D9CBB0'), leather=f('leather', '#5A3A22', rough=.6, sheen=.25, fuzz=.25, scale=300),
        cord=f('cord', '#9B8A6A', fuzz=.4, scale=500), saree_w=cp.cloth('saree_w', '#E6DECF'), border_w=cp.cloth('border_w', '#7D2A22'),
        saree_r=cp.cloth('saree_r', '#8E1820'), border_r=toy.gold('border_r', '#B8903C', rough=.5, metal=.3), blouse=cp.cloth('blouse', '#5E0E14'),
        silver=toy.felt('silver', '#C8CCD0', rough=.3, sheen=.1, fuzz=.02, metal=.7), bangle_r=cp.glossy('bangle_r', '#9A1020', .25, .4),
        bangle_g=cp.glossy('bangle_g', '#1E6B3A', .25, .4), tear=cp.glossy('tear', '#DDE8EE', .05, 1.), kohl_tear=cp.glossy('kohl_tear', '#141012', .2, .8),
    )
    return M


def eyelids_skin(P, lid):
    P['lid'] = lid; return P


def wrinkles(face, cname, mat, lines, r=.0022):
    """Lines (lists of (x, dz) in head units, dz from the head centre) snapped onto the face, parented to the neck."""
    out = []
    for i, pts in enumerate(lines):
        p3 = []
        for x, z in pts:
            l, n = face.surface.hit(x, face.H + z)
            if l is not None: p3.append(l + n * .0012)
        if len(p3) > 1:
            o = cp.rope('%s_wr%d' % (cname, i), p3, r, mat, cname, r1=r * .5, segs=8); o.parent = face.pivot; out.append(o)
    return out


# ------------------------------------------------------------------ Munna
def munna(cname='munna'):
    m = mats()
    P = dict(skin=m['m_skin'], lid=m['m_lid'], eye=m['m_eye'], brow=m['brow'], mouth=m['lip'], mouthin=m['mouthin'],
             H=.165, cr=(.118, .114, .13), jaw=(.082, .085, .08), jawz=.5, chin=.8, cheek=.7, neck=.034, nose='kid',
             er=.036, ex=.054, ez=.004, sink=.45, brow_r=.0058, brow_z=1.35, brow_w=.05, mouthz=.56, mouth_w=.024)
    face, root, skull = cp.build_head(cname, P, cname)
    a, b, c = P['cr']; H = P['H']
    hc = cp.clay(cname + '_hair', m['hair'], cname, res=.0035)
    hc.e((0, .016, H + .024), (a * 1.05, b * 1.07, c * .98))
    hc.e((0, -b * .95, H - c * .08), (a * 1.15, b * .72, c * .8), neg=True)
    for x, z, ang in ((-.075, .1, -25), (-.04, .118, -10), (-.005, .124, 4), (.035, .12, 16), (.07, .104, 28)):
        hc.e((x, -b * .8, H + z), (.022, .02, .036), rot=(-50 * D2R, ang * D2R, 0))
    for s in (-1, 1): hc.e((s * a * .95, -b * .25, H + c * .05), (.022, .03, .05), rot=(0, 0, 0))
    for x, y, z in ((-.03, .0, 1.0), (.025, .03, .98), (.055, -.03, .9), (-.06, .05, .9)):
        hc.e((x, y, H + c * z), (.028, .028, .026), rot=(.4, .3, 0))
    hc.o.parent = face.pivot
    # a little worry line and the kid's eye bags (tired, scared)
    wrinkles(face, cname, m['wrinkle'], [[(-.06, -.042), (-.054, -.046), (-.04, -.045)], [(.04, -.045), (.054, -.046), (.06, -.042)]], r=.0016)
    # body: kurta (shoulders, chest, the placket and collar), arms down
    kc = cp.clay(cname + '_kurta', m['kurta'], cname, res=.005)
    kc.e((0, .02, -.15), (.155, .095, .13)); kc.e((0, .012, -.05), (.1, .072, .05))
    for s in (-1, 1): kc.s((s * .13, .02, -.08), (s * .16, .035, -.3), .046)
    kc.o.parent = root
    pl = cp.rope(cname + '_placket', [(0, -.074, -.02), (0, -.088, -.07), (0, -.096, -.13)], .005, m['border_w'], cname); pl.parent = root
    col = cp.rope(cname + '_collar', [(-.045, -.03, -.005), (-.03, -.062, -.012), (0, -.072, -.016), (.03, -.062, -.012), (.045, -.03, -.005)], .007, m['kurta'], cname)
    col.parent = root
    # a tear (hidden until keyed)
    tear = cp.blob(cname + '_tear', (0, 0, 0), (.006, .005, .008), m['tear'], cname); tear.parent = face.pivot
    tear.hide_render = True
    face.tears.append(tear)
    return dict(face=face, root=root, P=P)


def munna_hands(cname='munna_h'):
    """Munna's two hands (right r, left l) as root empties."""
    m = mats()
    r, _ = cp.hand(cname + '_r', m['m_skin'], cname, r=.0115, L=.1, curl=(35, 40, 45, 50), thumb=(20, 20), side=1)
    l, _ = cp.hand(cname + '_l', m['m_skin'], cname, r=.0115, L=.1, curl=(35, 40, 45, 50), thumb=(20, 20), side=-1)
    sl = []
    for nm, h in (('r', r), ('l', l)):
        s = cp.clay(cname + '_sl' + nm, m['kurta'], cname, res=.004); s.s((0, 0, -.045), (0, 0, -.22), .036); s.o.parent = h; sl.append(s)
    return dict(r=r, l=l)


def munna_legs(cname='munna_legs'):
    """His shins (pyjama rolled to the calf) and two feet, backward, with a leather jooti over each (tied at the ankle
    with cord, round at both ends so you can't tell which way it points). Keys: the jootis' visibility and the cords."""
    m = mats()
    out = {'feet': [], 'jooti': [], 'cords': []}
    root = cp.empty(cname + '_root', (0, 0, 0), None, cname)
    for s in (-1, 1):
        f, cl = cp.foot(cname + '_f%d' % s, m['m_skin'], cname, r=.032, L=.15, backward=True, shin=.26)
        f.location = (s * .065, 0, 0); f.parent = root; out['feet'].append(f)
        pj = cp.clay(cname + '_pj%d' % s, m['pyjama'], cname, res=.004)
        pj.e((0, .008, .21), (.036, .036, .03)); pj.s((0, .008, .21), (0, .008, .42), .033); pj.o.parent = f
        # the jooti: a round leather pouch over the foot, its mouth gathered at the ankle by a cord
        jc = cp.clay(cname + '_j%d' % s, m['leather'], cname, res=.003)
        jc.e((0, .02, .03), (.04, .1, .034)); jc.e((0, .0, .06), (.036, .045, .03)); jc.e((0, .1, .026), (.034, .05, .026))   # covers the toes
        jc.o.parent = f; out['jooti'].append(jc.o)
        cords = []
        for k in range(3):
            z = .072 + k * .014; pts = [(math.cos(a) * .036, .004 + math.sin(a) * .036, z + .004 * math.sin(3 * a)) for a in [i / 24 * 2 * math.pi for i in range(25)]]
            o = cp.rope(cname + '_cd%d%d' % (s, k), pts, .0035, m['cord'], cname); o.parent = f; cords.append(o)
        knot = cp.blob(cname + '_kn%d' % s, (0, -.04, .086), (.008, .007, .008), m['cord'], cname); knot.parent = f; cords.append(knot)
        for e in (-1, 1):
            o = cp.rope(cname + '_tail%d%d' % (s, e), [(0, -.04, .086), (e * .01, -.048, .07), (e * .014, -.05, .05)], .003, m['cord'], cname)
            o.parent = f; cords.append(o)
        out['cords'].append(cords)
    out['root'] = root
    return out


# ------------------------------------------------------------------ Dadi
def hood(name, c, half, mat, cname, open_front=.32, open_top=.55, bottom=-.9, thick=.008):
    """A cloth hood: an ellipsoid shell around a head with the face cut out (the pallu over Dadi's head)."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=1)
    kill = [v for v in bm.verts if (v.co.y < -open_front and v.co.z < open_top) or v.co.z < bottom]
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    for v in bm.verts:
        v.co = Vector((v.co.x * half[0], v.co.y * half[1], v.co.z * half[2])) + Vector(c)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); me.materials.append(mat); core.coll(cname).objects.link(o)
    sd = o.modifiers.new('t', 'SOLIDIFY'); sd.thickness = thick; sd.offset = 1
    sb = o.modifiers.new('s', 'SUBSURF'); sb.levels = 1; sb.render_levels = 2
    return o


def dadi(cname='dadi'):
    m = mats()
    P = dict(skin=m['d_skin'], lid=m['d_lid'], eye=m['d_eye'], brow=m['grey_brow'], mouth=m['d_lip'], mouthin=m['mouthin'],
             H=.15, cr=(.1, .104, .122), jaw=(.07, .078, .085), jawz=.52, chin=.9, cheek=.35, neck=.028, nose='old', nosez=.12,
             er=.03, ex=.045, ez=.006, sink=.58, brow_r=.0045, brow_z=1.45, brow_w=.045, mouthz=.6, mouth_w=.022, etilt=6)
    face, root, skull = cp.build_head(cname, P, cname)
    a, b, c = P['cr']; H = P['H']
    # eye bags, forehead lines, crow's feet, the folds from nose to mouth, a pursed chin
    wl = [[(-.05, .085), (-.02, .093), (.02, .093), (.05, .085)], [(-.045, .1), (0, .107), (.045, .1)],
          [(-.04, .07), (-.015, .076), (.015, .076), (.04, .07)]]
    for s in (-1, 1):
        wl += [[(s * .028, -.032), (s * .045, -.04), (s * .062, -.034)], [(s * .03, -.043), (s * .046, -.052), (s * .06, -.047)],
               [(s * .074, .012), (s * .085, .004)], [(s * .074, -.002), (s * .084, -.01)],
               [(s * .026, -.045), (s * .036, -.068), (s * .036, -.088)]]
    wrinkles(face, cname, m['wrinkle'], wl, r=.0022)
    # grey hair at the parting, then the pallu (hood) over it, its border
    gh = cp.clay(cname + '_hair', m['grey'], cname, res=.0035)
    gh.e((0, .01, H + .02), (a * 1.03, b * 1.04, c * .96)); gh.e((0, -b * .95, H - c * .2), (a * 1.2, b * .7, c * .9), neg=True)
    gh.e((0, b * .9, H - .01), (.035, .03, .03))    # a bun
    gh.o.parent = face.pivot
    hd = hood(cname + '_hood', (0, .012, H + .004), (a * 1.32, b * 1.3, c * 1.2), m['saree_w'], cname, open_front=.3, open_top=.62, bottom=-.95)
    hd.parent = face.pivot
    hc_, hh = (0, .012, H + .004), (a * 1.32, b * 1.3, c * 1.2); fo, ft = .3, .62; edge = []
    zt = ft; rt = math.sqrt(1 - zt * zt)
    for k in range(21):      # the top of the opening, side to side across the forehead
        y = -fo - (math.sqrt(max(0, rt * rt - fo * fo)) * 0 + (rt - fo) * math.sin(math.pi * k / 20)); x = -math.sqrt(max(0, rt * rt - y * y)) * math.cos(math.pi * k / 20) / max(1e-6, abs(math.cos(math.pi * k / 20))) if k not in (10,) else 0
        x = math.copysign(math.sqrt(max(0, rt * rt - y * y)), -1 if k < 10 else 1) if k != 10 else 0
        edge.append((x, y, zt))
    side = []
    rs = math.sqrt(1 - fo * fo); f0 = math.asin(ft / rs)
    for k in range(1, 25):   # down the right side to under the jaw
        ph = f0 - (f0 + math.radians(60)) * k / 24; side.append((rs * math.cos(ph), -fo, rs * math.sin(ph)))
    edge = [(-x, y, z) for x, y, z in reversed(side)] + edge + side
    edge = [(hc_[0] + x * hh[0] * 1.02, hc_[1] + y * hh[1] * 1.02, hc_[2] + z * hh[2] * 1.02) for x, y, z in edge]
    bo = cp.rope(cname + '_hem', edge, .005, m['border_w'], cname); bo.parent = face.pivot
    # body: the saree over the shoulders, the pallu falling down the front, thin arms in it
    bd = cp.clay(cname + '_body', m['saree_w'], cname, res=.005)
    bd.e((0, .03, -.14), (.14, .095, .13)); bd.e((0, .02, -.04), (.09, .07, .06))
    for s in (-1, 1): bd.s((s * .12, .03, -.07), (s * .14, .04, -.28), .042)
    bd.s((-.03, -.07, -.02), (-.1, -.06, -.3), .03)        # the pallu's fall across her chest
    bd.o.parent = root
    pb = cp.rope(cname + '_pb', [(-.02, -.1, .0), (-.06, -.1, -.12), (-.1, -.085, -.3)], .0045, m['border_w'], cname); pb.parent = root
    tear = cp.blob(cname + '_tear', (0, 0, 0), (.005, .004, .007), m['tear'], cname); tear.parent = face.pivot; tear.hide_render = True
    face.tears.append(tear)
    return dict(face=face, root=root, P=P)


def dadi_hand(name, curl=(25, 28, 30, 34), thumb=(30, 25), side=1, cname='dadi_h'):
    m = mats()
    h, cl = cp.hand(name, m['d_skin'], cname, r=.0105, L=.11, curl=curl, thumb=thumb, side=side, bony=.6, spread=6)
    sl = cp.clay(name + '_sl', m['saree_w'], cname, res=.004); sl.s((0, 0, -.05), (0, 0, -.25), .034); sl.o.parent = h
    b1 = toy.cuff(name + '_bg', (0, 0, -.04), (0, 0, .0), .5, .027, .0032, m['silver']); cp.put(b1, cname); b1.parent = h
    return h


# ------------------------------------------------------------------ the chudail
def long_hair(name, face, P, mat, cname, n=70, length=.55, front=.5, seed=3, part=True):
    """Long straight black hair from a centre parting: strands over the scalp, past the ears, falling to the chest
    (front share `front`) and down the back."""
    rnd = random.Random(seed); a, b, c = P['cr']; H = P['H']; out = []
    bm = bmesh.new()
    def ring_pts(pts, r):
        return pts
    for i in range(n):
        s = -1 if i % 2 else 1
        u = rnd.random()                      # 0 = at the front of the parting, 1 = at the crown
        th = (.12 + .7 * rnd.random())        # how far down the side of the head the strand starts its fall
        y0 = -b * (.75 - 1.5 * u)
        start = Vector((s * .004, y0, H + c * (1.02 - .2 * abs(u - .45))))
        side = Vector((s * a * (1.06 + .05 * rnd.random()), y0 * .8 + b * .1, H + c * (.15 - .3 * th)))
        fr = rnd.random() < front
        if fr: yfall, xfall = -b * (.15 + .45 * rnd.random()), s * a * (.8 + .4 * rnd.random())
        else: yfall, xfall = b * (.95 + .35 * rnd.random()), s * a * (1.05 * rnd.random())
        if not fr: side = Vector((side.x * .8, b * (.6 + .3 * u), side.z))
        L_ = length * (.75 + .3 * rnd.random())
        pts = [start, start.lerp(side, .5) + Vector((0, 0, c * .12)), side,
               Vector((xfall, yfall, H - c * .9)), Vector((xfall * 1.08 + s * .01 * rnd.random(), yfall * 1.05, H - c - L_ * .5)),
               Vector((xfall * 1.12, yfall * 1.1, H - c - L_))]
        r0 = .0065 + .004 * rnd.random()
        o = cp.rope('%s_%d' % (name, i), pts, r0, mat, cname, r1=r0 * .45, segs=8)
        if o: o.parent = face.pivot; out.append(o)
    # a cap over the scalp so no skin shows between strands, the parting with sindoor down its middle
    cap = cp.clay(name + '_cap', mat, cname, res=.0035)
    cap.e((0, .012, H + .02), (a * 1.04, b * 1.05, c * .97)); cap.e((0, -b * .95, H - c * .2), (a * 1.2, b * .66, c * .92), neg=True)
    # the curtain down her back, so nothing pale shows between the strands from behind
    cap.e((0, b * .85, H - c * .9), (a * 1.0, b * .35, c * .5)); cap.e((0, b * 1.05, H - c - length * .45), (a * .95, b * .25, length * .5))
    cap.o.parent = face.pivot
    return out, cap.o


def chudail(cname='chudail'):
    m = mats()
    P = dict(skin=m['c_skin'], lid=m['c_lid'], eye=m['c_eye'], brow=m['brow'], mouth=m['c_lip'], mouthin=m['mouthin'],
             H=.14, cr=(.095, .1, .118), jaw=(.066, .075, .08), jawz=.52, chin=.7, cheek=.3, neck=.026, nose='fine', nosez=.14,
             er=.029, ex=.042, ez=.008, sink=.52, brow_r=.0038, brow_z=1.4, brow_w=.042, mouthz=.6, mouth_w=.02, etilt=-4)
    face, root, skull = cp.build_head(cname, P, cname)
    a, b, c = P['cr']; H = P['H']
    # kohl round the eyes, dark hollows under them, the sindoor line in the parting and a bindi
    kl = []
    for s in (-1, 1):
        kl.append([(s * .02, -.002), (s * .03, -.026), (s * .045, -.033), (s * .06, -.026), (s * .072, -.008)])
    wrinkles(face, cname + 'k', m['kohl'], kl, r=.0026)
    wrinkles(face, cname + 'h', m['c_wrinkle'], [[(s * .025, -.04), (s * .043, -.048), (s * .06, -.042)] for s in (-1, 1)], r=.003)
    hair, cap = long_hair(cname + '_hair', face, P, m['c_hair'], cname)
    sp = cp.rope(cname + '_sindoor', [(0, -b * .78, H + c * .9), (0, -b * .4, H + c * 1.0), (0, 0, H + c * 1.0)], .0032, m['sindoor'], cname)
    sp.parent = face.pivot
    l, n = face.surface.hit(0, H + c * .42)
    bi = cp.blob(cname + '_bindi', l + n * .001, (.0065, .003, .0065), m['bindi'], cname); bi.parent = face.pivot
    # kohl tears (hidden until keyed: they run down while she speaks)
    kt = []
    for s in (-1, 1):
        pts = []
        for x, z in ((s * .045, -.038), (s * .05, -.06), (s * .052, -.085), (s * .05, -.11)):
            l2, n2 = face.surface.hit(x, H + z)
            if l2 is not None: pts.append(l2 + n2 * .0015)
        o = cp.rope(cname + '_kt%d' % s, pts, .0025, m['kohl_tear'], cname, r1=.0015); o.parent = face.pivot; o.hide_render = True; kt.append(o)
    face.tears += kt
    # the body: blouse, the saree's pleated skirt (a lathe with folds), the pallu over the left shoulder, arms
    body = cp.empty(cname + '_body', (0, 0, 0), root, cname)
    bl = cp.clay(cname + '_torso', m['blouse'], cname, res=.005)
    bl.e((0, .02, -.13), (.115, .075, .12)); bl.e((0, .015, -.03), (.075, .055, .05))
    bl.e((0, .02, -.3), (.095, .065, .08))
    bl.o.parent = body
    for s in (-1, 1):
        ar = cp.clay(cname + '_arm%d' % s, m['c_skin'], cname, res=.004)
        ar.s((s * .1, .03, -.07), (s * .13, .03, -.32), .026); ar.s((s * .13, .03, -.32), (s * .12, .0, -.56), .021)
        ar.o.parent = body
        for k in range(4):
            bg = toy.cuff(cname + '_bg%d%d' % (s, k), (s * .13, .03, -.32), (s * .12, .0, -.56), .78 + k * .03, .027, .0035,
                          m['bangle_r'] if k % 2 == 0 else m['border_r'])
            cp.put(bg, cname); bg.parent = body
    prof = [(.0, -1.33), (.19, -1.33), (.2, -1.26), (.19, -1.0), (.16, -.7), (.12, -.45), (.1, -.36), (.0, -.36)]
    sk = toy.lathe(cname + '_skirt', [(r, z) for r, z in prof], m['saree_r'], segs=96); cp.put(sk, cname); sk.parent = body
    dm = sk.modifiers.new('folds', 'DISPLACE'); tx = bpy.data.textures.new(cname + '_folds', 'STUCCI'); tx.noise_scale = .06
    tx = bpy.data.textures.new(cname + '_pleat', 'WOOD'); tx.wood_type = 'BANDS'; tx.noise_basis_2 = 'SIN'; tx.noise_scale = .03
    dm.texture = tx; dm.strength = .012; dm.texture_coords = 'OBJECT'
    hem = cp.rope(cname + '_hemr', [(.195 * math.cos(a_), .195 * math.sin(a_), -1.31) for a_ in [i / 64 * 2 * math.pi for i in range(65)]], .008, m['border_r'], cname)
    hem.parent = body
    pa = cp.clay(cname + '_pallu', m['saree_r'], cname, res=.005)
    pa.s((.08, -.02, .0), (.1, .08, -.6), .045); pa.s((.1, .08, -.6), (.12, .12, -1.1), .05)
    pa.o.parent = body
    pf = toy.rope(cname + '_pfall', [(.09, -.05, .0), (.02, -.085, -.12), (-.06, -.09, -.26), (-.11, -.08, -.4)], .045, m['saree_r'], flat=.25); cp.put(pf, cname); pf.parent = body
    pb = cp.rope(cname + '_pb', [(.1, -.085, .0), (-.02, -.105, -.2), (-.12, -.1, -.4)], .006, m['border_r'], cname); pb.parent = body
    # her feet under the hem, backward, with silver payal
    feet = []
    for s in (-1, 1):
        f, _ = cp.foot(cname + '_ft%d' % s, m['c_skin'], cname, r=.03, L=.16, backward=True, shin=.2)
        f.location = (s * .06, 0, -1.42); f.parent = body; feet.append(f)
        py = toy.beads(cname + '_payal%d' % s, [(math.cos(a_) * .03, math.sin(a_) * .03, .05) for a_ in [i / 30 * 2 * math.pi for i in range(31)]], .0045, m['silver'])
        cp.put(py, cname); py.parent = f
    return dict(face=face, root=root, body=body, feet=feet, hair=hair, P=P)


def churel(cname='churel'):
    """The chudail made to frighten (reel/chudail-ulte-pair, the 2nd cut): a gaunt grey head with cracked skin, eyes
    burning amber in black sockets, a too-wide mouth of teeth that opens with the voice (face.jawtalk), wet hair over the
    face, and a torn saree that stops at the shins so her backward feet show."""
    m = mats(); a, b, c = .09, .098, .124; H = .145; ex, ez = .04, .012
    sk = cp.weather(cp.skin('ch_skin', '#A7ABA0', sss=.12), pores=.5, cracks=('#2B2A30', 15, .62), spots=('#5E5A58', 34, .5),
                    darks=[((s * ex, -b * .86, H + ez), .05, .93, '#120D10') for s in (-1, 1)] + [((0, -b * .9, H - c * .62), .036, .6, '#2A1418')])
    lid = cp.skin('ch_lid', '#2A2226')
    eye = cp.eye_mat('ch_eye', '#FF8E14', pupil=.15, iris=.54, glow=3.2, ring_hex='#4A1204', sclera_hex='#150D0A')
    P = dict(skin=sk, lid=lid, eye=eye, brow=m['brow'], mouth=m['c_lip'], mouthin=m['mouthin'], H=H, cr=(a, b, c), jaw=(.055, .068, .088),
             jawz=.6, chin=1.1, cheek=0, neck=.022, nose='fine', nosez=.2, er=.026, ex=ex, ez=ez, sink=.62, brow_r=.0032, brow_z=1.55, brow_w=.04,
             mouthz=.62, mouth_w=.034, etilt=-6,
             carve=[((s * .042, -b * .98, H + ez), (.026, .024, .026), True) for s in (-1, 1)]          # sockets
                 + [((s * .064, -b * .74, H - c * .42), (.02, .034, .032), True) for s in (-1, 1)]       # hollow cheeks
                 + [((s * .052, -b * .7, H - c * .12), (.014, .024, .011), False) for s in (-1, 1)])      # cheekbones
    face, root, skull = cp.build_head(cname, P, cname)
    # the mouth: a dark hollow, a fixed upper row of teeth and a lower row that drops with the voice
    tooth = cp.weather(toy.felt('tooth', '#CFC3A0', rough=.35, sheen=0, fuzz=.1), darks=()); mz = H - c * .62
    hollow = face.jaw; l0, n0 = face.surface.hit(0, mz)
    hollow.location = l0 + Vector((0, .004, 0)); hollow.scale = (.031, .012, .011); hollow['s0'] = tuple(hollow.scale)
    low = cp.empty(cname + '_low', (0, 0, 0), face.pivot, cname); rnd = random.Random(8)
    for row, par in ((1, face.pivot), (-1, low)):
        for i in range(9):
            x = (i - 4) * .0062; l, n = face.surface.hit(x, mz + row * .004)
            if l is None: continue
            h = .0088 * (1.25 if i in (2, 6) else 1) * rnd.uniform(.8, 1.15) * (1 - .06 * abs(i - 4))
            t = cp.blob('%s_t%d%d' % (cname, row, i), l + Vector((0, -.0005, 0)), (.0031, .0028, h), tooth, cname, rot=(0, rnd.uniform(-.14, .14), 0), segs=16)
            t.parent = par
    def jaw(t, o, interp='LINEAR'):
        hollow.scale = (.031 * (1 - .12 * o), .012, .009 + .02 * o); K_ = core.K
        K_(hollow, 'scale', t, tuple(hollow.scale), interp); K_(hollow, 'location', t, (l0.x, l0.y + .004, mz - .009 * o), interp)
        K_(low, 'location', t, (0, .004 * o, -.024 * o), interp)
    def jawtalk(env, t0, t1, k=1.):
        t = t0
        while t < t1: jaw(t, min(1, env(t) * k)); t += 1 / core.FPS
        jaw(t1, 0)
    face.setjaw = jaw; face.jawtalk = jawtalk; jaw(0, 0)
    for k in list(face.mouths):                       # no clay lip line on her: the teeth are the mouth
        if k != 'open':
            o = face.mouths.pop(k); o.hide_render = True
            if o.animation_data: o.animation_data_clear(); o.hide_render = True
    face.jaw.hide_render = False
    if face.jaw.animation_data and face.jaw.animation_data.action:
        for f in core.fcurves_of(face.jaw.animation_data.action):
            if 'hide' in f.data_path:
                for kp in f.keyframe_points: kp.co[1] = 0
    face.mouths = {}
    hair, cap = long_hair(cname + '_hair', face, P, m['c_hair'], cname, n=120, length=.62, front=.55, seed=11)
    # wet strands stuck across the face
    for i, pts in enumerate(([(-.02, .1), (-.03, .05), (-.024, -.01), (-.032, -.07), (-.028, -.12)], [(-.03, .1), (-.052, .05), (-.062, -.02), (-.05, -.09)],
                             [(.026, .1), (.05, .06), (.066, .0), (.058, -.06), (.045, -.11)], [(.01, .11), (.018, .06), (.013, .02), (.02, -.03)],
                             [(-.045, .085), (-.07, .02), (-.066, -.05), (-.052, -.12)])):
        p3 = [l + n * .003 for l, n in (face.surface.hit(x, H + z) for x, z in pts) if l is not None]
        if len(p3) > 2: o = cp.rope('%s_wet%d' % (cname, i), p3, .0024, m['c_hair'], cname, r1=.0009, segs=8); o.parent = face.pivot
    sp = cp.rope(cname + '_sind', [(0, -b * .78, H + c * .92), (0, -b * .4, H + c * 1.03), (0, 0, H + c * 1.03)], .004, m['sindoor'], cname); sp.parent = face.pivot
    l, n = face.surface.hit(0, H + c * .45); bi = cp.blob(cname + '_bindi', l + n * .001, (.0075, .003, .0075), m['bindi'], cname); bi.parent = face.pivot
    for s in (-1, 1):                                  # kohl tears, hidden until keyed
        pts = [l2 + n2 * .0012 for l2, n2 in (face.surface.hit(s * x, H + z) for x, z in ((.042, -.018), (.045, -.045), (.043, -.075), (.04, -.105))) if l2 is not None]
        o = cp.rope(cname + '_kt%d' % s, pts, .0034, m['kohl_tear'], cname, r1=.0014); o.parent = face.pivot; o.hide_render = True; face.tears.append(o)
    # the body: thin shoulders, arms, the saree
    body = cp.empty(cname + '_body', (0, 0, 0), root, cname)
    bl = cp.clay(cname + '_torso', m['blouse'], cname, res=.005)
    bl.e((0, .02, -.14), (.11, .07, .11)); bl.e((0, .015, -.04), (.06, .045, .04)); bl.e((0, .02, -.3), (.09, .06, .08)); bl.o.parent = body
    for s in (-1, 1):
        ar = cp.clay(cname + '_arm%d' % s, sk, cname, res=.004)
        ar.s((s * .1, .03, -.08), (s * .13, .03, -.34), .02); ar.s((s * .13, .03, -.34), (s * .12, .0, -.6), .016); ar.o.parent = body
    prof = [(.0, -1.12), (.175, -1.12), (.185, -1.08), (.175, -.9), (.15, -.65), (.12, -.45), (.1, -.36), (.0, -.36)]
    skt = toy.lathe(cname + '_skirt', prof, m['saree_r'], segs=160); cp.put(skt, cname); skt.parent = body
    for v in skt.data.vertices:                         # pleats that deepen to the hem, a torn edge
        x, y, z = v.co; r = math.hypot(x, y); th = math.atan2(y, x); k = max(0, min(1, (-z - .4) / .7))
        if r > 1e-4:
            q = 1 + .07 * k * math.sin(th * 19 + 1.3 * math.sin(th * 3)); v.co.x = x * q; v.co.y = y * q
            if z < -1.05: v.co.z += .03 * abs(math.sin(th * 7)) * abs(math.sin(th * 17 + 1))
    pf = toy.rope(cname + '_pfall', [(.1, .02, -.02), (.085, -.055, -.05), (.02, -.075, -.16), (-.045, -.068, -.28), (-.075, -.035, -.42)], .046, m['saree_r'], flat=.2); cp.put(pf, cname); pf.parent = body
    pb = cp.rope(cname + '_pb', [(.05, -.065, -.05), (-.015, -.088, -.17), (-.075, -.078, -.3)], .0035, m['border_r'], cname); pb.parent = body
    feet = []
    for s in (-1, 1):
        f, _ = cp.foot(cname + '_ft%d' % s, sk, cname, r=.032, L=.17, backward=True, shin=.42)
        f.location = (s * .068, 0, -1.42); f.parent = body; feet.append(f)
        py = toy.beads(cname + '_payal%d' % s, [(math.cos(q) * .029, math.sin(q) * .029, .075) for q in [i / 30 * 2 * math.pi for i in range(31)]], .0045, m['silver'])
        cp.put(py, cname); py.parent = f
    return dict(face=face, root=root, body=body, feet=feet, hair=hair, P=P)


def chudail_hand(name, curl=(10, 8, 12, 16), thumb=(15, 10), side=1, cname='chudail_h'):
    """Her long pale hand with dark nails and red and gold bangles; the forearm comes in along -Z."""
    m = mats()
    h, cl = cp.hand(name, m['c_skin'], cname, r=.0092, L=.14, curl=curl, thumb=thumb, side=side, nails=m['kohl'], spread=10)
    arm = cp.clay(name + '_arm', m['c_skin'], cname, res=.004); arm.s((0, 0, -.03), (0, 0, -.34), .025); arm.o.parent = h
    for k in range(5):
        bg = toy.cuff(name + '_bg%d' % k, (0, 0, -.04), (0, 0, -.34), .05 + k * .04, .03, .004, m['bangle_r'] if k % 2 == 0 else m['border_r'])
        cp.put(bg, cname); bg.parent = h
    return h
