#!/bin/bash
# Animacje 3D: obracające się karty, ruch w trzech scenach, kadry końcowe w wyższej rozdzielczości. Można przerwać i puścić ponownie (gotowe klatki pomija)
cd "$(dirname "$0")"; B=${PYTHON:-python3}; G=gotowe; L=${ROBOCZY:-/tmp}/pr
go(){ t=$SECONDS; $B sceny.py "$@" > $L/ruch-$1.log 2>&1; echo "$1 $((SECONDS-t))s $(grep -cE 'Traceback' $L/ruch-$1.log)"; }
go tlo .85 48 $G; go tlo_m 1.08 48 $G
go karta_g 1 8 $G film; go karta_n 1 8 $G film
for n in walizka studio monety; do go $n .667 4 $G film; done
for n in walizka studio monety; do go ${n}_m .75 4 $G film; done
for n in walizka studio monety; do go $n 1.07 40 $G; done
echo KONIEC
