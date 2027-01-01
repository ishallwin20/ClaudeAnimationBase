// Puts Reel Desk on this Mac: `node studio/install.mjs` (run it again after changing anything in studio/).
// Copies the code to ~/Library/Application Support/ReelDesk, so it works whichever branch is checked out,
// adds the Reel Desk app to ~/Applications (Spotlight finds it), and sets an evening reminder. `--at=18:30` changes the time, `--uninstall` removes
// the app and the reminder and keeps your posting history.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), home = os.homedir();
const APP = path.join(home, 'Library/Application Support/ReelDesk'), LABEL = 'com.rishikatha.reeldesk.reminder';
const LAUNCH = path.join(home, 'Applications/Reel Desk.app'), PLIST = path.join(home, `Library/LaunchAgents/${LABEL}.plist`), UID = process.getuid();
const ctl = (...a) => spawnSync('launchctl', a, { encoding: 'utf8' });

if (process.argv.includes('--uninstall')) {
  ctl('bootout', `gui/${UID}/${LABEL}`); fs.rmSync(PLIST, { force: true }); fs.rmSync(LAUNCH, { recursive: true, force: true });
  console.log(`Removed the app and the reminder. Your posting history is still in ${APP}.`); process.exit(0);
}
const at = (process.argv.find((a) => a.startsWith('--at=')) || '--at=18:30').slice(5), m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(at);
if (!m) { console.error('Give the time like --at=18:30'); process.exit(1); }
if (!fs.existsSync(path.join(here, '../render.mjs'))) { console.error('Run this from the repo: node studio/install.mjs'); process.exit(1); }

fs.mkdirSync(path.join(APP, 'app'), { recursive: true }); fs.mkdirSync(path.dirname(PLIST), { recursive: true });
for (const f of ['server.mjs', 'lib.mjs', 'ig.mjs', 'post.mjs', 'share.mjs', 'yt.mjs', 'index.html', 'seed.json', 'endcard.swift']) fs.copyFileSync(path.join(here, f), path.join(APP, 'app', f));
fs.writeFileSync(path.join(APP, 'config.json'), JSON.stringify({ repo: path.resolve(here, '..') }, null, 1));
// a tiny app: it runs the server, which opens the page and stops by itself a few minutes after the page is closed
const C = path.join(LAUNCH, 'Contents'); fs.rmSync(LAUNCH, { recursive: true, force: true }); fs.mkdirSync(path.join(C, 'MacOS'), { recursive: true });
fs.writeFileSync(path.join(C, 'Info.plist'), `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Reel Desk</string><key>CFBundleIdentifier</key><string>com.rishikatha.reeldesk</string>
<key>CFBundleExecutable</key><string>ReelDesk</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleShortVersionString</key><string>1.0</string>
<key>LSUIElement</key><true/><key>NSDesktopFolderUsageDescription</key><string>Your finished videos are in a folder on your Desktop.</string>
</dict></plist>
`);
fs.writeFileSync(path.join(C, 'MacOS/ReelDesk'), `#!/bin/zsh
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
D="$HOME/Library/Application Support/ReelDesk"
if curl -s -m 2 -o /dev/null http://127.0.0.1:4747/; then open http://127.0.0.1:4747/; exit 0; fi
cd "$D/app" && node server.mjs --auto-stop > "$D/log.txt" 2>&1
`, { mode: 0o755 });
spawnSync('codesign', ['--force', '-s', '-', LAUNCH]);
fs.writeFileSync(path.join(APP, 'remind.sh'), `#!/bin/zsh
# Asks once an evening, unless something already went out today or nothing is waiting. \`remind.sh --print\` only shows the words.
D="$HOME/Library/Application Support/ReelDesk"
[[ -s "$D/reminder.txt" ]] || exit 0
[[ "$(cat "$D/posted-on.txt" 2>/dev/null)" == "$(date +%Y-%m-%d)" ]] && exit 0
if [[ "$1" == "--print" ]]; then cat "$D/reminder.txt"; exit 0; fi
A=$(osascript - "$(cat "$D/reminder.txt")" <<'OSA'
on run argv
  set r to display dialog (item 1 of argv) with title "Reel Desk" buttons {"Not today", "Open Reel Desk"} default button 2 giving up after 3600
  if gave up of r then return ""
  return button returned of r
end run
OSA
)
[[ "$A" == "Open Reel Desk" ]] && open "$HOME/Applications/Reel Desk.app"
exit 0
`, { mode: 0o755 });
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
fs.writeFileSync(PLIST, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>${LABEL}</string>
<key>ProgramArguments</key><array><string>/bin/zsh</string><string>${xml(path.join(APP, 'remind.sh'))}</string></array>
<key>StartCalendarInterval</key><dict><key>Hour</key><integer>${+m[1]}</integer><key>Minute</key><integer>${+m[2]}</integer></dict>
</dict></plist>
`);
ctl('bootout', `gui/${UID}/${LABEL}`);
const r = ctl('bootstrap', `gui/${UID}`, PLIST);
console.log(`Reel Desk is in ~/Applications: press Cmd+Space and type Reel Desk.\n${r.status === 0 ? `The reminder is set for ${at} every day.` : 'The reminder could not be set: ' + r.stderr.trim()}`);
