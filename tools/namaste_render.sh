#!/bin/bash
# tools/namaste_render.sh: render shots of blender/namaste.py side by side (3 Blenders at once).
#   tools/namaste_render.sh stills s01,s02 0.05/.5/.95 [pct]     -> out/namaste_bl/<shot>/s_*.jpg (fractions of each shot)
#   tools/namaste_render.sh plates s01,s02 ['--pct=25 --spp=6 --out=out/x']   -> out/namaste_plates/p*.jpg
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; mode=$1; shots=$2; shift 2
one() { [ "$1" = track ] && { $B -b --factory-startup -P blender/namaste.py -- --shot=$2 --track >out/namaste_bl/track_$2.txt 2>&1; grep -cE "RENDER DONE" out/namaste_bl/track_$2.txt; return; }; m=$1; s=$2; a=$3; p=$4; mkdir -p out/namaste_bl/$s out/namaste_plates; l=out/namaste_bl/$s/log.txt
  if [ $m = stills ]; then rm -f out/namaste_bl/$s/s_*.jpg; $B -b --factory-startup -P blender/namaste.py -- --shot=$s --mid=$a --pct=${p:-40} --spp=16 --out=out/namaste_bl/$s >$l 2>&1
  else $B -b --factory-startup -P blender/namaste.py -- --shot=$s --render ${a:-} >$l 2>&1; fi
  echo "$s $(grep -E 'BUILT|RENDER DONE' $l | tr '\n' ' ') $(grep -E 'Error|error:|line [0-9]+, in' $l | grep -v 'eevee opt' | tail -3 | tr '\n' ' ')"; }
export -f one; export B; echo "$shots" | tr ',' '\n' | xargs -P 3 -I{} bash -c "one $mode {} '$1' '$2'"
