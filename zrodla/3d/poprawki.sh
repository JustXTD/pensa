#!/bin/bash
# Przelicza klatki, w których przedmioty wisiały w kadrze przed upadkiem, i składa animacje sekcji
cd "$(dirname "$0")"; B=${PYTHON:-python3}; L=${ROBOCZY:-/tmp}/pr
sq(){ seq -s, 0 $1; }
go(){ t=$SECONDS; $B sceny.py "$@" > $L/pop-$1.log 2>&1; echo "$1 $((SECONDS-t))s $(grep -cE 'Traceback' $L/pop-$1.log)"; }
go walizka_m .75 4 gotowe film:$(sq 55); go walizka .667 4 gotowe film:$(sq 55); echo WALIZKI
go monety_m .9 4 gotowe film:$(sq 55); go studio_m .75 4 gotowe film:$(sq 57); bash ../film/skladanie.sh; echo KONIEC
