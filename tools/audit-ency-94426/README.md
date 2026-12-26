# Reprodukce auditu v94.426

V kořeni FULL použij Node a Python s Playwrightem. Proměnná CHROMIUM ukazuje na spustitelný Chromium. QA_SCREENS nastav na složku pro nové screenshoty.

```sh
export CHROMIUM=/path/to/chromium
export QA_SCREENS=/tmp/hmk-qa-94426
audit=tools/audit-ency-94426
node "$audit/catalog.mjs"
node "$audit/swimming.mjs"
node tools/test_printed_outfits_all_521.cjs
python "$audit/climbing.py" .
python "$audit/projects.py" .
python "$audit/suits.py" .
QA_AGILITY=5 python "$audit/travel.py" .
QA_AGILITY=21 python "$audit/travel.py" .
QA_AGILITY=91 python "$audit/travel.py" .
QA_AGILITY=95 python "$audit/travel.py" .
python "$audit/book.py" .
QA_ANCHOR=plavani python tools/audit-ency-94424/audit-ui.py . after
```

Porovnání v94.425 spusť s `QA_BUNDLE` ukazujícím na nezměněný bundle z referenčního FULL a `QA_AGILITY=91`. Při tomto průchodu se ověřuje původní absence přímého tlačítka. `evidence` obsahuje testovací výstupy a screenshoty. Data jsou z testovací postavy a kampaně.
