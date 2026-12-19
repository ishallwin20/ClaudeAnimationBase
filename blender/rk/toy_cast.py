# rk/toy_cast.py: the clay-toy gods (see rk/toy.py). Each builds itself at the origin, facing the camera on -Y, Z up, and
# returns its framing: {'bg', 'world', 'width', 'target', 'shift'} for blender/toy_wall.py. Screen left = the figure's
# right. Build order: clay bodies first, then a Surface over them, then everything that sits on the clay.
import bpy, math
from mathutils import Vector
from . import toy
from .toy import Clay, felt, gold, blob, lathe, torus, beads, rope, plaque, arch, cuff, onto, A


def lotus_seat(M, Z0, R=1.0, base=True):
    """A lotus of upright cupped petals (two rings) with a seat disc at Z0 and a leaf-green base. M needs petal,
    petal2, seat, leaf."""
    k = R / 1.0
    lathe('seatdisc', [(0, Z0 - .14), (.95 * k, Z0 - .14), (1.0 * k, Z0 - .07), (.95 * k, Z0), (0, Z0)], M['seat'])
    for ring, n, Rr, sz, tilt, zc, mat in ((0, 13, 1.22, (.15, .34, .4), 1.0, .3, 'petal2'), (1, 13, 1.0, (.14, .3, .42), .55, .45, 'petal')):
        for i in range(n):
            a = 2 * math.pi * (i + .5 * ring) / n
            blob('pet%d_%d' % (ring, i), (Rr * k * math.cos(a), Rr * k * math.sin(a), zc * (Z0 / .62)), tuple(x * k for x in sz), M[mat], rot=(0, tilt, a), segs=40)
    if base: lathe('base', [(0, 0), (1.55 * k, 0), (1.6 * k, .05), (1.5 * k, .12), (0, .12)], M['leaf'])


# ======================================================================== Ganesha
def ganesha():
    """Bal Ganesha on a lotus: abhaya, a bowl of modaks under his trunk, ankusha and noose held out clear of his ears,
    the right foot down on a small lotus, Mooshak with a laddoo. Lilac sweep."""
    M = toy.common()
    M.update(
        skin=felt('skin', '#EE6B3B', sss=.12, fuzz=.3),
        ear_in=felt('earin', '#E0573A', sss=.1),
        dhoti=felt('dhoti', '#F2B90F', fuzz=.4),
        border=felt('border', '#C8263F', fuzz=.3),
        petal=felt('petal', '#F08DB4', fuzz=.3),
        petal2=felt('petal2', '#E5689A', fuzz=.3),
        leaf=felt('leaf', '#3E9C6A', fuzz=.3),
        seat=felt('seat', '#B8325A', fuzz=.4),
        halo=felt('halo', '#F6C34A', fuzz=.15, sheen=.4),
        modak=felt('modak', '#F6DDA0', fuzz=.25),
        mouse=felt('mouse', '#8A8794', fuzz=.5),
        steel=gold('steel', '#D9C27A', rough=.4, metal=.5),
    )

    # ---------------------------------------------------------------- lotus seat
    Z0 = .62   # top of the lotus
    lotus_seat(M, Z0)

    # ---------------------------------------------------------------- body (one clay family)
    skin = Clay('Skin', M['skin'])
    skin.ball((0, -.18, Z0 + .62), .8, size=(1.0, .95, .95))      # belly
    skin.ball((0, -.02, Z0 + 1.05), .62, size=(1.05, .85, .8))    # chest
    for s in (-1, 1):
        skin.ball((s * .5, 0, Z0 + 1.18), .3)                     # shoulders
    HZ = Z0 + 1.62
    skin.ball((0, -.1, HZ), .62, size=(1, .95, 1))                # head
    skin.ball((0, -.18, HZ + .2), .42)                           # brow dome
    for s in (-1, 1):
        skin.ball((s * .2, -.48, HZ - .14), .27)                 # cheeks
    # trunk: thick at the root, curling to his left (screen right) toward the modaks
    trunk = [(0, -.6, HZ - .0), (0, -.8, HZ - .3), (.02, -.9, HZ - .58), (.12, -.92, HZ - .8), (.28, -.9, HZ - .92),
             (.42, -.88, HZ - .9), (.5, -.87, HZ - .78), (.47, -.87, HZ - .68)]
    skin.tube(trunk, .23, .085, step=.02)


    ARMS = []
    def arm(sh, el, wr, r0=.17, r1=.14):
        skin.seg(sh, el, r0); skin.seg(el, wr, r1); ARMS.append((sh, el, wr, r0, r1))

    arm((-.55, -.05, Z0 + 1.15), (-.95, -.3, Z0 + .72), (-.8, -.7, Z0 + .98))
    arm((.55, -.05, Z0 + 1.15), (.95, -.35, Z0 + .62), (.72, -.82, Z0 + .5))
    # back arms run out under the ears (not behind them), so the flapping ears never cross them
    arm((-.45, .15, Z0 + 1.08), (-1.3, .1, Z0 + 1.08), (-1.5, -.05, Z0 + 1.78), .15, .13)
    arm((.45, .15, Z0 + 1.08), (1.3, .1, Z0 + 1.08), (1.5, -.05, Z0 + 1.78), .15, .13)


    def palm(c, fist=False):
        c = Vector(c)
        if fist:
            skin.ball(c, .2, size=(1, .9, 1.05)); return
        skin.ball(c, .19, size=(1, .55, 1.1))
        for k, dx in enumerate((-.1, -.035, .035, .1)):
            L = (.15, .19, .18, .14)[k]
            skin.seg(c + Vector((dx, -.01, .1)), c + Vector((dx * 1.1, -.02, .1 + L)), .05)
        skin.seg(c + Vector((-.13, -.03, -.03)), c + Vector((-.23, -.07, .08)), .052)  # thumb outward (his right hand, palm to us)

    palm((-.8, -.8, Z0 + 1.1))                                   # abhaya
    skin.ball((.72, -.9, Z0 + .46), .18, size=(1.2, 1, .6))      # cupped palm under the bowl
    palm((-1.52, -.05, Z0 + 1.93), fist=True)
    palm((1.52, -.05, Z0 + 1.93), fist=True)
    # right leg hangs down over the lotus (lalitasana): the foot rests on the petals
    FT = Vector((-.6, -1.76, Z0 - .42))
    skin.ball(FT, .2, size=(1.0, 1.5, .62))
    for k in range(5):
        skin.ball(FT + Vector((-.12 + k * .06, -.27 + abs(k - 1.5) * .012, .02)), .06 - abs(k - 1) * .004)
    skin.tube([Vector((-.62, -1.36, Z0 + .22)), Vector((-.61, -1.55, Z0 - .05)), FT + Vector((0, .1, .07))], .2, .14, step=.015)   # the shin, over the petals
    KNEE = Vector((-.62, -1.36, Z0 + .22)); ANKLE = FT + Vector((0, .1, .05))
    # a small lotus under the hanging foot
    for i in range(8):
        a = 2 * math.pi * i / 8
        blob('fpet%d' % i, (FT.x + .26 * math.cos(a), FT.y + .26 * math.sin(a), FT.z - .14), (.08, .16, .1), M['petal2'], rot=(0, .7, a), segs=32)
    lathe('fseat', [(0, FT.z - .2), (.24, FT.z - .2), (.26, FT.z - .14), (0, FT.z - .12)], M['halo'], loc=(FT.x, FT.y, 0))
    # ---------------------------------------------------------------- dhoti
    dh = Clay('Dhoti', M['dhoti'])
    dh.ball((0, -.35, Z0 + .18), .82, size=(1.45, .95, .42))
    dh.ball((.74, -.5, Z0 + .15), .4, size=(1, 1, .7))          # folded left knee
    dh.ball((-.7, -.6, Z0 + .12), .42, size=(1, 1, .75))          # right knee, over the edge
    dh.seg((-.7, -.7, Z0 + .14), (-.62, -1.28, Z0 + .3), .25)      # the thigh over the lotus rim, the dhoti ends at the knee
    dh.ball((-.62, -1.3, Z0 + .26), .34, size=(1, 1, .85))          # the knee, round under the cloth
    dh.ball((0, -.25, Z0 + .44), .62, size=(1.15, .85, .35))

    # ---------------------------------------------------------------- ears
    for s in (-1, 1):
        blob('ear%d' % s, (s * .74, .08, HZ + .02), (.48, .07, .56), M['skin'], rot=(0, s * -.2, s * .3))
        blob('earin%d' % s, (s * .76, .02, HZ - .02), (.27, .03, .33), M['ear_in'], rot=(0, s * -.2, s * .3))

    # ---------------------------------------------------------------- surface details
    bpy.context.view_layer.update()
    S = toy.Surface([skin.o])
    SD = toy.Surface([dh.o])


    def put(name, x, z, scale, mat, off=0., rot=(0, 0, 0)):
        loc, nor = S.hit(x, z)
        if loc is None: print('MISS', name); return None
        return blob(name, loc + nor * off, scale, mat, rot=rot)

    for s in (-1, 1):
        put('eyew%d' % s, s * .21, HZ + .12, (.085, .04, .07), M['white'])
        loc, nor = S.hit(s * .2, HZ + .11)
        blob('pup%d' % s, loc + nor * .035 + Vector((-s * .012, 0, -.01)), (.048, .03, .052), M['black'])
        br = S.on([(s * .32, HZ + .21), (s * .22, HZ + .28), (s * .11, HZ + .26)], .015)
        rope('brow%d' % s, br, .026, M['brow'], r1=.018)
    tl = S.on([(-.075, HZ + .48), (-.065, HZ + .38), (0, HZ + .33), (.065, HZ + .38), (.075, HZ + .48)], .005)
    rope('tilak', tl, .022, M['red'])
    loc, nor = S.hit(0, HZ + .44); blob('tilakdot', loc + nor * .01, (.032, .015, .05), M['red'])
    # tusks: his right one broken
    for s, L in ((-1, .12), (1, .3)):
        loc, nor = S.hit(s * .24, HZ - .3)
        a = loc - nor * .03; d = Vector((s * .55, -.6, -.35)).normalized()
        rope('tusk%d' % s, [a, a + d * L * .5 + Vector((0, 0, -.02)), a + d * L], .06, M['ivory'], r1=.025 if L > .2 else .05)
    # navel
    loc, nor = S.hit(0, Z0 + .72); blob('navel', loc + nor * -.01, (.04, .02, .05), felt('navelc', '#B84A2A'))

    # ---------------------------------------------------------------- crown
    CZ = S.top(0, -.12).z - .14
    CY = -.1
    lathe('crownband', [(0, CZ), (.44, CZ), (.47, CZ + .03), (.47, CZ + .17), (.44, CZ + .21), (.36, CZ + .24), (0, CZ + .24)], M['gold'], loc=(0, CY, 0))
    z = CZ + .2
    for i, r in enumerate((.37, .3, .22)):
        h = .2 - .02 * i
        lathe('tier%d' % i, [(0, z), (r, z), (r * 1.1, z + h * .35), (r * .95, z + h * .75), (r * .7, z + h), (0, z + h)], M['gold'], loc=(0, CY, 0))
        beads('tierpearls%d' % i, [(r * 1.02 * math.cos(a), CY + r * 1.02 * math.sin(a), z + .015) for a in [math.pi * (1.02 + .96 * k / 30) for k in range(31)]], .02, M['pearl'])
        z += h * .92
    lathe('bud', [(0, z), (.09, z + .04), (.1, z + .1), (.06, z + .18), (0, z + .24)], M['gold'], loc=(0, CY, 0))
    blob('budgem', (0, CY - .09, z + .1), (.035, .02, .045), M['ruby'])
    # front crest with a big ruby
    plaque('crest', arch(.42, .5, base=CZ + .1), CY - .5, .05, M['gold'])
    blob('crestgem', (0, CY - .52, CZ + .3), (.07, .035, .085), M['ruby'])
    for i in range(11):
        a = -math.pi / 2 + (i - 5) * .27
        if abs(i - 5) < 1: continue
        blob('gem%d' % i, (.47 * math.cos(a), CY + .47 * math.sin(a), CZ + .1), (.04, .03, .05), M['ruby' if i % 2 == 0 else 'emerald'])
    beads('bandpearls', [(.48 * math.cos(a), CY + .48 * math.sin(a), CZ + .02) for a in [math.pi * (1.02 + .96 * k / 40) for k in range(41)]], .022, M['pearl'])

    # halo
    lathe('halo', [(0, 0), (1.05, 0), (1.05, .06), (0, .06)], M['halo'], loc=(0, 1.0, HZ + .42)).rotation_euler = (math.pi / 2, 0, 0)
    beads('haloring', [(1.17 * math.cos(a), .98, HZ + .42 + 1.17 * math.sin(a)) for a in [2 * math.pi * k / 56 for k in range(57)]], .06, M['pearl'])

    # ---------------------------------------------------------------- dress and jewellery
    neck = S.on([(-.46, Z0 + 1.12), (-.3, Z0 + .9), (0, Z0 + .82), (.3, Z0 + .9), (.46, Z0 + 1.12)], .045)
    beads('neck1', neck, .038, M['pearl'])
    neck2 = S.on([(-.56, Z0 + 1.1), (-.4, Z0 + .76), (0, Z0 + .62), (.4, Z0 + .76), (.56, Z0 + 1.1)], .045)
    beads('neck2', neck2, .038, M['pearl'])
    loc, nor = S.hit(0, Z0 + .58); blob('pendant', loc + nor * .05, (.08, .035, .09), M['gold'])
    blob('pendgem', loc + nor * .09, (.04, .02, .045), M['emerald'])
    # a gold waist band with a gem
    belt = S.on([(-.82, Z0 + .47), (-.5, Z0 + .42), (-.2, Z0 + .4), (.1, Z0 + .4), (.4, Z0 + .42), (.82, Z0 + .47)], .035)
    rope('belt', belt, .05, M['gold'], flat=.6)
    loc, nor = S.hit(0, Z0 + .41); blob('beltgem', loc + nor * .07, (.05, .03, .05), M['ruby'])
    # dhoti: a red border along the lap, three pleats falling in front
    lap = SD.on([(-1.05, Z0 + .12), (-.6, Z0 + .05), (0, Z0 + .03), (.6, Z0 + .05), (1.05, Z0 + .12)], .01)
    rope('lapborder', lap, .045, M['border'], flat=.5)
    # armlets and bangles, threaded on the arms
    for k, (sh, el, wr, r0, r1) in enumerate(ARMS):
        cuff('bangle%d' % k, el, wr, .86, r1 * .92, .032, M['gold'])
        cuff('bangle%db' % k, el, wr, .76, r1 * .95, .028, M['gold'])
        cuff('armlet%d' % k, sh, el, .45, r0 * .98, .035, M['gold'])
    cuff('anklet', ANKLE, KNEE, .1, .155, .035, M['gold'])

    # ---------------------------------------------------------------- held things
    BW = Vector((.72, -.98, Z0 + .6))
    lathe('bowl', [(0, -.1), (.16, -.1), (.32, .0), (.37, .12), (.34, .13), (0, .05)], M['gold'], loc=BW)


    def modak(name, at, s=1.):
        prof = [(0, 0), (.13, .01), (.15, .06), (.13, .12), (.09, .18), (.04, .24), (.015, .28), (0, .3)]
        o = lathe(name, [(r * s, z * s) for r, z in prof], M['modak'], loc=at, segs=64)
        return o

    for k, (dx, dy, dz) in enumerate(((-.12, .03, .1), (.12, .03, .1), (0, -.1, .16))):
        modak('modak%d' % k, BW + Vector((dx, dy, dz)), 1.15)
        for j in range(8):
            a = 2 * math.pi * j / 8
            c = BW + Vector((dx, dy, dz))
            rope('mr%d_%d' % (k, j), [c + Vector((.16 * math.cos(a), .16 * math.sin(a), .03)),
                                       c + Vector((.12 * math.cos(a), .12 * math.sin(a), .17)),
                                       c + Vector((.01 * math.cos(a), .01 * math.sin(a), .33))], .018, M['modak'], r1=.006)
    # ankusha (goad), back right hand (screen left)
    H1 = Vector((-1.52, -.1, Z0 + 1.93))
    rope('ank_shaft', [H1 + Vector((0, 0, -.35)), H1 + Vector((0, 0, .62))], .045, M['steel'])
    rope('ank_hook', [H1 + Vector((0, 0, .5)), H1 + Vector((-.16, 0, .64)), H1 + Vector((-.28, 0, .52)), H1 + Vector((-.22, 0, .38))], .045, M['steel'], r1=.025)
    lathe('ank_tip', [(0, 0), (.06, .02), (.05, .12), (0, .22)], M['steel'], loc=H1 + Vector((0, 0, .6)), segs=32)
    blob('ank_knob', H1 + Vector((0, 0, -.38)), (.07, .07, .07), M['steel'])
    # pasha (noose), back left hand (screen right)
    H2 = Vector((1.52, -.1, Z0 + 1.93))
    rope('noose', [H2 + Vector((math.sin(a) * .2, -.02, .34 + math.cos(a) * .24)) for a in [2 * math.pi * k / 18 for k in range(19)]], .045, M['border'])
    rope('noosetail', [H2 + Vector((0, -.02, .1)), H2 + Vector((.06, -.06, -.18)), H2 + Vector((.02, -.06, -.45))], .045, M['border'], r1=.03)

    # ---------------------------------------------------------------- Mooshak, sitting up with a laddoo
    mk = Clay('Mouse', M['mouse'])
    MP = Vector((-1.35, -1.45, .2))
    mk.ball(MP, .3, size=(1, .95, 1.15))
    mk.ball(MP + Vector((.02, -.04, .36)), .24, size=(1, 1, .95))
    mk.ball(MP + Vector((.05, -.24, .3)), .1)                     # snout
    for s in (-1, 1):
        mk.seg(MP + Vector((s * .14, -.12, .14)), MP + Vector((s * .06, -.26, .12)), .055)   # paws
        blob('mear%d' % s, MP + Vector((s * .18, .0, .58)), (.11, .03, .12), M['ear_in'], rot=(0, s * -.3, 0))
        blob('meye%d' % s, MP + Vector((s * .09 + .03, -.24, .42)), (.03, .02, .034), M['black'])
    blob('mnose', MP + Vector((.05, -.34, .33)), (.035, .03, .03), M['petal2'])
    blob('mladdoo', MP + Vector((0, -.34, .08)), (.1, .1, .1), M['halo'])
    rope('mtail', [MP + Vector((.2, .2, -.1)), MP + Vector((.45, .1, -.12)), MP + Vector((.6, -.1, -.1)), MP + Vector((.7, -.2, .0))], .03, M['mouse'], r1=.012)
    return dict(bg='#A894D2', world='#efe6f5', width=4.5, target=(0, 0, 2.0), shift=.08)


# ======================================================================== Shiva
def shiva():
    """Shiva in meditation on a rock: eyes closed, tripundra and third eye, a coiled jata with the crescent, long dark hair behind, Vasuki round his neck with the hood up beside his head, rudraksha, tiger skin,
    abhaya against his hair, the left hand palm-up on his knee, the trishul with a damaru planted at his side."""
    M = toy.common()
    M.update(
        skin=felt('skin', '#7EA8E8', sss=.1, fuzz=.3),
        hair=felt('hair', '#2A2432', fuzz=.7, fiber=.3, sheen=.6),
        tiger=toy.spots('tiger', '#E9A23B', '#3B2A20', scale=5., size=.3),
        rock=felt('rock', '#8E8296', fuzz=.6, var=.15),
        snake=felt('snake', '#43A65A', fuzz=.2, rough=.6),
        rudra=felt('rudra', '#7A3E28', fuzz=.5),
        moon=felt('moon', '#F8EFC8', fuzz=.1, sheen=.5),
        steel=gold('steel', '#C9CCD6', rough=.38, metal=.6),
        damaru=felt('damaru', '#B5462E', fuzz=.3),
        sole=felt('sole', '#E98A9A', fuzz=.2),
        halo=felt('halo', '#FCE3B4', fuzz=.15, sheen=.3),
    )
    Z0 = .9
    # ------------------------------------------------ the rock seat, snow on its shoulders
    lathe('rock', [(0, 0), (1.45, 0), (1.62, .08), (1.7, .3), (1.62, Z0 - .25), (1.45, Z0 - .06), (1.25, Z0 + .02), (0, Z0 + .02)], M['rock']).scale = (1, .8, 1)

    # ------------------------------------------------ body
    sk = Clay('Skin', M['skin'])
    sk.ball((0, -.08, Z0 + .52), .6, size=(1.1, .88, .88))       # belly
    sk.ball((0, 0, Z0 + .98), .64, size=(1.15, .8, .85))         # chest
    for s in (-1, 1): sk.ball((s * .58, 0, Z0 + 1.15), .3)     # shoulders
    sk.ball((0, -.02, Z0 + 1.38), .22)                         # neck
    HZ = Z0 + 1.82
    sk.ball((0, -.05, HZ), .55, size=(.95, .9, 1.08))           # head
    sk.ball((0, -.2, HZ + .18), .36)                              # forehead
    sk.ball((0, -.2, HZ - .2), .44, size=(1.05, .85, .8))       # one smooth lower face: no cheek lumps
    for s in (-1, 1):
        sk.ball((s * .47, -.02, HZ - .02), .13)                 # ears
    sk.ball((0, -.5, HZ - .06), .075, size=(.9, 1, 1.2))         # nose
    ARMS = []

    def arm(sh, el, wr, r0=.18, r1=.15):
        sk.seg(sh, el, r0); sk.seg(el, wr, r1); ARMS.append((sh, el, wr, r0, r1))
    # abhaya out against his hair; the left hand palm-up on the left knee
    arm((-.6, 0, Z0 + 1.12), (-1.02, -.15, Z0 + .58), (-1.04, -.5, Z0 + .9))
    arm((.6, 0, Z0 + 1.12), (.92, -.15, Z0 + .6), (1.0, -.62, Z0 + .36))
    c = Vector((-1.05, -.58, Z0 + 1.06))
    sk.ball(c, .19, size=(1, .55, 1.1))
    for k, dx in enumerate((-.1, -.035, .035, .1)):
        sk.seg(c + Vector((dx, -.01, .1)), c + Vector((dx * 1.1, -.02, .1 + (.15, .19, .18, .14)[k])), .05)
    sk.seg(c + Vector((-.13, -.03, -.03)), c + Vector((-.23, -.07, .08)), .052)    # thumb outward
    h = Vector((1.02, -.78, Z0 + .3))                           # jnana mudra on the knee, palm up
    sk.ball(h, .18, size=(1.1, 1.05, .5))
    for k, dx in enumerate((-.06, 0, .06)):
        sk.seg(h + Vector((dx - .02, -.1, .02)), h + Vector((dx - .04, -.26, .04)), .045)
    sk.seg(h + Vector((.12, -.04, .04)), h + Vector((.06, -.16, .1)), .048)         # thumb (outer side) meets the index tip
    # feet up on the thighs (padmasana), soles to the sky
    SOLES = []
    for s in (-1, 1):
        f = Vector((s * .42, -.92 + .06 * (s > 0), Z0 + .5 + .06 * (s < 0)))
        sk.ball(f, .24, size=(1.3, .75, .8), rot=(0, 0, s * .2))
        for k in range(5):
            sk.ball(f + Vector((s * .3, -.1 + k * .04, .1 - k * .03)), .07 - k * .007)
        SOLES.append(f)
    # tiger skin over the lap
    tg = Clay('Tiger', M['tiger'])
    tg.ball((0, -.1, Z0 + .2), .7, size=(1.35, .9, .45))            # hips
    tg.seg((-.92, -.5, Z0 + .16), (.3, -.9, Z0 + .2), .27)          # the right shin, under
    tg.seg((.92, -.5, Z0 + .24), (-.3, -.92, Z0 + .3), .27)         # the left shin, crossed over it
    for s in (-1, 1): tg.ball((s * .92, -.5, Z0 + .18), .36, size=(1, 1, .85))   # knees
    # hair: the long locks behind, a cap with the jata on top
    hr = Clay('Hair', M['hair'])
    hr.ball((0, .3, HZ - .15), .6, size=(1.25, .7, 1.1))
    for s in (-1, 1):
        for k, (x, z, r) in enumerate(((.55, HZ - .5, .34), (.72, Z0 + 1.1, .34), (.82, Z0 + .8, .3), (.86, Z0 + .55, .24))):
            hr.ball((s * x, .28 + .02 * k, z), r)
    hr.ball((0, .06, HZ + .33), .54, size=(1.02, .92, .58))
    bpy.context.view_layer.update()
    S = toy.Surface([sk.o]); SH = toy.Surface([hr.o])
    top = SH.top(0, 0).z
    # the jata: a rope coiled up a cone
    pts = []
    for i in range(160):
        t = i / 159; a = t * 2 * math.pi * 4.2
        r = .34 - .22 * t
        pts.append((r * math.cos(a), -.02 + r * math.sin(a), top - .12 + .55 * t))
    rope('jata', pts, .11, M['hair'], r1=.08, step=.008)
    blob('jatacore', (0, -.02, top + .1), (.28, .28, .3), M['hair'])
    blob('jatatop', (0, -.02, top + .5), (.1, .1, .09), M['hair'])
    # the crescent on the jata (screen left); no Ganga jet: a tube reads as a pipe
    plaque('moon', [(x * .75 - .3, z * .75 + top + .2) for x, z in toy.crescent()], -.34, .05, M['moon'], bevel=.02)
    # face: closed eyes, brows, tripundra, third eye, calm smile, blush
    for s in (-1, 1):
        toy.eye_closed(S, s * .19, HZ - .01, M, 'eye%d' % s, w=.09)
        toy.brow(S, s * .07, HZ + .1, M, 'brow%d' % s, w=.2, arch=.05, r=.032, s=s)
    for f in SOLES:
        onto(S, 'sole', f.x, f.z + .03, (.14, .03, .09), M['sole'], off=-.012)
    for k in range(3):
        rope('tri%d' % k, S.on([(-.22, HZ + .2 + k * .055), (0, HZ + .21 + k * .055), (.22, HZ + .2 + k * .055)], .008), .016, M['ash'])
    onto(S, 'eye3', 0, HZ + .265, (.035, .02, .075), M['red'], off=.02)
    onto(S, 'eye3p', 0, HZ + .265, (.014, .02, .04), M['black'], off=.035)
    toy.smile(S, 0, HZ - .26, M, 'smile', w=.085, depth=.025)
    for s in (-1, 1):
        torus('earring%d' % s, (s * .5, -.06, HZ - .22), .09, .022, M['gold'], rot=(0, math.pi / 2, 0))
    # Vasuki: round the neck, the hood up beside his head (screen left, against the hair)
    neck = [(math.sin(a) * .36, -.02 - math.cos(a) * .26, Z0 + 1.32 - .1 * math.cos(a)) for a in [-2.6 + 5.0 * k / 30 for k in range(31)]]
    nk = [Vector(p) for p in neck]
    rope('vasuki', nk + [Vector((-.5, -.2, Z0 + 1.45)), Vector((-.62, -.22, HZ - .25)), Vector((-.66, -.24, HZ - .02))], .065, M['snake'], r1=.05)
    hd = Vector((-.67, -.26, HZ + .1))
    blob('hood', hd, (.2, .06, .22), M['snake'])
    blob('hoodin', hd + Vector((0, -.05, -.03)), (.11, .02, .15), M['moon'])
    blob('shead', hd + Vector((0, -.07, .16)), (.09, .07, .07), M['snake'])
    for s in (-1, 1): blob('seye%d' % s, hd + Vector((s * .045, -.13, .18)), (.02, .012, .02), M['black'])
    # rudraksha
    for k, (w, d) in enumerate(((.42, .3), (.5, .46))):
        beads('mala%d' % k, S.on([(-w, Z0 + 1.15), (-w * .7, Z0 + 1.15 - d * .7), (0, Z0 + 1.15 - d), (w * .7, Z0 + 1.15 - d * .7), (w, Z0 + 1.15)], .045), .045, M['rudra'], jitter=.2)
    for k, (sh, el, wr, r0, r1) in enumerate(ARMS):
        cuff('armmala%d' % k, sh, el, .5, r0 * .64 + .025, .04, M['rudra'])
        cuff('wrist%d' % k, el, wr, .85, r1 * .6 + .025, .035, M['rudra'])
    # no halo: a pale disc swallows the cream moon
    # the trishul with a damaru, planted at his side (screen right)
    tx = 1.32; ty = .15
    rope('tshaft', [(tx, ty, 0), (tx, ty, Z0 + 2.45)], .045, M['steel'])
    T = Vector((tx, ty, Z0 + 2.45))
    rope('tcross', [T + Vector((-.3, 0, .18)), T + Vector((-.25, 0, 0)), T, T + Vector((.25, 0, 0)), T + Vector((.3, 0, .18))], .04, M['steel'])
    for dx, L in ((-.3, .42), (0, .55), (.3, .42)):
        lathe('prong%d' % int(dx * 10), [(0, 0), (.05, .03), (.045, L * .7), (0, L)], M['steel'], loc=T + Vector((dx, 0, .12 if dx else 0)), segs=32)
    D = T + Vector((0, -.08, -.42))
    lathe('damaru', [(0, -.2), (.15, -.2), (.04, 0), (.15, .2), (0, .2)], M['damaru'], loc=D, segs=48).rotation_euler = (0, math.pi / 2, 0)
    for s in (-1, 1): torus('drim%d' % s, D + Vector((s * .2, 0, 0)), .15, .02, M['gold'], rot=(0, math.pi / 2, 0))
    rope('dcord', [D + Vector((0, -.02, .02)), D + Vector((-.06, -.12, -.2)), D + Vector((.04, -.1, -.34))], .015, M['white'])
    blob('dbead', D + Vector((.05, -.1, -.37)), (.035, .035, .035), M['white'])
    return dict(bg='#F2B18C', world='#f6e6da', width=3.9, target=(0, 0, 2.15), shift=.08)


# ======================================================================== shared pieces
def bangles(ARMS, M, mat='gold', armlets=True):
    """Snug bangles and armlets on (shoulder, elbow, wrist, r0, r1) arms: a lone metaball capsule shows ~.58 of its radius."""
    for i, (a, b, c, r0, r1) in enumerate(ARMS):
        cuff('bangle%d' % i, b, c, .84, r1 * .6 + .02, .032, M[mat])
        cuff('bangle%db' % i, b, c, .74, r1 * .62 + .02, .028, M[mat])
        if armlets: cuff('armlet%d' % i, a, b, .45, r0 * .64 + .02, .034, M[mat])


def abhaya(cl, c, k=1.):
    """The right hand raised, palm facing us, fingers up (abhaya), on the clay family cl. The thumb is on the
    outer side (screen left): a right palm seen from the front has its thumb away from the body."""
    c = Vector(c); cl.ball(c, .19 * k, size=(1, .55, 1.1))
    for i, dx in enumerate((-.1, -.035, .035, .1)):
        cl.seg(c + Vector((dx * k, -.01, .1 * k)), c + Vector((dx * 1.1 * k, -.02, (.1 + (.15, .19, .18, .14)[i]) * k)), .05 * k)
    cl.seg(c + Vector((-.13 * k, -.03, -.03 * k)), c + Vector((-.23 * k, -.07, .08 * k)), .052 * k)


def mukut(M, CZ, CY=-.1, k=1., tiers=(.37, .3, .22)):
    """A gold crown: a gem band, stacked tiers with pearl rims, a bud, and a front crest with a ruby. CZ = its base."""
    o = Vector((0, CY, 0))
    lathe('crownband', [(0, CZ), (.44 * k, CZ), (.47 * k, CZ + .03 * k), (.47 * k, CZ + .17 * k), (.44 * k, CZ + .21 * k), (.36 * k, CZ + .24 * k), (0, CZ + .24 * k)], M['gold'], loc=o)
    z = CZ + .2 * k
    for i, r in enumerate(tiers):
        r *= k; h = (.2 - .02 * i) * k
        lathe('tier%d' % i, [(0, z), (r, z), (r * 1.1, z + h * .35), (r * .95, z + h * .75), (r * .7, z + h), (0, z + h)], M['gold'], loc=o)
        beads('tierpearls%d' % i, [(r * 1.02 * math.cos(a), CY + r * 1.02 * math.sin(a), z + .015) for a in [math.pi * (1.02 + .96 * j / 30) for j in range(31)]], .02 * k, M['pearl'])
        z += h * .92
    lathe('bud', [(0, z), (.09 * k, z + .04 * k), (.1 * k, z + .1 * k), (.06 * k, z + .18 * k), (0, z + .24 * k)], M['gold'], loc=o)
    blob('budgem', (0, CY - .09 * k, z + .1 * k), (.035 * k, .02, .045 * k), M['ruby'])
    plaque('crest', [(x * k, CZ + (zz - CZ) * k) for x, zz in arch(.42, .5, base=CZ + .1)], CY - .5 * k, .05, M['gold'])
    blob('crestgem', (0, CY - .52 * k, CZ + .3 * k), (.07 * k, .035, .085 * k), M['ruby'])
    for i in range(11):
        if i == 5: continue
        a = -math.pi / 2 + (i - 5) * .27
        blob('gem%d' % i, (.47 * k * math.cos(a), CY + .47 * k * math.sin(a), CZ + .1 * k), (.04 * k, .03, .05 * k), M['ruby' if i % 2 == 0 else 'emerald'])
    beads('bandpearls', [(.48 * k * math.cos(a), CY + .48 * k * math.sin(a), CZ + .02) for a in [math.pi * (1.02 + .96 * j / 40) for j in range(41)]], .022 * k, M['pearl'])


def stone_seat(M, Z0, R=1.45, mat='rock'):
    lathe('seat', [(0, 0), (R, 0), (R + .17, .08), (R + .25, .3), (R + .17, Z0 - .25), (R, Z0 - .06), (R - .2, Z0 + .02), (0, Z0 + .02)], M[mat]).scale = (1, .8, 1)


def crossed_legs(cl, Z0):
    """Seated cross-legged under cloth (clay family cl): hips, two shins crossing, knees."""
    cl.ball((0, -.1, Z0 + .2), .7, size=(1.35, .9, .45))
    cl.seg((-.92, -.5, Z0 + .16), (.3, -.9, Z0 + .2), .27)
    cl.seg((.92, -.5, Z0 + .24), (-.3, -.92, Z0 + .3), .27)
    for s in (-1, 1): cl.ball((s * .92, -.5, Z0 + .18), .36, size=(1, 1, .85))


# ======================================================================== Hanuman
def hanuman():
    """Veer Hanuman seated on a stone: a monkey face with a pale muzzle and dark fur round it, a white U tilak with
    sindoor, the gold mukut, a jasmine garland, abhaya held out against the sky, his gold gada standing at his side in
    his fist, the tail rising behind and curling at the tip. Red dhoti. Mint sweep."""
    M = toy.common()
    M.update(
        skin=felt('skin', '#EF7A3A', sss=.12, fuzz=.35),
        muzzle=felt('muzzle', '#F6B486', sss=.1, fuzz=.3),
        dhoti=felt('dhoti', '#C92F3D', fuzz=.4),
        border=felt('border', '#F2B90F', fuzz=.3),
        rock=felt('rock', '#7F93AE', fuzz=.6, var=.15),
        jasmine=felt('jasmine', '#FBF7EE', fuzz=.9, fiber=.3),
        sindoor=felt('sindoor', '#E0352B', fuzz=.05),
    )
    Z0 = .9
    stone_seat(M, Z0)
    sk = Clay('Skin', M['skin'])
    sk.ball((0, -.08, Z0 + .52), .62, size=(1.1, .88, .88))
    sk.ball((0, 0, Z0 + 1.0), .68, size=(1.18, .82, .85))
    for s in (-1, 1): sk.ball((s * .62, 0, Z0 + 1.18), .33)
    sk.ball((0, -.02, Z0 + 1.4), .22)
    HZ = Z0 + 1.84
    sk.ball((0, -.02, HZ), .74, size=(1, .9, 1.0))
    sk.ball((0, -.15, HZ + .22), .42)                            # forehead
    for s in (-1, 1): sk.ball((s * .5, 0, HZ - .02), .17)        # ears
    ARMS = []

    def arm(sh, el, wr, r0=.19, r1=.16):
        sk.seg(sh, el, r0); sk.seg(el, wr, r1); ARMS.append((sh, el, wr, r0, r1))
    arm((-.62, 0, Z0 + 1.12), (-1.08, -.15, Z0 + .6), (-1.1, -.5, Z0 + .92))
    abhaya(sk, (-1.11, -.58, Z0 + 1.08))
    arm((.62, 0, Z0 + 1.12), (1.0, -.2, Z0 + .66), (1.12, -.5, Z0 + .82))
    sk.ball((1.14, -.55, Z0 + .86), .2, size=(1.05, 1, 1.1))     # the fist round the gada
    for s in (-1, 1):
        f = Vector((s * .42, -.92 + .06 * (s > 0), Z0 + .5 + .06 * (s < 0)))
        sk.ball(f, .24, size=(1.3, .75, .8), rot=(0, 0, s * .2))
        for k in range(5):
            sk.ball(f + Vector((s * .3, -.1 + k * .04, .1 - k * .03)), .07 - k * .007)
    # the tail: from behind the left hip up past the abhaya hand, curling at the tip
    tl = Clay('Tail', M['skin'])
    tl.tube([(-.4, .45, Z0 + .25), (-1.05, .5, Z0 + .3), (-1.5, .4, Z0 + .8), (-1.55, .3, Z0 + 1.6), (-1.45, .25, HZ + .2),
             (-1.2, .2, HZ + .55), (-.95, .2, HZ + .45), (-1.0, .2, HZ + .25), (-1.15, .2, HZ + .3)], .14, .08, step=.02)
    dh = Clay('Dhoti', M['dhoti'])
    crossed_legs(dh, Z0)
    # the face: pale muzzle, dark fur framing it
    mz = Clay('Muzzle', M['muzzle'])
    mz.ball((0, -.42, HZ - .2), .42, size=(1.2, .85, .8))
    mz.ball((0, -.46, HZ - .4), .34, size=(1.1, .8, .62))
    for s in (-1, 1): mz.ball((s * .19, -.44, HZ + .04), .19)    # brow pads round the eyes
    bpy.context.view_layer.update()
    S = toy.Surface([sk.o, mz.o])
    for s in (-1, 1):
        toy.eye_open(S, s * .19, HZ + .04, M, 'eye%d' % s, w=.075, h=.07, look=(0, -.008), pupil=.62)
        toy.brow(S, s * .08, HZ + .17, M, 'brow%d' % s, w=.2, arch=.04, r=.03, s=s)
    toy.smile(S, 0, HZ - .38, M, 'smile', w=.14, depth=.03, r=.016, mat='brow')
    for s in (-1, 1): onto(S, 'nostril%d' % s, s * .045, HZ - .17, (.022, .02, .014), M['brow'], off=-.005)
    # tilak: a white U and a sindoor line
    rope('tilakU', S.on([(-.075, HZ + .42), (-.07, HZ + .32), (0, HZ + .26), (.07, HZ + .32), (.075, HZ + .42)], .006), .03, M['ash'])
    rope('tilakS', S.on([(0, HZ + .29), (0, HZ + .42)], .012), .022, M['sindoor'])
    CZ = S.top(0, -.02).z - .06
    mukut(M, CZ, CY=-.02, k=.95)
    for s in (-1, 1): torus('earring%d' % s, (s * .56, -.04, HZ - .2), .08, .022, M['gold'], rot=(0, math.pi / 2, 0))
    # jasmine garland and a gold necklace
    beads('garland', S.on([(-.5, Z0 + 1.25), (-.42, Z0 + .8), (-.2, Z0 + .5), (0, Z0 + .44), (.2, Z0 + .5), (.42, Z0 + .8), (.5, Z0 + 1.25)], .06), .06, M['jasmine'], gap=.75, jitter=.3)
    rope('necklace', S.on([(-.36, Z0 + 1.3), (-.2, Z0 + 1.12), (0, Z0 + 1.07), (.2, Z0 + 1.12), (.36, Z0 + 1.3)], .04), .035, M['gold'])
    bangles(ARMS, M)
    lap = toy.Surface([dh.o]).on([(-1.1, Z0 + .1), (-.6, Z0 + .03), (0, Z0 + .02), (.6, Z0 + .03), (1.1, Z0 + .1)], .01)
    rope('lapborder', lap, .045, M['border'], flat=.5)
    # the gada: shaft in his fist, its head beside his shoulder
    gx, gy = 1.14, -.55
    rope('gshaft', [(gx, gy, Z0 + .02), (gx, gy, Z0 + 1.45)], .055, M['gold'])
    G = Vector((gx, gy, Z0 + 1.78))
    lathe('ghead', [(0, -.34), (.12, -.33), (.28, -.22), (.34, 0), (.28, .2), (.12, .3), (0, .32)], M['gold'], loc=G, segs=64)
    for i in range(8):
        a = 2 * math.pi * i / 8
        rope('grib%d' % i, [G + Vector((.29 * math.cos(a), .29 * math.sin(a), -.2)), G + Vector((.35 * math.cos(a), .35 * math.sin(a), 0)),
                             G + Vector((.29 * math.cos(a), .29 * math.sin(a), .2))], .03, M['gold'])
    lathe('gtop', [(0, 0), (.08, .02), (.06, .12), (0, .2)], M['gold'], loc=G + Vector((0, 0, .3)), segs=32)
    torus('gring', G + Vector((0, 0, -.36)), .09, .03, M['gold'])
    return dict(bg='#93CDB0', world='#e6f3ec', width=4.0, target=(0, 0, 2.15), shift=.08)


# ======================================================================== Krishna (Laddu Gopal)
def krishna():
    """Laddu Gopal: baby Krishna crawling on a red cushion, one knee up, his right hand raised with a laddoo against
    the sky, the left flat on the cushion; curls, a gold band with a peacock feather standing up, a yellow pitambar,
    the flute tucked at his waist, a kala tika on the cheek, a pot of butter beside him. Pink sweep."""
    M = toy.common()
    M.update(
        skin=felt('skin', '#5E8FE0', sss=.1, fuzz=.3),
        hair=felt('hair', '#221C2A', fuzz=.8, fiber=.3, sheen=.6),
        dhoti=felt('dhoti', '#F5C21B', fuzz=.4),
        cushion=felt('cushion', '#B5283A', fuzz=.6),
        laddoo=felt('laddoo', '#F2A72E', fuzz=.9, fiber=.35),
        flute=felt('flute', '#C08A45', fuzz=.2, rough=.6),
        pot=felt('pot', '#B4643A', fuzz=.3),
        butter=felt('butter', '#FFF8E4', fuzz=.5),
        fgreen=felt('fgreen', '#2C9A5A', fuzz=.4), fgold=felt('fgold', '#E8B53A', fuzz=.2), fblue=felt('fblue', '#1F3F9E', fuzz=.2),
        sindoor=felt('sindoor', '#E0352B', fuzz=.05),
    )
    Z0 = .55
    lathe('cushion', [(0, 0), (1.25, 0), (1.42, .1), (1.48, .28), (1.42, Z0 - .1), (1.25, Z0), (0, Z0)], M['cushion']).scale = (1, .85, 1)
    torus('piping', (0, 0, Z0 - .04), 1.27, .04, M['gold'], scale=(1, .85, 1))
    sk = Clay('Skin', M['skin'])
    sk.ball((0, .05, Z0 + .35), .6, size=(1.2, 1, .8))           # bottom
    sk.ball((0, -.12, Z0 + .68), .64, size=(1.05, .95, .95))     # belly
    sk.ball((0, -.02, Z0 + 1.02), .55, size=(1.1, .85, .8))      # chest
    for s in (-1, 1): sk.ball((s * .5, 0, Z0 + 1.12), .27)
    HZ = Z0 + 1.7
    sk.ball((0, -.03, HZ), .82, size=(1, .92, .95))
    for s in (-1, 1):
        sk.ball((s * .26, -.42, HZ - .2), .32)                   # cheeks
        sk.ball((s * .56, 0, HZ - .05), .16)                     # ears
    sk.ball((0, -.62, HZ - .06), .09)                            # nose
    ARMS = []

    def limb(a, b, c, r0, r1, arm=True):
        sk.seg(a, b, r0); sk.seg(b, c, r1)
        if arm: ARMS.append((a, b, c, r0, r1))
    # right arm up with the laddoo (screen left), left hand flat on the cushion
    limb((-.5, 0, Z0 + 1.1), (-.95, -.2, Z0 + 1.22), (-1.02, -.35, Z0 + 1.68), .2, .17)
    sk.ball((-1.02, -.4, Z0 + 1.82), .2, size=(1.05, 1, 1.05))
    limb((.5, 0, Z0 + 1.1), (.88, -.28, Z0 + .7), (.98, -.6, Z0 + .22), .2, .17)
    hp = Vector((1.0, -.7, Z0 + .1))
    sk.ball(hp, .2, size=(1.15, 1.3, .5))
    for i, dx in enumerate((-.09, -.03, .03, .09)):
        sk.seg(hp + Vector((dx, -.14, 0)), hp + Vector((dx * 1.2, -.27, -.01)), .045)
    # legs: his left knee up (screen right), the right knee down
    sk.seg((.55, -.72, Z0 + .55), (.6, -.88, Z0 + .14), .22)
    ft = Vector((.6, -1.02, Z0 + .1)); sk.ball(ft, .2, size=(1, 1.35, .6))
    for k in range(5): sk.ball(ft + Vector((-.1 + k * .05, -.22, .03)), .05 - abs(k - 1) * .004)
    sk.seg((-.58, -.75, Z0 + .14), (-.68, -.1, Z0 + .1), .2)
    dh = Clay('Dhoti', M['dhoti'])
    dh.ball((0, -.02, Z0 + .42), .68, size=(1.25, 1.05, .62))
    dh.seg((.33, -.2, Z0 + .34), (.52, -.62, Z0 + .58), .31)
    dh.seg((-.33, -.2, Z0 + .3), (-.55, -.68, Z0 + .2), .31)
    bpy.context.view_layer.update()
    SK = toy.Surface([sk.o])
    # hair: a cap of curls, a row of curls along the hairline
    hr = Clay('Hair', M['hair'])
    hr.ball((0, .14, HZ + .14), .95, size=(1.0, .9, .82))
    for i in range(15):
        x = -.52 + 1.04 * i / 14
        loc, nor = SK.hit(x, HZ + .3 + .12 * (1 - (x / .52) ** 2) - .06 * abs(x) / .52)
        if loc is not None: hr.ball(loc + nor * .02, .19)
    for s in (-1, 1):
        for k in range(3): hr.ball((s * (.58 + .02 * k), .05, HZ + .15 - .15 * k), .19)
    bpy.context.view_layer.update()
    S = toy.Surface([sk.o, hr.o])
    toy.curls('curls', toy.Surface([hr.o]), SK, M['hair'], -.85, .85, HZ - .2, HZ + 1.0, step=.13, r=.13, top=(-.4, .6))
    for s in (-1, 1):
        toy.eye_open(SK, s * .24, HZ - .02, M, 'eye%d' % s, w=.1, h=.1, look=(s * -.01, .0), pupil=.62)
        toy.brow(SK, s * .12, HZ + .14, M, 'brow%d' % s, w=.17, arch=.045, r=.022, s=s)
        onto(SK, 'blush%d' % s, s * .4, HZ - .2, (.09, .02, .055), M['blush'], off=-.006)
    toy.smile(SK, 0, HZ - .27, M, 'smile', w=.1, depth=.035, r=.016)
    onto(SK, 'kalatika', .36, HZ - .1, (.03, .02, .03), M['black'], off=.005)
    rope('tilakU', SK.on([(-.06, HZ + .3), (-.055, HZ + .22), (0, HZ + .17), (.055, HZ + .22), (.06, HZ + .3)], .006), .022, M['ash'])
    rope('tilakS', SK.on([(0, HZ + .19), (0, HZ + .3)], .01), .016, M['sindoor'])
    # the peacock feather tucked into his curls on his left (screen right), a gold clasp
    top = S.top(.15, 0).z
    F = Vector((.34, -.12, top + .38))
    rope('fstem', [Vector((.2, -.2, top - .12)), F + Vector((-.08, 0, -.25)), F], .022, M['fgold'])
    blob('clasp', (.2, -.24, top - .1), (.08, .05, .07), M['gold'])
    blob('claspgem', (.2, -.29, top - .1), (.035, .02, .04), M['ruby'])
    for nm, sc_, yo, zo in (('fgreen', (.16, .03, .36), 0, .12), ('fgold', (.11, .035, .17), -.012, .2), ('fblue', (.07, .04, .1), -.024, .22)):
        blob('feather_' + nm, F + Vector((.04 + zo * .12, yo, zo)), sc_, M[nm], rot=(0, .3, 0))
    # jewellery, the flute at his waist
    rope('necklace', SK.on([(-.38, Z0 + 1.2), (-.2, Z0 + 1.02), (0, Z0 + .97), (.2, Z0 + 1.02), (.38, Z0 + 1.2)], .035), .035, M['gold'])
    beads('pearls', SK.on([(-.45, Z0 + 1.18), (-.3, Z0 + .9), (0, Z0 + .82), (.3, Z0 + .9), (.45, Z0 + 1.18)], .04), .035, M['pearl'])
    loc, nor = SK.hit(0, Z0 + .8); blob('pend', loc + nor * .05, (.06, .03, .07), M['gold'])
    rope('waist', SK.on([(-.6, Z0 + .66), (-.3, Z0 + .6), (0, Z0 + .58), (.3, Z0 + .6), (.6, Z0 + .66)], .03), .035, M['gold'])
    fl = SK.on([(-.5, Z0 + .58), (-.1, Z0 + .66), (.3, Z0 + .76), (.62, Z0 + .86)], .07)
    rope('flute', fl, .045, M['flute'])
    for t in (.15, .85):
        p = fl[0].lerp(fl[-1], t); torus('fband', p, .05, .015, M['gold'], rot=(0, math.pi / 2 - .3, 0))
    bangles(ARMS, M)
    cuff('anklet', (.6, -.88, Z0 + .14), (.55, -.72, Z0 + .55), .15, .22 * .62 + .02, .032, M['gold'])
    # the laddoo, the pot of butter
    blob('laddoo', (-1.03, -.52, Z0 + 2.04), (.21, .21, .2), M['laddoo'])
    P = Vector((-1.15, -.72, Z0))
    lathe('pot', [(0, 0), (.12, 0), (.26, .08), (.3, .2), (.26, .33), (.17, .4), (.19, .45), (.15, .47), (0, .47)], M['pot'], loc=P)
    blob('butter', P + Vector((0, 0, .47)), (.17, .17, .09), M['butter'])
    torus('potrim', P + Vector((0, 0, .44)), .17, .025, M['pot'])
    return dict(bg='#F2B6C6', world='#f8e8ee', width=3.5, target=(0, 0, 1.95), shift=.08)


def lotus_flower(name, at, M, k=1., up=(0, 0, 1)):
    """A pink lotus in bloom (two rings of cupped petals and a gold heart)."""
    at = Vector(at)
    for ring, n, R, sz, tilt in ((0, 8, .12, (.06, .1, .16), .75), (1, 6, .07, (.05, .09, .15), .3)):
        for i in range(n):
            a = 2 * math.pi * (i + .5 * ring) / n
            blob('%s_p%d_%d' % (name, ring, i), at + Vector((R * k * math.cos(a), R * k * math.sin(a), .1 * k)), tuple(x * k for x in sz),
                 M['petal2' if ring == 0 else 'petal'], rot=(0, tilt, a), segs=24)
    blob(name + '_heart', at + Vector((0, 0, .1 * k)), (.05 * k, .05 * k, .04 * k), M['fgold'])


# ======================================================================== Lakshmi
def coin_path(u, Z0=.62):
    """Where a falling coin is, u = 0 at her fingertips to 1 at the heap."""
    return Vector((1.06 + .16 * math.sin(u * 4.7), -.85 - .45 * u, Z0 + .16 - Z0 * u))


def lakshmi():
    """Maa Lakshmi seated on a pale lotus: four arms, the back two holding pink lotuses up against the sky, abhaya, and
    gold coins pouring from her left hand (varada) to a heap below; red saree with a gold border and a green blouse,
    the gold mukut, long black hair, bindi, nath, jhumkas. Teal sweep."""
    M = toy.common()
    M.update(
        skin=felt('skin', '#F2B089', sss=.12, fuzz=.3),
        hair=felt('hair', '#1F1A26', fuzz=.7, fiber=.3, sheen=.6),
        saree=felt('saree', '#C51F3C', fuzz=.4),
        blouse=felt('blouse', '#1F7A55', fuzz=.4),
        border=gold('border', '#E8B33C', rough=.45, metal=.4),
        petal=felt('petal', '#F7D2DF', fuzz=.3), petal2=felt('petal2', '#F2B6CB', fuzz=.3),
        lpink=felt('lpink', '#EE6F9E', fuzz=.3), lpink2=felt('lpink2', '#F59AC0', fuzz=.3),
        seat=felt('seat', '#F2C14E', fuzz=.3), leaf=felt('leaf', '#2E8B63', fuzz=.3),
        stem=felt('stem', '#3E9C55', fuzz=.2), fgold=felt('fgold', '#F2C14E', fuzz=.2),
        coin=gold('coin', '#F0C040', rough=.35, metal=.6),
    )
    Z0 = .62
    lotus_seat(M, Z0)
    sk = Clay('Skin', M['skin'])
    sk.ball((0, -.04, Z0 + .62), .5, size=(1.0, .85, .9))
    sk.ball((0, 0, Z0 + .98), .55, size=(1.1, .8, .8))
    for s in (-1, 1): sk.ball((s * .48, 0, Z0 + 1.12), .26)
    sk.ball((0, -.02, Z0 + 1.32), .2)
    HZ = Z0 + 1.78
    sk.ball((0, -.04, HZ), .74, size=(.95, .9, 1.02))
    for s in (-1, 1):
        sk.ball((s * .5, 0, HZ - .05), .13)
    sk.ball((0, -.53, HZ - .08), .055)
    sk.ball((0, -.2, HZ - .2), .42, size=(1.05, .85, .8))       # one smooth lower face: no cheek lumps
    ARMS = []

    def arm(a, b, c, r0=.21, r1=.18):
        sk.seg(a, b, r0); sk.seg(b, c, r1); ARMS.append((a, b, c, r0, r1))
    arm((-.52, 0, Z0 + 1.1), (-.92, -.18, Z0 + .6), (-.98, -.5, Z0 + .9))
    abhaya(sk, (-.99, -.58, Z0 + 1.05), .92)
    arm((.52, 0, Z0 + 1.1), (.9, -.22, Z0 + .66), (1.0, -.6, Z0 + .62))
    V = Vector((1.02, -.68, Z0 + .48))                          # varada: palm out, fingers down
    sk.ball(V, .17, size=(1, .55, 1.1))
    for i, dx in enumerate((-.09, -.03, .03, .09)):
        sk.seg(V + Vector((dx, -.01, -.08)), V + Vector((dx * 1.1, -.02, -.08 - (.12, .15, .16, .13)[i])), .045)
    sk.seg(V + Vector((.12, -.03, .02)), V + Vector((.2, -.06, -.06)), .048)          # thumb outward
    for s in (-1, 1):
        arm((s * .42, .15, Z0 + 1.2), (s * 1.02, .1, Z0 + 1.22), (s * 1.24, -.05, Z0 + 1.62), .19, .16)
        sk.ball((s * 1.26, -.05, Z0 + 1.78), .19, size=(1, .9, 1.05))
    # saree: the lap and skirt, the blouse
    sr = Clay('Saree', M['saree'])
    crossed_legs(sr, Z0)
    sr.ball((0, -.05, Z0 + .42), .62, size=(1.15, .95, .6))
    bl = Clay('Blouse', M['blouse'])
    bl.ball((0, -.02, Z0 + 1.0), .58, size=(1.12, .84, .55))
    for s in (-1, 1): bl.ball((s * .5, 0, Z0 + 1.1), .29)
    # hair: a cap with a centre parting, long hair behind
    hr = Clay('Hair', M['hair'])
    hr.ball((0, .12, HZ + .14), .84, size=(1.0, .88, .82))
    hr.ball((0, .35, HZ - .3), .62, size=(1.25, .6, 1.2))
    for s in (-1, 1):
        for k, (x, z, r) in enumerate(((.5, HZ - .55, .32), (.62, Z0 + 1.05, .3), (.66, Z0 + .75, .26))):
            hr.ball((s * x, .3, z), r)
    bpy.context.view_layer.update()
    SK = toy.Surface([sk.o]); S = toy.Surface([sk.o, hr.o])
    for s in (-1, 1):
        toy.eye_open(SK, s * .2, HZ - .02, M, 'eye%d' % s, w=.085, h=.08, pupil=.6)
        lash = SK.on([(s * .1, HZ + .04), (s * .2, HZ + .075), (s * .3, HZ + .05), (s * .34, HZ + .08)], .03)
        rope('lash%d' % s, lash, .018, M['brow'], r1=.01)
        toy.brow(SK, s * .1, HZ + .17, M, 'brow%d' % s, w=.18, arch=.035, r=.018, s=s)
    toy.smile(SK, 0, HZ - .27, M, 'smile', w=.065, depth=.02, r=.02, mat='red')
    onto(SK, 'bindi', 0, HZ + .2, (.035, .02, .035), M['red'], off=.01)
    for s in (-1, 1):
        J = Vector((s * .52, -.08, HZ - .28))
        lathe('jhumka%d' % s, [(0, .1), (.03, .08), (.08, -.02), (.09, -.06), (0, -.05)], M['gold'], loc=J, segs=32)
        beads('jbeads%d' % s, [J + Vector((.085 * math.cos(a), .085 * math.sin(a), -.07)) for a in [2 * math.pi * i / 12 for i in range(13)]], .014, M['pearl'])
    CZ = S.top(0, 0).z - .14
    mukut(M, CZ, CY=0, k=.9)
    # jewellery: necklaces on the blouse and neck, the saree's gold border and pallu over her left shoulder
    SB = toy.Surface([bl.o, sk.o])
    rope('neck1', SB.on([(-.3, Z0 + 1.3), (-.18, Z0 + 1.17), (0, Z0 + 1.12), (.18, Z0 + 1.17), (.3, Z0 + 1.3)], .03), .04, M['gold'])
    beads('neck2', SB.on([(-.42, Z0 + 1.26), (-.32, Z0 + .95), (0, Z0 + .8), (.32, Z0 + .95), (.42, Z0 + 1.26)], .04), .04, M['gold'])
    loc, nor = SB.hit(0, Z0 + .76); blob('pend', loc + nor * .05, (.07, .03, .08), M['gold']); blob('pendgem', loc + nor * .09, (.035, .02, .04), M['emerald'])
    SS = toy.Surface([sr.o, bl.o])
    lap = toy.Surface([sr.o]).on([(-1.1, Z0 + .1), (-.6, Z0 + .03), (0, Z0 + .02), (.6, Z0 + .03), (1.1, Z0 + .1)], .01)
    rope('lapborder', lap, .045, M['border'], flat=.5)
    bangles(ARMS, M)
    # the lotuses in the back hands
    for s in (-1, 1):
        H = Vector((s * 1.26, -.08, Z0 + 1.78))
        rope('lstem%d' % s, [H + Vector((0, 0, -.25)), H + Vector((s * .02, 0, .2)), H + Vector((s * .05, -.02, .5))], .03, M['stem'])
        lotus_flower('lotus%d' % s, H + Vector((s * .05, -.02, .48)), dict(petal=M['lpink2'], petal2=M['lpink'], fgold=M['fgold']), k=1.6)
    # gold coins pouring from her left hand to a heap
    import random
    rnd = random.Random(4)
    for i in range(5):
        t = i / 5
        p = coin_path(t, Z0)
        o = lathe('coin%d' % i, [(0, -.016), (.095, -.016), (.095, .016), (0, .016)], M['coin'], loc=p, segs=40)
        o.rotation_euler = (math.pi / 2 + rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), 0)
        lathe('coinmark%d' % i, [(0, .016), (.045, .016), (.045, .024), (0, .024)], M['gold'], loc=p, segs=24).rotation_euler = o.rotation_euler
    for i in range(14):
        a = rnd.uniform(0, 2 * math.pi); r = rnd.uniform(0, .2)
        p = Vector((1.05 + r * math.cos(a), -1.32 + r * math.sin(a) * .7, .14 + .03 * (i % 3) + (.2 - r) * .3))
        o = lathe('heap%d' % i, [(0, -.012), (.07, -.012), (.07, .012), (0, .012)], M['coin'], loc=p, segs=32)
        o.rotation_euler = (rnd.uniform(-.4, .4), rnd.uniform(-.4, .4), rnd.uniform(0, 3))
    return dict(bg='#5DB49A', world='#e4f2ec', width=3.8, target=(0, 0, 2.05), shift=.08)


# ======================================================================== Radha Krishna on the jhula
RK_SWING = []                                   # names of everything on the swing (motion() hangs them on one pivot)
RK_TOP = 9.5                                    # where the garland ropes hang from (out of frame)


def petal_path(i, u):
    """A rose petal drifting down a lane beside the swing, u = 0 at the top to 1 at the floor."""
    lanes = ((-1.84, -.5), (-1.25, 1.5), (-1.78, -.9), (1.8, -.6), (1.3, 1.6), (1.86, -.95), (-1.86, .6), (1.84, .7))
    x, y = lanes[i % len(lanes)]
    return Vector((x + .07 * math.sin(u * 7 + i), y, 6.9 - 6.8 * u))


def radha_krishna():
    """Radha and Krishna, two little clay toys, side by side on a jhula: a wooden plank hung from two ropes wound with
    marigolds and jasmine. Krishna (screen left) with curls and a peacock feather, yellow pitambar, vaijayanti mala and
    the flute at his waist; Radha (screen right) in a magenta lehenga, an orange choli and a teal odhni over her head,
    her eyes closed and her head leaning against his. Each holds a rope on the outside; they hold hands in the middle.
    Lavender sweep (blue, yellow, magenta and teal all read against it)."""
    M = toy.common()
    M.update(
        kskin=felt('kskin', '#5E8FE0', sss=.1, fuzz=.3),
        rskin=felt('rskin', '#F4BE98', sss=.12, fuzz=.3),
        hair=felt('hair', '#221C2A', fuzz=.8, fiber=.3, sheen=.6),
        dhoti=felt('dhoti', '#F5C21B', fuzz=.4),
        lehenga=felt('lehenga', '#CF2E6E', fuzz=.4),
        choli=felt('choli', '#F07A22', fuzz=.4),
        odhni=felt('odhni', '#1F9E8A', fuzz=.45),
        border=gold('border', '#E8B33C', rough=.45, metal=.4),
        wood=felt('wood', '#8A5534', fuzz=.25, rough=.6, fiber=.25),
        cord=felt('cord', '#9C6B3F', fuzz=.5, fiber=.3),
        marigold=felt('marigold', '#F58A1F', fuzz=.9, fiber=.35),
        jasmine=felt('jasmine', '#FBF6EA', fuzz=.6),
        vaij=felt('vaij', '#E2384F', fuzz=.7, fiber=.3),
        flute=felt('flute', '#C08A45', fuzz=.2, rough=.6),
        petal=felt('petal', '#E9557A', fuzz=.3), petal2=felt('petal2', '#F48AA6', fuzz=.3),
        fgreen=felt('fgreen', '#2C9A5A', fuzz=.4), fgold=felt('fgold', '#E8B53A', fuzz=.2), fblue=felt('fblue', '#1F3F9E', fuzz=.2),
        sindoor=felt('sindoor', '#E0352B', fuzz=.05),
    )
    before = set(bpy.data.objects.keys())
    ZP = 1.05                                   # the top of the plank
    XK, XR = -.74, .74                          # Krishna, Radha
    XROPE = 1.62
    # ---------------------------------------------------------------- the swing
    plaque('plank', [(-1.78, ZP - .17), (1.78, ZP - .17), (1.78, ZP), (-1.78, ZP)], -.42, .84, M['wood'], bevel=.04)
    for z in (ZP - .015, ZP - .155):
        rope('ptrim%d' % (z > ZP - .1), [Vector((-1.74, -.44, z)), Vector((1.74, -.44, z))], .02, M['border'])
    for s in (-1, 1):
        x = s * XROPE
        torus('ring%d' % s, (x, 0, ZP + .05), .09, .025, M['border'], rot=(math.pi / 2, 0, 0))
        rope('cord%d' % s, [Vector((x, 0, ZP + .1)), Vector((x, 0, RK_TOP))], .03, M['cord'], step=.05)
    # ---------------------------------------------------------------- Krishna
    ks = Clay('KSkin', M['kskin'])
    ks.ball((XK, .0, ZP + .32), .5, size=(1.1, 1, .7))
    ks.ball((XK, -.1, ZP + .62), .52, size=(1.0, .95, .95))
    ks.ball((XK, -.02, ZP + .95), .48, size=(1.1, .85, .8))
    for s in (-1, 1): ks.ball((XK + s * .44, 0, ZP + 1.05), .24)
    HK = Vector((XK + .02, -.03, ZP + 1.64))
    ks.ball(HK, .76, size=(1, .92, .95))
    ks.ball(HK + Vector((0, -.2, -.2)), .44, size=(1.08, .86, .8))     # one smooth lower face (lumpy cheeks read as swollen)
    for s in (-1, 1): ks.ball(HK + Vector((s * .53, .03, -.05)), .15)  # ears
    ks.ball(HK + Vector((0, -.58, -.07)), .06)                         # nose
    KARMS = []
    def karm(a, b, c, r0=.19, r1=.16):
        ks.seg(a, b, r0); ks.seg(b, c, r1); KARMS.append((a, b, c, r0, r1))
    # outer arm up to the rope; inner arm down to her hand between them
    karm((XK - .44, 0, ZP + 1.05), (XK - .76, -.06, ZP + .9), (-XROPE + .02, -.04, ZP + 1.3))
    ks.ball((-XROPE, -.02, ZP + 1.44), .17, size=(1, .95, 1.1))          # the fist round the rope
    karm((XK + .44, 0, ZP + 1.05), (-.2, -.28, ZP + .72), (-.08, -.5, ZP + .5))
    ks.ball((-.06, -.56, ZP + .48), .15, size=(1.1, 1, .9))
    # legs: thighs along the plank, shins hanging over its edge, feet dangling
    for s in (-1, 1):
        ks.seg((XK + s * .24, -.2, ZP + .24), (XK + s * .28, -.6, ZP + .2), .21)
        ks.seg((XK + s * .28, -.62, ZP + .12), (XK + s * .3, -.66, ZP - .46), .16)
        ft = Vector((XK + s * .3, -.78, ZP - .56)); ks.ball(ft, .17, size=(1, 1.3, .6))
        for k in range(5): ks.ball(ft + Vector((-.08 + k * .04, -.19, .02)), .042 - abs(k - 1) * .003)
    dh = Clay('Dhoti', M['dhoti'])
    dh.ball((XK, -.08, ZP + .36), .6, size=(1.22, 1.1, .6))
    for s in (-1, 1): dh.seg((XK + s * .25, -.25, ZP + .3), (XK + s * .29, -.62, ZP + .22), .27)
    # ---------------------------------------------------------------- Radha
    rs = Clay('RSkin', M['rskin'])
    rs.ball((XR, .0, ZP + .3), .46, size=(1.1, 1, .7))
    rs.ball((XR, -.04, ZP + .62), .46, size=(1.0, .85, .9))
    rs.ball((XR, 0, ZP + .93), .5, size=(1.1, .8, .8))
    for s in (-1, 1): rs.ball((XR + s * .42, 0, ZP + 1.04), .23)
    rs.ball((XR, -.02, ZP + 1.22), .17)
    a = math.radians(11)                                       # her head leans toward him (top to screen left)
    HR = Vector((XR - .02, -.03, ZP + 1.56))
    def rp(dx, dz, dy=0.):
        """A point on her tilted head: (dx, dz) in the head's own frame, turned by a about the view axis."""
        return HR + Vector((dx * math.cos(a) - dz * math.sin(a), dy, dx * math.sin(a) + dz * math.cos(a)))
    rs.ball(HR, .72, size=(.95, .9, 1.0), rot=(0, -a, 0))
    rs.ball(rp(0, -.2, -.18), .4, size=(1.05, .85, .8), rot=(0, -a, 0))     # one smooth lower face: no cheek lumps
    for s in (-1, 1): rs.ball(rp(s * .5, -.05, 0), .13)
    rs.ball(rp(0, -.08, -.52), .05)
    RARMS = []
    def rarm(p, q, c, r0=.18, r1=.15):
        rs.seg(p, q, r0); rs.seg(q, c, r1); RARMS.append((p, q, c, r0, r1))
    rarm((XR + .42, 0, ZP + 1.04), (XR + .74, -.06, ZP + .88), (XROPE - .02, -.04, ZP + 1.28))
    rs.ball((XROPE, -.02, ZP + 1.42), .16, size=(1, .95, 1.1))
    rarm((XR - .42, 0, ZP + 1.04), (.2, -.3, ZP + .72), (.1, -.5, ZP + .52))
    rs.ball((.08, -.58, ZP + .52), .14, size=(1.1, 1, .9))                 # her hand in his
    for s in (-1, 1):
        ft = Vector((XR + s * .2, -.84, ZP - .68)); rs.ball(ft, .14, size=(1, 1.3, .55))
    ch = Clay('Choli', M['choli'])
    ch.ball((XR, -.02, ZP + .9), .55, size=(1.12, .84, .62))
    for s in (-1, 1): ch.ball((XR + s * .45, 0, ZP + 1.04), .27)
    lh = Clay('Lehenga', M['lehenga'])
    lh.ball((XR, -.06, ZP + .38), .56, size=(1.12, 1.1, .6))
    for s in (-1, 1): lh.seg((XR + s * .22, -.2, ZP + .28), (XR + s * .24, -.56, ZP + .22), .24)   # the lap over her thighs
    lh.ball((XR, -.42, ZP + .26), .34, size=(1.3, .9, .6))     # filling the dip between her knees
    for k in range(6):                                         # the skirt falls over the plank's edge, flaring
        lh.ball((XR, -.6 - .02 * k, ZP + .14 - .12 * k), .3 + .04 * k, size=(1.35 + .08 * k, .45, .62))
    # ---------------------------------------------------------------- hair, faces, jewellery
    bpy.context.view_layer.update()
    SKK = toy.Surface([ks.o]); SKR = toy.Surface([rs.o])
    kh = Clay('KHair', M['hair'])
    kh.ball(HK + Vector((0, .14, .14)), .9, size=(1.0, .9, .82))
    for i in range(15):
        x = -.5 + 1.0 * i / 14
        loc, nor = SKK.hit(HK.x + x, HK.z + .3 + .12 * (1 - (x / .5) ** 2) - .06 * abs(x) / .5)
        if loc is not None: kh.ball(loc + nor * .02, .18)
    for s in (-1, 1):
        for k in range(3): kh.ball(HK + Vector((s * (.56 + .02 * k), .05, .15 - .15 * k)), .18)
    rh = Clay('RHair', M['hair'])
    rh.ball(rp(0, .14, .12), .82, size=(1.0, .88, .82), rot=(0, -a, 0))
    rh.ball(rp(0, -.3, .35), .6, size=(1.2, .6, 1.1), rot=(0, -a, 0))
    bpy.context.view_layer.update()
    toy.curls('kcurls', toy.Surface([kh.o]), SKK, M['hair'], HK.x - .82, HK.x + .82, HK.z - .2, HK.z + .98, step=.13, r=.13, top=(-.4, .6))
    # her odhni: over the back of her head, falling behind her shoulders, a gold border along its edge
    od = Clay('Odhni', M['odhni'])
    od.ball(rp(0, .17, .2), .85, size=(1.05, .86, .84), rot=(0, -a, 0))
    SIDE = {}
    for s in (-1, 1):
        col = [rp(s * .68, -.05, .12), rp(s * .72, -.32, .12), rp(s * .72, -.58, .14)]
        col += [Vector((XR + s * .62, .1, ZP + 1.02)), Vector((XR + s * .68, .16, ZP + .78))]
        for k, p in enumerate(col): od.ball(p, .2 + .02 * k)
        SIDE[s] = col
        od.ball((XR + s * .6, .3, ZP + .9), .3)                # and down her back
    bpy.context.view_layer.update()
    SO = toy.Surface([od.o])
    edge = []
    for j in range(17):
        ph = math.radians(12 + 156 * j / 16)
        p = rp(.75 * math.cos(ph), .2 + .75 * math.sin(ph))
        loc, nor = SO.hit(p.x, p.z)
        if loc is not None: edge.append(loc + nor * .012)
    if len(edge) > 2: beads('odhniborder', edge, .032, M['border'])

    SK = toy.Surface([ks.o, kh.o]); SR = toy.Surface([rs.o, rh.o])
    # Krishna's face: open eyes that blink (glancing at her), his tilak, a kala tika
    for s in (-1, 1):
        toy.eye_open(SKK, HK.x + s * .23, HK.z - .02, M, 'keye%d' % s, w=.1, h=.1, look=(.012, 0), pupil=.62)
        toy.brow(SKK, HK.x + s * .11, HK.z + .14, M, 'kbrow%d' % s, w=.17, arch=.045, r=.022, s=s)
    toy.smile(SKK, HK.x, HK.z - .27, M, 'ksmile', w=.11, depth=.04, r=.018)
    onto(SKK, 'kalatika', HK.x - .36, HK.z - .1, (.03, .02, .03), M['black'], off=.005)
    rope('tilakU', SKK.on([(HK.x - .06, HK.z + .3), (HK.x - .055, HK.z + .22), (HK.x, HK.z + .17), (HK.x + .055, HK.z + .22), (HK.x + .06, HK.z + .3)], .006), .022, M['ash'])
    rope('tilakS', SKK.on([(HK.x, HK.z + .19), (HK.x, HK.z + .3)], .01), .016, M['sindoor'])
    # his peacock feather, on the side away from her (screen left), in a gold clasp
    top = SK.top(HK.x - .15, 0).z
    F = Vector((HK.x - .34, -.12, top + .38))
    rope('fstem', [Vector((HK.x - .2, -.2, top - .12)), F + Vector((.08, 0, -.25)), F], .022, M['fgold'])
    blob('clasp', (HK.x - .2, -.24, top - .1), (.08, .05, .07), M['gold'])
    blob('claspgem', (HK.x - .2, -.29, top - .1), (.035, .02, .04), M['ruby'])
    for nm, sc_, yo, zo in (('fgreen', (.16, .03, .36), 0, .12), ('fgold', (.11, .035, .17), -.012, .2), ('fblue', (.07, .04, .1), -.024, .22)):
        blob('feather_' + nm, F + Vector((-.04 - zo * .12, yo, zo)), sc_, M[nm], rot=(0, -.3, 0))
    # Radha's face: closed eyes (content), lashes, a smile, bindi, maang tikka, jhumkas
    for s in (-1, 1):
        c = rp(s * .2, -.04)
        pts = SKR.on([(rp(s * .2 + d * .09, -.04 + v).x, rp(s * .2 + d * .09, -.04 + v).z) for d, v in ((-1, .01), (-.5, -.025), (0, -.034), (.5, -.025), (1, .01))], .012)
        rope('reye%d' % s, pts, .018, M['brow'], r1=.014)
        for k in range(3):
            q = rp(s * (.2 + .06 * (k - 1)) , -.075)
            loc, nor = SKR.hit(q.x, q.z)
            if loc is not None:
                rope('rlash%d_%d' % (s, k), [loc + nor * .01, loc + nor * .01 + Vector((s * .012 * (k - 1), -.01, -.04))], .009, M['brow'])
        b0, b1, b2 = rp(s * .1, .18), rp(s * .19, .215), rp(s * .28, .17)
        rope('rbrow%d' % s, SKR.on([(b0.x, b0.z), (b1.x, b1.z), (b2.x, b2.z)], .015), .017, M['brow'], r1=.012)
    m = [rp(d * .065, -.27 - v) for d, v in ((-1, -.008), (-.5, .01), (0, .02), (.5, .01), (1, -.008))]
    rope('rsmile', SKR.on([(p.x, p.z) for p in m], .006), .02, M['red'])
    bd = rp(0, .2); onto(SKR, 'bindi', bd.x, bd.z, (.035, .02, .035), M['red'], off=.01)
    tk = rp(0, .36); loc, nor = SR.hit(tk.x, tk.z)
    if loc is not None:
        blob('tikka', loc + nor * .03, (.05, .025, .06), M['gold']); blob('tikkagem', loc + nor * .06, (.025, .015, .03), M['ruby'])
        t0 = rp(0, .62); l0, n0 = SR.hit(t0.x, t0.z)
        if l0 is not None: beads('tikkachain', [l0 + n0 * .02, loc + nor * .03], .014, M['gold'])
    for s in (-1, 1):
        J = rp(s * .5, -.3, -.08)
        lathe('jhumka%d' % s, [(0, .1), (.03, .08), (.08, -.02), (.09, -.06), (0, -.05)], M['gold'], loc=J, segs=32)
        beads('jbeads%d' % s, [J + Vector((.085 * math.cos(q), .085 * math.sin(q), -.07)) for q in [2 * math.pi * i / 12 for i in range(13)]], .014, M['pearl'])
    # jewellery: his gold necklace and vaijayanti mala, her necklace; the flute at his waist; bangles, anklets
    rope('knecklace', SKK.on([(XK - .36, ZP + 1.2), (XK - .2, ZP + 1.03), (XK, ZP + .98), (XK + .2, ZP + 1.03), (XK + .36, ZP + 1.2)], .035), .035, M['gold'])
    vm = SKK.on([(XK - .42, ZP + 1.18), (XK - .34, ZP + .86), (XK - .14, ZP + .62), (XK, ZP + .58), (XK + .14, ZP + .62), (XK + .34, ZP + .86), (XK + .42, ZP + 1.18)], .05)
    beads('vmala', vm, .048, M['vaij'], gap=1.6, jitter=.2)
    beads('vmala2', [p + Vector((0, -.015, .045)) for p in vm], .03, M['jasmine'], gap=2.6)
    rope('kwaist', SKK.on([(XK - .55, ZP + .64), (XK - .28, ZP + .58), (XK, ZP + .56), (XK + .28, ZP + .58), (XK + .55, ZP + .64)], .03), .035, M['gold'])
    fl = SKK.on([(XK - .5, ZP + .56), (XK - .15, ZP + .64), (XK + .2, ZP + .74), (XK + .5, ZP + .84)], .07)
    rope('flute', fl, .045, M['flute'])
    for t in (.15, .85):
        p = fl[0].lerp(fl[-1], t); torus('fband', p, .05, .015, M['gold'], rot=(0, math.pi / 2 - .3, 0))
    SC = toy.Surface([ch.o, rs.o])
    rope('rnecklace', SC.on([(XR - .3, ZP + 1.24), (XR - .17, ZP + 1.12), (XR, ZP + 1.08), (XR + .17, ZP + 1.12), (XR + .3, ZP + 1.24)], .03), .035, M['gold'])
    loc, nor = SC.hit(XR, ZP + 1.04); blob('rpend', loc + nor * .04, (.05, .025, .06), M['gold'])
    SL = toy.Surface([lh.o])
    for nm, dz, r in (('hem', -.5, .05), ('hem2', -.4, .022)):
        hem = SL.on([(XR + d * .8, ZP + dz + .05 * abs(d)) for d in (-1, -.5, 0, .5, 1)], .015)
        if hem: rope(nm, hem, r, M['border'], flat=.5)
    wb = toy.Surface([lh.o, ch.o]).on([(XR - .5, ZP + .66), (XR - .25, ZP + .62), (XR, ZP + .61), (XR + .25, ZP + .62), (XR + .5, ZP + .66)], .02)
    if wb: rope('waistband', wb, .045, M['border'], flat=.6)
    bangles(KARMS, M); bangles(RARMS, M)
    for s in (-1, 1):
        cuff('kanklet%d' % s, (XK + s * .3, -.66, ZP - .46), (XK + s * .28, -.62, ZP + .12), .12, .16 * .62 + .02, .03, M['gold'])
        beads('payal%d' % s, [Vector((XR + s * .2 + .1 * math.cos(q), -.84 + .1 * math.sin(q) * .9, ZP - .62)) for q in [math.pi * (1.1 + .8 * i / 10) for i in range(11)]], .02, M['gold'])
    # ---------------------------------------------------------------- the garland ropes (beads skip where the fists are)
    for s in (-1, 1):
        x = s * XROPE
        for nm, r, mat, dz, gapz in (('mari', .075, 'marigold', 0., .16), ('jas', .045, 'jasmine', .08, .16)):
            z = ZP + .2 + dz; pts = []
            while z < RK_TOP:
                if not (ZP + 1.2 < z < ZP + 1.68):
                    pts.append(Vector((x, -.02, z)))
                z += gapz
            bm_pts = pts
            # one object per run of beads (a gap at the fist)
            runs, cur = [], [bm_pts[0]]
            for p in bm_pts[1:]:
                if p.z - cur[-1].z > gapz * 1.5: runs.append(cur); cur = [p]
                else: cur.append(p)
            runs.append(cur)
            for k, run in enumerate(runs):
                for j, p in enumerate(run):
                    blob('%s%d_%d_%d' % (nm, s, k, j), p, (r, r, r * .85), M[mat], segs=16)
    RK_SWING[:] = [n for n in bpy.data.objects.keys() if n not in before]
    # ---------------------------------------------------------------- rose petals drifting down (not on the swing)
    import random
    rnd = random.Random(11)
    for i in range(8):
        o = blob('rpetal%d' % i, petal_path(i, i / 8), (.12, .03, .15), M['petal' if i % 2 else 'petal2'], segs=24)
        o.rotation_euler = (rnd.uniform(0, 3), rnd.uniform(0, 3), rnd.uniform(0, 3))
    return dict(bg='#BFB0E6', world='#efeaf8', width=3.95, target=(0, 0, 2.45), shift=.08)


# ======================================================================== motion (live wallpapers)
def motion(god):
    """The loop for each god (rk/toy.py ANIM): at rest at t = KEY, so the still is the Live Photo's key frame."""
    O = bpy.data.objects.get; wave, pivot, anim = toy.wave, toy.pivot, toy.anim
    eyes = [O(n) for n in ('eye-1w', 'eye-1p', 'eye1w', 'eye1p', 'eyew-1', 'pup-1', 'eyew1', 'pup1', 'keye-1w', 'keye-1p', 'keye1w', 'keye1p')]
    toy.blinker([e for e in eyes if e])
    if god == 'ganesha':
        HZ = .62 + 1.62
        for s in (-1, 1):
            e = pivot('earpiv%d' % s, (s * .42, .06, HZ), [O('ear%d' % s), O('earin%d' % s)])
            # flap backwards only (toward the wall): the ear never sweeps wider than at rest
            anim(e, 'rotation_euler', 2, (lambda s: lambda t: s * .28 * (1 - toy.wave(t, 2, math.pi / 2)) / 2)(s))
        e = pivot('noosepiv', (1.52, -.1, .62 + 1.93), [O('noose'), O('noosetail')])
        anim(e, 'rotation_euler', 1, lambda t: .12 * wave(t, 1))
    elif god == 'shiva':
        HZ = .9 + 1.82
        e = pivot('hoodpiv', (-.64, -.24, HZ - .12), [O('hood'), O('hoodin'), O('shead'), O('seye-1'), O('seye1')])
        anim(e, 'rotation_euler', 1, lambda t: .14 * wave(t, 1))
        anim(e, 'rotation_euler', 0, lambda t: .05 * wave(t, 2))
        e = pivot('dampiv', (1.32, .15, .9 + 2.03), [O('damaru'), O('drim-1'), O('drim1'), O('dcord'), O('dbead')])
        anim(e, 'rotation_euler', 2, lambda t: .45 * wave(t, 2))
    elif god == 'hanuman':
        e = pivot('tailpiv', (-.45, .45, .9 + .28), [O('Tail')])
        anim(e, 'rotation_euler', 1, lambda t: .07 * wave(t, 1))
    elif god == 'krishna':
        c = O('clasp').location.copy()
        e = pivot('featherpiv', c, [O('feather_fgreen'), O('feather_fgold'), O('feather_fblue'), O('fstem'), O('clasp'), O('claspgem')])
        anim(e, 'rotation_euler', 1, lambda t: .16 * wave(t, 1))
    elif god == 'radha_krishna':
        # the jhula swings forward and back with a little sideways drift (one swing a loop, centred on the still);
        # his feather sways a beat behind; rose petals drift down beside the swing
        feather = [O(n) for n in ('feather_fgreen', 'feather_fgold', 'feather_fblue', 'fstem', 'clasp', 'claspgem')]
        fp = pivot('rkfeather', O('clasp').location.copy(), feather)
        anim(fp, 'rotation_euler', 1, lambda t: -.12 * wave(t, 1, -.9))
        objs = [O(n) for n in RK_SWING if O(n) is not None and O(n) not in feather] + [fp]
        sw = pivot('swing', (0, 0, RK_TOP), objs)
        anim(sw, 'rotation_euler', 0, lambda t: .05 * wave(t, 1))
        anim(sw, 'rotation_euler', 1, lambda t: .022 * wave(t, 1))
        for i in range(8):
            o = O('rpetal%d' % i); s0 = o.scale.copy(); r0 = o.rotation_euler.copy()
            u = (lambda i: lambda t: (i / 8 + (t - toy.KEY) / toy.LOOP) % 1)(i)
            for k in range(3):
                anim(o, 'location', k, (lambda u, i, k: lambda t: petal_path(i, u(t))[k])(u, i, k))
                anim(o, 'scale', k, (lambda u, b: lambda t: b * max(0., min(1., u(t) / .06, (1 - u(t)) / .06)))(u, s0[k]))
                anim(o, 'rotation_euler', k, (lambda r, k, i: lambda t: r + (1.2 + .3 * k) * math.pi * (t - toy.KEY) / toy.LOOP * (1 if (i + k) % 2 else -1) * 2)(r0[k], k, i))
    elif god == 'lakshmi':
        Z0 = .62
        for i in range(5):
            for nm in ('coin%d' % i, 'coinmark%d' % i):
                o = O(nm); r0 = o.rotation_euler.copy()
                u = (lambda i: lambda t: (i / 5 + (t - toy.KEY) / 2) % 1)(i)
                for k in range(3): anim(o, 'location', k, (lambda u, k: lambda t: coin_path(u(t), Z0)[k])(u, k))
                anim(o, 'rotation_euler', 1, (lambda r: lambda t: r + math.pi * (t - toy.KEY))(r0[1]))   # half a turn a second
                for k in range(3): anim(o, 'scale', k, (lambda u: lambda t: max(0., min(1., u(t) / .08, (1 - u(t)) / .08)))(u))
        for s in (-1, 1):
            parts = [o for o in bpy.data.objects if o.name.startswith('lotus%d_' % s)] + [O('lstem%d' % s)]
            e = pivot('lotuspiv%d' % s, (s * 1.26, -.08, Z0 + 1.6), parts)
            anim(e, 'rotation_euler', 1, (lambda s: lambda t: s * .07 * wave(t, 1))(s))
