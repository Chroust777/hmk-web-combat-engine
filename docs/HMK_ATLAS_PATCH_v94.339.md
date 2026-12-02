# HMK Atlas v94.339 – J4

Výchozí stav: v94.338; rozdílový patch bez nasazení.

- Doplněn sektor J4 (vlevo od K4). Registr, navigace, validace, značky, trasy, měření, historie družiny a mlha využívají dosavadní společný kód Atlasu.
- Originální J4.pdf zachováno bitově beze změny. PDF má rozměr 1134 × 792 pt a rámeček mapy 342,25–1097,75 × 31,75–760,25 pt, shodně s K4. Použit zavedený výřez 340,3 / 31,1 / 750,8 / 725,4 pt a kalibrace K5. Registrace je sektorová, nikoli geodetická.
- Legenda J4 samostatně vyřezána ve 300 DPI (1001 × 3013 px), bez svislého černého titulku; výřez zahrnuje vysvětlivky, měřítko, copyright a oba autory. Ostatní PDF a legendy nedotčeny. Náhled byl vygenerován, jeho následné otevření selhalo na přenosové chybě; zdrojová stránka a souřadnice výřezu zkontrolovány.
- PASS: syntaxe čtyř JS souborů, 150 převodů souřadnic, hranice sousedních sektorů včetně J4/K4, kalibrace v kódu, výpočet tras, registr šesti detailů, validace značek J4 a migrace starších dat bez změny uložené mlhy K4. Test tools/test-atlas-94339.mjs. Produkční bundle reprodukovatelně aktualizován skriptem tools/build-atlas-94339.py.
- Živý prohlížečový test v tomto patchi neproveden; předchozí pokusy blokovány ERR_BLOCKED_BY_ADMINISTRATOR. Skutečné vykreslení PDF.js, živé interakce, synchronizace mlhy a produkční zápisy nejsou potvrzeny. Ostatní moduly a pozastavený audit Alchymie beze změny.

Instalace: na v94.338, rozbalit do kořene repozitáře, přepsat odpovídající soubory, nic nemazat, po publikaci Ctrl+F5. Zálohovat kampaň. Při veřejném hostování zkontrolovat oprávnění k publikaci mapového PDF.
