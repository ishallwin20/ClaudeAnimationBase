// node studio/test-post.mjs, and again with `link` : posting (uploaded, then fetched from a link), against a pretend Instagram. Nothing here touches the real one.
import assert from 'node:assert/strict'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'reeldesk-')), KEY = 'EAAtest' + 'x'.repeat(60);
const mk = (id, cap, extra = []) => { const d = path.join(root, 'repo/out', id + '_out'); fs.mkdirSync(d, { recursive: true }); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=s=180x320:r=30:d=4', '-pix_fmt', 'yuv420p', ...extra, path.join(d, id + '.mp4')]); fs.writeFileSync(path.join(d, 'captions.txt'), cap + '\n\nPINNED COMMENT\nhi\n'); };
mk('zz_a', 'The first test reel has a long enough caption.'); mk('zz_b', 'The second test reel is a trial, and says so.', ['-movflags', '+faststart', '-vf', 'scale=out_range=full', '-pix_fmt', 'yuvj420p']); mk('zz_c', 'The third test reel loses its connection midway.'); mk('zz_g', 'The seventh is long, so it has to be sent twice.'); mk('zz_d', 'The fourth test reel is already on the account.'); mk('zz_e', 'The fifth test reel is refused at the very end.'); mk('zz_f', 'The sixth one never gets a clear answer at all.');
const got = {}; let ups = 0, mode = '', made = [], pubs = 0, sent = null, state = 'IN_PROGRESS', polls = 0;
const media = [{ id: '5', permalink: 'https://www.instagram.com/reel/OLD/', timestamp: '2027-01-01T10:00:00+0000', caption: 'The fourth test reel is already on the account.', media_product_type: 'REELS' }];
const srv = http.createServer((q, r) => { const chunks = []; q.on('data', (c) => chunks.push(c)); q.on('end', () => {
  const body = Buffer.concat(chunks), u = new URL(q.url, 'http://x'), say = (o, c = 200) => { r.writeHead(c, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
  assert.ok(!q.url.includes('EAA'));
  if (u.pathname.startsWith('/up/')) { assert.equal(q.headers.authorization, 'OAuth ' + KEY); sent = { size: body.length, said: +q.headers.file_size, moov: body.indexOf('moov') < body.indexOf('mdat') }; ups++;
    if (mode === 'long' && ups === 1) return say({ debug_info: { retriable: false, type: 'ProcessingFailedError', message: 'Request processing failed' } }, 400);
    if (mode === 'long' && ups === 2) { state = 'FINISHED'; return say({ debug_info: { message: '{"success":false,"error":{"message":"The ig container is not in the status to upload a video"}}' } }, 400); }
    if (mode === 'badfile') return say({ debug_info: { message: 'unauthorized user request' } }, 400);
    return say({ success: true }); }
  assert.equal(q.headers.authorization, 'Bearer ' + KEY);
  if (u.pathname.endsWith('assigned_instagram_accounts')) return say({ data: [{ id: '17', username: 'therishikatha' }] });
  if (q.method === 'POST' && u.pathname === '/17/media') { made.push(Object.fromEntries(new URLSearchParams(body.toString()))); state = 'IN_PROGRESS'; polls = 0; const m = made.at(-1);
    if (m.video_url) fetch(m.video_url).then((x) => x.arrayBuffer()).then((b) => { b = Buffer.from(b); sent = { size: b.length, said: b.length, moov: b.indexOf('moov') < b.indexOf('mdat') }; });
    if (m.cover_url) fetch(m.cover_url).then((x) => x.arrayBuffer()).then((b) => { got.cover = Buffer.from(b); });
    return say({ id: '900' }); }
  if (q.method === 'POST' && u.pathname === '/17/media_publish') { pubs++;
    if (mode === 'refuse') return say({ error: { message: 'Not allowed' } }, 400);
    if (mode === 'silent') return q.socket.destroy();
    state = 'PUBLISHED'; media.unshift({ id: '77', permalink: `https://www.instagram.com/reel/N${pubs}/`, timestamp: new Date().toISOString(), caption: made.at(-1).caption, media_product_type: 'REELS' });
    if (mode === 'lost') return q.socket.destroy(); return say({ id: '77' }); }
  if (u.pathname === '/900') { if (state === 'IN_PROGRESS' && mode !== 'long' && ++polls > 1) state = 'FINISHED'; return say({ status_code: state }); }
  if (u.pathname === '/77') return say(media[0]);
  if (u.pathname === '/17/media') return say({ data: media, paging: {} });
  say({ error: { message: 'what? ' + q.url } }, 404);
}); }).listen(0); await new Promise((r) => srv.on('listening', r));
const at = `http://127.0.0.1:${srv.address().port}`;
Object.assign(process.env, { REELDESK_API: at, REELDESK_RUPLOAD: at + '/up', REELDESK_KEYCHAIN: 'ReelDesk Test Post ' + (process.argv[2] || ''), REELDESK_BEAT: '20', REELDESK_TUNNEL: process.argv[2] === 'link' ? 'local' : '', REELDESK_HOME: path.join(root, 'home'), REELDESK_REPO: path.join(root, 'repo') });
const ig = await import('./ig.mjs'), desk = await import('./lib.mjs'), post = await import('./post.mjs');
try {
  desk.scan(); const LINK = process.argv[2] === 'link', S = (id) => desk.state.videos[id], cap = (id) => desk.find(id).caption, go = (id, o = {}) => post.start({ id, kind: 'main', caption: cap(id), ...o });
  for (const k of Object.keys(desk.state.videos)) S(k).ig = { state: 'todo' };
  assert.throws(() => go('zz_a'), /isn’t connected/);
  desk.state.instagram = await ig.connect(KEY);
  assert.throws(() => go('zz_a', { kind: 'x' }), /Choose/); assert.throws(() => go('zz_a', { caption: 'a'.repeat(2201) }), /2,200/); assert.throws(() => go('zz_a', { caption: '#a '.repeat(31) }), /30 hashtags/); assert.throws(() => go('zz_a', { caption: ' ' }), /empty/);
  assert.ok(!(await post.fit(desk.find('zz_b').file)).temp, 'our own renders go up untouched');
  if (LINK) {                                            // the public server: two secret paths, nothing else
    const share = await import('./share.mjs'), l = await share.open({ 'reel.mp4': [desk.find('zz_a').file, 'video/mp4'] }), u = l.urls['reel.mp4'], o = new URL(u).origin;
    assert.match(u, /\/[0-9a-f]{48}\/reel\.mp4$/); const whole = Buffer.from(await (await fetch(u)).arrayBuffer()); assert.ok(whole.equals(fs.readFileSync(desk.find('zz_a').file)));
    const r = await fetch(u, { headers: { range: 'bytes=5-9' } }); assert.equal(r.status, 206); assert.ok(Buffer.from(await r.arrayBuffer()).equals(whole.subarray(5, 10)));
    for (const x of ['/', '/reel.mp4', '/api/state', '/%2e%2e/%2e%2e/etc/passwd', u.slice(o.length) + '/..', u.slice(o.length) + '?x']) assert.equal((await fetch(o + x)).status, 404, x);
    assert.equal((await fetch(u, { method: 'POST' })).status, 404); l.close(); await assert.rejects(fetch(u));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=red:s=108x192', '-frames:v', '1', path.join(root, 'repo/out/zz_a_out/cover.png')]); desk.scan();
    assert.throws(() => go('zz_b', { ownCover: true }), /no cover file/);
  } else assert.throws(() => go('zz_a', { ownCover: true }), /no cover file/);
  // a normal reel; a second one can't start meanwhile, and its index is moved to the front
  const p = go('zz_a', { coverMs: 1500, ownCover: LINK }); assert.throws(() => go('zz_b'), /Another video/); await p;
  assert.equal(post.job.error, null); assert.deepEqual(S('zz_a').ig, { state: 'main', date: desk.day(), url: 'https://www.instagram.com/reel/N1/' });
  assert.equal(made[0].media_type, 'REELS'); if (LINK) { assert.equal(made[0].upload_type, undefined); assert.equal(made[0].thumb_offset, undefined); assert.equal(got.cover.subarray(0, 2).toString('hex'), 'ffd8'); await assert.rejects(fetch(made[0].video_url), 'the link is shut afterwards'); } else { assert.equal(made[0].upload_type, 'resumable'); assert.equal(made[0].thumb_offset, '1500'); } assert.equal(made[0].trial_params, undefined); assert.ok(sent.moov && sent.size === sent.said);
  assert.throws(() => go('zz_a'), /already marked/);
  await go('zz_b', { kind: 'trial' }); assert.equal(S('zz_b').ig.state, 'trial'); assert.deepEqual(JSON.parse(made[1].trial_params), { graduation_strategy: 'MANUAL' }); assert.equal(made[1].share_to_feed, undefined);
  // the answer gets lost after it went out: it finds out, and publishes only once
  mode = 'lost'; let n = pubs; await go('zz_c'); assert.equal(post.job.error, null); assert.equal(pubs, n + 1); assert.equal(S('zz_c').ig.state, 'main'); assert.match(S('zz_c').ig.url, /reel\/N/);
  // Instagram gives up waiting on a long video: it is sent again to the same upload, and goes out once
  if (!LINK) {
  mode = 'long'; ups = 0; n = pubs; let m = made.length; await go('zz_g'); assert.equal(post.job.error, null); assert.equal(ups, 2); assert.equal(made.length, m + 1); assert.equal(pubs, n + 1); assert.equal(S('zz_g').ig.state, 'main');
  // any other refusal isn't repeated
  mode = 'badfile'; ups = 0; S('zz_g').ig = { state: 'todo' }; media.shift(); n = pubs; await go('zz_g'); assert.match(post.job.error, /unauthorized user request/); assert.equal(ups, 1); assert.equal(pubs, n);
  }
  // already there: nothing is uploaded
  mode = ''; n = made.length; await go('zz_d'); assert.match(post.job.error, /already on your Instagram/); assert.equal(made.length, n); assert.equal(S('zz_d').ig.url, 'https://www.instagram.com/reel/OLD/');
  // refused: says so, and can be tried again
  mode = 'refuse'; await go('zz_e'); assert.match(post.job.error, /Not allowed.*Nothing was posted/); assert.equal(S('zz_e').ig.state, 'todo'); assert.equal(S('zz_e').posting, undefined);
  mode = ''; await go('zz_e'); assert.equal(S('zz_e').ig.state, 'main');
  // no answer at all: it stays "not sure", and pressing again doesn't publish
  mode = 'silent'; await go('zz_f'); assert.match(post.job.error, /can’t tell/); assert.ok(S('zz_f').posting); mode = ''; n = pubs; await go('zz_f'); assert.match(post.job.error, /can’t tell/); assert.equal(pubs, n);
  desk.update('zz_f', { ig: { state: 'todo' } }); assert.equal(S('zz_f').posting, undefined); await go('zz_f'); assert.equal(S('zz_f').ig.state, 'main');
  assert.ok(!fs.readdirSync(path.join(root, 'home/tmp')).length, 'temporary copies are cleaned up');
  console.log(`posting by ${LINK ? 'link' : 'upload'}: all good`);
} finally { await ig.forget(); srv.close(); srv.closeAllConnections(); fs.rmSync(root, { recursive: true, force: true }); }
