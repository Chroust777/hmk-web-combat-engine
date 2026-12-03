# HMK Keeper’s Ledger v94.344 – živý audit Atlasu

Výchozí stav je veřejný commit v94.343 `7d5a09c9f373d558fbbbaf9f66b53673b40ed738`. Přiložený export ZIP se v pracovním prostoru nezpřístupnil, proto nebylo možné potvrdit jeho shodu s commitem. Projektová příručka se otevřela jako HMK v1.2 (436 stran).

## Opravy

- Atlas načítá PDF.js 4.10.38 a jeho worker ze stejného webu jako aplikaci. Soubory z balíčku `pdfjs-dist` odpovídají bajtově předchozí verzi na CDN. Licenční text je přiložen. Při odchodu z detailu se ruší i rozpracované načítání PDF.
- Formulář značky má opět volitelné **Časové poznámky**. Datum a čas jsou ručně zadaný herní údaj. Novou i upravenou poznámku potvrdí **Uložit značku**. Popisek značky zobrazuje data nových i dříve uložených poznámek. Při odmítnutém zápisu zůstane formulář vyplněný. Zápis používá stávající atlasové pole `events`.
- Originály deseti PDF, legendy, souřadnice uložených dat, kalibrace i rozsah 16 sektorů jsou převzaté z v94.343. Zpracování času poznámky probíhá uvnitř Atlasu.

## Živé ověření

- Chromium spustilo produkční vstup v94.344 v izolované kampani. I6, J4, J5, J6, K4, K5, K6, L4, L5 a L6 otevřely skutečné PDF a legendu a vrátily se na přehled. I4, I5, I7, J7, K7 a L7 zobrazily informaci o nedostupném detailu. Kontrola zahrnula vykreslení do 400 %, posun, oddálení, návrat na celou mapu, grafické měřítko a měření. Výřezy a legendy byly zkontrolovány vizuálně z prohlížeče.
- Porovnáno všech 13 společných hranic na vykreslených mapách podle řek, jezer, cest a terénu. Například na I6/J6 navazuje tok od Kômi Rapids a na L5/L6 Tontury Lake s přilehlou oblastí Ilmen Marsh. Některé původní listy mají na hraně menší posun kresby či odlišný rámeček. Společný sektorový převod je doložen. Přesná geodetická registrace tištěných listů zůstává nedoložená.
- Každý detail prošel značkou s datovanou poznámkou, založením a přesunutím družiny, záznamem poznámky k bodu pohybu, šesti typy mapových objektů, přepnutím vrstvy trasy a kroky Zpět a Znovu. V samostatném průchodu I6 prošlo zrušení změny poznámky, odebrání potvrzené poznámky, vrácení a opětovné provedení změny i načtení po obnově stránky.
- GM z každého detailu odkryl část sektoru a stejný výsledek se zobrazil na přehledu. Po přepnutí na hráče zůstala zachována maska a přesun družiny se neuložil. Na všech 13 hranicích překročil tah štětce hranici z hlavní mapy. Odhalení i opětovné zakrytí se promítlo do obou sousedních detailů. Detailové tahy se promítají na přehled ve vlastním sektoru. Na hranici I6/J6 prošlo i vrácení a opětovné provedení tahu, omezení detailového štětce na vlastní sektor, průhlednost GM a zachování masky při přepnutí na hráče.
- Cloudové ovládání z produkčního UI prošlo mezi dvěma oddělenými profily Chromium proti simulovanému GitHub Contents. Starší kampaň s původním záznamem K5, datem poznámky a příznakem `baseK5Only` se načetla, uložila nové údaje a přečetla na druhém profilu. Další změna datované poznámky byla přijata po aktualizaci. Vzdálený zápis na GitHubu vyžaduje samostatný soukromý testovací repozitář a zůstává otevřený.
- Původní výpočtová regrese v94.343 prošla 250 obousměrných převodů, hranice, kalibrace, navigaci a migraci. Živé výsledky jsou shrnuty též v průběžném harmonogramu.

## Instalace

Rozbalit rozdílový ZIP do kořene kopie v94.343. Odpovídající soubory přepsat a přidat složku `assets/atlas/pdfjs-4.10.38`. Po rozbalení proběhla i kontrola startu aplikace a načtení PDF z podadresáře odpovídajícího nasazení na Pages. Nasazení nebylo provedeno. Produkční bundle lze znovu sestavit pomocí `tools/build-atlas-94344.py` s původním bundle z v94.343.
