// cern_sfx.mjs: the sound of ad 167, the CERN Shiva flight. Times from the voice and the timeline (cern_vo.js, cern_tl.js).
//   1. the score: two Lyria takes re-cut (its silence before the crash, its full choir on "a DRUM", its flute on the old bronze, full again on "a DANCE")
//   2. the SFX → cern_sfx.wav      3. the mix (-14 LUFS) → assets/cern_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, drone, thud } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/cern_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/cern_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = 88.7, D = END.toFixed(3), f3 = x => x.toFixed(3), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);

// ---------- 1. the score ----------  [take, from, to, place at, fade in, fade out, gain]
const parts = [[0, 0, TL.TUN + .1, 0, .01, .35, .9], [1, 19.7, 24.72, TL.TUN, .02, .06, 1], [1, 19.7, 24.72, TL.TUN + 5, .02, .06, 1], [1, 19.7, 19.7 + TL.INTO - TL.TUN - 10, TL.TUN + 10, .02, .12, 1],
  [0, 22.2, 24.2, TL.INTO, .2, .12, 1.3], [1, 27.1, 53.2, TL.HIT, .005, .5, 1], [0, 56.2, 60.8, TL.CHOLA - .15, .3, .6, 2.1], [0, 57.2, 64.05, TL.DANCE - 6.8, .6, .05, 1.7], [0, 64, 64 + END - TL.DANCE, TL.DANCE, .01, 1.7, .9]];
ff('-i', 'assets/cern_score_1.mp3', '-i', 'assets/cern_score_2.mp3', '-filter_complex', [0, 1].map(k => { const n = parts.map((p, i) => p[0] === k ? `[i${i}]` : '').join(''); return `[${k}:a]aresample=48000,asplit=${parts.filter(p => p[0] === k).length}${n}`; }).join(';') + ';' + parts.map(([, a, b, at, fi, fo, g], i) =>
  `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/cern_score_cut.wav');

// ---------- 2. the SFX ----------
const S = track(END); seed(167);
const tbell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const cricket = (amp = 1, f = 4300) => mixb(...[0, 1, 2].map(i => tone(.16, () => f, { e: t => t < i * .05 || t > i * .05 + .035 ? 0 : Math.sin(Math.PI * (t - i * .05) / .035), amp })));
const hum = (d, f = 100, amp = 1) => mixb(tone(d, () => f, { e: env.swell(.2, .2), amp }), tone(d, () => f * 2.01, { e: env.swell(.2, .2), amp: amp * .5 }), noise(d, { lp: 500, hp: 60, brown: true, e: env.swell(.2, .2), amp: amp * .8 }));
const rush = (t, d = 1, g = .13, pan = 0) => S.at(t - d * .5, mixb(whoosh(d, 160, 3400, 1), wind(d, 4, .6)), g, pan);
const zap = (amp = 1) => mixb(tone(.5, t => 1800 * Math.exp(-t * 7) + 90, { e: env.pluck(9), amp }), noise(.5, { hp: 2500, lp: 9000, e: env.pluck(12), amp: amp * .5 }));
const damaru = (t, n, g) => { for (let i = 0; i < n; i++) S.at(t + i * .115, mixb(drum(i % 2 ? 210 : 165, 1, .09), click(.6)), g * (i % 4 === 0 ? 1 : .7), i % 2 ? .25 : -.25); };
const fire = (d, amp = 1) => noise(d, { lp: t => 1100 + 700 * Math.sin(t * 13) * Math.sin(t * 5.1), hp: 90, brown: true, e: env.swell(.25, .4), amp });
// the statue at dusk; the photograph
S.at(0, wind(TL.DIVE, 5, .7), .045, 0); for (let t = .3; t < TL.DIVE; t += .5) S.at(t, cricket(.7, 4200 + rnd() * 400), .009, rnd() * 1.6 - .8); S.at(0, tbell(62, .8), .06, 0);
S.at(TL.REAL - .1, whoosh(.3, 700, 4200, .8), .09, 0); S.at(TL.REAL, mixb(thud(.8), click(1)), .13, 0); S.at(TL.REAL + .35, mixb(thud(.7), pop(.8, .6)), .12, .2); S.at(TL.INDIA - .35, whoosh(.4, 3000, 500, .8), .08, 0); S.at(TL.INDIA + .2, tbell(69, .6), .05, 0);
S.at(TL.DANCING, mixb(tbell(74, .7), tbell(62, .6)), .08, 0); rush(TL.ANSWER + .3, 1.2, .13);
// down the shaft
S.at(TL.DIVE + .3, whoosh(TL.TUN - TL.DIVE - .2, 260, 5200, 1), .16, 0); for (let i = 0; i < 9; i++) S.at(TL.UNDER + .05 + i * .14, whoosh(.16, 900 + i * 120, 2600, .8), .07, i % 2 ? .4 : -.4); S.at(TL.TUN, mixb(boom(1, 2.4), thud(1)), .24, 0);
// the tunnel, the magnets' hum, their cold
S.at(TL.TUN, hum(TL.PIPE - TL.TUN + .2, 100, 1), .040, 0); for (let i = 0; i < 11; i++) S.at(TL.TUN + .5 + i * .55, whoosh(.34, 300, 1500, .7), .038, i % 2 ? .5 : -.5); S.at(TL.KM, pop(.8), .06, 0); S.at(TL.COLD - .1, shimmer(1.6, [86, 90, 93, 98].map(note), .7, .06), .055, 0);
S.at(TL.PIPE - .7, whoosh(.8, 300, 6500, 1), .15, 0); S.at(TL.PIPE - .02, mixb(zap(1), boom(.8, 1.6)), .18, 0);
// in the beam: a pulse that climbs
for (let t = TL.PIPE + .1, i = 0; t < TL.MAP - .1; t += .135, i++) S.at(t, tone(.09, () => 170 + i * 15, { type: 'tri', e: env.pluck(26), amp: 1 }), .045, i % 2 ? .6 : -.6); S.at(TL.PIPE, tone(TL.MAP - TL.PIPE, t => 70 + 40 * t, { type: 'tri', e: env.swell(.2, .1), amp: .8 }), .035, 0);
S.at(TL.MAP - .4, whoosh(.7, 800, 6000, 1), .13, 0); S.at(TL.MAP, wind(TL.INTO - TL.MAP, 5, .7), .05, 0);
for (let t = TL.LAPS - .1, i = 0; t < TL.INTO - .1; i++) { S.at(t, whoosh(.2, 700 + i * 60, 3600, .8), .055, Math.sin(i * 1.9) * .8); t += Math.max(.09, .34 - i * .022); } S.at(TL.SECOND, tbell(81, .6), .07, 0);
S.at(TL.INTO - .4, whoosh(.55, 4200, 120, 1), .14, 0);
// silence, two heartbeats, the crash
[0, .78].forEach(d => S.at(TL.INTO + .25 + d, mixb(drum(44, 1, .35), tone(.24, t => 60 - 40 * t, { e: env.pluck(14), amp: 1 })), .20, 0)); S.at(TL.HIT - .62, noise(.62, { hp: 1200, lp: t => 2500 + 9000 * t, e: env.swell(.97, .03), amp: 1 }), .12, 0);
S.at(TL.HIT, mixb(boom(1.5, 4), thud(1.2), drone(2.4, 33, 1)), .40, 0); S.at(TL.HIT, noise(2.6, { hp: 500, lp: t => 9000 * Math.exp(-t * 1.5) + 600, e: env.ad(.005, 1.1), amp: 1 }), .16, 0);
for (let i = 0; i < 26; i++) S.at(TL.HIT + .15 + rnd() * 5, bell(note([74, 77, 81, 86, 89, 93, 98][Math.floor(rnd() * 7)]), 1.4, { amp: .4 }), .030, rnd() * 1.8 - .9); S.at(TL.GONE - .15, whoosh(.9, 3600, 200, .9), .10, 0);
[TL.CRE, TL.DES, TL.AGAIN, TL.AGAIN + .78].forEach((t, i) => { if (i !== 1) { S.at(t - .08, mixb(boom(.8, 1.6), zap(.6)), .19, 0); S.at(t, shimmer(.9, [74, 81, 86, 93].map(note), .7, .04), .06, 0); } else S.at(t - .05, whoosh(.9, 3400, 120, 1), .13, 0); });
S.at(TL.TURN - .2, whoosh(1.3, 200, 2800, .9), .13, 0); S.at(TL.SHIVA, fire(3, 1), .10, 0); S.at(TL.SHIVA, mixb(boom(1, 3), tbell(50, 1, 6)), .20, 0);
// his hands
damaru(TL.DRUMW - .45, 16, .105); S.at(TL.CREW, mixb(tbell(74, .8), shimmer(1.6, [74, 78, 81, 86, 93].map(note), .7, .06)), .085, -.2); rush(TL.FIRE - .3, 1.1, .11, .3);
S.at(TL.FIRE + .1, fire(TL.PALM - TL.FIRE + .3, 1), .15, .2); S.at(TL.FIREW - .05, mixb(whoosh(.7, 200, 2400, 1), boom(.7, 1.6)), .17, .2); S.at(TL.DESW, boom(1, 2.2), .20, 0); rush(TL.PALM - .3, 1.1, .11, -.3);
S.at(TL.PALM + .1, tbell(69, .8, 5), .09, -.2); S.at(TL.AFRAID, tbell(74, .7, 5), .08, -.2); rush(TL.FOOT - .3, 1, .11); S.at(TL.FREE - .02, mixb(tbell(78, .8, 4), shimmer(2.2, [78, 81, 86, 90, 93, 98].map(note), .7, .07)), .10, 0);
// the old bronze: a quiet room, one bell
S.at(TL.CHOLA - .4, whoosh(.9, 2600, 200, .8), .10, 0); S.at(TL.CHOLA + .1, tbell(50, 1, 7), .12, 0); S.at(TL.THOUS, tbell(57, .7, 5), .06, 0); S.at(TL.NO, mixb(thud(.8), boom(.6, 1.4)), .15, 0);
S.at(TL.BUT, whoosh(TL.DANCE - TL.BUT, 180, 3000, .8), .07, 0); damaru(TL.DANCE - .92, 8, .09); S.at(TL.DANCE, mixb(boom(1.1, 3), tbell(62, .8, 5)), .22, 0); S.at(TL.DANCE - .8, fire(2.4, 1), .10, 0);
// home; the sign; the chant
S.at(TL.BACK - .1, whoosh(.7, 2600, 300, .9), .10, 0); S.at(TL.PLAQ + .02, mixb(thud(.8), click(1)), .13, 0); S.at(TL.QUOTE - 1.05, whoosh(1, 400, 2200, .7), .07, 0); [TL.QUOTE, TL.SDANCE + .35].forEach(t => S.at(t, noise(1.7, { hp: 1500, lp: 4200, e: env.swell(.2, .4), amp: .6 }), .022, 0)); S.at(TL.PLAQ_E + .2, whoosh(.4, 3000, 500, .8), .08, 0);
S.at(TL.HAR - .08, mixb(boom(1, 2.6), tbell(62, 1, 5), tbell(74, .7, 5)), .20, 0); S.at(TL.HAR - .1, fire(2.6, 1), .11, 0);
S.at(TL.CARD - .3, whoosh(.7, 400, 3200), .11, 0); for (let k = 0; k < 3; k++) S.at(TL.CARD + .8 + k * .25, pop(.8, 1 + k * .15), .09, (k - 1) * .4);
S.write('assets/cern_sfx.wav');

// ---------- 3. the mix ----------
// a fixed gain and a limiter, not loudnorm's moving gain: that one lifted the silence before the crash and flattened the boom
ff('-i', 'assets/cern_vo.wav', '-i', 'assets/cern_sfx.wav', '-i', 'assets/cern_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=1.45[s];[2:a]volume='if(lt(t,4.2),0.40,if(lt(t,${f3(TL.INTO)}),0.55,if(lt(t,${f3(TL.HIT)}),0.30,if(gte(t,${f3(TL.CARD)}),0.60,0.62))))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3.2:attack=40:release=420[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:${D}[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_f32le', 'out/cern_bl/mix_raw.wav');
const lufs = f => +spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-']).stderr.toString().match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s)/)[1];
let g = -14 - lufs('out/cern_bl/mix_raw.wav');
for (let i = 0; i < 2; i++) { ff('-i', 'out/cern_bl/mix_raw.wav', '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=.82:attack=4:release=90:level=false`, '-ar', '48000', '-c:a', 'pcm_s16le', 'assets/cern_mix.wav'); const l = lufs('assets/cern_mix.wav'); console.log('gain', g.toFixed(2), 'dB →', l, 'LUFS'); g += -14 - l; }
console.log('assets/cern_mix.wav', D, 's');
