# "FIRST TIME?" Kumbhakarna and the tongue slip (ad 123 · Painted · LESSONS FROM LEGEND: Kumbhakarna)

Idea by **Shivangi Singh** (a follower). The first of the **LESSONS FROM LEGEND** series (owner, 29 Nov 2026): the orange
series pill with the legend's name under it (`lflTag()`, slip_props.js) sits at the bottom of the safe band from frame 0
and fades out before the panic (10.6 s), and is on the cover. A ~83 s reel in the **Painted** style, Bangers captions, OG-style SFX (a tanpura only
under the flashback and the moral), no voice, the no-price Navadurga card (`hsCard`).

**Logline:** a fat, gold-chained neta has one speech to win the election, and his tongue slips: "I will fill every
POCKET… POTHOLE!" The crowd walks out. Out of thin air the GHOST of Kumbhakarna floats up behind him, bored: "First
time?" and tells him how his own tongue slipped: he did tapas for 10,000 years to ask Brahma for INDRASANA, Indra's
throne; the devas panicked; Saraswati, the goddess of speech, sat on his tongue, and out came NIDRASANA, a bed to sleep
on. "Tathastu." Moral: take a moment, think, then speak. The neta is stunned; Kumbhakarna yawns and fades.

**Why it should travel:** a slip everyone has made (and a neta everyone loves to laugh at), a famous giant as a bored
ghost ("first time?" is a meme line), the INDRA → NIDRA swap shown as two letters hopping places (the shareable beat),
and a confession ask: when did YOUR tongue slip at the worst moment?

**Motif:** the slip. The neta's POCKET/POTHOLE and Kumbhakarna's INDRASANA/NIDRASANA rhyme, and the neta is drawn on
Kumbhakarna's rig (same belly, same head) as his "new-age" double. **Sound motif:** the record scratch at each slip.

## Cast and colours
- The NETA (`neta()`, src/kumbhakarna.js on main): wheat skin, bald with grey side tufts, ear and nose hair, a thick
  moustache, a white kurta and dhoti, a fat gold chain and medallion, rings, a gold watch, a big belly. No party: no
  symbol, no party colours on him; the rally has only tricolour bunting.
- KUMBHAKARNA (`kumbhakarna()`): deep bronze, a tall gold mukut, kundals, a huge curling moustache, small tusks, a
  maroon sash, an ochre dhoti, heavy BORED lids. As a ghost: cold blue, a mist tail, see-through (`ghostLayer()`).
- BRAHMA (`brahma()`, ramayan.js), INDRA (`indra()` on a gold throne), SARASWATI (`saraswati()`, new on main: white
  saree, veena, book and mala).
- The crowd: simple painted villagers with flags (props).

World: a dusk rally ground (orange to violet sky, bunting, a stage, loudspeakers); the flashback is warmer and old
(a brown vignette): a forest at dusk with a ring of fire, Brahma's golden sky, Swarga's clouds; back to the empty
ground at blue dusk.

## Timeline (s) (the constants in src/scenes/slip.js; tools/slip_sfx.mjs uses the same times)

| t | shot | caption |
|---|---|---|
| 0–3.2 | **A** the stage at dusk: the neta at the podium, fist up, beaming; crowd heads and flags in the foreground (frame 0 finished) | HE HAD ONE SPEECH / **TO WIN THE ELECTION.** |
| 3.2–8.0 | **B** closer: he grips the mic and booms; at 5.2 he lands the word, fist up, proud | "VOTE FOR ME, AND I WILL FILL… / **EVERY POCKET!"** |
| 8.0–10.6 | **C** reverse: the crowd, flags dropping, deadpan; a cricket; one uncle side-eyes | (none) |
| 10.6–15.0 | **D** the neta panics, sweat, waving hands; a tomato flies in, SPLAT (13.8) | "I MEAN POTHOLES! / **EVERY POTHOLE!!"** |
| 15.0–19.6 | **E** wide: the crowd walks off, boos; he's on his knees, hands joined, begging | HE BEGGED. THEY LEFT. / "IT WAS ONE WORD!!" |
| 19.6–24.4 | **F** the empty ground, blue dusk, chairs knocked over; mist swirls behind him and Kumbhakarna's ghost fades in, bored, arms folded; he scoffs; the neta turns and jumps | **"FIRST TIME?"** |
| 24.4–31.0 | **G** close on the ghost: a yawn; then he leans in | **KUMBHAKARNA.** · small: RAVANA'S BROTHER · then MY TONGUE SLIPPED TOO. / **IT COST ME A THRONE.** |
| 31.0–35.4 | **H** flashback (brush wipe, brown vignette): the young giant in tapas in a ring of fire | I DID TAPAS FOR / **10,000 YEARS.** |
| 35.4–39.8 | **I** Brahma descends on his lotus in a golden sky, hand raised | BRAHMA HIMSELF CAME: / **"ASK FOR ANY BOON."** |
| 39.8–44.6 | **J** Kumbhakarna rubs his hands, grins; a thought bubble: a gold throne | I WAS GOING TO ASK FOR / **INDRASANA: INDRA'S THRONE.** |
| 44.6–49.0 | **K** Swarga: Indra on his throne hears it, sweats, hugs the throne | **INDRA AND THE DEVAS PANICKED.** |
| 49.0–54.0 | **L** Saraswati on a cloud smiles and plucks her veena; a gold note shoots down | SO SARASWATI, GODDESS OF SPEECH… / **SAT ON MY TONGUE.** |
| 54.0–60.0 | **M** close on Kumbhakarna: the note zips into his mouth; he booms; the word INDRASANA appears and its I and N hop places: NIDRASANA | I OPENED MY MOUTH TO SAY… · word: INDRASANA → **NIDRASANA** · small: A BED. TO SLEEP ON. |
| 60.0–66.0 | **N** Brahma blesses; a gold bed slides under Kumbhakarna; his lids drop; he topples onto it, snoring | **"TATHASTU!"** · then AND I SLEPT. SIX MONTHS AT A TIME. |
| 66.0–71.0 | **O** back on the empty ground: the ghost leans over the neta, one finger up | SO BEFORE YOU SPEAK… / **TAKE A MOMENT. THINK.** |
| 71.0–75.0 | **P** the neta stunned; the ghost gives one last yawn and fades into mist; the neta blinks, a bulb, he zips his lips | (none) |
| 75.0–79.4 | **Q** the ask: the neta, sheepish, at the mic | WHEN DID YOUR TONGUE SLIP / **AT THE WORST MOMENT?** · small: COMMENT BELOW |
| 79.4–83.0 | `hsCard()`, the no-price Navadurga card; ends on the full card | |

## Facts used
- **Kumbhakarna's tapas and the boon:** Valmiki Ramayana, Uttara Kanda 10: Kumbhakarna performs austerities (fire in
  summer, water in winter) and ten thousand years pass; the devas, afraid of what he would do to the three worlds,
  ask Brahma not to give him a boon; Brahma thinks of Saraswati, who enters Kumbhakarna's mouth; he asks to sleep for
  many years; Brahma says "so be it" (evam astu); Saraswati leaves and he realises the words were not his.
- **Indrasana → Nidrasana:** the popular retelling of the same slip (he meant to ask for Indrasana, Indra's throne,
  and Saraswati's twist made it Nidrasana, a bed for sleep; also Nirdevatvam → Nidravatvam; see e.g. the Wikipedia
  article "Kumbhakarna" and countless katha tellings). It adds the intended words to Valmiki's account and contradicts
  nothing in it; the reel shows the first pair only.
- **"Indra and the devas panicked":** Valmiki has the devas plead with Brahma before the boon (Indra is their king);
  the reel does not claim Indra went to Saraswati himself (the popular version) nor that Brahma did (Valmiki).
- **Six months at a time:** Valmiki, Yuddha Kanda 61 (Vibhishana tells Ram): at Ravana's plea, Brahma fixed it as six
  months asleep and one day awake.
- **"Ravana's brother":** throughout Valmiki.
- "TATHASTU" is the usual way of saying Valmiki's "evam astu" (so be it).

Performance only (no plot claims): the modern neta, his speech and the slip, the crowd and the tomato, the ghost and
"first time?", the bored lids and yawns, the thought bubble, Indra hugging his throne, the note flying into the mouth,
the letters hopping places, the bed sliding in.

## Cover, caption, pinned comment
`src/scenes/slip_cover.js` (`cover.html`): the neta at the mic, wide-eyed, and Kumbhakarna's ghost over his shoulder,
bored; title "FIRST TIME?" (gold) / "KUMBHAKARNA'S TONGUE SLIPPED TOO". The Instagram caption and the pinned comment
are in `out/slip_out/captions.txt`.
