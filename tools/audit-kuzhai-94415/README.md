# Reprodukce auditu Kúzhai v94.415

Spuštění z kořene úplného archivu. Pro prohlížečové testy je potřeba Python s Playwright a vlastní Chromium. Cestu k binárce lze zadat proměnnou `CHROMIUM`. Uložení testů jsou izolované ve vlastních kontextech prohlížeče. Archivované JSON soubory obsahují testovací postavy.

```bash
node tools/audit-kuzhai-94415/rules.mjs .
python tools/audit-kuzhai-94415/browser.py . final
python tools/audit-kuzhai-94415/browser.py . tools/audit-kuzhai-94415/variants.json
python tools/audit-kuzhai-94415/browser.py . tools/audit-kuzhai-94415/edits.json 201
python tools/audit-kuzhai-94415/browser.py . tools/audit-kuzhai-94415/extra.json
python tools/audit-kuzhai-94415/compat.py . tools/audit-kuzhai-94415/legacy-pc.json tools/audit-kuzhai-94415/legacy-npc.json
python tools/audit-kuzhai-94415/generator.py .
```

Scénář 204 reprodukuje chybu rodinného písma na v94.414. Scénáře 202 a 203 vytvářejí na v94.414 data pro kompatibilitu. Scénář 205 snímá obrazovku, pokud existuje adresář zadaný v souboru variant. Obrázky pozadí a fonty jsou v automatizovaném průchodu omezeny na test aplikace a uložení.
