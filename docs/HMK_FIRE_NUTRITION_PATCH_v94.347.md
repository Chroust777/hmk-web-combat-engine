# HMK Keeper’s Ledger · Oheň, Aqua a Sustenance · v94.347

Rozdílový patch na v94.346. Soubory přepište na cestách uvedených v archivu. Živé průchody proběhly v izolované kampani v lokálním Chromium přes produkční vstup aplikace. Patch nebyl nasazen.

## Oheň a Traumashield

Traumashield vstupuje do původního Shock Rollu při zranění běžným ohněm podle HMK 1.2 str. 121, 169 a 274. Po prvním potvrzení správně vyplněného formuláře se zpřístupní d10, pokud vznikl skutečný Shock Roll a dávka působí. Uložení následuje až po vyplnění a potvrzení tohoto hodu. Změna původních údajů zadaný d10 zruší. Úspěch sníží SHK i aktuální AS o 1 a společně se zapíše zranění, nový zdravotní stav a vazba na skutečně použitou dávku.

| Živý průchod | Výsledek |
| --- | --- |
| Location | SHK 7 → 6, postava zůstala bez Shocku. Stejný průchod bez dávky skončil STN. |
| Area | SHK 8 → 7, výsledkem je STN. |
| Přímý dotyk rukou | Skutečná strana ruky, SHK 4 → 3. |
| Nulový účinný Impact | Nevznikla rána ani úbytek AS. |
| Aural Shock | Dávka se pozastavila, SHK zůstal 7 a stav STN. |

V průchodech s účinkem prošel generátor d10, ruční hod, zrušení kostky po změně údaje a obnova uloženého stavu po načtení. Potvrzení okolností provádí tlačítko původního formuláře.

## Denní voda a jídlo při Aural Shock

Kalendář používá doložené okamžiky vzniku a odeznění Aural Shocku. Aqua snižuje potřebu vody na čtvrtinu jen po minuty, kdy dávka skutečně účinkuje. U Sustenance se uplatní stávající 24hodinové účtování jídla. Pokud je efekt během účetního dne pozastaven, tento den se z dávky neodečítá a použije se běžná potřeba jídla. Účtování minutové části denního přídělu jídla příručka nepopisuje. Dříve uložené uzávěrky se zachovají.

Živý průchod po skutečném vypití Aqua a Sustenance použil Erudition CF jako zdroj Aural Shocku. O den později v příslušném termínu byl v Kalendáři uložen úspěšný Will Recovery. Uzávěrka prošla před i po obnovení stránky.

| Účetní den | Účinek Aqua | Potřeba vody (gal.) | Potřeba jídla | Odečet Sustenance |
| --- | --- | --- | --- | --- |
| Vznik Aural Shocku po 240 min | 240 min | 0,875 | 1 | žádný |
| Zotavení po prvních 240 min dne | 1 200 min | 0,375 | 1 | žádný |
| Celý den po zotavení | 1 440 min | 0,25 | 0 | jeden aktivní den |

Pravidlový základ HMK 1.2 str. 186, 190, 270–271 a 274. Pro starší dávku se případné pozastavení eviduje od prvního známého bodu na herním kalendáři.

## Harmonogram

- U Traumashieldu ověřit zbývající samostatné prvotní Shock Roll s vlastním SHK, pokud se v dohodnutém rozsahu skutečně vyvolávají.
- Pokračovat dalšími větvemi Profusion a otevřenými praktickými návaznostmi oborů a projektů. Pro kombinace Aqua, Sustenance a Physic platí i dřívější pokrytí v94.345.
