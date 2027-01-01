# Reel Desk

A page on this Mac that tracks every finished video in `out/`: whether it's on Instagram (normal or trial reel) and on
YouTube, and what to post next. It can post to Instagram itself. It listens on 127.0.0.1 only, talks to nobody but
Instagram, and has no dependencies.

- `node studio/install.mjs` adds the Reel Desk app to `~/Applications` and sets the evening reminder (`--at=18:30`, `--uninstall`).
  **Run it again after changing anything here**: the app runs a copy, so it works on every branch.
- `node studio/server.mjs --scan` picks up new videos and refreshes the reminder without opening the page. Run it after
  delivering a reel.
- `node studio/test.mjs` checks the rules (old prices, YouTube words, every real caption); `test-ig.mjs` and `test-post.mjs`
  check Instagram against a pretend one.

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
- Not possible through the API: Instagram's own music, pinning a comment, and our `cover.png` (Meta only takes a cover from a
  public web address, so the cover is a frame of the video; change it in the app afterwards).

Next steps: @crimes.lenore, a public home for covers, one-click YouTube once Google has audited the API project.
