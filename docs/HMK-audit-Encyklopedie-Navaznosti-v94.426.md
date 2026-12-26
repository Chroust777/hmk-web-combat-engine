# Audit Encyklopedie a herních návazností v94.426

Výchozí aplikací je Library FULL v94.425 se SHA-256 `7ae802a0458c8e52781288405b9e4a94a544c794f9245c4572d1e0c6f3343d94`. Pravidlovým zdrojem je tištěné číslování přiloženého HMK 1.2 se SHA-256 `598c8eeb76251abc9707c81f82b490a7ce7950b630e24dd4156378969f8a99ca`. Prohlížeč Chromium 131 běžel nad lokální kopií aplikace v izolovaných uloženích. Pomocný vstup v testech kalendáře pouze otevírá kartu Přehled a čas. Počasí, interval, kostky, potvrzení, předání, posun času i zápisy probíhají původními ovládacími prvky.

| Oblast | HMK | Zdroj hodnot a prokázaný rozsah | Stav |
|---|---|---|---|
| Lezení | 67 | Tištěná stránka ověřena vizuálně. `hmk-skill-secondary-routines.js`, `hmk-climbing-fall-sequence.js`, `hskClimbingContext` a zápis únavy v `app.js`. V prohlížeči uložen výsledek osazení 30 ft skob po 10 min, +4 SV od skob a +2 SV od lana v následném Climbing SV. Endurance d10 1 proti TN 7 snížil PF 5 na přírůstek 0. Po obnově zachovány oba zápisy. | PASS |
| Swimming | 86, 176 | `hmk-skill-environment-consequences.js`. Nezávislé porovnání 20 buněk větru, 11 řádků vzdálenosti, hranic záporného SV, EML −1/0 a pomalého plavání v minutách 59/60. Obraz strany 86 ověřen. | PASS strojově |
| Komplety | 113–118 | Vizuální porovnání 12 souhrnů s PDF. Přiřazení 113 součástí přes `reconcileSuitArticles` a `resolveSuitCatalogParts`. V Chromium všech 12 kompletů načteno a převzato jako 113 jednotlivých kusů, odkaz součásti otevřel Cloth Vest. V oddělené relaci oblečeno všech 17 kusů Plate & Mail, ověřeno ENC 40 a uložení po obnově. Regrese výběru všech 12 sestav prošla také strojově. | PASS |
| Výrobní data | 73, 76, 80, 86, 91 | Vizuální porovnání tištěných tabulek a 78 řádků v `hmk-skill-timed-work-591.js` a `hmk-skill-crafts-600.js`. U 30 řádků zkontrolovány hmotnost, cena, odvozený čas a materiál, u 48 řádků čas a materiál. Scythe má v tisku 30 dní. Dekorovaný koberec dvojnásobek základních 60 h. | PASS strojově |
| Výrobní předání | 61, 73, 91 | Dvě živé zakázky od založení přes zápis výdaje, splatný SV a předání až po inventář po obnově. Vial 4 oz má 960 min práce, 1,666667 d ve finanční evidenci a 0,25 lb. Barrel 10 gal má 2400 min, 1 d a 30 lb. Po obnovení žádný nový přístup k už předanému výrobku. | PASS |
| Pochod a nehoda | 145, 148, 167–170 | Potvrzené denní počasí → 30minutové okno → Survival CF → Accident d10 (5) → potvrzení 15. minuty nehody → uložení celého intervalu → zdravotní následky. Clock se pohnul jednou z minuty 480 na 510. Skutečná minuta nehody byla 495, pohyb 15 min, zápis následku v minutě 510. Hazard d10 zůstal uzamčený. Agility S/CS bez rány, F s ranou S3 Blunt a CF s ranou G4 Blunt. Ověřen Shock d100, jedna evidovaná událost a původní rána po obnově. U scénáře F ověřen také Injury Morale se zobrazeným Initiative ML a následné zahájení hojení bez ošetření. | PASS |
| Encyklopedie | 67, 73, 76, 80, 86, 91, 113–116, 148 | 61 odkazů ověřeno při každé ze tří šířek 1510, 390 a 320 px. Zahrnuty kotvy, aktivní stav, fokus a hranice šířky stránky. Při šířce 390 px zvlášť ověřeno otevření tabulek kompletů, plavání a sklářství. Výstroj a výrobní data se vykreslují z ověřených JS tabulek. | PASS |

## Úprava průchodu po nehodě

Ve v94.425 po uložení skutečné rány a Shock nabídl formulář Skill Tests návrat do Cestování. Ve v94.426 po uložení zdravotního následku přibyl zvýrazněný přímý vstup do zdravotní karty zasažené osoby přes existující `openHealthPatient952`. Výsledek bez újmy nabídne návrat do Cestování. Týž pomocný vstup u zvířecího zdravotního profilu směruje na stávající zdravotní kartu zvířete. Tato nová zvířecí větev je zatím živě neověřená. Chybová hláška při nezpůsobilosti k pochodu nyní pojmenovává Zdraví & Expozici.

## Zbývající rozsah

- NEOVĚŘENO živě. Hraniční Falling Sequence, záchrana v Swimming, další specializované Skill Checky a živá matice ostatních kompletů při vrstvení a výpočtu AV všech lokací.
- NEOVĚŘENO živě. Dokončení Brewing do použitelné várky, Fletching s hroty, dílenské modifikace a předání výstupu do dalších řetězců. Doložená lahvička a soudek byly ověřeny po hranici inventáře.
- NEOVĚŘENO v tomto průchodu. Nehoda se zvířetem, Equipment Hazard a Complication, varianty Extended Shock a Coma, další cykly hojení i zápis do GitHub cloudu.

Skripty a důkazy jsou v [audit-ency-94426](../tools/audit-ency-94426/README.md). O kontrolu nové verze prostřednictvím skutečného nasazení se tento lokální průchod neopírá.
