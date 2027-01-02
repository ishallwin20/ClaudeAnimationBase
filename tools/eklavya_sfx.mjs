// eklavya_sfx.mjs: the sound for "He's 30. Tonight, he quits singing." (src/scenes/eklavya.js, ad 170, LESSONS FROM LEGEND
// Ep 8: Eklavya, no voiceover) → assets/eklavya_sfx.wav (then ffmpeg loudnorm → assets/eklavya_mix.wav). Helpers from
// tools/arjun_sfx.mjs (ad 164). Times come from src/scenes/eklavya_tl.js. Dense foley over a bed in every shot; the owner's
// music rule (ad 143): a sad music box in the lows, a tanpura under the legend, a soft flute at the turn. HIS SONG is the
// motif, one wordless take (assets/eklavya_song_3.mp3, tools/eklavya_song.txt): cut off by the buzzer in the hook, small
// through a phone at 11 views, alone at dawn, then with a guitar, and with the whole crowd from CROWD to the last frame.
import { track, tone, noise, bell, mixb, env, whoosh, plink, squeak, click, slide, chime, drum, note, seed, rnd, clamp, thud, crunch, shimmer, fire, crackle, wind, thunder, conch, om, chirp, crinkle, laughter, heart, buzz, drone, splash, roar, clang, SR } from './sfx.mjs';
import { readFileSync } from 'fs';
import { runInNewContext } from 'vm';
import { execFileSync } from 'child_process';

const TL = runInNewContext(readFileSync('src/scenes/eklavya_tl.js', 'utf8') + ';TL', {});
const { A0, BUZZ, B0, SHUT, C0, CRICK, D0, E0, DROP, F0, REVEAL, NAME, G0, H0, PLANT, I0, REFUSE, K0, FOLD, L0, RAIN, NIGHT: NITE, M0, SHOOT, SHUTM, N0, ANS, O0, P0, THUMB, Q0, CUT, R0, AGAIN, LOOSE, S0, T0, U0, V0, DARK, W0, X0, GONE, Y0, LAMP, Z0, DAWN, AA0, GIG, BB0, CROWD, CC0, ASK, CARD, END } = TL;
const T = track(END);

seed(170);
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

// ---- this reel's foley
const CLASS = (a, b, amp = 1) => { tubes(a, b, amp); hum(a, b, .6 * amp); T.at(a, babble(b - a, .4, Math.round((b - a) * 3), 150, 260, .3), .022 * amp, 0); };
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

const PRA = 150, EK = 134, DRO = 88, ARJ = 176, GUARD = 104;

// ---- his song: src seconds [a, b) laid at t, fades in and out; `phone` makes it a small speaker, `far` a low-pass
const SONG = ['FL', 'FR'].map(c => { const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', 'assets/eklavya_song_3.mp3', '-af', `pan=mono|c0=${c}`, '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); });
const song = (t, a, b, g, { fin = .03, fout = .05, phone = false, far = 0 } = {}) => SONG.forEach((S, ch) => { const n = Math.round((b - a) * SR), s0 = Math.round(a * SR); let o = new Float32Array(n); for (let i = 0; i < n; i++) { const q = i / SR; o[i] = (S[s0 + i] || 0) * Math.min(1, q / fin, (b - a - q) / fout); }
  if (phone) { const low = lp(Float32Array.from(o), 500); for (let i = 0; i < n; i++) o[i] -= low[i]; o = lp(o, 3200); } if (far) o = lp(lp(o, far), far); T.at(t, o, g, ch ? .7 : -.7); });
const OFF = CROWD - 25.0;   // the crowd comes in at 25.0 s of the take
const SG = +(process.env.SONGG ?? .5);

// ================= A · he sings; the buzzer =================
T.at(0, noise(B0, { brown: true, lp: 260, e: env.swell(.05, .2), amp: 1 }), .04, 0);
song(0, .8, .8 + BUZZ, SG * 1.0, { fin: .01, fout: .015 });
T.at(BUZZ, mixb(buzz(.75, 98, 92, 1.1), buzz(.75, 147, 139, .7), tone(.75, 196, { type: 'square', e: env.swell(.005, .05), amp: .35 })), .62, 0);
for (let i = 0; i < 3; i++) T.at(BUZZ + .02 + i * .07, thud(.9), .12, -.5 + i * .5);
T.at(BUZZ + .25, feedback(.7, .5), .03, .2); T.at(BUZZ + .8, sigh(PRA, .8), .1, 0);
// ================= B · the queue; the shutter =================
T.at(B0, babble(SHUT - B0, .7, 30, 110, 280, .5), .1, .2); T.at(B0, babble(C0 - B0, .4, 24, 110, 280, .4), .06, .4); traffic(B0, C0, .8);
T.at(B0 - .15, swish(.6), .05, 0); T.at(B0 + .5, keys(.5, .5), .04, .5);
T.at(SHUT - .3, place(.35, Array.from({ length: 9 }, (_, i) => [i * .035, mixb(click(1), clang(600 + i * 30, .25))])), .12, .2);
T.at(SHUT, mixb(thud(1.4), clang(210, .9), drum(40, 1, 1.4), rattle(1)), .42, .2);
T.at(SHUT + .15, gaspCrowd(.9), .09, .2); T.at(SHUT + .3, talk(.7, GUARD, { gap: .16, br: .6, amp: 1.1, growl: .4 }), .14, .5); T.at(SHUT + .9, ooh(.6), .07, .2); T.at(SHUT + 1.1, sigh(PRA, .7), .07, -.3);
// ================= C · sent, sent, sent; a cricket =================
hum(C0, D0, .8); typing(C0, CRICK - .5, 1);
for (let i = 0; i < 5; i++) T.at(C0 + .05 + i * .34, mixb(whoosh(.18, 900, 3600, .6), plink(1319 + i * 120, .5)), .09, -.3 + i * .15);
for (let i = 0; i < 5; i++) T.at(CRICK - .5 + i * .11, mixb(thud(.8), paper(.4)), .13, .3);
T.at(CRICK + .05, drum(40, .7, 1.3), .07, 0);
for (const d of [.25, .7, 1.1]) T.at(CRICK + d, mixb(...[0, .05, .1].map(q => place(.2, [[q, tone(.035, 4400, { e: env.hann(), amp: .8 })]]))), .1, .3);
T.at(CRICK + .3, boing(.25, 300), .035, .5);
// ================= D · the desk =================
tubes(D0, E0, 1.3); hum(D0, E0, 1); tick(D0, E0, 1.2); typing(D0, D0 + 1.1, .9);
T.at(D0 - .15, swish(.5), .04, 0); for (const d of [.7, 1.4, 2.1, 2.85]) T.at(D0 + d, mixb(thud(.6), paper(.5)), .09, .5);
T.at(D0 + 1.4, talk(1.9, PRA, { gap: .22, br: .3, amp: .9, shake: .3 }), .14, 0); T.at(D0 + 2.9, sigh(PRA, .8), .08, 0);
// ================= E–H · under the billboard =================
traffic(E0, I0 - .3, 1.5); crickets(E0, I0 - .3, .7); T.at(E0, tone(I0 - E0 - .4, 120, { e: env.swell(.4, .3), amp: .4 }), .012, .5);   // the hoarding's tube lights
T.at(E0 - .15, swish(.5), .04, 0); for (let t = E0 + .1; t < E0 + 1.35; t += .36) T.at(t, step(.8), .07, -.4);
T.at(E0 + 1.5, mixb(shimmer(1.2, [784, 988, 1175], .5, .09), buzz(.25, 240, 240, .3)), .06, .4);
T.at(DROP, mixb(slideDown(.35), drum(41, .6, 1.2)), .06, -.2); T.at(DROP + .35, sigh(PRA, .9), .09, -.3);
T.at(F0 + .15, talk(.95, EK, { gap: .17, br: .5, amp: 1.1 }), .18, .6); T.at(F0 + .4, gasp(PRA, .9), .1, -.2);
T.at(REVEAL - .05, whoosh(.35, 400, 3000, .9), .09, .3); T.at(REVEAL + .3, mixb(veena(98, 2, .8), drum(43, .8, 1)), .14, .4);
T.at(NAME, mixb(temple(note(60), .8, 3), hit(.6, [48, 55, 60, 64])), .17, .2); T.at(NAME + .15, sparkle(1, .5), .05, .4); birds(NAME, G0, .5);
T.at(NAME, drone(I0 - NAME, 98, .5), .02, 0);
T.at(G0 + .1, talk(.8, PRA, { gap: .16, br: .6, shake: .3 }), .15, -.2); T.at(G0 + 1.05, talk(1.8, PRA, { gap: .17, br: .4, shake: .5 }), .15, -.2); T.at(G0 + 2.95, sigh(PRA, .6), .06, -.2);
T.at(H0 + .1, talk(1.4, EK, { gap: .18, br: .55, amp: 1.1 }), .18, .3); T.at(PLANT - .55, whoosh(.5, 300, 2200, .7), .07, .3);
T.at(PLANT, mixb(stomp(1.3), veena(73, 2, .8), hit(.7, [43, 50, 55, 62])), .27, .2); T.at(PLANT + .25, talk(1.1, EK, { gap: .19, br: .6, amp: 1.15 }), .18, .3);
T.at(I0 - .6, mixb(dreamy(.7, 1), ghostWhoosh(.7, .7)), .1, 0);
// ================= the legend: a tanpura under all of it, gone for the thumb =================
T.at(I0 - .2, tanpura(THUMB - I0 - .2, 48, .75, 1.2, .6), .11, 0); T.at(R0 - .1, tanpura(T0 - R0, 48, .75, 1.0, 1.0), .11, 0);
// I · "No."
birds(I0, K0, .9); T.at(I0, wind(K0 - I0, .5, .5), .04, 0); for (const d of [.5, 1.2, 1.9]) T.at(I0 + d, twang(.5), .035, .7);
T.at(I0 + .3, talk(1.5, EK + 30, { gap: .17, br: .6 }), .15, -.4);
T.at(REFUSE, mixb(drum(40, 1, 1.5), thud(.7)), .17, .1); T.at(REFUSE + .05, talk(.65, DRO, { gap: .3, br: .4, amp: 1.2 }), .2, .2); T.at(REFUSE + .9, sniffS(.5), .05, -.4); T.at(REFUSE + 1.1, auntyLaugh(ARJ, .5, 4), .05, .7);
// K · clay
birds(K0, L0, 1.1); T.at(K0, wind(L0 - K0, .7, .5), .04, 0);
for (let t = K0 + .25; t < K0 + 1.8; t += .21) T.at(t, mixb(noise(.14, { hp: 150, lp: 1300, e: env.hann(), amp: 1 }), thud(.3)), .09, rnd() * .5 - .1);
T.at(FOLD - .3, mixb(slap5(.5), flutter(.3, .3)), .05, .1); T.at(FOLD, mixb(temple(note(67), .9, 3), chord([60, 64, 67, 72], 2, .5)), .12, .1); T.at(FOLD + .2, talk(.5, EK, { gap: .25, br: .3 }), .1, -.3);
// L · sun, rain, night: draw, loose, THAK
const shotS = (t, g = 1) => { T.at(t - .34, creak(.5, .32), .05 * g, -.4); T.at(t, twang(1), .12 * g, -.3); T.at(t + .02, arrowWhiz(.8), .07 * g, .1); T.at(t + .15, mixb(thud(1), click(1), tone(.18, 190, { e: env.pluck(20), amp: .6 })), .2 * g, .5); };
for (const a of [L0, RAIN, NITE]) for (let i = 0; i < 2; i++) if (a + .434 + i * .7 < M0 - .1) shotS(a + .434 + i * .7, i ? .85 : 1);
birds(L0, RAIN, 1.5); T.at(RAIN - .05, thunder(1.5, .7), .12, 0); T.at(RAIN, noise(NITE - RAIN, { hp: 900, lp: 7000, e: env.swell(.05, .1), amp: 1 }), .06, 0); T.at(RAIN, rain(NITE - RAIN, 1), .1, 0);
crickets(NITE, M0, 2); T.at(NITE + .2, owl(.8), .07, .5);
// M · the dog
const bark = (amp = 1) => mixb(voice([[0, .16, 1.5, .9]], 250, { amp, fall: .5, growl: 1 }), noise(.1, { hp: 500, lp: 3500, e: env.pluck(30), amp: amp * .5 }));
birds(M0, N0, .5); for (let t = M0 + .12; t < SHOOT + .1; t += .29) T.at(t, bark(1), .2, .4); T.at(SHOOT + .25, bark(1), .2, .4);
T.at(SHOOT - .7, creak(.7, .6), .05, -.4); for (let i = 0; i < 7; i++) { T.at(SHOOT + i * .025, twang(.8), .09, -.4); T.at(SHOOT + .03 + i * .03, arrowWhiz(.9), .08, -.3 + i * .1); }
T.at(SHUTM, mixb(thud(1), rattle(1), plink(523, .7)), .22, 0);
T.at(SHUTM + .6, mixb(plink(392, .5), place(.5, [[.16, plink(392, .5)], [.32, plink(392, .5)]])), .08, 0);
T.at(SHUTM + 1.2, voice([[0, .4, 1.6, .2]], 330, { amp: .6, shake: .8 }), .08, 0);
// N · "Drona."
T.at(N0 + .02, mixb(gasp(ARJ, 1), place(.4, [[.07, gasp(150, 1)], [.13, gasp(190, .8)]])), .14, 0); birds(N0, O0, .6);
T.at(N0 + .25, talk(1.3, ARJ, { gap: .15, br: .7, amp: 1.05 }), .16, 0); T.at(ANS - .1, swish(.4), .04, 0);
T.at(ANS + .05, talk(.7, EK, { gap: .3, br: .45, amp: 1.1 }), .18, -.1); T.at(ANS + .1, mixb(temple(note(60), .9, 3), chord([60, 67, 72], 2, .4)), .12, .2);
// O · the promise
T.at(O0, wind(P0 - O0, .6, .5), .06, 0); crows(O0, P0, .7); T.at(O0 + .25, talk(1.7, ARJ, { gap: .18, br: .45, shake: .9 }), .15, -.3); T.at(O0 + 2.2, sniffS(.6), .06, -.3);
T.at(O0 + 2.35, sigh(DRO, 1), .1, .3); T.at(O0 + 1.0, drum(41, .7, 1.4), .09, 0);
// P · the fee
T.at(P0, wind(THUMB - P0, .4, .5), .05, 0); birds(P0, THUMB, .5); T.at(P0 + .3, talk(1.3, DRO, { gap: .24, br: .35, amp: 1.1 }), .17, .3);
T.at(THUMB, mixb(hit(.9, [36, 43, 48, 51]), drum(34, 1, 2.2)), .28, 0); T.at(THUMB, drone(Q0 - THUMB, 58, .7), .07, 0);
for (let t = THUMB + .5; t < CUT - .25; t += .62) T.at(t, heart(1), .11, 0);
// Q · he gives it: almost silence
T.at(Q0, wind(CUT - Q0, .3, .4), .035, 0); T.at(Q0 + .35, mixb(clang(1900, .35), noise(.2, { hp: 3000, lp: 9000, e: env.swell(.05, .12), amp: .4 })), .05, .2);
T.at(CUT, mixb(whoosh(.16, 2500, 6000, .9), clang(2400, .25)), .12, 0);
T.at(CUT + .32, mixb(drum(36, .9, 2.4), temple(note(48), .7, 4)), .16, 0); T.at(CUT + .75, sob(DRO + 20, .5), .05, .4); T.at(CUT + .5, wind(R0 - CUT - .5, .8, .4), .05, 0); crows(CUT + .7, R0, .5);
// R · again
T.at(R0, noise(AGAIN - R0, { hp: 900, lp: 7000, e: env.swell(.05, .1), amp: 1 }), .05, 0); T.at(R0, rain(AGAIN - R0, 1), .09, 0);
T.at(R0 + .1, creak(.6, .7), .06, -.4); T.at(R0 + .9, twang(.45), .07, -.3); T.at(R0 + 1.35, mixb(rattle(.8), click(.8)), .1, .1);
T.at(AGAIN - .05, mixb(crunch(.5), creak(.4, .25)), .07, -.3); T.at(AGAIN + .3, creak(.9, .9), .07, -.4); T.at(LOOSE - .6, whoosh(.55, 200, 1800, .5), .05, 0);
shotS(LOOSE, 1.5); T.at(LOOSE + .15, mixb(hit(.8, [48, 55, 60, 64]), sparkle(1, .6)), .2, .3); birds(AGAIN, S0, .8);
// S · a king
T.at(S0 + .05, conch(2.6, 196, 1), .13, -.3); T.at(S0, cheer(T0 - S0 - .2, .9), .11, 0); for (let t = S0 + .1, i = 0; t < T0 - .3; t += .21, i++) if ([1, 0, 1, 1, 0, 1, 1, 0][i % 8]) T.at(t, drum(i % 8 ? 58 : 45, i % 8 ? .6 : 1, .3), .1, -.2);
T.at(S0 + 1.1, mixb(hit(1, [48, 55, 60, 64, 67]), shimmer(1.4, [1047, 1319, 1568, 2093], .5, .08)), .2, .1);
// ================= T–X · back under the billboard =================
traffic(T0, Y0 - .2, 1.4); crickets(T0, Y0 - .2, .8); T.at(T0, tone(DARK - T0, 120, { e: env.swell(.3, .02), amp: .4 }), .014, .5); T.at(T0 - .2, swish(.6), .05, 0);
T.at(T0 + .15, talk(2.6, EK, { gap: .18, br: .55, amp: 1.1 }), .18, .3); T.at(T0 + 1.5, sigh(PRA, .4), .04, -.3);
T.at(U0 + .15, talk(2.9, EK, { gap: .2, br: .5, amp: 1.1 }), .17, .3); T.at(U0 + .9, mixb(noise(1.5, { hp: 250, lp: 1800, e: env.swell(.2, .5), amp: 1 }), sparkle(1.5, .6)), .07, 0); T.at(U0 + 2.1, gasp(PRA, .6), .06, -.3);
T.at(V0 + .1, talk(1.2, EK, { gap: .19, br: .55, amp: 1.1 }), .18, .3);
T.at(DARK, mixb(zap(.3, 1), clang(300, .4)), .16, .4); T.at(DARK + .33, mixb(thud(1), tone(.9, t => 120 * Math.exp(-t * 3), { type: 'saw', e: env.pluck(4), amp: .4 })), .16, .4);
T.at(DARK + .5, mixb(lampClick(1.3), drum(43, .8, 1)), .17, -.3); T.at(DARK + .55, mixb(chord([60, 64, 67, 74], 2.6, .6), sparkle(1.2, .5)), .1, -.2); T.at(DARK + .2, talk(.7, EK, { gap: .2, br: .6, amp: 1.15 }), .17, .3);
T.at(W0 + .1, talk(1.6, PRA, { gap: .18, br: .5, shake: .5 }), .15, -.2);
T.at(X0 + .1, talk(2.4, EK, { gap: .17, br: .65, amp: 1.15 }), .18, .3); T.at(X0 + 1.55, mixb(thud(.4), plink(784, .5)), .1, 0);
T.at(GONE, mixb(shimmer(1.3, [1047, 1319, 1568, 2093], .6, .1), sparkle(1.2, .8), ghostWhoosh(.9, .6, 1)), .12, .3);
// ================= Y · he builds it =================
hum(Y0, Z0, .6); T.at(Y0 - .15, swish(.6), .05, 0); T.at(Y0 + .2, clothRun(.6, 1), .06, 0);
for (let i = 0; i < 3; i++) for (const d of [0, .12]) T.at(Y0 + .35 + i * .6 + d, mixb(thud(.9), click(1)), .15, [-.5, .4, -.4][i]);
T.at(Y0 + 1.4, bulbS(.9), .06, 0); T.at(Y0 + 1.55, mixb(click(1), clang(900, .3)), .09, .2); T.at(Y0 + 2.1, micThump(1), .12, .1);
T.at(LAMP, mixb(lampClick(1.4), chord([60, 64, 67, 72], 2, .5)), .16, .3); T.at(LAMP + .15, feedback(.35, .4), .02, 0);
// ================= Z · 11 views; 6 a.m. =================
hum(Z0, DAWN, .7); T.at(Z0, tap(1), .1, 0); song(Z0 + .05, .8, .8 + DAWN - Z0 - .05, SG * .42, { phone: true }); [0, .3, .6, .9].forEach((d, i) => T.at(Z0 + d, plink(700 + i * 90, .5), .06, .2)); T.at(Z0 + 1.35, plink(330, .5), .06, .2);
T.at(DAWN + .05, koel(1), .08, .6); birds(DAWN, AA0, 1.6); T.at(DAWN, mixb(tone(AA0 - DAWN + .1, 130.8, { type: 'saw', e: env.swell(.25, .2), amp: .3 }), tone(AA0 - DAWN + .1, 196, { type: 'saw', e: env.swell(.3, .2), amp: .2 })), .05, 0);
song(DAWN, 7.35, 7.35 + AA0 - DAWN + .05, SG * 1.15, { fin: .06 });
// ================= AA → the end · the same song, and everyone who joins it =================
song(AA0, AA0 - OFF, GIG - OFF + .03, SG * .7, { fin: .1, far: 1500 }); typing(AA0, GIG, 1); birds(AA0, GIG, .5); hum(AA0, GIG, .6);
song(GIG, GIG - OFF, CROWD - OFF + .02, SG * .85, { fin: .03 }); T.at(GIG, babble(BB0 - GIG, .4, 12, 120, 260, .4), .05, 0); T.at(GIG + .5, claps(1.3, 10, .7), .07, 0); T.at(GIG, tinkle(1.6), .03, .5);
{ let t = BB0 + .1, g = .2; while (t < BB0 + 1.65) { T.at(t, plink(900 + (t - BB0) * 900, .5), .055, .1); t += g; g = Math.max(.035, g * .86); } } T.at(BB0 + 1.5, whoosh(.65, 300, 4500, 1), .1, 0); for (let i = 0; i < 8; i++) T.at(BB0 + .6 + i * .18, plink(1568 + 120 * i, .4), .03, .5);
song(CROWD, 25.0, 25.0 + END - CROWD, SG * 1.0, { fin: .01, fout: .7 });
T.at(CROWD - .03, mixb(drum(38, 1, 1.4), cheer(1.8, 1)), .2, 0); T.at(CROWD + .2, whistle(.8), .05, -.5); T.at(CROWD + 1.1, whistle(.7), .04, .6); T.at(CROWD, cheer(CARD - CROWD, .7), .06, 0);
for (let t = CROWD + .1; t < CARD; t += 60 / 84) T.at(t, claps(.12, 90, .7), .05, rnd() - .5);
T.at(CC0 + 1.4, mixb(temple(note(60), .7, 3), sparkle(1.2, .8)), .09, .5);
T.at(ASK, mixb(plink(2093, .5), chime(note(84), .4, 1.4)), .05, 0);
T.at(CARD - .25, swish(.8), .06, 0); T.at(CARD - .3, cheer(1.6, .9), .09, 0);
for (let i = 0; i < 9; i++) T.at(CARD + .4 + i * .08, match(.8), .035, -.6 + i * .15);
T.at(CARD + 1.7, mixb(plink(2093, .5), plink(2637, .4)), .05, 0);
function tinkle(d) { return place(d, Array.from({ length: 7 }, () => [rnd() * d, plink(2400 + rnd() * 1800, .5)])); }   // cups and spoons

// MUSIC: a sad music box (C minor) in the lows; a celesta groove in C while he builds; a soft bansuri for the clay guru and the turn.
{
  const MB = 60 / 96, BAR = MB * 4, mus = buf(END + 2);
  const celesta = (m, amp = 1, d = 1.1) => bell(note(m), d, { partials: [[1, 1], [2, .28], [3, .07], [4.2, .05]], k: 4.2, amp });
  const pizz = (m, amp = 1) => mixb(tone(.4, note(m), { type: 'tri', e: env.pluck(13), amp }), tone(.3, note(m) * 2, { e: env.pluck(26), amp: amp * .3 }));
  const sad = (a, b, amp = 1) => { const SAD = [72, 67, 63, 67, 72, 70, 67, 63, 65, 68, 72, 68, 67, 63, 60, 62], sb = 60 / 76; for (let i = 0; i * sb * .5 < b - a - .3; i++) add(mus, celesta(SAD[i % 16], (i % 4 ? .45 : .65) * amp, 1.8), a + i * sb * .5); add(mus, drone(b - a, 65.4, .3 * amp), a); };
  sad(BUZZ + .7, B0, .6); sad(C0 + .05, CRICK - .5, .7); sad(D0 + .2, E0 - .1, .9); sad(E0 + .1, F0 - .05, .9); sad(G0 + .1, H0 - .1, .7); sad(O0 + .1, P0 - .1, .6); sad(W0 + .05, X0 - .05, .6);
  const CH = [[36, [60, 64, 67]], [43, [59, 62, 67]], [45, [60, 64, 69]], [41, [60, 65, 69]]], PATN = [0, 1, 2, 1, 3, 2, 1, 2];
  for (let e = 0; Y0 + .05 + e * MB / 2 < LAMP - .1; e++) { const t = Y0 + .05 + e * MB / 2, [bs, c] = CH[Math.floor(e / 4) % 4], k = PATN[e % 8]; add(mus, celesta((k === 3 ? c[0] + 12 : c[k]) + 12, e % 2 ? .5 : .8), t); add(mus, noise(.07, { hp: 5200, lp: 11000, e: env.pluck(55), amp: e % 2 ? .9 : .45 }), t); if (e % 4 === 0) add(mus, pizz(bs, 1), t); }
  T.at(0, mus, .2, 0);
  const phrase = (t0, t1, ph, g = .08) => { let t = t0; for (const [m, d] of ph) { if (t > t1 - .3) break; T.at(t, flute(m, d + .3, .9), g, -.1); t += d; } };
  phrase(K0 + .2, L0 - .1, [[72, .7], [74, .4], [76, .8], [79, 1.3], [76, .6]]); phrase(CUT + .9, R0, [[67, .5], [72, 1.1]], .06);
  phrase(V0 + .2, W0 - .1, [[67, .5], [69, .5], [72, .9], [76, 1.6]], .07); T.at(T0, tanpura(W0 - T0, 48, .5, .8, .8), .05, 0);
  phrase(X0 + .1, Y0 - .1, [[72, .7], [76, .6], [79, 1.1], [76, .5], [74, .5], [72, 1.2]]); T.at(X0, tanpura(Y0 - X0, 48, .5, .8, .6), .05, 0);
}

T.write(process.env.OUTW || 'assets/eklavya_sfx.wav');
