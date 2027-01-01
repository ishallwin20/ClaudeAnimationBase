// A public link to one video and its cover, for the few minutes Instagram needs to fetch them, then gone.
// cloudflared opens a throwaway trycloudflare.com address (no account) onto a tiny server that answers two long random paths
// and nothing else: not Reel Desk, not any other file. The address is never logged or saved.
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';

const BIN = process.env.REELDESK_TUNNEL ?? ['/opt/homebrew/bin/cloudflared', '/usr/local/bin/cloudflared'].find((f) => fs.existsSync(f));
export const canShare = () => !!BIN;

export function serve(files) {                          // { name: [path, type] } -> server and the paths it answers
  const paths = {}, by = new Map();
  for (const [n, [f, type]] of Object.entries(files)) { const p = `/${randomBytes(24).toString('hex')}/${n}`; paths[n] = p; by.set(p, { f, type }); }
  const got = {};
  const server = http.createServer((q, r) => {
    const it = by.get(q.url); if (!it || !['GET', 'HEAD'].includes(q.method)) { r.writeHead(404); return r.end(); }
    const size = fs.statSync(it.f).size, m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); let a = 0, b = size - 1;
    if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, size - +m[2]); if (a > b) { r.writeHead(416, { 'content-range': `bytes */${size}` }); return r.end(); } }
    const part = a > 0 || b < size - 1 || !!m;
    r.writeHead(part ? 206 : 200, { 'content-type': it.type, 'content-length': b - a + 1, 'accept-ranges': 'bytes', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', ...(part ? { 'content-range': `bytes ${a}-${b}/${size}` } : {}) });
    if (q.method === 'HEAD') return r.end();
    const s = fs.createReadStream(it.f, { start: a, end: b }); s.on('data', (d) => (got[q.url] = (got[q.url] || 0) + d.length)); s.on('error', () => r.destroy()); r.on('close', () => s.destroy()); s.pipe(r);
  });
  return { server, paths, fetched: (n) => got[paths[n]] || 0 };
}

// Is the link up for the world? Public DNS is asked directly: if a name is looked up a moment too early, macOS remembers "no such
// address" and would go on saying so long after it works for everyone else.
const servers = ['1.1.1.1', '8.8.8.8'].map((a) => { const r = new dns.promises.Resolver({ timeout: 3000, tries: 1 }); r.setServers([a]); return r; });
async function answers(link) {
  const u = new URL(link), ip = await Promise.any(servers.map((r) => r.resolve4(u.hostname))).then((a) => a[0], () => null);
  if (!ip) return fetch(link, { method: 'HEAD', signal: AbortSignal.timeout(5e3) }).then((r) => r.ok, () => false);   // a network that blocks public DNS
  return new Promise((ok) => { const q = https.request({ host: ip, servername: u.hostname, path: u.pathname, method: 'HEAD', headers: { host: u.hostname }, timeout: 6000 }, (r) => { r.resume(); ok(r.statusCode === 200); }); q.on('error', () => ok(false)); q.on('timeout', () => q.destroy()); q.end(); });
}

export async function open(files) {
  for (let i = 1; ; i++) { try { return await openOnce(files); } catch (e) { console.log(`link, try ${i}: ${e.message}`); if (i === 3 || !BIN) throw e; } }
}
async function openOnce(files) {
  if (!BIN) throw new Error('cloudflared isn’t installed.');
  const { server, paths, fetched } = serve(files); await new Promise((ok, no) => { server.on('error', no); server.listen(0, '127.0.0.1', ok); });
  if (BIN === 'local') return { urls: Object.fromEntries(Object.entries(paths).map(([n, p]) => [n, `http://127.0.0.1:${server.address().port}${p}`])), fetched, close: () => { server.close(); server.closeAllConnections(); } };   // for the tests
  const t = spawn(BIN, ['tunnel', '--no-autoupdate', '--config', '/dev/null', '--url', `http://127.0.0.1:${server.address().port}`], { stdio: ['ignore', 'pipe', 'pipe'] });
  const kill = () => t.kill(); process.on('exit', kill);
  const close = () => { process.off('exit', kill); t.kill(); server.close(); server.closeAllConnections(); };
  try {
    const base = await new Promise((ok, no) => {
      let s = '', url, up = false; const late = setTimeout(() => no(new Error('The temporary link took too long to open.')), 40e3);
      const see = (d) => { s = (s + d).slice(-2e4); url ||= (/https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(s.replace(/https:\/\/api\.trycloudflare\.com/g, '')) || [])[0]; up ||= /Registered tunnel connection/.test(s); if (url && up) { clearTimeout(late); ok(url); } };
      t.stdout.on('data', see); t.stderr.on('data', see); t.on('error', no); t.on('close', () => { clearTimeout(late); no(new Error('The temporary link didn’t open.')); });
    });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) { await new Promise((r) => setTimeout(r, i ? 2000 : 4000)); ok = await answers(base + Object.values(paths)[0]); }
    if (!ok) throw new Error('The temporary link opened but didn’t answer.');
    return { urls: Object.fromEntries(Object.entries(paths).map(([n, p]) => [n, base + p])), fetched, close };
  } catch (e) { close(); throw e; }
}
