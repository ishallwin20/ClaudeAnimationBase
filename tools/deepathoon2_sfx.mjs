// deepathoon2_sfx.mjs: the sound of ad 122 "worse than Ayodhya" (src/scenes/deepathoon2.js) → assets/deepathoon2_sfx.wav,
// then the mix with the voice and the Lyria score (assets/deepathoon2_score_1.mp3, take 1) → assets/deepathoon2_mix.wav.
// Sound helpers from ad 113's deepathoon_sfx.mjs; times from the voice and the timeline (loaded with vm).
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, note, seed, chime, thud, rnd, drum, wind, drone, fire, rumble, crinkle, shimmer } from './sfx.mjs';

const TL = runInNewContext(readFileSync('src/scenes/deepathoon2_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/deepathoon2_tl.js', 'utf8') + '\n;TL');
const T = track(TL.END);
seed(122);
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

// ================= A0 · the hook: a boom under the quote, a low pulse =================
T.at(0, mixb(drum(40, .8, 1.4), noise(.5, { lp: 600, e: env.pluck(6), amp: .5 })), .2, 0);
T.at(0, wind(TL.A1 + 1, 1, 1), .06, 0);
T.at(TL.WORSE - .05, marker(1), .05, .2);
T.at(TL.AYODHYA - .08, boom(1), .36, 0);
T.at(TL.JSD - .1, paper(.8), .1, 0);
// ================= A1 · TODAY: the pillar lights =================
T.at(TL.A1 - .2, whoosh(1.2, 300, 2400, 1), .1, 0);
T.at(TL.TODAY - .05, templeBell(67, .9, 4), .08, 0);
T.at(TL.LIT - .15, mixb(noise(.6, { hp: 200, lp: 3000, e: env.swell(.3, .3), amp: .8 }), thud(.6)), .2, 0);
T.at(TL.LIT, fire(TL.B0 - TL.LIT + .2, .8, .9), .12, 0);
T.at(TL.LIT + .05, chime(note(79), .7, 2.5), .07, 0);
// ================= B · 24 Nov: dark =================
T.at(TL.B0 - .05, mixb(boom(.6), noise(1.2, { lp: 400, e: env.swell(.02, 1), amp: .5 })), .2, 0);
T.at(TL.B0, wind(TL.C0 - TL.B0 + .5, 3, 1), .08, 0);
T.at(TL.B0, siren(TL.TRUSTEES - TL.B0, .8), .02, -.4);
T.at(TL.B0 + .05, whoosh(.5, 600, 2500, .8), .08, 0);
T.at(TL.DIDNT - .05, tone(2, note(37), { e: env.swell(.05, 1.6), amp: .7 }), .07, 0);
T.at(TL.TRUSTEES - .2, gavel(.8), .14, 0);
// ================= C · Sai Deepak: the trustees =================
T.at(TL.C0 - .05, paper(1), .14, 0);
T.at(TL.C0, crowd(TL.D0 - TL.C0, .5), .03, 0);
T.at(TL.APPOINTED - .1, whoosh(.4, 800, 2800, .7), .07, -.2);
T.at(TL.NOV13 + .35, whoosh(.4, 800, 2800, .7), .07, .2);
T.at(TL.WAITING - .2, mixb(tone(1.2, note(45), { e: env.swell(.05, 1), amp: .8 }), thud(.5)), .1, 0);
T.at(TL.ITSELF - .05, gavel(1), .18, 0);
// ================= D · a direction; premeditated =================
T.at(TL.D0, wind(TL.E0 - TL.D0, 5, 1), .05, 0);
T.at(TL.DIRECTION - .25, whoosh(.5, 500, 2600, .9), .1, 0);
T.at(TL.DIRECTION - .05, thud(.8), .14, 0);
T.at(TL.PREMED - .1, boom(.8), .26, 0);
// ================= E · the state's side =================
T.at(TL.E0, fire(TL.F0 - TL.E0, .4, .4), .05, 0);
T.at(TL.E0 + .05, tone(2.5, note(50), { e: env.swell(.1, 2), amp: .5 }), .05, 0);
T.at(TL.MISUND - .2, whoosh(.4, 800, 2400, .6), .06, 0);
// ================= F · the bench =================
card(TL.F0 + .1, TL.REAL - .1);
T.at(TL.CROC - .05, gavel(.9), .16, 0);
card(TL.NEG0 - .15, TL.NOT - .3);
T.at(TL.NOT - .05, mixb(gavel(1.1), boom(.5)), .24, 0);
// ================= G · the order =================
card(TL.G0 + .1, TL.SUSPENDED - .3);
T.at(TL.SUSPENDED - .05, mixb(gavel(1.1), boom(.6)), .26, 0);
card(TL.JUDGES - .25, null);
T.at(TL.JUDGES - .05, templeBell(62, .8, 4), .08, 0);
T.at(TL.G1 - .2, whoosh(1.4, 200, 2000, 1), .1, 0);
T.at(TL.CRPF - .1, mixb(boom(.8), rumble(2, .5)), .26, 0);
T.at(TL.CRPF, crowd(TL.H0 - TL.CRPF, .6), .04, 0);
for (let i = 0; i < 10; i++) T.at(TL.THIRTEEN - .05 + i * .28, mixb(noise(.06, { hp: 900, lp: 5000, e: env.pluck(60), amp: .7 }), tone(.12, 1200 - i * 40, { e: env.pluck(30), amp: .3 })), .07, 0);   // a stamp per notice
T.at(TL.CONTEMPT - .05, gavel(1.2), .22, 0);
// ================= H · today: the flame carried, the pillar lit =================
card(TL.H0 + .05, TL.TODAY2 - .1);
T.at(TL.TODAY2 - .05, templeBell(67, 1, 5), .1, 0);
T.at(TL.FLAME - .2, whoosh(1.6, 200, 1800, 1), .1, 0);
T.at(TL.FLAME, fire(TL.EVERY - TL.FLAME, .5, .7), .08, 0);
T.at(TL.FLAME, crowd(TL.I0 - TL.FLAME + 1, 1), .05, 0);
T.at(TL.EVERY - .55, mixb(noise(.7, { hp: 200, lp: 3000, e: env.swell(.35, .3), amp: .8 }), thud(.7)), .22, 0);
T.at(TL.EVERY - .5, mixb(templeBell(64, 1, 5), templeBell(71, .7, 5)), .1, 0);
T.at(TL.EVERY - .45, fire(TL.J0 - TL.EVERY + 1, .8, .9), .1, 0);
// ================= I · his line =================
T.at(TL.I0 - .05, paper(.8), .1, 0);
T.at(TL.DEFY - .05, gavel(1), .18, 0);
// ================= J · 15 Dec; the ask =================
T.at(TL.J0, wind(TL.CARD - TL.J0 + .5, 11, 2), .06, 0);
T.at(TL.J0, fire(TL.CARD - TL.J0, .5, .6), .05, 0);
T.at(TL.DEC15 - .25, whoosh(.5, 600, 2500, .8), .08, 0);
T.at(TL.PUNISHED - .1, boom(.7), .22, 0);
T.at(TL.YES - .05, chime(note(76), .6, 2), .06, -.3); T.at(TL.YES + .4, tone(.8, note(45), { e: env.pluck(4), amp: .6 }), .06, .3);
// ================= the card =================
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .12, 0);
T.at(TL.CARD + .35, mixb(...[67, 71, 74, 79].map((m) => bell(note(m), 2.2, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.4, amp: .7 }))), .12, 0);

T.write('assets/deepathoon2_sfx.wav');
console.log('assets/deepathoon2_sfx.wav', TL.END.toFixed(2), 's');
// the score: Lyria take 1 from 0, cut to the reel and faded out over the card's last 2 s
const D = TL.END.toFixed(3);
if (existsSync('assets/deepathoon2_score_1.mp3')) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/deepathoon2_score_1.mp3', '-t', D, '-af', `afade=t=out:st=${(TL.END - 2).toFixed(2)}:d=2`, '-ar', '48000', '-ac', '2', 'assets/deepathoon2_score_cut.wav']);
// the mix: the voice (padded to the end, so the ducking lets go and the score comes up under the card) over the SFX and
// the score, normalised to -14 LUFS
const fc = `[0:a]apad=whole_dur=${D},volume=1.15,asplit[v][vk];[1:a]volume=0.75[s];[2:a]volume=0.5[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/deepathoon2_vo.wav', '-i', 'assets/deepathoon2_sfx.wav', '-i', 'assets/deepathoon2_score_cut.wav', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/deepathoon2_mix.wav']);
console.log('assets/deepathoon2_mix.wav (with the score)');
