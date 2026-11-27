# Ad 121 · 12 JYOTIRLINGAS, Episode 2: Somnath II, the FAQs

3D style (cine3d + the film look), girish VO (pace 1.26), Lyria score (take 2, whole, at its own tempo) under synthesized
SFX, −14 LUFS. 118.6 s (the voice ends at 111.8 s; the card holds 6.2 s). Plan: JYOTIRLINGA_SERIES.md (Episode 2 row:
the Baan Stambh, the 1842 gates, Prabhashankar Sompura, the 1951 letters).

Files: `src/scenes/som2.js` (the scene), `som2_props.js` (the Kerguelen close-up, the blueprint, the three questions, the
RIGHT/WRONG pills), `som2_tl.js` (the timeline from the voice), `som2_vo.js` (written by `tools/sarvam_tts.mjs` from
`tools/som2_vo.json`), `som2_cover.js`; `tools/som2_sfx.mjs` (score, SFX, mix), `tools/som2_score.txt` (the Lyria brief).
New shared code for `main`: `src/cine3d_globe.js` (globe3: the Earth as a matte globe, a line along the surface, pins),
`src/data/world_land.js` from `tools/world_land.mjs` (Natural Earth 1:50m land, Kerguelen at 1:10m), and `photoCard`'s
`o.filter` in `src/jyoti_kit.js` (a colour photograph).

## Beats
| time | beat | picture |
|---|---|---|
| 0–4 | Hook: "This arrow says: NO LAND from here… to the SOUTH POLE." | the Baan Stambh's arrow at sunset, a dashed line out over the sea (caption up at frame 0) |
| 4–5 | "So we CHECKED." | the globe, SOMNATH on the Arabian Sea |
| 5–6 | Ident | the pillar of light on Gujarat's coast, JYOTIRLINGA 1/12, PART II |
| 6–13 | Recap | the temple breaks at night (BROKEN · 1026–1706), rebuilds at sunset (REBUILT · EVERY TIME); the three questions: THE ARROW, THE GATES, THE BUILDER |
| 13–42 | Question 1: the arrow | the pillar, its line in Devanagari and English; AGE: UNRECORDED; the globe: the gold line runs due south with a km counter, 7,800 km, Kerguelen (a 1:10m chart: the line crosses ~35 km of land, in red), Antarctica, the pole; pull out: 10,330 KM · ONE ISLAND |
| 42–63 | Question 2: the gates | the map, Ghazni to Agra, 1842; the Illustrated London News engraving (1872) of "the gates" in Agra Fort's arsenal; DEODAR, NOT SANDALWOOD; NOT GUJARATI WORK; NOT SOMNATH'S; NO OLD SOURCE MENTIONS ANY GATES; STILL IN AGRA FORT |
| 63–79 | Question 3: the builder | the stones rise; the blueprint draws itself; PRABHASHANKAR SOMPURA in gold (architect of today's Somnath · Padma Shri); THE SOMPURA MASONS · ROOTS: PRABHAS PATAN; the old stones marked in the new walls; the Ram Mandir (PMO photo) and CHANDRAKANT SOMPURA, his grandson |
| 79–104 | History · 1951 | Munshi; "Government has nothing to do with it" (Nehru in Parliament); the letters of 2, 10 and 13 March 1951 typed out; Rajendra Prasad's photograph at Somnath, 11 May 1951, his words in the captions |
| 104–112 | Ask + next | the arrow at blue hour: RIGHT or WRONG; the map: Mallikarjuna, NEXT · JYOTIRLINGA 2 / 12 |
| 112–118.6 | Card | 12 JYOTIRLINGAS, EPISODE 3 · MALLIKARJUNA · NEXT, follow; the Navadurga books and the CHIRANJEEVI comic, "Check the link in bio, or DM us" |

## The series' rule here
The raider of 1026 is "the raider" (his tomb in Ghazni), never named on screen, in the voice or the caption. Rebuilders
and the builder are named in gold.

## Facts used
| claim on screen / in the voice | source |
|---|---|
| The Baan Stambh's inscription: "आसमुद्रान्त दक्षिण ध्रुव पर्यन्त अबाधित ज्योतिर्मार्ग", "from this point of the sea to the South Pole there is no obstruction (land)" | Free Press Journal, "Does Baan Stambh … point towards Antarctica?"; ANI / Devdiscourse, Somnath Swabhiman Parv (Jan 2026); Organiser (2018). The voice gives the plain reading: "from this sea to the South Pole, the path is unbroken" |
| "How old is it? No record tells us." | Press pieces claim the 6th or 7th century but cite no inscription date or survey; no dated record was found |
| Somnath at 20°53′16.9″ N, 70°24′5.0″ E | Wikipedia "Somnath Temple" (coord template) |
| Due south along 70.40° E: no land until 49.056° S (Kerguelen's Courbet Peninsula; land 49.056–49.351° S and 49.408–49.433° S, ≈ 35 km); then Antarctica at ≈ 72.0° S | Our check against Natural Earth's 1:10m land (and 1:50m, which agrees), public domain; the pinned comment explains it. 7,800 km = (20.888 + 49.056)° × 111.19 km; 10,330 km to 72.01° S |
| Kerguelen is French; its people are scientists (50–100 at a time) | Wikipedia "Kerguelen Islands" (on screen: "a French island") |
| 1842: Lord Ellenborough's "Proclamation of the Gates"; the army returning from Afghanistan took the gates from the tomb of the raider of 1026 in Ghazni (General Nott, Sept 1842; the 6th Jat Light Infantry carried them) | Wikipedia "The Proclamation of the Gates"; "Somnath Temple" (British Raj) |
| On arrival: deodar, not sandalwood; not Gujarati or Indian design; not Somnath's | same (British Library; Havell, A Handbook to Agra and the Taj, pp. 62–63) |
| "No old record says any gates were taken from Somnath" | Wikipedia "The Proclamation of the Gates": "neither Turko-Persian sources nor Indic sources mention any such gates" (Thapar 2004, ch. 7); "Somnath Temple": "nor is there any evidence that [he] … took any gates" |
| They still lie in the arsenal storeroom of Agra Fort | same (Marshman 1867; Smith 1878). The picture: Illustrated London News, 1872 (Wikimedia Commons, public domain) |
| Prabhashankar Oghadbhai Sompura was the architect of the new temple; he integrated the old recoverable parts with the new design | Wikipedia "Somnath Temple" (Architecture; Scriver & Srivastava 2015) and "Artwork" (old panels set in on the south and south-west, told apart by the stone's colour) |
| He was awarded the Padma Shri | Wikipedia "Sompura Salat" (year disputed, 1973 or 1974, so none on screen) |
| The Sompura Salats are temple masons whose origin is said to be Prabhas Patan | Wikipedia "Sompura Salat" ("trace their roots" in the voice) |
| His grandson Chandrakant Sompura designed the Ram Mandir, Ayodhya; Padma Shri 2025 | Wikipedia "Chandrakant Sompura" (PIB, 26 Jan 2025). Photo: "Ram Janmbhoomi Mandir, Ayodhya Dham.jpg", PMO, 22 Jan 2024, GODL-India |
| Munshi, a minister and head of the Somnath Trust, wanted the Government of India involved; he was overruled by Nehru | Wikipedia "Somnath Temple" (Thapar 2004, pp. 197–198) |
| Nehru told Parliament "Government has nothing to do with it" | Selected Works of Jawaharlal Nehru, 2nd series, vol. 16 pt 1, pp. 270, 603–612, as excerpted by National Herald (5 Aug 2020) |
| 2 March 1951, Nehru to the President: "I confess that I do not like the idea of your associating yourself with a spectacular opening of the Somnath Temple." | same |
| 10 March 1951, Prasad's reply: the temple was built "entirely with private subscriptions"; he visited other places of worship too; he couldn't refuse an invitation from the Rajpramukh (chairman of the trustees) | same (paraphrased there, so only "entirely with private subscriptions" is quoted on screen) |
| 13 March 1951, Nehru: "if you feel that it will not be right for you to refuse the invitation, I would not like to press my point any further." ("Nehru let it go") | same |
| 11 May 1951, Prasad at Somnath: "This faith and creative energy are more powerful than all the weapons, all the armies and all the emperors of this world." | his speech as printed by ThePrint ("Great Speeches", 20 Jan 2024). The headline's "AIR blacked it out" is not sourced in the article, so it is left out |
| Prasad performed the installation on 11 May 1951 | Wikipedia "Somnath Temple" |
| Next: Mallikarjuna, where Shiva and Parvati come to visit their son | Shiva Purana, Kotirudra 15 (Episode 3) |

## Pictures
| what | file | source and licence |
|---|---|---|
| the "gates" in Agra Fort's arsenal | `assets/som2/gates_iln.jpg` | Wikimedia Commons, Illustrated London News, 1872; public domain |
| the Ram Mandir, Ayodhya | `assets/som2/rammandir.jpg` | Wikimedia Commons, Prime Minister's Office, 22 Jan 2024; GODL-India (credited on screen) |
| Rajendra Prasad | `assets/som2/prasad.jpg` | as Episode 1 (signed portrait, 1962; public domain) |
No photograph of Prabhashankar Sompura with a clear licence was found, so he gets the blueprint and his name in gold. The
Commons photo of Chandrakant Sompura (CC0 by an uploader named "Chandrakant") looks like a press photo, so it's not used.

## Voice notes
"Kergelen" for Kerguelen (whisper heard "Karguana"), देवदार for deodar ("dead order"), बाण स्तंभ, ग़ज़नी, मुंशी,
प्रभाशंकर सोमपुरा. The first take dropped "the government has nothing to do with it"; "But Nehru said no, the government…"
fixed it.
