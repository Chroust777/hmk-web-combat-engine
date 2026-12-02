# HMK Atlas v94.337 – sektor L4

Výchozí stav: patch v94.336 s již doplněnými K4, K5 a K6.

## Implementace
- L4 na hlavní mapě I4–L7 (sloupec L, řádek 4, vpravo od K4) otevírá nový detail. K4, K5 a K6 zůstávají beze změny; ostatních 12 sektorů nadále používá původní režim bez detailu.
- `assets/atlas/l4-detail-map.pdf` je bitově totožný dodaný `L4.pdf`. Atlas používá stejný renderovací postup jako u K4/K5/K6: originální vektorové PDF, stejný viewportový výřez a stejné měřítko. Legenda L4 je samostatný WebP 670 × 1590 px, vytažený z dodaného PDF bez zásahu do samotné mapy.
- Registr podporovaných detailů, validace kampaně, navigace, kamery, měření, mapové objekty, značky, historie družiny a mlha rozšířeny o L4. Dosavadní chování K4/K5/K6 zůstalo zachováno; pouze se přidal čtvrtý detailní sektor.
- Mlha: tahy z přehledu se promítají do všech zasažených detailů; tah z detailu je omezen na vlastní sektor. Přehled může současně evidovat `baseDetailSectors` pro K4, K5, K6 i L4. Starší snapshoty s `baseK5Only` zůstávají migrovatelné.
- Produkční bundle i zdrojový vstup aplikace byly zvýšeny na v94.337. Ostatní herní moduly nebyly měněny.

## Ověření a omezení
- PASS: syntaxe `app.js`, `hmk-app.bundle.js` a obou Atlas modulů; 100 obousměrných převodů souřadnic; společné hranice K4/K5, K5/K6 a K4/L4; kalibrace 20 km; výpočet trasy; 16 sektorů se čtyřmi aktivními detaily; migrace starých dat; validace značek K4/K5/K6/L4; odmítnutí neplatných souřadnic a duplicitního pořadí tahů. Test `tools/test-atlas-94337.mjs`.
- PASS: integrita assetů – původní `L4.pdf` je zkopírováno beze změny, původní K4/K5/K6 assety zůstaly beze změny. Vizuálně zkontrolována zdrojová stránka a legenda L4.
- NEOVĚŘENO ŽIVĚ: prohlížečový scénář `tools/test-atlas-94337.py` v tomto prostředí znovu končí blokací `ERR_BLOCKED_BY_ADMINISTRATOR` při otevření lokální testovací stránky. Nelze proto potvrdit živý start produkční aplikace, skutečné vykreslení PDF.js, živou interakci ani zápisy v běžícím browseru. Testovací skript s dvojníkem PDF.js je přiložen, ale jeho průchod v tomto prostředí nebyl dokončen. Cloud ani GitHub Pages nebyly testovány.
- Audit Alchymie zůstává nadále pozastaven, nikoli uzavřen.

## Instalace
ZIP je rozdílový patch navazující na v94.336. Rozbalit do kořene repozitáře, nahradit odpovídající soubory, přidat `l4-detail-map.pdf` a `l4-detail-legend.webp`. Nic nemazat. Po publikování Ctrl+F5. Před nasazením zálohovat kampaň a na testovací kopii ověřit K4, K5, K6, L4, mlhu a ukládání značek.
