# Ad 121 · 12 JYOTIRLINGAS, Episode 2: Somnath II, the arrow and the fight over Somnath (second re-cut, 28 Nov)

Second re-cut (owner, 28 Nov): "the whole video has become political". Keep the first 8 s (a very good hook); then
promise the fight and its twist for the end, do the arrow facing south and the geography (as in the first cut), then wrap
up quickly with the politics, no recent politics (no Rahul Gandhi, no Modi): up to the Ayodhya connection is fine.
3D style, girish VO (pace 1.26; the arrow lines and the short gov2 are the first cut's takes), Lyria score take 2 in four
pieces (see `tools/som2_sfx.mjs`), −14 LUFS. 95.2 s (the voice ends at 88.4 s; the card holds 6.2 s). Earlier cuts: the
first (118.6 s: the arrow, the gates, the builder) is commit c29caa6; the political re-cut (96.6 s, to January 2026) is
commit 4cff6c5.

Files: `src/scenes/som2.js` (the scene), `som2_props.js` (kergInset, blueprint, vsCard, choicePills; threeQ and
askPills are left from the first cut), `som2_tl.js`, `som2_vo.js` (from `tools/som2_vo.json`), `som2_cover.js`;
`tools/som2_sfx.mjs`.

## Beats
| time | beat | picture |
|---|---|---|
| 0–2.3 | Hook: "Raiders broke this temple FIVE TIMES." | frame 0 the temple whole at sunset (caption up); a red flash, night, it breaks; 1026 1299 1395 1451 1706 stamp in |
| 2.3–4.5 | "But its biggest fight… was in DELHI." | the map: a red line Somnath → New Delhi; THE FIGHT · 1951 |
| 4.5–8.2 | "India's PRIME MINISTER did not want the PRESIDENT at its opening." | Nehru VS Prasad, the photos popping on their words |
| 8.2–13.6 | The promise: "That fight, and its TWIST… we'll get to it at the END." | the VS card; THE TWIST? then AT THE END stickers |
| 13.6–15 | "First… this ARROW." | the arrow on the sea wall at sunset, its dashed line drawn out to sea |
| 15–23.8 | The Baan Stambh and its line | the pillar; the Sanskrit line and its English |
| 23.8–41.5 | The line due south | the globe: 7,800 km of ocean, Kerguelen (inset at 1:10m, ~35 km in red), Antarctica, pull out: 10,330 KM · ONE ISLAND |
| 41.5–44.2 | "Now… back to the FIGHT in DELHI." | the map again, Somnath → New Delhi, THE FIGHT · 1951 |
| 44.2–62.7 | 1951 | Munshi; "Government has nothing to do with it"; the letters of 2, 10, 13 March typed out |
| 62.7–64.8 | "AND HE WENT." | his photo, his name in gold, 11 MAY 1951; the temple rebuilds at sunset |
| 64.8–67.5 | The twist: both Congress | the VS card, CONGRESS stamped on both, SAME PARTY |
| 67.5–74.3 | 1990 | the map: Advani's rath yatra, a saffron line Somnath → Ayodhya |
| 74.3–80.7 | The Sompuras | the blueprint, PRABHASHANKAR SOMPURA; the Ram Mandir, CHANDRAKANT SOMPURA |
| 80.7–85 | Ask: NEHRU or PRASAD? | the VS card, two pills (one colour, no side taken) |
| 85–89 | Next | the map: Mallikarjuna |
| 89–95.2 | Card | as Episode 1 |

## The series' rule here
The raider of 1026 is "the raider" (his tomb in Ghazni), never named on screen, in the voice or the caption. Rebuilders
and the builder are named in gold.

## Facts used
| claim on screen / in the voice | source |
|---|---|
| Raiders broke the temple five times: 1026, 1299, 1395, 1451, 1706 (the raiders never named) | Wikipedia "Somnath Temple" (as Episode 1's Facts used) |
| The Baan Stambh (arrow pillar) on Somnath's sea wall; its line: आसमुद्रान्त दक्षिण ध्रुव पर्यन्त अबाधित ज्योतिर्मार्ग ("from this sea to the South Pole, an unbroken path") | the inscription at Somnath (as Episode 1 and the first cut, c29caa6); its age is not recorded, so none is given |
| Due south of Somnath (70.40139° E): ~7,800 km of ocean, then Kerguelen (France; 49.056–49.351° S and 49.408–49.433° S, ≈ 35 km of land on the line), then Antarctica at ≈ 72.0° S, 10,330 km in all: one island in the way | our own check on Natural Earth 1:10m land (`tools/world_land.mjs`), as in the first cut |
| Munshi, a minister and head of the Somnath Trust, wanted the Government of India involved; he was overruled by Nehru | Wikipedia "Somnath Temple" (Thapar 2004, pp. 197–198) |
| Nehru told Parliament "Government has nothing to do with it" | Selected Works of Jawaharlal Nehru, 2nd series, vol. 16 pt 1, pp. 270, 603–612, as excerpted by National Herald (5 Aug 2020) |
| 2 March 1951, Nehru to the President: "I confess that I do not like the idea of your associating yourself with a spectacular opening of the Somnath Temple." | same |
| 10 March 1951, Prasad's reply: the temple was built "entirely with private subscriptions"; he visited other places of worship too; he couldn't refuse an invitation from the Rajpramukh (chairman of the trustees) | same (paraphrased there, so only "entirely with private subscriptions" is quoted on screen) |
| 13 March 1951, Nehru: "if you feel that it will not be right for you to refuse the invitation, I would not like to press my point any further." ("Nehru let it go") | same |
| (cut from this version, kept for the record) 11 May 1951, Prasad at Somnath: "This faith and creative energy are more powerful than all the weapons, all the armies and all the emperors of this world." | his speech as printed by ThePrint ("Great Speeches", 20 Jan 2024). The headline's "AIR blacked it out" is not sourced in the article, so it is left out |
| Prasad performed the installation on 11 May 1951 | Wikipedia "Somnath Temple" |
| Next: Mallikarjuna, where Shiva and Parvati come to visit their son | Shiva Purana, Kotirudra 15 (Episode 3) |
| Nehru and Rajendra Prasad were both Congress leaders | Wikipedia "Rajendra Prasad" (President of the Indian National Congress 1934, 1939, 1947); "Jawaharlal Nehru" |
| 25 Sept 1990: the BJP's L. K. Advani began the Ram Rath Yatra for Ayodhya at Somnath (it never reached Ayodhya: he was arrested in Bihar on 23 Oct) | Wikipedia "Ram Rath Yatra"; Advani, My Country My Life (2008): Somnath's "powerful symbolic value" |
| Prabhashankar Oghadbhai Sompura was the architect of the new temple; he integrated the old recoverable parts with the new design | Wikipedia "Somnath Temple" (Architecture; Scriver & Srivastava 2015) and "Artwork" (old panels set in on the south and south-west, told apart by the stone's colour) |
| He was awarded the Padma Shri | Wikipedia "Sompura Salat" (year disputed, 1973 or 1974, so none on screen) |
| His grandson Chandrakant Sompura designed the Ram Mandir, Ayodhya; Padma Shri 2025 | Wikipedia "Chandrakant Sompura" (PIB, 26 Jan 2025). Photo: "Ram Janmbhoomi Mandir, Ayodhya Dham.jpg", PMO, 22 Jan 2024, GODL-India |

## Pictures
| what | file | source and licence |
|---|---|---|
| Jawaharlal Nehru | `assets/som2/nehru.jpg` | Wikimedia Commons "Shri Jawaharlal Nehru.jpg", Prime Minister's Office, c. 1950s; GODL-India (credited on screen) |
| the Ram Mandir, Ayodhya | `assets/som2/rammandir.jpg` | Wikimedia Commons, Prime Minister's Office, 22 Jan 2024; GODL-India (credited on screen) |
| Rajendra Prasad | `assets/som2/prasad.jpg` | as Episode 1 (signed portrait, 1962; public domain) |
No photograph of Prabhashankar Sompura with a clear licence was found, so he gets the blueprint and his name in gold. The
Commons photo of Chandrakant Sompura (CC0 by an uploader named "Chandrakant") looks like a press photo, so it's not used.

## Voice notes
Re-cut: मुंशी, आडवाणी, जनेऊधारी, प्रभाशंकर सोमपुरा; whisper heard every line right. No photos of living politicians (Advani, Rahul
Gandhi, Modi): typed cards and party chips (BJP saffron, Congress blue), the same treatment for both sides.
First cut: "Kergelen" for Kerguelen (whisper heard "Karguana"), देवदार for deodar ("dead order"), बाण स्तंभ, ग़ज़नी, मुंशी,
प्रभाशंकर सोमपुरा. The first take dropped "the government has nothing to do with it"; "But Nehru said no, the government…"
fixed it.


The 2017 register (Rahul Gandhi) and January 2026 (Modi, Congress's reply) beats were cut in the second re-cut (owner: no recent politics); their sources are in commit 4cff6c5.
