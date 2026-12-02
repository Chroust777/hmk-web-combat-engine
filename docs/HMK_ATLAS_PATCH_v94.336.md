# HMK Atlas v94.336 – sektor K6

Výchozí stav: patch v94.335 s již doplněným K4.

## Implementace
- K6 na hlavní mapě I4–L7 (sloupec K, řádek 6, přímo pod K5) otevírá nový detail. K4 a K5 zůstávají beze změny; ostatních 13 sektorů nadále používá původní režim bez detailu.
- `assets/atlas/k6-detail-map.pdf` je bitově totožný dodaný `K6.pdf`. Atlas používá stejný renderovací postup jako u K4/K5: originální vektorové PDF, stejný viewportový výřez a stejné měřítko. Legenda K6 je samostatný WebP 670 × 1590 px, vytažený z dodaného PDF bez zásahu do samotné mapy.
- Registr podporovaných detailů, validace kampaně, navigace, kamery, měření, mapové objekty, značky, historie družiny a mlha rozšířeny o K6. Pořadí a chování K4/K5 zůstalo zachováno; pouze se přidal třetí detailní sektor.
- Mlha: tahy z přehledu se promítají do všech zasažených detailů; tah z detailu je omezen na vlastní sektor. Přehled může současně evidovat `baseDetailSectors` pro K4, K5 i K6. Starší snapshoty s `baseK5Only` zůstávají migrovatelné.
- Produkční bundle i zdrojový vstup aplikace byly zvýšeny na v94.336. Ostatní herní moduly nebyly měněny.

## Ověření a omezení
- PASS: syntaxe `app.js`, `hmk-app.bundle.js` a obou Atlas modulů; 75 obousměrných převodů souřadnic; společné hranice K4/K5 a K5/K6; kalibrace 20 km; výpočet trasy; 16 sektorů se třemi aktivními detaily; migrace starých dat; validace značek K4/K5/K6; odmítnutí neplatných souřadnic a duplicitního pořadí tahů. Test `tools/test-atlas-94336.mjs`.
- PASS: integrita assetů – původní `K6.pdf` je zkopírováno beze změny, původní K4/K5 assety zůstaly beze změny. Vizuálně zkontrolována zdrojová stránka a legenda K6.
- NEOVĚŘENO ŽIVĚ: prohlížečový scénář `tools/test-atlas-94336.py` znovu skončil blokací `ERR_BLOCKED_BY_ADMINISTRATOR` při otevření lokální testovací stránky. Nelze proto potvrdit živý start produkční aplikace, skutečné vykreslení PDF.js, živou interakci ani zápisy v běžícím browseru. Testovací skript s dvojníkem PDF.js je přiložen, ale jeho průchod v tomto prostředí nebyl dokončen. Cloud ani GitHub Pages nebyly testovány.
- Audit Alchymie zůstává nadále pozastaven, nikoli uzavřen.

## Instalace
ZIP je rozdílový patch navazující na v94.335. Rozbalit do kořene repozitáře, nahradit odpovídající soubory, přidat `k6-detail-map.pdf` a `k6-detail-legend.webp`. Nic nemazat. Po publikování Ctrl+F5. Před nasazením zálohovat kampaň a na testovací kopii ověřit K4, K5, K6, mlhu a ukládání značek.
