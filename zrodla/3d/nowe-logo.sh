#!/bin/bash
# Po zmianie logo na kartach (tex/*.png): przelicza tylko miejsce z logo w gotowych zdjęciach i klatkach
cd "$(dirname "$0")"; B=${PYTHON:-python3}; L=${ROBOCZY:-/tmp}/nl; G=gotowe; mkdir -p $L
go(){ t=$SECONDS; LATKA=1 $B sceny.py "$@" > $L/$1-${5:-foto}.log 2>&1; echo "$1 ${5:-foto} $((SECONDS-t))s bledy:$(grep -c Traceback $L/$1-${5:-foto}.log)"; }
[ "$1" = klatki ] || { go metal .85 32 $G; go metal_m 1.15 32 $G; go hero .85 32 $G; go hero_m 1.15 32 $G; go walizka 1.07 40 $G; go walizka_m 1.15 32 $G; go krypto .8 48 $G; go krypto_m 1 48 $G; go razem .8 48 $G; go razem_m 1 40 $G
 rm -f $G/kartaA.png $G/kartaK.png; go kartaA .85 32 $G; go kartaK .75 48 $G; go krypto .667 4 $G film; go krypto_m .7 4 $G film; }
(go karta_g 1 8 $G film; go razem .667 4 $G film; go walizka_m .75 4 $G film) &
(go karta_n 1 8 $G film; go razem_m .7 4 $G film; go walizka .667 4 $G film) &
wait; echo KONIEC
