# Ad 166: "Why does the VAISHNO DEVI yatra stop at these places?"

One unbroken camera flight (no cut from frame 0 to the card), Katra to Bhairon temple and back. Blender plates (EEVEE) + VO (Sarvam girish_en_devotional) + Lyria + SFX, 9:16, 81.9 s, no price on the card. Format taken from the owner's reference (`ig_india_in_a_minute.mp4`): rush, glide, rush. **Second cut (31 Dec):** "And the last stop isn't hers. Watch till the end." added at 6.6 s (the opening glide is slowed, everything after is 3 s later than the times below), a new tired line, "Follow me for more stories like this" over the card.
World kit `blender/rk/yatra.py` (real terrain, the real road from OpenStreetMap, forest, hill town, crowd, light, flight), scene `blender/vaishno.py`, flight and acting `blender/vaishno_fly.py`, people `blender/yatra_people.py`, 2D layer `src/scenes/vaishno.js`, sound `tools/vaishno_sfx.mjs`.

| s | Voice | Picture | Light |
|---|---|---|---|
| 0–6.2 | Why does the VAISHNO DEVI yatra stop at these places? Because MAA stopped there first. She was being FOLLOWED. | The whole mountain; a light runs up the real road and five columns rise, each named. The question is up on frame 0. | early morning |
| 6.8–13.3 | At a village feast near KATRA, a man named BHAIRON wanted to marry her. She walked away, to this mountain. He followed. | Down into the bazaar. Maa as a figure of gold light among today's pilgrims; Bhairon, a dark yogi, steps out after her. | morning |
| 14.2–20.5 | First stop: BANGANGA... an ARROW into the ground... WATER came out. | Through the gate, over the trees, to the ghat. The arrow of light; the rock opens. | day |
| 21.7–27.3 | CHARAN PADUKA. Here she turned around... He WAS. | Her footprints; over her shoulder down the road; a snap zoom on him. | afternoon |
| 28.4–35.2 | ARDHKUWARI, she hid in a cave. For NINE MONTHS... GARBH JOON. | Up the hairpins, into the cave; nine moons pass over her; the camera squeezes through. | sunset |
| 36.0–40.8 | Are you TIRED, walking all these steps? Just say: *JAI MATA DI!* | Out into the night; the lamp-lit road; the whole hillside throws up its arms. | night |
| 41.1–45.6 | At the HOLY CAVE she stopped walking. She turned... and cut off his HEAD. | Bhawan; the lamps dim; one stroke of light. | night |
| 46.9–50.1 | It fell on that hill, a kilometre and a half away. | A comet of light crosses to the hill, which lights. | night |
| 51.0–58.8 | No statue. THREE PINDIS: Maha Kali, Maha Lakshmi, Maha Saraswati. | Into the cave: three natural stones, crowned. | lamps |
| 59.8–67.2 | BHAIRON? Dying, he asked her to FORGIVE him. She did. His temple is the LAST STOP. | Up to the hill at first light; he kneels, turns to gold, and becomes the light on the temple. | dawn |
| 68.5–73.7 | They say you go only when MAA CALLS. Has she called YOU yet? | The camera pulls away to the view the reel began with, every stop lit. | sunrise |
| 73.7–78.9 | Follow me for more stories like this. | The nine books, rishikatha.com. | |

## Facts used
Source for the story: the Shri Mata Vaishno Devi Shrine Board (maavaishnodevi.org: about the shrine; Bhawan; the story of Pandit Shridhar; legacy site, Katra to Bhawan), with Jammu Tourism's Katra page. Read through search extracts: the site refuses automated reading.
- Bhairon Nath, at the bhandara given by Pandit Shridhar near Katra, was infatuated with the girl and pressed her to marry him; she left for the mountain and he followed.
- She halted at Banganga, Charan Paduka and Adhkwari (Ardhkuwari). Banganga: Langoor-Veer, who was with her, was thirsty; she shot an arrow into the ground and water came out. Charan Paduka: she paused and looked back to see if Bhairon was still following; her footprints are worshipped there.
- Ardhkuwari: she stayed in the cave for nine months; it is called Garbh Joon, and pilgrims crawl through it.
- She beheaded him at the mouth of the holy cave; the head fell on the hill where Bhairon's temple stands, about 1.5 km away. He repented and asked forgiveness; she granted that no pilgrimage to her would be complete without a visit to his temple.
- The holy cave holds no statue: three natural pindis. As the devotee sees them: Maha Kali on the right, Maha Lakshmi in the middle, Maha Saraswati on the left.
- The road is OpenStreetMap's (ODbL, credited on the card), the terrain real elevation data: horizontal scale .35, heights raised 18 % more.

## Not claimed, or changed for the picture
- "As the Shrine Board tells it" is on screen: other tellings of her birth and of Bhairon differ.
- No total distance is given (sources say 12 to 13.5 km).
- "They say you go only when Maa calls" is the pilgrims' own belief (bulava).
- Buildings are not surveys of the real ones. Bhairon's temple stands on the crest just above its map point. The interiors of both caves are imagined; photography is not allowed in the holy cave.
- Bhairon is not a monster: a dark yogi, forgiven and worshipped. The beheading is a stroke of light, no blood.

## Cover
A separate poster, not a frame: scene `blender/vaishno_cover.py` (Cycles, clear sky, run with no arguments for full size), sky and gold lettering `src/scenes/vaishno_cover.js`, composed by `node render.mjs --page=cover.html --stills=0.2`. The temple on it is imagined, not the real Bhawan.
