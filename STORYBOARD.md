# ख़ून की गवाह · भाग 2 (Witness in Blood, part 2: पाँच ख़ून, five bloods)

Hindi horror-comedy thriller for **@crimes.lenore** (no Rishi Katha branding), 63 s, 9:16, Blender (EEVEE) under a 2D caption layer.
The narrator is a mosquito. The killer's blood tasted bitter, "like medicine", so she tastes all five of the family. None of them is the killer.
Then she counts the breaths in the room: five people, six breaths. Part 1 is on `reel/khoon-1`.

- Picture: `blender/khoon2.py` (22 small shots) on `rk/khoon.py` (the series' sets and people), `rk/mosquito.py`, `rk/ghar.py`.
  `JOBS=1 tools/khoon2_render.sh plates <shots> '--pct=100 --spp=10'` → `out/khoon2_plates` (24 fps); macros at `--spp=14`. The flashback is made from
  Part 1's plates by `tools/khoon2_flash.sh` (needs `out/khoon1_plates`).
- Captions: `khoon2.html`, `src/scenes/khoon2.js`. Voice: `tools/khoon2_vo.json` (Sarvam simran_hi_latenight). Sound: `tools/khoon2_sfx.mjs` (score cut
  from two Lyria takes by `tools/khoon2_edit.json`; brief in `tools/khoon2_score.txt`). Cover: `khoon2_cover.html`.

## Shots
| s | shot | picture | voice |
|---|---|---|---|
| 0.0 | s01 | a police line-up under five lamps: five people with no faces, and her in front | इन पाँच में से एक... क़ातिल है। |
| 2.4 | s02 | her face, the suspects a blur behind | और मैं... पाँचों का ख़ून पीने वाली हूँ। |
| 5.3 | s03 | inside the racket (Part 1's cliffhanger): the grid sparks white, then dies. "फुस्स…" | पर पहले... रैकेट। |
| 7.6 | s04 | he clicks a dead racket; she sits on the rim | शुक्र है... इस घर में रैकेट कोई चार्ज नहीं करता। |
| 10.9 | s05 | her whole clan poses on the steps; a photograph | खुजा तो पाँचों रहे थे... क्योंकि यहाँ मेरा पूरा ख़ानदान रहता है। |
| 15.0 | s06 | one drop on her needle; she shudders | पर क़ातिल का ख़ून... कड़वा था। दवाई जैसा। |
| 18.4 | s07 | she ties on a checked napkin | तो बस... पाँचों को चखना था। |
| 20.8 | a1 b1 | 1/5: her belly turns whisky gold; hiccups | बड़ा बेटा... व्हिस्की। |
| 23.1 | a2 b2 | 2/5: brown and fizzing; she can't stand still | पोता... ख़ून कम... कोल्ड ड्रिंक ज़्यादा। |
| 26.3 | a3 b3 | 3/5: pink, sugar on the skin, a thread of syrup; she swoons | बुआ जी... इतनी मीठी... कि मुझे शुगर हो जाए। |
| 29.9 | a4 b4 b5 | 4/5: smash zoom, red ... then she nods off | बहू... कड़वा! / नहीं... नींद की गोली। |
| 34.1 | c1 c2 | 5/5: one lamp left; the push-in; the bite | अब बचा... एक। मतलब... यही है। |
| 38.9 | c3 | steam; a deadpan stare | चाय। सिर्फ़... चाय। |
| 41.5 | d1 | the last lamp goes out | पाँचों... बेगुनाह। |
| 43.0 | flash | Part 1: the bite, then the hand, slowing to a halt | तो फिर... वो हाथ किसका था? |
| 45.4 | e1 e2 | a face breathing out in the dark; she feels it | हम मच्छर इंसान को उसकी साँस से ढूँढते हैं। |
| 50.5 | g1 | from the fan: the shroud, five mourners, a glowing breath from each | तो मैंने... साँसें गिनीं। एक... दो... तीन... चार... पाँच... |
| 55.4 | g1 | a silence, then a breath from under the sheet | छह। |
| 57.1 | h1 | the sheet is sucked into an open mouth, and out | भाग तीन तक... साँस रोक के रखना। |

## Clues planted (keep them true in every later part)
From Part 1:
1. The man under the pillow wears **khaki** and has a **whistle on a red cord**. The narrator only ever says "someone".
2. The killer's hand has a **gold ring with a green stone**; the corpse's hand has the **same ring** and a **small red bite**. Nobody remarks on it.
3. The killer has no face and **no hair** in any shot.
4. Five mourners, all with their heads down.

New in Part 2:
5. The killer's blood is **bitter, like medicine**: Dadaji's heart tablets. A **blister strip** lies by the shrouded head in g1 and h1. Nobody remarks on it.
6. **None of the five has a ring.** The flashback stops on the ringed hand as she asks whose it was. (The pinned comment points at this.)
7. The daughter-in-law's bitterness is a **sleeping pill**: she, for one, heard nothing that night. She can use that in Part 5 or 6.
8. She says "six breaths", never whose. Part 3 opens on it.

## Series bible (6 parts)
| | title | ends on |
|---|---|---|
| 1 | ख़ून पिया है | all five scratch; somebody lifts the racket |
| 2 | पाँच ख़ून | she tastes all five: none is the killer. Five people in the room... six breaths |
| 3 | छठी साँस | the sixth breath is the corpse's. Same taste. The corpse slaps at her |
| 4 | टंकी | Dadaji is the killer. She goes to lay her eggs in the roof tank and finds the whistle; the lid opens and the dead man looks in |
| 5 | रैकेट | the corpse hunts her with the racket (it is charged now); little Guddi: "दादाजी... आप तो मर गए थे ना?" |
| 6 | गवाही | she flies into Guddi's clapping hands above the shroud: one red stain, and they lift the sheet. It is the watchman. Coda: a cell, and two hundred daughters made of his blood |

Why: Dadaji needed a body to burn in his place. The watchman was the only person who never swatted her, and nobody asked where he went.

## Facts
Fiction, told as fiction. True: mosquitoes find people largely by the carbon dioxide they breathe out. Played for laughs, not science: tasting whisky, cola,
sugar or a sleeping pill in blood. The real cases saved for the end card of Part 6: police in Fuzhou, China, traced a burglar through the blood of a squashed
mosquito (June 2022, SCMP); human DNA can be typed from a mosquito for about two days (Hiroshige et al., PLOS ONE 2017).
