# Ad 110 · "The mountain IS the fire" (Karthigai Deepam at Arunachala)

3D style + VO (girish_en_devotional, pace 1.28) + Lyria score (take 4, offset 1.55 s, ducked under the voice) + SFX.
74.6 s, 9:16. Built 24 Nov 2026, the day of Karthigai Deepam (Maha Deepam lit at ~6 PM; it burns ~11 days, so the
"RIGHT NOW" hook stays true for any post made before ~4 Dec).
Files: `src/scenes/deepam.js` (shots), `deepam_sets.js` (the world), `deepam_props.js` (2D layer), `deepam_tl.js`,
`deepam_vo.js` (from `tools/deepam_vo.json`), `deepam_cover.js`, `deepam_lab.js` (look tests, `lab.html`),
`tools/deepam_sfx.mjs`, `tools/deepam_score.txt`, `src/data/aruna_dem.js` + `arunafar_dem.js` (real SRTM heights).

## The world
- **Arunachala from real ground:** `tools/terrain.mjs --name=aruna --bbox=78.995,12.185,79.115,12.285 --z=14 --res=.00012`
  (13 m grid, summit 794 m at 79.0575 E, 12.2413 N) and `--name=arunafar --bbox=78.62,11.93,79.50,12.54 --z=11 --res=.0016`
  (the plain ~45 km round). Metres, origin at the summit. One terrain shader: plain fields, granite and scrub on the hill,
  molten cracks (`crack`), the whole hill red-hot (`heat`), the hill rising out of the plain (`rise`), all limited to ~4 km
  round the hill.
- Sky dome shader (dusk / blue / night / dawn / void with a nebula), the full moon with Krittika (the Pleiades) beside it.
- The Arunachaleswarar temple (approximate layout: three walls, nine gopurams with the 66 m east Rajagopuram, the vimana,
  the flagstaff, festival lights on every tier, floodlights), the town's streets, the girivalam road found from the
  terrain and packed with lamps, villages to 45 km.
- The summit: a copper cauldron, flame sprites, a light on the rocks, smoke, sparks, a beacon visible from 35 km.
- The legend: an endless pillar of fire (shader cylinder), Brahma's gold light and Vishnu's blue one, a glowing boar
  and swan drawn in 2D on sprites.

## Shots (times follow the voice)
| t | VO | picture |
|---|---|---|
| 0–3.2 | RIGHT NOW, a FIRE is burning on top of this MOUNTAIN. | Frame 0 finished: blue hour, the hill and its flame, the gopurams and the town's lamps; slow push |
| 3.2–5.4 | LAKHS are looking up at it, | street level among the lamps, tilting up to the flame |
| 5.4–7.0 | from 35 KM away. | a pull-back to 100+ km up; a gold ring draws on at 35 km |
| 7.0–12.3 | But the PURANAS say the fire isn't ON the mountain. The mountain IS the fire. | dive back to the hill; on IS a boom and molten cracks light the whole hill (source line: Skanda Purana · Arunachala Mahatmya) |
| 12.3–16.3 | Long ago, BRAHMA and VISHNU fought: WHO is the greatest? | the void: a gold light and a blue light, lightning between them, name labels |
| 16.3–21.0 | Between them, a PILLAR OF FIRE split the sky. NO beginning. NO end. | the eruption (flash, shake), tilt down into the abyss, then up into infinity |
| 21.0–26.0 | Vishnu became a BOAR and dug down. Brahma became a SWAN and flew up. | the blue light becomes a boar diving (speed streaks); the gold light a swan climbing through clouds |
| 26.0–28.6 | For ages. NEITHER found the end. | 60 km out: the pillar a thread, a blue spark far below, a gold one far above, fading |
| 28.6–32.3 | It was too bright to bear. They begged SHIVA: COOL DOWN. | the pillar burns white over the two small lights; on COOL the roar sinks |
| 32.3–35.2 | And the fire became ARUNACHALA, the RED mountain. | the pillar sinks into a red-hot hill rising from the plain; it cools into rock at a red dawn; title அருணாசலம் |
| 35.2–42.0 | But Shiva said: once a year, in the Tamil month KARTHIGAI, on KRITTIKA night, this fire will SHOW ITSELF again. | night: the moonlit hill, the full moon and the Pleiades (KRITTIKA label), title கார்த்திகை; faint fire in the cracks (source: Uttarardha 16.37) |
| 42.0–47.7 | So every year, at 6 PM, the temple below raises its lamp, and the SUMMIT answers. | 6:00 PM title; inside the temple, a lamp flares by the flagstaff; the camera cranes up to the summit and it ignites (flash, crowd cheer, conch) |
| 47.7–52.2 | TONNES of ghee. A KILOMETRE of cloth for a wick. It burns 11 DAYS. | the cauldron and the flame close, the plain behind; three number titles |
| 52.2–56.7 | And lakhs shout: ANNAMALAIYARUKKU AROHARA! | a pull-back from the flame over the hill, the girivalam ring and the town; the crowd lights swell; Tamil title |
| 56.7–61.6 | The Purana says: just SEEING this mountain, even REMEMBERING it, sets you FREE. | a slow orbit under the moon (source: Uttarardha 16.26) |
| 61.6–68.1 | You just saw it. SEND this to someone who can't be there, and type ARUNACHALA SHIVA. | back to the opening frame, widening; title அருணாசல சிவ |
| 68.1–74.6 | — | the RK card: Navadurga Set out now, link in bio (no price) |

## Facts used
Skanda Purana, Maheshvara Khanda, Arunachala Mahatmya (Motilal Banarsidass / G. V. Tagare translation, read on wisdomlib;
chapter numbers as wisdomlib numbers them: Purvardha 1–2, Uttarardha 9–21):
- Brahma and Vishnu quarrel over who is supreme; Shiva rises between them as a column of fire "that had neither the
  beginning nor the end" (Purvardha 1.15, 1.31–32; Uttarardha 9.1–12).
- Vishnu becomes a boar and searches below "many crores of years"; Brahma becomes a swan and flies up; neither finds its
  end (Purvardha 1.38–43, 1.53–55; Uttarardha 11).
- They ask Shiva to "withhold and withdraw your refulgence, and become an immobile Linga with the name Arunachala"
  (Purvardha 2.31; 2.50); "this brilliance is unbearable… let its refulgence be like that of an ordinary mountain"
  (Uttarardha 16.35–36). Arunachala = the red mountain (aruna, red; the hill is "completely red in colour", U 18.22).
- It shows its brilliance "once every year in the month of Karttika at the close of the day of the constellation
  Krittika" (Uttarardha 16.37). Karthigai is the Tamil month matching Karttika; Krittika is the Pleiades.
- "This Arunadri is Analadri (a mountain of fire) itself lying concealed" (U 20.21): the reel's "the mountain IS the fire".
- "Let men have salvation by means of the vision (of this place) from afar or by means of recollection" (U 16.26): the
  payoff line ("just seeing… even remembering it, sets you free").
Today (news reports; figures vary by year, so the reel rounds them):
- Karthigai Deepam 2026 is on 24 Nov; the Bharani Deepam is lit in the temple at ~4 AM, the Maha Deepam on the summit at
  ~6 PM, as the temple shows its lamps (DT Next, The Hindu, temple guides).
- Visible ~35 km away (DT Next, Deccan Chronicle); burns ~11 days (ThePrint 2025); ghee in tonnes (3.5 t supplied by
  Aavin in 2024; 3,500–4,500 kg reported); a cloth wick of 1,000–1,500 m (DT Next; ThePrint 2025: 1,500 m); lakhs of
  devotees (20+ lakh reported). The chant is "Annamalaiyarukku Arohara".
Kept out: the ketaki-flower lie (Shiva Purana; not in the chapters checked here), Parvati's penance and Ardhanarishvara
(U 18–21; a strong second reel), exact ghee/wick figures, the hill's age.

## Notes
- The temple's layout is approximate (wall sizes, the inner gopurams); its place and the Rajagopuram's height are real.
- Lyria takes 1–3 drifted (82.7 s, 122 s, 128 s); take 4 (77.7 s) fits when started 1.55 s in: its hush lands on the
  promise and its hits on SHOW ITSELF and the ignition.
