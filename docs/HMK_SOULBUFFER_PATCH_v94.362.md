# HMK Keeper’s Ledger v94.362 · Soulbuffer a Aural Shock

Vychází z patche v94.361. HMK 1.2 str. 274 stanoví, že Soulbuffer v těle pohltí vznikající i existující Aural Shock a za každou pohlcenou úroveň spotřebuje 1 AS. Podle str. 190 ubírá kritický úspěch denního Will testu dvě úrovně Aural Shock a 10 bodů související Weakness.

## Změna v aplikaci

Ve v94.361 výpočet správně uložil pohlcené úrovně. Text dokladu zobrazil spotřebu AS a interní identifikátor. Nyní doklad uvádí AS před a po, počet pohlcených úrovní, zůstatek Aural Shock a úbytek Weakness. V části **Zdraví & Expozice → Historie zdravotních hodů, léčení a následků** se stejný výsledek odvozuje i ze starších strukturovaných dokladů. Původní záznamy se nemigrují, pravidlové výpočty a schéma uložení jsou beze změny.

## Živé průchody

Průchody proběhly přes běžné formuláře aplikace v lokálním Chromiu. Každý scénář měl vlastní izolovanou relaci s jedinou kampaní, jednou postavou a bez otevřeného cestovního intervalu. Dávky AS 10 byly vyrobeny a naplněny do samostatných lahviček přes rozhraní ještě ve v94.361. Pro nové průchody sloužilo stejné výchozí výrobní uložení.

| Průchod | Výsledek |
| --- | --- |
| Soulbuffer S → Physic F → Equipoise CF | Physic ponechal Soulbuffer AS 1. Z pěti nových úrovní se pohltila jedna. AS klesla na 0, Aural Shock na 4 a příslušná Weakness na 20. Nezávislá Weariness 100 po vedlejším účinku Soulbuffer přetrvala. |
| Dva denní Will Recovery z Kalendáře | Generátor vyplnil platný d100. Pro opakovatelný průchod byl jako potvrzený hod ručně zadán d100 5. Aural Shock přešel 4 → 2 → 0 a Weakness 20 → 10 → 0. Zůstalo právě jedno pohlcení a dva samostatné doklady Will. |
| Equipoise CF → Soulbuffer S | Existujících 5 úrovní i všech 25 souvisejících bodů Weakness zmizelo. AS 10 → 5. Po dalším dni nevznikl termín Will Recovery. |
| Načtení výsledku z v94.361 | Zdravotní historie zobrazila pohlcení přímo z dřívějšího dokladu. Porovnání kompletního místního uložení po obnově potvrdilo shodu se vstupem. |

U obou nových průchodů prošla kontrola skutečného vypití, dokladu o prázdné lahvičce, zdravotního stavu a obnovy. Ověření se týká Soulbuffer v těle a místního uložení. Návrat z Dreamwalk má vlastní průchod ve v94.353. Cloudová synchronizace v tomto patchi nebyla ověřována.

Patch se rozbaluje do aktuální v94.361. Obsahuje i průběžný harmonogram `docs/HMK-plan-a-zaznam-auditu.md`. Aplikace nebyla nasazena.
