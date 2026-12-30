# PensaPay: pliki źródłowe

Z tego folderu powstaje strona, która leży piętro wyżej.

## Zmiana tekstów
Teksty po angielsku, polsku i łotewsku są w plikach `tresc*.mjs`, w tej kolejności. Niemiecki, francuski, hiszpański i włoski leżą w `jezyki/`, po jednym pliku na język, pod tymi samymi kluczami. Po zmianie uruchom (potrzebny Node.js 18 lub nowszy):

    node build.mjs

Powstaną od nowa wszystkie 196 podstron (28 w każdym z 7 języków). Nie poprawiaj plików HTML ręcznie, bo następne uruchomienie je nadpisze.

## Co gdzie jest
- `jezyki/pliki.mjs`: lista dodatkowych języków i adresy ich podstron. Tu dopisuje się kolejny język.
- `logo/`: logo Pensa w dużej rozdzielczości (`logo/gotowe/`) i skrypt, który je składa.
- `media.py`: pakiet do pobrania ze strony dla mediów oraz logo w menu i w stopce.
- `cennik.mjs`: ceny. Puste miejsce (`null`) pokazuje na stronie „Podamy przed startem”.
- `poradnik.mjs`: artykuły poradnika. Nowy artykuł dopisz na końcu listy.
- `build.mjs`: układ podstron i menu. Po wpisaniu domeny w `SITE` powstaną też mapa strony i oznaczenia języków dla Google.
- `nowe/style.css`, `nowe/app.js`: wygląd i animacje. Kopiują się na stronę przy każdym uruchomieniu.
- `3d/`: sceny 3D (Blender jako moduł Pythona, `pip install bpy`). Pojedyncze zdjęcie: `python sceny.py razem 0.8 48 gotowe`.
- `film/`: film z początku strony.
- `zdjecia*.py`: zamiana gotowych renderów na lekkie pliki webp.

Klatek animacji nie ma w repozytorium, bo zajmują ponad 1 GB. Gotowe filmy są w `../film`. Skrypty `.sh` w `3d/` i `film/` to zapis kolejnych kroków renderowania i mogą wymagać dopasowania do Twojego komputera.

Obsługa formularzy jest w `../worker` (Cloudflare Workers, bez PHP). Haseł nigdy nie wrzucaj do publicznego repozytorium: ustawia się je poleceniem `npx wrangler secret put`.
