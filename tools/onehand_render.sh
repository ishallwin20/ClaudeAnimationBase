#!/bin/bash
# tools/onehand_render.sh: render shots of blender/onehand.py side by side (3 Blenders at once).
#   tools/onehand_render.sh stills s01,s02 0.05/.5/.95 [pct]     -> out/onehand_bl/<shot>/s_*.jpg (fractions of each shot), tiled into out/onehand_look/sheet.png
#   tools/onehand_render.sh plates s01,s02 ['--pct=25 --spp=6 --out=out/x']   -> out/onehand_plates/p*.jpg
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; mode=$1; shots=$2; shift 2
one() { m=$1; s=$2; a=$3; p=$4; mkdir -p out/onehand_bl/$s out/onehand_plates; l=out/onehand_bl/$s/log.txt
  if [ $m = stills ]; then rm -f out/onehand_bl/$s/s_*.jpg; $B -b --factory-startup -P blender/onehand.py -- --shot=$s --mid=$a --pct=${p:-35} --spp=12 --out=out/onehand_bl/$s $X >$l 2>&1
  elif [ $m = track ]; then $B -b --factory-startup -P blender/onehand.py -- --shot=$s --track >out/onehand_bl/track_$s.txt 2>&1; l=out/onehand_bl/track_$s.txt
  else $B -b --factory-startup -P blender/onehand.py -- --shot=$s --render ${a:-} >$l 2>&1; fi
  echo "$s $(grep -E 'BUILT|RENDER DONE' $l | tr '\n' ' ') $(grep -E 'Error|error:|line [0-9]+, in' $l | grep -v 'eevee opt' | tail -3 | tr '\n' ' ')"; }
export -f one; export B X; echo "$shots" | tr ',' '\n' | xargs -P 3 -I{} bash -c "one $mode {} '$1' '$2'"
if [ $mode = stills ]; then rm -rf out/onehand_look/t; mkdir -p out/onehand_look/t; i=100; for s in ${shots//,/ }; do for f in out/onehand_bl/$s/s_*.jpg; do [ -e "$f" ] || continue; i=$((i+1)); ln -s "$PWD/$f" out/onehand_look/t/$i.jpg; done; done; n=$((i-100)); c=$(( n > 6 ? (n+1)/2 : n ))
  ffmpeg -v error -y -framerate 1 -pattern_type glob -i 'out/onehand_look/t/*.jpg' -vf "scale=360:640,setsar=1,tile=${c}x$(( (n+c-1)/c ))" -frames:v 1 out/onehand_look/sheet.png; fi
