#!/bin/bash
# Robi obrót karty, scenę główną i film: 3 języki x 2 formaty
P=${ROBOCZY:-/tmp}; G="$(cd "$(dirname "$0")/.." && pwd)/3d/gotowe"; F="$(cd "$(dirname "$0")/.." && pwd)/film"
bash $P/podglad.sh .8 14 $G obrot | grep -v CUEW
bash $P/podglad.sh .85 32 $G hero | grep -v CUEW; bash $P/podglad.sh 1.15 32 $G hero_m | grep -v CUEW
mkdir -p $F/gotowe; cd $F
for f in wide tall; do
  for l in en pl lv; do node render.js $l $f $F/gotowe/pensapay-$l-$f.mp4 & done; wait
done
ls -l $F/gotowe | awk '{print $5,$9}'
