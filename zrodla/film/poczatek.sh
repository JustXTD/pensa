#!/bin/bash
# Film na początek strony, zapętlony bez cięcia. Użycie: poczatek.sh <wide|tall> <en|pl|lv>…
# Każda wersja w dwóch formatach: AV1 (ostrzejszy, 2560 px, dla urządzeń ze sprzętowym dekoderem) i H.264 (wszędzie)
cd "$(dirname "$0")"; mkdir -p petla; f=$1; shift
for l in "$@"; do (KIND=hero node render.js $l $f petla/$l-$f-surowy.mp4) & done; wait
F="[0:v]split[a][b];[a]trim=1.2:26.4,setpts=PTS-STARTPTS[body];[b]trim=0.6:1.2,setpts=PTS-STARTPTS[pre];[body][pre]xfade=transition=fade:duration=0.6:offset=24.6"
A="[0:a]asplit[c][d];[c]atrim=1.2:26.4,asetpts=PTS-STARTPTS[ab];[d]atrim=0.6:1.2,asetpts=PTS-STARTPTS[ap];[ab][ap]acrossfade=d=0.6[au]"
S=$([ $f = tall ] && echo 1080:1920 || echo 1920:1080); R=$([ $f = tall ] && echo 4500k || echo 7000k)
for l in "$@"; do
 ffmpeg -y -loglevel error -i petla/$l-$f-surowy.mp4 -filter_complex "$F,scale=$S:flags=lanczos,noise=alls=3:allf=t,format=yuv420p[v];$A" -map "[v]" -map "[au]" -c:v libx264 -preset slow -crf 20 -maxrate $R -bufsize 14000k -aq-mode 3 -c:a aac -b:a 160k -movflags +faststart petla/$l-$f.mp4
 ffmpeg -y -loglevel error -i petla/$l-$f-surowy.mp4 -filter_complex "$F,format=yuv420p10le[v];$A" -map "[v]" -map "[au]" -c:v libsvtav1 -preset 7 -crf 30 -svtav1-params film-grain=4 -c:a aac -b:a 160k -movflags +faststart petla/$l-$f-av1.mp4
 ffmpeg -y -loglevel error -i petla/$l-$f-av1.mp4 -frames:v 1 petla/$l-$f.png; done; echo KONIEC $f
