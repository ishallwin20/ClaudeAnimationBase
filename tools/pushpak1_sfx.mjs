// pushpak1_sfx.mjs: the sound of "Ravana's Pushpak" (src/scenes/pushpak1.js, ad 111) → assets/pushpak1_sfx.wav, then the
// mix with the voice and the Lyria score (assets/pushpak1_score_cut.wav, when there is one) → assets/pushpak1_mix.wav.
// Times come from the voice and the timeline (pushpak1_vo.js + pushpak1_tl.js, loaded with vm), so they follow the picture.
// The arc: high wind and the vimana's little bells → a low hit on STOLE → the build (each part lands with a rise and a
// gold chime; pearls tinkle, stairs climb) → birds chirp, a serpent hisses, hooves → Lakshmi's bell and water → swans'
// wings, bells, a wish-sparkle → a question pluck → the palace (a rising whoosh, a boom) → a deep swell for the
// mountain, air for the cloud → the army (chatter, hops, a settling) → the shape change (a magic rise) → the flight (a
// rushing wind) → the manual (paper, three stamps) → into the sunset → the card.
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, plink, shimmer, note, seed, chime, thud, rnd, drum, om, wind, drone, slide, rumble, wingbeat, chirp, click, fire } from './sfx.mjs';

const TL = runInNewContext(readFileSync('src/scenes/pushpak1_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/pushpak1_tl.js', 'utf8') + '\n;TL');
const T = track(TL.END);
seed(111);
const templeBell = (m = 72, amp = 1, dur = 3) => bell(note(m), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.2, amp });
const tinkles = (dur, amp = 1, rate = 3) => { const out = new Float32Array(Math.ceil(dur * 48000)); for (let t = 0; t < dur; t += (.15 + rnd() * .5) / rate * 3) { const b = bell(note(88 + Math.floor(rnd() * 10)), .9, { partials: [[1, 1], [2.7, .3]], k: 3, amp: amp * (.3 + rnd() * .7) }); const i0 = Math.round(t * 48000); for (let i = 0; i < b.length && i0 + i < out.length; i++) out[i0 + i] += b[i]; } return out; };
const rise = (dur, amp = 1) => noise(dur, { hp: 400, lp: t => 900 + 7000 * (t / dur) ** 2, e: (t, D) => (t / D) ** 2, amp });
const land = (m, amp = 1) => mixb(chime(note(m), .7 * amp, 2.2), thud(.5 * amp));
const boom = (amp = 1) => mixb(drum(36, amp, 2), thud(amp * 1.1), noise(.7, { lp: 700, e: env.pluck(4), amp: amp * .7 }));
const hiss = (dur, amp = 1) => noise(dur, { hp: 3500, lp: 9000, e: env.swell(.15, dur * .6), amp });
const hooves = (dur, amp = 1) => { const out = new Float32Array(Math.ceil(dur * 48000)); for (let t = 0; t < dur; t += .36) for (const d of [0, .07, .16, .22]) { const b = mixb(tone(.06, 180 + rnd() * 40, { e: env.pluck(40), amp }), noise(.03, { hp: 1500, e: env.pluck(60), amp: amp * .4 })); const i0 = Math.round((t + d) * 48000); for (let i = 0; i < b.length && i0 + i < out.length; i++) out[i0 + i] += b[i]; } return out; };
const water = (dur, amp = 1) => noise(dur, { hp: 900, lp: 5000, e: env.swell(.3, .5), amp: amp * .6 });
const chatter = (dur, amp = 1) => { const b = noise(dur, { hp: 300, lp: 2600, e: env.swell(.4, .6), amp }); for (let i = 0; i < b.length; i++) { const t = i / 48000; b[i] *= .6 + .4 * Math.sin(t * 7 + Math.sin(t * 2.3) * 3); } return b; };
const paper = (amp = 1) => noise(.5, { hp: 1800, lp: 8000, e: env.swell(.05, .35), amp });
const stamp = (amp = 1) => mixb(thud(amp * 1.2), drum(90, amp * .7, .3), noise(.08, { hp: 600, lp: 4000, e: env.pluck(30), amp: amp * .8 }));

// ================= A · the hook: high wind, the bells of the vimana =================
T.at(0, mixb(chime(note(79), .8, 3), shimmer(1.2, [note(86), note(91), note(95)], .5, .08)), .12, 0);
T.at(0, wind(TL.B0 + .6, 1, 1.2), .07, 0);
T.at(0, tinkles(TL.B0 + .4, .6), .035, .2);
T.at(TL.PUSHPAK0 - .1, templeBell(67, .6, 4), .05, -.2);
// ================= B · stolen =================
T.at(TL.B0 - .2, whoosh(1, 2000, 300, .8), .07, 0);
T.at(TL.STOLE - .05, mixb(boom(.8), slide(1.4, 160, 70, .5)), .3, 0);
T.at(TL.B0, wind(TL.C0 - TL.B0 + .4, 3, 1), .06, 0);
// ================= C · the build =================
T.at(TL.C0 - .3, rise(.5, .7), .06, 0);
T.at(TL.PILLARS - .15, rise(.6, 1), .07, 0); T.at(TL.PILLARS + .35, land(72, 1), .12, -.2);
T.at(TL.ARCHES - .15, rise(.6, 1), .07, 0); T.at(TL.ARCHES + .35, land(76, 1), .12, .2);
T.at(TL.PEARLS - .1, tinkles(1.4, 1, 6), .07, 0); T.at(TL.PEARLS + .35, land(79, .8), .1, 0);
for (let i = 0; i < 8; i++) T.at(TL.STAIRS - .1 + i * .09, plink(note(67 + i * 2), .6), .06, -.3 + i * .08);
T.at(TL.GEMS - .05, shimmer(1, [note(84), note(88), note(91), note(96)], .6, .06), .08, 0);
T.at(TL.C0, wind(TL.D0 - TL.C0 + .4, 4, 1), .04, 0);
// ================= D · birds, serpents, horses =================
T.at(TL.BIRDS - .1, land(81, .7), .08, 0);
for (let i = 0; i < 5; i++) T.at(TL.BIRDS + .1 + i * .28 + rnd() * .1, chirp(.8), .05, (i % 2 ? .4 : -.4));
T.at(TL.SERP - .15, hiss(1.2, 1), .07, -.2); T.at(TL.SERP + .1, land(69, .7), .08, 0);
T.at(TL.HORSES - .2, hooves(1.6, 1), .08, .2); T.at(TL.HORSES + .1, land(74, .6), .07, 0);
// ================= E · Lakshmi =================
T.at(TL.E0, water(TL.F0 - TL.E0 + .3, 1), .03, 0);
T.at(TL.LAKSHMI - .15, mixb(templeBell(64, 1, 5), shimmer(1.4, [note(81), note(84), note(88), note(93)], .6, .1)), .12, 0);
T.at(TL.ELEPH - .05, om(2.5, note(43), .7), .06, 0);
// ================= F · swans, bells, trees =================
for (let i = 0; i < 4; i++) T.at(TL.SWANS - .1 + i * .3, wingbeat(1, 1), .08, .2);
T.at(TL.BELLS - .1, tinkles(1.6, 1.2, 8), .09, 0);
T.at(TL.BELLS, templeBell(76, .5, 2.5), .06, -.3);
T.at(TL.TREES - .1, land(77, .6), .07, 0);
T.at(TL.WISH - .1, shimmer(1.4, [note(88), note(91), note(95), note(100)], .7, .09), .09, 0);
// ================= G · how big? the palace =================
T.at(TL.BIG - .05, plink(note(74), .8), .07, 0);
T.at(TL.HALF - .05, mixb(drum(60, .6, .5), chime(note(71), .5, 1.6)), .08, 0);
T.at(TL.G1 - .2, mixb(rise(1.4, 1), whoosh(2.2, 200, 2600, .9)), .12, 0);
T.at(TL.PALACE - .05, boom(1), .32, 0);
T.at(TL.PALACE, wind(TL.H0 - TL.PALACE + .4, 6, 1), .07, 0);
T.at(TL.INSIDE - .05, mixb(plink(note(86), 1), chime(note(81), .5, 2)), .09, 0);
// ================= H · no size; mountain; cloud =================
T.at(TL.H0 - .2, whoosh(1, 2600, 400, .7), .08, 0);
T.at(TL.NO - .05, om(2.2, note(38), .8), .08, 0);
T.at(TL.MOUNTAIN - .2, mixb(rumble(2, .8), drum(40, .7, 1.4)), .14, 0);
T.at(TL.CLOUD - .2, mixb(whoosh(1.8, 600, 3000, .8), wind(1.8, 8, .8)), .1, 0);
// ================= I · the army; J · the shape =================
T.at(TL.I0, chatter(TL.J0 - TL.I0 + .5, 1), .045, 0);
for (let t = TL.ARMY - .3; t < TL.COMF; t += .09 + rnd() * .12) T.at(t, mixb(thud(.4 + rnd() * .3), click(.4)), .03, rnd() - .5);
T.at(TL.COMF - .05, noise(1.2, { hp: 200, lp: 1600, e: env.swell(.2, .8), amp: .8 }), .06, 0);   // settling
T.at(TL.SHAPE - .4, mixb(slide(1.8, 220, 880, .5), rise(1.6, .8)), .1, 0);
T.at(TL.WILL - .05, mixb(chime(note(79), .8, 2.5), shimmer(1.4, [note(86), note(91), note(95), note(98)], .6, .07)), .11, 0);
// ================= K · the flight =================
T.at(TL.K0 - .2, whoosh(1.4, 300, 3500, 1), .14, 0);
T.at(TL.K0, noise(TL.L0 - TL.K0 + .3, { hp: 150, lp: 3200, e: env.swell(.2, .5), amp: 1 }), .1, 0);
T.at(TL.THOUGHT - .1, whoosh(1.2, 600, 4000, .9), .1, .3);
T.at(TL.MIND - .1, mixb(om(2, note(50), .6), shimmer(1, [note(83), note(88)], .5, .1)), .08, 0);
T.at(TL.HOT - .1, fire(.9, .8, .2), .1, -.3);
T.at(TL.COLD - .1, shimmer(.9, [note(96), note(100), note(103)], .6, .05), .08, .3);
// ================= L · the manual =================
T.at(TL.L0, wind(TL.M0 - TL.L0 + .3, 9, 1), .05, 0);
T.at(TL.MANUAL - .5, paper(1), .1, 0);
T.at(TL.Y1918 - .05, stamp(.9), .22, -.1);
T.at(TL.Y1974 - .05, stamp(.9), .22, .1);
T.at(TL.NONE - .05, mixb(stamp(1.3), boom(.5)), .32, 0);
// ================= M · into the sunset =================
T.at(TL.M0 - .2, whoosh(1.2, 2200, 500, .7), .08, 0);
T.at(TL.M0, wind(TL.CARD - TL.M0 + .4, 12, 1.5), .07, 0);
T.at(TL.M0, tinkles(TL.CARD - TL.M0, .5), .03, 0);
T.at(TL.FLYQ - .05, chime(note(79), .6, 2.5), .07, 0);
T.at(TL.PART2 - .05, mixb(drum(48, .9, 1), templeBell(62, .7, 3)), .15, 0);
// ================= the card =================
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .12, 0);
T.at(TL.CARD + .35, mixb(...[67, 71, 74, 79].map((m) => bell(note(m), 2.2, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.4, amp: .7 }))), .13, 0);
T.at(TL.CARD + .2, drone(TL.END - TL.CARD - .2, note(43), .8), .05, 0);

T.write('assets/pushpak1_sfx.wav');
console.log('assets/pushpak1_sfx.wav', TL.END.toFixed(2), 's');
// the score: take 2 fits (78.2 s, no offset); cut to length with a fade at the end
if (existsSync('assets/pushpak1_score_2.mp3')) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/pushpak1_score_2.mp3', '-af', `atrim=0:${TL.END.toFixed(3)},afade=t=out:st=${(TL.END - 2).toFixed(2)}:d=2`, '-ar', '48000', '-ac', '2', 'assets/pushpak1_score_cut.wav']);
// the mix: the voice over the SFX and the score (ducked under the voice), normalised to -14 LUFS
const D = TL.END.toFixed(3), score = existsSync('assets/pushpak1_score_cut.wav') ? 'assets/pushpak1_score_cut.wav' : null;
const inputs = ['-i', 'assets/pushpak1_vo.wav', '-i', 'assets/pushpak1_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,asplit[v][vk];[1:a]volume=0.8[s];[2:a]volume=0.45[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/pushpak1_mix.wav']);
console.log('assets/pushpak1_mix.wav', score ? '(with the score)' : '(voice + SFX)');
