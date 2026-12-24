#!/bin/bash
# tools/khoon2_flash.sh: the flashback of part 2 (43.00-45.36 s, plates 1032-1088), made from part 1's own plates (out/khoon1_plates 300-321, the bite,
# then the ringed hand): slowed to a halt on the ring, drained of colour, darkened at the edges.
cd "$(dirname "$0")/.."; for i in $(seq 0 56); do s=$(awk -v i=$i 'BEGIN{k=i/56; print 300+int(21*(1-(1-k)^2.2)+.5)}'); printf 'out/khoon1_plates/p%05d.jpg out/khoon2_plates/p%05d.jpg\n' $s $((1032 + i)); done |
  xargs -P 4 -L 1 sh -c 'ffmpeg -y -v error -i "$0" -vf "eq=saturation=.50:contrast=1.14:brightness=-.02,colorbalance=bs=.06:bm=.03,vignette=PI/4.2" -q:v 2 "$1"'
