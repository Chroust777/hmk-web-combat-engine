# HMK Keeper’s Ledger · Atlas · mobilní vykreslování přehledu · v94.356

Patch patří na v94.355. Nahlášený snímek zachycuje hlavní mapu I4–L7 při 11 % se zakrytými a odkrytými plochami. V této poloze zůstává mezi mapou a okolním panelem viditelný hnědý okraj. Na fyzickém telefonu během posunu vypadávaly části legendy, nástrojů a dekorace.

## Co se upravilo

- Hlavní mapa měla ještě ve v94.355 vlastní režim s 3D transformací, trvale vynucenou vrstvou `will-change` a blokací dotykového posunu stránky i přes hnědý okraj. Hlavní mapa a detaily nyní používají stejné omezení vykreslování na výřez, 2D posun a nativní svislý scroll z okraje. Dotyky na mapě dál slouží k práci s mapou.
- Na menší dotykové obrazovce se stávající obrázek pozadí Atlasu posouvá se stránkou a má pevnou velikost podle malé výšky okna. Pozadí používá původní motiv bez filtru. Legenda se kreslí jako běžný obrázek bez násobení s pozadím. Výřez používá stabilní výšku vůči ovládacím lištám prohlížeče.
- Stejný rozměr výřezu nevyvolá opakovaný přepočet mapy. Při opuštění výřezu se nepřepisuje viditelnost už skrytého kurzoru štětce. Původní mapy, PDF, legendy a formát uložených dat jsou stejné.

## Ověření

- Lokální Chromium v izolované relaci, dotyková emulace 393 × 860 při DPR 2,625, hlavní mapa při 11 %. Ve v94.355 tah z hnědého okraje neposunul stránku. Ve v94.356 prošlo pět cyklů dotykového posunu v obou směrech. Atlas při tom nezměnil DOM, nepřemístil mapu a nevyžádal další síťové zdroje. Snímky mapy, nástrojů a legendy po návratu byly shodné. Shodné byly i snímky celé viditelné stránky včetně pozadí při návratu a při opakovaném zastavení na stejné nižší pozici.
- V hlavní mapě byly současně ověřené tři body. Odkrytý bod měl alfa 0, zahalený 255 a hnědý okraj 0. Zkouška zahrnovala změnu výšky okna, otevření K5 dotykem, návrat, obnovení stránky a porovnání uložených dat. Regrese zahrnula synchronizaci mlhy mezi sektory, Zpět a Znovu a rozdíly v náhledu GM a hráče.
- U všech deseti detailů prošel z rozbaleného patche posun stránky z hnědého okraje bez změny mapových pláten a s kontrolou snímků legendy a nástrojů po návratu. Prošlo opakované otevření všech sektorů, uložení značky s časovou poznámkou, Zpět a Znovu i obnova uloženého stavu. Na desktopu prošlo kolečko na okraji a nad mapou u K5 a K6.
- Blikání a výpadky jednotlivých částí obrazovky z uživatelova snímku se v emulaci nepodařilo přímo reprodukovat. Výsledek na fyzickém telefonu zůstává neověřený.
