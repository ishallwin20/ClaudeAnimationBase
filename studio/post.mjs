// Posts one video to Instagram or YouTube, once. The worry here is posting twice, so:
//  - one post at a time, and only a video that isn't already marked as posted
//  - it looks at what's already on the account first
//  - the moment before "publish" is written down; if the answer gets lost, it asks Instagram what happened and never just tries again
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import * as desk from './lib.mjs';
import * as ig from './ig.mjs';
import * as share from './share.mjs';
import * as yt from './yt.mjs';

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

const jpeg = (from, to) => run('ffmpeg', ['-v', 'error', '-y', '-i', from, '-frames:v', '1', '-pix_fmt', 'yuvj420p', '-q:v', '2', to]);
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

export function start({ id, kind, auto, caption, coverMs, ownCover }) {
  if (busy()) throw new Error('Another video is being posted. Wait for it to finish.');
  const v = desk.find(id), s = mine(id); if (!v || !s) throw new Error('That video is no longer in out/.');
  const acc = desk.state.instagram?.[s.account];
  if (!acc) throw new Error(`@${s.account} isn’t connected to Reel Desk.`);
  if (!['main', 'trial'].includes(kind)) throw new Error('Choose a normal reel or a trial reel.');
  if (!['todo', 'ask'].includes(s.ig.state)) throw new Error('This one is already marked as posted, or as never to be posted.');
  caption = String(caption || '').trim(); const bad = checkCaption(caption); if (bad) throw new Error(bad);
  if (ownCover && !v.cover) throw new Error('There’s no cover file for this one. Use a frame from the video.');
  if (ownCover && !share.canShare()) throw new Error('Sending your own cover needs cloudflared. Use a frame from the video.');
  coverMs = Math.max(0, Math.round(+coverMs || 0));
  const j = job = { id, title: v.title, account: s.account, kind, step: 'check', pct: 0, error: null, done: false, url: null };
  return go(j, v, s, acc, { caption, trial: kind === 'trial', auto: !!auto, coverMs, ownCover: !!ownCover }).catch((e) => { j.error = e.message; });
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
  const ready = await fit(v.file), own = o.ownCover ? path.join(desk.HOME, 'tmp', `cover-${process.pid}-${Date.now()}.jpg`) : null;
  let cid, link = null;
  try {
    if (own) await jpeg(v.cover, own);
    if (share.canShare()) {
      j.step = 'link';
      link = await share.open({ 'reel.mp4': [ready.file, 'video/mp4'], ...(own ? { 'cover.jpg': [own, 'image/jpeg'] } : {}) }).catch((e) => { console.log('link: ' + e.message); return null; });
      if (!link && own) throw new Error('I couldn’t open the temporary link that your cover needs. Nothing was posted. Try again, or use a frame from the video.');
    }
    if (link) { j.step = 'fetch'; cid = await ig.container(acc, { ...o, video: link.urls['reel.mp4'], cover: link.urls['cover.jpg'] }); }
    else { j.step = 'upload'; cid = await ig.container(acc, o); await ig.send(cid, ready.file, (x) => (j.pct = x), () => { j.step = 'again'; j.pct = 0; }); j.step = 'process'; }
    const size = fs.statSync(ready.file).size, until = Date.now() + 80 * BEAT;      // 20 minutes
    for (let i = 0; ; i++) {
      for (let k = 0; k < 10; k++) { await sleep((i < 4 ? 1 : 2) / 10); if (link && j.step === 'fetch') { j.pct = Math.min(1, link.fetched('reel.mp4') / size); if (j.pct === 1) j.step = 'process'; } }
      const st = await ig.status(cid).catch((e) => { if (e.lost) return {}; throw e; });
      if (st.status_code === 'FINISHED') break;
      if (['ERROR', 'EXPIRED'].includes(st.status_code)) throw new Error(`Instagram couldn’t use this video. Nothing was posted. ${st.status || ''}`.trim());
      if (Date.now() > until) throw new Error('Instagram is taking too long to get this video ready. Nothing was posted. Try again later.');
    }
  } finally { link?.close(); if (ready.temp) fs.rmSync(ready.file, { force: true }); if (own) fs.rmSync(own, { force: true }); }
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

// ---------- YouTube ----------
const bytes = (s) => Buffer.byteLength(s, 'utf8');
export function checkYouTube({ title, description }) {
  if (!title.trim()) return 'The title is empty.';
  if ([...title].length > 100) return `The title is ${[...title].length} characters. YouTube allows 100.`;
  if (bytes(description) > 5000) return 'The description is too long for YouTube. Shorten it a little.';
  if (/[<>]/.test(title + description)) return 'YouTube doesn’t allow < or > in the title or description.';
  return null;
}
const unsureYT = 'I lost the connection while it was going up, so I can’t tell if YouTube has it. Look in YouTube Studio. Then mark it as on YouTube, or as not on YouTube yet.';

export function startYouTube({ id, title, description, when, kids, ownCover }) {
  if (busy()) throw new Error('Another video is being posted. Wait for it to finish.');
  const v = desk.find(id), s = mine(id); if (!v || !s) throw new Error('That video is no longer in out/.');
  const ch = desk.state.youtube?.[s.account]; if (!ch) throw new Error(`The YouTube channel for @${s.account} isn’t connected to Reel Desk.`);
  if (s.yt.state !== 'todo') throw new Error('This one is already marked as on YouTube, or as not for YouTube.');
  title = String(title || '').trim(); description = String(description || '').trim(); const bad = checkYouTube({ title, description }); if (bad) throw new Error(bad);
  if (typeof kids !== 'boolean') throw new Error('Say whether this video is made for kids. YouTube requires an answer.');
  let publishAt = null, privacy = when;
  if (!['public', 'private'].includes(when)) { const d = new Date(when); if (!when || isNaN(d)) throw new Error('Choose when it should go out.'); if (d < Date.now() + 10 * 60e3) throw new Error('Choose a time at least 10 minutes from now.'); publishAt = d.toISOString(); privacy = 'private'; }
  if (ownCover && !v.cover) ownCover = false;
  const j = job = { on: 'youtube', id, title: v.title, account: s.account, kind: publishAt || when, step: 'yt-check', pct: 0, error: null, done: false, url: null, note: null };
  return goYouTube(j, v, s, ch, { title, description, privacy, publishAt, kids, ownCover, tags: [...new Set((v.caption.match(/#[\p{L}\p{M}\p{N}_]+/gu) || []).map((t) => t.slice(1)))].slice(0, 15) }).catch((e) => { console.log('youtube: ' + e.message); j.error = e.message; });
}
const up = (id, vid, o) => { const s = mine(id); delete s.uploading; s.yt = { state: 'posted', url: `https://www.youtube.com/shorts/${vid}`, date: desk.day(o.publishAt ? new Date(o.publishAt) : Date.now()), ...(o.publishAt ? { at: o.publishAt } : {}), ...(o.privacy === 'private' && !o.publishAt ? { private: true } : {}) }; desk.save(); };

async function goYouTube(j, v, s, ch, o) {
  const there = (await yt.videos(ch.uploads)).find((y) => [o.title, s.uploading?.title].some((t) => t && yt.words(t).length >= 12 && yt.words(t) === yt.words(y.title)));
  if (there) { up(v.id, there.id, { privacy: 'public' }); mine(v.id).yt.date = desk.day(new Date(there.when)); desk.save(); throw new Error('A video with this title is already on your channel, so I didn’t upload it again. I’ve marked it as on YouTube.'); }
  // it was going up when the line dropped, and it isn't on the channel: YouTube lists new uploads within minutes
  if (s.uploading && Date.now() - s.uploading.at < 15 * 60e3) throw new Error(unsureYT);
  j.step = 'yt-upload'; s.uploading = { title: o.title, at: Date.now() }; desk.save();
  let vid; try { vid = await yt.upload(v.file, o, (x) => (j.pct = x)); }
  catch (e) { if (e.unsure) throw new Error(unsureYT); delete mine(v.id).uploading; desk.save(); throw e; }
  up(v.id, vid, o); j.url = `https://www.youtube.com/shorts/${vid}`;      // it's up: whatever happens to the cover, never send it again
  if (o.ownCover) {
    j.step = 'yt-cover'; const jpg = path.join(desk.HOME, 'tmp', `cover-${process.pid}-${Date.now()}.jpg`);
    try {
      let st; for (let i = 0; i < 80; i++) { await sleep(); st = await yt.state(vid).catch(() => null); if (st && st.processing !== 'processing') break; }
      if (st?.why) { j.note = `YouTube didn’t accept the video (${st.why}). Look in YouTube Studio.`; j.done = true; return; }
      await jpeg(v.cover, jpg); await yt.cover(vid, jpg);
    } catch (e) { j.note = `It’s up, but the cover didn’t go through. ${e.message}`; } finally { fs.rmSync(jpg, { force: true }); }
  }
  const st = await yt.state(vid).catch(() => null);
  if (!o.publishAt && o.privacy === 'public' && st && st.privacy !== 'public') { j.note = 'YouTube has kept it private for now. Open it in YouTube Studio to make it public.'; mine(v.id).yt.private = true; desk.save(); }
  j.done = true;
}
