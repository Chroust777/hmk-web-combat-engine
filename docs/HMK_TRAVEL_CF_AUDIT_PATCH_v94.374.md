# Cestování a řetězení CF · v94.374

Patch pro v94.372. Verze v94.373 byla vynechána na žádost uživatele kvůli návratu hesla GM. Konfigurace GM v tomto patchi odpovídá v94.372. Zkoušky na nasazení proběhly v oddělené kampani „QA Cesty · audit čtyř postav“ a vždy s jediným otevřeným intervalem. K opravám došlo v původních postupech aplikace.

## Co patch opravuje

- Equipment Hazard rozpoznává kanonické materiály z katalogu zbrojí. Textil a vycpávaná výstroj vedou na Textilecraft, kůže na Hideworking. U známých kovových materiálů a plátu vysvětlí, že pro tento krok není polní oprava dostupná, a nabídne ponechání poškozené věci, odložení nebo jiný předmět. Použitelnost opraváře nadále vyžaduje příslušnou dovednost. Ověření materiálů a kontextu HMK 1.2 str. 89 a 148–149.
- Injury Morale ukládá řetězec Morale → Psyche atomicky s autoritativním dokladem v deníku. Události Psyche z cestovního Injury Morale otevírá Kalendář ve Zdraví a expozici u příslušné postavy. Výběr Psyche Trait, další projevy a zotavení používají existující zdravotní formuláře. Odkaz na termín zvýrazní přímo tlačítko nástupu nebo příslušný d6 či d100.
- Pokyny u cestovních povinností odkazují na formulář hodu nebo na postavu či zvíře, kde se dokončuje daný krok.

## Doložené průchody

| Prostředí | Scénář | Ověřený výsledek |
| --- | --- | --- |
| Nasazená v94.372 | Příprava kampaně | Čtyři postavy s potvrzeným oblečením či zbrojí a výbavou. Ve Stáji ověřen vůl s postrojem a dvoukolovým vozem a kůň s jezdeckým sedlem. |
| Nasazená v94.372 | Čtyřčlenný pochod 08:00–08:30 | Survival CF, Equipment Hazard, Direction Lost Time a čtyři individuální END. Katalogová Leather Cap se při pokusu o polní opravu nenabídla správně. Po výběru ponechat poškozené interval uzavřen s délkou 375 m. |
| Nasazená v94.372 | Čtyřčlenný pochod 08:30–09:00 | Survival CF → Accident → Agility CF → S3 Blunt v levém rameni → Shock CS → Injury Mishap. Nehoda zaznamenána v 08:45 a zdravotní vyhodnocení v 09:00. Ověřeno zaostření chybějící minuty, d100 léčby a ABE. Léčba zahájena s koncem 09:15. Injury Morale CF byl odmítnut kvůli chybějícímu dokladu a zastavil další posun času. Předchozí zápisy zůstaly uložené. |
| Lokální prohlížeč, původní v94.372 | Regrese Injury Morale CF | Stejná ochrana zápisu zastavila uložení a ponechala původní stav. |
| Lokální prohlížeč, v94.374 | Cestovní Injury Morale CF | CF přidal 2 PSY. Ověřen jeden autoritativní zdroj, zachování zápisů, otevření volby Psyche Trait z Kalendáře ve Zdraví a expozici, zaměření volby, potvrzení rysu Nervous, nástup po 10 minutách, generátor d6 a ručně potvrzený jednodenní interval. V den 15 otevřel Kalendář Will d100. Výsledek 5 ukončil rys, snížil 2 PSY na 0 a přežil obnovu. |
| Lokální prohlížeč, v94.374 | Equipment Hazard s textilní Padded Cap | Po návratu z Textilecraft CS i CF šel interval uzavřít. CS bez zpoždění, CF jako neopravitelná výstroj. Čas posunut právě jednou a zápisy zachovány po obnovení. Kód katalogové kůže L, textilu D a plátu P je navíc pokryt strojovým testem. |
| Lokální prohlížeč, v94.374 | Foraging a komplikace v 60minutovém společném okně | Survival CF → Hazard 9 → Climbing CF. Pokyn otevřel minutu překážky. Potvrzena minuta 20 a zápis 20 minut vykonané práce a 60 minut do dalšího intervalu. Potvrzení řádku nehýbalo časem. Společný zápis posunul čas jednou o 60 minut, stav přežil obnovu. |

Strojové výsledky se evidují samostatně. Matice cestování měla 7 921 kontrol a Tracking CF/Bearing 29 skupin. Výsledky těchto matic nenahrazují živý průchod.

## Co zůstává otevřené v novém průchodu

Ověřit opravy v nasazené kampani a dokončit léčbu od uloženého Injury Morale, včetně zopakování lokálně ověřeného řetězce Psyche na nasazení. Dále jsou otevřené nové průchody jízdou, tahem, převozem raněných, veterinárním ošetřením, zbývajícími variantami CF, počasím a expozicí, úplným řetězením akutních a dlouhodobých následků, výsledky Foraging se zásobami a rozdělením zásob, Tracking včetně ztracené stopy a návratu, rozdělenými a stacionárními činnostmi, setkáním a koncem dne. Závěrečný cloudový zápis a opětovné načtení téhož stavu zůstávají otevřené. Po přechodných chybách přenosu automatické schvalování odmítlo opakovanou kontrolu v Cloud a zálohy kvůli limitu použití. Předchozí záznamy auditu se zachovávají.
