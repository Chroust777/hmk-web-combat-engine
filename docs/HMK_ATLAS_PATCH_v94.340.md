# HMK Atlas v94.340 – L6 (Haralen)

Výchozí stav: v94.339; rozdílový patch bez nasazení.

- Doplněn sektor L6 (vpravo od K6, pod L5). Registr, navigace, kamery, validace, značky, trasy, měření, historie družiny a mlha využívají dosavadní společný kód Atlasu.
- Originální L6.pdf zachováno bitově beze změny. PDF 1224 × 792 pt, rámeček 342,25–1097,75 × 29,05–757,55 pt. Výřez podle zavedené registrace K5 posunut o −2,7 pt svisle na 340,3 / 28,4 / 750,8 / 725,4 pt. Ostatní sektory a jejich souřadnice beze změny. Registrace sektorová, nikoli geodetická. Zachována společná kalibrace K5 (141,28 pt na 5 lig); grafická stupnice L6 měří 141,66 pt, rozdíl cca 0,27 %.
- Legenda L6 vyříznuta z PDF ve 300 DPI (959 × 3018 px), bez černého svislého titulku, včetně původních symbolů, měřítka, copyrightu a autora. Vizuálně zkontrolován náhled mapového výřezu i legendy. Předchozí mapové soubory nedotčeny.
- PASS: syntaxe čtyř JS souborů, 175 obousměrných převodů, společné hranice K6/L6 a L5/L6 i dosavadních sousedů, kalibrace v kódu a výpočty tras, navigační markup sedmi detailů, validace značek L6 a migrace snapshotů v94.339 bez změny dosavadních mapových dat. Test tools/test-atlas-94340.mjs. Produkční bundle reprodukovatelně aktualizován skriptem tools/build-atlas-94340.py.
- Živý prohlížečový průchod neopakován kvůli předchozím blokacím ERR_BLOCKED_BY_ADMINISTRATOR. Skutečné vykreslení PDF.js, živé interakce, synchronizace mlhy a produkční zápisy zůstávají neověřené. Ostatní herní moduly a pozastavený audit Alchymie beze změny.

Instalace: na v94.339, rozbalit do kořene repozitáře, přepsat odpovídající soubory, nic nemazat, po publikaci Ctrl+F5. Zálohovat kampaň. Při veřejném hostování zkontrolovat oprávnění k publikaci PDF.
