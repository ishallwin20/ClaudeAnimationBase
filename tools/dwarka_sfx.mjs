// dwarka_sfx.mjs: the sound of ad 163, Dwarka. Times from the voice and the timeline (dwarka_vo.js, dwarka_tl.js), in step with blender/dwarka.py.
//   1. the score: Lyria take 1 in D minor (assets/dwarka_score_1.mp3, one bar of take 2) re-cut to the beats → assets/dwarka_score_cut.wav
//   2. the SFX → assets/dwarka_sfx.wav      3. the mix (-14 LUFS) → assets/dwarka_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, drone, thud, rumble, torrent } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/dwarka_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/dwarka_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3);

// ---------- 1. the score ----------  [take, from in the take, to, place at, fade in, fade out, gain]   (hits in take 1: 6.0, 12.1, 36.1, 84.1, 90.13, 96.03, 102.1, 108.1, 126.0, 150.1)
const seg_ = (k, hit, at, a, b, fi, fo, g = 1) => [k, hit - (at - a), hit + (b - at), a, fi, fo, g];      // the take's `hit` lands on reel time `at`, heard from a to b
const parts = [
  [1, 5.96, 5.96 + TL.S3 + .4, 0, .005, .5, 1.0],                                                   // the hook's low hit on frame 0, thinning to bells at the door
  seg_(1, 36.1, TL.ROSE - .30, TL.S3, TL.S4 + .35, .5, .5),                                         // the city rises on the big entry
  [2, 36.6, 36.6 + TL.S5 - TL.S4 + .3, TL.S4, .3, .4, .95],                                         // the feather
  seg_(1, 126.0, TL.UNDER, TL.S5, TL.S6 + .35, .5, .45, 1.05),                                      // the wave
  seg_(1, 84.1, TL.S6, TL.S6 - .02, TL.S8 + .1, .01, .12),                                          // the dive: low hits on the dive, the two answers
  seg_(1, 96.03, TL.S8, TL.S8 - .02, TL.S9 + .02, .02, .10),                                        // the satellite, climbing
  seg_(1, 108.1, TL.S9, TL.S9 - .02, TL.S11 + .2, .01, .9, 1.1),                                    // the real temple
  [1, 152.9 - (END - TL.S11), 153.4, TL.S11, .6, .5, 1.15]];                                        // the ask, the card, the last chord
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/dwarka_score_1.mp3', '-i', 'assets/dwarka_score_2.mp3', '-filter_complex',
  [1, 2].map(n => { const k = parts.map((p, i) => [p[0], i]).filter(p => p[0] === n); return `[${n - 1}:a]aresample=48000,asplit=${k.length}${k.map(p => `[i${p[1]}]`).join('')};`; }).join('') + parts.map(([, a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(Math.max(0, at) * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/dwarka_score_cut.wav']);

// ---------- 2. the SFX ----------  (tuned to D minor, the key of the score)
const T = track(END); seed(163);
const templeBell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const surf = (d, amp = 1, f = 1, fi = .3, fo = .5) => noise(d, { lp: t => (900 + 500 * Math.sin(t * 1.9 * f) * Math.sin(t * .83 * f)) * f, hp: 70, brown: false, e: env.swell(fi, fo), amp });
const crash = (amp = 1, d = 2) => mixb(noise(d, { lp: t => 5200 * Math.exp(-t * 1.1) + 500, hp: 160, e: env.pluck(2.0), amp }), noise(d, { lp: 320, hp: 30, brown: true, e: env.pluck(2.2), amp }));
const suck = (d, amp = 1) => noise(d, { lp: t => 3200 - 2500 * t / d, hp: t => 500 - 380 * t / d, e: env.swell(.1, .5), amp });
const bird = (amp = 1) => { const f0 = 1500 + rnd() * 500; return tone(.34, t => f0 * (1 + .25 * Math.sin(t * 9)) * (1 - t * .5), { type: 'tri', e: env.hann(), amp }); };
const bubble = (amp = 1) => { const f = 260 + rnd() * 520; return tone(.08 + rnd() * .06, t => f * (1 + 7 * t), { e: env.hann(), amp }); };
const breath = (amp = 1) => mixb(noise(1.0, { lp: 1500, hp: 320, e: env.swell(.25, .35), amp }));
// 1 the hook: the sea over the towers, a round hole of quiet in it
T.at(0, mixb(boom(1.1, 3), crash(.7, 2.4)), .22, 0); T.at(0, surf(TL.S2, 1, 1.1, .01, .3), .085, 0); T.at(0, rumble(TL.S2, 1), .060, 0); for (let i = 0; i < 5; i++) T.at(.35 + i * .42, crash(.5, 1.1), .045, i % 2 ? .6 : -.6);
T.at(TL.EXCEPT - .35, whoosh(.4, 2600, 260, .9), .08, 0); T.at(TL.ONE - .05, mixb(templeBell(74, .8, 3), templeBell(62, .6), shimmer(1.4, [74, 77, 81, 86].map(note), .5, .07)), .105, 0);
// 2 the wall of water leans in, and lets go
T.at(TL.S2 - .04, whoosh(.3, 500, 2400, .7), .05, 0); T.at(TL.S2, surf(TL.S3 - TL.S2, .8, .7), .060, .4); T.at(TL.STILL - 1.5, mixb(whoosh(1.7, 90, 900, 1), rumble(1.7, 1)), .16, .35); T.at(TL.STILL + .22, mixb(crash(.7, 1.8), boom(.7, 2)), .15, .4); T.at(TL.STILL + .35, suck(1.1, 1), .060, .4); T.at(TL.TODAY - .05, mixb(templeBell(69, .8, 3), templeBell(81, .3, 2)), .085, 0);
// 3 he asks; the water steps back; the city stands up
T.at(TL.S3, surf(TL.STEPPED - TL.S3 + .3, .6, .8, .3, .6), .050, 0); [.3, 1.5].forEach((d, i) => T.at(TL.S3 + d, bird(.8), .016, i ? .6 : -.5)); T.at(TL.STEPPED - .9, suck(1.7, 1), .110, 0); T.at(TL.STEPPED - .2, rumble(TL.S4 - TL.STEPPED + .2, 1), .10, 0);
T.at(TL.ROSE - .32, mixb(boom(1.1, 3), drum(52, 1, .9)), .20, 0); for (let i = 0; i < 14; i++) T.at(TL.ROSE - 1.0 + i * .13, mixb(thud(.6), noise(.12, { lp: 1600, hp: 200, e: env.pluck(18), amp: .6 })), .045, (rnd() * 2 - 1) * .8); T.at(TL.ROSE - .05, mixb(templeBell(62, .9), templeBell(74, .5), shimmer(1.6, [74, 77, 81, 86, 89].map(note), .6, .07)), .080, 0);
// 4 the feather; the sea comes back
T.at(TL.S4, wind(TL.S5 - TL.S4, 2, .4), .035, 0); T.at(TL.S4 + .45, noise(.5, { hp: 1400, lp: 5200, e: env.hann(), amp: 1 }), .022, 0); T.at(TL.LEFT - .05, templeBell(65, .7, 3.4), .070, 0); T.at(TL.BACK - 1.35, surf(2.0, 1, 1.5, .9, .5), .120, 0); T.at(TL.BACK - .05, mixb(crash(.5, 1.4), boom(.6, 1.8)), .11, 0);
// 5 the people; the wave
T.at(TL.S5, surf(TL.S6 - TL.S5, .8, .8), .050, 0); for (let t = TL.S5 + .05; t < TL.S6 - .15; t += .105 + rnd() * .05) T.at(t, mixb(thud(.35), noise(.05, { lp: 1400, hp: 260, e: env.pluck(36), amp: .5 })), .030, rnd() * 1.2 - .6);
T.at(TL.S5 + .2, mixb(rumble(TL.S6 - TL.S5 - .2, 1.1), whoosh(TL.UNDER - TL.S5 - .2, 60, 700, 1)), .15, 0); for (let i = 0; i < 4; i++) T.at(TL.STEP - .5 + i * .62, crash(.6, 1.3), .055 + .02 * i, i % 2 ? .6 : -.6); T.at(TL.UNDER - .04, mixb(crash(1.2, 1.6), boom(1.3, 2.6), drum(44, 1, 1)), .24, 0);
// 6 under the sea: everything goes dull; our own breath, a torch, the count
T.at(TL.S6 - .04, mixb(boom(.8, 2.4), whoosh(.5, 1800, 120, 1)), .16, 0); T.at(TL.S6, drone(TL.S8 - TL.S6, 36.7, 1), .055, 0); T.at(TL.S6, noise(TL.S8 - TL.S6, { lp: 240, hp: 30, brown: true, e: env.swell(.2, .3), amp: 1 }), .070, 0);
[.15, 1.35, 2.55, 3.75, 5.0].forEach(d => { T.at(TL.S6 + d, breath(1), .026, -.1); for (let i = 0; i < 12; i++) T.at(TL.S6 + d + .35 + i * .055 + rnd() * .05, bubble(.8), .034, rnd() * .8 - .6); }); T.at(TL.S6 + .55, click(.8), .060, .2);
T.at(TL.BLOCKS - .05, mixb(thud(1), drum(60, .7, .5)), .12, 0); for (let i = 0; i < 18; i++) { const u = i / 17; T.at(TL.S6B + .25 + (TL.N120 + .30 - TL.S6B) * (1 - Math.sqrt(1 - u * .98)), click(.6), .034, i % 2 ? .3 : -.3); } T.at(TL.N120 + .5, mixb(templeBell(62, .7), drum(56, .9, .6)), .11, 0); T.at(TL.ANCH - .04, mixb(thud(1.1), boom(.5, 1.4)), .11, 0);
// 7 two answers
T.at(TL.KC - .05, templeBell(65, .5, 2.4), .050, 0); T.at(TL.ONEA - .4, rumble(1.5, .8), .070, .2); T.at(TL.YES - .05, mixb(pop(1), templeBell(74, .7, 2.4), shimmer(1.0, [74, 77, 81].map(note), .5, .06)), .105, .2);
T.at(TL.PIVOT, whoosh(.7, 1400, 160, .8), .070, .3); T.at(TL.PIVOT + .3, noise(1.5, { lp: 700, hp: 90, e: env.swell(.3, .5), amp: 1 }), .050, .3); [0, .28, .62].forEach(d => T.at(TL.NO - .5 + d, tone(.22, t => 180 + 60 * Math.sin(t * 40) - 120 * t, { type: 'saw', e: env.hann(), amp: .5 }), .020, -.3)); T.at(TL.NO - .05, mixb(pop(1, .7), drum(60, 1, .5), thud(1)), .14, -.2);
// 8 down from orbit; where they dived; the light
T.at(TL.S8 - .1, whoosh(2.1, 200, 3400, 1), .110, 0); T.at(TL.S8 + 1.85, mixb(boom(.7, 2), thud(.8)), .12, 0); for (let i = 0; i < 12; i++) T.at(TL.TOOK - .4 + i * .06, tone(.05, 1174 * (1 + .06 * (i % 3)), { e: env.pluck(50), amp: .7 }), .022, -.5);
T.at(TL.COULDNT - 1.5, whoosh(1.5, 120, 2600, 1), .070, 0); T.at(TL.COULDNT - .04, mixb(boom(1.1, 3), templeBell(62, 1), templeBell(74, .6), shimmer(1.8, [74, 77, 81, 86, 89, 93].map(note), .7, .06)), .17, 0);
// 9 the real temple: bells, the flag in the wind
T.at(TL.S9 - .03, mixb(boom(1, 3), templeBell(50, 1), templeBell(69, .6)), .17, 0); [1.2, 2.3, 3.5].forEach((d, i) => T.at(TL.S9 + d, templeBell([74, 69, 77][i], .5, 2.6), .040, i % 2 ? .5 : -.5)); T.at(TL.S9C, noise(TL.S10 - TL.S9C, { lp: t => 1400 + 700 * Math.sin(t * 23) * Math.sin(t * 9.1), hp: 180, e: env.swell(.15, .3), amp: 1 }), .040, -.3);
// 10 real water; the tide climbs, and goes back
T.at(TL.S10, surf(TL.S10B - TL.S10, .8, .9, .3, .3), .070, 0); [.5, 1.7, 2.9].forEach((d, i) => T.at(TL.S10 + d, bird(.8), .018, i % 2 ? .6 : -.6)); T.at(TL.CLIMBS - .2, surf(1.6, 1, 1.4, .7, .5), .060, 0);
T.at(TL.S10B, mixb(rumble(TL.GOES - TL.S10B, 1), whoosh(TL.GOES - TL.S10B, 80, 1100, 1)), .15, 0); T.at(TL.GOES - .15, mixb(crash(.8, 1.8), boom(.8, 2)), .16, 0); T.at(TL.GOES + .05, suck(1.1, 1), .090, 0); T.at(TL.GOBACK, templeBell(69, .7, 3), .070, 0);
// 11 sunrise, the ask, the card
T.at(TL.S11, surf(TL.CARD - TL.S11 + .4, .5, .7, .6, .8), .045, 0); [.6, 2.0, 3.6].forEach((d, i) => T.at(TL.S11 + d, bird(.8), .016, i % 2 ? .6 : -.6)); T.at(TL.AYES - .30, pop(.9), .080, 0); T.at(TL.AYES - .04, mixb(drum(90, .6, .3), templeBell(69, .6, 1.8)), .10, 0); T.at(TL.AYES + .9, pop(.9, 1.2), .080, 0);
T.at(TL.AJAI - .05, mixb(templeBell(62, .9), templeBell(74, .8, 3), shimmer(1.5, [74, 77, 81, 86, 89].map(note), .6, .07)), .12, 0); T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .11, 0); for (let k = 0; k < 3; k++) T.at(TL.CARD + .8 + k * .2, pop(.8, 1 + k * .15), .09, (k - 1) * .4);
T.write('assets/dwarka_sfx.wav');

// ---------- 3. the mix ----------  a fixed gain into a limiter, not loudnorm's moving one: the hush at the door and the temple keep their distance
const mix = tail => ['-i', 'assets/dwarka_vo.wav', '-i', 'assets/dwarka_sfx.wav', '-i', 'assets/dwarka_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=2.0[s];[2:a]volume='if(gte(t,${f3(TL.CARD)}),0.58,if(between(t,${f3(TL.S9)},${f3(TL.S10)}),0.78,0.56))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:${D}${tail}[o]`, '-map', '[o]'];
const probe = a => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a, '-f', 'null', '-'], { encoding: 'utf8' }).stderr; return +r.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold[\s\S]*$/)[1]; };
let g = 0; for (let k = 0; k < 3; k++) g += -14 - probe(mix(`,volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=4:release=80:level=false,ebur128`));      // the limiter takes some back: settle in three steps
execFileSync('ffmpeg', ['-y', '-v', 'error', ...mix(`,volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=4:release=80:level=false,aresample=48000`), '-ar', '48000', '-ac', '2', 'assets/dwarka_mix.wav']);
console.log('assets/dwarka_mix.wav', D, 's, gain', g.toFixed(2), 'dB');
