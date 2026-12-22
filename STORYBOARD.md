# Ramayan in objects · "The RAMAYAN. Without a single person." (planned 23 Dec 2026)

Eight objects tell the whole Ramayan. Each one turns into the next on a matched shape. No voiceover, no faces. Blender macro shots, 9:16,
music + SFX. Idea from the owner's reference (x_india_progression.mp4: Indian objects, each match-cut into the next, the first one back at the end).
STATUS: storyboard only, NOTHING RENDERED beyond the 8 s test of shot 6 (owner, 23 Dec: "looks so good"). Owner starts in the morning.
Test files: `blender/ringtest.py`, `blender/ringfire_sim.py`, `tools/ringtest_sfx.py`, `tools/ringtest_comp.sh` → `out/ringtest/ring_to_lanka_test.mp4`.

## The shape
- **The promise:** frame 0 says there is no person in it. **The payoff:** in the last shot someone arrives. Two feet step into the padukas: "Until he came home."
- **The padukas return** (shots 2 and 8), like the lattu in the reference.
- **All six kandas pass in order.** A small label marks each one: BALA · AYODHYA · ARANYA · KISHKINDHA · SUNDARA · YUDDHA. No other text.

## Shots (59 s + a 4 s card)
| # | time | kanda | the object | what we see | turns into the next by |
|---|---|---|---|---|---|
| 1 | 0–7 | BALA | **Shiva's bow** | Frame 0: the huge bow already bent, its string drawn, garlands and sandalwood paste on it, dust in one shaft of light. Hook text up. The string creaks. Silence. It breaks in the MIDDLE, like thunder. Slow splinters; the garland tears | one white flower falls out of the dust, and keeps falling |
| 2 | 7–13.5 | AYODHYA | **The padukas** | The flower lands on wooden padukas edged in gold, alone on a throne, a white canopy above, a chowrie sweeping past. The light crosses the room again and again: years. The flower dries | push in on the round gold knob; it becomes a round silver spot |
| 3 | 13.5–20 | ARANYA | **The golden deer** | Never the whole animal: a golden flank with hundreds of silver dots, a blue hoof on a leaf, a gem-tipped horn, an ear that flicks. It hears something. It bolts: streaks of gold | the deer goes, its silver spots stay in the air and become stars |
| 4 | 20–26 | ARANYA | **Sita's jewels** | The stars are jewels, falling through cloud. A huge shadow passes. A gold silk cloth tumbles by. Last, one anklet, turning, flashing like a ring of lightning | the anklet hits rock and rolls away on its rim |
| 5 | 26–32.5 | KISHKINDHA | **The anklet** | It rolls through mountain grass, wobbles, rings, lies still. A single drop falls on it: a tear. We never see whose | the drop shakes it; the circle tips up and is now a gold ring, falling |
| 6 | 32.5–41 | SUNDARA | **Ram's ring, then fire** | THE TEST: the ring falls on ashoka leaves, "राम" reads, the camera looks through it, its inside glows; cut to the burning loop of rag; focus pulls to golden Lanka; we fly through as it burns | one ember drifts down, into the dark sea |
| 7 | 41–49.5 | YUDDHA | **The bridge** | The ember hisses out. A beat of black water. Then a boulder smashes in. Another. Trees still in flower. The camera climbs and climbs: a straight line across the whole ocean, like the parting in hair | the line fills with petals; it is a road |
| 8 | 49.5–59 | YUDDHA | **The padukas again** | Sunrise. A royal road strewn with flowers of five colours, flags. The padukas are set down on the petals. Stillness. Two feet step in. Text: "Until he came home." | hold; card |
| | 59–63 | | card | follow first, then the current book offer (New Year sale, 9 books ₹999, only till 31 Dec: ask after that) | |

## Facts used (Valmiki Ramayana, valmikiramayan.net, Sanskrit and translation read 23 Dec 2026; numbers are that edition's)
- **Bow:** Bala 67.2 with sandalwood paste and garlands (गन्धमाल्यानुलेपितम्); 67.17 broken in the middle (तद् बभञ्ज धनुर्मध्ये); 67.18 a sound like thunder, the earth shook.
- **Padukas:** Ayodhya 112.21 adorned with gold (पादुके हेमभूषिते), wooden; 115.16 and 115.25 the royal canopy and chowrie over them; 115.24 Bharata lives in NANDIGRAMA, not
  Ayodhya, with the padukas on the throne.
- **Deer:** Aranya 42.15 gem-tipped horns; 42.17 hooves like vaidurya; 42.18 a tail like a rainbow; 42.22 hundreds of SILVER dots (रौप्यैर्बिन्दुशतैः).
- **Jewels:** Aranya 52.29 the anklet slips from her foot like a ring of lightning (विद्युन्मण्डलसंकाशम्); 52.32 her ornaments fall like stars from the sky;
  54.2 the gold silk upper cloth and jewels dropped among the vanaras.
- **Anklet and tear:** Kishkindha 6.16 Ram's tears over the jewels; 6.22 Lakshman knows only the anklets (नूपुरे त्वभिजानामि).
- **Ring:** Kishkindha 44.12 engraved with Ram's name (स्वनामाङ्कोपशोभितम्); Sundara 36.2 the same, as Hanuman GIVES it to Sita.
  The FALLING ring is Tulsidas: Ramcharitmanas, Sundar Kand, soratha 12: दीन्हि मुद्रिका डारि तब, जनु असोक अंगार, "as if the ashoka tree had given a burning EMBER"
  (then राम नाम अंकित अति सुंदर). Our ring-to-fire cut is that simile.
- **Fire:** Sundara 53.6 old cotton rags round the tail; 53.8 oil and fire; 53.15 he wants to see Lanka at NIGHT'S END (निशाक्षये), having not seen it well by night;
  54.23 the golden windows shatter; 54.32 the fire, with the wind, touches the sky.
- **Bridge:** Yuddha 22.54–55 and 22.64 trees in flower and rocks; 22.65 the roar as they fall; 22.70 done on the fifth day; 22.78 like a parting line in the ocean
  (सीमन्त इव सागरे; the site misprints its number as 2-22-78).
- **Return:** Yuddha 127.7–9 the ground strewn with flowers, streets lined with flags, five colours; 127.52 Bharata himself puts the padukas on Ram's feet.

## Changes the sources forced
1. **No full moon over burning Lanka** (it is in the test): Valmiki has it at night's end. Use daybreak: a low red sun through smoke, a deep blue sky still above.
2. **No lamps on the road to Ayodhya:** this chapter has flowers and flags. The lamps in the first pitch are out.
3. **The deer's spots are silver**, not gold. **The throne is in Nandigrama.**
4. **No "राम" written on the bridge stones:** not in this chapter.

## Ours, not the text's
Every transition; the flower that falls from the bow and dries on the padukas; the tear landing on the anklet; the ember that meets the sea; the shadow over the clouds.
Caption: say the ring falls as Tulsidas tells it, and the rest follows Valmiki.

## Owner to decide (my pick first)
1. **The ending:** real feet for ~2 s, from behind the heels, soft focus (the only person, and the payoff). Or only their shadow falling over the padukas (safer: feet are hard for us).
2. **The ring:** keep it falling, as Tulsidas has it, credited in the caption. Or lay it down gently, closer to Valmiki, where Hanuman hands it over.
3. **Kanda labels:** small and on. Or no text at all between the hook and the end.

## Look (from the test)
- Macro world built big (ring 1 unit wide), 50 mm, very shallow focus; gold with fine scratches and beading; a cool key, a warm light that grows inside the shot.
- Every cut on a shape in the same place and size. A focus pull through the object into the next world.
- Fire: Mantaflow on black, laid on as additive cards. Flames near the camera go in a separate unblurred pass (EEVEE blurs a transparent card by what is behind it);
  that pass must contain nothing but the flames.
- To fix from the test: Lanka's towers too alike and all one orange (needs dark quarters, bigger fires, heavier smoke); front leaves look plastic (tears, dew, dirt);
  near flames streaky (try resolution 150: 176 was still baking after ~5 min beside the renders); spiky bokeh at the frame edges; the test was rendered at 75% and scaled up.

## Build list
| shot | have | to make |
|---|---|---|
| 1 | dust, haze shaft (`mats.haze_mat`), `virabhadra` weapon helpers | bow, string, garland, a clean break, splinters |
| 2 | `rk/temple`, `rk/lamps`, brass and wood | padukas (used twice: make them first), throne, canopy, chowrie |
| 3 | leaves and flowers from the test | short gold fur, silver dots, hoof, horn tip, ear |
| 4 | `rk/storm` sky | jewels, falling silk, anklet |
| 5 | leaves, `rk/yagna` Kailash rock | mountain grass, the drop |
| 6 | the test | Lanka v2, daybreak, smoke, flames |
| 7 | `storm.Ocean` | splashes (the hardest: sim or cut on the impact), boulders, flowering trees, the bridge from above |
| 8 | padukas from shot 2; `rk/people.py` (the feet of ad 156) | the petal road, flags, sunrise |

## Order of work
1. Owner's three decisions. 2. Padukas and anklet (they carry the most shots). 3. Small stills of all eight shots, one sheet, for the owner's approval BEFORE any render.
4. Lanka v2 and the fire. 5. Transitions as short low-res clips. 6. Score and SFX. 7. Full render, cover, captions.
Render cost: the test ran 192 plates in ~4 min at 75% size. The reel's 59 s is ~1,416 plates: ~30 min at 75%, roughly an hour at full size (estimate).

## Sound
No voice, so sound carries it. One bansuri or veena phrase that returns with the padukas; a tanpura under it. Each object has its own sound, and each cut lands on one:
the creak and CRACK, a chowrie's swish, a hoof and silence, tiny bells falling, the anklet's ring slowing down, the ring's clink, the fire's breath, the hiss, the boulder, then almost nothing
for the last step. Real silence just before the bow breaks and just before the feet arrive.

## Caption seed
"Can you tell the whole Ramayan without showing a single person?" Ask: "Which object gave you goosebumps?" Pinned comment: the eight objects with their kandas.
