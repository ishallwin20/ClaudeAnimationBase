# reel/horse-prayer · "A saint hid a HORSE… inside a PRAYER." (24 Dec 2026)

The owner said: "Make something you'd love to make. You choose. Not from backlog." This is it: a 14th-century prayer that is also a perfect chess puzzle. Blender (EEVEE) + VO (girish_en_devotional) + a chant sung on
the board's own notes + Lyria + SFX, 9:16, 62 s. Main feed.
**The idea:** the viewer watches a second prayer come out of the first, one leap at a time, and then sees where the horse stops.
**The world:** a lamp-lit granite hall at dusk, a gopuram in the door; 32 gold syllables on a polished board; a white porcelain horse with a gold mane. Gold light = the first prayer. Moon light = the second.

Files: `blender/horseprayer.py` (the reel, one function of time), kits `blender/rk/akshara.py`, `blender/rk/horse.py`, `tools/aksharas.py`; `tools/horseprayer_render.sh`, `horseprayer_look.sh`; `tools/horseprayer_vo.json`,
`horseprayer_tune.py` (the notes), `horseprayer_mix.py` (all the sound), `horseprayer_score.txt` (Lyria), `horseprayer_leaf.py` (the palm leaf), `horseprayer_check.mjs` (proves the board); `src/scenes/horseprayer*.js`.

## Script
| s | VO | picture |
|---|---|---|
| 0 | A saint hid a horse… inside a prayer. | in mid-leap over the glowing letters; it lands, light rings out |
| 2.7 | (chant: verse 929) | the letters light one by one in reading order; the whole board, the meaning |
| 9.2 | It's a prayer to the Lord's sandals. It begs: take me to His feet. | the padukas on a lotus seat |
| 13.5 | Now put a chess horse on the first letter. | the horse comes down like a chess piece |
| 16.9 | Two steps. One to the side. | the step lights up; seven slow leaps, a syllable sung on each |
| 23.0 | Wait. It's speaking. That's a second prayer, hidden inside the first. | the horse looks up: the first line of 930 hangs in the air |
| 27.5 | (gallop: the chant, a veena, a mridangam) | 24 leaps in 8 s, low, from above, then the whole hall; verse 930 completes |
| 36.4 | Every square touched. None of them twice. Mathematicians call it the Knight's Tour. Euler studied it in 1759. | from above: the light runs the path again and leaves the numbers 1–32 |
| 44.3 | Vedanta Desika had already prayed with it, 400 years before. | a palm leaf in Grantha, a stylus, a toy horse by the lamp |
| 48.3 | But look where the horse stopped. The prayer said, take me to Him. And the last square is inside His name. | the 32nd square; रं ग रा ज blazes |
| 54.6 | (silence) | behind the horse stand the padukas: it bows. रंगराजपदं नय |
| 57.2 | Save this. And trace it with your finger. | the solution board, held to the end |

## The board (`node tools/horseprayer_check.mjs`)
Rows: स्थि रा ग सां स दा रा ध्या / वि ह ता क त ता म ता / स त्पा दु के स रा सा मा / रं ग रा ज प द न्न य. Horse: 1 30 9 20 3 24 11 26 / 16 19 2 29 10 27 4 23 / 31 8 17 14 21 6 25 12 / 18 15 32 7 28 13 22 5.

## Facts used (read on 24 Dec 2026)
- **Paduka Sahasram 929 and 930** (ch. 30, Chitra Paddhati): text, the numbered board and Dr. V. N. Vedanta Desikan's translation on SriPedia. 929: "The worst of sinners can worship You and benefit. You ward off all evil happenings…", "Lead me to the
  feet of Lord Ranganatha" (a second translation, same sense). 930: "You diligently keep guard in respect of people who stick to the righteous path…", "You remove the pitiable condition that accrues to sinners." The lines on screen are these, shortened.
- **Vedanta Desika, 1268–1369**, lived and wrote at Srirangam; the work has 1,008 verses on Ranganatha's padukas (Wikipedia: Vedanta Desika, Paduka Sahasra).
- **Knight's Tour**: Euler's study is of 1759; the half-board tour appears in Rudrata's Kavyalankara (5.15, 9th century) before Desika (Wikipedia: Knight's tour).
- **The last square** (32) is the रा of रंगराज in verse 929's last quarter: our own observation, provable from the board.

## Not claimed / to say openly
- That Desika invented the Knight's Tour: the caption names Rudrata. The VO says he "had already prayed with it" before Euler.
- That the last square was put there on purpose: the VO only says where the horse stops; the caption says it is our own find.
- "A thousand verses in one night" is tradition: in the caption only, called tradition.
- The hall is invented (Srirangam's famous rearing-horse pillars are two centuries later than Desika): no caption calls it Srirangam's hall.
- The "SRIRANGAM · 14TH CENTURY" tag is on the padukas' shot: it dates the prayer.

## Credits
Horse Statue 01 by Rico Cilliers, Poly Haven, CC0 (posed and re-glazed). Fonts: Tiro Devanagari Sanskrit, Noto Sans Grantha (OFL). Textures: ambientCG (CC0).
