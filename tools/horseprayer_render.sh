#!/bin/bash
# tools/horseprayer_render.sh [out dir] [extra args]: every plate of blender/horseprayer.py, two Blenders at once (more only swaps on a 16 GB Mac). Finished plates are skipped, so
# it can be stopped and run again. A rough pass to judge the movement: tools/horseprayer_render.sh out/horseprayer_rough '--pct=25 --spp=4 --step=2 --blur=0'
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; O=${1:-out/horseprayer_plates}; mkdir -p "$O" out/horseprayer_bl
# Blender 5.3 sometimes dies on the GPU (a segfault in eevee render_read_result): start it again, it skips what is done
go() { for k in 1 2 3 4 5 6 7 8; do "$B" -b --factory-startup -P blender/horseprayer.py -- --frames="$1" --out="$O" $3 > "out/horseprayer_bl/render_$2.txt" 2>&1; grep -q 'RENDER DONE' "out/horseprayer_bl/render_$2.txt" && { echo "$1 done (try $k)"; return; }; sleep 3; done; echo "$1 NOT finished"; }
go 0:27.44 a "$2" & go 27.4583:57.20 b "$2" & wait
grep -hE 'Error|Traceback|Shadow buffer full' out/horseprayer_bl/render_?.txt | sort | uniq -c | head; ls "$O" | wc -l
