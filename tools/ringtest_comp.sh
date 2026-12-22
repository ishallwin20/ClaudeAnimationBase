# Lays the flame pass over the plates, adds bloom, grain and sound -> out/ringtest/ring_to_lanka_test.mp4
cd "$(dirname "$0")/../out/ringtest" || exit 1
ffmpeg -v error -y -framerate 24 -start_number 0 -i plates/p%05d.jpg -framerate 24 -start_number 90 -i platesf/p%05d.jpg -i sfx.wav -filter_complex "
[0:v]scale=1080:1920:flags=lanczos,format=gbrp,setsar=1[a];
[1:v]scale=1080:1920:flags=lanczos,gblur=sigma=2.2,format=gbrp,setsar=1,tpad=start=90:start_mode=add:color=black:stop=-1:stop_mode=add,trim=end_frame=192,setpts=PTS-STARTPTS[f];
[a][f]blend=all_mode=screen:shortest=1,split=3[m][b1][b2];
[b1]scale=270:480,colorlevels=rimin=.55:gimin=.5:bimin=.5,gblur=sigma=9,scale=1080:1920:flags=bilinear,format=gbrp[g1];
[b2]scale=135:240,colorlevels=rimin=.6:gimin=.55:bimin=.55,gblur=sigma=14,scale=1080:1920:flags=bilinear,format=gbrp[g2];
[m][g1]blend=all_mode=screen:all_opacity=.35[x];[x][g2]blend=all_mode=screen:all_opacity=.22,vignette=PI/5.5,unsharp=5:5:.35,noise=alls=3:allf=t,format=yuv420p[v]" -map "[v]" -map 2:a -frames:v ${N:-192} -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 256k -movflags +faststart ${O:-ring_to_lanka_test.mp4}
