// mlk_sfx.mjs: the sound of ad 125, 12 JYOTIRLINGAS Episode 3: Mallikarjuna (src/scenes/mlk.js). Times from the voice
// and the timeline (src/scenes/mlk_vo.js + mlk_tl.js, loaded with vm), in step with the scene.
//   1. the score: a Lyria take (assets/mlk_score_<n>.mp3, --take=n) laid under the picture, dipped to nothing for the
//      silence before the ministers stop him → assets/mlk_score_cut.wav
//   2. the SFX → assets/mlk_sfx.wav
//   3. the mix: the voice over the SFX and the score (ducked under the voice, up under the card), -14 LUFS
//      → assets/mlk_mix.wav
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, thud, rnd, drum, om, wind, drone, crunch, crackle, fire, conch, click, clang, heart } from './sfx.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { VO, TL } = runInNewContext(readFileSync('src/scenes/mlk_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/mlk_tl.js', 'utf8') + '\n;({ VO, TL })');
const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd(), END = TL.END;

// ---------- 1. the score ----------
// take 2 (108.7 s for a 104 s brief) is stretched to the second cut (115.3 s, atempo ~.94): its pulsing open under the
// shadow, its final chord's decay under the card. It drops to almost nothing for the held breath between "his own neck" and the ministers.
const take = args.take || 2, SRC = `assets/mlk_score_${take}.mp3`;
if (existsSync(SRC)) {
  const S0 = (TL.NECK + .35).toFixed(2), S1 = (TL.STOP - .05).toFixed(2), S2 = (TL.STOP + .5).toFixed(2);
  const vol = `volume='if(between(t,${S0},${S1}),0.04,if(between(t,${S1},${S2}),0.04+0.96*(t-${S1})/(${S2}-${S1}),1))':eval=frame`;
  const len = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC]).toString(), tp = Math.min(1, len / (END + .4));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SRC, '-af', `atempo=${tp.toFixed(4)},atrim=0:${END.toFixed(3)},asetpts=PTS-STARTPTS,${vol},afade=t=out:st=${(END - 1.2).toFixed(3)}:d=1.2,apad=whole_dur=${END.toFixed(3)}`, '-ar', '48000', '-ac', '2', 'assets/mlk_score_cut.wav']);
  console.log('assets/mlk_score_cut.wav from', SRC);
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(125);
const lp1 = (b, fc) => { const a = 1 - Math.exp(-TAU * fc / 48000); let l = 0; for (let i = 0; i < b.length; i++) { l += a * (b[i] - l); b[i] = l; } return b; };
const sub = (amp = 1, dur = 3) => mixb(tone(dur, t => 26 + 36 * Math.exp(-t * 2.2), { e: (t, D) => Math.min(1, t / .006) * Math.exp(-t * 1.5), amp }), thud(amp * .9), lp1(noise(dur * .7, { e: env.pluck(2.2), amp: amp * .5 }), 260));
const braam = (amp = 1, dur = 3.4) => lp1(mixb(...[note(31), note(38), note(43), note(31) * 1.004].map((f, i) => tone(dur, t => f * (1 + .002 * Math.sin(t * 5 + i)), { type: 'saw', e: (t, D) => Math.min(1, t / .07) * Math.exp(-t * 1.1), amp: amp * (i === 2 ? .5 : .8) }))), 420);
const riser = (dur, amp = 1) => mixb(noise(dur, { hp: 300, lp: t => 500 + 9000 * (t / dur) ** 2.2, e: (t, D) => (t / D) ** 2.6, amp }), tone(dur, t => 140 * Math.pow(9, t / dur), { type: 'tri', e: (t, D) => (t / D) ** 3, amp: amp * .35 }));
const whine = (dur, amp = 1) => mixb(tone(dur, t => 880 + 900 * (t / dur) ** 2, { e: (t, D) => (t / D) ** 2, amp: amp * .25 }), tone(dur, t => 1320 + 1350 * (t / dur) ** 2, { e: (t, D) => (t / D) ** 2.5, amp: amp * .12 }));
const templeBell = (f = 76, amp = 1, dur = 4) => bell(note(f), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const gong = (amp = 1, dur = 6) => bell(note(38), dur, { partials: [[1, 1], [1.48, .7], [2.1, .55], [2.9, .4], [4.2, .25], [6.1, .12]], k: .5, amp });
const debris = (dur, amp = 1) => { const o = new Float32Array(Math.floor(dur * 48000)); for (let t = 0; t < dur; t += rr(.015, .08)) { const k = Math.exp(-t * 1.6), b = mixb(click(amp * k * rr(.3, 1)), drum(rr(90, 260), amp * k * rr(.1, .4), .08)), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
const crash = (amp = 1) => mixb(sub(amp, 3), crunch(amp), lp1(noise(1.6, { hp: 80, lp: 3000, e: env.pluck(2.5), amp: amp * .7 }), 2400), debris(2.4, amp * .6));
const stamp = (amp = 1) => mixb(thud(amp), drum(60, amp * .7, .3), click(amp * .8), noise(.06, { hp: 800, lp: 4000, e: env.pluck(60), amp: amp * .5 }));
const tick = (amp = 1) => mixb(tone(.05, 1100, { e: env.pluck(90), amp }), noise(.03, { hp: 1500, lp: 5000, e: env.pluck(150), amp: amp * .5 }));
const pop = (amp = 1) => mixb(tone(.12, t => 520 + 900 * Math.exp(-t * 40), { e: env.pluck(30), amp: amp * .4 }), click(amp * .5));
const swoosh = (t, amp = .5) => T.at(t, whoosh(.6, 2000, 500, amp), .05, 0);
const sparkle = (dur, amp = 1) => { const o = new Float32Array(Math.floor((dur + 1.5) * 48000)); for (let t = 0; t < dur; t += rr(.04, .12)) { const b = bell(note(84 + Math.floor(rr(0, 12))), 1.2, { partials: [[1, 1], [2.76, .3]], k: 3, amp: amp * rr(.2, .5) }), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
// a blade: the long metallic ring of steel (drawn, laid against the neck)
const shing = (amp = 1) => mixb(noise(.5, { hp: 3000, lp: 11000, e: env.pluck(6), amp: amp * .5 }), bell(2350, 2.4, { partials: [[1, 1], [1.53, .5], [2.31, .35], [3.4, .2]], k: 1.8, amp: amp * .35 }));
// the sword on stone: a hard clank, its ring, two bounces
const clank = (amp = 1) => mixb(click(amp), noise(.08, { hp: 1200, lp: 9000, e: env.pluck(40), amp: amp * .8 }), clang(note(86), amp * .5), bell(1750, 2.2, { partials: [[1, 1], [1.6, .5], [2.7, .3]], k: 2, amp: amp * .3 }), drum(180, amp * .4, .1));
// a crowd of crickets and the night air (the forest)
const crickets = (dur, amp = 1) => { const o = new Float32Array(Math.floor(dur * 48000)); for (let t = 0; t < dur; t += rr(.18, .4)) { const f = rr(4200, 5200); const b = tone(.07, f, { e: env.hann(), amp: amp * rr(.15, .4), fm: (x) => .3 * Math.sin(x * TAU * 60) }), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
// the heartbeat: beats from t0 to t1, the interval shrinking from d0 to d1
const heartbeats = (t0, t1, d0, d1, amp = 1) => { let t = t0; while (t < t1) { const k = (t - t0) / (t1 - t0); T.at(t, heart(amp * (.7 + .3 * k)), .16, 0); t += lerp(d0, d1, k); } };
const lerp = (a, b, k) => a + (b - a) * k;

// ================= the hook: the shadow, the sword at his throat =================
T.at(0, drone(TL.THIS + .2, note(38), .5), .1, 0);
T.at(0, fire(TL.THIS + .3, .35, .45), .05, -.3);
heartbeats(.05, TL.THIS - .1, .85, .55, .9);
T.at(.15, shing(.8), .1, .2);
T.at(TL.HEAD - .1, whine(.5, .7), .06, 0);
// ================= …in THIS temple: the reveal =================
T.at(TL.THIS - .02, mixb(sub(1.1, 3), braam(.8, 3), templeBell(50, 1, 6)), .18, 0);
T.at(TL.THIS + .05, whoosh(2.2, 300, 2600, .7), .07, 0);
T.at(TL.THIS + .3, wind(2.4, 1, .6), .06, 0);
T.at(TL.THISW + .35, pop(.8), .06, 0);
// ================= March 1677: the map =================
swoosh(TL.ROUTE + 1.05, .6);
{ const a0 = TL.ROUTE + 1.2; [a0, a0 + 1.3, a0 + 2.9].forEach((t, i) => T.at(t, pop(.7), .06, [-.3, .1, .3][i])); T.at(a0 + .1, whoosh(2.9, 400, 1400, .3), .04, 0); T.at(a0 - .9, stamp(.9), .1, 0); T.at(TL.CROWN, tick(.6), .05, 0); }
// ================= a few men, ten days: torches in the forest =================
T.at(TL.FEW - .1, mixb(crickets(TL.PURER - TL.FEW + .4, .5), wind(TL.PURER - TL.FEW + .4, 2, .5)), .06, 0);
T.at(TL.FEW, fire(TL.PURER - TL.FEW, .5, .7), .05, .25);
for (let i = 0; i < 10; i++) T.at(TL.TEN - .1 + i * (TL.PRAY + .3 - TL.TEN + .1) / 9.6, mixb(tick(.6), drum(90 - i * 2, .25, .15)), .07, 0);
// ================= no purer place to die: the hall =================
T.at(TL.PURER - .1, mixb(drone(TL.SWORD - TL.PURER + .8, note(33), .6), templeBell(62, .5, 5)), .09, 0);
T.at(TL.PURER, fire(TL.SWORD - TL.PURER + 4, .4, .5), .05, -.2);
// ================= the sword rises to his neck, then nothing =================
heartbeats(TL.SWORD + .1, TL.NECK + .2, .9, .32, 1);
T.at(TL.RAISED - .25, shing(1), .12, .15);
T.at(TL.RAISED, whine(TL.NECK + .3 - TL.RAISED, 1), .08, 0);
T.at(TL.RAISED, riser(TL.NECK + .3 - TL.RAISED, .5), .06, 0);
// (silence from TL.NECK + .35 to TL.STOP: no SFX)
// ================= his ministers stopped him =================
T.at(TL.STOP - .02, mixb(sub(.9, 2.2), thud(1), noise(.35, { hp: 300, lp: 3000, e: env.pluck(8), amp: .5 })), .2, 0);
T.at(TL.STOP + .1, whoosh(.4, 600, 2500, .5), .06, .3);
{ const land = TL.SWF + .38; T.at(TL.SWF, whoosh(.38, 1200, 400, .4), .05, 0); T.at(land, clank(1.1), .2, 0); T.at(land + .2, clank(.45), .1, .1); T.at(land + .36, clank(.25), .06, .1); }
T.at(TL.BOW - .05, mixb(drone(TL.WHY - TL.BOW + .5, note(45), .4), templeBell(57, .45, 5)), .08, 0);
// ================= what makes this hill so holy =================
T.at(TL.WHY - .1, mixb(wind(TL.ANS - TL.WHY + .4, 3, .8), templeBell(64, .5, 5)), .07, 0);
T.at(TL.WHY + 1.2, templeBell(69, .35, 4), .05, .4);
// ================= the answer: Bhramaramba; a Jyotirlinga and a Shakti Peetha =================
T.at(TL.ANS - .05, mixb(conch(2.6, 311, .55), templeBell(60, .8, 6)), .12, 0);
T.at(TL.BHRAM - .2, mixb(shimmer(2.4, [note(76), note(80), note(83), note(88)], .7, .09), sub(.5, 2)), .1, 0);
T.at(TL.BOTH, whoosh(1.4, 400, 2400, .45), .05, 0);
T.at(TL.JYOTI - .1, mixb(pop(.7), templeBell(57, .5, 4)), .08, .25);
T.at(TL.SHAKTI - .1, mixb(pop(.7), templeBell(64, .5, 4)), .08, -.25);
T.at(TL.SAMEW - .4, mixb(riser(1.2, .35), shimmer(1.6, [note(72), note(79)], .5, .1)), .06, 0);
// ================= Sati: the dance of grief; her neck falls here =================
T.at(TL.SATI - .1, mixb(braam(.7, 3.6), wind(TL.ECHO - TL.SATI, 5, .8)), .12, 0);
{ for (let t = TL.SATI + .1 + .91; t < TL.NECKF - .3; t += 1.3) T.at(t, mixb(drum(42, 1, .9), thud(.7)), .13, 0); }   // his stamps (beat 1.3 s, landing at 70%)
T.at(TL.NECKF - .8, mixb(whoosh(.8, 3000, 500, .6), sparkle(.8, .5)), .08, 0);
T.at(TL.NECKF - .05, mixb(sub(1.1, 3.4), gong(.9, 6), templeBell(55, .8, 6)), .16, 0);
// ================= the echo: a king's sword at his own neck =================
heartbeats(TL.ECHO + .1, TL.ECHONECK + .2, .8, .5, .8);
T.at(TL.ECHO + .2, shing(.7), .08, .15);
T.at(TL.ECHONECK - .1, mixb(whine(.5, .6), thud(.6)), .08, 0);
// ================= the temple's walls =================
T.at(TL.WALLS - .1, mixb(templeBell(60, .7, 5), wind(TL.KDR - TL.WALLS, 4, .6)), .07, 0);
T.at(TL.M183 - .25, mixb(stamp(.7), tick(.6)), .08, -.2); T.at(TL.M183 + .4, mixb(stamp(.6), tick(.6)), .08, .2);
for (let t = TL.CARVED; t < TL.KDR - .3; t += rr(.25, .45)) T.at(t, mixb(click(rr(.3, .6)), drum(rr(400, 700), .15, .05)), .04, rr(-.4, .4));
// ================= Krishnadevaraya: the emperor =================
T.at(TL.KDRN - .3, riser(.3, .6), .06, 0);
T.at(TL.KDRN - .25, mixb(sub(1, 3), braam(.6, 3), templeBell(55, .9, 6), conch(2.2, 294, .45)), .16, 0);
T.at(TL.MIGHT - .1, mixb(drum(44, .9, 1), shimmer(1.8, [note(67), note(71), note(74)], .5, .07)), .1, 0);
T.at(TL.CONQ - .05, mixb(stamp(1.2), drum(40, 1, 1), clang(note(62), .4)), .16, -.15);
T.at(TL.POET - .1, mixb(stamp(1), shimmer(1.6, [note(79), note(83), note(86)], .6, .06)), .14, .15);
for (let i = 0; i < 8; i++) T.at(TL.EIGHT - .1 + i * .12, chime(note(76 + [0, 2, 4, 7, 9, 12, 14, 16][i]), .35, 2), .05, -.6 + i * .17);
T.at(TL.KDR3 - .1, mixb(whoosh(.8, 500, 2000, .4), templeBell(62, .6, 5)), .08, 0);
T.at(TL.MANDAPAS - .2, mixb(pop(.6), pop(.5)), .06, 0);
T.at(TL.GILDED - .45, mixb(riser(1.5, .4), sparkle(1.6, .7)), .08, 0);
T.at(TL.GILDED + 1.05, mixb(shimmer(2.6, [note(74), note(79), note(83), note(86)], .9, .07), templeBell(62, .7, 5)), .12, 0);
T.at(TL.KDR4 - .1, whoosh(.7, 2400, 600, .5), .06, 0);
[TL.TIRU, TL.CHID, TL.CHID + .4, TL.CHID + .6, TL.CHID + .8].forEach((t, i) => T.at(t - .1, pop(.7 - i * .08), .06, [-.3, .3, -.2, .2, 0][i]));
// ================= Shivaji =================
T.at(TL.SHV - .1, whoosh(.7, 400, 2600, .5), .06, 0);
T.at(TL.SHVW - .2, mixb(sub(1.1, 3), drum(40, 1, 1.2), templeBell(52, .9, 6), conch(2.4, 262, .5)), .17, 0);
T.at(TL.SWARAJ - .1, mixb(drum(44, .9, .9), drum(52, .6, .6)), .1, 0);
{ let i = 0; for (let t = TL.SWARAJ + .3; t < TL.SHV2 - .2; t += .33, i++) T.at(t, drum(i % 4 === 0 ? 50 : 64, i % 2 ? .45 : .7, .5), .07, 0); }   // a nagara stride
[TL.GHAT - .05, TL.MONAST - .1, TL.REST - .1].forEach((t, i) => T.at(t, mixb(stamp(1.1), drum(46, .8, .8), clang(note(60 + i * 2), .35)), .15, [-.2, 0, .2][i]));
// one lakh: a rush of rising ticks, then a bell burst
{ let dt = .12; for (let t = TL.LAKHW - .5; t < TL.LAKHW + .45; t += dt) { dt = Math.max(.025, dt * .86); T.at(t, tick(.4), .04, rr(-.3, .3)); } }
T.at(TL.LAKHW + .5, mixb(templeBell(60, 1, 6), templeBell(67, .7, 5), sub(.7, 2), shimmer(2.2, [note(72), note(76), note(79), note(84)], .8, .06)), .15, 0);
// the Shivaji Gopuram: it collapses (October 2012), it rises again
T.at(TL.GOPL - .1, whoosh(.6, 2000, 500, .5), .05, 0); T.at(TL.GOP - .3, pop(.7), .06, 0);
T.at(TL.Y2012 - .05, mixb(stamp(1), drum(52, .7, .5)), .12, 0);
T.at(TL.COLL - .6, riser(.5, .5), .06, 0);
T.at(TL.COLL - .1, mixb(crash(1.3), braam(.6, 2.6)), .2, 0);
T.at(TL.COLL + .3, debris(1.4, .9), .1, .2);
{ let dt = .2; for (let t = TL.ROSE - .15; t < TL.ROSE + .85; t += dt) { dt = Math.max(.04, dt * .82); T.at(t, mixb(click(.6), drum(rr(140, 300), .35, .06)), .05, rr(-.3, .3)); } }
T.at(TL.ROSE + .1, mixb(templeBell(60, 1, 6), sub(.6, 2), shimmer(2.2, [note(72), note(76), note(79), note(84)], .7, .07)), .14, 0);
// ================= the ask, next, the card =================
T.at(TL.ASK, templeBell(64, .7, 5), .07, 0);
T.at(TL.TWO - .1, mixb(stamp(1), drum(56, .7, .4)), .13, 0);
T.at(TL.COMMENTS - .2, mixb(pop(.8), drum(60, .5, .3)), .1, -.3); T.at(TL.COMMENTS, mixb(pop(.8), drum(52, .5, .3)), .1, .3);
T.at(TL.NX0, whoosh(.8, 400, 2600, .5), .05, 0);
T.at(TL.NX0 + .3, mixb(drum(44, .9, 1), shimmer(1.6, [note(72), note(76), note(79)], .5, .05)), .1, 0);
T.at(TL.SOUTH - .1, whoosh(.5, 2400, 500, .5), .06, 0);
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .08, 0);
// a bed under the card, so it keeps music after the score's chord dies away
T.at(TL.CARD - .3, mixb(drone(END - TL.CARD + .3, note(50), .55), om(END - TL.CARD + .3, 110, .3)), .12, 0);
T.at(TL.CARD + 3.1, mixb(...[57, 62, 66, 69].map((m) => bell(note(m), 3, { partials: [[1, 1], [2, .35], [3, .12]], k: 1, amp: .55 }))), .09, 0);
T.at(TL.CARD + .35, mixb(...[62, 67, 71, 74].map((m) => bell(note(m), 2.6, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.2, amp: .7 }))), .1, 0);

T.write('assets/mlk_sfx.wav');
console.log('assets/mlk_sfx.wav', END.toFixed(2), 's');

// ---------- 3. the mix (voice padded before the split, so the score stays up under the card) ----------
const D = END.toFixed(3), score = existsSync('assets/mlk_score_cut.wav') && !args.noscore ? 'assets/mlk_score_cut.wav' : null;
const inputs = ['-i', 'assets/mlk_vo.wav', '-i', 'assets/mlk_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.8[s];[2:a]volume='if(gte(t,${TL.CARD.toFixed(2)}),1.1,0.55)':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a]apad=whole_dur=${D}[v];[v][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/mlk_mix.wav']);
console.log('assets/mlk_mix.wav', score ? '(with the score)' : '(voice + SFX)');
