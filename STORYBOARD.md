# उल्टे पैर (Backward Feet): claymation horror, Hindi VO (trial reel)

Modelled on ~/Downloads/ig_horror_inspiration.mp4 (a first-person pishach tale, 101 s, word-by-word Devanagari
captions, "भाग 2 के लिए FOLLOW करें"). Our story is original. Look: claymation (Coraline/Laika), made in code with
Blender EEVEE, rendered at 12 fps "on twos".

## Story (VO: tools/ulte_vo.json → assets/ulte_vo.wav, src/scenes/ulte_vo.js; 93.9 s)
"My mother died the day I was born. Ten years later, at midnight, she knocked on our door." Dadi clamps his mouth:
"First, look at her feet." (A woman who dies in childbirth returns as a chudail; her feet point backwards.) Under the
door: heels toward him. "Ask Dadi why she never lets you take off your jootis." He unties them: his feet are backward too.
Maa: "this old woman snatched you from my lap." Dadi: "I raised you human for ten years." The latch slides open by
itself. One hand is Maa's, one is Dadi's: "Whose hand do I take? Maa or Dadi?" Follow for Part 2… "and till then, if
someone calls your name at night, look at their feet first."

Voices: narrator `mukul_hi_suspense` (pace 1.08); Maa `roopa_hi_narration` + fx `chudail`; Dadi `aparna_hi_customer`
+ fx `dadi` (both fx added to tools/sarvam_tts.mjs). All lines checked with whisper-cli.

## Facts used
- Chudail / churel: the ghost of a woman who dies in childbirth or pregnancy; her feet are turned backwards
  (W. Crooke, *Popular Religion and Folk-lore of Northern India*, 1896). The rest is fiction.

## Shots (blender/ulte.py; kit: blender/rk/clay_people.py, clay_cast.py, hut.py)
S1 0–3.6 Munna ECU · S2 –9.6 door from behind him, 3 knocks · S3 –13.5 her back at the door outside · S4 –17.5 Dadi's
hand on his mouth · S5 –19.9 Dadi CU · S6a –26.7 hut down the lane · S6b –29.5 backward footprints · S7 –31.8 his eye
at the gap · S8 –37.9 POV under the door: heels · S9 –45.9 her profile at the crack · S10 –50.9 tied jootis · S11 –55.2
he turns to Dadi · S12 –58.2 untying, Dadi grabs his wrist · S13 –60 diya lowered · S14 –63 the backward foot ·
S15 –70 her face, kohl tears · S16 –74.3 Dadi's tear · S17 –78.3 the latch slides, door opens · S18 –86 two hands ·
S19 –96 Munna ECU, eyes catch the pale light.

## Sound
tools/ulte_sfx.mjs: Lyria take 1 (tools/ulte_score.txt) with a hush after the reveal; SFX (crickets, wind, a far dog,
the diya, three knocks, heartbeats, payal, whisper bed, the latch scrape, the door creak, stings); the mix at -14 LUFS
→ assets/ulte_mix.wav.

## Make it
1. `node tools/sarvam_tts.mjs --script=tools/ulte_vo.json` (the voice and the caption times)
2. `blender -b --factory-startup -P blender/ulte.py -- --frames=0:96 --pct=67 --spp=20` → out/ulte_plates (~4 s a plate)
3. `node tools/ulte_sfx.mjs` → assets/ulte_mix.wav
4. `node render.mjs --frames` then `--encode --out=out/ulte_out/ulte.mp4`; cover: `node render.mjs --page=cover.html --stills=0`

# 2nd cut: `ulte2` (22 Dec 2026, 48.5 s)
The first cut's trial averaged 6 s of watch time: the ghost appeared at 9.5 s after a near-black door shot. This cut:
- **Hook in 7 s:** her face on frame 0 (0) · down to the backward feet (1.85) · her garlanded photo (4.3) · Munna (5.9) ·
  three knocks (7.0) · her eye at the crack (7.65). Dadi says the lore in one line (9.6–15). Own feet at 27.7 (was 60).
- **Then:** her grief (29.75) · Dadi (34.95) · bolt (38) · door opens on her shape (39.75) · two hands (41.45) · follow; his
  eyes light amber (44.45) and the last frame loops into hers.
- **New:** `clay_cast.churel()`, `clay_people.weather()` (pores, spots, cracks, stains), mouths that move, brighter light.
- **Facts used:** as above (Crooke 1896); the rest is fiction.
- **Make it:** `node tools/sarvam_tts.mjs --script=tools/ulte2_vo.json` → `blender/ulte2.py` (`--portrait` once, then
  `--frames=0:48.5 --pct=67 --spp=20`, ~28 min) → `node tools/ulte2_sfx.mjs` →
  `node render.mjs --page=ulte2.html --clip --out=out/ulte2_out/ulte2.mp4`; cover `--page=ulte2_cover.html --stills=0`.
