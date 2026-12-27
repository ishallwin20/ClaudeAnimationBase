#!/bin/bash
# tools/lothal_render.sh: render shots of blender/lothal.py, two Blenders at once (more only swaps on a 16 GB Mac).
#   tools/lothal_render.sh stills s07 0/.5/.95 [pct]                          -> out/lothal_bl/<shot>/s_*.jpg (fractions of each shot), tiled into out/lothal_look/<first>.png
#   tools/lothal_render.sh plates s07 ['--pct=30 --spp=6 --out=out/x']        -> out/lothal_plates/p*.jpg (finished plates are skipped)
cd "$(dirname "$0")/.."; export B=/Applications/Blender.app/Contents/MacOS/Blender; mode=$1; shots=$2; shift 2
one() { m=$1; s=$2; a=$3; p=$4; mkdir -p out/lothal_bl/$s out/lothal_plates; l=out/lothal_bl/$s/$m.txt
  if [ $m = stills ]; then rm -f out/lothal_bl/$s/s_*.jpg; $B -b --factory-startup -P blender/lothal.py -- --shot=$s --mid=$a --pct=${p:-35} --spp=12 --out=out/lothal_bl/$s >$l 2>&1
  else $B -b --factory-startup -P blender/lothal.py -- --shot=$s --render ${a:-} >$l 2>&1; fi
  echo "$s $(grep -E 'BUILT|RENDER DONE' $l | tr '\n' ' ') $(grep -E 'Error|error:|line [0-9]+, in|Shadow buffer full' $l | grep -v 'eevee opt' | sort | uniq -c | tail -4 | tr '\n' ' ')"; }
export -f one; echo "$shots" | tr ',' '\n' | xargs -P 2 -I{} bash -c "one $mode {} '$1' '$2'"
if [ $mode = stills ]; then mkdir -p out/lothal_look; python3 - "$shots" <<'P'
import sys, glob
from PIL import Image
f = [x for s in sys.argv[1].split(',') for x in sorted(glob.glob(f'out/lothal_bl/{s}/s_*.jpg'))]
if f:
    w, h = 432, 768; c = min(len(f), 5); S = Image.new('RGB', (c * w, -(-len(f) // c) * h))
    for i, x in enumerate(f): S.paste(Image.open(x).resize((w - 6, h - 6)), (i % c * w, i // c * h))
    o = f"out/lothal_look/{sys.argv[1].split(',')[0]}.png"; S.save(o); print(o)
P
fi
