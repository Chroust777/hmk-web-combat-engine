# Encyklopedie a kontrola pravidlových hodnot · v94.431

Výchozí vydání je úplný archiv `HMK_Generator_NPC_Korpus_FULL_v94.430.zip`. SHA-256 výchozího ZIPu je `d5af22e1a24384244b9267f50c0f9d102681b1670e7938c93a06fc24c1d667c9`. Pravidlovým zdrojem je projektové PDF HârnMaster 1.2, SHA-256 `598c8eeb76251abc9707c81f82b490a7ce7950b630e24dd4156378969f8a99ca`. Čísla níže jsou tištěné stránky. Rozsah odpovídá cílenému auditu a regresi změněného rozhraní.

## Pravidla, zápis v aplikaci a ověření

| Oblast | HMK | Zdroj v aplikaci | Ověření a změna |
| --- | --- | --- | --- |
| Fishing | 70–71 | `hmk-fishing-catch-548.js`, `hmk-fishing-time-93910.js`, `hmk-fishing-cf-gear-538.js` | Z obrazů tabulek zkontrolovány rozsahy d100, TN, počet d10, strop hvězd, dvojnásobek hvězdní části, síť, hluboká/slaná voda, techniky a převody na lb. Doplněny tři referenční tabulky. Výpočet prošel zkouškami hranic a živým čtyřhodinovým rybolovem. |
| Jumping | 77, 160–161 | `hmk-jumping-distance.js`, `jumpingDistanceSource` a formulář v `app.js` | Doplněn vzorec, rozběh, společný pohyb, zlomkový svislý dosah a předřazený Stumble po CF. Živě ověřen běžný vodorovný i svislý skok. |
| Foraging a Tracking | 147 | `hmk-trekking-wilderness-tasks.js`, `hmk-tracking-awareness-537.js` | Srovnán obraz tištěných tabulek s 9 biotopy, 4 obdobími a d10 1–10 pro potravu/vodu i byliny, zejména rozdíl mezi nulou a žádným nálezem. Ověřeno osm modifikátorů Tracking, hranice Spoor, Awareness při SV 3–4 a výstup označující Bearing po CF. Doplněna tabulka úprav SV, příklad i dominující prostředí mokřadů. |
| Náhodné setkání a vzdálenost | 142, 150 | `hmk-trekking-routine.js`, `hmk-time-episodes.js`, `hmk-episode-travel-detail.js` | Ověřeny tištěné TN, noční frekvence v divočině, denní základ ve ft podle terénu, soumrak, tři měsíční podmínky a lesní Hearing d10. Doplněn popis minutové varianty GM používané aplikací. Stejná referenční šance na setkání za 4 h, v noční divočině za 8 h, dává v aplikaci minuty, světlo a počet setkání místo jediného výsledku d10. |
| Surprise | 150 | `hmk-episode-travel-detail.js`, `hmk-episode-encounter-gm-93902.js`, `hmk-episode-encounter-ui-93949.js`, `episodeEncounterGMFormReceipt93949` v `app.js` | Před změnou Encyklopedie odkazovala u remízy na obecný protihod. Náhled říkal při S/S i F/F pouze „Bez překvapení“ a stav se objevil až v zápisu. Encyklopedie nově popisuje vlastní pravidlo Surprise a náhled zobrazuje stejný stav jako zápis. Rozhodovací funkce a formát dokladů zůstaly zachovány. |

## Strojové kontroly

- [Aktuální kontrola](../tools/audit-ency-94431/evidence/check.json) obsahuje 2 052 porovnání a pět očekávaných odmítnutí vstupů. Zahrnuje kombinace výnosu Fishing, úplnou tabulku Foraging, úpravy Tracking, 480 kombinací vzdálenosti a 66 výsledků Surprise.
- Regrese dříve auditovaného [registru dovedností](../tools/audit-ency-94431/evidence/regression-skills.jsonl) měla 6 128 kontrol. Regrese [cestovních dat](../tools/audit-ency-94431/evidence/regression-travel.jsonl) měla 269 kontrol včetně 29 řádků rychlosti.
- Syntaktická kontrola proběhla pro změněný zdroj a sestavený browser bundle.

## Izolovaný Chromium 131

- [Encyklopedie](../tools/audit-ency-94431/evidence/encyclopedia.jsonl) prošla při šířkách 1510, 390 a 320 px. V každém rozlišení bylo proklikáno 63 odkazů obsahu, ověřen fokus, aktivní stav, mobilní rozbalování, kontrast a nulová změna dat kampaně. [Rybolov na mobilu](../tools/audit-ency-94431/evidence/rybolov-390.png).
- [Skill Checky](../tools/audit-ency-94431/evidence/skills.jsonl) byly vyhodnoceny skutečnými formuláři. Při Jumping SV 9 dal rozběh 10 ft vodorovný skok 16 ft. S výškou 6 ft byl svislý dosah 10,5 ft. Fishing nejdřív zablokoval hod bez odpracovaných minut. Po 240 minutách a potvrzeném SV 7, se sítí v hluboké vodě a čtyřmi úspěchy proti TN 5, zapsal 40 osobodnů, 240 lb ryb a 120 lb jedlých částí. Výsledky přetrvaly po obnovení.
- [Původní náhled](../tools/audit-ency-94431/evidence/baseline-encounter.txt) při shodě S/S neukazoval stav Aware.
- [Pochod a Surprise](../tools/audit-ency-94431/evidence/encounter.jsonl) byly dokončeny přes skutečný formulář pochodu, uložení společného intervalu a návazný formulář GM. V testu dostal generátor setkání předem dané hodnoty 99/70. Čas se posunul z minuty 480 do 510 právě jednou. Setkání v minutě 495 mělo v lese dohled 100 ft a Hearing 300 ft. Formulář vedl při potvrzování kostek červeným zvýrazněním. Při S/S ukázal [Aware](../tools/audit-ency-94431/evidence/surprise-aware.png), při F/F [Confused](../tools/audit-ency-94431/evidence/surprise-confused.png). Druhá větev byla uložena s výsledkem v zápisu, původní interval zůstal shodný a oba doklady prošly obnovením stránky. Nebyly hlášeny výjimky stránky.

## Větve pro další audit

Živě v této etapě není dokončen řetězec **Stalking → Tracking CF → Bearing → další pochod**, včetně výměny stopaře. Z tabulky Tracking byly ověřeny hodnoty a výstupy. Dále zbývá živě ověřit **Fishing CF → výbava nebo zranění**, **Jumping CF → Stumble** a zbývající specializované Skill Checky. Vzorec svislého dosahu se v aplikaci při SV pod nulou zastaví na výšce postavy, zatímco str. 77 uvádí výšku plus polovinu SV bez výslovného minima. Chování je ponecháno k vyjasnění výkladu. Combat a Fletching jsou odloženy podle dohodnutého rozsahu.

## Reprodukce a vydání

Z kořene FULL spusť `node tools/audit-ency-94431/check.mjs`. Pro Chromium se spouští `skills-browser.py` a `encounter-browser.py` z téže složky s argumentem cesty k aplikaci a proměnnou `CHROMIUM` nastavenou na lokální binárku. Oba testy hosting i kampaň izolují. Příklady pocházejí z testovací kampaně.

PATCH je určen pro výchozí FULL v94.430. Soubor `HMK-Encyklopedie-Skill-Checky-Cestovani-v94.431.sha256` uvádí kontrolní součty všech souborů přidaných nebo nahrazených patchem mimo samotný seznam. Porovnání množiny cest a SHA-256 každého souboru mezi overlay a novým FULL prošlo.
