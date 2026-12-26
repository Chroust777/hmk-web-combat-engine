# Regrese volného popisu NPC · v94.430

Z kořene FULL. Pro výtah z projektového PDF je potřeba PyMuPDF. Pro živou kontrolu je potřeba Python s Playwrightem, Node.js a Chromium. Každý živý průchod používá samostatné místní uložení a stejné formuláře jako vydaná aplikace.

```sh
export QA_NPC_PDF=/absolutni/cesta/Azadmere_NPC_karty.pdf
export QA_CORPUS=/tmp/hmk-430-popisy.json
export QA_SCREENS=/tmp/hmk-430-qa
export CHROMIUM=/usr/bin/chromium
export PYTHONDONTWRITEBYTECODE=1
python tools/audit-generator-94430/read_cards.py "$QA_NPC_PDF" > "$QA_CORPUS"
node tools/audit-generator-94430/corpus.mjs "$QA_CORPUS"
for test in koru jurist dock ostler timberwright hideworker tentmaker lexigrapher taeldan dregald chapel reeve priest birth-and-looks wrong-birth child-by-birth spirit historical situational
do
  python tools/audit-generator-94430/expanded_browser.py . "$test" || exit
done
```

Dřívější vstupy generátoru pokrývá také `tools/audit-generator-94429/generator_browser.py`. Výsledky případů jsou ve složce `evidence`. Korpusový protokol uvádí výstup po stránkách a ověřuje vybrané očekávané údaje. Projektové PDF zůstává samostatným vstupem.
