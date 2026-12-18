// lingas_sfx.mjs: the sound of ad 153, "12 JYOTIRLINGAS. Not ONE looks the same." (src/scenes/lingas.js). Times from the voice
// and the timeline (src/scenes/lingas_vo.js + lingas_tl.js, loaded with vm), in step with the scene.
//   1. the score: a Lyria take (assets/lingas_score_<n>.mp3, --take=n) laid under the picture → assets/lingas_score_cut.wav
//   2. the SFX → assets/lingas_sfx.wav
//   3. the mix: the voice over the SFX and the score (ducked under the voice, up under the card), -14 LUFS → assets/lingas_mix.wav
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, thud, rnd, drum, om, wind, drone, click, conch, fire } from './sfx.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { VO, TL } = runInNewContext(readFileSync('src/scenes/lingas_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/lingas_tl.js', 'utf8') + '\n;({ VO, TL })');
const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd(), END = TL.END;

// ---------- 1. the score: dipped under Rameswaram's dark (no camera) and the Trimbak reveal's hush ----------
const take = args.take || 1, SRC = `assets/lingas_score_${take}.mp3`;
if (existsSync(SRC)) {
  const dip = (a, b, k) => `between(t,${a.toFixed(2)},${b.toFixed(2)})*${k}`;
  const vol = `volume='1-${dip(TL.HOLLOW - .3, TL.INSIDE, .35)}-${dip(TL.NOCAM - .3, TL.B[11].a, .4)}':eval=frame`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SRC, '-af', `atrim=0:${END.toFixed(3)},asetpts=PTS-STARTPTS,${vol},afade=t=out:st=${(END - 1.2).toFixed(3)}:d=1.2,apad=whole_dur=${END.toFixed(3)}`, '-ar', '48000', '-ac', '2', 'assets/lingas_score_cut.wav']);
  console.log('assets/lingas_score_cut.wav from', SRC);
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(153);
const lp1 = (b, fc) => { const a = 1 - Math.exp(-TAU * fc / 48000); let l = 0; for (let i = 0; i < b.length; i++) { l += a * (b[i] - l); b[i] = l; } return b; };
const sub = (amp = 1, dur = 2.5) => mixb(tone(dur, t => 30 + 34 * Math.exp(-t * 2.4), { e: (t, D) => Math.min(1, t / .006) * Math.exp(-t * 1.7), amp }), lp1(noise(dur * .6, { e: env.pluck(2.4), amp: amp * .4 }), 240));
const templeBell = (m = 64, amp = 1, dur = 5) => bell(note(m), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1, amp });
const gong = (amp = 1, dur = 6) => bell(note(38), dur, { partials: [[1, 1], [1.48, .7], [2.1, .55], [2.9, .4], [4.2, .25]], k: .5, amp });
const riser = (dur, amp = 1) => noise(dur, { hp: 300, lp: t => 500 + 7000 * (t / dur) ** 2.2, e: (t, D) => (t / D) ** 2.4, amp });
// water: a single drop; a pour (a filtered stream with bubbling)
const drop = (amp = 1) => mixb(tone(.12, t => 900 + 1400 * Math.exp(-t * 40), { e: env.pluck(40), amp: amp * .5 }), noise(.05, { hp: 2000, lp: 7000, e: env.pluck(120), amp: amp * .3 }));
const pour = (dur, amp = 1) => { const o = mixb(lp1(noise(dur, { hp: 400, lp: 3200, e: (t, D) => Math.min(1, t / .25) * Math.min(1, (D - t) / .5) * (.8 + .2 * Math.sin(t * 31)), amp: amp * .6 }), 2600));
  for (let t = .1; t < dur - .3; t += rr(.04, .12)) { const b = drop(amp * rr(.15, .45)), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
const stamp = (amp = 1) => mixb(thud(amp), drum(48, amp * .9, .5), click(amp * .5), sub(amp * .7, 2));
const tick = (amp = 1) => mixb(tone(.05, 1500, { e: env.pluck(90), amp }), noise(.03, { hp: 2000, lp: 6000, e: env.pluck(150), amp: amp * .5 }));
const shutter = (amp = 1) => mixb(click(amp), noise(.06, { hp: 1500, lp: 6000, e: env.pluck(70), amp: amp * .6 }), tone(.04, 2200, { e: env.pluck(120), amp: amp * .2 }));
const photo = (t) => { T.at(t - .05, shutter(.7), .1, .2); T.at(t, whoosh(.4, 2000, 600, .4), .05, 0); };
// a hop over the map: up-whoosh, wind at altitude, down-whoosh, a bell at landing
const hop = (a, land, m) => { const d = land - a; T.at(a, whoosh(d * .45, 300, 3200, .7), .09, -.3); T.at(a + d * .2, wind(d * .7, 3, .4), .07, 0);
  T.at(a + d * .55, whoosh(d * .45, 4200, 300, .8), .1, .3); T.at(land - .03, mixb(sub(.5, 2), templeBell(m, .7, 4.5)), .1, 0); };
// a room tone for each sanctum: a low drone and (where lamps burn) a faint crackle
const room = (a, b, f = 49, crackle = .25) => { T.at(a, mixb(drone(b - a, note(f), .25), lp1(noise(b - a, { hp: 60, lp: 500, e: (t, D) => Math.min(1, t / .6) * Math.min(1, (D - t) / .4), amp: .25 }), 300)), .05, 0); if (crackle) T.at(a, fire(b - a, crackle, .3), .035, rr(-.4, .4)); };

// ================= the hook: Trimbak's hollow; crane up; the map =================
T.at(0, mixb(om(TL.MAP, 98, .5), drone(TL.MAP + 1, note(38), .4)), .1, 0);
T.at(0, templeBell(57, .8, 5), .09, 0);
T.at(.2, drop(.7), .05, -.2); T.at(1.6, drop(.5), .04, .3);
T.at(TL.MAP - 1.2, riser(1.2, .8), .1, 0);
T.at(TL.MAP - .03, mixb(gong(.7, 5), sub(.9, 3), whoosh(1, 300, 4000, .6)), .15, 0);
for (let i = 0; i < 12; i++) T.at(TL.TWELVE + i * .14 + .1, mixb(chime(note(76 + [0, 2, 4, 7, 9, 12][i % 6]), .5, 1.2), tick(.3)), .05, (i / 11 - .5) * 1.2);
T.at(TL.ONE - .05, stamp(.8), .12, 0);
// ================= the twelve =================
const M = [64, 62, 57, 60, 55, 62, 64, 57, 60, 62, 55, 64];
TL.B.forEach((b, i) => { hop(b.a, b.land, M[i]); room(b.land, b.b, [49, 50, 45, 47, 43, 48, 49, 45, 47, 48, 43, 50][i], i === 4 ? 0 : .25); });
// Somnath: the drip from the kalash, the 1960 photograph
for (let t = TL.B[0].land + .4; t < TL.SOM60 - .2; t += 1.3) T.at(t, drop(.6), .05, rr(-.2, .2));
photo(TL.SOM60);
// Mallikarjuna: touch
T.at(TL.TOUCH - .05, shimmer(1.6, [note(72), note(76), note(79)], .6, .1), .06, 0);
// Mahakal: the steps down, a compass tick, the court's stamp
for (let k = 0; k < 4; k++) T.at(TL.B[2].land + .3 + k * .45, mixb(thud(.3), drum(rr(80, 110), .2, .1)), .05, 0);
T.at(TL.SOUTH - .1, mixb(tick(.6), chime(note(81), .4, 1)), .06, .4);
for (let t = TL.AWAY - .3; t < TL.COURT; t += .9) T.at(t, drop(.5), .04, rr(-.3, .3));
T.at(TL.COURT - .12, stamp(.9), .14, 0);
// Omkareshwar: water lapping; the crane to the plan; the door line drawn
T.at(TL.B[3].land, pour(TL.PLAN - TL.B[3].land, .25), .03, 0);
T.at(TL.PLAN, whoosh(1.3, 400, 2600, .6), .08, 0);
T.at(TL.PLAN + 1.2, mixb(tick(.4), whoosh(.7, 2500, 800, .3)), .05, 0);
T.at(TL.SIDE - .1, chime(note(79), .6, 1.4), .07, -.3);
// Kedarnath: the mountain's cold wind; the legend's low tone
T.at(TL.B[4].land, wind(TL.B[4].b - TL.B[4].land, 4, .6), .07, 0);
T.at(TL.BACK - .05, mixb(sub(.6, 2.5), drum(55, .5, .5)), .1, 0);
// Bhimashankar: steps, the silver
for (let k = 0; k < 3; k++) T.at(TL.B[5].land + .4 + k * .45, mixb(thud(.3), drum(rr(80, 110), .2, .1)), .05, 0);
T.at(TL.SILVERB - .1, shimmer(1.8, [note(79), note(83), note(86)], .6, .1), .06, 0);
// Kashi: the abhishekam pour; the quote; the PMO photograph
T.at(TL.B[6].land + .2, pour(TL.B[6].b - TL.B[6].land - .3, .5), .06, -.2);
T.at(TL.Q1868 - .2, mixb(tick(.4), whoosh(.5, 1500, 600, .3)), .05, 0);
photo(TL.SILVERK - .4);
// Trimbak: the hook paid off: the reveal, the pour into the hollow, the dive, three lights
T.at(TL.TRIW - .2, mixb(templeBell(57, .8, 5), om(3, 98, .4)), .09, 0);
T.at(TL.HOLLOW - .1, mixb(stamp(.6), pour(TL.INSIDE - TL.HOLLOW + .4, .5)), .08, 0);
T.at(TL.INSIDE - .2, mixb(whoosh(1.6, 3000, 300, .6), lp1(noise(1.8, { hp: 80, lp: 900, e: env.hann(), amp: .5 }), 600)), .09, 0);
[0, .45, .9].forEach((d, i) => T.at(TL.BRAHMA + d, chime(note([72, 76, 79][i]), .8, 2), .08, [-.4, .4, 0][i]));
// nine: the map; BROKEN; follow
T.at(TL.NINE - .05, mixb(whoosh(.9, 3000, 400, .7), sub(.6, 2)), .1, 0);
T.at(TL.BROKEN9 - .08, mixb(stamp(1.1), gong(.5, 4)), .17, 0);
T.at(TL.FOLLOW - .1, mixb(chime(note(84), .7, 1.2), click(.4)), .07, 0);
// Vaidyanath: the gazetteer's measure; the break; the painting; the legend
T.at(TL.SIX - .05, mixb(tick(.5), whoosh(.5, 2500, 900, .3)), .06, -.2);
T.at(TL.SIX + .85, mixb(tick(.5), whoosh(.5, 2500, 900, .3)), .06, .2);
T.at(TL.BROKE - .1, mixb(click(.8), lp1(noise(.4, { hp: 300, lp: 3000, e: env.pluck(10), amp: .6 }), 2200), drum(70, .5, .3)), .1, 0);
photo(TL.BROKE + 1);
T.at(TL.RAVANA - .1, mixb(sub(.6, 2.5), drum(46, .6, .6)), .1, 0);
// Nageshwar: a snake's hiss, soft
T.at(TL.SNAKE - .1, noise(1.2, { hp: 3500, lp: 9000, e: (t, D) => Math.min(1, t / .2) * Math.exp(-t * 2.2), amp: .4 }), .05, .3);
// Rameswaram: the arati bell, the sea far off; the dark: no camera
T.at(TL.B[10].land, wind(TL.B[10].b - TL.B[10].land, 2, .3), .05, 0);
T.at(TL.FIRST - .5, mixb(conch(2.2, 233, .35)), .06, 0);
for (let t = TL.FIRST - .2; t < TL.NOCAM - .4; t += .55) T.at(t, bell(note(86), .8, { partials: [[1, 1], [2.4, .5], [3.9, .2]], k: 3, amp: .35 }), .03, .4);
T.at(TL.NOCAM - .12, mixb(shutter(.9), click(.6), sub(.5, 1.5)), .1, 0);
// Grishneshwar: the last
T.at(TL.LAST - .1, templeBell(64, .8, 5), .08, 0);
// ================= the ask: the whole country =================
T.at(TL.ASK - .1, mixb(whoosh(1.6, 300, 4000, .8), gong(.6, 6), sub(.7, 3)), .13, 0);
T.at(TL.YOU - .2, mixb(stamp(.8), chime(note(81), .6, 1.6)), .12, 0);
// ================= the card =================
T.at(TL.CARD - .3, mixb(whoosh(.7, 400, 3200), drone(END - TL.CARD + .3, note(50), .4)), .09, 0);
T.at(TL.CARD + .35, mixb(...[62, 67, 71, 74].map((m) => bell(note(m), 2.6, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.2, amp: .7 }))), .09, 0);
T.at(TL.CARD + 3.1, mixb(...[57, 62, 66, 69].map((m) => bell(note(m), 3, { partials: [[1, 1], [2, .35], [3, .12]], k: 1, amp: .55 }))), .08, 0);

T.write('assets/lingas_sfx.wav');
console.log('assets/lingas_sfx.wav', END.toFixed(2), 's');

// ---------- 3. the mix (voice padded before the split, so the score stays up under the card) ----------
const D = END.toFixed(3), score = existsSync('assets/lingas_score_cut.wav') && !args.noscore ? 'assets/lingas_score_cut.wav' : null;
const inputs = ['-i', 'assets/lingas_vo.wav', '-i', 'assets/lingas_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.85[s];[2:a]volume='if(gte(t,${TL.CARD.toFixed(2)}),1.1,0.55)':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a]apad=whole_dur=${D}[v];[v][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/lingas_mix.wav']);
console.log('assets/lingas_mix.wav', score ? '(with the score)' : '(voice + SFX)');
