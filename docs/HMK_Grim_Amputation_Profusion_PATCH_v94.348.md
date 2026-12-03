# HMK Keeper’s Ledger · Traumashield a Profusion · v94.348

Rozdílový patch na v94.347. Soubory přepište na uvedených cestách. Izolovaná živá kontrola proběhla v lokálním Chromium přes produkční vstup aplikace. Patch nebyl nasazen.

## Zdravotní postupy

Traumashield je zapojen do prvotního Shock Rollu při amputaci omrzlé nebo infikované končetiny a do denního Grim Wound Shocku. Doložený d10 při úspěchu sníží původní SHK a aktuální AS o 1. Z upraveného SHK se určí zdravotní stav a jeho následky. Zápis dokládá skutečnou dávku a zdrojový zdravotní hod. Historické zmeškané Grim Wound hody se rekonstruují z původního dokladu.

| Živý průchod | Výsledek |
| --- | --- |
| Omrzlá končetina | Zahájení zákroku v původní minutě, posun na splatné dokončení, nové načtení, d10 až při dokončení. SHK 7 → 6, AS 10 → 9. Původní rána se uzavřela a vznikla nová Edge rána. |
| Infikovaná končetina | Přechod z Infection Course, zdrojový Shock d100, d10 a potvrzení operace. SHK 7 → 6, AS 10 → 9. Infekce skončila a doklad nese skutečnou minutu dokončení. |
| Denní Grim Wound Shock | SHK 6 → 5, AS 10 → 9. Další denní termín se posunul. Pokus před doplněním d10 neprovedl zápis. |

Předchozí zranění byla připravena v testovacích datech. Požití dávky, volba léčitele, léčebné hody, posun času, zdravotní zápis a opětovné načtení proběhly v aplikaci. Pravidlový základ HMK 1.2 str. 169, 178, 180–181 a 274.

## Profusion

V běžném alchymistickém postupu v prohlížeči prošly tyto případy při ML 77. Dávky Aqua, Sustenance, Traumashield, Erudition, Formfix a Physic vznikly samostatnou výrobou a byly naplněny do konkrétních lahviček.

| Další aktivní elixíry | Podaná dávka | d100 | Výsledek |
| ---: | --- | ---: | --- |
| 0 | Aqua | 82 | F |
| 1 | Sustenance | 82 | F |
| 1 | Sustenance | 83 | F → CF, jeden další Ill Effect |
| 2 | Traumashield | 87 | F → CF, dva další Ill Effects |
| 3 | Erudition | 84 | F → CF, tři další Ill Effects |
| 4 | Formfix | 81 | F → CF, čtyři další Ill Effects, celkem Aural Shock 6 |
| 4 | Formfix | 73 | S |
| 4 | Formfix | 75 | CS |
| 4 | Physic | 81 | F bez Profusion. Všechny čtyři dávky AS 10 → 1. |

U CF prošlo navázání vedlejšího účinku na každou konkrétní aktivní dávku. Po obnovení zůstaly výsledky i vyprázdněné lahvičky shodné. Výpočtová kontrola porovnala všech 100 hodnot d100 ve čtyřech ML pro každý stav 0, 1, 2, 3 a 4+ aktivních dávek. Pravidlový základ HMK 1.2 str. 269–274.

Další část harmonogramu zahrnuje dosud neověřené praktické vazby oborů a projektů. Další zdrojově odlišné účinky elixírů posuzovat jen při doložené větvi v dohodnutém rozsahu.
