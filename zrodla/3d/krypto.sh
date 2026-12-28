#!/bin/bash
# Karta do krypto: zdjęcia i zapętlona animacja (gotowe klatki pomija, więc można przerwać i wznowić)
cd "$(dirname "$0")"; B=${PYTHON:-python3}; L=${ROBOCZY:-/tmp}/kr3
$B sceny.py krypto .8 48 gotowe > $L/z1.log 2>&1; $B sceny.py krypto_m 1 48 gotowe > $L/z2.log 2>&1; echo ZDJECIA
$B sceny.py krypto .667 4 gotowe film > $L/f1.log 2>&1; echo SZEROKI; $B sceny.py krypto_m .7 4 gotowe film > $L/f2.log 2>&1; echo WYSOKI
