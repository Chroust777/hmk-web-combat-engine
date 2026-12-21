# Reprodukce okrajových větví Kúzhai ve v94.418

Vše spouštějte z kořene úplného ZIPu. V prohlížečových případech je potřeba Playwright pro Python a Chromium. Proměnná `CHROMIUM` umožňuje vybrat binárku a `QA_WORKERS` míru souběhu. Testy mají oddělené lokální uložení a skutečný render z produkčního bundle. Vstupy hodů pro reprodukci jsou deterministické.

```bash
node tools/audit-kuzhai-94418/places.mjs .
python tools/audit-kuzhai-94418/browser-edge.py . tools/audit-kuzhai-94418
python tools/audit-kuzhai-94418/browser-edge.py . tools/audit-kuzhai-94418 chain rolled-chain karejia-guidance
python tools/audit-kuzhai-94418/cloud-edge.py . tools/audit-kuzhai-94418/fixtures/miner.json
python tools/audit-kuzhai-94415/generator.py .
node tools/audit-kuzhai-94418/cloud-unit.mjs
node tools/test_93787_cloud_two_devices.mjs
sha256sum -c docs/HMK-audit-Kuzhai-okrajove-vetve-v94.418.sha256
```

- `realms.jsonl` je matice všech možností Realm z nabídky u Kúzhai. U každé prošla přímá volba a návrat do Ázadmêre. Úplné dokončení je navíc uvedeno jako samostatná kontrola v `chains.jsonl`.
- `chains.jsonl` eviduje úplné průchody za jednotlivé regiony, opakované změny na stejné postavě a cílené krajní větve.
- `cloud.jsonl` je test se dvěma oddělenými profily Chromium a simulovanými odpověďmi GitHub Contents. `live-cloud.md` obsahuje rozsah ověření proti skutečnému GitHubu.
- `before.jsonl` obsahuje reprodukce čtyř potvrzených chyb na v94.417. Snímky Karéjii na mobilní šířce jsou ve složce `screens`.
