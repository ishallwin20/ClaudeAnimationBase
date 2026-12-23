// onehand_sfx.mjs: the sound of ad 162, the one-hand salute. Times from the voice and the timeline (onehand_vo.js, onehand_tl.js), in step
// with blender/onehand.py.
//   1. the score: two Lyria takes in D minor (assets/onehand_score_1/2.mp3) re-cut to the beats → assets/onehand_score_cut.wav
//   2. the SFX → assets/onehand_sfx.wav      3. the mix (-14 LUFS) → assets/onehand_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, heart, drone, thud } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/onehand_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/onehand_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3);

// ---------- 1. the score ----------  [take, from in the take, to, place at, fade in, fade out, gain]
const parts = [
  [1, 0, TL.S3 + .3, 0, .005, .4, 1.0],                                                             // the hook: ticking, suspicious
  [2, 7.6, 7.6 + TL.GONE - TL.S3 + .12, TL.S3, .3, .14, .85],                                       // the lamps; it stops dead on GONE
  [1, 0, TL.S5 - TL.S4 + .3, TL.S4, .05, .5, .9],                                                   // the ticking again: just ride past?
  [1, 16.0, 16.0 + TL.S6 - TL.S5 + .2, TL.S5, .5, .3, .95],                                         // the king of the elephants
  [1, 22.3, 22.3 + TL.LOSING + .1 - TL.S6, TL.S6, .06, .5, 1.05],                                   // the crocodile
  [1, 40.0 - (TL.VISHNU - TL.S7), 40.0 + TL.S9 - TL.VISHNU + .5, TL.S7, .6, .9, 1.0],               // one bansuri, climbing, into the blaze on VISHNU
  [2, 45.0, 45.0 + TL.S10 - TL.S9 + .15, TL.S9, .4, .25, 1.0],                                      // tender: the only hand he had
  [1, 42.6, 42.6 + TL.S11 - TL.S10C + .3, TL.S10C, .05, .5, .8],                                    // both hands: the lamps come back
  [1, 58.25 - (END - TL.S11), 58.25, TL.S11, .3, .35, 1.25]];                                       // the ask, the card, the last chord
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/onehand_score_1.mp3', '-i', 'assets/onehand_score_2.mp3', '-filter_complex',
  [1, 2].map(n => { const k = parts.map((p, i) => [p[0], i]).filter(p => p[0] === n); return `[${n - 1}:a]aresample=48000,asplit=${k.length}${k.map(p => `[i${p[1]}]`).join('')};`; }).join('') + parts.map(([, a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/onehand_score_cut.wav']);

// ---------- 2. the SFX ----------  (tuned to D minor, the key of the score)
const T = track(END); seed(162);
const templeBell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const palms = (amp = 1) => mixb(noise(.10, { lp: 1900, hp: 220, e: env.pluck(34), amp }), thud(amp * .35));
const cloth = (amp = 1, d = .5) => noise(d, { hp: 800, lp: 4600, e: env.hann(), amp });
const cricket = (amp = 1, f = 4300) => mixb(...[0, 1, 2].map(i => tone(.16, () => f, { e: t => t < i * .05 || t > i * .05 + .035 ? 0 : Math.sin(Math.PI * (t - i * .05) / .035), amp })));
const bird = (amp = 1) => { const f0 = 2600 + rnd() * 1400; return tone(.13, t => f0 * (1 - t * 2.2), { e: env.hann(), amp }); };
const flame = (d, amp = 1) => noise(d, { lp: t => 520 + 260 * Math.sin(t * 31) * Math.sin(t * 13), hp: 90, brown: true, e: env.swell(.1, .2), amp });
// a two-stroke scooter: soft putts at `r(t)` a second
const engine = (d, r, amp = 1, fi = .15, fo = .25) => { let ph = 0, last = 0; const g = t => { ph += r(t) * Math.max(0, t - last); last = t; const u = ph % 1; return Math.exp(-u * 4.5) * Math.min(1, t / fi) * Math.min(1, Math.max(0, d - t) / fo); };
  return noise(d, { lp: 460, hp: 55, brown: true, e: g, amp }); };
const splash = (amp = 1, d = 1.2) => mixb(noise(d, { lp: t => 5200 - 3600 * t / d, hp: 260, e: env.pluck(3.6), amp }), noise(d, { lp: 420, hp: 40, brown: true, e: env.pluck(4), amp: amp * .8 }));
const churn = (d, amp = 1, f = 1) => noise(d, { lp: t => 1300 + 800 * Math.sin(t * 9 * f) * Math.sin(t * 5.3 * f), hp: 120, e: env.swell(.08, .15), amp });
const drip = (amp = 1) => { const f = 900 + rnd() * 900; return tone(.09, t => f * (1 + 5 * t), { e: env.pluck(42), amp }); };
const trumpet = (d, f0, amp = 1) => mixb(tone(d, t => f0 * (1 + .55 * Math.sin(Math.PI * Math.min(1, t / d * 1.25))) * (1 + .03 * Math.sin(t * 71) + .02 * Math.sin(t * 113)), { type: 'saw', e: env.swell(.12, .35), amp: amp * .5 }), noise(d, { lp: 2600, hp: 700, e: env.swell(.12, .4), amp: amp * .45 }));
const conch = (d, m, amp = 1) => mixb(...[1, 2, 3, 4].map((h, i) => tone(d, t => note(m) * h * (1 + .012 * Math.exp(-t * 6)) * (1 + .003 * Math.sin(t * 30)), { e: env.swell(.18, .4), amp: amp * [1, .5, .3, .14][i] })));
// 1 the hook: the road, the temple goes by, one hand goes up
T.at(0, mixb(boom(.8), templeBell(62, .5)), .15, 0); T.at(0, engine(TL.S2, () => 21, 1), .085, 0); T.at(0, wind(TL.S3, 3, .5), .030, 0); T.at(.02, cloth(1, .4), .045, .3); T.at(.95, cloth(.8, .5), .035, .2);
T.at(TL.WIPES - .12, whoosh(.55, 2800, 240, .9), .085, 0); T.at(TL.GOOD - .04, templeBell(74, .5, 2.4), .050, -.4); T.at(TL.GOOD + .30, whoosh(1.0, 1600, 120, .8), .055, 0);
// 2 scooter, temple, one hand
T.at(TL.S2 - .04, whoosh(.26, 500, 3000, .7), .055, 0); T.at(TL.S2, engine(TL.S2B - TL.S2, () => 24, 1), .10, 0); T.at(TL.SCOOT - .04, mixb(tone(.16, () => 440, { type: 'saw', e: env.hann(), amp: .4 }), tone(.16, () => 554, { type: 'saw', e: env.hann(), amp: .3 })), .040, .2);
T.at(TL.S2B, engine(TL.S3 - TL.S2B, () => 23, .8), .070, 0); T.at(TL.TEMPLE - .05, templeBell(62, 1), .095, -.3); T.at(TL.ONE1 - .14, cloth(1, .4), .05, 0); T.at(TL.ONE1, mixb(drum(70, 1, .5), boom(.5, 1.4)), .12, 0); T.at(TL.ONE1 + .70, palms(.6), .05, 0);
// 3 a lifetime of lamps goes out, from the horizon in to him
T.at(TL.S3 - .04, whoosh(.5, 2200, 200, .8), .06, 0); T.at(TL.S3, flame(TL.GONE - TL.S3, 1), .040, 0); T.at(TL.S3 + .06, shimmer(1.6, [74, 77, 81, 86, 89].map(note), .6, .09), .045, 0); T.at(TL.VERSE, templeBell(50, .7), .060, 0);
for (let i = 0; i < 46; i++) { const u = i / 45, t = TL.ALL + .30 + (TL.GONE - TL.ALL - .34) * Math.pow(u, .62); T.at(t, noise(.16, { lp: 1500 + 900 * u, hp: 240, e: env.pluck(20), amp: .4 + .6 * u }), .030 + .035 * u, (rnd() * 2 - 1) * (1 - u)); }
T.at(TL.ALL + .2, whoosh(TL.GONE - TL.ALL - .2, 90, 1500, 1), .090, 0); T.at(TL.GONE - .02, mixb(boom(1.1, 3.0), drum(46, 1, 1)), .20, 0);
for (let t = TL.S3B + .1; t < TL.S4 - .2; t += .5 + rnd() * .25) T.at(t, cricket(.6, 4100 + rnd() * 500), .015, rnd() * 1.6 - .8); [0, .62].forEach(d => T.at(TL.S3B + .25 + d, heart(1), .12, 0)); T.at(TL.ONE2 - .02, mixb(boom(.7, 2), templeBell(50, .6)), .12, 0);
// 4 he rides past; from the lamps inside, nobody turns
T.at(TL.S4 - .04, whoosh(.34, 400, 2600, .7), .06, 0); T.at(TL.S4, engine(TL.S4B - TL.S4, () => 25, 1), .10, 0); T.at(TL.NO - .02, mixb(drum(60, 1, .6), boom(.7, 1.6), templeBell(62, .5)), .15, 0);
T.at(TL.S4B, flame(TL.S5 - TL.S4B, 1), .035, 0); T.at(TL.S4B + .2, engine(TL.S5 - TL.S4B - .2, t => 25 - 1.2 * t, .8, .8, .9), .050, -.2); T.at(TL.WARNS - .1, templeBell(69, .6), .055, 0);
// 5 the lake; the king
T.at(TL.S5 - .05, whoosh(.6, 1800, 180, .7), .055, 0); T.at(TL.S5, churn(TL.S6 - TL.S5, .5, .35), .022, 0); for (let t = TL.S5 + .1; t < TL.S6 - .3; t += .22 + rnd() * .35) T.at(t, bird(.7), .018, rnd() * 1.6 - .8);
T.at(TL.GAJ - .10, mixb(boom(.6, 2), thud(.7)), .11, 0); T.at(TL.GAJ + .55, trumpet(1.15, 330, 1), .060, .15); for (let i = 0; i < 16; i++) T.at(TL.GAJ + .9 + i * .10 + rnd() * .06, drip(.8), .022, .2 + rnd() * .5);
// 6 the crocodile; a thousand years; he sinks
const HIT = TL.CROC + .30; T.at(TL.S6, drone(HIT - TL.S6, 38, 1), .05, 0); T.at(HIT - .42, mixb(whoosh(.42, 160, 3400, 1), splash(1, 1.4)), .15, .35); T.at(HIT - .02, mixb(click(1), thud(1.1), noise(.09, { lp: 3400, hp: 500, e: env.pluck(40), amp: 1 }), boom(1, 2.2)), .24, .1); T.at(HIT + .12, trumpet(.95, 420, 1), .085, -.2); T.at(HIT, churn(TL.S6C - HIT, 1), .060, .2);
for (let i = 0; i < 4; i++) { const t = TL.S6B + .05 + i * (TL.S6C - TL.S6B) / 3.5; T.at(t, whoosh(.55, 240, 1900, .9), .060, i % 2 ? .4 : -.4); T.at(t + .12, drum(56, 1, .5), .12, 0); T.at(t + .26, splash(.8, .8), .050, rnd() - .5); }
for (let i = 0; i < 24; i++) T.at(TL.S6B + .1 + i * .093, click(.5), .030, i % 2 ? .3 : -.3); T.at(TL.THOU - .03, mixb(drum(48, 1, .8), templeBell(50, .5)), .13, 0);
T.at(TL.S6C - .02, whoosh(.8, 1500, 90, .9), .075, 0); T.at(TL.S6C, drone(TL.S7 - TL.S6C, 38, 1), .055, 0); T.at(TL.S6C, churn(TL.S7 - TL.S6C, .5, .3), .024, 0); [.18, 1.02].forEach(d => T.at(TL.S6C + d, heart(1), .15, 0)); T.at(TL.LOSING + .02, mixb(boom(.6, 2)), .12, 0);
// 7 the lotus; the trunk goes up
T.at(TL.S7, churn(TL.S8 - TL.S7, .45, .3), .018, 0); T.at(TL.PICKED + .10, mixb(click(.9), noise(.08, { lp: 2600, hp: 500, e: env.pluck(30), amp: .7 })), .080, .1); T.at(TL.LOTUS - .05, templeBell(74, .6, 2.6), .055, .1);
T.at(TL.S7B, noise(2.9, { lp: 5200, hp: 1300, e: env.swell(.15, 1.4), amp: 1 }), .030, 0); for (let i = 0; i < 26; i++) T.at(TL.S7B + .3 + i * .125 + rnd() * .06, drip(.8), .022, rnd() - .5);
T.at(TL.RAISED - .2, whoosh(2.0, 90, 900, .8), .045, 0); T.at(TL.TRUNK - .06, mixb(templeBell(69, .7, 3), shimmer(1.6, [74, 77, 81, 86].map(note), .6, .09)), .065, 0);
// 8 the sky opens
T.at(TL.S8 - .12, whoosh(.65, 90, 2600, 1.1), .12, 0); T.at(TL.S8 + .05, conch(1.9, 50, 1), .090, 0); T.at(TL.VISHNU - .03, mixb(boom(1.3, 3.6), drum(44, 1, 1), templeBell(50, 1), templeBell(74, .5)), .24, 0);
[.0, .53, 1.06, 1.58].forEach(d => T.at(TL.S8 + .10 + d, noise(.42, { lp: 420, hp: 40, brown: true, e: env.hann(), amp: 1 }), .14, 0)); T.at(TL.S8 + .1, tone(TL.S8B - TL.S8 - .1, t => 1174 + 30 * Math.sin(t * 69), { e: env.swell(.3, .3), amp: 1 }), .009, -.4); T.at(TL.HIMSELF - .05, shimmer(1.7, [74, 77, 81, 86, 89, 93].map(note), .7, .08), .075, 0);
T.at(TL.S8B - .04, whoosh(.34, 2400, 300, .7), .055, 0); T.at(TL.DOWN - .06, mixb(splash(.5, .7), templeBell(74, .7, 2.6), thud(.5)), .095, 0); T.at(TL.DOWN + .12, mixb(drip(1), templeBell(81, .4, 2)), .050, .2);
T.at(TL.S8C - .04, whoosh(.4, 300, 2200, .8), .06, 0); T.at(TL.PULLED - .10, mixb(thud(1), palms(1)), .16, 0); T.at(TL.PULLED - .04, splash(1, 1.6), .13, 0); T.at(TL.OUT - .03, mixb(boom(1, 2.8), templeBell(62, 1), templeBell(81, .4)), .19, 0); T.at(TL.OUT + .08, trumpet(.8, 380, .8), .045, -.1);
// 9 the only hand he had; you have two
T.at(TL.S9, churn(TL.S9B - TL.S9, .4, .3), .016, 0); for (let i = 0; i < 12; i++) T.at(TL.S9 + .1 + i * .19, drip(.7), .018, rnd() - .3); for (let t = TL.S9 + .2; t < TL.S10 - .1; t += .24 + rnd() * .35) T.at(t, bird(.7), .018, rnd() * 1.6 - .8); T.at(TL.ONLY - .05, templeBell(69, .7, 2.8), .060, 0);
T.at(TL.S9B - .03, mixb(whoosh(.24, 500, 3600, .7), cloth(.6, .3)), .065, 0); T.at(TL.YOU - .02, templeBell(74, .6, 2), .055, .3); T.at(TL.TWO1 - .34, cloth(1, .4), .050, -.3); T.at(TL.TWO1 - .02, mixb(templeBell(77, .7, 2.2), palms(.6)), .070, -.3);
// 10 stop; ten seconds; both hands
T.at(TL.S10, engine(TL.STOP + .12 - TL.S10, t => Math.max(5, 23 - 17 * t), 1, .05, .12), .11, 0); T.at(TL.STOP - .30, tone(.34, t => 1900 - 900 * t, { e: env.swell(.05, .2), amp: 1 }), .010, .1); T.at(TL.STOP - .02, mixb(thud(1), click(.6), drum(52, 1, .6)), .17, .1);
for (let t = TL.S10B; t < TL.S10C - .1; t += .26 + rnd() * .3) T.at(t, bird(.7), .020, rnd() * 1.6 - .8); T.at(TL.TEN - .03, templeBell(62, .7), .065, 0); T.at(TL.S10B + .05, cloth(1, .6), .045, 0); T.at(TL.S10B + .68, palms(1), .11, 0);
T.at(TL.BOTH - .04, mixb(boom(.9, 2.4), templeBell(62, .9), shimmer(1.8, [74, 77, 81, 86, 89, 93].map(note), .7, .08)), .13, 0); for (let i = 0; i < 30; i++) { const u = i / 29; T.at(TL.BOTH + .02 + u * .92, mixb(noise(.12, { lp: 2800, hp: 500, e: env.pluck(22), amp: .8 }), bell(note([74, 77, 81, 86, 89][i % 5]), .8, { amp: .2 })), .034, (rnd() * 2 - 1) * u); } T.at(TL.BOTH, flame(TL.S11 - TL.BOTH, 1), .040, 0);
// 11 the ask
T.at(TL.S11 - .05, whoosh(.4, 400, 2200, .7), .06, 0); T.at(TL.S11, wind(TL.CARD - TL.S11, 5, .4), .022, 0); for (let t = TL.S11 + .2; t < TL.CARD - .2; t += .34 + rnd() * .4) T.at(t, bird(.7), .016, rnd() * 1.6 - .8); [0, 1].forEach(i => T.at(TL.S11 + .30 + i * .14, pop(.8, .9 + i * .2), .085, i ? .3 : -.3));
T.at(TL.AONE - .04, mixb(drum(90, .6, .3), templeBell(69, .6, 1.8)), .11, -.3); T.at(TL.ATWO - .04, mixb(drum(90, .7, .3), templeBell(74, .8, 2.4)), .13, .3); T.at(TL.ASK_E + .45, pop(.9), .08, 0);
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .12, 0); for (let k = 0; k < 3; k++) T.at(TL.CARD + .8 + k * .2, pop(.8, 1 + k * .15), .10, (k - 1) * .4);
T.write('assets/onehand_sfx.wav');

// ---------- 3. the mix ----------
// a fixed gain into a limiter, not loudnorm's moving one: the hush of the lamps and the blaze of Vishnu keep their distance
const mix = tail => ['-i', 'assets/onehand_vo.wav', '-i', 'assets/onehand_sfx.wav', '-i', 'assets/onehand_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=1.7[s];[2:a]volume='if(gte(t,${f3(TL.CARD)}),0.9,if(between(t,${f3(TL.TRUNK + .4)},${f3(TL.S8B)}),0.95,if(between(t,${f3(TL.S6)},${f3(TL.S6C)}),0.66,0.52)))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:${D}${tail}[o]`, '-map', '[o]'];
const probe = a => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a, '-f', 'null', '-'], { encoding: 'utf8' }).stderr; return +r.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold[\s\S]*$/)[1]; };
let g = 0; for (let k = 0; k < 3; k++) g += -14 - probe(mix(`,volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=4:release=80:level=false,ebur128`));      // the limiter takes some back: settle in three steps
execFileSync('ffmpeg', ['-y', '-v', 'error', ...mix(`,volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=4:release=80:level=false,aresample=48000`), '-ar', '48000', '-ac', '2', 'assets/onehand_mix.wav']);
console.log('assets/onehand_mix.wav', D, 's, gain', g.toFixed(2), 'dB');
