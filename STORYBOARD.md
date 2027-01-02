# "You are INSIDE the pillar" (reel/narasimha-pillar, planned 2 Jan 2027)

Everything is seen from inside the stone, through the Lord's own eyes. The king asks if God is in this pillar. He is, and he is looking at a small boy.
Blender, 9:16, about 40 s, no voice, SFX + score, loops, no end card. Follow-up to `reel/squirrel-setu` (113k views in 11 h).

STATUS (2 Jan): frame 0 and the hook "You're INSIDE the pillar" approved by the owner; the full reel is built (40.4 s).

## The shape
- **Promise (frame 0):** a crack in dark stone; a huge king with his fist raised; a tiny boy between you and him, calm, hands joined, looking straight at you.
- **Turn:** the fist lands. What wakes up in the dark has claws, and they are yours.
- **Payoff:** the same claws come down on the boy's head, as gently as anything can.
- **Loop:** the eyes close on him; dark stone; the crack opens on the same hall.

## Shots
| # | shot (`--shot=`) | time | what we see | text on screen |
|---|---|---|---|---|
| 1 | `pillar` | 0–4.6 | Inside the stone: the crack, the king with his fist raised, the boy looking straight at us. A heartbeat. | You're INSIDE the pillar. / A king just asked / if GOD is in here. |
| 2 | `yes` | 4.6–8.2 | Closer on Prahlad: two small nods, a growing smile. | The boy had said: / He is everywhere. |
| 3 | `strike` | 8.2–10.8 | The king walks up and drives his fist at us. | So the king / HIT it. |
| 4 | `wake` | 10.8–14 | Gold cracks race round us; the king backs off and looks for the sound; the lamps go out pair by pair. | Nobody could find / where the ROAR / came from. |
| 5 | `grip` | 14–19.1 | We see our own hands: claws, gold cuffs, moon-white hair. They take the edges of the stone and pull it apart in three heaves. | Not a man. / Not a BEAST. |
| 6 | `burst` | 19.1–24.5 | Out, high above the hall; the court runs; the king backs away; the doors slam behind him. | He could not die / indoors or outdoors. |
| 7 | `door` | 24.5–27.6 | Our shadow, maned, four-armed, climbs over him on the doors. Cut to black. | So it ended / at the DOOR. |
| 8 | `dark`, `walk` | 27.6–34.4 | Dead silence, then the gods bowed and hiding, and one small boy walking up through the rubble. | Even the gods / were too afraid / to come near. · The little boy / wasn't. |
| 9 | `bless` | 34.4–39.8 | The clawed hand comes down, stops, the claws slide in, the palm rests on his curls; he shuts his eyes and smiles. | The same hand / that broke the pillar. |
| 10 | `back` | 39.8–40.4 | Our eyes close and open inside the stone (the first .6 s of shot 1): the loop. | |

## Facts used (Bhagavata Purana, translation on vedabase.io, read 2 Jan 2027)
- 7.8.12: the king asks: if he is everywhere, why is he not in this pillar? **Checked 2 Jan:** no verse has the boy say "yes, he is in this pillar" (only the commentary gives his reply), so shot 2 says "The boy had said: He is everywhere": 7.8.17, the Lord appeared to make his servant's words true, that he is in everything.
- 7.3.36: the boon the king asked for: no death inside or outside a residence, by day or night, by man or animal (*nāntar bahir divā naktam ... na narair na mṛgair api*). Shots 5-7.
- 7.8.14: he gets up from the throne, takes his **sword**, and strikes the column with his **fist**.
- 7.8.15-16: a terrible sound from inside the pillar; the gods think their worlds are breaking; nobody in the hall can find its source.
- 7.8.17-18: he comes out of the pillar of the assembly hall, neither man nor lion.
- 7.8.19-22: eyes like molten gold, a shining mane, body hair **white as moonbeams**, many arms, a body that touches the sky. Claws: 7.8.29, 31.
- 7.8.25-29: the king fights with a club; he is laid on the Lord's lap in the **doorway** of the hall and killed with the nails. We do not show it.
- 7.9.1-3: Brahma, Shiva and even Lakshmi will not go near; Brahma sends Prahlad. 7.9.4-5: the **little boy** walks up slowly, bows, and the Lord puts his hand on his head.

## Not in the verses, so never claimed
- **Twilight** is in the commentary on 7.8.29, not in the verse. We may paint a red sky; no caption may say "at dusk, says the Bhagavata".
- **"Five years old"** was not found in these two chapters: say "small boy".
- Ours: the crack (there before the blow, so that we can see), the gold veins, the eye contact, the nod, the closing eyes, the king's crown of spears.

## Look
- Dark slate inside, gold for the Lord, red for the king's hall, the boy's yellow the only soft colour. Lens 27 mm, eye 1.2 m.
- Prahlad: `blender/rk/prahlad.py` (new; sculpted, can smile, blink and turn). King: `King` in `blender/rk/hiranya.py`, on the one-headed `rk/dashanan.py`. The stone and the hall: `blender/rk/pillar_hall.py`.

## Running it
1. `blender -b --factory-startup -P blender/narasimha.py -- --shot=<name> --frames=0:<end> --pct=75 --spp=12 --out=out/nara_bl/<name>_plates` (two Blenders at a time; 2-4 s a frame; `--nomb` in the calm shots: motion blur poses everybody twice and is only seen in `strike`, `wake`, `grip`, `burst`). Stills: `--stills=0,2 --pct=30 --spp=8`.
2. `python3 tools/narasimha_cut.py` (the edit: links the plates, writes the times of the shots), then `python3.13 tools/narasimha_sfx.py` with Blender's Python (sound + the score, `tools/narasimha_score.txt`).
3. `node render.mjs --frames --workers=4`, `node render.mjs --encode --out=out/narasimha_out/narasimha.mp4`; cover: `--page=cover.html`.
