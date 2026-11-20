# Ekadashi loops: "Shantakaram" and "Tulsi and the Shaligram"

Two 15 s seamless cinemagraphs for Ekadashi (made 20 Nov 2026, Prabodhini Ekadashi; Tulsi Vivah 21 Nov), after two
Instagram examples the owner shared (an illustrated Vishnu on Shesha on cream paper with a verse; a tulsi and Shaligram
under a red sun in mist). Our own compositions; the owner asked for example 1's look, so both are **flat illustration on
handmade paper**: the Painterly designs shown clean (`PT.raw`, no brush-stroke pass; `?painted` brings the strokes back)
under a paper texture (`ekPaper()`, overlay). No audio (music is added on Instagram), no card, an @therishikatha mark.

## Facts used
- शान्ताकारं भुजगशयनं… the Vishnu dhyana shloka, as it is chanted (4 padas). Bhujaga-shayanam (lying on the serpent) and
  padma-nabham (the lotus from his navel) are drawn: Vishnu asleep on Shesha on the ocean of milk, the navel lotus.
- The eight names of Tulsi, वृन्दा वृन्दावनी विश्वपूजिता विश्वपावनी । पुष्पसारा नन्दिनी च तुलसी कृष्णजीवनी ॥, the Tulasi
  namashtaka of the Devi Bhagavatam 9.25 (devotional sources number it 9.25.18–25; some print नन्दनीय for नन्दिनी च).
- The Shaligram tied to the tulsi with mauli, as at Tulsi Vivah (ad 104/105's sources); the Kartik full moon (Tulasi's
  birth, Devi Bhagavatam 9.17, as in ad 104).

## Shots
1. Shantakaram (`studio.html`): dawn over the ocean of milk; Shesha's seven hoods sway, a head flicks its tongue now and
   then; the halo breathes; the navel lotus sways; ripples spread from the coils, glints drift, two egrets cross, lotus
   pads bob. The verse a pada at a time (3.75 s each), the first already up at frame 0.
2. Tulsi (`tulsi.html`): the full moon rising behind her, stars, the moon's light trembling on the river, mist drifting,
   the tulsi swaying (12 poses), four diyas on the step, fireflies; the two halves of the namashtaka (7.5 s each).

## Files
`src/scenes/ek_cast.js` (designs), `src/scenes/ekadashi.js` (both scenes; `ekVishnuScene` / `ekTulsiScene(c, t,
{ len, wake, top })`), `studio.html`, `tulsi.html`, `cover_*.html`; wallpapers `src/scenes/wall_ek.js`,
`studio_wall_ek.html`, `node tools/wallpack.mjs --batch=7` → out/wallpapers7/ (01-vishnu-shantakaram: halo rises and the
lotus opens; 02-tulsi-shaligram: the diyas catch one by one).
Render: `node render.mjs --clip --fps=30 --audio=none [--page=tulsi.html] --out=…`.

## v2 (20 Nov, owner's note: "Vishnu looks mechanical, the left hand comes to the front; copy example 1's style")
The Vishnu reel is redrawn in a new style, **Pothi** (POTHI_GUIDE.md: `src/pothi.js`, `src/po_cast.js`): silhouettes
with soft inner shading, no outlines, muted pigments, plain laid paper, a teal water band, sprigs in the corners.
The pose is still our own Anantashayana: he lies on his back on the coils with his head raised on his far hand, the
face in profile, the far knee drawn up with the pitambar falling from it, and the near arm along his side with the
hand on his thigh. The hoods form a fan whose heads bow toward him. The halo is a pale dotted disc with a saffron
ring, and the navel lotus is crimson. Re-rendered: the reel, the cover and wallpaper pack 01. Tulsi is unchanged.
