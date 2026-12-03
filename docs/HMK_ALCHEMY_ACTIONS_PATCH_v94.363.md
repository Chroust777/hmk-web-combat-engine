# HMK Keeper’s Ledger v94.363 · potvrzení akcí elixírů

Patch vychází z v94.362. U společného formuláře pro aktivní účinky elixírů a navazujícího Healing nyní tlačítko přímo potvrzuje zadaný úkon. Ve v94.362 už prohlížeč pomocí společné úpravy checkboxy skrýval. Tyto postupy nyní potvrzovací pole nepotřebují ani ve formuláři. Struktura již uložených zápisů i doklad o potvrzení zůstávají stejné.

## Ověřené postupy

- **Might (HMK 1.2 str. 273).** Dávka AS 10 dala bonus +4 STR. Chronicle Spread zobrazil výsledný STR a dobu 10 pětisekundových kol, tedy 50 s. Při ukončení je nutné zadat skutečně uplynulá kola. Devět kol se zvýraznilo a neuložilo. Deset kol ukončilo účinek a snížilo AS na 9. Základní hodnota STR zůstala zachována.
- **Shout a Traumashield (str. 274).** Po označení cíle se zpřístupní jeho vzdálenost, Shock d100 a případný ochranný d10. Chybějící údaje mají červené navádění a fokus. Zrušení označení cíle odstraní navádění tohoto cíle. Zápis odmítl vzdálenost 31 ft, chybějící Shock d100 i chybějící d10 u cíle s účinkem Traumashield. Při 10 ft, Shock d100 99 a ochranném d10 1 byl uložen SHK 7 → 6 a u obou dávek kleslo AS 10 → 9. Neoznačený svědek nedostal zdravotní následek.
- **Healing sluchu.** V původním formuláři po 10 minutách chybějící d100 správně zastavil zápis. Skutečně potvrzený d100 5 změnil HR 5 → 6. Prošly generátory Shock d100, Traumashield d10 a Healing d100. Pro opakovatelný průchod se následně zadaly uvedené ruční hodnoty.

Všechny uvedené akce proběhly přes běžné formuláře v lokálním Chromiu v jediné izolované kampani bez otevřeného cestovního intervalu. Výchozí uložení obsahovalo již dříve vyrobené fyzické lahvičky. V novém průchodu se dávky skutečně vypily a jejich vyprázdnění se uložilo. Kontrolovalo se zachování nových záznamů po obnově i načtení uložení v94.362 beze změny. Výpočty účinků se neměnily.

Součástí patche je průběžný harmonogram `docs/HMK-plan-a-zaznam-auditu.md`. Patch se rozbaluje do v94.362. Ověření proběhlo bez nasazení.
