# Živá regrese generátoru dle rysů · v94.429

Spouštějte z kořene FULL. Test používá Python s Playwrightem a PyMuPDF, Node.js, Chromium a projektové PDF karet. Každý průchod má vlastní lokální uložení a skutečný formulář z produkčního sestavení. Kostky generuje průvodce.

```sh
export CHROMIUM=/usr/bin/chromium
export QA_NPC_PDF=/absolutni/cesta/Azadmere_NPC_karty.pdf
export QA_SCREENS=/tmp/hmk-generator-94429
export PYTHONDONTWRITEBYTECODE=1
for mode in description card
do
  for npc in hazmadul nodra khazar fadrini elda darek falen morrin child dragon
  do
    python tools/audit-generator-94429/generator_browser.py . "$mode" "$npc" || exit
  done
done
for test in cancel empty checkbox random override manual
do
  python tools/audit-generator-94429/generator_browser.py . checks "$test" || exit
done
```

Varianta `card hazmadul-mobile` běží na šířce 390 px. Varianta `card` přidá dostupné checkboxy a volby z karty. Pro reprodukci původních výsledků použijte `before` a proměnnou `QA_BUNDLE` s cestou na `hmk-app.bundle.js` z FULL v94.428. Průchod `before elda` uloží lokální vzorek staršího uložení do `QA_SCREENS`. Následující `legacy previous` bez `QA_BUNDLE` ověří jeho otevření a stejný obsah po obnovení. Evidenci ve složce `evidence` tvoří záznamy průchodů a snímek.
