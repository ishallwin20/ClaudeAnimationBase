# "POV: you're the SMALLEST builder of Ram Setu" (reel/squirrel-setu, planned 23 Dec 2026)

One unbroken run through a squirrel's eyes. We only ever see its forearms. The giants carry mountains; it carries sand; and one person notices.
Blender, 9:16, about 38 s, no voice, music + SFX. Idea from the owner's reference `x_squirrel_viewpoint.mp4` (a 30 s one-take squirrel POV that loops).

STATUS (23 Dec, 22:25): the whole reel is built, 42.8 s. The owner OK'd the look and the loop ending ("looks fine... just keep adding other stuff to make it look fun").

## The shape
- **Promise (frame 0):** the hook over a finished picture, seen from the mouth of a burrow: a giant striding past with a hilltop on his hands.
- **Turn:** everything is loud and huge until a foot nearly lands on you. Then silence, and a hand comes down.
- **Payoff:** three fingers down your back, and in a rock pool you see what they left: three stripes. Every viewer has seen those stripes on a real squirrel.
- **Loop:** you blink, and you are back in the burrow, looking out at the same morning.

## Shots
| # | time | what we see | text on screen | sound | set |
|---|---|---|---|---|---|
| 1 | 0–3 | From inside a burrow under the roots of a palm: a round hole, blazing beach, turquoise sea. Vanaras stride past with hilltops on their hands. Sand trickles down at each step. A quick blink. | POV: you're the SMALLEST builder of RAM SETU | thuds through earth, surf far off | burrow, beach |
| 2 | 3–7 | Out into the light. Running through beach grass and shells; feet land left and right; the bridge begins ahead. | They carry MOUNTAINS. | breath, tiny claws, thuds | beach |
| 3 | 7–12.5 | The water's edge. Into a wave: green light, bubbles. Out, dripping, the coat dark and clumped. The horizon spins twice: rolling in the sand. Two paws held up, crusted with it. | You carry SAND. | plunge, muffled, out again, grit | wave, beach |
| 4 | 12.5–18 | **THE TEST.** Up the bridge between a giant's legs, a leap over a gap with the sea below, a foot slams down in front, a look up at him, the line of mountains going to the horizon. | (none: the ride is the point) | wind, slams, petals | causeway |
| 5 | 18–21 | A crack between two boulders. You shake: the picture shakes, sand flies and runs down into the gap. It fills the width of a thumb. | Shake. Fill one crack. | rattle of sand | causeway close |
| 6 | 21–23.5 | Dip, roll, run, shake, three times over, faster and faster (the same plates at speed). | Again. Again. Again. | the beats become a rhythm | reuse |
| 7 | 23.5–26 | A shadow closes over everything. A sole fills the frame. SLAM beside you. Dust. Your paws over your eyes. | | music cut dead | causeway |
| 8 | 26–33 | Silence. The dust thins. Two bare feet, not furred. A figure against the sun, bow on his shoulder, bends down. An open palm. You climb on; it lifts; the whole bridge lies below you, small as a line. Three fingers come over your head and pass down your back in gold light. | Nobody noticed. (then) RAM did. | one flute | causeway, high view |
| 9 | 33–37 | A rock pool. A squirrel looks back at you. Three pale stripes glow on its back, then settle. | Three fingers. THREE STRIPES. | water, flute | pool, a whole squirrel |
| 10 | 37–38 | Eyelids close. They open in the burrow, on the same morning as frame 0. | | thud | reuse shot 1 |

No end card: it would break the loop. A small @therishikatha stays at the bottom, and the follow line and the books go in the caption. (Owner OK'd, 23 Dec.)

## As built (42.8 s; times in `src/scenes/squirrel_tl.js`)
burrow 0, beach 2.96 (the crab blocks the way, you hop over it, a coconut falls), wave 6.83, under 7.67 (a goggle-eyed fish), roll 9.96, run 12.92 (the test), shake 18.38 (one crack filled and patted; the crab cheers),
AGAIN x3 23.46, sole 26.17, dark 28.46, ram 28.83, high 33.25 (the bridge from above, three fingers), pool 37.63 (the reflection; three stripes light up), back 42.21 (blink, burrow).
Running gag: the crab. Also ours: the coconut, the fish, the butterfly, the gulls.
Make it again: render the shots (`--shot=<name> --frames=0:<end> --part=0/1 --pct=75 --spp=12 --out=out/squ_bl/<name>_plates`), `python3 tools/squirrel_cut.py`, `tools/squirrel_sfx.py` (Blender's Python), then `render.mjs`.

## Facts used (read 23 Dec 2026)
- **The squirrel is NOT in Valmiki.** We left it out of ad 42 and the Ramayan series for that reason. Here it is told as what it is, a southern tradition, tagged on screen and in the caption.
- **Dip, roll, run, and sand into the gaps:** Thondaradippodi Alvar, *Thirumalai* 27 (Tamil, by tradition 8th–9th century). Word by word on divyaprabandham.koyil.org: kuLiththu "immersing in water",
  puraNdittu "(after that) rolling in the sand on the shore", Odi "running"; the monkeys push mountains (malaiyai nUkka). Its commentary says the squirrels went over the stones and shook the sand into
  the gaps, again and again. That page says nothing of stripes or of Ram touching it.
- **The three lines:** the Telugu *Ranganatha Ramayanam* (Gona Budda Reddy, 13th century): Ram blesses it and draws three lines on its back with his fingers, and the scene is not in Valmiki
  (Wikipedia, "Ranganatha Ramayanamu"; the poem itself has NOT been read, so say "the Telugu Ranganatha Ramayanam tells it", no verse number).
- **Bridge:** Valmiki, Yuddha 22: rocks and trees in flower (22.54–64). Same chapter as the Ramayan-in-objects reel.
- On-screen tags: shot 3 "Thirumalai 27 (Tamil)", shot 9 "Ranganatha Ramayanam (Telugu)".

## Ours, not the texts'
The burrow, the leap, the two near misses, the palm lift, the rock pool, the vanaras' cloths and gold anklets. Never show or say that the vanaras mocked or kicked it: popular retellings do, but we have no text for it.

## Look
- 16.5 mm lens, eye 8 cm off the ground, 1 unit = 10 cm, motion blur .34. Morning sun ahead and to one side, so the fur has a bright edge.
- Look up at a giant only from in front, never from between his legs.
- Ram: silhouette against the sun, jata, a plain ochre dhoti and uttariya, no ornaments (exile), kneeling, his hand and feet the only detail. No face.

## Build list
| shot | have | to make |
|---|---|---|
| 4 | everything | full-quality render |
| 5, 7 | causeway, paws, dust | crack close-up, pouring sand, the sole coming down |
| 1, 2, 10 | vanaras, paws, sea | burrow, beach with grass and shells, eyelids |
| 3 | wet and sandy coat | the wave and underwater |
| 8 | feet (CC0), `virabhadra.Body` for an arm | Ram's hand stroking, the high view |
| 9 | fur engine | a whole squirrel, seen only as a reflection |

## Running it
`blender -b --factory-startup -P blender/squirrel.py -- --shot=run --frames=0:5.58 --part=0/2 --out=out/squ_bl/run_plates` (and `--part=1/2` beside it). `--lite` thins the vanaras' fur for previews.
The path prints a clearance check: it must say "lens touches stone at never".

## Learned on the test
- Render with ONE Blender at full fur: two of them filled 8.5 GB of swap and took ~9 s a frame; two `--lite` previews ran at ~1.9 s. Thin the far vanaras' fur before the full render.
- `storm.Ocean` at res 13, 9 x 9 tiles was 2.3 million points, evaluated three times a frame for the blur: res 8, 7 x 7 took a frame from 5.5 s to 2.1 s with the same look.
- Blender keeps a hair object's bounds from its first frame and drops it when it moves away: keep the strands relative to an object that travels (`fur.location`).
- `people.on_frame` knows whole frames only, so what it moves gets no motion blur; use `squirrel.every`.
- Anything the lens can hit (rubble too) must be in `Causeway.h`, or the clearance check passes while the camera goes through a stone.
- To polish: the pale far vanara looks like straw; the far giants' hilltops are a little round.
