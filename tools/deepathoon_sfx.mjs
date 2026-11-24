// deepathoon_sfx.mjs: the sound of "It stayed DARK" (src/scenes/deepathoon.js) → assets/deepathoon_sfx.wav, then the mix
// with the voice and the Lyria score (assets/deepathoon_score_cut.wav: take 3 from 2.5 s) → assets/deepathoon_mix.wav.
// Times come from the voice and the timeline (deepathoon_vo.js + deepathoon_tl.js, loaded with vm).
// The arc: night wind on the hill, a low boom on DARK → the town and a temple bell → the lamp crackling → a cold tone for
// the pillar → paper whooshes and a marker squeak for each headline, a gavel-like thud for the courts → sirens and a
// crowd for the crackdown → the fire again, then the wind alone for the dark pillar → the question → the card.
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, note, seed, chime, thud, rnd, drum, wind, drone, fire, rumble, crinkle, shimmer } from './sfx.mjs';

const TL = runInNewContext(readFileSync('src/scenes/deepathoon_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/deepathoon_tl.js', 'utf8') + '\n;TL');
const T = track(TL.END);
seed(113);
const templeBell = (f = 76, amp = 1, dur = 4) => bell(note(f), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1) => mixb(drum(34, amp, 2.2), thud(amp * 1.2), noise(.8, { lp: 700, e: env.pluck(4), amp: amp * .8 }));
const gavel = (amp = 1) => mixb(thud(amp), noise(.08, { hp: 600, lp: 4000, e: env.pluck(60), amp: amp * .8 }), tone(.25, 180, { e: env.pluck(18), amp: amp * .5 }));
// a card landing: a paper swish and a soft tap; the marker: a short felt squeak
const paper = (amp = 1) => mixb(crinkle(.25, amp * .6), whoosh(.35, 3000, 800, amp * .8), noise(.05, { hp: 300, lp: 2000, e: env.pluck(50), amp: amp * .6 }));
const marker = (amp = 1) => noise(.55, { hp: 1800, lp: 6000, e: (t, D) => Math.sin(Math.PI * t / D) * (.7 + .3 * Math.sin(t * 90)), amp });
const crowd = (dur, k = 1) => { const b = noise(dur, { hp: 280, lp: 2400, e: env.swell(.6, .8), amp: 1 }); for (let i = 0; i < b.length; i++) { const t = i / 48000; b[i] *= k * (.75 + .25 * Math.sin(t * 3.8) * Math.sin(t * 1.7 + 1)); } return b; };
// a siren: two tones swapping (the Indian police hi-lo), far away (low-passed)
const siren = (dur, amp = 1) => { const b = tone(dur, t => (Math.floor(t * 1.6) % 2 ? 760 : 590), { type: 'tri', e: env.swell(.4, .6), amp }); return b; };
const card = (at, markAt) => { T.at(at - .05, paper(1), .14, 0); if (markAt) T.at(markAt, marker(1), .05, .2); };

// ================= A · the hook (sound from frame 0): wind on the hill, a low pulse, a boom on DARK =================
T.at(0, mixb(drum(40, .8, 1.4), noise(.5, { lp: 600, e: env.pluck(6), amp: .5 })), .2, 0);
T.at(0, wind(TL.B0 + 1, 1, 1), .08, 0);
T.at(.05, templeBell(62, .7, 5), .06, -.3);
T.at(TL.DARK0 - .08, boom(1), .38, 0);
// ================= B · the hill, the town =================
T.at(TL.B0 - .2, whoosh(1.6, 300, 2400, 1), .1, 0);
T.at(TL.B0, crowd(TL.C0 - TL.B0 + 1, .6), .04, 0);
T.at(TL.THIRU - .1, templeBell(67, .8, 4), .08, .2);
T.at(TL.FIRST - .05, chime(note(79), .6, 2.5), .06, 0);
// ================= C · the mandapam's fire; across to the pillar =================
T.at(TL.C0, fire(TL.C1 - TL.C0 + 1, .6, .9), .1, 0);
T.at(TL.C1, whoosh(1.6, 200, 1800, 1), .1, 0);
T.at(TL.PILLAR - .1, drone(TL.D0 - TL.PILLAR + 1, note(38), .8), .06, 0);
T.at(TL.DEEPATHOON - .05, tone(2.5, note(74), { e: env.swell(.05, 2), amp: .5 }), .05, 0);
T.at(TL.C1 + 1, wind(TL.D0 - TL.C1 + 1, 3, 1), .06, 0);
// ================= D · the High Court; the Division Bench =================
T.at(TL.DEC - .25, whoosh(.5, 600, 2500, .8), .08, 0);
T.at(TL.ORDERED - .05, gavel(1), .2, 0);
card(TL.JANUARY - .25, TL.AGREED - .3);
T.at(TL.AGREED - .05, gavel(.8), .14, 0);
// ================= E · the temple's own administration; HR&CE =================
T.at(TL.E0, crowd(TL.F0 - TL.E0, .8), .05, 0);
T.at(TL.E0 + .1, templeBell(60, 1, 5), .1, 0);
T.at(TL.HRCE - .2, mixb(tone(1.5, note(43), { e: env.swell(.05, 1.2), amp: 1 }), thud(.6)), .12, 0);
card(TL.NOT - 1.1, TL.NOT - .2);
// ================= F–H · the Supreme Court, the review, "don't defy" =================
T.at(TL.F0, wind(TL.I0 - TL.F0, 5, 1), .05, 0);
T.at(TL.NOV20 - .25, whoosh(.5, 600, 2500, .8), .08, 0);
T.at(TL.ALLOWED - .1, gavel(1.1), .2, 0);
card(TL.ALLOWED - .3, TL.ONE - .2);
T.at(TL.ONE - .05, chime(note(81), .5, 2), .05, 0);
card(TL.G0 + .05, TL.REVIEW - .5);
T.at(TL.G0, tone(2.5, note(37), { e: env.swell(.1, 2), amp: .7 }), .07, 0);
card(TL.H0 + .05, TL.CRITICISE - .3);
T.at(TL.DEFY - .05, gavel(1), .16, 0);
// ================= I · the crackdown =================
T.at(TL.I0 - .4, whoosh(.8, 200, 3000, 1), .12, 0);
T.at(TL.POLICE - .12, boom(1), .36, 0);
T.at(TL.I0, siren(TL.J0 - TL.I0, 1), .035, -.4);
T.at(TL.I0 + .7, siren(TL.J0 - TL.I0 - .7, .8), .025, .5);
T.at(TL.I0, crowd(TL.J0 - TL.I0, 1.2), .07, 0);
T.at(TL.ORDERS - .1, gavel(.9), .14, 0);
T.at(TL.HUNDREDS - .1, mixb(boom(.7), rumble(2, .6)), .24, 0);
for (let i = 0; i < 6; i++) T.at(TL.HUNDREDS + .4 + i * .45 + rnd() * .2, mixb(noise(.12, { hp: 800, lp: 5000, e: env.pluck(30), amp: .8 }), thud(.4)), .05, rnd() - .5);   // scuffles, doors
// ================= J · the lamp lit (the photo); the pillar dark =================
card(TL.J0 + .15, TL.MANDAPAM2);
T.at(TL.J0, fire(TL.J1 - TL.J0 + .3, .8, .9), .1, 0);
T.at(TL.J1 - .05, mixb(boom(.6), noise(1.2, { lp: 400, e: env.swell(.02, 1), amp: .5 })), .22, 0);
T.at(TL.J1, wind(TL.K0 - TL.J1 + .5, 8, 1), .09, 0);
T.at(TL.DARK2 - .1, templeBell(55, .6, 5), .05, 0);
// ================= K · the government's side =================
card(TL.K0 + .15, TL.K0 + 1);
T.at(TL.K0, fire(TL.L0 - TL.K0, .4, .4), .05, 0);
T.at(TL.YEARS - .1, chime(note(72), .5, 2.5), .05, 0);
// ================= L · the report; M · the question =================
T.at(TL.L0 - .1, whoosh(2, 200, 1500, 1), .08, 0);
T.at(TL.REPORT - .05, gavel(.8), .12, 0);
T.at(TL.M0, wind(TL.CARD - TL.M0 + .5, 11, 2), .07, 0);
T.at(TL.GOVT - .05, tone(1.8, note(50), { e: env.swell(.05, 1.4), amp: .6 }), .06, -.3);
T.at(TL.DEVOTEES - .05, mixb(templeBell(62, .8, 4), tone(1.8, note(57), { e: env.swell(.05, 1.4), amp: .6 })), .08, .3);
// ================= the card =================
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .12, 0);
T.at(TL.CARD + .35, mixb(...[67, 71, 74, 79].map((m) => bell(note(m), 2.2, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.4, amp: .7 }))), .12, 0);

T.write('assets/deepathoon_sfx.wav');
console.log('assets/deepathoon_sfx.wav', TL.END.toFixed(2), 's');
// the score: take 3 from 2.5 s (its hit at 50 s lands on the crackdown), cut to the reel and faded out at the end
const D = TL.END.toFixed(3);
if (existsSync('assets/deepathoon_score_3.mp3')) execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '2.5', '-i', 'assets/deepathoon_score_3.mp3', '-t', D, '-af', `afade=t=in:d=0.05,afade=t=out:st=${(TL.END - 2).toFixed(2)}:d=2`, '-ar', '48000', '-ac', '2', 'assets/deepathoon_score_cut.wav']);
// the mix: the voice over the SFX and the score (ducked under the voice), normalised to -14 LUFS
const score = existsSync('assets/deepathoon_score_cut.wav') ? 'assets/deepathoon_score_cut.wav' : null;
const inputs = ['-i', 'assets/deepathoon_vo.wav', '-i', 'assets/deepathoon_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,asplit[v][vk];[1:a]volume=0.75[s];[2:a]volume=0.45[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/deepathoon_mix.wav']);
console.log('assets/deepathoon_mix.wav', score ? '(with the score)' : '(voice + SFX)');
