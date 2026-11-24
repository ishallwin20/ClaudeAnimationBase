// deepam_sfx.mjs: the sound of "The mountain IS the fire" (src/scenes/deepam.js) → assets/deepam_sfx.wav, then the mix with
// the voice and the Lyria score (assets/deepam_score_cut.wav, when there is one) → assets/deepam_mix.wav. Times come from
// the voice and the timeline (src/scenes/deepam_vo.js + deepam_tl.js, loaded with vm), so they follow the picture.
// The arc: dusk over the town (a far crowd, the summit fire crackling, a temple bell) → the pull-back (a whoosh, a ping on
// 35 KM) → the dive back (a whoosh) → a boom and molten cracking on IS → the void (a hum, two tones that clash, crackles
// on FOUGHT) → the eruption (a huge hit, a roaring column) → the boar's fall and the swan's climb (whooshes, wingbeats)
// → too bright (a rising whine) → cool down (the roar sinks into a deep rumble) → dawn (a bell) → the night (crickets,
// soft chimes for Krittika) → 6 PM (bells, the crowd) → the lamp (a swell) → the summit lights (a whoomph, the crowd
// cheers) → the fire close (a big crackle) → AROHARA (the crowd roars, a conch) → calm (wind, bells) → the card.
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, plink, shimmer, note, seed, chime, thud, rnd, drum, om, conch, wind, drone, slide, clang, fire, rumble, wingbeat } from './sfx.mjs';

const TL = runInNewContext(readFileSync('src/scenes/deepam_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/deepam_tl.js', 'utf8') + '\n;TL');
const T = track(TL.END);
seed(110);
const templeBell = (f = 76, amp = 1, dur = 4) => bell(note(f), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const swellUp = (dur, amp = 1) => noise(dur, { hp: 300, lp: t => 800 + 9000 * (t / dur) ** 2, e: (t, D) => (t / D) ** 2.2, amp });
const boom = (amp = 1) => mixb(drum(34, amp, 2.2), thud(amp * 1.2), noise(.8, { lp: 700, e: env.pluck(4), amp: amp * .8 }));
// a crowd: many voices as band-passed noise breathing in and out; k = how loud they cheer
const crowd = (dur, k = 1, rate = .6) => { const b = noise(dur, { hp: 280, lp: 2400, e: env.swell(.6, .8), amp: 1 }); for (let i = 0; i < b.length; i++) { const t = i / 48000; b[i] *= k * (.75 + .25 * Math.sin(t * rate * 6.28) * Math.sin(t * 1.7 + 1)); } return b; };
const cheer = (dur, amp = 1) => { const b = noise(dur, { hp: 400, lp: 3200, e: env.swell(.25, dur * .6), amp }); for (let i = 0; i < b.length; i++) { const t = i / 48000; b[i] *= .7 + .3 * Math.sin(t * 9 + Math.sin(t * 3)); } return b; };
const crickets = (dur, amp = 1) => { const o = []; for (let t = 0; t < dur; t += .5 + rnd() * .4) { const f = 4200 + rnd() * 600; for (let k = 0; k < 3; k++) o.push({ t: t + k * .06, b: tone(.035, f, { e: env.hann(), amp: amp * (.5 + rnd() * .5) }) }); } const b = new Float32Array(Math.ceil(dur * 48000)); for (const { t, b: s } of o) { const i0 = Math.round(t * 48000); for (let i = 0; i < s.length && i0 + i < b.length; i++) b[i0 + i] += s[i]; } return b; };

// ================= A · dusk at Tiruvannamalai (sound from frame 0) =================
T.at(0, mixb(drum(40, .8, 1.4), noise(.5, { lp: 600, e: env.pluck(6), amp: .5 })), .22, 0);
T.at(0, crowd(TL.B1 + .5, 1), .05, 0);
T.at(0, fire(TL.B1 + .3, .5, .6), .05, .2);
T.at(.1, templeBell(64, .8, 5), .08, -.3);
T.at(0, drone(TL.C0, note(38), .9), .05, 0);
T.at(TL.MOUNTAIN0 - .05, templeBell(57, .6, 4), .06, .3);
// ================= B · 35 km: the pull-back =================
T.at(TL.B1 - .2, whoosh(1.8, 2400, 150, 1), .14, 0);
T.at(TL.KM35 - .05, mixb(chime(note(81), .8, 2.5), shimmer(1, [note(86), note(90), note(93)], .5, .07)), .1, 0);
T.at(TL.B1, wind(TL.C0 - TL.B1 + 1.5, 1, 1), .07, 0);
// ================= C · the dive back; IS: the boom and the cracking =================
T.at(TL.C0 - .1, whoosh(2.2, 150, 3000, 1), .13, 0);
T.at(TL.IS - 1.3, swellUp(1.2, 1), .1, 0);
T.at(TL.IS - .12, boom(1), .45, 0);
T.at(TL.IS - .12, clang(note(43), .6), .08, 0);
T.at(TL.IS - .1, rumble(3, 1), .2, 0);
T.at(TL.IS, fire(TL.D0 - TL.IS + .4, .9, .6), .12, 0);
// ================= D · the void: two lights clash =================
T.at(TL.D0 - .2, om(TL.E0 - TL.D0 + .4, note(36), 1), .12, 0);
T.at(TL.BRAHMA - .05, mixb(chime(note(74), .7, 3), tone(2.5, note(62), { e: env.swell(.1, 2), amp: .5 })), .08, -.5);
T.at(TL.VISHNU - .05, mixb(chime(note(69), .7, 3), tone(2.5, note(57), { e: env.swell(.1, 2), amp: .5 })), .08, .5);
for (const at of [TL.FOUGHT - .05, TL.WHO - .05]) { T.at(at, mixb(noise(.9, { hp: 1500, lp: 9000, e: env.pluck(5), amp: 1 }), thud(.8)), .12, 0); T.at(at + .12, noise(.5, { hp: 2500, e: env.pluck(9), amp: .7 }), .07, .3); }
T.at(TL.E0 - .9, swellUp(1.3, 1), .12, 0);
// ================= E · the pillar erupts =================
const ERUPT = TL.E0 + .45;
T.at(ERUPT - .05, boom(1.2), .5, 0);
T.at(ERUPT, rumble(4.5, 1), .22, 0);
T.at(ERUPT, noise(TL.F0 - ERUPT + .5, { hp: 120, lp: 1800, e: env.swell(.05, 1), amp: 1 }), .09, 0);   // the roaring column
T.at(ERUPT, fire(TL.F0 - ERUPT + .5, 1, .8), .12, 0);
T.at(TL.NOB - .1, mixb(tone(2, note(31), { e: env.swell(.2, 1.6), amp: 1 }), whoosh(1.4, 1800, 200, .7)), .12, 0);   // looking down: a fall in pitch
T.at(TL.NOE - .1, mixb(tone(2, note(55), { e: env.swell(.2, 1.6), amp: .6 }), whoosh(1.4, 200, 3000, .7)), .1, 0);  // looking up: a rise
// ================= F · the boar down, the swan up; ages =================
T.at(TL.F0 - .1, slide(2.4, 900, 90, .8), .06, -.2);
T.at(TL.F0, whoosh(2.4, 2600, 300, 1), .12, 0);
T.at(TL.BOAR - .1, mixb(drum(52, .9, .7), noise(.3, { lp: 900, e: env.pluck(10), amp: .6 })), .14, 0);
T.at(TL.F1 - .1, whoosh(2.4, 300, 3200, 1), .12, 0);
for (let t = TL.F1 + .3; t < TL.F2; t += .42) T.at(t, wingbeat(1, 1), .1, .1);
T.at(TL.SWAN - .05, mixb(chime(note(86), .7, 2), shimmer(.8, [note(93), note(98)], .5, .08)), .08, .2);
T.at(TL.F2 - .1, om(TL.G0 - TL.F2 + .4, note(31), .8), .1, 0);
T.at(TL.F2, wind(TL.G0 - TL.F2 + .4, 3, 1.5), .08, 0);
T.at(TL.AGES - .1, templeBell(52, .6, 5), .06, 0);
// ================= G · too bright; cool down =================
T.at(TL.G0, slide(TL.COOL - TL.G0, 300, 1400, .7), .05, 0);
T.at(TL.G0, noise(TL.COOL - TL.G0, { hp: 200, lp: t => 1200 + 5000 * t / (TL.COOL - TL.G0), e: env.swell(.5, .1), amp: 1 }), .1, 0);
T.at(TL.COOL - .05, mixb(boom(.7), tone(3, t => 140 * Math.exp(-t * .6) + 40, { e: env.swell(.01, 2.5), amp: 1 })), .3, 0);   // the roar sinks
// ================= H · into the hill; dawn =================
T.at(TL.H0, rumble(3.5, .9), .22, 0);
T.at(TL.H0, noise(2.5, { lp: t => 1500 - 1100 * t / 2.5, hp: 60, e: env.swell(.1, 1.5), amp: 1 }), .1, 0);   // hissing, cooling
T.at(TL.ARUNACHALA - .1, mixb(templeBell(55, 1, 6), om(4, note(43), .8)), .14, 0);
T.at(TL.RED - .1, shimmer(1.4, [note(74), note(78), note(81), note(86)], .6, .1), .07, 0);
// ================= I · night, the promise =================
T.at(TL.I0, crickets(TL.J0 - TL.I0 + .3, 1), .03, .3);
T.at(TL.I0, wind(TL.J0 - TL.I0 + .4, 5, 1.5), .05, 0);
T.at(TL.KARTHIGAI - .1, chime(note(79), .6, 3), .06, -.2);
T.at(TL.KRITTIKA - .1, shimmer(1.6, [note(86), note(90), note(93), note(98), note(102), note(105), note(110)], .5, .09), .08, .3);   // seven stars
T.at(TL.SHOW - .2, mixb(tone(2.4, note(43), { e: env.swell(.4, 1.6), amp: .9 }), fire(2, .2, .5)), .08, 0);
// ================= J · 6 PM; the lamp; the summit answers =================
T.at(TL.J0, crowd(TL.K0 - TL.J0 + .5, 1), .07, 0);
T.at(TL.PM6 - .1, mixb(templeBell(60, 1, 4), templeBell(67, .7, 4)), .1, 0);
for (let i = 0; i < 6; i++) T.at(TL.PM6 + .4 + i * .45, templeBell(72 + (i % 2) * 2, .35, 1.6), .05, (i % 2 ? .4 : -.4));
T.at(TL.RAISES - .2, mixb(fire(1.6, .2, 1), noise(1, { hp: 400, lp: 3000, e: env.swell(.3, .5), amp: .6 })), .1, 0);
T.at(TL.SUMMIT - .7, swellUp(TL.ANSWERS - TL.SUMMIT + .55, 1), .13, 0);
const IGN = TL.ANSWERS - .15;
T.at(IGN - .03, mixb(boom(1), noise(1.6, { hp: 80, lp: 2200, e: env.pluck(2.2), amp: 1 })), .45, 0);   // the whoomph
T.at(IGN + .1, cheer(4, 1), .14, 0);
T.at(IGN, fire(TL.L0 - IGN + .4, 1, .9), .12, 0);
T.at(IGN + .05, conch(2.4, 311, 1), .08, 0);
// ================= K · the fire close =================
T.at(TL.K0, fire(TL.L0 - TL.K0 + .4, 1.2, 1.2), .14, 0);
T.at(TL.K0, wind(TL.L0 - TL.K0 + .4, 2, 1), .06, 0);
for (const w of [TL.TONNES, TL.KILOMETRE, TL.DAYS11]) T.at(w - .06, mixb(drum(58, .7, .6), chime(note(76), .4, 1.4)), .09, 0);
// ================= L · AROHARA =================
T.at(TL.L0 - .1, whoosh(2.4, 200, 1500, 1), .1, 0);
T.at(TL.L0, crowd(TL.M0 - TL.L0 + 1.5, 1), .08, 0);
T.at(TL.ANNA - .25, cheer(4.5, 1), .22, 0);
T.at(TL.AROHARA - .1, mixb(cheer(3.5, 1.2), boom(.6)), .24, 0);
T.at(TL.AROHARA - .1, conch(3, 311, 1), .1, 0);
T.at(TL.AROHARA, mixb(...[60, 64, 67, 72].map(m => templeBell(m, .5, 4))), .1, 0);
// ================= M · N · calm; the ask =================
T.at(TL.M0, wind(TL.CARD - TL.M0 + .5, 7, 2), .06, 0);
T.at(TL.M0, fire(TL.CARD - TL.M0, .3, .3), .04, 0);
T.at(TL.SEEING - .1, chime(note(74), .5, 3), .06, -.2);
T.at(TL.REMEMBERING - .1, chime(note(79), .5, 3), .06, .2);
T.at(TL.FREE - .1, shimmer(1.6, [note(81), note(86), note(90), note(93)], .5, .1), .08, 0);
T.at(TL.N0, crowd(TL.CARD - TL.N0, .7), .04, 0);
T.at(TL.SEND - .05, plink(note(86), .8), .07, 0);
T.at(TL.SHIVA - .1, mixb(templeBell(57, 1, 5), om(4, note(38), .8)), .12, 0);
// ================= the card =================
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .14, 0);
T.at(TL.CARD + .35, mixb(...[67, 71, 74, 79].map((m) => bell(note(m), 2.2, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.4, amp: .7 }))), .14, 0);
T.at(TL.CARD + .2, drone(TL.END - TL.CARD - .2, note(38), .8), .05, 0);

T.write('assets/deepam_sfx.wav');
console.log('assets/deepam_sfx.wav', TL.END.toFixed(2), 's');
// the mix: the voice over the SFX and the score, normalised to -14 LUFS
const D = TL.END.toFixed(3), score = existsSync('assets/deepam_score_cut.wav') ? 'assets/deepam_score_cut.wav' : null;
const inputs = ['-i', 'assets/deepam_vo.wav', '-i', 'assets/deepam_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,asplit[v][vk];[1:a]volume=0.8[s];[2:a]volume=0.5[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/deepam_mix.wav']);
console.log('assets/deepam_mix.wav', score ? '(with the score)' : '(voice + SFX)');
