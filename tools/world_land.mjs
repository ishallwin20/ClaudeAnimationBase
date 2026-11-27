// world_land.mjs: src/data/world_land.js, the world's land for globe3 (src/cine3d_globe.js), from Natural Earth (public
// domain): the 1:50m land, quantized to 1/20 degree, and the Kerguelen Islands from the 1:10m land at 1/1000 degree
// (ad 121's close-up of the Baan Stambh's line).
//   node tools/world_land.mjs <ne_50m_land.geojson> <ne_10m_land.geojson>
import { readFileSync, writeFileSync } from 'fs';
const [f50, f10] = process.argv.slice(2);
const rings = (f, keep = () => true) => { const out = []; for (const ft of JSON.parse(readFileSync(f)).features) { const g = ft.geometry, P = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; for (const p of P) for (const r of p) if (keep(r)) out.push(r); } return out; };
const q = (r, k) => { const a = []; let px, py; for (const [x, y] of r) { const X = Math.round(x * k), Y = Math.round(y * k); if (X === px && Y === py) continue; a.push(X, Y); px = X; py = Y; } return a; };
const land = rings(f50).map(r => q(r, 20)).filter(a => a.length >= 8);
const kerg = rings(f10, r => r.every(([x, y]) => x > 68 && x < 71 && y > -50.2 && y < -48.4)).map(r => q(r, 1000)).filter(a => a.length >= 8);
writeFileSync('src/data/world_land.js', `// world_land.js: written by tools/world_land.mjs from Natural Earth (public domain). WORLD.land: the 1:50m land as\n// flat [lon*20, lat*20, ...] rings; WORLD.kerg: the Kerguelen Islands at 1:10m as [lon*1000, lat*1000, ...] rings.\nconst WORLD = { land: ${JSON.stringify(land)}, kerg: ${JSON.stringify(kerg)} };\n`);
console.log('land rings', land.length, 'kerg rings', kerg.length, (readFileSync('src/data/world_land.js').length / 1024).toFixed(0) + ' KB');
