# HMK Keeper’s Ledger · Alchymie, obory a projekty · v94.345

Rozdílový patch na v94.344. Přepište soubory v kořeni aplikace a soubory ve složce `docs`. Testy proběhly v izolované kampani v lokálním Chromium přes produkční `index.html` a jeho bundle. Patch nebyl nasazen.

## Úpravy v aplikaci

- V Oborech a Projektech a v alchymistických a bylinných formulářích Kalendáře se povinná potvrzení typu „GM potvrzuje / ověří“ provedou příslušným tlačítkem. Pokyn u tlačítka popíše, co uživatel jeho stiskem potvrzuje. Tam, kde volba mění pravidlový výsledek, zůstává samostatná volba s výchozím „Ne“.
- Chronicle Spread → Aktuální stav postavy zobrazuje účinky doložené deníkem dané kampaně. Podle druhu zobrazí aktuální AS a termín dalšího Decay, ubývající zásobu, dobu podávání jídla nebo konec bylinného účinku. U účinků s proměnlivým Decay uvádí termín příštího kroku a podmínku ukončení při AS 0.
- Might rozlišuje stav připravený k aktivaci od probíhajícího zvýšení STR a zobrazuje původní i efektivní STR. Podle HMK 1.2 str. 273 trvá jedno posílení počet kol rovný aktuálnímu AS. Uživatel jejich uplynutí potvrdí ve stávajícím kroku. Cookery zobrazuje úpravu Persuasion EML pro odpovídající kontext během podávání.
- Zobrazení používá stávající doklady, bez nové struktury uložených dat. Postupy nebyly svázány s Atlasem.

## Živě ověřeno

| Průchod | Výsledek |
| --- | --- |
| Obory a Projekty | Otevřeno 36 oborů a 74 zobrazení, včetně 54 výběrů postupů. U 47 vykreslených formulářů kontrola dostupných ovládacích prvků a nepřítomnosti viditelných potvrzovacích checkboxů tohoto typu. |
| Alchymie, příprava | Aqua, Sustenance, Physic, Might a Erudition. Generování 3d6 pro čas, samostatné dávky, čekání v Kalendáři, Preparation Roll s Herblore a Mineralogy, potvrzení d100 a volitelné Mathematics d10, Augmentation a přiřazení pěti fyzických lahviček. |
| Alchymie, požití | Všech šest pořadí Aqua, Sustenance a Physic. Ověřen záznam požití a prázdné lahvičky, počet aktivních dávek pro Profusion a zásah Physic podle pořadí, včetně odrazu ukončeného účinku v Chronicle Spread. Physic při F snížil obě aktivní dávky z AS 10 na AS 1, obě hodnoty zůstaly po obnovení. Zvlášť prošla jedna větev Profusion s přechodem F → CF a záznamem Ill Effects předchozí dávky. |
| Might a Erudition | Might po požití čeká na aktivaci. Při aktivaci STR 13 → 17, počet kol podle AS, bonus zachován po opětovném načtení a odebrán po potvrzení uplynutí kol. Základní STR zůstává 13. U Erudition ověřeno zobrazení účinku a Decay. |
| Ceramics a Glassworking | Vyplnění a zrušení přípravy, start a odečet ceny, splatný SV, potvrzení d100 a dokončení. Keramická dlaždice se přidala přímo do inventáře. Skleněná lahvička 4 oz se přidala po předání. V obou případech přesně jeden výrobek i po načtení. |
| Cookery | Čas práce, uložený SV 6, podání skutečnému strávníkovi na 60 herních minut. V Chronicle Spread se zobrazila kontextová úprava Persuasion EML +10. Bonus se přičetl v uloženém hodu Charm s EML 55, přehled přežil obnovení a po skončení podávání bonus zmizel. Doklad o podání zůstal uložený. |

## Otevřené průchody

- Formfix a Traumashield ve všech vyvolávajících situacích v dohodnutém rozsahu. Kontexty Might nad rámec již dříve ověřených Strength a ENC.
- Další kombinace výsledků Profusion a denní uzávěrka výživy a vody při Aural Shock. Podle HMK 1.2 str. 270 Aural Shock dočasně pozastavuje účinek elixíru. Výpočty vody a výživy u Aqua a Sustenance dosud nemají doloženou vazbu na stav Aural Shock v době výpočtu.
- U ostatních oborů a projektů doplnit praktické průchody jednotlivých větví od zadání přes výsledek až po použití nebo následný účinek. Kontrola dostupných obrazovek tyto průchody neuzavírá.
