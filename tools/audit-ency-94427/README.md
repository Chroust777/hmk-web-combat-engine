# Reprodukce auditu v94.427

V kořeni FULL použij Node a Python s Playwrightem. CHROMIUM ukazuje na spustitelné Chromium. QA_SCREENS určuje složku pro nové screenshoty.

```sh
export CHROMIUM=/path/to/chromium
export QA_SCREENS=/tmp/hmk-qa-94427
export PYTHONDONTWRITEBYTECODE=1
audit=tools/audit-ency-94427
for scenario in animal shock extended equipment-CF equipment-F equipment-S equipment-CS complication-CF complication-F complication-S complication-CS; do
  python "$audit/hazards.py" . "$scenario"
done
for brew in ale mead wine spirits; do
  python "$audit/projects.py" . brewing "$brew"
done
for head in bodkin blunt broad; do
  python "$audit/projects.py" . fletching lightArrows "$head"
done
python "$audit/projects.py" . brewing ale none CF
python "$audit/projects.py" . fletching lightArrows broad CF
QA_ANCHOR=cestovni-vetve python tools/audit-ency-94424/audit-ui.py . after
node tools/test_93845_gm_equipment.mjs
node tools/test_93846_accident_tracking_complication.mjs
node tools/test_93753_coma_cause.mjs
node tools/audit-ency-94424/check-projects.mjs .
```

Doložené průchody, testovací hodnoty a screenshoty jsou v `evidence`. Čítač zaznamenává skutečné kliknutí na tlačítka. Pokrytí a pramenné strany popisuje [audit](../../docs/HMK-audit-Encyklopedie-Nasledky-v94.427.md).
