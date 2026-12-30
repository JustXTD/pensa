# PensaPay: pliki źródłowe

Z tego folderu powstaje strona, która leży piętro wyżej.

## Zmiana tekstów
Teksty w trzech językach są w `tresc.mjs`, `tresc-wiecej.mjs`, `tresc-nowe.mjs`, `tresc-ai.mjs`, `tresc-konto.mjs` i `tresc-podstrony.mjs`, w kolejności: angielski, polski, łotewski. Po zmianie uruchom (potrzebny Node.js 18 lub nowszy):

    node build.mjs

Powstaną od nowa wszystkie 81 podstron. Nie poprawiaj plików HTML ręcznie, bo następne uruchomienie je nadpisze.

## Co gdzie jest
- `cennik.mjs`: ceny. Puste miejsce (`null`) pokazuje na stronie „Podamy przed startem”.
- `poradnik.mjs`: artykuły poradnika. Nowy artykuł dopisz na końcu listy.
- `build.mjs`: układ podstron i menu. Po wpisaniu domeny w `SITE` powstaną też mapa strony i oznaczenia języków dla Google.
- `nowe/style.css`, `nowe/app.js`: wygląd i animacje. Kopiują się na stronę przy każdym uruchomieniu.
- `3d/`: sceny 3D (Blender jako moduł Pythona, `pip install bpy`). Pojedyncze zdjęcie: `python sceny.py razem 0.8 48 gotowe`.
- `film/`: film z początku strony.
- `zdjecia*.py`: zamiana gotowych renderów na lekkie pliki webp.

Klatek animacji nie ma w repozytorium, bo zajmują ponad 1 GB. Gotowe filmy są w `../film`. Skrypty `.sh` w `3d/` i `film/` to zapis kolejnych kroków renderowania i mogą wymagać dopasowania do Twojego komputera.

Obsługa formularzy jest w `../worker` (Cloudflare Workers, bez PHP). Haseł nigdy nie wrzucaj do publicznego repozytorium: ustawia się je poleceniem `npx wrangler secret put`.
