# HMK Atlas v94.341 – J5

Výchozí stav: v94.340; rozdílový patch bez nasazení.

- Doplněn sektor J5 (pod J4, vlevo od K5), registr osmi detailních map. Navigace, kamery, validace, značky, trasy, měření, historie družiny a mlha využívají dosavadní společný kód Atlasu.
- Originální J5.pdf zachováno bitově beze změny. PDF 1134 × 792 pt, rámeček 342,25–1097,75 × 31,75–760,25 pt shodný s J4/K4. Použit zavedený výřez 340,3 / 31,1 / 750,8 / 725,4 pt. Registrace sektorová, nikoli geodetická. Zachována společná kalibrace K5 (141,28 pt na 5 lig); grafická stupnice J5 měří 141,66 pt, rozdíl cca 0,27 %.
- Legenda J5 samostatně vyříznuta z PDF ve 300 DPI (911 × 3026 px), bez černého svislého titulku, se všemi původními symboly, měřítkem, copyrightem a autorem. Vizuálně zkontrolován náhled mapového výřezu i legendy. Předchozí mapy a legendy nedotčeny.
- PASS: syntaxe čtyř JS souborů, 200 obousměrných převodů, společné hranice J4/J5 a J5/K5 i dosavadních sousedů, kalibrace v kódu a výpočty tras, navigační markup osmi detailů, validace značek J5 a migrace snapshotů v94.340 bez změny dosavadních mapových dat. Test tools/test-atlas-94341.mjs. Produkční bundle reprodukovatelně aktualizován skriptem tools/build-atlas-94341.py.
- Živý prohlížečový průchod neopakován kvůli předchozím blokacím ERR_BLOCKED_BY_ADMINISTRATOR. Skutečné vykreslení PDF.js, živé interakce, synchronizace mlhy a produkční zápisy zůstávají neověřené. Ostatní herní moduly a pozastavený audit Alchymie beze změny.

Instalace: na v94.340, rozbalit do kořene repozitáře, přepsat odpovídající soubory, nic nemazat, po publikaci Ctrl+F5. Zálohovat kampaň. Při veřejném hostování zkontrolovat oprávnění k publikaci PDF.
