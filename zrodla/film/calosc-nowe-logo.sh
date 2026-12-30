#!/bin/bash
# Po przeliczeniu kart (3d/nowe-logo.sh): pętle sekcji, zdjęcia na stronę i film na początek w podanych językach
cd "$(dirname "$0")"; F=../../film; t0=$SECONDS; say(){ echo "$1 $((SECONDS-t0))s"; }
rm -f petla/karty-*.mp4 petla/karty-*.png
(node petle.js wide petla/karty-wide.mp4) & (node petle.js tall petla/karty-tall.mp4) & wait; say KARTY
bash skladanie.sh; say SEKCJE
for n in walizka; do cp petla/$n.mp4 $F/$n.mp4; cp petla/${n}_m.mp4 $F/$n-m.mp4; done; cp petla/karty-wide.mp4 $F/metal.mp4; cp petla/karty-tall.mp4 $F/metal-m.mp4
(cd ../3d; bash krypto-film.sh _m; bash razem-film.sh ""; bash razem-film.sh _m); say PETLE
