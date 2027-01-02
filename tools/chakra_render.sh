#!/bin/bash
# tools/chakra_render.sh [from:to ...]: the final plates of ad 169 (out/chakra_plates), two Blenders at once. Frames already there are skipped, so a crash only needs another go.
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; R=("$@"); [ ${#R[@]} = 0 ] && R=(0:38 38.0417:76.1); O=${OUT:-out/chakra_plates}; mkdir -p "$O"
for r in "${R[@]}"; do for k in 1 2 3; do $B -b --factory-startup -P blender/chakra.py -- --frames=$r --spp=${SPP:-20} $X --out=$O >"out/chakra_bl/render_${r%%:*}.log" 2>&1; grep -q "RENDER DONE" "out/chakra_bl/render_${r%%:*}.log" && break; done & done; wait
grep -hE "Error|RENDER DONE" out/chakra_bl/render_*.log | sort | uniq -c | head; ls "$O" | wc -l
