# Důkazy a reprodukce · v94.417

Spouštět z kořene úplného archivu. Pro prohlížečové testy je potřeba Playwright pro Python a Chromium. Vlastní cestu k binárce zadává proměnná `CHROMIUM`. Počet paralelních prohlížečů řídí `QA_WORKERS`. Každý scénář má oddělené místní uložení. Doplněné vstupy jsou deterministické a scénáře pracují pouze s testovacími postavami.

```bash
python tools/audit-kuzhai-94417/extra.py . tools/audit-kuzhai-94417
python tools/audit-kuzhai-94417/prior-regression.py . tools/audit-kuzhai-94417
python tools/audit-kuzhai-94415/browser.py . final 1 4 5 6 16 24 28
python tools/audit-kuzhai-94415/generator.py .
node tools/audit-kuzhai-94417/matrix.mjs . tools/audit-kuzhai-94417/fixtures
node tools/audit-kuzhai-94415/rules.mjs .
sha256sum -c docs/HMK-audit-Kuzhai-navaznosti-v94.417.sha256
```

- `browser.jsonl` je nová prohlížečová sada. `prior-regression.jsonl`, `creation-regression.jsonl` a `generator.jsonl` zachycují samostatné regresní průchody.
- `before.jsonl` zachycuje doložené chyby v dřívějších bězích. Záznam `talentWithdraw` pochází z pracovního sestavení před opravou odebrání Talentu. Ostatní jsou z v94.416.
- `matrix.json` a `prior-matrix.json` jsou pravidlové výstupy. Jde o výpočet nad příslušnými rozsahy a kontexty, uložení a chování tlačítek ověřují prohlížečové scénáře.
- V prohlížeči se potlačuje načítání dekorativních písem, obrázků a médií a externích URL. Počty kliknutí jsou uvedené u každého případu; aktivace tlačítka pomocí DOM je použitá u smyčky všech 182 dvojic. Pro konkrétní scénář lze na konci příkazu přidat název, například `talentWithdraw`.
