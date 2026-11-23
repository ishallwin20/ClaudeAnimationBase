# "There is one GANESHA you can NEVER stand behind." (ad 108 · 3D)

A 64.8 s explainer in the **3D** style about **Dvimukha Ganapati**, the two-faced Ganesha: a follower's request
("Dwi Mukhi Ganesha… tantric… very rare, gupt"). The owner, 22 Nov 2026: "lets do 3d and make it viral worthy and very good
video and scary and all kinds of music". Researched first: the form is real and rare. The "tantric" and "gupt" claims
have no source we could find, so the reel says only "Some call him a secret form", answers "never hidden, only
forgotten", and gives what the texts do say. English VO (Sarvam `girish_en_devotional`, pace 1.15), karaoke captions,
a synthesized score/SFX bed that moves through horror, ritual, wonder, devotional, epic and dhol-tasha (the Lyria score
can go under it: `tools/dvi_score.txt`; the OpenRouter key had expired on 22 Nov), the Navadurga card (no price).

**The scare is in the staging, not in Ganesha.** The murti stays benevolent; the dread comes from the dark, the
silhouette, a heartbeat and one lamp. The hook frame shows the murti from what looks like its back, against the lit
doorway; the camera creeps closer, a lamp flares, and a face is looking straight back at us.

## Facts used
| claim in the reel | source |
|---|---|
| Dvimukha Ganapati, "the two-faced Ganesha" | Thirty-two forms of Ganesha (Wikipedia, from the Sritattvanidhi): no. 27, "Dvimukha Gaṇapati, Two-faced Ganapati" |
| The Mudgala Purana lists 32 forms of Ganesha | Wikipedia: "The Ganesha-centric scripture Mudgala Purana is the first to list them"; the 19th-century Sritattvanidhi (Mysore court, Krishnaraja Wodeyar III) gives each a meditation verse and attributes them to the Mudgala Purana |
| …each with his own colour | each form's dhyana verse names his colour (the Sritattvanidhi list); the hall shows the 32 in those colours (red, white, golden, blue, yellow, Heramba dark, Dvimukha blue-green) |
| He is number 27 | the same list (also kaalchakra.in, hindupad) |
| Skin blue-green; a red robe; a crown of gems | the verse: *harinīlagātraḥ* (body greenish blue), *ratnāṃśuko* (Wikipedia's gloss: "wearing a red colored robe"; Hindu Blog's text reads *raktāṃśuko*, red silk), *ratnakirīṭamālī* (gem-studded crown) |
| In his hands: his own tusk, a noose, an elephant goad, a pot of jewels | the verse: *svadanta-pāśāṅkuśa-ratnapātraṃ karair dadhāno* (on screen in Devanagari) |
| The verse doesn't say why two faces | the verse names no reason |
| Devotees say he sees in every direction | popular devotional writing (hindupad: "could see not only in two, but in all directions"); framed as what devotees say |
| Very few temples keep him | kaalchakra.in: no temples dedicated to this form; the known ones are few (Mandsaur; a Dwi Mukh Vinayak in Varanasi; a subsidiary murti said to be at Badrinath) |
| In Mandsaur, Madhya Pradesh, a seven-foot Ganesha has a face on each side (on screen: DWIMUKHI CHINTAHAR GANAPATI, 7 feet tall, since 1929) | Free Press Journal (Indore), 14 Sep 2026: Shri Dwimukhi Chintahar Ganapati, Ganpati Chowk, a seven-foot idol with a face on the front (Vighnaharta) and the rear (Sankat Mochan), installed 22 June 1929 |

Shown but not claimed: the murti's faces front and back (the verse doesn't fix how the two heads sit; Mandsaur's are
front and back, many paintings put them side by side); silver eyes and a sindoor tilak on the black stone (common
temple practice); the sanctum, the lamps, the hall of 32 niches (a set, not a real temple). The 3D murti is not a
likeness of the Mandsaur idol.

**Left out on purpose:** "tantric" and "gupt" as facts (no source; "Some call him a secret form" is all we say);
Ketu/astrology benefits; mantras and their claimed powers; Kangiten (the Japanese twin-bodied esoteric Ganesha: a
different deity, and its icon is sexual); the Varanasi and Badrinath claims (unverified); the numbering conflict on a
shop page (6th).

## Voiceover (tools/dvi_vo.json; captions are the script)
```
hook    There is one GANESHA | you can NEVER | stand behind.
reveal  Because he has... / TWO FACES.
name    His name is | DVIMUKHA GANAPATI. / The TWO-FACED | Ganesha.
secret  Some call him | a SECRET form. / But he was | never hidden. / Only FORGOTTEN.
forms   The MUDGALA PURANA | lists 32 FORMS | of Ganesha, / each with | his own colour. / He is | number 27.
verse   His verse | paints him EXACTLY. / Skin: | BLUE-GREEN. / A RED robe. | A crown of GEMS. / In his hands: | his own TUSK, | a NOOSE, / an elephant GOAD, | and a pot | full of JEWELS.
why     Why TWO faces? / The verse | doesn't say. / Devotees say | he sees | in EVERY direction. / No one stands | BEHIND him.
where   Very few temples | keep him. / In MANDSAUR, | Madhya Pradesh, / a seven-foot Ganesha | has a face | on EACH SIDE.
ask     Have you ever seen | a TWO-FACED Ganesha? / Comment WHERE. / And SEND this | to a Bappa devotee.
morya   GANPATI BAPPA MORYA!
```
Spoken: "Dwi Mukh Ganapati" (whisper hears "Duimukh"; Devanagari द्विमुख came out "Dimukh"), मुद्गल पुराण, मंदसौर and
गणपति बप्पा मोरया in Devanagari. No silence after the hook (owner, 23 Nov: "from 5 to 9 s it is all silent… make the starting fast, strong hook"): the hook is read without its pause, TWO FACES lands at 4.2 s (was 9.1), the first gaps are .3–.35 s, and the sound hits on frame 0 (a boom, a knock on NEVER, a heartbeat from the first second).

## Shots (times from the voice: src/scenes/dvi_tl.js)
- **A 0–2.9 hook + push.** Frame 0: the murti's dark side against the glowing doorway, the caption up. The camera
  is already pushing in on frame 0 and speeds up; a boom on frame 0, a knock on NEVER, a fast heartbeat; one diya flickers.
- **B –5.5 the reveal.** The diya flares, light climbs a face: silver eyes glint, the sindoor tilak. On TWO: a flash,
  a shake, the stinger.
- **C –9.5 the name.** A fast orbit from that face round to the other one: द्विमुख गणपति / DVIMUKHA GANAPATI.
- **D –14.6 secret / forgotten.** Pull back out through the doorway; the lamps dim, dust thickens, the colour drains.
- **E –21.5 the 32.** A ring of 32 niches from above, a lamp lighting at each, numbered; the others dim, the 27th glows
  teal and the camera dives to the little two-faced murti.
- **F –33.7 the verse.** Back in the sanctum: a line of gold sweeps up the black stone and leaves the verse's colours
  (हरिनीलगात्रः); low on the red robe; up to the crown (रत्नकिरीटमाली); then each hand as it's named, the verse's first
  line over them.
- **G –42.0 why two faces.** A slow orbit; THE VERSE IS SILENT; gold rays turn round the floor; it ends behind him, on
  the other face.
- **H –48.9 Mandsaur.** India from the sky, a pillar of light at Mandsaur; DWIMUKHI CHINTAHAR GANAPATI.
- **I –54.5 the ask.** The painted murti in full lamp light: COMMENT WHERE, SEND THIS.
- **J –57.8 Morya.** Marigold petals fall, the lamps flare, a pull back; dhol-tasha and a conch.
- **Card –64.8.** The Navadurga card, no price.

## Files
`src/scenes/dvi.js` (shots), `dvi_murti.js` (DVI: the two-faced murti from a signed distance field, meshed with ad 92's
surface nets, two looks on one mesh: black stone and the verse's colours, a gold sweep between them), `dvi_sets.js` (SET:
the sanctum, the samai, the diya, dust, petals, the hall of the 32 forms), `dvi_props.js` (2D helpers from ad 102),
`dvi_tl.js`, `dvi_vo.js`, `dvi_cover.js` + `cover.html`; `lab.html` + `dvi_lab.js` (look tests); `tools/dvi_vo.json`,
`tools/dvi_sfx.mjs`, `tools/dvi_score.txt` (the Lyria brief); `assets/dvi_vo.wav`, `dvi_sfx.wav`, `dvi_mix.wav`.
