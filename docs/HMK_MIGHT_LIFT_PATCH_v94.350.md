# HMK Keeper’s Ledger · Might při zvedání těžkého předmětu · v94.350

Rozdílový patch na v94.349. Živý audit proběhl v lokálním Chromium přes běžný vstup aplikace a s izolovanými daty kampaně. Aplikace nebyla nasazená.

## Zvedání v dosavadním Strength Success Value

V testu s vybranou činností Zvedání těžkého předmětu se po potvrzení zobrazí horní mez hmotnosti nad hlavu a při nízkém zdvihu. Výpočty podle HMK 1.2 str. 85 používají STR odpovídající uloženému Strength ML a konečné hvězdy SV. Nad hlavu je základ STR × 10 lb a přírůstek 50 lb za hvězdu. Pro nízký zdvih je základ STR × 20 lb a přírůstek 100 lb za hvězdu. Might zvyšuje STR o 4 po dobu aktivovaného účinku (str. 273). Běžný test Strength bez zvolené činnosti limity zvedání nepřidává.

Stejné hodnoty jsou ve výsledku a v zápisu nového testu. Výsledek dokládá limit hmotnosti. Faktické zvednutí konkrétního předmětu, doba jeho držení a přírůstek únavy nejsou tímto výpočtem zaúčtovány. Endurance SR nadále patří do stejného testu.

| Stav | d100 | STR | SV hvězdy | Nad hlavu | Nízký zdvih |
| --- | ---: | ---: | ---: | ---: | ---: |
| Před aktivací | 100 | 13 | 0 | 130 lb | 260 lb |
| Před aktivací | 41 | 13 | 2 | 230 lb | 460 lb |
| Během účinku | 41 | 17 | 4 | 370 lb | 740 lb |
| Během účinku | 5 | 17 | 5 | 420 lb | 840 lb |
| Po skončení | 41 | 13 | 2 | 230 lb | 460 lb |

Dávka Might pocházela ze staršího živého výrobního průchodu v izolovaných uložených datech. V tomto auditu proběhlo v prohlížeči její vypití, aktivace, oba typy hodů, potvrzení výsledků, obnova uprostřed účinku a jeho skončení po potvrzeném počtu kol. Úspěšný i neúspěšný Endurance SR se uložil samostatně v důkazu Strength. Pokus vyhodnotit výsledek před potvrzením d10 zaměřil červené pole a nic nezapsal. Po skončení kleslo AS o 1, základní atribut postavy zůstal 13 a herní minuta se nezměnila. Výsledky i starší uložené doklady přežily obnovu stránky.
