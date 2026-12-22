// vira_sfx.mjs: the sound of ad 160 (Virabhadra). Times from the voice and the timeline, in step with blender/vira.py.
//   1. the score: Lyria takes 3 (E flat minor: the wrath) and 2 (its dawn and its close) re-cut to the beats → assets/vira_score_cut.wav
//   2. the SFX → assets/vira_sfx.wav      3. the mix (-14 LUFS) → assets/vira_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, damru, wind, click, clang, heart, drone, thud, thunder, roar, rumble, conch, fire, laughter, rockfall } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/vira_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/vira_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3), HIT = TL.THREW + .42, CUT = TL.ANIM + .26;

// ---------- 1. the score ----------  [take, from, to, place at, fade in, fade out, gain]
const parts = [
  [3, 41.70, 41.70 + TL.S2 + .15, 0, .005, .7, 1],                                     // the hook: the peak of the war music
  [3, 4.4, 4.4 + HIT - TL.S2 - .25, TL.S2, .35, .25, .9],                              // grief, then the rage climbing; it stops as the lock lands
  [3, 20.72, 20.72 + TL.S6c + .25 - TL.S5b - .06, TL.S5b + .06, .005, .3, 1.05],       // he rises
  [3, 25.98, 25.98 + TL.S7b - TL.S6c - .20, TL.S6c + .25, .005, .3, 1],                // a thousand arms
  [3, 26.98, 26.98 + CUT - TL.S7b, TL.S7b + .04, .02, .03, 1],                         // "End Daksha" and the attack, cut dead at the blow
  [3, 47.0 - (TL.FIRE - TL.S12b), 47.0 + TL.S13 - TL.FIRE - .05, TL.S12b, .02, .40, 1.05],  // the fire
  [3, 54.0, 54.0 + TL.S15 - TL.S13 + .4, TL.S13 + .10, .5, .8, 2.1],                   // dawn
  [2, 52.0 - (TL.S16 - TL.S15) - .3, 52.0 + TL.CARD - TL.S16 + .1, TL.S15 - .3, .8, .25, 1.25],  // life; it swells into the question
  [2, 87.4 - (END - TL.CARD), 87.4, TL.CARD, .05, .5, 1.05]];                        // the card
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/vira_score_2.mp3', '-i', 'assets/vira_score_3.mp3', '-filter_complex',
  parts.map(([k, a, b, at, fi, fo, g], i) => `[${k - 2}:a]aresample=48000,atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/vira_score_cut.wav']);

// ---------- 2. the SFX ----------
seed(160); const T = track(END);
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const growl = (d, f = 46, amp = 1) => mixb(tone(d, t => f + 9 * Math.sin(t * 23) + 5 * Math.sin(t * 61), { type: 'saw', e: env.swell(.15, .35), amp: amp * .5 }), noise(d, { lp: t => 420 + 260 * Math.sin(t * 27) * Math.sin(t * 7), hp: 40, brown: true, e: env.swell(.12, .35), amp }));
const zap = (d = .5, amp = 1) => { const n = noise(d, { hp: 1500, lp: 9000, e: env.pluck(5), amp }); let g = 1; for (let i = 0; i < n.length; i++) { if (i % 420 === 0) g = rnd() < .5 ? 1 : .1; n[i] *= g; } return n; };
const steps = (a, b, amp) => { for (let t = a; t < b; t += .085 + rnd() * .05) T.at(t, mixb(noise(.05, { lp: 900, e: env.pluck(50), amp: 1 }), tone(.06, 95, { e: env.pluck(40), amp: .6 })), amp * (.6 + rnd() * .6), rnd() * 1.4 - .7); };
const strike = (t, amp, pan) => { T.at(t, noise(.12, { hp: 1800, e: env.pluck(30), amp: 1 }), amp * .8, pan); T.at(t + .05, thunder(2.6), amp, pan); };
// 1 the hook
T.at(0, boom(1.1, 2.4), .20, 0); T.at(0, growl(2.2, 40), .12, 0); T.at(0, fire(TL.S2, .6, .8), .05, 0); steps(.9, TL.S2, .10); T.at(TL.GODS - .1, whoosh(.8, 400, 2600, 1), .08, -.4); T.at(TL.S2 - .7, whoosh(.7, 300, 3600, 1), .14, .5); T.at(TL.S2 - .02, thud(1), .14, 0);
// 2 Kailash
T.at(TL.S2 + .02, wind(TL.S3 - TL.S2, 2, .3), .09, 0); strike(TL.S2 + .30, .12, -.4); strike(TL.S2 + 1.62, .10, .4); T.at(TL.DEAD, heart(1), .16, 0);
// 3 Daksha, and Sati
T.at(TL.S3, fire(TL.S4 - TL.S3, .5, .8), .045, -.3); T.at(TL.HAD + .2, laughter(1.6, 1), .05, .4); T.at(TL.EVERY - .9, laughter(1.3, .8), .035, -.5); T.at(TL.S3b, drone(TL.S4 - TL.S3b, 73, 1), .05, 0); T.at(TL.S4 - 1.0, whoosh(1.0, 300, 5200, 1), .09, 0); T.at(TL.S4 - .8, shimmer(1.6, [75, 78, 82, 87].map(note), .6, .12), .06, 0);
// 4 his face; the lock
T.at(TL.S4, wind(TL.S5 - TL.S4, 5, .2), .06, 0); T.at(TL.S4 + .35, heart(1), .20, 0); T.at(TL.BIT - .1, heart(1.1), .22, 0); for (let i = 0; i < 9; i++) T.at(TL.BIT + .15 + i * (.11 - i * .006), damru(230 + 8 * i, .5 + .06 * i), .055, i % 2 ? .3 : -.3);
T.at(TL.TORE - .10, mixb(noise(.22, { hp: 900, lp: 7000, e: env.pluck(14), amp: 1 }), whoosh(.3, 700, 5200, 1)), .24, -.2); T.at(TL.TORE, mixb(boom(1, 1.4), zap(.7, .6)), .20, 0); [TL.S4c, TL.S4c + .42, TL.LIGHT, TL.LIGHT + .36].forEach((t, i) => T.at(t, zap(.4, 1), .07, i % 2 ? -.5 : -.1)); T.at(TL.S4c, fire(TL.S5 - TL.S4c, .6, 1), .07, -.3); strike(TL.LIGHT, .13, .1);
// 5 he throws it down... silence... it stands up
T.at(TL.THREW - .28, whoosh(.70, 3200, 300, 1), .20, 0); T.at(HIT, mixb(boom(1.4, 1.2), thud(1.2), zap(.5, .5)), .32, 0);
T.at(TL.S5b, mixb(boom(1.5, 3), rockfall(1.6, .8)), .30, 0); T.at(TL.S5b, roar(1.4, 70, 6, 1), .12, 0); T.at(TL.S5b, fire(1.2, .7, 1), .11, 0); T.at(TL.S5b + .1, conch(1.5, 233), .07, .2);
// 6 the eyes, the height, the arms
T.at(TL.S6 + .22, mixb(whoosh(.4, 200, 2400, 1), boom(.8, 1.4)), .17, 0); T.at(TL.S6 + .3, growl(1.0, 34), .15, 0); T.at(TL.S6b, boom(1, 2), .17, 0); T.at(TL.S6b, wind(TL.S7 - TL.S6b, 4, .3), .05, 0);
for (let i = 0; i < 9; i++) T.at(TL.S6c + .12 + i * .10, mixb(whoosh(.22, 500 + 120 * i, 2600, 1), clang(420 + 70 * i, .10)), .085, (i % 2 ? 1 : -1) * (.2 + .07 * i)); strike(TL.THOU, .17, 0);
// 7 what should I do / end him
T.at(TL.S7, growl(TL.S7b - TL.S7, 31), .11, 0); T.at(TL.S7 + .1, rumble(1.3), .08, 0); T.at(TL.S7b, wind(TL.S8 - TL.S7b, 2, .2), .04, 0); T.at(TL.END1 - .05, mixb(boom(1.1, 1.8), whoosh(.4, 300, 3000, .5)), .20, 0);
// 8 the sky goes black
T.at(TL.S8, fire(TL.S9 - TL.S8, .5, 1), .05, 0); T.at(TL.BLACK - 1.0, whoosh(1.1, 2400, 90, 1), .15, 0); strike(TL.BLACK, .20, .1); T.at(TL.BLACK + .05, growl(.7, 36), .14, 0);
// 9 the one who laughed
T.at(TL.S9 + .10, laughter(1.25, 1), .13, .1); T.at(TL.LAUGH + .42, mixb(boom(1, 1.4), whoosh(.3, 1800, 100, 1)), .20, 0); T.at(TL.S9b - .11, mixb(thud(1.6), noise(.1, { hp: 900, lp: 5000, e: env.pluck(30), amp: 1 })), .34, 0); T.at(TL.S9b + .05, clang(520, .7), .07, .3); T.at(TL.S9b + .34, clang(640, .5), .04, .3);
for (let i = 0; i < 9; i++) [.29, .52, .64].forEach((q, j) => T.at(TL.S9b + .02 + .05 * i + q, click(1), .10 / (1 + j * 1.3), rnd() - .5));
// 10 the one who signalled
T.at(TL.SIG + .10, tone(.08, 1250, { e: env.pluck(40), amp: .5 }), .05, .2); T.at(TL.S10b - .25, growl(1.2, 40), .15, 0); T.at(TL.S10b, heart(1.2), .22, 0); T.at(TL.EYES + .20, mixb(boom(1.1, .9), thud(1.4)), .30, 0);
// 11 the weapons break
for (let i = 0; i < 16; i++) { const t = TL.S11 + .42 + 1.72 * (i / 16) ** .8, p = rnd() * 1.4 - .7; T.at(t - .14, whoosh(.16, 1200, 5200, 1), .07, p); T.at(t, mixb(clang(620 + rnd() * 900, 1), noise(.07, { hp: 2400, e: env.pluck(45), amp: .7 })), .085, p); }
// 12 the post; the blow; the fire
T.at(TL.S12, drone(CUT - TL.S12, 41, 1), .10, 0); [TL.S12 + .4, TL.S12 + 1.3, TL.ANIM - .45].forEach(t => T.at(t, heart(1.1), .20, 0)); T.at(CUT - .16, whoosh(.18, 900, 6400, 1), .22, .2); T.at(CUT, mixb(thud(1.7), boom(.9, .3)), .32, 0);
T.at(TL.S12b, whoosh(.9, 600, 1800, 1), .10, -.3); T.at(TL.FIRE - .05, mixb(boom(1.5, 1.6), fire(1.3, 1, 1)), .30, 0); T.at(TL.FIRE - .05, roar(.8, 85, 6, 1), .09, 0);
// 13-14 dawn
T.at(TL.S13, wind(TL.S15 - TL.S13, 1, .8), .030, 0); T.at(TL.S13 + .15, bell(note(75), 3.4, { amp: .7 }), .06, 0); T.at(TL.SMILE - .05, shimmer(1.6, [75, 80, 82, 87].map(note), .5, .10), .05, 0); T.at(TL.CHILD, bell(note(80), 2, { amp: .5 }), .04, .2);
// 15 life, ash, a goat
T.at(TL.LIFE - .5, shimmer(1.8, [72, 75, 80, 84, 87].map(note), .5, .11), .06, 0); T.at(TL.S15b, wind(TL.S15c - TL.S15b, 6, .2), .05, 0); T.at(TL.ASH, clang(330, .5), .03, 0);
{ const bl = tone(.62, t => 372 - 40 * t + 26 * Math.sign(Math.sin(t * 74)), { type: 'saw', e: env.swell(.05, .2), amp: 1 }); let l = 0; for (let i = 0; i < bl.length; i++) { l += .22 * (bl[i] - l); bl[i] = l * (.72 + .28 * Math.sin(i / 48000 * 74)); } T.at(TL.GOAT + .55, bl, .10, .2); } T.at(TL.GOAT - .15, mixb(drum(78, 1, .5), bell(note(68), 1.6, { amp: .5 })), .13, 0);
// 16 the question; the card
T.at(TL.YOU - .03, mixb(drum(70, .9, .5), bell(note(75), 1.6, { amp: .4 })), .11, 0); T.at(TL.CARD - .35, whoosh(.7, 400, 3200), .12, 0); T.at(TL.CARD, bell(note(68), 3, { amp: .6 }), .06, 0);
T.write('assets/vira_sfx.wav');

// ---------- 3. the mix ----------
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/vira_vo.wav', '-i', 'assets/vira_sfx.wav', '-i', 'assets/vira_score_cut.wav', '-filter_complex',
  `[0:a]volume='if(lt(t,${f3(TL.S2)}),1.65,1.3)':eval=frame,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=2.1[s];[2:a]volume='if(gte(t,${f3(TL.CARD)}),0.95,if(between(t,${f3(TL.S2)},${f3(HIT)}),0.58,if(gte(t,${f3(TL.S13)}),0.62,if(lt(t,${f3(TL.S2)}),0.30,0.50))))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=380:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/vira_mix.wav']);
console.log('assets/vira_mix.wav', D, 's');
