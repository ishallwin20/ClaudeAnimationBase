// kanya_sfx.mjs: ad 168's sound: the score cut to length, the effects, and the mix, for one language.
//   node tools/kanya_sfx.mjs --lang=en|hi   → assets/kanya_<lang>_{sfx,score_cut,mix}.wav
// Times come from src/scenes/kanya_tl.js (the same file the picture uses). The score is one Lyria take
// (kanya_hi_score_1.mp3) for both: its opening plays to the fire shot, then jumps ahead on the beat, so its own ending
// (a breath of silence, then the full band at HIT) lands on the ask and rings out under the card.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { SR, seed, rnd, note, env, tone, noise, bell, mixb, whoosh, plink, click, thud, crackle, shimmer, drum, fire, conch, chirp, heart, crinkle, track } from './sfx.mjs';
const lang = (process.argv.find(a => a.startsWith('--lang=')) || '--lang=en').slice(7), A = `assets/kanya_${lang}_`;
const { KT: TL, VO } = new Function(readFileSync(`src/scenes/kanya_${lang}_vo.js`, 'utf8') + readFileSync('src/scenes/kanya_tl.js', 'utf8') + ';return {KT,VO}')();
const D = +TL.END.toFixed(3); seed(168); const T = track(D);

// ---------- 1. the score ----------
const SONG = 'assets/kanya_hi_score_1.mp3', HIT = 52.4, r = 4000;
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', SONG, '-ac', '1', '-ar', String(r), '-f', 'f32le', '-'], { maxBuffer: 1e9 }), x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const h = 40, on = []; let pe = 0; for (let i = 0; i + h < x.length; i += h) { let s = 0; for (let j = 0; j < h; j++) s += x[i + j] ** 2; const e = Math.log(1e-5 + s / h); on.push(Math.max(0, e - pe)); pe = e; }   // onsets, 100 a second
const want = HIT - (TL.ASK + .1), cut = TL.FIRE; let best = [-1, want];
for (let o = Math.round((want - .9) * 100); o <= (want + .9) * 100; o++) { let s = 0; for (let i = Math.round((cut - 7) * 100); i < (cut + 5) * 100; i++) s += (on[i] || 0) * (on[i + o] || 0); if (s > best[0]) best = [s, o / 100]; }
const off = best[1];
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SONG, '-filter_complex', `[0:a]asplit[a][b];[a]atrim=0:${cut + .15},asetpts=PTS-STARTPTS[x];[b]atrim=${cut + off - .15}:${D + off + .1},asetpts=PTS-STARTPTS[y];[x][y]acrossfade=d=0.3:c1=qsin:c2=qsin,atrim=0:${D},afade=t=out:st=${D - .9}:d=0.9[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', A + 'score_cut.wav']);
console.log(`score: jumps ${off.toFixed(2)} s at ${cut}; the swell lands at ${(HIT - off).toFixed(2)} (ask ${TL.ASK})`);

// ---------- 2. the effects ----------
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const temple = (m, amp = 1, d = 3.5) => bell(note(m), d, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.2, amp });
const churi = (amp = 1, n = 6) => mixb(...Array.from({ length: n }, (_, i) => { const f = 3300 + rnd() * 2600, d0 = i * .035 + rnd() * .02; return tone(.34, () => f, { e: t => t < d0 ? 0 : Math.exp(-(t - d0) * 26), amp: amp * (.5 + rnd() * .5) }); }));
const moo = (amp = 1) => tone(1.0, t => 150 + 40 * Math.sin(Math.min(1, t / .5) * Math.PI) - 20 * t, { type: 'saw', e: env.swell(.15, .4), fm: t => .006 * Math.sin(t * 40), amp });
const cowbell = (amp = 1) => mixb(bell(780, .5, { amp }), bell(1170, .35, { amp: amp * .5 }));
const cloth = (amp = 1, d = .4) => noise(d, { hp: 800, lp: 4600, e: env.hann(), amp });
const swish = (t, g = .07) => T.at(t - .2, whoosh(.42, 500, 3400, .9), g, 0);
const crowd = (a, b, g) => T.at(a, noise(b - a, { lp: 900, hp: 180, brown: true, e: env.swell(.2, .2) }), g, 0);
crowd(0, TL.BOOK, .02); T.at(.0, temple(69, .8), .07, 0); T.at(.25, churi(.8), .03, .3);
T.at(TL.SHOCK, pop(.6), .06, 0);
T.at(TL.TAG - .3, whoosh(.3, 2600, 400, 1), .08, .2); T.at(TL.TAG, mixb(thud(1), crinkle(.25, .5), drum(60, .8, .5)), .2, .1); T.at(TL.TAG + .06, churi(1, 8), .05, .3); [0, .12].forEach((d, i) => T.at(TL.TAG + .05 + d, pop(1, 1 + i * .3), .09, i ? .4 : -.4));
swish(TL.BOOK); T.at(TL.BOOK + .1, crinkle(.7, 1), .05, 0); T.at(TL.BOOK + .3, temple(57, .8), .08, 0); T.at(TL.BOOK, fire(TL.COW - TL.BOOK, .2, .25), .015, 0);
swish(TL.COW); for (let t = TL.COW + .2; t < TL.STILL - .3; t += .5 + rnd() * .6) T.at(t, chirp(.8), .018, rnd() * 1.4 - .7); T.at(TL.COW + .25, moo(.8), .05, .1); T.at(TL.COW + 1.15, mixb(cloth(1), pop(.5)), .07, 0); T.at(TL.COW + 1.4, mixb(crinkle(.2, .6), pop(.9, 1.2)), .09, 0);
for (let t = TL.HAND + .1; t < TL.NOTMY + .9; t += .36) { T.at(t, thud(.35), .05, .2); T.at(t + .1, cowbell(.6), .03, .2); } T.at(TL.NOTMY + .1, tone(.5, t => 420 * Math.exp(-t * 1.2), { type: 'tri', e: env.swell(.02, .3) }), .05, -.4);
swish(TL.STILL, .05); T.at(TL.STILL + .1, heart(.9), .1, 0);
swish(TL.DOOR); T.at(TL.DOOR + .15, mixb(click(1), thud(.5)), .07, .2); T.at(TL.DOOR + .3, churi(1, 8), .05, .3); T.at(TL.DOOR + .35, shimmer(.7, [74, 78, 81, 86].map(note), .6), .05, 0); T.at(TL.HUG - .1, cloth(1, .5), .07, 0); T.at(TL.HUG + .15, churi(.7), .035, .2); for (let i = 0; i < 5; i++) T.at(TL.HUG + i * .16, plink(note(81 + [0, 2, 5, 7, 9][i]), .5), .04, i * .2 - .4);
swish(TL.BURN); T.at(TL.BURN, fire(TL.FIRE - TL.BURN, .5, .5), .04, 0); T.at(TL.FLY, whoosh(.55, 500, 2400, 1), .09, -.1); T.at(TL.FLY + .55, mixb(fire(1.3, 1, .5), crackle(.9, .8), noise(.5, { lp: 900, hp: 60, brown: true, e: env.swell(.02, .4) })), .13, 0); T.at(TL.FLY + .8, temple(74, .5), .05, 0);
T.at(TL.WHO, mixb(pop(1), plink(note(76), .7)), .1, -.3); [.42, .84].forEach((d, i) => TL.WHO + d < TL.FIRE && T.at(TL.WHO + d, plink(note(i ? 71 : 74), .6), .05, i ? -.3 : .3));
swish(TL.FIRE, .09); T.at(TL.FIRE, fire(TL.LOVE - TL.FIRE, .7, 1), .06, 0); for (const q of [TL.Q1, TL.Q2]) T.at(q - .05, mixb(drum(46, 1, .9), temple(q === TL.Q1 ? 57 : 62, .7), fire(.7, 1, .3)), .15, 0);
swish(TL.LOVE); T.at(TL.LOVE + .25, mixb(cloth(1), churi(1, 8)), .06, -.2); T.at(TL.A1, mixb(shimmer(1.2, [69, 74, 78, 81, 86].map(note), .7, .07), heart(.8)), .1, 0); T.at(TL.A2, mixb(temple(74, .8), temple(81, .4), heart(.8)), .1, 0);
swish(TL.AUNT); crowd(TL.AUNT, TL.SEND, .02); T.at(TL.AUNT + .3, churi(.8), .035, -.3); T.at(TL.SEND - .02, pop(.9), .08, 0); T.at(TL.SEND + .22, mixb(whoosh(.35, 900, 5200, .8), plink(note(88), .7)), .08, -.3);
swish(TL.ASK, .05); for (let t = TL.ASK + .3; t < TL.CARD - .2; t += .8 + rnd() * .5) T.at(t, chirp(.6), .012, rnd() * 1.4 - .7); T.at(TL.WORD, mixb(pop(1, 1.2), shimmer(.6, [81, 86, 90].map(note), .5)), .09, 0);
swish(TL.CARD + .1, .08); for (let i = 0; i < 9; i++) T.at(TL.CARD + .27 + i * .06, pop(.6, 1 + i * .05), .045, (i % 3 - 1) * .4); T.at(TL.CARD + 1.2, mixb(pop(1, 1.3), temple(81, .4, 2)), .08, 0);
T.write(A + 'sfx.wav');

// ---------- 3. the mix: the voice leads, the score ducks under it and comes up in the tears and on the card ----------
const up = `if(gte(t,${VO.lines.card.end.toFixed(2)}),1.0,if(gte(t,${TL.CARD}),0.75,if(between(t,${VO.lines.love.end.toFixed(2)},${TL.AUNT}),0.9,0.5)))`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', A + 'vo.wav', '-i', A + 'sfx.wav', '-i', A + 'score_cut.wav', '-filter_complex',
  `[0:a]volume=1.25,apad=whole_dur=${D},atrim=0:${D},asplit=2[v][vk];[1:a]volume=1.1[s];[2:a]volume='${up}':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', A + 'mix.wav']);
console.log(A + 'mix.wav', D, 's');
