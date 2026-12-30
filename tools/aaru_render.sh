#!/bin/bash
# aaru_render.sh: shots of blender/aaru.py, two Blenders at a time.   tools/aaru_render.sh stills phone,flat .05,.5,.95 | plates phone,flat | track flat,t1
cd "$(dirname "$0")/.."; export B=/Applications/Blender.app/Contents/MacOS/Blender m=$1 mid=${3:-.05,.5,.95}; mkdir -p out/aaru_bl out/aaru_plates
one() { s=$1; d=out/aaru_bl/$s; mkdir -p $d; case $m in
  stills) rm -f $d/s_*.jpg; o="--mid=$mid --pct=30 --spp=10 --out=$d";; plates) o="--render --pct=100 --spp=10";; track) o="--track";; esac
  $B -b --factory-startup -P blender/aaru.py -- --shot=$s $o >$d/log.txt 2>&1
  [ $m = stills ] && ffmpeg -y -v error $(ls $d/s_*.jpg | sed 's/^/-i /') -filter_complex hstack=$(ls $d/s_*.jpg | wc -l | tr -d ' ') out/aaru_bl/$s.jpg
  echo "$s $(grep -E 'BUILT|RENDER DONE|TRACK' $d/log.txt | tr '\n' ' ') $(grep -E 'Error|error:|line [0-9]+, in' $d/log.txt | grep -v 'eevee opt' | tail -3 | tr '\n' ' ')"; }
export -f one; echo "$2" | tr ',' '\n' | xargs -P ${JOBS:-2} -I{} bash -c 'one {}'
