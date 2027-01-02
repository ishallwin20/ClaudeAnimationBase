# The Blender style

The picture is a real 3D render from **Blender** (EEVEE on the Mac's GPU): a world built entirely in Python (no
hand modelling, no AI images), lit by scanned skies, with scanned stone, true volumetric light shafts through haze,
depth of field and AgX colour. Blender writes one JPEG plate per frame; cine.js lays each plate down and draws the
Cinematic 2D layer over it (karaoke captions, labels pinned to 3D points, source tags, flashes, the RK card).
First reel: `ad/151-books-garbhagriha` ("Every Hindu temple hides a DARK room"), its reference.

![the kit](docs/blender_sheet.jpg)

**When to use it over the three.js 3D style:** light is the story (a sunbeam on a deity, lamp glow, dusk on stone),
architecture in section or at scale, a hero still for a cover. It costs more time: the world must be scripted and
a reel renders in about an hour. three.js is still quicker to iterate live and better for maps (DEM terrain, India).
People: use rigged GLBs (owner, 12 Dec: code-built humans look weird); none in this kit yet.

Read [CINEMATIC_GUIDE.md](CINEMATIC_GUIDE.md) for captions, `say()`, the Voice section and the card; [3D_GUIDE.md](3D_GUIDE.md)
for what makes a 3D reel land (one hero subject, bright readable light, fewer and longer shots, matte not shiny).

## Files
| file | what |
|---|---|
| `blender/rk/core.py` | the scene and render settings (`setup`), keyframes on reel time (`K`, `expo`, `show`, `flicker`), collections and geometry (`box`, `lathe`, `ring`, `rod`, `obj_from_bm`), `rise()` (build a structure course by course), the camera and sun rigs (`Cam`, `Sun`), `point_light`, and the command-line runner (`run`) |
| `blender/rk/mats.py` | `pbr_mat` (an ambientCG scan by box projection, no UVs), `principled`, `emit_mat`, `stone_mat` (procedural), `black_stone`, `haze_mat`, and `palette()` (the temple set: sandstone, cut face, granite floor, inner wall, black stone, brass, copper, kumkum, ash, marigold, flame, saffron, earth, ground, thread, glowing axis) |
| `blender/rk/world.py` | `Sky` (day/dawn/evening Poly Haven HDRIs cross-faded and turned per shot), `ground`, `mountains` (a snow range with slope-aware snow and distance haze), `landscape` |
| `blender/rk/temple.py` | a Nagara temple (`build()`: jagati, sanctum with one door and niches, a hollow curvilinear shikhara with bhumi-amalakas and urushringas, shukanasa, ribbed amalaka, kalasha, waving flag, antarala, a 16-pillar mandapa under a phamsana roof); `section()` cuts it open on its axis with capped faces; `pillar()`; `configure()` for proportions |
| `blender/rk/props.py` | `linga_shrine` (linga on pitha, tripundra, kumkum, marigolds, two diyas and a five-wick lamp, with lights), `diya_stand`, `standing_lamp`, `marigolds`, `flame`, `haze_box`, `site_layout` + `temple_plan` (pegs, strings, a foundation pit, a dug heap), `casket` (the garbha-nyasa: copper, 25 or 9 cells of grains, gems, metals, earths, a hinged lid, a glow), `axis_line` |
| `blender/rk/lamps.py` | night and lamps: `night_sky()` (a gradient with stars for the camera, a night HDRI for the light), `lake()` + `lake_ripple()` (dark water, animated ripples), `far_shore()` (low hills), `protos(lod)` (a clay diya on a leaf plate with marigolds; lod 1 for far fields), `field(name, pts, g, lod=)` (thousands of floating lamps by geometry nodes, flames lit where r < R; `field_R(o, t, R)` keys R: down = they go out from the edge in, up = they light outwards), `Hero` (one lamp as objects with a light: `snuff`, `light_up`, `half`, `move`), a pool of light on the water and a glow on the oil under every flame (`glow_k`), `puff()` (smoke from a snuffed flame), `flame_k()` (a flame material's strength). First used by ad 152 (3,306 lamps down to one) |
| `blender/rk/toy.py` | the **clay-toy** kit (Cycles; the look of the owner's Dec 2026 IG refs: gods as soft felt/clay designer toys on a flat pastel sweep): `felt()` (fibre in the albedo too: the denoiser smooths bump detail away), `spots()`, `common()` (gold, pearls, eyes, gems), `Clay` (a metaball family melts like clay: `ball`, `seg`, `tube`), `Surface` (raycast to stick faces, beads and tilaks on the clay: `hit`, `on`, `top`), faces (`eye_open`, `eye_closed`, `brow`, `smile`, `onto`), `curls` (pom-pom hair), `beads`, `rope`, `lathe`, `plaque`/`arch`/`crescent`, `cuff`, `cyclorama`, `studio`, `camera(width=, shift=)`, `canvas_grain` |
| `blender/rk/toy_cast.py` | the toy gods, each built at the origin and returning its framing: `ganesha` (on a lotus with modaks and Mooshak), `shiva` (in dhyana on a stone, jata and crescent, Vasuki, trishul and damaru), `hanuman` (seated with the gada, tail up), `krishna` (Laddu Gopal with a laddoo and a butter pot), `lakshmi` (four arms, lotuses, pouring coins), `radha_krishna` (the two on a jhula hung from garland ropes, heads together, holding hands; the whole swing hangs on one pivot and sways, rose petals fall); shared `lotus_seat`, `stone_seat`, `crossed_legs`, `abhaya`, `mukut`, `bangles`, `lotus_flower`. Runner: `blender/toy_wall.py --god=<name>` → `out/wallpapers_claytoy/<NN>-<god>/` (wallpaper + `_with_time`, ~90 s at 1290×2796, 192 spp). Live: each god has a seamless 4 s `motion()` loop (blinks, ears, hood, damaru, tail, feather, falling coins; `toy.wave`/`blink`/`pivot`/`anim`, at rest at t = 1.5 s, the key frame) → `toy_wall.py --god=<name> --anim` (1108×2400, 24 spp, ~14 s a frame, 120 frames) → `node tools/toypack.mjs` (the iPhone Live Photo via `tools/livephoto.swift`, the Android 12 s loop, both with and without the clock) |
| `blender/rk/clay_people.py` | **claymation people** (the Coraline/Laika look, EEVEE): `Clay` with true sizes (`e`/`b`/`s`: a lone metaball shows only ~.575 of its radius), `skin`/`cloth`/`hair_mat` (sculpted grooves), `eye_mat` (iris and pupil painted by angle so they turn with the ball; `glow` makes the iris emit, keyable), `Eye` (ball + upper/lower lid shells: lid angles up -60 open, +90 shut; lo 72 open), `build_head(P)` → `Face` with `expr(t, up, lo, look, brow, mouth, head)`, `blink(t)`, `talk(env, a, b)` (the jaw blob opens with a voice envelope), `hand()` (fingers curl per finger, bony knuckles, long nails), `foot(backward=)` |
| `blender/rk/clay_cast.py` | the clay cast: `munna()` (a boy of ten, mustard kurta), `munna_hands()`, `munna_legs()` (backward feet in tied leather jootis: hide `jooti`/`cords` per foot), `dadi()` (old widow, white saree with the pallu as a hood, wrinkles), `dadi_hand()`, `chudail()` (pale grey-blue, glowing eyes, kohl and kohl tears, sindoor, long hair as a curtain, red bridal saree, backward feet with payal), `chudail_hand()`. Each is built at the origin facing -Y; key its root empty per shot |
| `blender/rk/hut.py` | a village mud hut at night, both sides of one door: inside (y > 0) diya-lit, haze, matka, trunk; the plank door with cracks, a 10 cm gap under it and a sliding iron sankal (`bolt`), hinged inward (`door`); outside a moonlit lane (Ground054), thatch eave, fog, far huts, a bare tree, the moon, a trail of backward footprints. Moon az ~0–40 shines in through the door (az 180 puts the whole lane in the hut's shadow) |
| `blender/rk/sculpt.py` | **clay people sculpted** (the second generation, better than `clay_people.py`: start here): distance fields in numpy, meshed by OpenVDB, cached in `out/clay_cache` (a head ~20 s the first time, then instant). `Head(name, P, cname)`: real lids, lips, nostrils and ears in one mesh, painted in a vertex colour, every expression a shape key: `expr(t, look=(yaw, pitch), head=(yaw, pitch, roll), wide, squint, droop, open, smile, frown, oo, bup, bsad, bmad)`, `talk(env, a, b)`, `blink(t)`. Also `hand(curl=, spread=, thumb=, nl=)`, `foot(twist=)`, `limb`, `gown`, `field_mesh` (any distance field to a mesh), `keys`, `cloth`, `skin` |
| `blender/rk/clay_family.py` | the cast on `sculpt.py`: `munna()`, `kid(0..2)` (village boys), `dadi()`, `dadi_feet(twists=)`, `churel()`, `maa()` (alive, red saree), `jooti()`. Each is a `Figure`: `reach(name, side, elbow, wrist, fingers, palm)` poses an arm in WORLD space, `arm(...)` in the figure's own; both return the arm's parts, so they can be hidden or swung. Turntable: `blender -b --factory-startup -P blender/clay_look.py -- --who=dadi --view=face` (`full`, `feet`, `side`, `hands`) |
| `blender/rk/village.py` | village things: `thali(food=)`, `charpai`, `quilt` (a patchwork over a sleeper, breathes), `bundle` (a newborn), `garland`, `photo(img)`, `cradle`, `seated` (a woman on the floor from the side), `Prints` + `trail` (real footprints pressed into sand), `rain`, `leaves` (a tree's shadow), `nimbu` (lime and chillies), `upla` (dung cakes), `bat`, `laddoo`, `patla`, `lantern`, `turned` (a lathe) |
| `blender/rk/bedroom.py` | a bedroom seen from above or inside: `room()` (tiled floor, cut-away walls, a barred window whose shadow falls on the bed), `bed()` (wooden, on one pivot: `turn(t, deg)`, head north at 0), `blanket(over, mat)` (a quilt computed over the sleeper), `quilt_mat()` (block-printed razai), `side_table()`, `rug()`, `chappals()`, `compass()` (a ring of light with N E S W, `heat(t, 'N', 'red'|'gold'|'dim')`), `cushion()`, `cloth_mat()`, `tile_mat()`. First used by ad 158 |
| `blender/rk/storm.py` | a storm at sea: `Ocean` (spectral waves with foam; scale the object to make giants), `StormSky` (thunderclouds on a dome, `flash` lights them from inside, `warm` 1 = sunrise), `Fog` (distance haze inside every material; the horizon takes its colour, so the sea has no edge), `bolt()` (a forked lightning bolt). First used by ad 159 |
| `blender/rk/surasa.py` | `Maw`: a colossal demoness's head sculpted in numpy as a distance field and meshed by OpenVDB (~5 s), with one jaw bone, needle teeth, a forked tongue, burning slit eyes (`eye`), hair and a cobra hood. A pattern for any creature: change `_sdf` |
| `blender/rk/shiva.py` | `Shiva`: the owner's statue GLB made to act in close-up: the dented sockets smoothed, real eyes with moving lids, a third eye that opens and burns, a bitten lip, a smile (`face(lid, look, third, bite, smile, glow, calm)`) |
| `blender/rk/virabhadra.py` | `Virabhadra`: a giant with a thousand arms that fan out in waves (`pose(t, spread)`), lit eyes, fangs, a skull garland, hair of fire. Reusable: `statue()` (a many-part GLB as one mesh), `Body` (man_body.fbx with bare hands that grip), `Tongues` (fire), `weapons()`, `skull()` |
| `blender/rk/yagna.py` | a great yagna: ground, `Altar` with a live fire, `pandal` of posts and garlands, `Tailor` + `Crowd` (small gods in antariya and mukut who run, laugh, bow, point, sit), `Motes` (embers, snow, ash, sparks), `veiled()` (a woman in a saree from behind, burning in from her edges), `yupa()`, `goat_head()`, `peak()` (Kailash) |
| `blender/rk/macro.py` | **objects in extreme close-up** (no people; 1 unit = 10 cm so shadows and focus behave): `gold` (scratched, bumped), `gem_mat`, `pearl_mat`, `pearl_hero`, `paduka` (wood inlaid with gold), `nupura` (an anklet of little bells), `signet` (Ram's ring, any word on the plate), flowers, marigolds, petals, veined leaves, `strands` (hair, silk threads), `dust`; `Swarm` (thousands of small meshes in one object, moved every frame from numpy), `NT` (terse shader nodes), `mono` (a smooth curve through points), `hdri`, `area`, `spot` |
| `blender/rk/sabha.py` | a royal hall in macro units: `court()` (by day: white marble, blue sky, a palace, flags, blossom trees, fountains, doves that burst up at `tb`; returns `fn(t, blow)`), `hall()` (sunrise: lotus-ringed halo window, oil lamps, sun shafts), and the parts `pillar`, `halo_window`, `Lamps`, `palace`, `Tree`, `Banners`, `Doves`, `marble` |
| `blender/rk/mandir.py` | the inside of a lamp-lit marble shrine, in metres (the people kit's scale): `murti(name, glb, height, at)` (a many-part statue GLB joined, thinned and cached), `Shrine(at)` (steps, fluted pillars, a cusped arch, velvet, bells; `.halo`, `.dress` with garlands, `.lamps(t, k)` lights them from the middle outwards), `Garlands`, `petals_on`, `PetalFall`, `cusped` (an arch outline). First used by ad 161 |
| `blender/rk/vishwarupa.py` | the form Krishna showed Arjuna: `Vishwarupa()` (a body full of stars, seven faces, arms that fan open with `pose(t, spread)`; `.inner` and `.rim` dim him), `ThousandSuns(at, R, r)` (a sunflower spiral of suns with a rayed glow), `cosmos_mat`. First used by ad 161 |
| `blender/rk/squirrel.py` | **seeing through a small animal's eyes** (1 unit = 10 cm): `Eye` (a first-person camera with yaw, pitch, roll), `Paws` (two furry forelimbs, every strand computed per frame; `wet`, `sandy`, `curl`; paw pads), `Whole` (an Indian palm squirrel sitting up, whose three stripes light one by one), `fur_mat`, `every(fn)` (poses motion-blur sub-steps too) |
| `blender/rk/setu.py` | Ram Setu from the ground: `Causeway` (boulders with a height map), `Slab` (a flat stone with a crack you can fill with sand), `sea`, `peak` (a hilltop in flower), `Vanara` (a furred giant who walks, with footfall times), `Dust`, `Petals` |
| `blender/rk/shore.py` | a tropical shore and its small comic creatures: `Beach`, `burrow`, `Wave` (a breaker to run into), `Undersea`, `palm`, `coconut`, `Crab` (claws, stalk eyes, attitude), `Fish` (goggle eyes), `Gulls`, `Butterfly`, `Spray` |
| `blender/rk/avatar_ram.py` | `Ram`: a dark, gold-edged figure against the sun (topknot, a pleated ochre dhoti, an uttariya with a gold hem, bow, no face); `crouch(at, t, wrist)` kneels him on both knees (`front='Left'`/`'Right'` raises that knee) and puts an open, lit hand where you want it |
| `blender/rk/horse.py` | `Horse`: a white porcelain horse with a gold mane that comes alive (Poly Haven's CC0 statue, given bones and skinned in numpy): poses `REAR`, `CROUCH`, `FLY`, `REACH`, `STAND`, `BOW`, mixed with `blend`; `put(loc, yaw, pose, lift, aura=, mid=)`. First used in reel/horse-prayer |
| `blender/rk/akshara.py` | **letters as things**: `Letters` (Devanagari syllables as raised gold, from `tools/aksharas.py`), `Board` (8 x 4 squares with a syllable on each), `Rings`, `Tiles`, `Threads` (light that lands, marks a square, arcs), `Page` (a verse hung in the air); `Hall` (a Dravida hall by lamplight with rearing stone horses, a kolam, a gopuram at dusk in the door), `Sanctum` (the padukas on a lotus seat), `palm_leaves` + `stylus` |
| `blender/rk/hand.py` | **one acting hand in close-up** (the teenager GLB's, in metres): `Hand(paste=('Ring',))` with a red kalava, a cotton sleeve and paste painted on the fingertips you name; `pose()`, `put('Ring', point)` lands that fingertip exactly on a point, `frozen()` for a crowd of hands |
| `blender/rk/prahlad.py` | `Prahlad`: a small prince of five on `sculpt.py` with living skin and hair (curls, a topknot, a Vaishnava mark, a yellow dhoti); `.head.expr(...)`, `.head.blink(t)`, `.pray()` joins his hands |
| `blender/rk/hiranya.py` | `King`: Hiranyakashipu on the titan rig (one head, a tall gold crown, a khadga); `stand(at, yaw, scale, t, draw=, hit=, target=, step=, guard=, sink=)` winds up, strikes a point, walks, guards, sinks |
| `blender/rk/narasimha.py` | **being Narasimha**: `Arms` (two forearms with moon-white hair, gold cuffs, claws that fold away with `claw=`), `Look` (a first-person camera aimed at a point), `shadow_shape` (his maned, four-armed shadow), `Shards` (flying stone that lands and stays) |
| `blender/rk/pillar_hall.py` | `inside()` (the hollow of a pillar with a crack to look through and gold veins that spread), `halves()` (the pillar torn in two), `hall()` (a dark pillared hall at dusk) with `leaves(k)` for its doors and `lamps(f)` for its six lamps |
| `tools/aksharas.py` | shapes Devanagari syllables with HarfBuzz into clean outlines (JSON) for `Letters`: Blender's own text object breaks conjuncts |
| `src/cine_plates.js` | the overlay side: `plates(dir, lastT)` (each frame waits for its plate), `drawPlate`, `plateImage(t)` (covers), `trackAt(k, t)`, `band`, `fadeWin`, `srcTag`, `pin3d`, `bigWord`, `plateFlash` |
| `tools/bl_tl.mjs` | `node tools/bl_tl.mjs <name>` → `out/<name>_bl/tl.json`, the reel's timeline (from `<name>_vo.js` + `<name>_tl.js`) for the Blender script |
| `tools/bl_assets.sh` | fetches the CC0 scans into `assets/bl/` (not in git, ~125 MB): ambientCG Tiles144, Ground054, Rock030, Bricks083/084; Poly Haven kloofendal_48d (day), kloppenheim_06 (dawn), evening_road_01 (evening). `bash tools/bl_assets.sh <ambientCG id>` or `sky:<polyhaven name>` for more |

Blender is at `/Applications/Blender.app/Contents/MacOS/Blender` (5.3). Always run it headless with
`-b --factory-startup` so no user prefs or add-ons change the result. No MCP server is needed: scripts are better for
reels (repeatable, reviewable, keyed to the voice).

## Making a reel
1. Write the voice and timeline as for any Cinematic VO reel (`tools/<name>_vo.json` → `src/scenes/<name>_vo.js`,
   `src/scenes/<name>_tl.js` with word times), then `node tools/bl_tl.mjs <name>`.
2. `blender/<name>.py` (copy `blender/garbha.py` on `ad/151-books-garbhagriha`):
   ```python
   import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
   from rk import core, mats, world, temple, props
   from rk.core import K, show, F, FPS, A
   T = core.load_tl('out/<name>_bl/tl.json'); sc = core.setup(T['CARD'])
   tp = temple.build(); lamps = props.linga_shrine(temple.FL)
   SKY = world.Sky(); GROUND = world.landscape(SKY); SUN = core.Sun(); cam = core.Cam()
   # per shot: SUN(t, az, el, energy); SKY.set(t, strength, 'day'|'dawn'|'eve', rot); core.expo(t, ev); cam(t, pos, at, lens=, fstop=)
   core.run('out/<name>_plates', T['CARD'], cam, track={'deity': (0, 0, 2.2)}, track_js='src/scenes/<name>_track.js')
   ```
   Group objects in collections and switch them per shot with `show(core.objs('temple'), t, on)`; key a shot's last
   camera position at `cut - 1/FPS`, never at the cut (it would blend into the next shot's first key).
3. Look at stills first, small: `blender -b --factory-startup -P blender/<name>.py -- --stills=0,8,13.5 --pct=30
   --out=out/<name>_bl/st` (~1 s each after the first, which compiles shaders). Tile them into a sheet with ffmpeg
   `hstack` (this ffmpeg has no drawtext). Iterate here: it's where the look is made.
4. `-- --track` writes the screen track; `-- --frames=0:<CARD+.5> --save=out/<name>_bl/<name>.blend` renders every
   plate (resumable: existing plates are skipped, `--force` redoes a range). Run it in the background.
5. The page: `studio.html` loads `config.js`, `cine.js`, `cine_sets.js`, `cine_plates.js`, `rk_images.js`, the VO, TL,
   track and scene. In the scene: `plates('out/<name>_plates', TL.CARD)` at the top, then one shot from 0 to the card
   whose `draw` starts with `drawPlate(c)` and adds `pin3d(...)`, `srcTag(...)`, `bigWord(...)`; captions with `say()`;
   the card as its own shot. `node render.mjs --stills=...`, then `--frames` and `--encode` as usual (~3 min).
6. Cover: `cover.html` = studio.html + `<name>_cover.js`, which draws `plateImage(t)` of the best plate with the title.

## Speed (M-series Mac, 1080×1920)
| | per frame | a 57 s reel (1,232 plates) |
|---|---|---|
| EEVEE, 24 samples (default) | ~2.9 s | **60 min** |
| Cycles, 64 samples, GPU+CPU on Metal | ~38 s | ~13 h (hero shots only) |
| Cycles, GPU only | ~45 s | slower than GPU+CPU |
| a 30% still (EEVEE) | ~1 s | |
| the overlay + encode (cine.js) | ~10 ms | ~3 min |
The first EEVEE render of a session compiles Metal shaders (~2 min). Cycles looks a little more real (soft bounce
light) but EEVEE with raytracing and volumetrics was moodier and good enough; there is no reason to pay 13×.

## The look (what worked)
- **AgX, Medium High Contrast**, exposure keyed per shot (`core.expo`). Bloom stays in cine.js (`LOOK.bloom ≈ .04`).
- **Skies are bright:** a Poly Haven HDRI at strength ~.7–1 outside, ~.15–.2 when the sun must carve a shaft indoors.
  The physical (Nishita) sky needs ~.02 and still overexposed; use HDRIs. `*_puresky` HDRIs have no ground in them.
- **A sun shaft needs haze and something light to land on:** a volume box (`haze_box`, density ~.1–.12), the sun low
  (el ~10°) on the door's axis (`SUN(t, 0, 10, 22)`), the camera off-axis behind and to the side so the beam crosses the
  frame. Black stone stays black in a beam; let the beam hit the floor and the flowers.
- **Scanned stone (Tiles144) tinted warm with a slow colour drift (`var`)** reads as real sandstone; plain procedural
  noise looked like plastic. Box projection in object space means no UVs, but bevel every box (`bevel=.03`).
- **Smooth hero objects:** 96 segments on a lathe and `smooth=True`; faceted low-poly marigolds and a 48-segment linga
  looked cheap in close-up (fixed on ad 151 before the final render).
- **The section cut** (`temple.section()`) is the reel's most "wow" frame: everything joined per material, bisected,
  capped in a paler stone, the crown and deity left whole, with a glowing line up the axis.
- **Mountains** from noise are the weak spot (blobby). Keep them far, hazed and partly behind the subject; for a real
  range use a DEM (see the 3D guide's `tools/terrain.mjs`) or a scanned HDRI that has the range in it.

## Pitfalls met
- **Blender 5 geometry-nodes modifier inputs** are `md.properties.inputs.<Socket_n>.value` (keyable at its `path_from_id('value')`);
  `md['Socket_n']` raises "id properties not supported". The Random Value node has one output per type: pick by `o.type`.
- **Two keys on one frame**: a 0.01 s "instant" change puts both keys on the same frame and only the second survives, so
  the new value holds from the start of the reel (ad 152's lamps were dark in every shot before it). Make a switch take at
  least one frame (`Hero._set` does), and key instant changes at `cut - 2/FPS` → `cut - 1/FPS`.
- **The first visibility key holds backwards**: `show(objs, t, False)` as an object's first key hides it from frame 1.
  Key `show(objs, 0, True)` first.
- **Night**: exposure 0 with a night HDRI at ~.06 and a dark gradient sky; the lamps carry the frame. A pool-of-light disc
  under each flame (~.3 m, strength ~.55) reads from 50 m up as a dot; at .5 m and 1.6 the field merged into a gold carpet.
  Emission strength ~26 blows a close flame to white: key the flame material down (~5–10) for close-ups.
- A big ground plane covers pits and basements: hide it in those shots, and bring it back the moment the shot's own
  ground goes (ad 151 had 9 frames of mirror-void under the temple until fixed).
- A camera inside a wall renders black or a blank wall. Check where walls are (the sanctum's front wall is y −2.2..−3.2).
- Shot end keys on the cut frame blend into the next shot; key them at `cut - 1/FPS`.
- Layered actions (Blender 4.4+): fcurves live in `action.layers → strips → channelbags`; `core.fcurves_of` handles it.
- Keying a node socket needs the key on the node tree's ID (`K` does it: `K(node.inputs['Strength'], 'default_value', t, v)`).
- An object's collection decides its visibility group; put one-shot effects (the axis line) in their own collection.
- In cine.js, don't name a scene function `flash`, `band` etc. without checking `src/cine.js`: a later function
  declaration silently replaces the engine's (garbha.js once replaced `flash`).

## The clay-toy look (what worked, Dec 2026)
- **Standard view transform, Medium High Contrast, EV −.75.** AgX washed the toy colours out; the refs are vivid.
- Sheen ~.45 tinted toward the base colour, a dim fill (key 3000 W, fill 220 W) and a dim world (.12) keep the toys
  matte and shaded; a high sheen glazes everything white.
- A lone metaball shows only ~.58 of its radius: size bangles from that (`bangles()`), and attach ears/hands inside it.
- **Every hand and limb must read against a different colour** (owner, 18 Dec): Ganesha's back fists vanished into his
  same-orange ears and a leg hid behind the petals; Shiva's cream moon vanished into a cream halo (so no halo).
- Hair: a smooth metaball cap reads as a helmet; scatter `curls()` over it. A tube for the Ganga reads as a pipe.
- Brows with the inner end low look angry; `brow()` raises the inner end.
- Two chibi figures side by side: their big heads already touch at a body spacing of ~1.5, so lean them with a tilt
  of the features (`rp()` in `radha_krishna`), not by moving the heads together. A head veil must hug the hair and fall
  beside the face; a puffy shell reads as a cap.
- **Thumbs go on the outer side** (owner, 19 Dec): a raised right hand with the palm to us (abhaya), a left hand palm
  out with fingers down (varada) and a left hand palm up on the knee (jnana) all have the thumb away from the body. The
  index finger sits next to the thumb.
- **Moving parts must not sweep across limbs** (owner, 19 Dec): Ganesha's flapping ears crossed his back arms. The arms
  now run out under the ears, and the ears flap only backwards, so they never get wider than at rest.
- To fix something static in a finished loop, render only its box (`toy_wall.py --anim --border=x0,y0,x1,y1
  --work=dir`, ~3 s a frame) and paste it in with `tools/toypatch.py`. Cycles' noise is fixed per pixel, so the box
  matches the old frames.

## Claymation reels (Dec 2026, reel/chudail-ulte-pair)
- **EEVEE looks nearly the same as Cycles** on clay at a quarter of the time; render at 12 fps (on twos: stop-motion)
  with `core.FPS = 12` before `setup`, and `plates(dir, END, 12)` in the page. 720×1280 (`--pct=67 --spp=20`) ≈ 4 s a
  frame; full 1080×1920 at 32 spp was ~10 s.
- **Portrait lens:** the sensor's 36 mm is the frame's HEIGHT, so 55 mm is a long tele. Key the camera by the frame
  width at the subject (`camw()` in blender/ulte.py: lens = d × 20.25 / width): ~.32 m for a face, .45 for two heads.
- **Seal the cuts:** a key's interpolation shapes the segment AFTER it, so a hand's last SINE key glides toward the next
  shot's parking spot. `seal_cuts()` (blender/ulte.py) sets the last key before every cut to CONSTANT.
- Hands: `aim(fingers, palm)` gives the rotation from two world vectors; much easier than guessing Euler angles.
- A threshold step taller than the door gap blocks a "peek under the door" shot; per-shot fill lights (a cool bounce,
  a warm one) carry faces the moon or diya can't reach.

### Lessons from the 2nd cut and Part 2 (scripts on `reel/ulte-pair-2`: `blender/ulte3.py`, `tools/ulte3_render.sh`)
- **One small scene per shot** (`@shot('s07', 19.05, 23.25)` in blender/ulte3.py): each shot builds only what its camera sees, in 1–12 s, so
  shots can be fixed alone, looked at as stills and rendered side by side: `tools/ulte3_render.sh stills s07 .05/.5/.95`, then `plates`.
- **See the motion before the final render:** all 930 plates at `--pct=25 --spp=5 --out=out/ulte3_prev` take ~4 min. Tile every 4th one with
  ffmpeg. Stills hid a ball crossing a face; the strip showed it at once.
- **EEVEE settings:** `volumetric_tile_size '8'`, 48 volume samples, `shadow_ray_count 1`, `shadow_step_count 6` halve a frame's time at the
  same 32 samples with no visible loss. The GPU is the limit: four Blenders are as good as eight.
- A mesh with a `painted` material but no `paint` attribute renders black. Lights glow as balls in the haze: `volume_factor = .06`.
- A thing "without a shadow" (`visible_shadow = False`) needs every part switched off, arms too: do it after the figure is posed.
- `cp.weather(mat, pores, spots, cracks, darks)` gives a clay skin pores, freckles, veins and eye-socket stains. The old faces' `talk()` only
  shows with `expr(mouth='open')`; the `sculpt.py` heads have no such catch.
- **Hands holding a wrist:** `Figure.grip(name, side, elbow, centre, axis, across)` wraps four fingers round a forearm (fitted, not guessed). For every
  new hand pass `flip=True`: without it the thumb is on the wrong side. `fat=.8, spread=40` gives separate, spread fingers.
- **Footprints:** seen from low down the toes hide behind the near rim; look down at ~65° and use `Prints(cell=.0034)` when their direction matters.
- Hide the fog volume in outdoor close-ups (it greys the face), and check that the first 10 s aren't near black.
- `render.mjs --sheet` is safe with plates now that each frame waits for its own.

## Ideas the kit is ready for
Temple architecture (other sanctums, sections of a gopuram, a vimana), "why is it built this way" explainers, sunlight
events (equinox alignments, Kiranotsav, Konark), objects in a shrine (lamps, a kalash, the casket's contents), a temple
built stone by stone (`core.rise`). Add new sets to `blender/rk/` (a Dravida vimana, a ghat, a Nandi in black stone)
when a reel needs them, so the next reel gets them too.

## Rigged people (`rk/people.py`, first used in ad 156, touching feet)
- `Person(name, glb, height)` loads one of the owner's rigged GLBs and poses it in WORLD space: `begin()`, `hips()`, `turn()`,
  `aim()`, `arm()` (IK to a wrist, with the elbow's side and the palm's direction), `leg()`, then `apply()`. Pose per frame through
  `people.on_frame(fn)`. `only(piece, …)` keeps just the sleeves for a first-person shot; `recolor()` / `plain()` calm a loud print.
- The GLBs wear shoes: `bare_foot()` puts a bare foot there (CC0, Blender Studio human base meshes v1.4.1 from download.blender.org/demo/asset-bundles/human-base-meshes/, unpacked to `assets/bl/feet/`, not in git), `foot_mat(alta=…, hot=…)`, `payal()`.
- **Call `people.bake_subsurf()` just before `core.run()`.** A live SUBSURF on a skinned mesh rebuilds its tables every frame:
  15 s a frame at ANY resolution, 2.4 s once baked. If a frame is as slow at 20 % size as at full size, the cost is on the
  CPU: look at modifiers before cutting samples.
- Hands decide a first-person shot: place the shoulders by hand (`sh=`) so the wrists reach, and show what is about to be touched on frame 0.
- `node render.mjs --sheet` waits for each frame's plate (since ad 160), so a contact sheet shows the real picture. To check the overlay
  before the full plates exist, load the page with `window.PLATE_DIR` set to a folder of small preview plates (`--pct=25`).
- Many lamps: `sc.eevee.shadow_pool_size = '1024'`. "Shadow buffer full" in the log means walls lose their shadows on some frames and shimmer (ad 156).

## Sleepers, wards and towns (ad 158, sleep direction)
- `people.close_eyes(p)` shuts a GLB's eyes (they have no blink shapes: the lid is rolled round the eyeball), `p.lie(loc, yaw)` lays the
  person on the back (head north at yaw 0), `people.head_bandage(p, mat)` cuts a cloth strip from the head's own mesh.
- **`people.freeze(objs, name, g, decimate=)` turns posed people, quilts and beds into one static mesh:** nothing to skin per frame, and
  linked copies are nearly free. Ad 158 has a ward of 8 cots and a town of ~560 rooms at 1.9 s a frame.
- Blender's cloth solver kept gathering a quilt at the ankles; `bedroom.blanket()` samples the body from above and tents it instead.
- `world.Heavens` is one sky from starry night to sunrise, with a `flat` switch for interiors.
- **Shadow demons:** flat cut-outs with `visible_camera = False` in front of a small cold spot (soft size .016) throw big moving
  shadows on a wall. Work backwards from where the head should be on the WALL to place the cut-out. Straight horns read as a
  donkey's ears; curve them outward and up.
- An unlit emissive marker (strength 0) renders black, not invisible: hide it until it lights.
- Judge motion on a small full run first (`--pct=33 --spp=12`, .4 s a frame) and look for frame-to-frame jumps away from the cuts.

## Creatures, giants and statues (ad 159, Surasa)
- **Set the whole scene from one function of time** (`people.on_frame(pose)`) instead of keys: no shot can leak into the next, and any frame renders alone, so three Blenders can split the reel.
- What frightens: hollow black sockets with SMALL eyes, thin lips, long teeth visible with the mouth shut, dead grey skin with dark creases. Big round eyes and thick lips read as a toad.
- A static statue GLB carries a hero if the camera, scale and light do the acting: shape-key sway on the tail, tilt for flight (positive pitch leans FORWARD), scale jumps on the spoken numbers.
- A size change needs a fixed thing in frame: shrinking him while the camera followed looked like nothing at all.
- Someone holy you can't model well: a silhouette against a huge sun.
- Cost: ~2.8 s a plate at 1080x1920 with three Blenders at once (54 min for 1,134); the GPU is the limit.

## Gods in close-up, crowds and a god as tall as the sky (ad 160, Virabhadra)
- **A scanned statue's eyes are only a smeared texture** and look broken up close: smooth the socket (on WELDED points, or the skin tears at the
  scan's seams), paint the smear over with skin, then set in real eyeballs with lids. The owner asked for exactly this.
- **One hidden body can be a thousand arms:** one arm posed a few ways, frozen, and instanced in rings; only the rings' angles move.
- **Scale needs people:** the same giant reads as huge only with a tiny altar and running figures in frame, and a low camera.
- **A glow that fills a figure turns her into a pale cut-out.** Drive the emission by `Facing ^ 5`, so she stays dark and her edges burn.
- **Hold a lit thing up close without the hand:** a fist near the lens is a blurred lump. Let the burning lock leave the frame at the top.
- **Swap crowds on the beat, never on a fade** (calm court → fleeing court at the word BLACK): a swap halfway through a dissolve pops.
- **No gore:** the blow is a line of light and a cut to black while the voice finishes; teeth on the ground and a rolling mukut say the rest.
- **Read a model's credit from its GLB** (`asset.extras`: author, licence) for the caption.
- Preview the whole reel first at `--pct=25 --spp=6` (~8 min with three Blenders): it showed every pop before the hour of full plates.

## Objects in close-up, and one thing turning into the next (reel/ramayan-objects)
A whole story told by objects, without a person: it avoids faces and hands, the kit's weakest area.
- **Gold needs a cool background.** Gold on a golden hall disappeared (owner); on soft blue and white with shallow focus it is magical.
- **Matching shapes across a cut is not enough** (owner: "feels separate"). The object itself must become the next one: dots swirl into the pearl
  that docks in the necklace, a glow runs round the anklet and it is the ring, the ring catches fire. Put the throw or the path in one small shared
  module that both shots import, so the object sits on the same pixels, and let the first shot run on a few frames under the second.
- **Two far places join with one camera move, not a prop.** An unexplained ember falling into a black sea read as a mistake. Instead: render set A from its last
  camera several times as wide (scene-linear EXR, `sensor_fit = 'VERTICAL'`), stand it on a card in set B at the matching distance, and pull straight back.
  Render it again with `film_transparent` and `color_mode = 'RGBA'` (JPEG settings drop the alpha silently) for when the sky changes behind it, and lay it down
  premultiplied (Emission + Transparent of 1 - alpha; image `alpha_mode = 'CHANNEL_PACKED'`), or additive flames vanish.
- **A card reflected in the sea:** screen-space rays miss it. In the water's own material, reflect the view ray, find where it meets the card and look the picture up there.
- **Look for accidents before the full render is called done:** smoke that makes a face, a moon left in a day sky, and one-frame jumps (`signalstats` YAVG from frame to
  frame; anything big away from a cut is a leftover key: `K` holds its value until the next key, so an old one inside a new move snaps).
- **Fire near the lens** goes in its own pass: EEVEE blurs transparent cards by the depth of what lies behind them.
- All plates of a shot must share one pixel format (yuvj420p), or ffmpeg restarts its filters in the middle of the shot.
- A wordless reel: one short Lyria cue per shot, all in one key, beats one long prompt, which never lands on the cuts.

## First-person hands, a murti, silhouettes (ad 161, namaste)
- **Your own hands** (`Devotee(pov=True)` in `blender/namaste.py` on `ad/161-namaste`): pin the shoulders under a camera at eye height (`sh`), hide everything but the
  body mesh, put the elbows out, and give the hands their own small lights, or folded hands read as a thin dark stalk. Bend the thumbs along the fingers.
- **A match cut on the hands:** the same pose and ONE camera move keyed across both shots; two separate moves drift ~20 px by the cut.
- **Sleeves:** tubes on the arm bones with folds, plus the same material on the shirt mesh, or the two reds differ.
- **Hands above the head:** those tubes balloon there (owner: "looks weird"). `Devotee(fit=True)` cuts the sleeves from his own arm skin instead (weld the texture seam, smooth,
  push out ~1.5 cm, dye) and draws the shirt's short sleeve in under them. Rest the wrists ON the crown, not above it.
- **A smile:** `people.smile(p, k)` carves one (the GLB heads have no mouth shapes); without it a friendly man looks stern.
- **`Tailor` figures:** `nm=1` joins the palms at any height, `gap` parts them (15 meshes in a row = hands folding), `shrug` for hands above the head, `shaven`, `mk` the
  crown's height. Their faces are crude: turn them away, or light them only from behind.
- **Borrow a head:** a posed `Tailor` body (`head=False`) with the head of a sculpted GLB gives Hanuman a real face in a pose the statue doesn't have.
  Cut the old head by following the mesh out from the skull: a plain cylinder cut also takes bites out of raised forearms. Smooth the low-poly body (subdivide) and
  cover the wrists with gold kadas (`me['wrists']` has the elbow and wrist points).
- **No good model for a goddess? Make her a pure silhouette** (owner, for Sita): near-black, no gloss, the moon behind her, and tell the beat with light (the moon turns gold, a halo opens).
- **A silhouette needs bright mist behind the legs** (a low haze box and a big light behind it), not only a moon behind the head.
- **A giant should arrive:** hold him dark for a moment, then ramp the stars, the rim, the sky and the lights together over ~1 s.
- Light ground under a far sun glares white at a grazing angle: set `Specular IOR Level` to 0.
- One shot = one small scene (`@shot`), rendered side by side with `tools/<name>_render.sh`; points the overlay needs go in `PTS` and are joined by `tools/<name>_track.mjs`.

## Animals, a lotus lake, a town road, Garuda (ad 162, the one-hand salute)
- **`rk/beasts.py`: rigged animals.** `Elephant(h=3.0)` and `Croc(L=4.2)` pose like `people.Person` (`place`, `begin`, ..., `apply`). The trunk takes a few
  keys along its length, `trunk([(u, elevation, azimuth), ...])`: write each pose once (`TR` in `blender/onehand.py` on `ad/162-books-one-hand`) and blend them. `ears=.66` shrinks the African ears,
  so he reads as an Indian elephant. Give him slow `sway`, a head that follows the trunk and flapping ears, or he looks like a statue.
- **`rk/lotus_lake.py`:** `Water` has rings, churn and foam computed per frame; `Spray` throws drops (`burst`) or lets them run off a moving point (`stream`). Drops must be
  small and stretched by speed: at 1.6 cm they read as hail. `lotus`, `lotuses`, `pads`, `trikuta` make the rest of the set.
- **`rk/garuda.py`:** a god with no good model, made only for silhouette: `Garuda.flap`, `vishnu()` (two Tailor poses joined give four arms), `Chakra`. Put a `glory` disc behind him and
  drop the sky light to about .13. He must be BIG on his mount (scale 2.25): at 1.1 he read as an ornament.
- **`rk/street.py`:** a small-town road with a temple on the left, a scooter with a live speedometer, a helmet.
- **One hand to the forehead reads as a soldier's salute** if the fingers meet the brow from the side. Bring the wrist in front of the face, then down to the heart.
- **Joined hands on a scooter** hide behind the headlight from the front: lift them (`RIDE` in the same file) and shoot from 40 degrees to the side.
- **A lifetime as lamps:** `lamps.field` with `field_R` on a log curve; the same shot in reverse is the payoff.
- **A god's arm:** the teenager GLB has skin only below the elbow. Use `virabhadra.Body` (the whole body) and delete all but the arm.
- Lamps held in a row need one `yaw`, or their flames point every way.
- **`core.run` skips plates that already exist** ("RENDER DONE 0.0s"): delete a shot's plates before you render it again, then its `out/frames`.
- 14 samples and 24 look the same at full size in these scenes. A preview at `--pct=30 --spp=6 --step=2` takes about 6 minutes for a one-minute reel; do it before the full render.

## First-person reels (reel/squirrel-setu)
- **Scale:** 1 unit = 10 cm, eye .8 up, 16.5 mm lens on a 36 mm tall frame, shutter .34, f/1.6. Pose everything from one function of time through `squirrel.every`.
- **What sells the POV** is the arms: they gallop, stretch in a leap, clasp under the chin, pat, cover the eyes. Give every shot a job for the hands.
- **A crowd of gags needs one regular.** The crab turns up in most shots and reacts to what you do. One comic creature per shot, close to the lens, big eyes.
- **Look up at a giant only from in front.** For a sole coming down, override `Vanara.foot`: hang it over the lens for half a second, then drop it.
- **Sand must be the colour of sand after lighting:** grains with a base of .5 or more go white in a 4.8 sun and look like spots. Use about (.4, .3, .18), many and tiny, and tint the coat too (`sandy`).
- **A reflection** is a real animal standing under a transparent, rippled plane with a painted sky below it. No mirror needed.
- **A silhouette's face:** a gold rim draws the mannequin's features. Switch the rim off near the head and keep it on the hair.
- **A cloth over a mannequin:** never push the skin outwards along its normals (it crumples). Cast rays from inside the body, smooth the distances and lay a pleated band on them, bound to the nearest skin (`Ram._dress`). Kneel a robed figure on both knees: a raised knee towards a low lens fills the frame.
- **Turn a palm with the whole arm:** share the roll between upper arm, forearm and wrist, or the wrist pinches.
- **A big tail hides the back.** When the stripes are the payoff, swing the tail well to one side and look at the cover frame first.
- **Loop:** render .6 s before the first frame of shot 1, put it at the end, and close the eyelids (drawn in 2D) over the join. The score must loop too: lay the last piece so that it runs straight into the first one, at the same gain, and never open on a song's silent intro (`tools/squirrel_sfx.py`).
- **Anything the lens can hit** (rubble too) must be in the height map, or the clearance check passes while the camera goes through a stone.
- Hair keeps the bounds of its first frame: store strands relative to an object that travels with them.
- **Speed (16 GB Mac):** two Blenders at 75 %, 12 samples take 2.5 to 6 s a frame each. 9,500 strands are enough for a distant vanara. One shot crashed when swap was high: use a loop that starts Blender again (finished frames are skipped).

## A mosquito, and a house as she sees it (reel/khoon-1, "ख़ून की गवाह")
- **`rk/mosquito.py`** is an Aedes female built from code: facetted eyes, feathered antennae, scaled banded legs, a needle in a sheath, a belly that fills with
  glowing blood. One unit = her body (about 6 mm); she faces -Y. `m.pose(t, at, rot, k, full, glow, bite, fly, rub, head, prob, ant, buzz, feet)` does everything;
  `Mosquito.on(point, normal, fwd)` stands her on any surface; `m.see(k, image)` shows an image in every facet of her eyes. `blender/mosquito_look.py` is the turntable.
- **She acts with** her head (yaw, pitch, roll), her needle, her antennae and her forelegs. `rub` reads as plotting. In flight the wings are a smear with soft edges;
  regular streaks in it look like a paper fan.
- **Macro light:** a warm key from behind and to one side, a cool rim, a dark world colour and a few far emissive balls for bokeh. A table under her must have
  almost no specular, or it turns into a white glare.
- **`rk/ghar.py`:** `Skin` (a patch of skin at her scale: `z`, `bite`, `welt`), `skin_tone`, `faceless(p)` (a smooth mask over a GLB person's face, its colour
  sampled from the head's own texture), `bald(p)` (hair is painted on the men's head texture), `racket()` (`hold(person)` seats it in a closed fist, `arc(t, k)`
  sparks), `fan`, `candle`, `cloth` (white cotton that stays white), `drape` (a sheet that keeps the shape of what lies under it), `gainda` (marigolds).
- **Hands on things:** place props from the finger bones after posing, never from the wrist target: the arm may not reach it. If a hand hovers, bring the body nearer.
- **A hidden identity:** check every frame for hair, face and clothes that give it away or, worse, contradict the later reveal.
- **Each shot is its own small scene** (`@shot(name, t0, t1)`), so shots render side by side: `tools/khoon1_render.sh`. A 30 % preview of a 56 s reel takes about 2 minutes.

### Added for Part 2 (reel/khoon-2)
- **`rk/khoon.py`** holds the series' sets and people, so a new part starts from them: `night_room`, `Crime`, `day(dark=)`, `Mourner`, `the_killer`, `ring`, a police
  `lineup` (`.lamp(n, k)`, `.pose(t)`), `skin_set`. The runner sets `khoon.cam`.
- **Mosquito:** `drink(col, k)` changes what glows in her belly, `bib()` ties on a napkin, `belly_at(u, ph)` gives a point on her belly (for bubbles), `copy(X)` makes a
  linked relative: twenty of them cost little to build, but a frame with all of them is the slowest macro.
- **Ghar:** `Plume` (a visible breath or steam: `puff(t, from, dir, times)`), `Veil` (a sheet over a face that breathes: `breathe(k)`; `gape` opens the mouth under it,
  `soft` lets it hang loose below the chin), `genda` (marigolds with real petals for a close-up; `gainda` is for a metre away), `strip` (tablets).
- **A sheet over a face** only reads as a face from nearly straight above with one low, raking light. A woven bump turns into corduroy or moire: leave it out.
- **A faceless head** works from the front; in profile the mask balloons.
- **Samples cost time in a straight line.** At full size 10 samples look the same as 20 in a wide, sharp shot (11.5 s against 22 s a frame); macros with a deep blur
  want 14. The GPU is the limit: it already sits at 99 % with two Blenders running, so run two, not three, on a 16 GB Mac. Stopped renders resume where they were.
- **"Shadow buffer full" in a render log means shadows blink** on and off between frames (it hit the five-lamp line-up). Give that shot `eevee.shadow_pool_size = '1024'`
  and `eevee.shadow_resolution_scale = .7`, and check neighbouring plates with an amplified difference: a flicker shows as whole patches, movement only as edges.

## A city in the sea (ad 163, Dwarka)
- **`rk/dwarka.py`**: `Mason` collects boxes, columns, lathes and spires into ONE mesh with several materials, so a palace costs one object; `hall(seed)` makes seven
  different palaces and `City` lays down 200 linked copies (`put(fn)` raises, sinks or tilts them). `house()` is the lamp-lit house under a spire, `lamps()` its light.
- **A sea with a hole in it:** `Well(R)` is one numpy sheet (wall, lip, open sea) set every frame: `w(t, level, push, at, wide)`; `push` leans the lip in and lets it go;
  `towers(city)` breaks foam round every tower that still stands out. `Flat(box, bed)` is a sea over a sloping bed with a foam line; its `surge(X, Y)` is a wall of water coming.
- **`Drown`**: one shared node group on every material: below `level` a thing melts into the sea's colour, except inside the well. It is what makes drowned roofs readable from above.
- **The sea is a glow, not a shader trick:** a `glow` attribute (thin water lets light through) near the lip, plus `foam`, both written per vertex. Keep the sun's `specular_factor` near .1 or the waves sparkle like snow.
- **Backlight:** the sun in every `*_puresky` HDRI sits at u = .60. `M.hdri(name, k, -128)` puts it straight ahead (+Y); put the lamp at az 180 to match.
- **People:** `March(T, n)` walks a crowd towards the camera (`walking(ph)` poses, eight a cycle); `odhni(me, mat)` wraps a Tailor figure in a veil, so a crowd is not all men. `krishna(T)` is a silhouette from behind with a peacock feather.
- **Under water** (1 unit = 10 cm, `shore.Undersea`): `anchor`, `grapnel`, `ringstone`, `ell`, `block` to the measurements of Gaur et al. 2004. Set the world to the haze colour at the horizon (z 0), or a dark band shows; raise `top` above the camera. A torch that wanders does more than a diver figure (a code-made diver looked odd).
- **Speed:** a transparent sea costs ~.36 s a sample at full size; 8 samples look like 14. An opaque one is three times faster. Touch only the vertices near a thing in per-frame numpy.
- To stop a render, stop its `xargs` first, or it starts the next shot.

## Letters, a horse and a lamp-lit hall (reel/horse-prayer)
The `tools/horseprayer_*` files named here are on the branch `reel/horse-prayer`; the statue comes from `bash tools/bl_assets.sh model:horse_statue_01`.
- **Devanagari in 3D:** never Blender's text object (it does not shape: स्थि, त्पा, न्न fall apart). `tools/aksharas.py <font> <out.json> [--fat=.017] "स्थि रा ..."` shapes with HarfBuzz, cuts the counters and joins
  overlapping strokes (shapely), and `Letters().mesh(syl)` extrudes. Tiro Devanagari Sanskrit made fatter reads best as cast gold.
- **Light per object:** `lit_gold`, `light_mat` and `add_mat` take their emission from the object's own colour (`o.color`), so one material lights 32 letters separately, every frame, with no keyframes.
  Keep the gold's emission under ~1: above that AgX turns it pink and flat.
- **A statue that moves:** `rk/horse.py` shows the recipe for any single-mesh statue: cut the base, place bones, take Blender's heat weights once (cached), skin in numpy. Clear the shape keys or the mesh ignores you.
- **One scene as a function of time:** `frame(t)` sets everything, so shots, stills and two render processes need no keyframes. Shot changes only switch collections and exposure.
- **A lamp close to a flat, thin thing** burns a hard white patch (its highlight, not a shadow bug): `light.data.specular_factor = 0`. To find a stray light, hide lights one by one (`hide_render`): energies set in the frame handler come back.
- **Speed:** here a frame cost ~.5 s + .22 s a sample; 11 samples look like 16. Shutter .16 for a galloping horse, .42 smears it.
- **The tune does the same trick:** `tools/horseprayer_tune.py` finds one melody that works in two orders; `tools/horseprayer_mix.py` re-sings a Sarvam take on given notes with the WORLD vocoder (`Clip.sing`), and makes a veena, tanpura, mridangam and hooves in numpy.
  For Sanskrit, write the take in Kannada or Telugu script: in Devanagari the voice drops the final a.
- **Blender 5.3 can segfault mid-render** (EEVEE, `render_read_result`; five times in 1,374 plates here). Plates are skipped when they exist, so loop until the log says RENDER DONE (`tools/horseprayer_render.sh`), and count the plates before compositing.

## Pilgrims, the eighteen steps, a hill of lights (reel/sabarimala-home)
`blender/rk/sabari.py`: Sabarimala, but most of it is any southern pilgrimage. Look sheet: `blender/sabhome_look.py --view=face|walk|climb|sit|crowd`.
- **`Pilgrim('appa')`**: a father on his vratam from the owner's GLB: black shirt, a mundu, a rudraksha mala with a gold ॐ locket and a tulsi mala, ash stripes with
  sandal and kumkum, a beard of 30,000 short hairs, bare feet, the irumudi. **`Pilgrim(name, 'bare')`** is a bare-backed man for a crowd seen from behind (short mundu,
  mala, bundle, `bag=`). Poses: `pose()`, `walk(at, yaw, ph)`, `climb(foot0, yaw, ph, rise, run)`, `sit(at, yaw, seat)`; arms by name (`'hang' 'bundle' 'heart' 'lap'`),
  a tuple, or `('mix', a, b, u)`.
- **`Mundu`** is rebuilt every frame from the hips, knees and ankles, so one cloth stands, walks, climbs and sits. Two things made it look right: smooth the radius
  profile (a slope change at the knee shades as a hard line across the cloth), and delete the body's faces under it (skin pokes through a stride otherwise).
- Things worn (beads, locket, ash, beard) are fitted once by ray-casting on the resting body, then carried by the head or chest bone. Keep a beard off the ears
  (find the ear from the widest points of the head).
- **A mala must hang when he bends**: carried rigidly by the chest bone it sinks into the belly at about 15 degrees of lean. `_swing()` moves each bead out by its depth below the
  collar and the tilt of the chest (`HANG0` = the tilt it ignores).
- A GLB person with shoes has a **strip of skin at the ankle** between trousers and shoe: delete `AvatarBody` below the knee when you give them `bare_foot`.
- `irumudi()`, `bundle_mat()` (a woven check: without it a tied bundle reads as a pumpkin), `chappals(loc, yaw, col)`: colour, brightness and a red glow come from the
  object (`o.color`, alpha, `pass_index`), so forty-five pairs light and pulse one by one from two meshes. `banana_leaf()`, `coconut()`, `tumbler()`, `razor()`,
  `cigarettes()`, `stethoscope()`, `om_locket()`.
- Sets: `home()` (a doorway with a mango-leaf toran, a step, a lane) with `dawn_sky()`; `Hill()` (a forested hill with a zigzag of climbers' lamps and a gold roof,
  `H(t)` each frame; lift the lamps above the trees or they vanish); `Stair()` (stone steps through a forest, lamp posts, a parapet to sit on: put the haze lamps'
  `volume_factor` at 0 or they show as blobs); `Steps18()` (the gold steps, tiger and elephant, granite walls, the blue Tat Tvam Asi board: light its `.letters` through
  `o.color`; at dusk, never at noon); `sanctum()` (a gold door with lamps and only light inside: no murti).
- **Looking straight down:** the camera's roll follows the tiny offset between its place and its target. Keep that offset the same way round in both shots of a cut, or the
  picture turns 180°.
- **A rough pass with `--step=2`** starts on odd frames in half the shots, so half the shots show the shot before them in a contact sheet: fill the gaps first.
- Malayalam works through `tools/aksharas.py` with the system's Malayalam Sangam MN (save one face out of the .ttc first); the outlines are in `assets/sabhome/aksharas.json`.

## A temple the sea breaks, and the ground cut open (reel/murugan-tsunami)
- **`rk/kovil.py`** builds a small Tamil shrine as stones that stay apart. `p = Parts(); vimana(p, 'brick', 'plaster', w, h); mandapa(p, …); p.build(name, group, at)`, then move every stone from numpy: `p.rise(t, t0, t1)` lays it course by
  course, `p.smash(t, ts, way, speed, push, keep)` sends a wall of water through (stones whose foot is under `keep` stay standing), `p.smash(50, 0, …)` once = a ruin. Textures ride on the stones (attribute `rest`). Glow and dark panels vanish when hit.
- Eaves and domes must be `shell()` (curved stones), never one `plan()`: a dome that breaks off whole looks like a hat. For a ruin seen close use `step=.62` and one brick material: pale trim turns into grey crystals.
- `surge(y0, H, t)` = a wall of water for `dwarka.Flat` that comes at the camera; bring its foam up with a wrapper when the calm sea around it should have none. Over a flat bed sink the calm level well under the ground: thin puddles show the grid's triangles.
- The cutaway: `strata_mat(layers, shells=)` colours the ground by height, `Slab.put(top)` is a block whose surface can rise, `Slice.put(t, top, ground)` a sea cut by the same knife (foam on its front, rubble seen through it). Things in the wall may stick out
  only ~10 cm, or they shade the layer below. Give the block 13 m or more of depth, or the frame shows its underside.
- `velstone` (the granite spear), `boulder(face=)` + `Inscription(rock, rows)` (Tamil words from `tools/aksharas.py` laid on the rock, dark until `lit(k, sweep)`). Glowing letters on sunlit stone lose to it: dim the sun and the sky as they light.
- `lampstand`, `Kazhanju` (gold balls that fall into a dish and stay), `weed(m)` (green on whatever faces the sky). `core.Sun` keys its energy: `animation_data_clear()` before you drive it by hand.

## A Harappan port, a goddess of stones, sealings (reel/lothal)
- **`rk/lothal.py`**, in metres: the dock at Lothal on Rao's plan (`dock_walls()`, `wharf()`, `Water(t, river, front)`: the river runs down a dry basin), the warehouse podium with its twelve surviving blocks or all sixty-four (`warehouse(old)`),
  a town that stands up from its own ruins (`Town.rise(t, t0, dur)`, date palms included), `cargo()`, `Porters`, `ship(name, g, L, sail, stripe, seed)`. `Land.past` (0 today, 1 then) turns the mudflat green.
- **`Shrine()`** (1 unit = 10 cm; scale `.root` for metres): worn sandstone mullers thick with vermilion, a red chunri with a gold edge, marigolds, a ring of old bricks, a lamp. `.gods` can be taken away while `.ring` stays. `deri()` = a small
  limewashed wayside shrine with a flag. `ghost_mat()` = things made of light at their edges, for what is no longer there (fade its keyed value).
- **`sealing(seed, res)`**: clay pressed by a real seal: the photograph's brightness becomes the relief. Rake the light across it (a small area lamp low at the side) or it reads flat.
- **`soil(name, sc, a, b, cell=, deep=)`**: trodden earth with cracks. Seen close, use small cells (`cell=6.5`) and shallow cracks (`deep=.4`): big deep ones read as tree roots. From the air keep the two colours close, or the ground looks mouldy.
- **Labourers as silhouettes against a low sun** (`men()` in `blender/lothal.py`, `pagdi()` for the turban) hold up where the code-built people in colour look like dolls.
- **A plan reads from above:** the twelve blocks said nothing at eye height; from 23 m up, looking down, they are a warehouse.
- The Gulf's muddy water looks like land in a satellite picture: `tools/lothal_photos.py sea` tints it (and the credit says so).

## Ravana lifts Kailash: a glowing titan, a god made of space, lightning (reel/kailash-lift)
- **`rk/titan.py`**: `Titan(name, g)`, a sculpted body on a Mixamo-named rig (CC0 Blender Studio base meshes, `assets/bl/feet/`), posed in world space like `people.Person`. `rim_skin()` = a dark body whose edges and veins burn; `cosmic_skin()` = a body you look
  into, nebula and stars under a white edge (`low` = how high up the body the lightning climbs, `inner`, `rim`, `wash`). `Head()` has teeth, a tongue, fangs, hair, a beard and `.mouth(roar, snarl)`.
- **`rk/dashanan.py`**: Ravana. `R.pose(q)` with `POSES` (squat, stand, crush, low, kneel; `mix(a, b, u)` blends), `R.fan(k)` spreads ten heads and twenty arms, `R.palm(side)` = where the mountain rests. `Dhoti(R).bake(act, t0, t1, file)` simulates the pleated
  skirt once over the acting (45 s a shot), `put(t)` plays it back. Kneeling makes the skirt a pillar: use `low`.
- **`rk/mahadev.py`**: Shiva in lalitasana. His trishul is `assets/glb/trident.glb` (the owner's library, not in git). **Pose at scale 1, then enlarge** (`S.T.at(loc, 0, 2.4)`, and set `S.tri.matrix_world` again): the limb solver does not know the scale and folds the leg away.
- **`rk/kailash.py`**: `peak()` (Kailash with ledges and the south gully), `himalaya()`, `clouds()`, `Ceiling` (the torn underside; its height is over the palms), `ground()` (a slab that cracks with fire out to a radius), `lifted()` (the mountain seen from outside,
  with its broken cliff), `wall()`, `Debris`, `Embers`, `Smoke` (puff cards), `picture()`, `planet()`, `shock()`. Textures: `python tools/kailash_tex.py`.
- **Lightning:** `web(rs, a, b, H, off)` grows a forked bolt over any height function, `Net` makes it tubes, `bolt_mat()` has sockets for strength, reach (it runs outwards), time and flicker. Keep it thin (.003) and the strength under 8, or the bloom turns it into white
  sausages. A bolt laid on a ceiling is hidden from a camera at face height: give a close-up a `wall()`.
- **Rocks that fall near the lens** can fill the whole frame for a few frames: keep them out of the lane between the camera and the figure, and look at every frame of a shot in a contact sheet before the film is done. An area lamp just above the ground leaves
  a straight edge on the snow where its plane meets it: put it under the ground.
- **`Post`** = bloom, colour fringe, vignette and `fog()` (from the mist pass: cheap air, no volume needed) in Blender's own compositor.
- **Speed (M4):** 1.5 to 3 s a frame at 1080 x 1920. What cost most: motion blur evaluates everything again for each sub-step (turn it on only where things move fast), and strands of light that move and cast shadows (`visible_shadow = False` halves the frame). Two
  Blenders at once were no faster and filled the swap. Blender 5.3 crashed once in `render_read_result`: run each shot in a loop until every frame is there.

## One hand that acts (ad 165, tilak)
- **`rk/hand.py`**: `h = Hand(paste=('Index', 'Middle', 'Ring', 'Thumb'))`, in metres, only the arm below the elbow is kept. `h.pose(w, f, p, curl=, spread=, thumb=, bend={'Index': (j1, j2, j3)}, elbow=)`: `w` the wrist, `f` the way the fingers point, `p` the way the
  palm faces. `h.put('Ring', at, f=, p=, rel=)` moves the wrist until that fingertip sits exactly on `at` (water, a wick, soil, a forehead). `h.tip(f)` and `h.pad(f)` give points for a glow or a label. `palm_for(f, thumb)` finds the palm for a wanted thumb side,
  `fold_thumb()` lays the thumb over folded fingers. `kalava=False`, `tone=`, `sleeve=` vary it. The model is in the owner's library (`assets/glb`, not in git).
- **One finger raised from a closed fist reads as a rude sign**, the middle and the ring finger most of all. Keep the other fingers loose and half bent, so it is a dab and not a gesture.
- **Bring a reaching hand down from above with its back to us.** Coming at the camera, it shows the inside of an empty sleeve.
- **Bend each finger on one hinge axis.** Taken again at every joint, the axis flips past 90 degrees and the finger opens.
- **Labels on fingers:** write the fingertips' screen positions to a track (`tools/tilak_render.sh track s10`, `tools/tilak_track.mjs`) and hang the pills on them in the overlay.
- **A person putting tilak on you** works from a child's height with the eyes out of the frame: the smile, the bowl and the finger coming to the lens carry it, and a code-lit face is not studied.
- **Speed (M4):** ten shots, 896 plates at 1080 x 1920, about 28 minutes with three Blenders at once.

## A pilgrim's mountain, flown in one take (ad 166, Vaishno Devi)
- **`rk/yatra.py`**: `World` turns real elevation data and a real OpenStreetMap footpath into a mountain with a paved, railed, lamp-lit trail cut into it (`pad()` levels ground for a building; `over=True` when the pad must win over the trail). `Kit`, `house`, `shop`, `signboard` build the town,
  `people()` / `Yatris` walk hundreds of low-cost pilgrims along the path, `Sprites` are glows, motes, spray and beams, `Light` holds a table of times of day. Credit OpenStreetMap on the end card.
- **`Flight`**: the camera is one spline through knots `k(time, eye, target, lens)`, timed from the voiceover's words (`tools/bl_tl.mjs`). `at(u, lateral, height)` gives a point along the trail, so the camera follows the street and cannot drift into a wall.
- **Going indoors in one take:** the caves are separate sets far away; the camera flies at a dark mouth, the exposure dips for about ten frames, and it comes out in the set. Give the camera its own soft lamp inside, or the crawl is black.
- **Always make a small motion preview before the full render** (25 %, 8 fps, about five minutes): stills between the knots hid a stall wall, a gate pillar and a tree that the flight went through.
- **A fast turn needs its own blur.** `--track` writes how far the picture slides each frame (`pan`), and the overlay smears the plate along it (`flightPlate` in `src/scenes/vaishno.js`); without it a whip-pan is a row of different places. Measure brightness and difference frame to frame over all the plates: it finds pops that stills miss.
- **A halo card stands behind the figure**, away from the camera, or it cuts the body in two when the camera comes close.
- **Speed (M4, 16 GB):** two Blenders, never three (the scene is large and the third only fills the swap).
- **Sound:** measure where every layer sounds before listening for anything else. `adelay` at the end of a long ffmpeg chain did nothing, and a crowd's shout sat on top of the hook; place late sounds by joining them to silence.

## A poster cover (ad 166)

The cover is its own picture, not a frame of the film. The files named here are on the branch `ad/166-books-vaishnodevi`. `blender/vaishno_cover.py` builds one scene (a temple square on, a winding stepped road, two
people from behind in front, snow peaks) and renders it with a clear sky in about 30 s (Cycles, 110 samples), then runs a light brush filter
(`scene_paint.png`). `src/scenes/vaishno_cover.js` draws the rest in 2D: linen night sky, gold sun and clouds, paper hills, foil lettering (`foilText()`).
Keep the camera level and move the horizon with `shift_y`, so the temple stands straight. A short question goes on top, the huge name at the bottom, both in y 240–1680.

## Nataraja and a particle collider (ad 167, CERN Shiva)

First used by `blender/cern.py`, one flight in six connected worlds. The reel's own files (`blender/cern.py`, `src/scenes/cern.js`, `tools/cern_sfx.mjs`, the poster) are on the branch `ad/167-books-cern-shiva`.
- **`rk/nataraja.py`: Shiva Nataraja from a museum's CC0 scan** of a real Chola bronze (Cleveland 1930.331). `N = Nataraja(g, H, at)`; `N.at('drum' | 'fire' | 'palm' | 'foot' | 'dwarf' | 'face' | …)` gives the place in the scene, so the camera and lamps find his hands. `N.set(gild, heat, rim)` goes from museum bronze (0) to temple gold (1); `N.grow` lets his locks out; `N.dance(t, k, beat)`. `Flames` burns on his ring (`ring()`, `on` 0..1 lights it round) or in a hand (`put()`). A real scan beats anything modelled here: look for a CC0 one first (Cleveland, Minneapolis, the Met).
- **Shoot him from in front or a little above.** From below, the lifted leg makes an undignified frame. The open palm reads only from his right and low (`palm` marks).
- **`rk/collider.py`:** `Shaft`, `Tunnel` (curved, blue magnets, one cut open to fly into), `Pipe` (inside the beam), `RingMap` (the 27 km ring in light on real elevation, `beams(a, b)`), `Detector`, `Tracks` (a collision: `put(t, cam)`, camera-facing ribbons, slow the time for slow motion).
- **Wagon wheels:** repeated marks rushing past the camera seem to stand still or run back when they move about one spacing a frame; space them unevenly or let them stretch.
- **A flash or a silence is a cut you can hide in:** the worlds change at a magnet's mouth, a white flash, the dark of the detector.
- **Speed:** 18 samples look the same as 28 here; ~1.3 s a frame. Set `shadow_pool_size` to '1024' when Blender says "Shadow buffer full".
- **Sound:** single-pass `loudnorm` lifts silences and flattens booms. `tools/cern_sfx.mjs` measures, then uses one fixed gain and a limiter.
- **The poster** is the same scene in another state (`--cover=out.png`): the collision stands behind him, because in front its tracks bury him.

## An army of thousands, and the men who lead it (ad 169, Chakravyuha)
`rk/vyuha.py` + `rk/vyuha_cast.py`; scene `blender/chakra.py`, cast built by `blender/chakra_protos.py` (on `ad/169-books-chakravyuha`).
- **The army is one point cloud.** `build_protos(path)` saves every unit (spearman, archer, banner, horse, elephant, chariot; red Kauravas, blue and ivory Pandavas) as frozen moments of its walk, in a rich and a cheap mesh. `Army.put(P, yaw, unit, phase, cam, near=…)` sets 12,500 of them from numpy every frame. After changing a unit's look, build the protos again (~15 s).
- **`Wheel`** is the formation: rings and curved spokes that turn together, with a mouth. `at(ang, walked, open_)` takes one opening for all rings or one per ring, so each can burst and close on its own beat.
- **Named warriors:** `Actor(W, pal, name).put(pose, kit, t, wind, gust)`, looks in `CAST` (abhi, drona, karna, jaya, bhima, yudh, kripa, ashwa, krita, briha). `keys_pose(rows, t)` acts them. `Ratha` is the hero's four-horse chariot, `WarCar` + `Pairs` everybody else's, `Arrows` a sky of them, `Dust` the haze.
- **Speed:** the army's shadows cost half a frame. `near=28` (rich meshes only within 28 m), `ee.shadow_resolution_scale = .5` and 20 samples took a 1080×1920 frame from 4.4 s to about 1.6 s with no loss we could see. Pose a figure again only when his pose changes (`lazy()`).
- **Preview the motion** before the full render: `--step=3 --pct=30 --spp=5` to another folder, then tile it. It showed faces hidden by a bow, a wheel or an umbrella that single stills had missed.
- **`--track`** writes screen positions and camera speed per frame for the 2D layer (rings round the six, a smear on the rushes). Run it again after any camera change.
- Bare hands need `grip` in the pose (the curl of the fingers in `yagna.Tailor`), or they hold weapons with open palms.

## Inside the pillar: Narasimha's own eyes (reel/narasimha-pillar)
`rk/narasimha.py`, `rk/prahlad.py`, `rk/hiranya.py`, `rk/pillar_hall.py`; scene `blender/narasimha.py`, look sheets `blender/nara_look.py` (the boy) and `nara_arms_look.py` (on `reel/narasimha-pillar`).
- **Never show his face.** The viewer is the Lord, so he exists only as hands, a shadow and other people's fear. The kill is a cut to black.
- **Claws must read before the fur does.** Short, fine hair (`hairs`, `fur=`), claws rooted at the nail and lit from the side. With long hair they vanish and the arm looks like a broom.
- **A blessing hand from above** reads as one finger if it points at the lens: lay the fingers across the curls, use `fur=.55`, fold the claws (`claw=.1`), and lift the unused arm out of frame (an unposed arm hangs in the view).
- **A shadow on a door is its own shape.** `shadow_shape` is a flat cut-out seen only by the lamp: a big mane, no ears (ears make a teddy bear), four arms with spread fingers.
- **A fist that hits the lens side:** aim at a point the arm can reach, walk the king closer, lean him in and push the camera to meet it.
- **Cracks:** fine and uneven, growing out from the blow (`inside.grow`). An even net of cracks looks like a texture.
- **Speed:** `--nomb` for calm shots (motion blur poses everybody twice), blur only for the blow and the burst. `--part=0/2` and `--part=1/2` split a shot between two Blenders; two at once is the limit on 16 GB.
- **Comparing two renders:** the same script differs from itself by about .25 of 255 on average (hair and volume sampling). Measure that noise before calling a change visible.
