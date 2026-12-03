# HMK Keeper’s Ledger · Formfix, Traumashield a Might · v94.346

Rozdílový patch na v94.345. Zachovejte cesty souborů v archivu. Živé testy proběhly v izolované kampani v lokálním Chromium přes produkční vstup aplikace. Patch nebyl nasazen.

## Úpravy

- Traumashield se při skutečném Shock Rollu u podporovaných zdrojů vyhodnocuje ve stejném průchodu. Doložený d10 se porovná s aktuální AS. Při úspěchu klesne SHK i AS o 1 a ze sníženého SHK se vypočte zdravotní stav. Účinek se při Aural Shock pozastaví. Záznam o dávce a odpovídající zdravotní událost se uloží společně.
- Podporované zdroje ve v94.346 zahrnují Sunburn, Frostbite, Falling Routine, Fishing, lidskou nehodu při Survivalu a Shout. Audit opakovaně načetl starší data bez nového účinku a nově zapsaný účinek zůstává provázaný s původním Shockem.
- Formfix se zobrazuje v Chronicle Spread → Aktuální stav postavy. Alchymistický formulář přijímá doložené F nebo CF u Spellcasting nebo Invocation. Úspěšný d10 zlepší výsledek o stupeň a spotřebuje 1 AS. Jde o evidenci doloženého hodu v rámci Alchymie.
- Pravidla HMK 1.2 str. 67, 71, 148, 169, 185, 270–274.

## Živé průchody

| Scénář | Zjištěný výsledek |
| --- | --- |
| Formfix | Spellcasting F → S, Invocation CF → F. Neúspěšný d10 zachoval CF i AS. Záznam přežil obnovení. |
| Sunburn | AS 10 → 9 a SHK 7 → 6. Při Aural Shock se d10 neotevřel a SHK zůstal 7. |
| Frostbite | d10 = 10 proti AS 9 neuspěl. AS 9 i SHK 7 zůstaly beze změny. |
| Falling Routine | d10 se otevřel až po potvrzení Shock d100. AS 10 → 9, SHK 7 → 6 a zápis přežil obnovení. |
| Fishing a Survival Accident | Fishing SHK 7 → 6, lidská nehoda Survival SHK 8 → 7. Oba zdroje mají uloženou vazbu mezi dávkou a zdravotní událostí. |
| Shout | První pokus bez d10 u zasažené postavy se nezapsal. Po doplnění SHK 7 → 6 a AS 10 → 9. |
| Might | Strength EML 65 → 85 → 65. Agility se zátěží EML 60 → 70 → 60 při ML 75. Posílení se projeví v uloženém výsledku a jeho konec obnoví původní hodnoty. |

Původ vyvolávajících situací (například pád nebo expozice) byl u dílčích průchodů předem připraven. Výroba použitých lahviček, požití, potvrzování kostek, vyhodnocení a načtení dokladů proběhly v aplikaci. Vedle živých průchodů prošla strojová regrese 24 anatomických lokací Frostbite a existující regrese rozšířené Alchymie.

## Otevřené kontroly

- Samostatný formulář pro zranění běžným ohněm a další samostatné prvotní Shock Roll s výpočtem SHK mají vlastní vyhodnocení a v tomto patchi nebyly připojeny. Cold Shock při ponoření používá Endurance a Shock Reroll má vlastní tabulku zotavení.
- Formfix byl ověřen přes doložený hod v alchymistickém formuláři. Přímé napojení do sesílání a invokací je mimo dohodnutý rozsah.
- Pokračovat kombinacemi Profusion a denní uzávěrkou Aqua a Sustenance při Aural Shock a následně otevřenými praktickými průchody oborů a projektů.
