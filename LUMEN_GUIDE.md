# The Lumen style

Read this before making a reel in the **Lumen** style (see [STYLES.md](STYLES.md)). Everything is drawn as **lines of
light** on a deep night: a thin hot core, a gold or coloured halo (two blurred copies laid back additively), faint
fills, star dust. It is built for the **infinite zoom**: a chain of worlds, each drawn inside the one before at the
centre of the frame, so the camera dives forever, and when the last world holds the first, the reel is a seamless loop.
Made in Dec 2026 by Opus for `reel/where-god-lives` ("Where does GOD live?": Vishnu → a universe → the Milky Way → the
Sun → the Earth → Bharat → a town → a girl praying → the lotus of her heart → Vishnu).

![the cast](docs/lumen_sheet.jpg)

**Use it for** scale and wonder: cosmic zooms, "how big is…", one thing inside another (the universe in Krishna's
mouth, Hanuman's heart, the mandala inside the bindu), sacred geometry, loops that pay off on the replay. Code-drawn
line light, so no AI label. Not for comedy or acting faces (Painted, Cel).

## Files
| file | what it is |
|---|---|
| [src/lumen.js](src/lumen.js) | the engine on cine.js: `LU` (palette, glow levels), line helpers whose widths are SCREEN px at every zoom (`luS` stroke, `luF` faint fill, `luSolid` erase-behind + fill + outline, `luDot`, `luGlow`, `luStars`, `luRays`, `luPath`, `luCirc`, `luEll`), the chain (`luChain`, `luDrawChain`, `luFrame`), `luFrameWorld` (one world alone), lettering (`luHeadline`, `luSmall`, `luPow` for 10ⁿ) |
| [src/lu_cast.js](src/lu_cast.js) | the worlds: `luVishnu` (four-armed, standing on a lotus over the ocean, halo and prabhavali; `eggs` universes rising out of him; `sc` scale), `luEggMini`, `luBrahmanda`, `luMilkyWay`, `luSolar`, `luGlobe` (orthographic Earth from Natural Earth, India centred), `luIndia` (outline, rivers, city and village lights), `luTown` (aerial, procedural), `luGirl` (praying, `heart` glow beating), `luHeart` (the heart lotus, Chandogya 8.1); helpers `luSym`, `luLimbPath` (round-capped limb outlines), `luPetal`, `luChakra`, `luConch`, `luLotusBud`, `luHand`, `luDiya`, `luPulse` (lub-dub) |
| [lumen.html](lumen.html) | the studio page; on main it shows [src/scenes/lu_sheet.js](src/scenes/lu_sheet.js), the cast sheet. Loads `src/data/world_land.js` and `src/data/india_geo.js` for the Earth and India |

## Start a reel
1. Branch off main; `cp lumen.html studio.html`, load `src/config.js` instead of the inline PROJECT and your scene
   instead of the sheet.
2. Build the chain and draw it in one shot:
```js
const P = PROJECT.duration;
const WORLDS = [{ s: 1 / 10, draw: (c, o) => luVishnu(c, { ...o, P }) }, { s: 1 / 15, draw: luBrahmanda }, …];
const CHAIN = luChain(WORLDS, { P, dwell: [[0, .02, .9, .32], …] });   // [world, where 0..1, how much slower, width]
SHOTS.push({ a: -1, b: P + 1, draw(c, u, t) { luFrame(c, t, CHAIN); } });
say(-1, 3.5, 'Every *UNIVERSE* | flows out of *HIM*.', { at: … });      // frame 0 lit; repeat at P - 1 for the loop
```
3. Time captions from `CHAIN.tOf(k, h)` (when world k is h of the way into its zoom), never by hand: changing one
   world's `s` moves every time after it. Sound reads the same clock (see `tools/godzoom_sfx.mjs`: it loads the scene
   in a vm).
4. Render at 30 fps (`--fps=30`): the zoom judders at 24. ~20 ms a frame; 30 s takes ~5 min.

## The chain
- A world's frame is 1080 × 1920 units, (0, 0) at its centre, where the next world sits `s` times as big. Compose every
  world so its portal is the centre (rotate the globe, offset the galaxy's core, put the girl's heart there).
- The **child draws the portal**, never the parent: the parent leaves a soft glow there. Where two worlds must agree
  (globe → India), make the scales match (`s = 7.33 / 28`: a degree on the globe = a degree on the map).
- The zoom is a log-zoom whose speed is periodic: `dwell` slows it where the eye must read, and the speed is the same
  across every seam, so there are no jolts. Time per world ∝ ln(1/s) plus its dwells.
- Each world fades in as it grows (`fadeIn`, default [-1.05, -.6] in zoom steps) and out as it flies past (`fadeOut`,
  [.45, .9]). A perspective switch (a town from above → a girl from the front) wants a late fade-in and an early
  fade-out ([-.7, -.25] / [.3, .75]): the girl appears as a lit window in the courtyard.
- Detail by zoom: inside `draw`, `o.z` is the world's scale; skip stars when it's small (`lod`). Dots and lines keep
  their screen size, thickening slowly as they come close (`luW`, `luR`).
- Never name an option `k`: `o.k` is the world's index (a Vishnu scaled by 0 vanished; use `sc`).

## Drawing
- Outline + faint fill (`a` .06–.22), never solid paint; colour is in the line. Skin glows `LU_SKIN` blue for Vishnu.
- Overlaps: `luSolid` erases what is behind before it fills and strokes, so a front arm hides the body's lines. Draw
  back to front: back arms, dhoti, torso, face, front arms, the garland last.
- Additive light blows out where many dots stack (a galaxy's core, India's cities): keep counts and alphas low there.
- Keep a dark band behind the captions (the scene's gradient at y 1180–1500).

## Sound
A Shepard–Risset glissando tied to the zoom's clock is the infinite zoom in sound (it rises forever, slows with the
picture). Continuous beds are rendered P + 3 s and the tail folded over the head; events wrap round the loop.
