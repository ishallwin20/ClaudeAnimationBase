# Animating Clawd

Read this whole file before you draw anything. It covers how to make a short, hand-painted cartoon, starring Clawd or any character you design: the rules and animation principles that make it look good, the workflow that catches mistakes, and the full reference for the character and the engine.

The person prompting you decides **what** the video is about. This guide decides **how** it's made. If they ask for something the rules below forbid (a caption, a 3D spin), do what they ask.

**No design here is final.** Clawd, the emotions, the props and the helpers are a starting point, not a limit. Change any of them, Clawd's own design included, and add whatever new characters, props or emotions the idea needs. Paint new things with the same tools and rules, so they belong with the rest.

Look at the model sheets first:
- [docs/emotions.jpg](docs/emotions.jpg): all 31 emotions.
- [docs/views.jpg](docs/views.jpg): the five key views, the motion helpers and the hats.

---

## The three goals

Every rule below serves one of three goals.

- **Handmade.** The video should look like someone painted it by hand, frame by frame. That means brush strokes, ink lines that boil, flat 2D and no lettering.
- **Alive.** Something is always moving and something is always happening. Faces act instead of snapping, and characters are big enough to feel.
- **One piece.** It's one short film, not a pile of clips. Plan it before you draw it, and link every scene to the next.

Underneath all three, the viewer has to be able to follow it. Timing (rule 4) is the rule models get wrong most often.

## The rules

### 1. The medium is solid: brush strokes, flat 2D, boil

- **Paint everything with p5.brush through `paint()` and `inkLine()`.** Characters get flat `wash` colour plus an ink outline. Backgrounds get soft watercolour `fill` shapes, usually with no outline or a thin one. Never use plain p5 shapes (`rect`, `ellipse`, `fill()`): they look like 2000s Flash.
- **The linework boils.** `jit()` and `random()` are reseeded 12 times a second (`BOIL`), so every drawing wobbles slightly, like hand-drawn animation. That's the look; don't fight it. For anything that must stay put from frame to frame (star positions, tuft heights), use `hash(i)`. Give each separate element its own seed with `boilSeed(key)` (see Engine), or one moving thing makes everything drawn after it jitter.
- **Everything is flat 2D. Never project 3D.** Don't rotate a box in perspective, don't use `rotateY` or WEBGL 3D and don't fake depth with math. Clawd turns through **drawn key views** (front → 3/4 → side → back 3/4 → back), exactly like a cartoon model sheet: see `turn()` and `spinView()`. Depth comes from overlap, scale and colour (farther = smaller, bluer, paler), never from a projection.
- **Light is the one exception.** p5.brush mixes colour like pigment, so a yellow glow painted over blue turns green, and a thin wash over it turns grey. Use `glow()` for anything that shines: it adds real light, under the paper grain.
- **Soft palette, no pure black or white.** Use `PAL.ink` for black and `PAL.cream` or `PAL.paper` for white. Keep colours soft and harmonious, and keep Clawd clearly readable against the background.

### 2. No text

- **Show it, don't write it.** Models overuse text. No captions, no titles, no labels on objects, no signs, no speech bubbles with words, no words on screens, no "ZZZ" typed in a font.
- **Clawd's reactions are painted marks, never letters**: `!`, `?`, zzz, sweat, hearts, a bulb, a rain cloud. Use the emotes (see the reference).
- **A sign that repeats the story is the classic failure.** If Clawd holds a sign saying "I'm lost", the shot has failed. Show Clawd being lost: looking left, then right, the map upside down, a sweat drop.
- If the prompt truly needs a word (a name, a shop sign that is the joke), use `letter()`. Paint it into the scene, keep it to one or two words and use it once.

### 3. Something happens in every scene

- **Every shot needs an event:** something changes between its first frame and its last. Clawd wants something, finds something, tries, fails, reacts or gets it. "Clawd stands in a meadow being cute" is not a shot.
- **One focal action at a time.** Stage it with a clear silhouette and nothing competing for attention, so it reads at a glance.
- **Cause, then reaction.** When something happens, Clawd reacts to it: a take, an emotion change, a turn toward it. The reaction is often the funniest part, so give it time.
- **Pay it off.** Whatever you set up in a shot (a door, a sandwich, a strange noise) gets resolved on screen, in that shot or a later one.

### 4. Timing: model the viewer

Timing turns a set of drawings into a story. It's also where generated animation fails most often: everything moves at one brisk speed, events pile on top of each other, and moments are over before anyone understands them.

You know what happens because you wrote the code. The viewer doesn't: they see it once, at full speed, for the first time. **For every moment, ask what the viewer needs to understand and how long that will take them, and time it for that.**

- **Write the reads.** For each shot, list in order what the viewer has to understand. Each item is a *read*. Every read needs time for the eye to find it, time to understand it, and a moment to register before the next thing starts. Small, distant, fast or subtle things take longer to find and understand than big, central, obvious ones.
- **One read at a time.** Don't start a new read while the viewer is still taking in the last one. When two things happen at once, the viewer sees only one of them. Put a cause and its reaction in sequence, not on top of each other.
- **Fast actions, slow meanings.** A motion can be very quick if it's anticipated, but what it means needs held time. Anticipation tells the viewer where to look before the action, and the hold after it lets them understand it. Move quickly through what doesn't matter to the story, and spend time on what does. That contrast between quick and held is what gives a film rhythm; one constant speed, fast or slow, makes it flat and hard to follow.
- **Lead the eye.** The viewer looks at whatever moves, is bright, is big or is being looked at. Before an important read, get their eye to the right place (a character looks at it, the camera moves to it, it moves or lights up first), and give the eye time to get there.
- **Let the reads set the length.** A shot is as long as its reads need. A shot with many reads can't be short, and a shot whose reads have all landed shouldn't be padded. That includes the last shot: its final read needs time to land before the video ends.

For a worked example, see how the demo times its ending, at the end of this guide.

### 5. Alive

- **Nothing is ever still.** Every emotion has its own idle motion (`feel()`), cameras drift or push, grass sways, stars twinkle and the linework boils. A frozen frame reads as a bug.
- **Faces act, they never snap.** Change moods with `emotions()`. It does anticipation, a squint, a take and overshoot around every change. Never swap `eyes`/`mouth` by hand between two frames.
- **Move like a cartoon, not a machine.** Every move follows the animation principles in the next section.
- **Clawd is big.** In a medium shot, `u` is about 20–28 (Clawd is 10u wide, 8u tall). In a close-up it's 40–70. Tiny Clawds (u < 12) are for wide establishing shots only, and never for the whole video.
- **Everything moves on a beat.** `PROJECT.bpm` drives every idle, bounce and dance, so the whole film shares one pulse. Put the hits on beats (`pulse()`, `beatN()`), even with no music.

### 6. Transitions always

- **Every seam gets a transition:** into the first shot, between every pair of shots and out of the last one. Never start on a hard frame, and never just stop.
- **Pick a transition that belongs to the story**, and don't default to the same one every time. Some options:
  - a brush wipe (`brushWipe`)
  - an iris or shaped iris (`iris`, `irisShape`)
  - a whip pan with a smear
  - a match cut (the same shape or motion across the cut)
  - a cut on action (cut mid-move, and finish the move in the next shot)
  - a camera move that carries through into the next shot
  - a fade or push from paper or black
- A plain cut is fine only when it's on action or a deliberate smash cut.
- **Changes inside a shot are transitions too:** emotions go through `emotions()` and turns go through `turn()`. Props arrive and leave on arcs, never popping in.

### 7. One piece: a vision before any code

- **Storyboard first**, in writing, before you write any scene code (the workflow below has the format). If you're working with a person, show them the storyboard and let them react before you build.
- **One world.** Pick a palette and a setting that carries through, with a colour arc across the video (e.g. cold night → warm dawn as Clawd's mood lifts).
- **One thread.** The story has a beginning, a middle and an end, and Clawd's emotional arc follows it. Plan the emotion keys across the whole video, not per shot.
- **Rhyme the ending with the opening:** the same place, pose or motif, changed. It makes the film feel whole.
- **Link scenes:** motion continues across cuts, and screen direction stays consistent (if Clawd travels right, keep travelling right). Props and characters carry over.

---

## Animation principles

These are the classic principles of character animation, as they apply here. Most of them fix one problem: motion written as code comes out mechanical, because code moves every part at once, on the same curve, by the same amount.

- **Anticipation.** Before a big move, make a small move the opposite way: a crouch before a jump, a wind-up before a throw, a squint before a take. It tells the viewer something is coming and where to look. `jump()` and `emotions()` build it in.
- **Squash and stretch.** Bodies squash on impact and stretch when they move fast, keeping their volume (`sq`).
- **Slow in, slow out.** Almost nothing moves at a constant speed. Things ease out of one pose and into the next. A plain `lerp` over time looks mechanical, so run its progress through an easing (`ease`, `easeIn`, `easeOut`, `backOut`).
- **Weight.** How something starts and stops says what it weighs. Heavy things take longer to get going and to stop, and land with little bounce. Light things snap into motion, bounce and flutter to rest.
- **Arcs.** Living things move on arcs, not straight lines: thrown props, hops, arm swings, head turns (`arcPt`).
- **Overlapping action and follow-through.** Don't move every part at once. The eyes lead, the body follows, and arms, hats, props and tails drag behind, overshoot and settle last. Offset each part's timing a little from the one it hangs off (`spring`, `ring` and `backOut` for the settle).
- **Avoid twinning.** Code copies values, so both arms end up at the same angle, both eyes blink together and a crowd bounces in unison. Give one arm the action and the other something smaller, and offset timings, phases and `seed`s between characters.
- **Exaggeration.** Push poses, takes, squash and leans further than feels natural. In a short cartoon, subtle reads as nothing. If it looks like too much on the sheet, pull it back.
- **Strong key poses.** Each shot's storytelling poses should read as stills, with a clear silhouette and the body leaning into what it's doing, before any motion goes between them. If the key poses don't read, the motion won't fix it.
- **Show the thought.** A character notices, thinks, then acts, and the eyes move first. The viewer understands a choice when they see it being made.
- **Secondary action.** Small actions that support the main one (a hat bobbing, an emote popping, grass stirring) add life, but they never compete with it.

---

## Workflow

### 1. Storyboard

Write `STORYBOARD.md` before any scene code:

```
Logline: one sentence. Clawd wants ___, but ___, so ___.
World: setting, a small palette, light, how the colour changes across the video.
Motif: the thing that recurs and pays off.
Clawd's arc: the emotion keys across the whole video.
Shots:
  A  start–end  [transition in: ___]  what's seen · the EVENT · Clawd's reaction · camera
     reads:  start–end  the first thing the viewer must understand
             start–end  the next one (where is the viewer's eye when it starts?)
             ...
  B  start–end  [transition: ___]  ...
  ...
  [transition out: ___]
```

The reads are the timing sheet. Give each one a start and an end, make sure each has time to be found and understood, and make sure no two important reads overlap. If a shot's reads don't fit its length, lengthen the shot or cut a read; don't squeeze them.

Check the storyboard against the rules:
- Is there an event in every shot?
- Does every read have time to land before the next one starts?
- Is there a transition at every seam?
- Is there any text anywhere?
- Does the ending rhyme with the opening?

### 2. Build

- Set `duration` (and `bpm`) in [src/config.js](src/config.js).
- Put your scene in a new file (e.g. `src/scenes/my_video.js`), wrapped in an IIFE, and end it with `shots([...])`. In [studio.html](studio.html), **replace** the `demo.js` script tag with yours.
- Build and check one shot at a time, in order.
- Within a shot, block the key poses first and check them as stills (`--sheet` at the key times). Add the motion between them once they read.

```js
// src/scenes/my_video.js
(() => {
  function park(t, lt, dur) {                        // t = video time, lt = time in this shot, dur = shot length
    camBegin(960 + 20 * Math.sin(lt * .6), 540, 1 + .02 * lt);   // slow drift and push: the camera is never dead
    paint(rectPts(-200, -200, W + 400, H + 400), { wash: PAL.sky, ink: null });           // background
    paint(ellPts(960, 1150, 1400, 380, 40, 2), { wash: PAL.sap, ink: PAL.ink, sw: 1 });   // ground
    const mood = emotions(lt, [[0, 'bored'], [1.2, 'surprised'], [1.7, 'excited']]);      // acted changes
    const hop = jump(lt, 2.2, 2.7, 3);                                                    // add poses that share fields
    clawd(960, 860, 26, { ...mood, dy: mood.dy + hop.dy, sq: mood.sq + hop.sq });
    const at = toScreen(960, 860 - 4 * 26);          // Clawd's screen position, for the iris
    camEnd();
    if (lt < .45) iris(...at, lerp(0, 1500, easeIn(lt / .45)));            // transition in
    if (lt > dur - .3) brushWipe((lt - (dur - .3)) / .6);                 // transition out (next shot finishes it)
  }
  shots([[0, park] /*, [3.5, nextShot], ... */]);
})();
```

### 3. Look at it: the review loop

You can't see motion by reading code. Render and look at every shot, several times, at three zoom levels:

```bash
# contact sheet: the shape of the whole piece (every shot's first, middle and last frames)
node render.mjs --sheet=0.1,0.8,1.6,2.4,3.1,3.9 --cols=6 --w=320 --out=out/check/sheet.jpg
# strip: EVERY frame of a moment (turns, takes, jumps, throws, transitions)
node render.mjs --strip=2.1:2.6 --cols=6 --w=320 --out=out/check/strip.jpg
# crop: full-resolution detail (faces, hands, contacts, glows); crop=x,y,w,h in frame pixels
node render.mjs --sheet=2.3,2.4 --crop=760,420,500,400 --w=500 --out=out/check/face.jpg
# crop-at: the same, following a WORLD point through each frame's camera (a foot or a prop on a moving shot);
# x,y in world pixels (or an expression evaluated in the page), w,h in frame pixels
node render.mjs --strip=2.1:2.6 --crop-at=960,700,500,400 --out=out/check/feet.jpg
```

Open each image and actually look at it. Check:

- **Read:** is the event of each shot clear from its sheet alone? Is Clawd big enough, and does Clawd separate from the background?
- **Timing.** You can't judge timing from single frames, so read it like a viewer:
  - Render the shot as a sheet at a fixed step (every 0.1–0.15 s) and read it in order.
  - At each frame ask: where is the viewer looking right now, and do they understand it yet?
  - Count the frames each read gets (24 frames = 1 s). A read that flashes by in a few frames, or shares its frames with another read, will be missed.
  - After each important moment, is there time to take it in before the next thing starts?
- **Motion:** in strips, does every move have anticipation and follow-through? Are there any pops, jumps or snaps between frames? Do the parts move at different times, or all at once? Is anything moving at a constant speed, or mirrored left and right? Are the poses pushed far enough to read?
- **Boil:** in a strip, each pair of frames that share a boil drawing should match except where something moves. Anything still that changes every frame needs its own `boilSeed()`.
- **Contacts:** do feet touch the ground? Do held things touch the arm tips? Do thrown things leave from the hand?
- **Transitions:** check the first and last 0.5 s of every shot and every seam. Does it open and close with a transition?
- **Rules:** is there any text? Is there any 3D? Is there any dead stretch where nothing is happening?
- **Colour:** any muddy glows (use `glow()`), pure black or pure white?

Fix what you find, then look again. **Budget:** at least one sheet per shot, a strip for every key motion and transition, and a crop for every face that carries the story. Contact sheets run about 0.1–1 s per frame, so this is cheap: don't skip it.

### 4. Render

```bash
node render.mjs --clip --out=out/video.mp4                      # the whole video, straight to MP4
node render.mjs --frames --workers=4                            # or: parallel + resumable JPEG frames into out/frames …
node render.mjs --encode --out=out/video.mp4                    # … then encode them
```

---

## Engine

### Files

| file | what's in it |
|---|---|
| `src/config.js` | `PROJECT = { duration, bpm, offset, w, h, audio? }` |
| `src/core.js` | canvas, palette, timing and motion helpers, `paint()`, camera, full-frame effects, `glow()`, lettering, paper, render hooks |
| `src/clawd.js` | Clawd: views, emotions, eyes, mouths, hats, emotes, moves |
| `src/bappa.js` | Bappa (chibi Ganesha) and Mooshak (his mouse), plus `modak()`; faces reuse Clawd's `EMO`, so `feel()` / `emotions()` drive Bappa too |
| `src/bal_bappa.js` | Bal Bappa: a baby Ganesha in a blue turban and shawl (`balBappa()`), sitting cross-legged or standing in shorts (`stand: 1`, `walk: phase`); same options and emotions as `bappa()`, model sheets at `?loop=balbappa` and `?loop=balstand`; `human: 1` is the human-faced baby Ganesha was born as (Brahma Vaivarta Purana), `part: 'head'` / `'body'` draws one half (a head that flies off), `?loop=balhuman`; `tusks` (size), `broken: 1` (Ekadanta: his left tusk a stump, Brahmanda Purana 3.42), `balTusk()` (the tusk on its own), `balTrunkTip()`, `?loop=ekadanta` |
| `src/vayu.js` | Vayu, the wind god as a courier (`vayu()`): (x, y) is his waist, a cloud tail instead of legs; `speed`, `shades`, `pack`, arm hooks; faces take `feel()` / `emotions()`; model sheet at `?loop=vayu` |
| `src/shiva.js` | Shiva sitting in lotus pose (`shiva()`): hand targets (`handL/handR`), `third` / `thirdGlow` (the third eye), `sniff`, `ganga`, Vasuki (`snakeUp`, `snakeEyes`), `only: 'body' / 'arms'` to draw a hug; emotions `serene` and `bliss`; `ash` and `groom` (the jewelled groom); `noLap`; **`shivaLie()`** draws him lying on his back (head left, hands behind his head, `thumb` for a thumbs-up, `peek`), `shivaLieChest()` is where a foot lands; `?loop=shiva`, `?loop=shivagroom`, `?loop=shivalie` |
| `src/kartikeya.js` | Kartikeya as a boy (`kartikeya()`): vel (`spearA`) and shield, `cover` (hands over ears), `walk`, a `head(u, sw)` hook over the face; `pal` draws other children on his rig (Surya's six in the Shani reels), with `feather: false`, `topknot: false`, `tilak: false`, `crown: 1` (a little kirita), `girl: 1` (plaits, a bindi, a lehenga) and `kick` 0..1 (a raised foot); `?loop=kartikeya` |
| `src/parvati.js` | Parvati standing (`parvati()`): hand targets, `lean`, `walk`, her own wink; `pal` recolours her into another woman (Shani's wife; `YSD_PAL` + `YSD_SKIN` is Yashoda), `crown: false`, `veil` (an odhni over her head), `eyeStars` (starlight in her eyes); hooks `behind` (extra arms, a halo) and `crown` as a function (another crown); `?loop=parvati`, `?loop=yashoda` |
| `src/lakshmi.js` | Maa Lakshmi on Parvati's rig (`lakshmi()`): golden skin, a rose-pink saree, a gold kirita with a lotus jewel, a halo (`halo`), four arms (the back pair raise lotuses, `lotuses`; the front right is open with gold coins pouring from the palm, `coins`, `coinsTo`; the front left holds a kalash of coins, `kalash: false`), her warm light (`glowK`); every `parvati()` option works; `lakshmiCoin()`, `lakshmiCoinRain()` (a full-frame shower), `lakshmiPalm()`; `?loop=lakshmi` |
| `src/nandi.js` | Nandi the bull in side view (`nandi()`): (x, y) is the ground under him; `walk`, `nod`, `kneel`, `lift`, `wind`, `snow`, `snort`, `tailPts` (his tail reaches along points to grab or wave), his own `eyes`; `nandiSeat / nandiHead / nandiMuzzle / nandiHornTip / nandiHoof` give world points; `pal` recolours him (`COW_PAL` + `COW_COL`: a Gir cow); `?loop=nandi` |
| `src/shailputri.js` | Maa Shailputri (`shailputri()`), built on Parvati: hand targets, `hair`, `trishul()` and `lotus()` props, `sit: 1` to ride side-saddle ((x, y) is then her seat: pass `nandiSeat(...)`); moods `gentle` and `delight`; `?loop=shailputri`, `?loop=pair` |
| `src/kamadeva.js` | Kamadeva, the god of love, as a young archer (`kamadeva()`): a sugarcane bow strung with bees (`aim`, `draw`, `twang`), flower arrows (`kamaFlowerArrow()`, `kamaArrowTip()`), `sit: 1` to ride, `burn` 0..1 chars him; his mount `kamaParrot()` (`flap`, `squawk`, `fly`, `only: 'body' / 'wing'` to seat a rider, `parrotSeat()`; `pal`, `ring`, `hat`, `brow` turn it into another bird: Garuda); `?loop=kamadeva` |
| `src/brahmacharini.js` | Maa Brahmacharini (`brahmacharini()`), the second Navadurga, built on Parvati: a plain saffron saree, a topknot, rudraksha (neck, ears, topknot) and no jewellery; a japa mala in `handL` (`mala`, `malaSwing`) and a kamandalu in `handR` (`pot`); `pray` (palms joined above her head), `oneFoot`, `aura` 0..1 (gold light, drawn first), `brows`, her own angry/determined eyes; `brahmachariniHand()` / `brahmachariniHead()`; `?loop=brahmacharini` |
| `src/chandraghanta.js` | Maa Chandraghanta (`chandraghanta()`), the third Navadurga as on the Book 3 cover: ten arms (`arms` 0..1 fans the four back pairs out: trishul, gada, khadga, kamandalu / lotus, bow, arrow, japa mala), a ghanta in `handL` (`ring`) and abhaya in `handR`, `backAt(k, s)` + `backOpen` pose the back hands (open palms) to coach, point or clap, the moon-bell on her forehead (`moonBell`, `moonGlow`), a halo ring, `aura`, `browL` / `browR` for one raised brow; props `gada()`, `khadga()`, `dhanush()`, `baan()`, `ghanta()`; `?loop=chandraghanta` |
| `src/menavati.js` | Queen Menavati (`menavati()`), Parvati's mother: a plum saree, silver streaks, a queen's crown; an aarti thali in both hands (`thali`, `flame`; `aartiThali()` on its own), `faint` 0..1 (tips over like a plank), `crossed`, her own `huff` mouth; `menavatiHand / Head / Thali()`; `?loop=menavati` |
| `src/boy.js` | a modern Indian boy of about six in a mustard tee and grey shorts: `boy()` sits cross-legged (`bow`, `hunch`, `breath`, `swipe` kicks his right elbow out, `rim` lamp light); `boyFront()` faces us holding something up in both hands (`eyes` open / read / happy / wide, `worry`, `tremble`, mouth `wobble`, `lookX` / `lookY`, `blink`, `brow`, `mouth` smile / grin / O, `blush`, `tilt`, `glow` on his face), hands at `handL` / `handR`, and `held(u, sw)` draws what he holds over his torso and under his hands; `?loop=boy` |
| `src/aarav.js` | Aarav (`aarav()`), the seven-year-old kid of the book-doorway reels: a messy mop with a cowlick, a turquoise tee with orange cuffs and a star, navy shorts. `pose`: `stand` (`walk`, `inhale` for a big breath, `tremble`), `sit` on a ledge (`kick`, `back` topples him, legs up) and `sleep` (the upper body, for a bed). 2-bone arms to `handL` / `handR` with hand shapes (`open`, `fist`, `claw`, `point`, `hold`), `pray: true` folds his hands (namaste); his own eyes and mouths (`mew`, `roar` + `mouthK`, `puff`, `smirk`, …) and `feel()` / `emotions()`; `brows`, `worry`; hooks `behind`, `hat`, `held`; `pal` + `hair: 'neat'` draw other kids; `aaravHand / Head / Mouth / Chest()`; `?loop=aarav` |
| `src/lion.js` | Sher, Maa Durga's lion (`lion()`), sitting up and facing us: a rust mane (`mane` puff, `maneDroop`, `wind`), `slump`, `inhale`, `lean`, `hx` / `htilt` / `nod`; 2-bone forelegs to `pawL` / `pawR` with paw shapes `rest` / `pad` (palm out; `beans` 0..4 light the toe beans to count) / `hold`; his own eyes (incl. `angry`, `tired`, `side`) and mouths (`talk` / `open` / `roar` + `mouthK`, `grin`, `frown`, …) and `feel()` / `emotions()`; hooks `behind`, `hat` (head space), `held`; `kind: 'tiger'` draws Chandraghanta's tigress; `lionPaw / Head / Mouth / Chest()`; `?loop=lion`. **`lionRun()`** draws him in side view: a gallop (`run`, `stride`), `leap`, `crouch`, `land`, `reach` (a paw slap), a 3/4 face, a `rider` hook (Durga at `lionRunSeat()`); `?loop=lionrun` |
| `src/owl.js` | Uluka, Maa Lakshmi's owl (`owl()`): a chibi white barn owl standing and facing us (the heart-shaped face, big dark eyes, a pale beak, buff wings with grey scallops, a white speckled bib); wings fold at his sides or reach as 2-bone arms to `wingL` / `wingR` with shapes `open` / `hold` / `point`; `hturn` turns his head all the way round (the face slides and squashes round the head, the back of the head shows at .5; `spin` adds speed lines), `hx`, `htilt`, `nod`, `puff`, `lean`; his own eyes (incl. `dazzle`, screwed shut with a tear, `angry`, `tired`, `side`) and beak mouths (`talk` + `mouthK`, `grin`, `smile`, `frown`…), `brows`, `worry`, `blush`; `shades` slides sunglasses down; hooks `behind`, `hat` (head space), `held`; `owlWing / Head / Beak / Chest()`; `?loop=owl` |
| `src/foil.js` | Gold foil number balloons (`foilDigit(d, x, y, h, o)`, 0-9, with a `glint`), their strings (`foilKnot()`, `balloonString(a, b, o)`) and night-sky fireworks (`firework(x, y, r, age, col, o)`); `?loop=foil`; first used in `reel/vahana-2027` |
| `src/vulture.js` | Jatayu and Sampati, the vulture brothers of the Ramayan (`vulture()`; gṛdhra = VULTURE, never an eagle): chibi birds facing us, a bare peach head with big glossy eyes, a hooked gold beak with a dark tip, a fluffy white ruff, brown feathers, fingered primaries. `who` 'sampati' (chocolate, a three-feather crest) / 'jatayu' (caramel, a curl of down); `age` 0..1 (white bushy brows, heavy lids, a stoop); `bald` 0..1 (Sampati after the Sun: bare skin, stubby wings) and `regrow` 0..1 (his new RED wings, Kishkindha 63.9); `burn`, `smoke`, `sweat`, `tears`; `fly` (feet tucked) with `vultureFlap(phase, amp)` for flapping; 2-bone wings to `wingL` / `wingR` with shapes `spread` / `open` / `point` / `hug` / `fold`; his own eyes (incl. `sparkle`, `swirl`, `focus`) and beaks (incl. `tongue`, `grit`); `part: 'body'` / `'wings'` to sandwich a brother under the wings; `vultureWing / WingTip / Elbow / Head / Beak / Eye / Chest()`; `?loop=vulture` |
| `src/village.js` | a north Indian village: its people on the shared rigs (`vElder()`, `vWoman()` with a `ghunghat`, `vOfficer()`, `vLadyOfficer()`), its places (`vLane()`, `vCourtyard()`, `vChaupal()`, `vRoof()`) and things (`vKhatiya()`, `vHookah()`, `vFire()`, `vChulha()`, `vMandap()`, `vJeep()`, `vSiren()`, `vBrawl()`); sheets `LOOPS.village`, `LOOPS.villageSets`. Give each woman her own `face` |
| `src/kuru.js` | Kurukshetra: `arjun()` with the Gandiva (`gandiva`, `sit`), `bhishma()`, `drona()`, `shakuni()`, the plain at dawn or dusk (`kuruField()`), `kuruArmy()`, the chariot (`kuruRath()`), `arrowBed()`; `'sad'`, `'teary'` and `'cry'` eyes use the character's own eyes (`worry`, `wet`); sheet `LOOPS.kuru` |
| `src/eklavya.js` | `eklavya()` (`glove`, `wrap`, `bow`, `king`; his right hand is on screen left) and `ekDraw()` (the bow drawn 0..1), the clay guru `clayDrona()` (`k` shapes it) and `clayDoll()`, the forest `ekForest()` (`time` day, rain, night, gold; `target`), `ekRain()`, `ekTarget()`, `dog()` (bark, `arrows`, sit, wag), `bigHand()`, Nishads `nishad()`, the young Kuru princes `princeKid()`. Sheet: `--loop=eklavya` |
| `src/stage.js` | a singer's world: `pratham()` (curly mop, headphones; `look` office, sing, star), `stageSet()` (spotlight, `red` buzzer wash), `crowdFront()` with phone lights, `backPerson()` queues, `nightStreet()`, `billboard()`, `studioRoom()` (a bedroom that builds into a studio), `bedLamp()`, `videoPhone()` with a view counter, `harmonium()`, `guitarChest()`, `micStand()`, `micHand()`, `cafeSet()`, `floatNotes()`. Sheet: `--loop=stage` |
| `src/durga.js` | Maa Durga, Mahishasura Mardini (`durga()`): red saree with a broad gold border, a fan-shaped mukut, a ring of fire (`fire`), a third eye (`eye3`), `wild` hair; ten arms holding the gods' gifts (Shiva's trishul in front, chakra · shankh · khadga · bow · vajra · arrow · gada · lotus fanned behind: `arms` 0..1, `gifts` per weapon 0..1 so they can arrive one by one, `backAt` / `backOpen`), `trishulA`, `chakraSpin`; standing or `sit: 1` riding Sher (`lionRunSeat()`); props `chakra()`, `shankh()`, `vajra()`; `durgaHand / BackHand / Head / Eye3 / TrishulTip()`; `?loop=durga` |
| `src/mahishasura.js` | Mahishasura, the buffalo demon (`mahishasura()`): a green chibi brute with buffalo horns, a curling moustache, tusks and a gold nose ring, a khadga and a shield (`dhal()`); 2-bone arms, `upper` (from the belt up, to emerge from the buffalo), `shake`, `sweat`, his own eyes (incl. `scared`, `swirl`) and mouths (`laugh`, `roar`, …). His buffalo form `mahishBuffalo()` in side view: `run`, `charge`, `rear`, `snort`, red eyes; `buffaloHead / Neck / Horn / Nose()`; the rig also takes `horns` ('buffalo' / 'short' / 'one' / 'none'), `hair` ('mane' / 'bald' / 'topknot'), `stache`, `ring`, `tusks` and a `hat(u, sw)` hook, for the other asuras; `?loop=mahishasura` |
| `src/asuras.js` | the other asuras of the Devi Mahatmya on Mahishasura's rig (`asura(x, y, u, { kind })`): `shumbha` (the demon king: violet, a tall gold crown), `nishumbha` (his brother: teal, a smaller crown), `chanda` (red-orange, one horn), `munda` (mustard, a shaved head with a topknot), `dhumra` (Dhumralochana: ash-grey, smoke rising from his eyes), `messenger` (small, a white turban with a peacock feather); every `mahishasura()` option works; `asuraHead / Mouth / Hand()`, `asuraCrown()`; `?loop=asuras` |
| `src/donkey.js` | a small fluffy grey donkey in side view (`donkey()`), Kalaratri's vahana: `walk`, `nod`, `kick` (a buck), `plant` (braced), `rear`, `ears` / `earL` / `earR` (flop ↔ pinned), `bray`, `grin`, `lick`, his own `eyes` (incl. angry, heart); `donkeySeat / Head / Muzzle / Ear / Hoof` give world points; `?loop=donkey` |
| `src/kalaratri.js` | Maa Kalaratri (`kalaratri()`), the seventh Navadurga as on the Book 7 cover plus the scriptures: `dark` 0..1 (golden Durga → night-indigo), `wild` hair, `eye3` (third eye), `fire` + `fireAge` + `fireDir` (a snort of fire), `bolt` / `boltSoft` (lightning necklace / night-light), `skulls` (the mala beads in), four arms (`arms`: spear and khadga raised; lotus and trishul in front), `sit: 1` on the donkey, mood `fierce`, mouth `roar`; `kalaratriHand / BackHand / Head / Eye3 / Nose / Neck / Mala()`; `?loop=kalaratri`, `?loop=kalaride` |
| `src/raktabija.js` | Raktabija, the blood-SEED demon (`raktabija()`): a cherry-red bean with a sprout on his head, stubby horns, a unibrow, one snaggle fang, purple shorts, noodle arms (`handL` / `handR`, hand shapes `fist` / `open` / `point` / `thumb` / `hold`) and a spiked mace (`mace`, `maceA`); `grow` 0..1 sprouts him out of the ground (seedling, then POP); `lod: 1` is a cheap far-crowd silhouette; his own eyes and mouths; hooks `hat`, `held`, `armL` / `armR`; `bloodSeed()` draws one ruby drop; `rbHand / Head / Mouth / Top / Belly()`; `?loop=raktabija` |
| `src/kali.js` | Maa Kali (`kali()`), built on `kalaratri()`: deep-blue skin, wild hair, the skull mala, a khadga, a kapala and abhaya, and HER TONGUE (`tongue`, `tongueLen`, `tongueWag`, `bite` 0..1 for the embarrassed "oops" bite, `tongueOff` to draw it yourself); `kaliMouth()`, `kaliTongueTip()`, `kaliTongue(path, w)` draws a tongue along any path (the red carpet); `?loop=kali` |
| `src/ravana.js` | Ravana, the ten-headed king of Lanka (`ravana()`): TEN heads in an arc on one mantle, each a fixed personality (`RV_HEADS`: 0 sleepy in a nightcap, 1 hungry, 2 show-off, 3 angry, 4 the boss in the tall mukut, 5 side-eye, 6 mine! with a gold tooth, 7 fibber, 8 stubborn, 9 prankster); per-head fields via `heads[i]` / `all` (eyes, mouth, hat, tilt, dx/dy, puff, bubble, sweat, emote, `hide`…), `spread` squeezes the row; TWENTY arms (a peacock fan behind, the front pair at his sides; `arm(a, s, k, def)` re-aims any of them, `front`, hand shapes, `held` props); `sit`, `young` (the ascetic), `effigy` (the Dussehra effigy); `rvHeadPos()`, `ravanaHead / Mouth / Hand / Chest()`, `ravanaLoneHead()` (one head anywhere), `rvHat()`; `?loop=ravana` |
| `src/bal_hanuman.js` | Bal Hanuman (`balHanuman()`), baby Hanuman as the Hanuman Chalisa paints him: golden fur, gold kundals, a curly tuft, the munja thread, a red langot, a sindoor tilak and a kajal dot, a long curling tail (`tail` 'curl' / 'stream' / 'droop'). `pose` 'sit' (legs out, soles to us), 'stand' (`walk`), 'fly' ((x, y) is his belly, so `rot` tilts him; `kick`); `wiggle` (the pounce), `belly` (a grumble); 2-bone arms with Aarav's hand shapes; his own eyes (incl. `sparkle` food eyes, `heart`, `swirl`) and mouths (incl. `aam`, the sun-sized gulp, `puff`, `chew`, `pout`, `yawn`), `drool`; `puff` + `cheekGlow` (the sun in his cheeks), `jaw` (the vajra's swelling) + `plaster`, `garland` (Indra's gold lotuses), `glowK`; `bhHand / Head / Mouth / Cheek / Jaw / Belly()`; `?loop=balhanuman` |
| `src/bal_krishna.js` | Bal Krishna (`balKrishna()`), little Kanha of Gokul, on Bal Hanuman's proportions: Vishnu's blue skin, kajal-lined eyes, black curls with a topknot, a pearl band and a peacock feather (`feather`, `featherWob`), the white Vaishnava tilak, a nazar dot, gold kundals, pearls with a crescent pendant, a yellow pitambar with a red border, a kardhani of bells, anklets, his flute tucked at the waist (`flute`). `pose` 'sit' (legs out, soles to us) / 'stand' (`walk`); `shake` (the head says no), `wiggle`; 2-bone arms with Aarav's hand shapes; his own eyes (incl. `innocent` puppy eyes, `scared`, `sparkle`, `heart`) and mouths (incl. `aam` wide open, `giggle`, `puff`, `chew`, `pout`); `cosmos` 0..1 puts the night sky inside the `aam` mouth (Bhagavata 10.8), `mud` 0..1 smears his face and hand; `bkHand / Head / Mouth / Belly / Chest()`; `?loop=balkrishna` |
| `src/cow.js` | the cows and calves of Vraja, Krishna's herd (`cow()`), not on Nandi's rig: a soft round cow in side view with her face turned 3/4 to us (big lashed eyes under a kind half-lid, a pink muzzle, ears out sideways, short horns painted with a band and gold tips, a red cord and brass bell); `calf: 1` (leggy, big head, round open eyes, horn nubs); `coat` 'gauri' / 'kapila' / 'shyama' / 'dhavala' / 'krishna' or `pal`; `walk`, `graze` 0..1, `lift`, `hop` (a calf's frisk), `tail`, `ear`, `bell`; eyes (incl. `heart`, `happy`), mouths `smile` / `chew` / `moo` / `tongue`; clues `tilak` (a Vaishnava U) and `feather` (tucked behind the ear); `cowHead / Muzzle / Hoof / Back()`; `?loop=cow` |
| `src/indra.js` | Indra, king of the devas (`indra()`, sitting): a gold kirita, a moustache, a blue sash; 2-bone arms, the vajra in his right hand (`vajra`, `vajraA`; `indraVajra()` draws one anywhere), `bow` (sorry), `puff`, `tint`; his white elephant `airavata()` in front view: four tusks, a red-gold caparison, flapping ears (`ear`, `earOut`), trunk 'down' / 'curl' / 'up' / 'limp', `puff`, `tint`, `indra` (his options: he rides on top); `airavataSeat / TrunkTip()`, `indraHand()`; `?loop=indra` |
| `src/shani.js` | Shani Dev (`shani()`), standing: dark sapphire-blue skin (the Matsya Purana's indranila), a black dhoti with a gold border, a violet sash, a tall gold kirita with a blue sapphire, long hair, a thin moustache; heavy-lidded eyes he keeps on his feet (`down`, `lid`, `bow`) and the cursed gaze (`glow`: violet irises and light); `walk` + `limp` (Parvati's curse: the left leg drags, the body dips), `pray` (palms joined), `cover` (hands over his eyes), `trishul`, 2-bone arms to `handL` / `handR`; his crow `shaniCrow()` (`flap`, `fly`, `caw`); `shaniHand / Head / Eye()`; `?loop=shani` |
| `src/yama.js` | Yama (Yamraj), the god of death, on Shani's rig (`yama()`; shani.js now takes `pal` and `stache: 'curl'`): slate-teal skin, red garments, a gold kirita with a ruby, a big curling moustache, red eyes (`glow` lights them), the coiled noose in his left hand (`pasha` 0..1) and a gold mace in his right (`gada`, `gadaA`); every `shani()` option works; `yamaNoose(pts, k)` is the rope in flight with a loop; `yamaBuffalo()` is his charcoal buffalo (Mahishasura's rig, eyes `'calm'`, a bell); `?loop=yama` |
| `src/vishnu.js` | Vishnu sitting (`vishnu()`), to ride Garuda: blue skin, a yellow pitambara, a tall kirita, the white-and-red Vaishnava tilak, a vanamala, four arms (the chakra spinning in the back right, `chakraSpin`; the shankh in the back left; the front pair free: a lotus and abhaya, `joined` for palms together; `four: false` is the two-armed king form, `garland` a jayamala, `wink`); `shesha()` is Adishesha, coils and a five-headed hood to seat him on; Garuda is `kamaParrot()` with `pal: GARUDA_PAL, ring: false, hat: garudaCrown, brow: true`; `vishnuHand / Chakra()`; `?loop=vishnu` |
| `src/narada.js` | Narad Muni standing (`narada()`): fair skin, a tall topknot with a rudraksha band and a white flower, the Vaishnava tilak, a saffron knee-length dhoti, a cream uttariya, a tulsi mala, his mahati veena over his left shoulder (`veena`, `strum`) and kartals (`kartal`, `clap`); `walk`, `sit: 1` (lotus pose, `mudra`), `pray`, `bow`, `puff` (pride), `cloud` (stands on a little cloud), `hat(u, sw)` hook over the topknot; his own eyes (incl. `smug`, `angry`) and mouths (incl. `grin`, `smug`, `scream`); **`monkey: 1`** swaps in the monkey face Vishnu gave him (Ramcharitmanas, Bal Kand); `naradaHand / Head / Eye / Mouth / Top()`; `?loop=narada` |
| `src/hanuman.js` | Hanuman grown up (`hanuman()`), on Narad's rig with its monkey face (stands at one height with Ram and Sita): golden fur, a gold mukut, kundals, a sindoor tilak, a crimson dhoti, the munja thread, a tail curling up behind him (`tail` 'curl' / 'droop', `tailSway`), his gada on his shoulder (`gada`, `gadaA`); **`sindoor`** 0..1 turns his fur and face vermilion (`sindoorTail` does the tail on its own); every `narada()` option works; `hanumanTail()`; `?loop=hanuman` |
| `src/jambavan.js` | Jambavan, the old king of the bears (`jambavan()`), on Narad's rig with a bear face (narada.js's new `face` hook, drawn instead of the head; `tilak: false` drops the tilak): dark brown fur, round ears, a cream muzzle, white bushy brows (they follow `brow`) and a long white beard, a pale chest crescent, a maroon dhoti, an ochre uttariya, a knobbly staff in his right hand (`staff`, `staffLen`; `jambavanStaff()` draws it anywhere), a little hunched (`bow` .15); every `narada()` option works (walk, sit, hand targets, eyes, mouths, flip); `?loop=jambavan` |
| `src/panchmukhi.js` | Panchmukhi Hanuman (`panchmukhi()`): `hanuman()` with his four other faces round his head, Narasimha (screen left), Garuda (upper left), Varaha (screen right) and Hayagriva (upper right), drawn in Narad's head space through the new `headBehind` hook so they bow and tilt with it; `faces: { narasimha: {...}, … }` each takes `grow` 0..1 (pops out from behind his head) and its own eyes (`normal` / `wide` / `closed` / `happy` / `angry` / `squeeze`), mouths (`smile` / `grin` / `O` / `roar` / `flat` / `frown`), `puff` (the inhale), `blush`, `lookX` / `lookY`; `pmHead(kind, x, y, s, o)` draws any one face anywhere (`'hanuman'` too), `pmFaceAt()` gives a face's centre or mouth, `pmWind()` is a puff of breath to a target. `makardhwaja()` is his son, half vanara half makara, on Bal Hanuman's rig (bronze fur, a teal langot, a helmet or `crown`, a fish tail, `spear`, `rope`); `asura(…, { kind: 'ahiravana' })` is the sorcerer-king of Patala; `?loop=panchmukhi` |
| `src/ram.js` | Shri Ram on Narad's rig (`ram()`): blue skin, a tall gold kirita, curls and makara kundals, a yellow pitambar, a maroon uttariya, the Kodanda across his back (`kodanda`); `lakshman()` (fair, a small crown); Sita is `parvati()` + `SITA_PAL` / `SITA_SKIN` (a rose-pink saree); `?loop=ram` |
| `src/parshurama.js` | Parshurama, Vishnu's sixth avatar (`parshurama()`), on Narad's rig with its new `brawn` (a warrior's build) and `beardLen`: warm wheat skin, a jatamukuta bound with rudraksha and long locks behind his shoulders (`locks`, `wind`), a short black beard (`beard: false` is the young, clean-shaven Rama), the ash tripundra with a red bindu (`tilak: 'u'` for the Vaishnava U), rudraksha kundals, the sacred thread on his bare chest, a saffron dhoti, a blackbuck skin round his hips (`hide`), a quiver (`quiver`) and Shiva's axe in his right hand (`axe` 'hold' / 'shoulder' / 'raise' / false, `axeA`, `axeK` to bring it in, `axeGlow`); `dhanush` + `arrow` put a bow in his left hand; `aura` is a fierce warm light behind him; every `narada()` option works; `parashu(u, sw, o)` draws the axe anywhere (at its grip), `parshuramaAxe()` is the blade's world point; `?loop=parshurama` |
| `src/ashwatthama.js` | Ashwatthama, Drona's son (`ashwatthama()`), on Narad's rig with Parshurama's build, drawn to match the CHIRANJEEVI comic: warm brown skin, a dark indigo cloth cap with a topknot and a gold band, THE GEM on his forehead glowing ice-blue (`gem` 0..1, `gone: 1` leaves a dark mark after the curse), a short beard, gold hoops, a steel kavacha with gold trim under the sacred thread, a maroon dhoti, a quiver (`quiver`), `dhanush` + `arrow`, `armour: false`; eyes default `'angry'`; every `narada()` option works; `ashGem()` is the gem's world point; `?loop=ashwatthama` |
| `src/surya.js` | Surya, the Sun god, standing (`surya()`): red-gold skin, two lotuses raised at his shoulders (`lotus`, `lotusOpen`), a tall gold kirita with a ruby, a ring of rays behind his head (`halo`, `rays`, `haloGlow`), a gold kavacha, a red dhoti; `legs: false` (from the waist up, in a chariot), `pray`, `reins`, hand targets; his own eyes and mouths (incl. `happy`, `grin`); `pal` recolours him (`ARUNA_PAL`: Aruna, the dawn, his charioteer, with `crown: 'band'`, `halo: 0`); `suryaChariot()` (ONE wheel, five spokes, Vishnu Purana 2.8; drawn as `part: 'back'` then `'front'` round the riders, `pole`, `spin`) and `suryaHorse()` (a side-view gallop, `mane` colour, `suryaHorseBit()` for the reins); `suryaHand / Head / HaloC()`; `?loop=surya` |
| `src/hanuman_series.js` | the Hanuman Ji series kit (HANUMAN_SERIES.md): `anjana()` (Parvati's rig, a green saree, a saffron odhni, a vanari's tail; `tail: false`), `kesari()` (Hanuman's rig in bronze, a gold band), `rishi(x, y, u, k)` (a sage in bark cloth on Valmiki's rig), `hsPill(part)` and `hsSource(txt, age, life)` (the small part pill and source line at the bottom of the safe band), `hsCard(t, hsCardTimes(t0))` (the no-price Navadurga card), `hsCoverTitle(part, lines)`, and the props `poof`, `sparkleBurst`, `cloudPuff`, `flowerProp`, `orb`, `diya` |
| `src/ayyappa_series.js` | the Ayyappa series kit (AYYAPPA_SERIES.md): `ayyappa()` (little Manikanta on Bal Krishna's rig: dusky blue, an ash tripundra, a saffron mundu, THE GOLD BELL at his throat, `bell: false` before Shiva gives it, `bellSwing`), `shivaStand()` (Shiva standing, on Parshurama's rig: the crescent, Vasuki, a tiger-skin dhoti, `trishul` 0..1), `mohini()` (Vishnu as Mohini on Parvati's rig, in Vishnu's yellow silk), `mahishi()` (the buffalo-faced demoness on Mahishasura's rig), `ayPill(part)`, `aySource()`, `ayBell()`; bal_krishna.js gained `tilak: 'ash'`, `pendant: 'bell'` and `pearls: false` for it; `?loop=ayyappa` |
| `src/timeline.js` | `shots()`, `LOOPS`, `brushWipe()` |
| `src/sheets.js` | the model sheets as loops (`?loop=emotions`, `?loop=views`) |
| `src/scenes/demo.js` | an 11-second example. **Don't copy it** (see the end of this guide) |
| `studio.html` | open it in Chrome to scrub the video (`?t=2.5` jumps to a time, `?loop=emotions` shows a loop) |
| `render.mjs` | headless renderer: sheets, strips, crops, stills, PNG loops, MP4 |
| `tools/sfx.mjs` | sound effects synthesized in Node: a timeline (`track()`), named cartoon sounds and `writeWav()`; `node tools/sfx.mjs` writes a sampler of them all. See "Sound effects" below |

### Frames are pure functions of time

- **Frames render in parallel and out of order.** A shot is `fn(t, lt, dur)` and must draw the same frame for the same `t`, every time. No state carried between frames, no counters, no `Math.random()`, no physics that integrates frame by frame. Compute everything from `t`, in closed form (the helpers below do this for you).
- Randomness: `hash(i)` for stable per-object values, and `jit(a)`/`random()` for boil (they change 12 times a second).
- **Seed each element with `boilSeed(key)`.** Each boil drawing holds for two frames, so anything that isn't moving must draw the same in both. But a moving thing uses a different amount of randomness each frame, which shifts the stream for everything drawn after it, and all of that re-boils every frame and looks jittery.
  - `boilSeed(key)` restarts the stream from the boil frame and a key that stays the same every frame (any string or number, unique within the frame).
  - Call it before each separate element: each background layer, prop and effect.
  - `clawd()` seeds itself and each of its parts, then reseeds when it's done, so nothing drawn after it depends on its pose. Its key is its call order; set `boilKey` if characters come and go mid-shot.
- **Each shot paints the whole frame,** background included. The paper texture is under everything and the grain is multiplied over the top, so leaving paper showing is a valid look.
- **Canvas:** 1920×1080, origin top-left, y down.
- `LOOPS.name = t => {...}; LOOPS.name.len = 4;` makes a standalone loop (tests, GIFs, sheets), rendered with `--loop=name`.

### Painting

`paint(pts, o)` paints one shape from a point list `[[x, y], ...]`:

| option | meaning |
|---|---|
| `wash, washOp` | flat colour (opacity 0–255, default 255). For characters, props, anything solid. |
| `fill, fillOp, bleed, tex, border` | watercolour fill with bleeding edges and pigment texture. For skies, hills, shading and shadows. `bleed` ~.05–.3, `tex` ~.3–.9. |
| `hatch: { d, a, o, b, c, w }` | hatching (distance, angle, `{rand, gradient}`, brush e.g. `'charcoal'`/`'HB'`, colour, weight). Texture, sparingly. |
| `ink, sw, br` | outline colour (default `PAL.ink`), weight (~.4–2), brush. **`ink: null` means no outline.** |
| `curv` | 0–1: smooth the outline through the points. |

- **Lines:** `inkLine(pts, sw, colour, brush = 'ink', curvature)`. The kit's brushes are `'ink'`, `'inkfine'` and `'dry'` (bristly). p5.brush's built-ins also work: `'2B'`, `'HB'`, `'charcoal'`, `'marker'`, `'pen'`, `'cpencil'`, `'rotring'`, `'spray'`.
- **Shapes:**
  - `rectPts(x, y, w, h, jitter)`
  - `ellPts(cx, cy, rx, ry, n, jitter, rot)`
  - `rrPts(x, y, w, h, r, jitter)`: a rounded rectangle
  - `starPts(cx, cy, r, inner, n, rot)`
  - `heartPts(cx, cy, r)`
  - `through(P)`: a smooth curve through the points
  - `ribbon(P, w0, w1)`: a tapered ribbon along a path, as one outline. Use it for tails, trails, vines and noodly arms.
- **One shape, one outline.** Build a creature or prop from as few outlines as you can, so it doesn't look like glued-on stickers: a tail is one `ribbon`, not five circles.
- **Light:** `glow(x, y, r, colour, a)`. It's additive, so it stays warm on dark grounds and barely shows on light ones (as real light would). Draw it before the things that sit in front of the light.
- **Palette** `PAL`: `paper, ink, clay, clayDk, clayLt, night, indigo, rose, ochre, sap, teal, violet, cream, sky`. `mixCol(a, b, k)` mixes two hex colours in RGB. Any hex colour works: pick a small palette per video.
- **p5.brush quirks:**
  - Colours mix like pigment: yellow over blue makes green. Layer light colours over dark ones with a full-opacity `wash`, or use `glow()`.
  - `wash` at 255 is exact colour; lower opacities mix.
  - Strokes drawn far from the origin under a zoomed camera collapse: from zoom ~2, an outline or a line at large
    world coordinates leaves only a dot at its first vertex. `paint()` and `inkLine()` draw each shape around its own
    centre, which avoids it. A shape much bigger than the canvas can still lose its outline: draw long edges as
    `inkLine`s no bigger than the canvas.
  - Outline weight is in world units, so it grows with the camera's zoom: a fine outline on a small shape becomes a
    dark blob in a close-up. Scale `sw` down with the zoom for small shapes.
  - A NaN in a point list throws `Failed to construct 'OffscreenCanvas': Value is not of type 'unsigned long'`, with
    a stack pointing at your scene rather than the NaN. Guard geometry that can degenerate (`Math.acos` of a ratio > 1).
  - p5 `push()/pop()/translate()/rotate()/scale()` work with all brush calls.
  - Cost is the number of `fill` shapes and strokes: hundreds are fine, thousands are not. Aim for ≤ 1.5 s per frame. The render log prints ms/frame.
  - Some scenes make p5.brush log five `WebGL: INVALID_OPERATION ... not from the associated program` warnings once per page. They're harmless (frames come out identical). Any other page error is real.

### Time and motion (all pure functions of t)

- **Progress and keys:**
  - `seg(t, a, b)`: 0..1 progress through [a, b]
  - `kf(t, [[t0, v0], [t1, v1], ...], ease)`: keyframes; values may be arrays
  - `lerp`, `clamp`, `frac`, `wob(t, freq, phase)`, `TAU`
- **Easing:** `ease`, `easeIn`, `easeOut`, `backOut` (overshoot) and `elasticOut`.
- **Rhythm:** `BEAT` (seconds per beat), `bpOf(t)` (beat position), `beatN(t)` (beat number), and `pulse(t, k)` / `pulse2(t, k)`, which are 1 on each beat (or eighth) and then decay.
- **Acting:**
  - `jump(t, t0, t1, h)`: crouch, stretch, arc and squash-land. Returns `{dy, sq}`.
  - `take(t, t0, amt)`: a surprise take, returns `{sq, dy}`.
  - `stroll(t, t0, t1, x0, x1, u)`: an eased walk. Returns `{x, walk, view, flip, dy}`.
  - `spring(t, t0, k, w)`: a damped wobble after an event, for settles and follow-through.
  - `ring(t, [t0, t1, ...])`: one `spring` kick per event time.
  - `arcPt(p0, p1, h, k)`: a point on a thrown arc.
  - `onTwos(t)`: holds each drawing for two frames. Wrap a shot's `t` in it for a snappier, hand-drawn feel.
- **Camera:**
  - `camBegin(cx, cy, zoom, rot)` … `camEnd()`: world point (cx, cy) lands at screen centre. One level only; always pair them.
  - `toScreen(x, y)`: world → screen while a camera is active. Use it to aim an iris at a character.
  - `shakeXY(t, amount)`: [dx, dy] to add to the camera on impacts.
- **Full-frame effects** (screen space, after `camEnd()`):
  - `brushWipe(p, [c1, c2])`: fat strokes cover the frame (p 0 → .5) and then drag off (.5 → 1). Cut under full cover. Its comment in timeline.js shows the two calls.
  - `iris(cx, cy, r, colour)` and `irisShape(pts, colour)`: shaped reveals.
  - `flash(k, colour)`: a full-frame flash.
- **Lettering** (only if you must, see "No text"):
  - `letter(txt, x, y, size, colour, {pop, rot, alpha, screen})`. Its face is `PROJECT.letterFont` (a CSS family loaded in
    studio.html), Permanent Marker by default; the Shani reels on use `'Bangers'` (all caps, more readable on phones: mark
    emphasis with gold and size instead of CAPS)
  - `sfx(txt, x, y, size, colour, age)`
  - `caption(txt, y, age, {life, size})`: a reel caption in screen space, for briefs that ask for on-screen text. On a 9:16 reel Instagram's own UI covers the top ~420 px, the bottom ~420 px and the button column on the right, so `caption()` clamps into `SAFE` (core.js). Keep every read that carries the story in that band too.
  - `picture(img, x, y, w, h, {rot, pop, alpha, r, shadow})`: a real image (a logo, a book cover) in screen space, on the lettering layer. Images live in `PICS`, loaded from data URIs (see `tools/rk_images.mjs`); extra fonts for `letter()`'s `font` option go in `PROJECT.fonts`.
  - All of these are composited at `flushLetters()`, after the shot. If a wipe or iris must cover them, call it yourself first.

---

## Clawd

Clawd is the Claude Code mascot: a terracotta block (`PAL.clay`), 10 units wide and 6 tall, with four stubby legs, two little arm nubs and two tall slit eyes. There's no mouth at rest. It's drawn in flat wash with an ink outline and boils like everything else. That's the default design, not a rule: change it if the idea needs it. Within one video, though, keep every character on model, with the same shape and features in every shot.

```js
clawd(x, y, u, options)   // (x, y) = ground point between the feet; u = size unit
```

**Sizes:** Clawd is 10u × 8u (legs included).

| shot | u | on screen |
|---|---|---|
| wide | 10–16 | small in the landscape |
| medium | 20–28 | the usual acting size |
| close-up | 40–70 | face acting |
| extreme close-up | 90+ | camera pushed in on the eyes |

### Options

| group | options |
|---|---|
| pose | `dx`, `dy` (in u; −dy = up), `sq` (squash; negative stretches), `rot` (pivots at the feet), `flip`, `sx`, `sy`, `aL`, `aR` (arm angle: 0 = straight out, + = up, − = down; ±1.5 is vertical), `walk` (leg phase), `noLegs`, `noShadow` |
| view | `view`: front, q, side, qback, back. `smear` 0..1 + `smearDir` ±1 (0 = both sides) for fast moves |
| face | `eyes`, `mouth`, `lookX`/`lookY` (−1..1), `squint` 0..1, `blush` 0..1, `gloom` 0..1, `lid` 0..1, `seed` (blink timing) |
| colour | `tint` (pale, flush, blue, rosy, green, gold, or any hex) + `tintK`, or `col`/`dk`/`lt` directly |
| extras | `hat`, `emote` + `emoteK` (0..1 pop) + `emoteAge`, `draw(u, sw)`, `armL(u, sw)`, `armR(u, sw)` |
| boil | `boilKey`: a stable id for its boil seeds (default: call order) |

Options compose by spreading: `clawd(x, y, u, { ...feel('happy', t), ...turn(t, 1, 1.15, 0, .25), hat: 'party' })`. Later spreads win, so put the emotion first and the pose after it. If both an emotion and a pose move the same field (`dy`, `sq`), add them together rather than letting one silently replace the other.

### Views and turns

These are drawn key views. Every view faces screen-right; add `flip: true` to face left.

| view | what you see |
|---|---|
| `front` | the face, both arms, four legs |
| `q` | 3/4: the face shifted toward the heading, the side face as a darker strip behind it |
| `side` | profile: one eye near the leading edge, one arm |
| `qback` | 3/4 from behind: no face |
| `back` | no face |

- **Turn with `turn(t, t0, t1, a0, a1)`.** Headings are in turns: 0 = front, .25 = facing right, .5 = back, −.25 = facing left. It steps through the key views over 0.12–0.25 s with smears, like a drawn turn. For a single heading, use `spinView(a)`.
- **Walks across the screen** read best in `side` view with `walk` driving the legs. `stroll()` gives `q`; override it with `view: 'side'` for a trot.
- **Facing right, `aL` is the near arm** (drawn in front of the body), and the far arm is behind and darker.

### Emotions

31 emotions. Each is a face, a colour and a way of moving, all locked to the beat. `feel(name, t, over)` returns all of it at time t:

```js
clawd(x, y, u, feel('happy', t));                                   // one emotion, alive
clawd(x, y, u, feel('sad', t, { view: 'q', lookX: -1 }));             // with overrides
clawd(x, y, u, emotions(t, [[0, 'sleepy'], [1.9, 'surprised', { lookX: .8 }], [2.5, 'idea']]));   // acted changes
```

| family | emotions |
|---|---|
| joy | happy, excited, laugh, love, proud, starstruck, playful, hopeful, relieved |
| sly | smug, cool, mischief, suspicious |
| low | sad, cry, bored, sleepy, ko |
| hot | angry, furious (the lunchbox lid opens), determined, disgusted |
| alarm | scared, nervous, surprised, confused, dizzy |
| mind | neutral, thinking, idea, shy |

- **`emotions(t, keys)`** is how moods change in a shot. Around each key it squints and squashes just before the change (anticipation), swaps the face under the squint, and fires a take sized to the new emotion. The body then settles into the new motion with overshoot, colour cross-fades and the new emote pops in.
  - `emotions(t, keys, { take: .5 })` scales every take.
  - The third element of a key overrides fields for that stretch (e.g. `{ lookX: .8, emote: 'music' }`).
- To make a new emotion, add an entry to `EMO` in clawd.js. It needs eyes, mouth, optional tint/blush/gloom/lid/emote, `take` (reaction size) and `body(t)` (its idle motion, locked to the beat through `_b(t)`).

### Parts

- **Eyes:** normal, look, wide, happy, closed, sleepy, wink, narrow, angry, determined, sad, teary, cry, squeeze, shine, scared, blank, spark, red, heart, x, swirl, dot, shades.
  - A pair gives mismatched eyes, e.g. `['narrow', 'wide']`.
  - `lookX`/`lookY` aim the pupils, and `squint` closes the eyes from any shape.
- **Mouths:** o, O, smile, grin, flat, wobble, cat, frown, smirk, laugh, open, wail, teeth, tongue, pout, yawn. Use `null` for none (Clawd's resting face).
- **Lunchbox lid:** `lid` 0..1 hinges the top of the body open, with teeth pointing into the mouth. It's for fury, chomping and shouting, in the front view only.
- **Hats:** party, hard, crown, halo, wizard, hood, top, fedora, band, sweatband, beanie, bow, flower, headphones, cat (ears and whiskers). Face pieces: masq, mask, bowtie.
- **Emotes** are painted marks that pop in by the head: `!` `?` `!!` `!?` zzz, sweat, spark, heart, hearts, anger, steam, bulb, dots, scribble, music, swirl, stars, cloud.
  - `emoteK` is the 0..1 pop and `emoteAge` drives the looping ones; `emotions()` sets both.
  - `emote(kind, x, y, s, k, age)` draws one anywhere, for example over a prop.
- **Body colour:**
  - `tint` shifts it with the mood: pale (fear), flush (anger), blue (sadness), rosy (love), green (disgust), gold (pride).
  - `gloom` adds a dark forehead with hanging lines, and `blush` adds cheeks (hatched when above .6).

### Hooks: props and accessories

- **`draw(u, sw)`** paints in body-local space, on top of everything else on the body (face, hat, near arm). It squashes, flips and rotates with Clawd. Front-view coordinates:
  - the body spans x −5u..5u and y −8u..−2u
  - the eyes are at (±2.5u, −6u)
  - the mouth is near (0, −4.3u)
- **`armL(u, sw)` / `armR(u, sw)`** are called at the arm tip, in arm space (+x runs outward along the arm), so a held prop just draws around (0, 0) and follows the arm automatically:

```js
clawd(x, y, 24, { ...feel('proud', t), aR: 1.2, armR: (u, sw) => paint(starPts(u * .8, 0, u * 1.4, .5, 5), { wash: '#FFE27A', sw }) });
```

- Anything the arms can't carry, like a big object overhead, is drawn separately at a point computed from the same pose. The demo's star does this. Make sure it touches: check it with a crop.

### Dances

`move(style, t, seed)` returns beat-locked pose offsets. The styles are bounce, hop, roof (arms up), sway, spin (a drawn spin through the key views once a bar), wave, walk, run, idle, stomp and shimmy. `mix` changes style every two bars. `dancer(x, y, u, style, t, extra)` is `clawd` + `move`. You can combine a dance with a face: `{ ...move('bounce', t), eyes: 'happy', mouth: 'grin' }`.

---

## Music (optional)

The kit doesn't need music, but it's built for it:

1. Set `bpm` to the song's tempo in [src/config.js](src/config.js), and set `offset` to the time of its first downbeat in seconds. Every idle, dance and `pulse()` then locks to the song.
2. Put the audio in `assets/` and set `PROJECT.audio` (or pass `--audio=`). `--clip` and `--encode` mux it in; `--audio=none` renders a silent copy (e.g. to add the music later on Instagram).
3. Land hits, cuts and takes on beats (`beatN`, `pulse`). Cut on bar lines for big changes, and give each musical phrase its own visual.
4. **Lyrics are not text.** Don't put words on screen. Act the meaning of a line instead.

## Sound effects (optional)

[tools/sfx.mjs](tools/sfx.mjs) synthesizes cartoon sound effects in Node (no samples, no dependencies) and places them on a timeline. It has whoosh, gurgle, rumble, plink, clang, squeak, click, thud, crackle, crunch, crinkle, shimmer, wah, burp, drone and slide, plus the raw `tone()`, `noise()` and `bell()` they are built from. The top of the file has the API, and each sound has a comment on what it's good for.

1. Run `node tools/sfx.mjs` and listen to `out/sfx_sampler.wav`. It plays every sound once and prints when each one starts.
2. Write a cue list for your video in its own file, e.g. `tools/my_sfx.mjs`:
   ```js
   import { track, whoosh, thud, bell, note } from './sfx.mjs';
   const T = track(12);                        // the video's length in seconds
   T.at(1.50, whoosh(.4, 600, 3500), .6, .3);  // at(time, sound, gain, pan -1 … 1)
   T.at(2.10, thud(), .7);                     // on the frame of the landing
   T.write('assets/my_sfx.wav');
   ```
   Take the times from your scene's constants (the frame of a landing, a cut, a tap), so picture and sound stay in sync.
3. Set `audio: 'assets/my_sfx.wav'` in [src/config.js](src/config.js), or pass `--audio=assets/my_sfx.wav` to `--encode` / `--clip`.
4. Mix it to sit under music. The WAV peaks at -6 dBFS, and most cues sit at gain .2–.6. Heavy sounds (rumble, thud, big whooshes) bury small ones (steps, taps), so keep them short and lower than feels right. Pan sounds by where they are on screen.

## Common failures

These are the things that make a Clawd video look generated. Check your storyboard and sheets against them:

- signs, captions, labels or speech bubbles with words
- Clawd standing still and smiling while nothing happens
- everything moving at one brisk speed, with events stacked on top of each other and no holds
- moments that are over before the viewer understands them
- a tiny Clawd in a big empty landscape for the whole video
- faces that snap from one expression to another
- mechanical motion: linear moves, every part moving at once, both arms or several characters in sync
- timid poses and takes that barely read
- jittery linework: still things re-boiling every frame because something moving before them shifted the random stream (`boilSeed`)
- hard cuts everywhere, or a video that just starts and stops
- 3D rotation, perspective boxes or projected turns
- plain p5 shapes, gradients or digital glows mixed into the paint (use `paint`/`inkLine`/`glow`)
- muddy green-grey glows from painting yellow over blue
- props floating near a hand instead of touching it
- twisted arms: on the character rigs (bal_krishna / ayyappa, parvati, narada and the rigs built on it, mahishasura, aarav) `bendL` / `bendR` = 1 bends the elbow OUT on both sides; `bendR: -1` is not the mirror of `bendL: 1`, it folds the elbow inward and the hand looks wrung. Use positive bends unless a pose wants elbows in, grep the scene for `bend[LR]: -1` before rendering, and check arm poses in full-res crops. Folded hands on the kids: `pray: true`, never two open hands pushed together
- every shot a different world with nothing linking them

## About the demo

[src/scenes/demo.js](src/scenes/demo.js) ("The fallen star") exists to show the kit working: an acted emotion timeline, a drawn turn, a trot, a pickup, a throw on an arc, `glow`, a brush wipe and an iris in and out. **It's one idea, not a template.** Don't reuse its story, night sky, hills, star or shot structure. Start from the prompt and your own storyboard, and replace its script tag in `studio.html` with yours.

### Worked example: how the demo times its ending

This shows rule 4 applied to one shot of one video. The reads, the numbers and the way it ends are specific to this story; yours will be different. Read it for the reasoning, not the numbers. It's the demo's last shot, from the throw on, in video time:

| time | read | why it's timed this way |
|---|---|---|
| 6.95–7.1 | wind-up and throw | fast motion; it reads because the wind-up anticipates it |
| 7.1–7.9 | the star flies home | long enough for the eye to follow it from Clawd to the top of the frame; the camera eases back to give it sky |
| 7.9–8.35 | it arrives: a flare, a sparkle, the sky twinkles | the payoff. Clawd only watches, so nothing competes with it |
| 8.35–8.95 | Clawd falls in love | the reaction starts only after the viewer has seen the cause |
| 8.95–9.4 | Clawd waves goodbye | a new action, on its own |
| 9.4–9.8 | the star twinkles back | the answer to the wave |
| 9.8–11.0 | iris to Clawd, hold, shut | the last read gets time to land before the video ends |

The first version packed all of this into about 1.3 s, and nobody could tell what had happened.
