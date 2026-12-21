# Reprodukce revizí Kúzhai

Spuštění z kořene úplného archivu s Pythonem, Playwright a Chromium. Proměnnou `CHROMIUM` lze nastavit cestu k binárce. Soubory ve `fixtures` obsahují pouze šest testovacích postav vytvořených přes průvodce v94.415.

```bash
python tools/audit-kuzhai-94416/revisions.py . tools/audit-kuzhai-94416
node tools/audit-kuzhai-94415/rules.mjs .
python tools/audit-kuzhai-94415/browser.py . final 1 4 5 6 16 24 28
```

Na v94.415 lze reprodukovat jednotlivé dřívější problémy zadáním názvů scénářů `aura will morality gmBonus noOp familyWithCity sameBackground` za cestu ke složce s důkazy. První souhrnný soubor v94.415 obsahuje také pokusy, kdy vstup testu zvolil nový Grace nebo Psyche v již vyplněném formuláři. Tyto pokusy nejsou započtené jako chyby aplikace. Cílená reprodukce používá finální scénáře.
