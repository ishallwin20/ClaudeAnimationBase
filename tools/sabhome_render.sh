#!/bin/bash
# tools/sabhome_render.sh: render shots of blender/sabhome.py side by side (2 Blenders at once).
#   tools/sabhome_render.sh stills s01,s02 0.05/.5/.95 [pct]     -> out/sabhome_bl/<shot>/s_*.jpg (fractions of each shot), tiled into out/sabhome_look/sheet.png
#   tools/sabhome_render.sh plates s01,s02 ['--pct=25 --spp=6 --out=out/x']   -> out/sabhome_plates/p*.jpg
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; mode=$1; shots=$2; shift 2
one() { m=$1; s=$2; a=$3; p=$4; mkdir -p out/sabhome_bl/$s out/sabhome_plates; l=out/sabhome_bl/$s/log.txt
  if [ $m = stills ]; then rm -f out/sabhome_bl/$s/s_*.jpg; $B -b --factory-startup -P blender/sabhome.py -- --shot=$s --mid=$a --pct=${p:-35} --spp=12 --out=out/sabhome_bl/$s $X >$l 2>&1
  elif [ $m = track ]; then $B -b --factory-startup -P blender/sabhome.py -- --shot=$s --track >out/sabhome_bl/track_$s.txt 2>&1; l=out/sabhome_bl/track_$s.txt
  else for k in 1 2 3 4 5 6; do $B -b --factory-startup -P blender/sabhome.py -- --shot=$s --render ${a:-} >$l 2>&1; grep -q 'RENDER DONE' $l && break; sleep 3; done; fi      # Blender sometimes dies on the GPU: start it again, finished plates are skipped
  echo "$s $(grep -E 'BUILT|RENDER DONE' $l | tr '\n' ' ') $(grep -E 'Error|error:|line [0-9]+, in' $l | grep -v 'eevee opt' | tail -3 | tr '\n' ' ')"; }
export -f one; export B X; echo "$shots" | tr ',' '\n' | xargs -P $([ $mode = stills ] && echo 3 || echo 2) -I{} bash -c "one $mode {} '$1' '$2'"
if [ $mode = stills ]; then rm -rf out/sabhome_look/t; mkdir -p out/sabhome_look/t; i=100; for s in ${shots//,/ }; do for f in out/sabhome_bl/$s/s_*.jpg; do [ -e "$f" ] || continue; i=$((i+1)); ln -s "$PWD/$f" out/sabhome_look/t/$i.jpg; done; done; n=$((i-100)); c=$(( n > 6 ? (n+1)/2 : n ))
  ffmpeg -v error -y -framerate 1 -pattern_type glob -i 'out/sabhome_look/t/*.jpg' -vf "scale=360:640,setsar=1,tile=${c}x$(( (n+c-1)/c ))" -frames:v 1 out/sabhome_look/sheet.png; fi
