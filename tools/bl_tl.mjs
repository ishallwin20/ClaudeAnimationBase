// bl_tl.mjs: writes out/<name>_bl/tl.json (the reel's timeline, in seconds) from src/scenes/<name>_vo.js and
// <name>_tl.js, for the reel's Blender script (core.load_tl). Run it again whenever the voice or the TL changes.
//   node tools/bl_tl.mjs garbha
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const name = process.argv[2];
if (!name) { console.error('usage: node tools/bl_tl.mjs <name>'); process.exit(1); }
const files = [`src/scenes/${name}_vo.js`, `src/scenes/${name}_tl.js`].filter(f => existsSync(f));
const TL = runInNewContext(files.map(f => readFileSync(f, 'utf8')).join('\n') + '\n;TL', {});
mkdirSync(`out/${name}_bl`, { recursive: true });
writeFileSync(`out/${name}_bl/tl.json`, JSON.stringify(TL, null, 1));
console.log(Object.entries(TL).map(([k, v]) => `${k} ${(+v).toFixed(2)}`).join('  '));
