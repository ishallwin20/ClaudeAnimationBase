// kvr13_sfx.mjs: the sound of "Kanha vs Radha" #13, Nazar (src/scenes/kvr_nazar.js), 24.8 s. No voice: the kids "talk" in
// pitched blips (Kanha mid, Radha higher). A sunny morning; the fans' hearts plinking; a sparkle on his hair flick; "Am I…
// TOO cute?"; a boing for the flower pose; Radha scampering in (whoosh, quick steps, her payal), a skid; "Too cute… NAZAR
// lag jayegi!"; his "?"; the kajal wipe (fwip) and each dab: a rising tiptoe whistle and a BOOP; her stomp and "STILL
// staring?!", "One more… one more…"; the fight cloud (a rumble, a flurry of boops, whooshes, a bonk), poof; the nose (a
// small boop.); the hearts popping, blinks, "…moo?", wings, hooves and the calf's bell trotting away; "wait!"; her yay; a
// sad little wah-wah under "Now NOBODY looks at me…" and sniffles; a music box under "…doesn't work on ME."; his "!?", a
// squee, hops, giggles; the sparkle of the pose again.
//   node tools/kvr13_sfx.mjs → assets/kvr13_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, thud, slide, shimmer, whoosh, click, noise, chirp, chime, bell, wah, rumble, clamp } from './sfx.mjs';
seed(1313);
const DUR = 24.8, T = track(DUR);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0, breath = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
    if (breath) T.at(t, noise(d, { hp: 2500, lp: 7000, e: env.hann(), amp: 1 }), breath, pan);
  }
};
const giggle = (t0, n, top, pan, g = .14, gap = .26) => { for (let i = 0; i < n; i++) { const t = t0 + i * gap; [top, top - 2, top - 4].forEach((m, j) => T.at(t + j * .07, tone(.07, note(m - (i % 2)), { type: 'tri', e: env.hann(), amp: 1 }), g, pan)); } };
const ting = (t, g = .05, pan = .2) => { T.at(t, chime(note(100), 1, 1.2), g, pan); T.at(t + .05, chime(note(107), 1, 1), g * .6, pan); };
const harp = (t0, notes, gap = .09, g = .05, pan = 0) => notes.forEach((m, i) => T.at(t0 + i * gap, plink(note(m)), g, pan));
// a boop: a round little pop dropping in pitch, a tick of the fingertip
const boop = (t, m = 79, g = .2, pan = -.1) => { T.at(t, tone(.14, x => note(m) * Math.pow(.5, x / .14), { type: 'sine', e: env.swell(.004, .08), amp: 1 }), g, pan); T.at(t, click(.5), .05, pan); T.at(t + .02, plink(note(m + 24)), .03, pan); };
const moo = (t, m, d, g, pan, up = 0) => { T.at(t, wah(note(m), d), g, pan); if (up) T.at(t + d * .55, slide(d * .45, note(m + 7), note(m + 7 + up)), g * .25, pan); };
const flap = (t, g = .06, pan = .5) => T.at(t, noise(.07, { hp: 600, lp: 3500, e: env.pluck(30), amp: 1 }), g, pan);
const KP = 0, RP = -.45, FP = .45;
const BOOPS = [6.6, 9.1, 9.9], WIPES = [5.85, 8.45, 9.3], REACH = [6.35, 8.85, 9.65], CLOUD = [10.3, 12.2];

// a sunny morning: soft air, a bird now and then
T.at(0, noise(DUR, { hp: 300, lp: 1400, e: env.swell(.2, .5), amp: 1 }), .009, 0);
for (let t = 1.1; t < DUR - .5; t += 2.2 + rnd() * 2) { if (t > CLOUD[0] - .2 && t < CLOUD[1]) continue; const n = 2 + Math.floor(rnd() * 2); for (let i = 0; i < n; i++) T.at(t + i * .11, chirp(1), .011, -.7 + rnd() * 1.4); }
// the fans' hearts: soft high plinks, now and then, until they pop
for (let t = 0; t < 13.1; t += .55 + rnd() * .4) T.at(t, plink(note(96 + (rnd() * 5 | 0))), .016, FP);

// 0 "Am I…" (a hair flick: a sparkle), .9 "TOO cute?" (another), 2.0 the flower pose (boing)
ting(0, .045, .1); ting(.9, .04, .1);
babble(.02, .5, 81, KP, { gap: .12, spread: 3, amp: .24 }); babble(.9, 1.75, 83, KP, { gap: .09, spread: 5, amp: .28, q: true });
T.at(2.0, slide(.3, note(72), note(86)), .07, KP);
// 2.9 Radha scampers in: a whoosh, quick steps, her payal; a skid at 3.5; a little gasp
T.at(2.85, whoosh(.5, 700, 3200), .1, RP);
for (let i = 0; i < 7; i++) { const t = 2.92 + i * .085; T.at(t, tone(.05, note([74, 77, 74, 79, 74, 77, 81][i]), { type: 'tri', e: env.pluck(50), amp: 1 }), .06, RP); T.at(t + .01, plink(note(103 + (i % 2) * 3)), .012, RP); }
T.at(3.48, noise(.18, { hp: 1200, lp: 5000, e: env.swell(.01, .12), amp: 1 }), .05, RP);
T.at(3.52, squeak(note(91), note(98), .1), .05, RP);
// 3.6 "Too cute…" (worried), 4.6 "NAZAR lag jayegi!" (fast, alarmed); his "?" at 5.0
babble(3.6, 4.3, 89, RP, { gap: .11, spread: 3, amp: .25, fall: 2 }); babble(4.6, 5.6, 90, RP, { gap: .075, spread: 6, amp: .3, q: true });
T.at(5.0, squeak(note(86), note(93), .12), .05, KP);
// the dabs: a fwip off her eye, tiptoe (a rising whistle), BOOP, his tiny squeak
WIPES.forEach((t, i) => { T.at(t + .05, noise(.16, { hp: t2 => 1500 + 6000 * t2 / .16, lp: 9000, e: env.hann(), amp: 1 }), .05, RP); T.at(t + .2, plink(note(98)), .02, RP); });
REACH.forEach((t, i) => T.at(t, tone(BOOPS[i] - t, x => note(84 + i * 2) * Math.pow(2, x / (BOOPS[i] - t) * .5), { type: 'sine', e: env.swell(.05, .03), amp: 1 }), .03, RP));
BOOPS.forEach((t, i) => { boop(t, 79 + i * 2, .2); T.at(t + .06, squeak(note(90), note(96), .07), .035, KP); });
// 7.35 a stomp and "STILL staring?!", 8.4 "One more… one more…"
T.at(7.35, thud(.6), .12, RP);
babble(7.4, 8.2, 91, RP, { gap: .07, spread: 6, amp: .3, q: true }); babble(8.4, 9.6, 88, RP, { gap: .1, spread: 3, amp: .24 });
// 10.3 the fight cloud: a rumble, whooshes, a flurry of boops getting faster, a bonk; 12.2 poof
T.at(CLOUD[0], noise(.25, { hp: 200, lp: 2500, e: env.pluck(10), amp: 1 }), .12, -.1);
T.at(CLOUD[0], rumble(CLOUD[1] - CLOUD[0]), .07, -.1);
for (let t = CLOUD[0] + .1; t < CLOUD[1] - .1; t += .22 + rnd() * .1) T.at(t, whoosh(.16, 800 + rnd() * 600, 3000), .05, -.4 + rnd() * .6);
for (let i = 0, t = CLOUD[0] + .2; t < CLOUD[1] - .2; i++) { boop(t, 76 + (rnd() * 12 | 0), .13, -.3 + rnd() * .5); t += Math.max(.07, .2 - i * .012); }
T.at(11.3, mixb(tone(.12, x => 900 * Math.exp(-x * 10), { e: env.pluck(20), amp: 1 }), click(1)), .06, 0);
T.at(CLOUD[1], noise(.4, { hp: 300, lp: 3000, e: env.swell(.02, .3), amp: 1 }), .09, -.1);
T.at(CLOUD[1] + .05, plink(note(91)), .04, -.1);
// 12.9 the nose: a small, deadpan boop.
boop(12.9, 88, .14, KP);
// 13.2 the hearts pop (three), blinks; 13.7 "…moo?"; 13.95 wings; 14.15 hooves and the bell, trotting off to the right
for (let i = 0; i < 3; i++) T.at(13.2 + i * .11, mixb(tone(.06, x => note(88 + i * 3) * (1 + 3 * x), { e: env.pluck(40), amp: 1 }), noise(.04, { hp: 2000, lp: 8000, e: env.pluck(80), amp: .5 })), .07, FP - .2 + i * .2);
for (const t of [13.45, 13.55]) T.at(t, click(.6), .04, FP);
moo(13.72, 57, .55, .15, FP, 3);
for (let i = 0; i < 12; i++) flap(13.95 + i * .09, .06 * (1 - i / 14), .5 + i * .04);
for (let i = 0; i < 11; i++) { const t = 14.2 + i * .13, p = Math.min(1, .45 + i * .06); T.at(t, mixb(click(.6), tone(.05, 420 + (i % 2) * 60, { e: env.pluck(60), amp: .4 })), .07 * (1 - i / 14), p); if (i % 2 === 0) T.at(t + .02, bell(2400 + (i % 4) * 120, .3, { k: 12 }), .018 * (1 - i / 14), p); }
// 14.3 his "wait!"; her yay (a squeak up, a giggle)
T.at(14.3, squeak(note(84), note(91), .14), .07, KP);
T.at(14.3, squeak(note(93), note(100), .1), .06, RP); giggle(14.45, 2, 98, RP, .08, .2);
// 15.3 "Now NOBODY / looks at me…": low, slow, wobbling; a soft sad wah-wah; sniffles
babble(15.3, 16.1, 77, KP, { gap: .13, spread: 2, amp: .22 }); babble(16.25, 17.8, 75, KP, { gap: .14, spread: 2, amp: .2, fall: 3, breath: .02 });
moo(16.0, 50, .45, .05, KP); moo(16.55, 49, .45, .05, KP); moo(17.1, 47, .9, .05, KP);
for (const t of [18.1, 18.45]) T.at(t, noise(.14, { hp: 1500, lp: 5000, e: env.hann(), amp: 1 }), .04, KP);
// 17.5 her soft "aww"
T.at(17.5, slide(.5, note(86), note(82)), .04, RP);
// 19.1 "…doesn't work / on ME." over a music box; hearts
for (let i = 0; i < 12; i++) T.at(19.0 + i * .3, chime(note([84, 88, 91, 96, 93, 91, 88, 91, 96, 100, 96, 103][i]), 1, 1.2), .022, .2);
babble(19.2, 19.9, 88, RP, { gap: .12, spread: 3, amp: .2, breath: .015 }); babble(20.1, 20.9, 91, RP, { gap: .14, spread: 2, amp: .24 });
for (let i = 0; i < 7; i++) T.at(19.3 + i * .45, plink(note(98 + (i % 3) * 2)), .02, RP);
// 19.75 his "!?"; 20.8 a sparkle; 21.6 a squee, hops, giggles together
T.at(19.75, squeak(900, 1600, .1), .06, KP); T.at(19.87, squeak(1500, 1000, .12), .05, KP);
ting(20.8, .035, KP);
T.at(21.6, tone(.45, x => note(91) * (1 + .05 * Math.sin(x * 40)), { type: 'tri', e: env.swell(.05, .2), amp: 1 }), .07, KP);
for (const t of [21.6, 22.1]) T.at(t + .2, tone(.08, x => 260 * Math.exp(-x * 20) + 80, { e: env.pluck(25), amp: 1 }), .06, KP);
for (let i = 0; i < 6; i++) T.at(21.6 + i * .22, plink(note(96 + (i % 3) * 2)), .025, KP + .1);
giggle(22.3, 3, 92, KP, .08, .24); giggle(22.4, 3, 99, RP, .08, .24);
// 23.0 the pose again: a sparkle, a happy shimmer to end
ting(23.05, .05, .1);
harp(23.0, [72, 76, 79, 84, 88, 91, 96], .1, .035, 0);
giggle(23.0, 3, 98, RP, .07, .25);
T.at(24.0, shimmer(.8, [84, 88, 91, 96].map(note), 1, .08), .035, 0);
T.write('assets/kvr13_sfx.wav');
