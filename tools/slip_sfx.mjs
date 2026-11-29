// slip_sfx.mjs: the sound for "FIRST TIME?" Kumbhakarna and the tongue slip (src/scenes/slip.js, ad 123, no voice) →
// assets/slip_sfx.wav (then ffmpeg loudnorm → assets/slip_mix.wav). Times are the scene's constants (keep them in sync).
// The OG style (owner, 29 Nov 2026: "like Sita and Hanuman Pearl, Hanuman Sindoor: some instrument only at very few
// parts, rest all our SFX"): dense cartoon foley over a bed in every shot (the rally crowd, crickets and wind, the tapas
// fire, Swarga's breeze and birds). Music only in two places: a soft TANPURA under the flashback (tapas → the bed) and
// again under the moral; bell chords and shimmers as stings. The motif: the mic's FEEDBACK and a RECORD SCRATCH at
// each slip.
import { track, tone, noise, bell, mixb, env, whoosh, plink, squeak, click, slide, chime, drum, note, seed, rnd, clamp, thud, crunch, shimmer, fire, crackle, wind, thunder, conch, om, chirp, SR } from './sfx.mjs';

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
const buf = d => new Float32Array(Math.max(1, Math.round(d * SR)));
const place = (D, items) => { const o = buf(D + 1.5); for (const [t, b, g = 1] of items) { const s = Math.round(t * SR); for (let i = 0; i < b.length && s + i < o.length; i++) o[s + i] += b[i] * g; } return o; };

// ---- voices: syllables [start, dur, pitch mult, brightness] on a buzzy filtered saw (the house cartoon voice)
function voice(syl, f0, { amp = 1, fall = .1, rise = 0, shake = 0, growl = 0 } = {}) {
  const D = Math.max(...syl.map(([s, d]) => s + d)) + .1, o = buf(D);
  let ph = 0, l = 0;
  for (let i = 0; i < o.length; i++) {
    const t = i / SR, s = syl.find(([a, d]) => t >= a && t < a + d);
    if (!s) { o[i] = 0; continue; }
    const [a, d, pm, br] = s, k = (t - a) / d, e = clamp(k / .12) * clamp((1 - k) / .25);
    ph += f0 * pm * (1.04 - fall * k + rise * k) * (1 + .012 * Math.sin(t * 38) + shake * .04 * Math.sin(t * 2 * Math.PI * 7) + growl * .06 * Math.sin(t * 2 * Math.PI * 31)) / SR;
    const x = 2 * (ph - Math.floor(ph)) - 1, fc = 600 + br * 2400 * Math.sin(Math.PI * clamp(k * 1.3)), al = 1 - Math.exp(-2 * Math.PI * fc / SR);
    l += al * (x * e - l); o[i] = l * amp;
  }
  return o;
}
const talk = (dur, f, { gap = .16, amp = 1, br = .5, fall = .1, shake = 0, growl = 0 } = {}) =>
  voice(Array.from({ length: Math.max(1, Math.floor(dur / gap)) }, (_, i) => [i * gap, gap * .72, 1 + .14 * Math.sin(i * 2.3) - (i % 5 === 4 ? .12 : 0), br]), f, { amp, fall, shake, growl });
const NETA = 135, KUMBHA = 78, BRAHMA = 118, INDRA = 175;
const yawn = (f, d = 1.1, amp = 1, growl = 0) => voice([[0, d * .75, 1.25, .45], [d * .75, d * .25, .8, .15]], f, { amp, rise: .25, fall: .55, growl });
const scream = (f, amp = 1) => voice([[0, .55, 2.3, .95]], f, { amp, rise: .35, fall: 0, shake: 1 });
const sob = (f, amp = 1) => voice([[0, .22, 1.2, .3], [.3, .22, 1.15, .3], [.62, .5, 1.1, .3]], f, { amp, fall: .3, shake: 1 });
const ooo = (d, f = KUMBHA * 1.4, amp = 1) => voice([[0, d, 1, .12]], f, { amp, rise: .15, fall: .3, shake: .6 });   // a ghost's low "oooo"

// ---- crowd
const babble = (d, amp = 1, n = 18, f0 = 120, f1 = 260, br = .45) => place(d, Array.from({ length: n }, () => {
  const st = rnd() * (d - .3), f = f0 + rnd() * (f1 - f0), len = .2 + rnd() * .7;
  return [st, talk(len, f, { gap: .09 + rnd() * .08, br, amp: .4 + rnd() * .4 })];
}));
const clapOne = (amp = 1) => noise(.05, { hp: 900, lp: 5000 + rnd() * 3000, e: env.pluck(70 + rnd() * 30), amp });
const claps = (d, rate = 14, amp = 1) => place(d, Array.from({ length: Math.round(d * rate) }, () => [rnd() * d, clapOne(.5 + rnd() * .5)]));
const whistle = (amp = 1) => { const f0 = 1600 + rnd() * 500; return tone(.55, t => f0 * (1 + .5 * Math.sin(Math.min(t / .5, 1) * Math.PI * .5)) * (1 + .01 * Math.sin(t * 60)), { e: env.swell(.03, .12), amp }); };
const cheer = (d, amp = 1) => mixb(babble(d, amp * .9, Math.round(d * 10), 160, 330, .7), claps(d, 18, amp * .6), noise(d, { hp: 400, lp: 3200, e: env.swell(.15, .5), amp: amp * .25 }));
const boo = (d, amp = 1) => place(d, Array.from({ length: 8 }, (_, i) => [rnd() * .5, voice([[0, d * (.6 + rnd() * .3), 1, .2]], 90 + rnd() * 70, { amp: amp * .5, fall: .35 })]));
const gaspCrowd = (amp = 1) => place(.6, Array.from({ length: 7 }, () => [rnd() * .08, mixb(noise(.35, { hp: 700, lp: 3000 + rnd() * 1500, e: env.swell(.04, .2), amp: .5 }), voice([[0, .25, 1.6, .5]], 150 + rnd() * 150, { amp: .25, rise: .3 }))]));
const ooh = (amp = 1) => place(1.2, Array.from({ length: 9 }, () => [rnd() * .1, voice([[0, .8 + rnd() * .2, 1, .25]], 120 + rnd() * 160, { amp: amp * .4, rise: .1, fall: .35 })]));
const cough = (amp = 1) => mixb(noise(.14, { hp: 250, lp: 2500, e: env.pluck(18), amp }), voice([[0, .12, 1, .3]], 140, { amp: amp * .4, fall: .5 }));

// ---- foley
const boing = (amp = 1, f = 220) => tone(.35, t => f * (1 + 2.2 * t) * (1 + .18 * Math.sin(t * 2 * Math.PI * 18) * Math.exp(-t * 6)), { type: 'tri', e: env.pluck(6), amp });
const scratch = (amp = 1) => mixb(noise(.45, { hp: t => 600 + 3000 * Math.abs(Math.sin(t * 22)), lp: 7000, e: env.swell(.01, .2), amp }), tone(.45, t => 900 - 1500 * t + 400 * Math.sin(t * 40), { type: 'saw', e: env.swell(.01, .2), amp: amp * .3 }));
const feedback = (d = 1.1, amp = 1) => mixb(tone(d, t => 2900 + 160 * Math.sin(t * 9) + 300 * t, { e: env.swell(.25, .3), amp }), tone(d, t => 5800 + 320 * Math.sin(t * 9), { e: env.swell(.3, .3), amp: amp * .25 }));
const micThump = (amp = 1) => mixb(tone(.18, t => 90 * Math.exp(-t * 10) + 45, { e: env.pluck(14), amp }), noise(.08, { lp: 900, e: env.pluck(40), amp: amp * .6 }));
const splatS = (amp = 1) => mixb(crunch(amp * .8), noise(.35, { hp: 150, lp: 2200, e: env.pluck(12), amp }), tone(.25, t => 240 * Math.exp(-t * 9) + 60, { e: env.pluck(10), amp: amp * .7 }),
  ...[.18, .32, .5].map(d => place(.7, [[d, mixb(tone(.06, t => 1400 - 9000 * t, { e: env.pluck(40), amp: .35 }), noise(.03, { hp: 2000, lp: 6000, e: env.pluck(80), amp: .15 }))]])));   // squish + drips
const step = (amp = 1) => mixb(tone(.09, t => 130 * Math.exp(-t * 20) + 70, { e: env.pluck(30), amp }), noise(.05, { hp: 200, lp: 1800, e: env.pluck(50), amp: amp * .5 }));
const clatter = (amp = 1) => place(.7, [[0, mixb(click(amp), thud(amp * .5))], [.12, click(amp * .7)], [.21, mixb(click(amp * .5), tone(.12, 420, { type: 'tri', e: env.pluck(25), amp: amp * .3 }))], [.34, click(amp * .35)]]);
const flutter = (d, amp = 1) => place(d, Array.from({ length: Math.round(d / .06) }, (_, i) => [i * .06, noise(.04, { hp: 900, lp: 3500, e: env.hann(), amp: amp * (.6 + .4 * rnd()) })]));
const crickets = (a, b, amp = 1) => { for (let t = a + .1; t < b - .2; t += .4 + rnd() * .35) T.at(t, mixb(...[0, .05, .1].map(d => place(.2, [[d, tone(.035, 4300 + rnd() * 400, { e: env.hann(), amp: .5 })]]))), .05 * amp, rnd() * 1.4 - .7); };
const breeze = (a, b, amp = 1) => { T.at(a, wind(b - a, .3, .5), .05 * amp, -.5); T.at(a, wind(b - a, 2.1, .5), .05 * amp, .5); };
const birds = (a, b, amp = 1) => { for (let t = a + .3; t < b - .3; t += .5 + rnd() * .7) T.at(t, mixb(chirp(.7), place(.3, [[.1, chirp(.5)]])), .025 * amp, rnd() * 1.4 - .7); };
const pff = (amp = 1) => mixb(noise(.35, { hp: 300, lp: 2200, e: env.swell(.01, .25), amp }), voice([[0, .18, 1, .2]], KUMBHA * 1.4, { amp: amp * .4, fall: .4 }));
const ghostWhoosh = (d, amp = 1, up = 1) => mixb(noise(d, { hp: 200, lp: t => up ? 300 + 2600 * t / d : 2900 - 2600 * t / d, e: env.hann(), amp }), tone(d, t => (up ? 300 + 900 * t / d : 1200 - 900 * t / d) * (1 + .02 * Math.sin(t * 40)), { e: env.hann(), amp: amp * .15 }));
const sparkle = (d, amp = 1) => place(d, Array.from({ length: Math.round(d * 14) }, () => [rnd() * d, plink(2600 + rnd() * 2600, amp * (.3 + .4 * rnd()))]));
const bulbS = (amp = 1) => mixb(click(amp * .6), bell(2093, .9, { k: 3, amp: amp * .7 }));
const zipS = (amp = 1) => place(.35, Array.from({ length: 14 }, (_, i) => [i * .02, click(amp * .5 * (.6 + .4 * rnd()))]));
const gulp = (amp = 1) => mixb(tone(.22, t => 420 - 1100 * t, { e: env.hann(), amp }), noise(.1, { lp: 700, e: env.pluck(30), amp: amp * .4 }));
const chatter = d => place(d, Array.from({ length: Math.round(d / .07) }, (_, i) => [i * .07, mixb(click(.4), tone(.03, 2300 + rnd() * 500, { e: env.pluck(80), amp: .3 }))]));
const creak = (amp = 1, d = .6) => tone(d, t => 160 + 90 * Math.sin(t * 11) + 70 * t, { type: 'saw', e: env.swell(.05, .2), amp: amp * .25 });
const slideDown = (amp = 1) => tone(.6, t => 1800 * Math.pow(250 / 1800, t / .6), { e: env.swell(.02, .08), fm: t => .004 * Math.sin(t * 40), amp });
const snore = (amp = 1) => mixb(noise(1.0, { hp: 60, lp: t => 300 + 600 * Math.sin(Math.PI * t), e: env.swell(.3, .4), amp }), tone(1.0, t => 55 + 22 * Math.sin(t * 48), { type: 'saw', e: env.swell(.3, .4), amp: amp * .35 }),
  place(1.6, [[1.05, tone(.45, t => 1400 - 600 * t / .45, { e: env.hann(), amp: amp * .12 })]]));   // in-roar, then the whistle out
const swish = (amp = 1) => whoosh(.25, 900, 4000, amp);
const match = (amp = 1) => mixb(noise(.12, { hp: 1500, lp: 7000, e: env.swell(.01, .05), amp }), crackle(.15, amp * .4), noise(.35, { brown: true, lp: 600, e: env.swell(.05, .25), amp: amp * .6 }));
// a plucked string (Karplus-Strong) with a little jawari buzz: Saraswati's veena
function veena(f, d = 1.6, amp = 1) {
  const o = buf(d), P = Math.round(SR / f), dl = new Float32Array(P); for (let i = 0; i < P; i++) dl[i] = rnd() * 2 - 1;
  let j = 0, prev = 0;
  for (let i = 0; i < o.length; i++) { const y = dl[j], nx = .996 * .5 * (y + prev); prev = y; dl[j] = nx; j = (j + 1) % P; const t = i / SR; o[i] = (y + .25 * Math.tanh(y * 6) * Math.exp(-t * 2)) * amp * Math.min(1, (d - t) / .2); }
  return o;
}
const add = (o, b, s0, g = 1) => { const s = Math.round(s0 * SR); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j] * g; return o; };
const lp = (b, fc) => { let l = 0; const a = 1 - Math.exp(-2 * Math.PI * fc / SR); for (let i = 0; i < b.length; i++) { l += a * (b[i] - l); b[i] = l; } return b; };
// the tanpura (as in the pearls and sindoor reels): Pa Sa Sa Sa, plucked every .9 s, filtered warm; fades in and out
const tanpura = (dur, root = 50, amp = 1, fin = 1.5, fout = 1.5) => { const o = buf(dur + 2.5), ns = [root + 7, root + 12, root + 12, root]; for (let k = 0; k * .9 < dur; k++) { const t = k * .9, g = Math.min(1, (t + .2) / fin, (dur - t) / fout); add(o, lp(tone(2.4, note(ns[k % 4]), { type: 'saw', e: env.ad(.05, .9), amp: amp * Math.max(0, g) }), 1800), t); } return o; };
const chord = (ms, d = 2, amp = 1) => { const o = buf(d + 1); ms.forEach((m, i) => add(o, bell(note(m), d, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.4, amp }), i * .05)); return o; };
const temple = (f, amp = 1, d = 3) => bell(f, d, { partials: [[1, 1], [2.0, .5], [2.76, .5], [4.1, .2], [5.4, .12]], k: 1.2, amp });

// ================= A–B · the rally (0–8) =================
T.at(0, cheer(5.1, 1), .12, 0);
T.at(0, babble(8, .6, 40, 140, 260, .3), .05, 0);   // the crowd bed
[.4, 1.3, 2.4, 4.1].forEach((d, i) => T.at(d, whistle(1), .035, [-.6, .5, -.3, .6][i]));
for (let t = .25; t < POCKET - .1; t += .62) T.at(t, mixb(...Array.from({ length: 10 }, () => clapOne(.7))), .06, 0);   // a rhythmic clap-along
T.at(0, flutter(8, .6), .02, .4);   // flags
T.at(.2, talk(2.6, NETA, { gap: .2, br: .75, amp: 1.1 }), .13, 0);
T.at(B0 - .25, swish(1), .06, 0);
T.at(VOTE - .1, micThump(1), .1, 0);
T.at(VOTE + .05, talk(POCKET - VOTE - .1, NETA, { gap: .19, br: .7, amp: 1.1 }), .15, 0);
T.at(POCKET, talk(.75, NETA * 1.15, { gap: .24, br: .85, amp: 1.25 }), .17, 0);
T.at(POCKET + .35, mixb(plink(2200, .7), plink(3300, .5)), .06, .3);   // his sparkle
T.at(POCKET + .5, cheer(.9, .8), .07, 0);   // a few cheer… then they hear it
T.at(POCKET + 1.5, babble(1.3, .8, 14, 140, 220, .3), .07, 0);   // "…pocket?" murmurs
T.at(C0 - .9, feedback(1.0, 1), .05, .1);
// ================= C · the scratch, then nothing (8–10.6) =================
T.at(C0 - .05, scratch(1), .3, 0);
crickets(C0 + .25, D0 + .4, 1.4);
T.at(DROP + .5, mixb(flutter(.25, .8), thud(.35)), .06, -.35);   // a flag drops
T.at(C0 + 1.3, cough(1), .08, .45);
T.at(C0 + 2.0, clapOne(1), .12, -.5);   // one lonely clap
// ================= D · "POTHOLES!" and the tomato (10.6–15) =================
T.at(D0 - .2, swish(1), .07, 0);
T.at(D0 + .05, gulp(1), .1, 0);
T.at(POTH, talk(1.9, NETA * 1.25, { gap: .13, br: .9, amp: 1.25, shake: 1 }), .17, 0);
T.at(D0 + 2.6, babble(2.0, 1, 22, 110, 200, .35), .07, 0);   // the crowd turns
T.at(D0 + 2.9, boo(1.0, .8), .06, .3);
for (let t = D0 + .3; t < E0; t += .14) T.at(t, flutter(.08, .5), .02, rnd() - .5);   // his flapping sleeves
T.at(TOSS - .1, mixb(voice([[0, .25, 1, .4]], 160, { amp: .5, fall: .3 })), .05, -.5);   // "hup!"
T.at(TOSS, whoosh(.62, 300, 2800, 1), .15, -.5);
T.at(SPLAT, splatS(1), .36, 0);
T.at(SPLAT + .05, ooh(1), .09, 0);
T.at(SPLAT + .1, scratch(.45), .08, 0);
// ================= E · he begs, they boo and leave (15–19.6) =================
T.at(E0, babble(4.6, .9, 30, 110, 210, .3), .06, 0);
T.at(E0 + .55, boo(1.4, 1), .11, -.3); T.at(E0 + 1.6, boo(1.3, 1), .1, .35);
T.at(E0 + .5, sob(NETA, 1), .12, 0);
T.at(E0 + 2.0, talk(1.4, NETA * 1.2, { gap: .14, br: .8, shake: 1 }), .12, 0);
for (let t = E0 + .4; t < F0 - .2; t += .17) T.at(t, step(.6 + rnd() * .4), .05 * (1 - (t - E0) / 5), rnd() * 1.6 - .8);   // feet leaving
T.at(E0 + 2.6, clatter(1), .08, -.6); T.at(E0 + 3.3, clatter(.9), .07, .6);   // chairs knocked over
// ================= F · the empty ground: "FIRST TIME?" (19.6–24.4) =================
crickets(F0, G0, 1);
breeze(F0, G0, 1);
T.at(F0 + .1, mixb(sob(NETA * .9, .5)), .05, -.3);   // a small sniff of self-pity
T.at(MIST, ghostWhoosh(2.0, 1), .12, .35);
T.at(MIST + .3, sparkle(1.6, 1), .05, .35);
T.at(APPEAR, ooo(1.6, KUMBHA * 1.6, 1), .08, .35);
T.at(FIRST, voice([[0, .22, 1, .3], [.28, .3, 1.05, .3], [.66, .5, 1.22, .3]], KUMBHA, { amp: 1, rise: .3, growl: .5 }), .24, .3);   // "first… time?"
T.at(SCOFF, pff(1), .15, .3);
T.at(TURN, squeak(500, 900, .1, .6), .05, -.3);
T.at(JUMP, mixb(scream(NETA, 1), boing(.5, 260)), .2, -.3);
T.at(JUMP + .5, mixb(thud(.6), step(.6)), .1, -.3);
// ================= G · KUMBHAKARNA (24.4–31) =================
breeze(G0, H0, .8);
T.at(GYAWN, mixb(yawn(KUMBHA, 1.3, 1, .6), creak(.4, .5)), .24, 0);
T.at(NAME, mixb(drum(50, 1, 1.2), thunder(1.5, .4)), .14, 0);
T.at(SLIPPED + .1, talk(2.3, KUMBHA, { gap: .22, br: .35, growl: .4 }), .17, 0);
T.at(H0 - .9, mixb(ghostWhoosh(1.0, 1), sparkle(1.0, .7)), .1, 0);   // into the memory
// ================= H · tapas: 10,000 years (31–35.4) =================
T.at(H0, fire(I0 - H0 + .3, .7, 1), .14, 0);
T.at(H0 - .2, tanpura(BEDIN - H0 + .2, 50, .7, 2.0, 1.2), .07, 0);   // the flashback's tanpura, Sa = D (50)
for (let i = 0; i < 6; i++) T.at(H0 + .3 + i * .7, whoosh(.3, 900, 2600, .6), .04, i % 2 ? .5 : -.5);   // the days whip past
// ================= I · Brahma comes (35.4–39.8) =================
breeze(I0, J0, .5);
T.at(I0, conch(2.4, 233, 1), .07, 0);
T.at(I0 + .2, sparkle(2.0, 1), .05, 0);
[0, .5, 1.0].forEach((d, i) => T.at(I0 + .9 + d, temple(note([74, 79, 81][i]), .8, 2.5), .05, [-.3, .3, 0][i]));
T.at(LAND, mixb(thud(.4), noise(.4, { hp: 200, lp: 1500, e: env.swell(.02, .3), amp: .5 })), .08, 0);
T.at(BLESS, sparkle(1.0, 1.2), .07, .2);
T.at(BLESS + .3, talk(1.5, BRAHMA, { gap: .24, br: .3 }), .12, 0);
// ================= J · greed (39.8–44.6) =================
T.at(J0, fire(K0 - J0, .45, .55), .08, 0);
for (let t = J0 + .25; t < BUBBLE + .6; t += .125) T.at(t, noise(.09, { hp: 1100, lp: 5000, e: env.hann(), amp: .7 }), .035, 0);   // palms rubbing
T.at(J0 + .4, voice(Array.from({ length: 6 }, (_, i) => [i * .13, .09, 1.1 - i * .03, .6]), KUMBHA * 1.5, { amp: .9, fall: .2 }), .12, 0);   // a greedy chuckle
T.at(BUBBLE, mixb(boing(.5, 400), plink(1600, .5)), .1, -.3);
T.at(BUBBLE + .35, mixb(bell(1568, 1.2, { k: 3 }), sparkle(.6, .6)), .05, -.3);   // the gold throne gleams
// ================= K · Indra panics (44.6–49) =================
breeze(K0, L0, .7); birds(K0, HEARS, 1);
T.at(K0 - .3, swish(1), .07, 0);
T.at(HEARS - .15, thunder(1.6, .5), .1, 0);   // the king of the devas hears it
T.at(HEARS, mixb(slide(.45, 300, 1000, .8), squeak(800, 1700, .2, .5)), .1, 0);
T.at(HEARS + .15, voice([[0, .45, 1.4, .6]], INDRA, { amp: 1, rise: .6 }), .13, 0);   // "WHAT?!"
T.at(HEARS + .4, plink(3000, .5), .04, .25);   // a sweat drop
T.at(HUG, mixb(thud(.7), creak(1, .8)), .13, 0);
T.at(HUG + .15, chatter(L0 - HUG - .3), .06, 0);
T.at(HUG + .6, voice([[0, .25, 1.3, .4], [.3, .25, 1.25, .4], [.6, .4, 1.2, .4]], INDRA, { amp: .7, shake: 1, fall: .2 }), .08, 0);   // "mine… mine… MINE"
// ================= L · Saraswati (49–54) =================
breeze(L0, M0, .6); birds(L0, M0, .7);
T.at(L0 - .3, swish(1), .07, 0);
T.at(L0 + .2, sparkle(1.2, .5), .03, 0);
T.at(PLUCK - .6, plink(3200, .6), .07, -.1);   // the wink
[0, .17, .34, .55, .72].forEach((d, i) => T.at(PLUCK + d, veena(note([62, 65, 69, 72, 74][i]), 1.6, 1), .13, .1));
T.at(NOTE, mixb(whoosh(1.2, 600, 4200, 1), sparkle(1.2, .8)), .12, .45);
// ================= M · INDRASANA → NIDRASANA (54–60) =================
T.at(M0, fire(N0 - M0, .4, .4), .06, 0);
T.at(M0 + .1, voice([[0, .25, 1, .7], [.3, .25, 1.1, .7]], KUMBHA, { amp: 1, rise: .2, growl: .3 }), .14, 0);   // "I want—"
T.at(M0 + .05, whoosh(.55, 800, 4500, .8), .1, .5);   // the note dives in
T.at(GULP, mixb(gulp(1), plink(2600, .5)), .2, 0);
T.at(GULP + .08, tone(.45, t => 600 + 300 * Math.sin(t * 50), { type: 'tri', e: env.swell(.02, .1), amp: .6 }), .07, 0);   // his eyes swirl
T.at(WORD - .3, talk(2.3, KUMBHA * 1.1, { gap: .2, br: .7, amp: 1.25, growl: .3 }), .19, 0);
T.at(WORD, mixb(drum(58, 1, .7), crunch(.4)), .14, 0);   // the word lands
for (let t = WIGGLE; t < HOP; t += .055) T.at(t, mixb(click(.5), tone(.04, 1500 + rnd() * 700, { type: 'tri', e: env.hann(), amp: .4 })), .045, -.25);   // the I and N rattle
T.at(HOP, mixb(boing(1, 330), swish(.7)), .2, -.35); T.at(HOP + .12, boing(.8, 250), .16, -.15);
T.at(HOPE, mixb(thud(.6), click(1), chord([62, 66, 69, 74], 1.6, .8)), .22, -.25);   // ta-da: NIDRASANA
T.at(HOPE + .05, scratch(.8), .2, 0);
T.at(BEDLINE, mixb(plink(1047, .5), plink(784, .4)), .05, 0);
T.at(REAL, mixb(slideDown(.6), voice([[0, .55, 1.3, .3]], KUMBHA, { amp: .9, fall: .55 })), .13, 0);   // "uh-oh"
// ================= N · TATHASTU and the bed (60–66) =================
T.at(TATHA - .05, temple(note(62), 1, 3.5), .16, 0);
T.at(TATHA, voice([[0, .25, 1, .4], [.32, .25, .95, .4], [.64, .45, .9, .3]], BRAHMA, { amp: 1, fall: .2 }), .15, 0);   // "ta-tha-stu"
T.at(TATHA + .1, sparkle(1.4, 1.2), .08, .25);
T.at(BEDIN - .1, mixb(whoosh(.6, 300, 1600, 1), noise(.6, { hp: 150, lp: 900, e: env.swell(.05, .2), amp: .6 })), .15, .45);   // the bed slides in
T.at(BEDIN + .55, mixb(thud(.5), creak(.5, .3)), .12, 0);
T.at(NYAWN, yawn(KUMBHA, 1.0, 1, .6), .24, .2);
T.at(FALL + .05, slideDown(.9), .1, 0);
T.at(FALLE, mixb(thud(1.2), crunch(.5), creak(1.2, .8), tone(.5, t => 70 * Math.exp(-t * 4) + 38, { e: env.pluck(6), amp: 1 })), .34, 0);
for (let t = FALLE + .45; t < O0 - .2; t += 1.65) T.at(t, snore(1), .16, -.2);
T.at(O0 - .4, mixb(ghostWhoosh(.9, 1, 0), sparkle(.8, .6)), .1, 0);   // out of the memory
// ================= O · the moral (66–71) =================
crickets(O0, CARD + .3, .9); breeze(O0, CARD + .3, .8);
T.at(O0 + .2, ooo(1.0, KUMBHA * 1.6, .7), .06, .3);
T.at(O0 + .1, tanpura(FADE1 - O0, 50, .55, 1.5, 1.5), .06, 0);   // soft again under the moral, gone as he fades
T.at(O0 + .3, talk(1.9, KUMBHA, { gap: .22, br: .3, growl: .4 }), .16, .3);
T.at(O0 + 1.6, swish(.5), .04, .4);   // the finger goes up
T.at(O0 + 2.6, talk(1.9, KUMBHA, { gap: .26, br: .3, growl: .4 }), .14, .3);
T.at(O0 + 1.0, gulp(.8), .06, -.3);   // the neta gulps
// ================= P · he fades; the bulb; the zip (71–75) =================
T.at(PYAWN, mixb(yawn(KUMBHA, 1.1, 1, .6), creak(.3, .5)), .22, .3);
T.at(FADE0, mixb(ghostWhoosh(1.5, 1, 0), sparkle(1.5, .7), ooo(1.4, KUMBHA * 1.8, .5)), .13, .35);
T.at(FADE1 - .1, snore(.5), .05, .45);
T.at(BLINK, mixb(click(.5), plink(2400, .3)), .06, -.3);
T.at(BULB, bulbS(1), .15, -.3);
T.at(ZIP, zipS(1), .2, -.3);
// ================= Q · the ask; the card =================
T.at(Q0 - .3, swish(1), .07, 0);
T.at(Q0 + .3, voice([[0, .14, 1.1, .5], [.18, .14, 1, .5], [.36, .3, .9, .4]], NETA, { amp: .9 }), .11, 0);   // a sheepish "heh heh"
T.at(Q0 + 1.2, plink(3000, .4), .04, -.1);   // a sweat drop
T.at(PEEK, ghostWhoosh(.7, .8), .08, .55);
T.at(PEEK + .4, pff(.7), .09, .5);
T.at(CARD - .25, swish(.8), .06, 0);
// the card: each diya lights with a strike and a soft puff; the covers and the pill pop; one temple bell (no music)
for (let i = 0; i < 7; i++) T.at(CARD + .1 + i * .1, match(.8), .05, -.6 + i * .2);
[.3, .45, .6].forEach((d, i) => T.at(CARD + d, mixb(squeak(500, 1100, .07, .6), click(.4)), .07, [-.3, 0, .3][i]));
T.at(CARD + 1.0, mixb(temple(note(67), .9, 3.2), chord([67, 71, 74, 79], 2, .5)), .08, 0);
T.at(CARD + 1.3, plink(2093, .5), .05, 0);
T.at(CARD + 1.6, mixb(squeak(600, 1300, .08, .7), click(.4)), .07, 0);
crickets(CARD, END, .5);

T.write('assets/slip_sfx.wav');
