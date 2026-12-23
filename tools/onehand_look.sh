#!/bin/bash
# tools/onehand_look.sh <shot> <pct> "<name> <args>" ...: small test stills of one shot with different arguments, up to 3 Blenders at once, tiled into out/onehand_look/sheet.png
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; O=out/onehand_look; shot=$1; pct=$2; shift 2; ins=(); n=0; export B O shot pct
one() { set -- $1; n=$1; shift; rm -rf $O/$n; $B -b --factory-startup -P blender/onehand.py -- --shot=$shot --stills=${T:-0} --pct=$pct --spp=12 --out=$O/$n "$@" >$O/$n.txt 2>&1; grep -E "Error|line [0-9]+, in|DONE" $O/$n.txt | tail -3; ffmpeg -v error -y -i $(ls $O/$n/s_*.jpg | head -1) -vf scale=540:960,setsar=1 $O/$n.png; }
export -f one; printf '%s\0' "$@" | xargs -0 -P 3 -I{} bash -c 'one "{}"'
for v in "$@"; do ins+=(-i "$O/${v%% *}.png"); n=$((n+1)); done; [ $n -gt 1 ] && ffmpeg -v error -y "${ins[@]}" -filter_complex hstack=$n $O/sheet.png || cp "$O/${1%% *}.png" $O/sheet.png
