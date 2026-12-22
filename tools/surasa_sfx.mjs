// surasa_sfx.mjs: the sound of ad 159 (Surasa). Times from the voice and the timeline, in step with blender/surasa.py.
//   1. the score: Lyria take 2 re-cut to the beats; it STOPS dead at the shrink → assets/surasa_score_cut.wav
//   2. the SFX → assets/surasa_sfx.wav      3. the mix (-14 LUFS) → assets/surasa_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, heart, drone, thud, thunder, roar, splash, torrent, rumble, conch, wingbeat } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/surasa_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/surasa_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3);

// ---------- 1. the score ----------  [from in the take, to, place at, fade in, fade out, gain]
const HIT = TL.NO - .06, STOP = TL.BECAME + .12, Q = TL.S9 - 75;            // the slam on NO; the stop; take second 75 (the swell) lands on the light
const parts = [
  [5.92, 5.92 + TL.S3 + .3, 0, .005, .6, 1], [47.0, 47.0 + HIT - TL.S3 + .1, TL.S3, .4, .12, 1.25],
  [56.95, 56.95 + STOP - HIT, HIT, .005, .06, 1], [70.6, TL.CARD - Q + .3, 70.6 + Q, .5, .5, 1], [99.0 - (END - TL.CARD) - .3, 98.7, TL.CARD, .15, .5, 1]];
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/surasa_score_2.mp3', '-filter_complex',
  `[0:a]aresample=48000,asplit=${parts.length}${parts.map((_, i) => `[i${i}]`).join('')};` + parts.map(([a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/surasa_score_cut.wav']);

// ---------- 2. the SFX ----------
seed(159); const T = track(END);
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const growl = (d, f = 46, amp = 1) => mixb(tone(d, t => f + 9 * Math.sin(t * 23) + 5 * Math.sin(t * 61), { type: 'saw', e: env.swell(.15, .35), amp: amp * .5 }), noise(d, { lp: t => 420 + 260 * Math.sin(t * 27) * Math.sin(t * 7), hp: 40, brown: true, e: env.swell(.12, .35), amp }));
const scream = (d, amp = 1) => mixb(growl(d, 62, amp), noise(d, { lp: 3400, hp: 500, e: env.swell(.06, .5), amp: amp * .5 }), tone(d, t => 310 - 120 * t + 24 * Math.sin(t * 90), { type: 'saw', e: env.swell(.05, .5), amp: amp * .16 }));
const sea = (a, b, amp) => { for (let t = a; t < b; t += 1.7) T.at(t, noise(2.6, { lp: t2 => 700 + 500 * Math.sin(t2 * 1.2), hp: 60, brown: true, e: env.hann(), amp: 1 }), amp, rnd() * 1.2 - .6); };
sea(0, TL.S7, .10); sea(TL.S8, TL.S9, .08); sea(TL.S9, TL.CARD, .05); T.at(0, wind(TL.S7, 3, .5), .05, 0); T.at(TL.S8, wind(TL.S9 - TL.S8, 3, .4), .035, 0);
const bolt = (t, amp, pan) => { T.at(t, noise(.12, { hp: 1800, e: env.pluck(30), amp: 1 }), amp * .8, pan); T.at(t + .05, thunder(2.6), amp, pan); };
[[1.0, .10, -.4], [TL.BOON - .15, .10, .4], [TL.SITA + .1, .07, .2], [TL.N30, .08, -.5], [TL.N60, .08, .4], [TL.N90 + .06, .16, .1], [TL.S5c + .3, .10, .4]].forEach(a => bolt(...a));
// 1 the hook
T.at(0, boom(1, 2), .16, 0); T.at(0, growl(2.7, 44), .13, 0); T.at(.3, whoosh(2.2, 200, 2600, 1), .10, .2); T.at(TL.S2 - .32, mixb(thud(1), whoosh(.4, 900, 120, 1)), .20, 0);
// 2 she rises
T.at(TL.S2, rumble(3), .13, 0); T.at(TL.S2 + .1, splash(1), .12, -.3); T.at(TL.S2 + .5, splash(1), .10, .4); T.at(TL.S2 + .2, growl(2.4, 38), .13, 0);
[TL.S2b + .1, TL.S2b + .95, TL.S2b + 1.75].forEach(t => T.at(t, heart(1), .20, 0)); T.at(TL.MOUTH - .3, growl(.9, 52), .20, 0); T.at(TL.MOUTH - .02, boom(.8, 1.2), .12, 0);
// 3 his word
T.at(TL.S3b, growl(2.0, 34), .09, -.5); T.at(TL.PROM, bell(note(62), 2, { amp: .5 }), .05, 0);
// 4 NO
T.at(TL.S4, growl(1.2, 40), .10, 0); T.at(TL.NO - .16, scream(1.0), .24, 0); T.at(TL.NO, boom(1.2, 1.6), .20, 0); T.at(TL.S5 - .18, thud(1), .18, 0);
// 5 the duel: he lands low and warm, she answers with a snarl
[[TL.N10, 0], [TL.N30, 1], [TL.N50, 2], [TL.N70, 3]].forEach(([t, i]) => { T.at(t - .12, whoosh(.4, 160, 900 + 500 * i, 1), .12, -.4); T.at(t, mixb(boom(.7 + .15 * i, 1.4), drum(70 - 6 * i, 1, .5)), .20, -.35); });
[[TL.N20, 0], [TL.N40, 1], [TL.N60, 2], [TL.N80, 3]].forEach(([t, i]) => { T.at(t - .10, growl(.8, 58 - 5 * i), .17 + .02 * i, .45); T.at(t, thud(1), .15, .35); });
T.at(TL.N90 - .1, mixb(boom(1.3, 2.4), drum(48, 1, .8)), .26, 0); T.at(TL.N90 + .1, conch(1.4), .07, -.2); T.at(TL.S5c, scream(1.3), .15, 0);
// 6 the shrink: sucked out of the world, then nothing
T.at(TL.BECAME + .02, whoosh(.62, 3800, 120, 1), .22, 0); T.at(TL.BECAME + .08, tone(.55, t => 900 - 1450 * t, { e: env.hann(), amp: 1 }), .06, 0); T.at(TL.BECAME + .64, bell(note(98), 1.8, { amp: .6 }), .07, 0); T.at(TL.THUMB, bell(note(93), 1.6, { amp: .6 }), .06, 0);
// 7 in and out
T.at(TL.S7, drone(TL.S8 - TL.S7, 38, 1), .10, 0); [TL.S7 + .15, TL.S7 + .95].forEach(t => T.at(t, heart(1), .20, 0)); T.at(TL.IN - .05, whoosh(.5, 500, 4200, 1), .15, 0); T.at((TL.IN + TL.OUT) / 2 - .1, whoosh(.5, 3000, 700, 1), .09, -.6); T.at(TL.OUT - .12, whoosh(.45, 900, 5200, 1), .17, .1);
T.at(TL.OUT + .30, mixb(thud(1.2), boom(1, 1.2), noise(.12, { hp: 1400, lp: 6000, e: env.pluck(26), amp: .8 })), .30, 0);
// 8 kept
T.at(TL.S8 + .1, growl(2.2, 36), .08, 0); T.at(TL.S8 + 2.4, growl(1.6, 32), .06, 0); T.at(TL.KEPT, bell(note(74), 2, { amp: .6 }), .05, 0);
// 9 the light
T.at(TL.S9 - .7, whoosh(.75, 200, 5200, 1), .15, 0); T.at(TL.S9, mixb(boom(.8, 2.6), bell(note(50), 3.5, { amp: .8 })), .14, 0); T.at(TL.S9, shimmer(2.2, [74, 78, 81, 86, 90].map(note), .6, .09), .09, 0); T.at(TL.GODD, conch(2.0), .06, .2); T.at(TL.TEST, bell(note(62), 2.6, { amp: .7 }), .07, 0);
// 10-11 on; the ask; the card
T.at(TL.S10, whoosh(1.0, 300, 3400, 1), .13, -.2); T.at(TL.SMALL, bell(note(90), 1.4, { amp: .5 }), .05, .2); T.at(TL.YOU, mixb(drum(80, .8, .4), bell(note(74), 1.2, { amp: .4 })), .10, 0); T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .12, 0);
T.write('assets/surasa_sfx.wav');

// ---------- 3. the mix ----------
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/surasa_vo.wav', '-i', 'assets/surasa_sfx.wav', '-i', 'assets/surasa_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.3,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=1.4[s];[2:a]volume='if(gte(t,${f3(TL.CARD)}),0.95,if(between(t,${f3(TL.S3)},${f3(HIT - .05)}),0.62,0.52))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=380:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/surasa_mix.wav']);
console.log('assets/surasa_mix.wav', D, 's');
