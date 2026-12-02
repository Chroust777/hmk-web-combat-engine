# HMK Atlas v94.338 – L5 a sjednocení legend

Výchozí stav: v94.337. Uživatel uvedl L4, ale dodaný L5.pdf je podle titulku Tontury Lake (North) L5. Přidán L5, L4 zachován.

- Originální L5.pdf beze změny v `assets/atlas/l5-detail-map.pdf`. Sektor L5 leží pod L4 a vpravo od K5. Registrován ve společném Atlasu, včetně nástrojů a validace.
- Rámeček mapy L5 je v souřadnicích PDF posunut o +9 pt oproti K5 (351,25 vs 342,25 pt). Výřez L5 posunut o +9 pt, rozměry a kalibrace převzaty ze zavedeného K5; starší souřadnice nedotčeny. Jde o sektorovou, nikoli geodetickou registraci.
- K4, K6, L4 a L5 mají samostatné legendy vyřezané při 300 DPI bez svislého černého titulku Atlas Hârnica. Zachovány původní vysvětlivky konkrétní mapy, grafické měřítko a copyright. K5 legenda bitově nezměněna. Rozměry legend K4 872×2999, K6/L4 949×2999, L5 980×2999 px. Verze URL legend změněna kvůli cache.
- PASS: syntaxe čtyř JS souborů; 125 převodů souřadnic, hranice, kalibrace v kódu, testy tras, navigace pěti detailů a migrace/validace v `tools/test-atlas-94338.mjs`. Vizuální porovnání legend s K5, lokální render PDF L5 a kontrola rámečku; bitová shoda L5 s originálem a legendy K5 s původním archivem. Produkční bundle reprodukovatelně aktualizován skriptem `tools/build-atlas-94338.py`.
- Živý prohlížečový test v tomto patchi neproveden; předchozí pokusy o lokální prohlížeč byly blokované ERR_BLOCKED_BY_ADMINISTRATOR. PDF.js, živé interakce, synchronizace mlhy a zápisy v produkci nejsou potvrzeny. Bez nasazení. Ostatní moduly a audit Alchymie beze změny.

Instalace: rozdílový patch na v94.337, přepsat soubory v kořeni, nic nemazat, po publikaci Ctrl+F5. Zálohovat kampaň. Při veřejném hostování mapových PDF zkontrolovat oprávnění k publikaci.
