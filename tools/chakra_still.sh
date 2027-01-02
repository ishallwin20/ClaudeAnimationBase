#!/bin/bash
# tools/chakra_still.sh <name> [args]: a quick still of ad 169 -> out/vyuha_bl/st/<name>.jpg
cd "$(dirname "$0")/.."; n=$1; shift; /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P blender/chakra.py -- --stills=0 --pct=50 --out=out/vyuha_bl/st "$@" 2>&1 | grep -E "Error|error|line [0-9]|soldiers|Traceback|STILL"; mv out/vyuha_bl/st/s_00.00.jpg out/vyuha_bl/st/$n.jpg
