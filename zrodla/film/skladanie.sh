#!/bin/bash
# Po renderach 3D: animacje sekcji, pętla z kartami i film na początek strony
cd "$(dirname "$0")"; G=../3d/gotowe; mkdir -p petla
[ -f petla/karty-tall.png ] || { node petle.js wide petla/karty-wide.mp4; node petle.js tall petla/karty-tall.mp4; }
for k in wide tall; do ffmpeg -y -loglevel error -i petla/karty-$k.mp4 -frames:v 1 petla/karty-$k.png; done
for n in walizka studio monety; do for k in "" _m; do ffmpeg -y -loglevel error -framerate 30 -i $G/ruch/$n$k/%03d.jpg -vf "scale=in_range=pc:out_range=tv,noise=alls=3:allf=t,format=yuv420p" -c:v libx264 -preset slow -crf 19 -g 35 -keyint_min 35 -sc_threshold 0 -aq-mode 3 -movflags +faststart petla/$n$k.mp4; done; done; echo SEKCJE
# potem: bash poczatek.sh wide en pl lv; bash poczatek.sh tall en pl lv
