// ked_sfx.mjs: the sound of 12 JYOTIRLINGAS Episode 7, KEDARNATH I (src/scenes/ked.js). Times from the voice and the
// timeline (src/scenes/ked_vo.js + ked_tl.js, loaded with vm), in step with the scene.
//   1. the score: a Lyria take (assets/ked_score_<n>.mp3, --take=n) laid under the picture → assets/ked_score_cut.wav
//   2. the SFX → assets/ked_sfx.wav
//   3. the mix: the voice over the SFX and the score (ducked under the voice, up under the card), -14 LUFS
//      → assets/ked_mix.wav
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, thud, rnd, drum, om, wind, drone, crunch, crinkle, fire, conch, click, clang, heart, torrent, damru } from './sfx.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { VO, TL } = runInNewContext(readFileSync('src/scenes/ked_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/ked_tl.js', 'utf8') + '\n;({ VO, TL })');
const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd(), END = TL.END, lerp = (a, b, k) => a + (b - a) * k;

// ---------- 1. the score ----------
// a Lyria take (assets/ked_score_<n>.mp3) sped to the picture's length; it dips under the held breath after CAUGHT and
// under the stinger of the myth bust.
const take = args.take || 3, SRC = `assets/ked_score_${take}.mp3`;
if (existsSync(SRC)) {
  const dip = (a, b, k) => `between(t,${a.toFixed(2)},${b.toFixed(2)})*${k}`;
  const vol = `volume='1-${dip(TL.DOWNW, TL.AGAINW, .45)}-${dip(TL.ROCKW + .1, TL.ASK, .5)}':eval=frame`;
  const len = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC]).toString(), tp = Math.max(1, Math.min(1.08, len / (END + .2)));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SRC, '-af', `atempo=${tp.toFixed(4)},atrim=0:${END.toFixed(3)},asetpts=PTS-STARTPTS,${vol},afade=t=out:st=${(END - 1.4).toFixed(3)}:d=1.4,apad=whole_dur=${END.toFixed(3)}`, '-ar', '48000', '-ac', '2', 'assets/ked_score_cut.wav']);
  console.log('assets/ked_score_cut.wav from', SRC, 'tempo', tp.toFixed(3));
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(141);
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
const heartbeats = (t0, t1, d0, d1, amp = 1) => { let t = t0; while (t < t1) { const k = (t - t0) / (t1 - t0); T.at(t, heart(amp * (.7 + .3 * k)), .16, 0); t += lerp(d0, d1, k); } };
const thunder = (amp = 1) => mixb(click(amp), lp1(noise(4, { hp: 30, lp: 2600, e: (t, D) => Math.min(1, t / .01) * Math.exp(-t * .9) * (.7 + .3 * Math.sin(t * 9)), amp: amp * .9 }), 900), sub(amp * .6, 3));
const host = (dur, amp = 1) => { const o = new Float32Array(Math.floor(dur * 48000)); for (let t = 0; t < dur; t += rr(.05, .14)) { const b = drum(rr(55, 95), amp * rr(.1, .3), .12), s = Math.floor(t * 48000); for (let i = 0; i < b.length && s + i < o.length; i++) o[s + i] += b[i]; } return mixb(o, lp1(noise(dur, { hp: 80, lp: 900, e: env.hann(), amp: amp * .35 }), 700)); };
const river = (dur, amp = 1) => lp1(noise(dur, { hp: 120, lp: 1600, e: (t, D) => Math.min(1, t / .8, (D - t) / .8) * (.75 + .25 * Math.sin(t * 1.3) * Math.sin(t * .37)), amp }), 1200);
// hooves in snow: a heavy four-beat gallop (a soft thud and a crunch of snow per hoof) from t0 to t1, `rate` strides a second
const hooves = (t0, t1, rate = 2.3, amp = 1) => { for (let t = t0; t < t1; t += 1 / rate) [0, .09, .24, .33].forEach((d, i) => T.at(t + d, mixb(drum(rr(52, 70), amp * (i % 2 ? .5 : .8), .14), lp1(noise(.12, { hp: 300, lp: 2400, e: env.pluck(22), amp: amp * .35 }), 1800)), .12, rr(-.2, .2))); };
// running feet in snow
const feet = (t0, t1, rate = 5.5, amp = 1) => { for (let t = t0; t < t1; t += 1 / rate) T.at(t + rr(0, .04), lp1(noise(.09, { hp: 400, lp: 3000, e: env.pluck(30), amp: amp * rr(.2, .35) }), 2400), .06, rr(-.6, .6)); };
// a buffalo's snort and bellow
const snort = (amp = 1) => mixb(lp1(noise(.5, { hp: 200, lp: 2200, e: (t, D) => Math.min(1, t / .03) * Math.exp(-t * 7), amp: amp * .6 }), 1600), lp1(tone(.9, t => 92 - 20 * t, { type: 'saw', e: (t, D) => Math.min(1, t / .06) * Math.exp(-t * 3), amp: amp * .45 }), 700));
const rain = (dur, amp = 1) => mixb(noise(dur, { hp: 1200, lp: 9000, e: env.swell(1, 1), amp: amp * .5 }), lp1(noise(dur, { hp: 120, lp: 1400, e: env.swell(1, 1), amp: amp * .5 }), 1100));
const shutter = (amp = 1) => mixb(click(amp), noise(.05, { hp: 2000, lp: 8000, e: env.pluck(80), amp: amp * .5 }), tone(.04, 1800, { e: env.pluck(120), amp: amp * .2 }));

// ================= the hook: the chase, the tail, the dive, the map =================
T.at(0, mixb(wind(TL.IDENT + .3, 1.3, .6), braam(.55, 2.6), sub(.5, 2)), .14, 0);
hooves(0, TL.TAILW + .1, 2.3, 1);
feet(.2, TL.TAILW, 5.5, 1);
T.at(.15, snort(.8), .1, .3);
T.at(TL.PANDW - .05, damru(220, .5), .06, -.3);
T.at(TL.GRAB - .05, mixb(stamp(1), whoosh(.5, 3000, 600, .5)), .14, 0);
T.at(TL.TAILW - .05, mixb(snort(1), drum(70, .7, .2)), .12, 0);
T.at(TL.TAILW + .2, riser(.25, .6), .1, 0);
T.at(TL.TAILW + .25, mixb(crash(1), sub(1.2, 3.2), braam(.9, 3)), .22, 0);
T.at(TL.HEADW - .2, mixb(whoosh(1, 400, 3600, .7), shimmer(1.6, [note(72), note(76), note(79), note(84)], .6, .08)), .1, 0);
T.at(TL.NEPW - .05, mixb(gong(.9, 5), sub(.8, 2.5)), .17, 0);
// the ident
T.at(TL.IDENT + .1, mixb(whoosh(.8, 300, 3000, .5), shimmer(2.4, [note(72), note(76), note(79), note(84)], .6, .1)), .09, 0);
T.at(TL.KEDW - .05, mixb(templeBell(52, 1, 6), sub(.6, 2.5), om(2.4, 110, .4)), .15, 0);
// he saw them; a buffalo among the herds; he ran
T.at(TL.SAW, wind(TL.NEPAL - TL.SAW + .4, 2.1, 1), .1, 0);
T.at(TL.SAWW - .05, braam(.4, 2.2), .07, 0);
T.at(TL.BUFW - .05, snort(.9), .1, .2);
hooves(TL.RANW - .2, TL.CAUGHT + .3, 2.4, .8);
feet(TL.RANW, TL.CAUGHT + .3, 5.5, .8);
// caught: the head bent down, the tail held, begging
T.at(TL.CAUGHTW - .05, mixb(stamp(.9), drum(60, .6, .3)), .13, 0);
T.at(TL.DOWNW - .05, mixb(snort(.6), sub(.5, 2)), .1, 0);
heartbeats(TL.HELD, TL.AGAINW, .95, .75, .5);
T.at(TL.AGAINW - .05, chime(note(76), .45, 2.4), .06, 0);
// the head to Nepal; the hump stays
T.at(TL.NEPAL - .15, mixb(whoosh(1.2, 400, 3200, .6), shimmer(2, [note(69), note(73), note(76), note(81)], .5, .1)), .09, 0);
T.at(TL.NEPW2 - .05, mixb(gong(.8, 5), sub(.6, 2.2)), .14, 0);
T.at(TL.STAYH - .1, mixb(om(3, 98, .55), wind(2.4, 3, .6)), .09, 0);
T.at(TL.WORSHIPW - .05, templeBell(60, .8, 5), .1, 0);
// the myth bust: BULL? no. BUFFALO.
T.at(TL.BULL - .05, mixb(pop(.9), whoosh(.4, 2200, 700, .4)), .09, 0);
T.at(TL.BULLW - .03, mixb(stamp(.8), noise(.18, { hp: 600, lp: 5000, e: env.pluck(20), amp: .5 })), .11, -.2);
T.at(TL.BUFF - .03, mixb(stamp(1.1), braam(.7, 2.4), snort(.7)), .16, 0);
T.at(TL.BUFFW - .05, templeBell(57, .7, 5), .09, 0);
// a later telling: Kurukshetra
T.at(TL.WHY - .1, mixb(wind(TL.PANCH - TL.WHY + .3, 4, .8), braam(.5, 2.6)), .09, 0);
T.at(TL.FORGW - .05, conch(2.2, 233, .35), .07, 0);
T.at(TL.KURUW - .05, mixb(drum(46, .9, .6), sub(.6, 2), fire(TL.PANCH - TL.KURUW + .3, .4, .5)), .13, 0);
// the Panch Kedar
T.at(TL.PANCH - .2, whoosh(1.4, 500, 2600, .5), .09, 0);
for (let i = 0; i < 5; i++) T.at(TL.FOURW - .1 + i * .32, chime(note([72, 74, 76, 79, 81][i]), .5, 2.2), .07, -.6 + i * .3);
T.at(TL.PKW - .05, templeBell(64, .6, 5), .08, 0);
// Nara and Narayana at Badri: dawn, the river, every day
T.at(TL.NARA - .3, mixb(river(TL.BOON - TL.NARA + .3, .45), wind(TL.BOON - TL.NARA, 5, .5)), .07, 0);
T.at(TL.NARAW - .05, templeBell(60, .6, 5), .08, 0);
T.at(TL.CLAYW - .1, mixb(crunch(.35), om(2.4, 110, .35)), .07, 0);
for (let i = 0; i < 4; i++) T.at(TL.EVERYW + i * .25, chime(note(84 - i * 3), .3, 1.6), .05, -.4 + i * .25);
// the boon
T.at(TL.BOON - .1, riser(1.2, .6), .08, 0);
T.at(TL.BOON + 1.1, mixb(gong(.9, 6), om(3, 98, .7), shimmer(3, [note(72), note(76), note(79), note(84)], .7, .1), sub(.6, 2.5)), .17, 0);
T.at(TL.THEMW - .05, chime(note(79), .4, 2), .05, .2);
T.at(TL.STAYQ - .05, mixb(templeBell(57, .7, 6), om(2.6, 110, .45)), .1, 0);
T.at(TL.DEVW - .05, chime(note(81), .45, 2.4), .06, 0);
// he stayed: the light flies to Kedara
T.at(TL.STAYED, mixb(whoosh(1.6, 600, 3600, .5), riser(TL.KEDSW - TL.STAYED, .5)), .09, 0);
T.at(TL.KEDSW - .03, mixb(gong(.9, 6), sub(.8, 3), om(3, 110, .5), templeBell(52, .7, 6)), .17, 0);
// today: the flight in; the numbers
T.at(TL.TODAY - .3, mixb(whoosh(1.4, 400, 2400, .5), wind(TL.SNOW - TL.TODAY + .3, 6, .6)), .08, 0);
T.at(TL.FEETW - .03, mixb(stamp(.6), tick(.6)), .08, 0);
T.at(TL.KMW - .03, mixb(stamp(.5), tick(.6)), .07, 0);
T.at(TL.KMW + .5, templeBell(62, .5, 5), .06, .3);
// six months of snow; the doors close
T.at(TL.SNOW - .2, wind(TL.CARRIED - TL.SNOW + .6, 7, 1.2), .14, 0);
T.at(TL.CLOSEW - .05, mixb(thud(1), drum(56, .8, .5), clang(note(62), .3)), .14, 0);
// carried down by torchlight to Ukhimath
T.at(TL.CARRIED, mixb(fire(TL.REAL - TL.CARRIED, .35, .4), host(TL.REAL - TL.CARRIED, .35)), .07, 0);
for (let i = 0; i < 6; i++) T.at(TL.CARRIED + .2 + i * .4, damru(260, .3), .04, rr(-.4, .4));
T.at(TL.UKHW - .05, mixb(templeBell(57, .8, 5), conch(2.2, 311, .3)), .1, 0);
// the real photos
T.at(TL.REAL + .15, shutter(.9), .1, 0);
T.at(TL.Y1882 - .05, mixb(shutter(.8), tick(.5)), .08, 0);
T.at(TL.TODAYP - .1, mixb(shutter(.8), whoosh(.5, 2000, 700, .3)), .09, 0);
// Adi Shankaracharya
T.at(TL.SHANK - .1, mixb(shimmer(2.6, [note(69), note(73), note(76), note(81)], .5, .12), wind(TL.GOV - TL.SHANK, 8, .4)), .08, 0);
T.at(TL.ADIW - .05, mixb(templeBell(55, .8, 6), om(2.6, 110, .4)), .11, 0);
T.at(TL.SAMW - .05, mixb(gong(.6, 6), conch(2.4, 233, .3)), .1, 0);
// 2019–2021: one board; upheld; a letter in blood; withdrawn
T.at(TL.GOV - .1, mixb(drone(TL.TEASE - TL.GOV, note(38), .35), whoosh(.8, 2400, 500, .3)), .08, 0);
T.at(TL.Y2019 - .03, mixb(stamp(.9), tick(.5)), .1, 0);
T.at(TL.ONEW - .1, mixb(...[0, .06, .12, .18, .24, .3, .36].map(d => whoosh(.5, 3500, 900, .18))), .07, 0);
T.at(TL.CMW - .03, mixb(stamp(.8), drum(52, .5, .4)), .1, 0);
T.at(TL.UPHELDW - .03, mixb(thud(1), click(1), drum(80, .9, .2), clang(note(58), .25)), .15, 0);
T.at(TL.PROTW - .1, host(TL.GOV3 - TL.PROTW + .2, .7), .09, 0);
T.at(TL.LETTER - .05, crinkle(.7, .8), .08, .2);
heartbeats(TL.BLOODW - .4, TL.GOV3 + .3, .9, .75, .45);
T.at(TL.Y2021 - .03, mixb(stamp(.9), tick(.5)), .1, 0);
T.at(TL.WITHW - .05, mixb(crunch(.8), click(.6), whoosh(.6, 3000, 600, .4)), .12, 0);
// the tease: the storm; one rock stopped behind the temple
T.at(TL.TEASE - .3, mixb(rain(TL.ASK - TL.TEASE + .3, 1), wind(TL.ASK - TL.TEASE + .3, 9, 1)), .12, 0);
T.at(TL.Y2013 - .1, torrent(TL.ROCKW - TL.Y2013 + .2, .8, 1), .13, 0);
[TL.FLOODW - .1, TL.ROCKW - .05, TL.BEHINDW + .2].forEach((b, i) => T.at(b, thunder(i === 1 ? 1.1 : .8), .18, [-.3, 0, .3][i]));
T.at(TL.ROCKW - .05, mixb(crash(.9), sub(1, 3)), .2, 0);
T.at(TL.ROCKW + 1, stamp(.9), .12, 0);
// the ask
T.at(TL.ASK, mixb(templeBell(60, .6, 5), wind(TL.NEXT - TL.ASK + .3, 10, .5)), .08, 0);
T.at(TL.BULLA - .03, pop(1), .1, -.3);
T.at(TL.BUFFA - .03, pop(1), .1, .3);
// next
T.at(TL.NEXT, mixb(whoosh(.8, 300, 3000, .6), shimmer(2, [note(76), note(80), note(83)], .5, .1)), .09, 0);
T.at(TL.KEDN - .05, mixb(templeBell(55, .8, 5), sub(.5, 2)), .1, 0);
// the card, with a bed under it
T.at(TL.CARD - .3, mixb(whoosh(.7, 400, 3200), drone(TL.END - TL.CARD + .3, note(50), .5), om(TL.END - TL.CARD + .3, 110, .28)), .1, 0);
T.at(TL.CARD + .35, mixb(...[62, 67, 71, 74].map((m) => bell(note(m), 2.6, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.2, amp: .7 }))), .1, 0);
T.at(TL.CARD + 3.1, mixb(...[57, 62, 66, 69].map((m) => bell(note(m), 3, { partials: [[1, 1], [2, .35], [3, .12]], k: 1, amp: .55 }))), .09, 0);

T.write('assets/ked_sfx.wav');
console.log('assets/ked_sfx.wav', END.toFixed(2), 's');
// ---------- 3. the mix (voice padded before the split, so the score stays up under the card) ----------
const D = END.toFixed(3), score = existsSync('assets/ked_score_cut.wav') && !args.noscore ? 'assets/ked_score_cut.wav' : null;
const inputs = ['-i', 'assets/ked_vo.wav', '-i', 'assets/ked_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.8[s];[2:a]volume='if(gte(t,${TL.CARD.toFixed(2)}),1.1,0.55)':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a]apad=whole_dur=${D}[v];[v][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/ked_mix.wav']);
console.log('assets/ked_mix.wav', score ? '(with the score)' : '(voice + SFX)');
