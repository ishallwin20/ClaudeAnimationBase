// lastdrop_sfx.mjs: the cartoon sound of "आख़िरी बूँद" → assets/lastdrop_sfx.wav, then the mix with the voice and the Lyria
// score → assets/lastdrop_mix.wav. Times come from the voice (src/scenes/lastdrop_vo.js).
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, note, seed, chime, thud, plink, click, squeak, slide, gurgle, splash, wah, crackle } from './sfx.mjs';
const VO = runInNewContext(readFileSync('src/scenes/lastdrop_vo.js', 'utf8') + '\n;VO'), LN = VO.lines, D = 58.6;
const L = id => LN[id].a, E = id => LN[id].end, wd = (id, j = 0, k = 0) => VO.caps.filter(q => q.id === id)[j].at[k];
const T = track(D); seed(420);
const pop = (f = 900, a = 1) => mixb(squeak(f * .6, f * 1.3, .07, a * .7), click(a * .5));
const boing = (f = 260, a = 1) => tone(.45, t => f * (1 + .5 * Math.sin(t * 55) * Math.exp(-t * 6)), { type: 'tri', e: env.pluck(7), amp: a });
const shutter = () => mixb(click(1.3), noise(.09, { hp: 1500, lp: 9000, e: env.pluck(45), amp: .9 }));
const stamp = () => mixb(thud(1.1), noise(.06, { hp: 500, lp: 3000, e: env.pluck(60), amp: .7 }));
for (let i = 0; i < 3; i++) T.at(.12 + i * .28, whoosh(.2, 700, 2600), .22, i % 2 ? .4 : -.4);           // three shakes
T.at(wd('hook', 1), whoosh(.5, 300, 1500), .16); T.at(wd('hook', 2) - .05, mixb(chime(note(79), .9), chime(note(86), .5)), .2);
T.at(wd('name', 1), shutter(), .4); T.at(L('d_hi') - .08, shutter(), .4); T.at(wd('name', 1) + .05, thud(1), .35);
T.at(L('tank') - .1, gurgle(1.1), .22); T.at(wd('tank', 1) + .35, squeak(900, 500, .2), .14);
T.at(wd('bend', 1), slide(.45, 300, 900), .14); T.at(wd('bend', 1) + .1, pop(700), .2);
for (const [i, at] of [L('shake') + .25, wd('shake', 1), wd('shake', 1) + .2, wd('shake', 1) + .4].entries()) T.at(at, whoosh(.18, 700, 2600), .2, i % 2 ? .3 : -.3);
for (let i = 0; i < 9; i++) T.at(wd('shake', 2) + i * .083, mixb(whoosh(.12, 900, 3000), click(.5)), .2, i % 2 ? .4 : -.4);
for (let i = 0; i < 4; i++) T.at(L('d_swing') + i * .62, squeak(i % 2 ? 1300 : 1000, i % 2 ? 1000 : 1300, .3), .06, i % 2 ? .3 : -.3);
T.at(wd('why', 1), pop(900), .2, .4); T.at(wd('why', 2), wah(note(50), .4), .16);
T.at(wd('zip', 1) - .15, noise(.7, { hp: 1800, lp: t => 3500 + 5000 * t, e: (t, d) => Math.sin(Math.PI * Math.min(1, t / d)) * (.5 + .5 * Math.sin(t * 420)), amp: 1 }), .28); T.at(E('zip'), pop(1000), .2);
T.at(L('d_out') + .35, slide(1.1, 900, 260), .12); T.at(E('d_out') + .1, pop(1200), .28);
T.at(L('excuse') + .1, wah(note(55), .28), .2); T.at(L('excuse') + .42, wah(note(51), .55), .2);
T.at(wd('nal', 0, 1) + .55, boing(240), .3, .2);
T.at(L('cure') - .1, mixb(...[72, 76, 79].map((m, i) => chime(note(m), .7 - i * .1))), .16);
for (let i = 0; i < 3; i++) T.at(wd('cure', 2) + i * .16, pop(700 + i * 200), .24);
for (const id of ['s1', 's2', 's3']) T.at(L(id) - .1, mixb(whoosh(.3, 500, 2400, .6), plink(note(79))), .18);
for (let i = 0; i < 3; i++) T.at(wd('s1', 1) + i * .8, mixb(click(1), plink(note(84), .6)), .2, .4);
T.at(wd('s2', 1, 1), boing(180), .22); T.at(L('shy') - .05, pop(800), .24, .4); T.at(L('shy') + .9, squeak(1500, 2100, .2), .07, .4);
T.at(wd('s3', 1), slide(E('d_push') - wd('s3', 1), 180, 620), .09);
for (let i = 0; i < 6; i++) T.at(L('d_push') + i * .3, squeak(1100 + i * 90, 1500 + i * 90, .09), .07);
for (let i = 0; i < 2; i++) T.at(wd('last', 0, 3) + i * .22, whoosh(.18, 700, 2400), .2, i ? .3 : -.3);
const fall = L('d_no') + .75; T.at(fall - .1, pop(1200), .3); T.at(fall, slide(1.35, 1700, 260), .14); T.at(fall + 1.35, splash(1.2), .6); T.at(fall + 1.4, gurgle(.7), .2);
T.at(L('dry') - .1, mixb(...[72, 76, 79, 84].map(m => bell(note(m), 1.8, { k: 2, amp: .6 }))), .13); T.at(wd('dry', 1, 1) + .1, stamp(), .5);
T.at(L('send') - .1, whoosh(.4, 400, 2200), .14); T.at(wd('send', 1), pop(1000), .24); T.at(wd('send', 2), pop(1200), .24);
T.at(E('send') + .15, mixb(plink(note(84)), plink(note(88), .7)), .3); T.at(E('send') + .55, boing(260), .28);
T.write('assets/lastdrop_sfx.wav');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/lastdrop_vo.wav', '-i', 'assets/lastdrop_sfx.wav', '-i', 'assets/lastdrop_score.mp3', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit[v][k];[1:a]volume=.9[s];[2:a]atrim=0:${D},volume=.38,afade=t=out:st=${D - .5}:d=0.5[m0];[m0][k]sidechaincompress=threshold=.04:ratio=3:attack=40:release=450[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/lastdrop_mix.wav']);
