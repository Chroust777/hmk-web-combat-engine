# HMK Atlas v94.342 – J6

Výchozí stav: v94.341; rozdílový patch bez nasazení.

- Doplněn sektor J6 – Kaldor • Evael, mapa verze 2.0 (2026), pod J5 a vlevo od K6. Registr nyní obsahuje devět detailů. Dosavadní společné nástroje Atlasu a validace rozšířeny o J6; ostatní herní moduly beze změny.
- Originální J6.pdf zachováno bitově. Stránka 1224 × 792 pt, rámeček 341,36–1105,36 × 27,50–764,51 pt. Vlastní výřez x=341,6, y=27,5, w=763,5, h=763,5×4031/4172 pt respektuje skutečné rozměry mapy a poměr souřadnicové plochy. Registrace zůstává sektorová, nikoli geodetická.
- Stupnice J6 měří 141,663 pt na 5 lig (20 km). Pro J6 samostatná kalibrace 141,663×4172/763,5/20 px/km ve vieweru i kartografii. Dosavadní kalibrace starších sektorů nezměněna.
- Legenda J6 ve 300 DPI (935 × 3038 px), bez černého titulku; zachovány všechny původní symboly, měřítko, copyright a autoři. Náhled legendy a mapového výřezu vizuálně zkontrolován.
- PASS: syntaxe čtyř JS souborů, 225 obousměrných převodů souřadnic, společné hranice J5/J6 a J6/K6, kalibrace a trasy, navigační markup devíti detailů, validace značek a migrace starých snapshotů bez změny předchozích mapových dat. Test tools/test-atlas-94342.mjs. Produkční bundle reprodukovatelně aktualizován skriptem tools/build-atlas-94342.py.
- Živý prohlížečový průchod neopakován kvůli dřívějším blokacím ERR_BLOCKED_BY_ADMINISTRATOR. Skutečné vykreslení PDF.js, živé interakce, synchronizace mlhy a produkční zápisy nejsou ověřeny. Audit Alchymie zůstává pozastaven.

Instalace: na v94.341, rozbalit do kořene repozitáře, přepsat odpovídající soubory, nic nemazat, po publikaci Ctrl+F5. Zálohovat kampaň. Při veřejném hostování zkontrolovat oprávnění k publikaci PDF.
