#!/bin/bash
# tools/chakra_sheet.sh <name> "t,t,t,..." [cols] [pct]: stills of ad 169 in two Blenders, tiled with their times -> out/chakra_bl/<name>.jpg
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; n=$1; IFS=, read -ra T <<<"$2"; C=${3:-8}; P=${4:-28}; D=out/chakra_bl/sh_$n; rm -rf "$D"; mkdir -p "$D"; h=$(( (${#T[@]}+1)/2 )); j() { local IFS=,; echo "$*"; }
for s in "$(j "${T[@]:0:$h}")" "$(j "${T[@]:$h}")"; do [ -n "$s" ] && $B -b --factory-startup -P blender/chakra.py -- --stills=$s --pct=$P --spp=8 --out=$D 2>&1 | grep -E "Error|line [0-9]+, in|Traceback" & done; wait
python3 - "$D" "$C" "out/chakra_bl/$n.jpg" <<'P'
import sys,glob,os
from PIL import Image,ImageDraw
fs=sorted(glob.glob(sys.argv[1]+'/s_*.jpg')); c=int(sys.argv[2]); ims=[Image.open(f) for f in fs]; w,h=ims[0].size; S=Image.new('RGB',(w*c,h*-(-len(ims)//c)))
for i,(f,m) in enumerate(zip(fs,ims)): ImageDraw.Draw(m).text((6,6),os.path.basename(f)[2:-4],fill=(255,255,0)); S.paste(m,(i%c*w,i//c*h))
S.save(sys.argv[3],quality=88); print(S.size)
P
