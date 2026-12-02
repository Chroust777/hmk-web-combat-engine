# HMK Atlas v94.335 – sektor K4

Výchozí archiv: hmk-web-combat-engine-main_02_12_2026.zip (v94.334).

## Implementace
- K4 na hlavní mapě I4–L7 (sloupec K, řádek 4, přímo nad K5) otevírá detail. Původní K5 i zbývajících 14 sektorů zůstávají dostupné podle původního režimu.
- `assets/atlas/k4-detail-map.pdf` je bitově totožný dodaný K4.pdf. Jedna stránka 1134 × 792 pt, bez rastrového podkladu; vykreslení stejným PDF.js 4.10.38, stejným viewportovým výřezem a měřítkem jako K5. Legenda je samostatný WebP 880 × 3001 px (300 DPI). K4 má stejnou polohu pole a stupnice jako K5; kvůli zachování zavedené registrace je použit stejný výřez jako u K5. Převod souřadnic je sektorový, nikoliv přesná geodetická registrace dvou map.
- Společný registr map, navigace, jednotlivé kamery a měření, mapové objekty, značky, historie družiny a validace kampaně rozšířeny o K4. Obě detailní mapy používají původní společné UI. Pokud je přehledová družina v připojeném sektoru, navigace otevře tento sektor a upřednostní jeho vlastní značku; jinak má při více samostatných značkách prioritu K5 před K4. Nevytváří duplicitní značky ani neslučuje historii.
- Mlha: tah z přehledu se promítá do zasažených detailů; tah z detailu je omezen na jeho sektor. Celoplošné operace z přehledu platí pro oba detaily, z detailu pro jeho sektor. Starší `baseK5Only` se při normalizaci převede na `baseDetailSectors: ['K5']`. K5 souřadnice, původní soubory a existující objekty zachovány. Změny kampaně se nadále ukládají původním adaptérem. Po prvním zápisu s K4 není starší aplikace kompatibilní s novým mapovým polem; před aktualizací zálohujte kampaň.
- Produkční bundle byl aktualizován izolovanou náhradou dvou Atlas modulů, tří volání validace a APP_VERSION; mimo tyto části zůstal původní esbuild výstup v94.334 nezměněn. Reprodukovatelný skript `tools/build-atlas-94335.py` přijímá původní bundle jako argument.

## Ověření a omezení
- PASS: syntaxe app.js, produkčního bundle a obou Atlas modulů, 50 obousměrných převodů souřadnic, společná hranice K4/K5, kalibrace 20 km, výpočet trasy, 16 sektorů se dvěma aktivními detaily, migrace starých dat, validace značek K4 a odmítnutí neplatných souřadnic/duplicitního pořadí tahů. Test `tools/test-atlas-94335.mjs`.
- PASS: integrita původního ZIPu, PDF K4 je bitově identické s nahraným, původní čtyři soubory map a legend jsou beze změny. Vizuálně zkontrolovány zdrojové stránky a legenda K4 lokálním rendererem.
- NEOVĚŘENO ŽIVĚ: Chromium odmítl načíst lokální testovací stránku (ERR_BLOCKED_BY_ADMINISTRATOR), CDNJS se nepodařilo připojit. Nelze potvrdit start produkční aplikace, reálné vykreslení PDF.js, živou interakci, zápisy a vykreslení synchronizované mlhy. Připravený scénář `tools/test-atlas-94335.py` využívá testovací dvojník PDF.js; jeho průchod nebyl dokončen. Cloud ani GitHub Pages nebyly testovány. Nenazývat tuto verzi plně živě ověřenou.
- Alchymie ani ostatní herní moduly nebyly měněny. Audit z v94.334 je pozastaven, ne uzavřen.

## Instalace
ZIP je rozdílový patch pro v94.334. Rozbalit do kořene repozitáře, nahradit odpovídající soubory, přidat K4 PDF a legendu. Nic nemazat. Po publikování Ctrl+F5. Před nasazením zálohovat kampaň a ověřit K4, K5, mlhu a uložení značek na testovací kopii. PDF je licencovaný mapový materiál; při veřejném hostování je dostupný ke stažení, ověřte oprávnění k publikaci.
