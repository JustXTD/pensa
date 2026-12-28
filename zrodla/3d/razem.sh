#!/bin/bash
# Scena "O nas": zdjęcia i zapętlona animacja (co druga klatka, resztę wylicza razem-film.sh; gotowe klatki pomija, więc można przerwać i wznowić)
cd "$(dirname "$0")"; S=${ROBOCZY:-/tmp}; B=${PYTHON:-python3}; L=$S/rz
$B sceny.py razem .8 48 gotowe > $L/z1.log 2>&1; $B sceny.py razem_m 1 40 gotowe > $L/z2.log 2>&1; echo ZDJECIA
half(){ $B sceny.py $1 $2 4 gotowe film:$(for i in $(seq $3 2 $4); do [ -f gotowe/ruch/$1/$(printf %03d $i).jpg ] || echo $i; done | paste -sd,) > $L/$1-$3.log 2>&1; }
half razem .667 0 94 & half razem .667 96 190 & wait; echo SZEROKI; half razem_m .7 0 94 & half razem_m .7 96 190 & wait; echo WYSOKI
