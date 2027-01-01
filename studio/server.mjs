// Reel Desk server. `node studio/server.mjs` opens it at http://127.0.0.1:4747; `--scan` only refreshes the list and the reminder.
// It listens on this Mac only, and answers only its own page.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as desk from './lib.mjs';
import * as ig from './ig.mjs';
import * as yt from './yt.mjs';
import * as post from './post.mjs';
import { canShare } from './share.mjs';

const PORT = +(process.env.REELDESK_PORT || 4747), HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);
const page = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.html'));
const log = (m) => console.log(m);

if (process.argv.includes('--scan')) { desk.scan(); desk.save(); await desk.probeAll(log); const c = desk.view().counts; log(`${c.made} videos, ${c.igTodo} waiting for Instagram, ${c.ask} to sort, ${c.ytTodo} not on YouTube.`); process.exit(0); }

async function checkInstagram() {
  let n = 0;
  for (const [name, id] of Object.entries(desk.state.instagram || {})) n += desk.fromInstagram(ig.match(await ig.posts(id, desk.state.instagramChecked && new Date(desk.state.instagramChecked - 7 * 864e5)), desk.view().videos.filter((v) => v.account === name)));
  return n;
}
async function checkYouTube() {
  let n = 0;
  for (const [name, c] of Object.entries(desk.state.youtube || {})) n += desk.fromYouTube(yt.match(await yt.videos(c.uploads), desk.view().videos.filter((v) => v.account === name)));
  return n;
}
const BACK = `http://127.0.0.1:${PORT}/youtube`;       // where Google sends the browser after Allow
const view = () => ({ ...desk.view(), posting: post.job, canShare: canShare() });
const json = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };
const body = (req) => new Promise((ok, no) => { let s = ''; req.on('data', (c) => { s += c; if (s.length > 1e5) { no(new Error('Too long.')); req.destroy(); } }); req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { no(new Error('Bad request.')); } }); });
function file(req, res, f, type) {
  const size = fs.statSync(f).size, h = { 'content-type': type, 'accept-ranges': 'bytes', 'cache-control': 'no-cache' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  let a = 0, b = size - 1, code = 200;
  if (m && (m[1] || m[2])) {
    if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, size - +m[2]);
    if (a > b) { res.writeHead(416, { 'content-range': `bytes */${size}` }); return res.end(); }
    code = 206; h['content-range'] = `bytes ${a}-${b}/${size}`;
  }
  h['content-length'] = b - a + 1; res.writeHead(code, h);
  if (req.method === 'HEAD') return res.end();
  const s = fs.createReadStream(f, { start: a, end: b }); s.on('error', () => res.destroy()); res.on('close', () => s.destroy()); s.pipe(res);
}

// macOS may first ask whether Reel Desk can read the Desktop: the page is up while it waits, and says so
let ready = false, problem = null;
const begin = () => fs.promises.readdir(desk.OUT).then(() => { desk.scan(); desk.save(); ready = true; desk.probeAll(log); })
  .catch((e) => { problem = /EPERM|EACCES/.test(e.code) ? 'macOS isn’t letting Reel Desk read your Desktop folder. Turn it on in System Settings, Privacy & Security, Files & Folders, Reel Desk. Then open Reel Desk again.' : e.message; log(problem); });

let last = Date.now();                                  // an open page checks in every minute
if (process.argv.includes('--auto-stop')) setInterval(() => { if (Date.now() - last > 10 * 60e3 && !post.busy() && !(ready && desk.view().working)) process.exit(0); }, 30e3);

const server = http.createServer(async (req, res) => {
  last = Date.now();
  try {
    if (!HOSTS.has(req.headers.host)) { res.writeHead(403); return res.end(); }
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!ready && p !== '/' && p !== '/api/ping') return json(res, 503, problem ? { error: problem } : { waiting: true });
    if (req.method === 'POST') {
      const o = req.headers.origin;
      if (!o || !HOSTS.has(o.replace(/^http:\/\//, '')) || !/^application\/json/.test(req.headers['content-type'] || '')) { res.writeHead(403); return res.end(); }
      const q = await body(req);
      if (p === '/api/update') { const before = desk.update(q.id, q.patch || {}); return json(res, 200, { before, ...view() }); }
      if (p === '/api/instagram/connect') { const mine = await ig.connect(q.key); desk.state.instagram = mine; desk.state.instagramSince = Date.now(); delete desk.state.instagramChecked; desk.save(); return json(res, 200, { found: await checkInstagram(), ...view() }); }
      if (p === '/api/instagram/check') return json(res, 200, { found: await checkInstagram(), ...view() });
      if (p === '/api/instagram/forget') { if (post.busy()) throw new Error('A video is being posted. Wait for it to finish.'); await ig.forget(); delete desk.state.instagram; delete desk.state.instagramSince; delete desk.state.instagramChecked; desk.save(); return json(res, 200, view()); }
      if (p === '/api/instagram/post') { post.start(q); return json(res, 200, view()); }
      if (p === '/api/instagram/seen') { post.clear(); return json(res, 200, view()); }
      if (p === '/api/youtube/begin') return json(res, 200, { go: await yt.begin(q.file, BACK) });
      if (p === '/api/youtube/check') return json(res, 200, { found: await checkYouTube(), ...view() });
      if (p === '/api/youtube/forget') { if (post.busy()) throw new Error('A video is being posted. Wait for it to finish.'); await yt.forget(); delete desk.state.youtube; delete desk.state.youtubeChecked; desk.save(); return json(res, 200, view()); }
      if (p === '/api/youtube/post') { post.startYouTube(q); return json(res, 200, view()); }
      if (p === '/api/rescan') { desk.scan(); desk.save(); desk.probeAll(log); return json(res, 200, view()); }
      if (p === '/api/reveal') { const v = desk.find(q.id); if (!v) throw new Error('That video is no longer in out/.'); execFile('open', ['-R', v.file]); return json(res, 200, {}); }
      return json(res, 404, { error: 'Not found' });
    }
    if (p === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'" }); return res.end(page); }
    if (p === '/youtube') {                              // back from Google: the code is used once, and dropped from the address
      let m = 'ok'; try { desk.state.youtube = await yt.finish(new URL(req.url, 'http://x').searchParams); desk.save(); await checkYouTube().catch((e) => log('youtube: ' + e.message)); } catch (e) { m = e.message; }
      res.writeHead(303, { location: '/?youtube=' + encodeURIComponent(m), 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' }); return res.end();
    }
    if (p === '/api/ping') return json(res, 200, {});
    if (p === '/api/state') return json(res, 200, view());
    const m = /^\/(thumb|cover|video)\/(.+)$/.exec(p), v = m && desk.find(m[2]);
    if (v && m[1] === 'thumb') return file(req, res, await desk.thumb(v), 'image/jpeg');
    if (v && m[1] === 'cover' && v.cover) return file(req, res, v.cover, 'image/png');
    if (v && m[1] === 'video') return file(req, res, v.file, 'video/mp4');
    res.writeHead(404); res.end();
  } catch (e) { if (!res.headersSent) json(res, 400, { error: e.message }); else res.destroy(); }
});
server.on('error', (e) => { if (e.code === 'EADDRINUSE') { log('Reel Desk is already open.'); execFile('open', [`http://127.0.0.1:${PORT}`]); setTimeout(() => process.exit(0), 300); } else throw e; });
server.listen(PORT, '127.0.0.1', () => { const u = `http://127.0.0.1:${PORT}`; log(`Reel Desk is open at ${u}`); if (!process.argv.includes('--quiet')) execFile('open', [u]); begin(); });
