// kvr7_sfx.mjs: the sound of "Kanha vs Radha" #7, The birthday gift (src/scenes/kvr_gift.js), 27.6 s. No voice: each kid
// "talks" in a babble of pitched blips (Kanha mid, Radha higher, the gopas a chorus off-screen left). Behind the curtain:
// Radha busy (snips, rustles, little thumps, a hum), petals and scraps fluttering out; his skip off; dusk (crickets, the
// diyas lit); the gifts thunking onto the pile with the gopas' cheer; the curtain swish and a sparkle for the reveal; "ME!";
// her giggle; the hug (a bansuri phrase, heart plinks); "Hmph!"; the matki plonked down; a lick; both laughing.
//   node tools/kvr7_sfx.mjs → assets/kvr7_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, thud, slide, shimmer, chime, whoosh, click, noise, chirp, crinkle, laughter, clamp } from './sfx.mjs';
seed(71);
const DUR = 27.6, T = track(DUR);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0, wob = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d + wob * Math.sin(x * 90)), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
  }
};
const pop = (t, m = 84, pan = 0, g = .32) => { T.at(t, plink(note(m)), g, pan); T.at(t, click(.6), .12, pan); };
const giggle = (t0, n, top, pan, g = .16) => { for (let i = 0; i < n; i++) { const t = t0 + i * .26; [top, top - 2, top - 4].forEach((m, j) => T.at(t + j * .07, tone(.07, note(m - (i % 2)), { type: 'tri', e: env.hann(), amp: 1 }), g, pan)); } };
const snip = (t, pan) => { T.at(t, click(1), .1, pan); T.at(t + .07, click(.8), .08, pan); T.at(t, noise(.06, { hp: 3000, lp: 9000, e: env.pluck(80), amp: 1 }), .05, pan); };
const KP = -.25, RP = .35, DP = .4;

// the bansuri for the hug (Bhupali, as #6)
const BEAT = .3, SA = 74;
const flute = (t0, seq, { pan = 0, g = .16, cut = 99 } = {}) => {
  const N = []; let acc = 0; for (const [m, b] of seq) { N.push({ s: acc, m: SA + m, d: b * BEAT }); acc += b * BEAT; }
  const D = Math.min(acc, cut), at = x => { let i = 0; while (i < N.length - 1 && x >= N[i + 1].s) i++; return i; };
  const fOf = x => { const i = at(x), n = N[i], u = x - n.s, prev = N[Math.max(0, i - 1)], gl = clamp(u / .05), m = i ? prev.m + (n.m - prev.m) * (gl * gl * (3 - 2 * gl)) : n.m; return note(m) * (1 + .007 * clamp((u - .18) / .25) * Math.sin(x * Math.PI * 2 * 5.4)); };
  const amp = (x, Dd) => { const i = at(x), u = x - N[i].s; return clamp(x / .08) * clamp((Dd - x) / .25) * (i && u < .06 ? .72 + .28 * u / .06 : 1); };
  T.at(t0, tone(D, fOf, { type: 'sine', e: amp, amp: 1 }), g, pan);
  T.at(t0, tone(D, x => fOf(x) * 2, { type: 'sine', e: amp, amp: 1 }), g * .14, pan);
  T.at(t0, noise(D, { hp: 1800, lp: 6000, e: amp, amp: 1 }), g * .1, pan);
};

// day: birds, a soft air
for (let t = .3; t < 7.4; t += 1.1 + rnd() * 1.3) { const n = 2 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) T.at(t + i * .11, chirp(1), .026, .6 - rnd() * .3); }
T.at(0, noise(DUR, { hp: 300, lp: 1400, e: env.swell(.3, .5), amp: 1 }), .011, 0);
// 0–6.9 Radha busy behind the curtain: snips, rustles, soft thumps, a hum; petals fluttering out
for (let t = .1; t < 6.8; t += .45 + rnd() * .5) { const r = rnd(); if (r < .4) snip(t, DP); else if (r < .75) T.at(t, crinkle(.3, 1), .05, DP); else T.at(t, thud(1), .12, DP); }
for (let t = 0; t < 6.8; t += .2) if (rnd() < .5) T.at(t + rnd() * .1, noise(.12, { hp: 2500, lp: 7000, e: env.hann(), amp: 1 }), .02, DP + (rnd() - .5) * .6);
// her hum (a little tune, closed-mouth)
[[1.0, 81], [1.3, 83], [1.6, 85], [2.0, 83], [2.6, 85], [2.9, 88], [3.2, 85]].forEach(([t, m]) => T.at(t, tone(.28, note(m), { type: 'sine', e: env.hann(), amp: 1 }), .05, DP));
// 0–3.3 "Radha…?" (soft, questioning) "What are you making?"
babble(.15, .9, 79, KP, { gap: .12, spread: 2, q: true, amp: .2 });
babble(1.0, 2.6, 80, KP, { spread: 5, q: true, amp: .22 });
T.at(2.4, squeak(700, 1100, .14), .06, KP);   // "?"
// 3.5 "It's for your birthday…" 4.7 "it'll make you SO happy!" (muffled: behind the curtain)
babble(3.5, 4.6, 84, DP, { spread: 4, amp: .16 }); babble(4.7, 6.1, 86, DP, { spread: 6, amp: .17 }); T.at(5.5, slide(.25, note(86), note(93)), .06, DP);
// Kanha: "!" 3.7, a sparkle, little hops
T.at(3.7, squeak(900, 1500, .12), .1, KP); T.at(4.5, shimmer(.6, [91, 96, 100].map(note), .4, .05), .06, KP);
[5.3, 5.9].forEach(t => T.at(t, slide(.12, 500, 900), .07, KP));
// 6.9–7.7 skip off: boing steps going left
for (let t = 6.9; t < 7.7; t += .29) T.at(t, slide(.1, 420, 680), .08, -.4 - (t - 6.9) * .6);
// 7.4–8.3 dusk: a warm chime swell, crickets start, the diyas puff alight
T.at(7.5, shimmer(1.4, [74, 79, 83, 86, 91].map(note), .4, .12), .06, 0);
for (let t = 8.0; t < DUR; t += .55 + rnd() * .3) T.at(t, tone(.18, x => 4200 + 200 * Math.sin(x * 260), { type: 'sine', e: (x, D) => clamp(x / D * 4) * clamp((D - x) * 8) * (.5 + .5 * Math.sin(x * 160)), amp: 1 }), .012, .5 - rnd());
[8.5, 8.7, 8.9].forEach((t, i) => { T.at(t, noise(.2, { hp: 600, lp: 3000, e: env.pluck(14), amp: 1 }), .05, [-.1, .7, .2][i]); T.at(t + .02, plink(note(96 + i * 3)), .05, 0); });
// 7.9–8.6 back in, hopping
for (let t = 7.9; t < 8.6; t += .28) T.at(t, slide(.1, 420, 680), .07, -.8 + (t - 7.9));
// 8.5 the gopas off-screen left: "Happy birthday, Kanha!!" a chorus of three voices and a cheer
[[76, .12], [81, .1], [72, .1]].forEach(([b, g]) => babble(8.5, 9.9, b, -.8, { spread: 6, amp: g }));
T.at(9.9, laughter(1.0, 1), .07, -.7); T.at(8.5, noise(2.0, { hp: 400, lp: 2500, e: env.swell(.2, .8), amp: 1 }), .03, -.8);
// the gifts: a whoosh each, a thunk on the pile, Kanha's happy squeak
[8.8, 9.2, 9.6, 10.0].forEach((t, i) => { T.at(t - .4, whoosh(.4, 600, 2600), .05, -.8); T.at(t, thud(1), .13, -.6); T.at(t, click(.7), .06, -.6); T.at(t + .1, slide(.12, 600, 1100), .06, KP); });
// 10.7 "Radhaaa!" (a long call) 11.6 "Where's MY surprise?"
babble(10.7, 11.4, 81, KP, { gap: .14, spread: 2, amp: .24, wob: .03 }); T.at(10.75, slide(.6, note(81), note(86)), .08, KP);
babble(11.6, 13.0, 79, KP, { spread: 6, q: true, amp: .24 });
// 13.8 the curtain: a swish, rings sliding; 14.0 the reveal: a sparkle, petals
T.at(13.8, whoosh(.45, 800, 4000), .1, DP); for (let i = 0; i < 6; i++) T.at(13.82 + i * .04, click(.5), .04, DP);
T.at(14.0, shimmer(1.4, [84, 88, 91, 96, 100, 103].map(note), .5, .06), .09, DP);
T.at(13.95, squeak(1300, 600, .14), .1, KP);   // his "!"
// 14.4 "ME!" 15.4 "You can't even say no!" 16.6 her giggle
pop(14.4, 93, RP, .2); babble(14.42, 14.85, 88, RP, { spread: 2, amp: .26 });
babble(15.4, 16.5, 85, RP, { spread: 6, amp: .24 });
giggle(16.6, 5, 96, RP, .12);
// Kanha mesmerised: a soft heartbeat and plinks
[14.8, 15.5, 16.2, 16.9].forEach((t, i) => T.at(t, plink(note([91, 96, 93, 98][i])), .05, KP));
// 17.6 the run (quick patter), 18.0 the hug: a soft whump and the bansuri
for (let t = 17.6; t < 18.0; t += .1) T.at(t, click(.6), .06, KP + (t - 17.6));
T.at(18.0, noise(.25, { hp: 200, lp: 1200, e: env.pluck(14), amp: 1 }), .1, 0); T.at(18.02, shimmer(.9, [86, 91, 95, 98].map(note), .5, .07), .06, 0);
flute(18.1, [[4, 1], [7, 1], [9, 2], [7, 1], [4, 1], [2, 2], [4, 3]], { pan: 0, g: .12 });
// 18.1 "You're the best gift," 19.9 "Radhe!"
babble(18.4, 19.6, 80, KP, { spread: 4, amp: .22 }); babble(19.9, 20.6, 82, KP, { gap: .12, spread: 2, amp: .22 });
// 21.5 "…but some makhan" 22.8 "wouldn't hurt!" (cheeky)
T.at(21.4, slide(.15, 700, 1300), .06, KP);   // the wink
babble(21.9, 22.6, 79, KP, { gap: .11, spread: 3, amp: .22 }); babble(22.8, 23.3, 82, KP, { spread: 5, amp: .22 });
// 23.4 "Hmph!" (a huffy blip down, a stamp), Kanha's uh-oh
T.at(23.4, tone(.22, x => 900 - 1600 * x, { type: 'tri', e: env.hann(), amp: 1 }), .14, RP); T.at(23.42, thud(.8), .1, RP);
T.at(23.55, squeak(1000, 700, .2), .07, KP);
// 24.4 her giggle; 24.6 the matki: a swish out, a clay plonk, sparkles
giggle(24.35, 2, 95, RP, .1);
T.at(24.45, whoosh(.25, 900, 3000), .06, .1); T.at(24.7, thud(1), .2, .05); T.at(24.7, tone(.25, x => 330 * (1 - .2 * x), { type: 'tri', e: env.pluck(14), amp: 1 }), .08, .05);
T.at(24.75, shimmer(.8, [91, 96, 100, 103].map(note), .5, .05), .07, .05);
T.at(24.72, slide(.3, note(84), note(96)), .1, KP);   // MAKHAN!
// 25.1 a dip, 25.5 a lick (mm!), 25.8 both laughing
T.at(25.15, noise(.12, { hp: 300, lp: 1500, e: env.hann(), amp: 1 }), .08, .0);
T.at(25.5, tone(.3, x => 300 + 120 * Math.sin(x * 14), { type: 'sine', e: env.hann(), amp: 1 }), .1, KP);
giggle(25.8, 6, 90, KP, .1); giggle(25.95, 6, 97, RP, .1);
[26.2, 26.8, 27.3].forEach((t, i) => T.at(t, plink(note([96, 100, 103][i])), .04, 0));
T.write('assets/kvr7_sfx.wav');
