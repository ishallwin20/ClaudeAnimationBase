// kvr5_sfx.mjs: the sound of "Kanha vs Radha" #5, Kaliya and the stick (src/scenes/kvr_kaliya.js), 25.4 s. No voice:
// each kid "talks" in a babble of pitched blips (Kanha mid, Radha higher). Birds, Kanha's stomps on Kaliya's hoods (a
// squishy boing, a dizzy warble), the hop down, Radha's sweet "Not even…", the stick's TING, the freeze, the wobble, the
// WAAAH and his sobs, little running feet, her "aww", the stick thrown and clattering, his pop back up, Kaliya's tail
// creaking up with the stick and a hiss, the second WAAAH, "Good snake!", Kaliya's hearts, her giggle, his sniffles.
//   node tools/kvr5_sfx.mjs → assets/kvr5_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, thud, slide, shimmer, chime, whoosh, click, noise, chirp, wah } from './sfx.mjs';
seed(51);
const DUR = 25.4, T = track(DUR);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0, wob = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d + wob * Math.sin(x * 90)), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
  }
};
const pop = (t, m = 84, pan = 0, g = .32) => { T.at(t, plink(note(m)), g, pan); T.at(t, click(.6), .12, pan); };
const boing = (t, pan, f0 = 260, f1 = 720, g = .2) => T.at(t, slide(.22, f0, f1), g, pan);
const giggle = (t0, n, top, pan, g = .16) => { for (let i = 0; i < n; i++) { const t = t0 + i * .28; [top, top - 2, top - 4].forEach((m, j) => T.at(t + j * .08, tone(.07, note(m - (i % 2)), { type: 'tri', e: env.hann(), amp: 1 }), g, pan)); } };
const patter = (t0, t1, pan) => { for (let t = t0; t < t1; t += .09) T.at(t, tone(.05, x => 240 * Math.exp(-x * 30) + 120, { e: env.pluck(40), amp: 1 }), .1, pan); };
const sniff = (t, pan) => T.at(t, noise(.22, { hp: t2 => 900 + 4000 * t2, lp: t2 => 2500 + 5000 * t2, e: env.hann(), amp: 1 }), .07, pan);
// a cartoon kid's wail a phone speaker can play: a formant-swept saw, rising then falling, with a sob catch
const wail = (t, m, dur, pan, g = .2) => { T.at(t, wah(note(m), dur), g, pan); T.at(t + .02, wah(note(m + 12), dur * .9), g * .35, pan); };
const KP = -.35, RP = .3, LP = -.5;   // Kaliya on the left

// a morning by the Yamuna: birds now and then, a soft air
for (let t = .3; t < DUR - .4; t += 1.1 + rnd() * 1.4) { const n = 2 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) T.at(t + i * .11, chirp(1), .03, .6 - rnd() * .3); }
T.at(0, noise(DUR, { hp: 300, lp: 1400, e: env.swell(.3, .5), amp: 1 }), .012, 0);

// 0–3.6 the dance on the hoods: a squishy stomp each step, a little "oof" from Kaliya, a dizzy warble under it
for (let i = 0; i < 8; i++) { const t = i * .45; T.at(t, thud(.5), .14, LP); boing(t + .02, LP, 520, 300, .09); T.at(t + .05, squeak(900 + (i % 2) * 120, 650, .08), .05, LP); }
T.at(0, tone(3.6, x => 520 + 60 * Math.sin(x * 22), { type: 'sine', e: env.swell(.2, .4), amp: 1 }), .025, LP);
babble(0, 1.0, 76, KP, { spread: 6 }); babble(1.0, 2.8, 74, KP, { spread: 7 });
T.at(.8, slide(.25, note(72), note(81)), .08, KP);   // "THOUSAND!"
// 3.7 the hop down, 4.15 the landing; Kaliya's sigh of relief
boing(3.7, KP, 300, 760, .18); T.at(4.15, thud(.8), .17, 0); T.at(4.2, noise(.5, { hp: 300, lp: t => 2000 - 2600 * t, e: env.hann(), amp: 1 }), .06, LP);
// 4.3 "Nothing in Vraja scares ME!" (proud)
pop(4.3, 86, 0, .2); babble(4.32, 5.3, 75, 0, { spread: 6 }); babble(5.15, 6.6, 73, 0, { spread: 8 });
T.at(5.15, slide(.25, note(74), note(82)), .08, 0);
T.at(5.0, slide(.35, note(84), note(76)), .08, RP);   // her eye roll
// 7.7 "Not even…" (sweetly, slow), 9.0 "Maiya's stick?" and out it comes: TING
pop(7.7, 90, RP, .16); babble(7.72, 8.6, 83, RP, { gap: .13, spread: 3, amp: .22 });
T.at(9.0, whoosh(.18, 1500, 5000), .08, RP); babble(9.02, 10.1, 84, RP, { spread: 4, q: true, amp: .22 });
T.at(9.1, chime(note(100), .7, 1.2), .12, RP); T.at(9.1, shimmer(.6, [96, 100, 103].map(note), .6, .05), .06, RP);
// 9.05 FREEZE: a stop, a gulp; 10.0 the lip wobble
T.at(9.05, squeak(1400, 600, .12), .14, 0); T.at(9.06, click(.8), .1, 0);
T.at(9.5, tone(.18, x => 300 - 600 * x, { e: env.hann(), amp: 1 }), .1, 0);   // gulp
T.at(10.0, tone(.7, x => note(74) * (1 + .05 * Math.sin(x * 55)), { type: 'tri', e: env.swell(.1, .2), amp: 1 }), .1, 0);
// 10.8 WAAAH, rubbing his eyes; sniffs
wail(10.8, 74, 1.1, 0, .22); wail(11.85, 72, .5, 0, .14);
for (let i = 0; i < 5; i++) T.at(11.0 + i * .18, noise(.12, { hp: 1500, lp: 5000, e: env.hann(), amp: 1 }), .03, 0);
// 11.9 running to Kaliya
patter(11.9, 12.4, -.2);
// 12.5 "I'll be good!" (sobbing), 13.6 "I'll be GOOD!!" (wailing)
babble(12.5, 13.3, 76, LP, { spread: 4, wob: .04, fall: 2 }); sniff(13.35, LP);
wail(13.6, 75, .7, LP, .15); babble(13.65, 15.1, 77, LP, { spread: 5, wob: .05, fall: 3 });
sniff(15.3, LP); sniff(15.95, LP);
// 16.1 "aww"; 16.5 she throws the stick; 17.0 it clatters down
T.at(16.1, slide(.5, note(86), note(79)), .1, RP); T.at(16.15, shimmer(.6, [88, 91, 96].map(note), .5, .06), .05, RP);
T.at(16.5, whoosh(.5, 600, 2800), .1, 0);
for (let i = 0; i < 3; i++) T.at(17.0 + i * .09, mixb(click(1), tone(.08, note(67 + i * 3), { e: env.pluck(40), amp: .8 })), .14 - i * .03, -.1);
// 17.2 he pops right back up; 17.75 lands; 17.9 "See? Not scared!"
boing(17.2, LP, 260, 900, .2); T.at(17.75, thud(.7), .15, 0);
pop(17.9, 86, 0, .2); babble(17.92, 18.4, 76, 0, { q: true }); babble(18.6, 19.7, 74, 0, { spread: 7 });
// 19.4 Kaliya's tail creeps up with the stick: a creak, a rising slide; 20.0 his hiss
T.at(19.4, tone(.6, x => 140 + 260 * x + 20 * Math.sin(x * 120), { type: 'saw', e: env.hann(), amp: 1 }), .03, LP);
T.at(19.4, slide(.6, note(55), note(67)), .06, LP);
T.at(20.0, noise(.4, { hp: 3500, lp: 9000, e: env.swell(.02, .25), amp: 1 }), .08, LP);
// 20.4 he glances back; 20.6 "!"; 21.0 WAAAH and off he runs to Radha
T.at(20.4, whoosh(.12, 1500, 4000), .05, 0);
T.at(20.6, squeak(1400, 600, .12), .14, 0); T.at(20.61, click(.8), .1, 0);
wail(21.0, 76, 1.0, .1, .22); patter(21.05, 21.6, .2);
// 21.9 "Good snake!" (and a wink), Kaliya's hearts, her giggle, his sniffles
pop(21.9, 90, RP, .18); babble(21.92, 22.5, 84, RP, { spread: 4 });
T.at(22.0, chime(note(103), .5, 1), .08, RP);
[22.2, 22.55, 22.9, 23.3].forEach((t, i) => { T.at(t, plink(note([84, 88, 91, 96][i])), .14, LP); T.at(t, chime(note([96, 100, 103, 108][i]), .3, .8), .03, LP); });
giggle(22.5, 7, 94, RP, .13);
for (const t of [22.45, 23.15, 23.85, 24.55]) sniff(t, .15);
T.write('assets/kvr5_sfx.wav');
