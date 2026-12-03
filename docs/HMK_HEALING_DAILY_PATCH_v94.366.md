# HMK Keeper’s Ledger v94.366 · denní zotavení Healing

HMK 1.2 str. 272 stanoví denní d10 proti aktuální AS. Při úspěchu následuje příslušný hod u původních traumat. V obou případech se AS sníží o 1. Denní kontroly končí při AS 0 nebo po zhojení všech původních traumat.

## Opravy

- Formuláře **Healing · vypít nebo podat** a **Healing · denní zotavení** mají u každého pole jediný generátor. Ten patří původnímu postupu Healing, který ukládá původ hodu.
- Rychlý posun Kalendáře přes denní Healing ukáže jméno postavy a herní termín před potvrzením. Když už je kontrola splatná, otevře panel ve **Zdraví & Expozici** a zaměří denní d10. Stejnou cestu používá tlačítko v Kalendáři. Výpočty léčby a zápisy o hojení se nemění.

## Živé průchody

Průchody proběhly v izolované kampani v lokálním Chromiu. Lahvičky Healing a Physic vznikly přes běžné formuláře. Výchozí zranění S3 bylo připravené jako doložená cestovní rána. Samotné vypití, denní kontroly a následné hojení proběhly v aplikaci.

- Healing po Imbibing CF získal AS 8 a přidal 50 Weakness. Odstranil původních 5 Windedness a 10 Weariness. První Injury Healing hod ponechal ránu S3. V deníku zůstala evidence vypité dávky a prázdné lahvičky.
- Pokus přeskočit termín ani pokus posunout čas při splatném hodu kampaň nezměnil. Kontrola v termínu otevřela správnou postavu a d10. Při d10 10 klesla AS z 8 na 7 a další léčebný hod se neotevřel. Dva další úspěchy s d10 1 a d100 5 snížily AS na 6 a 5 a zhojily původní ránu přes M1. Zanikl další termín i Weakness z této dávky.
- Po načtení kampaně z v94.365 zůstala data stejná. V samostatné větvi snížil Physic splatný Healing z AS 8 na 0, čímž zrušil denní povinnost. Původní rána zůstala S3 a dřívější záznamy se neměnily.
- Ověřeno vyplnění hodnot generátory, uložení ručních hodnot a opětovné načtení po dokončených kontrolách a následném posunu. Výpočtová regrese prošla také pro ostatní již pokryté druhy traumatu. Živé průchody tohoto patche se soustředily na běžné zranění.

Rozbalte do v94.365. Průběžný harmonogram `docs/HMK-plan-a-zaznam-auditu.md` je součástí patche. Ověření proběhlo bez nasazení.
