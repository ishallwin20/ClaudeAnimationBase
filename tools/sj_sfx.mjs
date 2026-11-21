// sj_sfx.mjs: the sound for "JATAYU HAD A BIG BROTHER" (src/scenes/sj.js, ad 106, no voice) -> assets/sj_sfx.wav
// (then loudness-normalised to assets/sj_mix.wav). Times are the scene's constants (keep them in sync).
// Retro synth cartoon foley; a soft tanpura only under the sad beats (the wait, the name, the grief, the offering);
// silence before the wrap; a warm pad as the wings grow back.
import { track, tone, noise, bell, mixb, env, whoosh, plink, squeak, click, thud, shimmer, slide, chime, drum, note, seed, rnd, clamp, heart, chirp, wind, rumble, fire, wingbeat, screech, splash, crackle, SR } from './sfx.mjs';

const PEEK = 2.0, BRAVE = 3.0;
const B0 = 4.8, POINT = 5.4, NODS = 6.6, BET = 7.6, CROUCH = 8.7, LAUNCH = 9.4;
const C0 = 10.2, WOW = 11.6, D0 = 14.6, TONGUE = 15.2, PASS = 16.6, SMIRK = 17.4;
const E0 = 18.8, SINK = 22.0, F0 = 23.8, DIVE = 25.0, WRAP = 26.0, FIRE = 26.8, SMILE = 28.8;
const G0 = 30.4, LAND = 33.2, CRASH = 34.0, H0 = 35.0, WAKE = 35.6, STUBS = 36.4, CALL = 37.8;
const I0 = 40.0, BLESS = 42.6, J0 = 45.2, K0 = 48.6, SWORD = 50.6, UNAWARE = 52.2;
const L0 = 53.8, PEEKOUT = 54.4, FOOD = 55.2, LOOKUP = 56.6, M0 = 58.6, NAME = 60.4;
const N0 = 64.0, ASK = 64.2, GRIEF = 66.0, O0 = 69.2, OFFER = 72.0, P0 = 74.6, ZOOM = 75.6, SITA = 77.2, BACK = 78.6;
const Q0 = 79.6, GROW = 81.2, SPREAD = 84.0, TAKEOFF = 85.2, R0 = 86.4, CARD = 91.2, END = 94.8;

const T = track(END);
seed(106);
// a buzzy cartoon voice (syllables of [start, dur, pitch mult, brightness])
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
const SAMF = 300, JATF = 470, OLDF = 210, SAGEF = 140, ANGF = 220, MONF = 260;
const giggle = (f, amp = 1, n = 4) => voice(Array.from({ length: n }, (_, i) => [i * .11, .08, 1.25 - i * .04, .7]), f, { amp, fall: .2 });
const gasp = (f, amp = 1) => voice([[0, .18, 1.3, .9]], f, { amp, rise: .5, fall: 0 });
const sob = (f, amp = 1, n = 4) => voice(Array.from({ length: n }, (_, i) => [i * .22, .15, 1 + (i % 2) * .15, .6]), f, { amp, fall: .4, shake: 1 });
const wail = (f, amp = 1, n = 2) => voice(Array.from({ length: n }, (_, i) => [i * .55, .5, 1.25 - i * .1, .8]), f, { amp, fall: .35, shake: .6 });
const call = (f, amp = 1) => voice([[0, .35, 1.2, .8], [.42, .55, 1.05, .8]], f, { amp, fall: .2 });
const pop = (f = 900, amp = 1) => mixb(squeak(f * .6, f * 1.6, .07, amp), plink(f * 1.5, amp * .5));
const boing = (amp = 1, f = 220) => tone(.35, t => f * (1 + 2.2 * t) * (1 + .18 * Math.sin(t * 2 * Math.PI * 18) * Math.exp(-t * 6)), { type: 'tri', e: env.pluck(6), amp });
const raspberry = (amp = 1) => tone(.45, t => 95 + 30 * Math.sin(t * 2 * Math.PI * 31), { type: 'saw', e: env.swell(.02, .1), amp });
const gulp = (amp = 1) => mixb(squeak(500, 180, .14, amp), drum(90, amp * .5, .2));
const pad = (dur, ms, amp = 1, a = 1.2, r = 1.4) => mixb(...ms.map((m, i) => tone(dur, t => note(m) * (1 + .003 * Math.sin(t * 2 + i)), { type: 'tri', e: env.swell(a, r), amp: amp / ms.length })));
// a soft tanpura: Pa, Sa, Sa, low Sa plucked in a cycle, each a buzzing decaying string
const tStr = (f, amp) => tone(2.4, t => f * (1 + .0015 * Math.sin(t * 5)), { type: 'saw', e: env.pluck(1.1), amp: amp * .5, fm: t => .002 * Math.sin(t * 2 * Math.PI * 3) });
function tanpura(t0, dur, sa = note(50), gain = .05) {
  const notes = [sa * 1.5, sa * 2, sa * 2, sa];
  for (let t = 0, i = 0; t < dur; t += .72, i++) T.at(t0 + t, tStr(notes[i % 4], 1), gain * clamp(Math.min(t / 1.2, (dur - t) / 1.2)), (i % 2 ? .15 : -.15));
}
const flap = (t0, n, gap, gain = .06, pan = 0) => { for (let k = 0; k < n; k++) T.at(t0 + k * gap, wingbeat(.8, 1), gain, pan); };
const sparkle = (t0, gain = .08, pan = 0) => T.at(t0, shimmer(1.4, [note(86), note(91), note(95), note(98)], .7, .06), gain, pan);

// ================= A · the hook =================
T.at(0, fire(B0, .5, 1), .06, 0);
T.at(0, pad(B0, [57, 64, 69], 1, .2, .8), .05, 0);
T.at(.2, crackle(B0 - .4, .8), .05, .3);
T.at(PEEK, mixb(squeak(900, 1400, .16, .6), plink(note(88), .4)), .07, -.1);
T.at(BRAVE, chime(note(81), .6, 2), .06, 0);
T.at(B0 - .35, whoosh(.5, 600, 4000), .1, 0);   // the white-out

// ================= B · Kailash: the bet =================
T.at(B0, pad(C0 - B0, [62, 66, 69, 74], 1, .6, .6), .06, 0);
for (let i = 0; i < 6; i++) T.at(B0 + .4 + i * .7 + rnd() * .3, chirp(.6), .03, -.6 + rnd() * 1.2);
for (let i = 0; i < 4; i++) T.at(B0 + .2 + i * .3, pop(700 + i * 60, .4), .04, .3);   // his hops
T.at(POINT, talk(1.4, JATF, { amp: .9, br: .7 }), .07, .3);
T.at(NODS, voice([[0, .18, 1, .5], [.25, .2, .9, .5]], SAMF, { amp: .8 }), .06, -.3);   // "hm-hm"
T.at(BET, mixb(boing(.8, 300), plink(note(93), .6)), .09, 0);
sparkle(BET + .05, .06);
T.at(CROUCH, squeak(400, 250, .3, .5), .05, 0);
T.at(LAUNCH, mixb(whoosh(.7, 400, 5000, 1), drum(70, .7, .3)), .13, 0);
T.at(LAUNCH + .05, noise(.4, { hp: 1500, lp: 6000, e: env.pluck(8), amp: .7 }), .06, 0);   // the snow puff

// ================= C · so high =================
T.at(C0, wind(D0 - C0 + .5, 0, .8), .07, 0);
flap(C0 + .2, 8, .52, .05, -.3); flap(C0 + .45, 9, .45, .04, .3);
T.at(WOW, mixb(voice([[0, .5, 1.2, .8]], JATF, { amp: .8, rise: .3 }), shimmer(1.2, [note(88), note(93), note(97)], .6, .08)), .07, .3);   // "woww"

// ================= D · the race =================
T.at(D0, wind(E0 - D0, 1.3, .4), .09, 0);
for (let i = 0; i < 5; i++) T.at(D0 + .2 + i * .8, whoosh(.45, 800, 3000, .8), .05, i % 2 ? .5 : -.5);
flap(D0, 10, .38, .05, .3); flap(D0 + .1, 11, .36, .05, -.3);
T.at(TONGUE + .2, raspberry(.9), .07, .3);
T.at(TONGUE + .9, giggle(JATF, .8, 4), .06, .3);
T.at(PASS - .3, mixb(slide(.6, 300, 900, .8), whoosh(.6, 500, 4000, .8)), .08, -.3);   // the overtake
T.at(SMIRK, voice([[0, .12, 1, .5], [.15, .12, 1.1, .5], [.3, .14, .95, .5]], SAMF, { amp: .8 }), .06, -.2);   // "heh heh"

// ================= E · noon =================
T.at(E0, tone(SINK - E0 + 1.5, t => 900 + 600 * (t / (SINK - E0 + 1.5)), { e: env.swell(1.5, .3), amp: .5 }), .03, 0);   // the heat whine rising
T.at(E0, fire(F0 - E0, .2, 1), .05, 0);
flap(E0, 6, .5, .04, -.3); flap(E0 + .2, 5, .65, .04, .3);
T.at(E0 + 1.5, mixb(voice([[0, .4, 1, .5], [.5, .5, .9, .5]], JATF, { amp: .6, fall: .3 })), .05, .3);   // "hahh.. hahh"
T.at(SINK, slide(1.6, 1200, 180, .8), .08, .3);   // falling whistle

// ================= F · the dive and the wrap =================
T.at(F0 + .35, mixb(gasp(SAMF, .9), plink(note(93), .5)), .08, 0);
T.at(F0 + .35, heart(1), .1, 0); T.at(F0 + .95, heart(1), .1, 0);
T.at(DIVE, whoosh(1.0, 300, 6000, 1), .12, 0);
// a beat of near silence, then the wings close: a soft thump and the fire roars
T.at(WRAP, mixb(wingbeat(1, .6), drum(55, .8, .5)), .12, 0);
T.at(WRAP + .1, chime(note(69), .7, 2.5), .05, 0);
T.at(FIRE, mixb(noise(.6, { lp: 3000, hp: 200, e: env.swell(.05, .4), amp: 1 }), crackle(.6, 1)), .1, 0);
T.at(FIRE, fire(G0 - FIRE, 1, .9), .09, 0);
T.at(FIRE + .4, voice([[0, .9, .9, .3]], SAMF, { amp: .7, shake: 1 }), .05, 0);   // "nnngh"
T.at(SMILE, pad(G0 - SMILE + .4, [57, 64, 69, 73], 1, .6, .8), .06, 0);

// ================= G · the fall =================
T.at(G0, slide(2.8, 1400, 300, .8), .06, .4);
T.at(G0 + .2, slide(2.6, 1700, 500, .6), .05, -.4);
T.at(G0, fire(CRASH - G0, .8, .3), .06, .3);
T.at(LAND, mixb(noise(.5, { hp: 800, lp: 5000, e: env.pluck(6), amp: .8 }), boing(.4, 200)), .07, -.5);   // leaves
T.at(CRASH, mixb(thud(1), rumble(.8, .8), noise(.6, { lp: 1200, e: env.pluck(5), amp: .8 })), .2, .4);
T.at(CRASH + .5, tone(1.2, 1800, { e: env.swell(.05, 1), amp: .2 }), .03, 0);   // ringing

// ================= H · the Vindhya: no wings, no brother =================
T.at(H0, wind(I0 - H0, 2, 1), .08, 0);
for (let i = 0; i < 3; i++) T.at(H0 + 1.2 + i * 1.1, chirp(.4), .02, .6);
T.at(WAKE, voice([[0, .5, .9, .3]], SAMF, { amp: .6, fall: .2 }), .05, 0);
T.at(STUBS, mixb(gasp(SAMF, .9), squeak(800, 1300, .2, .5)), .08, 0);
for (let i = 0; i < 3; i++) T.at(CALL + i * .55, call(SAMF, 1 - i * .3), .08 * (1 - i * .3), i % 2 ? .5 : -.5);   // the call and its echoes
T.at(CALL + 2.0, slide(.8, 500, 300, .5), .04, 0);

// ================= I · the sage =================
tanpura(I0, J0 - I0 + .4, note(50), .05);
T.at(I0 + .3, talk(BLESS - I0 - .5, SAGEF, { amp: .8, br: .3, gap: .2 }), .06, -.3);
T.at(BLESS, shimmer(1.8, [note(86), note(90), note(93), note(98), note(102)], .7, .08), .08, .2);
T.at(BLESS + .6, gasp(SAMF, .6), .05, .2);

// ================= J1 · the years; J2 · Jatayu's last fight =================
T.at(J0, wind(K0 - J0, 3, .5), .06, 0);
tanpura(J0, K0 - J0 + .2, note(50), .05);
for (let i = 0; i < 4; i++) T.at(J0 + .3 + i * .78, mixb(tone(.8, note(62 + (i % 2) * 5), { type: 'tri', e: env.swell(.2, .5), amp: .5 })), .04, 0);   // the days ticking past
T.at(J0 + 1.4, noise(1.2, { hp: 1500, lp: 7000, e: env.swell(.3, .5), amp: .6 }), .04, 0);   // the rain
T.at(K0, mixb(drum(60, .8, .6), rumble(1.2, .6)), .1, 0);
T.at(K0 + .3, screech(.8, 2200, .8), .06, -.4);
flap(K0 + .3, 4, .4, .07, -.4);
T.at(K0 + .6, voice([[0, .2, 1, .6], [.25, .3, 1.2, .6], [.6, .2, 1.1, .6]], 130, { amp: .7, shake: .5 }), .05, .3);   // Ravana's laugh-growl
T.at(SWORD - .15, slide(.25, 2000, 6000, .7), .09, .1);
T.at(SWORD, mixb(noise(.25, { hp: 2000, lp: 9000, e: env.pluck(12), amp: 1 }), thud(.7)), .14, -.2);
T.at(SWORD + .1, screech(.7, 1800, .6), .06, -.4);
T.at(SWORD + .3, slide(1.4, 900, 150, .7), .06, -.4);
T.at(UNAWARE, pad(L0 - UNAWARE, [50, 57, 62], 1, .4, .6), .06, 0);   // the quiet sunset
T.at(UNAWARE, wind(L0 - UNAWARE, 4, .5), .04, 0);

// ================= K · the monkeys: "food!" =================
T.at(L0, wind(M0 - L0, 5, .6), .04, 0);
T.at(PEEKOUT, mixb(click(.5), squeak(300, 500, .25, .4)), .05, .5);
T.at(FOOD, mixb(shimmer(.8, [note(88), note(95)], .7, .06), voice([[0, .35, 1.1, .8]], OLDF, { amp: .8, rise: .3 })), .07, .5);   // "ooh!"
T.at(FOOD + .6, mixb(squeak(1000, 700, .12, .5)), .05, .5);
for (let i = 0; i < 2; i++) T.at(FOOD + .9 + i * 1.25, plink(note(96), .5), .05, .4);   // drool drips
T.at(LOOKUP, mixb(gasp(MONF, .9), plink(note(91), .5), plink(note(95), .4)), .08, -.4);
T.at(LOOKUP + .5, gulp(1), .08, -.2);

// ================= L · the name =================
tanpura(M0, O0 - M0 + .5, note(50), .045);
T.at(M0 + .2, talk(NAME - M0 - .4, ANGF, { amp: .8, br: .35, gap: .18, fall: .2 }), .06, -.4);
T.at(M0 + .6, pop(700, .5), .05, -.4);   // the bubble
T.at(NAME, bell(note(74), 3.5, { partials: [[1, 1], [2.76, .4], [5.4, .15]], k: 1.4, amp: 1 }), .1, 0);   // the name: one bell
T.at(NAME, heart(1), .1, 0); T.at(NAME + 1.2, heart(.8), .08, 0);

// ================= M · he finds out =================
T.at(ASK, talk(1.0, OLDF, { amp: .8, br: .4, gap: .18 }), .06, .3);
T.at(ASK + 1.0, talk(GRIEF - ASK - 1.2, ANGF, { amp: .6, br: .3, gap: .22, fall: .3 }), .05, -.3);
T.at(GRIEF, sob(OLDF, .8, 3), .06, .3);
T.at(GRIEF + .7, wail(OLDF, .9, 2), .07, .3);
T.at(GRIEF + 2.0, sob(OLDF, .6, 4), .05, .3);

// ================= N · the water =================
for (let i = 0; i < 6; i++) T.at(O0 + i * 1.6, noise(1.8, { lp: 900, hp: 100, e: env.swell(.7, .9), amp: .7 }), .06, (i % 2 ? .3 : -.3));   // waves
for (let i = 0; i < 6; i++) T.at(O0 + .2 + i * .42, mixb(noise(.08, { hp: 300, lp: 2000, e: env.pluck(30), amp: .4 })), .04, -.2 + i * .08);   // steps on sand
T.at(OFFER, splash(.6), .06, 0);
for (let i = 0; i < 8; i++) T.at(OFFER + .2 + i * .25, plink(note(86 + (i % 3) * 3), .4), .04, -.2 + i * .05);   // drops
T.at(OFFER + .9, chime(note(81), .6, 3), .05, 0);
T.at(OFFER + 1.2, giggle(JATF, .5, 3), .04, .5);   // the memory

// ================= O · Lanka, and Sita =================
T.at(P0 + .5, mixb(plink(note(100), .6), shimmer(.5, [note(100), note(105)], .6, .05)), .06, .3);   // the glint
T.at(ZOOM, whoosh(1.6, 300, 6000, 1), .11, 0);
T.at(SITA, mixb(chime(note(76), .7, 2.5), shimmer(1.2, [note(81), note(85), note(88)], .6, .1)), .07, 0);
T.at(BACK, mixb(voice([[0, .2, 1.3, .8], [.25, .25, 1.4, .8]], MONF, { amp: .9 }), drum(80, .5, .2)), .08, -.3);   // "yay!"
T.at(BACK + .3, voice([[0, .2, 1.2, .8], [.25, .25, 1.35, .8]], ANGF, { amp: .8 }), .07, .4);

// ================= P · the wings grow back =================
T.at(Q0 + .2, talk(GROW - Q0 - .3, OLDF, { amp: .8, br: .4, gap: .18 }), .06, 0);
T.at(GROW, tone(SPREAD - GROW, t => 300 + 600 * (t / (SPREAD - GROW)) ** 1.5, { type: 'tri', e: env.swell(.3, .2), amp: .5 }), .06, 0);   // the power-up
T.at(GROW, pad(R0 - GROW + .5, [57, 64, 69, 73, 76], 1, 1.5, 1.0), .08, 0);
for (let i = 0; i < 4; i++) sparkle(GROW + i * .6, .06, i % 2 ? .4 : -.4);
T.at(SPREAD, mixb(wingbeat(1, 1.4), chime(note(81), .8, 2.5), drum(60, .7, .5)), .12, 0);
T.at(SPREAD + .2, mixb(voice([[0, .25, 1.3, .8], [.3, .4, 1.45, .8]], MONF, { amp: .9 }), voice([[0, .3, 1.2, .8], [.35, .4, 1.3, .8]], ANGF, { amp: .8 })), .08, 0);   // the cheer
flap(TAKEOFF, 4, .35, .09, 0);
T.at(TAKEOFF, whoosh(1.0, 300, 5000, 1), .1, 0);
T.at(TAKEOFF + .3, screech(.9, 2400, .6), .05, 0);   // a vulture's cry, glad

// ================= Q · the ask =================
T.at(R0, pad(CARD - R0, [62, 66, 69, 74], 1, .5, .8), .07, 0);
T.at(R0 + .4, giggle(JATF, .7, 4), .06, .2);
for (let k = 0; k < 3; k++) T.at(R0 + 1.4 + k * .22, pop(800 + k * 120, .5), .07, .1);   // hearts

// ================= the card =================
T.at(CARD, pad(END - CARD, [62, 69, 74, 78, 81], 1, .3, .6), .08, 0);
T.at(CARD + .1, chime(note(86), .8, 2), .09, 0);
for (let i = 0; i < 7; i++) T.at(CARD + .1 + i * .1, plink(note(81 + i * 2), .5), .05, -.6 + i * .2);
T.at(CARD + 1.6, pop(900, .8), .08, 0);

T.write('assets/sj_sfx.wav');
