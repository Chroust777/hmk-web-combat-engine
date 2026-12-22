# Encyklopedie · Obory a projekty · v94.424

Výchozí FULL v94.423. Doplněny výrobní časy, zdroje, rozsahy a podmínky, které lze použít bez otevření herního formuláře. Tištěné tabulky byly kontrolovány proti stranám HMK 1.2.

| Strana | Zdroj aplikace | Rozsah |
|---|---|---|
| 66 | `hmk-skill-crafts-600.js` | Všechny čtyři nápoje, čas práce a zrání, kontrola hranic d2/d6/d10, cenový bonus vína. Všech 14 výrobků Ceramics, náklady, hmotnost, cena a přesný čas. |
| 73 a 91 | `hmk-skill-timed-work-591.js` | Všech 10 sklářských a 20 truhlářských položek, hmotnost, cena a výpočet nákladů a trvání. |
| 78 | `hmk-fletching-work.js` | Devět zámků a mechanismů, cena, čas a Metalcraft. |
| 80 | `hmk-skill-timed-work-591.js` | Mletí za rok, základ pro 20 domácností a doložený čas pečení chleba. |
| 84 | `hmk-shipwright.js` | Deset plavidel, délky, pracovní měsíce a náklady, základní výjimky pro zahraniční styl. |
| 83, 132 | `hmk-skill-timed-work-591.js` | Čtyři základní doby Writing. |
| 268 | `craft-workshop-p121.js`, `hmk-alchemy-preparation.js` | Hraniční Wealth pro všech pět stupňů soukromé dílny, Neutral a dva zkušební posuny Znamení. |

**Oprava v `app.js`, `decorateTimedSkillProject591`.** Náhled říkal, že potvrzení nezaplatí materiál. Ve skutečnosti zahájení volá `payProjectMaterial` a materiál účtuje. U placených zakázek náhled tuto informaci nyní uvádí výslovně. Pravidlová cena, termín a evidence jsou stejné.

**Chromium:** Široké tabulky jsou na mobilu posuvné uvnitř stránky a názvy v prvním sloupci zůstávají čitelné. Prošlo 52 odkazů na šířkách 1510, 390 a 320 px. Ve stejné izolované kampani byla před opravou a po ní založena sklářská láhev za 2,5 d se splatností za 1 440 minut. Ověřen náhled, uložení po reload a zrušení s vratkou 2,5 d. Otevření a zrušení proběhlo tlačítky v produkčním deníku.

**Strojově:** 188 porovnání, výsledky a reprodukce v `tools/audit-ency-94424/`. Zůstává otevřena úplná nová revize detailních přechodů všech oborů, receptur, nástrojů a výroby až po předání hotového předmětu. Test náhledu začíná a končí v deníku s ověřením kalendářního termínu v uloženém záznamu. Zkouška nezahrnovala synchronizaci s nasazenou kampaní.
