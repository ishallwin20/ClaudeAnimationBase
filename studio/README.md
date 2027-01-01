# Reel Desk

A page on this Mac that tracks every finished video in `out/`: whether it's on Instagram (normal or trial reel) and on
YouTube, and what to post next. It can post to Instagram itself. It listens on 127.0.0.1 only, talks to nobody but
Instagram, and has no dependencies.

- `node studio/install.mjs` adds the Reel Desk app to `~/Applications` and sets the evening reminder (`--at=18:30`, `--uninstall`).
  **Run it again after changing anything here**: the app runs a copy, so it works on every branch.
- `node studio/server.mjs --scan` picks up new videos and refreshes the reminder without opening the page. Run it after
  delivering a reel.
- `node studio/test.mjs` checks the rules (old prices, YouTube words, every real caption); `test-ig.mjs`, `test-post.mjs`
  and `test-post.mjs link` check Instagram against a pretend one.

How it works: a video is a folder `out/<name>_out/` holding an mp4, `cover.png` and `captions.txt`. Marks are kept in
`~/Library/Application Support/ReelDesk/state.json`, with a copy per day in `backups/`. `seed.json` is the hand-made match
between folders and reels already on Instagram (25 Dec 2026 audit); it is only read the first time a video is seen.
Old offers are found by reading each end card with macOS text recognition (`endcard.swift`) and the caption: add a sale to
`OFFERS` in `lib.mjs` when one ends.

## Instagram
Through Meta's Instagram API with Unified Login: app "Reel Desk" (unpublished, which is enough for our own accounts), login
configuration "Reel Desk posting" with `instagram_basic`, `instagram_content_publish` and `instagram_manage_insights` only.
- The key is made on Meta's page (Use cases, Customize, API setup with Unified login, Generate access tokens) and pasted into
  **Connect Instagram**. It is kept in the Mac's Keychain, never in a file. It lasts 60 days; the page and the reminder warn
  in the last week. A new account must first be added as an Instagram Tester and accept the invite.
- `ig.mjs` talks to Instagram; `post.mjs` decides. It posts one video at a time, looks for the same caption on the account
  first, and writes down the moment before publishing: if the answer gets lost it asks Instagram what happened and never
  publishes again by itself.
- Instagram fetches the video and `cover.png` (as a JPEG) from a temporary public link (`share.mjs`): `cloudflared` (Homebrew,
  no account) opens a random trycloudflare.com address onto a tiny server that answers two secret paths and nothing else, and
  closes it once Instagram is done. Uploading directly instead is only a fallback: Instagram gives up on a direct upload after
  about 35 seconds of processing, so reels over about 40 seconds often fail that way.
- Not possible through the API: Instagram's own music and pinning a comment.

## YouTube
Through the YouTube Data API. Since 2 November 2026 uploads from projects Google hasn't audited are no longer locked to private,
so no audit is needed; the limit is 100 uploads a day.
- **Connect YouTube** takes the `client_secret_….json` of a desktop app from our own Google Cloud project, then opens Google's
  sign-in. Only the channel in `HANDLES` (`yt.mjs`) is accepted, so a reel can't land on a personal channel. The project must be
  "In production" (not "Testing", whose sign-ins die after 7 days); Google shows an "unverified app" page, which is ours.
- A video goes out now, at a set time (`publishAt`; the page offers the next free evening at 7 pm) or as private. The cover is
  added once YouTube has processed it. The form starts on "Now, for everyone" and "not made for kids" (owner, 1 Jan 2027).
- It looks for the same title on the channel first; if the line drops it carries on from where it stopped, and never starts again
  by itself. `test-yt.mjs` checks all this against a pretend Google.
- Videos already on the channel by 1 Jan 2027 were matched by hand (25 of its 33).

Next steps: @crimes.lenore, scheduling many videos for YouTube in one go.
