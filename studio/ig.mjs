// Instagram through Meta's API (Unified Login): who the key belongs to, which reels are up, and posting one (post.mjs decides when).
// The key lives in this Mac's Keychain. It is never written to a file, a log or the page.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';

const API = process.env.REELDESK_API || 'https://graph.facebook.com/v27.0';
const RUPLOAD = process.env.REELDESK_RUPLOAD || 'https://rupload.facebook.com/ig-api-upload/v27.0';
const SERVICE = process.env.REELDESK_KEYCHAIN || 'ReelDesk Instagram', WHO = 'instagram';
export const ACCOUNTS = ['therishikatha', 'crimes.lenore'];

const sec = (args, stdin) => new Promise((ok, no) => {
  const p = spawn('/usr/bin/security', args); let o = '';
  p.stdout.on('data', (d) => (o += d)); p.on('error', no); p.on('close', (c) => (c === 0 ? ok(o) : no(new Error('keychain'))));
  p.stdin.end(stdin || '');
});
const readKey = () => sec(['find-generic-password', '-s', SERVICE, '-a', WHO, '-w']).then((s) => s.trim(), () => null);
// through stdin, so the key never shows in the list of running programs
const storeKey = async (k) => { await sec(['-i'], `add-generic-password -U -s "${SERVICE}" -a "${WHO}" -w "${k}"\n`); if (await readKey() !== k) throw new Error('Your Mac’s Keychain didn’t save the key. Please try again.'); };
export const forget = () => sec(['delete-generic-password', '-s', SERVICE, '-a', WHO]).catch(() => {});

async function call(key, path, params = {}, method = 'GET') {
  let r, j;
  try { const q = new URLSearchParams(params), get = method === 'GET';
    r = await fetch(`${API}/${path}${get ? '?' + q : ''}`, { method, ...(get ? {} : { body: q }), headers: { authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(get ? 30e3 : 90e3) }); j = await r.json(); }
  catch { throw Object.assign(new Error('Couldn’t reach Instagram. Check your internet connection and try again.'), { lost: true }); }
  if (!r.ok || j.error) {
    const e = j.error || {};
    throw new Error(e.code === 190 ? 'Instagram didn’t accept this key. It may be incomplete, or it was cancelled. Make a new one on Meta’s page.' : `Instagram said: ${String(e.error_user_msg || e.message || r.status).split(key).join('…')}`);
  }
  return j;
}

// Checks the key before keeping it. Returns { username: id }.
export async function connect(raw) {
  const key = String(raw || '').trim();
  if (!/^[A-Za-z0-9_|.\-]{40,1000}$/.test(key)) throw new Error('That doesn’t look like a whole key. Copy it again from Meta’s page.');
  const { data = [] } = await call(key, 'me/assigned_instagram_accounts', { fields: 'id,username' });
  const mine = Object.fromEntries(data.filter((a) => ACCOUNTS.includes(a.username)).map((a) => [a.username, a.id]));
  if (!Object.keys(mine).length) throw new Error(data.length ? `This key is for @${data.map((a) => a.username).join(', @')}, which Reel Desk doesn’t know.` : 'The key works, but no Instagram account is attached to it.');
  await storeKey(key);
  return mine;
}

export async function posts(id, since) {
  const key = await readKey(); if (!key) throw new Error('Instagram isn’t connected yet.');
  const all = []; let after;
  for (let page = 0; page < 20; page++) {
    const j = await call(key, `${id}/media`, { fields: 'id,permalink,timestamp,caption,media_product_type', limit: '50', ...(after ? { after } : {}) });
    all.push(...(j.data || []));
    after = j.paging?.next && j.paging.cursors?.after;
    if (!after || (since && all.length && new Date(all.at(-1).timestamp) < since)) break;
  }
  return all.filter((p) => p.media_product_type === 'REELS');
}

// A post is one of our videos when the link is already known, or the caption opens with the same words.
export const opening = (s) => (s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '').slice(0, 60);
const code = (u) => (/\/(?:reel|p)\/([\w-]+)/.exec(u || '') || [])[1];
export function match(list, videos) {
  const byWords = new Map(), byCode = new Map();
  for (const v of videos) { const k = opening(v.caption); if (k.length >= 20) byWords.set(k, byWords.has(k) ? null : v); if (code(v.ig.url)) byCode.set(code(v.ig.url), v); }
  const out = [];
  for (const p of [...list].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))) {
    const v = byCode.get(code(p.permalink)) || byWords.get(opening(p.caption));
    if (v && !out.some((o) => o.id === v.id)) out.push({ id: v.id, url: p.permalink, when: p.timestamp });
  }
  return out;
}

// ---------- posting ----------
const need = async () => { const k = await readKey(); if (!k) throw new Error('Instagram isn’t connected yet.'); return k; };
// with `video` (a public link) Instagram fetches the file itself; without it, `send` uploads it
export async function container(id, { caption, trial, auto, coverMs, video, cover }) {
  const p = { media_type: 'REELS', caption, ...(video ? { video_url: video } : { upload_type: 'resumable' }), ...(cover ? { cover_url: cover } : { thumb_offset: String(coverMs || 0) }) };
  if (trial) p.trial_params = JSON.stringify({ graduation_strategy: auto ? 'SS_PERFORMANCE' : 'MANUAL' }); else p.share_to_feed = 'true';
  const j = await call(await need(), `${id}/media`, p, 'POST');
  if (!/^\d+$/.test(j.id || '')) throw new Error('Instagram didn’t open an upload. Nothing was posted.');
  return j.id;
}
async function sendOnce(key, cid, file, progress) {
  const size = fs.statSync(file).size, u = new URL(`${RUPLOAD}/${cid}`);
  const text = await new Promise((ok, no) => {
    const lost = () => no(new Error('The upload was interrupted. Nothing was posted, so you can try again.'));
    const q = (u.protocol === 'http:' ? http : https).request(u, { method: 'POST', headers: { authorization: `OAuth ${key}`, offset: '0', file_size: String(size), 'content-length': size, 'content-type': 'application/octet-stream' } }, (r) => { let s = ''; r.on('data', (d) => (s += d)); r.on('end', () => { ok(s); q.destroy(); }); r.on('error', lost); });
    q.setTimeout(180e3, () => q.destroy(new Error('timeout'))); q.on('error', lost);
    let n = 0; const f = fs.createReadStream(file, { highWaterMark: 1 << 18 }); f.on('data', (d) => progress((n += d.length) / size)); f.on('error', (e) => q.destroy(e)); q.on('close', () => f.destroy()); f.pipe(q);
  });
  let j = {}; try { j = JSON.parse(text); } catch {}
  return j.success ? null : String(j.debug_info?.message || text || 'no answer').split(key).join('…').slice(0, 300);
}
// Instagram prepares the video while it is being sent and gives up waiting after about 35 seconds, so anything over about 40
// seconds long can get "Request processing failed" and then sit at IN_PROGRESS for good, although the whole file arrived.
// Sending it again to the same upload often makes it FINISHED, not always: on 1 Jan 2027 a 43 s reel got through every time,
// 59 s and 83 s ones were sometimes refused four times running. The dependable way is `video_url`, which needs a public link.
export async function send(cid, file, progress = () => {}, again = () => {}) {
  const key = await need(); let why;
  for (let i = 0; i < 4; i++) {
    if (i) { await new Promise((r) => setTimeout(r, +(process.env.REELDESK_BEAT || 3000))); if ((await status(cid).catch(() => ({}))).status_code === 'FINISHED') return; again(); }
    why = await sendOnce(key, cid, file, progress);
    if (!why) return;
    console.log(`upload ${cid}, try ${i + 1}: ${why}`);
    if (!/Request processing failed|not in the status to upload/i.test(why)) break;
  }
  if ((await status(cid).catch(() => ({}))).status_code === 'FINISHED') return;
  throw new Error(`Instagram didn’t take the file. Nothing was posted. It said: ${why}`);
}
export const status = async (cid) => call(await need(), cid, { fields: 'status_code,status' });
export const publish = async (id, cid) => (await call(await need(), `${id}/media_publish`, { creation_id: cid }, 'POST')).id;
export const link = async (mid) => call(await need(), mid, { fields: 'permalink,timestamp' });
