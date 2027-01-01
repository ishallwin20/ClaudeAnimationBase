// YouTube through its Data API: sign in to one channel, list what's on it, upload a Short with its cover, now or at a set time.
// The app's ID and secret and the sign-in live in this Mac's Keychain, never in a file, a log or the page.
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';

const API = process.env.REELDESK_YT || 'https://www.googleapis.com', TOKEN = process.env.REELDESK_YT_TOKEN || 'https://oauth2.googleapis.com/token';
const SERVICE = process.env.REELDESK_YT_KEYCHAIN || 'ReelDesk YouTube', WHO = 'youtube';
const SCOPES = ['https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/youtube.readonly'];
export const HANDLES = { therishikatha: '@therishikatha' };      // a sign-in to any other channel is refused

const sec = (args, stdin) => new Promise((ok, no) => { const p = spawn('/usr/bin/security', args); let o = ''; p.stdout.on('data', (d) => (o += d)); p.on('error', no); p.on('close', (c) => (c === 0 ? ok(o) : no(new Error('keychain')))); p.stdin.end(stdin || ''); });
const readBox = () => sec(['find-generic-password', '-s', SERVICE, '-a', WHO, '-w']).then((s) => JSON.parse(Buffer.from(s.trim(), 'base64').toString()), () => null);
async function storeBox(o) { const b = Buffer.from(JSON.stringify(o)).toString('base64'); await sec(['-i'], `add-generic-password -U -s "${SERVICE}" -a "${WHO}" -w "${b}"\n`); if (JSON.stringify(await readBox()) !== JSON.stringify(o)) throw new Error('Your Mac’s Keychain didn’t save the sign-in. Please try again.'); }
export const forget = () => { access = null; return sec(['delete-generic-password', '-s', SERVICE, '-a', WHO]).catch(() => {}); };

// ---------- signing in: the person presses Allow on Google's own page; Google sends a one-time code back to this Mac ----------
let trying = null, access = null;
export async function begin(file, back) {
  let c = null;
  if (file) { try { const j = JSON.parse(file); c = j.installed; } catch {} if (!c?.client_id || !c?.client_secret || !/\.apps\.googleusercontent\.com$/.test(c.client_id)) throw new Error('That isn’t the file Google gives you for a desktop app. It’s called client_secret_….json.'); c = { id: c.client_id, secret: c.client_secret }; }
  else { const b = await readBox(); if (!b) throw new Error('Choose the file from Google first.'); c = { id: b.id, secret: b.secret }; }
  const verifier = randomBytes(48).toString('base64url'), state = randomBytes(24).toString('base64url');
  trying = { ...c, verifier, state, back, at: Date.now() };
  return 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: c.id, redirect_uri: back, response_type: 'code', scope: SCOPES.join(' '), state, code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256', access_type: 'offline', prompt: 'consent select_account' });
}
async function token(params) {
  let r, j; try { r = await fetch(TOKEN, { method: 'POST', body: new URLSearchParams(params), signal: AbortSignal.timeout(30e3) }); j = await r.json(); } catch { throw Object.assign(new Error('Couldn’t reach Google. Check your internet connection and try again.'), { lost: true }); }
  if (!j.access_token) throw new Error(j.error === 'invalid_grant' ? 'The YouTube sign-in has ended. Connect YouTube again.' : 'Google didn’t accept the sign-in. Try connecting YouTube again.');
  return j;
}
export async function finish(q) {
  const t = trying; trying = null;
  if (!t || q.get('state') !== t.state || Date.now() - t.at > 15 * 60e3) throw new Error('This sign-in page is out of date. Go back to Reel Desk and press Connect YouTube again.');
  if (q.get('error') || !q.get('code')) throw new Error('You didn’t allow access, so YouTube isn’t connected.');
  const j = await token({ client_id: t.id, client_secret: t.secret, code: q.get('code'), code_verifier: t.verifier, grant_type: 'authorization_code', redirect_uri: t.back });
  if (!j.refresh_token || !SCOPES.every((s) => (j.scope || '').split(' ').includes(s))) throw new Error('Google didn’t give both permissions. Connect again and tick both boxes.');
  const ch = (await call('/youtube/v3/channels', { part: 'snippet,contentDetails', mine: 'true' }, j.access_token)).items?.[0];
  if (!ch) throw new Error('That Google account has no YouTube channel.');
  const handle = (ch.snippet.customUrl || '').toLowerCase(), account = Object.keys(HANDLES).find((a) => HANDLES[a] === handle);
  if (!account) throw new Error(`That was ${ch.snippet.title} (${handle || 'no handle'}), not ${Object.values(HANDLES).join(' or ')}. Connect again and choose the Rishi Katha channel.`);
  await storeBox({ id: t.id, secret: t.secret, refresh: j.refresh_token });
  access = { key: j.access_token, until: Date.now() + (j.expires_in - 120) * 1e3 };
  return { [account]: { title: ch.snippet.title, handle, uploads: ch.contentDetails.relatedPlaylists.uploads } };
}
async function key() {
  if (access && access.until > Date.now()) return access.key;
  const b = await readBox(); if (!b) throw new Error('YouTube isn’t connected yet.');
  const j = await token({ client_id: b.id, client_secret: b.secret, refresh_token: b.refresh, grant_type: 'refresh_token' });
  access = { key: j.access_token, until: Date.now() + (j.expires_in - 120) * 1e3 }; return access.key;
}

// ---------- calls ----------
const WHY = { quotaExceeded: 'YouTube’s daily limit for this app is used up. It resets around lunchtime in India.', uploadLimitExceeded: 'This channel has reached YouTube’s upload limit for now. Try again tomorrow.', youtubeSignupRequired: 'That Google account has no YouTube channel.', invalidTitle: 'YouTube didn’t accept this title.', invalidDescription: 'YouTube didn’t accept this description.', invalidPublishAt: 'YouTube didn’t accept that time. Choose one in the future.', accessNotConfigured: 'The YouTube Data API isn’t turned on in the Google project.' };
const explain = (j, code) => { const e = j?.error || {}, r = e.errors?.[0]?.reason; return WHY[r] || `YouTube said: ${String(e.message || code).replace(/<[^>]+>/g, '').slice(0, 300)}`; };
async function call(p, params, k) {
  k ||= await key(); let r, j;
  try { r = await fetch(`${API}${p}?${new URLSearchParams(params)}`, { headers: { authorization: `Bearer ${k}` }, signal: AbortSignal.timeout(30e3) }); j = await r.json(); } catch { throw Object.assign(new Error('Couldn’t reach YouTube. Check your internet connection and try again.'), { lost: true }); }
  if (!r.ok) throw new Error(explain(j, r.status));
  return j;
}
export async function videos(uploads) {                  // everything on the channel, private and scheduled ones too
  const out = []; let pageToken;
  for (let i = 0; i < 40; i++) {
    const j = await call('/youtube/v3/playlistItems', { part: 'snippet,status', playlistId: uploads, maxResults: '50', ...(pageToken ? { pageToken } : {}) });
    out.push(...(j.items || []).map((v) => ({ id: v.snippet.resourceId.videoId, title: v.snippet.title, when: v.snippet.publishedAt, privacy: v.status?.privacyStatus }))); pageToken = j.nextPageToken; if (!pageToken) break;
  }
  return out;
}
export const words = (s) => (s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
export function match(list, vids) {
  const by = new Map(), id = new Map(); const code = (u) => (/(?:shorts\/|v=|youtu\.be\/)([\w-]{11})/.exec(u || '') || [])[1];
  for (const v of vids) { const k = words(v.youtube.title); if (k.length >= 12) by.set(k, by.has(k) ? null : v); if (code(v.yt.url)) id.set(code(v.yt.url), v); }
  const out = []; for (const y of list) { const v = id.get(y.id) || by.get(words(y.title)); if (v && !out.some((o) => o.id === v.id)) out.push({ id: v.id, url: `https://www.youtube.com/shorts/${y.id}`, when: y.when }); }
  return out;
}

// ---------- uploading: one session; if the line drops, ask how much arrived and carry on from there ----------
function put(url, k, file, from, size, progress) {
  const u = new URL(url), ask = from == null;
  return new Promise((ok, no) => {
    const q = (u.protocol === 'http:' ? http : https).request(u, { method: 'PUT', headers: { authorization: `Bearer ${k}`, 'content-length': ask ? 0 : size - from, 'content-range': ask ? `bytes */${size}` : `bytes ${from}-${size - 1}/${size}` } }, (r) => { let s = ''; r.on('data', (d) => (s += d)); r.on('end', () => { let j = {}; try { j = JSON.parse(s); } catch {} ok({ code: r.statusCode, j, got: +(/-(\d+)$/.exec(r.headers.range || '') || [0, -1])[1] + 1 }); }); r.on('error', no); });
    q.setTimeout(120e3, () => q.destroy(new Error('timeout'))); q.on('error', no); if (ask) return q.end();
    let n = from; const f = fs.createReadStream(file, { start: from, highWaterMark: 1 << 18 }); f.on('data', (d) => progress((n += d.length) / size)); f.on('error', (e) => q.destroy(e)); q.on('close', () => f.destroy()); f.pipe(q);
  });
}
export async function upload(file, { title, description, tags, privacy, publishAt, kids }, progress = () => {}) {
  const k = await key(), size = fs.statSync(file).size, body = { snippet: { title, description, categoryId: '27', ...(tags?.length ? { tags } : {}) }, status: { privacyStatus: publishAt ? 'private' : privacy, ...(publishAt ? { publishAt } : {}), selfDeclaredMadeForKids: !!kids } };
  let r; try { r = await fetch(`${API}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status`, { method: 'POST', headers: { authorization: `Bearer ${k}`, 'content-type': 'application/json; charset=UTF-8', 'x-upload-content-length': String(size), 'x-upload-content-type': 'video/mp4' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30e3) }); } catch { throw new Error('Couldn’t reach YouTube. Nothing was uploaded.'); }
  const url = r.headers.get('location'); if (!r.ok || !url) throw new Error(explain(await r.json().catch(() => null), r.status) + ' Nothing was uploaded.');
  if (new URL(url).origin !== API && !/\.googleapis\.com$/.test(new URL(url).hostname)) throw new Error('YouTube sent an unexpected address. Nothing was uploaded.');
  const wait = +(process.env.REELDESK_BEAT || 3000); let from = 0, sent = false;
  for (let i = 0; i < 8; i++) {
    let a; try { a = await put(url, k, file, from, size, progress); } catch { a = null; }
    if (from != null) sent = true;
    if (a && (a.code === 200 || a.code === 201) && a.j.id) return a.j.id;
    if (a && a.code >= 400 && a.code < 500) { if (a.code === 404 || a.code === 410) break; throw new Error(explain(a.j, a.code) + ' Nothing was uploaded.'); }
    from = a?.code === 308 && from == null ? a.got : null;  // next: ask how much arrived, or go on from there
    if (from == null) await new Promise((x) => setTimeout(x, wait * (i + 1)));
    else if (from >= size) from = null;
  }
  throw Object.assign(new Error('The connection to YouTube dropped.'), { unsure: sent });
}
export async function state(id) { const v = (await call('/youtube/v3/videos', { part: 'status,processingDetails', id })).items?.[0]; return v ? { privacy: v.status.privacyStatus, upload: v.status.uploadStatus, why: v.status.rejectionReason || v.status.failureReason, processing: v.processingDetails?.processingStatus } : null; }
export async function cover(id, jpg) {
  const r = await fetch(`${API}/upload/youtube/v3/thumbnails/set?videoId=${id}&uploadType=media`, { method: 'POST', headers: { authorization: `Bearer ${await key()}`, 'content-type': 'image/jpeg' }, body: fs.readFileSync(jpg), signal: AbortSignal.timeout(90e3) }).catch(() => null);
  if (!r?.ok) throw new Error(r ? explain(await r.json().catch(() => null), r.status) : 'The connection dropped.');
}
