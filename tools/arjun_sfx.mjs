// arjun_sfx.mjs: the sound for "She's 16. Tomorrow, they marry her off." (src/scenes/arjun.js, ad 164, LESSONS FROM LEGEND
// Ep 7: Arjun, no voice) → assets/arjun_sfx.wav (then ffmpeg loudnorm → assets/arjun_mix.wav). Helpers from tools/vib_sfx.mjs
// (ad 150). Times are the scene's constants (keep them in sync). The OG style: dense foley over a bed in every shot (the
// lane: birds, a bullock bell, far wedding band; the kitchen: fire, rotis; the chaupal: hookah, crows; the roof: crickets
// and the fire; Kurukshetra: wind, drums; the police: a siren). Music (owner, 13 Dec, ad 143's rule): a celesta groove
// under Dev's homecoming, the college and the card; a sad music box under the hook, the plea and the roof; a TANPURA
// under the legend; a soft FLUTE under "a great brother" and the rakhi.
import { track, tone, noise, bell, mixb, env, whoosh, plink, squeak, click, slide, chime, drum, note, seed, rnd, clamp, thud, crunch, shimmer, fire, crackle, wind, thunder, conch, om, chirp, crinkle, laughter, heart, buzz, drone, splash, roar, clang, SR } from './sfx.mjs';

const SNATCH = 1.3, GARLAND = 2.1;
const B0 = 3.2, SIGN = 4.8, SEES = 5.9;
const C0 = 7.4, CLING = 8.7;
const D0 = 11.2;
const E0 = 14.6, LOOKDOWN = 17.3;
const F0 = 18.8;
const G0 = 22.2, BADA = 24.2;
const H0 = 26.6;
const I0 = 30.4;
const J0 = 33.2, REVEAL = 34.2, NAME = 35.0;
const K0 = 37.4;
const L0 = 41.0;
const M0 = 43.6;
const N0 = 46.4, FLARE = 48.6;
const O0 = 49.8, FACE = 51.9;
const P0 = 54.6, SLIP = 56.2;
const Q0 = 58.4, RISE = 60.4;
const R0 = 62.2, BED = 64.3;
const S0 = 66.6, SHAKT = 67.9, KARNAT = 69.0;
const T0 = 71.0;
const U0 = 75.2;
const V0 = 78.4;
const X1 = 81.8;
const X0 = 85.6;
const Y0 = 88.0, FOOT = 89.9, FADE = 91.4;
const Z0 = 92.4, EAR = 93.7;
const AA0 = 96.0, CLEAR = 97.6;
const BB0 = 99.2;
const CC0 = 102.6;
const DD0 = 106.2;
const EE0 = 109.8, ASK = 112.0, CARD = 114.8, END = 118.4;
const T = track(END);

seed(164);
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
const sigh = (f, amp = 1) => mixb(noise(.9, { hp: 300, lp: 1800, e: env.swell(.2, .6), amp }), voice([[0, .7, 1, .15]], f, { amp: amp * .35, fall: .5 }));
const gasp = (f, amp = 1) => mixb(noise(.25, { hp: 900, lp: 4000, e: env.swell(.02, .15), amp }), voice([[0, .2, 1.5, .5]], f, { amp: amp * .5, rise: .4 }));
const water = (a, b, amp = 1) => { T.at(a, noise(b - a, { hp: 200, lp: 1400, e: env.swell(.5, .5), amp: 1 }), .05 * amp, 0); for (let t = a + .2; t < b - .2; t += .25 + rnd() * .3) T.at(t, tone(.08, x => 700 + rnd() * 600 + 900 * x, { e: env.hann(), amp: .4 }), .02 * amp, rnd() * 1.2 - .6); };
const hit = (amp = 1, ch = [50, 57, 62, 66, 69]) => mixb(thud(amp * 1.2), noise(1.4, { hp: 2500, lp: 9000, e: env.pluck(3), amp: amp * .5 }), drum(48, amp, 1.2), chord(ch, 3, amp * .6));

const KARNA = 92;   // (the helpers' default ghost voice)
// a phone: the ringback tone (Indian: 400 Hz, double ring), the hang-up beeps, a tap
const ringback = (amp = 1) => mixb(tone(.4, t => 400 * (1 + .05 * Math.sin(t * 2 * Math.PI * 25)), { e: env.swell(.01, .02), amp }), place(.9, [[.6, tone(.4, t => 400 * (1 + .05 * Math.sin(t * 2 * Math.PI * 25)), { e: env.swell(.01, .02), amp })]]));
const hangBeeps = (amp = 1) => place(1.2, [0, .3, .6].map(d => [d, tone(.18, 620, { type: 'tri', e: env.swell(.01, .02), amp })]));
const tap = (amp = 1) => mixb(click(amp), tone(.03, 1800, { e: env.pluck(90), amp: amp * .3 }));
const fan = (a, b, amp = 1) => { T.at(a, noise(b - a, { brown: true, lp: t => 300 + 80 * Math.sin(t * 2 * Math.PI * 4), e: env.swell(.3, .3), amp: 1 }), .045 * amp, 0); };   // a ceiling fan
const ROOM_DAY = (a, b, amp = 1) => { fan(a, b, amp); birds(a, b, .7 * amp); traffic(a, b, .5 * amp); };
const ROOM_NIGHT = (a, b, amp = 1) => { hum(a, b, .8 * amp); crickets(a, b, .7 * amp); traffic(a, b, .6 * amp); };
const doorbell = (amp = 1) => mixb(chime(note(76), amp, 1.4), place(1.8, [[.45, chime(note(72), amp, 1.6)]]));
const owl = (amp = 1) => place(1.2, [[0, voice([[0, .25, 1, .15]], 380, { amp, fall: .3 })], [.4, voice([[0, .5, .95, .12]], 370, { amp, fall: .25 })]]);
const koel = (amp = 1) => place(1.2, [[0, tone(.22, t => 900 + 700 * t / .22, { e: env.hann(), amp })], [.32, tone(.3, t => 1000 + 900 * t / .3, { e: env.hann(), amp })]]);
const giggle = (f, amp = 1) => voice(Array.from({ length: 5 }, (_, i) => [i * .13, .09, 1.25 - i * .05, .6]), f, { amp });
const dreamy = (d, amp = 1) => mixb(whoosh(d, 300, 3000, amp * .6), sparkle(d, amp * .8), tone(d, t => 220 * Math.pow(2, t / d), { type: 'tri', e: env.swell(d * .8, .1), amp: amp * .25 }));
const musicBox = (m, amp = 1, d = 1.8) => bell(note(m), d, { partials: [[1, 1], [2, .28], [3, .07], [4.2, .05]], k: 4.2, amp });

// ---- this reel's foley
const tv = (a, b, amp = 1) => { for (let t = a + .2; t < b - .4; t += .6 + rnd() * .5) T.at(t, talk(.4 + rnd() * .4, 160 + rnd() * 120, { gap: .1, br: .25, amp: .5 }), .018 * amp, -.7); };   // a TV serial murmuring next door
const cooker = (amp = 1) => mixb(noise(1.1, { hp: 1800, lp: 7000, e: env.swell(.15, .4), amp }), tone(1.1, t => 2100 + 300 * Math.sin(t * 30), { e: env.swell(.2, .4), amp: amp * .25 }));   // a pressure cooker's whistle
const HOUSE = (a, b, amp = 1) => { fan(a, b, amp); birds(a, b, .5 * amp); tv(a, b, amp); };
const crows = (a, b, amp = 1) => { for (let t = a + .4; t < b - .3; t += 1.2 + rnd()) T.at(t, place(.6, [[0, voice([[0, .18, 1, .9]], 520, { amp, fall: .4, growl: .8 })], [.25, voice([[0, .16, 1, .9]], 500, { amp, fall: .4, growl: .8 })]]), .03 * amp, rnd() - .5); };
const STREET = (a, b, amp = 1) => { traffic(a, b, amp); crows(a, b, .8 * amp); birds(a, b, .4 * amp); };
const ding = (amp = 1) => mixb(chime(note(84), amp, 1.2), place(.6, [[.12, chime(note(88), amp * .8, 1.2)]]));
const stomp = (amp = 1) => mixb(thud(amp * 1.2), drum(45, amp, .6), noise(.08, { lp: 800, e: env.pluck(30), amp: amp * .5 }));
const auntyLaugh = (f, amp = 1, n = 8) => voice(Array.from({ length: n }, (_, i) => [i * .14, .1, 1.3 - (i % 3) * .08, .7]), f, { amp });
const paper = (amp = 1) => mixb(crinkle(.4, amp), flutter(.3, amp * .5));
const surge = (amp = 1) => mixb(fire(1.4, amp, 1.2), whoosh(1.0, 200, 3500, amp), noise(1.2, { brown: true, lp: 500, e: env.swell(.05, .9), amp: amp * .8 }));
const rattle = (amp = 1) => place(.6, Array.from({ length: 6 }, (_, i) => [i * .07 + rnd() * .02, mixb(click(amp * (1 - i * .1)), tone(.03, 1300 + rnd() * 900, { e: env.pluck(90), amp: amp * .3 }))]));
const clackDice = (amp = 1) => mixb(click(amp), place(.35, [[.09, click(amp * .7)], [.17, click(amp * .4)]]), tone(.06, 800, { e: env.pluck(60), amp: amp * .4 }));
const clothRun = (d, amp = 1) => mixb(noise(d, { hp: t => 900 + 800 * Math.sin(t * 9), lp: 5000, e: env.swell(.2, .3), amp }), flutter(d, amp * .4));
const flute = (m, d, amp = 1) => tone(d, t => note(m) * (1 + .006 * Math.sin(t * 2 * Math.PI * 5.5)), { type: 'sine', e: env.swell(.12, .4), amp });   // a soft bansuri-like note
const snuff = (amp = 1) => mixb(noise(.25, { hp: 600, lp: 3000, e: env.pluck(14), amp }), tone(.2, t => 300 - 500 * t, { e: env.pluck(10), amp: amp * .3 }));
const lift = (amp = 1) => mixb(clang(420, amp * .4), noise(.12, { hp: 300, lp: 2000, e: env.pluck(20), amp: amp * .4 }));
const balloonSq = (amp = 1) => squeak(700, 1400, .2, amp);
const partyHorn = (amp = 1) => tone(.6, t => 380 + 40 * Math.sin(t * 50) + 120 * Math.min(1, t * 6), { type: 'saw', e: env.swell(.02, .2), amp: amp * .4 });
const mwah = (amp = 1) => mixb(noise(.08, { hp: 1200, lp: 6000, e: env.pluck(40), amp }), voice([[.06, .18, 1.4, .6]], MOM, { amp: amp * .6, rise: .4 }));
const ADITYA = 172, GANG = 160, VIB = 118, MOM = 232, KIDV = 300;   // (the helpers' defaults)
const DEV = 158, SONA = 285, MA = 222, DADI = 196, TAI = 238, CHACHI = 262, PAPA = 104, TAU = 92, CHACHA = 122, ARJUN = 128, KRISHNA = 142, BHISHMA = 84, SHAK = 118, COP = 214;

// ---- this reel's foley
const CLASS = (a, b, amp = 1) => { tubes(a, b, amp); hum(a, b, .6 * amp); T.at(a, babble(b - a, .4, Math.round((b - a) * 3), 150, 260, .3), .022 * amp, 0); };
const NIGHT = (a, b, amp = 1) => { hum(a, b, .7 * amp); crickets(a, b, .8 * amp); };
const spoonS = (amp = 1) => mixb(click(amp), tone(.05, 3400, { e: env.pluck(70), amp: amp * .3 }));
const bookDrop = (amp = 1) => mixb(thud(amp * 1.3), noise(.12, { hp: 200, lp: 2500, e: env.pluck(25), amp: amp * .6 }), flutter(.2, amp * .4));
const rain = (d, amp = 1) => place(d, Array.from({ length: Math.round(d * 18) }, () => [rnd() * d, tone(.03, 1800 + rnd() * 1800, { e: env.pluck(90), amp: .3 * amp })]));
const bellRing = (d = 1.1, amp = 1) => place(d, Array.from({ length: Math.round(d / .035) }, (_, i) => [i * .035, mixb(clang(2300, amp * .25), click(amp * .4))]));
const pencil = (a, b, amp = 1) => { for (let t = a; t < b; t += .09 + rnd() * .08) T.at(t, noise(.06, { hp: 2500, lp: 7000, e: env.hann(), amp: .5 }), .03 * amp, -.1); };
const gameBeeps = (d, amp = 1) => place(d, Array.from({ length: Math.round(d / .12) }, (_, i) => [i * .12, tone(.07, note(72 + [0, 4, 7, 12, 7, 4][i % 6] + (rnd() < .3 ? 12 : 0)), { type: 'square', e: env.pluck(30), amp: amp * .35 })]));
const buttons = (d, amp = 1) => place(d, Array.from({ length: Math.round(d / .08) }, (_, i) => [i * .08 + rnd() * .03, click(amp * (.4 + .4 * rnd()))]));
const sniffS = (amp = 1) => snuff(amp);
const crunchy = (amp = 1) => mixb(crunch(amp), place(.3, [[.08, crunch(amp * .7)], [.17, crunch(amp * .5)]]));
const bagRustle = (amp = 1) => mixb(crinkle(.25, amp), whoosh(.3, 600, 2600, amp));
const tickS = (amp = 1) => mixb(noise(.12, { hp: 1800, lp: 7000, e: env.swell(.01, .08), amp }), plink(1568, amp * .5));
const lampClick = (amp = 1) => mixb(click(amp), tone(.04, 900, { e: env.pluck(60), amp: amp * .4 }));
const twang = (amp = 1) => mixb(tone(.6, t => 180 * (1 - .3 * t), { type: 'saw', e: env.pluck(7), amp: amp * .5 }), noise(.15, { hp: 1200, lp: 6000, e: env.pluck(20), amp: amp * .5 }));
const swordClang = (amp = 1) => mixb(clang(780, amp), clang(1310, amp * .6), noise(.1, { hp: 2000, lp: 9000, e: env.pluck(30), amp: amp * .5 }));
const shieldCrack = (amp = 1) => mixb(crunch(amp * 1.2), thud(amp * .8), noise(.3, { hp: 400, lp: 3500, e: env.pluck(14), amp: amp * .6 }));
const arrowWhiz = (amp = 1) => mixb(whoosh(.25, 3000, 800, amp), tone(.25, t => 2400 - 3000 * t, { e: env.hann(), amp: amp * .2 }));
const hooves = (d, amp = 1) => place(d, Array.from({ length: Math.round(d / .14) }, (_, i) => [i * .14 + (i % 2) * .04, mixb(thud(amp * .4), click(amp * .3))]));
const warDrums = (d, amp = 1) => place(d, Array.from({ length: Math.round(d / .3) }, (_, i) => [i * .3, drum(46 + (i % 3) * 3, amp * (i % 4 ? .6 : 1), .5)]));
const battleBed = (a, b, amp = 1) => { T.at(a, wind(b - a, .6, .7), .06 * amp, 0); T.at(a, babble(b - a, .5, Math.round((b - a) * 4), 90, 180, .2), .025 * amp, 0); for (let t = a + .3; t < b - .2; t += .5 + rnd() * .6) T.at(t, clang(900 + rnd() * 900, .3), .015 * amp, rnd() * 1.4 - .7); };

// ---- this reel's foley
const shutter = (amp = 1) => mixb(click(amp), place(.12, [[.06, click(amp * .7)]]), noise(.08, { hp: 2000, lp: 8000, e: env.pluck(40), amp: amp * .4 }));
const glassCrack = (amp = 1) => mixb(crunch(amp * 1.2), noise(.5, { hp: 2500, lp: 9000, e: env.pluck(9), amp: amp * .6 }), place(.8, [.05, .14, .26, .4].map(d => [d, plink(3200 + rnd() * 2500, amp * .5)])), thud(amp * .5));
const kickBall = (amp = 1) => mixb(thud(amp), tone(.1, t => 220 * Math.exp(-t * 20) + 90, { e: env.pluck(25), amp: amp * .6 }));
const slap5 = (amp = 1) => mixb(noise(.06, { hp: 1200, lp: 7000, e: env.pluck(60), amp }), click(amp * .6));
const kidsPlay = (a, b, amp = 1) => { T.at(a, babble(b - a, .5, Math.round((b - a) * 5), 260, 420, .7), .03 * amp, 0); for (let t = a + .5; t < b - .4; t += 1.0 + rnd()) T.at(t, giggle(KIDV + rnd() * 60, .5), .02 * amp, rnd() - .5); };
const exhale = (amp = 1) => mixb(noise(1.1, { hp: 400, lp: 2400, e: env.swell(.15, .8), amp }), noise(.9, { brown: true, lp: 500, e: env.swell(.2, .6), amp: amp * .4 }));
const lighter = (amp = 1) => mixb(click(amp), noise(.18, { hp: 1500, lp: 6000, e: env.pluck(18), amp: amp * .6 }), noise(.6, { brown: true, lp: 700, e: env.swell(.05, .4), amp: amp * .5 }));
const drip = (a, b, amp = 1) => { for (let t = a + .3; t < b - .2; t += .9 + rnd() * .6) T.at(t, tone(.08, x => 900 + 1400 * x, { e: env.hann(), amp: .5 }), .025 * amp, .6); };
const runSteps = (a, b, amp = 1, pan = 0, gap = .16) => { for (let t = a; t < b; t += gap) T.at(t, step(.7 + .3 * rnd()), .07 * amp, pan); };
const gangLaugh = (amp = 1) => mixb(auntyLaugh(GANG, amp, 9), place(1.5, [[.15, auntyLaugh(ADITYA, amp * .8, 8)]]));
const waves = (a, b, amp = 1) => { T.at(a, wind(b - a, .25, .6), .07 * amp, -.3); for (let t = a + .4; t < b - .5; t += 1.6 + rnd() * .6) T.at(t, noise(1.4, { hp: 300, lp: 2600, e: env.swell(.5, .8), amp: .8 }), .05 * amp, rnd() - .5); };
const courtBed = (a, b, amp = 1) => { T.at(a, babble(b - a, .45, Math.round((b - a) * 3), 85, 170, .25), .025 * amp, 0); T.at(a, fire(b - a, .2, .3), .02 * amp, .5); };
const pour = (d, amp = 1) => mixb(noise(d, { hp: 400, lp: t => 1800 + 600 * Math.sin(t * 30), e: env.swell(.15, .3), amp }), place(d, Array.from({ length: Math.round(d * 10) }, () => [rnd() * d, tone(.06, 900 + rnd() * 900, { e: env.hann(), amp: .3 })])));
const creakBeam = (amp = 1) => mixb(creak(amp, .7), tone(.7, t => 90 + 30 * t, { type: 'saw', e: env.swell(.1, .3), amp: amp * .15 }));
const jaiShriRam = (amp = 1) => voice([[0, .22, 1, .5], [.26, .2, 1.05, .5], [.5, .5, .95, .4]], VIB, { amp, fall: .15 });

// ---- this reel's foley
const LANE = (a, b, amp = 1) => { birds(a, b, 1.2 * amp); T.at(a, wind(b - a, .8, .4), .035 * amp, 0); for (let t = a + .5; t < b - .3; t += 1.1 + rnd() * .6) T.at(t, mixb(bell(1250 + rnd() * 120, .6, { k: 5, amp: .5 })), .02 * amp, .6); };   // a bullock's bell far off
const shehnai = (m, d, amp = 1) => mixb(tone(d, t => note(m) * (1 + .012 * Math.sin(t * 2 * Math.PI * 6)) * (1 - .05 * Math.exp(-t * 18)), { type: 'saw', e: env.swell(.05, .12), amp: amp * .5 }), tone(d, t => note(m) * 2 * (1 + .012 * Math.sin(t * 2 * Math.PI * 6)), { type: 'tri', e: env.swell(.05, .12), amp: amp * .3 }));
const wedding = (a, b, amp = 1) => { const PH = [[74, .5], [76, .25], [78, .5], [79, .25], [78, .5], [76, .25], [74, .75]]; let t = a + .1, i = 0; while (t < b - .4) { const [m, d] = PH[i++ % PH.length]; T.at(t, lp(shehnai(m, d + .05, 1), 2600), .035 * amp, .3); t += d; } };   // the shehnai from the wedding house
const dhol = (a, b, amp = 1) => { for (let t = a, i = 0; t < b - .1; t += .22, i++) if ([1, 0, 1, 1, 0, 1, 0, 1][i % 8]) T.at(t, drum(i % 8 ? 55 : 46, i % 8 ? .5 : .9, .25), .06 * amp, -.2); };
const bangles = (amp = 1) => place(.5, Array.from({ length: 7 }, (_, i) => [i * .035 + rnd() * .02, plink(2900 + rnd() * 1600, amp * (.4 + .3 * rnd()))]));
const FIRE = (a, b, amp = 1) => { T.at(a, fire(b - a, .5, .9), .05 * amp, .1); for (let t = a + .3; t < b - .2; t += .6 + rnd() * .8) T.at(t, crackle(.2, .8), .05 * amp, .15); };
const ROOF = (a, b, amp = 1) => { crickets(a, b, 1.0 * amp); FIRE(a, b, amp); T.at(a, wind(b - a, 1.7, .4), .02 * amp, 0); };
const KITCHEN = (a, b, amp = 1) => { FIRE(a, b, .8 * amp); birds(a, b, .5 * amp); T.at(a, noise(b - a, { hp: 2500, lp: 7000, e: env.swell(.2, .2), amp: .4 }), .012 * amp, .5); };
const rotiPat = (amp = 1) => mixb(noise(.05, { hp: 500, lp: 2800, e: env.pluck(45), amp }), thud(amp * .25));
const hookah = (amp = 1) => place(1.1, Array.from({ length: 13 }, (_, i) => [i * .075 + rnd() * .02, tone(.06, x => 210 + rnd() * 120 + 900 * x, { e: env.hann(), amp: amp * .6 })]));
const menLaugh = (amp = 1) => mixb(auntyLaugh(PAPA, amp, 11), place(1.9, [[.1, auntyLaugh(TAU, amp * .9, 9)], [.22, auntyLaugh(CHACHA, amp * .8, 10)]]));
const FIELD = (a, b, amp = 1) => { T.at(a, wind(b - a, .5, .7), .1 * amp, 0); T.at(a, babble(b - a, .4, Math.round((b - a) * 3), 85, 160, .2), .02 * amp, 0); };
const ghoda = (amp = 1) => voice([[0, .5, 2.1, .9], [.5, .25, 1.5, .6]], 330, { amp, shake: 1.4, fall: .4 });
const bowFall = (amp = 1) => mixb(place(.9, [[0, mixb(click(amp), thud(amp * .6))], [.13, click(amp * .7)], [.23, click(amp * .4)]]), veena(98, 1.1, amp * .5));
const punch = (amp = 1) => mixb(thud(amp * 1.2), noise(.09, { hp: 300, lp: 3500, e: env.pluck(35), amp }), tone(.12, t => 190 * Math.exp(-t * 16) + 50, { e: env.pluck(22), amp }));
const siren = (d, amp = 1) => tone(d, t => 760 + 260 * Math.sin(t * 2 * Math.PI * 1.35), { type: 'tri', e: env.swell(.4, .5), amp });
const cuffs = (amp = 1) => place(.5, [[0, mixb(clang(2100, amp * .6), click(amp))], [.09, rattle(amp * .5)], [.28, mixb(clang(2400, amp * .5), click(amp))]]);
const brake = (amp = 1) => mixb(noise(.45, { hp: 900, lp: 5000, e: env.swell(.05, .25), amp }), tone(.4, t => 1300 - 700 * t, { type: 'saw', e: env.swell(.05, .2), amp: amp * .2 }));

// ================= A · the hook: the book is taken, the garland falls =================
T.at(0, noise(B0, { brown: true, lp: 300, e: env.swell(.05, .2), amp: 1 }), .05, 0); wedding(0, B0, .55); dhol(.05, B0, .35);
T.at(.15, sob(SONA, .5), .07, 0);
T.at(SNATCH - .28, bangles(1), .1, .5);
T.at(SNATCH, mixb(swish(1), paper(.8)), .13, .3);
T.at(SNATCH + .1, gasp(SONA, 1), .13, 0);
T.at(GARLAND, mixb(whoosh(.2, 1800, 500, .7)), .06, 0);
T.at(GARLAND + .18, mixb(drum(38, 1, 1.4), noise(.25, { hp: 600, lp: 3000, e: env.pluck(14), amp: .5 }), thud(.6)), .2, 0);
T.at(GARLAND + .5, sob(SONA, .45), .07, 0);
// ================= B · home for a holiday; the banner =================
LANE(B0, C0, 1.1);
for (let t = B0 + .1; t < B0 + 1.5; t += .3) T.at(t, step(.6), .06, -.4);
T.at(B0 + .75, talk(.55, DEV, { gap: .13, br: .9, amp: 1 }), .12, -.3);   // "Sona!"
T.at(SIGN - .1, whoosh(.3, 500, 2600, .6), .05, .1); wedding(SIGN, SEES + .2, 1.5); dhol(SIGN, SEES + .2, 1.1);
T.at(SEES + .25, gasp(DEV, 1), .12, 0);
T.at(SEES + .35, whoosh(.3, 1600, 400, .4), .04, .1);
T.at(SEES + .68, mixb(thud(1), rattle(.5), drum(40, .8, 1.2)), .17, .1);
// ================= C · the groom's photo; "please stop them" =================
T.at(C0, noise(D0 - C0, { brown: true, lp: 260, e: env.swell(.2, .2), amp: 1 }), .05, 0); birds(C0, D0, .6); wedding(C0, D0, .3);
T.at(C0 - .2, swish(.5), .04, 0);
T.at(C0 + .15, mixb(drum(36, 1, 1.6), drone(1.2, 55, .5)), .11, 0);
T.at(CLING - .05, mixb(swish(.6), bangles(.3)), .06, -.2);
T.at(CLING + .15, talk(1.8, SONA, { gap: .16, br: .55, shake: 1.2 }), .15, -.2);
T.at(CLING + 2.0, sniffS(.6), .06, -.2);
// ================= D · "Ma, she's still in school!" =================
KITCHEN(D0, F0, 1);
T.at(D0 + .1, talk(2.9, DEV, { gap: .13, br: .75, amp: 1.05, shake: .3 }), .16, -.1);
for (const d of [.5, 1.3, 2.2]) T.at(D0 + d, whoosh(.15, 900, 2400, .3), .025, .1);
// ================= E · Ma: "completely normal" =================
for (let t = E0 + .05; t < LOOKDOWN - .2; t += .35) T.at(t, rotiPat(1), .07, .1);
T.at(E0 + .15, talk(2.5, MA, { gap: .16, br: .5 }), .15, .1);
T.at(E0 + .4, bangles(.4), .04, .2); T.at(E0 + 1.6, bangles(.35), .035, .2);
T.at(LOOKDOWN, mixb(musicBox(74, .7, 2.2), musicBox(69, .4, 2.0)), .08, 0);   // for a second, she remembers
T.at(LOOKDOWN + .3, sigh(MA, .7), .08, 0);
// ================= F · "This is tradition." =================
T.at(F0, noise(G0 - F0, { brown: true, lp: 260, e: env.swell(.2, .2), amp: 1 }), .05, 0); birds(F0, G0, .5);
T.at(F0 - .05, mixb(drum(43, .9, .8), bangles(.7)), .1, 0);
T.at(F0 + .1, talk(1.25, DADI, { gap: .2, br: .55, shake: .6, growl: .2 }), .16, 0);
T.at(F0 + 1.4, talk(1.6, CHACHI, { gap: .12, br: .85, amp: 1.05 }), .13, -.5);
T.at(F0 + 1.55, talk(1.5, TAI, { gap: .13, br: .8, amp: 1.05 }), .13, .5);
T.at(F0 + 1.4, bangles(.8), .07, -.5); T.at(F0 + 1.9, bangles(.7), .06, .5); T.at(F0 + 2.5, bangles(.6), .05, -.4);
// ================= G · "Ab tu batayega…? Bada aaya!" =================
crows(G0, H0, 1.2); T.at(G0, wind(H0 - G0, .5, .5), .05, 0);
T.at(G0 - .2, swish(.5), .04, 0);
T.at(G0 + .05, hookah(1), .07, .3);
T.at(G0 + .2, talk(1.75, PAPA, { gap: .15, br: .65, amp: 1.15, growl: .5 }), .18, .2);
T.at(BADA, mixb(voice([[0, .22, 1.1, .8], [.24, .16, 1, .8], [.46, .3, 1.2, .9], [.78, .4, .9, .7]], PAPA, { amp: 1.2, growl: .6 }), drum(41, .9, 1)), .2, .2);
T.at(BADA + .75, menLaugh(1), .13, .3);
T.at(BADA + .2, step(.6), .07, -.6); T.at(BADA + .5, step(.5), .06, -.6);
T.at(BADA + 1.4, hookah(.8), .05, .3);
// ================= H, I · the roof at night =================
ROOF(H0, O0 - .2, 1);
T.at(H0 - .2, swish(.4), .03, 0);
T.at(H0 + .5, talk(2.8, SONA, { gap: .17, br: .5, shake: 1.1 }), .15, -.3);
T.at(H0 + 3.4, sniffS(.6), .06, -.3);
T.at(I0 + .05, mixb(gasp(DEV, .6), boing(.25, 180)), .1, .1);
T.at(I0 + .1, talk(2.2, DEV, { gap: .12, br: .8, amp: 1.05, shake: .2 }), .16, .1);
// ================= J · "WHY NOT?" =================
T.at(J0 + .1, talk(.62, ARJUN, { gap: .24, br: .5, amp: 1.2 }), .2, .5);
T.at(J0 + .28, mixb(gasp(DEV, .9), place(.4, [[.06, gasp(SONA, .9)]])), .11, -.2);
T.at(REVEAL, whoosh(.35, 400, 3200, .9), .09, .2);
T.at(REVEAL + .32, mixb(hit(.8, [50, 57, 62, 66]), conch(1.6, 233, .4)), .17, .2);
T.at(REVEAL + .3, crackle(.4, 1), .08, .4);
T.at(NAME, mixb(temple(note(62), .8, 3), sparkle(1.2, .5)), .09, .2);
T.at(NAME + .1, drone(O0 - NAME - .2, 98, .5), .022, 0);   // a warm hum while he's here
for (let t = REVEAL + .5; t < K0 - .3; t += .42) T.at(t, noise(.16, { hp: 1200, lp: 4500, e: env.hann(), amp: .5 }), .025, .4);   // rubbing his palms
// ================= K, L, M, N · the argument =================
T.at(K0 + .3, talk(2.6, DEV, { gap: .19, br: .35, shake: .6, amp: .9 }), .14, -.1);
T.at(K0 + 3.0, sigh(DEV, .6), .06, -.1);
T.at(L0 + .15, talk(1.9, ARJUN, { gap: .2, br: .45 }), .16, .3);
T.at(L0 + 1.9, mixb(plink(1319, .3), chime(note(74), .3, 1.4)), .04, .3);
T.at(M0 + .05, mixb(talk(2.2, DEV, { gap: .12, br: .95, amp: 1.2 }), drum(43, .6, .8)), .18, -.1);
T.at(N0 + .1, talk(1.3, ARJUN, { gap: .2, br: .5, amp: 1.05 }), .17, .3);
T.at(N0 + 1.4, talk(.7, ARJUN, { gap: .22, br: .6, amp: 1.2 }), .18, .3);
T.at(FLARE - .1, surge(1), .18, 0);
T.at(FLARE + .3, mixb(ghostWhoosh(1.0, 1), sparkle(1.0, .7)), .1, 0);
// ================= the legend =================
T.at(O0 - .3, tanpura(U0 - O0 + .3, 50, .75, 1.5, 1.4), .11, 0);
// O · Kurukshetra
FIELD(O0, R0, 1); FIELD(BED, S0, 1); T.at(O0 + .05, conch(2.4, 175, 1), .13, -.3); T.at(O0 + .5, conch(2.0, 220, .6), .08, .5);
T.at(O0 + .1, warDrums(FACE - O0 - .1, .8), .07, .4);
T.at(O0 + 1.0, ghoda(.7), .05, .4); T.at(O0 + .8, hooves(.8, .5), .06, .4);
T.at(FACE - .1, whoosh(.3, 400, 2600, .7), .06, 0);
[.1, .35, .6, .85].forEach((d, i) => T.at(FACE + d, mixb(drum(41 + i, 1, .9), thud(.5)), .15, -.5 + i * .33));
T.at(FACE + 1.3, heart(.9), .07, 0); T.at(FACE + 2.1, heart(.9), .07, 0);
// P · the bow falls
T.at(P0 + .2, talk(1.2, ARJUN, { gap: .22, br: .3, shake: 1, amp: .9 }), .13, 0);
T.at(P0 + .75, creak(.8, .7), .06, -.2);
T.at(SLIP + .05, whoosh(.4, 1500, 350, .6), .06, -.2);
T.at(SLIP + .44, mixb(bowFall(1), drum(36, 1, 1.8)), .25, -.2);
T.at(SLIP + .9, sob(ARJUN, .5), .07, 0);
// Q · "Get up."
T.at(Q0, drone(R0 - Q0, 147, .5), .03, 0);
T.at(Q0 + .15, talk(1.9, KRISHNA, { gap: .23, br: .4 }), .16, .3);
T.at(RISE, mixb(whoosh(.5, 300, 2600, .7), rattle(.4)), .08, -.2);
T.at(RISE + .45, mixb(hit(.8, [50, 57, 62, 66, 69]), veena(147, 1.8, .7)), .19, 0);
T.at(RISE + .6, sparkle(1.0, .6), .05, -.2);
// R · Bhishma's lap; the bed of arrows
birds(R0, BED, .8); T.at(R0 + .1, mixb(musicBox(78, .7), place(1.4, [[.3, musicBox(81, .6)], [.6, musicBox(83, .6)], [.9, musicBox(86, .5)]])), .07, 0);
T.at(R0 + .4, giggle(KIDV + 40, 1), .09, .2); T.at(R0 + 1.1, giggle(KIDV + 20, .8), .07, .2); T.at(R0 + .8, auntyLaugh(BHISHMA, .5, 5), .05, -.1);
for (let i = 0; i < 6; i++) T.at(BED - .42 + i * .075, arrowWhiz(.8), .06, -.6 + i * .24);
T.at(BED, mixb(thud(1.2), drum(36, 1, 2.0), noise(.5, { hp: 300, lp: 2200, e: env.pluck(8), amp: .5 })), .22, 0);
crows(BED + .4, S0, .9);
T.at(BED + .8, sob(ARJUN, .7), .09, .3);
// S · the cousins, Shakuni, Karna
FIELD(S0, SHAKT, 1.2);
T.at(S0, mixb(roar(1.0, 100, 3, .8), drum(38, 1, 1.2)), .17, 0); T.at(S0 + .1, babble(1.2, .8, 16, 90, 180, .6), .07, 0); T.at(S0 + .2, warDrums(1.0, .8), .07, 0);
T.at(SHAKT - .05, swish(.6), .06, 0); T.at(SHAKT + .1, clackDice(1), .12, .2); T.at(SHAKT + .45, clackDice(.9), .1, .2); T.at(SHAKT + .3, auntyLaugh(SHAK, .7, 6), .09, 0); T.at(SHAKT, drone(KARNAT - SHAKT, 58, .6), .06, 0);
T.at(KARNAT - .05, swish(.6), .06, 0); T.at(KARNAT + .05, mixb(hit(.7, [45, 52, 57, 60, 64]), shimmer(1.4, [880, 1047, 1319], .4, .1)), .16, 0); T.at(KARNAT + .6, twang(.8), .08, -.3);
T.at(KARNAT + 1.0, wind(T0 - KARNAT - 1.0, .5, .5), .07, 0);
// T · the sons
T.at(T0, wind(U0 - T0, .4, .5), .1, 0); water(T0, U0, 1.2); T.at(T0, tanpura(U0 - T0, 50, .6, .6, .8), .08, 0); crickets(T0, U0, .5);
T.at(T0 + .3, sob(ARJUN, .7), .09, 0); T.at(T0 + 1.3, mixb(temple(note(57), .7, 3.6)), .08, 0);
T.at(T0 + 2.6, mixb(chord([62, 66, 69, 74], 2.6, .5)), .07, 0);
// ================= U, V, W, X · back at the fire =================
ROOF(U0 - .1, Z0 - .2, 1); T.at(U0 + .1, drone(FADE - U0, 98, .5), .022, 0);
T.at(U0 - .15, whoosh(.4, 2600, 400, .7), .07, 0);
T.at(U0 + .1, talk(2.3, ARJUN, { gap: .17, br: .7, amp: 1.2 }), .19, .3);
T.at(U0 + 1.3, mixb(drum(40, 1, 1.4), thud(.6)), .15, 0);
T.at(U0 + 1.4, gasp(DEV, .8), .1, -.2);
T.at(V0 + .15, talk(2.7, DEV, { gap: .18, br: .4, shake: .7, amp: .95 }), .14, -.1);
T.at(X1 + .1, talk(2.8, ARJUN, { gap: .21, br: .4 }), .16, .3);
T.at(X1 + .72, mixb(thud(.35), noise(.1, { hp: 500, lp: 2500, e: env.pluck(30), amp: .3 })), .07, 0);   // the hand on his shoulder
T.at(X1 + 1.7, sniffS(.5), .05, -.3);
T.at(X0 + .15, talk(1.6, DEV, { gap: .17, br: .55, amp: 1 }), .14, -.1);
// ================= Y · the foot comes down =================
T.at(Y0 + .1, talk(1.6, ARJUN, { gap: .17, br: .65, amp: 1.15 }), .18, .3);
T.at(FOOT - .3, whoosh(.3, 300, 2400, .8), .07, .3);
T.at(FOOT, mixb(stomp(1.4), thunder(2.2, .8), hit(.7, [38, 45, 50, 57])), .3, .1);
T.at(FOOT + .1, surge(.8), .1, -.1);
T.at(FOOT + .2, talk(1.0, ARJUN, { gap: .17, br: .8, amp: 1.25 }), .18, .3);
T.at(FADE, mixb(shimmer(1.4, [1047, 1319, 1568, 2093], .6, .1), sparkle(1.4, .8), ghostWhoosh(1.0, .6, 1)), .1, .3);
// ================= Z · the call =================
birds(Z0, AA0, 1.0); T.at(Z0, noise(AA0 - Z0, { brown: true, lp: 260, e: env.swell(.2, .2), amp: 1 }), .04, 0);
T.at(Z0 + .4, swish(.4), .04, .2);
T.at(Z0 + .72, mixb(tap(1.2), plink(1568, .5)), .13, 0);
T.at(Z0 + .55, mixb(plink(2093, .4), chime(note(81), .3, 1.2)), .05, -.2);   // the helpline pill
T.at(Z0 + .85, ringback(1), .08, 0);
T.at(EAR + .2, talk(1.8, DEV, { gap: .15, br: .6, amp: 1.05 }), .16, .1);
for (let t = Z0 + .5; t < AA0 - .3; t += .72) T.at(t, heart(.8), .06, 0);
// ================= AA · they hit him; he doesn't move =================
T.at(AA0, babble(BB0 - AA0, 1, 34, 95, 240, .85), .13, 0);
T.at(AA0 + .05, talk(1.5, PAPA, { gap: .12, br: .95, amp: 1.2, growl: 1 }), .15, -.6); T.at(AA0 + .1, talk(1.5, TAU, { gap: .13, br: .9, amp: 1.2, growl: 1 }), .14, .6);
[.15, .42, .6, .85, 1.05, 1.3].forEach((d, i) => T.at(AA0 + d, mixb(punch(1), whoosh(.12, 600, 2400, .3)), i % 2 ? .17 : .22, [-.4, .3, 0, .4, -.3, .1][i]));
T.at(AA0 + .3, scream(SONA, .6), .08, 0); T.at(AA0 + .9, clatter(1), .09, .4);
T.at(CLEAR, mixb(drum(36, 1, 2), noise(.6, { brown: true, lp: 500, e: env.pluck(5), amp: .8 })), .2, 0);
T.at(CLEAR + .15, heart(1), .1, 0); T.at(CLEAR + .85, heart(1), .1, 0);
T.at(CLEAR + .5, exhale(.6), .07, 0);
// ================= BB · the police =================
LANE(BB0, CC0, .6);
T.at(BB0 - .5, siren(CC0 - BB0 + .4, 1), .075, -.3); T.at(BB0 - .5, siren(1.4, 1), .05, -.6);
T.at(BB0 + .3, brake(1), .1, -.4); T.at(BB0 + .75, mixb(thud(.7), click(.8)), .1, -.4); T.at(BB0 + .9, thud(.5), .07, -.3);
T.at(BB0 + 1.1, cuffs(1), .12, .2); T.at(BB0 + 1.6, cuffs(.9), .1, .5);
T.at(BB0 + 1.2, talk(1.1, COP, { gap: .16, br: .7, amp: 1.05 }), .14, 0);
for (let t = BB0 + .7; t < CC0 - .3; t += .4) T.at(t, step(.6), .05, .3);
T.at(BB0 + 2.2, sigh(PAPA, .8), .06, .3);
// ================= CC · college =================
traffic(CC0, DD0, 1.6); birds(CC0, DD0, .7); T.at(CC0, babble(DD0 - CC0, .5, 16, 180, 320, .5), .03, .4);
T.at(CC0 - .2, swish(.6), .05, 0);
T.at(CC0 + .1, tone(DD0 - CC0 - .2, t => 180 + 40 * Math.sin(t * .8), { type: 'tri', e: env.swell(.8, .8), amp: .5 }), .02, .5);   // the metro
for (let t = CC0 + .05; t < CC0 + 1.4; t += .3) T.at(t, step(.5), .05, .2);
T.at(CC0 + 1.4, talk(.7, SONA, { gap: .14, br: .9, amp: 1 }), .13, .3); T.at(CC0 + 2.0, talk(.7, DEV, { gap: .14, br: .85, amp: 1 }), .13, -.4);
T.at(CC0 + 1.6, bellRing(.9, .8), .05, .5);
// ================= DD · the village's girls =================
LANE(DD0, EE0, 1.3);
T.at(DD0 - .2, swish(.6), .05, 0);
for (let t = DD0 + .05; t < EE0 - .2; t += .17) T.at(t, step(.4 + .3 * rnd()), .04, rnd() - .5);
T.at(DD0 + .4, giggle(290, 1), .09, -.4); T.at(DD0 + 1.2, giggle(265, .9), .08, .1); T.at(DD0 + 1.0, auntyLaugh(112, .6, 5), .06, .4); T.at(DD0 + 2.2, giggle(310, .9), .08, -.2);
T.at(DD0 + 1.7, bangles(.5), .05, 0);
// ================= EE · the rakhi; the ask =================
crickets(EE0, CARD, .8); FIRE(EE0, CARD, .7); traffic(EE0, CARD, .7);
T.at(EE0 - .2, swish(.4), .03, 0);
T.at(EE0 + .8, mixb(chime(note(79), .5, 1.8), bangles(.4)), .08, 0);   // the rakhi tied
for (let i = 0; i < 7; i++) T.at(EE0 + .8 + i * .2, plink(note([74, 76, 78, 81, 83, 86, 90][i] + 12), .5), .05, -.6 + i * .2);   // the bow in the stars
T.at(EE0 + 1.7, sniffS(.5), .05, -.2); T.at(EE0 + 2.2, giggle(SONA, .6), .06, .2);
T.at(ASK, mixb(plink(2637, .5), chime(note(81), .4, 1.4)), .06, 0);
// ================= the card =================
T.at(CARD - .25, swish(.8), .06, 0);
for (let i = 0; i < 9; i++) T.at(CARD + .4 + i * .08, match(.8), .045, -.6 + i * .15);
[.1, .25].forEach((d, i) => T.at(CARD + d, mixb(squeak(500, 1100, .07, .6), click(.4)), .07, [-.3, .3][i]));
T.at(CARD + 1.2, mixb(temple(note(67), .9, 3.0), chord([67, 71, 74, 79], 2, .5)), .08, 0);
T.at(CARD + 1.7, mixb(plink(2093, .5), plink(2637, .4)), .05, 0);
birds(CARD, END, .4);

// MUSIC (ad 143's rule, owner 13 Dec 2026). A sad music box in D minor under the hook; the bright celesta groove in G
// under Dev's homecoming, tape-stopped when he reads the banner; the music box under the plea and the roof (cut by "WHY
// NOT?") and the fear in V; the tanpura under the legend (above); the groove again under the college and the village, and
// under the card, landing on G.
{
  const MB = 60 / 96, BAR = MB * 4;
  const mus = buf(END + 2);
  const celesta = (m, amp = 1, d = 1.1) => bell(note(m), d, { partials: [[1, 1], [2, .28], [3, .07], [4.2, .05]], k: 4.2, amp });
  const pizz = (m, amp = 1) => mixb(tone(.4, note(m), { type: 'tri', e: env.pluck(13), amp }), tone(.3, note(m) * 2, { e: env.pluck(26), amp: amp * .3 }));
  const shaker = (amp = 1) => noise(.07, { hp: 5200, lp: 11000, e: env.pluck(55), amp });
  const snap = (amp = 1) => mixb(noise(.05, { hp: 1500, lp: 6500, e: env.pluck(75), amp }), tone(.03, 1900, { e: env.pluck(90), amp: amp * .35 }));
  const PATN = [0, 1, 2, 1, 3, 2, 1, 2];
  const groove = (t0, t1, CH, muted = () => false, lv = 1) => { for (let b = 0; t0 + b * BAR < t1; b++) { const [bass, c] = CH[b % CH.length];
    for (let e = 0; e < 8; e++) {
      const t = t0 + b * BAR + e * MB / 2; if (t >= t1 || muted(t)) continue;
      const k = PATN[e], m = (k === 3 ? c[0] + 12 : c[k]) + 12;
      add(mus, celesta(m, (e % 2 ? .55 : .8) * lv), t);
      add(mus, shaker((e % 2 ? .9 : .45) * lv), t);
      if (e === 0 || e === 4) add(mus, pizz(bass, lv), t);
      if (e === 7) add(mus, pizz(bass + 12, .6 * lv), t);
      if (e === 2 || e === 6) add(mus, snap(.8 * lv), t);
    } } };
  const tapeStop = (at, d = .5, clearTo = at + d) => { const s0 = Math.round((at - d) * SR), L = Math.round(d * SR), src = mus.slice(s0, s0 + L * 2); let pos = 0;
    for (let i = 0; i < L; i++) { const r = 1 - i / L, j = Math.floor(pos), f = pos - j; mus[s0 + i] = ((src[j] || 0) * (1 - f) + (src[j + 1] || 0) * f) * Math.min(1, r * 3); pos += r; }
    for (let i = s0 + L; i < Math.round(clearTo * SR); i++) mus[i] = 0; };
  const musicBoxSad = (a, b, amp = 1) => { const SAD = [74, 69, 65, 69, 74, 72, 69, 65, 67, 70, 74, 70, 69, 65, 62, 64], sb = 60 / 76;
    SAD.forEach((m, i) => { const t = a + i * sb * .5; if (t < b - .3) add(mus, celesta(m, (i % 4 ? .45 : .65) * amp, 1.8), t); }); add(mus, drone(b - a, 73.4, .3 * amp), a); };
  const GMAJ = [[43, [55, 59, 62]], [36, [55, 60, 64]], [40, [55, 59, 64]], [38, [57, 62, 66]]];
  musicBoxSad(.02, SNATCH - .05, 1); musicBoxSad(GARLAND + .3, B0, .7);
  groove(B0 + .05, SEES + .4, GMAJ, () => false, .85); tapeStop(SEES + .4, .5, C0);
  musicBoxSad(C0 + 1.3, D0, .8);
  musicBoxSad(H0 + .1, I0 - .1, .9);
  musicBoxSad(K0 + .1, L0 - .1, .6);
  musicBoxSad(V0 + .1, X1 - .1, .7);
  groove(CC0 + .05, EE0 - .05, GMAJ, () => false, .85);
  add(mus, mixb(celesta(79, .8), celesta(86, .6)), EE0 - .05);
  groove(CARD + .1, END - 1.3, GMAJ, () => false, .8);
  [55, 59, 62, 67, 71].forEach((m, i) => add(mus, celesta(m + 12, .55, 2.4), END - 1.3 + i * .06)); add(mus, pizz(31, .9), END - 1.3);
  T.at(0, mus, +(process.env.MUSG ?? .22), 0);
}
// a soft bansuri over a quiet tanpura under "a great brother" and the rakhi, the moral and the ask
{
  const phrase = (t0, t1, ph) => { let t = t0; for (const [m, d] of ph) { if (t > t1 - .3) break; T.at(t, flute(m, d + .3, .9), .08, -.1); t += d; } };
  phrase(X1 + .2, X0 - .1, [[74, .9], [76, .5], [78, .9], [81, 1.4]]); T.at(X1, tanpura(X0 - X1, 50, .5, .8, .8), .04, 0);
  phrase(EE0 + .1, CARD - .1, [[74, .7], [78, .7], [81, 1.1], [78, .6], [76, .6], [74, 1.4]]); T.at(EE0, tanpura(CARD - EE0, 50, .6, .8, .8), .09, 0);
}

T.write(process.env.OUTW || 'assets/arjun_sfx.wav');
