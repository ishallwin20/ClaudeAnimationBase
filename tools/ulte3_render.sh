#!/bin/bash
# tools/ulte3_render.sh: render shots of blender/ulte3.py side by side (4 Blenders at once).
#   tools/ulte3_render.sh stills s01,s02 0.05/.5/.95 [pct]     -> out/ulte3_bl/<shot>/s_*.jpg (fractions of each shot)
#   tools/ulte3_render.sh plates s01,s02 ['--pct=25 --spp=6 --out=out/x']   -> out/ulte3_plates/p*.jpg
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; mode=$1; shots=$2; shift 2
one() { m=$1; s=$2; a=$3; p=$4; mkdir -p out/ulte3_bl/$s out/ulte3_plates; l=out/ulte3_bl/$s/log.txt
  if [ $m = stills ]; then rm -f out/ulte3_bl/$s/s_*.jpg; $B -b --factory-startup -P blender/ulte3.py -- --shot=$s --mid=$a --pct=${p:-34} --spp=14 --out=out/ulte3_bl/$s >$l 2>&1
  else $B -b --factory-startup -P blender/ulte3.py -- --shot=$s --render ${a:---pct=67 --spp=32} >$l 2>&1; fi
  echo "$s $(grep -E 'BUILT|RENDER DONE' $l | tr '\n' ' ') $(grep -E 'Error|error:|line [0-9]+, in' $l | grep -v 'eevee opt' | tail -3 | tr '\n' ' ')"; }
export -f one; export B; echo "$shots" | tr ',' '\n' | xargs -P 4 -I{} bash -c "one $mode {} '$1' '$2'"
