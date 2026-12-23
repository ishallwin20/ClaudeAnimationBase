// namaste_track.mjs: joins the shots' tracked points (out/namaste_bl/track/<shot>.json, from tools/namaste_render.sh track) into
// src/scenes/namaste_track.js: TRACK[name][frame] = [x, y, depth]; a point holds its nearest value outside its own shot.
import { readFileSync, writeFileSync } from 'node:fs';
const N = 1010, names = { s02b: { hands: 'hands' }, s04: { h: 'h4' }, s05: { h: 'h5' }, s07c: { sita: 'sita' }, s11: { chest: 'chest', face: 'face', head: 'head' } }, out = {};
for (const [s, m] of Object.entries(names)) { const j = JSON.parse(readFileSync(`out/namaste_bl/track/${s}.json`, 'utf8')); for (const [k, n] of Object.entries(m)) { const a = j[k], f0 = a[0][0]; out[n] = Array.from({ length: N }, (_, i) => a[Math.max(0, Math.min(a.length - 1, i - f0))].slice(1)); } }
writeFileSync('src/scenes/namaste_track.js', '// written by tools/namaste_track.mjs: where 3D points land on screen, per frame [x, y, depth]\nconst TRACK = ' + JSON.stringify(out) + ';\n');
console.log(Object.entries(out).map(([k, a]) => k + ' ' + a[Math.floor(N / 2)].join(',')).join('  '));
