// loyal_sfx.mjs: the sound for "Loyal… or used?" (src/scenes/loyal.js, ad 124, LESSONS FROM LEGEND: Karna, no voice) →
// assets/loyal_sfx.wav (then ffmpeg loudnorm → assets/loyal_mix.wav). Times are the scene's constants (keep them in sync).
// The OG style (owner, 29 Nov 2026: "some instrument only at very few parts, rest all our SFX"): dense foley over a bed
// in every shot (the night office: AC hum, tube buzz, the wall clock, far traffic; the arena crowd; the river at dawn;
// Kurukshetra's wind and war drums; the bright new office). Music only twice: a soft TANPURA under the flashback
// (the tournament to Kurukshetra) and under the moral, plus bell-chord stings at Karna's light; and (owner, 1 Dec) a
// playful celesta-and-pizzicato groove under the opening office stretch, 0 → the lamp's flicker.
import { track, tone, noise, bell, mixb, env, whoosh, plink, squeak, click, slide, chime, drum, note, seed, rnd, clamp, thud, crunch, shimmer, fire, crackle, wind, thunder, conch, om, chirp, crinkle, laughter, heart, buzz, drone, splash, SR } from './sfx.mjs';

const B0 = 3.2, WALKIN = 3.4, STOP = 4.3, LIFT = 4.45, DROP = 4.95, THUMB = 5.3;
const C0 = 7.2;
const D0 = 10.2, SWITCH = 12.9, EXIT0 = 13.1;
const E0 = 13.8, BUB1 = 15.0, BUB2 = 15.7;
const F0 = 18.2, FLK1 = 18.7, FLK2 = 19.1, BALL = 19.5, FLASH = 20.8, NAME = 21.1;
const G0 = 23.6;
const H0 = 28.2;
const I0 = 32.4;
const J0 = 36.4, ASK = 37.0, HANG = 38.4;
const K0 = 41.0, CROWN = 42.6, CROWNED = 43.2;
const L0 = 45.6, EMBRACE = 47.6;
const N0 = 50.0, TRUTH = 51.0;
const O0 = 54.6, TURN = 56.8;
const Q0 = 59.2, LOOKUP = 60.6, ARROW = 61.0, QFLASH = 61.2, RISE = 61.5;
const R0 = 64.0;
const S0 = 68.4, BULB = 71.4;
const T0 = 72.8, PLACE = 73.5, NEWJOB = 75.0;
const V0 = 78.2, WINK = 81.4;
const W0 = 83.2, CARD = 87.0, END = 90.6;

const T = track(END);
seed(124);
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
const MEGHA = 215, BOSS = 125, KARNA = 92, KRIPA = 118, DURYO = 108, KRISHNA = 150, KUNTI = 240;
const yawn = (f, d = 1.1, amp = 1, growl = 0) => voice([[0, d * .75, 1.25, .45], [d * .75, d * .25, .8, .15]], f, { amp, rise: .25, fall: .55, growl });
const scream = (f, amp = 1) => voice([[0, .55, 2.3, .95]], f, { amp, rise: .35, fall: 0, shake: 1 });
const sob = (f, amp = 1) => voice([[0, .22, 1.2, .3], [.3, .22, 1.15, .3], [.62, .5, 1.1, .3]], f, { amp, fall: .3, shake: 1 });
const ooo = (d, f = KARNA * 1.4, amp = 1) => voice([[0, d, 1, .12]], f, { amp, rise: .15, fall: .3, shake: .6 });   // a ghost's low "oooo"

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
const pff = (amp = 1) => mixb(noise(.35, { hp: 300, lp: 2200, e: env.swell(.01, .25), amp }), voice([[0, .18, 1, .2]], KARNA * 1.4, { amp: amp * .4, fall: .4 }));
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

// ---- the office
const hum = (a, b, amp = 1) => { T.at(a, noise(b - a, { brown: true, lp: 260, e: env.swell(.3, .3), amp: 1 }), .06 * amp, 0); };   // the AC
const tubes = (a, b, amp = 1) => T.at(a, mixb(tone(b - a, 120, { e: env.swell(.05, .05), amp: .5 }), tone(b - a, 240, { e: env.swell(.05, .05), amp: .2 })), .012 * amp, 0);   // fluorescent buzz
const traffic = (a, b, amp = 1) => { T.at(a, wind(b - a, 1.3, .6), .03 * amp, .6); for (let t = a + 1; t < b - 1; t += 2.5 + rnd() * 2) T.at(t, tone(.8, x => 420 - 60 * x, { e: env.swell(.2, .4), amp: .3 }), .012 * amp, .7); };   // far traffic, a horn
const tick = (a, b, amp = 1) => { for (let t = Math.ceil(a * 2) / 2; t < b; t += 1) T.at(t, mixb(click(.8), tone(.03, 3200, { e: env.pluck(80), amp: .3 })), .05 * amp, -.4); };
const typing = (a, b, amp = 1) => { for (let t = a; t < b; t += .07 + rnd() * .1) T.at(t, mixb(click(.6 + .4 * rnd()), noise(.02, { hp: 1500, lp: 5000, e: env.pluck(90), amp: .4 })), .05 * amp, .2); };
const keys = (d, amp = 1) => place(d, Array.from({ length: Math.round(d / .09) }, (_, i) => [i * .09 + rnd() * .03, plink(3800 + rnd() * 1800, .3 + .3 * rnd())]));   // a key ring jingling
const shoe = (amp = 1) => mixb(click(amp), tone(.06, t => 900 * Math.exp(-t * 30) + 300, { e: env.pluck(50), amp: amp * .5 }), noise(.04, { hp: 600, lp: 3000, e: env.pluck(60), amp: amp * .4 }));
const zap = (d = .2, amp = 1) => mixb(buzz(d, 110, 90, amp), noise(d, { hp: 2000, lp: 8000, e: env.swell(.01, .05), amp: amp * .5 }));
const pageFlutter = (d, amp = 1) => mixb(crinkle(d, amp), flutter(d, amp * .7));
const thudBig = (amp = 1) => mixb(thud(amp * 1.3), tone(.5, t => 75 * Math.exp(-t * 5) + 40, { e: env.pluck(6), amp }), noise(.3, { brown: true, lp: 500, e: env.pluck(12), amp: amp * .8 }), crinkle(.4, amp * .4));
const sigh = (f, amp = 1) => mixb(noise(.9, { hp: 300, lp: 1800, e: env.swell(.2, .6), amp }), voice([[0, .7, 1, .15]], f, { amp: amp * .35, fall: .5 }));
const gasp = (f, amp = 1) => mixb(noise(.25, { hp: 900, lp: 4000, e: env.swell(.02, .15), amp }), voice([[0, .2, 1.5, .5]], f, { amp: amp * .5, rise: .4 }));
const water = (a, b, amp = 1) => { T.at(a, noise(b - a, { hp: 200, lp: 1400, e: env.swell(.5, .5), amp: 1 }), .05 * amp, 0); for (let t = a + .2; t < b - .2; t += .25 + rnd() * .3) T.at(t, tone(.08, x => 700 + rnd() * 600 + 900 * x, { e: env.hann(), amp: .4 }), .02 * amp, rnd() * 1.2 - .6); };
const sunSwell = (d, amp = 1) => mixb(whoosh(d, 200, 5000, amp), tone(d, t => 110 * Math.pow(2, t / d * 2), { type: 'tri', e: env.swell(d * .9, .05), amp: amp * .4 }), sparkle(d, amp * .6));
const hit = (amp = 1) => mixb(thud(amp * 1.2), noise(1.4, { hp: 2500, lp: 9000, e: env.pluck(3), amp: amp * .5 }), drum(48, amp, 1.2), chord([50, 57, 62, 66, 69], 3, amp * .6));
const ring = (d, amp = 1) => tone(d, 3600, { e: env.swell(.05, d * .8), amp });
const squelch = (amp = 1) => mixb(noise(.35, { brown: true, lp: 600, e: env.swell(.02, .25), amp }), tone(.3, t => 160 - 200 * t, { e: env.hann(), amp: amp * .4 }));
const grunt = (f, amp = 1) => voice([[0, .3, .9, .35]], f, { amp, fall: .3, growl: .8 });
const OFFICE_DAY = (a, b, amp = 1) => { hum(a, b, .6 * amp); typing(a + .3, b, .5 * amp); T.at(a, babble(b - a, .5, Math.round((b - a) * 3), 140, 260, .3), .025 * amp, .3); birds(a, b, .5 * amp); };

// ================= A · the hook: late, at her desk (0–3.2) =================
hum(0, F0 + .4); traffic(0, F0); tubes(0, SWITCH);
tick(0, E0, .8);
typing(.1, 1.2, .9); typing(2.6, B0, .9);
T.at(1.3, yawn(MEGHA, 1.1, .9), .14, 0);
T.at(.5, pageFlutter(.4, .5), .03, .2);
// ================= B · the drop (3.2–7.2) =================
T.at(B0 - .25, swish(.8), .05, 0);
for (let t = WALKIN; t < STOP; t += .28) T.at(t, shoe(.8), .1, .45);
T.at(B0 + .2, voice([[0, .18, 1.2, .6], [.24, .3, 1, .6]], 230, { amp: .8 }), .05, -.6);   // "bye-ee!"
T.at(B0 + .8, voice([[0, .2, 1.1, .5], [.26, .3, .95, .5]], 140, { amp: .8 }), .05, -.4);   // "bye!"
for (let t = B0 + .1; t < C0; t += .36) T.at(t, step(.4), .025, -.6);
T.at(B0 + 1.2, crinkle(.4, .6), .05, .4);   // the stack in his arms
T.at(LIFT, mixb(grunt(BOSS, .5), crinkle(.35, .7)), .07, .3);
T.at(DROP - .12, whoosh(.14, 500, 2500, .8), .1, .2);
T.at(DROP, thudBig(1), .4, .15);
T.at(DROP + .02, pageFlutter(.9, .9), .07, .25);
T.at(DROP + .05, gasp(MEGHA, 1), .1, 0);
T.at(DROP + .2, talk(1.3, BOSS, { gap: .2, br: .75, amp: 1.1 }), .16, .3);   // "good job, Megha!"
T.at(THUMB + .2, mixb(plink(2200, .7), plink(3300, .5)), .06, .35);
T.at(THUMB + .5, voice([[0, .12, 1.2, .6], [.16, .12, 1.15, .6], [.32, .2, 1.1, .5]], BOSS, { amp: .7 }), .08, .3);   // "ha ha ha"
// ================= C · "But sir, I already have—" (7.2–10.2) =================
T.at(C0 - .2, swish(.6), .04, 0);
T.at(C0 + .3, talk(1.7, MEGHA, { gap: .14, br: .7, shake: .6, amp: 1 }), .15, 0);
T.at(C0 + 2.05, mixb(click(.6), tone(.08, 900, { e: env.pluck(30), amp: .3 })), .05, 0);   // cut off
// ================= D · "See you tomorrow!" the lights go off (10.2–13.8) =================
T.at(D0 + .05, talk(2.0, BOSS, { gap: .19, br: .8, amp: 1.15 }), .16, .1);
T.at(D0, keys(EXIT0 - D0 + .6, 1), .05, .25);
for (let t = D0 + .2; t < E0; t += .33) T.at(t, shoe(.7), .07 * (t > EXIT0 ? 1 - (t - EXIT0) * 1.2 : 1), t > EXIT0 ? -.4 : .1);
T.at(D0 + 2.1, voice([[0, .3, 1, .5], [.35, .2, 1.3, .6], [.6, .5, 1.1, .4]], BOSS, { amp: .6 }), .06, .1);   // a whistle-hum
T.at(SWITCH, mixb(click(1.2), thud(.3)), .22, -.1);
T.at(SWITCH + .02, tone(.3, t => 240 - 400 * t, { e: env.pluck(8), amp: .5 }), .04, 0);   // the tubes die
T.at(E0 - .3, mixb(thud(.6), click(.6), creak(.4, .4)), .1, -.6);   // the door shuts
// ================= E · alone (13.8–18.2) =================
tick(E0, F0 + 2, 1.6);
T.at(E0 + .4, sigh(MEGHA, 1), .12, 0);
T.at(BUB1, mixb(boing(.5, 420), plink(1600, .5)), .08, -.4);
T.at(BUB1 + .25, creak(.5, .5), .04, -.4);   // the exit door creaks open
T.at(BUB2, mixb(boing(.5, 360), plink(1400, .5)), .08, .4);
T.at(BUB2 + .3, place(.6, [[0, plink(1800, .5)], [.12, plink(2100, .4)], [.25, plink(1700, .4)], [.4, click(.5)]]), .05, .4);   // the chain rattles
T.at(BUB2 + 1.2, sigh(MEGHA, .7), .08, 0);
// ================= F · the lamp, the sun, KARNA (18.2–23.6) =================
T.at(FLK1, zap(.16, 1), .07, -.5); T.at(FLK2, zap(.22, 1), .08, -.5);
T.at(FLK1 - .3, buzz(1.0, 110, 112, .6), .02, -.5);
T.at(BALL, sunSwell(FLASH - BALL, 1), .14, -.3);
T.at(BALL + .1, ooo(1.2, 140, .6), .03, -.3);
T.at(FLASH, hit(1), .32, 0);
T.at(FLASH + .05, pageFlutter(1.4, 1), .08, .4);
T.at(FLASH + .1, scream(MEGHA * 1.2, .8), .12, .1);
T.at(FLASH + .3, mixb(temple(note(62), .9, 3.5), chord([62, 66, 69, 74], 2.5, .6)), .08, 0);
T.at(NAME, mixb(drum(50, 1, 1.2), conch(2.2, 233, .6)), .12, 0);
T.at(FLASH + .5, drone(G0 - FLASH + 13, 73.4, .8), .03, 0);   // a low warm hum while he's here (the sun's)
// ================= G · "You're confusing exploitation for loyalty." (23.6–28.2) =================
hum(G0, I0 + 4, .7); tick(G0, J0, .6);
T.at(G0 + .3, talk(2.3, KARNA, { gap: .22, br: .45, growl: .3, amp: 1.1 }), .17, 0);
T.at(G0 + 2.8, talk(1.2, KARNA, { gap: .24, br: .4, growl: .3 }), .14, 0);
// ================= H · "They believed in me…" (28.2–32.4) =================
T.at(H0 - .1, crinkle(.4, .6), .04, 0);   // she hugs the file
T.at(H0 + .3, talk(2.3, MEGHA, { gap: .15, br: .65, shake: .7 }), .15, 0);
// ================= I · "I know. I was loyal too…" (32.4–36.4) =================
T.at(I0 + .3, talk(2.5, KARNA, { gap: .26, br: .35, growl: .2, amp: .95 }), .15, 0);
T.at(J0 - .8, mixb(ghostWhoosh(1.0, 1), sparkle(1.0, .7)), .1, 0);   // into the memory
// ================= FLASHBACK (36.4–64.0): the tanpura under it all =================
T.at(J0 - .3, tanpura(R0 - J0 + .3, 50, .7, 2.0, 1.4), .07, 0);
// J · the tournament: "Who is your father?"
T.at(J0, cheer(ASK - J0 + .4, .9), .1, 0);
T.at(J0, babble(K0 - J0, .6, 40, 130, 260, .3), .04, 0);
T.at(J0 + .1, conch(1.8, 233, .8), .06, -.3);
T.at(ASK, talk(1.6, KRIPA, { gap: .22, br: .5, shake: .5, amp: 1.1 }), .16, -.3);
T.at(ASK + .6, ooh(1), .07, 0);
T.at(ASK + 1.6, laughter(1.6, 1), .05, .2);
T.at(HANG, mixb(slideDown(.5), drum(60, .5, .8)), .07, .2);
// K · the crown: king of Anga
T.at(K0, babble(L0 - K0, .7, 40, 130, 260, .35), .05, 0);
for (let t = K0 + .1; t < K0 + .9; t += .3) T.at(t, step(.6), .06, -.4);
T.at(CROWN - .2, gaspCrowd(1), .08, 0);
T.at(CROWN, mixb(whoosh(.6, 600, 3000, .7), sparkle(.6, .7)), .08, 0);
T.at(CROWNED, mixb(temple(note(74), .9, 3), chord([62, 66, 69, 74], 2.4, .7)), .12, 0);
T.at(CROWNED + .1, sparkle(1.2, 1.2), .07, .2);
T.at(CROWNED + .2, splash(.5), .05, .2);   // the coronation water
T.at(CROWNED + .4, cheer(2.0, 1), .12, 0);
[0, .25, .5].forEach(d => T.at(CROWNED + .4 + d, drum(70, .8, .6), .08, 0));
// L · friendship
T.at(L0, cheer(N0 - L0, .5), .05, 0);
T.at(L0 + .3, talk(1.5, KARNA * 1.1, { gap: .2, br: .5 }), .14, .2);
T.at(L0 + 2.2, talk(1.4, DURYO, { gap: .22, br: .6, amp: 1.05 }), .15, -.2);
T.at(EMBRACE, mixb(thud(.5), noise(.25, { hp: 300, lp: 2000, e: env.swell(.02, .2), amp: .5 })), .1, 0);
T.at(EMBRACE + .2, place(.6, [[0, plink(1568, .6)], [.18, plink(2093, .5)]]), .06, 0);
T.at(N0 - .3, swish(.8), .05, 0);
// N · Krishna tells the truth
birds(N0, O0, .8); breeze(N0, O0, .6);
T.at(N0, creak(.3, 1.2), .03, .5);   // the chariot settling
T.at(N0 + .2, talk(TRUTH - N0 + 1.0, KRISHNA, { gap: .22, br: .45 }), .14, -.3);
T.at(TRUTH, mixb(drum(55, .9, 1.0), temple(note(57), .6, 2.5)), .1, 0);
T.at(TRUTH + .05, gasp(KARNA * 1.6, .8), .1, .3);
T.at(TRUTH + 2.2, sigh(KARNA * 1.3, .7), .08, .3);
// O · the Ganga at dawn: his mother
water(O0, Q0); birds(O0, Q0, .6);
T.at(O0, temple(note(69), .5, 3), .05, 0);
T.at(TURN - .3, voice([[0, .4, 1, .4], [.5, .5, .95, .4]], KUNTI, { amp: .7, shake: .6, fall: .2 }), .1, -.5);   // "Karna…"
T.at(TURN + .1, mixb(drum(52, .8, 1.0), swish(.5)), .08, .2);
T.at(TURN + .6, sob(KUNTI, .9), .1, -.5);
T.at(TURN + 1.6, sob(KUNTI * .97, .6), .07, -.5);
// Q · Kurukshetra
T.at(Q0, wind(R0 - Q0, .5, .6), .07, -.3); T.at(Q0, wind(R0 - Q0, 2.4, .6), .06, .3);
for (let t = Q0 + .3; t < ARROW - .2; t += .75) T.at(t, drum(46, .8, .9), .07, -.6);   // far war drums
T.at(Q0 + .1, mixb(squelch(1), creak(.7, 1.0)), .12, .3);
T.at(Q0 + .7, grunt(KARNA, 1), .1, 0); T.at(Q0 + 1.5, grunt(KARNA * 1.05, 1), .1, 0);
T.at(Q0 + 1.1, squelch(.8), .09, .3);
T.at(LOOKUP, gasp(KARNA * 1.6, .7), .08, 0);
T.at(ARROW - .02, whoosh(.24, 2000, 9000, 1.2), .2, -.6);   // the arrow
T.at(QFLASH, mixb(thud(.8), noise(.6, { hp: 3000, lp: 9000, e: env.pluck(5), amp: .5 })), .2, 0);
T.at(QFLASH + .05, ring(2.2, 1), .025, 0);
T.at(RISE, sunSwell(1.9, .8), .1, 0);
T.at(RISE + 1.8, mixb(temple(note(62), .9, 4), chord([50, 57, 62, 66, 69], 3.5, .7)), .1, 0);   // the light enters the sun
// ================= R · back: "If loyalty is all that keeps you here…" (64–68.4) =================
hum(R0, T0); tick(R0, T0, 1.2); traffic(R0, T0, .8);
T.at(R0 - .2, mixb(ghostWhoosh(.8, 1, 0), sparkle(.6, .5)), .08, 0);
T.at(R0 + .3, talk(2.3, KARNA, { gap: .23, br: .4, growl: .2 }), .16, -.3);
T.at(R0 + 2.0, swish(.5), .04, -.3);   // the finger goes up
// ================= S · "…what keeps them loyal to you?" (68.4–72.8) =================
T.at(S0 + .1, talk(2.0, KARNA, { gap: .25, br: .4, growl: .2 }), .14, -.3);
T.at(S0 + 2.2, mixb(drum(55, .6, .8)), .06, 0);
T.at(S0 + 2.6, gulp(.8), .07, 0);
T.at(BULB, bulbS(1), .15, 0);
T.at(BULB + .3, voice([[0, .25, 1, .5]], MEGHA, { amp: .7, rise: .3 }), .07, 0);   // "hm!"
// ================= T · she leaves; the new job (72.8–78.2) =================
T.at(T0 - .25, swish(.8), .05, 0);
OFFICE_DAY(T0, T0 + 2.3, .6);
for (let t = T0 + .1; t < PLACE; t += .32) T.at(t, step(.5), .05, -.3);
T.at(PLACE + .2, mixb(crinkle(.25, .6), click(.6)), .1, .2);   // the letter
T.at(PLACE + .45, mixb(click(.5), plink(2600, .3)), .06, .3);   // the ID card
T.at(PLACE + .9, voice([[0, .2, 1.1, .5], [.25, .25, .95, .5]], MEGHA, { amp: .7 }), .06, 0);   // "bye!"
T.at(NEWJOB - .3, swish(1), .07, 0);
OFFICE_DAY(NEWJOB, CARD, 1);
T.at(NEWJOB + .1, mixb(chime(note(79), .7, 1.5), chime(note(84), .5, 1.5)), .07, 0);   // a bright ding
T.at(NEWJOB + .6, voice([[0, .2, 1.2, .6], [.25, .35, 1.0, .5]], 200, { amp: .6 }), .05, .5);   // a colleague: "welcome!"
T.at(NEWJOB + .9, voice(Array.from({ length: 4 }, (_, i) => [i * .14, .1, 1.2 - i * .04, .6]), MEGHA, { amp: .6 }), .06, 0);   // a happy giggle
// ================= V · the moral (78.2–83.2) =================
T.at(V0 - .2, tanpura(W0 - V0 + .6, 50, .55, 1.5, 1.6), .06, 0);
T.at(V0 + .2, temple(note(74), .5, 3), .04, .4);
T.at(WINK, mixb(plink(3136, .8), bell(2637, .8, { k: 4, amp: .5 })), .1, .5);
T.at(WINK + .1, voice([[0, .15, 1.2, .5], [.2, .2, 1.1, .4]], KARNA * 1.3, { amp: .5 }), .05, .5);   // "heh"
// ================= W · the ask; the card =================
T.at(W0 + .3, voice([[0, .3, 1, .4], [.35, .35, 1.15, .5]], MEGHA, { amp: .5, rise: .3 }), .06, -.2);   // "hmm?"
T.at(W0 + 1.2, pff(.6), .06, .4);
T.at(CARD - .25, swish(.8), .06, 0);
for (let i = 0; i < 7; i++) T.at(CARD + .1 + i * .1, match(.8), .05, -.6 + i * .2);
[.3, .45, .6].forEach((d, i) => T.at(CARD + d, mixb(squeak(500, 1100, .07, .6), click(.4)), .07, [-.3, 0, .3][i]));
T.at(CARD + 1.0, mixb(temple(note(67), .9, 3.2), chord([67, 71, 74, 79], 2, .5)), .08, 0);
T.at(CARD + 1.3, plink(2093, .5), .05, 0);
T.at(CARD + 1.6, mixb(squeak(600, 1300, .08, .7), click(.4)), .07, 0);
birds(CARD, END, .4);

// ================= THE OPENING MUSIC (owner, 1 Dec 2026: "add some tingling/engaging music at the beginning") =================
// A playful office groove under 0 → the lights going out: celesta arpeggios, pizzicato bass, a shaker and finger snaps
// at 112 BPM (6 bars = the switch at 12.9). It stops dead for the THUD and comes back on the next beat; at the switch it
// winds down like a tape stopping. Then, alone, a slow sad music box over a low hum, which warbles and dies with the
// lamp's flicker, so the flash lands in silence.
{
  const MB = 60 / 112, BAR = MB * 4, OPEN = SWITCH + .02;
  const mus = buf(F0 + 3);
  const muted = t => t > DROP - .12 && t < DROP + .55;
  const celesta = (m, amp = 1, d = 1.1) => bell(note(m), d, { partials: [[1, 1], [2, .28], [3, .07], [4.2, .05]], k: 4.2, amp });
  const pizz = (m, amp = 1) => mixb(tone(.4, note(m), { type: 'tri', e: env.pluck(13), amp }), tone(.3, note(m) * 2, { e: env.pluck(26), amp: amp * .3 }));
  const shaker = (amp = 1) => noise(.07, { hp: 5200, lp: 11000, e: env.pluck(55), amp });
  const snap = (amp = 1) => mixb(noise(.05, { hp: 1500, lp: 6500, e: env.pluck(75), amp }), tone(.03, 1900, { e: env.pluck(90), amp: amp * .35 }));
  const CH = [[62, 65, 69], [58, 62, 65], [55, 58, 62], [57, 61, 64], [62, 65, 69], [58, 62, 65]];   // Dm Bb Gm A Dm Bb
  const PAT = [0, 1, 2, 1, 3, 2, 1, 2];   // 3 = the root an octave up
  // the opening sting: a harp-like run up, so frame 0 already sparkles
  [62, 65, 69, 74, 77, 81, 86].forEach((m, i) => add(mus, celesta(m, .7 - i * .05, .9), .0 + i * .045));
  for (let b = 0; b < 6; b++) {
    const c = CH[b], t0 = b * BAR;
    for (let e = 0; e < 8; e++) {
      const t = t0 + e * MB / 2;
      if (t >= OPEN || muted(t)) continue;
      const k = PAT[e], m = (k === 3 ? c[0] + 12 : c[k]) + 12;
      add(mus, celesta(m, e % 2 ? .55 : .8), t);
      add(mus, shaker(e % 2 ? .9 : .45), t);
      if (e === 0 || e === 4) add(mus, pizz(c[0] - 24, 1), t);
      if (e === 7) add(mus, pizz(c[0] - 12, .6), t);
      if (e === 2 || e === 6) add(mus, snap(.8), t);
    }
  }
  add(mus, mixb(celesta(81, .8), celesta(86, .6)), DROP + .56);   // the groove comes back with a ting
  // the tape stop at the switch: from OPEN - .55 the playback slows to nothing over .55 s
  { const s0 = Math.round((OPEN - .55) * SR), L = Math.round(.55 * SR), src = mus.slice(s0, s0 + L * 2); let pos = 0;
    for (let i = 0; i < L; i++) { const r = 1 - i / L, j = Math.floor(pos), f = pos - j; mus[s0 + i] = ((src[j] || 0) * (1 - f) + (src[j + 1] || 0) * f) * Math.min(1, r * 3); pos += r; }
    for (let i = s0 + L; i < Math.round((E0 + .3) * SR); i++) mus[i] = 0; }
  // alone: a slow music box in D minor over a low hum, and a high tingle now and then
  const SAD = [74, 69, 65, 69, 74, 72, 69, 65, 67, 70, 74, 70, 69, 65, 62, 64];
  const sb = 60 / 76;
  SAD.forEach((m, i) => { const t = E0 + .4 + i * sb * .5; if (t < FLK2) add(mus, celesta(m, i % 4 ? .45 : .65, 1.8), t); });
  add(mus, drone(FLK2 - E0, 73.4, .35), E0 + .2);
  [BUB1 + .1, BUB2 + .1, E0 + 3.6].forEach(t => add(mus, mixb(celesta(93, .25, 1.5), celesta(98, .18, 1.5)), t));
  // the lamp flickers: the music box warbles (pitch wobble by resampling) and is cut at the second flicker
  { const s0 = Math.round(FLK1 * SR), s1 = Math.round(FLK2 * SR), src = mus.slice(s0, s1 + SR); let pos = 0;
    for (let i = s0; i < s1; i++) { const r = 1 + .25 * Math.sin((i - s0) / SR * 60); const j = Math.floor(pos); mus[i] = (src[j] || 0) * .8; pos += r; }
    for (let i = s1; i < mus.length; i++) mus[i] = 0; }
  T.at(0, mus, +(process.env.MUSG ?? .22), 0);
}

T.write(process.env.OUTW || 'assets/loyal_sfx.wav');
