// kvr12_sfx.mjs: the sound of "Kanha vs Radha" #12, The mirror (src/scenes/kvr_mirror.js), 27.5 s. No voice: the kids
// "talk" in pitched blips (Kanha mid, Radha higher). A sunny afternoon; the plate's glint (ting!); "Hello… HANDSOME!";
// faces: a pfff of puffed cheeks, a boing for :3, the eyebrows (bwip bwip bwip); her peeks in the plate (a tiny twinkle);
// a dreamy harp under "You're the most BEAUTIFUL in Vraja!"; tiptoe pizzicato; shhh; the slow lean (a rising whistle);
// the freeze (everything stops: a record-stop and half a second of nothing); *gulp*; "Say that AGAIN."; her giggle; the
// flush (FWOOSH, a kettle whistle, steam); swish; the panic; "Hmph!"; a worried "aww"; the shy line over a soft music box;
// her melt (a squee, hearts popping); the hand held (a warm chord); the push-in into the plate (a glissando, sparkles).
//   node tools/kvr12_sfx.mjs → assets/kvr12_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, slide, shimmer, whoosh, click, noise, chirp, chime, bell, clamp } from './sfx.mjs';
seed(1212);
const DUR = 27.5, T = track(DUR);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0, breath = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
    if (breath) T.at(t, noise(d, { hp: 2500, lp: 7000, e: env.hann(), amp: 1 }), breath, pan);
  }
};
const giggle = (t0, n, top, pan, g = .14, gap = .26) => { for (let i = 0; i < n; i++) { const t = t0 + i * gap; [top, top - 2, top - 4].forEach((m, j) => T.at(t + j * .07, tone(.07, note(m - (i % 2)), { type: 'tri', e: env.hann(), amp: 1 }), g, pan)); } };
const ting = (t, g = .05, pan = .4) => { T.at(t, chime(note(100), 1, 1.2), g, pan); T.at(t + .05, chime(note(107), 1, 1), g * .6, pan); };
const harp = (t0, notes, gap = .09, g = .05, pan = 0) => notes.forEach((m, i) => T.at(t0 + i * gap, plink(note(m)), g, pan));
const KP = .1, RP = -.4;
const SILENT = [8.42, 8.9];   // the freeze: the air drops out too

// a sunny afternoon: soft air and a bird now and then (not during the freeze)
for (const [a, b] of [[0, SILENT[0]], [SILENT[1], DUR]]) T.at(a, noise(b - a, { hp: 300, lp: 1400, e: env.swell(.2, .2), amp: 1 }), .009, 0);
for (let t = 1.2; t < DUR - .5; t += 2.4 + rnd() * 2) { if (t > SILENT[0] - .3 && t < SILENT[1]) continue; const n = 2 + Math.floor(rnd() * 2); for (let i = 0; i < n; i++) T.at(t + i * .11, chirp(1), .011, -.7 + rnd() * 1.4); }

// 0 the glint, "Hello…" (0–.55), "HANDSOME!" (.9–1.8)
ting(0, .05);
babble(.02, .55, 80, KP, { gap: .12, spread: 3, amp: .24, fall: 2 }); babble(.9, 1.8, 84, KP, { gap: .085, spread: 5, amp: .3, q: true });
// faces: pfff (2.05), boing :3 (2.55), the brows (2.95, 3.15, 3.35)
T.at(2.05, noise(.3, { hp: 600, lp: 3000, e: env.swell(.02, .2), amp: 1 }), .06, KP); T.at(2.05, slide(.25, note(64), note(70)), .05, KP);
T.at(2.5, slide(.3, note(74), note(86)), .07, KP); ting(2.0, .035);
for (const t of [2.95, 3.15, 3.35]) T.at(t, squeak(note(88), note(95), .07), .06, KP);
// the peeks: a tiny twinkle when she leans out in the plate
for (const t of [1.6, 4.45]) { T.at(t, plink(note(103)), .025, RP); T.at(t + .06, plink(note(108)), .02, RP); }
// 3.6 "You're the most / BEAUTIFUL in Vraja!" over a dreamy harp
harp(3.55, [72, 76, 79, 84, 88, 91, 96], .08, .045, .2);
babble(3.6, 4.3, 82, KP, { gap: .1, spread: 3, amp: .25 }); babble(4.5, 6.1, 80, KP, { gap: .09, spread: 5, amp: .27, fall: -3 });
for (const t of [3.9, 4.5, 5.1, 5.7, 6.3]) T.at(t, plink(note(96 + (rnd() * 4 | 0))), .02, .3);   // hearts popping
// 5.0 tiptoe in: pizzicato steps, high and sneaky; her payal
for (let i = 0; i < 8; i++) { const t = 5.0 + i * .175; T.at(t, tone(.08, note([67, 71, 67, 74, 67, 71, 67, 76][i]), { type: 'tri', e: env.pluck(40), amp: 1 }), .07, RP); T.at(t + .01, plink(note(102 + (i % 2) * 3)), .012, RP); }
// 6.55 shhh (to us); a wink
T.at(6.6, noise(.55, { hp: 2500, lp: 7000, e: env.swell(.05, .3), amp: 1 }), .05, RP); T.at(6.62, plink(note(100)), .03, RP);
// 7.35 the slow lean: a rising whistle; 7.95 a blink; 8.4 FREEZE (a record stop), silence, *gulp*
T.at(7.35, tone(1.0, x => note(76) * Math.pow(2, x / 1.0 * .75), { type: 'sine', e: env.swell(.3, .1), amp: 1 }), .035, 0);
T.at(7.95, click(.6), .05, KP);
T.at(8.4, tone(.3, x => 330 * Math.exp(-x * 7), { type: 'saw', e: env.swell(.005, .1), amp: 1 }), .07, 0); T.at(8.4, noise(.08, { hp: 800, lp: 5000, e: env.pluck(40), amp: 1 }), .06, 0);
T.at(8.95, mixb(tone(.22, x => note(50) * (1 + 1.4 * x / .22), { type: 'sine', e: env.hann(), amp: 1 }), noise(.08, { hp: 200, lp: 900, e: env.pluck(30), amp: .5 })), .16, KP);
// 9.4 "Say that / AGAIN." (smug, slow); his plate trembles (a tiny metal rattle)
babble(9.4, 9.9, 88, RP, { gap: .13, spread: 2, amp: .26 }); babble(10.2, 10.9, 86, RP, { gap: .15, spread: 3, amp: .3, fall: 3 });
for (let t = 9.0; t < 12.6; t += .1) T.at(t, bell(1900 + rnd() * 200, .12, { k: 30 }), .006, .3);
// 12.6 the flush: FWOOSH rising, a kettle whistle, steam; her giggle
T.at(12.6, noise(.7, { hp: t => 200 + 2500 * t, lp: t => 1200 + 6000 * t, e: env.swell(.3, .2), amp: 1 }), .08, KP);
T.at(12.7, tone(.6, x => note(64) * Math.pow(2, x / .6 * 2.2), { type: 'sine', e: env.swell(.4, .05), amp: 1 }), .05, KP);
T.at(13.2, tone(.9, x => note(100) + 30 * Math.sin(x * 50), { type: 'sine', e: env.swell(.05, .5), amp: 1 }), .03, KP);
for (let t = 13.3; t < 18.2; t += .55 + rnd() * .3) T.at(t, noise(.4, { hp: 3000, lp: 9000, e: env.swell(.05, .3), amp: 1 }), .025, KP);
giggle(12.95, 4, 96, RP, .1);
// 13.55 swish: the plate behind his back
T.at(13.45, whoosh(.3, 900, 4000), .12, .4); T.at(13.68, bell(1500, .25, { k: 18 }), .03, .3);
// 14.4 "I-I was talking / to the PLATE!!" (panicked: fast, high, wavering); his flapping hand
babble(14.4, 15.2, 86, KP, { gap: .065, spread: 7, amp: .3 }); babble(15.3, 16.8, 88, KP, { gap: .065, spread: 7, amp: .32, q: true });
for (let i = 0; i < 11; i++) T.at(14.6 + i * .2, whoosh(.12, 1200, 2600), .025, KP);
// 17.8 "Hmph!" (a short huff, falling); his "!?", a worried "aww"
T.at(17.8, noise(.12, { hp: 400, lp: 2500, e: env.pluck(14), amp: 1 }), .1, RP); babble(17.82, 18.25, 84, RP, { gap: .14, spread: 1, amp: .3, fall: 4 });
T.at(18.2, squeak(900, 1600, .1), .06, KP); T.at(18.32, squeak(1500, 1000, .12), .05, KP);
T.at(18.8, slide(.6, note(81), note(74)), .05, KP);
// 19.9 the shy line, soft and slow, over a little music box
for (let i = 0; i < 12; i++) T.at(19.8 + i * .3, chime(note([84, 88, 91, 88, 86, 89, 93, 89, 84, 88, 91, 96][i]), 1, 1.2), .022, .3);
babble(19.9, 20.7, 78, KP, { gap: .14, spread: 2, amp: .18, breath: .02 }); babble(20.9, 22.2, 77, KP, { gap: .14, spread: 2, amp: .2 });
// 22.35 she melts: a squee, hearts popping, a little hop
T.at(22.35, tone(.45, x => note(94) * (1 + .05 * Math.sin(x * 40)), { type: 'tri', e: env.swell(.05, .2), amp: 1 }), .08, RP);
for (let i = 0; i < 6; i++) T.at(22.35 + i * .2, plink(note(98 + (i % 3) * 2)), .03, RP - .1 + i * .05);
giggle(22.9, 3, 98, RP, .09, .22);
// 23.6 her hand in his: a warm chord; his little gasp; 24.2 they giggle together
T.at(23.6, shimmer(1.6, [72, 76, 79, 84].map(note), 1, .07), .05, 0);
T.at(23.75, squeak(1100, 1500, .08), .05, KP);
giggle(24.25, 4, 92, KP, .08, .24); giggle(24.35, 4, 98, RP, .08, .24);
// 24.7 the push-in into the plate: a glissando up, sparkles, a soft bell to end
harp(24.7, [60, 64, 67, 72, 76, 79, 84, 88, 91, 96, 100], .12, .04, 0);
T.at(25.2, chime(note(96), 1, 2), .045, .3); T.at(25.5, chime(note(103), 1, 1.6), .03, -.3);
T.at(26.4, shimmer(1.1, [84, 88, 91, 96].map(note), 1, .09), .045, 0);
T.write('assets/kvr12_sfx.wav');
