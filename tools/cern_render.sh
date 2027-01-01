#!/bin/bash
# tools/cern_render.sh [from:to ...]: the final plates of ad 167 (out/cern_plates), two Blenders at once. Frames already there are skipped.
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; R=("$@"); [ ${#R[@]} = 0 ] && R=(0:42 42.0417:84.02); mkdir -p out/cern_plates
for r in "${R[@]}"; do $B -b --factory-startup -P blender/cern.py -- --frames=$r --spp=${SPP:-40} --out=out/cern_plates >"out/cern_bl/render_${r%%:*}.log" 2>&1 & done; wait
grep -hE "Error|RENDER DONE" out/cern_bl/render_*.log | grep -v "eevee opt" | sort | uniq -c | head; ls out/cern_plates | wc -l
