#!/bin/bash
# Puts "The Ramayan without a single person" together from its Blender plates (out/ro/full/<shot>/p*.jpg, shot 6's near flames in 6f).
#   tools/robj_comp.sh shots [1 2 ...]   one mp4 a shot: soft bloom, the text (tools/robj_text/*.html), a breath of grain against banding
#   tools/robj_comp.sh join              4-frame dissolves on the matched joins (6 and 12 frames where the shot runs on: the pearl, the ring), none 6 -> 7 (one continuous move, s7_bridge.py --pull), the end card, the sound -> out/robj_out/robj.mp4
set -f; cd "$(dirname "$0")/.." || exit 1; W=out/ro/comp; mkdir -p $W/txt out/robj_out; END=(7 6.5 6.5 6 6.5 8.5 8.5 9.5); X=0.1667; OV=(0 0 0.25 0 0.5 0 0 0)   # OV: shots 3 and 5 run on under the next one, so their joins dissolve while both still move
C="-colorspace bt709 -color_primaries bt709 -color_trc bt709"; Y="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
text() { for n in hook BALA AYODHYA ARANYA KISHKINDHA SUNDARA YUDDHA end; do [ -s $W/txt/$n.png ] || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --default-background-color=00000000 --window-size=1080,1920 --screenshot="$PWD/$W/txt/$n.png" "file://$PWD/tools/robj_text/$n.html" >/dev/null 2>&1; done; }
one() {   # n label:t0:t1 ...
  local n=$1 D=$(python3 -c "print(${END[$(($1-1))]}+${OV[$(($1-1))]})") in="-framerate 24 -i out/ro/full/$1/p%05d.jpg" pre="[0:v]scale=in_color_matrix=bt601:in_range=pc,format=gbrp,setsar=1" k=1 G fc last=v0
  if [ $n = 6 ]; then in="$in -framerate 24 -i out/ro/full/6f/p%05d.jpg"; pre="$pre[a];[1:v]gblur=sigma=1.8,format=gbrp,setsar=1[f];[a][f]blend=all_mode=screen"; k=2; fi
  if [ $n = 1 ]; then G="split[m][b];[b]curves=all='0/0 .78/0 1/1',gblur=sigma=30[g];[m][g]blend=all_mode=screen:all_opacity=0.45"; else G="split[m][b];[b]colorlevels=rimin=.55:gimin=.5:bimin=.5,gblur=sigma=18[g];[m][g]blend=all_mode=screen:all_opacity=0.5"; fi
  fc="$pre,$G,format=gbrp[v0]"
  for spec in "${@:2}"; do IFS=: read -r img a b <<< "$spec"; in="$in -loop 1 -framerate 24 -t 12 -i $W/txt/$img.png"; o=$(python3 -c "print($b-.35)"); if [ "$a" = 0 ]; then fd="fade=out:st=$o:d=0.35:alpha=1"; else fd="fade=in:st=$a:d=0.3:alpha=1,fade=out:st=$o:d=0.35:alpha=1"; fi
    fc="$fc;[$k:v]format=rgba,$fd[t$k];[$last][t$k]overlay=format=gbrp:shortest=1:enable='between(t,$a,$b)'[v$k]"; last=v$k; k=$((k+1)); done
  ffmpeg -y -loglevel error $in -filter_complex "$fc;[$last]noise=alls=3:allf=t,$Y[o]" -map "[o]" -t $D -r 24 -c:v libx264 -crf 9 -preset fast $C $W/s$n.mp4 && echo "s$n $(ffprobe -v error -count_frames -show_entries stream=nb_read_frames -of csv=p=0 $W/s$n.mp4)"
}
shot() { case $1 in 1) one 1 hook:0:2.55 BALA:5.3:6.8;; 2) one 2 AYODHYA:0.4:2.4;; 3) one 3 ARANYA:0.4:2.0;; 4) one 4;; 5) one 5 KISHKINDHA:0.4:2.4;; 6) one 6 SUNDARA:0.5:2.3;; 7) one 7 YUDDHA:1.5:3.3;; 8) one 8 end:6.8:9.4;; esac; }
if [ "$1" = shots ]; then text; shift; for n in ${@:-1 2 3 4 5 6 7 8}; do shot $n; done; fi
if [ "$1" = join ]; then
  fc=""; in=""; for i in 1 2 3 4 5 6 7 8; do in="$in -i $W/s$i.mp4"; if [ $i = 6 ]; then p=""; elif [ $i = 8 ]; then p="tpad=stop_mode=clone:stop_duration=0.4,"; elif [ ${OV[$((i-1))]} != 0 ]; then p=""; else p="tpad=stop_mode=clone:stop_duration=$X,"; fi; fc="$fc[$((i-1)):v]${p}settb=1/24,fps=24,format=yuv420p[c$i];"; done
  last=c1; t=7; for i in 2 3 4 5 6; do x=${OV[$((i-2))]}; [ $x = 0 ] && x=$X; fc="$fc[$last][c$i]xfade=duration=$x:offset=$t[j$i];"; last=j$i; t=$(python3 -c "print($t+${END[$((i-1))]})"); done
  # the card: the last 4.17 s of ad 160 (follow first, then the New Year sale; till 31 Dec 2026)
  fc="$fc[$last]trim=duration=$t,setpts=PTS-STARTPTS,settb=1/24[A];[c7][c8]xfade=duration=$X:offset=8.5,settb=1/24[B];[A][B]concat=n=2:v=1,settb=1/24,fps=24[f];[8:v]trim=start=58.5,setpts=PTS-STARTPTS,settb=1/24,fps=24,format=yuv420p[k];[f][k]xfade=duration=0.35:offset=58.9[v]"
  ffmpeg -y -loglevel error $in -i out/vira_out/vira.mp4 -i assets/robj_mix.wav -filter_complex "$fc" -map "[v]" -map 9:a -af "alimiter=limit=0.89:level=false" -t 63 -r 24 -c:v libx264 -crf 17 -maxrate 20M -bufsize 40M -preset slow $C -c:a aac -b:a 256k -ar 48000 -movflags +faststart out/robj_out/robj.mp4
  ffprobe -v error -count_frames -show_entries stream=codec_name,nb_read_frames,width,height:format=duration,size -of csv=p=0 out/robj_out/robj.mp4
fi
