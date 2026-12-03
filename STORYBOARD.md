# Kanha vs Radha #13: Nazar ("…doesn't work on ME.")

Cel style (CEL_GUIDE.md), the thirteenth episode of the series in RADHA_KANHA_SERIES.md. 24.8 s, 1080 × 1920, one fixed
frame: Kanha on a cream ground with his fan club (a calf, a monkey standing on its back, a parrot on the monkey's head),
Radha rushing in from the left; handwritten lines (Kalam) at the top of the safe band (Kanha blue, Radha pink), no voice,
a SFX track (`tools/kvr13_sfx.mjs`). Picked by the owner (3 Dec 2026) from a pitch list: the kala tika every Indian
mother and nani puts on a child "so no one's nazar falls on him", taken too far.

| time | line (who) | Kanha | Radha | the fans |
|---|---|---|---|---|
| 0–3.2 | "Am I… / TOO cute?" (Kanha) | frame 0: a hair flick, sparkle eyes, smug; 2.0 the flower pose (hands under his chin) | (not here) | heart-eyed, swooning (the parrot's wing on its cheek, the monkey's hands on its cheeks), hearts rising |
| 2.9–3.5 | | turns: "?" | rushes in (whoosh!), hands up, eyes wide | |
| 3.6–7.2 | "Too cute… / NAZAR lag jayegi!" (Radha) | puzzled; 5.9 leans in to see her finger | hands on her cheeks, worried; 5.85 wipes kajal from the corner of her own eye (*wipe*, a black fingertip); on tiptoe; 6.6 BOOP on his cheek | still heart-eyed |
| 6.6–7.3 | | squeezes his eyes; deadpan at us, the first dot on his cheek | "there." | still heart-eyed |
| 7.4–11.0 | "STILL staring?! / One more… one more…" (Radha) | deadpan, lids lower each time | a stomp; wipe, tiptoe, BOOP (9.1, the jaw), wipe, a big hop, BOOP (9.9, the temple) | still heart-eyed |
| 10.3–12.2 | | | a fight cloud of BOOPs over his head and her arm (stars, BOOP! BOOP!) | still heart-eyed |
| 12.2–13.2 | | the cloud bursts: polka-dotted, deadpan; 12.9 the nose, last and biggest: "boop." | hands on hips, proud | still… |
| 13.2–15.6 | | "?"; 14.3 "wait!" (a hand after them) | 14.3 a fist pump: it worked! | pop! pop! pop! the hearts burst; a blink; "…moo?"; a shrug; the parrot flies off, the calf trots away with the monkey riding it |
| 15.3–18.9 | "Now NOBODY / looks at me…" (Kanha) | puppy eyes, a wobbly lip, tears | "aww…", soft | (gone) |
| 19.1–22.8 | "…doesn't work / on ME." (Radha) | "!?", sparkle eyes; 21.6 beaming, hopping | heart eyes, hands on her cheeks, swaying, pink; hearts | |
| 23.0–24.8 | | the too-cute pose again, dots and all (a sparkle) | giggling, heart-eyed | |

Rewatch / pinned comment: count the dots (16 on Kanha by the end, the nose last).

## Facts used

- Everything in Vraja (cows, birds, trees, deer) thrilled at the sight of Krishna's form: Bhagavata Purana 10.29.40
  (trailokya-saubhagam idaṁ ca nirīkṣya rūpaṁ, yad go-dvija-druma-mṛgāḥ pulakāny abibhran). The heart-eyed fans.
- The gopis guarding baby Krishna against harm after Putana (waving a cow's tail round him, Vishnu's names on his limbs,
  the protective prayers): Bhagavata 10.6.19–29. Protecting the child is scripture; the kala tika (a kajal dot against
  nazar, the evil eye) is a living Indian custom, labelled as one in the caption.
- Little Krishna wore kajal (it ran down his cheeks when he cried): Bhagavata 10.9.11.
- Radha (as in #1–#12): Brahmavaivarta Purana, Garga Samhita, the Gita Govinda, Braj tradition; she is not named in the
  Bhagavata.
- What the reel invents (performance, no plot claim): the fan club, Radha putting the dots on, the cloud, the fans leaving,
  "doesn't work on me".

## Files

`src/scenes/kvr_nazar.js` (the scene), `src/scenes/kvr_nazar_cover.js` + `cover.html` (the cover), `tools/kvr13_sfx.mjs`
→ `assets/kvr13_sfx.wav`, `src/config.js`, `studio.html`. The cast is `src/cel_vraj.js` on main (new for this episode:
`P.nazar` on a kid (kala tika dots popping on in order, the nose last; `P.nazarFlip`), `P.inkL / inkR` (kajal on a
pointing fingertip) and the `tipL / tipR` anchors of a pointing hand). Radha stands behind Kanha (their heads overlap); her
hand is drawn again over him, clipped to the hand, while it reaches his face. Deliverables: `out/kvr13_nazar_out/`
(kvr13_nazar.mp4, cover.png, captions.txt).
