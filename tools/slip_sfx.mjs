// slip_sfx.mjs: the sound for "FIRST TIME?" Kumbhakarna and the tongue slip (src/scenes/slip.js, ad 123, no voice) →
// assets/slip_sfx.wav (then mixed with the Lyria score → assets/slip_mix.wav). Times are the scene's constants (keep
// them in sync). Cartoon foley: a rally crowd, the RECORD SCRATCH at each slip (the motif), a tomato, boos, a ghostly
// shimmer, the scoff, the giant's yawns, a fire, Brahma's bells, the letters' hop, a snore, the zip.
import { track, tone, noise, bell, mixb, env, whoosh, plink, squeak, click, slide, chime, drum, note, seed, rnd, clamp, laughter, thud, crunch, shimmer, fire, crackle, SR } from './sfx.mjs';

const B0 = 3.2, VOTE = 3.4, POCKET = 5.2;
const C0 = 8.0, DROP = 8.4;
const D0 = 10.6, POTH = 10.8, TOSS = 13.2, SPLAT = 13.8;
const E0 = 15.0;
const F0 = 19.6, MIST = 20.0, APPEAR = 20.4, FIRST = 21.7, SCOFF = 22.7, TURN = 23.0, JUMP = 23.3;
const G0 = 24.4, GYAWN = 24.5, NAME = 25.0, SLIPPED = 27.4;
const H0 = 31.0;
const I0 = 35.4, LAND = 36.8, BLESS = 37.2;
const J0 = 39.8, BUBBLE = 41.6;
const K0 = 44.6, HEARS = 45.5, HUG = 46.4;
const L0 = 49.0, PLUCK = 50.4, NOTE = 51.0;
const M0 = 54.0, GULP = 54.6, WORD = 55.3, WIGGLE = 56.0, HOP = 56.5, HOPE = 57.6, BEDLINE = 58.0, REAL = 58.3;
const N0 = 60.0, TATHA = 60.2, BEDIN = 62.0, NYAWN = 62.6, FALL = 63.6, FALLE = 64.2;
const O0 = 66.0;
const P0 = 71.0, PYAWN = 71.3, FADE0 = 72.3, FADE1 = 73.7, BLINK = 73.9, BULB = 74.1, ZIP = 74.5;
const Q0 = 75.0, PEEK = 76.8, CARD = 79.4, END = 83.0;

const T = track(END);
seed(123);
// a synthetic "voice": syllables [start, dur, pitch mult, brightness]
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
const talk = (dur, f, { gap = .16, amp = 1, br = .5, fall = .1, shake = 0 } = {}) =>
  voice(Array.from({ length: Math.max(1, Math.floor(dur / gap)) }, (_, i) => [i * gap, gap * .72, 1 + .14 * Math.sin(i * 2.3) - (i % 5 === 4 ? .12 : 0), br]), f, { amp, fall, shake });
const NETA = 135, KUMBHA = 82, BRAHMA = 118, INDRA = 175;
const yawn = (f, d = 1.1, amp = 1) => voice([[0, d * .75, 1.25, .45], [d * .75, d * .25, .8, .15]], f, { amp, rise: .25, fall: .55 });
const scream = (f, amp = 1) => voice([[0, .5, 2.2, .9]], f, { amp, rise: .3, fall: 0, shake: 1 });
const sob = (f, amp = 1) => voice([[0, .22, 1.2, .3], [.3, .22, 1.15, .3], [.62, .5, 1.1, .3]], f, { amp, fall: .3, shake: 1 });
const pff = (amp = 1) => mixb(noise(.35, { hp: 300, lp: 2200, e: env.swell(.01, .25), amp }), voice([[0, .18, 1, .2]], KUMBHA * 1.3, { amp: amp * .4, fall: .4 }));
const boing = (amp = 1, f = 220) => tone(.35, t => f * (1 + 2.2 * t) * (1 + .18 * Math.sin(t * 2 * Math.PI * 18) * Math.exp(-t * 6)), { type: 'tri', e: env.pluck(6), amp });
const scratch = (amp = 1) => mixb(noise(.45, { hp: t => 600 + 3000 * Math.abs(Math.sin(t * 22)), lp: 7000, e: env.swell(.01, .2), amp }), tone(.45, t => 900 - 1500 * t + 400 * Math.sin(t * 40), { type: 'saw', e: env.swell(.01, .2), amp: amp * .3 }));
const cheer = (dur, amp = 1) => mixb(laughter(dur, amp * .8), noise(dur, { hp: 500, lp: 3000, e: env.swell(.2, .6), amp: amp * .6 }));
const booing = (dur, amp = 1) => mixb(...Array.from({ length: 6 }, (_, i) => { const b = voice([[.1 * i + rnd() * .3, dur * .7, 1 + rnd() * .2, .25]], 95 + i * 18, { amp: amp * .5, fall: .3 }); return b; }));
const splatS = (amp = 1) => mixb(crunch(amp * .7), noise(.3, { hp: 200, lp: 2500, e: env.pluck(14), amp }), tone(.2, t => 220 * Math.exp(-t * 9) + 60, { e: env.pluck(12), amp: amp * .6 }));
const ghostIn = (dur, amp = 1) => mixb(shimmer(dur, [note(84), note(88), note(91), note(96), note(91), note(88)], amp * .6, .12), tone(dur, t => note(72) * (1 + .03 * Math.sin(t * 5)), { type: 'sine', e: env.swell(dur * .5, dur * .4), amp: amp * .4 }), whoosh(dur, 300, 2400, amp * .5));
const bulb = (amp = 1) => mixb(click(amp * .6), bell(note(96), .9, { k: 3, amp: amp * .7 }));
const pad = (dur, ms, amp = 1, a = 1.2, r = 1.4) => mixb(...ms.map((m, i) => tone(dur, t => note(m) * (1 + .003 * Math.sin(t * 2 + i)), { type: 'tri', e: env.swell(a, r), amp: amp / ms.length })));
const snore = (amp = 1) => mixb(noise(.9, { hp: 60, lp: t => 300 + 500 * Math.sin(Math.PI * t / .9), e: env.swell(.3, .4), amp }), tone(.9, t => 60 + 25 * Math.sin(t * 40), { type: 'saw', e: env.swell(.3, .4), amp: amp * .3 }));
const zipS = (amp = 1) => noise(.28, { hp: t => 1500 + 5000 * t / .28, lp: 9000, e: env.swell(.02, .05), amp });
const crickets = (a, b, amp = 1) => { for (let t = a + .1; t < b - .2; t += .45 + rnd() * .4) T.at(t, mixb(...[0, .06, .12].map(d => tone(.04, 4400 + rnd() * 300, { e: env.hann(), amp: .5 }))), .05 * amp, rnd() * 1.2 - .6); };
const hopS = (amp = 1) => mixb(boing(amp, 330), squeak(500, 1400, .18, amp * .4));

// ================= A–B · the rally =================
T.at(0, cheer(3.0, 1), .08, 0);
for (let t = .2; t < POCKET; t += .38) T.at(t, drum(t % .76 < .38 ? 90 : 140, 1, .3), .07, 0);   // a dhol under the cheers
T.at(.3, talk(2.4, NETA, { gap: .2, br: .7 }), .1, 0);
T.at(B0 - .25, whoosh(.4, 500, 3000), .08, 0);
T.at(VOTE + .05, talk(POCKET - VOTE - .1, NETA, { gap: .19, br: .7, amp: 1.1 }), .14, 0);
T.at(POCKET, mixb(talk(.7, NETA * 1.15, { gap: .23, br: .8, amp: 1.2 }), plink(note(96), .5)), .16, 0);
T.at(POCKET + .3, mixb(chime(note(91), .5, .8), plink(note(98), .4)), .05, .3);
T.at(POCKET + .5, cheer(1.2, .6), .05, 0);
// ================= C · the scratch and the silence =================
T.at(C0 - .05, scratch(1), .32, 0);
crickets(C0 + .3, D0, 1.2);
T.at(DROP + .3, mixb(click(.5), thud(.3)), .05, -.3);   // a flag drops
T.at(C0 + 1.6, voice([[0, .3, 1, .2]], 110, { amp: .6, fall: .3 }), .05, .4);   // a cough
// ================= D · "POTHOLES!" and the tomato =================
T.at(D0 - .15, whoosh(.3, 600, 3000), .07, 0);
T.at(POTH, talk(1.8, NETA * 1.25, { gap: .13, br: .9, amp: 1.2, shake: 1 }), .16, 0);
for (let t = D0 + .2; t < E0 - .2; t += .42) T.at(t, tone(.12, 900 + rnd() * 300, { type: 'tri', e: env.pluck(20), amp: .5 }), .025, rnd() - .5);   // nervous pizzicato
T.at(TOSS, whoosh(.6, 300, 2600, 1), .14, -.4);
T.at(SPLAT, splatS(1), .34, 0);
T.at(SPLAT + .2, scratch(.5), .1, 0);
// ================= E · he begs, they boo =================
T.at(E0 + .5, sob(NETA, 1), .12, 0);
T.at(E0 + .6, booing(1.4, 1), .1, -.3); T.at(E0 + 1.7, booing(1.2, 1), .09, .3);
for (let t = E0 + .4; t < F0 - .4; t += .3) T.at(t, thud(.3), .02, rnd() - .5);   // footsteps leaving
T.at(E0 + 3.0, talk(1.2, NETA * 1.2, { gap: .14, br: .8, shake: 1 }), .1, 0);
// ================= F · the ghost: "FIRST TIME?" =================
crickets(F0, G0, .9);
T.at(MIST, ghostIn(2.2, 1), .16, .3);
T.at(FIRST, voice([[0, .22, 1, .3], [.28, .3, 1.05, .3], [.66, .45, 1.2, .3]], KUMBHA, { amp: 1, rise: .3 }), .22, .3);   // "first... time?"
T.at(SCOFF, pff(1), .14, .3);
T.at(TURN, squeak(500, 900, .1, .6), .05, -.3);
T.at(JUMP, mixb(scream(NETA, 1), boing(.6, 260)), .2, -.3);
// ================= G · KUMBHAKARNA =================
T.at(GYAWN, yawn(KUMBHA, 1.3, 1), .22, 0);
T.at(NAME, mixb(drum(55, 1, .9), chime(note(62), .6, 2)), .14, 0);
T.at(SLIPPED + .1, talk(2.3, KUMBHA, { gap: .22, br: .35 }), .16, 0);
T.at(H0 - .35, whoosh(.7, 300, 2400), .1, 0);
// ================= H · tapas =================
T.at(H0, fire(I0 - H0, .6, 1), .1, 0);
for (let i = 0; i < 6; i++) T.at(H0 + .4 + i * .7, whoosh(.25, 900, 2200, .5), .03, i % 2 ? .5 : -.5);   // days whipping past
// ================= I · Brahma =================
T.at(I0, mixb(chime(note(79), 1, 2.4), chime(note(86), .6, 2.4), pad(4, [62, 69, 74, 78], 1, 1, 1.4)), .1, 0);
T.at(LAND, mixb(bell(note(74), 1.6, { k: 2.4 }), thud(.3)), .08, 0);
T.at(BLESS, mixb(shimmer(1.0, [note(86), note(90), note(93), note(98)], 1, .08)), .07, .2);
T.at(BLESS + .3, talk(1.4, BRAHMA, { gap: .24, br: .3 }), .1, 0);
// ================= J · greed =================
T.at(J0, fire(K0 - J0, .4, .5), .06, 0);
for (let t = J0 + .3; t < BUBBLE; t += .12) T.at(t, noise(.08, { hp: 1200, lp: 5000, e: env.hann(), amp: .6 }), .03, 0);   // hands rubbing
T.at(J0 + .4, voice(Array.from({ length: 5 }, (_, i) => [i * .13, .09, 1.1 - i * .03, .6]), KUMBHA * 1.4, { amp: .8, fall: .2 }), .1, 0);   // a greedy chuckle
T.at(BUBBLE, mixb(boing(.6, 400), plink(note(91), .6), chime(note(84), .5, 1.2)), .1, -.3);
// ================= K · Indra panics =================
T.at(K0 - .3, whoosh(.6, 400, 3000), .08, 0);
T.at(K0 + .2, mixb(pad(4.2, [67, 71, 74, 79], 1, .5, 1), chime(note(91), .4, 1.5)), .05, 0);
T.at(HEARS, mixb(slide(.5, 300, 900, .8), squeak(800, 1600, .2, .5)), .1, 0);
T.at(HEARS + .2, voice([[0, .4, 1.4, .6]], INDRA, { amp: 1, rise: .6 }), .12, 0);   // "WHAT?"
T.at(HUG, mixb(thud(.6), squeak(900, 500, .25, .4)), .12, 0);
for (let t = HUG + .2; t < L0 - .2; t += .1) T.at(t, tone(.06, 2400 + rnd() * 400, { e: env.hann(), amp: .4 }), .012, rnd() - .5);   // teeth chattering
// ================= L · Saraswati =================
T.at(L0 - .3, whoosh(.6, 400, 3000), .08, 0);
T.at(L0 + .2, pad(4.6, [64, 71, 76, 80], 1, 1, 1.2), .05, 0);
T.at(PLUCK - .6, plink(note(100), .6), .06, 0);   // the wink
[0, .12, .24, .36, .5].forEach((d, i) => T.at(PLUCK + d, mixb(tone(1.2, note([69, 72, 76, 79, 81][i]), { type: 'tri', e: env.pluck(4), amp: 1 }), tone(.8, note([69, 72, 76, 79, 81][i]) * 2.01, { e: env.pluck(6), amp: .3 })), .1, .1));   // the veena
T.at(NOTE, mixb(whoosh(1.2, 600, 4000, 1), shimmer(1.2, [note(96), note(93), note(91), note(88), note(84)], .7, .1)), .12, .4);
// ================= M · the word =================
T.at(M0 + .1, voice([[0, .25, 1, .7], [.3, .25, 1.1, .7]], KUMBHA, { amp: 1, rise: .2 }), .14, 0);
T.at(GULP, mixb(tone(.2, t => 700 - 2000 * t, { e: env.pluck(10), amp: 1 }), plink(note(96), .6)), .18, 0);
T.at(GULP + .1, mixb(...[0, .08, .16].map(d => squeak(1200 - d * 2000, 600, .1, .4))), .08, 0);   // eyes swirl
T.at(WORD - .3, talk(2.2, KUMBHA * 1.1, { gap: .2, br: .7, amp: 1.2 }), .18, 0);
T.at(WORD, mixb(drum(60, 1, .8), chime(note(79), .6, 1.4)), .12, 0);
for (let t = WIGGLE; t < HOP; t += .06) T.at(t, tone(.05, 1400 + rnd() * 600, { type: 'tri', e: env.hann(), amp: .4 }), .03, -.2);   // the letters jitter
T.at(HOP, hopS(1), .2, -.3); T.at(HOP + .15, hopS(.8), .16, -.1);
T.at(HOPE, mixb(scratch(.7), thud(.4)), .22, 0);
T.at(BEDLINE, mixb(plink(note(84), .5), plink(note(79), .4)), .06, 0);
T.at(REAL, mixb(slide(.6, 700, 250, .8), voice([[0, .5, 1.3, .3]], KUMBHA, { amp: .8, fall: .5 })), .12, 0);
// ================= N · TATHASTU and the bed =================
T.at(TATHA, mixb(bell(note(74), 2.4, { k: 1.8 }), bell(note(81), 2.4, { k: 1.8, amp: .6 }), voice([[0, .25, 1, .4], [.3, .25, .95, .4], [.6, .4, .9, .3]], BRAHMA, { amp: .9, fall: .2 })), .16, 0);
T.at(TATHA + .1, shimmer(1.2, [note(93), note(96), note(98), note(103)], .8, .1), .07, .2);
T.at(BEDIN, mixb(whoosh(.6, 300, 1600, 1), thud(.4)), .14, .4);
T.at(NYAWN, yawn(KUMBHA, 1.0, 1), .22, .2);
T.at(FALL + .1, slide(.6, 500, 120, .8), .1, 0);
T.at(FALLE, mixb(thud(1), crunch(.4), tone(.4, t => 70 * Math.exp(-t * 4) + 40, { e: env.pluck(6), amp: 1 })), .32, 0);
for (let t = FALLE + .4; t < O0 - .3; t += 1.6) T.at(t, snore(1), .14, -.2);
T.at(O0 - .35, whoosh(.7, 300, 2400), .1, 0);
// ================= O · the moral =================
crickets(O0, P0 + 1, .7);
T.at(O0 + .2, ghostIn(1.2, .5), .08, .3);
T.at(O0 + .3, talk(1.9, KUMBHA, { gap: .22, br: .3 }), .15, .3);
T.at(O0 + 1.6, mixb(plink(note(86), .5)), .06, .3);
T.at(O0 + 2.6, talk(1.8, KUMBHA, { gap: .25, br: .3 }), .13, .3);
// ================= P · he fades; the bulb; the zip =================
T.at(PYAWN, yawn(KUMBHA, 1.1, 1), .2, .3);
T.at(FADE0, mixb(shimmer(1.4, [note(96), note(93), note(91), note(88), note(84), note(79)], .8, .14), whoosh(1.4, 2400, 300, .6)), .14, .3);
T.at(FADE1, snore(.6), .06, .4);
T.at(BLINK, mixb(plink(note(91), .4), plink(note(96), .3)), .06, -.3);
T.at(BULB, bulb(1), .14, -.3);
T.at(ZIP, zipS(1), .2, -.3);
// ================= Q · the ask; the card =================
T.at(Q0 - .3, whoosh(.6, 400, 3000), .08, 0);
T.at(Q0 + .3, voice([[0, .14, 1.1, .5], [.18, .14, 1, .5], [.36, .3, .9, .4]], NETA, { amp: .8 }), .1, 0);   // a sheepish "heh heh"
T.at(PEEK, ghostIn(.8, .4), .08, .5);
T.at(PEEK + .4, pff(.6), .08, .5);
T.at(CARD, mixb(chime(note(84), 1, 2), pad(END - CARD, [60, 67, 72, 76], 1, .6, 1.2)), .1, 0);

T.write('assets/slip_sfx.wav');
