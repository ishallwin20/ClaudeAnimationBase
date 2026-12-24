#!/bin/bash
# tools/khoon1_render.sh: render shots of blender/khoon1.py side by side (3 Blenders at once).
#   tools/khoon1_render.sh stills s01,s02 0.05/.5/.95 [pct]     -> out/khoon_bl/<shot>/s_*.jpg and a strip out/khoon_bl/<shot>.jpg (fractions of each shot)
#   tools/khoon1_render.sh plates s01,s02 ['--pct=25 --spp=6 --out=out/x']   -> out/khoon1_plates/p*.jpg
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; mode=$1; shots=$2; shift 2
one() { m=$1; s=$2; a=$3; p=$4; mkdir -p out/khoon_bl/$s out/khoon1_plates; l=out/khoon_bl/$s/log.txt
  if [ $m = stills ]; then rm -f out/khoon_bl/$s/s_*.jpg; $B -b --factory-startup -P blender/khoon1.py -- --shot=$s --mid=$a --pct=${p:-32} --spp=14 --out=out/khoon_bl/$s >$l 2>&1
    n=$(ls out/khoon_bl/$s/s_*.jpg 2>/dev/null | wc -l | tr -d ' '); [ "$n" -gt 0 ] && ffmpeg -y -v error $(ls out/khoon_bl/$s/s_*.jpg | sed 's/^/-i /') -filter_complex "$([ $n -gt 1 ] && echo hstack=$n || echo null)" out/khoon_bl/$s.jpg
  else for i in 1 2 3; do $B -b --factory-startup -P blender/khoon1.py -- --shot=$s --render ${a:---pct=100 --spp=20} >$l 2>&1; grep -q 'RENDER DONE' $l && break; done; fi
  echo "$s $(grep -E 'BUILT|RENDER DONE' $l | tr '\n' ' ') $(grep -E 'Error|error:|line [0-9]+, in' $l | grep -v 'eevee opt' | tail -3 | tr '\n' ' ')"; }
export -f one; export B; echo "$shots" | tr ',' '\n' | xargs -P ${JOBS:-3} -I{} bash -c "one $mode {} '$1' '$2'"
