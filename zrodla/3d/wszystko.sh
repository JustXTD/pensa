#!/bin/bash
P=${ROBOCZY:-/tmp}; G="$(cd "$(dirname "$0")/.." && pwd)/3d/gotowe"
bash $P/podglad.sh .85 32 $G hero metal walizka studio monety wazon kartaA
bash $P/podglad.sh 1.15 32 $G hero_m metal_m walizka_m studio_m monety_m
bash $P/podglad.sh .8 14 $G obrot
