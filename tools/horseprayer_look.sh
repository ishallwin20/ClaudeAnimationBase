#!/bin/bash
# tools/horseprayer_look.sh <name> <shot list> <fractions> [pct] [spp]: stills of blender/horseprayer.py, half the shots in each of two Blenders, tiled into out/horseprayer_look/<name>.png
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; n=$1; IFS=, read -ra Q <<< "$2"; h=$(( (${#Q[@]} + 1) / 2 )); a=$(IFS=,; echo "${Q[*]:0:$h}"); b=$(IFS=,; echo "${Q[*]:$h}"); O=out/horseprayer_look/$n; mkdir -p "$O"; stamp=$(date +%s)
go() { [ -n "$2" ] && "$B" -b --factory-startup -P blender/horseprayer.py -- --shot="$2" --mid="$3" --pct="$4" --spp="$5" --blur=0 --out="$O/$stamp" > "$O/log$1.txt" 2>&1; }
go 1 "$a" "$3" "${4:-35}" "${5:-8}" & go 2 "$b" "$3" "${4:-35}" "${5:-8}" & wait
grep -hE "Error|error:|line [0-9]+, in|Shadow buffer full|HORSE" "$O"/log?.txt | grep -v 'eevee opt' | sort | uniq -c | head -12; grep -hE "RENDER DONE" "$O"/log?.txt
python3 - "$O/$stamp" "out/horseprayer_look/$n.png" <<'P'
import sys, glob
from PIL import Image
f = sorted(glob.glob(sys.argv[1] + '/s_*.jpg')); c = min(len(f), 6); w, h = 340, 604
if f:
    S = Image.new('RGB', (c * w, -(-len(f) // c) * h))
    for i, x in enumerate(f): S.paste(Image.open(x).resize((w - 6, h - 6)), (i % c * w, i // c * h))
    S.save(sys.argv[2]); print(sys.argv[2], len(f), [x[-9:-4] for x in f])
P
