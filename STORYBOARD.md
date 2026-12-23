# उल्टे पैर · भाग 2 (Backward Feet, part 2)

An 84.5 s claymation horror reel in Hindi for **@crimes.lenore** (reel/ulte-pair-2). Part 1 (reel/chudail-ulte-pair, 2nd cut) ended on two
hands reaching for Munna: "माँ या दादी?". Part 1's recut held viewers 24 s of 48.5. This one is a drama with a ghost in it: three turns, each
planted with an innocent explanation first (the method of the reference reel: a first-person confession, clues explained away, a last line
that changes the whole story).

## The three turns, and where each is planted
| Turn | Planted | Paid off |
|---|---|---|
| Munna died at birth too | the village never looks at him ("everyone is angry with us"); his plate stays full; the other boys have shadows on the wall at 12–16 s, he has none, and the bowled ball goes in at his side and out at the other (13.0 s) | 27–37 s |
| Maa came the first night and waited ten years because Dadi begged for one more | she stands at the door, never forces it | 41–52 s; she arrives human and becomes the churel by waiting |
| Dadi died tonight; her breath held the latch | in the moonlight shot **Dadi has no shadow either** (nobody says it); in Part 1 the bolt slid open by itself | 53–64 s |
| Coda: they left, and it looks as if they came | backward feet | 69–77 s: three trails that point into the house; the door shuts and bolts itself |

## Facts used
- Churel: the ghost of a woman who dies in childbirth; her feet are turned backwards (W. Crooke, *Popular Religion and Folk-lore of
  Northern India*, 1896). Lime and chillies at the door against the evil eye is everyday practice. Everything else is fiction.

## Shots (blender/ulte3.py; kits: rk/sculpt.py, rk/clay_family.py, rk/village.py, rk/hut.py)
s01 0–2.52 she leans in at the door, the claw comes at the lens · s02 –5.35 Dadi's grip, up to the two faces · s03 –8.55 over his shoulder to
her; down to his feet; rack to hers · s04 –12.2 Maa speaks · s05a –14.35 gully cricket, nobody looks · s05b –16.3 the smile goes · s06 –19.05
Dadi's hand on his hair, her eyes slide away · s07 –23.25 two thalis, night to morning · s08 –25.55 never hungry · s09 –30.45 the moon, the
pot's shadow, not his · s10 –34.15 "am I alive?" · s11 –38.25 Dadi tells him · s12 –41.4 over Maa's shoulder · s13a –43.55 "the first night" ·
s13b –45.95 ten years ago, joined hands, the newborn · s14 –48.5 "one more night" · **s15 –52.7 the key image: the wall cut open, two women back
to back with a door between them, ten years** · s16 –54.9 the latch · s17 –58.05 Maa looks down · s18 –59.85 Dadi's ankles wring round · s19a
–62.2 her last breath, the flame · s19b –64.1 Dadi beside her own body · s20 –67.4 both hands; the claw turns warm · s21 –69.35 out into the moon ·
s22 –72.1 the morning, the prints · s23 –77.5 the prints lead in; the door shuts · overlay "अंदर… या बाहर?" · s24 –84.5
exactly a year later the same prints lead OUT of the door (so they have come home), she stands in the dark doorway, her eyes open, her neck
cracks · "भाग 3 के लिए FOLLOW करो @crimes.lenore"; her eyes loop into frame 0.

## Part 3 (idea, not built)
Told by one of the cricket boys: "मुन्ना हमें हमेशा दिखता था। हमें मना किया गया था… उसकी तरफ़ देखने से।" Backward feet lie: prints going in = they
left; a year later the prints lead out = they are home. A new family has moved in; dinner is laid with one thali too many.

## Voices (tools/ulte3_vo.json, Sarvam; levelled line by line in tools/ulte3_sfx.mjs)
Munna grown, telling it: mukul_hi_suspense · Maa: roopa_hi_narration (fx maa) · Dadi: aparna_hi_customer (fx dadi) · little Munna: advait_hi_character.

## Sound
tools/ulte3_sfx.mjs: Lyria take 1 (tools/ulte3_score.txt), which drops out at the missing shadow and brings the lullaby in with Maa; its coda under
the morning. SFX to the shots. Mix at −14 LUFS.

## Build
`tools/ulte3_render.sh plates s01,…` (each shot is its own Blender scene, four at once) → `node tools/ulte3_sfx.mjs` →
`node render.mjs --page=ulte3.html --frames --fps=24` → `--encode --out=out/ulte3_out/ulte3.mp4`; cover: `ulte3_cover.html`.
