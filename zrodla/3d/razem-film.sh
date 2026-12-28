#!/bin/bash
# Składa scenę "O nas" w pętlę 60 kl./s z co drugiej klatki. Użycie: razem-film.sh "" albo _m
cd "$(dirname "$0")"; k=$1; o=../../film/razem$([ "$k" = _m ] && echo -m).mp4; D=$PWD/gotowe/ruch/razem$k; T=$(mktemp -d)
for c in 0 1 2 3; do (mkdir $T/$c; for i in $(seq 0 29); do ln -s "$D/$(printf %03d $((2*((c*24+i-3+96)%96)))).jpg" "$T/$c/$(printf %03d $i).jpg"; done
 ffmpeg -y -loglevel error -threads 1 -framerate 15 -i "$T/$c/%03d.jpg" -vf "scale=in_range=pc:out_range=tv,format=yuv420p,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:vsbmc=0,trim=start_frame=12:end_frame=108,setpts=PTS-STARTPTS" -c:v ffv1 "$T/$c.mkv") & done; wait
for c in 0 1 2 3; do echo "file $T/$c.mkv"; done > $T/l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $T/l.txt -vf "noise=alls=3:allf=t,format=yuv420p" -c:v libx264 -preset slow -crf 20 -maxrate 6000k -bufsize 12000k -aq-mode 3 -color_range tv -an -movflags +faststart "$o"; ls -la "$o"; ffprobe -v error -count_frames -show_entries stream=nb_read_frames,width,height,r_frame_rate -of csv=p=0 "$o"
