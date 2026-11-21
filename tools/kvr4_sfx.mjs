// kvr4_sfx.mjs: the sound of "Kanha vs Radha" #4, The ladoos (src/scenes/kvr_ladoo.js), 16.8 s. No voice: each kid
// "talks" in a babble of pitched blips (Kanha mid, Radha higher). Morning birds by the shrine, the diyas, her hmph, his
// tip-over, the brass plate set down, the temple bell, a hush while she prays, the offering rising (a soft shimmer), a
// twinkle flying to his tummy, the BURP, his tummy pats, her looks back and forth, sparkles, a wink, the two of them laughing.
//   node tools/kvr4_sfx.mjs → assets/kvr4_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, thud, slide, shimmer, chime, whoosh, click, noise, chirp, clang, burp } from './sfx.mjs';
seed(41);
const T = track(16.8);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
  }
};
const pop = (t, m = 84, pan = 0, g = .32) => { T.at(t, plink(note(m)), g, pan); T.at(t, click(.6), .12, pan); };
const boing = (t, pan, f0 = 260, f1 = 720, g = .2) => T.at(t, slide(.22, f0, f1), g, pan);
const giggle = (t0, n, top, pan, g = .16) => { for (let i = 0; i < n; i++) { const t = t0 + i * .26; [top, top - 2, top - 4].forEach((m, j) => T.at(t + j * .08, tone(.07, note(m - (i % 2)), { type: 'tri', e: env.hann(), amp: 1 }), g, pan)); } };
const KP = -.4, RP = .1, SP = .45;

// a morning by the shrine: birds now and then, a soft air (quieter while she prays)
for (let t = .4; t < 16.5; t += 1.1 + rnd() * 1.4) { if (t > 7.8 && t < 9.4) continue; const n = 2 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) T.at(t + i * .11, chirp(1), .035, .6 - rnd() * .3); }
T.at(0, noise(16.8, { hp: 300, lp: 1400, e: env.swell(.3, .5), amp: 1 }), .012, 0);

// 0 "Feed ME instead!" (pleading), .9 "I'm God!" (proud)
babble(0, .85, 76, KP, { q: true }); babble(.95, 2.1, 72, KP, { spread: 7 });
T.at(.9, slide(.2, note(72), note(79)), .08, KP);
// 2.0 her brow creeps up
T.at(2.0, squeak(900, 1200, .12), .05, RP);
// 3.0 "Why go all the way to the temple?"
pop(3.0, 86, KP, .2); babble(3.02, 4.65, 75, KP, { q: true });
T.at(3.6, slide(.35, note(84), note(76)), .09, RP);   // her eye roll
T.at(4.6, noise(.3, { hp: 500, lp: 2600, e: env.pluck(9), amp: 1 }), .14, RP); T.at(4.62, slide(.18, note(80), note(74)), .1, RP);   // hmph
// 5.9 she hops off; he tips over: "!"
boing(5.9, RP, 300, 700, .17); T.at(6.2, thud(.4), .16, .2);
T.at(5.95, squeak(500, 1300, .14), .16, KP); T.at(6.0, slide(.3, note(76), note(64)), .08, KP);
T.at(6.35, noise(.2, { hp: 500, lp: 2000, e: env.hann(), amp: 1 }), .06, KP);   // hmph, he folds his arms
// 6.35 the plate glides onto the step; 6.7 it clinks down, sparkles
T.at(6.35, whoosh(.35, 500, 2500), .1, SP);
T.at(6.7, clang(note(79), .5), .1, SP); T.at(6.7, click(.6), .1, SP); T.at(6.75, shimmer(.5, [96, 100, 103].map(note), .6, .05), .06, SP);
// 6.85 the hop back; 7.3 the temple bell, twice
boing(6.85, .2, 280, 560, .12); T.at(7.1, thud(.3), .12, .1);
T.at(7.3, clang(note(81), 1), .22, SP); T.at(7.3, chime(note(93), .5, 2.5), .08, SP);
T.at(7.62, clang(note(81), .7), .14, SP); T.at(7.62, chime(note(93), .35, 2), .05, SP);
// 7.85 she folds her hands: a hush, a soft glow
T.at(7.85, shimmer(1.2, [84, 88, 91].map(note), .5, .12), .06, RP);
// 8.05–8.9 the offering rises to the murti: an airy rising shimmer
T.at(8.05, noise(.9, { hp: t => 1500 + 3000 * t, lp: t => 4000 + 5000 * t, e: env.hann(), amp: 1 }), .03, SP);
T.at(8.2, shimmer(.8, [91, 96, 100, 103, 108].map(note), .7, .12), .07, SP);
// 8.85 a twinkle flies from the shrine to Kanha; 9.15 it lands in his tummy
T.at(8.85, slide(.3, note(103), note(91)), .08, 0); T.at(8.85, whoosh(.3, 2000, 6000), .06, 0);
T.at(9.15, plink(note(96)), .14, KP); T.at(9.17, chime(note(108), .4, .8), .05, KP);
T.at(9.0, squeak(700, 500, .12), .1, KP);   // hm?
// 9.3 BURP!
// a cartoon burp that a phone speaker can play: a gravelly saw 190 → 120 Hz, wobbling, low-passed; the deep burp under it
const BURPHI = (() => { const d = .5, n = tone(d, x => (190 - 140 * x) * (1 + .12 * Math.sin(x * 6.283 * 3)), { type: 'saw', e: env.swell(.02, .14), fm: x => .35 * Math.sin(x * 6.283 * 27), amp: 1 }); let l = 0; for (let i = 0; i < n.length; i++) { l += .16 * (n[i] - l); n[i] = l * 1.6; } return n; })();
T.at(9.3, BURPHI, .2, KP); T.at(9.3, burp(1), .12, KP);
// 9.45 her one eye opens; 9.6 his "oops"; 9.85 her "?"
T.at(9.45, click(.6), .08, RP); T.at(9.47, squeak(1100, 1400, .07), .06, RP);
T.at(9.6, slide(.18, note(82), note(88)), .1, KP);
T.at(9.85, squeak(800, 1300, .14), .12, RP);
// 10.65 tummy pats, 10.6 "Mmm… tasty ladoos!" (contented, slow)
for (let i = 0; i < 6; i++) T.at(10.65 + i * .25, tone(.12, x => 150 * Math.exp(-x * 14) + 90, { e: env.pluck(22), amp: 1 }), .14, KP);
T.at(10.6, tone(.55, x => note(70) * (1 + .03 * Math.sin(x * 30)), { type: 'tri', e: env.hann(), amp: 1 }), .14, KP);
babble(11.15, 12.3, 74, KP, { gap: .11 });
// 12.55 her looks: the murti, Kanha, the murti
[12.55, 12.85, 13.1].forEach(t => T.at(t, whoosh(.12, 1500, 4000), .05, RP));
// 13.35 mesmerized: sparkles; 13.4 "Vishnu… is YOU?!"
T.at(13.35, shimmer(1.2, [84, 88, 91, 96, 100].map(note), .9, .07), .14, RP);
pop(13.4, 88, RP, .18); babble(13.42, 13.85, 80, RP, { gap: .13, spread: 2 }); babble(13.95, 14.5, 82, RP, { gap: .1, q: true });
// 14.2 the wink
T.at(14.2, chime(note(103), .6, 1), .1, KP); T.at(14.2, click(.5), .08, KP);
// 15.0 "Told you!"; 15.15 they both laugh; hearts
pop(15.0, 86, KP, .2); babble(15.02, 15.6, 77, KP, { gap: .1 });
giggle(15.3, 6, 86, KP, .14); giggle(15.45, 5, 94, RP, .14);
[15.2, 15.6, 16.0].forEach((t, i) => T.at(t, plink(note([84, 88, 91][i])), .16, KP));
[15.4, 15.8, 16.2].forEach((t, i) => { T.at(t, plink(note([88, 91, 96][i])), .16, RP); T.at(t, chime(note([100, 103, 108][i]), .4, .8), .04, RP); });
T.write('assets/kvr4_sfx.wav');
