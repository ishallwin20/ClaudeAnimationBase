# Ravana lifts Kailash (reel/kailash-lift)

A wordless 9:16 film, 40.5 s, 24 fps, 1080 x 1920. Blender (EEVEE) under a numpy finish. A remake, asked for by the
owner, of a widescreen film by @ItsGaganRai: the same shots, order and camera moves, rebuilt from scratch in 9:16 with our
own models, score and sound. No captions, voice or sale card, as in the original. Small @therishikatha mark; the
original is credited in the Instagram caption.

| Shot | Time | What happens | Camera |
|---|---|---|---|
| s1 | 0–3.55 | Kailash above the clouds at dusk; the light goes | slow push in |
| s2 | 3.55–7.40 | Ravana's face in the dark; the tripundra and eyes light, red lightning wakes | close, drifting round |
| s3 | 7.40–13.80 | He heaves the mountain up; rocks fall, the ground cracks | pull back, then a dive to his face |
| s4 | 13.80–19.50 | Shiva, made of space, sits in meditation; one leg comes down and the toe touches the peak | pull back, then down the leg |
| s5 | 19.15–26.00 | The blue lightning runs down through the rock into the cave; Ravana sinks, roars, and the ten heads and twenty arms open | push in, then back |
| s6 | 26.00–32.15 | Shiva above, the mountain between, Ravana below, in one frame; the second press | long crane up |
| s7 | 32.15–40.50 | Ravana strains up and is slammed down; back up to Shiva; dark | push in, crane up |

s4 dissolves into s5 over 19.17–19.50.

## Facts used
Valmiki Ramayana, Uttara Kanda, sarga 16:
- The Pushpaka stops at the mountain and Nandi turns Ravana back; Ravana, angry, puts his arms under it and lifts, and it shakes.
- Shiva presses it down with his great toe, as if in play; Ravana's arms are caught and his roar shakes the three worlds.
- He praises Shiva for a thousand years; Shiva frees him, gives him the sword Chandrahasa, and names him Ravana for that roar.
- Later tradition, tagged as such in the caption: that the hymn was the Shiva Tandava Stotram.

Staging, not a plot claim: Shiva as a body of stars, the lightning, the lava, Shiva alone on the peak.

## Rebuild
1. `tools/kailash_tex.py` (textures), then `blender/kailash.py -- --shot=sN --bake` for s2, s3, s5, s6, s7 (cloth).
2. `blender/kailash.py -- --shot=sN --frames --out=out/kailash/plates` for s1–s7, one Blender at a time.
3. `tools/kailash_mix.py <assets/kailash_score_2.mp3 as a 48k stereo wav> out/kailash/audio` (the result is `assets/kailash_mix.wav`), then
   `tools/kailash_film.py out/kailash/plates out/kailash-lift_out/kailash-lift.mp4 out/kailash/audio/mix.wav`.
4. `tools/kailash_cover.py out/kailash/plates/p00590.jpg out/kailash-lift_out/cover.png`.
