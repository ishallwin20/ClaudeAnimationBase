# Ad 111 · "Ravana's Pushpak, built exactly as Valmiki describes it" (PUSHPAK Part 1)

3D style + VO (girish_en_devotional, pace 1.28) + Lyria score (take 2 of 2, 78.2 s, no offset, ducked under the voice)
+ SFX. 78.4 s, 9:16. Built 24 Nov 2026. Series plan and every source: [PUSHPAK_SERIES.md](PUSHPAK_SERIES.md) (on main).
Files: `src/cine3d_pushpak.js` (shared, for all three parts: the Pushpak model, the golden-hour sea world, Ravana's
palace, the army), `src/data/hdri_evening.js` (Poly Haven "evening_road_01_puresky", CC0; its sun is 9° up),
`src/scenes/pushpak1.js` (shots), `pushpak1_props.js` (2D layer: titles, pins, the manual page, stamps, ripples,
wisps), `pushpak1_tl.js`, `pushpak1_vo.js` (from `tools/pushpak1_vo.json`), `pushpak1_cover.js`, `pushpak1_lab.js`
(look tests, `pklab.html`), `tools/pushpak1_sfx.mjs`, `tools/pushpak1_score.txt`.

## The model (src/cine3d_pushpak.js), part by part from the verses
Lotus hull hanging a kalasha ("pushpa", the flower) · a mosaic deck of coral, lapis, gold and pearl (5.9.17) · a frieze
of horses (5.7.12) · two jewelled nagas round the hull rearing at the prow (5.7.12) · a plinth and four pillared tiers
with gold pillars, cat's-eye arches and pearl nets (7.15.39), jali windows of gold and crystal lit from within (5.9.16),
each tier crowned by little pavilions, "many peaks like a mountain" (5.8.5) · gold-and-gem stairs (7.15.40) · four-armed
Lakshmi in relief with elephants in a lotus pool (5.7.14) · gem birds of silver, coral and cat's-eye (5.7.12–13) · four
hamsas (6.122.26) · bells under every eave and white flags (6.121.28) · four wish-trees with gem fruit (7.15.39).
No size is given in Valmiki: it is modelled ~56 m across so people read against it.

## Shots (times follow the voice)
| t | VO | picture |
|---|---|---|
| 0–4.3 | This is RAVANA'S PUSHPAK, built exactly as VALMIKI describes it. | Frame 0 finished: the Pushpak over a golden sea at sunset, a slow push |
| 4.3–7.3 | And it wasn't even HIS. Ravana STOLE it. | low under the lotus hull; STOLEN · from his brother Kubera (Sundara 5.9.11–12) |
| 7.3–13.7 | Pillars of GOLD. Arches of CAT'S-EYE. Nets of PEARLS. Stairs of GOLD and GEMS. | the build: each part rises into place on its word, a gold glint as it lands (Uttara 7.15.39–40) |
| 13.7–17.5 | BIRDS of silver and coral. SERPENTS of jewels. HORSES. | three close-ups: gem birds on a parapet, a naga hood, the horse frieze (Sundara 5.7.12–13) |
| 17.5–21.7 | And at its heart, LAKSHMI, with ELEPHANTS in a lotus pool. | up the stairs to the shrine as it rises in (Sundara 5.7.14) |
| 21.7–27.1 | SWANS. BELLS that sing. TREES that bear any fruit you wish. | a hamsa; the bells swinging; a wish-tree with gem fruit |
| 27.1–30.7 | So how BIG was it? People quote HALF A YOJANA by ONE. | a pull-back; title ½ × 1 YOJANA · the size people quote |
| 30.7–34.4 | That's Ravana's PALACE. The Pushpak stood INSIDE it. | the Pushpak parked in the palace court; the camera rises over the whole compound, its outline drawn (1 YOJANA / ½ YOJANA), a pin on the Pushpak (Sundara 5.9.2, 5.8.1) |
| 34.4–39.7 | Valmiki gives it NO size at all. It looked like a MOUNTAIN. Like a CLOUD. | NO SIZE title; a low angle up at it like a peak against blue sky; far off in a cloud bank (Yuddha 6.121.30, 6.121.11) |
| 39.7–45.4 | Yet the WHOLE ARMY climbed in, monkeys, bears, rakshasas, and sat COMFORTABLY. | the army hops in over the rail and fills the deck, then sits (Yuddha 6.122.24–27) |
| 45.4–47.8 | Because it could CHANGE ITS SHAPE at will. | it grows 1.7× round them, a glow (kāmarūpa, Uttara 7.15.40) |
| 47.8–52.8 | It flew at the SPEED OF THOUGHT, steered by the MIND. Never too HOT. Never too COLD. | a side chase over the sea, wisps and streaks, thought ripples, warm then cold edges (Uttara 7.15.40–42, Sundara 5.8.4) |
| 52.8–64.9 | And the "ancient" AIRCRAFT MANUAL, the VAIMANIKA SHASTRA? Written down in 1918 to 1923. In 1974, IISc engineers studied its planes. NONE could fly. | an old page slides in (a generic blueprint drawn in code); stamps 1918–1923, IISc · 1974, NONE COULD FLY |
| 64.9–71.9 | One day with the PUSHPAK. Where would you FLY? PART 2: how Ravana got it, and why it REFUSED him. | it flies away into the sunset; PART 2 title |
| 71.9–78.4 | — | the RK card: Navadurga Set out now, link in bio (no price) |

## Facts used
All in PUSHPAK_SERIES.md with verse numbers (Valmiki, Gita Press numbering; Sanskrit checked on heritage.iitk.ac.in and
valmikiramayan.net). The two myth busts:
- "Half a yojana wide, a yojana long" is Ravana's bhavana (Sundara 5.9.2); the Pushpaka "standing in the middle of that
  building" (5.8.1). Valmiki gives the Pushpaka no dimension; it is "like a cloud" (6.121.11), "like a mountain"
  (6.121.30), the army sat in it "comfortably, without crowding" (6.122.27), and it is kāmarūpa (7.15.40).
- The Vaimanika Shastra: dictated by Pandit Subbaraya Shastry 1918–1923 (Wikipedia, citing G. R. Josyer and Hare);
  Mukunda et al., "A critical study of the work 'Vyamanika Shastra'", Scientific Opinion (1974), IISc Bangalore:
  "None of the planes has properties or capabilities of being flown."
Kept out: Kubera's backstory and the Kailash stop (Part 2), the return to Ayodhya and after (Part 3); yojana in km (the
length varies by source); "the first aeroplane" claims.

## Notes
- The ask is open ("Where would you fly?"); the Part 2 line sets up the next reel.
- Lyria take 1 drifted to 170 s; take 2 (78.2 s) fits as is. It stays loud through the myth-bust (the brief asked for a
  drop), so it is ducked under the voice there.
