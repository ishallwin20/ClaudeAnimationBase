// burial_sfx.mjs: the sound of ad 155, "Hindus did NOT always BURN their dead." (src/scenes/burial.js). Times from the voice
// and the timeline (src/scenes/burial_vo.js + burial_tl.js, loaded with vm), in step with the scene.
//   1. the score: a Lyria take (assets/burial_score_<n>.mp3, --take=n, default 3) laid under the picture → assets/burial_score_cut.wav
//   2. the SFX → assets/burial_sfx.wav
//   3. the mix: the voice over the SFX and the score (ducked under the voice, up under the card), -14 LUFS → assets/burial_mix.wav
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, thud, rnd, drum, om, wind, drone, click, conch, fire, crunch } from './sfx.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { VO, TL } = runInNewContext(readFileSync('src/scenes/burial_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/burial_tl.js', 'utf8') + '\n;({ VO, TL })');
const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd(), END = TL.END;

// ---------- 1. the score: a hush under "Wait… NOT burnt?" and under "NEVER burnt", so the hits land in silence ----------
const take = args.take || 3, SRC = `assets/burial_score_${take}.mp3`;
if (existsSync(SRC)) {
  const dip = (a, b, k) => `between(t,${a.toFixed(2)},${b.toFixed(2)})*${k}`;
  const vol = `volume='1-${dip(TL.WAIT - .2, TL.EARTH + .3, .6)}-${dip(TL.NEVER - .2, TL.NEVERW + .6, .5)}':eval=frame`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SRC, '-af', `atrim=0:${END.toFixed(3)},asetpts=PTS-STARTPTS,${vol},afade=t=out:st=${(END - 1.2).toFixed(3)}:d=1.2,apad=whole_dur=${END.toFixed(3)}`, '-ar', '48000', '-ac', '2', 'assets/burial_score_cut.wav']);
  console.log('assets/burial_score_cut.wav from', SRC);
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(155);
const lp1 = (b, fc) => { const a = 1 - Math.exp(-TAU * fc / 48000); let l = 0; for (let i = 0; i < b.length; i++) { l += a * (b[i] - l); b[i] = l; } return b; };
const sub = (amp = 1, dur = 2.5) => mixb(tone(dur, t => 30 + 34 * Math.exp(-t * 2.4), { e: (t, D) => Math.min(1, t / .006) * Math.exp(-t * 1.7), amp }), lp1(noise(dur * .6, { e: env.pluck(2.4), amp: amp * .4 }), 240));
const templeBell = (m = 64, amp = 1, dur = 5) => bell(note(m), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1, amp });
const gong = (amp = 1, dur = 6) => bell(note(38), dur, { partials: [[1, 1], [1.48, .7], [2.1, .55], [2.9, .4], [4.2, .25]], k: .5, amp });
const riser = (dur, amp = 1) => noise(dur, { hp: 300, lp: t => 500 + 7000 * (t / dur) ** 2.2, e: (t, D) => (t / D) ** 2.4, amp });
const stamp = (amp = 1) => mixb(thud(amp), drum(48, amp * .9, .5), click(amp * .5), sub(amp * .7, 2));
const tick = (amp = 1) => mixb(tone(.05, 1500, { e: env.pluck(90), amp }), noise(.03, { hp: 2000, lp: 6000, e: env.pluck(150), amp: amp * .5 }));
const drop = (amp = 1) => mixb(tone(.12, t => 900 + 1400 * Math.exp(-t * 40), { e: env.pluck(40), amp: amp * .5 }), noise(.05, { hp: 2000, lp: 7000, e: env.pluck(120), amp: amp * .3 }));
// the river at night: low water lapping (slow swells of filtered noise) and a few drips
const river = (dur, amp = 1) => { const o = lp1(noise(dur, { hp: 60, lp: 900, e: (t, D) => Math.min(1, t / 1) * Math.min(1, (D - t) / 1) * (.55 + .45 * Math.sin(t * 1.3) * Math.sin(t * .47 + 1)), amp }), 700);
  for (let t = .5; t < dur - .3; t += rr(.4, 1.1)) { const b = drop(amp * rr(.08, .2)), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
// a spadeful of earth: a dry crunch, a soft thud, grains running
const spade = (amp = 1) => mixb(crunch(amp * .6), thud(amp * .5), lp1(noise(.5, { hp: 800, lp: 5000, e: env.pluck(7), amp: amp * .25 }), 4000));
// cloth: a soft rustle sweeping down
const cloth = (dur, amp = 1) => noise(dur, { hp: t => 1200 - 600 * t / dur, lp: t => 6000 - 3000 * t / dur, e: env.hann(), amp });
// a bone into the clay pot: a dull ceramic tock
const clay = (amp = 1) => mixb(bell(rr(520, 680), .35, { partials: [[1, 1], [2.3, .35], [3.7, .15]], k: 14, amp }), noise(.04, { hp: 900, lp: 4000, e: env.pluck(120), amp: amp * .4 }));
// ignition: the breath of fire catching
const whoomp = (amp = 1) => mixb(noise(1.6, { brown: true, lp: t => 200 + 1600 * Math.min(1, t / .25), e: (t) => Math.min(1, t / .12) * Math.exp(-t * 1.6), amp: amp * 1.4 }), sub(amp * .6, 2));
// ghee on the fire: a hiss
const hiss = (dur, amp = 1) => noise(dur, { hp: 3000, lp: 9000, e: (t, D) => Math.min(1, t / .05) * Math.exp(-t * 2.2), amp });

// ================= the night bank: river, wind, the pyre far off (it burns in the hook shot) =================
T.at(0, river(TL.EARTH + .4, .5), .07, -.2);
T.at(0, wind(TL.EARTH, 0, 1.5), .035, .2);
T.at(0, fire(TL.V15, .5, .7), .05, -.4);
T.at(0, mixb(drone(TL.WAIT, note(38), .35), om(TL.V15, 82, .3)), .07, 0);
T.at(0, mixb(templeBell(57, .8, 5), sub(.6, 2.5)), .1, 0);
T.at(TL.BURN - .05, mixb(drum(50, .5, .5), click(.3)), .07, 0);
// the proof: a riser into the manuscript
T.at(TL.VEDA - 1.1, riser(1.1, .7), .08, 0);
T.at(TL.VEDA - .05, mixb(stamp(.7), noise(.4, { hp: 1500, lp: 7000, e: env.pluck(9), amp: .4 })), .12, 0);
// RV 10.15: the tilt up to the stars; BURNT / NOT BURNT, and the Fathers' lights
T.at(TL.V15 - .1, whoosh(1.4, 300, 3000, .7), .08, 0);
T.at(TL.V15 + .3, shimmer(2, [note(76), note(79), note(83), note(88)], .5, .18), .06, 0);
T.at(TL.BURNT - .05, mixb(tick(.6), chime(note(72), .5, 1.6)), .07, -.4);
T.at(TL.NOT - .05, mixb(tick(.6), chime(note(79), .5, 1.6)), .07, .4);
// ================= WAIT… NOT burnt?: silence, then the hit =================
T.at(TL.WAIT - .05, mixb(whoosh(.5, 3000, 400, .6), click(.5)), .09, 0);
T.at(TL.NOTB - .08, mixb(stamp(1.1), gong(.5, 4)), .17, 0);
T.at(TL.WHAT - .1, mixb(sub(.5, 2), tone(1.4, t => 220 - 60 * t, { e: env.hann(), amp: .25 })), .07, 0);
// ================= RV 10.18: the earth; the cloth; the earth covers him =================
T.at(TL.EARTH - .1, mixb(thud(.7), sub(.6, 2.5), drone(TL.FIRE - TL.EARTH, note(45), .3)), .1, 0);
T.at(TL.EARTHW - .05, templeBell(52, .6, 4), .07, 0);
T.at(TL.COVER - .35, cloth(1.4, .8), .08, 0);
T.at(TL.MOTHER - .05, chime(note(76), .5, 2.2), .06, -.2);
T.at(TL.CHILD - .05, chime(note(81), .45, 2.2), .06, .2);
for (let t = TL.CLOTH + .15, k = 0; t < TL.FIRE - .6; t += rr(.55, .75), k++) T.at(t, spade(rr(.6, .9)), .1, k % 2 ? .25 : -.25);
// ================= RV 10.16: the fire; Agni; to the Fathers =================
T.at(TL.FIRE - .1, whoosh(.9, 3000, 300, .6), .08, 0);
T.at(TL.SIXTEEN - .1, whoomp(1), .16, 0);
T.at(TL.SIXTEEN + .1, fire(TL.FOLLOW - TL.SIXTEEN, .6, 1), .11, 0);
T.at(TL.AGNI - .05, mixb(gong(.6, 5), sub(.5, 2)), .1, 0);
T.at(TL.FATHERS - .5, mixb(riser(.6, .4), shimmer(2.4, [note(79), note(83), note(86), note(91), note(95)], .55, .2)), .07, 0);
// ================= both, in the SAME book =================
T.at(TL.BOTH - .05, whoosh(1, 400, 2600, .6), .08, 0);
[.35, .6, .85].forEach((d, i) => T.at(TL.BOTH + d, mixb(tick(.5), chime(note([67, 71, 74][i]), .35, 1)), .06, [-.4, 0, .4][i]));
T.at(TL.SAMEB - .08, stamp(.9), .14, 0);
T.at(TL.CHOOSE + .05, mixb(tick(.6), drum(90, .3, .2)), .07, -.4);
T.at(TL.CHOOSE + .5, mixb(tick(.6), drum(70, .3, .2)), .07, .4);
// follow
T.at(TL.FOLLOW - .05, mixb(whoosh(1.6, 300, 3600, .6), chime(note(84), .7, 1.2)), .08, 0);
T.at(TL.FOLLOW + 1.55, click(.6), .07, .2);
// ================= the bones: gathered, the pot buried =================
T.at(TL.BONES - .1, mixb(whoosh(.8, 2500, 400, .6), sub(.5, 2)), .1, 0);
T.at(TL.BONES, river(TL.TODAY - TL.BONES, .35), .05, .2);
T.at(TL.BOTHW - .05, chime(note(72), .5, 1.8), .06, 0);
{ const a = TL.GATHER + .1, b = TL.BURIED - .2; for (let i = 0; i < 9; i++) { const t0 = a + (b - a) * (i / 9 + .08); T.at(t0 + .15, clay(rr(.5, .8)), .07, rr(-.15, .15)); } }
T.at(TL.BURIED, mixb(whoosh(1, 1500, 300, .4), thud(.35)), .07, 0);
T.at(TL.BURIED + 1.0, mixb(thud(.6), clay(.5)), .09, 0);
T.at(TL.BURIED + 1.32, clay(.9), .09, 0);
for (let t = TL.BURIED + 1.4; t < TL.TODAY - .4; t += rr(.4, .55)) T.at(t, spade(rr(.5, .8)), .09, rr(-.2, .2));
T.at(TL.MOTHERE - .1, templeBell(55, .7, 4.5), .08, 0);
// ================= today: the asthi to Ganga =================
T.at(TL.TODAY - .1, mixb(whoosh(.9, 3000, 500, .5)), .08, 0);
T.at(TL.TODAY, river(TL.NEVER - TL.TODAY + .4, .8), .09, 0);
T.at(TL.TODAY + .4, noise(TL.NEVER - TL.TODAY - .6, { hp: 1500, lp: 6000, e: env.swell(.4, .6), amp: .25 }), .05, -.2);
T.at(TL.GANGA - .3, conch(2.6, 233, .35), .06, 0);
T.at(TL.GANGA - .05, chime(note(81), .6, 2.5), .07, 0);
// ================= NEVER burnt =================
T.at(TL.NEVER - .05, mixb(whoosh(.5, 3000, 500, .5), wind(TL.CHILDB - TL.NEVER, 2, .4)), .06, 0);
T.at(TL.NEVERW - .08, mixb(stamp(1.1), gong(.5, 4)), .17, 0);
// a child: soft, small bells; NO fire: a lamp snuffed
T.at(TL.CHILDB - .05, mixb(...[76, 79, 83].map((m, i) => bell(note(m), 2, { partials: [[1, 1], [2, .2]], k: 2, amp: .3 }))), .06, 0);
T.at(TL.TWO - .05, chime(note(88), .35, 1.6), .05, .3);
T.at(TL.NOFIRE - .05, mixb(noise(.35, { hp: 1500, lp: 5000, e: env.pluck(9), amp: .4 }), thud(.3)), .08, 0);
// a sannyasi in samadhi: om and a temple bell
T.at(TL.SANN - .1, mixb(om(TL.WHY - TL.SANN + .2, 98, .5), templeBell(57, .7, 5)), .09, 0);
T.at(TL.SAMADHI - .05, mixb(chime(note(74), .6, 2.6), sub(.3, 2)), .07, 0);
// ================= why fire? antyeshti: the last yagna =================
T.at(TL.WHY - .1, mixb(whoosh(1, 300, 2600, .6), sub(.5, 2)), .09, 0);
T.at(TL.WHY, fire(TL.ASK - TL.WHY, .6, 1), .11, 0);
T.at(TL.ANTY - .1, mixb(templeBell(52, .7, 4.5), drum(55, .4, .5)), .09, 0);
T.at(TL.ANTYW - .05, chime(note(79), .5, 2), .06, 0);
T.at(TL.LAST, hiss(1.6, .55), .08, .1);
T.at(TL.LAST + .45, whoomp(.8), .13, 0);
T.at(TL.OFFER - .1, mixb(gong(.55, 5), shimmer(2.2, [note(74), note(79), note(83), note(86)], .5, .2)), .09, 0);
T.at(TL.HOME - .6, mixb(riser(.6, .4), shimmer(3, [note(81), note(86), note(88), note(93), note(98)], .55, .25)), .08, 0);
T.at(TL.HOME - .05, sub(.6, 3), .1, 0);
// ================= the ask: which river? =================
T.at(TL.ASK - .1, mixb(whoosh(1.2, 2500, 400, .5), river(TL.CARD - TL.ASK + .5, .7)), .09, 0);
for (let i = 0; i < 8; i++) T.at(TL.ASK + .3 + i * .22, mixb(tick(.4), chime(note([72, 74, 76, 79, 81, 84, 86, 88][i]), .3, 1)), .05, i % 2 ? .4 : -.4);
T.at(TL.RIVER - .15, mixb(stamp(.7), chime(note(81), .6, 1.6)), .12, 0);
// ================= the card =================
T.at(TL.CARD - .3, mixb(whoosh(.7, 400, 3200), drone(END - TL.CARD + .3, note(50), .4)), .09, 0);
T.at(TL.CARD + .35, mixb(...[62, 67, 71, 74].map((m) => bell(note(m), 2.6, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.2, amp: .7 }))), .09, 0);
T.at(TL.CARD + 3.1, mixb(...[57, 62, 66, 69].map((m) => bell(note(m), 3, { partials: [[1, 1], [2, .35], [3, .12]], k: 1, amp: .55 }))), .08, 0);

T.write('assets/burial_sfx.wav');
console.log('assets/burial_sfx.wav', END.toFixed(2), 's');

// ---------- 3. the mix (voice padded before the split, so the score stays up under the card) ----------
const D = END.toFixed(3), score = existsSync('assets/burial_score_cut.wav') && !args.noscore ? 'assets/burial_score_cut.wav' : null;
const inputs = ['-i', 'assets/burial_vo.wav', '-i', 'assets/burial_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.85[s];[2:a]volume='if(gte(t,${TL.CARD.toFixed(2)}),1.1,0.55)':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a]apad=whole_dur=${D}[v];[v][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/burial_mix.wav']);
console.log('assets/burial_mix.wav', score ? '(with the score)' : '(voice + SFX)');
