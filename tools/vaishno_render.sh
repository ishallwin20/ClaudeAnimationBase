#!/bin/bash
# tools/vaishno_render.sh [from:to ...]: the final plates of ad 166, two Blenders at once (a third gains nothing on 16 GB). Frames already there are skipped.
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; R=("$@"); [ ${#R[@]} = 0 ] && R=(0:36.9 36.9583:74.15); mkdir -p out/vaishno_plates
for r in "${R[@]}"; do $B -b out/vd_bl/world.blend -P blender/vaishno.py -- --frames=$r --spp=12 >"out/vaishno_bl/render_${r%%:*}.log" 2>&1 & done; wait
grep -hE "Error|RENDER DONE" out/vaishno_bl/render_*.log | grep -v "eevee opt" | sort | uniq -c; ls out/vaishno_plates | wc -l
