// kvr11_sfx.mjs: the sound of "Kanha vs Radha" #11, Fake sleep (src/scenes/kvr_sleep.js), 27 s. No voice: the kids "talk"
// in pitched blips (Kanha mid, Radha higher; his first line sleepy, her "…makhan." a whisper). A quiet morning; his snore
// in time with the snot bubble (a snork in, a whistle out); her payal as she skips in; "KANHA! The calves are waiting!";
// a big SNORE; the bed jiggling; CLANG CLANG CLANG; the conch (PAAAWN) and Shesha's startled squeak and hiss; "?!"; the
// feather's swishes and his stifled giggles; an idea; the whisper; sniff, sniff; POP and a boing: "WHERE?!"; look, look;
// "Yoga NIDRA, huh?"; a sweat drop; an "aww"; a slow slide back down and a fake snore; "…makhan."; POP: "WHERE?!"; giggles.
//   node tools/kvr11_sfx.mjs → assets/kvr11_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, thud, slide, shimmer, whoosh, click, noise, chirp, clang, conch, clamp } from './sfx.mjs';
seed(1111);
const DUR = 27.0, T = track(DUR);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0, breath = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
    if (breath) T.at(t, noise(d, { hp: 2500, lp: 7000, e: env.hann(), amp: 1 }), breath, pan);
  }
};
const giggle = (t0, n, top, pan, g = .14, gap = .26) => { for (let i = 0; i < n; i++) { const t = t0 + i * gap; [top, top - 2, top - 4].forEach((m, j) => T.at(t + j * .07, tone(.07, note(m - (i % 2)), { type: 'tri', e: env.hann(), amp: 1 }), g, pan)); } };
const KP = -.35, RP = .45, SP = -.5;
// the snore: a snork in (a low buzzy rumble) while the bubble shrinks, a whistle out while it swells (period 2.2 s)
const snoreIn = (t, g = 1) => { T.at(t, tone(.55, x => 62 + 10 * Math.sin(x * 9), { type: 'saw', e: env.swell(.12, .2), amp: 1 }), .05 * g, KP); T.at(t, noise(.55, { hp: 120, lp: 700, e: env.swell(.12, .2), amp: 1 }), .06 * g, KP); };
const snoreOut = (t, g = 1) => T.at(t, tone(.7, x => note(86) * (1 + .25 * x / .7), { type: 'sine', e: env.swell(.15, .25), amp: 1 }), .03 * g, KP);
const snores = (t0, t1, g = 1) => { for (let k = -1; k < 14; k++) { const tin = .13 + 2.2 * k, tout = 1.23 + 2.2 * k; if (tin >= t0 && tin < t1 - .4) snoreIn(tin, g); if (tout >= t0 && tout < t1 - .5) snoreOut(tout, g); } };

// a quiet morning: soft air, a bird now and then
T.at(0, noise(DUR, { hp: 300, lp: 1400, e: env.swell(.3, .5), amp: 1 }), .01, 0);
for (let t = 1.4; t < DUR - .5; t += 2.2 + rnd() * 2) { const n = 2 + Math.floor(rnd() * 2); for (let i = 0; i < n; i++) T.at(t + i * .11, chirp(1), .013, .7 - rnd() * 1.4); }

// 0–3.3 "Shhh… / Vishnu is SLEEPING." (in his sleep: slow, low, sliding down); snoring under it all until the POP
babble(0, .6, 70, KP, { gap: .16, spread: 2, amp: .18, fall: 3, breath: .04 }); babble(.95, 2.6, 72, KP, { gap: .15, spread: 3, amp: .19, fall: 4 });
snores(2.6, 17.0); snoreIn(6.05, 2.4);   // a big SNORE after her line
// 3.0 she skips in: hops and her payal
for (let i = 0; i < 4; i++) { const t = 3.0 + i * .16; T.at(t, tone(.1, note(67 + (i % 2) * 5), { type: 'tri', e: env.pluck(30), amp: 1 }), .08, RP); T.at(t + .01, plink(note(103 + (i % 2) * 2)), .02, RP); }
// 3.75 "KANHA!" 4.5 "The calves are waiting!"
babble(3.75, 4.3, 90, RP, { gap: .1, spread: 3, amp: .3 }); babble(4.5, 6.0, 86, RP, { gap: .085, spread: 5, amp: .26 });
T.at(6.3, slide(.3, note(76), note(70)), .05, RP);   // hmph
// 7.1 the shake: the bed's jiggle (a wobbly boing), her effort, payal
for (let i = 0; i < 8; i++) { const t = 7.15 + i * .18; T.at(t, tone(.16, x => note(52 + (i % 2) * 3) * (1 + .3 * Math.sin(x * 60)), { type: 'tri', e: env.pluck(14), amp: 1 }), .09, 0); T.at(t, plink(note(104)), .012, RP); }
babble(7.1, 7.6, 92, RP, { gap: .07, spread: 2, amp: .14 });
// 8.9 CLANG ×3 (a brass thali)
for (const t of [8.9, 9.35, 9.8]) { T.at(t, clang(620 + rnd() * 40), .16, .2); T.at(t, click(1), .1, .2); }
// 10.85 the conch: PAAAWN; Shesha's startled squeak and a hiss
T.at(10.8, conch(1.15, 311), .24, .2);
T.at(10.9, squeak(900, 1900, .16), .08, SP); T.at(11.0, noise(.5, { hp: 3000, lp: 9000, e: env.swell(.02, .3), amp: 1 }), .05, SP);
T.at(12.3, squeak(900, 1600, .1), .08, RP); T.at(12.45, squeak(1500, 1000, .12), .06, RP);   // ?!
// 13.0 the feather out of her hair; 13.4 swish, swish; his giggles held in (still "asleep")
T.at(13.0, plink(note(96)), .04, RP);
for (let i = 0; i < 8; i++) T.at(13.4 + i * .2, whoosh(.16, 2500, 6000), .03, .1);
for (const t of [13.6, 14.0, 14.6]) giggle(t, 2, 78, KP, .06, .12);
// 15.2 an idea; 15.6 "…makhan." (a whisper)
T.at(15.2, plink(note(98)), .05, RP); T.at(15.26, plink(note(103)), .04, RP);
babble(15.6, 16.5, 84, RP, { gap: .12, spread: 2, amp: .08, breath: .07 });
// 16.5 sniff, sniff
for (const t of [16.5, 16.65, 16.8, 16.95]) T.at(t, noise(.08, { hp: 1500, lp: 5000, e: env.hann(), amp: 1 }), .07, KP);
// the POP and the boing; "WHERE?!"; looking around
const pop = t => { T.at(t, click(1.2), .18, KP); T.at(t, squeak(500, 1400, .08), .1, KP); T.at(t + .03, slide(.35, note(55), note(79)), .12, KP); T.at(t + .06, shimmer(.4, [91, 96, 100].map(note), .4, .05), .04, KP); };
pop(17.05); babble(17.15, 17.95, 82, KP, { gap: .075, spread: 5, amp: .32, q: true });
for (const t of [17.65, 18.05, 18.45, 18.85]) T.at(t, whoosh(.18, 800, 2200), .04, KP);
// 19.4 "Yoga NIDRA, / huh?" (deadpan); a sweat drop; his "aww" :3
babble(19.4, 20.0, 84, RP, { gap: .12, spread: 2, amp: .24 }); babble(20.3, 21.0, 84, RP, { gap: .13, spread: 2, amp: .24, q: true });
T.at(20.4, tone(.25, x => note(96) * (1 - .4 * x / .25), { type: 'sine', e: env.pluck(10), amp: 1 }), .05, KP);
T.at(21.2, slide(.4, note(81), note(88)), .06, KP);
// 22.5 the slow slide back down; a fake snore (louder, theatrical)
T.at(22.5, slide(.9, note(84), note(60)), .06, KP);
snores(23.3, 25.1, 1.6);
// 24.3 "…makhan." again; 25.2 POP: "WHERE?!"; she giggles, Shesha too
babble(24.3, 25.0, 84, RP, { gap: .12, spread: 2, amp: .08, breath: .07 });
pop(25.15); babble(25.25, 26.0, 82, KP, { gap: .075, spread: 5, amp: .32, q: true });
giggle(25.35, 6, 97, RP, .12); giggle(25.5, 5, 90, SP, .07, .3);
T.write('assets/kvr11_sfx.wav');
