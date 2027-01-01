// node studio/test.mjs : the rules that would be embarrassing to get wrong.
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
process.env.REELDESK_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'reeldesk-'));
const d = await import('./lib.mjs');
const W = (card, cap) => d.offerWarning(card, cap);
for (const c of ['9 BOOKS • E999 ONLY', '9 BOOKS • 7999 ONLY', '9 BOOKS • ·999 ONLY', '9 BOOKS • ₴999 ONLY']) assert.equal(W(c, '')?.level, 'ended', c);
assert.equal(W('2500 ₴350', '').level, 'ended'); assert.equal(W('Books 1-3 for ₴400', '').level, 'ended');
for (const c of ['Set of 3 for E600', 'Set of 3 for 7600', 'Set of 3 for ₴500']) assert.equal(W(c, '')?.level, 'check', c);
assert.match(W('Book 4 • ₴200 | Books 1-3: set of 3 for ₴500', '').text, /₹200, ₹500/);
for (const c of ['ONE MAN, 14,000 DEMONS', '26 DECEMBER 2004', '04735 203232 | or 108', 'Happy 2027', 'Paduka Sahasram 929 | 930', 'All 9 books are out now']) assert.equal(W(c, ''), null, c);
assert.equal(W('', 'How was Krishna with 16,108 queens?'), null);
// YouTube words: no stale price, no Instagram-only lines, title within the limit
const y = d.forYouTube('Is it true? Yes. 🌊\n\nThe story.\n\n📚 SALE: all 9 books for ₹999, till 31 December. rishikatha.com (link in bio)\nFollow @therishikatha for more\n\n#a #b #c #d #e #f', 'therishikatha');
assert.ok(y.title.length <= 100 && y.title.startsWith('Is it true?')); assert.ok(!/₹|link in bio|@therishikatha/i.test(y.description)); assert.match(y.description, /The story/); assert.match(y.description, /#e$/);
assert.ok(!/rishikatha/i.test(d.forYouTube('कहानी…\n\nअगले भाग के लिए Follow करो @crimes.lenore', 'crimes.lenore').description));
// every real caption
d.scan(); let n = 0, noPin = 0;
for (const v of d.view().videos) { n++; assert.ok(v.title && v.youtube.title, v.id + ' has no title'); assert.ok([...v.youtube.title].length <= 100, v.id); assert.ok(v.youtube.description.length < 5000, v.id); assert.ok(!/₹/.test(v.youtube.description), v.id + ' price'); assert.ok(!/^[^\p{L}]*pinned comment[^\p{L}]*$/imu.test(v.caption), v.id + ' pinned left in caption'); if (v.caption) noPin += v.pinned ? 0 : 1; assert.ok(!/^[=-]{3}/.test(v.title), v.id); if (v.account !== 'therishikatha') assert.ok(!/rishikatha/i.test(v.youtube.description), v.id); }
// changes
const id = d.view().videos.find((v) => v.ig.state === 'ask').id;
assert.throws(() => d.update(id, { ig: { state: 'main', url: 'https://evil.com/instagram.com' } })); assert.throws(() => d.update(id, { ig: { state: 'nope' } })); assert.throws(() => d.update(id, { postBy: 'soon' }));
d.update(id, { ig: { state: 'todo' }, postBy: d.day() }); assert.equal(d.view().next, id); 
d.update(id, { ig: { state: 'trial' } }); assert.notEqual(d.view().next, id); assert.equal(d.view().postedToday, true);
fs.rmSync(process.env.REELDESK_HOME, { recursive: true });
console.log(`all good (${n} videos, ${noPin} captions without a pinned comment)`);
