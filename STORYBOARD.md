# Ad 153 · "12 JYOTIRLINGAS. Not ONE looks the same." (how each linga really looks)

A standalone 3D reel (not an episode of the series; no "Episode N"). India as a relief map (`src/cine3d_india.js`); the
camera dives from each site's pillar of light into its sanctum, where the linga is modelled from
[LINGAS_RESEARCH.md](LINGAS_RESEARCH.md): the gazetteers, public-domain photos and the owner's darshan references.
VO (girish_en_devotional, pace 1.2), a score (Lyria if the key works again, else a stand-in), SFX. Target ~105 s, under 2 min.

Files (to build): `src/scenes/lingas.js` (shots), `lingas_sets.js` (the twelve sanctums), `lingas_props.js` (2D: tags,
photo cards, the plan diagram, the ask, the card), `lingas_tl.js`, `lingas_vo.js` (from `tools/lingas_vo.json`),
`lingas_cover.js` (`cover.html`), `tools/lingas_sfx.mjs`. Deliverables: `out/lingas_out/` (lingas.mp4, cover.png,
captions.txt).

## The brief (owner, 18 Dec 2026)
"A brilliant 3D reel on how the linga looks in all Jyotirlingas. Navigate each on the map. Need a viral video." Then:
"as accurate as possible from images, documentation, historical archives". The owner supplied darshan photos for the
seven that Commons lacks and confirmed two things: Kedarnath is three-sided and Trimbak is a hollow.

## Why it should travel
- **Iconic subject, top-tier god, a count:** the audit's strong formats (a practice viewers know, an image they think they
  know, a count to comment). The ask is a number out of 12, which everyone can answer.
- **Open loops** ([[open-loop-scripting]]): the hook shows a Jyotirlinga you can't see, and pays it off at number 8; each
  beat ends by opening the next (touch → underground → hidden from the door → not a linga shape → …).
- **The claim is visible from 5 s:** the twelve pillars light up across India while the VO says "not ONE looks the same".
- **Real records on screen:** a 1910 British measurement, a c.1870 painting, a 1960 photo, a 1908 gazetteer quote. Each
  one is a "wait, what" that's hard to argue with.

## Look
- **Map:** the India relief (cine3d_india.js) at golden hour, matte ([[3d-not-too-shiny]]); each site a pillar of light,
  labelled `N OF 12` in Kotirudra 1's order (`JL` in jyoti_kit.js). A gold trail joins the visited sites, so the route
  zigzags across India and ends as one drawn path (the cover too).
- **Sanctums:** one hero subject each, close, lamp-lit, film look from cine3d_fx.js (DOF, low bloom, grade). Stone matte
  or wet where the photos show it wet; silver and gold kept matte (metalness ≤ .6, roughness ≥ .45). A small
  `3D MODEL · FROM DARSHAN PHOTOS` tag in a corner whenever a reconstruction is on screen, so no one takes it for a photo.
- **Dive transition:** the camera drops into a pillar; its light becomes the sanctum's lamp. 1.2 s per hop, never longer.
- **Real pictures** (public domain / CC0 / GODL only, credited on screen and in the pinned comment), each with a REAL PHOTO
  or REAL PAINTING sticker: Somnath 1960, Kashi (PMO, GODL-India, cropped to the linga's basin), Baidyanath (Shiva Lal,
  c. 1870). (Omkareshwar's CC0 photo was dropped in the build: its plan diagram and the 1908 quote carry the beat.) The owner's darshan references are for modelling only and never appear.

## The loops
| opens | closes |
|---|---|
| "You're looking at a Jyotirlinga." (we see only a hollow with water) | at #8, Trimbak: there is no linga standing |
| "Not ONE looks the same." | proved twelve times |
| #1 Somnath ends: "Number two… you can TOUCH." | #2 |
| #2: "Number three is hidden UNDERGROUND." | #3 |
| #3: worn away by the water → "the Supreme Court stepped in" | closes at once |
| #4: "You can't see it from the DOOR." | the plan from above |
| #5: "Not a linga shape at all." | the rock |
| #8: "And number nine… is BROKEN." + mid-reel follow | #9, with the 1910 measurement |
| #11: "No camera is allowed in here." | the silhouettes |
| "How many have YOU seen?" | the comments |

## Built (18 Dec 2026)
115.5 s (VO 111 s, girish_en_devotional; card from 109.1 s). Scene `src/scenes/lingas.js`, sanctums `lingas_sets.js`, 2D +
card `lingas_props.js`, timeline `lingas_tl.js`; sound `tools/lingas_sfx.mjs` (Lyria take 1 from `tools/lingas_score.txt`,
ducked under the voice); cover `cover.html` + `src/scenes/lingas_cover.js` (Somnath, Kedarnath, Trimbak, Vaidyanath side
by side). Delivered in `out/lingas_out/`.

## Shots (planned; the build follows the real VO's timings in lingas_tl.js)
| t | VO | picture |
|---|---|---|
| 0–3.4 | You're looking at a JYOTIRLINGA. | **Frame 0 finished**: straight down into Trimbak's hollow, black wet stone, water trembling in it, a lamp's glint; caption up at frame 0 |
| 3.4–7.6 | Can't see it? Hold that thought. There are TWELVE… and not ONE looks the same. | the camera rises out through the sanctum roof to the map of India; the twelve pillars light one after another |
| 7.6–14.0 | Number one, SOMNATH: tall, black and polished, in a sanctum covered in GOLD. | hop to Gujarat's coast → the linga on its round pitha, gold walls; `1 OF 12 · SOMNATH`; then REAL PHOTO · 1960 (public domain) for 2 s |
| 14.0–20.2 | MALLIKARJUNA is small and low, under a five-headed NAGA… and at set hours, you may TOUCH it. | hop to Srisailam → the low wide dome, the gold five-hooded naga, a garland; a hand reaches in to touch; `2 OF 12` |
| 20.2–28.6 | MAHAKAL sits deep UNDERGROUND, and faces SOUTH. So much water was poured on it, it was wearing AWAY… the SUPREME COURT stepped in. | hop to Ujjain → down the lamp-lit steps to the great dark linga, the silver kalash dripping; `3 OF 12 · DAKSHINAMUKHI · FACES SOUTH`; `SUPREME COURT · 2017 · RO WATER ONLY` |
| 28.6–36.4 | OMKARESHWAR isn't carved at all: a round stone in a pool of water… set to one SIDE, so you can't see it from the DOOR. | hop to the Narmada island → the uncarved stone in its silver-ringed water cell under the hood; then a plan from above: the door's axis drawn, the cell off it; quote card NIMAR GAZETTEER · 1908 |
| 36.4–43.2 | KEDARNATH isn't a linga shape at all. It's a ROCK, with three sides… worshipped as the BACK of Shiva, as a BUFFALO. | hop to the Himalaya, snow → the grey rock in its square gold enclosure, seated priests for scale; `5 OF 12`; tag LEGEND · SHIVA PURANA |
| 43.2–49.2 | At BHIMASHANKAR you step DOWN into the sanctum… and the linga barely rises from its silver base. | hop to the Sahyadri forest → the camera steps down; from above, the silver sunburst pitha, the low dome, the silver snake in the spout; `6 OF 12` |
| 49.2–56.0 | KASHI VISHWANATH: "a plain conical stone, set on end," in a square silver basin sunk in the floor. | hop to Varanasi → the small black cone in its sunken square basin, water poured on it, gold walls; quote card SHERRING · 1868; REAL PHOTO (PMO, GODL) 2 s |
| 56.0–64.4 | Remember the one you couldn't see? TRIMBAKESHWAR. No linga stands here. Just a HOLLOW… and inside it, under the water: BRAHMA, VISHNU and SHIVA. | hop to Nashik → the hook's shot again, now wider: the keyhole pitha flush with the floor, a priest's copper pot pouring into the hollow; the light dips under the water, three tiny forms glint; `8 OF 12` |
| 64.4–68.6 | And number nine… is BROKEN. Follow, so you see all twelve. | the map: the pillar at Deoghar pulses; FOLLOW pill |
| 68.6–78.0 | In 1910, a British gazetteer MEASURED it: six inches wide, four inches high… its top broken off. Legend says RAVANA did it. | Deoghar → the low stub in its long keyhole pitha on the floor; measurement lines drawn on (6 IN / 4 IN); quote card O'MALLEY · 1910; REAL PAINTING · c. 1870 (Shiva Lal), the same pitha 150 years ago; tags LEGEND and ALSO CLAIMED: PARLI VAIJNATH |
| 78.0–83.8 | NAGESHWAR, lord of the NAGAS: a silver snake coils around it. | hop to Dwarka → the brown egg linga in its silver cup, the snake coiled, the hood on its stand, the chequered floor; `10 OF 12`; ALSO CLAIMED: AUNDHA · JAGESHWAR |
| 83.8–93.0 | RAMESWARAM has TWO. One made by RAM, of earth. One brought by HANUMAN from Kailash… and worshipped FIRST. No camera is allowed in here. | hop to the island tip → the sanctum in lamp-light: two soft silhouettes, gold glints only, the lamp passing between them; NO CAMERA ALLOWED IN HERE |
| 93.0–99.0 | And the last, GRISHNESHWAR: to stand before it, men take off their SHIRTS. | hop to Verul → the short black linga on its wide stepped base laid in the wet floor, the brass railing; `12 OF 12`; tag LOCAL TRADITION |
| 99.0–104.4 | Twelve lingas. Not one alike. How many have YOU seen? Comment your number. | the camera pulls up: the twelve pillars and the gold trail joining them; big `? / 12` |
| 104.4–111.0 | — | the end card: the 9 covers, "9 BOOKS · ₹999 ONLY", "SALE LIVE · TILL NEW YEAR", rishikatha.com, Follow @therishikatha (ad 149's card) |

## Facts used
| claim | source |
|---|---|
| The twelve and their order (N OF 12) | Shiva Purana, Kotirudra Samhita 1 (as in the series, `JL`) |
| Somnath: a tall black linga on a round pitha; the sanctum walls in gold | "Somnath Jyothirlingam in 1960" (Commons, public domain); PMO photos, 2 Mar 2025 (GODL-India) |
| Mallikarjuna: small, low, under a five-headed naga; touch darshan at set hours | owner's reference photo; temple practice (sparsha darshan), Srisailam Devasthanam |
| Mahakal: the sanctum is below ground; it faces south (Dakshinamurti) | Wikipedia, "Mahakaleshwar Jyotirlinga" ("The idol of Mahakaleshwar is Dakshinamurti, meaning it faces south") |
| Mahakal: the linga was eroding; the Supreme Court allowed only RO water for the abhishek | Supreme Court of India, Sarika v. Mahakaleshwar Mandir Committee, order of Oct 2017 and judgment of 2 May 2018 |
| Omkareshwar: an uncarved roundish stone in a cell of water, placed to one side so it can't be seen from the door | Nimar District Gazetteer (1908), p. 242; Wikipedia; Ms Sarah Welch's CC0 photo |
| Kedarnath: a natural three-sided rock | Wikipedia ("three-sided lingam"); owner's references and confirmation |
| Kedarnath: Shiva as a buffalo, his hinder parts left on the surface | Atkinson, *Himalayan Districts* III (1886), p. 557; Shiva Purana, Kotirudra 19 (buffalo, as in ad 141) |
| Bhimashankar: the sanctum is lower than the hall; the linga at its centre | Wikipedia, "Bhimashankar Temple"; owner's reference |
| Kashi: "a plain conical stone set on end"; a sunken silver basin; gold-plated walls | Sherring, *The Sacred City of the Hindus* (1868), p. 47; PMO photos 2024 and 2026 (GODL); Wikipedia (gold, 2022) |
| Trimbak: no raised linga, a hollow; Brahma, Vishnu and Shiva within it; water in it | Wikipedia ("three faces embodying Brahma, Vishnu and Shiva"; erosion from water); Art of Living ("within the hollow space"); owner's references and confirmation. **Sources differ on three faces vs three small lingas: the VO says only "Brahma, Vishnu and Shiva" inside, not which.** |
| Baidyanath: 6 in wide, projects 4 in, the top broken; attributed in Hindu legend to Ravana | O'Malley, *Santal Parganas District Gazetteer* (1910), p. 255–6 (after R. L. Mitra, JASB 1883) |
| Baidyanath: the keyhole pitha on the floor c. 1870 | Shiva Lal, "Priests conducting worship inside the Baijnath temple", c. 1870 (Commons, public domain) |
| Vaidyanath is also claimed by Parli; Nageshwar by Aundha and Jageshwar | Wikipedia, "Jyotirlinga" (disputed locations) |
| Nageshwar: a silver snake coiled round the linga | owner's two references (agree) |
| Rameswaram: two lingas; Ramalingam made by Rama (of sand, by tradition), Vishwalingam brought by Hanuman from Kailash and worshipped first | Wikipedia, "Ramanathaswamy Temple"; Tamil Nadu Tourism; Kotirudra 31 (Rama makes an earthen, parthiva, linga) |
| Rameswaram: photography is barred in the sanctum | temple rule (Tamil Nadu Tourism); hence no picture of it exists for us |
| Grishneshwar: men go bare-chested to enter the sanctum | Wikipedia, "Grishneshwar Temple" ("the local Hindu tradition demands…"), tagged LOCAL TRADITION |

**Not claimed:** any heights or sizes except Baidyanath's (Kashi's "60 cm" conflicts with the photos); "the only one
that faces south" (Nageshwar's is said to face south too); the Peshwa's hollow-stone wager; the Baidyanath legend's Varuna
episode (ad 17's lesson: only "legend says Ravana did it"); "bull's hump" (it's a buffalo); Nageshwar facing south; which
claimant is the "real" Vaidyanath or Nageshwar (a tag, no verdict); the "Rameshwaram" photo the owner found (probably
another temple: see LINGAS_RESEARCH.md). **Pictures, not claims:** the sanctums' exact layout, lamps and dress on the
day, the three glints under Trimbak's water, the silhouettes at Rameswaram, the compass at Mahakal.

## Checks (Jyotirlinga checks, before the full render)
1. `N OF 12` = Kotirudra 1 place on every label, the ask and the cover.
2. No boons in this reel; legends are tagged LEGEND, a tradition LOCAL TRADITION.
3. Nothing splits; Baidyanath's break is shown as it is, never as an event on screen.
4. Each linga's difference reads at a glance: one subject, held ≥ 2 s, its tag on screen.
5. Real pictures: three (Somnath, Kashi, Baidyanath), credited. The other eight are reconstructions, tagged
   `3D MODEL`.
Plus: frame 0 finished (`--stills=0`), captions in y 420–1500, 2-line captions ≥ 3.5 s.

## For the owner
1. **Engine:** three.js 3D for all of it (the series' look; the India map lives there; quick to iterate) is the
   recommendation. Blender would make the twelve sanctums look richer (lamp light, haze) but costs ~1 h a render and needs
   the map composited from three.js.
2. **Card:** ad 149's ₹999 card if it posts by 31 Dec; ask after that.
3. **Posting:** standalone, not "Episode N", so it doesn't carry the series' weak numbers.
