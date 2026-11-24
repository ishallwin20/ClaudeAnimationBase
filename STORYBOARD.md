# Kanha vs Radha #8: Find Kanha ("Which one of you is KANHA?")

Cel style (CEL_GUIDE.md), the eighth episode of the series in RADHA_KANHA_SERIES.md: Brahma-vimohana (Bhagavata 10.13).
23.8 s, 1080 × 1920, one fixed frame: three gopa boys and a calf in a row on a plain cream ground, Radha cross beside
them with her knocked-over butter pot; handwritten lines (Kalam) in the speaker's colour at the top of the safe band, no
voice, a babble SFX track (`tools/kvr8_sfx.mjs`). Lines stay up 3.5–3.7 s.

Why this hook (the viral brief): frame 0 is a puzzle the viewer plays ("Which one of you is KANHA?" over a lineup), so
they scan, rewatch and comment; the pointing-at-each-other beat is a meme everyone knows (tag-a-friend); the twist (ALL
of them) is the real lila, so the payoff is also the lesson; each boy hides one clue for the rewatch, and the pinned
comment asks for the count. The planned #8 ("I became all of them for a year" / Shridama's laddoos) told the twist up
front, so it was rewritten.

| time | line (who) | the boys and the calf | Radha / Brahma |
|---|---|---|---|
| 0–3.7 | "Which one of you / is KANHA?" (Radha) | three gopas (orange turban, a bare-headed boy in front with a topknot, pink turban) whistling, eyes away, a sweat drop; the calf peeks out between them and Radha. Frame 0 is the finished picture with both lines up | hands on hips, deadpan lids, cross brows, a pout; her butter pot lies empty on its side at her feet |
| 3.9–7.2 | "Not me!" ×3 (the boys, green, over each head), "…moo." (the calf) | each throws up his hands in turn, eyes shut; the calf pokes its head up for its moo | eyes narrowing at each; a "?" at the moo |
| 7.2–10.8 | "Then WHO / ate my makhan?!" (Radha) | 7.3 the stomp: wide eyes, sweat; 8.7 they all point at each other (the front boy both ways), "HIM!" ×3, scowling; the calf looks from one to the next | stomps, points at the empty pot; then stares |
| 11.0–14.5 | "Wait… / it's ALL of you!" (Radha) | uh-oh faces; 12.2 a jump; 12.5 POOF ×4: three Kanhas (blue, yellow pitambar, feathers) grinning sheepishly, hands behind their heads; the calf gets a feather and winks | squints, leans in, a fist at her chin; 12.2 gasp, "!" |
| 14.7–18.2 | "Brahma hid my friends… / so I BECAME them!" (the Kanhas, blue) | hands on hips, smug, a hop on "BECAME" | 15.0 a tiny four-headed Brahma pops in on a lotus cloud and counts them with his finger, his heads swivelling; 17.3 dizzy eyes, "?", stars. Radha deadpan |
| 18.4–22.0 | "Then ALL of you / owe me makhan!" (Radha) | eyes wide; 19.5 they slump (sweat, wobbly mouths); each pulls a pot from behind his back and it flies over her onto a stack (20.5, 20.95, 21.4) | a wink and a pointed finger; a hop and a sparkle per pot; the empty pot rolls away |
| 22.0–23.8 | | puppy eyes; the calf's eyes turn to hearts | licks butter off her finger, giggles; hearts |

No end card (the last frame cuts back to frame 0's lineup). The ask is in the caption and the pinned comment.

Clues for the rewatch (pinned comment): a peacock feather in the orange turban; a flute tucked in the front boy's sash;
butter on the pink-turban boy's face; a tiny feather behind the calf's ear.

## Facts used

- Bhagavata Purana 10.13.15–18: while Krishna looked for the strayed calves, Brahma took away the calves and then the
  cowherd boys; Krishna understood it was Brahma's doing (10.13.17).
- 10.13.18–19: Krishna expanded himself into exactly as many boys and calves as were missing, with their bodies, hands
  and feet, sticks, bugles and flutes, lunch bags, dress, ornaments, names, ages and ways ("sarvam viṣṇumayam").
- 10.13.40: Brahma came back after a moment of his time, a year by human measure, and saw Krishna playing with the boys
  and calves as before; 10.13.43: he tried to tell the two sets apart and could not tell which were real.
- 10.13.46: then all the calves and boys appeared with complexions the colour of bluish rain clouds, dressed in yellow
  silk (47–48: four-armed Vishnu forms). The POOF into blue boys in yellow is this verse.
- Butter: Bhagavata 10.8.29–31 (Kanha steals butter), as in #1.
- Radha (as in #1–#7): Brahmavaivarta Purana, Garga Samhita, the Gita Govinda, Braj tradition; she is not in the
  Bhagavata's telling of this lila.
- What the reel invents (performance only): Radha's stolen butter and her questioning, "Not me!", the pointing, the clues,
  the pots paid back, the calf's moo and wink, Brahma counting on a little cloud. No plot claim: in the text the boys
  looked exactly like the real ones.

## Files

`src/scenes/kvr_brahma.js` (the scene), `src/scenes/kvr_brahma_cover.js` + `cover.html` (the cover), `tools/kvr8_sfx.mjs`
→ `assets/kvr8_sfx.wav`, `src/config.js`, `studio.html`. The cast is `src/cel_vraj.js` on main (new for this episode:
`o.gopa` on celKanha, a gopa boy (turban or a bare topknot, a cloth sash, a black thread with a gold taveez, an optional
peacock feather and tilak dot, o.gopa.pal for his skin and dhoti), and `celBrahma`, a chibi four-headed Brahma on a lotus).
Deliverables: `out/kvr8_find_out/` (kvr8_find.mp4, cover.png, captions.txt).
