// kvr8_sfx.mjs: the sound of "Kanha vs Radha" #8, Find Kanha (src/scenes/kvr_brahma.js), 23.8 s. No voice: each kid
// "talks" in a babble of pitched blips (Radha high, the boys mid, the three Kanhas a chorus). The boys whistle
// innocently; "Not me!" ×3 and the calf's little moo; Radha's stomp; the pointing sting and "HIM!"; a suspense hum as she
// squints; POOF ×4 and a sparkle; the Kanhas' brag; Brahma pops in on a bell, counts (plinks) and goes dizzy (a wobble);
// "owe me makhan!", a sad slide as they slump; three pots flying over and plonking onto a stack; her lick and giggle.
//   node tools/kvr8_sfx.mjs → assets/kvr8_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, thud, slide, shimmer, whoosh, click, noise, chirp, clamp } from './sfx.mjs';
seed(83);
const DUR = 23.8, T = track(DUR);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0, wob = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d + wob * Math.sin(x * 90)), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
  }
};
const giggle = (t0, n, top, pan, g = .16) => { for (let i = 0; i < n; i++) { const t = t0 + i * .26; [top, top - 2, top - 4].forEach((m, j) => T.at(t + j * .07, tone(.07, note(m - (i % 2)), { type: 'tri', e: env.hann(), amp: 1 }), g, pan)); } };
const whistle = (t0, seq, pan, g = .07) => { let t = t0; for (const [m, d] of seq) { const f = note(m); T.at(t, tone(d, x => f * (1 + .012 * Math.sin(x * 34)), { type: 'sine', e: (x, D) => clamp(x / .04) * clamp((D - x) / .06), amp: 1 }), g, pan); t += d + .03; } };
const RP = .38, GP = [-.6, -.15, .2], CP = .3;

// air and birds
T.at(0, noise(DUR, { hp: 300, lp: 1400, e: env.swell(.3, .5), amp: 1 }), .011, 0);
for (let t = .4; t < DUR - .5; t += 1.4 + rnd() * 1.6) { const n = 2 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) T.at(t + i * .11, chirp(1), .022, .6 - rnd() * 1.2); }

// 0–3.7 "Which one of you / is KANHA?" (cross), the boys whistling innocently
babble(.15, 1.0, 86, RP, { spread: 5, amp: .24 }); babble(1.0, 2.2, 85, RP, { spread: 6, q: true, amp: .26 }); T.at(1.0, thud(.5), .05, RP);
whistle(.4, [[86, .22], [83, .22], [88, .36], [86, .22], [81, .5]], GP[0], .05);
whistle(1.9, [[91, .18], [88, .18], [93, .3], [90, .4]], GP[2], .045);
// 3.9 "Not me!" ×3, 5.95 "…moo."
[[3.9, 79], [4.55, 76], [5.2, 81]].forEach(([t, m], i) => { babble(t, t + .42, m, GP[i], { gap: .1, spread: 3, amp: .22 }); T.at(t + .02, slide(.1, 500, 820), .05, GP[i]); });
T.at(5.95, tone(.55, x => 360 - 120 * clamp(x / .5) + 6 * Math.sin(x * 40), { type: 'saw', e: (x, D) => clamp(x / .06) * clamp((D - x) / .2), amp: 1 }), .05, CP);
T.at(5.95, tone(.55, x => 360 - 120 * clamp(x / .5), { type: 'sine', e: (x, D) => clamp(x / .06) * clamp((D - x) / .2), amp: 1 }), .08, CP);
T.at(6.3, squeak(700, 1050, .16), .05, RP);   // her "?"
// 7.25 the stomp, "Then WHO / ate my makhan?!"
T.at(7.25, thud(1), .22, RP); T.at(7.27, noise(.15, { hp: 80, lp: 600, e: env.pluck(20), amp: 1 }), .1, RP);
babble(7.3, 7.9, 88, RP, { gap: .1, spread: 3, amp: .28 }); babble(7.95, 9.0, 86, RP, { spread: 7, q: true, amp: .26 });
// 8.7 the pointing: a sting, "HIM!" ×3, then all bickering
[[8.65, 55], [8.82, 54], [9.0, 59]].forEach(([t, m], i) => { T.at(t, tone(i === 2 ? .5 : .14, note(m), { type: 'saw', e: env.pluck(i === 2 ? 4 : 12), amp: 1 }), .09, 0); T.at(t, tone(i === 2 ? .5 : .14, note(m - 12), { type: 'tri', e: env.pluck(i === 2 ? 4 : 12), amp: 1 }), .12, 0); });
[8.7, 8.78, 8.86].forEach((t, i) => babble(t, t + .3, [80, 77, 82][i], GP[i], { gap: .09, spread: 2, amp: .22 }));
[0, 1, 2].forEach(i => babble(9.3 + i * .07, 10.5, [80, 77, 82][i], GP[i], { spread: 8, amp: .1 }));
// 11.0 "Wait…" (a suspense hum as she squints), 12.1 "it's ALL of you!" with a gasp
T.at(11.0, tone(1.2, x => note(62) * (1 + .03 * x), { type: 'tri', e: env.swell(.4, .3), amp: 1 }), .06, 0);
babble(11.05, 11.6, 82, RP, { gap: .14, spread: 2, amp: .2, fall: 3 });
T.at(12.15, squeak(900, 1600, .12), .1, RP); babble(12.25, 13.2, 89, RP, { spread: 6, amp: .26 });
// 12.5 POOF ×4 (three boys, the calf), a sparkle and a bansuri flourish
[12.5, 12.62, 12.74, 12.86].forEach((t, i) => { T.at(t, noise(.35, { hp: 300, lp: 3500, e: env.pluck(9), amp: 1 }), .16, [-.6, .2, -.15, CP][i]); T.at(t, plink(note(84 + i * 3)), .08, 0); });
T.at(12.95, shimmer(1.4, [84, 88, 91, 96, 100, 103].map(note), .5, .06), .09, 0);
[[86, .12], [88, .12], [91, .3], [93, .45]].reduce((t, [m, d]) => { T.at(t, tone(d, x => note(m) * (1 + .006 * Math.sin(x * 34)), { type: 'sine', e: (x, D) => clamp(x / .03) * clamp((D - x) / .1), amp: 1 }), .1, -.1); return t + d; }, 13.05);
// 14.7 "Brahma hid my friends… / so I BECAME them!" (three Kanhas together, smug)
[[80, -.6], [77, -.15], [83, .2]].forEach(([b, p], i) => { babble(14.75 + i * .04, 15.85, b, p, { spread: 4, amp: .12 }); babble(15.95 + i * .04, 17.3, b + 2, p, { spread: 6, amp: .13 }); });
[15.95, 16.0, 16.05].forEach((t, i) => T.at(t, slide(.12, 520, 900), .05, GP[i]));
// 15.0 Brahma pops in: a temple bell, a harp glide; counting plinks as his finger hops; 17.3 dizzy
T.at(15.0, shimmer(1.6, [79, 83, 86, 91, 95].map(note), .3, .1), .07, -.2);
T.at(15.0, tone(2.2, x => 660 * (1 + .002 * Math.sin(x * 30)), { type: 'sine', e: env.pluck(1.6), amp: 1 }), .06, -.2); T.at(15.0, tone(2.2, 1660, { type: 'sine', e: env.pluck(2.4), amp: 1 }), .025, -.2);
[[15.5, 88], [15.95, 91], [16.4, 95], [16.9, 91]].forEach(([t, m]) => T.at(t, plink(note(m)), .07, -.2));
T.at(17.3, tone(1.0, x => 520 + 160 * Math.sin(x * 22) - 120 * x, { type: 'tri', e: env.swell(.1, .4), amp: 1 }), .06, -.2);
// 18.4 "Then ALL of you / owe me makhan!" (sweet, bossy)
babble(18.45, 19.2, 87, RP, { spread: 5, amp: .25 }); babble(19.2, 20.1, 89, RP, { spread: 6, amp: .26 });
// 19.5 they slump: a sad three-step slide down
[[19.5, 67], [19.75, 66], [20.0, 65]].forEach(([t, m], i) => T.at(t, tone(i === 2 ? .6 : .22, x => note(m) * (1 - (i === 2 ? .06 * x : 0)) * (1 + .01 * Math.sin(x * 40)), { type: 'saw', e: (x, D) => clamp(x / .03) * clamp((D - x) / .1), amp: 1 }), .045, -.2));
// the pots: out from behind each back, a whoosh over her, a clay plonk on the stack (rising), sparkles
[[19.9, 20.5], [20.35, 20.95], [20.8, 21.4]].forEach(([t0, t1], i) => {
  T.at(t0, slide(.1, 400, 700), .05, GP[i]);
  T.at(t1 - .45, whoosh(.45, 700, 2800), .05, GP[i] + .5);
  T.at(t1, thud(.9), .16, .55); T.at(t1, tone(.22, x => (300 + i * 60) * (1 - .2 * x), { type: 'tri', e: env.pluck(14), amp: 1 }), .1, .55);
  T.at(t1 + .03, plink(note(91 + i * 4)), .06, .55);
});
T.at(21.45, shimmer(.9, [91, 96, 100, 103].map(note), .5, .05), .07, .4);
T.at(21.7, slide(.3, note(86), note(98)), .07, RP);   // ooh!
// 22.1 her lick (mm!), the Kanhas' whimper, her giggle
T.at(22.15, tone(.32, x => 420 + 140 * Math.sin(x * 14), { type: 'sine', e: env.hann(), amp: 1 }), .09, RP);
[0, 1, 2].forEach(i => T.at(22.35 + i * .1, tone(.35, x => note(74 + i) * (1 - .05 * x) * (1 + .02 * Math.sin(x * 50)), { type: 'tri', e: env.hann(), amp: 1 }), .045, GP[i]));
giggle(22.75, 3, 96, RP, .12);
[22.9, 23.3].forEach((t, i) => T.at(t, plink(note([98, 103][i])), .04, RP));
T.write('assets/kvr8_sfx.wav');
