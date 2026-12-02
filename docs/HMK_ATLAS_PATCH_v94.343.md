# HMK Atlas v94.343 – I6

Výchozí stav: v94.342; rozdílový patch bez nasazení.

- Doplněn sektor I6 – Chelna Gap (2017, verze 1.1), vlevo od J6. Registr nyní obsahuje deset detailních map. Společné nástroje, navigace a validace rozšířeny o I6; ostatní herní moduly a dřívější mapová geometrie beze změny.
- Originální I6.pdf zachováno bitově. Stránka 1224 × 792 pt, rám mapy x=342,25–1097,75, y=31,75–760,25 pt. Výřez je vystředěn vodorovně, šířka 728,5×4172/4031 pt, výška 728,5 pt; na obou stranách ořízne přibližně 0,76 pt pro zachování poměru existující souřadnicové plochy. Registrace zůstává sektorová, nikoli geodetická.
- Individuální kalibrace podle grafické stupnice I6: 141,211 pt na 5 lig (20 km), tedy 141,211×4031/728,5/20 px/km ve vieweru i kartografii. Dosavadní kalibrace beze změny.
- Legenda I6: WebP 959 × 3009 px (300 DPI), bez černého titulku; zachovány mapové symboly, stupnice, copyright, autor a verze. Výřez mapy i legenda vizuálně zkontrolovány lokálním PDF rendererem.
- PASS: syntaxe čtyř JS souborů, 250 obousměrných převodů souřadnic, společná souřadnicová hranice I6/J6, kalibrace a trasy, navigační markup deseti detailů, validace značek a migrace starých snapshotů bez změny předchozích dat. Test `tools/test-atlas-94343.mjs`. Produkční bundle reprodukovatelně aktualizován skriptem `tools/build-atlas-94343.py`; ověřena shoda výsledného souboru.
- Živý prohlížečový průchod neopakován kvůli dřívějším blokacím ERR_BLOCKED_BY_ADMINISTRATOR. Skutečné vykreslení PDF.js, živé interakce, synchronizace mlhy a produkční zápisy nejsou ověřeny. Alchymie zůstává pozastavena.

Instalace: na v94.342, rozbalit do kořene repozitáře, přepsat odpovídající soubory, nic nemazat, po publikaci Ctrl+F5. Zálohovat kampaň. Při veřejném hostování zkontrolovat oprávnění k publikaci PDF.
