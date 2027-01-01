// Posts one video to Instagram, once. The worry here is posting twice, so:
//  - one post at a time, and only a video that isn't already marked as posted
//  - it looks at what's already on the account first
//  - the moment before "publish" is written down; if the answer gets lost, it asks Instagram what happened and never just tries again
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import * as desk from './lib.mjs';
import * as ig from './ig.mjs';

const run = promisify(execFile), BEAT = +(process.env.REELDESK_BEAT || 15e3), sleep = (n = 1) => new Promise((r) => setTimeout(r, BEAT * n));
export let job = null;                                  // what the page shows: { id, title, step, pct, error, done, url }
export const busy = () => !!job && !job.done && !job.error;
export const clear = () => { if (!busy()) job = null; };

export function checkCaption(c) {
  if (!c.trim()) return 'The caption is empty.';
  if ([...c].length > 2200) return `The caption is ${[...c].length} characters. Instagram allows 2,200.`;
  if ((c.match(/#[\p{L}\p{M}\p{N}_]+/gu) || []).length > 30) return 'That’s more than 30 hashtags, which Instagram doesn’t allow.';
  if ((c.match(/(^|\s)@[\w.]+/g) || []).length > 20) return 'That’s more than 20 @names, which Instagram doesn’t allow.';
  return null;
}

// Instagram wants the index at the front of the file, 23–60 fps, up to 25 Mbps and 300 MB. Most of ours already fit.
function indexFirst(f) {
  const fd = fs.openSync(f, 'r'), b = Buffer.alloc(16), end = fs.fstatSync(fd).size; let at = 0;
  try { while (at + 8 <= end) { fs.readSync(fd, b, 0, 16, at); const t = b.toString('latin1', 4, 8); if (t === 'moov') return true; if (t === 'mdat') return false; let n = b.readUInt32BE(0); if (n === 1) n = Number(b.readBigUInt64BE(8)); if (n < 8) return false; at += n; } } finally { fs.closeSync(fd); }
  return false;
}
export async function fit(file) {
  const o = JSON.parse((await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size,bit_rate:stream=codec_type,codec_name,pix_fmt,avg_frame_rate,sample_rate', '-of', 'json', file])).stdout);
  const v = o.streams.find((s) => s.codec_type === 'video'), a = o.streams.find((s) => s.codec_type === 'audio'), secs = +o.format.duration;
  if (!v) throw new Error('This file has no picture in it.');
  if (secs < 3 || secs > 900) throw new Error('Instagram reels must be between 3 seconds and 15 minutes.');
  const [n, d] = v.avg_frame_rate.split('/').map(Number), fps = n / (d || 1);
  const picture = ['h264', 'hevc'].includes(v.codec_name) && ['yuv420p', 'yuvj420p'].includes(v.pix_fmt) && fps >= 23 && fps <= 60 && +o.format.bit_rate <= 25e6 && +o.format.size <= 300e6, sound = !a || (a.codec_name === 'aac' && +a.sample_rate <= 48000);
  if (picture && sound && indexFirst(file)) return { file };
  const out = path.join(desk.HOME, 'tmp', `post-${process.pid}-${Date.now()}.mp4`), rate = Math.min(20e6, Math.floor(270e6 * 8 / secs));
  await run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-map', '0:v:0', '-map', '0:a:0?', ...(picture ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-crf', '16', '-maxrate', String(rate), '-bufsize', String(rate), '-pix_fmt', 'yuv420p', ...(fps < 23 ? ['-r', '24'] : fps > 60 ? ['-r', '60'] : [])]), ...(sound ? ['-c:a', 'copy'] : ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000']), '-movflags', '+faststart', out], { maxBuffer: 1e7 });
  return { file: out, temp: true };
}

const mine = (id) => desk.state.videos[id];
function posted(id, o) { const s = mine(id); delete s.posting; s.ig = { state: o.trial ? 'trial' : 'main', date: desk.day(o.when ? new Date(o.when) : Date.now()), ...(o.url ? { url: o.url } : {}) }; desk.save(); }
const unsure = 'I lost the connection just as it was going out, so I can’t tell if it was posted. Open Instagram and look. Then mark it as posted, or as not posted yet.';

// what happened to a post whose answer got lost: 'yes', 'no' or 'unsure'
async function settle(p) {
  for (let i = 0; i < 4; i++) {
    if (i) await sleep();
    const s = await ig.status(p.container).catch(() => null);
    if (s?.status_code === 'PUBLISHED') return 'yes';
    if (['ERROR', 'EXPIRED'].includes(s?.status_code)) return 'no';
  }
  return 'unsure';
}
async function recent(acc, caption, since) { const k = ig.opening(caption); return k.length < 20 ? null : (await ig.posts(acc, since)).find((p) => ig.opening(p.caption) === k); }

export function start({ id, kind, auto, caption, coverMs }) {
  if (busy()) throw new Error('Another video is being posted. Wait for it to finish.');
  const v = desk.find(id), s = mine(id); if (!v || !s) throw new Error('That video is no longer in out/.');
  const acc = desk.state.instagram?.[s.account];
  if (!acc) throw new Error(`@${s.account} isn’t connected to Reel Desk.`);
  if (!['main', 'trial'].includes(kind)) throw new Error('Choose a normal reel or a trial reel.');
  if (!['todo', 'ask'].includes(s.ig.state)) throw new Error('This one is already marked as posted, or as never to be posted.');
  caption = String(caption || '').trim(); const bad = checkCaption(caption); if (bad) throw new Error(bad);
  coverMs = Math.max(0, Math.round(+coverMs || 0));
  const j = job = { id, title: v.title, account: s.account, kind, step: 'check', pct: 0, error: null, done: false, url: null };
  return go(j, v, s, acc, { caption, trial: kind === 'trial', auto: !!auto, coverMs }).catch((e) => { j.error = e.message; });
}

async function go(j, v, s, acc, o) {
  if (s.posting) {
    const r = await settle(s.posting);
    if (r === 'yes') { const p = await recent(acc, s.posting.caption).catch(() => null); posted(v.id, { trial: s.posting.trial, url: p?.permalink, when: s.posting.at }); j.url = p?.permalink || null; j.kind = s.posting.trial ? 'trial' : 'main'; j.done = true; return; }
    if (r === 'unsure') throw new Error(unsure);
    delete s.posting; desk.save();
  }
  const list = await ig.posts(acc), same = ig.opening(o.caption).length >= 20 && list.find((p) => [ig.opening(o.caption), ig.opening(v.caption)].includes(ig.opening(p.caption)));
  if (same) { desk.fromInstagram([{ id: v.id, url: same.permalink, when: same.timestamp }], false); throw new Error('This one is already on your Instagram, so I didn’t post it again. I’ve marked it as posted.'); }
  const ready = await fit(v.file);
  let cid;
  try { j.step = 'upload'; cid = await ig.container(acc, o); await ig.send(cid, ready.file, (x) => (j.pct = x)); }
  finally { if (ready.temp) fs.rmSync(ready.file, { force: true }); }
  j.step = 'process';
  for (let i = 0; ; i++) {
    await sleep(i < 4 ? 1 : 2);
    const st = await ig.status(cid).catch((e) => { if (e.lost) return {}; throw e; });
    if (st.status_code === 'FINISHED') break;
    if (['ERROR', 'EXPIRED'].includes(st.status_code)) throw new Error(`Instagram couldn’t use this video. Nothing was posted. ${st.status || ''}`.trim());
    if (i > 24) throw new Error('Instagram is taking too long to get this video ready. Nothing was posted. Try again later.');
  }
  j.step = 'publish';
  // you may have marked it by hand while it was uploading
  if (!['todo', 'ask'].includes(mine(v.id).ig.state)) throw new Error('You marked this as posted while it was uploading, so I stopped. Nothing was posted.');
  const p = mine(v.id).posting = { container: cid, trial: o.trial, caption: o.caption, at: Date.now() }; desk.save();
  let mid;
  try { mid = await ig.publish(acc, cid); }
  catch (e) {
    const r = await settle(p);
    if (r === 'no' || (r === 'unsure' && !e.lost)) { delete mine(v.id).posting; desk.save(); throw new Error(`${e.message} Nothing was posted.`); }
    if (r === 'unsure') throw new Error(unsure);
  }
  const at = mid ? await ig.link(mid).catch(() => null) : await recent(acc, o.caption).catch(() => null);
  posted(v.id, { trial: o.trial, url: at?.permalink, when: at?.timestamp });
  j.url = at?.permalink || null; j.done = true;
}
