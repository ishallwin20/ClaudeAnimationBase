// ayy3_sfx.mjs: the sound for "Ayyappa refused to marry her. So she became his SISTER." (src/scenes/ayy3.js, ad 107,
// Ayyappa Part 3, no voice) -> assets/ayy3_sfx.wav (then loudness-normalised to assets/ayy3_mix.wav).
// Times are the scene's constants (keep them in sync). Retro synth cartoon foley as in Parts 1–2, his bell ("ting") as
// the thread, stomps on the dance's beat, Narada's veena, and mild pads only under the tender beats.
import { track, tone, noise, bell, mixb, env, whoosh, plink, squeak, click, thud, shimmer, slide, chime, drum, note, seed, rnd, clamp, heart, chirp, rumble, roar, SR } from './sfx.mjs';

const NO = 1.2, FOLD = 2.8;
const B0 = 4.8, MORPH = 5.8, C0 = 9.6, D0 = 14.2, BLK = 15.3, E0 = 19.0, ZAP = 20.3, BACKC = 22.7;
const F0 = 24.4, BRAHMA = 24.9, BUB = 26.4, LAUGH = 27.6, G0 = 29.6, ARR = 30.2, H0 = 34.2, APPEAR = 35.8;
const I0 = 39.0, GRAB = 40.2, THROW = 43.3, J0 = 44.0, LAND = 44.4, HOPON = 45.6, K0 = 49.0, L0 = 53.8;
const M0 = 58.6, REAL = 59.6, PRAISE = 60.8, N0 = 63.2, STROKE = 64.0, FLASH = 65.2, O0 = 68.4;
const P0 = 73.2, LEFTG = 75.6, VANISH = 77.9, Q0 = 79.0, PILG = 81.2, R0 = 84.2, S0 = 89.0, CARD = 94.0, END = 97.6;
const STOMP = .44, DANCE0 = HOPON + .3;

const T = track(END);
seed(107);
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
const KID = 430, MHIF = 150, LEEF = 330, DATF = 130, BRF = 120, INDF = 160, MANF = 150;
const giggle = (f, amp = 1, n = 4) => voice(Array.from({ length: n }, (_, i) => [i * .11, .08, 1.25 - i * .04, .7]), f, { amp, fall: .2 });
const huh = (f, amp = 1) => voice([[0, .32, 1, .6]], f, { amp, rise: .9, fall: 0 });
const ooh = (f, amp = 1) => voice([[0, .3, 1.1, .5]], f, { amp, rise: .3, fall: 0 });
const cackle = (f, amp = 1, n = 6) => voice(Array.from({ length: n }, (_, i) => [i * .13, .1, 1.3 - (i % 2) * .15, .8]), f, { amp, fall: .1, shake: 1 });
const gasp = (f, amp = 1) => voice([[0, .18, 1.3, .9]], f, { amp, rise: .5, fall: 0 });
const scream = (f, amp = 1) => voice([[0, .7, 1.6, .9]], f, { amp, rise: .3, fall: 0, shake: 1 });
const dizzy = (f, amp = 1) => voice([[0, .9, 1, .4]], f, { amp, fall: 0, shake: 2 });
const pop = (f = 900, amp = 1) => mixb(squeak(f * .6, f * 1.6, .07, amp), plink(f * 1.5, amp * .5));
const boing = (amp = 1, f = 220) => tone(.35, t => f * (1 + 2.2 * t) * (1 + .18 * Math.sin(t * 2 * Math.PI * 18) * Math.exp(-t * 6)), { type: 'tri', e: env.pluck(6), amp });
const pad = (dur, ms, amp = 1, a = 1.2, r = 1.4) => mixb(...ms.map((m, i) => tone(dur, t => note(m) * (1 + .003 * Math.sin(t * 2 + i)), { type: 'tri', e: env.swell(a, r), amp: amp / ms.length })));
const hpop = (t0, pan = 0) => { for (let k = 0; k < 3; k++) T.at(t0 + k * .22, pop(800 + k * 120, .5), .07, pan); };
const step = (t0, n, gap = .22, pan = 0, amp = .5) => { for (let k = 0; k < n; k++) T.at(t0 + k * gap, mixb(click(amp), drum(60, amp * .6, .2)), .08, pan + k * .04); };
// HIS BELL: a small bright brass bell, with a second strike a hair later (it swings back)
const ting = (amp = 1) => mixb(bell(note(98), 1.4, { partials: [[1, 1], [2.4, .5], [4.1, .25], [6.3, .1]], k: 3, amp }), bell(note(98) * 1.002, 1.0, { partials: [[1, .5], [2.4, .25]], k: 4, amp: amp * .5 }));
const tingAt = (t0, gain = .14, pan = 0) => { T.at(t0, ting(1), gain, pan); T.at(t0 + .16, ting(.5), gain * .6, pan); };
const sparkle = (t0, gain = .08, pan = 0) => T.at(t0, shimmer(1.4, [note(91), note(95), note(98), note(103)], .7, .06), gain, pan);
const whooshOut = t0 => T.at(t0, whoosh(.5, 3000, 500), .11, 0);
const whooshIn = t0 => T.at(t0, whoosh(.5, 500, 3000), .11, 0);
const poofS = (t0, gain = .11, pan = 0) => T.at(t0, mixb(pop(800, 1), noise(.4, { hp: 800, lp: 6000, e: env.pluck(9), amp: .6 })), gain, pan);
const snort = (amp = 1) => mixb(noise(.35, { hp: 200, lp: 1400, e: env.pluck(7), amp }), tone(.3, t => 90 - 40 * t, { type: 'saw', e: env.pluck(8), amp: amp * .4 }));
// Narada's veena: a plucked string with a buzzing bridge
const veena = (m, amp = 1) => mixb(bell(note(m), 1.6, { partials: [[1, 1], [2, .55], [3, .3], [4, .18], [5, .1]], k: 2.2, amp }), tone(.5, note(m) * 2, { type: 'saw', e: env.pluck(10), amp: amp * .08 }));
// a stomp: a deep thump and the earth's grumble
const stomp = (amp = 1) => mixb(drum(52, amp, .45), thud(amp * .6), noise(.12, { lp: 600, e: env.pluck(25), amp: amp * .4 }));

// ================= A · the hook: he says no; she will be his sister =================
T.at(0, pad(B0, [62, 69, 74, 78], 1, .3, .8), .07, 0);
T.at(.15, chime(note(86), .5, 1.4), .07, 0);
T.at(.2, mixb(heart(.4), squeak(1200, 1500, .1, .3)), .05, -.4);
T.at(NO, mixb(squeak(700, 500, .12, .5), huh(LEEF, .55)), .07, -.3);
T.at(NO + .1, voice([[0, .14, 1, .3], [.2, .14, .9, .3]], KID, { amp: .5, fall: .1 }), .06, .3);   // "mm-mm"
tingAt(FOLD + .3, .16, .2); sparkle(FOLD + .3, .07);
T.at(FOLD + .5, giggle(LEEF, .6, 4), .07, -.3);

// ================= B · the twist: the demon =================
T.at(B0, pad(MORPH - B0, [62, 69, 74], 1, .2, .3), .05, 0);
T.at(MORPH - .15, slide(.3, 900, 300, .6), .06, -.3);
poofS(MORPH, .13, -.3);
T.at(MORPH + .1, mixb(drum(45, 1, .9), rumble(1.2, .7)), .12, -.2);
T.at(MORPH + .15, snort(1), .14, -.3);
T.at(MORPH + .3, roar(.9, 110, 6, .9), .11, -.3);
T.at(MORPH + .2, mixb(pop(1300, .8), gasp(KID, .7)), .09, .4);
T.at(MORPH + 1.5, cackle(MHIF, .8, 6), .1, -.3);
whooshOut(C0 - .3);

// ================= C · a past life: Leela and Datta =================
T.at(C0, pad(D0 - C0, [60, 67, 72, 76], 1, .8, .6), .06, 0);
T.at(C0 + .1, shimmer(2, [note(84), note(88), note(91), note(96)], .6, .14), .06, 0);   // the flashback ripple
for (let t = C0 + .3; t < D0; t += .55) T.at(t, chirp(.5), .02, (rnd() - .5) * .8);
hpop(C0 + .5, -.3); hpop(C0 + 2.7, -.3);

// ================= D · he leaves; she blocks his way =================
step(D0 + .05, 5, .26, .5, .35);
T.at(BLK - .35, whoosh(.35, 600, 2400, .7), .08, -.5);
T.at(BLK, mixb(pop(1100, .9), squeak(600, 900, .1, .4)), .09, -.2);
T.at(BLK + .05, huh(DATF, .7), .08, .4);
T.at(BLK + .3, talk(2.2, LEEF, { gap: .15, br: .7 }), .09, -.3);
T.at(D0 + .2, pad(E0 - D0, [60, 67, 70], 1, .5, .4), .05, 0);

// ================= E · the curse =================
T.at(E0, pad(ZAP - E0 + .3, [48, 55, 58], 1, .4, .3), .07, 0);
T.at(ZAP - .8, talk(.8, DATF, { gap: .2, br: .3 }), .09, .4);
T.at(ZAP, mixb(slide(.4, 2400, 300, .7), noise(.35, { hp: 1500, lp: 8000, e: env.pluck(8), amp: .7 })), .12, .1);   // the zap
poofS(ZAP + .1, .1, -.3);
T.at(ZAP + .2, mixb(boing(.8, 180), squeak(300, 1200, .3, .5)), .1, -.3);   // horns pop
T.at(ZAP + .7, mixb(gasp(LEEF, .9), pop(1300, .6)), .09, -.3);
T.at(ZAP + 1.2, snort(.5), .08, -.3);
T.at(BACKC, mixb(talk(1.1, LEEF * .9, { gap: .14, br: .8 }), slide(.3, 400, 900, .3)), .1, -.3);
T.at(BACKC + .4, mixb(pop(900, .8), huh(DATF, .7)), .08, .4);
whooshOut(F0 - .3);

// ================= F · reborn; Brahma's boon =================
T.at(F0, noise(G0 - F0, { lp: 500, hp: 60, e: env.swell(1, 1), amp: .3 }), .05, 0);   // the wind on the peak
T.at(BRAHMA, mixb(chime(note(81), .8, 2.2), shimmer(1.6, [note(81), note(86), note(88), note(93)], .7, .08)), .1, -.4);
T.at(BRAHMA + .5, talk(BUB - BRAHMA - .7, BRF, { gap: .22, br: .3 }), .08, -.4);
T.at(BUB, mixb(pop(1000, .8), plink(note(88), .5)), .08, .3);
T.at(BUB + .4, mixb(plink(note(84), .5), plink(note(91), .5)), .06, .3);
T.at(BUB + .3, huh(MHIF, .8), .08, .1);
T.at(LAUGH, cackle(MHIF, 1, 9), .12, .1);
whooshIn(G0 - .3);

// ================= G · heaven; the arrows bounce off =================
T.at(G0, pad(H0 - G0, [62, 69, 74], 1, .4, .4), .05, 0);
T.at(G0 + .1, cackle(MHIF, .8, 7), .1, 0);
[0, .35, .7, 1.05, 1.4].forEach((d, i) => { T.at(ARR + d, whoosh(.3, 1200, 3600, .6), .07, i % 2 ? .6 : -.6); T.at(ARR + d + .3, mixb(chime(note(100 + (i % 3)), .5, .6), click(.6)), .09, i % 2 ? .3 : -.3); });
T.at(ARR + 2.0, mixb(gasp(INDF, .9), pop(1200, .6)), .09, .5);
T.at(ARR + 2.3, whoosh(.8, 3000, 800, .8), .08, .7);
T.at(ARR + 2.0, cackle(MHIF, .9, 8), .1, 0);

// ================= H · the devas pray at the Pampa; he appears =================
T.at(H0, noise(I0 - H0, { hp: 300, lp: 1500, e: env.swell(1, 1), amp: .25 }), .04, .4);   // the river
for (let t = H0 + .2; t < I0; t += .45) T.at(t, chirp(.5), .02, (rnd() - .5) * .8);
T.at(H0 + .1, talk(1.4, INDF, { gap: .24, br: .3 }), .06, -.3);   // the stotra, murmured
T.at(H0 + .1, pad(APPEAR - H0, [57, 64, 69], 1, .6, .3), .05, 0);
T.at(APPEAR - .1, shimmer(2.2, [note(86), note(90), note(93), note(98), note(102)], .8, .08), .1, .3);
poofS(APPEAR, .1, .3);
tingAt(APPEAR + .4, .15, .3);
T.at(APPEAR + .5, mixb(gasp(INDF, .7), pop(1000, .6)), .07, -.3);
T.at(APPEAR + .3, pad(I0 - APPEAR, [62, 69, 74, 78], 1, .3, .4), .07, 0);
whooshIn(I0 - .3);

// ================= I · the charge, the grab, the spin =================
for (let k = 0; k < 6; k++) T.at(I0 + .1 + k * .2, mixb(drum(70, .6, .25), noise(.06, { lp: 900, e: env.pluck(40), amp: .3 })), .07, .5 - k * .08);   // hooves
T.at(I0 + .2, roar(1.0, 120, 6, .8), .1, .5);
T.at(GRAB, mixb(thud(1), pop(700, .8), squeak(400, 200, .12, .5)), .12, 0);
T.at(GRAB + .1, giggle(KID, .7, 3), .07, 0);
// the whirl: a rising whoosh loop, faster and faster
for (let g = .1, n = 0; g < THROW - GRAB; n++) { const sp = .5 + g; T.at(GRAB + g, whoosh(.28, 400 + 300 * sp, 1600 + 900 * sp, .8), .08, Math.sin(n * 1.7) * .6); g += Math.max(.16, .7 / (1 + 1.6 * g)); }
T.at(GRAB + .6, dizzy(MHIF, .8), .08, 0);
T.at(THROW, mixb(slide(.7, 400, 2400, .7), whoosh(.7, 800, 4000, .9)), .12, .5);
T.at(THROW + .5, mixb(plink(note(105), .8), chime(note(105), .4, .8)), .07, .7);   // the twinkle

// ================= J · the crash; the dance begins =================
T.at(LAND - .4, slide(.4, 1800, 300, .6), .08, 0);
T.at(LAND, mixb(rumble(1.4, 1), drum(40, 1, 1.2), noise(.6, { lp: 1200, e: env.pluck(5), amp: .8 })), .17, 0);
T.at(LAND + .4, dizzy(MHIF, .7), .07, -.3);
T.at(J0, noise(K0 - J0, { hp: 300, lp: 1500, e: env.swell(1, 1), amp: .2 }), .03, .4);   // the Azhutha
T.at(HOPON, slide(.3, 1500, 500, .5), .06, 0);
T.at(HOPON + .3, giggle(KID, .7, 4), .07, 0);
// the stomps, on the dance's beat, through the quake and under the sky; they stop when she praises him
for (let t = DANCE0; t < PRAISE; t += STOMP) {
  const inQuake = t >= K0 && t < L0, inSky = t >= L0 && t < M0;
  T.at(t, stomp(inSky ? .4 : 1), inQuake ? .13 : inSky ? .05 : .1, 0);
  if (!inSky) T.at(t + .02, mixb(click(.4), squeak(500, 300, .05, .3)), .04, 0);
}
// a little tune he dances to: a tabla-ish tik on the off-beats
for (let t = DANCE0 + STOMP / 2; t < L0; t += STOMP) T.at(t, mixb(drum(220, .4, .1), click(.3)), .04, .2);

// ================= K · the earth shakes; Shesha squashed =================
T.at(K0, rumble(L0 - K0, .9), .09, 0);
T.at(K0 + .2, mixb(scream(MANF, .7), scream(MANF * 1.3, .6)), .07, -.6);
for (let t = DANCE0; t < L0; t += STOMP) if (t > K0) T.at(t + .05, mixb(squeak(300, 180, .14, .5), boing(.3, 140)), .06, .1);   // the hoods squash
T.at(K0 + 2.2, voice([[0, .5, 1, .5]], 90, { amp: .7, fall: .3, shake: 1 }), .06, .1);   // "oof"

// ================= L · Narada's veena; the proud parents =================
T.at(L0, pad(M0 - L0, [62, 69, 74, 78], 1, .6, .5), .06, 0);
const VEENA = [74, 76, 79, 81, 83, 86, 83, 81, 79, 81, 79, 76, 74, 76, 79, 74];
VEENA.forEach((m, i) => T.at(L0 + .2 + i * .28, veena(m, .9), .07, -.4));
for (let k = 0; k < 6; k++) T.at(L0 + .5 + k * .7, plink(note(93 + (k % 3) * 2), .4), .04, (rnd() - .5));   // flowers
T.at(L0 + 1.0, giggle(140, .7, 4), .06, 0); T.at(L0 + 1.5, giggle(150, .6, 4), .06, .4);
hpop(L0 + 1.1, 0);

// ================= M · she knows him; she praises him =================
T.at(REAL, mixb(pop(1000, .9), plink(note(88), .6)), .08, -.3);
T.at(REAL + .1, gasp(MHIF, .8), .08, 0);
tingAt(REAL + .5, .09, -.4);
T.at(PRAISE - .1, slide(.6, 300, 600, .3), .05, 0);
T.at(PRAISE, pad(N0 - PRAISE, [60, 67, 72, 76], 1, 1.0, .5), .08, 0);
T.at(PRAISE + .3, voice(Array.from({ length: 8 }, (_, i) => [i * .28, .22, 1 + .1 * Math.sin(i * 1.7), .3]), MHIF * 1.3, { amp: .6, fall: .05 }), .07, 0);   // her hymn, sung softly

// ================= N · the stroke; the curse breaks =================
T.at(N0, pad(O0 - N0 + .4, [62, 69, 74, 78, 81], 1, 1.0, 1.0), .09, 0);
tingAt(STROKE + .2, .13, -.2);
T.at(STROKE + .3, noise(.8, { hp: 1500, lp: 5000, e: env.hann(), amp: .3 }), .04, 0);
T.at(FLASH - .5, slide(.6, 300, 1200, .4), .06, 0);
T.at(FLASH, mixb(chime(note(86), 1, 2.6), shimmer(2.6, [note(86), note(90), note(93), note(98), note(102), note(105)], .8, .1)), .12, 0);
T.at(FLASH + .2, noise(1.6, { hp: 2000, lp: 9000, e: env.swell(.05, 1.4), amp: .5 }), .05, 0);

// ================= O · "let me be your shakti" =================
T.at(O0, pad(P0 - O0, [62, 69, 74, 78], 1, .6, .5), .08, 0);
T.at(O0 + .3, talk(2.8, LEEF, { gap: .17, br: .4 }), .08, .3);
hpop(O0 + 1.0, .3);

// ================= P · "be my sister, Manjamata" =================
T.at(P0, pad(Q0 - P0, [60, 67, 72, 76, 79], 1, .8, 1.0), .09, 0);
T.at(P0 + .3, talk(LEFTG - P0 - .5, KID, { gap: .15, br: .5 }), .08, -.4);
T.at(LEFTG, whoosh(.4, 800, 2200, .5), .06, -.6);
T.at(LEFTG + .3, giggle(LEEF, .7, 4), .07, .3);
T.at(LEFTG + .6, chime(note(91), .6, 2), .07, .2);
tingAt(VANISH, .12, .2);
T.at(VANISH + .05, shimmer(2, [note(98), note(102), note(105), note(110)], .7, .1), .09, .3);
whooshIn(Q0 - .3);

// ================= Q · Kallidamkunnu =================
for (let k = 0; k < 14; k++) T.at(Q0 + .1 + k * .15 + rnd() * .05, mixb(click(.6), drum(120 + rnd() * 80, .4, .15)), .06, (rnd() - .5) * .6);   // stones piling
step(PILG, 6, .24, .6, .35);
for (let i = 0; i < 2; i++) T.at(PILG + i * .5 + 1.3, mixb(click(.7), drum(160, .5, .12)), .08, .3);
T.at(PILG + 2.4, chime(note(81), .5, 1.6), .06, .2);

// ================= R · Sabarimala today =================
whooshIn(R0 - .3);
T.at(R0, pad(S0 - R0, [62, 69, 74, 78, 81], 1, .8, .8), .08, 0);
for (let k = 0; k < 3; k++) T.at(R0 + .4 + k * 1.3, bell(note(74), 2.4, { partials: [[1, 1], [2.1, .5], [3.6, .25]], k: 1.6, amp: .7 }), .06, -.3);   // the temple bell
T.at(R0 + 1.6, mixb(pop(900, .7), plink(note(91), .5)), .06, -.4);

// ================= S · the ask =================
whooshIn(S0 - .3);
T.at(S0, pad(CARD - S0, [62, 69, 74, 78], 1, .4, .8), .07, 0);
tingAt(S0 + 1.0, .15, .2); sparkle(S0 + 1.05, .06, .2);
T.at(S0 + 1.3, giggle(LEEF, .7, 5), .07, -.3);
tingAt(S0 + 2.8, .15, .2);
T.at(S0 + 3.1, giggle(KID, .7, 4), .07, .3);

// ================= the card =================
T.at(CARD, pad(END - CARD, [62, 69, 74, 78, 81], 1, .3, .6), .08, 0);
T.at(CARD + .1, chime(note(86), .8, 2), .09, 0);
for (let i = 0; i < 7; i++) T.at(CARD + .1 + i * .1, plink(note(81 + i * 2), .5), .05, -.6 + i * .2);
T.at(CARD + 1.6, pop(900, .8), .08, 0);

T.write('assets/ayy3_sfx.wav');
