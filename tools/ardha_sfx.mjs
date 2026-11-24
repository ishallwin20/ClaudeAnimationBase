// ardha_sfx.mjs: the sound of "Half of him is Parvati" (src/scenes/ardha.js) → assets/ardha_sfx.wav, then the mix with the
// voice and the Lyria score (assets/ardha_score_cut.wav, cut from take 3 started .3 s late so its hits land on DARK, the
// suns, the merge and the name) → assets/ardha_mix.wav. Times come from the voice and the timeline (ardha_vo.js +
// ardha_tl.js, loaded with vm), so they follow the picture.
// The arc: the hook (a boom and a bell, the crowd, the gate's swell, a shimmer down the seam) → Kailash (wind, tiptoes,
// the hands closing) → sun, moon, fire (three chimes) → DARK (a boom, the sound drops away, a heartbeat, a clock running
// mad) → the light returns (a swell) → sorrow (a low chime) → Kanchi (the river, sand, thunder, the flood roaring, then
// receding) → Arunachala (a bell and om) → tapas (five fires catching) → the vow (om) → Krittika (seven star chimes) →
// the blaze (a rising whine, a white-out boom) → he steps out (a deep hit) → Part 1's crowd and fire → the moon (soft
// chimes) → the merge (a bloom) → camphor and sindoor (a high bell, a low bell) → ARDHANARISHVARA (bells, conch) → the
// temple at night (crowd, bells), he comes out (cheers), goes back in, the summit lights (whoomph, cheer, conch) → card.
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, plink, shimmer, note, seed, chime, thud, rnd, drum, om, conch, wind, drone, slide, fire, rumble, heart, click, thunder, torrent, splash, crunch } from './sfx.mjs';

const TL = runInNewContext(readFileSync('src/scenes/ardha_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/ardha_tl.js', 'utf8') + '\n;TL');
const T = track(TL.END);
seed(112);
const templeBell = (f = 76, amp = 1, dur = 4) => bell(note(f), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const swellUp = (dur, amp = 1) => noise(dur, { hp: 300, lp: t => 800 + 9000 * (t / dur) ** 2, e: (t, D) => (t / D) ** 2.2, amp });
const boom = (amp = 1) => mixb(drum(34, amp, 2.2), thud(amp * 1.2), noise(.8, { lp: 700, e: env.pluck(4), amp: amp * .8 }));
const crowd = (dur, k = 1, rate = .6) => { const b = noise(dur, { hp: 280, lp: 2400, e: env.swell(.6, .8), amp: 1 }); for (let i = 0; i < b.length; i++) { const t = i / 48000; b[i] *= k * (.75 + .25 * Math.sin(t * rate * 6.28) * Math.sin(t * 1.7 + 1)); } return b; };
const cheer = (dur, amp = 1) => { const b = noise(dur, { hp: 400, lp: 3200, e: env.swell(.25, dur * .6), amp }); for (let i = 0; i < b.length; i++) { const t = i / 48000; b[i] *= .7 + .3 * Math.sin(t * 9 + Math.sin(t * 3)); } return b; };
const crickets = (dur, amp = 1) => { const o = []; for (let t = 0; t < dur; t += .5 + rnd() * .4) { const f = 4200 + rnd() * 600; for (let k = 0; k < 3; k++) o.push({ t: t + k * .06, b: tone(.035, f, { e: env.hann(), amp: amp * (.5 + rnd() * .5) }) }); } const b = new Float32Array(Math.ceil(dur * 48000)); for (const { t, b: s } of o) { const i0 = Math.round(t * 48000); for (let i = 0; i < s.length && i0 + i < b.length; i++) b[i0 + i] += s[i]; } return b; };
const river = (dur, amp = 1) => noise(dur, { hp: 200, lp: t => 1400 + 500 * Math.sin(t * 1.3), e: env.swell(.8, .8), amp });
const sand = (dur, amp = 1) => noise(dur, { hp: 2500, lp: 9000, e: env.swell(.2, .4), amp });

// ================= A · the hook (sound from frame 0) =================
T.at(0, boom(.9), .3, 0);
T.at(0, templeBell(60, 1, 5), .12, -.2);
T.at(0, crowd(TL.A2 + .4, .9), .05, 0);
T.at(0, fire(TL.A2, .35, .5), .04, .2);
T.at(0, drone(TL.B0, note(38), .9), .05, 0);
T.at(TL.MINUTES - .05, templeBell(67, .5, 3), .06, .3);
T.at(TL.A1 - .4, swellUp(.6, 1), .1, 0);
T.at(TL.A1, mixb(cheer(2, .7), templeBell(72, .5, 2.5)), .1, 0);
T.at(TL.HALF0 - .1, mixb(whoosh(1.2, 300, 6000, .8), shimmer(1.4, [note(81), note(86), note(93)], .5, .08)), .1, 0);
T.at(TL.PARVATI0 - .05, mixb(om(3, note(43), .9), chime(note(74), .6, 3)), .1, 0);
// ================= B · C · Kailash: the game =================
T.at(TL.B0 - .3, whoosh(1.6, 200, 2400, 1), .12, 0);
T.at(TL.B0, wind(TL.D0 - TL.B0 + .5, 2, 1.5), .08, 0);
for (let t = TL.CREPT - .1, i = 0; t < TL.C1; t += .34, i++) T.at(t, plink(note(79 + [0, 3, 5, 7][i % 4]), .5), .035, (i % 2 ? .3 : -.3));   // tiptoes
T.at(TL.COVERED - .1, noise(.4, { hp: 300, lp: 2500, e: env.swell(.15, .2), amp: .7 }), .07, 0);
T.at(TL.EYES - .05, mixb(thud(.4), chime(note(86), .4, 1.5)), .08, 0);
// ================= D · sun, moon, fire; DARK =================
T.at(TL.D0 - .1, whoosh(1.4, 3000, 300, .8), .08, 0);
T.at(TL.SUN - .05, mixb(chime(note(76), .8, 3), tone(2.5, note(64), { e: env.swell(.1, 2), amp: .4 })), .09, -.4);
T.at(TL.MOON - .05, mixb(chime(note(83), .8, 3), tone(2.5, note(71), { e: env.swell(.1, 2), amp: .4 })), .09, .4);
T.at(TL.FIRE - .05, mixb(fire(1.6, 1, .2), noise(.8, { hp: 80, lp: 1800, e: env.pluck(4), amp: .6 })), .1, 0);
T.at(TL.DARK - .9, noise(.9, { hp: 200, lp: t => 6000 - 5600 * t / .9, e: env.swell(.3, .05), amp: 1 }), .1, 0);   // light draining away
T.at(TL.DARK - .03, mixb(boom(1.2), tone(3, t => 90 * Math.exp(-t * .8) + 30, { e: env.swell(.01, 2.5), amp: 1 })), .45, 0);
// ================= E · half a blink; millions of years =================
for (let i = 0; i < 3; i++) T.at(TL.E1 + .1 + i * .85, heart(.8), .14, 0);
T.at(TL.E1, wind(TL.F0 - TL.E1, 6, 1), .04, 0);
for (let t = TL.E2, dt = .3; t < TL.F0 - .05; t += dt, dt = Math.max(.035, dt * .86)) T.at(t, click(.9), .08, (rnd() - .5) * .6);   // a clock running mad
T.at(TL.E2, slide(TL.F0 - TL.E2, 60, 240, .6), .05, 0);
// ================= F · the light returns; her tears =================
T.at(TL.F0 - .4, swellUp(.45, 1), .1, 0);
T.at(TL.F0, mixb(shimmer(2, [note(74), note(79), note(83), note(86), note(91)], .7, .06), templeBell(64, .8, 4)), .12, 0);
T.at(TL.F1, chime(note(62), .6, 4), .07, 0);
// ================= G · "I can't bear a moment without you… go" =================
T.at(TL.MOMENT - .05, chime(note(69), .5, 3), .05, -.2);
T.at(TL.G1 - .2, wind(TL.H0 - TL.G1 + .6, 3, 1), .08, 0);
for (let t = TL.G1 + .1, i = 0; t < TL.H0; t += .48, i++) T.at(t, crunch(.6), .04, (i % 2 ? .2 : -.2));   // her steps in the snow
// ================= H · Kanchi: the river, the sand, the flood =================
T.at(TL.H0 - .2, river(TL.H1 - TL.H0 + .8, 1), .05, 0);
T.at(TL.H0, crickets(TL.H1 - TL.H0, .8), .025, .3);
T.at(TL.KANCHI - .1, chime(note(72), .5, 3), .05, 0);
T.at(TL.SAND - .6, sand(1.4, 1), .05, .1);
T.at(TL.FLOOD - .3, thunder(3.5, 1), .35, 0);
T.at(TL.H1, noise(TL.I0 - TL.H1 + .5, { hp: 1500, lp: 9000, e: env.swell(.4, .6), amp: 1 }), .04, 0);   // rain
T.at(TL.H1 + .2, torrent(TL.LETGO - TL.H1 + 1.4, 1, 1), .22, 0);
T.at(TL.HELD - .1, splash(1), .16, -.1);
T.at(TL.TEST + .15, thunder(2.5, .8), .22, .2);
T.at(TL.NOT - .12, mixb(thunder(2.5, 1.2), boom(.7)), .3, 0);
T.at(TL.LETGO + .2, river(TL.I0 - TL.LETGO + .6, .7), .04, 0);
// ================= I · Arunachala =================
T.at(TL.I0 - .2, whoosh(1.8, 200, 2000, 1), .1, 0);
T.at(TL.ARUNA - .1, mixb(templeBell(55, 1, 6), om(4, note(43), .8)), .14, 0);
// ================= J · tapas: five fires; the vow =================
T.at(TL.J0, fire(TL.K0 - TL.J0 + .2, .8, 1.1), .12, 0);
T.at(TL.J0, drone(TL.K0 - TL.J0, note(36), .8), .05, 0);
for (let i = 0; i < 5; i++) T.at(TL.FIVE - .15 + i * .12, mixb(noise(.7, { hp: 80, lp: 2200, e: env.pluck(4), amp: .7 }), drum(50 + i * 4, .5, .5)), .09, (i - 2) * .25);
T.at(TL.NEVER - .1, mixb(om(TL.K0 - TL.NEVER + 1, note(38), 1), templeBell(57, .7, 4)), .1, 0);
// ================= K · Krittika night; the blaze; he steps out =================
T.at(TL.K0, crickets(TL.BLAZED - TL.K0, 1), .03, .3);
T.at(TL.KRITTIKA - .1, shimmer(1.6, [note(86), note(90), note(93), note(98), note(102), note(105), note(110)], .5, .09), .08, .3);   // seven stars
T.at(TL.BLAZED - .3, mixb(rumble(3, 1), fire(2.6, .3, 1.2)), .22, 0);
T.at(TL.BRIGHTER - .2, slide(TL.SUNS - TL.BRIGHTER + .1, 300, 2200, .7), .06, 0);
T.at(TL.BRIGHTER - .2, swellUp(TL.SUNS - TL.BRIGHTER + .1, 1), .14, 0);
T.at(TL.SUNS - .12, mixb(boom(1.3), noise(2, { hp: 60, lp: 4000, e: env.pluck(1.8), amp: 1 })), .5, 0);
T.at(TL.SUNS, shimmer(2.5, [note(86), note(91), note(95), note(98)], .6, .1), .1, 0);
T.at(TL.STEPPED - .1, mixb(drum(40, 1, 1.6), om(3, note(40), 1)), .2, 0);
// ================= L · she asks; Part 1's fire =================
T.at(TL.LIGHT - .1, chime(note(79), .6, 3), .06, 0);
T.at(TL.L1 - .2, crowd(TL.M0 - TL.L1 + .5, .9), .06, 0);
T.at(TL.L1, fire(TL.M0 - TL.L1 + .2, .5, .5), .05, 0);
T.at(TL.PART1 - .05, templeBell(64, .8, 4), .1, 0);
// ================= M · the moon =================
T.at(TL.M0, wind(TL.N0 - TL.M0 + .5, 7, 1.2), .06, 0);
T.at(TL.M0, crickets(TL.N0 - TL.M0 + .3, .8), .025, -.3);
T.at(TL.MOON2 - .05, chime(note(81), .5, 3), .06, -.2);
T.at(TL.MOONLIGHT - .05, shimmer(1.6, [note(86), note(88), note(93)], .5, .09), .07, .2);
// ================= N · the merge: camphor and sindoor =================
T.at(TL.DREW - .2, swellUp(TL.MERGE - TL.DREW + .2, 1), .12, 0);
T.at(TL.MERGE - .03, mixb(boom(.9), shimmer(2.5, [note(74), note(79), note(83), note(86), note(91)], .8, .05), templeBell(57, 1, 6)), .3, 0);
T.at(TL.CAMPHOR - .05, chime(note(88), .7, 3), .08, -.4);
T.at(TL.SINDOOR - .05, mixb(templeBell(60, .7, 4), tone(2.5, note(48), { e: env.swell(.05, 2), amp: .5 })), .1, .4);
// ================= O · ARDHANARISHVARA =================
T.at(TL.LEFT - .05, chime(note(76), .5, 2.5), .05, .3);
T.at(TL.NAME - .08, mixb(...[55, 60, 64, 67].map(m => templeBell(m, .6, 5)), om(4, note(36), .9)), .2, 0);
T.at(TL.NAME, conch(2.8, 311, 1), .09, 0);
// ================= P · Deepam night at the temple; he comes out, goes back in; the summit is lit =================
T.at(TL.P0 - .2, whoosh(1.6, 300, 2200, .8), .08, 0);
T.at(TL.P0, crowd(TL.END - TL.P0 - 4, 1), .07, 0);
T.at(TL.DEEPAM - .1, mixb(templeBell(60, 1, 4), templeBell(67, .7, 4)), .1, 0);
for (let i = 0; i < 6; i++) T.at(TL.DEEPAM + .4 + i * .45, templeBell(72 + (i % 2) * 2, .35, 1.6), .05, (i % 2 ? .4 : -.4));
T.at(TL.P1 - .3, swellUp(.6, 1), .1, 0);
T.at(TL.OUT - .2, cheer(3, 1), .14, 0);
T.at(TL.BACK - .1, whoosh(1.2, 2400, 300, .6), .06, 0);
T.at(TL.IGNITE - .6, swellUp(.65, 1), .12, 0);
T.at(TL.IGNITE - .03, mixb(boom(1), noise(1.6, { hp: 80, lp: 2200, e: env.pluck(2.2), amp: 1 })), .4, 0);
T.at(TL.IGNITE + .1, cheer(4, 1.1), .16, 0);
T.at(TL.IGNITE, fire(TL.CARD - TL.IGNITE, 1, .6), .1, 0);
T.at(TL.IGNITE + .05, conch(2.4, 311, 1), .08, 0);
T.at(TL.SEND - .05, plink(note(86), .8), .07, 0);
// ================= the card =================
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .14, 0);
T.at(TL.CARD + .35, mixb(...[67, 71, 74, 79].map((m) => bell(note(m), 2.2, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.4, amp: .7 }))), .14, 0);
T.at(TL.CARD + .2, drone(TL.END - TL.CARD - .2, note(38), .8), .06, 0);
T.at(TL.CARD + 2.6, templeBell(57, .7, 4), .07, 0);

T.write('assets/ardha_sfx.wav');
console.log('assets/ardha_sfx.wav', TL.END.toFixed(2), 's');
// the score: take 3, started .3 s in, faded out under the card
const D = TL.END.toFixed(3);
if (!existsSync('assets/ardha_score_cut.wav') || process.argv.includes('--recut'))
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/ardha_score_3.mp3', '-af', `adelay=300|300,apad=whole_dur=${D},atrim=0:${D},afade=t=out:st=${(TL.END - 4).toFixed(2)}:d=4`, '-ar', '48000', '-ac', '2', 'assets/ardha_score_cut.wav']);
// the mix: the voice over the SFX and the score, normalised to -14 LUFS
const fc = `[0:a]volume=1.15,asplit[v][vk];[1:a]volume=0.8[s];[2:a]volume=0.5[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/ardha_vo.wav', '-i', 'assets/ardha_sfx.wav', '-i', 'assets/ardha_score_cut.wav', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/ardha_mix.wav']);
console.log('assets/ardha_mix.wav (with the score)');
