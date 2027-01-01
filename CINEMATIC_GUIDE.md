# The Cinematic style

Read this before making a reel in the **Cinematic** style (see [STYLES.md](STYLES.md)). It's a "cinematic motion
comic": flat vector figures with semi-realistic proportions, lit like a film. The lighting, the camera and the
captions do most of the work, and the figures barely move.

The model for it was an Instagram story reel (Eklavya and Drona, ~53 s, flat vector, dusk and night palettes, small-caps
serif captions that light up with the voice). The first reel built in it is `reel/shiva-cinematic`, "There is one dance
even the gods fear" (Shiva's Tandava, Sati, the Shakti Peethas, Shailputri; 62 s). The owner called it brilliant: start
a new one by reading that branch's `STORYBOARD.md` and `src/scenes/shiva_cine.js`.

**Use it for** epic, devotional and dramatic stories, explainers with a turn ("known yet unknown"), anything that
should feel grand. **Use Painted** ([ANIMATION_GUIDE.md](ANIMATION_GUIDE.md)) for slapstick, chibi comedy and the kid
series.

![the cast](docs/cine_cast.jpg)
![the lighting presets](docs/cine_lighting.jpg)
![Ravana and the Kailash story](docs/cine_cast_ravana.jpg)
![Nandi and the Nandi story](docs/cine_cast_nandi.jpg)
![Bhramari and Arunasura](docs/cine_cast_bhramari.jpg)
![Surya and the sun story](docs/cine_cast_surya.jpg)
![Durga, Shatakshi's tears, a demon standing](docs/cine_cast_durgama.jpg)
![Angad, Ravana's court, Ram](docs/cine_cast_angad.jpg)
![Jatayu, Sita, Ravana's chariot](docs/cine_cast_jatayu.jpg)
![The Ganga torrent, Shiva's spread jata, Ganga, the horse, the chariot, Bhagiratha, Jahnu, the ghat](docs/cine_cast_ganga.jpg)
![Yama, his buffalo, Markandeya at the linga, Shiva's kick](docs/cine_cast_yama.jpg)

---

## The look: what makes it

| ingredient | how | where |
|---|---|---|
| Flat shapes, no outlines | bezier `Path2D` fills; 2–3 tones per surface (base, shade, a highlight); shading clipped inside the shape | `fillPath`, `inside`, `limb` |
| A thin light line round every figure | `figure(c, draw, { edge })`: an 8-way erosion of the figure's alpha, filled with light | `figure` |
| Rim light on the side facing the light | `figure(..., { rim: { dx, dy } })`: the alpha minus itself shifted toward the light | `figure`, `LIGHTS` |
| A colour cast and falloff | `tint` (a flat cast, up to near-black for a silhouette) and `grade` (darker toward the feet) | `figure` |
| Skies by mood | vertical gradients: night blue, storm red, dawn gold, fire-lit hall | `sky` |
| Depth | 4–8 layers on planes: sky (0), far peaks (.25), haze bands between, ridges (.5), the stage (1), foreground and particles (1.2+) | `plane`, `ridge`, `haze` |
| Atmosphere | drifting clouds with lit tops, god rays, dust, snow or embers, a glow round every light | `clouds`, `rays`, `motes`, `glow` |
| Film finish | bloom on the brights, a heavy vignette, animated grain (all automatic, `LOOK`) | `frame` |
| A slow camera | push in or pull out on every shot (ease in/out, ~5–15% zoom); shakes only on impacts | `plane(c, cam, …)` |
| Transitions | crossfades (`xf`) between shots; white or gold flashes on big beats (`POST`) | `SHOTS`, `flash` |
| Karaoke captions | Cinzel small caps, centred; each word goes from dim to lit in reading order, names in gold | `say` |

Colour is mood. Give each beat its own palette and change it when the story turns: cold blue for calm and grief, red
for rage, warm orange for fire and court, gold for joy and grace, deep violet for the sacred at night.

## Files

| file | what it is |
|---|---|
| [src/cine.js](src/cine.js) | the engine: math, layers, `figure()` and `LIGHTS`, camera planes, skies, clouds, haze, rays, motes, lightning, flashes, karaoke captions, pictures and text, the frame (bloom, vignette, grain), and the page hooks `render.mjs` uses |
| [src/cine_shiva.js](src/cine_shiva.js) | Shiva in colour (front view, trishul and damru, abhaya, snake, mala, jata with the moon; eyes and third eye open), his head for close-ups, and the Nataraja silhouette |
| [src/cine_cast.js](src/cine_cast.js) | Sati (from behind; with `trishul` and `lotus` she is Shailputri), Daksha on his throne, crowds, the Rudra Tandava (Shiva carrying Sati), Shiva seated, Nandi (an Ongole zebu: lying in the temple pose and standing; white, or `stone` for the black temple Nandi; eyes that flare, an ear that perks), the Sudarshan chakra, the yagna fire, the Pushpak vimana (in two layers, for a rider), Shiva's foot close (a toe that presses), Parvati clinging, Hanuman leaping, Ram (`ramSil`: the kirita and the Kodanda, `bless`), a crowd that rises (`rise`); for the Nandi story, silhouettes facing left: a `rishi` (stand, sit, plough, point) and his `plough`, the `boy` (baby, sit, stand), a `devotee` (whisper, pray), `nandanar` (hands raised) |
| [src/cine_ravana.js](src/cine_ravana.js) | Ravana: ten heads (centre mukut, four left and five right in crowns), twenty arms; `pose` stand (arms fanned, `weapons`), lift and pinned (palms round an arch, `ravanaArch()`, so a scene can cut the matching cave), bow, sit (on `goldThrone()`); `front` hips, down, namaste, up, rest, grab; `crowns: false` (or per head) and `rvCrown()` for the crowns that fall; `expr` calm, smirk, laugh, scream, sing, grit; `ravanaHeads()` and `rvHead()` for close-ups; for the Jatayu story `frontL`/`frontR` per arm ('carry' with `rvCarryArm()` drawn over who he holds, 'sword' with `swing`, 'bow' the gem-set bow, 'fist'), `lostLeft` (0..1 the left arms torn off, or growing back), `ravanaChariot()` (the gold chariot, in layers), `rvMule()` (a ghost-faced mule, galloping or `dead`), `rvBlade()` (the sword, close, a `glint`) |
| [src/cine_devi.js](src/cine_devi.js) | the Devi, front view in colour: four arms (two raised, cupping orbs of bees; abhaya; the trishul), a tiered gold mukut, a red sari with the pallu, jhumkas and a nath; `bees` (orbs and streams from her hair), `eyes`, `fire` (the irises burn gold), `tears` (Shatakshi weeping); `durga`: eight arms with the gods' gifts (Kala's sword, Vayu's bow, the Ocean's lotus, Indra's vajra, Vishnu's chakra, Varuna's conch); `arms: 2` (Parvati) with `front: [left, right]` ('abhaya', 'trishul', 'lotus', 'down') or `['pray']` (palms joined at the chest); `pal` (bark cloth for tapas, any sari); `deviHead()` for close-ups. First drawn as Bhramari; Durga in ad 19; Parvati in ad 112 |
| [src/cine_asura.js](src/cine_asura.js) | Arunasura, the demon king: red-brown, a horned black-and-gold helmet crown, pointed ears, yellow eyes, tusks, gold pauldrons; seated (`pose` throne, or tapas cross-legged) or standing (`pose` stand, `arms` roar), `arms` rest, namaste, knees, up, point; `expr` calm, smirk, laugh, scream, chant, shock; `asuraHead()` (and `crownOnly`, the fallen crown); `pal` recolours him into another demon (Mali and Sumali) |
| [src/cine_surya.js](src/cine_surya.js) | Surya, the sun god, front view in colour: golden skin, a tall gold kirita, sun-disc kundalas, a gold kavach with a sun medallion, a saffron dhoti, both hands raised with lotuses; `eyes` (closed with a furrowed brow: falling unconscious); `suryaHead()` for close-ups. Put `sunDisc()` behind him |
| [src/cine_vanara.js](src/cine_vanara.js) | the vanaras, first drawn as Angad: a heroic body in golden-brown fur, a pale face mask and muzzle, amber eyes, a ruff, a curling tail, the yuvraj crown, a red tilak, a red uttariya, a saffron dhoti; `pose` stand, walk, plant (feet wide, arms folded, `press`), strike (a crouch, both fists on the ground), bow; `expr` calm, smirk, fierce, laugh, tears; `pal` recolours him (Sugriva, Vali, a colour Hanuman); `vanaraHead()`, `vanaraFoot()` (the foot close, long gripping toes, `press`, `lift`), `vanaraKneel()` (a silhouette bowing to the ground) |
| [src/cine_jatayu.js](src/cine_jatayu.js) | Jatayu, the king of eagles, in colour: deep umber with fingered primaries, a silver ruff and crest, an ivory-gold hooked beak, an amber eye under a grey brow, a gold circlet; `pose` perch (side view on a branch, `tuck` asleep), spread (front view, wings spread, the head turned in profile; `flap`, `strike` the talons forward), fallen (lying, `wings: 'stumps'`); `expr` calm, fierce, pain; `loose`, `breath`, `col` (a silhouette, or the card's gold); `jatayuHead()` for close-ups, `jatayuTalon()` (`grip`), `feather()` |
| [src/cine_ardha.js](src/cine_ardha.js) | Ardhanarishvara (Skanda Purana, Arunachala Mahatmya): `ardhanari()` one body, Shiva's camphor-white half on the screen left (jata and moon, snake, tiger skin, trishul), Parvati's red half on the right (mukut, sari, lotus), `fx: { shiva, devi }` a light for each half, `part` (the halves drawn apart), `seam` (a line of light); `ardhanariHead()` the split face; `gauriHands()` Parvati's hands closing over Shiva's three eyes from behind (draw after `shivaHead`; `k`, `lift`). `shiva()`/`shivaHead()` take `pal` (ARDHA_CAMPHOR). Needs cine_shiva.js, cine_devi.js. First used in ad 112 |
| [src/cine_sita.js](src/cine_sita.js) | Sita, front view in colour: the Devi's face (`deviHead({ pal, crown: false })`), a saffron sari with a red border and the pallu, loose hair, gold jewellery; `pose` stand, carried (one arm flung out, `reach`, the pallu flying), kneel (bent over what lies beside her; `grip` two points her hands hold, `before(c)` drawn between her lap and her arms); `tears`, `col`, `pal` (another sari: Parvati in red). Needs cine_devi.js |
| [src/cine_ganga.js](src/cine_ganga.js) | the descent of the Ganga: `gangaFall()` (the torrent from heaven: streaks racing down, foam, `k` how far it has fallen, `splash`), `waterPath()` (a stream along any path), `gangaJet()` (the little jet from Shiva's jata: Gangadhara), `jataSpread()` (Shiva's locks fanned out wide, in his head's units, drawn behind `shiva()`/`shivaHead()`; `spread`, `wet` light running along them), `GANGA_PAL` (Ganga through `deviHead({ pal })`, the crown too), `horse()` (side view: standing, `gallop`, `decor` for the Ashvamedha horse), `chariot()` (two horses, a spoked wheel, a flag), `bhagiratha()` (a king's front-view silhouette: `arms` up/namaste/down, `toe` on one toe), `ghat()` (steps, shrines, lamps, floating diyas). The `rishi` also has `pose: 'drink'` (Jahnu, head tipped back, `tip`) |
| [src/cine_temple.js](src/cine_temple.js) | temple architecture, as lit stone models: `isoCam()` (an axonometric camera: `s` px per metre, `th` turn, `el` how far it looks down), `box()`/`frustum()`/`oct()` solids in metres, `isoDraw()` (back-to-front order, sun shading, shadows on the ground, a lit top edge, `deco` niches, arcades and bands per face, scrub on hill tops, carvers on a working floor), `kailasaSolids()`/`ellora()` (the Kailasa temple at Ellora in its pit: `dig` the three trenches, `cut` the level it has been carved down to, `galleries`, `omit` parts for a cutaway, `sky` drawn over the horizon, `lamps`), `TEMPLE_PAL` (dawn, day, dusk, night, moon), `elephantFront()`, `copperPlate()` (`shine`, `lines`), `carver()` (`swing`), `chiselClose()` (`swing`, `chip`). First used on `reel/kailasa-ellora` |
| [src/cine_kumbha.js](src/cine_kumbha.js) | the Kumbhakarna story: `KUMBHA_PAL`, `kumbhakarna()` and `kumbhaHead()` (the asura rig of cine_asura.js in his colours, with `crown: 'mukut'`; faces `sleep`, `yawn`, `speak`, `shock`; `pal: { eye: '#FFFFFF' }` for white, possessed eyes), `kumbhaLying()` (asleep on his back in silhouette, side view, `breath`), `elephantSide()` (running, side view: `run`, `tusks: 4` for Airavata, `lost` a tusk torn out, `trunk` raised), `brahma()` (four heads with crowns and white beards, four arms, on his lotus; for a backlight), `SARASWATI_PAL` (for `deviHead`). Also in cine_asura.js: `crown` 'helm' / 'mukut' / 'none', `arms: 'raise'`. First used on `reel/kumbhakarna-sleep` |
| [src/cine_yama.js](src/cine_yama.js) | Yama on Surya's rig (he is Surya's son) in his colours (`YAMA_C`: slate skin, crimson dhoti, red eyes, a curling moustache, fierce brows): `yamaC()` standing with the noose coiled in his left fist (`noose` 0..1 pays it out) and the gold mace (`gada`), `yamaHeadC()`, `yamaEyeGlow()` (call after the figure), `yamaCrownC()` (the kirita alone, fallen), `yamaRope()` (the noose in flight, a loop opening at its end); `buffaloSide()` (his water buffalo, side view facing right: swept-back horns, `walk`, `eye` glow, a bell) and `yamaRider()`; for the Markandeya story `markHead()` (Surya's head with no crown: the hair in a knot, the tripundra) and `markHug()` (kneeling, clinging to a linga), `shivaKick()` (a silhouette: Shiva striking with his foot, `k`). suryaHead gains `pain`, `fierce`, `smile`, `mouth`, `tilak`, `kundala`, `crown`, `bun` |
| [src/cine_sets.js](src/cine_sets.js) | scenery: `PALETTES`, Kailash (and `uprooted`, torn out with its underside), a cliff, cloud banks, the ring of fire, a fire-lit hall with pillars, embers, ground cracks, meteors, stars, shrines, falling `debris`, `shockRings`, burning `lanka`, rising Devanagari `stotram` lines; a `linga`, a `deepa` (oil lamp), the `sanctum` doorway, ploughed `furrows`, a night `river`, a `gopuram`; for the Bhramari story, flying bees (`flyBee`, `beeCloud`, `beeStream`), `swarm()` (thousands: a stream along a path, `form` into `shapePoints()` of any drawing, `engulf`), the macro `bee()` seen from above with six legs that light up one by one, the demon's `throne()` and Brahma's `lotusLight()`; for the sun story, `sunDisc()` (blazing, cracked, or dead black with a cold corona), `trishulProp()` (the trishul alone, thrown), `frost()` (ice creeping over the ground), `ganeshaLine()` (Ganesha's head drawn in lines of light); `goldThrone()` (Ravana's, in Lanka); and `rkCardCine()`, the end card (`hero` for a new book's launch: its cover big, the books already out in a row) |
| [cine.html](cine.html) | the style's studio page; on `main` it shows [src/scenes/cine_sheet.js](src/scenes/cine_sheet.js), the cast and lighting sheet |
| [tools/lyria.mjs](tools/lyria.mjs) | one Lyria 3 Pro score on OpenRouter from a timestamped brief (`--prompt=… --out=….mp3`) |
| [tools/sfx.mjs](tools/sfx.mjs) | the synth; its "epic and devotional" section (thunder, damru, wind, drum, fire, om, conch, laughter, heart, whir, chime, chirp, roar, rockfall, buzz, swarmHum) is this style's sound kit |
| [tools/sarvam_tts.mjs](tools/sarvam_tts.mjs) | a voiceover from Sarvam TTS: voice auditions, then a reel's lines rendered, laid out and turned into karaoke caption timings (see Voice) |

`node render.mjs --page=cine.html --sheet=…` renders the sheet. The engine renders about 30 ms a frame (a 62 s reel
takes under a minute).

## Start a reel in this style

1. Branch off `main` as usual (`reel/<idea>` or `ad/<n>-<book>-<idea>`).
2. `cp cine.html studio.html`; in the copy, replace the inline `PROJECT` script with `<script src="src/config.js">` and
   the scene script with yours. Set `src/config.js`: `{ duration, w: 1080, h: 1920, fonts: [...], audio }` (keep the
   card fonts if the reel ends on `rkCardCine`).
3. Write `STORYBOARD.md`: the beats, a caption for each (see Captions), a palette for each, then the shot list.
4. Write `src/scenes/<name>.js`: a `TL` object of named times, then one `SHOTS.push({ a, b, xf, draw(c, u, t) })`
   per shot, `POST` flashes, and the `say(...)` captions. `u` is time since the shot began, `t` the reel's time.
5. Write `tools/<name>_sfx.mjs` with the same `TL` (copy the reel's), and render `assets/<name>_sfx.wav`.
6. Check with sheets and crops as you go (see Checking), then `node render.mjs --clip --out=out/<name>_sfx.mp4` and the
   `--audio=none` copy.

A shot, in full:

```js
SHOTS.push({ a: 3.9, b: 8.4, xf: .5, draw(c, u, t) {
  const cam = { z: lerp(1.0, 1.14, easeIO(u / 4.5)), fx: 540, fy: 790 }, fl = strikes(t, [6.35]);
  plane(c, cam, 0, (c) => sky(c, [[0, '#070B17'], [700, '#152039'], [1400, '#2F3B5B'], [1900, '#3E4A68']]));
  plane(c, cam, .05, (c) => { glow(c, 840, 420, 520, '#7F97CC', .42); ellipse(c, 840, 420, 44, 44, '#E6ECF6'); });
  plane(c, cam, .1, (c) => clouds(c, [[0, 260, 820, 11, 30], [500, 520, 700, 12, 40, true]], t, PALETTES.nightFar, .9));
  plane(c, cam, .15, (c) => { bolt(c, 980, -40, 760, 1250, 21, fl); flash(c, fl * .3, '#9FB6F0'); });
  plane(c, cam, .25, (c) => { kailash(c, 240, 1120, 420); haze(c, 1500, 360, '#6E7C9E', .55); });
  plane(c, cam, 1, (c) => figure(c, (f) => { f.translate(540, 2210); f.scale(1.75, 1.75); shiva(f, { t, eyes: 0, arm: 'abhaya' }); },
    { ...LIGHTS.moon, rim: { ...LIGHTS.moon.rim, a: .8 + fl * 1.2 } }));
  plane(c, cam, 1.2, (c) => motes(c, { n: 60, seed: 9, box: [-100, 0, W + 100, 1950], r: 3.5, col: '#DCE6FF', a: .5, vx: 120, vy: 140, t }));
} });
```

## The engine

**Frame.** `frame(c, t)` draws every shot live at `t` (the last fully faded-in one and any fading in over it), then
`POST`, then bloom (`LOOK.bloom`), the vignette (`LOOK.vignette`), grain (`LOOK.grain`), and the captions on top.
Everything is a pure function of `t`; nothing is kept between frames.

**Shots.** `SHOTS.push({ a, b, xf, draw(c, u, t) })`. Overlap a shot with the one before by `xf` seconds and it
crossfades in over them. For a flash cut, overlap by a little and put a `flash()` in `POST` that peaks at the cut.

**Camera.** `plane(c, cam, depth, draw)`: `cam = { z, x, y, r, fx, fy }` zooms (about the focus `fx, fy`), pans and
rolls the stage (depth 1). Depth 0 never moves (the sky); between 0 and 1 moves less (far mountains); above 1 moves more
(foreground, particles). Coordinates are screen pixels at the camera's rest. For a shake, add `Math.sin(t * 53) * k` to
`cam.x` and `Math.cos(t * 41) * k` to `cam.y`.

**Lighting a figure.** `figure(c, draw, o)` draws `draw` into its own layer and lights it:
`tint: [col, a]`, `grade: [[y0, col0], [y1, col1]]`, `edge: { col, w, a }`, `rim: { col, dx, dy, a, blur }`, `alpha`.
Use `LIGHTS.moon | moonSilhouette | fire | dawnBack | storm` (in [src/cine.js](src/cine.js), each with a note on
when), and spread one to change a part. Rim `dx/dy` are screen pixels: ~6 for a figure 1500 px tall, 3 for a small
one, 9 for a full-frame face. Nest `figure()` for parts that overlap (an arm over the chest) so each gets its own edge:
`shiva()` takes `armFx` for that.

**Drawing.** `fillPath(c, svgPath, col)` (the main tool: author shapes as SVG path strings), `strokePath`, `ellipse`,
`poly`, `limb(c, points, widths, col)` (a tapered tube through points: arms, legs, locks, snakes, sashes, flames),
`inside(c, clipPath, fn)` (shade inside a shape), `through` (a smooth curve). `mirrorX(path)` flips a path string.

**Set.** `sky(c, stops)`, `glow(c, x, y, r, col, a)` (additive light), `cloud(...)`/`clouds(...)` (cached sprites),
`ridge(c, y, amp, seed, col)`, `haze(c, y, h, col, a)`, `rays(c, x, y, o)` (god rays), `motes(c, o)` (dust, snow,
embers: `vx, vy` px/s), `bolt(...)` + `strikes(t, times)` (lightning with a double flicker), `flash(c, a, col, op)`,
`soft(c, k, draw, o)` (draw at 1/k size and lay it back: free softness for glows and haze), `sprite(key, w, h, draw)`.

**Captions.** `say(a, b, text, { y, size, at })`: on screen from `a` to `b`, fading in and out inside that window.
`*Name*` lands in gold; a lone `|` breaks the line. Without `at`, words light in reading order across the window (the
viewer's reading guide when there's no voice); with a voice track, pass each word's start time in `at`. Style in `CAP`.

**Pictures and text** (cards): `picture(c, img, x, y, w, h, { pop, rot, r, shadow, glow })` and
`text(c, txt, x, y, font, col, { pop, glow, maxW, spacing })`; `pop` is seconds since it appeared (it springs in).
`PICS` comes from `src/scenes/rk_images.js`.

## Building a character for this style

- **Units.** Feet at (0, 0), up is −y, an adult is ~820–1000 tall (Shiva's jata top is −1004). Place and scale with the
  canvas transform. Draw the head in the same units, so a close-up is the same drawing ×6–7 (`translate` to where the
  face goes, `scale(k)`, `translate(0, 815)`).
- **Proportions.** Semi-realistic and heroic: the head about 1/7.5 of the height, broad shoulders, a narrow waist,
  long tapered limbs, simple mitten hands. A face is about 0.72 as wide as it is tall, the jaw angled, the chin narrow.
- **Order.** Back to front: back hair, props behind the hand, legs, the lower garment, torso, head (neck first), then
  jewellery, the snake and the arms (each arm its own `figure()` for its edge).
- **Shading.** One flat base per surface, then the shade shape clipped `inside()` it, on the side away from the light.
  Write shade shapes for light from the right and flip them with `c.scale(L, 1)` for `light: -1`. Add one soft
  highlight (the bridge of the nose) and the cast shadows that sell form: under the jaw on the neck, under the nose and
  the lower lip, the lid on the eye.
- **Faces.** The upper lid line is the strongest line; eyes take an `eyes` 0..1 open amount (closed = a downward arc
  with lashes). Keep the shading quiet: the edge and rim lights do the modelling.
- **Silhouettes.** Far figures, dancers and anything hard to draw in colour read best as a near-black shape with a lit
  edge (`LIGHTS.moonSilhouette`, `storm`, `dawnBack`). Give them clear negative space (arms off the body, legs apart)
  and a recognisable outline (jata, trishul, crown, horns).
- **Two figures as one** (a figure carried): keep the carried one in its colours over the dark carrier, or the shapes
  merge into a creature. `rudra()` draws Shiva black and Sati in her red sari.
- **Motion budget.** Little: breathing (±1–2 units), hair and sashes in the wind (`wind`, `gust`), a nodding hood, eyes
  opening, a walk as a slide with a small bob and a scale change, a stamp cycle. The camera and the light do the rest.

## Lighting recipes

| moment | sky | figure | extras |
|---|---|---|---|
| Night, calm or grief | `#060A15 → #47516E`, a moon with a big soft `glow` | `LIGHTS.moon` (colour) or `moonSilhouette` (far) | god rays from the moon, snow motes, haze bands |
| Storm, rage | `#12040A → #D0461E` red | `LIGHTS.storm` silhouette | `bolt` + `strikes` (add the flicker to `rim.a`), `cracks`, `meteors`, embers rising, shake on impacts |
| Fire, court, sacrifice | `hallSky`, `pillars` lit on the fire's side | `LIGHTS.fire`, the fire beyond the figure | a big `glow` round the fire, `embers` |
| Dawn, joy, grace | `#24183A → #FFE2A8`, a huge pale sun | `LIGHTS.dawnBack` | radial `rays` from the sun, gold motes rising, `fireRing` for Nataraja |
| A power awakening | dark | a coloured glow on the face (`glow` at the third eye, growing) | an orange `flash` flicker, a small shake, push in, white-out |

## Shots that work

- **The establishing wide.** A small silhouette on a ledge against a big landmark (Kailash), the moon and its rays,
  clouds drifting, snow; a slow push toward the figure. Frame 0 of the reel: the hook caption is already up.
- **The hero push-in.** The character knees-up, the camera pushing ~14% toward the face over 4 s; lightning behind.
- **The face.** The head ×6.6 filling the frame, eyes closed; they snap open (0.2 s), then the power wakes; push in
  hard and white-out into the next beat.
- **From behind.** A figure facing a fire or a sunrise reads instantly and needs no face (Sati, Shailputri).
- **The walk into.** Slide the figure toward the thing on its plane (same depth as the target, or parallax slides it
  past), scale down, a small bob, fade as the target's flames close over it; flash.
- **The silhouette dance** against a disc of light or a ring of fire, the camera pulling back from 1.2× to 1.
- **The landscape of lights.** Layered night hills; embers fall and each lights a shrine (51 Shakti Peethas).
- **Time passing.** The moon arcs across the sky in 3 s over a figure that doesn't move; snow thickens.
- **The card.** `rkCardCine()` on dark teal and gold, held without a fade.

Pace: 3–6 s a shot, one beat per shot, every shot moving (a push or a drift at least).

## Captions (no voice)

- **2.2–3 s per caption** (3 s for the comment ask), split into 3–7 word chunks. Two chunks to a shot is typical.
- **Three lines need at least 3.2 s** (the owner found 2.3 s three-liners hard to follow). `say()` lights a three-line
  caption's words by 70% of its window, so it sits fully lit for the last second. When the score's hits leave no room,
  cut the caption to two lines rather than rushing it.
- **Place them** in the shot's empty space, inside y 420–1500: above the subject on wide shots, under the chin on a
  face, over the chest on a medium shot (the dark glow behind the letters keeps them readable). 56 px, 62–72 px for
  a short line that should hit.
- **Names in gold** (`*Shiva*`); the big name of the reel can have its own line and size.
- **Frame 0**: start the first chunk at −0.35 s so its first words are lit.
- **The comment ask** gets its own lines with `|` breaks: `'Is there a *Shakti* *Peeth* | near YOU? | Comment your city!'`.

## Sound

No voice or music by default (the owner may add music in Instagram; always render the `--audio=none` copy too). The
sound is the score. Build it from the shared kit in `tools/sfx.mjs`:
- a bed per beat: `wind` (two copies panned), an `om` drone for the sacred, `fire` for fire scenes;
- events on the frame: `thunder` on `strikes` times, `drum` booms on stamps and impacts, a `damru` roll on "Tandava",
  `whir` + a metallic `bell` for a chakra, `conch` on a goddess's name, `chime`s for lights appearing (pentatonic),
  `heart` under a tense walk, `laughter` for a mocking crowd, `chirp`s at dawn, `roar` (n voices) for a monster's scream,
  `rockfall` for stone tearing or falling;
- an arc: quiet hook, building, the loudest beat at the climax, calmer after, a soft chime and drone on the card.
**Music, when wanted (cheap):** one `google/lyria-3-pro-preview` call on OpenRouter (`OPEN_ROUTER_KEY` in `.env`; $0.08
a song; `node tools/lyria.mjs --prompt=tools/<name>_score.txt --out=assets/<name>_score.mp3` makes the call: it needs
`stream: true` and `modalities: ['audio', 'text']`, and the MP3 comes back base64 in one very long `delta.audio.data` line). Give it a timestamped section list matching `TL`: it follows the timings closely but runs
long (a 65 s brief came back 92.7 s), so cut it and crossfade into its own ending, then mix the SFX on top with
ffmpeg (score ~.4, `loudnorm=I=-15`). See `ad/15-books123-ravana-kailash`'s `tools/ravana_kailash_sfx.mjs`.
Check the levels without listening: print the loudness per 2 s and look for the arc (and for silence, which means one
sound blew up and crushed the normalisation: a filter cutoff below 0 does that).

```sh
node -e "const b=require('fs').readFileSync('assets/<name>_sfx.wav'),d=b.subarray(44),n=d.length/4,sr=48000,o=[];
for(let s=0;s*sr<n;s+=2){let q=0;for(let i=s*sr;i<Math.min(n,(s+2)*sr);i++){const v=d.readInt16LE(i*4)/32768;q+=v*v}o.push(s+':'+(10*Math.log10(q/2/sr)).toFixed(0))}console.log(o.join(' '))"
```

## Voice (Sarvam TTS), when the owner asks for one

First used on `reel/bhramari-bees`. `SARVAM_API_KEY` is in `.env`. The same rules apply to a voiced Painted reel.
- **The narrator is always `girish_en_devotional`** (en-IN, pace 1.2), in either style (owner, Oct 2026: the channel
  keeps one voice; no point auditioning every time). Don't audition or ask for the narration voice.
- **Audition only a new character voice** (a goddess, a demon) or a Hindi voiceover. `node tools/sarvam_tts.mjs --audition="<the line>" --speakers=a,b,c [--pace=] [--fx=devi|asura]`
  writes `out/vo_audition/<n>-<speaker>.wav`; concatenate them into one file with a second's gap so the owner can play
  them straight through, and let the owner pick. Picked so far: the Devi `aditi_en_stories` (`--fx=devi`), a demon
  `rustom_en_suspense` (`--fx=asura`). A speaker with an underscore is a `bulbul:v4-flash` persona
  (`girish_en_devotional`, `rustom_en_suspense`, `aditi_en_stories`, …); a bare name is `bulbul:v3`. An invalid
  speaker's error lists every valid one.
- **Two lines every voiced 3D / Blender script carries** (owner, 31 Dec 2026): **"Watch till the end"**, right after the hook is answered (about 6–9 s in, never before the question) and tied to a true promise from the story ("And the last stop isn't hers. Watch till the end."), and
  **"Follow me for more ..."**, spoken over the end card and worded for the reel ("for more stories like this", "for more such analysis"), with `Follow @therishikatha` popping on the word. Write them into the script from the start; the first costs about 3 s.
- **Keep a take by hand:** `"take": "assets/vo/<file>.wav"` on a line of the script uses that wav (a trimmed or older take) instead of
  recording the line again. Keep the file outside `assets/vo/<name>/`, where unused takes are cleared.
- **The script** is `tools/<name>_vo.json`: `{ name, defaults: { speaker, lang, pace }, lines: [{ id, t | gap, caps: [chunks], speaker, pace, fx, y, size, hold }] }`.
  The captions ARE the script: each line's `caps` are its karaoke chunks (with `*names*` and `|` breaks), and the
  voice reads them with the emphasis capitals lower-cased (a voice spells an all-caps word out: "BEE" came back as
  "B-E-E"). `node tools/sarvam_tts.mjs --script=tools/<name>_vo.json` writes `assets/<name>_vo.wav` and
  `src/scenes/<name>_vo.js` (`VO.lines[id] = { a, end }`, `VO.caps = [{ a, b, text, at, y, size }]`).
- **Build TL from VO** (`src/scenes/<name>_tl.js`, loaded after the VO file): shot times from line starts and word times,
  so re-rendering the voice moves the picture and the SFX with it. The SFX tool loads both files with `vm`.
- **Pace.** The devotional and documentary personas are slow (~2.3 words/s at pace 1): the first Bhramari script ran
  85 s. Pace 1.2 and tighter lines brought it to 62 s and still sounded measured.
- **Check the words** with Sarvam's speech-to-text (`saaras:v3`) on each raw take: names came back right
  (Arunasura, Brihaspati, Bhramari), but "A bee?" came back "A B" (a homophone): say "A tiny bee?".
- **Mix:** the voice at full level, the score side-chain ducked under it (`sidechaincompress`, the voice as the key), the
  SFX at ~.85, `loudnorm` −14 LUFS. Also write a voice + SFX copy (no score) for music added on Instagram.

## Checking your work

- `node render.mjs --sheet=…` at each caption and shot change; `--crop=x,y,w,h` for faces and hands; `--strip=a:b` for
  a walk or a transition, frame by frame.
- Before the final render, a QA sheet of the whole reel every ~2 s: captions never overlap, every shot moves, every
  flash lands on its beat, the card holds.
- `--stills=0` for the thumbnail.

## Lessons from the first reel

- The first face was too wide and its shade cut across the mouth: keep the shade strip on the far cheek, ending before
  the mouth corner.
- Hair as one polygon reads as a hood; build it from several locks. A jata of stacked rings reads as a hat: draw
  locks gathered up into a knot.
- A silhouette carrying a silhouette becomes a creature: keep one in colour.
- Locks fanning upward look like antennae: send them out and down.
- A figure walking toward a fire must sit on the fire's plane, or the camera slides it past the altar.
- Captions that fade outside their window overlap the next one during crossfades: fade inside `[a, b]` (the engine
  does).
- The Nataraja follows the texts (the left leg raised and swung across, the lower left hand pointing to it); confirm the
  orientation against a bronze before the next close look at it.

## Lessons from the Ravana reel (ad 15)

- Twenty arms reaching straight up read as two rakes. Radiate them round an arch over the heads, palms flat on it (the
  Ellora Ravananugraha composition), and cut the same arch as a cave into the mountain: then it reads as lifting.
- Ten overlapping heads merge: draw the outer ones first, smaller and lower, with a soft shadow from the nearer head.
- Under a vertical grade, a figure low in the frame goes dark into the background (the first toe shot): light close-ups
  with a flat tint and the edge and rim, no grade.
- Cinzel caps run about 0.69 em a letter: at 56 px a line holds ~21 letters, at 64 ~18, at 72 ~16. Break every
  caption by hand with `|`, or the wrap leaves orphans ("AT / HIM").
- Dim (not yet lit) karaoke words vanish on a bright sunset: put captions over dark land or a dark sky. Light the whole
  hook at frame 0 (`at: Array(n).fill(-.35)`) so the thumbnail reads.

## Lessons from the Nandi reel (reel/nandi-whisper)

- A viewer called ad 15's Nandi a goat: a small wedge head, thin swept-back horns, a small hump. An Indian bull reads
  from the hump over the shoulders, the long dewlap, a broad blocky head with a black muzzle, and short thick horns
  curving up and forward. Check any animal as a black silhouette (`col`): if the outline doesn't name it, redraw it.
- A red dot near an animal's eye reads as a second eye; keep forehead marks off a side-view face.
- Lyria runs long in two ways. Ad 15's take was stretched (92.7 s for 65 s). This reel's first take stretched every
  section ×2.34 (154 s) and opened with 6 s of near silence. A brief that opens with "a SHORT cue: exactly 66 seconds…
  do not extend it" and closes with the length again came back right for its first 65 s (then silence and an unrelated
  tail, cut off). Print the loudness per second before using a take: the dips and hits show whether it followed the
  timestamps.
- In a temple shot with a standing figure, put the captions at the top (y ~545), above the statue's horns: at the
  bottom they run over the figure's legs.


## Lessons from the Bhramari reel (reel/bhramari-bees)

- Lyria followed the brief's first half (the hit at 0, the drop, the swell, the war) but played straight through the
  near-silences asked for at 26–35 s; a second take stretched to 160 s and lost the opening hit. Make the silences in
  the mix instead: a piecewise level curve on the score (`volume='if(lt(t,…),…)':eval=frame`), keyed to TL.
- A caption's dark glow hides anything under it: the hook's gold bee flew right behind "SIX LEGS" and vanished. Keep
  a key prop's path clear of the caption band.
- `figure()` inside `soft()` shrinks twice (blit scales its full-frame layer into the small canvas). For an
  out-of-focus background, draw the figure into a `scratch()` layer and `blit` it with `filter: 'blur(9px)'`.
- Thousands of bees read as glitter unless some are big: mix far bees as dots (`dots: true`) with near ones as sprites,
  give a share of them gold, and let the shape (a river, a goddess, a cloud round him) carry the read.
- A countable moment works on screen: the six legs light one by one with a number by each and a rising tick, then
  "SIX." lands with a sub drop.

## Lessons from the sun reel (ad/16-book4-sun)

- A goddess kept secret until the card reads as a backlit silhouette (`LIGHTS.dawnBack` with the tint near .9). Extra
  arms fanned behind `devi()` (each holding a simple shape: a chakra, a lotus, a kalash, a mace) say "Durga" without a face.
- Karaoke captions on a bright shot (a god in his blazing sun, a white-hot burn) vanish: frame those shots so dark
  land sits under the caption band (reframe the figure smaller and higher), or put the caption on the dark side.
- Lyria, a third time: take 1 stretched ×2.4 (150 s), take 3 put its silence in the wrong place, take 2 followed the
  brief for its first 61 s. Ask for 2–3 takes at once in the background ($0.08 each) and pick by the loudness per second.
- Sarvam STT caught "Two rakshasa" as "Guru Rakshas": a line's `tts` field can respell a word ("Raakshasa") without
  changing the caption.

## Lessons from the Angad reel (ad/20-books123-angad)

- Lyria, a fourth time: a 17-section brief came back stretched to 150–160 s on all three takes. A brief that pins the
  tempo and the length in musical terms ("tempo 100 BPM in 4/4, exactly 32 bars, 76 seconds", said at the top and at
  the end) with nine sections brought two of three takes back at ~78 s, with the hits, the hush and the sung words where
  asked (within ~0.5 s; cut the take's head to line them up). Write the brief that way first.
- A foot close-up reads as a lampshade if the garment's hem shows at the top: frame the shin out past the top edge
  (`vanaraFoot` at ×2.4 with its sole low in frame) and darken the shin's top with a `grade` so a caption reads over it.
- Arms reaching into frame read as poles unless the hand is drawn gripping: fingers curled round toward the camera, a
  thumb under, a bracelet (`grabHand` in the reel's props).
- A figure bowing low to the ground in silhouette reads as an animal on all fours; keep the torso under ~45°, broad at
  the shoulders, the head clear of the back.
- Two figures in a two-shot: draw the hero last, so his shape stays whole in front of a twenty-armed villain's fan.

## Lessons from the Jatayu reel (reel/jatayu-ravana)

- Lyria, a fifth time: the pinned form ("96 BPM in 4/4, exactly 30 bars, 75 seconds") brought two of six takes back at
  ~76 s; three stretched to 108–120 s and one returned no audio. Neither in-length take hit the brief's times exactly
  (they came 1–2 s early). Instead of cutting the score to TL, print the chosen take's loudness every 0.25 s, mark the
  onsets, and lay TL on its hits, its stop and its hush. Then make any silence the brief lost in the mix.
- A great bird reads from three things: the hooked beak, the fingered primaries and the fanned tail. A front view with
  the wings spread and the head turned in profile (heraldic) reads at any size, even as a black silhouette.
- A bright light behind the caption band (the rising spirit, the sun) wipes out the karaoke words. Raise the dark land
  into a tall band under the captions, and put the light and the figure above it.
- An arm crossing a flat-lit figure (Ravana's arm round Sita) read as a plank or a post. Draw the grip properly, or
  leave it out and let the shot before say who holds her.
- A donkey reads from tall ears and a long head angled down. Don't run a bridle strap across the eye: on a dark face it
  becomes an X.

## Lessons from the Ganga reel (reel/ganga-jata)

- The voice tool's word timings used to drift when a take had more pauses than phrases (a pause after "Then", a phrase
  run on without one): it merged the shortest pauses until the counts matched. It now maps the words onto the speech by
  letter count and snaps each phrase boundary to the pause nearest its share (a DP), so a stray pause stays inside its
  phrase. Lines it can't put on pauses are printed with `boundaries on pauses: yn…`.
- Sarvam STT caught "Jahnu's" as "Jhansi" and "Jahnavi" as "Jahanni": respell them in `tts` ("Jaahnu's", "Jahnvi").
  A comma ("Kings prayed, and failed.") gave a 2.7 s pause; drop it.
- A bright falling torrent eats the caption band: keep the water above the captions and lay a near-black ridge plane
  (depth ~1.15) under them. On a face shot, keep clouds or mist off the mouth while the character speaks.
- Hair (or anything) that ran off the frame inside `figure()` got its lit edge traced along the frame border. `figure()`
  now clears the edge and rim in a thin band at the border (`unborder`), so a body cut by the frame needs no workaround.
- Lyria, a sixth time: the pinned form ("90 BPM in 4/4, exactly 30 bars, 80 seconds") brought two of three takes in
  length (79.7 s, 81.8 s; one stretched to 90 s), and take 3 sang "Har Har Gange" at 64.0 s as asked. Its hits came
  late or soft, so the SFX carry them and the mix makes the hush.

## Lessons from the Kailasa reel (reel/kailasa-ellora), the first temple explainer

- A temple's method (trenches, then carving top-down) reads best on a lit stone model, not a painting: `ellora()` with
  `dig` and `cut` animated, the camera orbiting slowly (`th`) and settling lower (`el`) as it goes. The model in one
  colour reads as sepia mush: give the hill a darker, cooler rock than the temple, sun from the side (tops bright,
  fronts mid, the far side dark) and cast shadows.
- An iso plateau has no horizon: its back edge slants with the turn. Draw the sky over a straight line at the hill's
  back edge on the centre line (`ellora`'s `sky(c, hy)`), with a short haze below it.
- Keep the horizon glow and the haze away from the caption band (y 480–640): put the horizon above it (~300) or well
  below it (~900), never through it.
- From a low side angle the hill hides the courtyard: `omit: ['hillL', 'front']` makes a cutaway, and the card's model
  is the temple alone (`omit` all three hills, a transparent ground).

## Lessons from the Kumbhakarna reel (reel/kumbhakarna-sleep)

- A recoloured rig is a new character: Arunasura with `KUMBHA_PAL`, a gold kirita and two new faces became Kumbhakarna
  in an afternoon. Check a rig's options before drawing a new one.
- A tall gold crown fills the caption band on a face close-up. Grade the face figure dark at the top (from ~.9 at
  y 380 to clear by y 1060) so the crown reads as dark bronze under the caption, and sit the eyes near y 1250.
- A magical act reads well as text in motion: glowing Devanagari syllables (`syllables()` in the reel's props) pouring
  along a path into a mouth, and out again when the goddess leaves.
- Check the popular version of a story against the text before writing the hook: the famous "Indrasana / Nidrasana"
  slip isn't in Valmiki; the gods begging Brahma for "delusion in the guise of a boon" (Uttara 10.34) is, and makes a
  better hook.
- Sarvam STT caught "Tag them!" as "bagged them" (a short line with a hard first consonant): "Tag them all!" came back
  right.

## Lessons from the Markandeya reel (ad/25-books123-markandeya)

- Lyria, a seventh time: the pinned form ("90 BPM in 4/4, exactly 24 bars, 64 seconds", eleven sections, a hush asked
  for "stops dead at 0:35.5 into total SILENCE") brought all three takes back at 65–67 s, and take 2 put its hush and
  drop within 0.2 s of the brief. Print its loudness every 0.25 s and lay TL on what it did.
- A rig recoloured is a new god: Yama is Surya's rig (his father's) with a slate palette, fierce brows, a moustache, red
  eyes and new hand props; the boy Markandeya is Surya's head with no crown, a knot and the tripundra. `withSur()` in
  cine_yama.js swaps the palette for one draw.
- A water buffalo reads from the horns swept back over the neck in a crescent, not from horns rising up (that reads as
  an ibex); the head carried low and long; a deep barrel.
- A gold crown under a title wipes it out even behind a dark band (bloom brings it back): put a cover's title on the dark
  chest under the chin, the crown cut by the top of the frame.
- An abstract picture of a choice works in the dark: two lamps, a dim one and a blazing one; the dim one is snuffed when
  they choose. It claims nothing the text doesn't say.

