// mhk_sfx.mjs: the sound of 12 JYOTIRLINGAS Episode 5, MAHAKAL (src/scenes/mhk.js). Times from the voice and the
// timeline (src/scenes/mhk_vo.js + mhk_tl.js, loaded with vm), in step with the scene.
//   1. the score: a Lyria take (assets/mhk_score_<n>.mp3, --take=n) laid under the picture → assets/mhk_score_cut.wav
//   2. the SFX → assets/mhk_sfx.wav
//   3. the mix: the voice over the SFX and the score (ducked under the voice, up under the card), -14 LUFS
//      → assets/mhk_mix.wav
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, thud, rnd, drum, om, wind, drone, crunch, crackle, fire, conch, click, clang, heart } from './sfx.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { VO, TL } = runInNewContext(readFileSync('src/scenes/mhk_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/mhk_tl.js', 'utf8') + '\n;({ VO, TL })');
const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd(), END = TL.END;

// ---------- 1. the score ----------
// take 1 (118.1 s for a 112 s brief) is squeezed to the picture; it dips under the prayer and the held breath before the
// earth splits.
const take = args.take || 1, SRC = `assets/mhk_score_${take}.mp3`;
if (existsSync(SRC)) {
  const dip = (a, b, k) => `between(t,${a.toFixed(2)},${b.toFixed(2)})*${k}`;
  const vol = `volume='1-${dip(TL.PRAY + .5, TL.KILL, .75)}-${dip(TL.HEAR, TL.SPLITW - .4, .85)}':eval=frame`;
  const len = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC]).toString(), tp = Math.min(1, len / (END + .4));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SRC, '-af', `atempo=${tp.toFixed(4)},atrim=0:${END.toFixed(3)},asetpts=PTS-STARTPTS,${vol},afade=t=out:st=${(END - 1.2).toFixed(3)}:d=1.2,apad=whole_dur=${END.toFixed(3)}`, '-ar', '48000', '-ac', '2', 'assets/mhk_score_cut.wav']);
  console.log('assets/mhk_score_cut.wav from', SRC);
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(126);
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


// a demon's growl: a low saw with a rough noise under it
const growl = (dur = 1.4, amp = 1) => mixb(lp1(tone(dur, t => 62 + 10 * Math.sin(t * 23), { type: 'saw', e: (t, D) => Math.min(1, t / .05) * Math.exp(-t * 1.6), amp: amp * .6 }), 900), lp1(noise(dur, { hp: 60, lp: 700, e: (t, D) => Math.min(1, t / .05) * Math.exp(-t * 1.8), amp: amp * .5 }), 500));
// thunder: a crack, then the roll
const thunder = (amp = 1) => mixb(click(amp), lp1(noise(4, { hp: 30, lp: 2600, e: (t, D) => Math.min(1, t / .01) * Math.exp(-t * .9) * (.7 + .3 * Math.sin(t * 9)), amp: amp * .9 }), 900), sub(amp * .6, 3));
// a crowd's footsteps and murmur, far
const host = (dur, amp = 1) => { const o = new Float32Array(Math.floor(dur * 48000)); for (let t = 0; t < dur; t += rr(.05, .14)) { const b = drum(rr(55, 95), amp * rr(.1, .3), .12), s = Math.floor(t * 48000); for (let i = 0; i < b.length && s + i < o.length; i++) o[s + i] += b[i]; } return mixb(o, lp1(noise(dur, { hp: 80, lp: 900, e: env.hann(), amp: amp * .35 }), 700)); };

// ================= the hook: the clay linga at night; the earth cracks =================
T.at(0, mixb(drone(TL.CRACK + .5, note(36), .5), fire(TL.IDENT, .35, .4), crickets(TL.IDENT, .25)), .1, 0);
heartbeats(.4, TL.CRACK, 1, .75, .8);
T.at(TL.GODS0 - .05, braam(.45, 2.4), .08, 0);
T.at(TL.EARTH0, riser(TL.CRACKW - TL.EARTH0, .7), .08, 0);
T.at(TL.CRACKW - .03, crash(1.1), .2, 0);
T.at(TL.OPENW - .05, mixb(gong(.8, 5), om(2.6, 110, .5)), .12, 0);
// the ident: the pillar
T.at(TL.IDENT + .2, mixb(whoosh(.8, 300, 3000, .6), shimmer(2.4, [note(72), note(76), note(79), note(84)], .7, .1)), .1, 0);
T.at(TL.MAHAKALW - .05, mixb(templeBell(52, 1, 6), sub(.6, 2.5)), .14, 0);
// Avantika at dawn; the family at the fire; every day
T.at(TL.AVANTI, mixb(templeBell(64, .7, 6), wind(TL.DUSH - TL.AVANTI, 6, .45), conch(2.6, 311, .35)), .08, 0);
T.at(TL.FATHER, fire(TL.DAILY - TL.FATHER, .5, .4), .07, .2);
[TL.S1, TL.S2, TL.S3, TL.S4].forEach((a, i) => T.at(a - .05, chime(note(72 + [0, 4, 7, 12][i]), .5, 2.4), .06, -.3 + i * .2));
T.at(TL.DAILY, mixb(templeBell(60, .7, 5), whoosh(2.4, 500, 1800, .3)), .07, 0);
T.at(TL.WORSH, templeBell(67, .6, 5), .06, 0);
// Dushana: the storm, the boons, the gods fall, the order
T.at(TL.DUSH - .2, mixb(thunder(1), wind(TL.ORDER - TL.DUSH, 7, .8)), .14, 0);
T.at(TL.DUSHW - .05, mixb(growl(1.6, 1), braam(.8, 3)), .15, 0);
T.at(TL.BRAHMA - .3, mixb(shimmer(2, [note(76), note(80), note(83)], .5, .12), whoosh(1.4, 3000, 500, .4)), .08, 0);
T.at(TL.BRAHMA + 1.05, mixb(sub(.9, 3), gong(.6, 4)), .12, 0);
T.at(TL.DEFEAT - .3, mixb(thunder(.8), ...[0, .25, .5, .75].map(d => whoosh(.6, 3000, 400, .3))), .12, 0);
T.at(TL.DEFEAT + .2, growl(1.4, .8), .1, 0);
[TL.NO1, TL.NO2, TL.NO3].forEach(a => T.at(a - .03, mixb(stamp(1.1), drum(44, .8, .6)), .14, 0));
// the fires go dark
T.at(TL.DARK + .3, mixb(...[0, .5, 1, 1.5, 2].map(d => noise(.6, { hp: 300, lp: 3000, e: env.pluck(4), amp: .12 }))), .06, 0);
T.at(TL.DARK, wind(TL.MARCH - TL.DARK + .5, 8, .6), .07, 0);
T.at(TL.DARKW - .05, mixb(thud(.7), drone(2.2, note(33), .4)), .1, 0);
// the army; the four giants; the people run
T.at(TL.MARCH - .2, mixb(host(TL.ANSWER - TL.MARCH, .9), drone(TL.ANSWER - TL.MARCH, note(31), .45)), .1, 0);
T.at(TL.ARMYW - .1, mixb(drum(42, .9, 1), thud(.6)), .12, 0);
[0, 1, 2, 3].forEach(i => T.at(TL.GIANT - .4 + i * .32, mixb(sub(.8, 2.4), growl(1.2, .6)), .12, -.4 + i * .27));
T.at(TL.RAN, mixb(whoosh(1.2, 600, 2400, .4), fire(TL.KILL - TL.RAN, .4, .4)), .08, 0);
T.at(TL.DEMONS - .05, braam(.5, 2), .08, 0);
// the brothers' answer; they sit to pray (quiet)
T.at(TL.NOARMY - .03, mixb(stamp(.7), drum(56, .5, .3)), .1, -.3);
T.at(TL.NOWEAP - .03, mixb(stamp(.7), drum(56, .5, .3)), .1, .3);
T.at(TL.ALONE - .1, mixb(templeBell(64, .7, 6), shimmer(2.6, [note(69), note(73), note(76)], .5, .14)), .1, 0);
T.at(TL.PRAY, mixb(templeBell(57, .45, 6), crickets(TL.SPLIT - TL.PRAY, .3)), .06, 0);
// "kill them! bind them!"
T.at(TL.KILL + .25, mixb(growl(1.6, 1.1), braam(.9, 3), thud(.9)), .17, 0);
T.at(TL.BIND - .05, mixb(stamp(1), drum(40, .9, .7)), .14, 0);
// the earth splits; Mahakala rises
T.at(TL.SPLIT + .3, riser(TL.SPLITW - TL.SPLIT - .3, .8), .1, 0);
T.at(TL.SPLITW - .03, mixb(crash(1.3), debris(2.6, .8)), .22, 0);
T.at(TL.ROAR - .05, mixb(thunder(1), sub(1, 3)), .17, 0);
T.at(TL.ROSE, mixb(riser(TL.TERR - TL.ROSE + .2, .7), om(TL.IAM - TL.ROSE + 1, 98, .6), fire(TL.SOUND - TL.ROSE, .8, .5)), .12, 0);
T.at(TL.ROSEW - .05, mixb(gong(1, 6), braam(1, 4)), .2, 0);
T.at(TL.TERR - .05, mixb(...[0, .12, .24, .36, .48, .6].map(d => drum(70, .6, .2))), .1, 0);
T.at(TL.MAHAKALA - .1, mixb(sub(1.2, 3.5), gong(1, 7), conch(2.4, 233, .6)), .2, 0);
// HUM: the shockwave; the army to ash; the rest flee
T.at(TL.SOUND, riser(TL.HUM - TL.SOUND, .6), .08, 0);
T.at(TL.HUM - .02, mixb(sub(1.6, 4), om(3.2, 82, 1), gong(1.2, 8), crash(1), whoosh(2.4, 4000, 200, .8)), .26, 0);
T.at(TL.ASH, mixb(fire(2.4, .9, .6), debris(2.2, .4), whoosh(2.6, 2400, 300, .5)), .12, 0);
T.at(TL.ASHW - .05, growl(1.2, .5), .08, 0);
// dawn: flowers, the gods, the boon
T.at(TL.FLOW - .2, mixb(sparkle(3.2, .7), templeBell(64, .8, 6), conch(2.4, 311, .45), ...[0, .9, 1.8].map(d => drum(64, .4, .3))), .12, 0);
T.at(TL.BOONW - .05, templeBell(69, .7, 5), .08, 0);
T.at(TL.STAYW - .05, mixb(templeBell(60, .8, 6), shimmer(2.4, [note(72), note(76), note(79)], .6, .12)), .1, 0);
T.at(TL.STAYED, mixb(whoosh(2.6, 3000, 300, .5), om(3, 110, .45)), .1, 0);
T.at(TL.TODAY - .45, mixb(sub(.8, 3), shimmer(2.4, [note(72), note(76), note(79), note(84)], .7, .08)), .13, 0);
// today: the sanctum, the temple, the ask
T.at(TL.TODAY, mixb(templeBell(52, 1, 7), fire(TL.SORROW - TL.TODAY, .3, .3)), .12, 0);
T.at(TL.BELOW - .05, templeBell(64, .6, 5), .07, 0);
T.at(TL.SORROW, mixb(templeBell(57, .8, 6), wind(TL.ASK - TL.SORROW, 9, .45)), .09, 0);
T.at(TL.DREAM - .05, chime(note(84), .5, 3), .06, 0);
T.at(TL.ASK, mixb(templeBell(60, .7, 6), conch(2.2, 311, .4)), .09, 0);
T.at(TL.JAI - .05, mixb(stamp(1), drum(52, .7, .5)), .13, 0);
T.at(TL.NEXT, mixb(whoosh(.8, 300, 3000, .6), shimmer(2, [note(76), note(80), note(83)], .5, .1)), .09, 0);
T.at(TL.OMK - .05, mixb(templeBell(55, .8, 5), sub(.5, 2)), .1, 0);
// the card, with a bed under it
T.at(TL.CARD - .3, mixb(whoosh(.7, 400, 3200), drone(TL.END - TL.CARD + .3, note(50), .5), om(TL.END - TL.CARD + .3, 110, .28)), .1, 0);
T.at(TL.CARD + .35, mixb(...[62, 67, 71, 74].map((m) => bell(note(m), 2.6, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.2, amp: .7 }))), .1, 0);
T.at(TL.CARD + 3.1, mixb(...[57, 62, 66, 69].map((m) => bell(note(m), 3, { partials: [[1, 1], [2, .35], [3, .12]], k: 1, amp: .55 }))), .09, 0);

T.write('assets/mhk_sfx.wav');
console.log('assets/mhk_sfx.wav', END.toFixed(2), 's');

// ---------- 3. the mix (voice padded before the split, so the score stays up under the card) ----------
const D = END.toFixed(3), score = existsSync('assets/mhk_score_cut.wav') && !args.noscore ? 'assets/mhk_score_cut.wav' : null;
const inputs = ['-i', 'assets/mhk_vo.wav', '-i', 'assets/mhk_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.8[s];[2:a]volume='if(gte(t,${TL.CARD.toFixed(2)}),1.1,0.55)':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a]apad=whole_dur=${D}[v];[v][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/mhk_mix.wav']);
console.log('assets/mhk_mix.wav', score ? '(with the score)' : '(voice + SFX)');
