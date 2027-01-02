// chakra_sfx.mjs: the sound of ad 169, the Chakravyuha. Times from the voice and the timeline (chakra_vo.js, chakra_tl.js).
//   1. the score: two Lyria takes re-cut (its drop into silence, then its hit, land on the first ring)
//   2. the SFX → chakra_sfx.wav      3. the mix (-14 LUFS) → assets/chakra_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, drone, thud, conch, roar, clang, om, crackle } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/chakra_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/chakra_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = 81, D = END.toFixed(3), f3 = x => x.toFixed(3), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);

// ---------- 1. the score ----------  [take, from, to, place at, fade in, fade out, gain]
const PEAK = TL.LWHEEL + .28, G0 = TL.THEY - .05, parts = [[1, 0, TL.FOUR + .2, 0, .01, .6, .95], [0, 24.2, 24.2 + G0 - TL.FOUR + .2, TL.FOUR - .1, .5, .3, .95], [1, 86.87 - (TL.HIT - G0), 86.87 + TL.EVEN - TL.HIT + .2, G0, .25, .6, 1],
  [0, 72, 72 + TL.HOW - TL.EVEN + .2, TL.EVEN - .1, .4, .5, .8], [1, 53, 53 + TL.BOWW + .2 - TL.HOW, TL.HOW - .1, .4, .1, 1.5], [0, 80, 80 + PEAK - TL.BOWW - .2, TL.BOWW + .2, .01, .05, 1], [0, 125.4, 130, PEAK, .01, 1.2, 1.5],
  [1, 104.3, 104.3 + TL.CARD - TL.FALLS + .2, TL.FALLS - .1, .8, .6, 2.0], [0, 121.6, 127.4, TL.CARD - .2, .25, .6, .95]];
ff('-i', 'assets/chakra_score_1.mp3', '-i', 'assets/chakra_score_2.mp3', '-filter_complex', [0, 1].map(k => { const n = parts.map((p, i) => p[0] === k ? `[i${i}]` : '').join(''); return `[${k}:a]aresample=48000,asplit=${parts.filter(p => p[0] === k).length}${n}`; }).join(';') + ';' + parts.map(([, a, b, at, fi, fo, g], i) =>
  `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/chakra_score_cut.wav');

// ---------- 2. the SFX ----------
const S = track(END); seed(169);
const tbell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 52 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const hoof = (amp = 1, f = 1) => mixb(tone(.09, t => f * (150 * Math.exp(-t * 22) + 70), { e: env.pluck(34), amp }), noise(.06, { hp: 250, lp: 1500, e: env.pluck(60), amp: amp * .6 }));
const gallop = (a, b, g, pan = 0, team = 4) => { for (let t = a, i = 0; t < b; t += .435, i++) for (let h = 0; h < team; h++) [0, .11, .20].forEach((d, j) => S.at(t + d + h * .027 + rnd() * .012, hoof(.7 + .3 * rnd(), .85 + .3 * rnd()), g * (j === 2 ? 1 : .75) * Math.min(1, (t - a) * 2 + .4) * Math.min(1, (b - t) * 2), pan + (h - 1.5) * .12)); };
const wheels = (d, amp = 1) => mixb(noise(d, { lp: t => 260 + 60 * Math.sin(t * 31), hp: 40, brown: true, e: env.swell(.12, .2), amp }), crackle(d, amp * .16));
const march = (a, b, g, bpm = 126) => { for (let t = a; t < b; t += 60 / bpm) { const k = Math.min(1, (t - a) / .8, (b - t) / .8); S.at(t, noise(.16, { lp: 520, hp: 60, brown: true, e: env.pluck(17), amp: 1 }), g * k, rnd() * .5 - .25); S.at(t + .03, noise(.10, { hp: 2600, lp: 7000, e: env.pluck(30), amp: .35 }), g * .35 * k, rnd() * 1.2 - .6); } };
const host = (d, amp = 1) => mixb(roar(d, 150, 14, amp), noise(d, { hp: 250, lp: 1500, e: env.swell(.25, .5), amp: amp * .5 }));
const steel = (f = 1, amp = 1) => mixb(clang(1450 * f, amp), clang(2310 * f, amp * .6), noise(.12, { hp: 3500, lp: 11000, e: env.pluck(36), amp: amp * .7 }));
const twang = (amp = 1, f = 1) => mixb(tone(.26, t => f * (190 - 40 * t), { type: 'tri', e: env.pluck(16), fm: t => .03 * Math.sin(t * 190), amp }), noise(.05, { hp: 900, lp: 5000, e: env.pluck(60), amp: amp * .6 }));
const arrow = (d = .32, amp = 1) => noise(d, { hp: t => 1800 - 900 * t / d, lp: t => 6500 - 3600 * t / d, e: env.swell(.3, .5), amp });
const crack = (amp = 1) => mixb(noise(.14, { hp: 500, lp: 7000, e: env.pluck(26), amp }), thud(amp * .8), tone(.12, t => 900 * Math.exp(-t * 20) + 120, { e: env.pluck(24), amp: amp * .7 }));
const rush = (t, d = 1, g = .12, pan = 0) => S.at(t - d * .5, mixb(whoosh(d, 160, 3400, 1), wind(d, 4, .6)), g, pan);

// dawn: the conch, the host marching round, one chariot
S.at(0, conch(3.4, 262, 1), .085, -.1); S.at(0, mixb(boom(.9, 3), drum(62, 1, .8)), .20, 0); S.at(0, wind(TL.FOUR, 5, .7), .045, 0); gallop(0, 5, .020, 0, 4); march(0, 13.6, .060, 118); for (const t of [6.0, 8.6, 11.2]) S.at(t, host(1.5, .8), .030, t % 2 - .5);
S.at(TL.WHEEL - .9, whoosh(1.1, 120, 1500, 1), .10, 0); S.at(TL.WHEEL + .05, mixb(boom(1.1, 3), drum(55, 1, 1)), .24, 0); [8.2, 8.7, 9.2, 9.7, 10.2, 10.6, 11.0].forEach((t, i) => S.at(t, mixb(thud(.8), steel(.6, .25)), .085, (i % 2 ? 1 : -1) * .3));
rush(14.3, 2.6, .15); for (let t = 13.4; t < 16.6; t += .31) S.at(t, whoosh(.3, 260, 1500, .8), .05, Math.sin(t * 9) * .7); march(13, 16.4, .085, 132);
// the four names; he waits
[0, 1, 2, 3].forEach(i => S.at(TL.FOURW + i * .22, pop(.7, .9 + i * .1), .07, 0)); [0, 1, 2].forEach(i => S.at(TL.THAT + .15 + i * .22, mixb(whoosh(.25, 3200, 700, .9), thud(.3)), .075, 0)); S.at(TL.ONE, tbell(69, .7, 3), .07, 0); S.at(TL.SIXTEEN - .05, mixb(drum(58, 1, .9), tbell(62, .5, 4)), .15, 0);
S.at(17, wind(6, 2, .8), .05, 0); for (const t of [17.6, 19.0, 21.2]) S.at(t, noise(.5, { hp: 300, lp: 1400, e: env.swell(.2, .5), amp: 1 }), .03, .4); [18.3, 18.5, 20.9, 22.4].forEach(t => S.at(t, hoof(1), .05, -.3));
// go
S.at(TL.THEY, whoosh(.5, 300, 2600, .8), .06, 0); S.at(TL.GO, mixb(drum(70, 1, .7), thud(.7)), .16, 0); S.at(TL.THEY + .2, wheels(TL.HIT - TL.THEY, 1), .13, 0); gallop(TL.THEY + .3, TL.HIT + .7, .062, 0, 4); gallop(TL.HIT - .6, TL.HOLDS, .055, .35, 4); gallop(TL.HIT - .4, TL.HOLDS, .055, -.35, 4); S.at(TL.IN - .2, host(1.3, 1), .07, 0);
S.at(TL.HIT - .5, whoosh(.5, 300, 6000, 1), .14, 0); S.at(TL.HIT, mixb(boom(1.5, 3.4), thud(1.3), crack(1)), .38, 0); for (let i = 0; i < 16; i++) S.at(TL.HIT + rnd() * .8, steel(.6 + rnd() * .9, .8), .050 * (1 - i / 24), rnd() * 1.6 - .8); S.at(TL.HIT + .1, host(2.4, 1), .10, 0);
// the gap shuts: shields, one after another, then him
for (let i = 0; i < 12; i++) S.at(TL.SHUTS - .55 + i * .075, mixb(thud(.7), steel(.5 + .03 * i, .4)), .07 + i * .006, (i % 2 ? 1 : -1) * (.8 - i * .06)); S.at(TL.SHUTS + .38, mixb(boom(1.1, 2.4), thud(1.1)), .28, 0); S.at(TL.JAYA + .05, mixb(drum(48, 1, 1.1), steel(.45, .5)), .18, 0); S.at(TL.JAYA - .1, wind(2, 1, .6), .05, 0);
S.at(TL.BOON, om(3, 73, 1), .10, 0); S.at(TL.SHIVA - .15, mixb(shimmer(2.0, [62, 69, 74, 81, 86, 93].map(note), .7, .05), tbell(50, 1, 5)), .11, 0); S.at(TL.SHIVA, boom(1, 2.6), .20, 0); S.at(TL.ALL - .1, mixb(whoosh(.8, 2200, 120, 1), boom(.9, 1.8)), .18, 0); S.at(TL.ALL, noise(.9, { hp: 120, lp: 900, brown: true, e: env.swell(.05, .7), amp: 1 }), .12, .3);
rush(34.9, 1.2, .11);
// alone: every ring is a blow, and his bow never rests
gallop(35.2, 40.6, .062, 0, 4); S.at(35.2, wheels(5.4, 1), .13, 0); [36.2, 37.12, 37.8, 38.38, 38.88, 39.28].forEach((t, i) => { S.at(t, mixb(boom(.9, 1.3), thud(1)), .22, 0); for (let j = 0; j < 7; j++) S.at(t + rnd() * .35, steel(.6 + rnd() * .9, .8), .045, rnd() * 1.6 - .8); S.at(t, host(.9, 1), .065, i % 2 ? .5 : -.5); });
for (let t = 36.3, i = 0; t < 49.2; i++) { const near = t < 42 ? 1 : .42; S.at(t, twang(.9, .9 + .25 * rnd()), .058 * near, rnd() * .6 - .3); S.at(t + .03, arrow(.34), .050 * near, (i % 2 ? 1 : -1) * (.3 + rnd() * .6)); t += t < 40 ? .23 : .15 + rnd() * .06; }
S.at(TL.BOW - .25, whoosh(1.1, 300, 3600, .8), .09, 0); S.at(TL.BOW, shimmer(2.4, [74, 78, 81, 86, 90].map(note), .7, .07), .060, 0); for (let t = TL.BOW; t < 42; t += .26) S.at(t, whoosh(.26, 500, 1900, .8), .05, Math.sin(t * 24) * .8);
// Drona, and the other archer; Karna; the answer
rush(42.2, .7, .10, .3); S.at(TL.SMILES, tbell(62, .6, 4), .06, 0); march(42, 52, .040, 118); rush(44.6, .8, .10, -.3); S.at(TL.BOY - .2, shimmer(2.6, [62, 69, 74, 78, 81, 86].map(note), .7, .10), .075, 0); S.at(TL.ARJUNA, mixb(tbell(50, 1, 5), boom(.7, 2.4)), .14, 0);
rush(47.4, .5, .12, .3); S.at(TL.HOW, drone(5, 41, 1), .07, 0); S.at(TL.KARNA, drum(50, 1, .9), .12, 0); rush(50.0, .5, .11, -.2); S.at(TL.TELLS, drum(46, 1, 1), .14, 0); rush(51.3, .5, .12); S.at(TL.BOWW - .35, whoosh(.5, 500, 7000, 1), .13, 0); S.at(TL.BOWW + .2, mixb(boom(1.4, 3), crack(.8)), .32, 0);
// six, and one
for (let i = 0; i < 6; i++) S.at(TL.SIX + .18 + i * .11, mixb(drum(60 - i * 2, 1, .5), thud(.5)), .13, (i % 2 ? 1 : -1) * .5); S.at(TL.ONEBOY, mixb(tbell(74, .8, 3), drum(80, .6, .4)), .10, 0); rush(54.35, .6, .12);
for (let t = 52.8; t < 59.6; t += .13 + rnd() * .16) { S.at(t, arrow(.30), .045, rnd() * 1.8 - .9); S.at(t + .3, mixb(thud(.3), click(.5)), .035, rnd() * 1.4 - .7); } march(52.5, 60, .035, 126);
S.at(TL.CUTB - .18, arrow(.2, 1.3), .12, -.5); S.at(TL.CUTB, mixb(crack(1.2), twang(1, .6)), .30, 0); S.at(TL.PICKS + .25, mixb(noise(.5, { hp: 3200, lp: t => 5000 + 9000 * t, e: env.swell(.5, .2), amp: 1 }), clang(2600, .25)), .09, .2); S.at(TL.SWORD, tone(.9, 2950, { e: env.pluck(4), amp: .5 }), .030, .2); S.at(57.25, whoosh(.3, 500, 5200, 1), .12, .2); S.at(57.4, steel(1, 1), .12, .1);
S.at(TL.CUTS - .18, arrow(.2, 1.3), .12, .5); S.at(TL.CUTS, mixb(steel(.8, 1.3), crack(.8)), .30, 0); S.at(TL.CUTS + .5, steel(1.5, .4), .07, .5);
S.at(TL.LIFTS + .15, mixb(wheels(1.2, .8), crackle(.5, .4)), .13, 0); S.at(TL.LIFTS + .3, whoosh(1.5, 90, 1400, 1), .15, 0); S.at(TL.LWHEEL + .02, mixb(boom(1.5, 4.2), tbell(50, 1, 6), drum(44, 1, 1.2)), .36, 0);
// three seconds: the wind, the cloth, his heart
S.at(TL.SIX_E, wind(6, 3, .8), .085, 0); [60.9, 61.75, 62.55].forEach((t, i) => S.at(t, mixb(drum(46, 1, .4), tone(.24, x => 60 - 40 * x, { e: env.pluck(14), amp: 1 })), .17 - i * .035, 0)); for (let t = 60.3; t < 63; t += .42) S.at(t, noise(.3, { hp: 200, lp: 1100, e: env.swell(.3, .6), amp: 1 }), .020, .4);
// the sky
S.at(TL.FALLS + .15, whoosh(2.6, 120, 1900, .8), .11, 0); S.at(TL.FALLS + .5, tbell(62, .9, 6), .07, 0); S.at(TL.VOICES, om(5, 147, .7), .045, 0); S.at(TL.SKY - .1, shimmer(3, [69, 74, 78, 81, 86, 90, 93].map(note), .7, .12), .050, 0); S.at(TL.AGAINST, drum(44, 1, 1.1), .11, 0); S.at(TL.NOT, mixb(boom(.9, 2.6), tbell(50, .8, 5)), .19, 0);
S.at(68.5, wind(8, 1, .8), .070, 0); S.at(TL.FAILED, tbell(57, .6, 5), .05, 0); rush(71.9, 1, .11); S.at(TL.THESIX, mixb(drum(50, 1, .9)), .13, 0); rush(73.3, 1.2, .13); S.at(TL.ELDERS + .1, mixb(drum(46, 1, 1), tbell(50, .5, 4)), .14, 0);
S.at(TL.CARD - .3, whoosh(.7, 400, 3200), .10, 0); for (let k = 0; k < 3; k++) S.at(TL.CARD + .8 + k * .25, pop(.8, 1 + k * .15), .08, (k - 1) * .4);
S.write('assets/chakra_sfx.wav');

// ---------- 3. the mix ----------
ff('-i', 'assets/chakra_vo.wav', '-i', 'assets/chakra_sfx.wav', '-i', 'assets/chakra_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.25,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=2.7[s];[2:a]volume='if(lt(t,5.2),0.42,if(lt(t,${f3(TL.HIT - .05)}),0.50,if(lt(t,${f3(TL.EVEN)}),0.58,if(lt(t,${f3(TL.BOWW)}),0.50,if(lt(t,${f3(PEAK)}),0.56,0.62)))))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.035:ratio=3.6:attack=30:release=380[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:${D},afade=t=out:st=${f3(END - .5)}:d=0.5[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_f32le', 'out/chakra_bl/mix_raw.wav');
const lufs = f => +spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-']).stderr.toString().match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s)/)[1];
let g = -14 - lufs('out/chakra_bl/mix_raw.wav');
for (let i = 0; i < 2; i++) { ff('-i', 'out/chakra_bl/mix_raw.wav', '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=.82:attack=4:release=90:level=false`, '-ar', '48000', '-c:a', 'pcm_s16le', 'assets/chakra_mix.wav'); const l = lufs('assets/chakra_mix.wav'); console.log('gain', g.toFixed(2), 'dB →', l, 'LUFS'); g += -14 - l; }
console.log('assets/chakra_mix.wav', D, 's');
