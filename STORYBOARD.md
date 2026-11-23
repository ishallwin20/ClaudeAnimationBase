# Kanha vs Radha #6: The flute (It's not YOU… it's the FLUTE!)

Cel style (CEL_GUIDE.md), the sixth episode of the series in RADHA_KANHA_SERIES.md. 25.2 s, 1080 × 1920, one fixed frame:
chibi Kanha and Radha and a little calf on a plain cream ground, handwritten lines (Kalam) in the speaker's colour at the
top of the safe band, no voice, a babble SFX track with a synthesized bansuri (`tools/kvr6_sfx.mjs`). Lines stay up
3.2–3.4 s.

The hook is the most famous Krishna picture there is, the flute and the spellbound calf (the Ep 3 lesson: open on an
iconic lila image + a brag). The joke: the calf melts for the flute, whoever plays it, even Radha's PWEEEP. Radha wins in
the middle; he charms his way back at the end and she melts too. The ending reads without the caption: he plays, and
Radha has heart eyes like the calf.

| time | line (who) | Kanha | Radha | calf / other |
|---|---|---|---|---|
| 0–3.6 | "Every calf in Vraja / melts for MY flute!" (Kanha) | playing the flute, eyes shut, swaying; notes drift off the flute | deadpan; 1.6 an eye roll | spellbound beside him: heart eyes, ears up "like cups" (10.21.13), hearts. Frame 0 is the finished picture with both lines up |
| 3.5–4.0 | | lowers the flute, holds it up with a wink | | sparkly eyes, ears down |
| 4.0–7.3 | "Ooh! / Can I try it?" (Radha) | smug; 6.35 hands it over, hands on hips | sparkle eyes, hands folded, a hop; 6.35 takes it, 7.05 to her lips | |
| 7.5–8.1 | **PWEEEP!** | winces (squeezed eyes, sweat, a hop) | blows, cheeks puffed | ears pop up, "!" |
| 8.05–9.6 | | 8.3 wide eyes; 9.3 "?!" | 8.6 lowers the flute, surprised | heart eyes, trots across behind Kanha to Radha (hooves, bell) and nuzzles her |
| 9.8–13.2 | "Hey!! / That was TERRIBLE!" (Kanha) | points, wailing | giggles with the calf | 10.4 a flat look back at him, then nuzzles again |
| 13.4–16.7 | "It's not YOU… / it's the FLUTE!" (Radha) | pouts, frowns | a wink, flute held up, smug | heart eyes |
| 16.8 | | "!" | hides the flute behind her back (the tassel peeks out) | "where did it go?" |
| 17.0–20.3 | "Radhe… / please?" (Kanha) | puppy eyes, wobbly lip, folded hands, a tear | smug; 19.5 melts (sparkle eyes, "aww") | puppy eyes too |
| 19.95–20.5 | | takes it back | hands it back | |
| 20.55–25.2 | "…fine. / It's YOU." (Radha, from 21.4) | plays again; 23.2 a wink at her | 21.0 heart eyes, fists at her cheeks, swaying, hearts | heart eyes, ears up |

No end card (the last frame, Kanha playing to a spellbound calf, cuts straight back to frame 0). Watermark @therishikatha
under the feet; the ask is in the caption and the pinned comment.

## Facts used

- Bhagavata Purana 10.21 (the Venu Gita): Krishna enters Vrindavan with the cowherds and cattle, playing his flute
  (10.21.2–5). 10.21.13: the cows drink the flute's song with their ears raised like cups, and the calves stand still,
  milk in their mouths, taking Govinda into their hearts with tear-filled eyes. The calf's frozen stare, its ears popping
  up and its heart eyes are this.
- Bhagavata Purana 10.21.9: the gopis ask what good deeds this flute did, that it gets to drink the nectar of
  Damodara's lips, which belongs to them. The gopis' envy of the flute is in the text; for the caption.
- Radha hiding Krishna's flute (bansi chori) is Braj tradition (Braj padas and raslila), not the Bhagavata. The caption
  says so.
- Radha (as in #1–#5): Brahmavaivarta Purana, Garga Samhita, the Gita Govinda; not named in the Bhagavata.
- What the reel invents (performance only, no plot claim): Radha asking to try it, her PWEEEP, the calf following the
  flute to her, "It's not YOU… it's the FLUTE!", "…fine. It's YOU." The bickering claims no plot fact.

## Files

`src/scenes/kvr_flute.js` (the scene), `src/scenes/kvr_flute_cover.js` + `cover.html` (the cover), `tools/kvr6_sfx.mjs`
→ `assets/kvr6_sfx.wav`, `src/config.js`, `studio.html`. The cast is `src/cel_vraj.js` on main (new for this episode:
`celCalf` a little calf with a bell, ears that perk up and a trot; the flute played (`flute: 'play'`), held
(`celFlute`) or gone (`flute: 'none'`); `celNote` music notes; 'heart' eyes). Deliverables: `out/kvr6_flute_out/`
(kvr6_flute.mp4, cover.png, captions.txt).
