// panchali_sfx.mjs: the sound for "She started a fitness page. Her family wasn't ready." (src/scenes/panchali.js, ad 134,
// LESSONS FROM LEGEND: Draupadi, no voice) → assets/panchali_sfx.wav (then ffmpeg loudnorm → assets/panchali_mix.wav).
// Times are the scene's constants (keep them in sync). The OG style: dense foley over a bed in every shot (the house:
// a ceiling fan, birds, a TV serial far off; the balcony; the kitchen's chulha; the yagna; the sabha; the forest; the
// field; the gym; the colony). Music only in a few places: a bright pizzicato-and-celesta groove under the vlog and the
// scolding (cut on the saas's stomp... back for the payoff), a sad music box under the flyer and the chulha (cut at the
// surge), a TANPURA under the legend and under the ending.
import { track, tone, noise, bell, mixb, env, whoosh, plink, squeak, click, slide, chime, drum, note, seed, rnd, clamp, thud, crunch, shimmer, fire, crackle, wind, thunder, conch, om, chirp, crinkle, laughter, heart, buzz, drone, splash, roar, clang, SR } from './sfx.mjs';

const B0 = 3.4, SAAS_IN = 6.4;
const C0 = 7.8;
const D0 = 12.0;
const E0 = 15.0;
const F0 = 19.2, F2 = 21.4, PAN = 21.8;
const G0 = 24.0, SNATCH = 25.4;
const H0 = 28.2, SURGE = 31.6;
const I0 = 32.4, BALL = 32.6, FLASH = 33.4, NAME = 33.7;
const J0 = 37.0;
const K0 = 41.2;
const L0 = 45.4;
const M0 = 50.2, FIVE = 52.2;
const N0 = 55.0, ROLL1 = 55.6, ROLL2 = 57.0;
const O0 = 59.4, KRISHNA = 60.8;
const P0 = 64.2, RISE = 66.0;
const Q0 = 68.6, WAR = 70.8;
const R0 = 73.0, LAMP0 = 74.2;
const S0 = 77.2;
const T0 = 81.6;
const U0 = 85.8;
const V0 = 90.0, RAVI_IN = 92.0;
const W0 = 94.8, BACK = 97.0, GIVE = 98.0, HUG = 98.6;
const X0 = 99.6;
const Y0 = 103.8;
const Z0 = 108.0, KISS = 109.4, ZCUT = 110.0, GASP = 110.6;
const AA0 = 112.2, CARD = 116.4, END = 120.0;
const T = track(END);

seed(134);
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

const SHANVI = 225, RAVI = 130, SAAS = 175, AUNTY = 215, DRAU = 195, BHIMA = 85, KID = 330, UNCLE = 115;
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
const mwah = (amp = 1) => mixb(noise(.08, { hp: 1200, lp: 6000, e: env.pluck(40), amp }), voice([[.06, .18, 1.4, .6]], SHANVI, { amp: amp * .6, rise: .4 }));

// ================= A · the hook (0–3.4) and B · the vlog =================
HOUSE(0, E0 + .3);
T.at(.1, talk(3.0, SHANVI, { gap: .14, br: .8, amp: 1.0 }), .13, -.2);   // "hi everyone!"
T.at(.3, ding(.8), .05, .4);   // the ring light on
T.at(B0 - .2, swish(.6), .05, 0);
T.at(B0 + .05, mixb(tap(1), plink(2600, .5)), .07, .3);   // REC
T.at(B0 + .2, talk(SAAS_IN - B0 - .3, SHANVI, { gap: .14, br: .85, amp: 1.05 }), .14, 0);
T.at(SAAS_IN - .1, mixb(creak(.8, .4), whoosh(.3, 1500, 400, .5)), .08, .5);   // the curtain swept aside
T.at(SAAS_IN + .05, stomp(1), .14, .4);
T.at(SAAS_IN + .45, gasp(SHANVI, .9), .1, -.1);
// ================= C · the saas =================
T.at(C0 - .2, swish(.6), .05, 0);
T.at(C0 + .2, talk(2.0, SAAS, { gap: .13, br: .7, amp: 1.2, growl: .3 }), .16, .2);
T.at(C0 + 2.4, mixb(stomp(.9), scratch(.6)), .12, .2);   // STOP HER
T.at(C0 + 2.5, talk(1.2, SAAS, { gap: .12, br: .85, amp: 1.25, growl: .4 }), .17, .2);
// ================= D · Ravi =================
T.at(D0 + .2, talk(2.0, RAVI, { gap: .17, br: .45, amp: .95, shake: .4 }), .14, 0);
T.at(D0 + .5, mixb(click(.4), tone(.05, 3000, { e: env.pluck(70), amp: .2 })), .04, .3);   // the steel cup
T.at(E0 - .7, mixb(scratch(.9), boing(.4, 260)), .08, 0);   // cut off
// ================= E · "I said NO!" =================
T.at(E0 + .05, stomp(1.2), .16, -.3);
T.at(E0 + .1, talk(2.4, SAAS, { gap: .12, br: .8, amp: 1.3, growl: .5 }), .17, -.3);
T.at(E0 + 1.2, cooker(.8), .03, -.8);   // a pressure cooker whistles from the kitchen
T.at(E0 + 2.8, gulp(.6), .05, .1);   // Ravi gulps
T.at(E0 + 3.2, sigh(SHANVI, .7), .07, .4);
T.at(E0 + 1.6, giggle(KID, .4), .03, -.6);
// ================= F · the aunties =================
STREET(F0, G0, .8);
T.at(F0 - .2, swish(.6), .05, 0);
T.at(F0 + .2, talk(1.9, AUNTY, { gap: .12, br: .75, amp: 1.0 }), .14, -.2);
T.at(F2, talk(1.0, AUNTY * .9, { gap: .11, br: .8, amp: 1.0 }), .14, .2);
T.at(F2 + .2, auntyLaugh(AUNTY, 1, 10), .14, -.3);
T.at(F2 + .3, auntyLaugh(AUNTY * .85, 1, 10), .13, .3);
T.at(PAN, whoosh(1.0, 2000, 500, .6), .05, 0);
T.at(PAN + 1.0, mixb(plink(880, .4), sigh(SHANVI, .6)), .07, 0);
// ================= G · the flyer =================
HOUSE(G0, H0, .7);
T.at(G0 + .2, mixb(step(.6), place(.6, [[.35, step(.6)]])), .06, .5);
T.at(G0 + .6, paper(.7), .07, .4);
T.at(SNATCH, mixb(whoosh(.25, 800, 3500, .9), paper(1)), .12, 0);
T.at(SNATCH + .1, talk(1.6, SHANVI, { gap: .15, br: .6, shake: .8, amp: 1 }), .14, -.2);
T.at(SNATCH + .1, gasp(RAVI * 1.5, .5), .06, .4);
// ================= H · the chulha =================
T.at(H0, fire(I0 - H0 + 1, .5, .6), .06, .2);
T.at(H0 + .3, crackle(3, .6), .04, .2);
crickets(H0, X0, .5);
T.at(H0 + 1.4, sob(SHANVI, .5), .06, -.2);
T.at(SURGE - .5, mixb(whoosh(.6, 300, 2000, .6), paper(.4)), .06, .2);
T.at(SURGE, surge(1), .16, .2);
T.at(SURGE + .1, gasp(SHANVI, 1), .1, -.2);
// ================= I · DRAUPADI =================
T.at(BALL, mixb(fire(1.0, 1, 1.4), shimmer(1.0, [784, 988, 1175, 1568], .7, .1), whoosh(.8, 300, 4000, .9)), .12, .2);
T.at(BALL + .3, paper(.5), .05, -.3);   // the flyer drops
T.at(FLASH, hit(1, [50, 57, 62, 66, 69]), .3, 0);
T.at(FLASH + .1, gasp(SHANVI, 1), .12, -.3);
T.at(FLASH + .3, mixb(temple(note(62), .9, 3.5), chord([62, 66, 69, 74], 2.5, .6)), .08, 0);
T.at(NAME, mixb(drum(48, 1, 1.2), conch(2.2, 233, .6)), .12, 0);
T.at(FLASH + .5, drone(L0 - FLASH + 1, 98, .6), .03, 0);   // a warm hum of the fire while she's here
T.at(FLASH + .5, fire(L0 - FLASH + 1, .4, .5), .04, .3);
// ================= J, K, L · the talk =================
T.at(J0 + .3, talk(2.9, DRAU, { gap: .22, br: .35, amp: 1 }), .14, 0);
T.at(K0 + .2, talk(3.4, SHANVI, { gap: .15, br: .55, shake: .8, amp: 1 }), .14, 0);
T.at(K0 + 3.6, sob(SHANVI, .4), .05, 0);
T.at(L0 + .2, talk(3.4, DRAU, { gap: .22, br: .38, amp: 1 }), .14, .2);
T.at(L0 + 3.4, mixb(plink(1568, .6), plink(2093, .5)), .06, .2);
T.at(M0 - .6, mixb(ghostWhoosh(1.0, 1), sparkle(1.0, .7)), .1, 0);   // into the memory
T.at(M0 - .3, tanpura(T0 - M0 + .6, 50, .7, 2.0, 1.4), .07, 0);
// ================= M · born from a yagna; the five =================
T.at(M0, fire(N0 - M0, .8, .8), .06, 0);
for (let t = M0 + .3; t < N0 - .3; t += 1.1) T.at(t, om(1.0, 110, .4), .03, 0);   // the chant at the yagna
T.at(M0 + .4, mixb(shimmer(1.6, [587, 740, 880, 1175], .6, .1), whoosh(1.4, 200, 2500, .6)), .08, 0);
T.at(M0 + 1.7, temple(note(69), .6, 3), .05, 0);
T.at(FIVE, place(2, Array.from({ length: 10 }, (_, i) => [i * .16, step(.5)])), .07, 0);
T.at(FIVE + .4, mixb(conch(1.8, 262, .5), chord([62, 69, 74, 78], 2, .4)), .07, 0);
// ================= N · the dice =================
T.at(N0, babble(O0 - N0, .5, 26, 110, 220, .2), .035, 0);
T.at(ROLL1 - .2, rattle(1), .1, .3);
T.at(ROLL1 + .7, clackDice(1), .14, 0);
T.at(ROLL1 + .8, ooh(.8), .05, 0);
T.at(ROLL2 - .2, rattle(1), .1, .3);
T.at(ROLL2 + .7, clackDice(1.1), .15, 0);
T.at(ROLL2 + .8, mixb(drum(42, 1, 1.4), thud(.8)), .14, 0);
T.at(ROLL2 + .9, gaspCrowd(.9), .07, 0);
T.at(ROLL1 + 1.2, voice([[0, .5, 1, .3], [.6, .4, .9, .3]], 140, { amp: .7, fall: .3 }), .06, .4);   // Shakuni's chuckle
// ================= O · the sabha =================
T.at(O0, babble(P0 - O0, .4, 20, 110, 220, .2), .03, 0);
T.at(O0 + .2, clothRun(P0 - O0 - .2, 1), .07, .3);
for (let t = O0 + .4; t < P0; t += .6) T.at(t, whoosh(.3, 600, 2400, .5), .04, .4);   // pull, pull
T.at(O0 + .5, voice([[0, .6, 1, .4]], 150, { amp: .7, growl: .8 }), .06, .4);   // Dushasana's laugh
T.at(KRISHNA - .2, mixb(shimmer(2.0, [1047, 1319, 1568, 2093], .7, .1), sparkle(2.0, .8)), .1, -.4);
[74, 76, 79, 81, 79].forEach((m, i) => T.at(KRISHNA + .1 + i * .5, flute(m, .6, .9), .05, -.4));
T.at(KRISHNA + .3, chord([62, 66, 69, 74], 3, .5), .06, -.2);
T.at(P0 - 1.2, mixb(gasp(150, .7), gaspCrowd(.6)), .06, .4);
// ================= P · bound; Bhima's vow =================
T.at(P0 + .2, mixb(heart(.8), drum(40, .5, 1)), .07, 0);
T.at(P0 + .9, heart(.8), .07, 0);
T.at(RISE - .3, whoosh(.4, 300, 1800, .8), .07, 0);
T.at(RISE + .1, mixb(stomp(1.2), clang(300, .5)), .14, 0);
T.at(RISE + .4, roar(1.6, BHIMA, 6, 1), .14, 0);
T.at(RISE + .5, hit(.7, [45, 52, 57, 60]), .14, 0);
// ================= Q · exile; war =================
breeze(Q0, WAR, .8);
for (let t = Q0 + .1; t < WAR; t += .38) T.at(t, step(.5), .045, -.2);
T.at(Q0 + .4, koel(.5), .03, -.6);
T.at(WAR - .2, swish(.6), .05, 0);
T.at(WAR, conch(2.6, 196, 1), .1, -.4);
T.at(WAR + .5, conch(2.4, 233, .9), .09, .4);
T.at(WAR, wind(R0 - WAR, .6, .7), .06, 0);
T.at(WAR + .3, place(1.8, Array.from({ length: 18 }, (_, i) => [i * .1, mixb(drum(50 + rnd() * 6, .6, .3), click(.3))])), .07, 0);   // war drums
T.at(WAR + .8, drum(45, 1, 1), .1, -.3); T.at(WAR + 1.0, drum(45, 1, 1), .1, .3);
// ================= R · the five lamps =================
T.at(R0, drone(S0 - R0, 73, .5), .03, 0);
for (let i = 0; i < 5; i++) { T.at(LAMP0 + i * .5, snuff(.8), .07, -.5 + i * .25); T.at(LAMP0 + i * .5 + .05, musicBox([69, 67, 64, 62, 57][i], .45, 2.2), .07, 0); }
T.at(LAMP0 + 2.6, sob(DRAU, .5), .06, 0);
// ================= S · the vows kept: queen again =================
T.at(S0, cheer(S0 + 1.6 - S0, .5), .05, 0);
T.at(S0 + .1, mixb(conch(2.0, 262, .7), temple(note(69), .7, 3)), .08, 0);
T.at(S0 + .3, sparkle(3.0, .6), .05, 0);
T.at(S0 + .6, chord([62, 66, 69, 74, 78], 3, .6), .07, 0);
for (let t = S0 + .2; t < T0 - .3; t += .5) T.at(t, clang(1200 + rnd() * 300, .2), .02, rnd() - .5);   // temple bells
// ================= T, U, V, W · back in the kitchen =================
T.at(T0 - .3, mixb(ghostWhoosh(.8, 1, 0), sparkle(.6, .5)), .08, 0);
T.at(T0, fire(W0 + 3 - T0, .45, .5), .045, .3);
T.at(T0 + .3, talk(2.9, DRAU, { gap: .22, br: .38 }), .14, .2);
T.at(U0 + .2, talk(3.4, SHANVI, { gap: .17, br: .5, shake: 1.2, amp: .95 }), .14, 0);
T.at(V0 - .3, tanpura(X0 - V0 + .4, 50, .55, 1.4, 1.2), .06, 0);
T.at(V0 + .2, talk(3.8, DRAU, { gap: .22, br: .38 }), .14, .3);
T.at(RAVI_IN - .1, mixb(creak(.6, .5), step(.6)), .07, -.6);
T.at(RAVI_IN + .4, mixb(plink(1568, .6), chime(note(79), .5, 1.6)), .07, -.4);
T.at(W0 + .2, talk(2.0, DRAU, { gap: .22, br: .38 }), .13, .3);
for (let t = W0 + .3; t < W0 + 1.7; t += .36) T.at(t, step(.6), .05, -.4);
T.at(BACK, mixb(whoosh(.8, 4000, 300, .8), fire(.9, 1, 1.2)), .1, .5);
T.at(BACK + .7, mixb(thud(.4), crackle(.6, .8)), .06, .5);   // back into the chulha
T.at(GIVE, paper(.9), .09, -.2);
T.at(HUG, mixb(place(1.2, [[0, plink(1568, .7)], [.18, plink(2093, .6)], [.36, plink(2637, .5)]]), giggle(SHANVI, .6)), .08, 0);
// ================= X · the gym =================
T.at(X0, noise(Y0 - X0, { brown: true, lp: 400, e: env.swell(.3, .3), amp: 1 }), .04, 0);   // the gym's hum
for (let t = X0 + .5; t < Y0 - .2; t += Math.PI * 2 / 3.2) T.at(t, mixb(lift(.8), voice([[0, .25, 1, .4]], SHANVI, { amp: .4, growl: .5 })), .07, -.1);
T.at(X0 + 1.0, talk(.8, RAVI, { gap: .15, br: .6 }), .06, .6);   // "all the best!"
T.at(X0 + .8, mixb(plink(2600, .5), tap(.6)), .05, -.5);   // REC
// ================= Y · 1,000 followers =================
STREET(Y0, Z0, .6);
T.at(Y0 + .1, mixb(whoosh(.3, 500, 2500, .7), plink(2093, .6)), .08, 0);
for (let i = 0; i < 14; i++) T.at(Y0 + .3 + i * .057, mixb(click(.5), tone(.03, 2400 + i * 50, { e: env.pluck(80), amp: .3 })), .05, 0);
T.at(Y0 + 1.1, mixb(chord([67, 71, 74, 79], 2, .7), sparkle(1.2, 1), partyHorn(1)), .1, 0);
T.at(Y0 + 1.3, cheer(2.2, .8), .07, 0);
T.at(Y0 + 1.2, balloonSq(.7), .04, -.6);
T.at(Y0 + 1.6, talk(2.2, RAVI, { gap: .14, br: .75, amp: 1.1 }), .15, -.2);   // "that's my wife!"
T.at(Y0 + 2.6, voice([[0, .5, 1.2, .5]], UNCLE, { amp: .7, rise: .3 }), .07, .3);   // "wah!"
T.at(Y0 + 3.0, giggle(KID, .6), .05, .5);
// ================= Z · the flying kiss =================
STREET(Z0, AA0, .7);
for (let t = Z0 + .1; t < KISS - .5; t += .36) T.at(t, step(.5), .05, 0);
T.at(KISS, mwah(1), .14, 0);
T.at(KISS + .3, mixb(whoosh(.6, 500, 3500, .8), plink(2349, .6)), .08, .2);
T.at(ZCUT, whoosh(.6, 600, 3000, .7), .06, 0);
T.at(GASP, mixb(boing(.6, 300), plink(1568, .6)), .09, 0);
T.at(GASP + .05, gasp(AUNTY, 1), .1, -.3); T.at(GASP + .1, gasp(AUNTY * .85, 1), .1, .3);
// ================= AA · the ask, the card =================
HOUSE(AA0, CARD, .6);
T.at(AA0 + .3, giggle(SHANVI, .5), .05, -.2);
T.at(CARD - .25, swish(.8), .06, 0);
for (let i = 0; i < 7; i++) T.at(CARD + .1 + i * .1, match(.8), .05, -.6 + i * .2);
[.3, .45, .6].forEach((d, i) => T.at(CARD + d, mixb(squeak(500, 1100, .07, .6), click(.4)), .07, [-.3, 0, .3][i]));
T.at(CARD + 1.0, mixb(temple(note(67), .9, 3.2), chord([67, 71, 74, 79], 2, .5)), .08, 0);
T.at(CARD + 1.3, plink(2093, .5), .05, 0);
T.at(CARD + 1.6, mixb(squeak(600, 1300, .08, .7), click(.4)), .07, 0);
birds(CARD, END, .4);

// MUSIC (OG style: only in a few places). A bright pizzicato + celesta groove in D major at 112 BPM from frame 0 under
// the vlog, cut dead on the saas's stomp (6.45); a grumpy low pizzicato for the scolding (7.8–19.2) with a stab on
// STOP and NO; a sad music box under the flyer and the chulha (24–31.6), cut at the surge; the groove back, happy, for
// the payoff (99.6–116.2).
{
  const MB = 60 / 112, BAR = MB * 4;
  const mus = buf(END + 2);
  const celesta = (m, amp = 1, d = 1.1) => bell(note(m), d, { partials: [[1, 1], [2, .28], [3, .07], [4.2, .05]], k: 4.2, amp });
  const pizz = (m, amp = 1) => mixb(tone(.4, note(m), { type: 'tri', e: env.pluck(13), amp }), tone(.3, note(m) * 2, { e: env.pluck(26), amp: amp * .3 }));
  const shaker = (amp = 1) => noise(.07, { hp: 5200, lp: 11000, e: env.pluck(55), amp });
  const snap = (amp = 1) => mixb(noise(.05, { hp: 1500, lp: 6500, e: env.pluck(75), amp }), tone(.03, 1900, { e: env.pluck(90), amp: amp * .35 }));
  const CH = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]];   // D Bm G A
  const PAT = [0, 1, 2, 1, 3, 2, 1, 2];
  const groove = (a, b, lvl = 1) => {
    for (let k = 0; a + k * BAR < b; k++) { const c = CH[k % 4], t0 = a + k * BAR;
      for (let e = 0; e < 8; e++) { const t = t0 + e * MB / 2; if (t >= b) break;
        const p = PAT[e], m = (p === 3 ? c[0] + 12 : c[p]) + 12;
        add(mus, celesta(m, (e % 2 ? .5 : .75) * lvl), t);
        add(mus, shaker((e % 2 ? .9 : .45) * lvl), t);
        if (e === 0 || e === 4) add(mus, pizz(c[0] - 24, lvl), t);
        if (e === 3 || e === 7) add(mus, pizz(c[0] - 12, .6 * lvl), t);
        if (e === 2 || e === 6) add(mus, snap(.8 * lvl), t);
      } }
  };
  [62, 66, 69, 74, 78, 81, 86].forEach((m, i) => add(mus, celesta(m, .7 - i * .05, .9), i * .045));   // a run up at frame 0
  groove(0, SAAS_IN + .05);
  // the scolding: a low, grumpy pizzicato walk (D minor), stabs on STOP and NO
  const GR = [38, 41, 43, 45, 46, 45, 43, 41];
  for (let t = C0 + .1, i = 0; t < F0 - .2; t += MB, i++) add(mus, pizz(GR[i % 8], .9), t);
  for (const s of [C0 + 2.4, E0 + .05]) add(mus, mixb(pizz(26, 1.6), pizz(38, 1.0), celesta(74, .4)), s);
  // the sad music box under the flyer and the chulha, cut at the surge
  const SAD = [74, 69, 66, 69, 74, 72, 69, 66, 67, 71, 74, 71, 69, 66, 62, 64, 66, 69, 66, 62];
  SAD.forEach((m, i) => { const t = G0 + .4 + i * .42; if (t < SURGE - .1) add(mus, celesta(m, i % 4 ? .45 : .65, 1.8), t); });
  for (let i = Math.round((SURGE - .05) * SR); i < Math.round((SURGE + .6) * SR); i++) mus[i] = 0;
  // the payoff: the groove back from the gym to the ask
  groove(X0 + .1, CARD - .2, .9);
  T.at(0, mus, +(process.env.MUSG ?? .22), 0);
}

T.write(process.env.OUTW || 'assets/panchali_sfx.wav');
