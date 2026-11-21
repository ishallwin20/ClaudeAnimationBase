# Kanha and the butterfly (Pastel, 8 s loop)

The first reel in the **Pastel** style (`src/pastel.js`, `src/pa_cast.js`): a soft watercolour-gouache cinemagraph
copied in look from an Instagram reel the owner shared (21 Nov 2026: a blue Bal Krishna, chin on his hands, against a
sleeping calf, one serif line under the picture). The composition is our own.

| t (s) | what happens |
|---|---|
| 0–2.6 | Kanha lies on his tummy, chin in his fists, feet swinging; a butterfly circles his peacock feather and his eyes follow it (blink at 1.5). The calf sleeps beside him (z's); a pot of butter on the right. |
| 2.6–3.5 | The butterfly swoops down and lands on his nose. |
| 3.5–4.5 | He goes cross-eyed, brows up, mouth a little "o". |
| 4.5–5.6 | He giggles (happy eyes, grin, a shake); the butterfly takes off. |
| 5.6–8 | It loops round to where it started (blink at 7.1); seamless loop. |

Line under the picture: "I carry what you lack, and keep safe what you have." (Bhagavad Gita 9.22).
No audio (music is added on Instagram), no card.

## Facts used
- Bhagavad Gita 9.22: *ananyāś cintayanto māṁ ye janāḥ paryupāsate / teṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham*:
  "to those who worship Me with exclusive devotion… I carry what they lack and preserve what they have."
- Bal Krishna's blue skin, peacock feather, vaijayanti mala, yellow cloth, the calves of Vraja and his love of butter
  (Bhagavata Purana, Book 10).

## Render
`rm -rf out/frames && node render.mjs --frames --fps=30 --workers=4 && node render.mjs --encode --fps=30 --audio=none --out=out/kanha_butterfly_out/kanha_butterfly.mp4`
Cover: `node render.mjs --stills=4.25 --fps=30` → `out/kanha_butterfly_out/cover.png`.
