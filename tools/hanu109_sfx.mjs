// hanu109_sfx.mjs: the sound for "Why does HANUMAN never SIT in front of RAM?" (src/scenes/hanu109.js, ad 109, no
// voice) → assets/hanu109_sfx.wav (then ffmpeg loudnorm → assets/hanu109_mix.wav). Times are the scene's constants
// (keep them in sync). The Hanuman series' retro synth foley; music only as mild beds: a court pad, a tanpura-like drone
// and slow harp under the tender beats, silence on Kailash when Shiva stops, a warm swell for the hug, a music box under
// the ask.
import { track, tone, noise, bell, mixb, env, whoosh, plink, squeak, click, thud, shimmer, slide, chime, drum, note, seed, rnd, clamp, heart, SR } from './sfx.mjs';

const SMALL = 2.2;
const B0 = 4.6, CHIP = 5.2, NOPE = 7.0;
const C0 = 9.0, LAND = 9.4, JAM = 10.4, BUB = 11.0;
const D0 = 13.6, GIVE = 14.0, HEART = 15.0;
const E0 = 18.0, BADGE = 18.9;
const F0 = 22.6, VERSE1 = 23.6;
const G0 = 28.0;
const H0 = 32.2, GL = [32.7, 33.6, 34.5], TEAR = 34.9;
const I0 = 36.8, FLOP = 37.5;
const J0 = 41.2, PULLS = [41.7, 43.1, 44.5];
const K0 = 46.0, VERSE2 = 47.0;
const L0 = 51.4, STOP = 52.3, WAVE = 53.1, ON = 55.0;
const M0 = 56.4, LIFT = 56.9, HUG = 57.7, SEAT = 59.8;
const N0 = 61.8, O0 = 66.4, ANS = 68.6, P0 = 71.0, CARD = 75.8, END = 79.4;

const T = track(END);
seed(109);
function voice(syl, f0, { amp = 1, fall = .1, rise = 0, shake = 0 } = {}) {
  const D = Math.max(...syl.map(([s, d]) => s + d)) + .1, o = new Float32Array(Math.round(D * SR));
  let ph = 0, l = 0;
  for (let i = 0; i < o.length; i++) {
    const t = i / SR, s = syl.find(([a, d]) => t >= a && t < a + d);
    if (!s) { o[i] = 0; continue; }
    const [a, d, pm, br] = s, k = (t - a) / d, e = clamp(k / .12) * clamp((1 - k) / .25);
    ph += f0 * pm * (1.04 - fall * k + rise * k) * (1 + .012 * Math.sin(t * 38) + shake * .04 * Math.sin(t * 2 * Math.PI * 7)) / SR;
    const x = 2 * (ph - Math.floor(ph)) - 1, fc = 600 + br * 2400 * Math.sin(Math.PI * clamp(k * 1.3)), al = 1 - Math.exp(-2 * Math.PI * fc / SR);
    l += al * (x * e - l); o[i] = l * amp;
  }
  return o;
}
const talk = (dur, f, { gap = .16, amp = 1, br = .5, fall = .1 } = {}) =>
  voice(Array.from({ length: Math.max(1, Math.floor(dur / gap)) }, (_, i) => [i * gap, gap * .72, 1 + .14 * Math.sin(i * 2.3) - (i % 5 === 4 ? .12 : 0), br]), f, { amp, fall });
const HANU = 230, RAMF = 150, JAMF = 110, SHIVAF = 120, PARVF = 300;
const giggle = (f, amp = 1, n = 4) => voice(Array.from({ length: n }, (_, i) => [i * .11, .08, 1.25 - i * .04, .7]), f, { amp, fall: .2 });
const huh = (f, amp = 1) => voice([[0, .32, 1, .6]], f, { amp, rise: .9, fall: 0 });
const ooh = (f, amp = 1) => voice([[0, .3, 1.1, .5]], f, { amp, rise: .3, fall: 0 });
const aww = (f, amp = 1) => voice([[0, .6, 1.1, .3]], f, { amp, fall: .45 });
const eek = (f, amp = 1) => voice([[0, .35, 1.6, .9]], f, { amp, rise: .5, shake: 1 });
const sob = (f, amp = 1) => voice([[0, .22, 1.2, .3], [.3, .22, 1.15, .3], [.62, .5, 1.1, .3]], f, { amp, fall: .3, shake: 1 });
const pop = (f = 900, amp = 1) => mixb(squeak(f * .6, f * 1.6, .07, amp), plink(f * 1.5, amp * .5));
const boing = (amp = 1, f = 220) => tone(.35, t => f * (1 + 2.2 * t) * (1 + .18 * Math.sin(t * 2 * Math.PI * 18) * Math.exp(-t * 6)), { type: 'tri', e: env.pluck(6), amp });
const pad = (dur, ms, amp = 1, a = 1.2, r = 1.4) => mixb(...ms.map((m, i) => tone(dur, t => note(m) * (1 + .003 * Math.sin(t * 2 + i)), { type: 'tri', e: env.swell(a, r), amp: amp / ms.length })));
const musicBox = f => bell(f, 1.6, { partials: [[1, 1], [3.0, .25], [5.1, .08]], k: 2.6 });
const harp = f => mixb(tone(1.2, f, { type: 'tri', e: env.pluck(3.5), amp: 1 }), tone(.6, f * 2, { e: env.pluck(8), amp: .25 }));
const drone = (dur, root = 50, amp = 1) => mixb(...[[root, .5], [root + 7, .4], [root + 12, .3]].map(([m, a]) => tone(dur, t => note(m) * (1 + .002 * Math.sin(t * 1.3 + m)), { type: 'tri', e: env.swell(1, 1.2), amp: amp * a })));
const birds = (a, b, amp = .5) => { for (let t = a + .3; t < b - .3; t += 1.3 + rnd() * 1.1) T.at(t, mixb(squeak(2600, 3400, .07, amp), squeak(3400, 2900, .06, amp * .7)), .03, rnd() * 1.4 - .7); };
const poofS = (amp = 1) => mixb(noise(.45, { hp: 500, lp: 4000, e: env.pluck(7), amp }), slide(.35, 400, 1400, amp * .6), plink(1800, amp * .4));
const swell = (dur, ms, amp = 1) => mixb(...ms.map((m, i) => tone(dur, note(m), { type: 'tri', e: env.swell(dur * .45, dur * .5), amp: amp / ms.length })));
const scratch = (amp = 1) => mixb(slide(.35, 900, 120, .7 * amp), noise(.3, { hp: 800, lp: 5000, e: env.pluck(10), amp: .4 * amp }));
const stretch = (amp = 1) => tone(.5, t => 160 + 700 * t * t, { type: 'saw', e: env.swell(.4, .05), amp: amp * .3 });

// ================= A, B · the court: "why?" and everyone says RESPECT =================
T.at(0, pad(C0 - .2, [57, 64, 69, 73], 1, .2, .8), .06, 0);
for (let k = 0; k < 3; k++) T.at(1.0 + k * 2.4, mixb(pop(900, .5), plink(note(88), .4)), .07, .3);              // his little hearts
T.at(SMALL, mixb(pop(1100, .8), plink(note(84), .5)), .1, 0);
[0, .35, .7, 1.05].forEach((d, i) => { T.at(CHIP + d, pop(700 + i * 110, .9), .14, [-.5, .4, -.4, .3][i]); T.at(CHIP + d + .05, voice([[0, .18, 1.1, .6], [.2, .22, 1.0, .5]], [190, 260, 220, 300][i], { fall: .1 }), .07, [-.5, .4, -.4, .3][i]); });
T.at(NOPE, mixb(plink(note(76), .5), plink(note(72), .5)), .08, .3);
for (let k = 0; k < 4; k++) T.at(NOPE + .05 + k * .14, mixb(click(.4), tone(.05, 700 + (k % 2) * 200, { type: 'square', e: env.pluck(40), amp: .25 })), .06, .3);   // head shake
T.at(NOPE + .4, giggle(HANU, .9, 4), .12, .3);
T.at(C0 - .3, whoosh(.6, 400, 3000), .14, 0);

// ================= C · back from Lanka; Jambavan tells it =================
birds(C0, E0, .5);
T.at(C0, tone(LAND - C0, t => 2400 - 1800 * t / (LAND - C0), { type: 'tri', e: env.swell(.2, .05), amp: .35 }), .12, .2);   // the fall
T.at(LAND, mixb(drum(55, 1, .6), poofS(1)), .26, .2); T.at(LAND + .1, giggle(HANU, 1, 5), .13, .2);
T.at(JAM, talk(C0 + 4.4 - JAM, JAMF, { gap: .2, br: .35 }), .11, .5);
T.at(BUB, mixb(pop(800, .8), noise(.8, { lp: 1500, hp: 200, e: env.swell(.1, .5), amp: .4 })), .12, .5);      // the bubble, a crackle of fire
T.at(BUB + .6, voice([[0, .4, 1.0, .3]], HANU, { fall: .2 }), .08, .1);                                        // a shy "hehe"
T.at(D0 - .2, plink(note(84), .4), .06, 0);

// ================= D · the jewel to his heart =================
T.at(D0, drone(E0 - D0 + .4, 50, 1), .07, 0);
T.at(GIVE, mixb(chime(note(93), .9, 1.6), shimmer(1, [note(88), note(93), note(97)], .6, .08)), .14, .2);
T.at(HEART, heart(.9), .12, -.2); T.at(HEART + .6, heart(.8), .1, -.2);
for (let k = 0; k < 5; k++) T.at(HEART + .2 + k * .55, harp(note(62 + [0, 4, 7, 12, 7][k])), .05, -.2);
T.at(HEART + .8, sob(HANU, .6), .07, .3);

// ================= E · "no god, no human, no sage" =================
T.at(E0 + .2, talk(4.0, RAMF, { gap: .2, br: .3 }), .1, -.3);
for (let k = 0; k < 3; k++) { T.at(BADGE + k * .45, pop(800 + k * 120, .8), .12, -.5 + k * .3); T.at(BADGE + k * .45 + .3, voice([[0, .15, 1, .5], [.18, .15, .9, .5]], [200, 250, 170][k], { fall: .2 }), .05, -.5 + k * .3); }

// ================= F · "my heart can't even face you" =================
T.at(F0, drone(G0 - F0, 48, 1), .08, 0);
T.at(F0 + .2, talk(1.4, RAMF, { gap: .2, br: .3 }), .1, -.2);
T.at(VERSE1, mixb(shimmer(1.6, [note(79), note(83), note(86), note(91)], .8, .1), chime(note(79), .6, 2)), .1, 0);
T.at(VERSE1 + 1.2, heart(.8), .1, 0); T.at(VERSE1 + 2.1, heart(.7), .09, 0);
for (let k = 0; k < 4; k++) T.at(VERSE1 + .5 + k * 1.0, harp(note(55 + [0, 3, 7, 10][k])), .045, -.2);

// ================= G · freeze =================
T.at(G0, scratch(1), .18, 0);
T.at(G0 + .1, mixb(pop(900, .9), pop(1200, .8), drum(60, .6, .4)), .18, .2);
T.at(G0 + .2, voice([[0, .25, 1.3, .7]], HANU, { rise: .6 }), .14, .2);                                         // a gasp
T.at(G0 + 1.6, mixb(boing(.6, 260), huh(HANU, 1)), .14, .2);

// ================= H · "I can never repay you" =================
T.at(H0, drone(I0 - H0 + .2, 50, 1), .07, 0);
T.at(H0 + .2, talk(3.4, RAMF, { gap: .21, br: .25 }), .09, -.3);
GL.forEach((g, k) => T.at(g, plink(note(81 + k * 2), .4), .06, -.2));
T.at(TEAR, mixb(plink(note(88), .5), plink(note(84), .4)), .08, -.3);
T.at(H0 + 2.0, voice([[0, .5, 1.1, .3]], HANU, { fall: .2, shake: .6 }), .08, .3);                              // a nervous gulp

// ================= I · at his feet: "save me!" =================
T.at(I0 + .2, eek(HANU, .9), .12, .3);
T.at(FLOP, mixb(thud(1), drum(55, .8, .5), poofS(.6)), .26, 0);
T.at(FLOP + .3, voice([[0, .26, 1.3, .6], [.3, .26, 1.3, .6], [.7, .5, 1.25, .5]], HANU, { shake: .6, fall: .2 }), .12, 0);   // "trahi, trahi!"
T.at(FLOP + .3, mixb(huh(RAMF, .7)), .08, -.3);

// ================= J · again, and again, and again =================
T.at(J0, pad(K0 - J0, [55, 62, 67, 71], 1, .5, .6), .05, 0);
PULLS.forEach((p, k) => {
  T.at(p, stretch(1), .12, 0);
  T.at(p + .05, voice([[0, .4, 1, .3]], RAMF, { rise: .3 }), .07, -.3);                                          // "hup"
  T.at(p + .55, mixb(boing(.9, 180 + k * 30), thud(.4)), .2, 0);                                               // flop back
  T.at(p + .85, mixb(pop(900 + k * 100, .6), plink(note(84 + k * 2), .4)), .08, 0);                           // hearts
  T.at(p + .7, giggle(HANU, .6, 3), .08, .1);
});

// ================= K · lost in love =================
T.at(K0, drone(L0 - K0, 50, 1), .08, 0);
for (let k = 0; k < 6; k++) T.at(K0 + .4 + k * .8, harp(note(62 + [0, 4, 7, 12, 7, 4][k])), .05, .3 - k * .1);
T.at(VERSE2, mixb(shimmer(1.6, [note(81), note(85), note(88), note(93)], .8, .1), chime(note(81), .6, 2)), .1, 0);
T.at(K0 + 1.2, heart(.6), .08, 0); T.at(K0 + 3.2, heart(.6), .08, 0);
T.at(L0 - .3, whoosh(.6, 400, 3000), .12, 0);

// ================= L · Kailash: Shiva stops =================
T.at(L0, mixb(noise(STOP - L0 + .3, { lp: 900, hp: 150, e: env.swell(.3, .3), amp: .25 })), .05, 0);          // mountain wind
T.at(L0 + .2, talk(STOP - L0 - .2, SHIVAF, { gap: .2, br: .3 }), .1, -.3);
T.at(STOP, mixb(chime(note(88), .5, 2.4)), .08, -.3);                                                           // one soft bell; then nothing
T.at(STOP + 1.0, heart(.5), .06, 0);
T.at(WAVE + .2, mixb(pop(900, .7), huh(PARVF, .8)), .1, .4);
for (let k = 0; k < 4; k++) T.at(WAVE + .3 + k * .16, squeak(1800, 2200, .05, .3), .04, .4);                  // her hand: wave, wave
T.at(ON - .3, voice([[0, .6, 1, .1]], SHIVAF, { fall: .1 }), .07, -.3);                                         // a long breath
T.at(ON + .3, talk(M0 - ON - .6, SHIVAF, { gap: .2, br: .3 }), .09, -.3);
T.at(ON, drone(M0 - ON + .3, 50, .8), .06, 0);
T.at(M0 - .3, whoosh(.6, 400, 3000), .12, 0);

// ================= M · lifted, hugged, seated beside him =================
T.at(LIFT, mixb(tone(.6, t => 200 + 600 * t, { type: 'tri', e: env.swell(.5, .05), amp: .5 })), .1, 0);
T.at(HUG, swell(4.4, [53, 60, 65, 69, 72, 77], 1), .2, 0);
for (let k = 0; k < 10; k++) T.at(HUG + .1 + k * .07, harp(note(65 + [0, 4, 7, 12, 16, 19, 24, 28, 31, 36][k])), .06, -.6 + k * .12);   // harp glissando
T.at(HUG + .2, shimmer(2, [note(84), note(88), note(91), note(96)], .8, .12), .1, 0);
T.at(HUG + 1.0, sob(HANU, .7), .08, .3);
T.at(SEAT, mixb(drum(58, .7, .5), boing(.5, 260), pop(1000, .7)), .16, .2);
T.at(SEAT + .1, shimmer(1.2, [note(88), note(93), note(97)], .7, .08), .1, .2);
T.at(SEAT + .3, giggle(HANU, 1, 6), .14, .2);

// ================= N · beside him =================
T.at(N0, pad(O0 - N0, [57, 64, 69, 73, 76], 1, .6, .8), .07, 0);
for (let k = 0; k < 8; k++) T.at(N0 + .3 + k * .55, musicBox(note(81 + [0, 4, 7, 12, 7, 4, 9, 7][k])), .07, k % 2 ? -.25 : .25);
T.at(N0 + .4, mixb(pop(900, .6), pop(1100, .5)), .08, 0); T.at(N0 + 2.4, mixb(pop(900, .6), pop(1100, .5)), .08, 0);
T.at(N0 + 1.4, giggle(HANU, .8, 4), .1, .2);
birds(N0, P0, .4);

// ================= O · "all your grace" =================
T.at(O0 + .2, talk(1.6, RAMF, { gap: .2, br: .3 }), .1, -.3);
T.at(O0 + .6, mixb(pop(800, .8), noise(1.2, { lp: 1500, hp: 200, e: env.swell(.1, .6), amp: .4 })), .1, -.5);   // the bubble, crackle
for (let k = 0; k < 4; k++) T.at(ANS + .05 + k * .14, mixb(click(.35), tone(.05, 700 + (k % 2) * 200, { type: 'square', e: env.pluck(40), amp: .22 })), .05, .3);   // no-no shake
T.at(ANS + .1, talk(1.8, HANU, { gap: .16, br: .5 }), .1, .3);
T.at(ANS + .9, mixb(chime(note(88), .8, 1.4), plink(note(93), .5)), .1, 0);
T.at(P0 - .3, whoosh(.6, 400, 3000), .12, 0);

// ================= P · the ask =================
{
  const TUNE = [0, 4, 7, 4, 9, 7, 4, 2, 0, 2, 4, 7, 4, 2, 0];
  let i = 0;
  for (let t = P0 + .2; t < CARD - .2; t += .34) { const m = TUNE[i++ % TUNE.length]; T.at(t, musicBox(note(81 + m)), .07, i % 2 ? -.25 : .25); }
  T.at(P0, pad(CARD - P0, [57, 64, 69, 73], 1, .6, .8), .06, 0);
}
T.at(P0 + .3, pop(800, .7), .1, -.2); T.at(P0 + .6, pop(1000, .7), .1, .2);
T.at(P0 + .7, pop(900, .8), .12, -.3); T.at(P0 + 1.0, pop(1100, .8), .12, .3);
T.at(P0 + .8, mixb(boing(.5, 300), huh(HANU, .9)), .12, .4);

// ================= the card =================
T.at(CARD, whoosh(.4, 3000, 600), .14, 0);
[.3, .45, .6].forEach((d, i) => T.at(CARD + d, pop(600 + i * 100, .8), .14, -.4 + i * .4));
T.at(CARD + 1.0, chime(note(81), 1, 1.6), .14, 0); T.at(CARD + 1.6, mixb(pop(900, .8), plink(note(88), .8)), .14, 0);
T.at(CARD + 2.2, shimmer(1.2, [note(81), note(85), note(88), note(93)], .7, .09), .12, 0);

T.write('assets/hanu109_sfx.wav');
console.log('assets/hanu109_sfx.wav', END + ' s');
