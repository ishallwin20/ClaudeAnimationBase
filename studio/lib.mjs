// Reel Desk: what it knows about each finished video, and how it decides what to post next. No dependencies.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const HOME = process.env.REELDESK_HOME || path.join(os.homedir(), 'Library/Application Support/ReelDesk');
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Error(`${f} can't be read: ${e.message}`); } };
const cfg = readJSON(path.join(HOME, 'config.json'), {});
export const REPO = process.env.REELDESK_REPO || (fs.existsSync(path.join(HERE, '../render.mjs')) ? path.resolve(HERE, '..') : cfg.repo);
export const OUT = path.join(REPO || '', 'out');
const STATE = path.join(HOME, 'state.json');
const SEED = readJSON(path.join(HERE, 'seed.json'), {});
for (const d of ['thumbs', 'bin', 'backups', 'tmp']) fs.mkdirSync(path.join(HOME, d), { recursive: true });

// ---------- state: one small file, written whole, with a copy kept for each day ----------
export const state = readJSON(STATE, { v: 1, videos: {}, probe: {} });
export function save() {
  const s = JSON.stringify(state, null, 1), tmp = STATE + '.tmp';
  fs.writeFileSync(tmp, s); fs.renameSync(tmp, STATE);
  fs.writeFileSync(path.join(HOME, 'backups', `state-${day()}.json`), s);
  writeReminder();
}
export const day = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const daysTo = (iso) => Math.round((new Date(iso + 'T12:00') - new Date(day() + 'T12:00')) / 864e5);

// ---------- the audit's numbers, when that report is on this Mac ----------
function audit() {
  const dir = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((d) => /^reel_performance_\d/.test(d)).sort().pop() : null;
  const f = dir && path.join(OUT, dir, 'reels.csv'), by = {};
  if (!f || !fs.existsSync(f)) return by;
  const rows = []; let row = [], cell = '', q = false;
  for (const ch of fs.readFileSync(f, 'utf8')) {
    if (ch === '"') q = !q;
    else if (ch === ',' && !q) { row.push(cell); cell = ''; }
    else if (ch === '\n' && !q) { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  const H = rows.shift();
  for (const r of rows) { const o = Object.fromEntries(H.map((h, i) => [h, r[i]])); const c = (o.url || '').replace(/\/$/, '').split('/').pop(); if (c) by[c] = { url: o.url, date: o.posted.slice(0, 10), views: +o.views || 0, topic: o.topic }; }
  return by;
}

// ---------- captions.txt -> caption, pinned comment, and the words for YouTube ----------
const isRule = (l) => /^\s*[=\-—–_]{3,}\s*$/.test(l) || /^\s*[—–]+\s*$/.test(l);
export function readCaption(file) {
  let s; try { s = fs.readFileSync(file, 'utf8'); } catch { return { caption: '', pinned: '' }; }
  const L = s.split(/\r?\n/);
  let p = L.findIndex((l) => l.length < 60 && /^[\s📌\-—–=*#]*pinned comment\b[\s:\-—–=*]*$/iu.test(l));
  let inline = '';
  if (p < 0) { p = L.findIndex((l) => /^[\s📌\-—–=*#]*pinned comment\s*:/iu.test(l)); if (p >= 0) inline = L[p].replace(/^.*?pinned comment\s*:\s*/iu, ''); }
  let head = p < 0 ? L : L.slice(0, p), tail = p < 0 ? [] : [inline, ...L.slice(p + 1)];
  // some files open with a boxed title block: ==== / name / ====
  while (head.length && !head[0].trim()) head.shift();
  if (head.length && isRule(head[0])) { const end = head.findIndex((l, i) => i > 0 && isRule(l)); if (end > 0 && end < 8) head = head.slice(end + 1); }
  // and some hold a second video's words after the first: keep the first
  const box = tail.findIndex((l) => /^={5,}\s*$/.test(l)); if (box >= 0) tail = tail.slice(0, box);
  const clean = (a) => { while (a.length && (!a[0].trim() || isRule(a[0]))) a.shift(); while (a.length && (!a.at(-1).trim() || isRule(a.at(-1)))) a.pop(); return a.join('\n'); };
  const c = clean(head.filter((l) => !/^\s*(instagram )?caption\s*:?\s*$/i.test(l)));
  return { caption: c, pinned: clean(tail) };
}
export function firstSentence(c, max = 100) {
  const line = (c.split('\n').find((l) => l.trim() && !l.trim().startsWith('#')) || '').replace(/\s+/g, ' ').trim();
  if (!line) return '';
  const parts = line.match(/[^?!.।…]+(?:[?!.।…]+["”'’)]*|$)/gu) || [line];
  let t = '';
  for (const p of parts) { if (t && ((t + p).trim().length > max || t.trim().length >= 25)) break; t += p; }
  t = t.trim();
  if (t.length > max) t = t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
  return t;
}
export function forYouTube(caption, account, fallbackTitle) {
  const rk = account === 'therishikatha';
  let body = caption.split('\n').filter((l) => !/^\s*#\S+(\s+#\S+)*\s*$/.test(l))
    .filter((l) => !/₹|\bsale\b.*\b(till|ends?)\b/i.test(l))                    // prices go stale on YouTube
    .filter((l) => !(rk && /link in bio/i.test(l)))
    .filter((l) => !/^\W*follow\b[^.!?]*$/iu.test(l))
    .map((l) => l.replace(/\bfollow (करो |करें )?@[\w.]+/gi, 'subscribe').replace(/\s*\(?link in bio\)?/gi, '').replace(/[<>]/g, ''));
  body = body.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const tags = [...new Set((caption.match(/#[\p{L}\p{M}\p{N}_]+/gu) || []).map((t) => t.toLowerCase()))].slice(0, 5);
  const end = rk ? '📚 Picture books of these stories for children: https://rishikatha.com\n🔔 Subscribe for a new story every week.' : '🔔 Subscribe for the next story.';
  return { title: firstSentence(caption) || (fallbackTitle || '').slice(0, 100), description: [body, end, tags.join(' ')].filter(Boolean).join('\n\n').slice(0, 4900) };
}

// ---------- old offers ----------
const OFFERS = [
  ['999', null, '2026-12-31', 'the ₹999 sale, which ended on 31 December'],
  ['350', /family deal/i, '2026-10-25', 'the ₹350 Family Deal, which ended on 25 October'],
  ['400', /thank you sale/i, '2026-10-11', 'the ₹400 sale, which ended on 11 October'],
];
// The text reader takes ₹ for E, 7, 2, · or ₴, so "7999" and "E999" on a card are both ₹999.
function cardPrices(card) {
  const w = (card || '').replace(/(\d),(\d)/g, '$1$2');
  if (!/books?\b|set of|[₹₴]/i.test(w)) return [];
  return [...new Set([...w.matchAll(/(?<!\d)(\d{3,4})(?!\d)/g)].map((m) => (/^[27]\d{3}$/.test(m[1]) ? m[1].slice(1) : m[1])).filter((n) => n === '999' || (+n % 50 === 0 && +n >= 100 && +n < 2000)))];
}
const captionPrices = (c) => [...new Set([...(c || '').matchAll(/₹\s?([\d,]+)/g)].map((m) => m[1].replace(/,/g, '')))];
export function offerWarning(card, caption) {
  const C = cardPrices(card), T = captionPrices(caption);
  const where = (c, t) => (c && t ? 'The end card and caption show' : c ? 'The end card shows' : 'The caption mentions');
  for (const [n, name, end, what] of OFFERS) {
    const c = C.includes(n) || !!name?.test(card || ''), x = T.includes(n) || !!name?.test(caption || '');
    if ((c || x) && day() > end) return { level: 'ended', onCard: c, inCaption: x, text: `${where(c, x)} ${what}.` };
  }
  if (!C.length && !T.length) return null;
  return { level: 'check', onCard: !!C.length, inCaption: !!T.length, text: `${where(C.length, T.length)} a price (${[...new Set([...C, ...T])].map((n) => '₹' + n).join(', ')}). Check it's still right.` };
}

// ---------- find the finished videos ----------
const SPARE = /(backup|draft|_bk\d*|_v\d+(_\w+)?|[\d.]+x|_silent|_noaudio|rough|-upload)\.mp4$/i;
export function scan() {
  if (!REPO || !fs.existsSync(OUT)) throw new Error(`I can't find the out/ folder (looked in ${OUT}).`);
  const found = [], ig = audit(), ignore = new Set(SEED.ignore || []);
  const add = (id, dir, file, stem) => {
    const f = path.join(dir, file), st = fs.statSync(f);
    found.push({ id, dir, file: f, made: st.mtimeMs, size: st.size, loose: id.startsWith('x-'), cover: id.startsWith('x-') ? null : ['cover.png', 'cover.jpg'].map((c) => path.join(dir, c)).find((c) => fs.existsSync(c)) || null, captionFile: id.startsWith('x-') ? null : path.join(dir, 'captions.txt'), stem });
  };
  for (const d of fs.readdirSync(OUT)) {
    if (!d.endsWith('_out')) continue;
    const stem = d.slice(0, -4), dir = path.join(OUT, d);
    if (ignore.has(stem) || !fs.statSync(dir).isDirectory()) continue;
    const m = fs.readdirSync(dir).filter((f) => f.endsWith('.mp4') && !f.startsWith('.'));
    if (!m.length) continue;
    const good = m.filter((f) => !SPARE.test(f)), pool = good.length ? good : m;
    const bare = stem.replace(/_out$/, '');
    const pick = pool.find((f) => f === bare + '.mp4') || pool.sort((a, b) => fs.statSync(path.join(dir, b)).mtimeMs - fs.statSync(path.join(dir, a)).mtimeMs)[0];
    add(stem, dir, pick, stem);
  }
  for (const n of SEED.loose || []) if (fs.existsSync(path.join(OUT, n + '.mp4'))) add('x-' + n, OUT, n + '.mp4', n);

  for (const v of found) {
    let s = state.videos[v.id];
    if (!s) {                                           // first time seen: start from the hand-made match
      const code = SEED.ig?.[v.id], a = code && ig[code], trial = SEED.trial?.[v.id];
      s = state.videos[v.id] = {
        account: SEED.account?.[v.id] || 'therishikatha',
        ig: code ? { state: 'main', url: a?.url || `https://www.instagram.com/reel/${code}/`, date: a?.date || null }
          : trial ? { state: 'trial', date: trial }
          : SEED.askUntil && v.made < new Date(SEED.askUntil).getTime() ? { state: 'ask' } : { state: 'todo' },
        yt: { state: 'todo' },
      };
      if (SEED.postBy?.[v.id]) s.postBy = SEED.postBy[v.id];
    }
    const code = SEED.ig?.[v.id] || (s.ig.url || '').replace(/\/$/, '').split('/').pop(), a = ig[code];
    v.views = a?.views || 0; v.topic = a?.topic || '';
    Object.assign(v, readCaption(v.captionFile));
    v.seasonal = SEED.seasonal?.[v.id] || null;
    v.askNote = SEED.igMaybe?.[v.id] || (v.made < new Date(SEED.gridCheckedOn + 'T18:50').getTime() ? "It wasn't on your Instagram grid on 25 December. It may have gone out as a trial reel, or not at all." : 'Made since I last checked your Instagram, so I can’t tell.');
    v.title = firstSentence(v.caption, 110) || v.topic || v.stem.replace(/[_-]+/g, ' ');
  }
  found.sort((a, b) => b.made - a.made);
  cache = found;
  return found;
}
let cache = [];
export const find = (id) => cache.find((v) => v.id === id);

// Meta's key stops working 60 days after it was made
const keyDays = () => (state.instagramSince ? Math.ceil((state.instagramSince + 60 * 864e5 - Date.now()) / 864e5) : null);

// ---------- what the page sees ----------
export function view() {
  const list = cache.map((v) => {
    const s = state.videos[v.id], p = state.probe[v.file] || {};
    const warn = offerWarning(p.key === probeKey(v) ? p.card : '', v.caption);
    return { id: v.id, title: v.title, made: v.made, size: v.size, secs: p.secs || null, file: path.relative(REPO, v.file), hasCover: !!v.cover, caption: v.caption, pinned: v.pinned, views: v.views, seasonal: v.seasonal, warn,
      account: s.account, ig: s.ig, yt: s.yt, postBy: s.postBy || null, unsure: !!s.posting, ytUnsure: !!s.uploading, ytConnected: !!state.youtube?.[s.account], connected: !!state.instagram?.[s.account], askNote: s.ig.state !== 'ask' ? null : state.instagram?.[s.account] && state.instagramChecked ? 'Instagram’s list doesn’t show it. It may have gone out as a trial reel or with a different caption, or not at all.' : v.askNote, youtube: forYouTube(v.caption, s.account, v.title), captionMissing: !v.caption };
  });
  const live = (x) => x.state === 'main' || x.state === 'trial' || x.state === 'posted';
  const c = { made: list.length, ig: list.filter((v) => live(v.ig)).length, trial: list.filter((v) => v.ig.state === 'trial').length, yt: list.filter((v) => live(v.yt)).length,
    ask: list.filter((v) => v.ig.state === 'ask').length, igTodo: list.filter((v) => v.ig.state === 'todo').length, ytTodo: list.filter((v) => v.yt.state === 'todo').length };
  return { videos: list, counts: c, next: igQueue(list)[0]?.id || null, igOrder: igQueue(list).map((v) => v.id), ytNext: ytQueue(list)[0]?.id || null, ytOrder: ytQueue(list).map((v) => v.id), today: day(), instagram: state.instagram ? { accounts: Object.keys(state.instagram), checked: state.instagramChecked || null, keyDays: keyDays() } : null, youtube: state.youtube ? { channels: Object.values(state.youtube).map((c) => c.handle), checked: state.youtubeChecked || null } : null, postedToday: list.some((v) => v.ig.date === day()), working: progress };
}
// Instagram: a date coming up (or just missed) first, then the newest; videos with a dead offer go last.
function igQueue(list) {
  const score = (v) => { let s = v.made / 864e5; if (v.postBy) { const d = daysTo(v.postBy); if (d <= 10) s += 1e6 - d * 1e3; else s -= 1e5; } if (v.warn?.level === 'ended') s -= 1e7; return s; };
  return list.filter((v) => v.ig.state === 'todo').sort((a, b) => score(b) - score(a));
}
// YouTube: your biggest Instagram hits first; festival reels and dead offers wait.
function ytQueue(list) {
  const score = (v) => v.views - (v.seasonal ? 1e8 : 0) - (v.warn?.level === 'ended' ? 1e9 : 0) + v.made / 1e13;
  return list.filter((v) => v.yt.state === 'todo').sort((a, b) => score(b) - score(a));
}

// ---------- changes ----------
const IGS = ['main', 'trial', 'todo', 'ask', 'skip'], YTS = ['posted', 'todo', 'skip'], ACC = ['therishikatha', 'crimes.lenore'];
const isDate = (d) => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(new Date(d));
export function update(id, patch) {
  const s = state.videos[id]; if (!s || !find(id)) throw new Error('That video is no longer in out/.');
  const before = structuredClone(s), n = structuredClone(s);
  const part = (key, allowed, host) => {
    const p = patch[key]; if (!p) return;
    if (!allowed.includes(p.state)) throw new Error('Unknown status.');
    const o = { state: p.state };
    if (['main', 'trial', 'posted'].includes(p.state)) {
      o.date = p.date === undefined ? s[key].date || day() : p.date; if (o.date && !isDate(o.date)) throw new Error('That date isn’t valid.');
      const u = p.url === undefined ? s[key].url : p.url;
      if (u) { let h; try { h = new URL(u); } catch { throw new Error('That link isn’t valid.'); } if (h.protocol !== 'https:' || !host.test(h.hostname)) throw new Error(key === 'ig' ? 'Paste an instagram.com link.' : 'Paste a youtube.com or youtu.be link.'); o.url = h.href; }
    }
    n[key] = o;
  };
  part('ig', IGS, /(^|\.)instagram\.com$/); part('yt', YTS, /(^|\.)(youtube\.com|youtu\.be)$/);
  if ('postBy' in patch) { if (patch.postBy && !isDate(patch.postBy)) throw new Error('That date isn’t valid.'); if (patch.postBy) n.postBy = patch.postBy; else delete n.postBy; }
  if (patch.account) { if (!ACC.includes(patch.account)) throw new Error('Unknown account.'); n.account = patch.account; }
  if (patch.yt) delete n.uploading;
  if (patch.ig) delete n.posting;                       // you've said what happened
  state.videos[id] = n; save();
  return before;
}

// what the accounts themselves say: only fills in what wasn't known, and never undoes a mark you made
export function fromInstagram(hits, whole = true) {
  let n = 0;
  for (const h of hits) {
    const s = state.videos[h.id]; if (!s) continue;
    if (['ask', 'todo'].includes(s.ig.state)) { s.ig = { state: s.posting?.trial ? 'trial' : 'main', url: h.url, date: day(new Date(h.when)) }; delete s.posting; n++; }
    else if (['main', 'trial'].includes(s.ig.state)) { s.ig.url ||= h.url; s.ig.date ||= day(new Date(h.when)); }
  }
  if (whole) state.instagramChecked = Date.now();
  save();
  return n;
}

export function fromYouTube(hits) {
  let n = 0;
  for (const h of hits) { const s = state.videos[h.id]; if (!s) continue; if (s.yt.state === 'todo') { s.yt = { state: 'posted', url: h.url, date: day(new Date(h.when)) }; delete s.uploading; n++; } else if (s.yt.state === 'posted') s.yt.url ||= h.url; }
  state.youtubeChecked = Date.now(); save(); return n;
}

// ---------- pictures, lengths and the words on each end card ----------
const probeKey = (v) => `${Math.round(v.made)}-${v.size}`;
let progress = null;
export async function thumb(v) {
  const src = v.cover || v.file, f = path.join(HOME, 'thumbs', `${v.id.replace(/[^\w.-]/g, '_')}-${Math.round(fs.statSync(src).mtimeMs)}.jpg`);
  if (!fs.existsSync(f)) {
    const t = f + `.${process.pid}-${Math.random().toString(36).slice(2)}.jpg`;
    await run('ffmpeg', ['-v', 'error', '-y', ...(v.cover ? [] : ['-ss', '1']), '-i', src, '-frames:v', '1', '-vf', 'scale=360:-2', '-q:v', '4', t]);
    fs.renameSync(t, f);
  }
  return f;
}
export async function probeAll(log = () => {}) {
  if (progress) return;
  const todo = cache.filter((v) => state.probe[v.file]?.key !== probeKey(v)); if (!todo.length) return;
  progress = { done: 0, of: todo.length };
  const bin = path.join(HOME, 'bin/endcard'), src = path.join(HERE, 'endcard.swift');
  try {
    if (!fs.existsSync(bin) || fs.statSync(bin).mtimeMs < fs.statSync(src).mtimeMs) await run('swiftc', ['-O', src, '-o', bin]);
  } catch (e) { log('Could not build the end-card reader, so old prices on cards won’t be flagged: ' + e.message.split('\n')[0]); }
  const one = async (v) => {
    const jpg = path.join(HOME, 'tmp', v.id.replace(/[^\w.-]/g, '_') + '.jpg');
    try {
      const secs = +(await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v.file])).stdout;
      let card = null;
      if (fs.existsSync(bin)) {
        await run('ffmpeg', ['-v', 'error', '-y', '-ss', String(Math.max(0, secs - 1)), '-i', v.file, '-frames:v', '1', jpg]);
        card = JSON.parse((await run(bin, [jpg])).stdout).text;
      }
      state.probe[v.file] = { key: probeKey(v), secs, card };
    } catch (e) { log(`Could not read ${v.id}: ${e.message.split('\n')[0]}`); }
    fs.rmSync(jpg, { force: true }); progress.done++;
  };
  const q = [...todo]; await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) await one(q.shift()); }));
  progress = null; save();
}

// ---------- the evening reminder reads this; it can't look inside ~/Desktop by itself ----------
export function writeReminder() {
  if (!cache.length) return;
  const d = view(), v = d.videos.find((x) => x.id === d.next), y = d.videos.find((x) => x.id === d.ytNext);
  const clean = (s) => s.replace(/["\\\n\r`$]/g, '').trim(), n = d.counts;
  const lines = [], k = d.instagram?.keyDays;
  if (k != null && k <= 7) lines.push(k > 0 ? `The Instagram key runs out in ${k} ${k === 1 ? 'day' : 'days'}. Make a new one on Meta’s page.` : 'The Instagram key has run out. Make a new one on Meta’s page.');
  if (v) lines.push(`${n.igTodo} ${n.igTodo === 1 ? 'video is' : 'videos are'} waiting for Instagram. Next: ${clean(v.title)}`);
  else if (n.ask) lines.push(`${n.ask} videos need a quick “did I post this?”`);
  if (y) lines.push(`Next for YouTube: ${clean(y.title)}`);
  fs.writeFileSync(path.join(HOME, 'reminder.txt'), lines.join('\n\n'));
  fs.writeFileSync(path.join(HOME, 'posted-on.txt'), d.postedToday ? day() : '');
}
