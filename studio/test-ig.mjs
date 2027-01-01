// node studio/test-ig.mjs : the Instagram side against a pretend Meta, with its own Keychain entry.
import assert from 'node:assert/strict'; import http from 'node:http'; import { execFileSync } from 'node:child_process';
const KEY = 'EAAtest' + 'x'.repeat(60), seen = [];
const fake = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'); seen.push(q.url); const say = (c, o) => { r.writeHead(c, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
  if (q.headers.authorization !== `Bearer ${KEY}`) return say(400, { error: { code: 190, message: 'bad ' + q.headers.authorization } });
  if (u.pathname.endsWith('assigned_instagram_accounts')) return say(200, { data: [{ id: '17', username: 'therishikatha' }, { id: '9', username: 'someone.else' }] });
  const two = u.searchParams.get('after') === 'B';
  say(200, { data: two ? [{ permalink: 'https://www.instagram.com/reel/NEW2/', timestamp: '2026-12-31T20:00:00+0000', caption: 'Why is there a statue of Shiva at CERN,  the world’s lab? Edited later', media_product_type: 'REELS' }] : [{ permalink: 'https://www.instagram.com/reel/NEW1/', timestamp: '2027-01-01T10:00:00+0000', caption: 'Something we never made in this folder', media_product_type: 'REELS' }, { permalink: 'https://www.instagram.com/p/PIC/', timestamp: '2027-01-01T09:00:00+0000', caption: 'Why is there a statue', media_product_type: 'FEED' }], paging: two ? {} : { cursors: { after: 'B' }, next: 'x' } });
}).listen(0); await new Promise((r) => fake.on('listening', r));
process.env.REELDESK_API = `http://127.0.0.1:${fake.address().port}`; process.env.REELDESK_KEYCHAIN = 'ReelDesk Test';
const ig = await import('./ig.mjs');
try {
  await assert.rejects(ig.posts('17'), /isn’t connected/);
  await assert.rejects(ig.connect('short'), /whole key/); await assert.rejects(ig.connect('bad"; rm -rf ~ ' + 'x'.repeat(50)), /whole key/);
  await assert.rejects(ig.connect('EAAwrong' + 'y'.repeat(60)), (e) => /didn’t accept/.test(e.message) && !/yyyy/.test(e.message));
  assert.deepEqual(await ig.connect(` ${KEY}\n`), { therishikatha: '17' });
  const list = await ig.posts('17'); assert.equal(list.length, 2);
  const V = [{ id: 'cern', caption: 'Why is there a statue of Shiva at CERN, the world’s lab?', ig: { state: 'ask' } }, { id: 'old', caption: 'x', ig: { state: 'main', url: 'https://www.instagram.com/therishikatha/reel/NEW1/' } }];
  // an edited caption still matches on its opening words; known links match by link
  assert.deepEqual(ig.match(list, [{ ...V[0], caption: V[0].caption + ' Edited later' }, V[1]]).map((m) => m.id), ['cern', 'old']);
  // two videos that open the same way are never guessed between
  const same = { caption: 'Why is there a statue of Shiva at CERN, the world’s lab? Edited later', ig: {} }; assert.equal(ig.match(list, [{ id: 'a', ...same }, { id: 'b', ...same }]).length, 0);
  assert.ok(!seen.some((u) => u.includes('EAA')), 'the key must not be in an address');
  await ig.forget(); await assert.rejects(ig.posts('17'), /isn’t connected/);
  console.log('instagram: all good');
} finally { await ig.forget(); fake.close(); }
