// vahana27_sfx.mjs: the sound for "New Year photo!" (src/scenes/vahana27.js), no voice → assets/vahana27_sfx.wav (then
// loudnorm → assets/vahana27_mix.wav). Times are the scene's constants. A celesta groove under the line-up, tape-stopped on
// the owl's turn; foley alone while they work it out; a slide whistle up with Mooshak and down with the tail; the groove,
// temple bells and fireworks under the wish.
import { track, tone, noise, mixb, env, whoosh, plink, squeak, click, slide, thud, note, seed, rnd, clamp, bell, crackle, wingbeat, chirp, conch, SR } from './sfx.mjs';
const OWLC = 2.5, TURN = 3.3, TURN2 = 4.25, WAIT = 4.5, PAN = 5.9, SAYS = 6.0, MSK = 7.5, GULP = 8.3, WIDE = 8.9,
  CROW = 9.0, LANDC = 10.0, RUN = 9.15, LEAP = 9.75, UHOH = 10.3, GRAB = 11.5, PULL = 12.1, DOWN = 12.9, GLINT = 13.3,
  SNAP = 14.2, HNY = 14.3, BAPPA = 14.7, BLAND = 15.3, SEND = 16.1, END = 20;
const T = track(END); seed(2027);
const buf = d => new Float32Array(Math.max(1, Math.round(d * SR)));
const add = (o, b, s0, g = 1) => { const s = Math.round(s0 * SR); for (let j = 0; j < b.length && s + j < o.length; j++) if (s + j >= 0) o[s + j] += b[j] * g; return o; };
const place = (D, items) => { const o = buf(D + 1.5); for (const [t, b, g = 1] of items) add(o, b, t, g); return o; };
function voice(syl, f0, { amp = 1, fall = .1, rise = 0, shake = 0, growl = 0 } = {}) {
  const D = Math.max(...syl.map(([s, d]) => s + d)) + .1, o = buf(D); let ph = 0, l = 0;
  for (let i = 0; i < o.length; i++) {
    const t = i / SR, s = syl.find(([a, d]) => t >= a && t < a + d); if (!s) continue;
    const [a, d, pm, br] = s, k = (t - a) / d, e = clamp(k / .12) * clamp((1 - k) / .25);
    ph += f0 * pm * (1.04 - fall * k + rise * k) * (1 + .012 * Math.sin(t * 38) + shake * .04 * Math.sin(t * 44) + growl * .06 * Math.sin(t * 195)) / SR;
    const x = 2 * (ph - Math.floor(ph)) - 1, al = 1 - Math.exp(-2 * Math.PI * (600 + br * 2400 * Math.sin(Math.PI * clamp(k * 1.3))) / SR);
    l += al * (x * e - l); o[i] = l * amp;
  }
  return o;
}
const hoot = (d, f = 400, amp = 1, rise = 0) => mixb(tone(d, t => f * (1 + .08 * Math.sin(Math.PI * t / d) + rise * t / d), { e: env.swell(.05, .12), amp }), noise(d, { hp: 300, lp: 900, e: env.swell(.05, .12), amp: amp * .12 }));
const moo = (d = .9, amp = 1, f = 125) => voice([[0, d, 1, .25]], f, { amp, rise: .12, fall: .25 });
const caw = (amp = 1) => voice([[0, .24, 1.1, .95], [.3, .26, 1, .9]], 430, { amp, fall: .25, growl: 2.2 });
const eep = (amp = 1, f = 1500) => squeak(f, f * 1.5, .1, amp);
const rub = (d = .16, amp = 1) => tone(d, t => 520 + 260 * Math.sin(t * 34) + rnd() * 30, { type: 'tri', e: env.hann(), amp });   // foil rubbing foil
const crink = (d, amp = 1) => { const n = noise(d, { hp: 2200, lp: 9000, e: env.hann(), amp }); let g = 1; for (let i = 0; i < n.length; i++) { if (i % 420 === 0) g = rnd() < .4 ? rnd() : .05; n[i] *= g; } return n; };
const boing = (amp = 1, f = 220) => tone(.4, t => f * (1 + 2.2 * t) * (1 + .18 * Math.sin(t * 113) * Math.exp(-t * 6)), { type: 'tri', e: env.pluck(6), amp });
const step = (amp = 1) => mixb(tone(.06, t => 620 * Math.exp(-t * 20) + 200, { e: env.pluck(45), amp }), click(amp * .4));
const shutter = mixb(click(1), place(.3, [[.07, click(.8)], [.075, noise(.05, { hp: 800, lp: 5000, e: env.pluck(50), amp: .6 })]]));
const boom = (amp = 1) => mixb(noise(.9, { brown: true, lp: 340, e: env.pluck(4.5), amp }), tone(.5, t => 75 * Math.exp(-t * 5) + 38, { e: env.pluck(7), amp: amp * .7 }), place(1.3, [[.12, crackle(.9, amp * .3)]]));
const crickets = (a, b, amp = 1) => { for (let t = a; t < b - .2; t += .42 + rnd() * .35) T.at(t, mixb(...[0, .05, .1].map(d => place(.2, [[d, tone(.035, 4300 + rnd() * 400, { e: env.hann(), amp: .5 })]]))), .045 * amp, rnd() * 1.4 - .7); };

// beds: crickets and a light night air
T.at(0, noise(END, { hp: 150, lp: 700, e: env.swell(.05, .6), amp: 1 }), .035, 0); crickets(0, SNAP, 1);
// the line-up
T.at(.15, crink(.5, 1), .16, .2); T.at(.9, rub(), .1, .4); T.at(1.1, eep(.8), .14, .25); T.at(1.55, hoot(.25, 420), .16, -.5); T.at(1.85, crink(.35, 1), .12, .6);
// the owl turns her head right round
T.at(OWLC - .15, whoosh(.35, 500, 2500), .22, -.2);
T.at(OWLC + .35, hoot(.3, 380, 1, .25), .3, -.3);
for (let i = 0; i < 12; i++) T.at(TURN + (TURN2 - TURN) * (i + .5) / 12, mixb(click(.9), tone(.05, 500 + i * 45, { type: 'saw', e: env.pluck(50), amp: .25 })), .26, -.25 + .3 * Math.sin(i / 2));   // ratchet
T.at(TURN2 - .02, bell(1568, .8, { k: 5 }), .2, -.2);
T.at(WAIT, thud(.7), .45, -.2); T.at(WAIT + .05, hoot(.5, 330, 1, .5), .4, -.3);
// the digits, read one by one
T.at(PAN - .05, whoosh(.4, 500, 2200), .22, 0);
[[.1, 60], [.4, 60], [.7, 60], [1.0, 54]].forEach(([d, m], i) => T.at(SAYS + d, mixb(tone(.28, note(m), { type: 'tri', e: env.pluck(9), amp: 1 }), tone(.28, note(m + 12), { type: 'tri', e: env.pluck(12), amp: .4 })), .34, -.5 + i * .33));
T.at(SAYS + 1.05, caw(.7), .2, .5);
// Mooshak
T.at(MSK - .25, whoosh(.3, 2200, 600), .2, .1);
T.at(MSK + .42, squeak(1300, 1900, .16), .28, .15); T.at(MSK + .6, plink(1760), .16, .2);
T.at(GULP, eep(1, 2100), .34, .15); T.at(GULP + .03, thud(.6), .3, .1); T.at(GULP + .3, tone(.2, t => 420 - 1100 * t, { e: env.hann() }), .22, .15);
// swap
T.at(WIDE - .1, whoosh(.3, 600, 3000), .22, 0); T.at(CROW, caw(), .3, .6);
for (let t = CROW; t < LANDC; t += .2) T.at(t, wingbeat(.8), .26, .6 - .5 * (t - CROW));
for (let t = RUN; t < LEAP; t += .075) T.at(t, step(.9), .3, .2 + .3 * (t - RUN));
T.at(9.45, rub(.22), .24, .4); T.at(9.62, rub(.16), .2, .4); T.at(9.5, crink(.5), .22, .4);
T.at(LANDC, mixb(thud(.5), step(.8)), .4, .2); T.at(LANDC + .12, moo(.35, 1, 150), .16, -.1);
// up he goes
T.at(LEAP, boing(.7, 300), .24, .5); T.at(LEAP + .1, slide(1.55, 380, 1500), .17, .55);
for (const [t, f] of [[UHOH + .05, 1700], [UHOH + .3, 1900], [UHOH + .55, 1800], [UHOH + .85, 2100]]) T.at(t, squeak(f, f * 1.25, .13), .26, .6);
// Nandi's tail
T.at(GRAB - .24, whoosh(.24, 700, 4500), .5, .4); T.at(GRAB, mixb(noise(.06, { hp: 1200, lp: 8000, e: env.pluck(50) }), thud(.5)), .55, .5); T.at(GRAB + .03, boing(1, 200), .3, .5); T.at(GRAB + .06, eep(1, 2400), .26, .6);
T.at(PULL, slide(.78, 1400, 300), .2, .55); for (let i = 0; i < 4; i++) T.at(PULL + i * .2, tone(.14, t => 170 + 120 * t, { type: 'saw', e: env.hann(), amp: .4 }), .14, .4);
T.at(DOWN, mixb(thud(1), tone(.25, 330, { type: 'tri', e: env.pluck(14), amp: .5 })), .6, .55); T.at(DOWN + .1, eep(.8, 1300), .18, .6);
T.at(DOWN + .35, moo(.7, 1, 118), .24, -.1);
// it reads right
[72, 76, 79, 84].forEach((m, i) => T.at(GLINT + i * .14, bell(note(m), 1.2, { partials: [[1, 1], [2, .3], [4, .1]], k: 3 }), .3, -.5 + i * .33));
// the photo, the fireworks, Bappa
T.at(SNAP - .02, shutter, .7, 0); T.at(SNAP, noise(.5, { hp: 3000, lp: 10000, e: env.pluck(7) }), .12, 0);
[.05, .45, .95, 1.5, 2.0, 2.6, 3.2, 3.8, 4.3, 4.9].forEach((d, i) => { const p = [-.5, .5, 0, -.7, .7, -.3, .4, -.6, .6, 0][i]; if (i) T.at(SNAP + d - .32, tone(.32, t => 900 + 2600 * t, { e: env.swell(.05, .05), amp: .5 }), .035, p); T.at(SNAP + d, boom(1), .3, p); });
T.at(BAPPA, whoosh(.5, 500, 2600), .28, -.5); T.at(BLAND, mixb(thud(.8), boing(.4, 260)), .4, -.1);
T.at(BLAND + .1, conch(1.6, 311), .1, 0);
T.at(HNY + 1.3, caw(.7), .14, .2); T.at(SEND + .4, hoot(.25, 420), .16, -.5); T.at(SEND + .7, eep(.8, 1500), .14, .6); T.at(SEND + 1.3, moo(.5, 1, 140), .1, -.1);
for (let t = HNY; t < END - 1.5; t += 1.2) T.at(t, bell(1046, 2, { partials: [[1, 1], [2, .5], [2.76, .4], [4.1, .2]], k: 2 }), .05, .5);

// ---- music: the house celesta groove (ad 124 / 143 / 164), 100 bpm in C
{
  const mus = buf(END), MB = .6, BAR = 2.4, PAT = [0, 1, 2, 3, 2, 1, 2, 1];
  const celesta = (m, amp = 1, d = 1.1) => bell(note(m), d, { partials: [[1, 1], [2, .25], [4, .18], [6.2, .05]], k: 4, amp });
  const pizz = (m, amp = 1) => mixb(tone(.35, note(m), { type: 'tri', e: env.pluck(11), amp }), tone(.2, note(m + 12), { type: 'saw', e: env.pluck(24), amp: amp * .2 }));
  const shaker = a => noise(.06, { hp: 5000, lp: 11000, e: env.hann(), amp: a * .35 });
  const snap = a => noise(.05, { hp: 1400, lp: 5500, e: env.pluck(60), amp: a * .6 });
  const CH = [[48, [60, 64, 67]], [45, [60, 64, 69]], [41, [60, 65, 69]], [43, [59, 62, 67]]];
  const groove = (t0, t1, lv = 1) => { for (let b = 0; t0 + b * BAR < t1; b++) { const [bass, c] = CH[b % 4]; for (let e = 0; e < 8; e++) {
    const t = t0 + b * BAR + e * MB / 2; if (t >= t1) continue; const k = PAT[e], m = (k === 3 ? c[0] + 12 : c[k]) + 12;
    add(mus, celesta(m, (e % 2 ? .55 : .8) * lv), t); add(mus, shaker((e % 2 ? .9 : .45) * lv), t);
    if (e === 0 || e === 4) add(mus, pizz(bass, lv), t); if (e === 7) add(mus, pizz(bass + 12, .6 * lv), t); if (e === 2 || e === 6) add(mus, snap(.8 * lv), t); } } };
  groove(0, TURN, 1);
  const s0 = Math.round((TURN - .5) * SR), L = Math.round(.5 * SR), src = mus.slice(s0, s0 + L * 2); let pos = 0;   // tape stop as her head turns
  for (let i = 0; i < L; i++) { const r = 1 - i / L, j = Math.floor(pos); mus[s0 + i] = (src[j] || 0) * Math.min(1, r * 3); pos += r; }
  for (let i = s0 + L; i < Math.round(WIDE * SR); i++) mus[i] = 0;
  for (let t = WIDE + .1, i = 0; t < UHOH; t += .15, i++) { add(mus, pizz([48, 55, 52, 55][i % 4] + (i >> 2), .9), t); add(mus, shaker(.8), t); }   // the scramble
  groove(HNY, END - 1.2, 1.15);
  for (let b = 0; b < 2; b++) [72, 76, 79, 84].forEach((m, i) => add(mus, celesta(m + 12, .35, 1.6), HNY + b * BAR + i * .3 + .15));
  [60, 64, 67, 72, 76].forEach((m, i) => add(mus, celesta(m + 12, .6, 2.2), END - 1.2 + i * .06)); add(mus, pizz(36, 1), END - 1.2);
  T.at(0, mus, .3, 0);
}
T.write('assets/vahana27_sfx.wav', { fade: .25 });
