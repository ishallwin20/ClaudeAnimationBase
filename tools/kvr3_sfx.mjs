// kvr3_sfx.mjs: the sound of "Kanha vs Radha" #3, The mountain (src/scenes/kvr_mountain.js), 16.8 s. No voice: each kid
// "talks" in a babble of pitched blips (Kanha mid, Radha higher). The little rain pattering on the tiny Govardhan and
// its grumpy cloud's grumble, the magic shimmer, the poof, his hops, the clay pot that won't budge (his strain rising,
// the pot rattling, the thunk and slosh), the flick up onto her palm and the catch, his gasp, sparkles and hearts.
//   node tools/kvr3_sfx.mjs → assets/kvr3_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, thud, slide, shimmer, chime, whoosh, click, noise, rumble, splash, crinkle } from './sfx.mjs';
seed(23);
const T = track(16.8);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
  }
};
const pop = (t, m = 84, pan = 0, g = .32) => { T.at(t, plink(note(m)), g, pan); T.at(t, click(.6), .12, pan); };
const boing = (t, pan, f0 = 260, f1 = 720, g = .2) => T.at(t, slide(.22, f0, f1), g, pan);
const KP = -.35, RP = .35;

// 0–5.35 the tiny Govardhan on his palm: its rain patters, the grumpy cloud grumbles, a soft magic shimmer
T.at(0, crinkle(5.4, 1), .05, -.1);
T.at(0, noise(5.4, { hp: 2500, lp: 7000, e: env.swell(.05, .3), amp: 1 }), .025, -.1);
T.at(1.1, rumble(1.2, 1), .07, -.1); T.at(3.3, rumble(1.0, 1), .05, -.1);
for (let t = .3; t < 5.2; t += .5 + rnd() * .4) T.at(t, chime(note([96, 100, 103, 108][Math.floor(rnd() * 4)]), .5, 1.2), .03, (rnd() - .5) * .6);
// 0–1.8 "I lifted a MOUNTAIN with one hand!": proud, bouncy; 2.0 the bounce
babble(0, 1.8, 73, KP, { spread: 7 });
boing(2.0, KP, 300, 600, .14); T.at(2.25, thud(.35), .16, KP);
// 3.6 "For 7 days!"; 3.95 a hop; 4.0 her eye roll
pop(3.6, 86, KP, .2); babble(3.62, 4.6, 76, KP, { q: true });
boing(3.95, KP, 320, 680, .13); T.at(4.15, thud(.3), .13, KP);
T.at(4.0, slide(.35, note(84), note(76)), .09, RP);
// 5.35 the hill poofs
T.at(5.35, whoosh(.3, 1500, 5000), .14, -.05); pop(5.36, 96, -.05, .2); T.at(5.38, shimmer(.6, [100, 96, 91, 88].map(note), .8, .05), .08, -.05);
T.at(5.4, squeak(600, 1400, .12), .14, KP);   // his "!"
// 5.4 "Then carry my pot home."
pop(5.4, 88, RP); babble(5.42, 6.95, 80, RP, { gap: .095 });
T.at(6.5, squeak(500, 800, .1), .1, KP);   // "huh?"
// 7.05 "pfft, easy"
T.at(7.05, noise(.18, { hp: 600, lp: 3000, e: env.pluck(14), amp: 1 }), .12, KP); T.at(7.07, slide(.22, note(74), note(66)), .1, KP);
// 7.9 the hop over, 8.25 lands; 8.4 grabs the rim; 8.75 the tug: nothing
boing(7.9, KP, 280, 700, .18); T.at(8.25, thud(.45), .2, -.15);
T.at(8.4, plink(note(52)), .2, 0); T.at(8.4, click(.8), .14, 0);
T.at(8.75, squeak(300, 180, .14), .16, KP); T.at(8.76, plink(note(47)), .14, 0);
T.at(8.85, squeak(600, 1300, .14), .14, KP);   // !?
// 9.0–9.85 the strain: a grunt rising, the pot rattling, cheeks puffed
T.at(9.0, tone(.85, x => note(58) * (1 + .5 * x / .85) * (1 + .03 * Math.sin(x * 70)), { type: 'saw', e: env.swell(.05, .08), amp: 1 }), .06, KP);
T.at(9.0, tone(.85, x => note(70) * (1 + .5 * x / .85) * (1 + .04 * Math.sin(x * 55)), { type: 'tri', e: env.swell(.05, .08), amp: 1 }), .12, KP);
for (let t = 9.05; t < 9.85; t += .1) { T.at(t, plink(note(50 + Math.round(rnd() * 3))), .1, 0); T.at(t, click(.5), .07, 0); }
// 9.85 lets go, 9.9 THUNK, a slosh; 10.0 the hop back, 10.35 lands
T.at(9.85, slide(.25, note(82), note(64)), .12, KP);
T.at(9.9, thud(.7), .3, 0); T.at(9.92, splash(.5), .08, 0);
boing(10.0, KP, 260, 520, .14); T.at(10.35, thud(.4), .18, KP);
// 10.6 "…I'm tired.": slow and falling
babble(10.6, 11.8, 72, KP, { gap: .15, spread: 2, fall: 6 });
T.at(11.5, noise(.6, { hp: 400, lp: 2200, e: env.hann(), amp: 1 }), .06, RP);   // her sigh
// 12.45 the flick: the pot spins up; 12.8 the catch
T.at(12.45, whoosh(.35, 600, 4000), .2, .15); T.at(12.45, slide(.35, note(72), note(91)), .1, .15);
T.at(12.8, plink(note(55)), .22, .2); T.at(12.8, click(.8), .12, .2); T.at(12.82, splash(.4), .06, .2); T.at(12.84, chime(note(103), .6, 1), .07, .2);
T.at(12.5, squeak(700, 1700, .14), .18, KP); pop(12.52, 98, KP, .14);   // his gasp
// 12.9 "One hand."
pop(12.9, 88, RP); babble(12.92, 13.45, 79, RP, { gap: .13, spread: 2 });
// 13.65 starry-eyed; hearts from him; 14.1 she peeks
T.at(13.65, shimmer(1.2, [84, 88, 91, 96, 100].map(note), .9, .07), .16, KP);
[13.9, 14.2, 14.5].forEach((t, i) => T.at(t, plink(note([84, 88, 91][i])), .18, KP));
T.at(14.1, click(.6), .1, RP); T.at(14.1, squeak(900, 1200, .08), .08, RP);
// 14.8 "So strong…!": dreamy
pop(14.8, 86, KP, .2); babble(14.82, 16.0, 77, KP, { gap: .1, fall: -3 });
T.at(15.9, slide(.4, note(79), note(88)), .08, KP);
// 15.2 she's shy and giggles; hearts from her
for (let i = 0; i < 3; i++) { const t0 = 15.2 + i * .3; [93, 91, 89].forEach((m, j) => T.at(t0 + j * .085, tone(.07, note(m - i), { type: 'tri', e: env.hann(), amp: 1 }), .16, RP)); }
[15.3, 15.55, 15.85, 16.15].forEach((t, i) => { T.at(t, plink(note([84, 88, 91, 96][i])), .18, RP + (i % 2 ? .2 : -.2)); T.at(t, chime(note([96, 100, 103, 108][i]), .4, .8), .05, RP); });
T.write('assets/kvr3_sfx.wav');
