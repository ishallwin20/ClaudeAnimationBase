// vel_sfx.mjs: the sound of "The sea destroyed MURUGAN's temple. TWICE." Times from the voice and the timeline (vel_vo.js, vel_tl.js), in step with blender/vel.py.
//   1. the score: Lyria's second take for ad 163 in D minor (assets/dwarka_score_2.mp3, one bar of take 1) re-cut to the beats → assets/vel_score_cut.wav
//   2. the SFX → assets/vel_sfx.wav      3. the mix (-14 LUFS) → assets/vel_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, drone, thud, rumble } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/vel_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/vel_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3), HIT = TL.TWICE - .42, W1 = TL.BROKEN - .22, W2 = TL.BROKE2 - .02;

// ---------- 1. the score ----------  [take, from in the take, to, place at, fade in, fade out, gain]
const seg_ = (k, hit, at, a, b, fi, fo, g = 1) => [k, hit - (at - a), hit + (b - at), a, fi, fo, g];      // the take's `hit` lands on reel time `at`, heard from a to b
const parts = [
  seg_(2, 75.07, HIT, 0, TL.S2 + .15, .005, .9, 1.05),                       // the wave comes down on the big hit
  seg_(2, 6.05, TL.S2, TL.S2 - .02, TL.S3C + .10, .01, .30, 1.5),            // a low hit on the coast, then it builds while the sea is away; it stops for the lives
  seg_(2, 61.17, TL.WRIT, TL.S4 + .1, TL.S5 + .3, .7, .4, 1.0),              // the writing
  seg_(2, 81.06, TL.FOREVER, TL.S5, TL.S6, .4, .05, 1.05),                   // the gold, the lamp, FOREVER; cut dead for the empty sand
  seg_(2, 66.07, TL.DUG, TL.DUG - .06, TL.S8 + .1, .01, .25, 1.0),           // the dig: its hits fall on DUG, GRANITE, BRICK
  [1, 80.2, 80.2 + TL.S8B - TL.S8 + .3, TL.S8, .2, .3, 1.7],                 // the layer
  seg_(2, 84.06, W1, TL.S8B - .05, TL.S9 + .1, .05, .35, 1.1),               // broken, built, broken, built
  seg_(2, 96.06, TL.S9B, TL.S9, TL.S10 + .5, .25, .8, 1.1),                  // the real spear
  [2, 108.6, 108.6 + TL.OUT - .24 - TL.S10, TL.S10, .6, .06, .8],                  // the lamp, going out
  seg_(2, 114.05, TL.LIGHT + .34, TL.LIGHT + .30, END - 2.82, .02, .15, 1.1),   // lit again
  seg_(2, 150.0, END - 2.9, END - 2.95, END, .03, .5, 1.1)];                 // the last chord
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/dwarka_score_1.mp3', '-i', 'assets/dwarka_score_2.mp3', '-filter_complex',
  [1, 2].map(n => { const k = parts.map((p, i) => [p[0], i]).filter(p => p[0] === n); return `[${n - 1}:a]aresample=48000,asplit=${k.length}${k.map(p => `[i${p[1]}]`).join('')};`; }).join('') + parts.map(([, a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(Math.max(0, at) * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/vel_score_cut.wav']);

// ---------- 2. the SFX ----------  (tuned to D minor, the key of the score)
const T = track(END); seed(164);
const templeBell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const surf = (d, amp = 1, f = 1, fi = .3, fo = .5) => noise(d, { lp: t => (900 + 500 * Math.sin(t * 1.9 * f) * Math.sin(t * .83 * f)) * f, hp: 70, brown: false, e: env.swell(fi, fo), amp });
const crash = (amp = 1, d = 2) => mixb(noise(d, { lp: t => 5200 * Math.exp(-t * 1.1) + 500, hp: 160, e: env.pluck(2.0), amp }), noise(d, { lp: 320, hp: 30, brown: true, e: env.pluck(2.2), amp }));
const suck = (d, amp = 1) => noise(d, { lp: t => 3200 - 2500 * t / d, hp: t => 500 - 380 * t / d, e: env.swell(.1, .5), amp });
const bird = (amp = 1) => { const f0 = 1500 + rnd() * 500; return tone(.34, t => f0 * (1 + .25 * Math.sin(t * 9)) * (1 - t * .5), { type: 'tri', e: env.hann(), amp }); };
const stone = (amp = 1) => mixb(thud(amp), noise(.14, { lp: 1500 + rnd() * 900, hp: 180, e: env.pluck(16), amp: amp * .7 }));
const sand = (d, amp = 1) => noise(d, { lp: 6200, hp: 1300, e: env.swell(.2, .5), amp });
const coin = (amp = 1) => { const f = 3400 + rnd() * 2600; return mixb(tone(.10, f, { e: env.pluck(34), amp: amp * .6 }), tone(.07, f * 1.51, { e: env.pluck(48), amp: amp * .4 })); };
const rubble = (at, n, d, amp, way = -1) => { for (let i = 0; i < n; i++) { const u = Math.pow(rnd(), 1.4); T.at(at + u * d, stone(.5 + rnd() * .5), amp * (1 - .6 * u), way * u * .7 + (rnd() - .5) * .5); } };
const rise = (a, b, n, amp) => { for (let i = 0; i < n; i++) T.at(a + (b - a) * i / (n - 1), stone(.4 + .3 * rnd()), amp, (rnd() - .5) * 1.2); };
const lit = (at, amp = 1) => T.at(at, mixb(noise(.35, { lp: 2600, hp: 300, e: env.swell(.05, .25), amp: .7 }), tone(.3, t => 180 + 260 * t, { e: env.hann(), amp: .25 })), .060 * amp, 0);
const breaker = (at, g) => { T.at(at - .75, mixb(whoosh(.85, 70, 1100, 1), rumble(.85, 1)), .16 * g, .55); T.at(at - .03, mixb(crash(1.1, 1.7), boom(1.2, 2.4), drum(46, 1, .9)), .22 * g, .1); rubble(at + .05, 16, .75, .055 * g); T.at(at + .65, suck(.8, 1), .055 * g, -.4); };
// 1 the wave stands behind the lit temple, and comes down
T.at(0, mixb(rumble(HIT + .4, 1.2), whoosh(HIT + .1, 60, 900, 1)), .17, 0); T.at(0, surf(TL.S1B, 1, 1.1, .01, .3), .070, 0); T.at(0, templeBell(62, .6, 3), .075, 0); T.at(HIT - .02, mixb(crash(1.3, 1.6), boom(1.3, 2.6), drum(44, 1, 1)), .26, 0); rubble(HIT + .06, 18, .8, .055, 1);
T.at(TL.S1B - .05, suck(1.5, 1), .10, 0); T.at(TL.S1B, surf(TL.S2 - TL.S1B, .6, .7, .1, .4), .050, 0); T.at(TL.GAVE - .02, mixb(templeBell(69, .8, 3), shimmer(1.3, [74, 77, 81].map(note), .5, .06)), .080, 0);
// 2 down to the coast; the sea goes out
T.at(TL.S2 - .1, whoosh(1.7, 200, 3200, 1), .10, 0); T.at(TL.S2 + 1.12, mixb(pop(1), templeBell(74, .5, 2)), .085, 0); T.at(TL.S2B, surf(1.6, .8, 1, .1, .8), .055, 0); [.4, 1.3].forEach((d, i) => T.at(TL.S2B + d, bird(.8), .018, i ? .6 : -.5)); T.at(TL.S2B + .5, suck(2.6, 1), .125, 0); T.at(TL.BACK - .1, rumble(TL.S3 - TL.BACK + .3, .9), .085, 0);
// 3 the bare seabed: almost nothing; then the horizon
T.at(TL.S3, wind(TL.WATER - TL.S3, 2, .4), .040, 0); [.6, 1.7, 2.4].forEach((d, i) => T.at(TL.S3 + d, noise(.16, { lp: 900, hp: 120, e: env.pluck(14), amp: .7 }), .030, [-.4, .3, -.2][i])); T.at(TL.ROCKS - .05, mixb(thud(1), drum(58, .6, .5)), .11, 0); T.at(TL.WATER - .15, mixb(rumble(TL.S3C - TL.WATER + .2, 1.3), whoosh(TL.S3C - TL.WATER + .1, 50, 620, 1)), .19, 0);
// 3c for the lives: no crash, one bell, still water
T.at(TL.S3C, noise(TL.S4 - TL.S3C + .2, { lp: 260, hp: 40, brown: true, e: env.swell(.3, .5), amp: 1 }), .040, 0); T.at(TL.THOU - .02, templeBell(50, 1, 4.5), .15, 0);
// 4 the sand slides off; the letters
T.at(TL.S4, surf(2.4, .7, .8, .2, 1.2), .055, 0); T.at(TL.S4 + .2, sand(TL.DRAG + 1.1 - TL.S4, 1), .050, .1); T.at(TL.DRAG - .1, mixb(sand(1.0, 1), rumble(1.0, .7)), .060, -.1); T.at(TL.WRIT - .5, whoosh(.6, 300, 2600, .8), .055, -.2); for (let i = 0; i < 10; i++) T.at(TL.WRIT - .42 + i * .085, mixb(click(.6), tone(.25, note([62, 65, 69, 74, 77][i % 5]), { e: env.pluck(9), amp: .3 })), .040, -.4 + i * .08); T.at(TL.WRIT - .03, mixb(templeBell(62, .9), shimmer(1.6, [74, 77, 81, 86].map(note), .6, .07)), .10, 0);
// 5 gold; a flame; the temple at night
for (let i = 0; i < 60; i++) T.at(TL.S5 + .45 + (TL.GOLD + .55 - TL.S5) * Math.pow(rnd(), .85), coin(.7), .026, (rnd() - .5) * .7); [0, .05, .10, .15, .20].forEach((d, i) => lit(TL.LAMP - .06 + d, .9 - i * .1)); T.at(TL.LAMP - .02, templeBell(74, .5, 2.6), .055, 0); T.at(TL.FOREVER - .7, whoosh(.8, 200, 1800, .8), .060, 0); T.at(TL.FOREVER - .03, mixb(templeBell(50, 1, 3), templeBell(62, .8, 3), templeBell(69, .5, 3)), .13, 0);
// 6 only sand
T.at(TL.S6, wind(TL.S7 - TL.S6 + .3, 3, .5), .10, 0); T.at(TL.S6 + .1, sand(TL.S7 - TL.S6, .8), .026, .3); T.at(TL.SANDW + .1, noise(.5, { hp: 1800, lp: 6000, e: env.hann(), amp: 1 }), .020, -.3);
// 7 down through the ground
T.at(TL.DUG - .04, mixb(boom(.9, 2), stone(1)), .16, 0); T.at(TL.DUG - .2, mixb(sand(TL.GRAN - TL.DUG + .3, 1), rumble(TL.GRAN - TL.DUG + .3, .9)), .085, 0); T.at(TL.GRAN - .04, mixb(stone(1.2), boom(.7, 1.8)), .15, 0); T.at(TL.UNDER - .1, mixb(sand(.7, 1), rumble(.7, .9)), .085, 0); T.at(TL.BRICK - .03, mixb(stone(1.2), boom(.9, 2)), .16, 0); rubble(TL.BRICK, 7, .5, .030, 1); T.at(TL.S7P - .02, mixb(whoosh(.3, 500, 2400, .6), click(.8)), .055, 0);
// 8 the layer; the history, with its two seas
T.at(TL.S8, wind(TL.S8B - TL.S8, 2, .3), .035, 0); T.at(TL.SEAS - .06, mixb(surf(1.2, 1, 1.3, .1, .8), templeBell(69, .5, 2)), .085, 0);
breaker(W1, 1); rise(TL.BUILT - .22, TL.TOP, 13, .046); T.at(TL.TOP - .02, mixb(templeBell(74, .7, 2), stone(1)), .080, 0); breaker(W2, 1.05); rise(TL.BUILT2 - .28, TL.AGAIN + .15, 9, .050); T.at(TL.AGAIN + .02, mixb(templeBell(62, .9, 2.6), templeBell(74, .6, 2.4), stone(1)), .10, 0);
// 9 the real place; the vel
T.at(TL.S9, wind(TL.S10 - TL.S9, 2, .3), .030, 0); [.5, 1.3].forEach((d, i) => T.at(TL.S9 + d, bird(.7), .014, i ? .6 : -.6)); T.at(TL.S9B - .03, mixb(boom(1, 2.6), templeBell(50, 1), templeBell(74, .6), shimmer(1.8, [74, 77, 81, 86, 89].map(note), .6, .07)), .17, 0);
// 10 out; lit; then all of them
T.at(TL.S10, wind(TL.LIGHT + .3 - TL.S10, 2, .3), .030, 0); T.at(TL.OUT - .28, noise(.4, { lp: t => 2600 - 4200 * t, hp: 220, e: env.pluck(9), amp: 1 }), .085, 0); lit(TL.LIGHT + .34, 1.5); T.at(TL.LIGHT + .36, templeBell(74, .7, 3), .080, 0); for (let i = 0; i < 26; i++) { const u = Math.pow(i / 25, .7); T.at(TL.WRITE + .1 + 3.2 * u, tone(.5, note([62, 65, 69, 72, 74, 77, 81, 86][Math.floor(rnd() * 8)] + 12), { e: env.pluck(7), amp: .35 }), .022 + .010 * rnd(), (rnd() * 2 - 1) * (.2 + .7 * u)); if (i % 3 === 0) lit(TL.WRITE + .1 + 3.2 * u, .5); }
T.at(TL.WRITE - .05, pop(.9), .075, 0); T.at(TL.VETRI - .04, mixb(boom(.7, 2.4), templeBell(62, 1), templeBell(74, .8, 3), shimmer(2.0, [74, 77, 81, 86, 89].map(note), .7, .07)), .14, 0); [1.5, 2.8].forEach((d, i) => T.at(TL.VETRI + d, templeBell([69, 62][i], .6, 3), .060, i ? .3 : -.3));
T.write('assets/vel_sfx.wav');

// ---------- 3. the mix ----------  a fixed gain into a limiter, not loudnorm's moving one: the hush for the lives and the empty sand keep their distance
const mix = tail => ['-i', 'assets/vel_vo.wav', '-i', 'assets/vel_sfx.wav', '-i', 'assets/vel_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=2.0[s];[2:a]volume='if(gte(t,${f3(TL.ASK_E)}),0.72,if(between(t,${f3(TL.S9)},${f3(TL.S10)}),0.72,0.58))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:${D}${tail}[o]`, '-map', '[o]'];
const probe = a => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a, '-f', 'null', '-'], { encoding: 'utf8' }).stderr; return +r.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold[\s\S]*$/)[1]; };
let g = 0; for (let k = 0; k < 3; k++) g += -14 - probe(mix(`,volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=4:release=80:level=false,ebur128`));
execFileSync('ffmpeg', ['-y', '-v', 'error', ...mix(`,volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=4:release=80:level=false,aresample=48000`), '-ar', '48000', '-ac', '2', 'assets/vel_mix.wav']);
console.log('assets/vel_mix.wav', D, 's, gain', g.toFixed(2), 'dB');
