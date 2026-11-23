// kvr6_sfx.mjs: the sound of "Kanha vs Radha" #6, The flute (src/scenes/kvr_flute.js), 25.2 s. No voice: each kid
// "talks" in a babble of pitched blips (Kanha mid, Radha higher). Kanha's bansuri (a synthesized breathy flute, a phrase
// in Bhupali: sa re ga pa dha) under the brag and again at the end, the calf's bell, Radha's PWEEEP (an overblown
// squeak), the calf's ears popping, its hooves trotting over, a little moo, her giggle, his "Hey!!", the flute hidden
// (a tink), his puppy "Radhe… please?", her "aww", the flute handed back, hearts.
//   node tools/kvr6_sfx.mjs → assets/kvr6_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, thud, slide, shimmer, chime, whoosh, click, noise, chirp, wah, clamp } from './sfx.mjs';
seed(61);
const DUR = 25.2, T = track(DUR);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0, wob = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d + wob * Math.sin(x * 90)), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
  }
};
const pop = (t, m = 84, pan = 0, g = .32) => { T.at(t, plink(note(m)), g, pan); T.at(t, click(.6), .12, pan); };
const boing = (t, pan, f0 = 260, f1 = 720, g = .2) => T.at(t, slide(.22, f0, f1), g, pan);
const giggle = (t0, n, top, pan, g = .16) => { for (let i = 0; i < n; i++) { const t = t0 + i * .28; [top, top - 2, top - 4].forEach((m, j) => T.at(t + j * .08, tone(.07, note(m - (i % 2)), { type: 'tri', e: env.hann(), amp: 1 }), g, pan)); } };
const sniff = (t, pan) => T.at(t, noise(.22, { hp: t2 => 900 + 4000 * t2, lp: t2 => 2500 + 5000 * t2, e: env.hann(), amp: 1 }), .07, pan);
const KP = -.25, RP = .35, CP0 = -.6;

// the bansuri: one breath through a list of [midi, beats]; the pitch glides between notes, vibrato blooms on long notes,
// a soft dip at each change, breath noise on top, a touch of the octave
const BEAT = .3, SA = 74;   // D5
const flute = (t0, seq, { pan = KP, g = .2, cut = 99 } = {}) => {
  const N = []; let acc = 0; for (const [m, b] of seq) { N.push({ s: acc, m: SA + m, d: b * BEAT }); acc += b * BEAT; }
  const D = Math.min(acc, cut), at = x => { let i = 0; while (i < N.length - 1 && x >= N[i + 1].s) i++; return i; };
  const fOf = x => {
    const i = at(x), n = N[i], u = x - n.s, prev = N[Math.max(0, i - 1)];
    const glide = clamp(u / .05), m = i ? prev.m + (n.m - prev.m) * (glide * glide * (3 - 2 * glide)) : n.m;
    const vib = .007 * clamp((u - .18) / .25) * Math.sin(x * Math.PI * 2 * 5.4);
    return note(m) * (1 + vib);
  };
  const amp = (x, Dd) => { const i = at(x), u = x - N[i].s; return clamp(x / .08) * clamp((Dd - x) / .25) * (i && u < .06 ? .72 + .28 * u / .06 : 1) * (.92 + .08 * Math.sin(x * 7)); };
  T.at(t0, tone(D, fOf, { type: 'sine', e: amp, amp: 1 }), g, pan);
  T.at(t0, tone(D, x => fOf(x) * 2, { type: 'sine', e: amp, amp: 1 }), g * .14, pan);
  T.at(t0, tone(D, x => fOf(x) * 3, { type: 'sine', e: amp, amp: 1 }), g * .04, pan);
  T.at(t0, noise(D, { hp: 1800, lp: 6000, e: amp, amp: 1 }), g * .12, pan);
};
// Bhupali: sa 0, re 2, ga 4, pa 7, dha 9, sa' 12
const PHRASE = [[4, 1], [7, 1], [9, 2], [7, 1], [4, 1], [2, 2], [0, 1], [2, 1], [4, 3]];   // 13 beats = 3.9 s
const PHRASE2 = [[7, 1], [9, 1], [12, 2], [9, 1], [7, 1], [4, 2], [7, 1], [9, 1], [7, 2], [4, 1], [2, 1], [4, 4]];

// a morning in Vraja: birds now and then, a soft air
for (let t = .3; t < DUR - .4; t += 1.2 + rnd() * 1.5) { const n = 2 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) T.at(t + i * .11, chirp(1), .028, .6 - rnd() * .3); }
T.at(0, noise(DUR, { hp: 300, lp: 1400, e: env.swell(.3, .5), amp: 1 }), .012, 0);
// the calf's little bell: a jingle
const jingle = (t, pan, g = .05) => { T.at(t, chime(note(100 + Math.floor(rnd() * 3)), .5, .5), g, pan); T.at(t + .05, chime(note(103), .3, .4), g * .6, pan); };

// 0–3.45 he plays; the calf sways (its bell), hearts plink softly
flute(0, PHRASE, { cut: 3.45 });
jingle(.6, CP0, .035); jingle(2.2, CP0, .035);
[.5, 1.6, 2.7].forEach((t, i) => T.at(t, plink(note([96, 100, 103][i])), .05, CP0));
// 3.5 the flute comes down with a wink: a ting
T.at(3.55, chime(note(100), .6, 1), .1, KP); T.at(3.6, shimmer(.5, [96, 100, 103].map(note), .4, .05), .05, KP);
// 4.0 "Ooh!" (a slide up), "Can I try it?"
pop(4.0, 90, RP, .18); T.at(4.02, slide(.35, note(81), note(90)), .12, RP);
babble(4.7, 5.9, 84, RP, { spread: 4, q: true, amp: .22 });
// 6.35 he hands it over: a swish; a smug "hmph"
T.at(6.35, whoosh(.4, 900, 3500), .08, 0);
T.at(6.95, tone(.16, x => 300 - 300 * x, { type: 'tri', e: env.hann(), amp: 1 }), .1, KP);
// 7.05 to her lips… 7.5 PWEEEP: an overblown squeak, cracking and wobbling
T.at(7.08, noise(.3, { hp: 1500, lp: 5000, e: env.hann(), amp: 1 }), .04, RP);   // a big breath in
{
  const d = .62, f = x => (1500 + 500 * Math.sin(x * 37) + 300 * Math.sin(x * 91)) * (x < .12 ? .7 + 2.5 * x : 1);
  T.at(7.5, tone(d, f, { type: 'square', e: env.swell(.01, .1), amp: 1 }), .05, RP);
  T.at(7.5, tone(d, x => f(x) * .5, { type: 'saw', e: env.swell(.01, .1), amp: 1 }), .035, RP);
  T.at(7.5, noise(d, { hp: 2000, lp: 8000, e: env.swell(.01, .1), amp: 1 }), .06, RP);
}
// Kanha winces (a squeak, a hop), the calf's ears pop up: boing boing
T.at(7.52, squeak(1300, 700, .12), .1, KP); boing(7.5, KP, 300, 600, .1);
boing(7.56, CP0, 400, 1100, .14); boing(7.64, CP0, 450, 1200, .12);
// 8.05 the calf's heart eyes: a sparkle chime
T.at(8.05, shimmer(.7, [91, 96, 100, 103].map(note), .5, .05), .07, CP0); T.at(8.05, plink(note(96)), .1, CP0);
// 8.5–9.6 it trots across to Radha: little hooves and the bell
for (let t = 8.5, i = 0; t < 9.55; t += .13, i++) { const pan = -.5 + (t - 8.5) * .8; T.at(t, mixb(click(.9), tone(.06, note(i % 2 ? 79 : 74), { e: env.pluck(50), amp: .7 })), .1, pan); if (i % 3 === 0) jingle(t, pan, .04); }
// 9.3 Kanha's "?!"
T.at(9.3, squeak(900, 1500, .14), .1, KP); T.at(9.45, squeak(1500, 1100, .1), .08, KP);
// 9.6 it nuzzles her: a little moo, her giggle
T.at(9.62, wah(note(60), .5), .12, .2); T.at(9.62, wah(note(72), .45), .04, .2);
giggle(10.0, 6, 94, RP, .12);
// 9.8 "Hey!!" 10.5 "That was TERRIBLE!"
pop(9.8, 86, KP, .2); babble(9.82, 10.25, 80, KP, { spread: 3, amp: .3 });
babble(10.5, 12.4, 77, KP, { spread: 9, gap: .075, amp: .28 });
T.at(11.6, slide(.3, note(74), note(84)), .07, KP);   // "TERRIBLE!"
// 13.4 "It's not YOU…" (slow), 14.4 "it's the FLUTE!"
pop(13.4, 90, RP, .16); babble(13.42, 14.25, 82, RP, { gap: .12, spread: 3, amp: .22 });
babble(14.4, 15.6, 84, RP, { spread: 5, amp: .24 }); T.at(15.1, slide(.25, note(84), note(91)), .08, RP);
// 16.8 the flute goes behind her back: a swish and a tink; 16.95 his "!"
T.at(16.8, whoosh(.25, 1500, 5000), .07, RP); T.at(16.95, chime(note(103), .4, .6), .06, RP);
T.at(16.95, squeak(1400, 600, .12), .12, KP); T.at(16.96, click(.8), .08, KP);
// 17.0 "Radhe…" 18.1 "please?" (puppy, wobbly, falling)
babble(17.0, 18.0, 79, KP, { gap: .12, spread: 2, wob: .04, fall: 3, amp: .22 });
babble(18.1, 19.4, 80, KP, { gap: .11, spread: 3, wob: .05, q: true, amp: .22 }); sniff(19.45, KP);
// 19.5 "aww" and she melts
T.at(19.5, slide(.5, note(86), note(79)), .1, RP); T.at(19.55, shimmer(.6, [88, 91, 96].map(note), .5, .06), .05, RP);
// 19.95 the flute back to him
T.at(19.95, whoosh(.45, 700, 3000), .08, 0); T.at(20.45, chime(note(100), .4, .7), .06, KP);
// 20.55 he plays again (the loop: it runs into frame 0's phrase); 21.0 she swoons: a soft shimmer, heart plinks
flute(20.55, PHRASE2, { cut: DUR - 20.55 + .3 });
T.at(21.0, shimmer(1.2, [84, 88, 91, 96, 100].map(note), .4, .1), .05, RP);
[21.6, 22.5, 23.4, 24.3].forEach((t, i) => T.at(t, plink(note([91, 96, 93, 98][i])), .05, RP));
jingle(21.3, -.05, .03); jingle(23.0, -.05, .03);
// 21.4 "…fine." 22.6 "It's YOU." (shy, soft)
babble(21.4, 22.1, 83, RP, { gap: .13, spread: 2, amp: .16 });
babble(22.6, 23.3, 85, RP, { gap: .12, spread: 3, amp: .17 });
T.write('assets/kvr6_sfx.wav');
