// stickers.mjs: cuts the stickers of stickers.html (src/scenes/stickers.js) and lays them out on a print sheet.
//
//   node tools/stickers.mjs [--sheet=12x18] [--dpi=300] [--border=30] [--margin=0.35] [--gap=0.14] [--scale=.84]
//                           [--only=id,id] [--pick=16] [--fit] [--pack] [--out=out/stickers_out]
//   --pick=N takes N stickers at random; --fit finds the largest scale at which the chosen set fills one sheet;
//   --pack lays a chosen set out in shelves (tallest first) instead of STK's own rows (--pick and --fit do too).
//
// Writes, into --out:
//   stickers/<id>.png     each sticker on its own (RGBA: white border, clear outside the cut)
//   sheet_print.png       the sheet at print size (white, art only), 300 dpi
//   sheet_cut.svg         the cut lines as vectors, the same size as the sheet (for the plotter / the printer's cut layer)
//   sheet_preview.jpg     what the sheet looks like: a coloured backing, the cut lines, soft shadows
// Sizes come from each sticker's h (or w) in inches in STK, times STK_K (or --scale); the border is the same width on
// every sticker. A sticker with br: 1 starts a new row; a row that gets too wide wraps by itself.
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { crc32 } from 'node:zlib';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const CHROME = [args.chrome, process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && existsSync(p));
if (!CHROME) { console.error('Chrome not found: pass --chrome=<path> or set CHROME_PATH'); process.exit(1); }
const dpi = +(args.dpi || 300), [SW, SH] = String(args.sheet || '12x18').split('x').map(v => Math.round(+v * dpi));
const border = +(args.border || 30), margin = Math.round(+(args.margin || .35) * dpi), gap = Math.round(+(args.gap || .14) * dpi);
const out = args.out || 'out/stickers_out'; mkdirSync(out + '/stickers', { recursive: true });
const bytes = url => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
// a PNG with its resolution written in (a pHYs chunk after IHDR), so print software opens it at the right size
function withDpi(png, dpi) {
  const ppm = Math.round(dpi / .0254), data = Buffer.alloc(9); data.writeUInt32BE(ppm, 0); data.writeUInt32BE(ppm, 4); data[8] = 1;
  const body = Buffer.concat([Buffer.from('pHYs'), data]), chunk = Buffer.alloc(body.length + 8);
  chunk.writeUInt32BE(9, 0); body.copy(chunk, 4); chunk.writeUInt32BE(crc32(body) >>> 0, body.length + 4);
  return Buffer.concat([png.subarray(0, 33), chunk, png.subarray(33)]);
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 0,
  args: ['--allow-file-access-from-files', '--ignore-gpu-blocklist', process.platform === 'darwin' ? '--use-angle=metal' : '--use-gl=angle', '--enable-gpu-rasterization', '--window-size=1920,1080'] });
const page = await browser.newPage();
page.on('console', m => { if (['error', 'warn'].includes(m.type())) console.log('[page]', m.text()); });
page.on('pageerror', e => console.log('[page error]', e.message));
await page.goto(pathToFileURL(resolve('stickers.html')).href + '?render', { waitUntil: 'networkidle0' });
await page.waitForFunction('window.ready === true', { timeout: 60000 });

const ids = await page.evaluate(() => STK.map(s => s.id)), off = await page.evaluate(() => STK.filter(s => s.off).map(s => s.id));
let only = args.only ? String(args.only).split(',') : null;
if (args.set) {   // --set=N: one of STK_SETS (stickers.js)
  only = await page.evaluate(n => window.STK_SETS[n] || null, String(args.set));
  if (!only) { console.error(`no set ${args.set} in STK_SETS`); process.exit(1); }
  const missing = only.filter(id => !ids.includes(id)); if (missing.length) { console.error('set names unknown stickers: ' + missing.join(',')); process.exit(1); }
}
if (args.pick) {   // --pick=N: N stickers at random (the ids are printed, so --only=… repeats the sheet)
  const pool = (only || ids).slice(); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  only = pool.slice(0, +args.pick); console.log('picked: --only=' + only.join(','));
}
const want = ids.map((id, i) => ({ id, i })).filter(s => only ? only.includes(s.id) : !off.includes(s.id));   // off: 1 stickers only by name
const UW = SW - 2 * margin, UH = SH - 2 * margin, pad = 2 * (border + 6);
// Shelves: the tallest first. A row is a list of columns; a sticker goes on top of a column in a row when the stack
// still fits under the row's height (the tightest such spot wins), else into the first row with room for a new column,
// else into a new row. So small stickers stack two or three high in the space a tall one leaves. Used for --pack and
// --fit, where the set isn't the full sheet and STK's own rows (br) mean nothing.
const colH = c => c.items.reduce((a, b) => a + b.h, 0) + gap * (c.items.length - 1);
const rowW = r => r.reduce((a, c) => a + c.w + gap, 0) - gap;
function shelves(list) {
  const rows = [];
  for (const s of [...list].sort((a, b) => b.h - a.h)) {
    let best = null;
    for (const r of rows) {
      const rh = Math.max(...r.map(colH));
      for (const c of r) {
        const left = rh - colH(c) - gap - s.h;
        if (left >= 0 && rowW(r) + Math.max(0, s.w - c.w) <= UW && (!best || left < best.left)) best = { c, left };
      }
    }
    if (best) { best.c.items.push(s); best.c.w = Math.max(best.c.w, s.w); continue; }
    const row = rows.find(r => rowW(r) + gap + s.w <= UW);
    if (row) row.push({ w: s.w, items: [s] }); else rows.push([{ w: s.w, items: [s] }]);
  }
  return rows;
}
const heightOf = rows => rows.reduce((a, r) => a + Math.max(...r.map(colH)), 0) + gap * (rows.length - 1);
// --fit: the largest scale at which the set still fits the sheet, from the art's sizes at scale 1
let scale = args.scale ? +args.scale : null;
if (args.fit) {
  const sizes = []; for (const s of want) sizes.push(await page.evaluate((i, o) => window.stickerAt(i, o), s.i, { dpi, measure: true }));
  const fits = k => { const list = sizes.map(s => ({ w: s.h * s.ar * k * dpi + pad, h: s.h * k * dpi + pad })); return list.every(s => s.w <= UW) && heightOf(shelves(list)) <= UH; };
  let lo = .2, hi = 6; for (let n = 0; n < 40; n++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
  scale = Math.floor(lo * 100) / 100; console.log(`--fit: scale ${scale}`);
}
const items = [];
for (const { i } of want) {
  const t0 = Date.now(), s = await page.evaluate((i, o) => window.stickerAt(i, o), i, { dpi, border, ...(scale ? { k: scale } : {}) });
  writeFileSync(`${out}/stickers/${s.id}.png`, withDpi(bytes(s.png), dpi));
  console.log(`${s.id.padEnd(22)} ${(s.w / dpi).toFixed(2)} x ${(s.h / dpi).toFixed(2)} in  scale ${s.scale.toFixed(2)}${s.scale > 1 ? '  (enlarged past the painted size)' : ''}${s.parts > 1 ? '  !! more than one piece' : ''}${s.clipped ? '  !! art touches the canvas edge' : ''}  ${Date.now() - t0} ms`);
  items.push(s);
}

// --nest: pack by the stickers' own cut shapes, not their boxes, so one tucks into the empty corner of another. Each
// sticker becomes per-row spans of its cut line on a coarse grid (NG px a cell); they go in largest first, each at the
// first spot from the top-left where it clears everything already placed by the gap. A few orders are tried and the
// shortest layout kept. Returns false when one doesn't fit on the sheet.
const NG = 6;
function spansOf(s) {   // [min, max] cell of the cut line on each grid row, or null
  const rows = Math.ceil(s.h / NG), out = [];
  for (let j = 0; j < rows; j++) {
    const y = (j + .5) * NG; let lo = Infinity, hi = -Infinity;
    for (let i = 0, p = s.path, n = p.length; i < n; i++) {
      const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % n];
      if ((y1 <= y) !== (y2 <= y)) { const x = x1 + (y - y1) / (y2 - y1) * (x2 - x1); lo = Math.min(lo, x); hi = Math.max(hi, x); }
    }
    out.push(lo <= hi ? [Math.floor(lo / NG), Math.ceil(hi / NG)] : null);
  }
  return out;
}
function nest(list, order) {
  const GW = Math.floor(UW / NG), GH = Math.floor(UH / NG), gc = Math.ceil(gap / NG);
  const occ = Array.from({ length: GH }, () => new Uint8Array(GW)), pre = Array.from({ length: GH }, () => new Int32Array(GW + 1));
  const hit = (j, a, b) => { a = Math.max(0, a); b = Math.min(GW - 1, b); return a <= b && pre[j][b + 1] - pre[j][a] > 0; };
  let bottom = 0;
  for (const s of order(list)) {
    const sp = spansOf(s), H = sp.length; let at = null;
    search: for (let y = 0; y + H <= GH; y++) for (let x = 0; x < GW; x++) {
      let ok = true, push = 0;
      for (let j = 0; j < H; j++) { const r = sp[j]; if (!r) continue;
        if (x + r[1] >= GW || x + r[0] < 0) { ok = false; break; }
        if (hit(y + j, x + r[0], x + r[1])) { ok = false; break; } }
      if (ok) { at = [x, y]; break search; }
    }
    if (!at) return false;
    const [x, y] = at; s.x = margin + x * NG; s.y = margin + y * NG;
    for (let j = -gc; j < H + gc; j++) {   // mark it, grown by the gap
      const yy = y + j; if (yy < 0 || yy >= GH) continue; let lo = Infinity, hi = -Infinity;
      for (let k = Math.max(0, j - gc); k <= Math.min(H - 1, j + gc); k++) if (sp[k]) { lo = Math.min(lo, sp[k][0]); hi = Math.max(hi, sp[k][1]); }
      if (lo > hi) continue;
      const row = occ[yy]; for (let c = Math.max(0, x + lo - gc); c <= Math.min(GW - 1, x + hi + gc); c++) row[c] = 1;
      const p = pre[yy]; for (let c = 0; c < GW; c++) p[c + 1] = p[c] + row[c];
    }
    bottom = Math.max(bottom, s.y + s.h - margin);
  }
  return bottom;
}

// --copies=N: N of every sticker on the sheet (each PNG is written once; the cut paths get -2, -3 … on their ids)
for (let k = 2, n = items.length; k <= +(args.copies || 1); k++) for (let i = 0; i < n; i++) items.push({ ...items[i], id: `${items[i].id}-${k}` });

// rows (of columns): STK's own (in order, a new row at br: 1 or when one fills up, one sticker a column), or shelves;
// then spread the rows down the sheet, the columns along each row and each column's stack down its row
let rows = [[]];
if (args.nest) {
  const orders = { area: l => [...l].sort((a, b) => b.w * b.h - a.w * a.h), tall: l => [...l].sort((a, b) => b.h - a.h), wide: l => [...l].sort((a, b) => b.w - a.w) };
  let best = null;
  for (const [name, o] of Object.entries(orders)) {
    const used = nest(items, o); console.log(`--nest ${name}: ${used === false ? 'does not fit' : (used / dpi).toFixed(2) + ' in of ' + (UH / dpi).toFixed(2) + ' in'}`);
    if (used !== false && (!best || used < best.used)) best = { used, pos: items.map(s => [s.x, s.y]) };
  }
  if (!best) { console.log('!! --nest: the set does not fit the sheet'); await browser.close(); process.exit(2); }
  const dy = Math.round((UH - best.used) / 2);   // centre the layout down the sheet
  items.forEach((s, i) => { s.x = best.pos[i][0]; s.y = best.pos[i][1] + dy; });
  console.log(`${items.length} stickers nested; they need ${(best.used / dpi).toFixed(2)} in of ${(UH / dpi).toFixed(2)} in`);
}
else if (args.pack || args.fit || args.pick) rows = shelves(items);
else for (const s of items) {
  const row = rows[rows.length - 1];
  if (row.length && (s.br || rowW(row) + gap + s.w > UW)) rows.push([{ w: s.w, items: [s] }]); else row.push({ w: s.w, items: [s] });
}
if (!args.nest) {
const rowH = rows.map(r => Math.max(...r.map(colH))), total = heightOf(rows);
const vgap = rows.length > 1 ? gap + Math.min(Math.max(0, UH - total) / (rows.length - 1), gap * 2) : gap;
let y = margin + Math.max(0, (UH - (total + (vgap - gap) * (rows.length - 1))) / 2);
rows.forEach((r, k) => {
  const free = UW - r.reduce((a, c) => a + c.w, 0), g = free / (r.length + 1);
  let x = margin + g;
  for (const c of r) {
    const n = c.items.length, sg = n > 1 ? gap + Math.min((rowH[k] - colH(c)) / (n - 1), gap) : 0;   // a stack spreads a little into its spare height
    let yy = y + (rowH[k] - (colH(c) + (sg - gap) * (n - 1) * (n > 1))) / 2;
    for (const s of c.items) { s.x = Math.round(x + (c.w - s.w) / 2); s.y = Math.round(yy); yy += s.h + sg; }
    x += c.w + g;
  }
  y += rowH[k] + vgap;
});
const wide = rows.some(r => rowW(r) > UW), cols = rows.map(r => r.map(c => c.items.length > 1 ? c.items.length + 'h' : '1').join(' '));
console.log(`${items.length} stickers in ${rows.length} rows (${cols.join(' | ')}); rows need ${(total / dpi).toFixed(2)} in of ${(UH / dpi).toFixed(2)} in${total > UH ? '  !! TOO TALL: the sheet overflows' : ''}${wide ? '  !! TOO WIDE: a row overflows' : ''}`);
}

const place = items.map(({ png, x, y, w, h, path }) => ({ png, x, y, w, h, path }));
const compose = o => page.evaluate((items, o) => window.sheetCompose(items, o), place, { w: SW, h: SH, ...o });
writeFileSync(`${out}/sheet_print.png`, withDpi(bytes(await compose({ mode: 'print' })), dpi));
writeFileSync(`${out}/sheet_preview.jpg`, bytes(await compose({ mode: 'preview', scale: 2400 / SH, type: 'image/jpeg' })));
const d = s => 'M' + s.path.map(([a, b]) => `${(s.x + a).toFixed(1)} ${(s.y + b).toFixed(1)}`).join('L') + 'Z';
writeFileSync(`${out}/sheet_cut.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${SW / dpi}in" height="${SH / dpi}in" viewBox="0 0 ${SW} ${SH}">\n` +
  `<g id="CutContour" fill="none" stroke="#E6007E" stroke-width="1">\n${items.map(s => `<path id="${s.id}" d="${d(s)}"/>`).join('\n')}\n</g>\n</svg>\n`);
console.log(`wrote ${out}/sheet_print.png (${SW} x ${SH}), sheet_cut.svg, sheet_preview.jpg`);
await browser.close();
