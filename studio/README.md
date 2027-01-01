# Reel Desk

A page on this Mac that tracks every finished video in `out/`: whether it's on Instagram (normal or trial reel) and on
YouTube, and what to post next. Nothing leaves the Mac; it listens on 127.0.0.1 only and has no dependencies.

- `node studio/install.mjs` adds the Reel Desk app to `~/Applications` and sets the evening reminder (`--at=18:30`, `--uninstall`).
  **Run it again after changing anything here**: the app runs a copy, so it works on every branch.
- `node studio/server.mjs --scan` picks up new videos and refreshes the reminder without opening the page. Run it after
  delivering a reel.
- `node studio/test.mjs` checks the rules (old prices, YouTube words, every real caption).

How it works: a video is a folder `out/<name>_out/` holding an mp4, `cover.png` and `captions.txt`. Marks are kept in
`~/Library/Application Support/ReelDesk/state.json`, with a copy per day in `backups/`. `seed.json` is the hand-made match
between folders and reels already on Instagram (25 Dec 2026 audit); it is only read the first time a video is seen.
Old offers are found by reading each end card with macOS text recognition (`endcard.swift`) and the caption: add a sale to
`OFFERS` in `lib.mjs` when one ends.

Next steps: posting to Instagram through its API (normal and trial reels), status read from the accounts, one-click YouTube
once Google has audited the API project.
