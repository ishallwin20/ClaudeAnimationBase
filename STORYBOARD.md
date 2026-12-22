# आख़िरी बूँद (reel/last-drop)

Trial reel (22 Dec 2026): a comic Hindi version of the owner's reference `x_last_pee_drop.mp4` (a silent anatomy explainer
of the last drop). Flat thick-outlined cartoon on cine.js, 58.6 s, no Rishi Katha branding. The idea: a dead-serious
crime-show narrator (`mukul_hi_suspense`) hunts the last drop, a smug convict (`advait_hi_character`, pitched up). The
running gag is the office excuse, "नल तेज़ था", and the tap that keeps getting the blame.

| t | beat | picture |
|---|---|---|
| 0 | तीन बार झटका, फिर भी पैंट पर मॉडर्न आर्ट? | the man's stain gets a gold frame, “बिना शीर्षक” |
| 3.8 | मुजरिम का नाम, आख़िरी बूँद | mugshot, क़ैदी नं. 420 |
| 7.7 | टंकी ख़ाली, पर मोड़ में छुपी है | side-view plumbing |
| 12.1 | झटके 1, 3, 10; “वाह! झूला!”; only the mouth moves | the drop on a swing |
| 20.6 | ज़िप बंद; “चलो, अब निकलते हैं!” | shades, suitcase, EXIT |
| 24.4 | “वो... नल तेज़ था।” | the tap: “मैंने क्या किया?!” |
| 28.4 | तीन स्टेप: रुको; गोटियों के पीछे दबाओ; आगे सरकाओ; हल्का झटका | the same diagram, fingers |
| 48.5 | “नहींऽऽऽ!” | slow-motion fall, छपाक |
| 51 | पैंट सूखी, इज़्ज़त बची; send it to the friend whose tap is always fast | केस बंद stamp, a chat |

## Facts used
- Urine pools in the bend of the urethra; waiting and shaking may not clear it; it then leaks as the clothes are done up. Wait a few
  seconds; fingertips about three finger-widths behind the scrotum, gentle pressure; draw forward under the scrotum to the
  base; then shake; repeat 2–3 times: Gloucestershire Hospitals NHS GHPI0679 (May 2024); West Suffolk NHS 5403-1 ("trapped in the U-bend").
- Other urinary problems: see a doctor (Gloucestershire leaflet; on the end card).

Build: `node tools/sarvam_tts.mjs --script=tools/lastdrop_vo.json`, `node tools/lastdrop_sfx.mjs`,
`node render.mjs --clip --out=out/lastdrop_out/lastdrop.mp4`, `node render.mjs --page=cover.html --stills=0 --out=out/lastdrop_out`.
