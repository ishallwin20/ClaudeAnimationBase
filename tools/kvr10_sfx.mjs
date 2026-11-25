// kvr10_sfx.mjs: the sound of "Kanha vs Radha" #10, The mango swap (src/scenes/kvr_mango.js), 27.4 s. No voice: the kids
// "talk" in pitched blips (Kanha mid, Radha higher; her first line a whisper). A noon garden; his flute; her whisper; the
// leaf's whoosh as it spins; her innocent whistle; his "!"; "Radhe, look! A PEACOCK!"; spin; the flute again (innocent);
// "?!"; the war (slaps and whooshes, "YOU take it!" "No, YOU!"), the leaf whirring on its own, dizzy tweets; his sweet
// "The BIG one is for YOU, Radhe."; her "aww", "Kanha…", sniffles; a soft glow; the calf tiptoeing in (pizzicato and its
// little bell), a wink, CHOMP, CHOMP, munching; "!"; a muffled "…moo?"; gulp; ptoo, ptoo, the seeds landing; "Now
// they're the SAME size!"; everyone laughing, the calf too.
//   node tools/kvr10_sfx.mjs → assets/kvr10_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, thud, slide, shimmer, whoosh, click, noise, chirp, crunch, crinkle, wah, whir, clamp } from './sfx.mjs';
seed(1010);
const DUR = 27.4, T = track(DUR);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0, breath = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
    if (breath) T.at(t, noise(d, { hp: 2500, lp: 7000, e: env.hann(), amp: 1 }), breath, pan);
  }
};
const giggle = (t0, n, top, pan, g = .14, gap = .26) => { for (let i = 0; i < n; i++) { const t = t0 + i * gap; [top, top - 2, top - 4].forEach((m, j) => T.at(t + j * .07, tone(.07, note(m - (i % 2)), { type: 'tri', e: env.hann(), amp: 1 }), g, pan)); } };
const whistle = (t0, seq, pan, g = .06) => { let t = t0; for (const [m, d] of seq) { const f = note(m); T.at(t, tone(d, x => f * (1 + .012 * Math.sin(x * 34)), { type: 'sine', e: (x, D) => clamp(x / .04) * clamp((D - x) / .06), amp: 1 }), g, pan); t += d + .03; } };
// the flute: a breathy sine with a slow vibrato, note by note
const flute = (t0, seq, pan, g = .09) => { let t = t0; for (const [m, d] of seq) { const f = note(m); T.at(t, tone(d, x => f * (1 + .008 * Math.sin(x * 33) * clamp(x / .2)), { type: 'sine', e: (x, D) => clamp(x / .06) * clamp((D - x) / .08), amp: 1 }), g, pan); T.at(t, noise(d, { hp: 1500, lp: 5000, e: (x, D) => clamp(x / .03) * clamp((D - x) / .05) * .6, amp: 1 }), g * .12, pan); t += d; } };
const spin = (t, d, pan = 0, g = .07) => { T.at(t, whoosh(d, 500, 2600), g, pan); T.at(t, crinkle(d * .8), g * .35, pan); };
const slap = (t, pan) => { T.at(t, click(1), .12, pan); T.at(t, thud(.5), .08, pan); spin(t + .02, .26, -pan * .5, .06); };
// a calf's moo: a buzzy, nasal "mmaa" (muffled: the mouth full)
const moo = (t, m, d, g, pan, { muffled = false, up = 0 } = {}) => { T.at(t, wah(note(m), d), g * (muffled ? .7 : 1), pan); if (up) T.at(t + d * .55, slide(d * .45, note(m + 7), note(m + 7 + up)), g * .25, pan); };
const KP = -.45, RP = .45, CP = 0;

// a noon garden: soft air, a bird now and then
T.at(0, noise(DUR, { hp: 300, lp: 1400, e: env.swell(.3, .5), amp: 1 }), .011, 0);
for (let t = .9; t < DUR - .5; t += 1.8 + rnd() * 1.8) { const n = 2 + Math.floor(rnd() * 2); for (let i = 0; i < n; i++) T.at(t + i * .11, chirp(1), .016, .7 - rnd() * 1.4); }

// 0–4.6 his flute (eyes shut) under her whisper: "His mango… / is SO tiny…"
flute(0, [[74, .45], [76, .3], [79, .6], [81, .3], [79, .3], [76, .55], [74, .3], [72, .3], [74, .8], [76, .4]], KP, .085);
babble(.2, .85, 88, RP, { gap: .1, spread: 3, amp: .13, breath: .05 }); babble(1.2, 2.2, 86, RP, { gap: .11, spread: 4, amp: .14, breath: .05, fall: 2 });
T.at(2.2, plink(note(98)), .05, RP); T.at(2.25, plink(note(103)), .04, RP);   // an idea
// 3.5 she spins the leaf; 4.1 her innocent whistle
spin(3.5, .55, .2, .09);
whistle(4.15, [[88, .22], [91, .22], [86, .3], [84, .22], [88, .45]], RP, .055);
// 5.0 "!" (the big one is HIS); 5.8 a sly hmm
T.at(5.0, squeak(800, 1500, .12), .09, KP); T.at(5.02, plink(note(98)), .06, KP);
T.at(5.8, slide(.4, note(67), note(74)), .05, KP);
// 6.0 "Radhe, look!" 6.9 "A PEACOCK!"; her "ooh"; 7.7 he spins it back; 8.35 the flute again (innocent)
babble(6.0, 6.75, 79, KP, { gap: .1, spread: 4, amp: .26 }); babble(6.9, 7.5, 84, KP, { gap: .11, spread: 5, amp: .3, q: true });
T.at(7.0, slide(.35, note(84), note(96)), .07, RP);
spin(7.7, .55, -.2, .09);
flute(8.35, [[76, .25], [79, .25], [81, .25], [79, .3]], KP, .08);
T.at(8.95, squeak(900, 1600, .1), .08, RP); T.at(9.1, squeak(1500, 1000, .12), .06, RP);   // ?!
// 9.6 the war: slaps and spins; "YOU take it!" "No, YOU!"; 11.45 it whirs on its own; dizzy tweets
[9.6, 10.0, 10.35, 10.65, 10.9, 11.1, 11.28].forEach((t, i) => slap(t, i % 2 ? KP : RP));
babble(9.6, 10.4, 88, RP, { gap: .09, spread: 5, amp: .3, q: true }); babble(10.7, 11.35, 80, KP, { gap: .09, spread: 5, amp: .3 });
T.at(11.45, whir(1.45, 1), .05, 0); T.at(11.45, whoosh(1.4, 1600, 500), .07, 0);
for (let i = 0; i < 8; i++) T.at(11.95 + i * .15, tone(.09, x => note(96 + (i % 3) * 3) * (1 + .5 * x / .09), { type: 'sine', e: env.hann(), amp: 1 }), .035, Math.sin(i * 1.3) * .6);
T.at(13.15, noise(.25, { hp: 300, lp: 1500, e: env.hann(), amp: 1 }), .05, 0);   // shaking it off
// 13.75 "The BIG one / is for YOU, Radhe." (sweet, slower); 14.0 he turns it to her slowly, a soft shimmer
babble(13.75, 14.6, 77, KP, { gap: .13, spread: 3, amp: .22 }); babble(14.75, 16.2, 76, KP, { gap: .14, spread: 4, amp: .2, fall: 2 });
T.at(14.0, whoosh(1.2, 400, 1200), .04, 0); T.at(14.3, shimmer(1.2, [84, 88, 91, 96].map(note), .4, .12), .04, 0);
// 15.5 her "aww"; 16.9 "Kanha…" wobbly; sniffles; 18.0 the glow, hearts
T.at(15.5, slide(.45, note(84), note(93)), .07, RP);
babble(16.95, 17.6, 85, RP, { gap: .14, spread: 2, amp: .22, fall: 3 });
for (const t of [17.8, 18.05, 18.6]) T.at(t, noise(.12, { hp: 1800, lp: 6000, e: env.hann(), amp: 1 }), .05, RP);
T.at(18.0, shimmer(2.6, [79, 83, 86, 91, 95].map(note), .35, .3), .035, 0);
[18.2, 18.6, 19.0, 19.4, 19.8, 20.2, 20.6].forEach((t, i) => T.at(t, plink(note(91 + (i % 3) * 4)), .025, (i % 2 ? .2 : -.2)));
// 17.6 the calf tiptoes in: pizzicato steps and its little bell; 19.5 a wink at us
[[17.65, 55], [17.9, 59], [18.15, 62], [18.4, 59], [18.65, 55], [18.9, 59], [19.15, 62]].forEach(([t, m]) => { T.at(t, tone(.12, note(m), { type: 'tri', e: env.pluck(30), amp: 1 }), .1, .5 - (t - 17.6) * .3); T.at(t + .02, plink(note(m + 36)), .012, .5); });
T.at(19.5, plink(note(100)), .06, CP); T.at(19.52, plink(note(107)), .04, CP);
// 20.0 CHOMP (the big one), 20.45 CHOMP (the small one), munching
for (const t of [20.0, 20.45]) { T.at(t, crunch(1), .22, CP); T.at(t, thud(.6), .1, CP); T.at(t + .03, noise(.2, { hp: 400, lp: 2400, e: env.pluck(14), amp: 1 }), .1, CP); }
for (let i = 0; i < 4; i++) T.at(20.85 + i * .2, crunch(.6), .07, CP);
// 21.2 "!" "!"; 21.9 "…moo?" (muffled, the cheeks full)
T.at(21.2, squeak(800, 1500, .12), .08, KP); T.at(21.25, squeak(900, 1700, .12), .08, RP);
moo(22.05, 55, .75, .16, CP, { muffled: true, up: 3 });
// 23.3 gulp; 23.6 ptoo, 23.9 ptoo; the seeds land (a little tok)
T.at(23.3, tone(.22, x => 320 * Math.exp(-x * 7) + 90, { type: 'sine', e: env.hann(), amp: 1 }), .18, CP);
for (const [t, pan] of [[23.6, .3], [23.9, -.3]]) { T.at(t, noise(.06, { hp: 1200, lp: 6000, e: env.pluck(50), amp: 1 }), .12, CP); T.at(t + .01, squeak(600, 1300, .1), .06, CP); T.at(t + .25, click(.8), .1, pan); T.at(t + .25, tone(.08, 520, { type: 'tri', e: env.pluck(40), amp: 1 }), .06, pan); }
T.at(24.6, shimmer(.6, [96, 100, 103].map(note), .4, .05), .04, 0);
// 24.3 "Now they're / the SAME size!" (deadpan)
babble(24.3, 24.9, 84, RP, { gap: .12, spread: 2, amp: .24 }); babble(25.2, 25.9, 86, RP, { gap: .11, spread: 3, amp: .26 });
// 25.4 everybody laughs, the calf too
giggle(25.5, 7, 97, RP, .12); giggle(25.6, 7, 88, KP, .12);
moo(25.75, 60, .6, .14, CP, { up: 2 }); moo(26.6, 62, .5, .11, CP);
[25.6, 26.1, 26.6, 27.0].forEach((t, i) => T.at(t, plink(note(93 + (i % 2) * 5)), .03, 0));
T.write('assets/kvr10_sfx.wav');
