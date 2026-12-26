# Živá regrese · v94.428

Spouštějte z rozbaleného FULL ZIPu. Je potřeba Python s Playwrightem, Node.js a Chromium. Každý průchod používá vlastní prohlížeč, testovací kampaň a místní server. Síť mimo tento server je v prohlížeči zavřená. Výchozí testovací postava je dospělá a má doložené dovednosti potřebné pro průchod. Hodiny, nákup zvířete, uložení pochodu, zadání a potvrzení hodů i zdravotní zápisy se mění přes formuláře aplikace. Pomocný vstup otevírá přehled Kalendáře. Předem zvolené fyzické hody umožňují opakovat stejnou větev.

```sh
export CHROMIUM=/usr/bin/chromium
export QA_SCREENS=/tmp/hmk-audit-94428
export PYTHONDONTWRITEBYTECODE=1
for scenario in ox camel guard hunter ratter donkey elephant hawk mule cart-horse \
    plough-horse palfrey courser charger destrier warpony ratter-miss hawk-miss \
    carry-F carry-S carry-CF extended-repeat extended-death coma-repeat coma-death
do
    python tools/audit-ency-94428/audit.py . "$scenario" || exit
done
python tools/audit-ency-94428/encyclopedia.py .
```

Při reprodukci chyby s profilem psa nebo sokola lze nastavit `QA_BUNDLE` na cestu k původnímu `hmk-app.bundle.js` z FULL v94.427 a spustit `guard` nebo `hawk`. Očekávaný výsledek staré verze je chybějící zdravotní panel ve Stáji přes existující uloženou ránu. Opravená verze musí projít i kontrolou mapy postižení a obnovení stránky. Potvrzené výsledky a vybrané snímky jsou ve složce `evidence`.
