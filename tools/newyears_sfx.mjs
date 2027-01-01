// newyears_sfx.mjs: the sound of "India has ELEVEN more New Years". Times from the voice and the timeline (newyears_vo.js, newyears_tl.js).
//   1. the score: one Lyria take re-cut (its groove stops for Ladakh, its full theme comes back on "So if your resolution")
//   2. the SFX → newyears_sfx.wav      3. the mix (-14 LUFS) → assets/newyears_mix.wav
import { readFileSync, mkdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, thud, crinkle, chime, torrent, conch } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/newyears_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/newyears_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = +TL.END.toFixed(2), D = END.toFixed(3), f3 = x => x.toFixed(3), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]), BAR = 4 * 60 / 108;
mkdirSync('out/check', { recursive: true });

// ---------- 1. the score ----------  [from, to, place at, fade in, fade out]
const BACK = Math.max(0, Math.ceil((TL.LAD - 55.2) / BAR)) * BAR;      // the groove steps back whole bars under the July page, so its break still falls on Ladakh
const J = TL.RES - .03 + 3 * BAR, parts = [[.07, .07 + TL.JUL + .02, 0, .005, .02], [.07 + TL.JUL - BACK, .07 + TL.LAD - BACK + .05, TL.JUL, .02, .08], [55.9, 55.9 + TL.RES - TL.LAD + .1, TL.LAD, .05, .25], [73.38, 73.38 + 3 * BAR + .03, TL.RES - .03, .01, .03], [73.38, 73.38 + END - J, J, .03, 1.2]];
ff('-i', 'assets/newyears_score_1.mp3', '-filter_complex', `[0:a]aresample=48000,asplit=${parts.length}${parts.map((_, i) => `[i${i}]`).join('')};` + parts.map(([a, b, at, fi, fo], i) =>
  `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/newyears_score_cut.wav');

// ---------- 2. the SFX ----------
const S = track(END); seed(2027);
const tbell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.2) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 26, { e: env.pluck(1.5), amp }), noise(1, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const firework = (t, g, pan) => { S.at(t, mixb(boom(.9, 1.4), noise(.5, { lp: 1600, hp: 60, e: env.pluck(9), amp: .8 })), g, pan); S.at(t + .12, noise(1.3, { hp: 2400, lp: 9000, e: (x, d) => Math.pow(1 - x / d, 2) * (rnd() < .5 ? .2 : 1), amp: .8 }), g * .30, pan); };
const page = (t, g = .13, pan = -.3) => { S.at(t - .05, mixb(crinkle(.20, 1), whoosh(.34, 900, 4200, .8)), g, pan); S.at(t + .16, thud(.35), g * .7, pan); };
S.at(0, mixb(noise(.55, { hp: 1100, lp: 7500, e: env.pluck(6), amp: 1 }), crinkle(.5, 1)), .20, 0); S.at(.02, thud(.9), .16); S.at(TL.GIVES - .2, whoosh(.7, 2600, 250, .9), .10);      // the page tears; its halves drop
for (let i = 0; i < 11; i++) S.at(TL.ELEVEN - .08 + i * .055, mixb(pop(.7, .9 + i * .05), chime(note([74, 76, 78, 81, 83, 86, 88, 90, 93, 95, 98][i]), .35, 1)), .07, (i % 4 - 1.5) * .4); firework(TL.ELEVEN, .17, -.5); firework(TL.ELEVEN2, .15, .6);
S.at(TL.KING - .25, whoosh(.5, 300, 3200, 1), .13); S.at(TL.KING, mixb(boom(1, 2.2), tbell(50, .8, 4)), .17);
[TL.FEB, TL.MAR, TL.MOON, TL.SUN, TL.VISHU, TL.JUL, TL.AUG, TL.KER, TL.OCT, TL.LAD].forEach(t => page(t)); page(TL.GOV + .28, .20, 0);
S.at(TL.FEB + .1, tbell(62, .8, 4), .10, .3); S.at(TL.TAWANG, wind(1.6, 2, .4), .10, .2); S.at(TL.MAR + 1, chime(note(86), .7), .05, .3); S.at(TL.GOV + 1.0, thud(.8), .15);
S.at(TL.APR - .2, whoosh(.5, 400, 3600, .9), .09); [0, .28, .56].forEach((d, i) => S.at(TL.THREE + d, pop(1, 1 + i * .14), .11, (i - 1) * .5));
S.at(TL.MOON, shimmer(1.6, [81, 86, 88, 93, 98].map(note), .6, .09), .05); S.at(TL.SUN, mixb(tbell(74, .7, 3), shimmer(1.5, [74, 78, 81, 86].map(note), .7, .05)), .07);
[TL.UGADI, TL.GUDI, TL.NAVREH, TL.CHEI, TL.BAI, TL.PUTH, TL.PANA, TL.VISHU, TL.BENGAL, TL.BIHU].forEach((t, i) => { S.at(t - .12, whoosh(.24, 700, 4200, .8), .07, i % 2 ? .5 : -.5); S.at(t, mixb(drum(92, 1, .35), chime(note([74, 76, 78, 81, 74, 76, 78, 81, 83, 86][i]), .5, 1.2)), .12, i % 2 ? .3 : -.3); });
S.at(TL.NEXT, tbell(69, .6, 3), .06); S.at(TL.BENGAL, conch(.9, 311, .6), .05, .2);
S.at(TL.JUL + .2, noise(TL.AUG - TL.JUL + .1, { hp: 700, lp: 6500, e: env.swell(.5, .35), amp: 1 }), .085); S.at(TL.JUL + .9, boom(.9, 2.4), .13, .3);
S.at(TL.AUG + .1, wind(2.6, 1, .3), .09); S.at(TL.PARSI, tbell(71, .7, 3), .08, .2); S.at(TL.KER, mixb(drum(80, 1, .4), tbell(76, .5, 3)), .09);
firework(TL.OCT + .25, .16, -.4); firework(TL.OCT + 1.5, .13, .5); firework(TL.SAAL, .17, .1);
S.at(TL.LAD - .1, wind(TL.RES - TL.LAD + .2, 4, .8), .13); S.at(TL.LAD, mixb(boom(1, 3), tbell(45, 1, 6)), .20); [0, .5, 1.0].forEach(d => S.at(TL.WAR + .2 + d, drum(56, 1, .5), .16)); S.at(TL.ORACLE, tbell(57, 1, 5), .12, -.2); S.at(TL.EARLY, mixb(boom(.8, 1.8), pop(.6)), .15); page(TL.SOHE + .2, .15, .4); S.at(TL.EARLY - .1, whoosh(.6, 3200, 500, 1), .12, 0); S.at(TL.STILL, tbell(62, .8, 4), .09);
for (let i = 0; i < 12; i++) S.at(TL.RES - .05 + i * .05, pop(.7, .9 + i * .05), .055, (i % 3 - 1) * .5); S.at(TL.BREAK, mixb(noise(.25, { hp: 900, lp: 7000, e: env.pluck(14), amp: 1 }), thud(.9)), .14, -.4);
for (let i = 0; i < 11; i++) S.at(TL.MORE - .1 + i * .07, chime(note([74, 76, 78, 81, 83, 86, 88, 90, 93, 95, 98][i]), .6, 1.4), .045, i / 5.5 - 1); firework(TL.MORE + .1, .13, 0);
S.at(TL.ASK, pop(1), .09); S.at(TL.CARD - .3, whoosh(.7, 400, 3200), .10); for (let k = 0; k < 3; k++) S.at(TL.CARD + .8 + k * .25, pop(.8, 1 + k * .15), .08, (k - 1) * .4);
S.write('assets/newyears_sfx.wav');

// ---------- 3. the mix ----------
ff('-i', 'assets/newyears_vo.wav', '-i', 'assets/newyears_sfx.wav', '-i', 'assets/newyears_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=1.1[s];[2:a]volume='if(lt(t,${f3(TL.LAD)}),0.44,if(lt(t,${f3(TL.RES)}),0.66,if(gte(t,${f3(TL.ASK + 1.5)}),0.62,0.50)))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3.2:attack=40:release=380[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:${D}[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_f32le', 'out/check/newyears_raw.wav');
const lufs = f => +spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-']).stderr.toString().match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s)/)[1];
let g = -14 - lufs('out/check/newyears_raw.wav');
for (let i = 0; i < 2; i++) { ff('-i', 'out/check/newyears_raw.wav', '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=.82:attack=4:release=90:level=false`, '-ar', '48000', '-c:a', 'pcm_s16le', 'assets/newyears_mix.wav'); const l = lufs('assets/newyears_mix.wav'); console.log('gain', g.toFixed(2), 'dB →', l, 'LUFS'); g += -14 - l; }
console.log('assets/newyears_mix.wav', D, 's');
