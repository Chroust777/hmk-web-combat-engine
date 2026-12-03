# HMK Keeper’s Ledger · Atlas · posouvání stránky kolem mapy · v94.355

Patch se aplikuje na v94.354. Týká se situace, kdy je v detailním sektoru kolem celé oddálené mapy vidět hnědý okraj a uživatel svisle posouvá stránku.

## Zjištění

- V lokálním Chromiu s mobilním dotykem zachytil Atlas tah z hnědého okraje a stránka zůstala stát. Reprodukce ve v94.343 prošla u K5 a K6, ve v94.344 u K5, K6, I6 a J6. Pravidla dotyku a posuvu v Atlasu byla v obou verzích stejná. Pozorované zachycení tahu tedy předcházelo v94.344.
- Ve v94.344 se u K5 a J6 při tomto tahu navíc vyměnila ostrá plátna PDF, ačkoli se poloha mapy nezměnila. Výkonnost a obraz při skutečné kompozici fyzického displeje mohou záviset na prohlížeči a zařízení. Popsané blikání panelů na fyzickém telefonu v tomto běhu nebylo možné přímo zaznamenat.

## Úprava

- Detailní Atlas předává svislý dotyk ze samotného okraje prohlížeči. Tah nebo gesto dvěma prsty zahájené přímo na mapě dál používá mapové ovládání. Na ploše mimo mapu funguje i běžné posouvání kolečkem myši. Kolečko nad mapou přibližuje.
- Vykreslení detailního mapového pole se omezí na jeho výřez. Detail používá 2D transformaci a na dotykových zařízeních se obrázek legendy kreslí bez režimu násobení s pozadím. Při tahu na hranici mapy se při stejné poloze nepřepočítává pohled.
- K testu se používají původní PDF a legendy. Trasy zůstávají součástí samostatného Atlasu. Uložená data map nepotřebují převod.

## Ověření v izolovaných lokálních relacích

- Deset z deseti sektorů ve skutečném enginu Chromium s emulací dotykového mobilu 393 × 852, DPR 3. Po oddálení na celou mapu posunul dotyk z hnědého okraje stránku o 95 CSS px. Atlas při tomto tahu explicitně nezachytil prst, neměnil transformaci mapy ani nevyměnil její PDF plátna.
- Tah z mapy nepohnul stránkou. Po pěti cyklech posunu stránky a návratu měly výřez i každý z obou panelů shodný snímek a panely měly shodnou polohu v dokumentu. U K5 a K6 prošlo dalších pět cyklů nahoru a dolů přímo dotykovým tahem z hnědého okraje, opět bez změny mapových pláten.
- U K5, K6, I6 a J6 prošly krátké a dlouhé tahy, přiblížení dvěma prsty a změna výšky okna. Dlouhé tahy zachovaly spojitý podklad i návaznost ostrého výřezu. U K5 a K6 na desktopu posouvalo kolečko nad okrajem stránku a nad mapou měnilo přiblížení.
- Rychlé otevření a opuštění všech sektorů, opětovné načtení K6 a I6 a uložení značky s časovou poznámkou v I6. Prošly zrušení editace, odstranění poznámky, Zpět, Znovu a obnovení stránky se zachováním uloženého stavu.
