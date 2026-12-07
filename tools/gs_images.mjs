// gs_images.mjs: Ganga Sutra's images for ad 133 (their logo, white logo, product photos from gangasutra.org, and the
// photo of the women at the ghat from their reel, assets/gangasutra/ghat.(png|jpg) when it's there), as data URIs in
// src/scenes/gs_images.js: PICS.gsLogo, gsLogoW, gsBox, gsBox2, gsGhat.
//   node tools/gs_images.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const D = 'assets/gangasutra', uri = (f) => `data:${f.endsWith('.png') ? 'image/png' : 'image/jpeg'};base64,${readFileSync(f).toString('base64')}`;
const L = [['gsLogo', 'logo.png'], ['gsLogoW', 'logo_white.png'], ['gsBox', 'box.jpg'], ['gsBox2', 'box2.jpg'], ['gsGhat', 'ghat.png'], ['gsGhat', 'ghat.jpg']]
  .filter(([, f]) => existsSync(`${D}/${f}`)).map(([n, f]) => `PICS.${n} = Object.assign(new Image(), { src: '${uri(`${D}/${f}`)}' });`);
writeFileSync('src/scenes/gs_images.js', '// Made by tools/gs_images.mjs: Ganga Sutra images for picture(). Do not edit.\n' + L.join('\n') + '\n');
console.log('wrote src/scenes/gs_images.js', L.map(l => l.slice(5, 14)));
